import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateFoundationPrimer,FoundationPrimer} from '../public/foundation-primer.mjs';
import {validateExperience,normalizeLesson} from '../public/lesson-content.mjs';
import {renderLesson,esc} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const lessons=read('content/lesson-manifest.json').lessons.filter(l=>l.id.startsWith('dev-'));
test('Developer Foundations keep essential terms before work and full definitions in optional reference',()=>{
 assert.equal(lessons.length,16);
 for(const l of lessons){
  const e=read('content/experiences/'+l.id+'.json');validateExperience(e,l.id);
  if(e.foundation.focus)assert(e.foundation.focus.terms.length>=2&&e.foundation.focus.terms.length<=5,l.id);assert.equal(new Set(e.vocabulary.map(v=>v[0])).size,e.vocabulary.length);
  assert(!JSON.stringify(e.worked.steps).includes('Trace this statement in order;'),l.id);
  for(const mode of ['beginner','advanced']){
   const state=emptyState();lessonUI(state,l.id).mode=mode;
   const html=renderLesson(normalizeLesson(l,e),e,state),start=html.indexOf('id="foundation-heading"'),worked=html.indexOf('id="worked"');
   assert(start>=0&&start<worked,l.id+' order');
   const primer=html.slice(start,worked);
   for(const [term,definition] of (e.foundation.focus?.terms||e.vocabulary)){assert(primer.includes(esc(term)),term);assert(primer.includes(esc(definition)),term);} if(e.foundation.focus){assert(!primer.includes('Additional vocabulary'));assert(html.indexOf('Additional vocabulary')>worked);assert(!html.includes('More vocabulary'));}
   assert.equal(state.evidence.length,0);assert.equal(state.completed.length,0);
  }
 }
});
test('primer content is escaped and malformed teaching structures fail validation',()=>{
 const e=read('content/experiences/dev-terminal.json');
 if(e.foundation.focus)e.foundation.focus.bridge='<img src=x onerror=alert(1)>';else e.foundation.orientation='<img src=x onerror=alert(1)>';
 const html=FoundationPrimer(e);assert(!html.includes('<img'));assert(html.includes('&lt;img'));
 for(const mutation of [p=>p.sections[0].paragraphs=[],p=>p.syntax[0]=['term'],p=>p.readiness[0].answer='',p=>p.prerequisites=['']]){
  const p=structuredClone(e.foundation);mutation(p);assert.throws(()=>validateFoundationPrimer(p));
 }
 assert.equal(FoundationPrimer({}),'');
});
