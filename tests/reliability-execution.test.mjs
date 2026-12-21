import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLesson} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
const ids=read('curriculum').chapters.find(c=>c.id==='developer-reliability').lessons;
test('Reliable programs offers example, draft and scenario in both modes without writing evidence',()=>{
 assert.deepEqual(ids,['dev-debugging','dev-testing','dev-structure']);
 for(const lesson of read('catalogue').filter(l=>ids.includes(l.id)))for(const mode of ['beginner','advanced']){
  const s=emptyState();lessonUI(s,lesson.id).mode=mode;
  s.drafts[lesson.id+(mode==='advanced'?'-advanced':'')]='print(957)';
  const html=renderLesson(lesson,read('experiences/'+lesson.id),s);
  for(const id of ['example','main','scenario'])assert.ok(html.includes('data-my-trace="'+id+'"'),lesson.id+' '+id);
  for(const id of ['code','run-code-free','experiment-code','run-experiment','experiment-prediction','debug-code','run-debug-free'])assert.ok(html.includes('id="'+id+'"'));
  assert.ok(html.includes('print(957)'));assert.deepEqual(s.evidence,[]);
 }
});
import {reliableCase,reliableScene,landmarks} from '../public/visual-lab/reliability.mjs';
import {renderInstrument} from '../public/visual-lab/instrument.mjs';

const frame=(line,event='line',stack=['<module>'],locals={},detail='')=>
 [line,event,stack,Object.entries(locals).map(([name,value])=>[name,'str',value]),'',detail,{lines:stack.map(()=>line)}];
test('reliability cases are scoped to the three curriculum IDs',()=>{
 assert.deepEqual(read('catalogue').filter(reliableCase).map(l=>l.id),ids);
 assert.equal(reliableCase({id:'dev-testing',module:'python'}),null);
 assert.equal(reliableCase({id:'constructor',module:'developer'}),null);
});
test('debugger distinguishes raising, unwinding and continued execution without looking ahead',()=>{
 const stack=['<module>','parse'];
 const f=[frame(1),frame(2,'line',stack),frame(2,'exception',stack,{raw:'?'},'ValueError'),frame(2,'unwind',stack),frame(4)];
 assert.deepEqual(landmarks(f).map(s=>s.index),[1,2,3]);
 assert.doesNotMatch(reliableScene('debug',f,1).description,/ValueError/);
 assert.match(reliableScene('debug',f,2).description,/ValueError in parse/);
 assert.match(reliableScene('debug',f,3).heading,/Leaving frame/);
 assert.match(reliableScene('debug',f,4).description,/ValueError in parse/);
});
test('a matching value preview never establishes a passing assertion',()=>{
 const f=[frame(1,'line',['<module>','check'],{expected:'…',actual:'…'})];
 assert.doesNotMatch(reliableScene('test',f,0).heading,/PASS|FAIL/);
 f.push(frame(2,'exception',['<module>','check'],{expected:'1.5',actual:'1'},'AssertionError'));
 assert.equal(reliableScene('test',f,1).tiles[2].tone,'error');
});
test('call flow separates the caller, function and actual return value',()=>{
 const f=[frame(3,'return',['<module>','report','amounts'],{},'[2, 3]'),frame(4,'line',['<module>','report'])];
 assert.deepEqual(reliableScene('flow',f,0).tiles.map(t=>t.value),['report · L3','amounts · L3','[2, 3]']);
 assert.match(reliableScene('flow',f,1).description,/Received from amounts/);
});
test('event views escape source-derived values at orbit extremes',()=>{
 for(const kind of ['debug','test','flow']){
  const model=reliableScene(kind,[frame(1,'line',['<module>'],{actual:'<img>'})],0);
  for(const yaw of [-.64,.64])for(const pitch of [.44,.86]){
   const svg=renderInstrument(model,{yaw,pitch});
   assert.doesNotMatch(svg,/NaN|Infinity|undefined|<img>/);
   assert.match(svg,/&lt;img&gt;/);
  }
 }
});
