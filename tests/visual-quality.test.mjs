import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateExperience} from '../public/lesson-content.mjs';
import {VisualReading,validateVisualReading} from '../public/visual-reading.mjs';
import {DomainPanels} from '../public/lesson-components.mjs';
const read=id=>JSON.parse(readFileSync(new URL('../content/experiences/'+id+'.json',import.meta.url)));
test('chart reading validates and escapes teaching text without introducing evidence',()=>{
 const e=read('vr-relationships'),before=JSON.stringify(e);validateExperience(e,e.lessonId);const html=VisualReading(e);assert.equal(JSON.stringify(e),before);assert(html.indexOf(e.visualReading.question)<html.indexOf('<svg'));assert(html.indexOf('<svg')<html.indexOf(e.visualReading.terminology));
 const bad=structuredClone(e.visualReading);delete bad.limit;assert.throws(()=>validateVisualReading(bad));
 e.visualReading.question='<img src=x onerror=alert(1)>';assert(!VisualReading(e).includes('<img'));assert(VisualReading(e).includes('&lt;img'));
});
test('same-data comparisons conserve counts and identify hidden variation',()=>{
 const e=read('vr-comparisons');assert.deepEqual(e.chartLab.variants[1].series[0].points.map(p=>p.y),[104/5,110/5]);
 const m=read('vr-misleading');const order=m.extensions.find(x=>x.title.includes('category'));assert.deepEqual(order.visual.series[0].points.map(p=>p.y).sort((a,b)=>a-b),order.comparison.visual.series[0].points.map(p=>p.y).sort((a,b)=>a-b));
 const uncertainty=m.extensions[2];assert.deepEqual(uncertainty.visual.yDomain,uncertainty.comparison.visual.yDomain);assert.equal(uncertainty.visual.kind,uncertainty.comparison.visual.kind);
 const aspect=m.extensions[0];assert.deepEqual(aspect.visual.series,aspect.comparison.visual.series);assert.deepEqual(aspect.visual.yDomain,aspect.comparison.visual.yDomain);
 assert(m.extensions.every(x=>x.optional));assert(DomainPanels(m,0).includes('data-comparison-visual'));
 const bad=structuredClone(m);bad.extensions[0].comparison.visual.series[0].points[0].y=NaN;assert.throws(()=>validateExperience(bad,bad.lessonId));
});
test('all visual lessons explain their graph before plotting and keep reference vocabulary optional',()=>{
 const ids=JSON.parse(readFileSync(new URL('../content/lesson-manifest.json',import.meta.url))).lessons.filter(x=>x.id.startsWith('vr-')).map(x=>x.id);assert.equal(ids.length,18);
 for(const id of ids){const e=read(id);validateExperience(e,id);assert(e.visualReading);assert(!e.foundation,'Do not add a foundation glossary wall');assert.equal(e.contentVersion,1);}
});
