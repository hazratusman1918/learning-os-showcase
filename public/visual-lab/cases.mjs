import foundations from './foundations.mjs';
import structures from './structures.mjs';
import engineering from './engineering.mjs';
import {labs,program,readTrace} from '../immersion/models.mjs';

export const lessons={...foundations,...structures,...engineering,...labs};
export function lessonCase(id,k){
 const lesson=lessons[id];
 if(!Object.hasOwn(labs,id))return lesson.cases[k];
 const {source,code}=program(id,k);
 const preview=lesson.kind==='grid'?{count:0,row:null,col:null}:lesson.kind==='stack'?
  {stack:[{name:'<module>',values:{price:10}}],returning:null}:
  {names:{items:0},lists:[['tea','rice']]};
 return {name:lesson.cases[k],code:source,instrumented:code,preview:checkpoint(lesson.kind,[{...preview,line:1}],0)};
}
export function snapshot(id,step){
 const [line,explanation,nodes,edges=[]]=step;
 return {line,explanation,nodes,edges,kind:/list|array|slice|queue|tuple|stack|index|sorting|slicing|numpy|deque/.test(id)?'array':'flow'};
}
function checkpoint(kind,frames,i){
 const f=frames[i],prev=frames[i-1],line=f.line;
 if(kind==='grid'){
  const events=frames.slice(0,i+1);
  const nodes=Array.from({length:12},(_,n)=>{
   const row=Math.floor(n/4),col=n%4;
   const visit=events.find(v=>v.row===row&&v.col===col);
   return ['('+row+', '+col+')',!visit?'·':visit.skipped?'×':visit.count,visit&&!visit.skipped?.18+visit.count*.17:.12,
    !visit?'quiet':visit.skipped?'warn':visit===f?'active':'result'];
  });
  const explanation=f.row==null?i?'The loops have finished. The counter is '+f.count+'.':'Three rows and four columns. Height represents visit order. A cross marks a skipped increment.':
   'Row '+f.row+', column '+f.col+'. '+(f.skipped?'The indexes match. Continue skips the increment.':'The counter advances to '+f.count+'.');
  return {line,kind,nodes,explanation};
 }
 if(kind==='stack'){
  const nodes=[...f.stack].reverse().map((s,index)=>[s.name==='<module>'?'module':s.name+'()', 'price' in s.values?'price '+s.values.price:'value '+s.values.value,.7,index===f.stack.length-1?'active':'base']);
  const name=f.stack[0].name==='<module>'?'The module':f.stack[0].name+'()';
  const explanation=f.returning!=null?name+' returns '+f.returning+'. The caller will resume with this value.':
   !prev?'The module owns the original price. Every call adds a frame above it.':
   f.stack.length>prev.stack.length?name+' starts. Each lower frame is waiting.':
   f.stack.length<prev.stack.length?name+' resumes after the return. The returning frame has gone.':
   f.stack.length>1?('price' in f.stack[0].values?'Assignment binds price in the active call.':'The global declaration sends this write to the module.'):'The final print reads the module binding.';
  const detail=f.stack.map(s=>(s.name==='<module>'?'module':s.name)+' · '+Object.entries(s.values).map(([k,v])=>k+' = '+v).join(', '));
  return {kind,line,nodes,explanation,detail};
 }
 const refs=Object.entries(f.names);
 const ids=[...new Set(Object.values(f.names))];
 const nodes=ids.map(n=>['List '+(n+1),f.lists[n].join(' · '),.9,
  prev?.lists[n]&&prev.lists[n].join()!==f.lists[n].join()?'active':'result']);
 const edges=[];
 for(const [name,n] of refs){
  edges.push([nodes.length,ids.indexOf(n)]);
  nodes.push([name,'→ '+(n+1),.34,prev?.names[name]!==n?'active':'base']);
 }
 const detail=refs.map(([key,n])=>key+' → list '+(n+1)+' ['+f.lists[n].join(', ')+']');
 const explanation=!prev?'A name refers to a list. Watch the list number as each assignment runs.':
  line===2?(f.names.alias===0?'Both names point to list 1. Mutating it is visible through either name.':'Copy creates a second list with the same initial contents.'):
  line===3?(prev.names.alias!==f.names.alias?'Rebinding moves only the alias. The earlier list remains intact.':'The write changes list '+(f.names.alias+1)+' in place. Check which names see mint.'):
  line===4?'A new outer list takes its starting values from items.':
  line===5?'Writing bread through separate leaves the other lists unchanged.':'The print statement reads the first element through items.';
 return {kind,line,explanation,nodes,edges,detail};
}
export function resolveCase(id,k,result){
 if(!result?.ok)throw Error('Python could not run this case. Retry once the runner is free.');
 const c=lessonCase(id,k);
 if(c.instrumented){
  const {answer,frames}=readTrace(id,k,result.stdout);
  return {answer,frames:frames.map((_,i)=>checkpoint(labs[id].kind,frames,i))};
 }
 const answer=result.stdout.trim();
 if(answer!==c.answer)throw Error('The Python output differs from this model. Playback stopped.');
 return {answer,frames:c.steps.map(s=>snapshot(id,s))};
}
