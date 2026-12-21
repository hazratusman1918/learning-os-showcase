import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLesson,toolingTrace} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
import {inspect} from '../public/visual-lab/execution.mjs';
import {renderInstrument} from '../public/visual-lab/instrument.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
test('only the Environment & tooling chapter gains developer replay in both modes',()=>{
 const catalogue=read('catalogue');
 const ids=read('curriculum').chapters.find(c=>c.id==='developer-environment').lessons;
 assert.deepEqual(catalogue.filter(toolingTrace).map(l=>l.id),ids);
 for(const l of catalogue.filter(toolingTrace)){
  const e=read('experiences/'+l.id);
  for(const mode of ['beginner','advanced']){
   const s=emptyState();lessonUI(s,l.id).mode=mode;
   const draft=l.id+(mode==='advanced'?'-advanced':'');
   s.drafts[draft]='print(437)';
   const html=renderLesson(l,e,s);
   for(const id of ['code','run-code-free','debug-code','run-debug-free','experiment-code','experiment-prediction','run-experiment'])assert.ok(html.includes('id="'+id+'"'),l.id+' '+id);
   assert.match(html,/data-my-trace="example"/);
   assert.match(html,/data-my-trace="main"/);
   assert.doesNotMatch(html,/id="visual-practice"/);
   assert.match(html,/print\(437\)/);assert.deepEqual(s.evidence,[]);
  }
 }
});
function pair(a,b){
 const rows=[['required','dict','a',0],['installed','dict','b',1]];
 const cells=[a,b].map(values=>[values.length,[],values]);
 return inspect([[2,'line',['<module>'],rows,'','',{cells,lines:[2]}]],0).model;
}
test('align pins by exact name and mark absent entries on the correct side',()=>{
 const m=pair([['a','1'],['b','2']],[['b','2'],['c','3']]);
 assert.deepEqual(m.changed,[0,2,3,5]);
 assert.deepEqual(m.cells.map(c=>c[1]),['"1"','"2"','—','—','"2"','"3"']);
 assert.deepEqual(pair([['a','1'],['b','2']],[['b','2'],['a','1']]).changed,[]);
 assert.equal(pair([['a','1'],['b','2'],['c','3']],[['d','1'],['e','2']]).pair,undefined);
});
test('two-row comparison escapes learner keys and stays finite when rotated',()=>{
 const m=pair([['<img>','"1"']],[['<img>','2']]);
 for(const yaw of [-.64,0,.64]){
  const svg=renderInstrument(m,{yaw});
  assert.doesNotMatch(svg,/<img>|NaN|Infinity|undefined/);assert.match(svg,/&lt;img&gt;/);
 }
});
