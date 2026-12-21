import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateExperience} from '../public/lesson-content.mjs';
import {VisualExplanation} from '../public/lesson-components.mjs';
import {renderDiagram,validateDiagram} from '../public/visual-maps.mjs';
const ids=['objects','functions','arrays','indexing','masks','broadcasting','axes','reshape','linear','random'];
const experiences=Object.fromEntries(ids.map(id=>[id,JSON.parse(readFileSync(new URL('../content/experiences/'+id+'.json',import.meta.url)))]));
test('all ten examples have diagrams synchronized with every authored code line',()=>{
 for(const [id,e] of Object.entries(experiences)){validateExperience(e,id);assert.notEqual(e.worked.visual.type,'trace');
  e.worked.steps.forEach((_,step)=>{const html=VisualExplanation(e,step);assert(html.includes(`data-visual-step="${step}"`));assert(!html.includes('<pre>'));assert(html.includes('<table')||html.includes('<svg')||html.includes('vm-node'));});
 }
});
test('unexecuted operations do not expose computed arrays; mutation and filtration retain their distinct semantics',()=>{
 for(const id of ids.filter(x=>!['objects','functions'].includes(x)))assert(VisualExplanation(experiences[id],0).includes('Not yet created'));
 assert(!VisualExplanation(experiences.indexing,2).includes('data-value="99"'));
 assert(VisualExplanation(experiences.indexing,3).includes('data-value="99"'));
 const mask=VisualExplanation(experiences.masks,3);for(const value of ['✓ True','× False','3','5'])assert(mask.includes(`data-value="${value}"`));
 assert(VisualExplanation(experiences.functions,1).includes('only when the function is called'));
 assert(!VisualExplanation(experiences.functions,3).includes('Later call (preview)'));
});
test('diagram arithmetic agrees with each worked example output',()=>{
 const html=id=>VisualExplanation(experiences[id],experiences[id].worked.steps.length-1);
 for(const [id,values] of Object.entries({broadcasting:[11,22,33,14,25,36],axes:[2,15,-1,-5,1,5],reshape:[0,3,1,4,2,5]}))for(const n of values)assert(html(id).includes(`data-value="${n}"`));
 assert(html('linear').includes('>5</strong>'));assert(html('linear').includes('>8</strong>'));assert(html('linear').includes('>-3</strong>'));
 assert(html('random').indexOf('<td>10</td><td>100</td>')<html('random').indexOf('<td>20</td><td>200</td>'));
});
test('future data/model flows reuse the renderer without lesson-specific code, and escape authored labels',()=>{
 const v={type:'data-flow',title:'Evaluation flow',caption:'Local diagram',data:{nodes:[{label:'Dataset',value:'<script>'},{label:'Model',value:'Fit only on train'},{label:'Metric',value:'Evaluate held-out data'}],edges:['train','predict']},stages:[{label:'Split data',focus:0},{label:'Fit',focus:1},{label:'Evaluate',focus:2}]};
 validateDiagram(v,3);assert(renderDiagram(v,1).includes('&lt;script&gt;'));assert(!renderDiagram(v,1).includes('<script>'));
 const bad=structuredClone(v);bad.stages[0].focus=8;assert.throws(()=>validateDiagram(bad,3));assert.throws(()=>validateDiagram(v,4));
});
test('array grids support other rectangular shapes and reject ragged or out-of-range data',()=>{
 const v=structuredClone(experiences.arrays.worked.visual);v.data={values:[[10,20],[30,40],[50,60]],selection:[2,1]};validateDiagram(v,5);assert(renderDiagram(v,4).includes('a[2, 1] → 60.0'));
 v.data.selection=[3,1];assert.throws(()=>validateDiagram(v,5));v.data.selection=[2,1];v.data.values[0].pop();assert.throws(()=>validateDiagram(v,5));
});

test('phase mapping survives insertion of extra code lines',()=>{const v=structuredClone(experiences.arrays.worked.visual);v.stages.splice(2,0,{label:'A comment',phase:'create'});validateDiagram(v,6);assert(renderDiagram(v,5).includes('a[1, 2] → 6.0'));v.stages[0].phase='invented';assert.throws(()=>validateDiagram(v,6));});
