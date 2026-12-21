import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {subjectGroups} from '../public/sidebar-path.mjs';
import {program,labs,readTrace} from '../public/immersion/models.mjs';
import {lattice} from '../public/immersion/scene.mjs';
import {normalizeLesson} from '../public/lesson-content.mjs';

const json=name=>JSON.parse(readFileSync(new URL('../content/'+name+'.json',import.meta.url)));
const metadata=json('lesson-manifest').lessons,lessons=json('catalogue');
const subjects=subjectGroups(json('curriculum'),metadata);
const foundations=subjects.find(s=>s.id==='python-foundations');

test('Immersion inventory tracks canonical Python IDs and actual maps',()=>{
 const inventory=readFileSync(new URL('../docs/IMMERSION-INVENTORY.md',import.meta.url),'utf8');
 assert.equal(foundations.units.length,12);
 assert.equal(foundations.lessons.length,92);
 const ids=foundations.lessons.map(l=>l.id);
 assert.deepEqual([...inventory.matchAll(/experiences\/([^/]+?)\.json/g)].map(m=>m[1]),ids);
 for(const l of foundations.lessons){
  const e=json('experiences/'+l.id);
  assert.equal(e.lessonId,l.id);
  assert.equal(e.worked.visual.type,'mechanism');
  assert.equal(e.worked.visual.frames.length,e.worked.steps.length);
 }
});
test('Atlas hierarchy preserves routing, contract versions and explicit prerequisites',()=>{
 const grouped=subjectGroups(json('curriculum'),lessons);
 assert.deepEqual(grouped.map(s=>s.lessons.map(l=>l.id)),subjects.map(s=>s.lessons.map(l=>l.id)));
 assert.equal(new Set(grouped.flatMap(s=>s.lessons.map(l=>l.id))).size,metadata.length);
 for(const l of lessons){
  const m=metadata.find(m=>m.id===l.id);
  assert.deepEqual(l.prerequisites,m.prerequisites);
  assert(l.prerequisites.every(p=>metadata.some(m=>m.id===p)));
  assert(Array.isArray(m.concepts));
  const e=json('experiences/'+l.id);
  assert.equal(l.contract.contentVersion,e.contentVersion);
  assert(normalizeLesson(l,e).experience.vocabulary.every(v=>Array.isArray(v)));
 }
});
test('Each experiment exposes its source verbatim and rejects malformed trace output',()=>{
 for(const [id,lab] of Object.entries(labs)){
  assert(foundations.lessons.some(l=>l.id===id));
  lab.cases.forEach((_,i)=>{
   const {code,source}=program(id,i);
   let rest=code.split('\n');
   for(const line of source.split('\n')){
    const index=rest.indexOf(line);assert(index>=0);rest=rest.slice(index+1);
   }
   assert.throws(()=>readTrace(id,i,lab.choices[0]+'\n[]'));
   assert.throws(()=>readTrace(id,i,lab.choices[0]+'\n[{"line":0}]'));
  });
  assert.throws(()=>program(id,-1));
 }
});
test('Orbit projects twelve accessible cells in changing depth order without an animation loop',()=>{
 const a=lattice([],0,.7,null),b=lattice([],2,.7,null);
 assert.notEqual(a,b);
 for(const view of [a,b]){
  assert.equal(new Set([...view.matchAll(/data-pick="([^"]+)"/g)].map(m=>m[1])).size,12);
  assert.doesNotMatch(view,/NaN|Infinity|<animate/);
 }
});
