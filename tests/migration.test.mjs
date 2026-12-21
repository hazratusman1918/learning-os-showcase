import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateExperience,normalizeLesson} from '../public/lesson-content.mjs';
import {renderLesson,DomainPanels} from '../public/lesson-components.mjs';
import {emptyState,mastery,addEvidence,searchIndex,search} from '../public/engine.mjs';
import {gradePrediction,lessonUI,nextAction,helpLevel} from '../public/lesson-learning.mjs';
const ls=JSON.parse(readFileSync(new URL('../content/lessons.json',import.meta.url))).filter(l=>!['math','ml','supervised'].includes(l.module));
const experiences=ls.map(l=>JSON.parse(readFileSync(new URL('../content/experiences/'+l.id+'.json',import.meta.url))));
test('all catalogue lessons satisfy the shared contract and render both modes',()=>{
 for(const [i,l] of ls.entries()){const e=experiences[i];assert(validateExperience(e,l.id));for(const mode of ['beginner','advanced']){const s=emptyState();lessonUI(s,l.id).mode=mode;const html=renderLesson(normalizeLesson(l,e),e,s,{index:i,total:ls.length,moduleTitle:l.module,next:ls[i+1]});for(const id of ['prediction-form',...(!e.implementation.workshop||mode==='advanced'?['run-code','hint']:['workshop-code']),'run-debug','explanation','notes','reference-next'])assert(html.includes(`id="${id}"`),l.id+' '+id);assert(html.includes(`Concept ${i+1} of ${ls.length}`));assert(!html.includes('undefined'),l.id);}}
});
test('schema rejects missing teaching fields, unsafe visual kinds and misaligned traces',()=>{
 for(const mutate of [e=>delete e.advanced.checks,e=>e.worked.visual.type='html',e=>e.lessonId='other',e=>e.worked.steps.pop(),e=>e.prediction.correct=99,e=>e.implementation.hints.pop()]){const e=structuredClone(experiences[1]);mutate(e);assert.throws(()=>validateExperience(e,'functions'));}
});
test('future domain content inherits interactions without a new lesson route',()=>{
 const e=structuredClone(experiences[8]);e.lessonId='future-math';e.extensions=[{title:'Equation',explanation:'Follow the arithmetic.',visual:{type:'equation',title:'Arithmetic',frames:e.worked.steps.map(()=> '2 × 4 − 3 = 5'),caption:'A weighted sum.'}},{title:'Dataset',explanation:'Small local table.',visual:{type:'table',title:'Features',headers:['x','target'],rows:[[2,5]],caption:'Two quantities.'}},{title:'Pipeline',explanation:'Data before a metric.',visual:{type:'flow',title:'Flow',nodes:['Dataset','Model','Metric'],caption:'Inspect every stage.'}}];
 const l=normalizeLesson({id:e.lessonId,title:'Future math',module:'math',prerequisites:[],minutes:30},e);assert(l.experience);const html=renderLesson(l,e,emptyState());assert(html.includes('id="run-debug"'));assert(html.includes('Dataset'));assert(!DomainPanels({...e,extensions:[{...e.extensions[1],explanation:'<script>bad</script>'}]},0).includes('<script>'));
});
test('predictions accept formatting variation but never execute answers',()=>{
 for(const e of experiences){assert.equal(gradePrediction(e.prediction.output,'I traced each operation and checked the intermediate values.',e.prediction.correct,e.prediction).score,1);assert.equal(gradePrediction('import os','I traced the operations carefully.',e.prediction.correct,e.prediction).outputCorrect,false);}
 const e=experiences.find(e=>e.lessonId==='indexing');assert.equal(gradePrediction('[10,20,30]\n[7,30]','The explicit copy detaches the data.',1,e.prediction).score,1);
});
test('progress and assistance remain isolated by lesson; content is included in search',()=>{
 const s=emptyState();lessonUI(s,'functions').activities.push('read');addEvidence(s,'functions','hint',0,4);assert.equal(helpLevel(s,'arrays'),0);assert.equal(nextAction(s,'arrays').target,'understand');assert.equal(mastery(s,'functions').score,0);
 const normalized=ls.map((l,i)=>normalizeLesson(l,experiences[i]));assert(search(searchIndex(normalized,[],s),'singleton').some(x=>x.id==='broadcasting'));
});
