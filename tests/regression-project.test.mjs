import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {validateWorkshop,stepChecks} from '../public/workshop-model.mjs';import {emptyState} from '../public/engine.mjs';import {projectCard,isProjectLab,projectKeys} from '../public/project-labs.mjs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
test('regression activates the existing project without changing milestone identities or lesson count',()=>{
 const c=read('content/curriculum.json'),catalogue=read('content/catalogue.json'),manifest=read('content/lesson-manifest.json').lessons,p=c.projects.find(p=>p.id==='regression');assert.equal(c.projects.length,14);assert.equal(catalogue.length,manifest.length);assert.deepEqual(catalogue.map(l=>l.id),manifest.map(l=>l.id));assert(p.available&&isProjectLab(p));assert.deepEqual(p.milestones,['Problem specification','Baseline','Evaluation','Delivery']);assert(p.prerequisites.every(id=>catalogue.some(l=>l.id===id)));
 const html=projectCard(p,emptyState());assert.match(html,/split\/leakage audit/);assert.match(html,/baseline and candidate/);assert(!html.includes('compare both policies'));assert.notEqual(projectKeys(p.id,'beginner').draftKey,projectKeys(p.id,'advanced').draftKey);
});
test('both regression levels satisfy existing workshop contracts and cumulative final checks',()=>{
 for(const id of ['regression','regression-advanced']){const w=read('content/workshops/'+id+'.json');assert(validateWorkshop(w));assert(w.steps.length>=2);assert.equal(stepChecks(w,w.steps.at(-1).id).length,w.steps.flatMap(s=>s.checks).length);assert(w.starterCode.includes('numpy'));}
});
test('fictional regression data is finite, split disjointly and includes the excluded later measurement',()=>{
 const [header,...lines]=readFileSync('content/datasets/regression-energy.csv','utf8').trim().split('\n');assert.equal(header,'id,split,temp_c,occupancy,energy_kwh,after_close_kwh');const rows=lines.map(l=>l.split(','));assert.equal(rows.length,120);assert.equal(new Set(rows.map(r=>r[0])).size,120);for(const [s,n] of [['train',72],['validation',24],['test',24]])assert.equal(rows.filter(r=>r[1]===s).length,n);assert(rows.every(r=>r.slice(2).every(x=>Number.isFinite(Number(x)))));
});
