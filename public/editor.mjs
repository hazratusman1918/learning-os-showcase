import {timing} from './performance.mjs';
export function indentSelection(value,start,end,unindent=false){
 if(start===end&&!unindent){const column=start-(value.lastIndexOf('\n',start-1)+1),spaces=' '.repeat(4-column%4);return {value:value.slice(0,start)+spaces+value.slice(end),start:start+spaces.length,end:start+spaces.length};}
 const first=value.lastIndexOf('\n',start-1)+1,last=end>start&&value[end-1]==='\n'?end-1:end,next=value.indexOf('\n',last),stop=next<0?value.length:next;
 const lines=value.slice(first,stop).split('\n'),deltas=lines.map(line=>unindent?-(line.startsWith('\t')?1:(line.match(/^ {1,4}/)?.[0].length||0)):4);
 const block=lines.map((line,i)=>unindent?line.slice(-deltas[i]):'    '+line).join('\n');
 return {value:value.slice(0,first)+block+value.slice(stop),start:Math.max(first,start+deltas[0]),end:Math.max(first,end+deltas.reduce((a,b)=>a+b,0))};
}

let engine;const attached=new WeakMap();
export function bindEditor(textarea,{run,check,signal,language='python'}={}){
 if(!textarea||attached.has(textarea))return;const marker={};attached.set(textarea,marker);
 const started=performance.now();const ready=(engine??=import('./vendor/editor/editor.mjs').catch(e=>{engine=null;throw e;})).then(({mountEditor})=>{
  if(signal?.aborted||!textarea.isConnected)return;const host=document.createElement('div');host.className='editor-host';host.dataset.editorFor=textarea.id;textarea.after(host);let syncing=false;
  const original=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
  const editor=mountEditor(host,{value:textarea.value,language,label:textarea.labels?.[0]?.textContent||'Python code',nonce:document.querySelector('meta[name=learning-token]')?.content||'',run,check,onChange(value){syncing=true;original.set.call(textarea,value);textarea.dispatchEvent(new Event('input',{bubbles:true}));syncing=false;}});
  Object.defineProperty(textarea,'value',{configurable:true,get(){return original.get.call(this);},set(value){original.set.call(this,value);if(!syncing)editor.setValue(String(value));}});
  textarea.addEventListener('input',()=>{if(!syncing)editor.setValue(textarea.value);},{signal});textarea.hidden=true;textarea.dataset.editorReady='true';timing('editor-ready',started);
  signal?.addEventListener('abort',()=>{editor.destroy();host.remove();delete textarea.value;attached.delete(textarea);},{once:true});return editor;
 }).catch(error=>{if(!textarea.isConnected)return;const message=document.createElement('p');message.textContent='Editor unavailable. Your code is preserved in the text field. Reload to retry.';textarea.after(message);attached.delete(textarea);console.error('Local editor failed to load',error);});return ready;
}
