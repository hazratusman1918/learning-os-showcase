import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const baseline=JSON.parse(await readFile('outputs/data-quality/baseline.json'));
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const protectedFiles=Object.keys(baseline.files).filter(p=>!['public/studio-ui.mjs','public/studio-model.mjs'].includes(p));
for(const p of protectedFiles)assert.equal(await hash(p),baseline.files[p],p+' changed');
for(const [p,before] of Object.entries(baseline.data))assert.equal(await hash(p),before,p+' learner data changed');
assert.equal((await readFile('public/studio-ui.mjs','utf8')).split('export function bindStudio')[1],baseline.binder,'Studio interaction/evidence binder changed');
let taskCount=0,retrievalCount=0;
for(const [id,before] of Object.entries(baseline.lessons)){
 const after=JSON.parse(await readFile(`content/experiences/${id}.json`));
 for(const key of ['schemaVersion','contentVersion','lessonId','competencies'])assert.deepEqual(after[key],before[key],id+' '+key);
 for(const key of ['kind','lab','project','coding','independentCoding','reflection','reflectionChecks'])assert.deepEqual(after.studio[key],before.studio[key],id+' '+key);
 for(const [slot,ps] of Object.entries(before.studio.tasks)){
  const now=after.studio.tasks[slot];assert.equal(now.length,ps.length,id+' '+slot+' count');
  for(const [i,p] of ps.entries()){for(const field of ['answer','correct','options'])assert.deepEqual(now[i][field],p[field],id+' '+slot+' '+field);taskCount++;if(slot==='retrieval')retrievalCount++;}
 }
}
const result={lessons:Object.keys(baseline.lessons).length,taskCount,retrievalCount,protectedFilesUnchanged:protectedFiles,learnerFilesUnchanged:Object.keys(baseline.data).length,contractsAnswersOptionsVersionsAndTaskIndexesUnchanged:true};
await writeFile('outputs/data-quality/scope-verification.json',JSON.stringify(result,null,2)+'\n');console.log(result);
