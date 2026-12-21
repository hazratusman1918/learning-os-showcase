import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as deps from '../public/runtime-dependencies.mjs';

// Drive the real iframe listener with deterministic time and worker endpoints.
export function bridge(){
 const replies=[],workers=[],origin='http://127.0.0.1:4310';
 const parent={postMessage:(data,to)=>{assert.equal(to,origin);replies.push(data)}};
 let receive,alarm;
 class Worker {
  constructor(url,options){assert.equal(url,'/worker.mjs');assert.equal(options.type,'module');workers.push(this)}
  postMessage(data,[peer]){this.data=structuredClone(data);this.port=peer}
  terminate(){this.stopped=true}
 }
 class Channel {port1={close(){this.closed=true}};port2=this.port1}
 const runner=readFileSync(new URL('../public/runner.mjs',import.meta.url),'utf8');
 const install=new Function('location','parent','addEventListener','Worker','MessageChannel','setTimeout','clearTimeout','deps',
   runner.replace(/^import .*?;/,'const {validateDependencies,runtimeDependencies}=deps;'));
 install({port:'4311'},parent,(_,fn)=>receive=fn,Worker,Channel,(fn,ms)=>alarm={fn,ms},()=>alarm=null,deps);
 return {replies,workers,alarm:()=>alarm,send:(over={},event={})=>{
  receive({origin,source:parent,data:{type:'run',id:workers.length+1,code:'pass',tests:'',...over},...event});
  return workers.at(-1)
 }};
}
test('forward only valid responses from the owning frame, preserving whitespace, empty lines and order',()=>{
 const b=bridge();
 b.send({},{origin:'https://example.invalid'});b.send({},{source:{}});
 assert.equal(b.workers.length,0);
 for(const inputs of [null,42,'x',[1],new Array(1),Array(9).fill(''),['x'.repeat(201)]]){
  b.send({inputs});assert.equal(b.replies.at(-1).error,'Invalid sample input.');
 }
 assert.equal(b.workers.length,0);
 assert.deepEqual(b.send().data.inputs,[]);
 const inputs=['','  Mi na ','0','"','\\','雪','☼','x'.repeat(200)];
 assert.deepEqual(b.send({inputs}).data.inputs,inputs);
});
test('runner uses fresh workers, closes previous ports, times out and relays only one result',()=>{
 const b=bridge(),first=b.send(),second=b.send({code:'while True: pass'});
 assert.ok(first.stopped&&first.port.closed);
 assert.equal(b.alarm().ms,20000);b.alarm().fn();
 assert.ok(second.stopped&&second.port.closed);assert.match(b.replies.at(-1).output,/20 seconds/);
 second.port.onmessage({data:{ok:true}});assert.equal(b.replies.at(-1).ok,false);
 const next=b.send({code:'import matplotlib'});assert.equal(b.alarm().ms,60000);
 next.onerror({message:'Worker error'});assert.equal(b.replies.at(-1).error,'Worker error');
});

test('trace startup is bounded separately and does not consume execution time',()=>{
 const b=bridge();
 assert.deepEqual(b.replies,[{type:'runner-ready'}]);
 const w=b.send({trace:true});
 assert.equal(b.alarm().ms,45000);
 w.port.onmessage({data:{phase:'trace-ready'}});
 assert.deepEqual(b.replies,[{type:'runner-ready'}]);assert.equal(b.alarm().ms,20000);
 b.alarm().fn();assert.ok(w.stopped);assert.equal(b.replies.length,2);
 assert.match(b.replies[1].output,/20 seconds/);
 b.send({trace:true,tests:'assert True'});assert.equal(b.alarm().ms,20000);
});
