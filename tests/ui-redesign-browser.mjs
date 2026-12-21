import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=resolve('outputs/ui-redesign',process.env.UI_BEFORE?'before':'after');
await fs.mkdir(out,{recursive:true});
const data=await fs.mkdtemp(join(tmpdir(),'learning-ui-')),origin='http://127.0.0.1:4890';
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'4890',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
let browser;const errors=[],failed=[],external=[],results=[],requests=[];let log='';server.stderr.on('data',x=>log+=x);
try {
 for(let i=0;i<100;i++){try{if((await(await fetch(origin+'/health')).json()).pid===server.pid)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});page.on('request',r=>requests.push(r.url()));
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():(external.push(r.request().url()),r.abort()));
 const lessons=JSON.parse(await fs.readFile('content/lesson-manifest.json','utf8'));
 const entries=Array.isArray(lessons)?lessons:lessons.lessons;
 const representative=['objects','dev-terminal','arrays','pd-tables','vr-distributions','math-vectors','data-generalization',...entries.filter(l=>l.id.startsWith('sm-')).map(l=>l.id)];
 const routes=['today','curriculum','review','projects','notebook','insights','settings',...(process.env.UI_BEFORE?representative:entries.map(l=>l.id)).map(id=>'lesson/'+id)];
 await page.goto(origin);await page.locator('#search-open').waitFor();
 const readState=()=>page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
 const initial=await readState();
 for(const theme of ['dark','light']) {
  if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();
  for(const route of routes) {
   const start=Date.now();await page.goto(origin+'/#'+route);
   await page.waitForFunction(()=>document.querySelector('#main h1')&&!/Loading|Opening/.test(document.querySelector('#main h1').textContent));
   if(route.startsWith('lesson/'))await page.locator('.reference-lesson,.investigation-workspace,.capstone-studio').first().waitFor();
   await page.evaluate(()=>document.fonts.ready);
   assert(await page.locator('#main').innerText().then(t=>t.length>100),route+' content');
   assert(await page.locator('#sidebar .workspace-nav').count(),route+' shell');
   for(const [width,height] of (process.env.UI_BEFORE?[[1366,768]]:[[1366,768],[1366,900],[1440,900],[1600,900],[1920,1080]])) {
    await page.setViewportSize({width,height});
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    results.push({route,theme,width,height,overflow,ms:Date.now()-start});
   }
   await page.setViewportSize({width:1366,height:768});
   if(!route.startsWith('lesson/')||representative.includes(route.split('/')[1]))await page.screenshot({path:join(out,route.replaceAll('/','-')+'-'+theme+'.png')});
  }
 }
 await page.goto(origin+'/#curriculum');await page.locator('.curr-heading').waitFor();
 const after=await readState();
 for(const field of ['evidence','completed','reviews','notes','projects'])assert.deepEqual(after[field],initial[field],`Navigation must not change ${field}`);
 if(!process.env.UI_BEFORE){
  await page.goto(origin+'/#lesson/sm-linear-investigation');await page.locator('[data-stage=experiment]').click();
  await page.waitForFunction(async()=>{const s=await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json();return JSON.parse(s.drafts['sm-linear-investigation-investigation']||'{}').stage==='experiment';});
  await page.goto(origin+'/#today');await page.getByRole('link',{name:'Resume Experiment'}).waitFor();
  await page.reload();await page.getByRole('link',{name:'Resume Experiment'}).click();
  await page.locator('[data-stage=experiment][aria-current=step]').waitFor();
  await page.goto(origin+'/#curriculum');assert.match(await page.locator('#curr-continue').innerText(),/Resume Experiment/);
  await page.goto(origin+'/#today');await page.screenshot({path:join(out,'today-resume.png')});
 }
 const heavy=requests.filter(u=>/\.whl|\.wasm|openblas/.test(u));
 await fs.writeFile(join(out,'results.json'),JSON.stringify({data,results,errors,failed,external,heavyRequests:heavy,log},null,2));
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(external,[]);
 assert.deepEqual(results.filter(r=>r.overflow),[],'Desktop page overflow');
 console.log(`PASS ${results.length} route/theme/viewport checks; isolated data: ${data}`);
} finally {await browser?.close();server.kill();}
