import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=resolve('outputs/ui-redesign','archetypes');
await fs.mkdir(out,{recursive:true});
const data=await fs.mkdtemp(join(tmpdir(),'learning-ui-')),origin='http://127.0.0.1:4892';
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'4892',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
let browser;const errors=[],failed=[],external=[],results=[],requests=[];let log='';server.stderr.on('data',x=>log+=x);
try {
 for(let i=0;i<100;i++){try{if((await(await fetch(origin+'/health')).json()).pid===server.pid)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});page.on('request',r=>requests.push(r.url()));
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():(external.push(r.request().url()),r.abort()));

 const shot=async(name,selector)=>{for(const theme of ['dark','light']){if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();if(selector)await page.locator(selector).first().scrollIntoViewIfNeeded();else await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(250);if(name==='section-focus'){await page.locator('[data-jump=worked]').focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');}assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name);await page.screenshot({path:join(out,name+'-'+theme+'.png')});}results.push(name);};
 await page.goto(origin+'/#lesson/objects');await page.locator('#notes').fill('Objects and references\n\nAssignment gives another name to the same object. A shallow copy creates a new outer container; nested objects can still be shared.\nTry predicting the arrows before running code.');
 await page.locator('input[name=answer][value="0"]').check();await page.locator('#quiz-form button').click();await page.waitForTimeout(700);
 for(const route of ['today','notebook','review','insights']){await page.goto(origin+'/#'+route);await page.locator('#main h1').waitFor();await shot(route+'-populated');}
 for(const [id,section] of [['objects','worked'],['objects','implementation'],['dev-terminal','experiment'],['arrays','worked'],['pd-tables','implementation'],['vr-distributions','experiment'],['math-vectors','experiment'],['data-generalization','experiment'],['dev-capstone','implementation'],['vr-capstone','implementation'],['data-capstone','implementation']]){await page.goto(origin+'/#lesson/'+id+'/'+section);await page.locator('#'+section).waitFor();await shot(id+'-'+section,'#'+section);}
 await page.goto(origin+'/#projects');await page.locator('[data-project-start=sensor-lab]').click();await page.locator('#project-sensor-lab .cm-content').waitFor();await shot('project-workbench','#project-sensor-lab .workspace-title');
 await page.goto(origin+'/#lesson/objects');await page.locator('#search-open').click();await page.locator('#search-input').fill('references');await page.locator('.search-result').first().waitFor();await page.screenshot({path:join(out,'search-light.png')});await page.locator('#close-search').click();await page.locator('#search-dialog').waitFor({state:'hidden'});await page.locator('#theme').click();await page.locator('#search-open').click();await page.screenshot({path:join(out,'search-dark.png')});await page.locator('#close-search').click();await page.locator('#search-dialog').waitFor({state:'hidden'});results.push('search');
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(origin+'/#lesson/objects/worked');await page.locator('#worked').waitFor();await page.waitForTimeout(300);assert.equal(await page.locator('[data-jump=worked]').getAttribute('aria-current'),'step');await page.locator('[data-jump=worked]').focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');assert(await page.locator('[data-jump=worked]').evaluate(e=>getComputedStyle(e).outlineStyle!=='none'));await shot('section-focus','#worked');
 await fs.writeFile(join(out,'archetypes-results.json'),JSON.stringify({data,results,errors,failed,external},null,2));assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(external,[]);console.log('PASS representative workspaces, populated study surfaces, section focus and reduced motion');
}finally{await browser?.close();server.kill();}
