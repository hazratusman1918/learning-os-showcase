import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateMechanism,renderMechanism} from '../public/mechanism-diagrams.mjs';
import {renderChart,validateChart} from '../public/data-charts.mjs';
import {validateExperience} from '../public/lesson-content.mjs';
const lesson=id=>JSON.parse(readFileSync(new URL('../content/experiences/'+id+'.json',import.meta.url)));
test('mechanisms preserve line alignment, valid geometry and text alternatives',()=>{
 for(const id of ['dev-imports','dev-git-model','dev-git-recovery','dev-debugging','dev-testing','dev-api','dev-sql','dev-capstone']){
  const e=lesson(id);validateExperience(e,id);
  for(const v of [e.worked.visual,...(e.extensions||[]).map(x=>x.visual)]){
   validateMechanism(v,e.worked.steps.length);
   for(let i=0;i<v.frames.length;i++){const html=renderMechanism(v,i);assert(html.includes('<svg'));assert(html.includes('role="img"'));assert(html.includes('Read diagram as text'));assert(html.includes(`data-visual-step="${i}"`));}
  }
 }
});
test('diagram input rejects dangling relations and geometry outside the view; labels are escaped',()=>{
 const v=lesson('dev-imports').worked.visual;
 const bad=structuredClone(v);bad.frames[1].edges[0].to='missing';assert.throws(()=>validateMechanism(bad,4));
 const overflow=structuredClone(v);overflow.frames[0].nodes[0].x=1000;assert.throws(()=>validateMechanism(overflow,4));
 const malicious=structuredClone(v);malicious.frames[0].nodes[0].label='<img src=x onerror=alert(1)>';const html=renderMechanism(malicious,0);assert(!html.includes('<img'));assert(html.includes('&lt;img'));
});
test('import namespace, Git snapshots and SQL rows actually change with selected line',()=>{
 const imp=lesson('dev-imports').worked.visual;assert(renderMechanism(imp,1).includes('double is absent'));assert(renderMechanism(imp,2).includes('double → function'));
 const git=lesson('dev-git-model').worked.visual;assert.equal(git.frames[2].nodes.find(n=>n.id==='working').lines[0],'a.py → new');assert.equal(git.frames[2].nodes.find(n=>n.id==='commit').lines[0],'a.py → old');
 const sql=lesson('dev-sql').worked.visual;assert(sql.frames[2].nodes[0].lines.includes('0 rows'));assert.deepEqual(sql.frames[3].nodes[0].lines,['a | 2.0','a | 3.0']);assert(sql.frames[4].nodes[1].lines.includes('one row: (5.0,)'));
});
test('worked numeric visuals preserve observations and histogram mass',()=>{
 const hist=lesson('vr-distributions').worked.visual,ps=hist.series[0].points;
 assert.deepEqual(ps.map(p=>p.y),[2,3,2,1]);assert.equal(ps.reduce((s,p)=>s+p.y,0),8);assert.deepEqual(ps.map(p=>[p.binStart,p.binEnd]),[[0,10],[10,20],[20,30],[30,40]]);
 assert.deepEqual(lesson('vr-encodings').worked.visual.series[0].points.map(p=>p.y),[20,40,60]);
 assert.deepEqual(lesson('vr-capstone').worked.visual.series[0].points.map(p=>[p.x,p.y]),[[2,18],[3,21],[4,24],[5,29]]);
 assert.deepEqual(lesson('vr-matplotlib').worked.visual.series[0].points.map(p=>p.y),[2,5,4]);
 for(const id of ['vr-misleading','vr-critique']){const e=lesson(id);assert.deepEqual(e.worked.visual.series,e.visualReading.visual.series);assert.deepEqual(e.worked.visual.yDomain,[0,120]);assert.deepEqual(e.visualReading.visual.yDomain,[90,110]);assert(!JSON.stringify(e).includes('threefold'));}
});
test('growth chart distinguishes enumeration from fixed arithmetic; real chart renderer is reused',()=>{
 const e=lesson('dev-complexity');assert.equal(e.worked.visual.series[1].points.at(-1).y,120);assert(renderChart(e.worked.visual).includes('data-chart-kind="line"'));assert(e.worked.steps[1].misunderstanding.includes('not itself an O(n²) loop'));
});
test('authored quantitative ticks and bin descriptions preserve readable chart semantics',()=>{
 const chart=lesson('vr-encodings').worked.visual,html=renderChart(chart);
 assert(html.includes('>0</text>'));assert(html.includes('>1</text>'));assert(html.includes('>2</text>'));assert(!html.includes('>0.48</text>'));
 assert.throws(()=>validateChart({...chart,xTicks:[2,1]}));assert.throws(()=>validateChart({...chart,yTicks:[NaN]}));assert.throws(()=>validateChart({...chart,xDomain:[0,2],xTicks:[3]}));
 const hist=renderChart(lesson('vr-distributions').worked.visual);assert(hist.includes('Accessible data table (4 bins)'));assert(hist.includes('0 to 10'));
 const e=lesson('dev-imports');delete e.worked.predict;assert.throws(()=>validateExperience(e,e.lessonId));
});
