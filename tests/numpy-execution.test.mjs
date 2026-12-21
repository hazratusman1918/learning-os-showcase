import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLesson} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
const lessons=read('catalogue').filter(l=>l.module==='numpy');
for(const l of lessons)test(l.id+' offers NumPy replay without replacing drafts or awarding evidence',()=>{
 const e=read('experiences/'+l.id);
 for(const view of e.implementation.workshop?['guided','whole','advanced']:['whole','advanced']){
  const s=emptyState();
  lessonUI(s,l.id).mode=view==='advanced'?'advanced':'beginner';
  s.drafts[l.id+(view==='advanced'?'-advanced':'')]='print(651)';
  if(view==='whole')s.drafts[l.id+'-implementation-view']='whole';
  const before={...s.drafts};
  const html=renderLesson(l,e,s);
  for(const id of ['example','main','scenario'])assert.ok(html.includes('data-my-trace="'+id+'"'),l.id+' '+id);
  if(view==='guided')assert.ok(html.includes('id="workshop-code"')&&html.includes('data-workshop-run'));
  else assert.ok(html.includes('id="code"')&&html.includes('id="run-code-free"'));
  for(const id of ['experiment-code','run-experiment','experiment-prediction','debug-code','run-debug-free'])assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(html.includes('print(651)'));
  assert.deepEqual({...s.drafts},before);assert.deepEqual(s.evidence,[]);
 }
});


import {numpyCase,numpyScene,numpyEvents} from '../public/visual-lab/numpy.mjs';
import {renderInstrument} from '../public/visual-lab/instrument.mjs';
const frame=(arrays=[],event='line',stack=['<module>'])=>[3,event,stack,[],'',event==='exception'?'ValueError':'',{arrays}];
const array=(name,grid,shape=[grid.length,grid[0]?.length??0],prefix=[])=>({
 name,shape,size:shape.reduce((s,n)=>s*n,1),dtype:'int32',planes:grid.length?[{grid,prefix}]:[],shared:[],unknown:[]
});
const spec=numpyCase({module:'numpy',id:'indexing'});
test('array scenarios are limited to eight catalogue lessons and stay separate from assessment',()=>{
 assert.equal(lessons.length,8);
 assert.equal(numpyCase({module:'python',id:'arrays'}),null);
 assert.equal(numpyCase({module:'numpy',id:'constructor'}),null);
 assert.equal(new Set(lessons.map(l=>numpyCase(l).code)).size,8);
 for(const l of lessons){
  const x=numpyCase(l);assert.match(x.code,/^import numpy as np\n/);assert.equal(x.tab,'Arrays');
  assert.notEqual(x.code,read('experiences/'+l.id).worked.code);
 }
});
test('changes in later rows are indexed, announced and included in event navigation',()=>{
 const grid=[['0','1','2'],['3','4','5'],['6','7','8']];
 const before=frame([array('a',grid)]),after=frame([array('a',[...grid.slice(0,2),['6','7','99']])]);
 const frames=[before,before,after];
 assert.deepEqual(numpyEvents(frames).map(e=>e.index),[0,2]);
 const view=numpyScene(spec,frames,2);
 assert.equal(view.array.selected.label,'[2, 2]');assert.match(view.description,/99 \(changed\)/);
 assert.equal(view.array.cells.filter(x=>x.changed).length,1);
 assert.equal(numpyScene(spec,frames,2,'a','','[0, 0]').array.selected.value,'0');
});
test('new function invocations do not inherit a previous array diff',()=>{
 const f=(v,e)=>frame([array('a',[[v]])],e,['<module>','run']);
 assert.equal(numpyScene(spec,[f('0','return'),f('8','line')],1).array.selected.changed,false);
});
test('slice selectors preserve leading dimensions and disclose truncated previews',()=>{
 const a=array('cube',[['1','2']],[2,3,4],[0]);
 a.planes.push({grid:[['3','4']],prefix:[1]});
 const view=numpyScene(spec,[frame([a])],0,'cube[1, …]','','[1, 0, 1]');
 assert.equal(view.array.selected.value,'4');assert.match(view.description,/2 of 24/);
 assert.deepEqual(view.choices,['cube[0, …]','cube[1, …]']);
});
test('scalar arrays, empty arrays and uncalled functions remain distinct',()=>{
 const scalar=numpyScene(spec,[frame([array('s',[['0']],[])])],0);
 assert.equal(scalar.array.selected.label,'[()]');assert.match(scalar.heading,/shape \(\)/);
 const empty=numpyScene(spec,[frame([array('x',[],[0,3])])],0);
 assert.equal(empty.array.cells.length,0);assert.match(renderInstrument(empty),/Empty array/);
 assert.match(numpyScene(spec,[frame()],0).note,/add a call/);
});
test('overlap reporting and guidance distinguish edited code and failed runs',()=>{
 const a=array('view',[['3']],[1]);a.shared=['a'];a.unknown=['hard'];
 const f=frame([a]);
 const study=src=>numpyScene(spec,[f],0,'view',src);
 assert.match(study(spec.code).note,/a\[1\]/);
 assert.doesNotMatch(study(spec.code+'\n').note,/a\[1\]/);
 assert.match(study('').description,/Shares elements with a.*unresolved with hard/);
 assert.match(numpyScene(spec,[frame([a],'exception')],0).note,/ValueError/);
});
test('array labels escape markup and stay finite throughout the desktop orbit',()=>{
 const view=numpyScene(spec,[frame([array('a',Array.from({length:4},()=>['False','True','<img>','4','5']))])],0);
 for(const yaw of [-.64,0,.64])for(const pitch of [.44,.86]){
  const svg=renderInstrument(view,{yaw,pitch});
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<img>/);assert.match(svg,/&lt;img&gt;/);
  assert.equal((svg.match(/<text /g)||[]).length,40);
 }
});
