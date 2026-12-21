import fs from 'node:fs/promises';import {spawn} from 'node:child_process';import {createRequire} from 'node:module';import {tmpdir} from 'node:os';import {resolve,join,sep} from 'node:path';import assert from 'node:assert/strict';
import {svmResult} from '../public/svm-model.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=resolve('outputs/svm-quality/kernel-build'),data=await fs.mkdtemp(join(tmpdir(),'learning-svm-07-')),origin='http://127.0.0.1:4864';await fs.mkdir(out,{recursive:true});
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'4864',LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});let browser,page;const errors=[],external=[],failed=[],results=[],times=[];let serverLog='';server.stderr.on('data',b=>serverLog+=b);
try{
 let ready=false;for(let i=0;i<200;i++){try{if((await(await fetch(origin+'/health')).json()).pid===server.pid){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert(ready,serverLog);
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});page=await browser.newPage({viewport:{width:1366,height:768}});page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('requestfailed',r=>failed.push(r.url()));page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():(external.push(r.request().url()),r.abort()));
 const id='sm-svm-investigation',v=JSON.parse(await fs.readFile('content/experiences/'+id+'.json')).investigation;
 const state=()=>page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());const ws=async()=>JSON.parse((await state()).drafts[id+'-investigation']);
 const wait=async fn=>{for(let i=0;i<1000;i++){if(await fn())return;await page.waitForTimeout(100);}throw Error('Wait timeout');};
 const stage=async s=>{await page.locator('.iw-stages [data-stage='+s+']').click();await page.locator('#iw-title').waitFor();};
 const shot=async name=>{for(const width of [1366,1600])for(const theme of ['dark','light']){await page.setViewportSize({width,height:width===1366?768:900});if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme').click();if(await page.locator('.iw-header').count())await page.locator('.iw-header').scrollIntoViewIfNeeded();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');await page.screenshot({path:join(out,`${name}-${width}-${theme}.png`)});}results.push(name+' light/dark laptop/desktop');console.log('PASS',name);};
 const edit=async code=>{await page.locator('[data-editor-for=iw-code] .cm-content').waitFor();await page.locator('#iw-code').evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));},code);};
 const run=async(ok=true,check=true)=>{const start=Date.now();await page.locator(check?'#iw-check-code':'#iw-run').click();await wait(async()=>!await page.locator('#iw-run').isDisabled());const output=await page.locator('#iw-output').innerText();times.push({stage:(await ws()).stage,ok,check,ms:Date.now()-start});if(ok)assert.match(output,check?/All exercise checks passed/:/Example finished/,output);else assert.doesNotMatch(output,/All exercise checks passed/);return output;};
 const choices=async(prefix,questions)=>{for(const [i,q]of questions.entries())await page.locator(`[data-answer="${prefix}-${i}"]`).selectOption(String(q.correct));};
 const prepare=async(values={})=>{await page.locator('[data-text=prediction]').fill('A larger penalty should make violations more costly, potentially narrowing the buffer. I will inspect supports and held-aside error.');for(const [k,value]of Object.entries(values))await page.locator(`[data-control=${k}]`).selectOption(String(value));await page.locator('#iw-prepare').click();};
 const reveal=async()=>{const t=Date.now();await page.locator('#iw-observe').click();times.push({stage:'render svm',ms:Date.now()-t});};

 await page.goto(origin+'/#lesson/'+id);await page.locator('.sv-primer').waitFor();await stage('code');await edit(v.coding.guided.solution);await run();await stage('library');
 const code=`import numpy as np
import json
from sklearn.svm import SVC
angles=np.arange(8)*np.pi/4
X=np.array([[r*np.cos(t)+(-.45 if r==.55 else 0),r*np.sin(t)] for r in [.55,1.7] for t in angles])
y=np.array([-1]*8+[1]*8)
axis=np.linspace(-2.2,2.2,41)
Q=np.array([[x,z] for z in axis for x in axis])
result={'source':'Bundled scikit-learn 1.6.1 SVC; fixed training-only synthetic demonstration','axis':[-2.2,2.2,41],'rows':[[round(float(x),8),round(float(z),8),int(label)] for (x,z),label in zip(X,y)],'models':[]}
for kernel in ['linear','rbf']:
    m=SVC(kernel=kernel,C=1,gamma=1,tol=1e-3).fit(X,y)
    pred=m.predict(Q)
    result['models'].append({'kernel':kernel,'C':1,'gamma':1,'trainError':float(np.mean(m.predict(X)!=y)),'support':m.support_.tolist(),'grid':[''.join('+' if p==1 else '-' for p in pred[i*41:(i+1)*41]) for i in range(41)]})
print('DEMO_JSON='+json.dumps(result,separators=(',',':')))
`;
 await edit(code);const output=await run(true,false);const data=JSON.parse(output.split('DEMO_JSON=')[1].split('\n')[0]);assert.equal(data.models[1].trainError,0);assert(data.models[0].trainError>0);await fs.writeFile('public/svm-kernel-demo.mjs','// Generated with the bundled offline SVC; fixed illustration, no learner data.\nexport default '+JSON.stringify(data)+';\n');await fs.writeFile(join(out,'runtime-output.txt'),output);console.log('Generated real offline linear/RBF comparison');
}finally{await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r));assert(resolve(data).startsWith(resolve(tmpdir())+sep)&&data.includes('learning-svm-07-'));await fs.rm(data,{recursive:true,force:true});}
