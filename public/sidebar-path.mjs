/** Roots own subjects; canonical chapters own units; manifest order owns lessons. */
export function subjectGroups(curriculum, lessons) {
 const modules=new Map(curriculum.modules.map(m=>[m.id,m]));
 if(modules.size!==curriculum.modules.length)throw Error('Duplicate curriculum module');
 const roots=new Map();
 for(const module of modules.values()){
  let current=module;const seen=new Set();
  while(current.parent){if(seen.has(current.id))throw Error('Cyclic module parent');seen.add(current.id);current=modules.get(current.parent);if(!current)throw Error('Missing module parent');}
  roots.set(module.id,current.id);
 }
 const groups=curriculum.modules.filter(m=>!m.parent).map(m=>({id:m.id,title:m.subjectTitle||m.title,lessons:[],units:[]}));
 const byId=new Map(groups.map(g=>[g.id,g])),byLesson=new Map();
 for(const lesson of lessons){if(byLesson.has(lesson.id))throw Error('Duplicate lesson');byLesson.set(lesson.id,lesson);const group=byId.get(roots.get(lesson.module));if(!group)throw Error('Lesson has no subject: '+lesson.id);group.lessons.push(lesson);}
 const chapterIds=new Set(),assigned=new Set();
 for(const chapter of curriculum.chapters||[]){
  if(!/^[a-z0-9-]+$/.test(chapter.id)||chapterIds.has(chapter.id)||typeof chapter.title!=='string'||!chapter.title.trim())throw Error('Invalid or duplicate curriculum chapter');chapterIds.add(chapter.id);
  const direct=chapter.lessons,mods=chapter.modules;
  if((direct!==undefined)===(mods!==undefined)||!Array.isArray(direct||mods)||!(direct||mods).length)throw Error('Chapter needs either lessons or modules');
  if(new Set(direct||mods).size!==(direct||mods).length)throw Error('Duplicate chapter member');
  let subject=chapter.subjectId;
  if(mods){for(const id of mods)if(!modules.has(id))throw Error('Unknown chapter module');subject??=roots.get(mods[0]);if(mods.some(id=>roots.get(id)!==subject))throw Error('Chapter crosses subjects');}
  if(!byId.has(subject))throw Error('Unknown chapter subject');
  if(direct)for(const id of direct){const l=byLesson.get(id);if(!l)throw Error('Unknown chapter lesson: '+id);if(roots.get(l.module)!==subject)throw Error('Chapter crosses subjects');}
  const members=new Set(direct||lessons.filter(l=>mods.includes(l.module)).map(l=>l.id));
  const group=byId.get(subject),items=group.lessons.filter(l=>members.has(l.id));
  for(const lesson of items){if(assigned.has(lesson.id))throw Error('Lesson assigned to multiple units: '+lesson.id);assigned.add(lesson.id);}
  group.units.push({id:chapter.id,title:chapter.title,lessons:items});
 }
 for(const group of groups){
  if(!group.units.length&&group.lessons.length)group.units.push({id:group.id+'-lessons',title:'Lessons',lessons:group.lessons});
  else if(group.lessons.some(l=>!assigned.has(l.id)))throw Error('Subject has unassigned lessons: '+group.id);
  group.units=group.units.filter(u=>u.lessons.length);
  const ordered=group.units.flatMap(u=>u.lessons.map(l=>l.id));
  if(ordered.some((id,i)=>id!==group.lessons[i].id))throw Error('Unit order must preserve manifest lesson order: '+group.id);
 }
 return groups.filter(g=>g.lessons.length);
}
export function subjectCompletion(group,state){const completed=new Set(state.completed);return {completed:group.lessons.filter(l=>completed.has(l.id)).length,total:group.lessons.length};}
export function currentPosition(groups,current){
 for(const subject of groups){const unit=subject.units.find(u=>u.lessons.some(l=>l.id===current));if(unit){const index=subject.lessons.findIndex(l=>l.id===current),all=groups.flatMap(g=>g.lessons),global=all.findIndex(l=>l.id===current);return {subject,unit,lesson:subject.lessons[index],number:index+1,next:all[global+1]||null};}}
 return null;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count=(group,state)=>{const p=subjectCompletion(group,state);return `<small class="path-count" aria-label="${p.completed} of ${p.total} lessons completed" title="Study sessions completed; not mastery">${p.completed} / ${p.total}</small>`;};
export function currentContextHTML(groups,current){const p=currentPosition(groups,current);if(!p)return '';return `<section class="current-context" aria-labelledby="current-heading"><div class="navigator-label" id="current-heading">CURRENT</div><strong class="current-subject">${esc(p.subject.title)}</strong><span class="current-unit">${esc(p.unit.title)}</span><a class="current-lesson" href="#lesson/${encodeURIComponent(p.lesson.id)}/resume"><span class="current-number">${String(p.number).padStart(2,'0')}</span><span>${esc(p.lesson.title)}</span></a>${p.next?`<a class="current-next" href="#lesson/${encodeURIComponent(p.next.id)}" title="Next: ${esc(p.next.title)}" aria-label="Next lesson: ${esc(p.next.title)}">Next <span aria-hidden="true">→</span><span>${esc(p.next.title)}</span></a>`:'<span class="current-next">End of the current path</span>'}</section>`;}
export function pathHTML(groups,state,current){const p=currentPosition(groups,current);return `<div class="path-heading"><span class="navigator-label" id="path-heading">CURRENT PATH</span><span class="path-legend" title="Counts show completed study sessions, not mastery">Completed</span></div><nav class="subject-path" aria-labelledby="path-heading">${groups.map(g=>`<details class="subject-group ${g.id===p?.subject.id?'is-current':''}" data-subject="${esc(g.id)}" ${g.id===p?.subject.id?'open':''}><summary><span class="path-chevron" aria-hidden="true"></span><strong>${esc(g.title)}</strong>${count(g,state)}</summary><div class="subject-units">${g.units.map(u=>`<details class="unit-group ${u.id===p?.unit.id?'is-current':''}" data-unit="${esc(u.id)}" ${u.id===p?.unit.id?'open':''}><summary><span class="path-chevron" aria-hidden="true"></span><strong>${esc(u.title)}</strong>${count(u,state)}</summary><ol>${u.lessons.map(l=>{const done=state.completed.includes(l.id),active=l.id===current;return `<li><a href="#lesson/${encodeURIComponent(l.id)}" data-path-lesson="${esc(l.id)}" ${active?'aria-current="page" class="selected"':''}><span class="path-status" aria-label="${active?'Current lesson'+(done?', completed':''):done?'Completed':'Available'}">${active?'●':done?'✓':'○'}</span><span class="path-number" aria-hidden="true">${String(g.lessons.indexOf(l)+1).padStart(2,'0')}</span><span class="path-title">${esc(l.title)}</span></a></li>`;}).join('')}</ol></details>`).join('')}</div></details>`).join('')}</nav>`;}
/** Expansion and scroll are browser-local UI preferences, never learner state. */
export function createPathNavigation(storage){
 const key='usman-sidebar-navigation-v2';let prefs={subjects:{},units:{}};
 const booleans=value=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).filter(([id,v])=>/^[a-z0-9-]+$/.test(id)&&typeof v==='boolean')):{};
 try{const value=JSON.parse(storage?.getItem(key)||'null');prefs=value?{subjects:booleans(value.subjects),units:booleans(value.units)}:{subjects:booleans(JSON.parse(storage?.getItem('usman-sidebar-subjects-v1')||'{}')),units:{}};}catch{}
 let previous=null,scroll=0,revealPending=false,cleanup=()=>{};
 const persist=()=>{try{storage?.setItem(key,JSON.stringify(prefs));}catch{}};
 return {bind(root,groups,current,state){
  cleanup();const pane=root.querySelector('.subject-path'),position=currentPosition(groups,current),changed=current!==previous;previous=current;if(changed)revealPending=true;const abort=new AbortController(),on=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal:abort.signal});
  const reveal=()=>{if(!pane.isConnected)return;const link=pane.querySelector('[aria-current=page]');if(!link||!link.getClientRects().length)return;const a=link.getBoundingClientRect(),b=pane.getBoundingClientRect();if(a.top<b.top+4||a.bottom>b.bottom-4)pane.scrollTop+=a.top-b.top-(pane.clientHeight-a.height)/2;scroll=pane.scrollTop;};
  for(const branch of pane.querySelectorAll('.subject-group,.unit-group')){
   const subject=branch.hasAttribute('data-subject'),id=subject?branch.dataset.subject:branch.dataset.unit,kind=subject?'subjects':'units',active=id===(subject?position?.subject.id:position?.unit.id);let desired=(changed&&active)||prefs[kind][id]===true;branch.open=desired;
   // Reveal once on route entry; manual preferences own all subsequent renders.
   if(changed&&active)prefs[kind][id]=true;
   const summary=branch.querySelector(':scope>summary');
   const sync=()=>summary.setAttribute('aria-expanded',String(branch.open));sync();
   // Record intent immediately; native toggle events can coalesce during fast clicks.
   on(summary,'click',event=>{event.preventDefault();revealPending=false;branch.open=!branch.open;desired=branch.open;prefs[kind][id]=desired;sync();persist();});
   on(branch,'toggle',()=>{sync();if(branch.open===desired)return;desired=branch.open;prefs[kind][id]=desired;persist();});
  }
  let completionKey=JSON.stringify(state.completed);
  const refresh=()=>{const next=JSON.stringify(state.completed);if(next===completionKey||!pane.isConnected)return;completionKey=next;
   for(const subject of groups)for(const group of [subject,...subject.units]){const selector=group===subject?'data-subject':'data-unit',section=pane.querySelector(`[${selector}="${group.id}"]`),p=subjectCompletion(group,state),count=section?.querySelector(':scope>summary .path-count');if(count){count.textContent=`${p.completed} / ${p.total}`;count.setAttribute('aria-label',`${p.completed} of ${p.total} lessons completed`);}}
   for(const link of pane.querySelectorAll('[data-path-lesson]')){const id=link.dataset.pathLesson,active=id===current,done=state.completed.includes(id),icon=link.querySelector('.path-status');icon.textContent=active?'●':done?'✓':'○';icon.setAttribute('aria-label',active?'Current lesson'+(done?', completed':''):done?'Completed':'Available');}
  };
  on(document,'learning-save',refresh);on(pane,'scroll',()=>{scroll=pane.scrollTop;},{passive:true});pane.scrollTop=changed?0:scroll;
  on(pane,'keydown',event=>{if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;const target=event.target.closest('summary,a');if(!target)return;
   const items=[...pane.querySelectorAll('summary,a')].filter(n=>n.getClientRects().length),index=items.indexOf(target);let dest;
   if(event.key==='ArrowDown')dest=items[index+1];if(event.key==='ArrowUp')dest=items[index-1];if(event.key==='Home')dest=items[0];if(event.key==='End')dest=items.at(-1);
   if(event.key==='ArrowRight'&&target.tagName==='SUMMARY'){const branch=target.parentElement;if(!branch.open)branch.querySelector(':scope>summary').click();else dest=items[index+1];}
   if(event.key==='ArrowLeft'){const branch=target.closest('details');if(target.tagName==='SUMMARY'&&branch.open)branch.querySelector(':scope>summary').click();else dest=target.tagName==='A'?branch.querySelector(':scope>summary'):branch.parentElement.closest('details')?.querySelector(':scope>summary')||branch.querySelector(':scope>summary');}
   if(dest||['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();dest?.focus();}
  });
  persist();
  // Destination reveal only: manual toggles, resize and saves never move the tree.
  let frame=0;if(revealPending)frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{if(revealPending)reveal();revealPending=false;});});
  cleanup=()=>{abort.abort();cancelAnimationFrame(frame);};
 }};
}

/** Consistent local stroke icons; no fonts or network dependency. */
export function workspaceIcon(id){const paths={atlas:'<path d="M2 4l5-2 6 2 5-2v14l-5 2-6-2-5 2zM7 2v14m6-12v14"/>',today:'<circle cx="10" cy="10" r="7"/><path d="M10 6v4l3 2"/>',curriculum:'<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M3 8h14M8 8v9"/>',review:'<path d="M4 6a7 7 0 1 1-1 7M4 2v5h5"/>',projects:'<rect x="3" y="6" width="14" height="11" rx="2"/><path d="M7 6V3h6v3M3 11h14"/>',notebook:'<path d="M5 3h11v14H5zM3 6h4M3 10h4M3 14h4M10 7h3M10 10h3"/>',insights:'<path d="M3 3v14h14M7 13V9M11 13V5M15 13V7"/>'};return '<svg viewBox="0 0 20 20" aria-hidden="true">'+(paths[id]||'')+'</svg>';}
