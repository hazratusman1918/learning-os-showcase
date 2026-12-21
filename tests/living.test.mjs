import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dashboardHTML} from '../public/dashboard.mjs';
import {sessionPlan,remaining,trail} from '../public/living.mjs';
import {emptyState} from '../public/engine.mjs';
import {resumePosition} from '../public/curriculum-model.mjs';
import {subjectGroups,currentPosition} from '../public/sidebar-path.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../content/'+file+'.json',import.meta.url)));
const lessons=read('catalogue'),curriculum=read('curriculum');
test('session time boxes preserve exact totals and only offer Python labs when present',()=>{
 const state=emptyState();
 let labs=0;
 for(const l of lessons){
  const resume=resumePosition(lessons,{...state,lastLesson:l.id});
  if(l.review?.transfer)labs++;
  for(const min of [15,30,60]){
   const blocks=sessionPlan(min,{resume,due:[]});
   if(min>15&&!l.review?.transfer){
    assert.ok(!blocks.at(-1).href.startsWith('#notebook'));
    assert.equal(blocks.at(-1).href.endsWith('/reflection'),!l.experience?.investigation);
   }
   assert.equal(blocks.reduce((n,b)=>n+b.minutes,0),min);
   assert.equal(blocks.some(b=>b.title.includes('3D')),!!l.review?.transfer);
   assert.equal(blocks.some(b=>b.href.endsWith('/implementation')),min>15&&!!l.review?.transfer);
  }
 }
 assert.equal(labs,94);
});
test('Today retains the saved section, prioritizes the oldest due review and leaves evidence untouched',()=>{
 const state=emptyState(),[a,b,c]=lessons;
 state.lastLesson=c.id;state.lessonUI[c.id]={section:'implementation'};
 state.reviews[a.id]={due:200};state.reviews[b.id]={due:100};
 const before=structuredClone(state),html=dashboardHTML({state,lessons,curriculum});
 assert.ok(html.includes('#lesson/'+c.id+'/resume'));
 assert.ok(html.includes('#review/'+b.id));
 assert.match(html,/review-count">2<small>ready for retrieval/);
 assert.deepEqual(state,before);
});
test('the nearby route preserves canonical subject order across the entire catalogue',()=>{
 const groups=subjectGroups(curriculum,lessons);
 for(const lesson of lessons){
  const pos=currentPosition(groups,lesson.id);
  const svg=trail(pos,new Set([lesson.id]));
  const ids=[...svg.matchAll(/href="#lesson\/([^"]+)"/g)].map(m=>m[1]);
  const start=pos.subject.lessons.findIndex(l=>l.id===ids[0]);
  assert.equal(ids.length,Math.min(pos.subject.lessons.length,5));
  assert.deepEqual(ids,pos.subject.lessons.slice(start,start+ids.length).map(l=>l.id));
  assert.ok(ids.includes(lesson.id));assert.equal(svg.match(/aria-current="step"/g).length,1);
  assert.match(svg,/Session completed/);
 }
});
test('a pinned Expedition keeps its action and the dashboard escapes lesson metadata',()=>{
 const state=emptyState(),expedition={start:true,title:'<unsafe>',button:'Continue review',href:'#review/objects',footer:'',review:true};
 const html=dashboardHTML({lessons,curriculum,state,expedition});
 assert.ok(!html.includes('<unsafe>'));assert.match(html,/&lt;unsafe&gt;/);
 assert.match(html,/href="#review\/objects" data-exp-start/);
 assert.equal(html.match(/data-exp-start/g).length,1);
 assert.ok(html.includes('Optional timer'));
 assert.equal(sessionPlan(30,{expedition,resume:resumePosition(lessons,state),due:[]}).length,1);
});
test('timer uses a deadline, respects pause and handles delayed callbacks',()=>{
 assert.equal(remaining({until:null,paused:null},0),null);
 assert.equal(remaining({until:31000},1001),30);
 assert.equal(remaining({until:31000},90000),0);
 assert.equal(remaining({until:null,paused:12},90000),12);
});
