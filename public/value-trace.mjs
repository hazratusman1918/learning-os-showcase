// Fixed worked programs only. Python decides which replies int accepts.
// A frame describes one action, so a single assignment can span several frames.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Keep each hint ladder local to the problem. Grading still counts all recent help.
export function revealedLevel(state,e,advanced,now=Date.now()){
 const task=e.lessonId+(advanced?':advanced':':implementation');
 return Math.max(0,...state.evidence.filter(x=>x.lesson===e.lessonId&&x.contentVersion===e.contentVersion&&
  x.taskId===task&&['hint','solution'].includes(x.kind)&&now-x.at<86400000).map(x=>x.hints));
}
export function traceFrames(kind,sample,result){
 const frames=[];
 const step=(line,action,note,rows,printed='')=>frames.push({line,action,note,rows,printed});
 if(kind==='bindings'){
  const a=Number(sample),b=a+2;
  if(!result.ok||result.stdout.trim()!==a+'\n'+b)return [];
  const first=['books','refers to',a],saved=['earlier','refers to',a];
  const pair=[first,saved],after=[['books','now refers to',b],saved];
  step(1,'Assign',`Start with ${a} books.`,[first]);
  step(2,'Remember',`Both names refer to ${a}. No calculation yet.`,pair);
  step(3,'Read',`Look up books on the right. Its current value is ${a}.`,pair);
  step(3,'Calculate',`${a} + 2 gives ${b}. Neither name has changed yet.`,[...pair,['sum','waiting for assignment',b]]);
  step(3,'Reassign',`Only books moves to ${b}. earlier still refers to ${a}.`,after);
  step(4,'Print earlier',`The first line reports the opening count, ${a}.`,after,String(a));
  step(5,'Print books',`The next line reports the new count, ${b}.`,after,result.stdout.trim());
 }else{
  const raw=['raw','text · str',JSON.stringify(sample)];
  step(1,'Read',`input() returns ${raw[2]}. The quotes mark text here.`,[raw]);
  if(!result.ok){
   if(!/ValueError: invalid literal for int/.test(result.error))return [];
   step(2,'Stop at int',`${raw[2]} cannot be read as a whole number. No count is assigned and nothing prints.`,[raw,['int(raw)','conversion failed','ValueError']]);
  }else{
   const total=result.stdout.trim();
   if(!/^-?\d+$/.test(total))return [];
   const count=String(BigInt(total)-3n),number=['count','whole number · int',count];
   const all=[raw,number,['total','add 3',total]];
   step(2,'Convert',`int reads the text and returns ${count}. raw still holds the characters.`,[raw,number]);
   step(3,'Add',`${count} + 3 gives ${total}. No text is joined.`,all);
   step(4,'Print',`Only the number ${total} is printed.`,all,total);
  }
 }
 return frames;
}
export function traceSource(e,value){
 return e.trace==='bindings'?e.worked.code.replace(/^books = 3/,`books = ${Number(value)}`):e.worked.code;
}
function lines(code,current){
 return code.split('\n').map((line,i)=>`<div ${current===i+1?'aria-current="step"':''}><span>${i+1}</span><code>${esc(line)}</code></div>`).join('');
}
// Draw one destination per integer. The opening integer stays put as books moves.
function bindings(rows,action){
 const [books,earlier,sum]=rows,opening=earlier?.[2]??books[2];
 const moved=books[2]!==opening;
 const arrow=(name,y,to)=>`<text x="8" y="${y+5}">${name}</text>
   <path class="${name==='books'&&action==='Reassign'?'vt-rebind':''}" d="M90 ${y} C155 ${y} 158 ${to} 231 ${to} M222 ${to-5} L231 ${to} L222 ${to+5}" />`;
 const integer=(n,y)=>`<circle cx="256" cy="${y}" r="22"/><text x="256" y="${y+5}" text-anchor="middle">${esc(n)}</text>`;
 return `<svg viewBox="0 0 300 150" aria-hidden="true" class="vt-binding">
  <g class="vt-key"><text x="8" y="16">Name</text><text x="120" y="16">refers to</text><text x="231" y="16">Integer</text></g>
  ${arrow('books',54,moved?54:102)}
  ${earlier?arrow('earlier',118,118):''}
  ${integer(opening,112)}${moved?integer(books[2],54):''}
 </svg>${sum?`<p>Sum <strong>${esc(sum[2])}</strong> · waiting for assignment</p>`:''}
 <span class="sr-only">${esc(rows.map(row=>row.join(' ')).join('. '))}</span>`;
}

export function renderFrame(frames,index){
 const {line,action,note,rows,printed}=frames[index];
 return `<h3>${index+1} / ${frames.length} · Line ${line} · ${esc(action)}</h3>
 ${rows[0][0]==='books'?bindings(rows,action):`<dl>${rows.map(([name,relation,value],i)=>`<div${i===rows.length-1 && action!=='Print'?' class="vt-created"':''}><dt>${esc(name)}</dt><dd><span>${esc(relation)} →</span><strong>${esc(value)}</strong></dd></div>`).join('')}</dl>`}
 <p>${esc(note)}</p><div class="vt-printed">Output so far<pre>${esc(printed||'Nothing printed')}</pre></div>`;
}
export function traceHTML(e,sample){
 const binding=e.trace==='bindings';
 return `<section class="teaching-card anchor-stage value-trace" id="worked" aria-labelledby="vt-title">
 <div class="eyebrow">03  /  Python Foundations · Unit 01  /  ${binding?'Names for Values':'From Text to Numbers'}</div>
 <h2 id="vt-title">${esc(e.worked.question)}</h2>
 <p>${esc(e.foundation.focus.worked)} This walkthrough follows only the program below. Your editors run separately.</p>
 <form id="vt-form">
 ${binding?'<label>Opening count <select id="vt-start"><option>3</option><option>0</option><option>8</option></select></label>':
 `<label>Sample response <input data-vt-sample maxlength="200" value="${esc(sample)}"></label> Try 12, 17, 2.5 or a blank reply.`}
 <div class="vt-surface"><div><div class="vt-source" id="vt-source">${lines(e.worked.code)}</div>
 <button type="button" id="copy-example">Copy program</button></div>
 <div id="memory-container" aria-live="polite" aria-atomic="true"><p>${esc(e.worked.predict)}</p></div></div>
 <div class="vt-prompts"><label>Your prediction<textarea id="vt-guess" rows="2" required maxlength="500"></textarea></label>
 <label>Why?<textarea id="vt-why" rows="2" required maxlength="500"></textarea></label></div>
 <div class="vt-controls"><button id="run-example" class="primary">Run and trace</button>
 <button type="button" id="vt-back" disabled>← Back</button><button type="button" id="vt-next" disabled>Next step →</button>
 <button type="button" id="vt-reset">Reset trace</button></div></form>
 <p role="status" id="vt-status">Practice only. Predict before running.</p>
 <ol id="vt-history" aria-label="Steps visited in this trace"></ol>
 <div id="vt-actual" hidden><h3>Actual Python run</h3><pre class="output" id="example-output"></pre></div>
 <button id="finish-walkthrough" disabled>I can explain the change</button>
 </section>`;
}
export function bindTrace({root,e,signal,work,toast}){
 const $=id=>root.querySelector('#'+id);
 const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
 const field=$(e.trace==='bindings'?'vt-start':'lesson-input');
 const value=()=>field.value;
 let frames=[],i=0,revision=0,busy=false;
 function paint(forward=false){
  $('memory-container').className=forward?'vt-forward':'';
  const frame=frames[i],done=frame&&i===frames.length-1;
  $('vt-source').innerHTML=lines(traceSource(e,value()),frame?.line);
  $('memory-container').innerHTML=frame?renderFrame(frames,i):`<p>${esc(e.worked.predict)}</p>`;
  $('vt-actual').hidden=!done;
  $('vt-back').disabled=!i;
  $('vt-next').textContent=frame&&!done&&frames[i+1].line===frame.line?'Continue line '+frame.line+' →':'Next step →';
  $('vt-next').disabled=!frame||done;
  $('finish-walkthrough').disabled=!done;
  $('vt-history').innerHTML=frames.slice(0,i+1).map(f=>`<li>Line ${f.line} · ${esc(f.note)}</li>`).join('');
  if(frame)$('vt-status').textContent=done?`You predicted “${$('vt-guess').value}” because “${$('vt-why').value}”. Compare with Python below. Which step explains the difference or agreement?`:'Follow the highlighted line. What will change next?';
 }
 function invalidate(){
  ++revision;frames=[];i=0;paint();
  $('vt-status').textContent='The previous trace is out of date. Predict again and run this example.';
 }
 for(const other of root.querySelectorAll('[data-vt-sample]')){
  listen(other,'input',()=>{field.value=other.value;field.dispatchEvent(new Event('input'));});
 }
 listen(field,'input',()=>{
  if(frames.length||busy)$('vt-guess').value=$('vt-why').value='';
  for(const other of root.querySelectorAll('[data-vt-sample]'))other.value=value();
  invalidate();
  $('vt-status').textContent='Sample changed. Predict the result for this value.';
 });
 for(const id of ['vt-guess','vt-why'])listen($(id),'input',()=>{if(frames.length||busy)invalidate()});
 for(const editor of root.querySelectorAll('#code,#experiment-code,#debug-code')){
  listen(editor,'input',()=>{
   invalidate();
   $('vt-status').textContent='Editor changed. This fixed trace does not describe your edits. Run that editor for current output.';
  });
 }
 listen($('vt-reset'),'click',()=>{
  field.value=e.input?.value??'3';field.dispatchEvent(new Event('input'));
  $('vt-guess').value=$('vt-why').value='';
  $('vt-status').textContent='Reset to the original example. Make a new prediction.';
  $('vt-guess').focus();
 });
 listen($('vt-back'),'click',()=>{if(i>0){i--;paint();if(!i)$('vt-next').focus()}});
 listen($('vt-next'),'click',()=>{if(i+1<frames.length){i++;paint(true);if(i===frames.length-1)$('vt-back').focus()}});
 listen($('copy-example'),'click',async()=>{
  try{await navigator.clipboard.writeText(traceSource(e,value()));toast('Example copied.')}
  catch{toast('Select and copy the lines directly.')}
 });
 listen($('vt-form'),'submit',async event=>{
  event.preventDefault();
  if(busy)return;
  for(const id of ['vt-guess','vt-why'])if(!$(id).value.trim()){
   $(id).focus();$('vt-status').textContent='Add both a prediction and a reason.';return;
  }
  invalidate();const token=revision,sample=value();
  $('vt-status').textContent='Running this program in local Python…';busy=true;
  try{
   const result=await work(traceSource(e,sample),'','#example-output','#run-example');
   if(signal.aborted||token!==revision)return;
   if(result)frames=traceFrames(e.trace,sample,result);
   paint();
   if(!frames.length){
    $('vt-status').textContent='Trace unavailable. Check the runner and try again.';
    $('vt-actual').hidden=!result;
   }else $('vt-next').focus();
  }finally{busy=false}
 });
}
