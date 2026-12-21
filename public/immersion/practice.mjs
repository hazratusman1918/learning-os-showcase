import {bindEditor} from '../editor.mjs';
import {runtimeDependencies} from '../runtime-dependencies.mjs';
import {esc,icon,num,short} from './scene.mjs';
import {labs,program} from './models.mjs';

let sequence=0;
export async function execute(code,signal){
 if(document.readyState!=='complete')await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
 signal.throwIfAborted();
 const runner=document.querySelector('#runner').contentWindow;
 const origin=document.querySelector('meta[name=runner-origin]').content;
 const id=++sequence,dependencies=runtimeDependencies(code,'');
 return new Promise((resolve,reject)=>{
  const cleanup=()=>{
   clearTimeout(timer);window.removeEventListener('message',receive);signal.removeEventListener('abort',cancel);
  };
  function cancel(){cleanup();reject(Error('Cancelled'))}
  function receive(e){
   if(e.source!==runner||e.origin!==origin||e.data?.type!=='result'||e.data.id!==id)return;
   cleanup();resolve(e.data);
  }
  const timer=setTimeout(()=>{cleanup();reject(Error('Runner unavailable. Check the local ports and retry.'))},dependencies.packages.length?65000:25000);
  signal.addEventListener('abort',cancel,{once:true});
  window.addEventListener('message',receive);
  runner.postMessage({type:'run',id,code,tests:'',dependencies,theme:document.documentElement.dataset.theme},origin);
 });
}
export const lines=(source,active)=>source.split('\n').map((s,i)=>`<span class="${active===i+1?'active':''}"><i>${num(i+1)}</i>${esc(s)}</span>`).join('');
// Qualitative comparison before a prediction. These are diagrams, never runner output.
function intuition(kind){
 const label=(x,y,text)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="var(--text)">${text}</text>`;
 const box=(x,y,w,text,color='var(--accent)')=>`<rect x="${x}" y="${y}" width="${w}" height="32" rx="6" fill="var(--surface)" stroke="${color}"/>${label(x+w/2,y+21,text)}`;
 let body;
 if(kind==='lists'){
  body=`<g stroke="var(--accent)" stroke-width="2" fill="none">
  <path d="M80 38C123 38 102 64 145 64M80 90C123 90 102 64 145 64M334 38H384M334 90H384"/>
  </g>`+box(22,22,58,'a')+box(22,74,58,'b')+box(144,48,75,'[ 1 ]')+
   box(276,22,58,'a')+box(276,74,58,'b')+box(384,22,75,'[ 1 ]')+box(384,74,75,'[ 1 ]','var(--amber)')+label(119,136,'Shared identity')+label(370,136,'Equal values, two lists');
 }else if(kind==='stack'){
  body=box(45,20,390,'Inside a call     ·     local name')+box(45,70,390,'Outside the call  ·     module name','var(--amber)')+label(240,134,'Which binding does the assignment change?');
 }else{
  body=Array.from({length:12},(_,i)=>box(100+i%4*72,5+Math.floor(i/4)*37,64,Math.floor(i/4)+', '+i%4)).join('')+label(240,136,'Coordinates (row, column)');
 }
 return `<svg class="intuition" role="img" aria-label="${kind==='lists'?'Two names can refer to one list or to two equal lists':kind==='stack'?'A function frame above the module frame':'Three rows and four columns indexed from zero'}" viewBox="0 0 480 150">${body}</svg>`;
}
export async function study({main,pos,loader,signal,drafts,progress,status}){
 const {lesson,unit,subject,number}=pos,id=lesson.id;
 main.innerHTML='<p role="status">Loading local lesson…</p>';
 const {experience:e}=await loader.load(id);
 if(signal.aborted)return;
 const lab=labs[id],worked=e.worked,caseIndex=progress.get(id)?.k??0;
 const source=lab?program(id,caseIndex).source:worked?.code||'';
 const draft=drafts.get(id)||{source,reason:'',output:'',caseIndex};
 if(lab&&draft.caseIndex!==caseIndex&&draft.source===program(id,draft.caseIndex).source)Object.assign(draft,{source,caseIndex,output:''});
 drafts.set(id,draft);
 const navigation=(l,label)=>l?`<a href="#study/${l.id}">${label}</a>`:'';
 const activity=e.reflection&&typeof e.reflection==='string'?e.reflection:e.review.prompt;
 const facts=status(lesson);
 main.innerHTML=`<div class="heading"><div><div class="eyebrow">Lesson ${num(number)} / ${num(subject.lessons.length)} · ${lesson.minutes} min</div>
 <h1>${esc(lesson.title)}</h1></div><a class="secondary" href="/#lesson/${id}/resume">Full lesson ↗</a></div>
 <div class="splitview study">
 <article class="sheet reading">
 <div class="bar"><strong>${icon('study')} Study</strong><span>Evidence · ${esc(facts.status)}</span></div>
 <div class="inset">
 <div class="eyebrow">${esc(short(unit.title))}</div>
 <h2>${esc(lesson.objectives[0])}</h2><p>${esc(e.mentalModel)}</p>
 <div class="concept">
 <div class="split"><span class="eyebrow">${lab?'Interactive model':'Concept guide'}</span>${lab?`<a href="#lab/${id}">Open lab →</a>`:''}</div>
 ${lab?`${intuition(lab.kind)}`:'<p>'+esc(e.why)+'</p>'}
 <details class="terms"><summary>Key terms</summary>${e.vocabulary.slice(0,4).map(([word,def])=>`<details><summary>${esc(word)}</summary>${esc(def)}</details>`).join('')}</details></div>
 <h3>Explain in your own words</h3><p>${esc(activity)}</p>
 <textarea id="reason" rows="3" aria-label="Your explanation" placeholder="Write your reasoning here…">${esc(draft.reason)}</textarea>
 <p class="note">Practice stays in this tab. Use the full lesson for saved activities, assessment and review.</p>
 <nav class="split">${navigation(subject.lessons[number-2],'← Previous')}${navigation(subject.lessons[number],'Next lesson →')}</nav></div>
 </article>
 <section class="sheet scratch"><div class="bar"><strong>${icon('code')} Python scratchpad</strong>
 <button class="primary" id="run">${icon('play')} Run</button></div>
 <div class="sourceLabel split"><span id="draftLabel">${lab?esc(lab.cases[draft.caseIndex]):source?'Worked example':'Free practice'} · Editable</span>
 <button id="restore" ${source?'':'hidden'}>Load ${lab?'lab case':'example'}</button></div>
 <textarea spellcheck="false" id="scratch" aria-label="Practice code">${esc(draft.source)}</textarea>
 <div class="bar"><span>Console</span><span>Ctrl + Enter to run</span></div>
 <pre id="output" role="status">${esc(draft.output||'Predict the output before running.')}</pre>
 </section></div>`;
 const area=main.querySelector('#scratch'),runButton=main.querySelector('#run'),output=main.querySelector('#output');
 async function run(){
  if(runButton.disabled)return;
  runButton.disabled=true;output.textContent='Running in isolated Python…';
  try{const result=await execute(area.value,signal);draft.output=result.output}
  catch(e){if(!signal.aborted)draft.output=e.message}
  finally{runButton.disabled=false;output.textContent=draft.output}
 }
 runButton.onclick=run;
 main.querySelector('#reason').oninput=e=>draft.reason=e.target.value;
 area.oninput=()=>draft.source=area.value;
 main.querySelector('#restore').onclick=()=>{if(area.value!==draft.source||area.value!==source){if(!confirm('Replace the scratchpad with this example?'))return}
  area.value=draft.source=source;draft.caseIndex=caseIndex;output.textContent=draft.output='';if(lab)main.querySelector('#draftLabel').textContent=lab.cases[caseIndex]+' · Editable'};
 bindEditor(area,{signal,run});
}
