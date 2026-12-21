import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLesson} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
import {layout} from '../public/visual-lab/workspace.mjs';
import {inspect} from '../public/visual-lab/execution.mjs';
import {renderInstrument} from '../public/visual-lab/instrument.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
test('94 Python lessons expose execution and each editor in guided and independent modes',()=>{
 const python=read('catalogue').filter(l=>l.module==='python'||l.module.startsWith('python-foundations-'));
 assert.equal(python.length,94);
 for(const l of python){
  const e=read('experiences/'+l.id);
  assert.match(layout(l.id),/data-my-trace="main"/);
  for(const mode of ['beginner','advanced']){
   const s=emptyState();lessonUI(s,l.id).mode=mode;
   const html=renderLesson(l,e,s);
   for(const id of ['visual-practice','debug-code','experiment-code','run-debug-free','run-experiment'])assert.ok(html.includes('id="'+id+'"'),l.id+' '+id);
   assert.ok(html.includes('id="code"')&&html.includes('id="run-code-free"')||html.includes('id="workshop-code"')&&html.includes('data-workshop-run'),l.id);
   assert.deepEqual(s.evidence,[]);
  }
 }
});
function frame(rows,n=1){return [n,'line',['<module>'],rows,'','',{cells:rows.map(()=>[null,[]]),lines:[n]}]}
test('aliases depend on observed identity, separate lists can have equal contents',()=>{
 const f=frame([['x','list','[2]',0],['y','list','[2]',0],['z','list','[2]',1]]);
 const a=inspect([f],0,'x');
 assert.deepEqual(a.aliases,['y']);assert.deepEqual(a.model.names,['x','y']);
 assert.deepEqual(inspect([f],0,'z').aliases,[]);
});
test('caller comparison skips child events and preserves a selected object',()=>{
 const f=frame([['c','int','1',null]]),g=frame([['c','int','2',null]],4);
 const child=[3,'return',['<module>','do'],[],'','2',{cells:[],lines:[2,3]}];
 const a=inspect([f,child,g],2,'c');
 assert.equal(a.changed.length,1);assert.match(a.note,/Returned 2/);
});
test('3D projection stays finite and escapes values at both orbit limits',()=>{
 for(const yaw of [-.64,.22,.64])for(const pitch of [.44,.86]){
  for(const m of [{names:['<script>','a','b'],cells:Array.from({length:8},(_,i)=>[i,'<img>']),changed:[2,4]},
   {stack:Array.from({length:7},()=>({label:'<script>'}))}]){
   const svg=renderInstrument(m,{yaw,pitch});
   assert.doesNotMatch(svg,/NaN|Infinity|undefined|<img>|<script>/);
   assert.match(svg,/polygon/);
  }
 }
});

test('a shared nested mutation is not described as a tuple write',()=>{
 const a=frame([['x','tuple','([1],)',0]]),b=frame([['x','tuple','([1,2],)',0]],2);
 a[6].cells[0]=[1,[['0','[1]',1]]];b[6].cells[0]=[1,[['0','[1,2]',1]]];
 const m=inspect([a,b],1);assert.match(m.note,/still refers/);assert.deepEqual(m.model.changed,[0]);
});
test('deep recursion labels are painted above the last stack plate',()=>{
 const s=renderInstrument({stack:Array.from({length:7},(_,i)=>({label:'recursion '+i}))},{pitch:.86});
 assert.equal((s.match(/<rect /g)||[]).length,7);assert.ok(s.indexOf('<rect ')>s.lastIndexOf('<polygon '));
});

