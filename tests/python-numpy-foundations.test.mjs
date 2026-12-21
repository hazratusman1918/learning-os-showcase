import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeLesson,validateExperience} from '../public/lesson-content.mjs';
import {renderLesson,esc} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const lessons=read('content/lesson-manifest.json').lessons.filter(l=>['python','numpy'].includes(l.module)||l.id==='pd-loc-iloc');
test('all Python/NumPy lessons and Pandas indexers introduce essential terms before work and retain optional reference',()=>{
 assert.equal(lessons.length,11);
 for(const l of lessons){
  const e=read('content/experiences/'+l.id+'.json');validateExperience(e,l.id);
  assert(e.foundation.sections.length>=4,l.id);assert(e.foundation.syntax.length>=7,l.id);
  assert(e.foundation.readiness.length>=3,l.id);
  assert.equal(new Set(e.vocabulary.map(([t])=>t.toLowerCase())).size,e.vocabulary.length);
  for(const mode of ['beginner','advanced']){
   const state=emptyState();lessonUI(state,l.id).mode=mode;
   const html=renderLesson(normalizeLesson(l,e),e,state),start=html.indexOf('id="foundation-heading"'),end=html.indexOf('id="worked"');
   assert(start>=0&&end>start,l.id+' primer before example');
   const primer=html.slice(start,end);
   for(const [term,definition] of (e.foundation.focus?.terms||[...e.vocabulary,...e.foundation.syntax])){assert(primer.includes(esc(term)),l.id+' '+term);assert(primer.includes(esc(definition)),term);}
   assert(end<html.indexOf('id="implementation"'));assert.equal(state.evidence.length,0);
  }
 }
});
test('offline search includes the new concepts and keeps their original lesson destinations',()=>{
 const search=read('content/search-index.json');
 for(const [id,term] of [['objects','rebinding'],['broadcasting','materialization'],['axes','deviation'],['pd-loc-iloc','keyerror']]){
  assert(search.some(r=>r.id===id&&r.haystack.includes(term)),id+' '+term);
 }
});
