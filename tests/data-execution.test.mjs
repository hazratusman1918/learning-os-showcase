import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLesson} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
const ids=read('curriculum').chapters.filter(c=>['developer-data','developer-capstone'].includes(c.id)).flatMap(c=>c.lessons);
const lessons=read('catalogue').filter(l=>ids.includes(l.id));
for(const lesson of lessons)test(lesson.id+' supports tracing both modes without grading or replacing drafts',()=>{
 for(const view of lesson.id==='dev-capstone'?['guided','whole','advanced']:['whole','advanced']){
  const mode=view==='advanced'?'advanced':'beginner';
  const s=emptyState();lessonUI(s,lesson.id).mode=mode;
  s.drafts[lesson.id+(mode==='advanced'?'-advanced':'')]='print(264)';
  if(view==='whole')s.drafts[lesson.id+'-implementation-view']='whole';
  const before={...s.drafts};
  const html=renderLesson(lesson,read('experiences/'+lesson.id),s);
  for(const id of ['example','main','scenario'])assert.ok(html.includes('data-my-trace="'+id+'"'),lesson.id+' '+id);
  if(view==='guided'){
   assert.ok(html.includes('id="workshop-code"')&&html.includes('data-workshop-run'));
  }else assert.ok(html.includes('id="code"')&&html.includes('id="run-code-free"'));
  assert.deepEqual({...s.drafts},before);
  for(const id of ['experiment-code','run-experiment','experiment-prediction','debug-code','run-debug-free'])assert.ok(html.includes('id="'+id+'"'));
  assert.ok(html.includes('print(264)'));assert.deepEqual(s.evidence,[]);
 }
});

import {dataCase,dataEvents,dataScene} from '../public/visual-lab/data.mjs';
import {renderInstrument} from '../public/visual-lab/instrument.mjs';
const frame=(values={},event='line',detail='',out='')=>[1,event,['<module>'],Object.entries(values).map(([name,v])=>[name,'str',v]),out,detail,{lines:[1]}];
const spec=id=>dataCase({id:'dev-'+id,module:'developer'});
test('data scenarios match the last two chapters exclusively',()=>{
 assert.equal(ids.length,6);
 assert.deepEqual(read('catalogue').filter(dataCase).map(l=>l.id),ids);
 assert.equal(dataCase({id:'dev-api',module:'python'}),null);
 assert.equal(spec('missing'),null);
});
test('replay presents the current snapshot and allows comparisons without looking ahead',()=>{
 const frames=[frame({status:'200'}),frame({status:'200',amount:'-1',rejected:'[-1]'})];
 const view=dataScene(spec('api'),frames,0,'Validation');
 assert.ok(view.tiles.every(t=>t.value==='—'));
 const next=dataScene(spec('api'),frames,1,'Validation');
 assert.equal(next.tiles[2].value,'[-1]');
 assert.equal(next.tiles[2].tone,'change');
 assert.equal(dataScene(spec('api'),frames,1,'Response').tiles[0].tone,'value');
});
test('only an unchanged scenario gets its specific experiment guidance',()=>{
 const s=spec('structures'),frames=[frame({counts:'<Counter>'})];
 assert.match(dataScene(s,frames,0,null,s.code).note,/second b/);
 for(const source of [s.code+'\n# edit',read('experiences/dev-structures').worked.code]){
  assert.doesNotMatch(dataScene(s,frames,0,null,source).note,/second b/);
 }
});
test('landmarks track changed previews, printed output and exceptions, even on repeated lines',()=>{
 const v={visits:'1'};
 const frames=[frame(v),frame(v),frame({visits:'2'}),frame({visits:'2'},'line','','2'),frame({},'exception','ValueError','2')];
 const items=dataEvents(frames);
 assert.deepEqual(items.map(item=>item.index),[0,2,3,4]);
 assert.match(items.at(-1).label,/ValueError/);
 assert.match(dataScene(spec('complexity'),frames,4).note,/ValueError/);
});
test('arbitrary code can still inspect local values and output without scenario names',()=>{
 const frames=[frame({cost:'9'}),frame({cost:'9'},'end','','9\n')];
 for(const lesson of lessons){
  const view=dataScene(dataCase(lesson),frames,1);
  assert.deepEqual(view.tiles.map(t=>t.value),['Program','9','9']);
  assert.deepEqual(view.choices,[]);
 }
});
test('all subject panels escape values and keep geometry finite',()=>{
 for(const lesson of lessons){
  const s=dataCase(lesson);
  for(const [key,names] of s.panels){
   const values=Object.fromEntries(names.split(' ').map(n=>[n,'<img>']));
   const model=dataScene(s,[frame(values)],0,key);
   assert.equal(model.key,key);
   for(const yaw of [-.64,.64])for(const pitch of [.44,.86]){
    const svg=renderInstrument(model,{yaw,pitch});
    assert.doesNotMatch(svg,/NaN|Infinity|undefined|<img>/);
    assert.match(svg,/&lt;img&gt;/);
   }
  }
 }
});
