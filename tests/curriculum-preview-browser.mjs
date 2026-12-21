// Desktop-only preview regression. Never opens installed learner data.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(resolve(tmpdir(),'usman-preview-')),output=resolve('outputs/curriculum-preview'),origin='http://127.0.0.1:4830';
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'4830',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
let browser;const errors=[],results=[];
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await(await fetch(origin+'/health')).json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready);
 await mkdir(output,{recursive:true});browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const page=await browser.newPage({viewport:{width:1366,height:768}});page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.goto(origin+'/#curriculum');await page.locator('#curr-continue').waitFor();
 const state=()=>page.evaluate(async()=>{const r=await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}});return r.json();});const before=await state();
 await page.locator('[data-module-toggle=developer]').click();
 for(const [width,height] of [[1280,650],[1366,768],[1600,1050]]){
  await page.setViewportSize({width,height});
  const button=page.locator('[data-preview=dev-complexity]');await button.scrollIntoViewIfNeeded();const y=await page.evaluate(()=>scrollY);assert(y>1000);
  await button.click();
  assert.equal(await page.locator('#curr-preview-title').innerText(),'Algorithms & complexity intuition');
  assert(Math.abs(await page.evaluate(()=>scrollY)-y)<2,'Selecting preview preserves document position');
  const geometry=await page.locator('#curr-preview').evaluate(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight};});
  assert(geometry.top>=0&&geometry.bottom<=height,'Preview stays inside viewport');
  if(height===650)assert(geometry.scrollHeight>geometry.clientHeight,'Tall preview can scroll');
  await page.mouse.move(width-60,height-160);await page.locator('#curr-preview').evaluate(e=>e.scrollTop=e.scrollHeight);
  assert(await page.locator('.curr-open-lesson').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}),'Open lesson reachable within panel');
  assert(Math.abs(await page.evaluate(()=>scrollY)-y)<2,'Panel scrolling preserves document position');
  assert(await page.locator('[data-close-preview]').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}),'Close remains accessible');
  await page.locator('[data-preview=dev-structure]').scrollIntoViewIfNeeded();const nextY=await page.evaluate(()=>scrollY);await page.locator('[data-preview=dev-structure]').click();
  assert.equal(await page.locator('#curr-preview').evaluate(e=>e.scrollTop),0,'New selection resets preview scroll');assert(Math.abs(await page.evaluate(()=>scrollY)-nextY)<2);
  await page.mouse.move(310,20);await page.screenshot({path:resolve(output,`lower-lesson-${width}-dark.png`)});
  await page.locator('[data-close-preview]').click();assert.equal(await page.evaluate(()=>document.activeElement.dataset.preview),'dev-structure');
  await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'curr-preview-title');
  await page.locator('[data-close-preview]').click();
  results.push({viewportWidth:width,viewportHeight:height,...geometry,checks:'Pinned tall preview, no document jump, internal scroll, reachable open/close, selection reset, keyboard and focus return'});
 }
 assert.deepEqual(await state(),before,'Preview does not change learner state');
 await page.locator('#theme').click();await page.locator('[data-preview=dev-complexity]').click();await page.mouse.move(310,20);await page.screenshot({path:resolve(output,'lower-lesson-1600-light.png')});
 await page.reload();await page.locator('#curr-preview-title').waitFor();assert.equal(await page.locator('#curr-preview-title').innerText(),'Algorithms & complexity intuition');
 assert(await page.locator('#curr-preview').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}));
 assert.deepEqual(errors,[]);await writeFile(resolve(output,'results.json'),JSON.stringify({results,errors,learnerStatePreserved:true},null,2));console.log(JSON.stringify({results,errors,learnerStatePreserved:true},null,2));
}finally{await browser?.close();server.kill();}
