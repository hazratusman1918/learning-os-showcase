import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessonReveals} from '../public/lesson-controller.mjs';
import {traceFrames,renderFrame,traceSource,revealedLevel,bindTrace} from '../public/value-trace.mjs';
import {emptyState,addEvidence,DAY} from '../public/engine.mjs';
import {lessonUI,gradePrediction} from '../public/lesson-learning.mjs';
import {codingReviewTask,validateExperience,normalizeLesson} from '../public/lesson-content.mjs';
import {renderLesson,esc} from '../public/lesson-components.mjs';
import {competencyStatus} from '../public/competencies.mjs';
import {createContentLoader} from '../public/content-loader.mjs';

const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
const experience=id=>read('experiences/'+id);
const meta=read('lesson-manifest').lessons;
const ids=['py-variables','py-convert-input'];
const unit=meta.filter(l=>l.module==='python-foundations-01');
const app=readFileSync(new URL('../public/app.mjs',import.meta.url),'utf8');

test('eight canonical lessons remain in order, both study modes render, no credit on view',()=>{
 assert.deepEqual(unit.map(l=>l.id),['py-first-program','py-numbers-calculations','py-number-operators','py-text-strings',ids[0],'py-ask-user',ids[1],'py-first-mini-program']);
 assert.equal(unit.reduce((sum,l)=>sum+l.minutes,0),310);
 for(const [i,l] of unit.entries()){
  if(i)assert.ok(l.prerequisites.includes(unit[i-1].id));
  const e=experience(l.id),lesson=normalizeLesson(l,e);
  for(const mode of ['beginner','advanced']){
   const state=emptyState();lessonUI(state,l.id).mode=mode;
   state.drafts[l.id+'-input']='"><script>bad()</script>';
   const next=unit[i+1],html=renderLesson(lesson,e,state,{next});
   if(e.trace){
    assert.ok(html.includes('<a href="#lesson/'+next.id+'"><small>Next lesson</small>'));
    assert.doesNotMatch(html,/Existing bridge/);
   }
   const primer=html.indexOf('id="foundation-heading"'),worked=html.indexOf('id="worked"');
   assert.ok(primer>=0&&worked>primer);
   for(const term of e.foundation.focus.terms)for(const text of term)assert.ok(html.slice(primer,worked).includes(esc(text)));
   assert.ok(html.includes('id="memory-container"'));
   assert.equal(state.evidence.length,0);
   assert.equal(Boolean(e.trace),ids.includes(l.id));
   if(!e.trace)continue;
   assert.equal(e.contentVersion,3);
   assert.doesNotMatch(html,/<script>|All executable checks/);
   assert.match(html,/id="vt-why"[^>]+required/);
   assert.match(html,/id="vt-next" disabled/);
   assert.match(html,/id="vt-actual" hidden/);
   assert.ok(html.indexOf('id="implementation"')<html.indexOf('id="debug-stage"'));
   const p=e.prediction;
   assert.equal(gradePrediction(p.output,'My explanation of the operation',p.correct,p).score,1);
   assert.notEqual(e.checkpoint.prompt,p.prompt);
   const domIds=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
   assert.equal(domIds.length,new Set(domIds).size);
  }
 }
});

test('review receives the same test and input after lazy loading, with a separate editable draft',async()=>{
 const lessons=read('catalogue');
 assert.equal(lessons.length,228);
 const loader=createContentLoader(lessons,async url=>({ok:true,json:()=>experience(url.split('/').at(-1).slice(0,-5))}));
 const state=emptyState(),get=id=>({value:state.drafts[id]});
 const helpers=new Function('state','esc','$',app.slice(app.indexOf('function reviewSample('),app.indexOf('function reviewPage('))+';return {reviewSample,reviewInputs}')(state,esc,get);
 for(const id of [...ids,'py-ask-user','py-first-mini-program','py-decisions-and-loops']){
  const l=lessons.find(x=>x.id===id),before=structuredClone(l.review);
  const cold=helpers.reviewSample(l);
  await loader.load(id);
  assert.deepEqual(l.review,before);
  assert.equal(helpers.reviewSample(l),cold);
  if(l.experience.input){
   assert.ok(cold.includes('value="'+(l.review.transfer?.sample??l.experience.input.value)+'"'));
   state.drafts[id+'-review-input']='';
   assert.match(helpers.reviewSample(l),/value=""/);
   state.drafts['#sample-'+id]='  ';
   assert.deepEqual(helpers.reviewInputs(l),['  ']);
  }
  if(ids.includes(id)){
   assert.notEqual(before.transfer.tests,l.experience.advanced.tests);
   for(const key of ['tests','goal']){
    const broken=structuredClone(l.experience);delete broken.review.transfer[key];
    assert.throws(()=>validateExperience(broken),/transfer/);
   }
  }
 }
 assert.match(app,/run\(code,task\.tests,[^\n]+inputs:reviewInputs\(l\)/);
});

test('read, calculate, reassign, print are distinct and reversible with changed starts',()=>{
 const e=experience(ids[0]);
 for(const n of [0,3,8]){
  const out=n+'\n'+(n+2);
  const f=traceFrames('bindings',n,{ok:true,stdout:out+'\n'});
  assert.equal(traceSource(e,n).split('\n')[0],'books = '+n);
  assert.deepEqual(f.map(x=>x.line),[1,2,3,3,3,4,5]);
  assert.deepEqual(f[3].rows.map(r=>r[2]),[n,n,n+2]);
  assert.deepEqual(f[4].rows.map(r=>r[2]),[n+2,n]);
  assert.equal(f.at(-1).printed,out);
  assert.equal(f[2].printed,'');
  assert.match(renderFrame(f,3),/waiting for assignment/);
  assert.equal(renderFrame(f,3).match(/<circle /g).length,1);
  assert.equal(renderFrame(f,4).match(/<circle /g).length,2);
  assert.equal(renderFrame(f,4).match(/<path /g).length,2);
 }
 assert.deepEqual(traceFrames('bindings',3,{ok:true,stdout:'wrong'}),[]);
});

test('conversion follows Python success, stops on ValueError, never guesses on infrastructure failure',()=>{
 for(const sample of ['12','17',' -02 ','000','9'.repeat(200)]){
  const total=String(BigInt(sample)+3n);
  const f=traceFrames('conversion',sample,{ok:true,stdout:total+'\n'});
  assert.equal(f[0].rows[0][2],JSON.stringify(sample));
  assert.equal(f[1].rows[1][2],String(BigInt(sample)));
  assert.equal(f[3].printed,total);
 }
 for(const sample of ['2.5','','<script>']){
  const f=traceFrames('conversion',sample,{ok:false,error:'ValueError: invalid literal for int()'});
  assert.equal(f.length,2);assert.equal(f[1].printed,'');assert.doesNotMatch(renderFrame(f,1),/<script>/);
 }
 assert.deepEqual(traceFrames('conversion','12',{ok:false,error:'timeout'}),[]);
});

test('trace controller gates prediction, steps, resets and ignores stale completions',async()=>{
 const nodes={},abort=new AbortController(),e=experience(ids[0]);
 const get=id=>nodes[id]??=Object.assign(new EventTarget(),{value:'',focus(){}});
 const root={querySelector:id=>get(id.slice(1)),querySelectorAll:()=>[]};
 let resolve;
 bindTrace({root,e,signal:abort.signal,toast(){},work:()=>new Promise(r=>resolve=r)});
 const submit=()=>get('vt-form').dispatchEvent(new Event('submit'));
 const click=id=>get(id).dispatchEvent(new Event('click'));
 const finish=async()=>{resolve({ok:true,stdout:'3\n5\n'});await Promise.resolve()};
 get('vt-start').value='3';submit();assert.equal(resolve,undefined);
 get('vt-guess').value='3 and 5';get('vt-why').value='One name changes';
 submit();await finish();assert.ok(get('vt-actual').hidden);
 click('vt-next');click('vt-back');assert.ok(get('vt-back').disabled);
 for(let i=0;i<6;i++)click('vt-next');
 assert.ok(!get('vt-actual').hidden);assert.match(get('vt-status').textContent,/3 and 5/);
 submit();click('vt-reset');await finish();assert.ok(get('vt-actual').hidden);
 assert.equal(get('vt-guess').value,'');
 get('vt-guess').value='3';get('vt-why').value='reason';submit();abort.abort();await finish();
 assert.ok(get('vt-next').disabled);
});

for(const id of ids)test(id+' preserves evidence, blocks guided credit and enforces independent delay',()=>{
 const e=experience(id),state=emptyState(),now=Date.now();
 normalizeLesson(unit.find(l=>l.id===id),e);
 const legacy=['prediction','checkpoint','debug'],ui=lessonUI(state,id);
 ui.revealed=[...legacy];
 const flags=lessonReveals(ui,e);
 for(const name of legacy){
  assert.equal(flags.wasRevealed(name),false);
  flags.revealed(name);flags.revealed(name);
  assert.ok(lessonReveals(structuredClone(ui),e).wasRevealed(name));
  assert.ok(lessonReveals(ui,experience('py-ask-user')).wasRevealed(name));
 }
 assert.deepEqual(ui.revealed,[...legacy,...legacy.map(k=>k+'-v3')]);
 const record=(kind,slot,options={},delay=0)=>addEvidence(state,id,kind,kind==='explanation'?.5:1,0,now+delay,{contentVersion:3,taskId:id+':'+slot,...options});
 record('code','advanced',{contentVersion:2});
 record('prediction','prediction');record('quiz','quiz');record('debug','debug');record('explanation','explanation');
 record('code','implementation',{assistance:'guided'});
 assert.equal(competencyStatus(state,id,now).historicalCount,1);
 assert.equal(competencyStatus(state,id,now).demonstrated,false);
 record('code','advanced');assert.ok(competencyStatus(state,id,now).demonstrated);
 record('review','retrieval',{},DAY-1);
 record('review','retrieval',{assistance:'hint'},DAY);
 assert.equal(competencyStatus(state,id,now+DAY).retained,false);
 record('review','retrieval',{},DAY);
 assert.ok(competencyStatus(state,id,now+DAY).retained);
 addEvidence(state,id,'solution',0,5,now,{taskId:id+':implementation',contentVersion:3});
 assert.equal(revealedLevel(state,e,false,now),5);
 assert.equal(revealedLevel(state,e,true,now),0);
});
