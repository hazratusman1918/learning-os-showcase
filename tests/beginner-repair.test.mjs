import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {emptyState} from '../public/engine.mjs';
import {normalizeLesson,validateExperience} from '../public/lesson-content.mjs';
import {FoundationPrimer,VocabularyReference,validateFoundationPrimer} from '../public/foundation-primer.mjs';
import {renderLesson} from '../public/lesson-components.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const lessons=read('content/lesson-manifest.json').lessons.filter(l=>['python','developer','numpy'].includes(l.module));
test('all 26 lessons start with a small concept rather than a glossary dump',()=>{
 assert.equal(lessons.length,26);
 for(const l of lessons){
  const e=read(`content/experiences/${l.id}.json`),f=e.foundation.focus;
  validateExperience(e,l.id);assert(f,l.id);assert(f.terms.length>=2&&f.terms.length<=5);
  const words=[f.problem,...f.explanation,f.bridge,...f.terms.flat()].join(' ').split(/\s+/).length;
  assert(words<230,l.id+' introductory reading budget');
  const primer=FoundationPrimer(e);assert.equal((primer.match(/<dt>/g)||[]).length,f.terms.length);
  assert(!primer.includes('Go deeper'));assert(!primer.includes('Additional vocabulary'));
  const state=emptyState(),html=renderLesson(normalizeLesson(l,e),e,state);
  assert(html.indexOf('Additional vocabulary')>html.indexOf('id="worked"'));
  assert(!html.includes('More vocabulary'));assert(!html.includes('class="teaching-card vocabulary-card"'));
  assert(html.includes('What are we trying to accomplish?'));assert.equal(state.evidence.length,0);
 }
});
test('optional definitions use bounded groups and exclusive native disclosure without persistence',()=>{
 const e=read('content/experiences/dev-paths.json'),html=VocabularyReference(e);
 assert(!html.includes('<dl'));assert(!/<details[^>]*\sopen(?:\s|>)/.test(html));
 assert(html.includes('name="glossary-groups-dev-paths"'));
 assert(html.includes('name="glossary-entries-dev-paths"'));
 assert.equal((html.match(/class="glossary-group"/g)||[]).length,Math.ceil((e.vocabulary.length-2)/5));
 const copy=structuredClone(e);copy.vocabulary=[['<script>','<img src=x>']];const escaped=VocabularyReference(copy);assert(!escaped.includes('<script>'));assert(escaped.includes('&lt;img'));
 const bad=structuredClone(e.foundation);bad.focus.terms=Array.from({length:6},()=>['term','definition']);assert.throws(()=>validateFoundationPrimer(bad));
});
test('weak developer trace panels have been replaced with concrete state diagrams',()=>{
 for(const id of ['dev-terminal','dev-paths','dev-environments','dev-collaboration','dev-structure','dev-structures','dev-reproducible']){
  const e=read(`content/experiences/${id}.json`);assert.equal(e.worked.visual.type,'mechanism');assert.equal(e.worked.visual.frames.length,e.worked.steps.length);
  assert(e.worked.visual.frames.at(-1).edges.length>0);assert.notDeepEqual(e.worked.visual.frames[0],e.worked.visual.frames.at(-1));
 }
});
