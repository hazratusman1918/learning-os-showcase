import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gitCase,gitScene} from '../public/visual-lab/git.mjs';
import {renderInstrument} from '../public/visual-lab/instrument.mjs';
import {renderLesson} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
const scene=(kind,repository,pick)=>gitScene(kind,{6:{repository}},pick);
test('only Version control and collaboration exposes Git scenarios in both modes',()=>{
 const lessons=read('catalogue').filter(gitCase);
 assert.deepEqual(lessons.map(l=>l.id),read('curriculum').chapters.find(c=>c.id==='developer-collaboration').lessons);
 for(const lesson of lessons)for(const mode of ['beginner','advanced']){
  const s=emptyState();lessonUI(s,lesson.id).mode=mode;
  const key=lesson.id+(mode==='advanced'?'-advanced':'');
  s.drafts[key]='print(957)';
  const html=renderLesson(lesson,read('experiences/'+lesson.id),s);
  for(const id of ['example','main','scenario'])assert.ok(html.includes('data-my-trace="'+id+'"'));
  for(const id of ['code','run-code-free','experiment-code','run-experiment','experiment-prediction','debug-code','run-debug-free'])assert.ok(html.includes('id="'+id+'"'));
  assert.ok(html.includes('print(957)'));assert.deepEqual(s.evidence,[]);
 }
});
test('staging distinguishes an absent path, empty text and a saved file',()=>{
 const s=scene('stage',{working:[['x','']],index:[],commit:[['x','v1']]});
 assert.deepEqual(s.git.tiles.map(t=>t.value),['""','absent','"v1"']);
 assert.equal(scene('stage',{working:[]}).git,undefined);
});
test('three-way changes include deletion, agreement, and a single changed side',()=>{
 const m=(a,b,c)=>scene('merge',{base:a,ours:b,theirs:c}).heading;
 const a=[['x',0]],b=[['x',1]],c=[['x',2]];
 assert.match(m(a,b,c),/Conflict/);assert.match(m(a,[],c),/Conflict/);
 assert.match(m(a,b,b),/Clean merge → 1/);assert.match(m(a,[],[]),/Clean merge → absent/);
 assert.match(m(a,a,[]),/Clean merge → absent/);assert.match(m([],b,[]),/Clean merge → 1/);
 assert.match(m(a,b,[['x',true]]),/Clean merge/);
 assert.match(m(a,[],[['x',null]]),/Conflict/);
});
test('branch selection, HEAD and parent links remain separate across merge and revert',()=>{
 const data={parents:[['R','M'],['M',['B','C']],['B','A'],['C','A'],['A',null]],head:'R',branches:[['feature','C'],['main','R']]};
 const s=scene('history',data,'M');
 assert.match(s.heading,/Merge parents B and C/);
 assert.equal(s.git.nodes.find(n=>n.active).id,'M');
 assert.equal(s.git.nodes.find(n=>n.head).id,'R');
 assert.equal(s.git.edges.length,5);
 for(const yaw of [-.64,0,.64])for(const pitch of [.44,.86])assert.doesNotMatch(renderInstrument(s,{yaw,pitch}),/NaN|Infinity|undefined/);
});
test('cycles, missing parents and invalid pointers cannot invent history',()=>{
 const check=(parents,head)=>scene('history',{parents,head}).description;
 assert.match(check([['B','A'],['A','B']]),/Cycle/);
 assert.match(check([['A','B']]),/Missing parent/);
 assert.match(check([['A',null]],'Z'),/unknown commit/);
 assert.match(check(Array.from({length:7},(_,i)=>[String(i),null])),/six commits/);
});
test('HTML-like filenames, versions and branch IDs remain inert',()=>{
 const value='<img>';
 for(const s of [scene('stage',{index:[[value,value]]}),scene('history',{parents:[[value,null]],branches:[[value,value]]})]){
  assert.doesNotMatch(renderInstrument(s),/<img>/);
  assert.match(renderInstrument(s),/&lt;img&gt;/);
 }
});
