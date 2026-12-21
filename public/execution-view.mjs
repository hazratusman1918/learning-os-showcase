// Execution only. No editor contents, results or predictions are written to the evidence store.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const codeLines=(src,n)=>src.split('\n').map((line,i)=>`<div ${n===i+1?'aria-current="step"':''}><span>${i+1}</span><code>${esc(line)}</code></div>`).join('');
export function executionView(e,sample){
 const w=e.worked;
 return `<section class="teaching-card anchor-stage value-trace lab-run" id="worked" aria-labelledby="lab-heading">
 <div class="eyebrow">Python · Execution walkthrough</div>
 <h2 id="lab-heading">${esc(w.question||e.foundation?.focus?.worked||w.steps[0].title)}</h2>
 <p>${esc(w.predict||'Which line changes the result? Predict the output and explain why.')}</p>
 <form id="lab-form">
 <div class="lab-settings"><label>Program <select id="lab-choice"><option value="-1">Worked example</option>${e.experiments.map((x,i)=>`<option value="${i}">${esc(x.title)}</option>`).join('')}</select></label>
 ${e.input?`<label>Shared sample response <input data-vt-sample maxlength="200" value="${esc(sample)}"></label>`:''}</div>
 <p id="lab-question"></p>
 <div class="lab-grid">
 <div><div class="vt-source" id="lab-source">${codeLines(w.code)}</div>
 <button type="button" id="lab-copy">Copy program</button></div>
 <div id="lab-frame" aria-live="polite" aria-atomic="true"><h3>Before running</h3><p>Follow the highlighted line, the names in scope and what Python has printed so far.</p></div>
 </div>
 <div class="vt-prompts">
 <label>What will happen?<textarea required rows="2" maxlength="500" id="lab-prediction"></textarea></label>
 <label>Which operation decides it?<textarea required rows="2" maxlength="500" id="lab-reason"></textarea></label></div>
 <div class="vt-controls"><button class="primary" id="lab-run">Run and trace</button>
 <button type="button" id="lab-back" disabled>← Back</button><button type="button" id="lab-next" disabled>Next step →</button>
 <button type="button" id="lab-last" disabled>See result</button><button type="button" id="lab-reset">Reset trace</button></div>
 </form>
 <p id="lab-status" role="status">Practice only. Your prediction stays in this view.</p>
 <div id="lab-final" hidden><h3>Actual Python run</h3><pre class="output" id="lab-output"></pre></div>
 <details id="lab-past" hidden><summary>Steps visited</summary><ol id="lab-history"></ol></details>
 </section>`;
}
function describe([line,event,stack,rows,printed,detail]){
 const action=event==='line'?'Next line':event==='end'?'End of program':event==='exception'?'Exception · '+detail:event==='unwind'?'Leaving after exception':event==='pause'?'Suspended':event==='return'?'Return '+detail:'Pause or return · '+detail;
 return action+' · '+line+' · '+stack.at(-1).replace('<module>','program');
}
export function frameView(frames,i){
 const f=frames[i],prev=frames[i-1],[line,event,stack,rows,printed]=f;
 const same=prev&&String(prev[2])===String(stack);
 const values=rows.map(([key,kind,value,ref])=>{
  const last=same&&prev[3].find(x=>x[0]===key);
  const changed=last&&(value!==last[2]||ref!==last[3]);
  return `<div class="lab-row ${changed?'lab-change':''}"><dt>${esc(key)} <small>${esc(kind)}</small></dt>
  <dd>${ref===null?'':`<span class="lab-link">↦ object ${ref+1}</span>`}${changed?`<del>${esc(last[2])}</del> → `:''}<strong>${esc(value)}</strong></dd></div>`;
 }).join('');
 const times=frames.slice(0,i+1).filter(x=>x[0]===line&&x[1]==='line').length;
 return `<h3>${i+1} / ${frames.length} · ${esc(describe(f))}</h3>
 <p class="lab-stack">${stack.map(s=>esc(s==='<module>'?'Program':s)).join(' → ')}${times>1?' · Visit '+times:''}</p>
 ${event==='line'?'<small>State before the highlighted line runs</small>':''}
 ${values?'<dl>'+values+'</dl>':'<p>No visible names in this scope yet.</p>'}
 ${rows.some(x=>x[3]!==null)?'<small>Matching object numbers mean shared data.</small>':''}
 <div class="vt-printed">Output so far<pre>${esc(printed||'Nothing printed')}</pre></div>`;
}
export function bindExecution({root,e,signal,work,toast}){
 const $=id=>root.querySelector('#'+id);
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal});
 const choose=()=>e.experiments[Number($('lab-choice').value)]||e.worked;
 const guess=$('lab-prediction'),reason=$('lab-reason'),sample=$('lesson-input'),status=$('lab-status');
 let frames=[],step=0,revision=0,busy=false,more=false,failed=false;
 const intro=$('lab-frame').innerHTML;
 function paint(){
  const f=frames[step],end=f&&step===frames.length-1;
  $('lab-source').innerHTML=codeLines(choose().code,f?.[0]);
  $('lab-frame').innerHTML=f?frameView(frames,step):intro;
  const line=$('lab-source').querySelector('[aria-current]');
  if(line)$('lab-source').scrollTop=line.offsetTop-$('lab-source').clientHeight/2;
  $('lab-next').disabled=$('lab-last').disabled=!f||end;
  $('lab-back').disabled=!step;
  $('lab-final').hidden=!end;
  $('lab-past').hidden=!f;
  $('lab-history').innerHTML=frames.slice(0,step+1).map(x=>'<li>'+esc(describe(x))+'</li>').join('');
  if(f)status.textContent=end?(more?'First 100 events shown. ':'')+(failed?'Python stopped. Inspect the error below. ':'')+'You predicted “'+guess.value+'” because “'+reason.value+'”. Which step explains the result?':'Move forward to see the effect of this line.';
 }
 function clear(newCase=false){
  revision++;frames=[];step=0;
  if(newCase){guess.value=reason.value='';}
  $('lab-question').textContent=choose()===e.worked?'':choose().question;
  status.textContent='Make a prediction and give a reason before running.';
  paint();
 }
 on($('lab-choice'),'change',()=>clear(true));
 for(const box of [guess,reason])on(box,'input',()=>{if(frames.length||busy)clear()});
 if(sample){
  const fields=root.querySelectorAll('[data-vt-sample]');
  for(const box of fields)on(box,'input',()=>{sample.value=box.value;sample.dispatchEvent(new Event('input'))});
  on(sample,'input',()=>{for(const box of fields)box.value=sample.value;clear(true)});
 }
 for(const box of root.querySelectorAll('#code,#debug-code,#experiment-code'))on(box,'input',()=>{
  if(frames.length||busy){clear();status.textContent='Editor changed. Run that editor to inspect your edits. This trace uses only the selected program.'}
 });
 on($('lab-reset'),'click',()=>{$('lab-choice').value='-1';if(sample){sample.value=e.input.value;sample.dispatchEvent(new Event('input'))}clear(true);guess.focus()});
 on($('lab-copy'),'click',async()=>{try{await navigator.clipboard.writeText(choose().code);toast('Program copied.')}catch{toast('Select and copy the program directly.')}});
 for(const [id,delta] of [['lab-back',-1],['lab-next',1],['lab-last',Infinity]])on($(id),'click',()=>{
  if(!frames.length)return;
  step=Math.min(frames.length-1,Math.max(0,step+delta));paint();
  if($(id).disabled)$(step?'lab-back':'lab-next').focus();
 });
 on($('lab-form'),'submit',async event=>{
  event.preventDefault();
  if(busy)return;
  if(!guess.value.trim()||!reason.value.trim()){status.textContent='Enter a prediction and a reason.';return}
  clear();const token=revision;busy=true;
  status.textContent='Running the selected program in Python…';
  try{
   const result=await work(choose().code,'','#lab-output','#lab-run',true);
   if(signal.aborted||token!==revision)return;
   frames=result?.trace?.frames||[];more=result?.trace?.more;failed=!result?.ok;paint();
   if(!frames.length){status.textContent=/SyntaxError|IndentationError/.test(result?.error)?'Python could not start. Read the marked line in the error below. No program lines ran.':'No trace was recorded. Check the output or retry after the current run.';$('lab-final').hidden=!result;}
   else if(frames.length>1)$('lab-next').focus();
  }finally{busy=false}
 });
}
