import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,sep} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const phase=process.argv.includes('--targeted')?'targeted':process.argv.includes('--full')?'full':'pilot',root=resolve('.'),out=resolve('outputs/data-quality',phase),data=await mkdtemp(resolve(tmpdir(),'learning-data-quality-')),origin='http://127.0.0.1:4974';
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4974',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});server.stderr.on('data',d=>process.stderr.write(d));server.stdout.on('data',d=>process.stdout.write(d));
let browser;const errors=[],external=[],results=[];
try{
 await mkdir(out,{recursive:true});let ready=false;for(let i=0;i<400;i++){try{if((await(await fetch(origin+'/health')).json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready);
 browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():(external.push(r.request().url()),r.abort()));
 const all=JSON.parse(await readFile('content/lesson-manifest.json','utf8')).lessons.filter(l=>l.module==='ml'),ids=[];for(const l of all){const e=JSON.parse(await readFile(`content/experiences/${l.id}.json`));if(e.studio.dataReading)ids.push(l.id);}
 const state=()=>page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
 const saved=async fn=>{for(let i=0;i<80;i++){if(await fn(await state()))return;await page.waitForTimeout(100);}throw Error('Save timeout');};
 for(const id of ids.filter(id=>!process.argv.includes('--targeted')||['data-baselines','data-generalization','data-metrics','data-bias-variance','data-preprocessing','data-errors'].includes(id))){const e=JSON.parse(await readFile(`content/experiences/${id}.json`));await page.setViewportSize({width:1366,height:900});await page.goto(origin+'/#lesson/'+id);await page.locator('.data-reading').waitFor();
  assert.equal(await page.locator('.data-paper-experiment').getAttribute('open'),null);
  await page.locator('[data-studio-draft=reading-prediction]').fill('I predict the information boundary will change which claim is justified; I will compare the stated rows and timestamps.');
  await page.locator('.data-paper-experiment > summary').click();
  for(const width of [1366,1600])for(const theme of ['dark','light']){await page.setViewportSize({width,height:900});if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
   const overflow=await page.locator('.data-reading .df-table-scroll').evaluateAll(els=>els.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.getAttribute('aria-label')));assert.deepEqual(overflow,[],id+' table overflow');
   const clipped=await page.locator('.data-reading svg').evaluateAll(svgs=>svgs.flatMap(svg=>[...svg.querySelectorAll(':scope > text, :scope > g > text')].filter(t=>{const r=t.getBoundingClientRect(),b=svg.getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1;}).map(t=>t.textContent)));assert.deepEqual(clipped,[],id+' clipped labels');
   assert.equal(await page.locator('.data-deeper').getAttribute('open'),null);await page.locator('.data-deeper > summary').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator('.data-deeper > summary').click();
   if(width===1366){await page.locator('#understand').screenshot({path:resolve(out,`${id}-${theme}-experiment.png`)});await page.locator('#worked').screenshot({path:resolve(out,`${id}-${theme}-worked.png`)});if(e.studio.lab)await page.locator('#experiment').screenshot({path:resolve(out,`${id}-${theme}-lab.png`)});if(['data-observations','data-capstone'].includes(id)){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:resolve(out,`${id}-${theme}-laptop.png`)});}}
   results.push({id,width,theme,noOverflow:true,tableVisible:true,experimentBeforeTerminology:true});
  }
  assert(!(await state()).evidence.some(x=>x.lesson===id),'reading does not grant evidence');
  await page.locator('[data-studio-draft=reading-explanation]').fill('The available information and the later answer have different roles. This small synthetic comparison does not prove deployment reliability.');
  if(e.studio.lab){const graph=page.locator('[data-studio-chart] > figure > svg'),before=await graph.getAttribute('data-chart-signature'),control=page.locator('[data-parameter]').first(),max=await control.getAttribute('max'),min=await control.getAttribute('min');await control.fill((await control.inputValue())===max?min:max);const count=(await state()).evidence.length;await page.locator('[data-observe]').click();assert.equal(await graph.getAttribute('data-chart-signature'),before);assert.equal((await state()).evidence.length,count);
   await page.locator('[data-studio-draft=prediction]').fill('I predict the selected parameter will change the related errors or counts; I will hold the other settings fixed.');await page.locator('[data-observe]').click();assert.notEqual(await graph.getAttribute('data-chart-signature'),before);await saved(s=>!!s.drafts[id+'-studio-observed']);
  }
  const form=page.locator('[data-studio-task=implementation]');for(const [i,p] of e.studio.tasks.implementation.entries()){await form.locator(`[data-answer="${i}"]`).fill(String(p.answer.value??p.answer.values[0]));await form.locator(`[data-reasoning="${i}"]`).fill('I checked the information clock, observation unit and denominator before choosing the operation.');await form.locator(`[data-mechanism="${i}"]`).selectOption(String(p.correct));}await form.locator('button.primary').click();await saved(s=>s.evidence.some(x=>x.taskId===id+':implementation'&&x.kind==='practice'&&x.assistance==='guided'));
  for(let n=1;n<=3;n++){await page.locator('[data-studio-hint=prediction-0]').click();assert.equal(await page.locator('[data-hint-output=prediction-0] p').count(),n);}await saved(s=>s.drafts[id+'-studio-prediction-0-hint']==='3'&&!!s.drafts[id+'-studio-reading-explanation']);
  await page.reload();await page.locator('.data-reading').waitFor();assert((await page.locator('[data-studio-draft=reading-prediction]').inputValue()).startsWith('I predict'));await page.locator('.data-paper-experiment > summary').click();assert((await page.locator('[data-studio-draft=reading-explanation]').inputValue()).startsWith('The available'));assert.equal(await page.locator('[data-hint-output=prediction-0] p').count(),3);assert.equal(await page.locator('[data-studio-task=retrieval] fieldset').count(),e.studio.tasks.retrieval.length);
  console.log('PASS',phase,id);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);const s=await state();assert.equal(s.completed.length,0);assert(s.evidence.filter(x=>x.kind==='practice').every(x=>x.assistance==='guided'));
 await writeFile(resolve(out,'results.json'),JSON.stringify({results,errors,external,temporaryDataOnly:true,noEvidenceForReadingOrControlMovement:true,predictionGates:true,guidedPractice:true,hintsAndReadingDraftsPersist:true},null,2));
}finally{await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r));assert(resolve(data).startsWith(resolve(tmpdir())+sep)&&data.includes('learning-data-quality-'));await rm(data,{recursive:true,force:true});}
