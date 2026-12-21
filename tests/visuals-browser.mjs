import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=fileURLToPath(new URL('../',import.meta.url)),origin='http://127.0.0.1:4910',data=await mkdtemp(join(tmpdir(),'learning-visuals-'));
const lessons=JSON.parse(await readFile(resolve(root,'content/lessons.json'),'utf8'));
let server,browser;const errors=[],external=[],results=[];
try{
 server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4910',LEARNING_DATA_DIR:data},stdio:'pipe'});
 for(let i=0;i<80;i++){try{if((await fetch(origin+'/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1800,height:1100}});
 await context.route('**/*',r=>{if(new URL(r.request().url()).hostname==='127.0.0.1')return r.continue();external.push(r.request().url());return r.abort();});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const saved=()=>page.waitForFunction(()=>document.querySelector('#save-status')?.textContent==='Saved on this device');
 await mkdir(resolve(root,'docs/visual-maps'),{recursive:true});
 for(const l of lessons){
  const e=JSON.parse(await readFile(resolve(root,'content/experiences',l.id+'.json'),'utf8'));
  await page.goto(origin+'/#lesson/'+l.id);await page.locator('[data-line="0"]').waitFor();
  await page.locator('#notes').fill('Diagram note '+l.id);await saved();
  for(let step=0;step<e.worked.steps.length;step++){
   const button=page.locator(`[data-line="${step}"]`);await button.focus();await page.keyboard.press('Enter');
   assert.equal(await page.locator('#memory-container [data-visual-step]').getAttribute('data-visual-step'),String(step));
   assert((await page.locator('#memory-container').innerText()).includes('Line '+(step+1)));
  }
  for(const width of [1800,1440,1200,1000,768,390]){
   await page.setViewportSize({width,height:1100});
   const overflow=await page.locator('#memory-container').evaluate(el=>({page:document.documentElement.scrollWidth>innerWidth+1,cells:[...el.querySelectorAll('td,th,.vm-node,.vm-stage')].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.textContent)}));
   assert.equal(overflow.page,false,l.id+' page overflow '+width);assert.deepEqual(overflow.cells,[],l.id+' clipped labels '+width);
  }
  await page.setViewportSize({width:1800,height:1100});
  await page.locator('#memory-container').screenshot({path:resolve(root,'docs/visual-maps/'+l.id+'.png')});
  await saved();await page.reload();await page.locator('[data-line="0"]').waitFor();
  assert.equal(await page.locator('#memory-container [data-visual-step]').getAttribute('data-visual-step'),String(e.worked.steps.length-1));
  assert.equal(await page.locator('#notes').inputValue(),'Diagram note '+l.id);
  await page.locator('[data-mode=advanced]').click();assert.equal(await page.locator('#memory-container [data-visual-step]').getAttribute('data-visual-step'),String(e.worked.steps.length-1));
  await saved();results.push({lesson:l.id,steps:e.worked.steps.length,widths:[1800,1440,1200,1000,768,390],passed:true});console.log('PASS visual',l.id);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await writeFile(resolve(root,'docs/visual-maps/results.json'),JSON.stringify({date:new Date().toISOString(),external,errors,results},null,2));
}finally{await browser?.close();server?.kill();}
