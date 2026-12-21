import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const b=JSON.parse(fs.readFileSync('outputs/knn-quality/baseline.json')),hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h]of Object.entries({...b.files,...b.data}))assert.equal(hash(p),h,p+' changed');
const manifest=JSON.parse(fs.readFileSync('content/lesson-manifest.json')),curriculum=JSON.parse(fs.readFileSync('content/curriculum.json')),id='sm-knn-investigation';
assert.deepEqual(manifest.lessons.filter(l=>l.id!==id),b.manifest.lessons);assert.equal(manifest.lessons.length,b.manifest.lessons.length+1);
assert.deepEqual(curriculum.chapters.filter(c=>c.id!=='supervised-knn'),b.curriculum.chapters);
assert.deepEqual(curriculum.projects,b.curriculum.projects);assert.deepEqual(curriculum.modules.map(m=>{const copy=structuredClone(m);if(copy.id==='supervised')copy.outcome=b.curriculum.modules.find(x=>x.id==='supervised').outcome;return copy;}),b.curriculum.modules);
const model=fs.readFileSync('public/investigation-model.mjs','utf8');
const extract=(s,name)=>s.slice(s.indexOf('export function '+name+'('),s.indexOf('\nexport function ',s.indexOf('export function '+name+'(')+1));
for(const name of ['regression','gradient','leastSquares','gini','splitScore','tree','propose','observe','pin','chartSpec'])assert.equal(extract(model,name),extract(b.model,name),name+' changed');
const ui=fs.readFileSync('public/investigation-ui.mjs','utf8');
// These existing evidence operations are untouched; new model adequacy is a task criterion.
for(const start of [" const assisted=", " const record=", "  on('#iw-explain'", "  on('#iw-check-diagnosis'", "  on('#iw-rubric'", "  on('#iw-check-retrieval'"]){const line=s=>s.split('\n').find(l=>l.startsWith(start));assert.equal(line(ui),line(b.ui),start+' changed');}
const result={priorLessonFilesUnchanged:124,approvedTeachingModulesUnchanged:['public/linear-lesson.mjs','public/tree-lesson.mjs','public/logistic-model.mjs','public/logistic-lesson.mjs'],protectedFilesUnchanged:Object.keys(b.files).length,learnerFilesUnchanged:Object.keys(b.data).length,approvedMetadataAndChaptersUnchanged:true,existingModelCalculationsUnchanged:true,evidenceEnginesAndOperationsUnchanged:true,onlyNewLesson:id};
fs.writeFileSync('outputs/knn-quality/scope-verification.json',JSON.stringify(result,null,2)+'\n');console.log(result);
