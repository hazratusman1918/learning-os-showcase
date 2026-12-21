import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,sep} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const only=process.argv.find(a=>a.startsWith('--only='))?.slice(7).split(',');
const phase=only?'refinement':process.argv.includes('--final')?'final':process.argv.includes('--full')?'full':process.env.MATH_PHASE||'pilot',root=resolve('.'),out=resolve('outputs/math-quality',phase),data=await mkdtemp(resolve(tmpdir(),'learning-math-quality-')),origin='http://127.0.0.1:4972';
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4972',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
server.stderr.on('data',d=>process.stderr.write(d));
server.stdout.on('data',d=>process.stdout.write(d));server.on('error',console.error);server.on('exit',c=>console.log('Isolated server exit',c));
let browser;const errors=[],external=[],results=[];
try{
 await mkdir(out,{recursive:true});let ready=false;for(let i=0;i<200;i++){try{if((await(await fetch(origin+'/health')).json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready);
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():(external.push(r.request().url()),r.abort()));
 const manifest=JSON.parse(await readFile('content/lesson-manifest.json','utf8')).lessons;
 const ids=[];for(const l of manifest.filter(l=>l.module==='math'&&(!only||only.includes(l.id)))){const e=JSON.parse(await readFile(`content/experiences/${l.id}.json`,'utf8'));if(e.studio.reading)ids.push(l.id);}
 const state=()=>page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
 const saved=async predicate=>{for(let i=0;i<70;i++){if(await predicate(await state()))return;await page.waitForTimeout(100);}throw Error('Persistence timeout');};
 for(const id of ids){
  const e=JSON.parse(await readFile(`content/experiences/${id}.json`,'utf8'));
  await page.setViewportSize({width:1366,height:900});await page.goto(origin+'/#lesson/'+id);await page.locator('.math-reading').waitFor();
  for(const width of [1366,1600])for(const theme of ['dark','light']){
   await page.setViewportSize({width,height:900});if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' document overflow');
   assert(await page.locator('.math-reading').evaluate(el=>el.compareDocumentPosition(document.querySelector('#worked'))&Node.DOCUMENT_POSITION_FOLLOWING));
   assert.equal(await page.locator('.math-deeper').getAttribute('open'),null);
   await page.locator('.math-deeper > summary').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator('.math-deeper > summary').click();
   const clipping=await page.locator('.math-reading .data-chart > svg').evaluateAll(svgs=>svgs.flatMap(svg=>[...svg.querySelectorAll('text')].filter(t=>{const r=t.getBoundingClientRect(),b=t.closest('svg').getBoundingClientRect();return r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1;}).map(t=>t.textContent)));
   assert.deepEqual(clipping,[],id+' clipped SVG text');
   if(width===1366){await page.locator('#understand').screenshot({path:resolve(out,`${id}-${theme}-meaning.png`)});await page.locator('#worked').screenshot({path:resolve(out,`${id}-${theme}-worked.png`)});if(e.studio.lab)await page.locator('#experiment').screenshot({path:resolve(out,`${id}-${theme}-lab.png`)});if(['math-functions','math-capstone'].includes(id)){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:resolve(out,`${id}-${theme}-laptop.png`)});}}
   results.push({id,width,theme,noOverflow:true,chartBeforeNotation:true,optionalDepth:true});
  }
  const readingEvidence=(await state()).evidence.filter(x=>x.lesson===id);assert.equal(readingEvidence.length,0,'reading records no evidence');
  const form=page.locator('[data-studio-task=implementation]');for(const [i,p] of e.studio.tasks.implementation.entries()){
   await form.locator(`[data-answer="${i}"]`).fill(String(p.answer.value??p.answer.values[0]));await form.locator(`[data-reasoning="${i}"]`).fill('I matched the quantities to their roles and checked why the chosen operation is valid.');await form.locator(`[data-mechanism="${i}"]`).selectOption(String(p.correct));
  }
  await form.locator('button.primary').click();await saved(s=>s.evidence.some(x=>x.taskId===id+':implementation'&&x.kind==='practice'&&x.assistance==='guided'));
  const hint=page.locator('[data-studio-hint=prediction-0]'),hintOut=page.locator('[data-hint-output=prediction-0]');
  for(let i=1;i<=3;i++){await hint.click();assert.equal(await hintOut.locator('p').count(),i);}await saved(s=>s.drafts[id+'-studio-prediction-0-hint']==='3');
  if(e.studio.lab){
   const graph=page.locator('[data-studio-chart] > figure > svg'),signature=await graph.getAttribute('data-chart-signature'),control=page.locator('[data-parameter]').first();await control.fill(await control.getAttribute('max'));
   await page.locator('[data-observe]').click();assert.equal(await graph.getAttribute('data-chart-signature'),signature);
   await page.locator('[data-studio-draft=prediction]').fill('I predict the changed parameter will alter its related values; I will compare with the unchanged coordinates.');await page.locator('[data-observe]').click();assert.notEqual(await graph.getAttribute('data-chart-signature'),signature);await saved(s=>!!s.drafts[id+'-studio-observed']);
  }
  // Preserve an explicit collapsed worked step and responses across reload.
  await page.locator('[data-worked="0"] > summary').click();await saved(s=>s.drafts[id+'-studio-worked-0']==='closed');
  await page.reload();await page.locator('.math-reading').waitFor();assert.equal(await page.locator('[data-worked="0"]').getAttribute('open'),null);assert.equal(await hintOut.locator('p').count(),3);assert((await form.locator('[data-answer]').first().inputValue()).length);
  assert.equal(await page.locator('[data-studio-task=retrieval] fieldset').count(),e.studio.tasks.retrieval.length);
  console.log('PASS',phase,id);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const s=await state();assert.equal(s.completed.length,0);assert(!s.evidence.some(x=>x.kind==='code'||x.kind==='review'));assert(s.evidence.filter(x=>x.kind==='practice').every(x=>x.assistance==='guided'));
 // Exercise mixed retrieval through the actual UI after prior hints: it must remain assisted.
 const retrievalId='math-functions',retrievalExperience=JSON.parse(await readFile(`content/experiences/${retrievalId}.json`,'utf8'));
 await page.goto(origin+'/#lesson/'+retrievalId+'/retrieval');await page.locator('[data-studio-task=retrieval]').waitFor();
 const retrievalForm=page.locator('[data-studio-task=retrieval]');
 for(const [i,p]of retrievalExperience.studio.tasks.retrieval.entries()){await retrievalForm.locator(`[data-answer="${i}"]`).fill(String(p.answer.value??p.answer.values[0]));await retrievalForm.locator(`[data-reasoning="${i}"]`).fill('The tank loses three litres per minute; four minutes removes twelve from the original twenty.');await retrievalForm.locator(`[data-mechanism="${i}"]`).selectOption(String(p.correct));}
 await retrievalForm.locator('button.primary').click();await saved(s=>s.evidence.some(x=>x.taskId===retrievalId+':retrieval'&&x.kind==='review'&&x.assistance==='hint'&&x.score===1)&&s.reviews[retrievalId]);
 await page.goto(origin+'/#review');await page.locator('h1').waitFor();assert.equal(await page.locator('[data-review-run]').count(),0);
 await writeFile(resolve(out,'results.json'),JSON.stringify({results,errors,external,temporaryDataOnly:true,readingCreatesNoEvidence:true,guidedPractice:true,progressiveHints:true,reload:true,mixedRetrievalPreserved:true},null,2));
}finally{await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r));assert(resolve(data).startsWith(resolve(tmpdir())+sep)&&data.includes('learning-math-quality-'));await rm(data,{recursive:true,force:true});}
