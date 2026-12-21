import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContentLoader} from '../public/content-loader.mjs';
import {codingReviewTask,validateExperience} from '../public/lesson-content.mjs';
import {lessonReveals} from '../public/lesson-controller.mjs';
import {renderLesson,esc} from '../public/lesson-components.mjs';
import {emptyState,DAY,addEvidence,schedule} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
import {competencyStatus} from '../public/competencies.mjs';

const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const content=n=>JSON.parse(read('content/'+n+'.json'));
const ids=['py-variables','py-convert-input','py-python-engineering-capstone'];
const catalogue=content('catalogue');
const source=read('public/app.mjs');
const cards=source.slice(source.indexOf('function reviewSample('),source.indexOf('function projectDetail('));
const actions=source.slice(source.indexOf(" document.querySelectorAll('[data-review-run]').forEach(button=>button.onclick"),
 source.indexOf(" document.querySelectorAll('.review-reference')"));
// Exercise the actual card and check listener with a controlled runner and element doubles.
function review(l,state,run){
 const button={dataset:{reviewRun:l.id},isConnected:true};
 const document={querySelectorAll:()=>[button]};
 const $=s=>({value:s==='#sample-'+l.id?' -0.25 ':'submitted program'});
 const deps={codingReviewTask,esc,state,$,document,lessons:[l],run,DAY,addEvidence,schedule,save(){},toast(){}};
 const card=new Function(...Object.keys(deps),cards+actions+'; return reviewCard;')(...Object.values(deps));
 return {html:card(l),check:()=>button.onclick()};
}
async function fixture(){
 const rows=structuredClone(catalogue);
 const loader=createContentLoader(rows,async url=>({ok:true,json:async()=>content('experiences/'+url.split('/').at(-1).slice(0,-5))}));
 return {get:id=>rows.find(l=>l.id===id),loader};
}

test('three changed tasks render and run the same pair on cold and loaded review, preserving samples and help',async()=>{
 const {get,loader}=await fixture();
 const state=emptyState();
 assert.deepEqual(catalogue.filter(l=>l.review.transfer).map(l=>l.id).sort(),catalogue.filter(l=>l.module==='python'||l.module.startsWith('python-foundations-')).map(l=>l.id).sort());
 for(const id of ids){
  const l=get(id),e=content('experiences/'+id);
  state.reviews[id]=schedule(null,2);
  state.drafts[id+'-review']='recall';
  state.drafts[id+'-retrieval']='independent';
  for(const loaded of [false,true]){
   if(loaded)await loader.load(id);
   let calls=0;
   const card=review(l,state,async (code,tests,target,lesson,hints,options)=>{
    calls++;
    assert.equal(code,'submitted program');
    assert.equal(target,'#review-output-'+id);
    assert.equal(lesson,id);
    assert.equal(tests,e.review.transfer.tests);
    assert.notEqual(tests,e.advanced.tests);
    assert.deepEqual(options,{record:false,inputs:e.input?[' -0.25 ']:[]});
    if(loaded)addEvidence(state,id,'hint',0,1,Date.now(),{taskId:id+':retrieval',contentVersion:l.version});
    return {ok:true};
   });
   assert.ok(card.html.includes(esc(e.review.transfer.goal)));
   assert.ok(card.html.includes('>recall</textarea>')&&card.html.includes('>independent</textarea>'));
   assert.equal(card.html.includes('data-review-sample='),!!e.input);
   await card.check();
   assert.equal(calls,1);
   const event=state.evidence.at(-1);
   assert.equal(event.kind,'review');
   assert.equal(event.taskId,id+':retrieval');
   assert.equal(event.contentVersion,e.contentVersion);
   assert.equal(event.hints,Number(loaded));
   assert.equal(event.assistance,loaded?'hint':'none');
  }
 }
});

test('missing or malformed transfer blocks rendering and submission on both paths without evidence',async()=>{
 const {get,loader}=await fixture();
 for(const id of ids){
  const state=emptyState();
  state.reviews[id]=schedule(null,2);
  for(const l of [structuredClone(get(id)),await loader.load(id)]){
   const invalid=[undefined,null,{}, {goal:'x'}, {tests:'assert True'}, {...l.review.transfer,tests:' '},
    {...l.review.transfer,sample:'a'.repeat(201)}];
   if(l.experience.input)invalid.push({...l.review.transfer,sample:undefined});
   for(const transfer of invalid){
    const broken={...l,review:{...l.review,transfer}};
    assert.throws(()=>validateExperience({...content('experiences/'+id),review:broken.review}),/transfer/i);
    const card=review(broken,state,()=>assert.fail('should not run'));
    assert.match(card.html,/role="alert"/);
    assert.doesNotMatch(card.html,/data-review-run/);
    await card.check();
    assert.equal(state.evidence.length,0);
   }
  }
 }
});

test('old reveals and current guided solutions never display an independent answer on any revised lesson',async()=>{
 const {loader}=await fixture();
 for(const id of ids){
  const l=await loader.load(id),e=l.experience,s=emptyState(),ui=lessonUI(s,id);
  ui.mode='advanced';
  ui.revealed=['debug','checkpoint','prediction'];
  const flags=lessonReveals(ui,e);
  for(const name of ui.revealed)assert.equal(flags.wasRevealed(name),false);
  flags.revealed('debug');
  assert.ok(ui.revealed.includes('debug-v'+l.version));
  for(const [version,suffix] of [[l.version-1,'advanced'],[l.version,'implementation']]){
   addEvidence(s,id,'solution',0,5,Date.now(),{contentVersion:version,taskId:id+':'+suffix});
  }
  const html=renderLesson(l,e,s);
  assert.match(html,/Help level 0\/5/);
  assert.match(html,/Recent help is still active/);
  assert.doesNotMatch(html,/All executable checks/);
  assert.ok(!html.includes(esc(e.advanced.solution)));
 }
});

test('one learner can retain each revised lesson separately, without cross-credit or loss of previous events',()=>{
 const state=emptyState(),now=5*DAY;
 const lessons=ids.map(id=>catalogue.find(l=>l.id===id));
 const status=l=>competencyStatus(state,l.id,now+DAY,l.contract).status;
 for(const {id,version} of lessons){
  for(const [kind,key] of [['prediction','prediction'],['quiz','quiz'],['code','advanced'],['debug','debug'],['explanation','explanation']]){
   for(const v of [version-1,version])addEvidence(state,id,kind,1,0,now,{contentVersion:v,taskId:id+':'+key});
  }
 }
 const earlier=structuredClone(state.evidence);
 for(const [i,l] of lessons.entries()){
  const submit=(at,n)=>addEvidence(state,l.id,'review',1,n,at,{contentVersion:l.version,taskId:l.id+':retrieval'});
  submit(now+DAY-1,0);
  submit(now+DAY,1);
  assert.equal(status(l),'demonstrated');
  submit(now+DAY,0);
  assert.deepEqual(lessons.map(status),lessons.map((_,j)=>j<=i?'retained':'demonstrated'));
 }
 assert.deepEqual(state.evidence.slice(0,earlier.length),earlier);
});
