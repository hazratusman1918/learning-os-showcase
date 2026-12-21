import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(join(tmpdir(),'immersion-'));
const port=4936, origin='http://127.0.0.1:'+port;
const out='outputs/immersion/', baseline=process.argv.includes('--baseline');
await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port,LEARNING_DATA_DIR:data},stdio:['ignore','pipe','inherit']});
let browser;
try{
 const ready=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Fixture server failed')})]);
 assert(String(ready[0]).includes(data));
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[],external=[],writes=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.route('**/*',r=>{
  const req=r.request();
  if(![origin,'http://127.0.0.1:'+(port+1)].includes(new URL(req.url()).origin)){external.push(req.url());return r.abort()}
  if(req.method()!=='GET') writes.push(req.url());
  return r.continue();
 });
 const report={chrome:browser.version(),node:process.version,errors,external,writes,loads:[]};
 async function measure(path,selector){
  await page.goto('about:blank'); await page.goto(origin+path);
  await page.waitForSelector(selector);
  const reading=await page.evaluate(async()=>{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return {ms:Math.round(performance.now()),bytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.encodedBodySize,0),overflow:document.documentElement.scrollWidth-innerWidth};
  });
  report.loads.push({path,...reading});
 }
 for(let i=0;i<3;i++)await measure('/#lesson/py-copying-aliases','.cm-editor');
 await page.waitForSelector('.cm-editor');
 await page.waitForTimeout(500);
 report.productionWrites=writes.splice(0).length;
 if(!baseline)await (await import('./immersion-checks.mjs')).verify({page,measure,report,origin,out});
 console.log(report);
 await writeFile(out+(baseline?'baseline':'review')+'.json',JSON.stringify(report,null,2));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(writes,[]);
}finally{
 await browser?.close();
 if(server.exitCode===null){const stopped=once(server,'exit');server.kill();await stopped}
 await rm(data,{recursive:true,force:true});
}

