import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(import.meta.dirname,'..'),phase=process.env.VR_PHASE||'pilot',out=resolve(root,'outputs/visual-quality',phase);
const ids=process.env.VR_LESSONS?process.env.VR_LESSONS.split(','):phase==='pilot'?['vr-encodings','vr-distributions','vr-relationships','vr-time','vr-misleading','vr-critique','vr-capstone']:JSON.parse(await readFile(resolve(root,'content/lesson-manifest.json'))).lessons.filter(l=>l.id.startsWith('vr-')).map(l=>l.id);
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(join(tmpdir(),'learning-visual-quality-')),origin='http://127.0.0.1:4964';
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4964',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});server.stderr.on('data',d=>process.stderr.write(d));server.stdout.on('data',d=>process.stdout.write(d));server.on('error',console.error);server.on('exit',c=>console.log('Server exit',c));console.log({root,pid:server.pid,data});
let browser;const errors=[],external=[],results=[];
async function checkChartLabels(page,id){
 const clipped=await page.locator('.data-chart > svg:visible').evaluateAll(svgs=>svgs.flatMap(svg=>[...svg.querySelectorAll('text')].flatMap(t=>{const r=t.getBoundingClientRect(),bound=t.closest('svg').getBoundingClientRect();return r.left<bound.left-1||r.right>bound.right+1||r.top<bound.top-1||r.bottom>bound.bottom+1?[t.textContent]:[]})));
 assert.deepEqual(clipped,[],id+' clipped chart text');
}
try{
 await mkdir(out,{recursive:true});let ready=false;for(let i=0;i<300;i++){try{if((await(await fetch(origin+'/health')).json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready);
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{if(new URL(r.request().url()).hostname==='127.0.0.1')return r.continue();external.push(r.request().url());return r.abort();});
 for(const id of ids){
 const e=JSON.parse(await readFile(resolve(root,'content/experiences/'+id+'.json')));
 await page.setViewportSize({width:1440,height:1000});await page.goto(origin+'/#lesson/'+id);await page.locator('.visual-reading').waitFor();
 for(const width of [1366,1600]){await page.setViewportSize({width,height:1000});for(const theme of ['dark','light']){
 if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' page overflow');
 assert(await page.locator('.visual-reading').evaluate(el=>el.compareDocumentPosition(document.querySelector('#worked'))&Node.DOCUMENT_POSITION_FOLLOWING));
 await page.locator('.reading-answer summary').click();await checkChartLabels(page,id);await page.locator('.visual-reading').screenshot({path:resolve(out,`${id}-${width}-${theme}-reading.png`)});await page.locator('.reading-answer summary').click();
 const glossary=page.locator('.additional-vocabulary');assert(!await glossary.evaluate(el=>el.open));await glossary.locator(':scope > summary').click();
 if(!await glossary.locator('.glossary-group').first().evaluate(el=>el.open))await glossary.locator('.glossary-group > summary').first().click();if(!await glossary.locator('.glossary-entry').first().evaluate(el=>el.open))await glossary.locator('.glossary-entry > summary').first().click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await glossary.locator(':scope > summary').click();
 for(const [optionalIndex,opt] of (await page.locator('.optional-chart').all()).entries()){await opt.locator(':scope > summary').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await checkChartLabels(page,id);await opt.screenshot({path:resolve(out,`${id}-${width}-${theme}-optional-${optionalIndex}.png`)});await opt.locator(':scope > summary').click();}
 if(width===1366){if(id==='vr-capstone')await page.locator('#implementation').screenshot({path:resolve(out,`${id}-${theme}-workshop.png`)});await page.locator('#worked').screenshot({path:resolve(out,`${id}-${theme}-worked.png`)});if(e.chartLab)await page.locator('[data-chart-lab]').screenshot({path:resolve(out,`${id}-${theme}-lab.png`)});}
 results.push({id,width,theme,noOverflow:true,chartBeforeCode:true,optionalReference:true});
 }}
 await page.locator('[data-mode=advanced]').click();assert(await page.locator('.visual-reading').count());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator('[data-mode=beginner]').click();
 if(e.chartLab){
 const chart=page.locator('[data-lab-chart] > figure > svg'),before=await chart.getAttribute('data-chart-signature');
 await page.locator('[data-lab-control]').first().selectOption({index:1});await page.locator('[data-lab-reveal]').click();assert.equal(await chart.getAttribute('data-chart-signature'),before);
 await page.locator('#prediction').fill(e.prediction.output);await page.locator('#prediction-reason').fill('I traced each value and its operation before interpreting the chart.');await page.locator('[name=mechanism]').nth(e.prediction.correct).check();await page.locator('#prediction-form button').click();await page.waitForTimeout(300);await page.locator('[data-lab-control]').first().selectOption({index:1});
 await page.locator('[data-lab-reveal]').click();assert.equal(await chart.getAttribute('data-chart-signature'),before);
 await page.locator('[data-lab-prediction]').fill('I predict the selected representation will change appearance; I will check which values stay fixed.');await page.locator('[data-lab-reveal]').click();assert.notEqual(await chart.getAttribute('data-chart-signature'),before);
 await page.locator('[data-lab-critique]').fill('Observed change compared with prediction. Evidence: the visible marks changed. Limitation: the graph alone does not explain cause.');
 await page.waitForTimeout(900);await page.reload();await page.locator('[data-lab-critique]').waitFor();assert((await page.locator('[data-lab-critique]').inputValue()).startsWith('Observed change'));
 }
 console.log('PASS',phase,id);
 }
 const state=await page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
 assert.equal(state.completed.length,0);const labs=state.evidence.filter(x=>x.taskId?.endsWith(':lab-prediction'));assert(labs.length);assert(labs.every(x=>x.assistance==='guided'&&x.kind==='practice'));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await writeFile(resolve(out,'results.json'),JSON.stringify({results,errors,external,predictionGates:true,critiquePersists:true,guidedLabEvidence:true,temporaryDataOnly:true},null,2));
}finally{await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r));assert(resolve(data).startsWith(resolve(tmpdir())+sep)&&data.includes('learning-visual-quality-'));await rm(data,{recursive:true,force:true});}

