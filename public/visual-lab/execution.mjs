import {numpyCase,numpyScene,numpyEvents} from './numpy.mjs';
import {pandasCase} from './pandas-cases.mjs';
import {pandasEvents,pandasScene,pandasView,pandasText} from './pandas.mjs';
import {dataCase,dataScene,dataEvents} from './data.mjs';
import {reliableCase,reliableScene,landmarks} from './reliability.mjs';
import {gitCase,gitScene} from './git.mjs';
import {renderInstrument} from './instrument.mjs';
import {esc,drag} from '../immersion/scene.mjs';

const frameName=n=>n==='<module>'?'Program':n;
const sameScope=(a,b)=>a&&a.length===b.length&&a.every((s,i)=>s===b[i]);
const refLabel=r=>r==null?'':'#'+(r+1);
const cut=(s,n=80)=>s.length<=n?s:s.slice(0,n-1)+'…';
const eventLabel={
 line:'Before line',return:'Return at',exception:'Exception at',unwind:'Unwinding at',
 end:'Finished at','pause':'Suspended at'
};

// Compare only complete, small, string-to-string maps recorded by Python.
// Key order does not affect a version match. No package manager is consulted.
function versions(rows,meta,key){
 if(key!=='required'&&key!=='installed')return;
 const maps=['required','installed'].map(name=>meta.cells[rows.findIndex(r=>r[0]===name)]?.[2]);
 if(!maps.every(m=>Array.isArray(m)))return;
 const [required,installed]=maps.map(m=>new Map(m));
 const keys=[...new Set([...required.keys(),...installed.keys()])];
 if(!keys.length||keys.length>4)return;
 const different=keys.flatMap((k,i)=>required.get(k)===installed.get(k)?[]:[i]);
 const cells=[required,installed].flatMap(m=>keys.map(k=>[k,m.has(k)?JSON.stringify(m.get(k)):'—']));
 const detail=keys.map(k=>k+'  '+[required,installed].map(m=>m.has(k)?JSON.stringify(m.get(k)):'—').join(' → ')).join('   ·   ');
 return {cells,columns:keys.length,pair:true,detail,
  changed:[...different,...different.map(i=>i+keys.length)],
  note:different.length?'Different entries in amber: '+different.map(i=>keys[i]).join(', ')+'. A dash means the key is absent.':'Both dictionaries have the same keys and version strings.'};
}

export function inspect(frames,index,selected){
 const [line,event,stack,rows,out,detail,meta]=frames[index];
 const prior=frames[index-1];
 // Compare each call with its own preceding state, skipping deeper calls.
 let prev;
 for(let j=index-1;j>=0;j--){
  const f=frames[j];
  if(f[2].length<stack.length||f[2].length===stack.length&&['return','unwind'].includes(f[1]))break;
  if(sameScope(f[2],stack)){prev=f;break}
 }
 const old=name=>prev?.[3].find(row=>row[0]===name);
 const changed=rows.filter(([name,type,value,id])=>{
  const before=old(name);
  return !before||before[1]!==type||before[2]!==value||before[3]!==id;
 });
 const row=rows.find(r=>r[0]===selected)||changed.at(-1)||rows.at(-1);
 const [key,type,value,ref]=row||[];
 const aliases=ref==null?[]:rows.filter(r=>r!==row&&r[3]===ref).map(r=>r[0]);
 const [count,parts]=meta.cells[rows.indexOf(row)]||[null,[]];
 const last=old(key);
 const earlier=last&&prev[6].cells[prev[3].indexOf(last)]?.[1];
 const cells=parts.length?parts.map(([k,v,r])=>[k,refLabel(r)||v]):[['',value??(out?out.trimEnd():'—')]];
 const error=event==='exception'||event==='unwind';
 const info=stack.map((s,i)=>({label:frameName(s)+'   ·   L'+meta.lines[i]}));
 let note;
 if(event==='exception')note=detail+' was raised. Follow the next event to see whether Python handles it.';
 else if(event==='unwind')note=frameName(stack.at(-1))+' is leaving after an exception.';
 else if(event==='return')note=frameName(stack.at(-1))+' returns '+cut(detail)+'.';
 else if(event==='pause')note='Python suspended this frame with '+cut(detail)+'.';
 else if(prior&&stack.length>prior[2].length)note='Entered '+frameName(stack.at(-1))+'. The caller is waiting.';
 else if(prior&&stack.length<prior[2].length)note='Back in '+frameName(stack.at(-1))+'.'+(prior[1]==='return'?' Returned '+cut(prior[5])+'.':'');
 else if(prior&&prior[4]!==out)note='Output changed after line '+prior[0]+'.';
 else if(row&&changed.includes(row)){
  note=last?key+(ref!=null&&ref===last[3]?' still refers to '+refLabel(ref)+'. Preview changed. ':' changed. ')+cut(last[2],48)+' → '+cut(value,48):
   key+' now refers to '+cut(value)+'.';
 }else if(event==='end')note='The program ended. Only code called by this run appears here.';
 else note='The highlighted line is about to run. Step forward to see its effect.';
 const active=last&&last[3]===ref?cells.map(([k,v],i)=>{
  const before=earlier?.[i];
  return parts.length?(!before||k!==before[0]||parts[i][1]!==before[1]||v!==(refLabel(before[2])||before[1])):last[2]!==value;
 }):cells.map(()=>true);
 const pair=versions(rows,meta,key);
 if(pair){
  const model={...pair,names:['required','installed'],error:false};
  return {model,info,note:event==='line'&&prior?.[4]===out?pair.note:note,changed,row,aliases,count,parts};
 }
 const model={names:row?[key,...aliases.slice(0,2)]:[out?'stdout':'Scope'],cells,error:false,changed:active.flatMap((v,i)=>v&&row?[i]:[])};
 if(['PosixPath','PurePosixPath','WindowsPath','PureWindowsPath'].includes(type)&&parts.length){
  model.columns=Math.min(4,parts.length);
  if(changed.includes(row)&&event==='line')note=key+' has '+count+' path components. Joining paths constructs a value without checking the disk.';
 }
 if(!row&&!out)return {model:{stack:info,error},info,note,changed,aliases};
 return {model,info,note,changed,row,aliases,count,parts};
}
const styleCamera=()=>({yaw:.22,pitch:.62});
const btn=(action,body,label=body)=>`<button type="button" data-do="${action}" aria-label="${label}" title="${label}">${body}</button>`;
const template=`
 <header><div><span class="lx-mark" aria-hidden="true">⌬</span><strong>Python execution</strong><span class="lx-origin"></span></div>
 <div><span class="lx-mode">Practice only</span>${btn('edit','Edit copy')}${btn('close','×','Close execution view')}</div></header>
 <section class="lx-setup">
  <div><label for="lx-copy">Working copy</label><textarea id="lx-copy" spellcheck="false" wrap="off" autocomplete="off"></textarea></div>
  <div class="lx-options"><h2>Trace your program</h2><p>This copy starts with your current editor code. Changes here last until you close this window.</p>
   <p>Defined a function? Add a call below its definition to follow it. The lesson’s tests stay out of the recording.</p>
   <label for="lx-inputs">Responses to input()</label>
   <textarea id="lx-inputs" rows="3" placeholder="One response per line" spellcheck="false"></textarea>
   <label class="lx-empty"><input type="checkbox"> Send one empty response when blank</label>
   <small>Up to 8 lines, 200 characters each. Spaces are preserved.</small>
   <button class="lx-run" data-do="run">Run in 3D →</button>
  </div>
 </section>
 <div class="lx-run-status" role="status"></div>
 <section class="lx-replay" hidden>
  <div class="lx-split">
   <div class="lx-left"><div class="lx-bar"><b>Source</b><span class="lx-event"></span></div>
    <div class="lx-code" role="region" aria-label="Recorded source" tabindex="0"></div>
    <div class="lx-bar"><b>Output so far</b><span class="lx-out-label"></span></div>
    <pre class="lx-out" tabindex="0"></pre>
   </div>
   <div class="lx-right">
    <div class="lx-bar"><div class="lx-switch">${btn('git','Git model')}${btn('reliable','Events')}${btn('memory','Memory')}${btn('stack','Call stack')}${btn('text','Text')}</div>
     <div class="lx-camera">${btn('flat','Flat view')}${btn('left','↶','Rotate left')}${btn('right','↷','Rotate right')}${btn('fit','Reset view')}</div>
    </div>
    <div class="lx-view" tabindex="0" role="group" aria-label="3D execution model. Drag or use arrow keys to orbit. Zero resets the view."></div>
    <div class="lx-info"></div>
    <div class="lx-jumps" hidden>Jump to event <select aria-label="Jump to recorded event"></select><select class="lx-coordinate" aria-label="Inspect array cell" hidden></select></div>
    <div class="lx-names" role="group" aria-label="Inspect a local variable"></div>
   </div>
  </div>
  <div class="lx-note" role="status"></div>
  <div class="lx-controls">${btn('first','↤','First event')}${btn('prev','←','Previous event')}${btn('play','Play')}${btn('next','Step →','Next event')}${btn('last','↦','Last recorded event')}
   <input type="range" min="1" max="1" value="1" aria-label="Execution event"><output></output>
   <select aria-label="Playback speed"><option value="1800">0.5×</option><option selected value="900">1×</option><option value="450">2×</option></select>
  </div>
  <div class="lx-foot"><span class="lx-limit"></span>${btn('report','Run details')}</div>
 </section>
 <section class="lx-report" hidden><h2>Run details</h2><pre tabindex="0"></pre>
 <p>The model shows recorded Python events in your own source. Values appear before each highlighted line. Amber marks new or changed previews. Object numbers identify tracked objects within this run. The diagram uses logical slots, not physical addresses or byte sizes.</p>
 <p>Up to 100 events, seven frames, fourteen visible locals per active scope and eight entries per preview. Long values are shortened. At most 64 objects get identity labels. Library internals and other threads are outside this view. Yield and await can suspend a frame without finishing it. Tracing can extend object lifetimes. Use a regular run to check cleanup or timing.</p>
 ${btn('back','Back to replay')}${btn('revise','Edit working copy')}</section>
 <div hidden><pre id="lx-worker-output"></pre></div>`;
export function openTrace({editor,lesson,signal,run,sample,auto}){
 if(signal.aborted||document.querySelector('#lx'))return;
 const dialog=document.createElement('dialog');
 dialog.id='lx';dialog.setAttribute('aria-label','Python execution');dialog.innerHTML=template;
 document.body.append(dialog);
 const $=s=>dialog.querySelector(s),control=name=>$('[data-do="'+name+'"]');
 const source=$('#lx-copy'),input=$('#lx-inputs'),empty=$('.lx-empty input'),code=$('.lx-code'),view=$('.lx-view'),range=$('input[type=range]'),speed=$('.lx-controls select');
 const status=$('.lx-run-status'),life=new AbortController();
 const scenario=gitCase(lesson),data=dataCase(lesson),numpy=numpyCase(lesson),pandas=pandasCase(lesson),studyCase=pandas||numpy||data||reliableCase(lesson);
 const jumps=$('.lx-jumps select');
 control('reliable').hidden=!studyCase;
 if(studyCase){
  const button=control('reliable');
  button.textContent=button.title=studyCase.tab;
  button.setAttribute('aria-label',studyCase.tab);
  jumps.onchange=()=>{stop();if(jumps.value!=='')move(Number(jumps.value))};
 }
 let pick,diagram,position,flat=false;
 const coordinate=$('.lx-coordinate');
 if(numpy||pandas){
  $('.lx-info').tabIndex=0;
  $('.lx-info').setAttribute('aria-live','polite');
  coordinate.onchange=()=>{
   if(pandas)selectCell(coordinate.value,false);
   else{stop();position=coordinate.value;paint()}
  };
  if(pandas){
   coordinate.setAttribute('aria-label','Inspect table cell by position');
   $('.lx-report p').textContent+=' Tables shows up to six rows and five columns per named DataFrame or Series. Long or unsupported values may be shortened or shown by type. Gold marks a new or changed preview at a position, including changes to labels or types. Sorting can put another record there. Mint marks your selection. Use arrow keys inside the table or choose a position from the menu.';
  }else $('.lx-report p').textContent+=' The Arrays tab shows up to six vector entries or four rows by five columns in each of two slices. Higher axes start at index zero. Shared elements are checked on whole arrays. Gold marks values that changed at the same coordinate and mint marks the selected cell.';
 }
 control('git').hidden=!scenario;
 if(scenario){
  $('.lx-mode').textContent='Git simulation · Practice only';
  $('.lx-report p').textContent+=' The Git view reads local Python dictionaries. It never runs Git commands. Use up to eight short string keys per snapshot or six commits. Choose Memory for other names and larger values.';
 }
 const origin=({ 'scenario':studyCase?.action||'Git scenario', 'example':'Worked example','debug-code':'Debug','experiment-code':'Experiment','workshop-code':'Workshop' })[editor.id]||'Implementation';
 $('.lx-origin').textContent=origin+' / '+lesson.title;
 if(['example','scenario'].includes(editor.id))$('.lx-options p').textContent='This is a temporary copy of the practice program. Try changing one value and running it again. Your editor draft stays separate.';
 source.value=editor.value;input.value=sample??'';empty.checked=sample==='';
 let index=0,frames=[],more=false,failed=false,busy=false,interval=0,selected,tab='memory',camera=styleCamera(),scene;
 const stop=()=>{
  clearInterval(interval);interval=0;
  const play=control('play');
  play.textContent='Play';play.setAttribute('aria-label','Play');play.title='Play';
 };
 function dispose(){
  if(life.signal.aborted)return;
  stop();life.abort();signal.removeEventListener('abort',dispose);
  if(dialog.open)dialog.close();
  dialog.remove();
 }
 signal.addEventListener('abort',dispose,{once:true});
 dialog.addEventListener('close',dispose,{once:true});
 function screen(mode){
  stop();
  for(const name of ['setup','replay','report'])$('.lx-'+name).hidden=name!==mode;
  control('edit').hidden=mode==='setup';control('back').hidden=!frames.length;
  status.textContent='';status.hidden=true;
 }
 function message(text){
  status.hidden=false;status.textContent=text;
 }
 const tablesOpen=()=>pandas&&tab==='reliable';
 function tilt(){
  const plane=view.querySelector('.pd-plane');
  if(plane)plane.style.transform=flat?'none':'perspective(1400px) rotateX('+((camera.pitch-.44)*49)+'deg) rotateY('+(-camera.yaw*19)+'deg)';
 }
 function orbit(dx,dy){
  if(tab==='text'||!scene||tablesOpen()&&flat)return;
  camera.yaw=Math.max(-.64,Math.min(.64,camera.yaw+dx*.006));
  camera.pitch=Math.max(.44,Math.min(.86,camera.pitch+dy*.005));
  if(tablesOpen())tilt();else draw();
 }
 function selectCell(value,focus=true){
  stop();position=value;paint();
  const cell=view.querySelector('[data-pd-cell][aria-pressed=true]');
  if(focus)cell?.focus({preventScroll:true});
  cell?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 drag(view,life.signal,orbit);
 view.onkeydown=e=>{
  if(tab==='text')return;
  const delta={ArrowLeft:[-25,0],ArrowRight:[25,0],ArrowUp:[0,20],ArrowDown:[0,-20]}[e.key];
  if(e.target.closest('[data-pd-cell]')){
   if(delta){
    e.preventDefault();
    const {r,c}=diagram.selected;
    const next=diagram.cells.find(x=>x.r===r-Math.sign(delta[1])&&x.c===c+Math.sign(delta[0]));
    if(next)selectCell(next.label);
   }
   return;
  }
  if(delta){e.preventDefault();orbit(...delta)}
  if(e.key==='0'){camera=styleCamera();draw()}
 };
 function draw(){
  const [line,event,stack,rows,,,meta]=frames[index];
  if(tablesOpen()){
   view.innerHTML=pandasView(diagram);
   tilt();
  }else if(tab==='reliable'||tab==='git'&&diagram?.git){
   view.innerHTML=renderInstrument(diagram,camera);
  }else if(tab==='text'){
   view.innerHTML='<div class="lx-transcript">'+scene.info.map(s=>esc(s.label)).join(' → ')+
    '<dl>'+rows.map(([name,type,value,ref])=>'<dt>'+esc(name)+' · '+esc(type)+' '+refLabel(ref)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>'+(pandas?pandasText(frames[index]):'')+'</div>';
  }else{
   const model=tab==='stack'?{stack:scene.info,error:event==='exception'||event==='unwind'}:scene.model;
   view.innerHTML=renderInstrument(model,camera);
  }
 }
 function paint(){
  const [line,event,stack,rows,out,detail,meta]=frames[index];
  const last=index===frames.length-1;
  scene=inspect(frames,index,selected);
  const {row,aliases,count,parts,model}=scene;
  const study=tab!=='reliable'?null:pandas?pandasScene(pandas,frames,index,pick,source.value,position):numpy?numpyScene(numpy,frames,index,pick,source.value,position):data?dataScene(data,frames,index,pick,source.value):reliableScene(studyCase.kind,frames,index);
  $('.lx-jumps').hidden=!study;
  if(study){jumps.value=String(index);if(jumps.selectedIndex<0)jumps.selectedIndex=0}
  const grid=pandas?study:study?.array;
  coordinate.hidden=!grid?.selected;
  if(!coordinate.hidden){
   coordinate.replaceChildren(...grid.cells.map(x=>new Option(x.option||x.label+' = '+x.value,x.label)));
   coordinate.value=grid.selected.label;
  }
  diagram=study||(scenario?gitScene(scenario.kind,frames[index],pick):null);
  const git=tab==='git'&&diagram;
  for(const mode of ['git','reliable','memory','stack','text'])control(mode).setAttribute('aria-pressed',mode===tab);
  $('.lx-camera').hidden=tab==='text';
  control('flat').hidden=!study?.table;
  control('flat').setAttribute('aria-pressed',flat);
  const fixed=tablesOpen()&&(flat||!study.table);
  for(const action of ['left','right','fit'])control(action).disabled=!!fixed;
  view.classList.toggle('pd-view',!!tablesOpen());
  view.classList.toggle('pd-fixed',!!fixed);
  view.setAttribute('aria-label',tab==='text'?'Recorded stack and local variables':tablesOpen()?'Tables. Use arrows on a cell to inspect adjacent positions.'+(fixed?'':' Drag the background to rotate.'):'3D execution model. Drag or use arrow keys to orbit. Zero resets the view.');
  draw();
  const current=code.children[line-1];
  code.querySelector('[aria-current]')?.removeAttribute('aria-current');
  if(current){
   current.setAttribute('aria-current','step');code.scrollTop=current.offsetTop-code.clientHeight*.42;
  }
  $('.lx-event').textContent=(eventLabel[event]||'Line')+' '+line;
  $('.lx-out').textContent=out||'No output yet';
  $('.lx-out').scrollTop=$('.lx-out').scrollHeight;
  $('.lx-out-label').textContent=meta.outputCut?'First 1,200 characters':'';
  let heading=stack.map(frameName).join(' → ');
  let description=meta.partial?'Showing the seven innermost frames.':'The top layer is active.';
  if(tab==='memory'&&row){
   const [key,type,value,ref]=row;
   heading=key+'   ·   '+type+(ref!=null?' '+refLabel(ref):'')+(count!=null?'   /   '+count+' entries':'');
   description=value+(aliases.length?'   ·   Shared with '+aliases.join(', '):'');
   if(model.pair){
    heading='Required → installed   ·   amber marks differences';
    description=model.detail;
   }else if(type==='module')heading=key+'   ·   public names in this module'+(count==null?' (first 8)':'');
   else if(type.endsWith('Path')&&count!=null)heading=key+'   ·   '+type+'   /   '+count+' parts';
   if(parts.some(a=>a[2]!=null))description+='   ·   # denotes a referenced object';
  }else if(tab==='memory'&&!row){
   description=out?'Standard output. No local names are visible.':'No visible names in this scope yet.';
  }
  if(study){heading=study.heading;description=study.description}
  else if(git){heading=git.heading;description=git.description}
  else if(tab==='git'){heading='Local variables';description='The Git model needs '+({stage:'working, index or commit',history:'parents',merge:'base, ours or theirs'})[scenario.kind]+'. Showing ordinary memory for this event.'}
  $('.lx-info').innerHTML='<strong>'+esc(heading)+'</strong><span>'+esc(description)+'</span>';
  if(numpy||pandas)$('.lx-info').scrollTop=0;
  const names=$('.lx-names');
  const focused=names.contains(document.activeElement);
  const picker=git||(study?.choices?study:null);
  names.setAttribute('aria-label',tablesOpen()?'Choose a DataFrame or Series':study&&numpy?'Choose an array or slice':study?.choices?'Choose variables to compare':git?'Inspect a path, key or commit':'Inspect a local variable');
  names.innerHTML=picker?picker.choices.map((name,i)=>`<button type="button" data-pick="${i}" aria-pressed="${picker.key===name}" title="${esc(name)}">${esc(cut(name,26))}</button>`).join(''):rows.map((r,i)=>`<button type="button" data-name="${i}" title="${esc(r[0]+' = '+r[2])}" aria-pressed="${tab==='memory'&&r===row}">${esc(cut(r[0],28))}</button>`).join('');
  names.hidden=picker?!picker.choices.length:tab!=='memory'||!rows.length;
  if(focused)names.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  $('.lx-note').textContent=study?study.note:git&&['line','end'].includes(event)?git.note:scene.note;
  $('.lx-limit').textContent=[more?'Partial trace · see details':failed?'Run failed · see details':'Recorded Python events',meta.clipped?'14 locals shown':'',meta.tablesPartial?'Some tables unavailable':'',tab!=='text'&&!fixed?'Drag to orbit':'',study?.table?'Arrow keys in cells · Gold marks changed positions':'',tab==='memory'&&parts?.length<count?'First 8 entries':'',tab==='memory'&&aliases.length>2?'First 3 names drawn':''].filter(Boolean).join('  ·  ');
  $('.lx-replay').dataset.alert=String(event==='exception'||event==='unwind'||failed&&last);
  control('first').disabled=control('prev').disabled=index===0;
  control('next').disabled=control('last').disabled=last;
  control('play').disabled=frames.length<2;
  range.max=frames.length;range.value=index+1;
  $('output').textContent=(index+1)+' / '+frames.length;
  if(last)stop();
 }
 function move(to){
  const next=Math.max(0,Math.min(to,frames.length-1));
  if(!sameScope(frames[index][2],frames[next][2])||!frames[next][3].some(r=>r[0]===selected))selected=undefined;
  index=next;paint();
 }
 function play(){
  if(interval)return stop();
  if(index===frames.length-1)move(0);
  const el=control('play');el.textContent=el.title='Pause';el.setAttribute('aria-label','Pause');
  interval=setInterval(()=>move(index+1),Number(speed.value));
 }
 async function record(){
  if(busy)return;
  const inputs=input.value?input.value.split('\n'):empty.checked?['']:[];
  const src=source.value;
  if(!src.trim()){message('Enter a Python program first.');source.focus();return}
  if(inputs.length>8||inputs.some(s=>s.length>200)){message('Use up to eight responses of 200 characters each.');input.focus();return}
  if(src.length>100000){message('This copy exceeds the 100,000 character runner limit.');return}
  busy=true;frames=[];source.readOnly=input.readOnly=empty.disabled=control('run').disabled=true;
  message('Recording in local Python…');
  try{
   const result=await run(src,'','#lx-worker-output',lesson.id,0,{record:false,trace:true,inputs});
   if(life.signal.aborted||!dialog.open)return;
   if(!result){message('The Python runner is busy. Try again after the current run.');return}
   frames=result.trace?.frames||[];more=!!result.trace?.more;failed=!result.ok;
   $('.lx-report pre').textContent=[more?'Partial recording. The program continued beyond the captured events.':'',result.stdout,result.stderr,result.error||(!result.ok?result.output:'')].filter(Boolean).join('\n')||'Program finished without output.';
   if(!frames.length){screen('report');control('revise').focus();return}
   code.innerHTML=src.split('\n').map((s,i)=>'<div><span>'+(i+1)+'</span><code>'+esc(s)+'</code></div>').join('');
   index=frames.length>1&&frames[0][1]==='line'?1:0;
   selected=undefined;camera=styleCamera();tab='memory';
   pick=position=undefined;
   if(studyCase){
    tab='reliable';
    jumps.replaceChildren(new Option(data||numpy||pandas?'Choose a change or event':'Choose a call, return or exception',''));
    for(const item of pandas?pandasEvents(frames):numpy?numpyEvents(frames):data?dataEvents(frames):landmarks(frames))jumps.add(new Option(item.label,item.index));
   }
   if(scenario&&frames.some(f=>gitScene(scenario.kind,f)))tab='git';
   if(['example','scenario'].includes(editor.id)){
    const firstValue=frames.findIndex(f=>f[3].some(r=>r[1]!=='type'));
    if(firstValue>0&&frames.slice(0,firstValue).every(f=>f[1]==='line'&&!f[4]))index=firstValue;
   }
   if(pandas){
    const first=frames.findIndex(f=>f[6].tables?.length||['exception','unwind'].includes(f[1]));
    if(first>=0)index=first;
   }
   screen('replay');paint();range.focus({preventScroll:true});
  }catch(err){screen('setup');message('Could not display this recording. '+err.message)}
  finally{busy=false;source.readOnly=input.readOnly=empty.disabled=control('run').disabled=false}
 }
 range.oninput=()=>{stop();move(Number(range.value)-1)};
 speed.onchange=()=>{if(interval){stop();play()}};
 dialog.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const key=b.dataset.do;
  if(key==='close')return dispose();
  if(key==='run')return record();
  if(key==='edit'||key==='revise'){screen('setup');source.focus();return}
  if(key==='report'){screen('report');$('.lx-report pre').focus();return}
  if(key==='back'){screen('replay');paint();range.focus();return}
  if(key==='play')return play();
  stop();
  if(b.dataset.pdCell!==undefined)return selectCell(b.dataset.pdCell);
  if(key==='flat'){flat=!flat;paint();return}
  if(key==='left'||key==='right')return orbit(key==='left'?-38:38,0);
  if(key==='fit'){camera=styleCamera();return draw()}
  if(['git','reliable','memory','stack','text'].includes(key)){tab=key;paint();return}
  if(b.dataset.pick!==undefined){
   pick=diagram.choices[Number(b.dataset.pick)];paint();
   if(tablesOpen())view.querySelector('[data-pd-cell][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
   return;
  }
  if(b.dataset.name!==undefined){selected=frames[index][3][Number(b.dataset.name)][0];paint();return}
  move(({prev:index-1,next:index+1,first:0,last:frames.length-1})[key]);
  if(b.disabled)range.focus({preventScroll:true});
 };
 screen('setup');dialog.showModal();
 if(auto)record();else source.focus();
}

