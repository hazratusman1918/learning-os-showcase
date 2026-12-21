import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {lessons,lessonCase,snapshot,resolveCase} from '../public/visual-lab/cases.mjs';
import {layout} from '../public/visual-lab/workspace.mjs';
import {project} from '../public/visual-lab/projection.mjs';
import {emptyState} from '../public/engine.mjs';
import {renderLesson} from '../public/lesson-components.mjs';
import {normalizeLesson} from '../public/lesson-content.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
const manifest=JSON.parse(read('content/lesson-manifest.json')).lessons;
const ids=manifest.filter(l=>l.module==='python'||l.module.startsWith('python-foundations-')).map(l=>l.id);
test('Python curriculum has 94 integrated labs and isolated guided predictions',()=>{
 assert.equal(ids.length,94);assert.deepEqual(Object.keys(lessons).sort(),ids.sort());
 const s=emptyState();
 const titles=new Set(),programs=new Set();
 for(const l of manifest.filter(l=>ids.includes(l.id))){
  const id=l.id,e=JSON.parse(read('content/experiences/'+id+'.json')),lesson=lessons[id];
  const html=renderLesson(normalizeLesson(l,e),e,s);
  assert.ok(html.includes('id="visual-practice"'),id);
  assert.ok(html.indexOf('id="visual-practice"')<html.indexOf('id="worked"'));
  assert.match(layout(id),/Compare cases/);assert.ok(lesson.question&&lesson.choices.length>1,id);
  assert.ok(!titles.has(lesson.title),id);titles.add(lesson.title);
  assert.ok(lesson.cases.length>=2,id);
  for(let k=0;k<lesson.cases.length;k++){
   const c=lessonCase(id,k);
   assert.ok(!programs.has(c.code),id);programs.add(c.code);
   assert.throws(()=>resolveCase(id,k,{ok:false}));
   if(c.instrumented)continue;
   assert.throws(()=>resolveCase(id,k,{ok:true,stdout:'unexpected'}));
   assert.ok(lesson.choices.includes(c.answer),id);
   assert.ok(c.steps.length>=3,id);
   assert.ok(new Set(c.steps.map(s=>JSON.stringify(s[2]))).size>1,id);
  }
  if(!lesson.kind)assert.ok(new Set(lesson.cases.map(c=>c.answer)).size>1,id);
 }
 assert.equal(s.evidence.length,0);
});
test('all authored checkpoints have valid code lines, connections and finite Three.js camera projections',()=>{
 for(const [id,l] of Object.entries(lessons))for(const [k] of l.cases.entries()){
  const c=lessonCase(id,k);
  for(const f of c.preview?[c.preview]:c.steps.map(s=>snapshot(id,s))){
   const context=id+' '+k+' '+f.line;
   assert.ok(Number.isInteger(f.line)&&f.line>=1&&f.line<=c.code.split('\n').length,context);
   assert.ok(f.explanation&&f.nodes.length,context);
   for(const [a,b] of f.edges||[])assert.ok(a!==b&&f.nodes[a]&&f.nodes[b],context);
   for(const [name,value,h,tone] of f.nodes)assert.ok(name&&value!=null&&h>0&&['active','result','base','quiet','warn'].includes(tone),context);
   for(const yaw of [0,.34,2.6])assert.doesNotMatch(project(f,{yaw}),/NaN|undefined|Infinity/,context);
  }
 }
});
test('offline Three.js and license are pinned, and lesson labels are escaped',()=>{
 for(const [f,h] of Object.entries({'LICENSE':'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601','three.core.min.js':'61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de'}))
  assert.equal(createHash('sha256').update(read('public/visual-lab/three/'+f)).digest('hex'),h);
 assert.doesNotMatch(project({nodes:[['<script>','<img>',1,'base']]}),/<script>|<img>/);
});

test('overhead view separates call frames, leaders and captions',()=>{
 const frame={kind:'stack',nodes:['module','quote','add_tax'].map(n=>[n,'price 10',.7,'base'])};
 const svg=project(frame,{yaw:0,pitch:1.53});
 for(const pattern of [/<rect x="[^"]+" y="([^"]+)"/g,/<circle cx="[^"]+" cy="([^"]+)"/g]){
  const ys=Array.from(svg.matchAll(pattern),m=>Number(m[1])).sort((a,b)=>a-b);
  assert.equal(ys.length,3);
  assert.ok(ys[1]-ys[0]>30&&ys[2]-ys[1]>30);
 }
});
