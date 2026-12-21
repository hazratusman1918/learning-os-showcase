import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dataset,regression,gradient} from '../public/investigation-model.mjs';
import {linearMechanism,linearLibrary} from '../public/linear-lesson.mjs';
const e=JSON.parse(fs.readFileSync('content/experiences/sm-linear-investigation.json'));
test('line changes and selected residual contributions retain their mathematical meaning',()=>{
 const rows=dataset('regression','guided'),p={slope:.5,intercept:0,rate:.001,outlier:false},a=regression(rows,p),b=regression(rows,{...p,intercept:1}),c=regression(rows,{...p,slope:1.5});
 for(let i=0;i<rows.length;i++){
  assert(Math.abs(b.predictions[i].prediction-a.predictions[i].prediction-1)<1e-12);
  assert(Math.abs(c.predictions[i].prediction-a.predictions[i].prediction-rows[i].x)<1e-12);
  assert.equal(a.predictions[i].residual,rows[i].y-a.predictions[i].prediction);
 }
 for(const split of ['train','validation']){const selected=a.predictions.filter(r=>r.split===split);assert.equal(a[split],selected.reduce((s,r)=>s+r.residual**2,0)/selected.length);}
 const update=gradient(rows,p);assert(regression(rows,update).train<a.train);
 const changed=rows.map(r=>r.split==='validation'?{...r,y:r.y+1000}:r);assert.deepEqual(gradient(changed,p),update);
 const independent=dataset('regression','independent');assert.notDeepEqual(independent.map(r=>r.x),rows.map(r=>r.x));assert(independent.at(-1).y<independent[0].y);assert(rows.at(-1).y>rows[0].y);
});
test('retrieval covers changed slope, residual magnitude, intercept and generalization while preserving original positions',()=>{
 const q=e.investigation.retrieval;assert.equal(q.length,6);assert.match(q[0].prompt,/y=4/);assert.match(q[1].prompt,/validation label/);
 assert.match(q[2].options[q[2].correct],/1.2 kWh/);assert.match(q[3].options[q[3].correct],/5 units rather than 2/);
 assert.match(q[4].options[q[4].correct],/Each prediction/);assert.match(q[5].options[q[5].correct],/representative/);
 assert(linearMechanism().includes('MSE = 1'));assert(linearLibrary().includes('does not replay the one-step'));
});
