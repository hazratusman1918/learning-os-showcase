import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url)),origin='http://127.0.0.1:4944',phase=process.env.REPAIR_PHASE||'pilot';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(join(tmpdir(),'learning-beginner-repair-')),out=resolve(root,'outputs/beginner-repair',phase);
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'4944',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
server.stderr.on('data',d=>process.stderr.write(d));let browser;const errors=[],external=[],results=[];
try{
 await mkdir(out,{recursive:true});let ready=false;
 for(let i=0;i<100;i++){try{const r=await fetch(origin+'/health');if(r.ok&&(await r.json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready);
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(new URL(r.request().url()).hostname==='127.0.0.1')return r.continue();external.push(r.request().url());return r.abort();});
 const manifest=JSON.parse(await readFile(resolve(root,'content/lesson-manifest.json'),'utf8'));
 const pilots=['objects','dev-paths','indexing'];
 const ids=phase==='full'?manifest.lessons.filter(l=>['python','developer','numpy'].includes(l.module)).map(l=>l.id):pilots;
 const dimensions=phase==='before'?[[1366,768]]:[[1366,768],[1440,900],[1600,1050]];
 for(const id of ids){
  for(const [width,height] of dimensions){
   await page.setViewportSize({width,height});await page.goto(origin+'/#lesson/'+id);await page.locator('#worked').waitFor();
   for(const theme of ['dark','light']){
    if(await page.locator('html').getAttribute('data-theme')!==theme){await page.locator('#theme').click();await page.waitForFunction(t=>document.documentElement.dataset.theme===t,theme);}
    if(phase==='before'){
     const more=page.getByText('More vocabulary',{exact:true});if(await more.count())await more.click();
     await page.locator('.vocabulary-card').scrollIntoViewIfNeeded();await page.screenshot({path:resolve(out,`${id}-${width}-${theme}.png`)});
     results.push({id,width,theme,documentWidth:await page.evaluate(()=>document.documentElement.scrollWidth)});continue;
    }
    const essential=page.locator('.essential-terms dt');assert((await essential.count())>=2&&(await essential.count())<=5,id);
    const visibleDefinitionCount=await page.locator('.foundation-primer dd:visible').count();assert(visibleDefinitionCount<=5,id+' vocabulary budget');
    assert.equal(await page.locator('.vocabulary-card').count(),0,id+' no duplicate glossary');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' initial overflow');
    const reference=page.locator('.additional-vocabulary');await reference.locator(':scope > summary').click();
    for(const group of await reference.locator('.glossary-group').all()){
     await group.locator(':scope > summary').click();
     for(const entry of await group.locator('.glossary-entry').all()){
      await entry.locator('summary').focus();await page.keyboard.press('Enter');
      await page.waitForFunction(()=>document.querySelectorAll('.additional-vocabulary .glossary-entry[open]').length===1);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' expanded overflow');
      assert(await entry.locator('p').evaluate(el=>{const r=el.getBoundingClientRect(),body=document.querySelector('.reference-body').getBoundingClientRect();return r.width>=280&&r.right<=body.right+1&&el.scrollWidth<=el.clientWidth+1;}),id+' readable definition');
     }
    }
    if(pilots.includes(id)){
     await reference.scrollIntoViewIfNeeded();await page.screenshot({path:resolve(out,`${id}-${width}-${theme}-reference.png`)});
     await reference.locator(':scope > summary').click();
     await page.locator('.foundation-primer').screenshot({path:resolve(out,`${id}-${width}-${theme}-primer.png`)});
     await page.locator('#worked').screenshot({path:resolve(out,`${id}-${width}-${theme}-worked.png`)});
    }else await reference.locator(':scope > summary').click();
    // Optional depth must not create overflow either.
    const depth=page.locator('.foundation-depth');await depth.locator(':scope > summary').click();
    await depth.locator('.depth-topic > summary').first().click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await depth.locator(':scope > summary').click();
    results.push({id,width,height,theme,essentialTerms:await essential.count(),referenceReadable:true,noOverflow:true});
   }
  }
  if(phase!=='before'){
   await page.locator('[data-mode=advanced]').click();await page.waitForFunction(()=>document.querySelector('[data-mode=advanced]')?.getAttribute('aria-pressed')==='true');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert((await page.locator('.essential-terms dt').count())<=5);
   await page.locator('[data-mode=beginner]').click();await page.waitForFunction(()=>document.querySelector('[data-mode=beginner]')?.getAttribute('aria-pressed')==='true');
  }
  console.log('PASS',phase,id);
 }
 if(phase!=='before'){
  await page.locator('#notes').fill('Beginner repair persistence check');await page.waitForTimeout(800);await page.reload();await page.locator('#worked').waitFor();
  assert.equal(await page.locator('#notes').inputValue(),'Beginner repair persistence check');
  assert.equal(await page.locator('.additional-vocabulary').evaluate(el=>el.open),false);
  const state=await page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
  assert.equal(state.evidence.length,0);assert.equal(state.completed.length,0);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await writeFile(resolve(out,'results.json'),JSON.stringify({phase,results,errors,external,temporaryDataOnly:true},null,2));
}finally{
 await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r));
 const abs=resolve(data);assert(abs.startsWith(resolve(tmpdir())+sep)&&abs.includes('learning-beginner-repair-'));await rm(abs,{recursive:true,force:true});
}
