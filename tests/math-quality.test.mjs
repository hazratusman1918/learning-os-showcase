import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateStudio,checkProblem} from '../public/studio-model.mjs';
import {renderStudio} from '../public/studio-ui.mjs';
import {emptyState} from '../public/engine.mjs';
const manifest=JSON.parse(await readFile(new URL('../content/lesson-manifest.json',import.meta.url))).lessons;
const lessons=await Promise.all(manifest.filter(l=>l.module==='math').map(async l=>({l,e:JSON.parse(await readFile(new URL(`../content/experiences/${l.id}.json`,import.meta.url)))})));
test('mathematical representation precedes its named meaning and native notation, with optional depth closed',()=>{
 assert.equal(lessons.length,32);
 for(const {l,e} of lessons){
  validateStudio(e);const html=renderStudio(l,e,emptyState(),{});
  const at=s=>html.indexOf(s);
  assert(at('class="math-reading"')<at('Give the idea a name'),l.id);
  assert(at('Give the idea a name')<at('Now write it compactly'),l.id);
  assert(at('Now write it compactly')<at('<math'),l.id);
  assert(at('<math')<at('id="worked"'),l.id);
  assert(at('data-studio-task="implementation"')<at('data-studio-task="prediction"'),l.id);
  assert(at('data-studio-task="prediction"')<at('data-studio-task="advanced"'),l.id);
  assert(html.includes('<details class="math-deeper"><summary>Go deeper'));
  assert(!e.simple.includes(e.why),l.id+' repeated opening');
  assert(!e.studio.tasks.retrieval.some(p=>/For the same A,B/.test(p.prompt)),l.id+' missing retrieval context');
  for(const ps of Object.values(e.studio.tasks))for(const p of ps){assert(checkProblem(p,String(p.answer.value??p.answer.values[0]),p.correct));assert(!checkProblem(p,String(p.answer.value??p.answer.values[0]),(p.correct+1)%p.options.length));}
 }
});
test('representations calculate the taught quantities rather than decorative placeholder charts',()=>{
 const get=id=>lessons.find(x=>x.l.id==='math-'+id).e.studio.reading.chart;
 assert.deepEqual(get('functions').series[0].points.map(p=>p.y),[3,5,7,9,11,13]);
 const v=get('vectors');assert(v.equalAspect);assert.deepEqual(v.xDomain,v.yDomain);assert.equal(Math.hypot(v.series[0].points[1].x,v.series[0].points[1].y),5);
 assert.deepEqual(get('matrices').series[0].points.map(p=>p.y),[[1,2],[3,4],[5,6]].map(([a,b])=>a*2+b));
 const probabilities=get('testing').series[0].points.map(p=>p.y);assert.equal(probabilities.reduce((a,b)=>a+b),1);assert.equal(probabilities[5],1/32);assert.equal(probabilities[0]+probabilities[5],.0625);
 assert.equal(get('bayes').series[0].points[0].y/(get('bayes').series[0].points.reduce((s,p)=>s+p.y,0)),8/17);
 const cap=get('capstone'),w=25/14;assert(cap.series[1].connect);assert(cap.series[1].points.every(p=>Math.abs(p.y-w*p.x)<1e-12));
 const r=[1,2,3].map((x,i)=>w*x-[2,4,5][i]);assert(Math.abs(r.reduce((s,y,i)=>s+y*(i+1),0))<1e-12);assert(Math.abs(r.reduce((s,y)=>s+y*y,0)/3-5/42)<1e-12);
});
test('reading guide validation and escaped rendering reject malformed or unsafe teaching content',()=>{
 const {l,e}=lessons[0];
 for(const mutate of [x=>x.studio.reading.chart.series[0].points[0].y=NaN,x=>x.studio.reading.symbols='',x=>x.studio.reading.deeper=[null]]){const bad=structuredClone(e);mutate(bad);assert.throws(()=>validateStudio(bad));}
 const safe=structuredClone(e);safe.studio.reading.read='<script>alert(1)</script>';assert(!renderStudio(l,safe,emptyState(),{}).includes('<script>'));
});
