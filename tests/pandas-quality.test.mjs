import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {validateFoundationPrimer,FoundationPrimer,FoundationDepth} from '../public/foundation-primer.mjs';
import {DataFramePreview} from '../public/dataframe-maps.mjs';
import {ImplementationTask} from '../public/lesson-components.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const lessons=readdirSync(new URL('../content/experiences',import.meta.url)).filter(f=>f.startsWith('pd-')).map(f=>read('content/experiences/'+f));
test('Pandas keeps compact contextual introductions and optional comparisons',()=>{
 assert.equal(lessons.length,23);
 for(const e of lessons){
  validateFoundationPrimer(e.foundation);const f=e.foundation.focus,html=FoundationPrimer(e);
  assert.equal(f.terms.length,3,e.lessonId);
  assert([f.problem,...f.explanation,f.bridge,...f.terms.flat()].join(' ').split(/\s+/).length<240,e.lessonId);
  assert(f.tables.length>=1&&f.tables.length<=3);
  assert.equal((html.match(/<dd>/g)||[]).length,3);
  assert(!html.includes('foundation-glossary'));
  assert(html.indexOf('primer-table-scene')<html.indexOf('essential-terms'));
  assert(FoundationDepth(e).includes('Go deeper'));
  assert(e.experiments[0].question.length>80,e.lessonId+' context before experiment');
 }
});
test('table scenes escape data, expose spaces and distinguish labels, positions and result types',()=>{
 const e=structuredClone(lessons.find(e=>e.lessonId==='pd-loc-iloc'));
 e.foundation.focus.tables[0].tables[0].rows[0][0]='<script>unsafe</script>';
 const html=FoundationPrimer(e);assert(html.includes('&lt;script&gt;unsafe'));assert(!html.includes('<script>'));
 assert(html.includes('position 1'));assert(html.includes('df-selected'));assert(html.includes('table-comparison'));
 const t={label:'raw',type:'DataFrame',columns:['city'],index:['0'],rows:[[' Lahore ']],shape:[1,1]};
 assert(DataFramePreview(t).includes('&quot; Lahore &quot;'));
 assert(FoundationPrimer(lessons.find(e=>e.lessonId==='pd-tables')).includes('Series · (3,)'));
 assert(FoundationPrimer(lessons.find(e=>e.lessonId==='pd-merge')).includes('+ second input'));
 e.foundation.focus.tables[0].tables[0].index.pop();assert.throws(()=>validateFoundationPrimer(e.foundation));
});
test('cleaning policies and scaffolds match the original task rather than an imagined workflow',()=>{
 const messy=lessons.find(e=>e.lessonId==='pd-messy'),merge=lessons.find(e=>e.lessonId==='pd-merge'),cap=lessons.find(e=>e.lessonId==='pd-capstone');
 assert(messy.foundation.focus.practice.includes('including negative'));
 assert(merge.foundation.focus.practice.includes('same inner join'));
 for(const task of [cap.implementation,cap.advanced])assert(task.before.some(x=>x.includes('0–10000')&&x.includes('missing city')));
 assert(FoundationDepth(messy).includes('teaching-pipeline'));
 const workshop=ImplementationTask({l:{id:cap.lessonId},e:cap,state:{drafts:{}},ui:{activities:[]},advanced:false,task:cap.implementation,level:0,key:cap.lessonId});
 assert(workshop.includes('Task policy')&&workshop.includes('0–10000')&&workshop.includes('missing city'),'Guided workshop also exposes the exact policy');
 assert(!FoundationDepth(lessons.find(e=>e.lessonId==='pd-tables')).includes('Additional vocabulary'),'Do not render an empty glossary');
});
