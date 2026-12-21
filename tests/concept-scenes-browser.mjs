// Exercise the real lesson lifecycle with a test-only authored scene, never install mock curriculum.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=process.env.TEST_PROJECT_ROOT||fileURLToPath(new URL('../',import.meta.url));
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin='http://127.0.0.1:4516',data=await mkdtemp(join(tmpdir(),'learning-scenes-'));
const experience=JSON.parse(await readFile(resolve(root,'content/experiences/objects.json'),'utf8'));
experience.worked.visual={type:'concept-scene',title:'References to a shared object',caption:'Two variable names can refer to one list. Mutating that list preserves both references.',frames:experience.worked.steps.map((_,step)=>({
 description:step===0?'a refers to the original list.':step===1?'b now refers to the same list.':'The inner list changed; both names still refer to the same outer list.',
 nodes:[{id:'a',kind:'binding',label:'a',value:'variable name'},...(step>0?[{id:'b',kind:'binding',label:'b',value:'second name'}]:[]),{id:'list',kind:'mutable-value',label:'One outer list',value:step<2?'[[1], [2]]':'[[1, 9], [2]]'}],
 edges:[{from:'a',to:'list',label:'refers to'},...(step>0?[{from:'b',to:'list',label:'refers to'}]:[])],focus:[step===0?'a':step===1?'b':'list']
}))};
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4516',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});let browser;
try{
 for(let i=0;i<80;i++){try{if((await fetch(origin+'/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[],external=[];
 await context.route('**/*',r=>{if(new URL(r.request().url()).hostname!=='127.0.0.1'){external.push(r.request().url());return r.abort();}if(r.request().url().endsWith('/content/experiences/objects.json'))return r.fulfill({json:experience});return r.continue();});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/#lesson/objects');await page.locator('.concept-scene').waitFor();
 const token=await page.locator('meta[name=learning-token]').getAttribute('content');const state=()=>fetch(origin+'/api/state',{headers:{'X-Learning-Token':token}}).then(r=>r.json());const before=await state();
 assert(!(await page.locator('.concept-scene').innerText()).includes('second name'));
 for(let step=0;step<experience.worked.steps.length;step++){
  await page.locator(`[data-line="${step}"]`).focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.concept-scene').getAttribute('data-visual-step'),String(step));
  assert.match(await page.locator('.concept-scene').innerText(),/current focus/);assert.match(await page.getByRole('list',{name:'Relationships'}).innerText(),/a → refers to → One outer list/);
 }
 for(const theme of ['dark','light']){await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);for(const width of [1440,1000,768,390]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),theme+' overflow '+width);assert(await page.locator('.concept-scene .vm-node').evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+2)),theme+' clipped labels '+width);}}
 await page.locator('#notes').fill('Test-only scene orientation note.');await page.waitForFunction(()=>document.querySelector('#save-status')?.textContent==='Saved on this device');await page.reload();await page.locator('.concept-scene').waitFor();assert.equal(await page.locator('.concept-scene').getAttribute('data-visual-step'),String(experience.worked.steps.length-1));assert.equal(await page.locator('#notes').inputValue(),'Test-only scene orientation note.');
 const after=await state();assert.deepEqual(after.evidence,before.evidence);assert.deepEqual(after.completed,before.completed);
 if(process.env.SCENE_OUTPUT){await mkdir(process.env.SCENE_OUTPUT,{recursive:true});for(const [name,width] of [['desktop',1440],['mobile',390]]){await page.setViewportSize({width,height:1000});await page.locator('#worked').screenshot({path:resolve(process.env.SCENE_OUTPUT,'scene-'+name+'.png')});}}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS scene keyboard synchronization, textual relationships, desktop/mobile themes, reload/notes, no mastery from viewing, offline');
}finally{await browser?.close();server.kill();await new Promise(r=>server.exitCode!==null?r():server.once('exit',r));await rm(data,{recursive:true,force:true});}
