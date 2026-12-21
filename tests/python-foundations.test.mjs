import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {subjectGroups,subjectCompletion} from '../public/sidebar-path.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
import {validateExperience,normalizeLesson} from '../public/lesson-content.mjs';
import {renderLesson,esc} from '../public/lesson-components.mjs';

const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const curriculum=read('content/curriculum.json');
const manifest=read('content/lesson-manifest.json').lessons;
const group=subjectGroups(curriculum,manifest).find(item=>item.id==='python-foundations');

test('Python Foundations has twelve playable units in canonical module and lesson order',()=>{
 assert.equal(group.lessons.length,92);
 assert.deepEqual(group.units.map(unit=>unit.lessons.length),[8,7,11,9,8,10,6,7,11,5,4,6]);
 assert.deepEqual(group.units.flatMap(unit=>unit.lessons.map(lesson=>lesson.id)),group.lessons.map(lesson=>lesson.id));
 const units=curriculum.modules.filter(module=>module.parent==='python-foundations');
 assert.equal(units.length,12);
 for(const [index,unit] of units.entries()){
  const number=String(index+1).padStart(2,'0');
  assert.equal(unit.id,'python-foundations-'+number);
  assert.equal(unit.status,'available',unit.id);
  assert.equal(group.units[index].id,'python-foundations-unit-'+number);
  assert.deepEqual(group.units[index].lessons,manifest.filter(lesson=>lesson.module===unit.id),unit.id);
 }
 assert.deepEqual(subjectCompletion(group,emptyState()),{completed:0,total:92});
});

test('all 92 Foundations lessons render the primer before the example in both modes',()=>{
 assert.equal(group.lessons.length,92);
 for(const lesson of group.lessons){
  const experience=read('content/experiences/'+lesson.id+'.json');
  validateExperience(experience,lesson.id);
  assert(experience.foundation?.focus,lesson.id+' focused primer');
  assert(experience.foundation.focus.terms.length>=2,lesson.id+' essential terms');
  assert(experience.worked.visual,lesson.id+' visual map');
  assert.equal(experience.worked.visual.frames?.length,experience.worked.steps.length,lesson.id+' visual stages');
  assert.equal(experience.worked.visual.type,'mechanism',lesson.id+' mechanism map');
  for(const mode of ['beginner','advanced']){
   const state=emptyState();lessonUI(state,lesson.id).mode=mode;
   const html=renderLesson(normalizeLesson(lesson,experience),experience,state);
   const primerStart=html.indexOf('id="foundation-heading"'),workedStart=html.indexOf('id="worked"');
   assert(primerStart>=0&&workedStart>primerStart,lesson.id+' primer precedes worked example');
   const primer=html.slice(primerStart,workedStart);
   assert.match(primer,/before the example/i,lesson.id+' primer label');
   for(const [term,definition] of experience.foundation.focus.terms){
    assert(primer.includes(esc(term)),lesson.id+' '+term+' appears before the example');
    assert(primer.includes(esc(definition)),lesson.id+' '+term+' is explained before the example');
   }
   assert(html.includes('id="memory-container"'),lesson.id+' rendered visual map');
   assert.equal(state.evidence.length,0,lesson.id+' reading is not assessment evidence');
  }
 }
});
