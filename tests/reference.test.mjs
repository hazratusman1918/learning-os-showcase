import {normalizeLesson} from '../public/lesson-content.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {emptyState,validateState,addEvidence,mastery,DAY} from '../public/engine.mjs';
import {lessonUI,helpLevel,gradePrediction,nextAction,evidenceRows} from '../public/lesson-learning.mjs';
import {renderReferenceLesson,codeHTML} from '../public/lesson-components.mjs';
import {openStore} from '../storage.mjs';
const experience=JSON.parse(readFileSync(new URL('../content/experiences/objects.json',import.meta.url)));
const lesson=JSON.parse(readFileSync(new URL('../content/lessons.json',import.meta.url))).find(l=>l.id==='objects');
normalizeLesson(lesson,experience);

test('legacy v1 backup gains optional UI preferences without losing any old fields',()=>{
 const old=emptyState();delete old.lessonUI;old.notes.objects='An existing note';old.drafts.objects='my saved code';old.bookmarks=['objects'];old.completed=['arrays'];addEvidence(old,'arrays','code',1);
 const migrated=validateState(old);const {lessonUI:ui,...rest}=migrated;assert.deepEqual(rest,old);assert.deepEqual(ui,{});assert.equal(mastery(old,'arrays').score,mastery(migrated,'arrays').score);
});
test('mode and selected walkthrough line survive SQLite reopening and portable backup roundtrip',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lesson-upgrade-'));let db=openStore(join(dir,'test.sqlite'));const s=db.read(),ui=lessonUI(s,'objects');ui.mode='advanced';ui.step=2;ui.activities.push('read');s.notes.objects='Preserve this';db.write(s,true);db.close();db=openStore(join(dir,'test.sqlite'));assert.deepEqual(db.read(),validateState(JSON.parse(JSON.stringify(s))));assert.equal(db.read().notes.objects,'Preserve this');db.close();rmSync(dir,{recursive:true});
});
test('malformed lesson preferences are rejected without mutating inputs',()=>{
 const s=emptyState();s.lessonUI.objects={mode:'invalid',step:0,activities:[],revealed:[]};assert.throws(()=>validateState(s));s.lessonUI.objects.mode='beginner';s.lessonUI.objects.step=-1;assert.throws(()=>validateState(s));
});
test('reading, walkthrough and completion never award mastery points',()=>{
 const s=emptyState();lessonUI(s,'objects').activities=['read','worked','complete'];s.completed.push('objects');assert.equal(mastery(s,'objects').score,0);
});
test('prediction separately checks output and selected mechanism; no evaluation of arbitrary input',()=>{
 const q=experience.prediction,r='The outer list was copied, but inner rows are shared.';
 assert.equal(gradePrediction(q.output,r,1,q).score,1);
 assert.equal(gradePrediction(q.output,r,0,q).score,.5);
 assert.equal(gradePrediction('[[1],[2]]\n[[1],[2]]',r,0,q).score,0);
 assert.equal(gradePrediction('alert(1)',r,1,q).outputCorrect,false);
 assert.throws(()=>gradePrediction(q.output,'why',1,q));
});
test('help remains visible after refresh and expires after 24 hours for a future independent attempt',()=>{
 const s=emptyState(),now=100*DAY;addEvidence(s,'objects','solution',0,5,now);assert.equal(helpLevel(s,'objects',now+1),5);assert.equal(helpLevel(s,'objects',now+DAY+1),0);
});
test('next action prioritizes missing competencies ahead of a due retrieval',()=>{
 const s=emptyState();assert.equal(nextAction(s,'objects').target,'understand');const ui=lessonUI(s,'objects');ui.activities=['read'];assert.equal(nextAction(s,'objects').target,'worked');ui.activities.push('worked');assert.equal(nextAction(s,'objects').target,'prediction-stage');addEvidence(s,'objects','prediction',1,0,Date.now(),{contentVersion:experience.contentVersion,taskId:'objects:prediction'});addEvidence(s,'objects','quiz',1,0,Date.now(),{contentVersion:experience.contentVersion,taskId:'objects:quiz'});assert.equal(nextAction(s,'objects').target,'implementation');addEvidence(s,'objects','code',1,0,Date.now(),{contentVersion:experience.contentVersion,taskId:'objects:implementation'});assert.equal(nextAction(s,'objects').target,'debug-stage');s.reviews.objects.due=Date.now()-1;assert.equal(nextAction(s,'objects').target,'debug-stage');
});
test('evidence panel exposes contributions and distinguishes reflection from checked repair',()=>{
 const s=emptyState();addEvidence(s,'objects','explanation',.5);addEvidence(s,'objects','debug',1);assert.equal(evidenceRows(s,'objects').find(x=>x.kind==='explanation').status,'Self-reported');assert.equal(evidenceRows(s,'objects').find(x=>x.kind==='debug').contribution,10);
});
test('reference content has a line-aligned walkthrough and a concept-specific hint ladder',()=>{
 assert.equal(experience.worked.code.split('\n').length,experience.worked.steps.length);for(const s of experience.worked.steps)for(const k of ['syntax','state','returned','misunderstanding'])assert(s[k]);assert.equal(experience.implementation.hints.length,5);assert(experience.implementation.hints[2].code.includes('for each input row'));assert(experience.advanced.tests.includes('ALIASES'));
});
test('rendered learner content is escaped, and prediction solution is absent before submission',()=>{
 const s=emptyState();s.notes.objects='<script>bad()</script>';s.drafts.objects='<img src=x onerror=bad()>';const html=renderReferenceLesson(lesson,experience,s);assert(!html.includes('<script>bad()'));assert(html.includes('&lt;script&gt;'));assert(!html.includes('<h4>Correct output</h4>'));assert(!codeHTML('<script>').includes('<script>'));
});
test('an imported future walkthrough position is clamped to an existing line',()=>{
 const s=emptyState();lessonUI(s,'objects').step=99;const html=renderReferenceLesson(lesson,experience,s);assert.equal(s.lessonUI.objects.step,3);assert(html.includes('Observe the shared change'));
});
