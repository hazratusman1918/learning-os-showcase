import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url)),port=4897,origin=`http://127.0.0.1:${port}`;
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const data=await mkdtemp(join(tmpdir(),'learning-python-foundations-'));
const manifest=JSON.parse(await readFile(resolve(root,'content/lesson-manifest.json'),'utf8')).lessons;
const lessons=manifest.filter(lesson=>lesson.module?.startsWith('python-foundations-'));
let server,browser;const errors=[],external=[];

function programCases(lesson,experience){
 const cases=[];
 const add=(name,code,tests='',expected,options={},sampleInput=experience.input?.value)=>{
  const usesInput=(code.match(/\binput\s*\(/g)||[]).length;
  cases.push({name:lesson.id+' · '+name,code,tests,inputs:Array.from({length:usesInput},()=>sampleInput??''),...(expected===undefined?{}:{expected}),...options});
 };
 add('worked example',experience.worked.code,experience.worked.tests,experience.worked.output);
 const predictionInput=experience.prediction.prompt.match(/sample (?:response|quantity) is ([^.?!]+)/i)?.[1]?.trim()??experience.input?.value;
 add('prediction example',experience.prediction.code,experience.prediction.tests,experience.prediction.output,{},predictionInput);
 add('beginner solution',experience.implementation.solution,experience.implementation.tests);
 add('advanced solution',experience.advanced.solution,experience.advanced.tests);
 const debugOutput=experience.debug.observedOutput;
 const expectedError=debugOutput.match(/\b(IndentationError|SyntaxError|TypeError|IndexError|ValueError|KeyError|NameError|AttributeError|ModuleNotFoundError)\b/)?.[1];
 const debugInput=lesson.id==='py-decisions-and-loops'?'80':experience.input?.value;
 if(lesson.id==='py-while-loops'){
  assert.match(debugOutput,/time limit/i,'The loop defect should be explicitly identified as non-termination');
  assert.match(experience.debug.code,/while\s+count\s*>\s*0/);
  assert.doesNotMatch(experience.debug.code,/count\s*(?:\+=|-=|=\s*count\s*[+-])/);
 }else{
  const partialOutput=expectedError?debugOutput.slice(0,debugOutput.indexOf(expectedError)).replace(/\s+then\s*$/i,'').trim():debugOutput;
  add('debug observation',experience.debug.code,'',partialOutput,{...(expectedError?{expectedError}:{})},debugInput);
  add('debug contract rejects the broken sample',experience.debug.code,experience.debug.tests||experience.implementation.tests,undefined,{mustFail:true},debugInput);
 }
 for(const [index,experiment] of experience.experiments.entries()){
  const expectedError=lesson.id==='py-first-program'&&index===3?'SyntaxError':lesson.id==='py-first-program'&&index===4?'IndentationError':lesson.id==='py-tuples-unpacking'&&index===2?'TypeError':lesson.id==='py-function-definition-call'&&index===0?'NameError':undefined;
  add('experiment '+(index+1),experiment.code,experiment.tests,experiment.output,expectedError?{expectedError}:{});
 }
 return cases;
}

async function execute(page,code,timeout=90000){
 return page.evaluate(({code,timeout})=>new Promise((resolve,reject)=>{
  const frame=document.querySelector('#runner'),runnerOrigin=document.querySelector('meta[name=runner-origin]').content,id='python-foundations-'+crypto.randomUUID();
  const timer=setTimeout(()=>{removeEventListener('message',handler);reject(Error('Python Foundations runtime verification timed out'));},timeout);
  function handler(event){if(event.source===frame.contentWindow&&event.origin===runnerOrigin&&event.data.id===id){clearTimeout(timer);removeEventListener('message',handler);resolve(event.data);}}
  addEventListener('message',handler);frame.contentWindow.postMessage({type:'run',id,code,tests:'',theme:document.documentElement.dataset.theme},runnerOrigin);
 }),{code,timeout});
}

try{
 assert.equal(lessons.length,53,'All six playable units must be represented');
 server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),LEARNING_DATA_DIR:data},windowsHide:true,stdio:'pipe'});
 const serverOutput=[];
 server.stdout.on('data',chunk=>{serverOutput.push(String(chunk));process.stdout.write(chunk);});
 server.stderr.on('data',chunk=>{serverOutput.push(String(chunk));process.stderr.write(chunk);});
 server.on('error',error=>serverOutput.push(error.message));
 let ready=false,lastHealth=null;
 for(let i=0;i<120;i++){
  try{const response=await fetch(origin+'/health');if(response.ok){lastHealth=await response.json();if(lastHealth.pid===server.pid){ready=true;break;}}}catch{}
  await new Promise(resolve=>setTimeout(resolve,100));
 }
 assert(ready,'Learning OS test server did not start (child '+server.pid+', health '+JSON.stringify(lastHealth)+'): '+serverOutput.join(''));
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.route('**/*',request=>{
  if(new URL(request.request().url()).hostname==='127.0.0.1')return request.continue();
  external.push(request.request().url());return request.abort();
 });
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 const casesByUnit=new Map();
 for(const lesson of lessons){
  const experience=JSON.parse(await readFile(resolve(root,'content/experiences',lesson.id+'.json'),'utf8'));
  const cases=casesByUnit.get(lesson.module)||[];cases.push(...programCases(lesson,experience));casesByUnit.set(lesson.module,cases);
  await page.goto(origin+'/#lesson/'+lesson.id);
  await page.getByRole('heading',{name:lesson.title,exact:true}).waitFor();
  await page.locator('#foundation-heading').waitFor();
  assert.match(await page.locator('#foundation-heading').innerText(),/before the example/i,lesson.id+' primer heading');
  assert(await page.evaluate(()=>{
   const primer=document.querySelector('.foundation-primer'),worked=document.querySelector('#worked');
   return !!primer&&!!worked&&(primer.compareDocumentPosition(worked)&Node.DOCUMENT_POSITION_FOLLOWING)!==0;
  }),lesson.id+' primer must precede example');
  assert(await page.locator('#memory-container').isVisible(),lesson.id+' visual map is visible');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lesson.id+' desktop layout overflow');
  if(lesson.id==='py-first-program')assert.equal(await page.locator('#foundation-heading').innerText(),'Understand · before the example');
  console.log('PASS route and primer',lesson.id);
 }

 const caseCount=[...casesByUnit.values()].reduce((sum,cases)=>sum+cases.length,0),runtimeFailures=[];
 await page.goto(origin+'/#lesson/py-first-program');
 for(const [module,cases] of casesByUnit){
  const payload=Buffer.from(JSON.stringify(cases)).toString('base64');
  const code=`import base64, builtins, contextlib, io, json\n_cases=json.loads(base64.b64decode('${payload}'))\n_failures=[]\nfor _case in _cases:\n    _prior_input=builtins.input\n    _input_values=iter(_case.get('inputs', []))\n    builtins.input=lambda prompt='': next(_input_values, '')\n    _namespace={'__name__':'__main__','__learning_inputs__':_case.get('inputs', []),'__learning_source__':_case['code']}\n    _capture=io.StringIO()\n    _runtime_error=None\n    try:\n        with contextlib.redirect_stdout(_capture):\n            exec(_case['code'], _namespace)\n    except Exception as _error:\n        _runtime_error=_error\n    finally:\n        builtins.input=_prior_input\n    if _case.get('expectedError'):\n        if _runtime_error is None:\n            _failures.append(_case['name']+': expected '+_case['expectedError']+' but code completed')\n        elif _case['expectedError'] not in type(_runtime_error).__name__:\n            _failures.append(_case['name']+': expected '+_case['expectedError']+', got '+type(_runtime_error).__name__+': '+str(_runtime_error))\n        if 'expected' in _case and _capture.getvalue().strip()!=_case['expected'].strip():\n            _failures.append(_case['name']+': partial output mismatch: '+repr(_capture.getvalue()))\n        continue\n    if _runtime_error is not None:\n        if not _case.get('mustFail'):_failures.append(_case['name']+': '+type(_runtime_error).__name__+': '+str(_runtime_error))\n        continue\n    _namespace['__learning_stdout__']=_capture.getvalue()\n    _case_failed=False\n    try:\n        if 'expected' in _case:\n            _expected=_case['expected']\n            if '...' in _expected:\n                assert all(_part in _capture.getvalue() for _part in _expected.split('...') if _part), ('output',_capture.getvalue(),_expected)\n            else:\n                assert _capture.getvalue().strip()==_expected.strip(), ('output',_capture.getvalue(),_expected)\n        if _case.get('tests'):\n            exec(_case['tests'], _namespace)\n    except Exception as _error:\n        _case_failed=True\n        if not _case.get('mustFail'):_failures.append(_case['name']+': '+str(_error))\n    if _case.get('mustFail') and not _case_failed:\n        _failures.append(_case['name']+': intentionally broken code passed')\nif _failures:\n    raise AssertionError('\\n'.join(_failures))\nprint('VERIFIED', len(_cases), 'programs in ${module}')`;
  const result=await execute(page,code);
  if(result.ok){assert.match(result.output,/VERIFIED \d+ programs/);console.log(result.output);}else runtimeFailures.push(`${module}:\n${result.output}`);
 }
 const looping=JSON.parse(await readFile(resolve(root,'content/experiences/py-while-loops.json'),'utf8')).debug.code;
 const timeoutResult=await execute(page,looping,30000);
 assert.equal(timeoutResult.ok,false);assert.match(timeoutResult.output,/stopped after 20 seconds/i,'Non-terminating lesson example must be stopped by the runtime');
 assert.deepEqual(runtimeFailures,[],runtimeFailures.join('\n\n'));
 const state=await page.evaluate(async()=>await(await fetch('/api/state',{headers:{'X-Learning-Token':document.querySelector('meta[name=learning-token]').content}})).json());
 assert.equal(state.evidence.length,0,'Reading and route checks must not award evidence');
 assert.equal(state.completed.length,0,'Opening lessons must not mark them complete');
 await page.setViewportSize({width:1600,height:1000});
 await page.goto(origin+'/#lesson/py-files-capstone');
 await page.locator('#worked').waitFor();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Wide desktop layout overflow');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(`PASS Python Foundations: ${lessons.length} lesson routes, primers and visuals; ${caseCount} executable examples; desktop-only and offline`);
}finally{
 await browser?.close();server?.kill();
 if(server&&server.exitCode===null)await new Promise(resolve=>server.once('exit',resolve));
 const absolute=resolve(data);
 assert(absolute.startsWith(resolve(tmpdir())+sep)&&absolute.includes('learning-python-foundations-'),'Refusing to remove a directory outside the isolated test folder');
 await rm(absolute,{recursive:true,force:true});
}
