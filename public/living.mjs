import {camp} from './quest.mjs';
import {subjectGroups,currentPosition} from './sidebar-path.mjs';
import {lessonHref} from './curriculum-model.mjs';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const range=n=>Array.from({length:n},(_,i)=>i);
const budgets=[15,30,60];
function objective(lesson){
 const goal=lesson.objectives?.[0]||'';
 const idea=lesson.experience?.takeaway;
 return idea&&(goal.length<25||lesson.experience.studio)?idea:goal||lesson.title;
}

// This is a landscape, not a score plot. Only the route and its markers carry data.
let backdrop;
function landscape(){
 if(backdrop)return backdrop;
 const wave=(x,z)=>Math.exp(-((x-338+z*44)**2/10200+(z-.45)**2*6))*126+
  Math.exp(-((x-95-z*70)**2/15800+(z-.51)**2*7))*72+
  Math.exp(-((x-544)**2/5100+(z-.2)**2*4))*91;
 const rows=range(38).map(i=>range(77).map(j=>{
  const z=i/37,x=260+(j-38)*(8+z*4)+z*35;
  const y=126+z*159-wave(x,z)+10*Math.sin(.025*x+z*5)+6*Math.cos(.013*x-z*9);
  return Math.round(x)+','+Math.round(y);
 }));
 const stars=range(60).map(i=>`<circle cx="${(i*113)%516}" cy="${(i*i*53)%171}" r="${i%6===0?1.5:.7}" opacity="${.2+i%5*.12}"/>`).join('');
 const path=points=>'M'+points.join(' ');
 backdrop=`<defs>
  <linearGradient id="ridge"><stop stop-color="#7171de"/><stop offset=".35" stop-color="#b09cff"/><stop offset=".7" stop-color="#48caff"/><stop offset="1" stop-color="#51efd3"/></linearGradient>
  <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#66e5ff" stop-opacity=".38"/><stop offset=".75" stop-color="#555fc8" stop-opacity=".03"/></linearGradient>
  <radialGradient id="halo"><stop stop-color="#9bdfff" stop-opacity=".65"/><stop offset="1" stop-color="#4096ff" stop-opacity="0"/></radialGradient>
 </defs>
 <g aria-hidden="true" fill="#ccf3ff">${stars}</g>
 <g aria-hidden="true" fill="none" stroke="url(#ridge)">
 ${rows.map((line,i)=>`<path d="${path(line)}" opacity="${(.08+.65*Math.sin(Math.PI*i/37)).toFixed(2)}" stroke-width="1"/>`).join('')}
 <path opacity=".33" stroke-width=".8" d="${range(77).map(j=>path(rows.map(row=>row[j]))).join('')}"/>
 </g>`;
 return backdrop;
}
export function trail({subject,lesson,number},completed){
 const list=subject.lessons;
 const start=Math.max(0,Math.min(list.length-5,number-3));
 const shown=list.slice(start,start+5);
 const points=shown.map((l,i)=>[shown.length===1?260:48+424*i/(shown.length-1),[148,93,119,48,77][i]]);
 const label=(l,i)=>pad(start+i+1)+' · '+l.title+(completed.has(l.id)?' · Session completed':'');
 const markers=shown.map((l,i)=>{
  const here=l===lesson,[x,y]=points[i],done=completed.has(l.id);
  return `<a href="${lessonHref(l.id)}" data-stop="${esc(label(l,i))}" aria-label="${esc(label(l,i))}" ${here?'aria-current="step"':''} class="${done?'finished':''}" transform="translate(${x} ${y})">
   ${here?'<circle class="glow" r="46" fill="url(#halo)"/>':''}
   <circle class="pin" r="16"/><text y="5" text-anchor="middle">${pad(start+i+1)}</text>
   ${done?'<path d="M-5 24l4 4 8-9" stroke="#87f5db" stroke-width="2.5" fill="none"/>':''}</a>`;
 }).join('');
 return `<nav class="gw-route" aria-label="Nearby lessons in ${esc(subject.title)}">
 <svg viewBox="0 0 520 224" aria-label="Lesson path" role="group">${landscape()}
 <path d="M${points.join(' L')} L${points.at(-1)[0]} 224 H48Z" fill="url(#mist)"/>
 <path d="M${points.join(' L')}" stroke="#daf1ff" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>${markers}</svg>
 <div class="gw-preview">${esc(label(lesson,number-1-start))}</div></nav>`;
}

// Suggested time boxes do not allocate evidence or reschedule retrieval.
export function sessionPlan(minutes,{resume,due,expedition}){
 const index=budgets.indexOf(minutes);
 if(index<0)throw RangeError('Unknown study duration');
 const {lesson,href}=resume;
 const python=!!lesson.review?.transfer;
 const block=(title,detail,href,minutes)=>({title,detail,href,minutes});
 const first=[5,5,10][index],last=[0,10,20][index];
 if(expedition)return [block('Manage Expedition','Timer only. Your saved schedule stays unchanged.','#curriculum/expeditions',minutes)];
 const plan=[due.length?
  block('Recall from memory',due[0].title,'#review/'+encodeURIComponent(due[0].id),first):
  block(resume.started?'Resume your lesson':'Read the introduction',lesson.title,
   !resume.started&&python?lessonHref(lesson.id,'understand'):href,first)];
 plan.push(python?
  block('Explore the 3D lab','Predict the output, then compare two cases.',lessonHref(lesson.id),minutes-first-last):
  block('Explore the lesson',objective(lesson),lessonHref(lesson.id),minutes-first-last));
 if(last)plan.push(python?
  block('Write and test code','Try an implementation in the lesson editor.',lessonHref(lesson.id,'implementation'),last):
  lesson.experience?.investigation?
  block('Explain your reasoning','Describe the result aloud before checking your interpretation.',href,last):
  block('Explain the result','Capture the key idea in your own words.',lessonHref(lesson.id,'reflection'),last));
 return plan;
}
function planHTML(minutes,context){
 return sessionPlan(minutes,context).map(({title,detail,href,minutes},i)=>
  `<li><a href="${esc(href)}"><span class="gw-num">${pad(i+1)}</span><span><strong>${esc(title)}</strong><small>${esc(detail)}</small></span><span>${minutes} min</span><span aria-hidden="true">↗</span></a></li>`).join('');
}
export function home({state,lessons,curriculum,resume,focus,due,expedition,completed,upcoming}){
 const {lesson}=resume;
 const target=expedition?.href?.split('/')[1];
 const groups=subjectGroups(curriculum,lessons);
 const pos=currentPosition(groups,target)||currentPosition(groups,lesson.id);
 const context={resume,expedition,due:[...due].sort((a,b)=>state.reviews[a.id].due-state.reviews[b.id].due)};
 return `${camp({pos,resume,focus,expedition,completed,objective:objective(lesson)})}
 <div class="q-line"><h2>Study desk</h2><a class="button" href="#atlas/${esc(pos.subject.id)}/${esc(pos.unit.id)}/${esc(pos.lesson.id)}">Knowledge Atlas ↗</a></div>
 <div class="dashboard-grid gw-grid">
 <section class="gw-plan" aria-labelledby="gw-plan-label">
 <div class="gw-line"><h2 id="gw-plan-label">${expedition?'Optional timer':'Study session'}</h2>
 <div role="group" aria-label="Available study time">${budgets.map(m=>`<button data-minutes="${m}" aria-pressed="${m===session.minutes}">${m} min</button>`).join('')}</div></div>
 <ol ${expedition?'data-expedition':''}>${planHTML(session.minutes,context)}</ol>
 <button id="gw-start" type="button">▷ Start ${session.minutes} min timer</button>
 </section>
 <article class="panel next-panel gw-review"><div class="eyebrow">Retrieval</div><span class="review-count">${due.length}<small>ready for retrieval</small></span>
 <h2>${due.length?'Start with the oldest':upcoming?'Next review':'Nothing due yet'}</h2>
 <p>${due.length?esc(context.due[0].title):upcoming?esc(upcoming.title)+' · '+esc(new Date(state.reviews[upcoming.id].due).toLocaleDateString()):'Submit a prediction, quiz or coding attempt to schedule your first review.'}</p>
 <a class="button" href="#review">${expedition?.review?'View all reviews':due.length?'Start a review':'View review queue'} <span aria-hidden="true">→</span></a></article>
 </div><details class="q-nearby"><summary>Nearby lessons</summary>${trail(pos,completed)}</details>`;
}

// The clock belongs to this tab and deliberately never enters learner state.
const session={minutes:30,until:null,paused:null};
export function remaining(clock,now){
 return clock.until===null?clock.paused:Math.max(0,Math.ceil((clock.until-now)/1000));
}
export function bindWorkspace({root,signal,state,lessons,resume,toast}){
 const bar=document.querySelector('#topbar'),focus=bar.querySelector('#focus');
 const timer=bar.querySelector('#gw-timer');
 const pause=timer.querySelector('button'),clear=timer.querySelector('[data-clear]');
 const start=root.querySelector('#gw-start');
 const controls=root.querySelectorAll('[data-minutes]');
 let interval;
 const draw=()=>{
  const seconds=remaining(session,Date.now());
  timer.hidden=seconds===null;
  if(start&&(!start.dataset.ready||start.disabled!==(seconds>0))){
   start.dataset.ready='yes';
   start.disabled=seconds>0;
   for(const b of controls)b.disabled=seconds>0;
   start.textContent=seconds>0?'Timer in top bar':'▷ Start '+session.minutes+' min timer';
  }
  if(seconds===null)return;
  if(seconds===0&&session.until!==null){
   session.until=null;session.paused=0;
   toast('Time is up. Finish your thought or take a break.');
   clearInterval(interval);
  }
  const time=pad(Math.floor(seconds/60))+':'+pad(seconds%60);
  const running=session.until!==null;
  pause.textContent=seconds===0?'Time’s up':(running?'Ⅱ ':'▷ ')+time;
  pause.disabled=seconds===0;
  pause.title=seconds===0?'Timer finished':running?'Pause timer':'Resume timer';
  pause.setAttribute('aria-label',pause.title+' · '+time);
 };
 function sync(){
  clearInterval(interval);
  draw();
  if(session.until!==null)interval=setInterval(draw,1000);
 }
 signal.addEventListener('abort',()=>clearInterval(interval),{once:true});
 pause.onclick=()=>{
  if(session.until!==null){
   session.paused=remaining(session,Date.now());session.until=null;
  }else session.until=Date.now()+session.paused*1000;
  sync();
 };
 clear.onclick=()=>{
  session.until=session.paused=null;
  sync();(start||focus).focus({preventScroll:true});
 };
 sync();
 if(start){
  const plan=root.querySelector('.gw-plan ol');
  for(const b of controls)b.onclick=()=>{
   session.minutes=Number(b.dataset.minutes);
   delete start.dataset.ready;
   for(const option of controls)option.setAttribute('aria-pressed',option===b);
   // The optional clock never modifies the Expedition budget.
   if(plan.hasAttribute('data-expedition'))plan.querySelector('a>span:nth-child(3)').textContent=session.minutes+' min';
   else{
    const due=lessons.filter(l=>state.reviews[l.id]?.due<=Date.now()).sort((a,b)=>state.reviews[a.id].due-state.reviews[b.id].due);
    plan.innerHTML=planHTML(session.minutes,{resume,due});
   }
   draw();
  };
  start.onclick=()=>{
   session.until=Date.now()+session.minutes*60000;session.paused=null;
   sync();pause.focus({preventScroll:true});
  };
  const preview=root.querySelector('.gw-preview'),original=preview.textContent;
  for(const marker of root.querySelectorAll('[data-stop]')){
   marker.onmouseenter=marker.onfocus=()=>preview.textContent=marker.dataset.stop;
   marker.onmouseleave=marker.onblur=()=>preview.textContent=root.querySelector('[data-stop]:focus')?.dataset.stop||original;
  }
 }
 function updateFocus(){
  const on=document.body.classList.contains('focus-mode');
  focus.setAttribute('aria-pressed',on);
  focus.title=on?'Leave focus mode':'Hide navigation for focused study';
  focus.textContent=on?'Exit focus':'Focus';
 }
 focus.onclick=()=>{document.body.classList.toggle('focus-mode');updateFocus()};
 updateFocus();
 const targets=[['visual-practice','3D lab'],['understand','Learn'],['worked','Example'],['experiment','Explore'],['implementation',root.querySelector('.studio-lesson')?'Practice':'Code'],['debug-stage','Debug'],['reflection','Reflect']]
  .map(([id,label])=>[root.querySelector('#'+id),label]).filter(([node])=>node);
 if(!root.querySelector('.reference-lesson')||targets.length<2)return;
 const nav=document.createElement('nav');
 nav.className='gw-tools';nav.setAttribute('aria-label','Jump within lesson');
 bar.querySelector('.breadcrumb').replaceWith(nav);
 for(const [node,label] of targets){
  const button=document.createElement('button');
  button.textContent=label;nav.append(button);
  button.onclick=()=>{
   node.setAttribute('tabindex','-1');
   node.focus({preventScroll:true});
   window.scrollTo({top:scrollY+node.getBoundingClientRect().top-bar.getBoundingClientRect().height-12,
    behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
 }
 let raf=0;
 function mark(){
  raf=0;
  const y=targets.map(([node])=>node.getBoundingClientRect().top);
  const top=Math.max(...y.filter(v=>v<=150));
  [...nav.children].forEach((button,i)=>{
   if(y[i]===top)button.setAttribute('aria-current','location');
   else button.removeAttribute('aria-current');
  });
 }
 const refresh=()=>{if(!raf)raf=requestAnimationFrame(mark)};
 window.addEventListener('scroll',refresh,{passive:true,signal});
 window.addEventListener('resize',refresh,{signal});
 signal.addEventListener('abort',()=>cancelAnimationFrame(raf),{once:true});
 refresh();
}

