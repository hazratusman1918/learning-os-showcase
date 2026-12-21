import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLesson} from '../public/lesson-components.mjs';
import {emptyState} from '../public/engine.mjs';
import {lessonUI} from '../public/lesson-learning.mjs';
import {pandasCases,pandasCase} from '../public/visual-lab/pandas-cases.mjs';
import {pandasEvents,pandasScene,pandasText,pandasView} from '../public/visual-lab/pandas.mjs';

const read=p=>JSON.parse(readFileSync(new URL('../content/'+p+'.json',import.meta.url)));
const catalogue=read('catalogue'),lessons=catalogue.filter(l=>l.module.startsWith('pandas-'));
test('every Pandas lesson has one distinct ungraded scenario in the right chapter',()=>{
 assert.equal(lessons.length,23);
 assert.deepEqual(Object.keys(pandasCases).sort(),lessons.map(l=>l.id).sort());
 assert.equal(catalogue.filter(pandasCase).length,23);
 assert.equal(pandasCase({module:'pandas-1',id:'constructor'}),null);
 assert.equal(pandasCase({module:'pandas-2',id:'pd-tables'}),null);
 assert.equal(new Set(lessons.map(l=>pandasCase(l).code)).size,23);
 for(const l of lessons){
  const spec=pandasCase(l);
  assert.equal(spec.tab,'Tables');
  assert.match(spec.code,/^import pandas as pd\n/);
  assert.notEqual(spec.code,read('experiences/'+l.id).worked.code);
  assert.ok(spec.action&&spec.prompt&&spec.hint);
 }
});
for(const l of lessons)test(l.id+' offers practice, example and editor replay while preserving drafts and evidence',()=>{
 const e=read('experiences/'+l.id);
 for(const mode of e.implementation.workshop?['guided','beginner','advanced']:['beginner','advanced']){
  const s=emptyState();
  lessonUI(s,l.id).mode=mode==='advanced'?'advanced':'beginner';
  if(mode==='beginner')s.drafts[l.id+'-implementation-view']='whole';
  s.drafts[l.id+(mode==='advanced'?'-advanced':'')]='print(651)';
  const before={...s.drafts};
  const html=renderLesson(l,e,s);
  for(const id of ['example','main','scenario'])assert.ok(html.includes('data-my-trace="'+id+'"'));
  if(mode==='guided')assert.ok(html.includes('id="workshop-code"')&&html.includes('data-workshop-run'));
  else assert.ok(html.includes('id="code"')&&html.includes('id="run-code-free"'));
  for(const id of ['experiment-code','run-experiment','experiment-prediction','debug-code','run-debug-free'])assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(html.includes('print(651)'));
  assert.deepEqual({...s.drafts},before);
  assert.deepEqual(s.evidence,[]);assert.deepEqual(s.completed,[]);
 }
});

const spec=pandasCases['pd-tables'];
const table=over=>({name:'sales',kind:'DataFrame',shape:[2,2],ref:0,index:["'A'","'A'"],indexNames:["'zone'"],columnNames:[null],
 columns:["'qty'","'qty'"],dtypes:['int64','float64'],grid:[['1','nan'],['2','3.0']],missing:[[false,true],[false,false]],clipped:false,...over});
const frame=(tables,event='line',stack=['<module>'])=>[2,event,stack,[],'',event==='exception'?'KeyError':'',{tables}];
test('duplicate labels stay addressable by position, with missing status and prior value',()=>{
 const f=[frame([table()]),frame([table({grid:[['1','0.0'],['2','3.0']],missing:[[false,false],[false,false]]})])];
 const model=pandasScene(spec,f,1,null,spec.code);
 assert.equal(model.note,spec.hint);assert.equal(model.selected.label,'0,1');
 assert.match(model.description,/iloc\[0, 1\] = 0.0.*changed from nan/);
 assert.deepEqual(model.cells.map(x=>x.label),['0,0','0,1','1,0','1,1']);
 assert.match(pandasScene(spec,f,0,null,'code','0,1').description,/missing/);
 assert.equal(pandasScene(spec,f,1,null,'code','1,1').selected.value,'3.0');
 assert.notEqual(pandasScene(spec,f,1,null,spec.code+'\n').note,spec.hint);
});
test('shape changes, label changes, dtype changes and disappearing tables create jump targets',()=>{
 const a=table(),b=table({index:['0','1']}),c={...b,dtypes:['int32','float64']};
 const d={...c,shape:[20,10],clipped:true};
 const f=[a,a,b,c,d].map(t=>frame([t]));
 f.push(frame([]),frame([],'exception'));
 assert.deepEqual(pandasEvents(f).map(x=>x.index),[0,2,3,4,5,6]);
 assert.match(pandasScene(spec,f,4).heading,/\(2, 2\) → \(20, 10\).*Partial preview/);
 assert.match(pandasScene(spec,f,6).note,/KeyError/);
 assert.match(pandasScene(spec,f,2).description,/changed from/);
 assert.equal(pandasScene(spec,f,3).cells.filter(c=>c.changed).length,2);
});
test('aliases require recorded identity and name comparisons stop at a return',()=>{
 const a=table(),b={...a,name:'other'},g=table({ref:null,name:'copy'});
 const f=[frame([a,b,g]),frame([a],'return',['<module>','calc']),frame([table({index:['1','2']})],'line',['<module>','calc'])];
 assert.match(pandasScene(spec,f,0,'sales').heading,/Same object as other$/);
 assert.doesNotMatch(pandasScene(spec,f,0,'copy').heading,/Same object/);
 assert.ok(!pandasScene(spec,f,2).cells.some(c=>c.changed));
});
test('tables escape labels and values, expose row headers and have one keyboard stop',()=>{
 const t=table({index:["<img>","'B'"],columns:['"><svg>','other'],grid:[['<script>','nan'],['2','3.0']]});
 const f=frame([t]);
 const html=pandasView(pandasScene(spec,[f],0));
 for(const text of [html,pandasText(f)]){
  assert.doesNotMatch(text,/<(img|svg|script)>/);
  assert.match(text,/&lt;script&gt;/);assert.match(text,/scope="row"/);assert.match(text,/missing/);
 }
 assert.equal(html.match(/tabindex="0"/g).length,1);
 assert.doesNotMatch(pandasText(f),/<button/);
});
test('empty tables, unavailable axes and one-dimensional Series give accurate descriptions',()=>{
 const empty=table({index:[],shape:[0,2],grid:[],missing:[]});
 assert.equal(pandasScene(spec,[frame([empty])],0).selected,undefined);
 const unsupported=frame([]);unsupported[6].tablesPartial=true;
 assert.match(pandasScene(spec,[unsupported],0).heading,/unavailable/);
 const series=table({kind:'Series',shape:[1],grid:[['7']],index:['9'],columns:['value'],dtypes:['int64'],missing:[[false]]});
 const model=pandasScene(spec,[frame([series])],0);
 assert.match(model.heading,/Series \(1,\)/);assert.match(model.description,/sales.iloc\[0\] = 7/);
});
