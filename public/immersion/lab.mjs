import {labs,program,batch,unpack} from './models.mjs';
import {esc,icon,scene,lattice,pick,drag,num} from './scene.mjs';
import {execute,lines} from './practice.mjs';

function references(f,selected){
 const names=Object.keys(f.names);
 const ids=[...new Set(Object.values(f.names))];
 const y=i=>178+(i-(ids.length-1)/2)*111;
 const label=(x,y,text)=>`<text x="${x}" y="${y}" class="dim">${text}</text>`;
 const display=ids.map((id,i)=>{
  const top=y(i)-42;
  const content=f.lists[id];
  const namesHere=names.filter(n=>f.names[n]===id);
  const color=['#71e2cb','#b7a3ff','#87c9ff'][id];
  return pick(id,`List ${id+1} · ${namesHere.join(' and ')} refer to [${content.join(', ')}]`,
  `<g transform="translate(284 ${top})" color="${color}">
    <rect y="7" width="272" height="88" rx="12" fill="currentColor" opacity=".35"/>
    <rect width="272" height="88" rx="12" fill="var(--slab)" stroke="currentColor" stroke-width="${selected==id?3:1}"/>
    <rect width="272" height="88" rx="12" fill="url(#face)"/>
    <text x="16" y="25" fill="currentColor">list · 0${id+1}</text>
    ${content.map((v,k)=>`<rect x="${14+k*125}" y="36" width="119" height="40" rx="5" fill="#101c2c"/>
    <text x="${20+k*125}" y="61" fill="#91a6bc">${k}</text>
    <text x="${44+k*125}" y="61" fill="white">"${esc(v)}"</text>`).join('')}</g>`);
 }).join('');
 return scene('Names connected to list identities',label(41,24,'NAMES')+label(285,24,'OBJECTS')+names.map((name,i)=>{
  const cy=182+(i-(names.length-1)/2)*100,ty=y(ids.indexOf(f.names[name]));
  return `<path d="M166 ${cy} C226 ${cy} 219 ${ty} 277 ${ty}" stroke="var(--accent)" stroke-width="2.5" fill="none"/>
  <path d="M273 ${ty-5}l10 5-10 5Z" fill="var(--accent)"/>
  <rect x="38" y="${cy-23}" width="128" height="46" rx="8" fill="var(--surface)" stroke="var(--muted)"/>
  <text x="102" y="${cy+5}" text-anchor="middle" fill="var(--text)">${name}</text><circle cx="166" cy="${cy}" r="5" fill="var(--accent)"/>`;
 }).join('')+display);
}
const bindings=s=>Object.entries(s.values).map(([a,v])=>a+' = '+v).join('   ');
function stack(f,selected){
 return scene('Python frames from active call down to module',f.stack.map((s,i)=>{
  const cy=310-(f.stack.length-i-1)*118,active=i===0;
  return pick(i,`${escName(s)} · ${bindings(s)}${active?' · active':' · waiting for return'}`,
  `<g transform="translate(60 ${cy-48})">
  <path d="M0 8v82l18 13h460V22L458 8Z" fill="${active?'#288779':'#475774'}"/>
  <rect width="478" height="90" rx="9" fill="var(--slab)" stroke="${active?'#79e9d2':'#92a9c9'}" stroke-width="${selected==i?3:1}"/>
  <rect width="478" height="90" rx="9" fill="url(#face)"/>
  <text x="19" y="29" fill="#83e9d3">${esc(escName(s))}</text>
  <text x="454" y="29" text-anchor="end" fill="#ffd19d">${active?(f.returning===null?'ACTIVE':'RETURN '+f.returning):'WAITING'}</text>
  <text xml:space="preserve" x="19" y="66" fill="white">${esc(bindings(s))}</text></g>`);
 }).join(''));
}
const escName=s=>s.name==='<module>'?'Module':s.name+'()';
function explanation(f,previous){
 if(!previous)return 'Starting state · '+describe(f);
 if(f.names){
  const newName=Object.keys(f.names).find(n=>!(n in previous.names));
  if(newName)return newName+' now refers to '+(Object.values(previous.names).includes(f.names[newName])?'the same list as items. Both names see changes to its elements.':'a new outer list. Its contents start equal to the original.');
  if(f.names.alias!==previous.names.alias)return 'Rebinding moves alias to another list. The original list is unchanged.';
  const changed=f.lists.findIndex((row,i)=>row.some((v,j)=>v!==previous.lists[i][j]));
  if(changed>=0)return 'List '+(changed+1)+' changed in place. Read its new contents through '+Object.keys(f.names).filter(n=>f.names[n]===changed).join(' or ')+'.';
 }
 if(f.stack){
  const active=escName(f.stack[0]);
  if(f.returning!==null)return active+' is about to return '+f.returning+'. Its caller will resume with this value.';
  if(f.stack.length>previous.stack.length)return 'Entered '+active+'. The caller waits below while this frame has its own local names.';
  if(f.stack.length<previous.stack.length)return active+' resumes after the return. The callee’s local bindings are gone.';
  if(f.stack.length>1)return f.stack[0].values.price===undefined?'The global declaration sends this assignment to the module. The caller’s local price stays separate.':'The assignment changes price in the active call. Check the two waiting frames for the same name.';
 }
 return describe(f);
}
function describe(f){
 if(f.stack)return f.stack.map((s,i)=>escName(s)+' · '+bindings(s)+(i===0&&f.returning!==null?' → returns '+f.returning:'')).join(' / ');
 if(f.names)return Object.entries(f.names).map(([n,i])=>n+' → list '+(i+1)+' ['+f.lists[i].join(', ')+']').join(' · ');
 return (f.row===null?'':`Row ${f.row}, column ${f.col} · ${f.skipped?'increment skipped · ':''}`)+'visits = '+f.count;
}

export async function laboratory({main,pos,signal,progress}){
 const {lesson}=pos,id=lesson.id,lab=labs[id],grid=lab.kind==='grid';
 const state=progress.get(id)||{k:0,step:0};progress.set(id,state);
 let topView=false,yaw=-2.52,pitch=.72,timer,chosen='',flat=false;
 main.innerHTML=`<div class="heading"><div><div class="eyebrow">Python laboratory · Guided practice</div><h1>${esc(lab.title)}</h1></div>
 <div class="seg experiments">${Object.entries(labs).map(([key,l])=>`<a href="#lab/${key}" ${key===id?'aria-current="page"':''}>${l.title}</a>`).join('')}</div></div>
 <div class="splitview">
 <section class="sheet lab">
 <div class="bar"><strong>${icon('lab')} ${grid?'Visit order':lab.kind==='stack'?'Call stack':'Reference map'}</strong><div class="tools">
 ${grid?'<button id="topView" aria-pressed="false">Top</button><button id="left" aria-label="Rotate left">↶</button><button id="right" aria-label="Rotate right">↷</button>':''}
 <button id="textView" aria-pressed="false">${icon('list')} Text</button></div></div>
 <div class="viewport blueprint"><div id="drawing" role="region" aria-label="Execution visualization"></div>
 <span class="caption">${grid?'Drag to orbit · Height = visit number · × skipped':lab.kind==='stack'?'Top frame is active · Select a frame':'Identity model · Select a list · IDs are symbolic'}</span></div>
 <div class="trace">
 <div class="split"><span class="eyebrow" id="counter"></span><span class="dot">Local Python</span></div>
 <div class="ticks"></div><p id="explain" role="status"></p>
 <div class="split"><div class="tools"><button id="reset" aria-label="Reset experiment">${icon('reset')}</button><button id="back">← Back</button></div>
 <div class="tools"><button id="play">Replay</button><button id="next" class="primary">Step →</button></div></div>
 </div></section>
 <aside class="sheet controls"><div class="bar"><strong>${icon('code')} Python trace</strong><a href="#study/${id}">Edit in Study ↗</a></div>
 <div class="inset"><label>Experiment<select id="case">${lab.cases.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
 <pre class="source"></pre>
 <section class="checkpoint"><div class="eyebrow" id="predictTitle">Predict before stepping</div><h3>${lab.question}</h3>
 <div class="tools">${lab.choices.map(c=>`<button data-answer="${c}">${c}</button>`).join('')}</div><p id="feedback" role="status"></p></section>
 <h3>Try a changed case</h3><p>${lab.goal}</p></div></aside></div>`;
 const $=selector=>main.querySelector(selector),drawing=$('#drawing');
 $('#case').value=state.k;
 function stop(){clearInterval(timer);timer=null;$('#play').textContent='Replay'}
 signal.addEventListener('abort',stop,{once:true});
 function draw(){
  if(!state.trace)return;
  const frames=state.trace.frames.slice(0,state.step+1),f=frames.at(-1);
  drawing.innerHTML=flat||!window.SVGSVGElement?'<ol>'+frames.map(f=>'<li>Line '+f.line+' · '+esc(describe(f))+'</li>').join('')+'</ol>':
   grid?lattice(frames,topView?0:yaw,topView?Math.PI/2:pitch,chosen):f.stack?stack(f,chosen):references(f,chosen);
 }
 function update(){
  const frames=state.trace?.frames,f=frames?.[state.step],last=state.step===frames?.length-1,locked=!state.answer||!f;
  chosen=null;
  $('.source').innerHTML=lines(program(id,state.k).source,f?.line);
  $('#counter').textContent=f?`Step ${num(state.step+1)} / ${num(frames.length)} · Line ${f.line}`:'Preparing trace';
  $('#explain').textContent=f?explanation(f,frames[state.step-1]):'Collecting checkpoints from the isolated Python worker…';
  $('#back').disabled=locked||state.step===0;$('#next').disabled=locked||last;$('#play').disabled=locked;
  $('#case').disabled=!f;$('#reset').disabled=!f;
  $('.ticks').innerHTML=frames?.map((_,i)=>`<button aria-label="Step ${i+1}" ${locked?'disabled':''} data-step="${i}" class="${i<=state.step?'filled':''}"></button>`).join('')||'';
  for(const b of main.querySelectorAll('[data-answer]')){
   b.disabled=!!state.answer||!f;b.setAttribute('aria-pressed',b.dataset.answer===state.answer);
  }
  $('#predictTitle').textContent=state.answer?'Your prediction':'Predict before stepping';
  $('#feedback').textContent=!state.answer?'':last?`${state.answer===state.trace.answer?'Matched':'Revisit your prediction'} · Python printed ${state.trace.answer}. Explain why in Study.`:'Prediction locked. Step through the trace to check it.';
  draw();
 }
 function step(i){stop();state.step=i;update()}
 $('#reset').onclick=()=>{state.answer=null;topView=false;$('#topView')?.setAttribute('aria-pressed','false');yaw=-2.52;pitch=.72;step(0)};
 $('#back').onclick=()=>step(state.step-1);$('#next').onclick=()=>step(state.step+1);
 $('.ticks').onclick=e=>{if(e.target.dataset.step)step(Number(e.target.dataset.step))};
 $('#play').onclick=()=>{
  if(timer)return stop();
  state.step=0;update();$('#play').textContent='Pause';
  timer=setInterval(()=>{state.step++;update();if(state.step===state.trace.frames.length-1)stop()},1000);
 };
 $('#textView').onclick=e=>{flat=!flat;e.currentTarget.setAttribute('aria-pressed',flat);draw()};
 for(const b of main.querySelectorAll('[data-answer]'))b.onclick=()=>{state.answer=b.dataset.answer;update();$('#next').focus()};
 drawing.onclick=e=>{
  const target=e.target.closest('[data-pick]');if(!target)return;
  stop();chosen=target.dataset.pick;$('#explain').textContent=target.getAttribute('aria-label');draw();
  drawing.querySelector('[data-pick="'+chosen+'"]')?.focus({preventScroll:true});
 };
 drawing.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}};
 if(grid){
  const top=()=>$('#topView').setAttribute('aria-pressed',topView);
  $('#topView').onclick=()=>{topView=!topView;top();draw()};
  const orbit=(dx,dy=0)=>{topView=false;top();yaw+=dx*.009;pitch=Math.max(.48,Math.min(.76,pitch+dy*.004));draw()};
  drag(drawing,signal,orbit);$('#left').onclick=()=>orbit(-25);$('#right').onclick=()=>orbit(25);
 }
 async function load(){
  stop();drawing.textContent='Running locally…';update();
  if(state.trace)return;
  try{
   const result=await execute(batch(id),signal);
   if(signal.aborted)return;
   if(!result.ok)throw Error(result.output);
   state.cases=unpack(id,result.stdout);state.trace=state.cases[state.k];update();
  }catch(e){
   if(signal.aborted)return;
   drawing.innerHTML='<button id="retry">Retry Python</button>';
   $('#retry').onclick=load;$('#explain').textContent=e.message;$('#counter').textContent='Trace unavailable';
  }
 }
 $('#case').onchange=()=>{Object.assign(state,{k:Number($('#case').value),answer:null,step:0,trace:state.cases[Number($('#case').value)]});load()};
 await load();
}
