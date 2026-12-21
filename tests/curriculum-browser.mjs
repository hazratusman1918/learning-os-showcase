// Standalone regression: isolated ports, temporary SQLite state, no learner-data writes.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {emptyState,DAY} from '../public/engine.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=fileURLToPath(new URL('../',import.meta.url)),origin='http://127.0.0.1:4610';
const data=await mkdtemp(resolve(tmpdir(),'usman-curriculum-')),output=process.env.CURRICULUM_OUTPUT||resolve(data,'results');await mkdir(output,{recursive:true});
const lessons=JSON.parse(await readFile(resolve(root,'content/lessons.json'),'utf8'));
let server,browser,token;const results=[],errors=[],external=[];
async function start(){server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4610',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});for(let i=0;i<80;i++){try{if((await fetch(origin)).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error('Server failed to start');}
async function api(body){const latest=body?await fetch(origin+'/api/state',{headers:{'X-Learning-Token':token}}):null;const response=await fetch(origin+'/api/state',{method:body?'PUT':'GET',headers:{'Content-Type':'application/json','X-Learning-Token':token,...(latest?{'If-Match':latest.headers.get('ETag')}:{})},...(body?{body:JSON.stringify(body)}:{})});assert(response.ok);return response.json();}
async function check(name,fn){await fn();results.push({name,passed:true});console.log('PASS',name);}
try{
 await start();browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1050},reducedMotion:'reduce'});
 await context.route('**/*',r=>{if(new URL(r.request().url()).hostname!=='127.0.0.1'){external.push(r.request().url());return r.abort();}return r.continue();});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(origin+'/#curriculum');await page.locator('#curr-continue').waitFor();token=await page.locator('meta[name=learning-token]').getAttribute('content');
 const clearView=()=>page.evaluate(()=>localStorage.removeItem('usman-curriculum-view-v1'));
 await check('New learner starts at the first available lesson; navigation and preview are independent',async()=>{
   const before=await api();assert.match(await page.locator('#curr-continue').innerText(),/Start learning/);
   assert.equal(await page.locator('#sidebar .lesson-nav').count(),0);
   await page.locator('[data-preview=objects]').click();assert.equal(await page.locator('#curr-preview-title').innerText(),'Objects, references & copying');
   await page.locator('[data-module-toggle=numpy]').click();assert.equal(await page.locator('[data-module-toggle=python]').getAttribute('aria-expanded'),'true');
   await page.locator('[data-preview=arrays]').click();assert.equal(await page.locator('#curr-continue').getAttribute('href'),'#lesson/objects');
   await page.reload();await page.locator('#curr-continue').waitFor();assert.equal(await page.locator('[data-module-toggle=numpy]').getAttribute('aria-expanded'),'true');assert.equal(await page.locator('#curr-preview-title').innerText(),'Arrays, shape & dtype');
   assert.deepEqual(await api(),before);
 });
 await check('All authored lessons remain reachable and planned modules have no start action',async()=>{
   for(const id of await page.locator('[data-module-toggle][aria-expanded=false]').evaluateAll(bs=>bs.map(b=>b.dataset.moduleToggle)))await page.locator(`[data-module-toggle="${id}"]`).click();
   assert.equal(await page.locator('[data-lesson-row]').count(),33);
   for(const l of lessons)assert.equal(await page.locator(`[data-lesson-row="${l.id}"] h3 a`).getAttribute('href'),'#lesson/'+l.id);
   for(const l of lessons){await page.goto(origin+'/#lesson/'+l.id);await page.locator('#code').waitFor();assert.equal(await page.locator('h1').innerText(),l.title);}
   await page.goto(origin+'/#curriculum');await page.locator('.curr-roadmap>summary').click();assert.equal(await page.locator('.curr-roadmap .curr-planned').count(),12);assert.equal(await page.locator('.curr-roadmap a').count(),0);
   assert.match(await page.locator('[data-lesson-row=pd-capstone] .curr-row-kicker').innerText(),/^Project/);
 });
 await check('Search matches real named steps, opens their exact lesson position, and preserves return context',async()=>{
   await page.locator('[data-module-toggle=numpy]').scrollIntoViewIfNeeded();await page.waitForTimeout(250);const openBefore=await page.locator('[data-module-toggle][aria-expanded=true]').evaluateAll(bs=>bs.map(b=>b.dataset.moduleToggle));
   const e=JSON.parse(await readFile(resolve(root,'content/experiences/objects.json'),'utf8')),step=e.worked.steps[2];
   await page.locator('#curriculum-search').fill(step.title);await page.locator('[data-preview=objects]').click();
   const link=page.locator('.curr-matches a[href="#lesson/objects/worked/2"]');await link.click();await page.locator('#worked').waitFor();
   assert.equal(await page.locator('[data-step="2"]').getAttribute('aria-pressed'),'true');
   await page.waitForTimeout(550);await page.goBack();await page.locator('#curriculum-search').waitFor();assert.equal(await page.locator('#curriculum-search').inputValue(),step.title);assert.equal(await page.locator('#curr-preview-title').innerText(),'Objects, references & copying');
   await page.locator('.curr-search-line [data-clear-search]').click();assert.equal(await page.locator('#curriculum-search').inputValue(),'');assert.deepEqual(await page.locator('[data-module-toggle][aria-expanded=true]').evaluateAll(bs=>bs.map(b=>b.dataset.moduleToggle)),openBefore);
   await page.locator('#curriculum-search').fill('topic-that-does-not-exist');assert.match(await page.locator('.curr-empty').innerText(),/No matches/);await page.locator('.curr-empty button').click();
   await page.locator('#curriculum-search').fill('Developer foundations');assert.equal(await page.locator('#curr-list .curr-planned').count(),1);assert.equal(await page.locator('#curr-list a').count(),0);await page.locator('.curr-search-line [data-clear-search]').click();
 });
 await check('Existing completion, mastery, reviews, notes and drafts survive preview, reload and section resume',async()=>{
   const seed=emptyState(),now=Date.now();seed.lastLesson='arrays';seed.notes.arrays='Preserve this note';seed.drafts.arrays='print("saved code")';seed.completed=['arrays'];seed.bookmarks=['objects'];seed.lessonUI.arrays={mode:'advanced',step:2,activities:['read'],revealed:[],section:'worked'};
   for(const kind of ['code','quiz','prediction','debug','explanation'])seed.evidence.push({lesson:'arrays',kind,score:1,hints:0,at:now-2*DAY});seed.evidence.push({lesson:'arrays',kind:'review',score:1,hints:0,at:now-DAY});seed.reviews.arrays={due:now-1,interval:1,ease:2.3,repetitions:1};
   const version=JSON.parse(await readFile(resolve(root,'content/experiences/arrays.json'),'utf8')).contentVersion;for(const e of seed.evidence)Object.assign(e,{contentVersion:version,taskId:'arrays:'+({code:'implementation',review:'retrieval'}[e.kind]||e.kind),assistance:e.kind==='explanation'?'self-review':'none',assessment:e.kind==='explanation'?'self-review':'deterministic'});
   await api(seed);await clearView();await page.reload();await page.locator('#curr-continue').waitFor();assert.equal(await page.locator('[data-module-toggle=numpy]').getAttribute('aria-expanded'),'true');
   const status=await page.locator('[data-lesson-row=arrays] .curr-status').innerText();for(const label of ['Completed','Retained','Review due'])assert(status.includes(label));
   await page.locator('[data-preview=indexing]').click();await page.reload();await page.locator('#curr-continue').waitFor();assert.deepEqual(await api(),seed);assert.equal(await page.locator('#curr-continue').getAttribute('href'),'#lesson/arrays/resume');
   await page.locator('#curr-continue').click();await page.locator('#worked').waitFor();assert.equal(await page.locator('[data-step="2"]').getAttribute('aria-pressed'),'true');assert(Math.abs(await page.locator('#worked').evaluate(n=>n.getBoundingClientRect().top))<150);
   await page.locator('[data-jump=reflection]').click();await page.waitForTimeout(650);assert.equal((await api()).lessonUI.arrays.section,'reflection');
   await page.locator('#sidebar a[href="#curriculum"]').click();await page.locator('#curr-continue').waitFor();assert.match(await page.locator('.curr-resume').innerText(),/Reflection/);await page.locator('#curr-continue').click();await page.locator('#reflection').waitFor();assert(Math.abs(await page.locator('#reflection').evaluate(n=>n.getBoundingClientRect().top))<150);
   const after=await api();for(const key of ['completed','evidence','reviews','notes','drafts','bookmarks'])assert.deepEqual(after[key],seed[key]);
 });
 await check('Browser back and forward restore curriculum search, expansions, selection and scroll',async()=>{
   await page.goto(origin+'/#curriculum');await page.locator('#curriculum-search').fill('NumPy');await page.locator('[data-preview=arrays]').click();await page.locator('[data-lesson-row=linear]').scrollIntoViewIfNeeded();await page.waitForTimeout(250);const y=await page.evaluate(()=>scrollY);
   await page.locator('[data-lesson-row=linear] h3 a').click();await page.locator('#code').waitFor();await page.goBack();await page.locator('#curriculum-search').waitFor();assert.equal(await page.locator('#curriculum-search').inputValue(),'NumPy');assert.equal(await page.locator('#curr-preview-title').innerText(),'Arrays, shape & dtype');assert(Math.abs(await page.evaluate(()=>scrollY)-y)<100);
   await page.goForward();await page.locator('#code').waitFor();assert.match(page.url(),/#lesson\/linear/);await page.goBack();await page.locator('.curr-search-line [data-clear-search]').click();
 });
 await check('Keyboard module expansion, previews, focus return and mobile inline disclosure work',async()=>{
   const toggle=page.locator('[data-module-toggle=numpy]');await toggle.focus();const wasOpen=await toggle.getAttribute('aria-expanded');await page.keyboard.press('Enter');assert.notEqual(await toggle.getAttribute('aria-expanded'),wasOpen);if(wasOpen==='true')await page.keyboard.press('Space');
   const preview=page.locator('[data-preview=arrays]');if(await preview.getAttribute('aria-expanded')==='true')await preview.click();await preview.focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#curr-preview-title').evaluate(n=>n===document.activeElement),true);
   await page.locator('[data-close-preview]').click();assert.equal(await preview.evaluate(n=>n===document.activeElement),true);
   for(const width of [1440,1200,1000,768,390,320]){await page.setViewportSize({width,height:950});if(await preview.getAttribute('aria-expanded')==='false')await preview.click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow at ${width}`);if(width<1200){await page.waitForFunction(()=>document.querySelector('#curr-preview')?.parentElement.dataset.lessonRow==='arrays');assert.equal(await page.locator('#curr-preview').evaluate(n=>n.parentElement.dataset.lessonRow),'arrays');}}
   await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('#theme').click();
 });
 await check('Python, NumPy and Pandas coding execution and explicit completion still work',async()=>{
   await page.setViewportSize({width:1440,height:1050});for(const id of ['objects','arrays','pd-filter']){await page.goto(origin+'/#lesson/'+id);const e=JSON.parse(await readFile(resolve(root,'content/experiences/'+id+'.json'),'utf8'));await page.locator('[data-mode=beginner]').click();await page.waitForFunction(()=>document.querySelector('[data-mode=beginner]')?.getAttribute('aria-pressed')==='true');await page.locator('#code').fill(e.implementation.solution);await page.locator('#run-code').click();await page.waitForFunction(()=>document.querySelector('#output')?.textContent.includes('All exercise checks passed.'),{},{timeout:30000}).catch(async err=>{throw Error(id+': '+await page.locator('#output').innerText(),{cause:err});});console.log('  Runtime PASS',id);}
   await page.locator('#complete').click();await page.waitForTimeout(550);assert((await api()).completed.includes('pd-filter'));
 });
 await check('Stale saved references degrade gracefully without rewriting historical progress',async()=>{
   await page.goto(origin+'/#curriculum');await page.locator('#curr-continue').waitFor();await page.waitForTimeout(650);const seed=await api();seed.lastLesson='unavailable-lesson';await api(seed);await page.reload();await page.locator('#curr-continue').waitFor();assert.equal(await page.locator('#curr-continue').getAttribute('href'),'#lesson/objects');assert.match(await page.locator('.curr-resume').innerText(),/saved lesson is unavailable/);assert.deepEqual(await api(),seed);
 });
 await check('Server restart and legacy backup roundtrip retain optional section resume and all historical fields',async()=>{
   const before=await api();await page.close();server.kill();await new Promise(r=>server.once('exit',r));await start();const p=await context.newPage();await p.goto(origin+'/#curriculum');await p.locator('#curr-continue').waitFor();token=await p.locator('meta[name=learning-token]').getAttribute('content');assert.deepEqual(await api(),before);
   const legacy=emptyState();delete legacy.lessonUI;legacy.lastLesson='functions';legacy.notes.functions='Legacy note';await api(legacy);await p.reload();await p.locator('#curr-continue').waitFor();assert.match(await p.locator('.curr-resume').innerText(),/No last section was saved/);assert.equal((await api()).notes.functions,'Legacy note');await p.close();
 });
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await writeFile(resolve(output,'curriculum-browser-results.json'),JSON.stringify({date:new Date().toISOString(),results,errors,external},null,2));
 console.log('ALL CURRICULUM CHECKS PASSED',output);
}finally{await browser?.close();server?.kill();}
