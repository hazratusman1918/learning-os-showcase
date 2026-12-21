import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const b=JSON.parse(fs.readFileSync('outputs/elastic-net-quality/baseline.json')),hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const protectedChecks=Object.entries(b.files).map(([path,before])=>({path,unchanged:hash(path)===before}));
const dataChecks=Object.entries(b.dataAtStart).map(([path,before])=>({path,before,after:hash(path),unchanged:hash(path)===before}));
const manifest=JSON.parse(fs.readFileSync('content/lesson-manifest.json')),curriculum=JSON.parse(fs.readFileSync('content/curriculum.json')),id='sm-elastic-investigation';
assert.deepEqual(manifest.lessons.filter(l=>l.id!==id),b.manifest.lessons);assert.equal(manifest.lessons.length,b.manifest.lessons.length+1);
assert.deepEqual(curriculum.chapters.filter(c=>c.id!=='supervised-elastic-net'),b.curriculum.chapters);assert.deepEqual(curriculum.projects,b.curriculum.projects);
assert.deepEqual(curriculum.modules.map(m=>{const x=structuredClone(m);if(x.id==='supervised')x.outcome=b.curriculum.modules.find(y=>y.id==='supervised').outcome;return x;}),b.curriculum.modules);
const model=fs.readFileSync('public/investigation-model.mjs','utf8').replaceAll('\r\n','\n'),ui=fs.readFileSync('public/investigation-ui.mjs','utf8').replaceAll('\r\n','\n');
const extract=(s,name)=>s.slice(s.indexOf('export function '+name+'('),s.indexOf('\nexport function ',s.indexOf('export function '+name+'(')+1));
for(const name of ['regression','gradient','leastSquares','gini','splitScore','tree','propose','observe','pin','chartSpec'])assert.equal(extract(model,name),extract(b.model.replaceAll('\r\n','\n'),name),name+' changed');
for(const start of [" const assisted=", " const record=", "  on('#iw-explain'", "  on('#iw-check-diagnosis'", "  on('#iw-rubric'", "  on('#iw-check-retrieval'"]){const line=s=>s.split('\n').find(l=>l.startsWith(start));assert.equal(line(ui),line(b.ui.replaceAll('\r\n','\n')),start+' changed');}
const result={at:new Date().toISOString(),priorLessonsUnchanged:131,protectedFiles:protectedChecks.length,protectedChecks,dataChecks,allLearnerFilesUnchanged:dataChecks.every(x=>x.unchanged),priorMetadataAndChaptersUnchanged:true,existingEvidenceOperationsUnchanged:true,onlyNewLesson:id,historicalNote:b.historicalNote};
fs.writeFileSync('outputs/elastic-net-quality/scope-verification.json',JSON.stringify(result,null,2)+'\n');
for(const r of protectedChecks)assert(r.unchanged,r.path+' changed');for(const r of dataChecks)assert(r.unchanged,r.path+' changed during this run; investigate without re-baselining');console.log('PASS',protectedChecks.length,'protected files,',dataChecks.length,'learner files, prior metadata, shared evidence operations.');

