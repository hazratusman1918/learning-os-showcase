import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {subjectGroups,subjectCompletion} from '../public/sidebar-path.mjs';
import {emptyState,validateState,addEvidence,DAY} from '../public/engine.mjs';
import {contractForExperience,competencyStatus} from '../public/competencies.mjs';
import {validateExperience,normalizeLesson} from '../public/lesson-content.mjs';
import {gradePrediction} from '../public/lesson-learning.mjs';
import {resumePosition} from '../public/curriculum-model.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const id='py-first-program',e=read('content/experiences/'+id+'.json'),c=read('content/curriculum.json'),ls=read('content/lesson-manifest.json').lessons,contract=contractForExperience(e);
test('Python starts the route with twelve playable units through the engineering capstone before NumPy',()=>{
 assert(validateExperience(e,id));
 const groups=subjectGroups(c,ls),g=groups[0];
 assert.equal(g.id,'python-foundations');
 assert.equal(g.lessons[0].id,id);
 assert.equal(g.lessons.at(-1).id,'py-python-engineering-capstone');
 assert.deepEqual(g.units.map(u=>u.lessons.length),[8,7,11,9,8,10,6,7,11,5,4,6]);
 const units=c.modules.filter(m=>m.parent===g.id);
 assert.equal(units.length,12);
 for(const [index,unit] of units.entries()){
  assert.equal(unit.status,'available',unit.id);
  assert(g.units[index].lessons.every(lesson=>lesson.module===unit.id),unit.id);
 }
 assert.deepEqual(subjectCompletion(g,emptyState()),{completed:0,total:92});
 assert(groups.findIndex(group=>group.id==='numpy')>0);
});
test('text prediction checks words and arithmetic without JSON formatting requirements',()=>{
 assert.equal(gradePrediction(e.prediction.output,'The comment is ignored and quotes keep text.',1,e.prediction).score,1);
 assert.equal(gradePrediction('Start\n8\n8','I think both calculate.',1,e.prediction).score,.5);
});
test('guided checks cannot certify independent implementation; delayed retrieval retains existing rules',()=>{
 const s=emptyState(),now=3*DAY;
 const add=(kind,at,extra={})=>addEvidence(s,id,kind,1,0,at,{contentVersion:contract.contentVersion,taskId:id+':'+({code:'implementation',review:'retrieval'}[kind]||kind),assistance:kind==='explanation'?'self-review':'none',assessment:kind==='explanation'?'self-review':'deterministic',...extra});
 for(const kind of ['prediction','quiz','debug','explanation'])add(kind,now);
 add('code',now,{assistance:'guided'});assert(!competencyStatus(s,id,now,contract).demonstrated);
 add('code',now,{taskId:id+':advanced',assistance:'hint'});assert(!competencyStatus(s,id,now,contract).demonstrated);
 add('code',now,{taskId:id+':advanced'});assert(competencyStatus(s,id,now,contract).demonstrated);
 add('review',now+DAY-1);assert(!competencyStatus(s,id,now+DAY-1,contract).retained);
 add('review',now+DAY);assert(competencyStatus(s,id,now+DAY,contract).retained);assert(s.reviews[id]);assert.equal(validateState(s).evidence.length,s.evidence.length);
});
test('new learner starts at Python while existing saved routes and records are preserved',()=>{
 const s=emptyState();assert.equal(resumePosition(ls,s).lesson.id,id);assert(!resumePosition(ls,s).started);
 s.lastLesson='arrays';s.completed=['objects','functions'];s.notes.objects='Keep this';const before=structuredClone(s);assert.equal(resumePosition(ls,s).lesson.id,'arrays');assert.deepEqual(s,before);assert.deepEqual(validateState(s),before);
});
