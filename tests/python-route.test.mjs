import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLesson,esc} from '../public/lesson-components.mjs';
import {emptyState,DAY,addEvidence} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
import {codingReviewTask,validateExperience} from '../public/lesson-content.mjs';
import {competencyStatus} from '../public/competencies.mjs';
import {subjectGroups,currentPosition} from '../public/sidebar-path.mjs';
import {frameView} from '../public/execution-view.mjs';

const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
const catalogue=read('catalogue'),groups=subjectGroups(read('curriculum'),catalogue);
const python=catalogue.filter(l=>l.module==='python'||l.module.startsWith('python-foundations-'));
test('Python stages are reachable in both study modes across 92 foundations and both bridges',()=>{
 assert.equal(python.length,94);
 const seen=new Set();
 for(const l of python){
  const {id,version}=l,e=read('experiences/'+id);
  validateExperience(e,id);
  assert.ok(version>=2 && version===e.contentVersion && version===l.contract.contentVersion,id);
  assert.notEqual(e.prediction.prompt,e.checkpoint.prompt,id);
  assert.ok(!seen.has(e.review.transfer.goal),id);seen.add(e.review.transfer.goal);
  assert.deepEqual(codingReviewTask(id,version,l.review,l.experience.advanced,l.experience.input),e.review.transfer);
  assert.throws(()=>codingReviewTask(id,version,{kind:'explain'},e.advanced,e.input));
  for(const mode of ['beginner','advanced']){
   const s=emptyState();lessonUI(s,id).mode=mode;
   const html=renderLesson(l,e,s,{next:currentPosition(groups,id).next});
   const names=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
   assert.equal(names.length,new Set(names).size,id);
   for(const [,jump] of html.matchAll(/data-jump="([^"]+)"/g))assert.ok(names.includes(jump),id+' '+jump);
   assert.match(html,e.trace?/id="vt-next" disabled/:/id="lab-next" disabled/);
   assert.doesNotMatch(html,/All executable checks/);
   if(!e.trace)assert.ok(html.includes(esc(e.worked.question)));
   assert.equal(s.evidence.length,0);
  }
 }
 for(const [a,b] of [['py-first-mini-program','py-comparisons'],['py-python-engineering-capstone','objects'],['objects','functions']])assert.equal(currentPosition(groups,a).next.id,b);
});
test('old work is historical and guided work cannot stand in for fresh evidence on any Python lesson',()=>{
 for(const {id,contract,version} of python){
  const s=emptyState(),now=5*DAY;
  const check=()=>competencyStatus(s,id,now+DAY,contract);
  const send=(k,key,v,assistance)=>addEvidence(s,id,k,1,0,now,{contentVersion:v,taskId:id+':'+key,...(assistance?{assistance}:{})});
  for(const [k,key] of [['code','advanced'],['prediction','prediction'],['quiz','quiz'],['debug','debug'],['explanation','explanation']]){
   send(k,key,version-1);
   if(k!=='code')send(k,key,version);
  }
  send('code','implementation',version,'guided');
  assert.equal(check().historicalCount,5,id);assert.ok(!check().demonstrated,id);
  send('code','advanced',version);
  assert.equal(check().status,'demonstrated',id);
  addEvidence(s,id,'review',1,0,now+DAY,{contentVersion:version,taskId:id+':retrieval'});
  assert.equal(check().status,'retained',id);
 }
});
test('execution frames preserve alias links, revisits, escaped output and change history',()=>{
 const f=n=>[2,'line',['<module>'],[['a','list','['+n+']',0],['b','list','['+n+']',0]],'<script>',''];
 const html=frameView([f(1),f(3)],1);
 assert.match(html,/Visit 2/);assert.match(html,/<del>\[1\]<\/del>/);
 assert.equal(html.match(/object 1/g).length,2);assert.doesNotMatch(html,/<script>/);
});
