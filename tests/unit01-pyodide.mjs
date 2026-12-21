import {traceFrames,traceSource} from '../public/value-trace.mjs';
import {bridge} from './input-transport.test.mjs';
import {readFileSync,constants} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {loadPyodide} from '../public/vendor/pyodide/pyodide.mjs';

// Node host adapter only. Keep the actual worker Python bootstrap, input(), stdout and grading.
// Emscripten NODEFS asks for old private constants on Windows. Supply only the public constants.
// Keep Node's permission model in force. No host filesystem is mounted into Python.
process.binding=name=>{
 if(name==='constants')return {fs:constants};
 throw Error('Unsupported private API');
};
const indexURL=fileURLToPath(new URL('../public/vendor/pyodide/',import.meta.url));
const source=readFileSync(new URL('../public/worker.mjs',import.meta.url),'utf8');
const install=new Function('self','loadPyodide',source.replace(/^import .*?;/,''));
const b=bridge();
let runs=0;
async function execute(code,inputs=[],tests=''){
 const w=b.send({code,inputs,tests}),self={};
 install(self,options=>loadPyodide({...options,indexURL}));
 await self.onmessage({data:w.data,ports:[{postMessage:data=>w.port.onmessage({data}),close(){}}]});
 const result=b.replies.at(-1);
 assert.equal(result.id,++runs);assert.ok(w.stopped);
 return result;
}
async function expect(label,code,inputs,stdout,tests='',error=null,stderr=''){
 const r=await execute(code,inputs,tests);
 assert.equal(r.ok,!error,label+' '+r.output);
 if(error)assert.match(r.error,error,label);
 assert.equal(r.stdout,stdout,label);assert.equal(r.stderr,stderr,label);
 console.log('PASS',label);
}
await expect('empty then spaces','print(repr(input()))\nprint(repr(input()))',['',' A B '],"''\n' A B '\n");
await expect('exhausted','print(input())\ninput()',['one'],'one\n','',/EOFError/);
await expect('no responses','input()',[],'','',/EOFError/);
await expect('bad conversion','print(int(input()))',['twelve'],'','',/ValueError/);
await expect('streams','import sys\nprint(4)\nprint("warning",file=sys.stderr)\nsecret=42',[],'4\n','','','warning\n');
await expect('new interpreter','print(secret)',[],'','',/NameError/);
const lesson=id=>JSON.parse(readFileSync(new URL('../content/experiences/py-'+id+'.json',import.meta.url)));
for(const id of ['ask-user','convert-input','first-mini-program','decisions-and-loops']){
 const e=lesson(id);
 for(const value of [e.input.value,id==='ask-user'?'Mina Shah':'17']){
  const r=await execute(e.worked.code,[value],e.worked.tests);
  assert.ok(r.ok,id+' '+r.output);
  console.log('PASS',id,JSON.stringify(value),JSON.stringify(r.stdout));
 }
}
for(const id of ['variables','convert-input']){
 const e=lesson(id),v=id==='variables',sample=v?[]:['2.5'];
 const transfer=e.review.transfer;
 const answer=v?'balance=15\nprior=balance\nbalance-=6\nprint(prior,balance,sep="\\n")':'print(.5+float(input()))';
 const fix=v?'coins=9\ncoins-=4\nprint(coins)':'print(3*int(input()))';
 const alt=v?'seats=8\nopening=seats\nseats+=3\nprint(opening,seats,sep="\\n")':'x=float(input())\nprint(x+x)';
 const replay=v?'seats=8\nopening=8\nseats=11\nprint(8)\nprint(11)':'input()\nprint(5.0)';
 const wrong=v?'seats=8\nopening=seats\nseats+3\nprint(opening)\nprint(seats+3)':'print(input()*2)';
 const r=await execute(e.prediction.code,v?[]:['07'],e.prediction.tests);
 assert.ok(r.ok,r.output);assert.equal(r.stdout.trim(),e.prediction.output);
 if(v)assert.ok((await execute(e.worked.code,[],e.worked.tests)).ok);
 for(const [name,task,code,good,values=sample] of [
  ['guided reference',e.implementation,e.implementation.solution,true,v?[]:['17']],
  ['guided unchanged',e.implementation,e.implementation.starter,false,v?[]:['12']],
  ['independent reference',e.advanced,e.advanced.solution,true],
  ['alternative',e.advanced,alt,true,v?[]:[' -0.25 ']],
  ['starter',e.advanced,e.advanced.starter,false],
  ['constant print',e.advanced,v?'print(8)\nprint(11)':'print(5.0)',false],
  ['plausible replay',e.advanced,replay,false],
  ['wrong operation',e.advanced,wrong,false],
  ['repair',e.debug,fix,true,v?[]:['12']],
  ['comment only',e.debug,e.debug.code+'\n# fixed',false,v?[]:['12']],
  ['repair replay',e.debug,v?'coins=9\ncoins=5\nprint(coins)':'input()\nprint(36)',false,v?[]:['12']],
  ['transfer',transfer,answer,true,v?[]:[transfer.sample]],
  ['reused solution',transfer,e.advanced.solution,false],
  ['transfer replay',transfer,v?'balance=15\nprior=15\nbalance=9\nprint(15)\nprint(9)':'input()\nprint(-0.75)',false,v?[]:[transfer.sample]]
 ]){
  const result=await execute(code,values,task.tests);
  assert.equal(result.ok,good,id+' '+name+' '+result.output);
  if(!good)assert.match(result.error,/AssertionError/);
  console.log('PASS',id,name,good?'accepted':'rejected');
 }
}
for(const [id,value] of [['ask-user','  Sara A  '],['first-mini-program','0'],['decisions-and-loops','80']]){
 const e=lesson(id);
 for(const [label,code,tests] of [['implementation',e.implementation.solution,e.implementation.tests],['repair',e.implementation.solution,e.debug.tests],['advanced/review',e.advanced.solution,e.advanced.tests]]){
  const result=await execute(code,[value],tests);
  assert.ok(result.ok,id+' '+label+' '+result.output);
  console.log('PASS',id,label,JSON.stringify(value));
 }
}
// Alternate the two Unit 01 mechanisms and the engineering assessment through
// the same iframe listener. Each execution must still get a fresh interpreter.
const cap=lesson('python-engineering-capstone');
const validate=`def validate(data):
    if any(type(item) is not int for item in data):
        raise ValueError`;
const repair=validate+`
def summarize(data, n):
    validate(data)
    if type(n) is not int or n <= 0:
        raise ValueError
    kept=[x for x in data if x>=0][:n]
    return dict(total=sum(kept),count=len(kept))`;
const count=validate+`
def count_at_least(data, t):
    validate(data)
    if type(t) is not int:
        raise ValueError
    return sum(1 for item in data if item >= t)`;
for(const [label,task,program,valid] of [
 ['guided',cap.implementation,cap.implementation.solution,true],
 ['guided unchanged',cap.implementation,cap.implementation.starter,false],
 ['guided fixed',cap.implementation,'def summarize(xs,n): return dict(count=2,total=8)',false],
 ['validator',cap.advanced,cap.advanced.solution,true],
 ['alternate validator',cap.advanced,validate,true],
 ['starter',cap.advanced,cap.advanced.starter,false],
 ['fixed print',cap.advanced,'print("valid")',false],
 ['first only',cap.advanced,validate.replace('in data','in data[:1]'),false],
 ['accepts bool',cap.advanced,validate.replace('type(item) is not int','not isinstance(item,int)'),false],
 ['mutates',cap.advanced,validate+'\n    data.sort()',false],
 ['repair',cap.debug,repair,true],
 ['unchanged repair',cap.debug,cap.debug.starter,false],
 ['comment',cap.debug,cap.debug.code+'\n# isinstance(value, bool)',false],
 ['late invalid',cap.debug,repair.replace('    validate(data)','    validate(data[:n])'),false],
 ['zero limit',cap.debug,repair.replace('n <= 0','n < 0'),false],
 ['threshold',cap.review.transfer,count,true],
 ['reuse validator',cap.review.transfer,validate,false],
 ['excludes ties',cap.review.transfer,count.replace('>= t','> t'),false],
 ['fixed cutoff',cap.review.transfer,count.replace('>= t','>= 0'),false]
]){
 const result=await execute(program,[],task.tests);
 assert.equal(result.ok,valid,label+' '+result.output);
 if(!valid)assert.match(result.error,/AssertionError/,label);
 console.log('PASS capstone',label,valid?'accepted':'rejected');
}
const conversion=lesson('convert-input'),bindings=lesson('variables');
for(const [sample,total] of [['17','20'],['',''],['  -03 ','0'],['2.5',''],['007','10']]){
 const result=await execute(conversion.worked.code,[sample]);
 const frames=traceFrames(conversion.trace,sample,result);
 assert.equal(frames.length,total?4:2);
 assert.equal(frames.at(-1).printed,total);
 assert.equal(frames.at(-1).action,total?'Print':'Stop at int');
 console.log('PASS conversion trace',JSON.stringify(sample));
}
for(const sample of ['0','3','8']){
 const result=await execute(traceSource(bindings,sample));
 const frames=traceFrames(bindings.trace,sample,result);
 assert.equal(frames.length,7);
 assert.equal(frames.at(-1).printed,sample+'\n'+(Number(sample)+2));
 console.log('PASS binding trace',sample);
}
await expect('no sample leaks across lessons','print(input())',[],'','',/EOFError/);
console.log('Worker executions',runs);
