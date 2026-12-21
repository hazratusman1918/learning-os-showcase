import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {linearPrimer,linearLinked,linearMechanism,linearDiagnosis} from '../public/linear-lesson.mjs';
import {initialWorkspace,result,validateInvestigation,stages} from '../public/investigation-model.mjs';
import {subjectGroups} from '../public/sidebar-path.mjs';
const e=JSON.parse(fs.readFileSync('content/experiences/sm-linear-investigation.json'));
test('Linear Regression retains its stable first chapter when Decision Trees is promoted',()=>{
 const c=JSON.parse(fs.readFileSync('content/curriculum.json')),m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));
 const subject=subjectGroups(c,m.lessons).find(s=>s.id==='supervised');
 assert.deepEqual(subject.units[0].lessons.map(l=>l.id),[e.lessonId]);
 assert.deepEqual(subject.units[1].lessons.map(l=>l.id),['sm-tree-investigation']);
 assert.match(subject.units[1].title,/02 Decision Trees/);
 assert.equal(e.investigation.status,'canonical');assert.equal(e.contentVersion,1);
 const tree=JSON.parse(fs.readFileSync('content/experiences/sm-tree-investigation.json'));assert.equal(tree.investigation.status,'canonical');
 assert.deepEqual(stages,['question','mechanism','experiment','diagnosis','code','library','independent','retrieval']);
});
test('canonical primer validates required concepts and renders visual parameter contrasts before equation',()=>{
 assert(validateInvestigation(e));const broken=structuredClone(e);delete broken.investigation.primer.fitting;assert.throws(()=>validateInvestigation(broken),/primer/);
 const html=linearPrimer(e.investigation.primer);assert(html.includes('data-chart-kind="line"'));assert(html.indexOf('Raise the intercept')<html.indexOf('ŷ = b₀'));
 for(const term of ['supervised learning','input feature','target','coefficient','intercept','residual','mean squared error','baseline'])assert(html.toLowerCase().includes(term));
 assert(html.includes('does not directly classify'));
 assert(!linearPrimer({...e.investigation.primer,situation:'<script>alert(1)</script>'}).includes('<script>'));
});
test('selected training or validation observation links to its own split loss without changing settings',()=>{
 const c=initialWorkspace('regression').cases.guided,before=structuredClone(c),r=result('regression',c,'guided');
 for(const s of [r.predictions[4],r.predictions[5]]){const html=linearLinked(c,r,s);assert(html.includes('data-linked-row="'+s.id+'"'));assert(html.includes('<svg'));assert(html.includes(s.split==='train'?'Training loss':'Validation loss'));assert(html.includes('Squared error'));assert(html.includes('The actual target is measured'));}
 assert.deepEqual(c,before);
});
test('worked fitting and diagnosis have an explicit calculation rather than an unexplained API',()=>{
 const mechanism=linearMechanism();assert(mechanism.includes('denominator is 1 + 0 + 1 = 2'));assert(mechanism.includes('Validation targets never enter'));
 const diagnosis=linearDiagnosis();assert(diagnosis.includes('data-chart-kind="scatter"'));assert(diagnosis.includes('(81 + 256 + 625) / 3'));assert(diagnosis.includes('320.667'));
 assert(!e.investigation.stages.independent.text.includes('decreasing relationship'));
});
