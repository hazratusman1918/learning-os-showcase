import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {emptyState,validateState,DAY,mastery} from '../public/engine.mjs';
import {normalizeLesson} from '../public/lesson-content.mjs';
import {learningStatus,moduleLessons,moduleProgress,resumePosition,searchCurriculum,activityType} from '../public/curriculum-model.mjs';
const read=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
const curriculum=await read('content/curriculum.json');
const lessons=await Promise.all((await read('content/lessons.json')).map(async l=>normalizeLesson(l,await read('content/experiences/'+l.id+'.json'))));

test('curriculum counts only unique authored lessons, including parent rollups',()=>{
  const state=emptyState();state.completed=['arrays','arrays','future-lesson'];
  assert.deepEqual(moduleProgress([...lessons,...lessons],state),{total:lessons.length,completed:1});
  assert.equal(moduleLessons(curriculum.modules.find(m=>m.id==='pandas'),curriculum.modules,lessons).length,23);
  for(const m of curriculum.modules.filter(m=>m.status==='planned'))assert.equal(moduleLessons(m,curriculum.modules,lessons).length,0);
});
test('completion, demonstrated mastery and review due coexist with separate retention evidence',()=>{
  const state=emptyState(),now=Date.now();state.completed=['objects'];
  for(const kind of ['code','quiz','prediction','debug','explanation'])state.evidence.push({lesson:'objects',kind,score:1,hints:0,at:now-2*DAY});
  state.evidence.push({lesson:'objects',kind:'review',score:1,hints:0,at:now-DAY});state.reviews.objects={due:now-1,interval:1,ease:2.3,repetitions:1};
  for(const e of state.evidence)Object.assign(e,{contentVersion:lessons.find(l=>l.id==='objects').version,taskId:'objects:'+({code:'implementation',review:'retrieval'}[e.kind]||e.kind),assistance:e.kind==='explanation'?'self-review':'none',assessment:e.kind==='explanation'?'self-review':'deterministic'});
  assert.equal(mastery(state,'objects',now).status,'retained');
  assert.deepEqual(learningStatus(state,'objects',now),{completed:true,mastered:true,reviewDue:true,label:'Retained'});
  assert.equal(learningStatus({...state,evidence:[]},'objects').mastered,false);
});
test('legacy and stale resume references have honest fallbacks and section preferences validate additively',()=>{
  const state=emptyState(),before=structuredClone(state);
  assert.equal(resumePosition(lessons,state).started,false);assert.deepEqual(state,before);
  state.lastLesson='removed';assert.equal(resumePosition(lessons,state).lesson.id,lessons[0].id);assert.equal(resumePosition(lessons,state).stale,true);
  state.lastLesson='arrays';assert.match(resumePosition(lessons,state).detail,/No last section/);
  state.lessonUI.arrays={mode:'beginner',step:2,activities:[],revealed:[]};
  assert.equal(resumePosition(lessons,state).href,'#lesson/arrays/worked/2');assert.match(resumePosition(lessons,state).detail,/Saved walkthrough/);
  state.lessonUI.arrays={mode:'beginner',step:2,activities:[],revealed:[],section:'worked'};
  assert.match(resumePosition(lessons,state).detail,/Worked example/);assert.equal(validateState(state).lessonUI.arrays.section,'worked');
  assert.throws(()=>validateState({...state,lessonUI:{arrays:{...state.lessonUI.arrays,section:'not-a-section'}}}));
});
test('search uses actual module, vocabulary and named-step content with valid destinations',()=>{
  const numerical=searchCurriculum('Numerical Python',curriculum,lessons).filter(r=>r.lesson);
  // Other lessons can legitimately define both search words in their glossary.
  for(const id of ['arrays','indexing','masks','broadcasting','axes','reshape','linear','random'])assert(numerical.some(r=>r.lesson.id===id));
  assert.equal(searchCurriculum('Working with messy data',curriculum,lessons).filter(r=>r.lesson).length,23);
  for(const lesson of lessons){assert(searchCurriculum(lesson.title,curriculum,lessons).some(r=>r.lesson?.id===lesson.id));const title=(lesson.experience.investigation?Object.values(lesson.experience.investigation.stages):(lesson.experience.studio?.worked||lesson.experience.worked.steps))[0].title;assert(searchCurriculum(title,curriculum,lessons).some(r=>r.lesson?.id===lesson.id&&r.topics.length));}
  assert(searchCurriculum('Developer foundations',curriculum,lessons).some(r=>!r.planned));assert.equal(searchCurriculum('no-such-topic-xyz',curriculum,lessons).length,0);
});
test('activity types come from real project and assessment references',()=>{
  assert.equal(activityType(lessons.find(l=>l.id==='pd-capstone'),curriculum),'Project');
  assert.equal(activityType(lessons[0],curriculum),'Lesson');
});
test('curriculum reads never mutate learner data, including walkthrough preferences',()=>{
  const state=emptyState(),before=structuredClone(state);
  lessons.forEach(l=>learningStatus(state,l.id));moduleProgress(lessons,state);resumePosition(lessons,state);searchCurriculum('copy',curriculum,lessons);
  assert.deepEqual(state,before);
});
