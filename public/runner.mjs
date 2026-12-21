import {validateDependencies,runtimeDependencies} from './runtime-dependencies.mjs';
const parentOrigin=`http://127.0.0.1:${Number(location.port)-1}`;
let worker,timer,port;
addEventListener('message',e=>{
 if(e.origin!==parentOrigin||e.source!==parent||!e.data||e.data.type!=='run')return;
 worker?.terminate();port?.close();clearTimeout(timer);
 const {id,code,tests,checks=[],inputs=[]}=e.data;
 const reject=message=>parent.postMessage({type:'result',id,ok:false,output:message,error:message,checks:[]},parentOrigin);
 if(typeof code!=='string'||code.length>100000||typeof tests!=='string'||!Array.isArray(checks)||checks.length>400||checks.some(c=>!c||['id','code','label','feedback'].some(k=>typeof c[k]!=='string')||c.code.length>100000))return reject('Invalid execution request.');
 if(!Array.isArray(inputs)||inputs.length>8||[...inputs].some(x=>typeof x!=='string'||x.length>200))return reject('Invalid sample input.');
 let dependencies;try{dependencies=validateDependencies(e.data.dependencies??runtimeDependencies(code,tests+JSON.stringify(checks)));}catch{return reject('Invalid runtime dependencies.');}
 let finished=false;const finish=result=>{if(finished)return;finished=true;clearTimeout(timer);worker?.terminate();port?.close();worker=null;parent.postMessage({type:'result',id,...result},parentOrigin);};
 worker=new Worker('/worker.mjs',{type:'module'});
 const timeout=dependencies.packages.some(p=>['matplotlib','scikit-learn'].includes(p))?60000:20000;
 const tracing=e.data.trace===true&&!tests&&!checks.length;
 let loading=tracing;
 const timeRun=()=>setTimeout(()=>finish({ok:false,output:`Execution stopped after ${timeout/1000} seconds. Check for an infinite loop or simplify the calculation.`}),timeout);
 timer=loading?setTimeout(()=>finish({ok:false,output:'Local Python could not start within 45 seconds. Retry after closing other heavy tasks.'}),45000):timeRun();
 const channel=new MessageChannel();port=channel.port1;
 // Learner-accessible global postMessage is not an assessment result channel.
 port.onmessage=event=>{
  if(finished)return;
  if(loading&&event.data.phase==='trace-ready'){
   loading=false;clearTimeout(timer);timer=timeRun();return;
  }
  finish(event.data);
 };worker.onerror=event=>finish({ok:false,output:event.message,error:event.message});worker.postMessage({code,tests,checks,inputs,dependencies,theme:e.data.theme,trace:e.data.trace===true},[channel.port2]);
});
parent.postMessage({type:'runner-ready'},parentOrigin);
