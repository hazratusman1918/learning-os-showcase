import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateStudio,checkProblem} from '../public/studio-model.mjs';
import {renderStudio} from '../public/studio-ui.mjs';
import {emptyState} from '../public/engine.mjs';
const manifest=JSON.parse(await readFile(new URL('../content/lesson-manifest.json',import.meta.url))).lessons;
const lessons=await Promise.all(manifest.filter(l=>l.module==='ml').map(async l=>({l,e:JSON.parse(await readFile(new URL(`../content/experiences/${l.id}.json`,import.meta.url)))})));
const get=id=>lessons.find(x=>x.l.id==='data-'+id).e.studio.dataReading;
test('data study separates prediction, observation, named meaning and optional depth without bypassing assessment checks',()=>{
 assert.equal(lessons.length,22);
 for(const {l,e} of lessons){
  validateStudio(e);const html=renderStudio(l,e,emptyState(),{}),at=s=>html.indexOf(s);
  assert(at('The data and its clock')<at('Predict before inspecting'),l.id);
  assert(at('Predict before inspecting')<at('Reveal the paper experiment'),l.id);
  assert(at('What happened, and why?')<at('Name the idea after the example'),l.id);
  assert(html.includes('<details class="data-paper-experiment"><summary>'));
  assert(html.includes('<details class="data-deeper"><summary>Go deeper'));
  assert(at('data-studio-task="implementation"')<at('data-studio-task="advanced"'));
  for(const ps of Object.values(e.studio.tasks))for(const p of ps){
   const answer=String(p.answer.value??p.answer.values[0]);
   assert(checkProblem(p,answer,p.correct));
   assert(!checkProblem(p,answer,(p.correct+1)%p.options.length));
  }
 }
});
test('metric and error visuals agree with the visible counts and arithmetic',()=>{
 const m=get('metrics'),[[,tp,fp],[,fn,tn]]=m.table.rows;
 assert.deepEqual(m.charts[0].series[0].points.map(p=>p.y),[tp,fp,fn,tn]);
 assert.equal(tp+fp+fn+tn,100);assert.equal(tp/(tp+fp),.8);assert.equal(tp/(tp+fn),2/3);assert.equal((tp+tn)/100,.85);
 const loss=get('losses');const errors=loss.table.rows.map(([prediction,actual,error])=>{assert.equal(error,prediction-actual);return error;});
 assert.deepEqual(loss.charts[0].series[0].points.map(p=>p.y),errors.map(Math.abs));
 assert.deepEqual(loss.charts[0].series[1].points.map(p=>p.y),errors.map(e=>e*e));
 assert.equal(errors.reduce((s,e)=>s+e*e,0)/errors.length,5);
 const b=get('bias-variance'),values=b.table.rows.map(r=>r[2]),mean=values.reduce((a,b)=>a+b)/values.length;
 assert.equal(mean,4);assert.equal(values.reduce((s,v)=>s+(v-mean)**2,0)/values.length,8/3);
});
test('held-out examples cannot enter preprocessing or their own fold in the teaching representations',()=>{
 const prep=get('preprocessing');assert.equal(prep.charts[0].kind,'scatter');
 assert.deepEqual(prep.charts[0].series[0].points.map(p=>p.y),prep.table.rows.map(r=>r[0]-1));
 assert.deepEqual(prep.charts[0].series[1].points.map(p=>p.y),prep.table.rows.map(r=>r[0]-5));
 const rows=get('cross-validation').table.rows,seen=new Set();
 for(const [,hold,fit]of rows){assert(!fit.split(' ').includes(hold));assert.equal(new Set([hold,...fit.split(' ')]).size,5);seen.add(hold);}
 assert.equal(seen.size,5);assert.deepEqual(get('leakage').charts[0].yDomain,[0,100]);
});
test('malformed data stories and unsafe prose cannot produce invalid or executable lesson markup',()=>{
 const {l,e}=lessons[0];
 for(const mutate of [x=>x.studio.dataReading.story.pop(),x=>x.studio.dataReading.tableMeaning='',x=>x.studio.dataReading.table.rows[0].pop(),x=>x.studio.dataReading.charts[0].series[0].points[0].y=NaN]){
  const bad=structuredClone(e);mutate(bad);assert.throws(()=>validateStudio(bad));
 }
 const safe=structuredClone(e);safe.studio.dataReading.tableMeaning='<script>alert(1)</script>';assert(!renderStudio(l,safe,emptyState(),{}).includes('<script>'));
});
