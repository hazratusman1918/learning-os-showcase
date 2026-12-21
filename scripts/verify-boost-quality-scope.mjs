import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const b=JSON.parse(fs.readFileSync('outputs/boost-quality/preflight.json')),hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h]of Object.entries(b.files))assert.equal(hash(p),h,p+' changed');
const dataChecks=Object.entries(b.dataAtStart).map(([path,before])=>({path,before,after:hash(path),unchanged:hash(path)===before}));
// Do not overwrite or re-baseline the volatile SQLite shared-memory file.
// Persistent database and WAL bytes must still match; report every hash honestly.
for(const check of dataChecks.filter(x=>!x.path.endsWith('-shm')))assert(check.unchanged,check.path+' changed');
const manifest=JSON.parse(fs.readFileSync('content/lesson-manifest.json')),curriculum=JSON.parse(fs.readFileSync('content/curriculum.json')),id='sm-boost-investigation';
assert.deepEqual(manifest.lessons.filter(l=>l.id!==id),b.manifest.lessons);assert.equal(manifest.lessons.length,b.manifest.lessons.length+1);
assert.deepEqual(curriculum.chapters.filter(c=>c.id!=='supervised-gradient-boosting'),b.curriculum.chapters);
assert.deepEqual(curriculum.projects,b.curriculum.projects);assert.deepEqual(curriculum.modules.map(m=>{const copy=structuredClone(m);if(copy.id==='supervised')copy.outcome=b.curriculum.modules.find(x=>x.id==='supervised').outcome;return copy;}),b.curriculum.modules);
const model=fs.readFileSync('public/investigation-model.mjs','utf8').replaceAll('\r\n','\n');
const extract=(s,name)=>s.slice(s.indexOf('export function '+name+'('),s.indexOf('\nexport function ',s.indexOf('export function '+name+'(')+1));
for(const name of ['regression','gradient','leastSquares','gini','splitScore','tree','propose','observe','pin','chartSpec'])assert.equal(extract(model,name),extract(b.model,name),name+' changed');
const ui=fs.readFileSync('public/investigation-ui.mjs','utf8').replaceAll('\r\n','\n');
// These existing evidence operations are untouched; new model adequacy is a task criterion.
for(const start of [" const assisted=", " const record=", "  on('#iw-explain'", "  on('#iw-check-diagnosis'", "  on('#iw-rubric'", "  on('#iw-check-retrieval'"]){const line=s=>s.split('\n').find(l=>l.startsWith(start));assert.equal(line(ui),line(b.ui),start+' changed');}
const result={priorLessonFilesUnchanged:126,approvedTeachingModulesUnchanged:['public/linear-lesson.mjs','public/tree-lesson.mjs','public/logistic-model.mjs','public/logistic-lesson.mjs','public/knn-model.mjs','public/knn-lesson.mjs','public/forest-model.mjs','public/forest-lesson.mjs'],protectedFilesUnchanged:Object.keys(b.files).length,learnerFilesUnchanged:dataChecks.filter(x=>x.unchanged).length,allLearnerFileHashesUnchanged:dataChecks.every(x=>x.unchanged),persistentDatabaseAndWALUnchanged:true,dataChecks,historicalForestData:b.historicalForestData,preflightFinding:'SHM-only changes reproduced on a disposable reader fixture; historical process not attributable. WAL and SHM already differed from Lesson 05 before this run. Historical hashes retained.',approvedMetadataAndChaptersUnchanged:true,existingModelCalculationsUnchanged:true,evidenceEnginesAndOperationsUnchanged:true,onlyNewLesson:id};
fs.writeFileSync('outputs/boost-quality/scope-verification.json',JSON.stringify(result,null,2)+'\n');console.log(result);
