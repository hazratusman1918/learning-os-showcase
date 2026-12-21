import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {sigmoid,score,logLoss,logisticDataset,logisticDefaults,logistic,fitLogistic,boundary,logisticAdequate} from '../public/logistic-model.mjs';
import {initialWorkspace,readWorkspace,result,propose,observe,pin,validateSettings,validateInvestigation} from '../public/investigation-model.mjs';
import {renderInvestigation} from '../public/investigation-ui.mjs';import {emptyState,addEvidence,DAY,validateState} from '../public/engine.mjs';import {normalizeLesson} from '../public/lesson-content.mjs';import {competencyStatus} from '../public/competencies.mjs';import {renderChart} from '../public/data-charts.mjs';
const e=JSON.parse(fs.readFileSync('content/experiences/sm-logistic-investigation.json'));
test('logistic estimates, stable extreme loss, signed contributions and threshold-only invariants',()=>{
 assert.equal(sigmoid(0),.5);assert.equal(sigmoid(-1000),0);assert.equal(sigmoid(1000),1);assert.equal(logLoss(1000,0),1000);assert.equal(logLoss(-1000,1),1000);
 for(const p of [.9,.51,.05])assert(Math.abs(logLoss(Math.log(p/(1-p)),1)+Math.log(p))<1e-12);
 assert.equal(score({x:2,z:1},{intercept:-2,b1:.7,b2:2.1}),1.5);
 const rows=logisticDataset(),p=logisticDefaults(),a=logistic(rows,p),b=logistic(rows,{...p,threshold:.7}),c=logistic(rows,{...p,threshold:.3});
 assert.deepEqual(a.predictions.map(r=>r.probability),b.predictions.map(r=>r.probability));assert.equal(a.trainLoss,b.trainLoss);assert.equal(a.validationLoss,c.validationLoss);
 assert(c.counts.fn<a.counts.fn);assert(c.counts.fp>a.counts.fp);assert(b.counts.tp<=a.counts.tp);
 assert.equal(a.predictions.find(r=>r.id==='r7').probability,a.predictions.find(r=>r.id==='r8').probability);
});
test('teaching fit uses training data only; changed feature and policy require transfer',()=>{
 for(const mode of ['guided','independent']){const rows=logisticDataset(mode),before=structuredClone(rows),p=fitLogistic(rows,logisticDefaults()),changed=structuredClone(rows);for(const r of changed)if(r.split==='validation'){r.x=999;r.z=-1000;r.y=1-r.y;}assert.deepEqual(fitLogistic(changed,logisticDefaults()),p);assert.deepEqual(rows,before);assert(logistic(rows,p).trainLoss<logistic(rows,logisticDefaults()).trainLoss);assert.equal(p.threshold,.5);assert.equal(Math.sign(p.b1),mode==='guided'?1:-1);}
 const rows=logisticDataset('independent'),p=fitLogistic(rows,logisticDefaults());assert(!logisticAdequate(logistic(rows,p)));assert(logisticAdequate(logistic(rows,{...p,threshold:.7})));assert(!logisticAdequate(logistic(rows,logisticDefaults())));
});
test('probability contours are correct for oblique, vertical, horizontal and constant scores',()=>{
 for(const p of [logisticDefaults(),{intercept:-2,b1:1,b2:0},{intercept:-2,b1:0,b2:1}])for(const level of [.2,.5,.7])for(const point of boundary(p,level))assert(Math.abs(sigmoid(score({x:point.x,z:point.y},p))-level)<1e-12);
 assert.deepEqual(boundary({intercept:0,b1:0,b2:0},.5),[]);
});
test('logistic uses existing gated workspace, bounded history, pins and reload contract',()=>{
 const w=initialWorkspace('logistic'),c=w.cases.guided;assert.throws(()=>propose(w,'logistic',c.settings),/prediction/);const before=result('logistic',c,'guided');c.prediction='Only labels should change because probabilities are computed before thresholding.';propose(w,'logistic',{...c.settings,threshold:.7});assert.deepEqual(result('logistic',c,'guided'),before);observe(w,'logistic');assert.equal(c.settings.threshold,.7);pin(w,'logistic');pin(w,'logistic');assert.throws(()=>pin(w,'logistic'));w.free=true;for(let i=0;i<10;i++){propose(w,'logistic',c.settings);observe(w,'logistic');}assert.equal(c.history.length,8);
 const state=emptyState();state.drafts[e.lessonId+'-investigation']=JSON.stringify(w);assert.deepEqual(readWorkspace(state,e.lessonId,'logistic'),w);validateState(state);for(const value of [NaN,Infinity,0,1])assert.throws(()=>validateSettings('logistic',{...c.settings,threshold:value}));
});
test('canonical lesson renders all stages with complete contracts and delayed evidence unchanged',()=>{
 assert(validateInvestigation(e));assert.equal(e.investigation.lessonNumber,3);const state=emptyState(),l=normalizeLesson({id:e.lessonId,title:'Logistic Regression',module:'supervised'},e),w=initialWorkspace('logistic');for(const stage of Object.keys(e.investigation.stages)){w.stage=stage;if(stage==='independent')w.mode='independent';state.drafts[e.lessonId+'-investigation']=JSON.stringify(w);const html=renderInvestigation(l,e,state);assert(!html.includes('undefined'));assert(html.includes('03 Logistic Regression'));assert(html.includes('iw-linked'));}
 const id=e.lessonId,meta=slot=>({taskId:id+':'+slot,contentVersion:1,assistance:'none',assessment:'deterministic'});addEvidence(state,id,'practice',1,0,100,{...meta('mechanism-guided'),assistance:'guided'});assert(!competencyStatus(state,id,101).demonstrated);for(const [kind,slot]of [['quiz','quiz'],['debug','debug'],['code','advanced']])addEvidence(state,id,kind,1,0,200,meta(slot));addEvidence(state,id,'explanation',1,0,200,{...meta('explanation'),assistance:'self-review',assessment:'self-review'});assert(competencyStatus(state,id,201).demonstrated);addEvidence(state,id,'review',1,0,201,meta('retrieval'));assert(!competencyStatus(state,id,202).retained);addEvidence(state,id,'review',1,0,200+DAY,meta('retrieval'));assert(competencyStatus(state,id,200+DAY).retained);
});
test('opt-in chart selection escapes IDs and leaves ordinary points noninteractive',()=>{
 const spec={type:'data-chart',kind:'scatter',title:'Point',xLabel:'x',yLabel:'y',caption:'Select a row',series:[{name:'rows',points:[{x:0,y:0,selectId:'x"<bad',label:'row'}]}]};const html=renderChart(spec);assert(html.includes('data-row="x&quot;&lt;bad"'));assert(html.includes('role="button"'));delete spec.series[0].points[0].selectId;assert(!renderChart(spec).includes('data-row='));
});
