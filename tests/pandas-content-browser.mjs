import {createRequire} from 'node:module';import {spawn} from 'node:child_process';import {readFile,writeFile,mkdtemp} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(join(tmpdir(),'pandas-content-')),origin='http://127.0.0.1:5010';
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'5010',LEARNING_DATA_DIR:data},stdio:'pipe'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(origin+'/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});const page=await browser.newPage();const external=[];
 await page.route('**/*',r=>{if(new URL(r.request().url()).hostname==='127.0.0.1')return r.continue();external.push(r.request().url());return r.abort();});await page.goto(origin);await page.locator('#runner').waitFor({state:'attached'});
 const helper=await readFile('scripts/pandas-audit.py','utf8'),payloads=JSON.parse(await readFile('work/pandas-payload.json','utf8')),results=[];
 for(const payload of payloads){
  const code=helper+'\nimport base64\npayload = json.loads(base64.b64decode("'+Buffer.from(JSON.stringify(payload)).toString('base64')+'"))\nprint("AUDIT_RESULT=" + json.dumps(audit(payload), allow_nan=False))';
  const result=await page.evaluate(({code})=>new Promise((resolve,reject)=>{const frame=document.querySelector('#runner'),id='audit-'+Date.now(),timer=setTimeout(()=>reject(Error('Content run timed out')),45000);const handler=ev=>{if(ev.source===frame.contentWindow&&ev.data.id===id){clearTimeout(timer);removeEventListener('message',handler);resolve(ev.data);}};addEventListener('message',handler);frame.contentWindow.postMessage({type:'run',id,code,tests:''},document.querySelector('meta[name=runner-origin]').content);}),{code});
  assert(result.ok,payload.spec.id+'\n'+result.output);
  const line=result.output.split('\n').find(x=>x.startsWith('AUDIT_RESULT='));assert(line,'Missing audit report '+result.output);
  const report=JSON.parse(line.slice(13));payload.experience.worked.visual.frames=report.frames;payload.experience.debug.observedOutput=report.observed;
  if(process.argv.includes('--write'))await writeFile('content/experiences/'+payload.spec.id+'.json',JSON.stringify(payload.experience,null,2)+'\n');
  else{const existing=JSON.parse(await readFile('content/experiences/'+payload.spec.id+'.json'));assert.deepEqual(existing.worked.visual.frames,report.frames,'Visual snapshot drift');assert.equal(existing.debug.observedOutput,report.observed);}
  results.push({lesson:payload.spec.id,programs:report.cases,passed:true});console.log('PASS',payload.spec.id,report.cases,'programs and snapshots');
 }
 assert.deepEqual(external,[]);await writeFile('docs/pandas-content-results.json',JSON.stringify({date:new Date().toISOString(),externalRequests:external,results},null,2));
}finally{await browser?.close();server.kill();}
