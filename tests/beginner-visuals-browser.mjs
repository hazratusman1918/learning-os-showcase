import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url)),origin='http://127.0.0.1:4946',phase='visuals';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(join(tmpdir(),'learning-beginner-repair-')),out=resolve(root,'outputs/beginner-repair',phase);
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4946',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
server.stderr.on('data',d=>process.stderr.write(d));let browser;const errors=[],external=[],results=[];
try{
 await mkdir(out,{recursive:true});let ready=false;
 for(let i=0;i<100;i++){try{const r=await fetch(origin+'/health');if(r.ok&&(await r.json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready);
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(new URL(r.request().url()).hostname==='127.0.0.1')return r.continue();external.push(r.request().url());return r.abort();});
 const manifest=JSON.parse(await readFile(resolve(root,'content/lesson-manifest.json'),'utf8'));
 const ids=manifest.lessons.filter(l=>['python','developer','numpy'].includes(l.module)).map(l=>l.id);
 const capture=new Set(['objects','dev-paths','dev-imports','dev-environments','dev-structures','indexing','broadcasting','axes']);
 for(const id of ids){
  const e=JSON.parse(await readFile(resolve(root,'content/experiences/'+id+'.json'),'utf8'));
  await page.goto(origin+'/#lesson/'+id);await page.locator('#worked').waitFor();
  for(const [width,height] of [[1366,768],[1440,900],[1600,1050]]){
   await page.setViewportSize({width,height});
   for(const theme of ['dark','light']){
    if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();
    for(let step=0;step<e.worked.steps.length;step++){
     await page.locator(`[data-step="${step}"]`).focus();await page.keyboard.press('Enter');
     assert.equal(await page.locator(`[data-step="${step}"]`).getAttribute('aria-pressed'),'true');
     const tracked=page.locator('#memory-container [data-visual-step]');if(await tracked.count())assert.equal(await tracked.first().getAttribute('data-visual-step'),String(step));
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' visual document overflow');
     assert(await page.locator('#memory-container').evaluate(el=>{const r=el.getBoundingClientRect(),b=document.querySelector('.reference-body').getBoundingClientRect();return r.right<=b.right+1&&el.scrollWidth<=el.clientWidth+1;}),id+' visual clipping');
    }
    if(capture.has(id)&&width===1366)await page.locator('#memory-container').screenshot({path:resolve(out,`${id}-${width}-${theme}-last-frame.png`)});
    results.push({id,width,height,theme,frames:e.worked.steps.length,synchronization:true,noOverflow:true});
   }
  }
  console.log('PASS visual frames',id);
 }
 const state=await page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
 assert.equal(state.evidence.length,0);assert.equal(state.completed.length,0);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await writeFile(resolve(out,'results.json'),JSON.stringify({results,errors,external,noEvidenceFromVisuals:true},null,2));
}finally{
 await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r));
 const abs=resolve(data);assert(abs.startsWith(resolve(tmpdir())+sep)&&abs.includes('learning-beginner-repair-'));await rm(abs,{recursive:true,force:true});
}
