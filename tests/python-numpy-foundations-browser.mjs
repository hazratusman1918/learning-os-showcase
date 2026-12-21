import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url)),port=4894,origin=`http://127.0.0.1:${port}`;
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(join(tmpdir(),'learning-array-primer-')),output=resolve(root,'outputs/python-numpy-foundations');
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
let browser;const errors=[],external=[],results=[];
server.stderr.on('data',d=>process.stderr.write(d));
server.on('error',e=>console.error('Test server failed:',e));
try{
 await mkdir(output,{recursive:true});
 let ready=false;for(let i=0;i<100;i++){try{const r=await fetch(origin+'/health');if(r.ok&&(await r.json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready);
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(new URL(r.request().url()).hostname==='127.0.0.1')return r.continue();external.push(r.request().url());return r.abort();});
 const execute=code=>page.evaluate(code=>new Promise((resolve,reject)=>{
  const frame=document.querySelector('#runner'),origin=document.querySelector('meta[name=runner-origin]').content,id='primer-'+crypto.randomUUID();
  const timer=setTimeout(()=>{removeEventListener('message',handler);reject(Error('Python execution timed out'));},70000);
  function handler(event){if(event.source===frame.contentWindow&&event.origin===origin&&event.data.id===id){clearTimeout(timer);removeEventListener('message',handler);resolve(event.data);}}
  addEventListener('message',handler);frame.contentWindow.postMessage({type:'run',id,code,tests:'',theme:document.documentElement.dataset.theme},origin);
 }),code);
 const lessons=JSON.parse(await readFile(resolve(root,'content/lesson-manifest.json'),'utf8')).lessons.filter(l=>['python','numpy'].includes(l.module)||l.id==='pd-loc-iloc');
 for(const l of lessons){
  const e=JSON.parse(await readFile(resolve(root,'content/experiences/'+l.id+'.json'),'utf8'));
  await page.goto(origin+'/#lesson/'+l.id);await page.locator('#foundation-heading').waitFor();
  for(const mode of ['beginner','advanced']){
   await page.locator(`[data-mode=${mode}]`).click();
   await page.waitForFunction(mode=>document.querySelector(`[data-mode=${mode}]`)?.getAttribute('aria-pressed')==='true',mode);
   assert.equal(await page.locator(e.foundation.focus?'.essential-terms':'.foundation-glossary').first().locator('dt').count(),e.foundation.focus?e.foundation.focus.terms.length:e.vocabulary.length);
   assert(await page.evaluate(()=>{const a=document.querySelector('.foundation-primer'),b=document.querySelector('#worked');return !!(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);}));
   if(!e.foundation.focus)assert.equal(await page.locator('.foundation-primer .foundation-section').count(),e.foundation.sections.length);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await page.locator(e.foundation.focus?'.additional-vocabulary > summary':'.foundation-primer details summary').first().focus();await page.keyboard.press('Enter');
  await page.waitForFunction(focus=>document.querySelector(focus?'.additional-vocabulary':'.foundation-primer details')?.open,!!e.foundation.focus);
  const activities=[e.worked,e.prediction,e.implementation,e.advanced,...e.experiments];
  const code='import io, contextlib\n'+activities.map(a=>`_namespace={}\n_capture=io.StringIO()\nwith contextlib.redirect_stdout(_capture):\n    exec(${JSON.stringify(a.solution||a.code)},_namespace)\n    exec(${JSON.stringify(a.tests)},_namespace)\n`+(a.output?`assert _capture.getvalue().strip()==${JSON.stringify(a.output)}, _capture.getvalue()\n`:'' )).join('\n');
  const runtime=await execute(code);assert(runtime.ok,l.id+': '+runtime.output);
  results.push({id:l.id,modes:['beginner','advanced'],allDefinitionsVisible:true,keyboardSelfCheck:true,examplesAndExercises:true});
  console.log('PASS Python/NumPy primer and runtime',l.id);
 }
 const facts=await execute(await readFile(resolve(root,'tests/fixtures/python-numpy-primer.py'),'utf8'));assert(facts.ok,facts.output);
 await page.goto(origin+'/#lesson/pd-loc-iloc');await page.locator('#foundation-heading').waitFor();
 for(const width of [1280,1600]){
  await page.setViewportSize({width,height:1000});
  for(const theme of ['light','dark']){
   if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();
   await page.locator('#foundation-heading').scrollIntoViewIfNeeded();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.locator('.essential-terms, .foundation-glossary').first().screenshot({path:resolve(output,`primer-${width}-${theme}.png`)});
  }
 }
 await page.locator('#notes').fill('Primer regression note');await page.waitForTimeout(800);await page.reload();await page.locator('#foundation-heading').waitFor();
 assert.equal(await page.locator('#notes').inputValue(),'Primer regression note');
 const state=await page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
 assert.equal(state.evidence.length,0);assert.equal(state.completed.length,0);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await writeFile(resolve(output,'browser-results.json'),JSON.stringify({results,errors,external,notesPersist:true,noEvidenceFromReading:true,primerDistinctionsVerified:true},null,2));
 console.log('PASS all 11 Python/NumPy/Pandas-indexing primers: both modes, keyboard, desktop themes, offline, persistence, no reading evidence');
}finally{
 await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r));
 const absolute=resolve(data);assert(absolute.startsWith(resolve(tmpdir())+sep)&&absolute.includes('learning-array-primer-'));await rm(absolute,{recursive:true,force:true});
}
