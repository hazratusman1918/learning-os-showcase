import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.TEST_PROJECT_ROOT||fileURLToPath(new URL('../',import.meta.url)),origin='http://127.0.0.1:4512';
const data=await mkdtemp(join(tmpdir(),'learning-competencies-')),e=JSON.parse(await readFile(resolve(root,'content/experiences/objects.json'),'utf8'));
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4512',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
let browser;const errors=[];
try{
 for(let i=0;i<80;i++){try{if((await fetch(origin+'/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const page=await context.newPage();page.on('pageerror',x=>errors.push(x.message));await page.goto(origin+'/#curriculum');await page.locator('#curr-continue').waitFor();
 const token=await page.locator('meta[name=learning-token]').getAttribute('content'),headers={'X-Learning-Token':token,'Content-Type':'application/json'},get=()=>fetch(origin+'/api/state',{headers});
 const response=await get(),state=await response.json(),day=86400000,now=Date.now();state.completed=['objects'];state.reviews.objects={due:now-1,interval:1,ease:2.3,repetitions:1};
 for(const kind of ['prediction','quiz','code','explanation'])state.evidence.push({lesson:'objects',kind,score:1,hints:0,at:now-2*day,contentVersion:e.contentVersion,taskId:'objects:'+({code:'implementation'}[kind]||kind),assistance:kind==='explanation'?'self-review':'none',assessment:kind==='explanation'?'self-review':'deterministic'});
 assert((await fetch(origin+'/api/state',{method:'PUT',headers:{...headers,'If-Match':response.headers.get('etag')},body:JSON.stringify(state)})).ok);
 await page.reload();await page.locator('#curr-continue').waitFor();await page.goto(origin+'/#lesson/objects');await page.locator('#reference-evidence').waitFor();
 assert.match(await page.locator('#reference-next').innerText(),/debugging/i);assert.match(await page.locator('#reference-evidence').innerText(),/Review due/i);assert.match(await page.locator('#reference-evidence').innerText(),/Self-reviewed/);
 const competencies=await page.getByRole('list',{name:'Competency evidence'}).innerText();assert.match(competencies,/Debugging.*Needs evidence/);assert.match(competencies,/Retention.*Delayed retrieval needed/);
 // The current default is the guided workshop; use its existing whole-task editor.
 if(await page.locator('[data-implementation-view=whole]').count())await page.locator('[data-implementation-view=whole]').click();
 await page.locator('[data-editor-for=code] .cm-content').fill(e.implementation.solution);await page.locator('#run-code').click();await page.waitForFunction(()=>document.querySelector('#output').textContent.includes('All exercise checks passed.'),{},{timeout:60000});await page.waitForTimeout(700);
 const code=(await(await get()).json()).evidence.filter(x=>x.kind==='code').at(-1);assert.equal(code.contentVersion,e.contentVersion);assert.equal(code.taskId,'objects:implementation');assert.equal(code.assistance,'none');assert(code.eventId);
 if(process.env.TEST_SCREENSHOT_DIR){await mkdir(process.env.TEST_SCREENSHOT_DIR,{recursive:true});await page.locator('#reference-evidence').screenshot({path:resolve(process.env.TEST_SCREENSHOT_DIR,'competencies.png')});}
 const latest=await get(),qualified=await latest.json();qualified.evidence.push({...qualified.evidence[0],kind:'debug',taskId:'objects:debug',at:now-2*day});
 assert((await fetch(origin+'/api/state',{method:'PUT',headers:{...headers,'If-Match':latest.headers.get('etag')},body:JSON.stringify(qualified)})).ok);
 await page.reload();await page.locator('#reference-evidence').waitFor();await page.goto(origin+'/#review');await page.locator('.retrieval-practice summary').first().click();await page.locator('[data-editor-for=retrieval-objects] .cm-content').fill(e.advanced.solution);await page.locator('[data-review-run=objects]').click();await page.waitForFunction(()=>document.querySelector('#review-output-objects').textContent.includes('All exercise checks passed.'),{},{timeout:60000});await page.waitForTimeout(700);
 const checked=(await(await get()).json()).evidence.filter(x=>x.kind==='review').at(-1);assert.equal(checked.assistance,'none');assert.equal(checked.score,1);
 await page.goto(origin+'/#lesson/objects');assert.match(await page.locator('#reference-evidence').innerText(),/Retained/i);
 await page.goto(origin+'/#review');await page.locator('.review-reference[data-lesson="objects"]').click();await page.locator('.review-reference[data-lesson="objects"]').click();await page.waitForTimeout(700);await page.reload();await page.locator('h1').waitFor();
 assert((await(await get()).json()).evidence.some(x=>x.kind==='hint'&&x.taskId==='objects:retrieval'));assert.deepEqual(errors,[]);
 console.log('PASS competency gaps override timer; completion stays separate; checked runtime evidence has version/task/provenance; review answer assistance survives closure and reload');
}finally{await browser?.close();server.kill();await new Promise(r=>server.exitCode!==null?r():server.once('exit',r));await rm(data,{recursive:true,force:true});}
