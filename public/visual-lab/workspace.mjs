import {lessons,lessonCase,resolveCase,snapshot} from './cases.mjs';
import {project} from './projection.mjs';
import {drag,esc,icon} from '../immersion/scene.mjs';
import {codeHTML} from '../lesson-components.mjs';

const buttons=(name,title,content)=>`<button type="button" data-act="${name}" title="${title}" aria-label="${title}">${content}</button>`;
const defaults={yaw:.34,pitch:.48,zoom:1,selected:-1};
const describe=frame=>frame.detail||frame.nodes.map(([name,value],i)=>
 name+' · '+value+(frame.edges||[]).filter(([a])=>a===i).map(([,b])=>' → '+frame.nodes[b][0]).join(''));
export function layout(id){
 const l=lessons[id];
 return `<div class="vl-head">
 <div><span class="vl-kicker">${icon('lab')} Visual lab <span> / 3D</span></span><h2>${esc(l.title)}</h2></div>
 <button type="button" data-my-trace="main">Trace my code</button>
 <label>Compare cases<select aria-label="Compare cases">${l.cases.map((c,i)=>`<option value="${i}">${esc(c.name||c)}</option>`).join('')}</select></label></div>
 <div class="vl-panes">
  <div class="vl-left">
   <div class="vl-world">
    <div class="vl-view"><span>Drag to orbit</span><div>
    ${buttons('left','Rotate left','↶')}${buttons('right','Rotate right','↷')}${buttons('top','View from above','Top')}${buttons('fit','Restore camera',icon('fit'))}
    ${buttons('text','Switch text view','Text')}</div></div>
    <div class="vl-drawing" tabindex="0" role="group" aria-label="3D diagram. Use arrow keys to rotate and zero to restore the camera."></div>
    <div class="vl-state" aria-label="Inspect the model"></div>
   </div>
   <div class="vl-controls">${buttons('reset','Reset lab',icon('reset'))}${buttons('prev','Previous step','←')}
    ${buttons('play','Play steps','Play')}${buttons('next','Next lab step','Next →')}
    <input aria-label="Lab step" type="range" min="1" max="2" value="1"><span class="vl-count"></span></div>
  </div>
  <div class="vl-right">
   <div class="vl-caption"><span>Python</span><span>${l.kind?'Live checkpoints':'Illustrated steps'}</span></div>
   <div class="vl-source" tabindex="0" role="region" aria-label="Lab Python code"></div>
   <div class="vl-action"><div class="vl-q"></div><div class="vl-answers"></div>
   <div class="vl-note" role="status"></div></div>
  </div>
 </div>
 <div class="vl-foot"><span>Practice only · ${l.kind?'Checkpoints from the Python worker':'Python verifies the output. Diagrams illustrate selected steps.'}</span>
 <div><a href="#atlas">Knowledge Atlas</a><button data-jump="worked">Walkthrough ↓</button><button data-jump="implementation">Code editor ↓</button></div></div>
 <div hidden><pre id="visual-worker-output"></pre></div>`;
}

export function mount({host,id,signal,run}){
 const l=lessons[id];
 host.innerHTML=layout(id);
 const $=s=>host.querySelector(s),button=name=>$('[data-act='+name+']');
 const stage=$('.vl-drawing'),code=$('.vl-source'),range=$('input[type=range]'),note=$('.vl-note'),select=$('select');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let camera={...defaults},k=0,index=0,c,trace,choice,playing=0,flat=false,busy=false,revision=0,raf=0;
 const frame=()=>trace?trace.frames[index]:(c.preview||snapshot(id,c.steps[0]));
 function stop(){
  clearInterval(playing);playing=0;
  button('play').textContent='Play';button('play').title='Play steps';button('play').setAttribute('aria-label','Play steps');
 }
 function draw(f=frame()){
  if(flat){
   const steps=trace?trace.frames.slice(0,index+1):[f];
   stage.innerHTML='<ol>'+steps.map(s=>'<li><b>Line '+s.line+'</b> '+esc(s.explanation)+'<br>'+esc(describe(s).join(' • '))+'</li>').join('')+'</ol>';
   const history=stage.querySelector('ol');
   history.scrollTop=history.scrollHeight;
  }else stage.innerHTML=project(f,camera);
 }
 function render(prior){
  const f=frame(),last=trace&&index===trace.frames.length-1;
  cancelAnimationFrame(raf);
  draw();
  if(prior&&!flat&&!reduced.matches){
   const start=performance.now();
   const tween=now=>{
    const t=Math.min(1,(now-start)/260),amount=1-(1-t)**3;
    const nodes=f.nodes.map(([name,v,h,tone])=>{
     const from=prior.nodes.find(n=>n[0]===name)?.[2]??.12;
     return [name,v,from+(h-from)*amount,tone];
    });
    draw({...f,nodes});
    if(t<1)raf=requestAnimationFrame(tween);
   };
   raf=requestAnimationFrame(tween);
  }
  $('.vl-state').innerHTML=f.nodes.map(([n,v,h,tone],i)=>`<button data-inspect="${i}" class="vl-${tone}" aria-pressed="${camera.selected===i}">${esc(n)} <b>${esc(v)}</b></button>`).join('');
  code.innerHTML=c.code.split('\n').map((line,i)=>`<div ${trace&&i+1===f.line?'aria-current="step"':''}><span>${i+1}</span><code>${codeHTML(line)}</code></div>`).join('');
  const current=code.querySelector('[aria-current]');
  code.scrollTop=current?current.offsetTop-code.clientHeight/2:0;
  button('prev').disabled=!trace||index===0;
  button('next').disabled=!trace||last;
  button('play').disabled=range.disabled=!trace;
  range.max=trace?.frames.length||2;range.value=index+1;
  $('.vl-count').textContent=trace?(index+1)+' / '+trace.frames.length:'Ready';
  $('.vl-q').textContent=trace?f.explanation:l.question;
  $('.vl-answers').hidden=!!trace;
  note.textContent=busy?'Running in local Python…':!trace?(l.goal||'Choose a prediction to run Python.'):last?
   (choice===trace.answer?'Matched. ':'You chose '+choice+'. ')+'Python printed '+trace.answer+'. Try the other case.':
   'You chose '+choice+'. Follow the highlighted line.';
  for(const el of host.querySelectorAll('[data-answer]'))el.disabled=busy;
 }
 function reset(){
  revision++;stop();trace=null;choice=null;index=0;busy=false;camera={...defaults};
  c=lessonCase(id,k);
  $('.vl-answers').innerHTML=l.choices.map((a,n)=>`<button data-answer="${n}">${esc(a)}</button>`).join('');
  render();
 }
 async function predict(n){
  if(trace||busy)return;
  const rev=revision;
  choice=l.choices[n];busy=true;render();
  try{
   const result=await run(c.instrumented||c.code,'','#visual-worker-output',id,0,{record:false});
   if(rev!==revision||signal.aborted)return;
   trace=resolveCase(id,k,result);busy=false;
   render();button('next').focus({preventScroll:true});
  }catch(error){
   if(rev!==revision||signal.aborted)return;
   busy=false;trace=null;render();note.textContent=error.message;
  }
 }
 function step(i){
  if(!trace)return;
  const prior=frame();
  index=Math.min(trace.frames.length-1,Math.max(0,i));camera.selected=-1;
  render(prior);
  if(index===trace.frames.length-1)stop();
 }
 function orbit(dx,dy=0){
  if(flat)return;
  camera.yaw+=dx*.009;camera.pitch=Math.min(1.53,Math.max(.27,camera.pitch+dy*.006));draw();
 }
 drag(stage,signal,orbit);
 stage.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowUp:[0,24],ArrowDown:[0,-24]}[e.key];
  if(!flat&&delta){e.preventDefault();orbit(...delta)}
  if(e.key==='0'){camera={...defaults};render()}
 },{signal});
 select.onchange=()=>{k=Number(select.value);reset()};
 range.oninput=()=>{stop();step(Number(range.value)-1)};
 host.addEventListener('click',event=>{
  const el=event.target.closest('[data-inspect],[data-body],[data-act],[data-answer]');
  if(!el)return;
  const d=el.dataset;
  if(d.answer!=null)return predict(Number(d.answer));
  if(d.inspect!=null||d.body!=null){
   stop();const j=Number(d.inspect??d.body);camera.selected=j;draw();
   host.querySelectorAll('[data-inspect]').forEach((b,i)=>b.setAttribute('aria-pressed',i===j));
   const f=frame();
   const text=describe(f);
   note.textContent=f.detail?text.join(' • '):text[j];
   return;
  }
  if(d.act==='play'){
   if(playing)return stop();
   if(index===trace.frames.length-1)step(0);
   el.textContent='Pause';el.title='Pause steps';el.setAttribute('aria-label','Pause steps');
   playing=setInterval(()=>step(index+1),1600);return;
  }
  if(d.act==='reset')return reset();
  if(d.act==='next'||d.act==='prev'){
   stop();step(index+(d.act==='next'?1:-1));
   if(el.disabled)button(index?'prev':'next').focus({preventScroll:true});
   return;
  }
  if(d.act==='text'){
   flat=!flat;el.setAttribute('aria-pressed',flat);el.textContent=flat?'3D':'Text';
   stage.setAttribute('aria-label',flat?'Lab step history':'3D diagram. Use arrow keys to rotate and zero to restore the camera.');
   for(const key of ['left','right','top','fit'])button(key).disabled=flat;
   $('.vl-view span').textContent=flat?'Step history':'Drag to orbit';
  }
  if(d.act==='left'||d.act==='right')return orbit(d.act==='left'?-35:35);
  if(d.act==='top')camera={...defaults,yaw:0,pitch:1.53};
  if(d.act==='fit')camera={...defaults};
  render();
 },{signal});
 signal.addEventListener('abort',()=>{stop();cancelAnimationFrame(raf);revision++;},{once:true});
 reset();
}
