import {scene} from './quest.mjs';
import {compatible,progress,plan,enroll,recommendation,selectActivity,pin,finish,href,localDate} from './expedition-model.mjs';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function expeditionHTML({state,def,lessons,error}){
  if(!def)return `<h1>Foundation Expedition</h1><p>${esc(error||'The local Expedition definition is unavailable.')}</p>${state.expeditions?'<button id="exp-pause">'+(state.expeditions.status==='active'?'Pause Expedition':'Resume Expedition')+'</button>':''}<a href="#curriculum">Back to curriculum</a>`;
  const e=state.expeditions,ok=!e||compatible(e,def),rows=progress(state,def,lessons),p=e||{startDate:localDate(),days:[1,2,3,4,5],minutes:90,reviews:true};
  const counts=rows.reduce((v,r)=>[v[0]+Number(r.studied),v[1]+Number(!r.studied&&r.skill?.demonstrated),v[2]+Number(r.skill?.demonstrated),v[3]+Number(r.skill?.retained)],[0,0,0,0]);
  return `<a href="#curriculum">← Curriculum</a><div class="q-hero q-desk">${scene(true)}<div class="q-words"><div class="q-flag"><img src="/quest/pages.svg" alt="">Optional study plan</div><h1>${esc(def.title)}</h1><p>${esc(def.description)}</p></div></div>
    <div class="q-quick">${[['watch','Studied',counts[0]],['paper','Satisfied by evidence',counts[1]],['pen','Demonstrated',counts[2]],['star','Retained',counts[3]]].map(([art,label,n])=>`<span><img src="/quest/${art}.svg" alt="">${label}<b>${n}/5</b></span>`).join('')}</div>
    <p class="muted">Study markers have no recorded date or version. Competency labels use current contracts. One study activity per chosen day; lessons may need more than one session.</p>
    ${e?`<div class="expedition-controls"><b>${e.status==='paused'?'Paused':'Enrolled'} · revision ${e.revision}</b><button id="exp-pause">${e.status==='paused'?'Resume Expedition':'Pause Expedition'}</button>${e.session?'<button id="exp-finish">End activity</button><button id="exp-new-session">New planning session</button>':''}</div>`:''}
    ${!ok?'<p role="alert">Your saved revision is unavailable. Enrollment data is preserved. Pause the Expedition to use ordinary continuation.</p>':`<form id="exp-plan" class="panel expedition-form"><h2>${e?'Adjust your plan':'Choose your study rhythm'}</h2><div class="expedition-fields"><label>Start / catch-up from<input id="exp-start" type="date" required value="${esc(e?localDate():p.startDate)}"></label><label>Minutes available per session<input id="exp-minutes" type="number" min="0" max="240" required value="${p.minutes}"></label></div><fieldset><legend>Study days</legend>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<label><input type="checkbox" name="exp-day" value="${i}" ${p.days.includes(i)?'checked':''}> ${d}</label>`).join('')}</fieldset><label><input id="exp-reviews" type="checkbox" ${p.reviews?'checked':''}> Suggest one due review before planned learning</label><p class="muted">Minutes are your stated budget, not tracked time. Rescheduling changes unfinished activity dates only. It ends the pinned activity after you apply the preview.</p><button type="submit">Preview ${e?'changes':'enrollment'}</button><div id="exp-preview" aria-live="polite"></div><button id="exp-apply" type="button" hidden>${e?'Apply changes':'Enroll in Foundation pilot'}</button></form>`}
    <section aria-label="Foundation activities">${rows.map(r=>`<article class="panel expedition-row"><div><h2>${esc(r.lesson?.title||r.lessonId)}</h2><p>${r.studied?'Previously studied':r.skill?.demonstrated?'Study activity satisfied by existing competency evidence':'Study activity unfinished'} · ${r.skill?.retained?'Retained':r.skill?.demonstrated?'Demonstrated':'Independent competency requirements remain'}</p>${e&&e.contentVersions[r.lessonId]!==r.lesson?.version?'<p role="status">Content version changed since enrollment. Historical work is preserved; current competency requirements are evaluated separately.</p>':''}<p class="muted">${!r.lesson?'Content unavailable':r.prerequisiteGaps.length?'Suggested prerequisites: '+esc(r.prerequisiteGaps.map(id=>lessons.find(l=>l.id===id)?.title||id).join(', ')):'Ready to study'}</p><small>${e?.schedule[r.id]?'Planned: '+esc(e.schedule[r.id]):'No date needed until enrolled or scheduled'}${e?.deferred[r.id]?' · Deferred through '+esc(e.deferred[r.id]):''}</small></div>${e&&ok?`<div class="expedition-controls"><button data-exp-select="${r.lessonId}">Choose activity</button><button data-exp-defer="${r.id}">${e.deferred[r.id]>=localDate()?'Undo deferral':'Defer today'}</button></div>`:`<a href="#lesson/${r.lessonId}">Open lesson</a>`}</article>`).join('')}</section><p id="exp-feedback" role="status"></p>`;
}
export function continuation(state,def,lessons){
  if(!state.expeditions||state.expeditions.status!=='active')return null;
  const n=def?recommendation(state,def,lessons):{kind:'none',reason:'Expedition content is unavailable. Your saved plan is preserved.'};
  const lesson=lessons.find(l=>l.id===n.lessonId);
  return {eyebrow:n.pinned?'YOUR SELECTED ACTIVITY':'FOUNDATION EXPEDITION',chapter:n.kind==='none'?'At your pace':`${n.kind==='review'?'Review':'Study'} · ${n.minutes} minutes available${n.pinned?' · selected '+state.expeditions.session.date:''}`,title:lesson?.title||'Your next study window',description:n.reason,href:n.kind==='none'?'#curriculum/expeditions':href(n),button:n.kind==='none'?'View Expedition':n.kind==='review'?'Continue review':'Continue learning',start:n.kind!=='none',review:n.kind==='review',footer:`<a href="#curriculum/expeditions">View Expedition / adjust plan</a>${n.pinned?' <button id="exp-finish">End activity</button>':''}`};
}
export function bindExpedition({root,state,def,lessons,save,render,navigate}){
  const e=state.expeditions;
  const feedback=message=>{const node=root.querySelector('#exp-feedback')||root.querySelector('#exp-preview');if(node)node.textContent=message;};
  const action=(selector,fn)=>root.querySelectorAll(selector).forEach(el=>el.onclick=async event=>{event.preventDefault();try{await fn(el);}catch(error){feedback(error.message);}});
  action('#exp-pause',async()=>{e.status=e.status==='active'?'paused':'active';if(await save())render();});
  action('#exp-finish',async()=>{finish(state);if(await save())render();});
  action('#exp-new-session',async()=>{e.session={date:localDate(),minutes:e.minutes,reviewHandled:false,selection:null};if(await save())render();});
  action('[data-exp-start]',async()=>{const n=recommendation(state,def,lessons);if(!n?.pinned)pin(state,n);if(await save())navigate(href(n));});
  action('[data-exp-select]',async el=>{if(!e.minutes)throw Error('Set a positive session budget before choosing an activity.');e.status='active';pin(state,selectActivity(state,def,lessons,el.dataset.expSelect));if(await save())navigate(href(e.session.selection));});
  action('[data-exp-defer]',async el=>{const id=el.dataset.expDefer;if(e.deferred[id]>=localDate())delete e.deferred[id];else e.deferred[id]=localDate();if(e.session?.selection?.lessonId===id)finish(state);if(await save())render();});
  const form=root.querySelector('#exp-plan');if(!form)return;
  let pending=null;const apply=root.querySelector('#exp-apply'),preview=root.querySelector('#exp-preview');
  form.oninput=()=>{pending=null;apply.hidden=true;preview.textContent='Preview the updated choices before applying.';};
  form.onsubmit=event=>{event.preventDefault();try{
    const preferences={startDate:root.querySelector('#exp-start').value,minutes:Number(root.querySelector('#exp-minutes').value),days:[...form.querySelectorAll('[name=exp-day]:checked')].map(n=>Number(n.value)),reviews:root.querySelector('#exp-reviews').checked};
    const candidate=enroll(state,def,lessons,preferences);
    pending=e?{...e,...preferences,schedule:candidate.schedule,session:null}:candidate;
    const rows=progress(state,def,lessons);
    preview.textContent=rows.map(r=>`${r.lesson.title}: ${r.satisfied?'existing study or competency recognized; date preserved':`${e?.schedule[r.id]||'unscheduled'} → ${candidate.schedule[r.id]}`}`).join('\n')+'\nNo evidence or review dates will change.';
    apply.hidden=false;
  }catch(error){pending=null;apply.hidden=true;preview.textContent=error.message;}};
  apply.onclick=async()=>{if(!pending)return;state.expeditions=pending;if(await save())render();};
}
