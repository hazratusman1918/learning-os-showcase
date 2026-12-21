import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {dataset,tree,gini,splitScore,validateInvestigation,stages} from '../public/investigation-model.mjs';
import {candidateData,treeDiagram,treePath,treePrimer,treeMechanism} from '../public/tree-lesson.mjs';
const e=JSON.parse(fs.readFileSync('content/experiences/sm-tree-investigation.json'));
test('Decision Trees is canonical lesson 02 with the existing eight-stage and evidence contracts',()=>{
 assert(validateInvestigation(e));assert.equal(e.investigation.lessonNumber,2);assert.equal(e.contentVersion,1);assert.equal(stages.length,8);
 const c=JSON.parse(fs.readFileSync('content/curriculum.json'));assert.deepEqual(c.chapters.find(x=>x.id==='supervised-decision-trees').lessons,[e.lessonId]);
 const bad=structuredClone(e);bad.investigation.treePrimer=false;assert.throws(()=>validateInvestigation(bad));
 assert(treePrimer().includes('PASS'));assert(treePrimer().includes('FAIL'));assert(treeMechanism().indexOf('Partition first')<treeMechanism().indexOf('Gini ='));
});
test('candidate scores are weighted from the visible training groups and ignore held-aside labels',()=>{
 for(const variant of ['guided','independent']){const rows=dataset('tree',variant),before=structuredClone(rows),candidates=candidateData(rows);assert.equal(candidates.length,6);
  for(const a of candidates){assert.equal(a.left.length+a.right.length,16);assert(a.left.every(r=>r.split==='train'&&r[a.feature]<=a.threshold));assert(a.right.every(r=>r.split==='train'&&r[a.feature]>a.threshold));assert.equal(a.impurity,(a.left.length*gini(a.left)+a.right.length*gini(a.right))/16);}
  assert.deepEqual(candidateData(rows.map(r=>r.split==='validation'?{...r,y:1-r.y}:r)),candidates);assert.deepEqual(rows,before);
 }
 assert.equal(gini([0,0,0,1].map(y=>({y}))),.375);assert.equal(gini([0,1].map(y=>({y}))),.5);
});
test('the deeper diagnostic tree exposes a real exception and selected path to a majority leaf',()=>{
 const rows=dataset('tree'),shallow=tree(rows,{feature:'x',threshold:2.5,depth:1}),deep=tree(rows,{feature:'x',threshold:2.5,depth:5});
 assert.equal(shallow.train,1/16);assert.equal(shallow.validation,0);assert.equal(deep.train,0);assert.equal(deep.validation,3/8);
 for(const s of deep.predictions){let n=deep.root;for(const t of s.trace){assert.equal(t.path,n.path);assert.equal(t.left,s[t.feature]<=t.threshold);n=t.left?n.left:n.right;}assert.equal(n.path,s.leaf);assert.equal(s.prediction,n.ones>n.n/2?1:0);const html=treeDiagram(deep.root,s);assert.equal((html.match(/mechanism-active/g)||[]).length,s.trace.length+1);}
 const bad=deep.predictions.find(r=>r.split==='validation'&&r.y!==r.prediction);assert(treePath(deep,bad).includes('This row disagrees'));
 const newRows=dataset('tree','independent');assert(tree(newRows,{feature:'z',threshold:2.5,depth:1}).validation<tree(newRows,{feature:'x',threshold:2.5,depth:1}).validation);
});
