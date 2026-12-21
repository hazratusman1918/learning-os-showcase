import {lessonHref,resumePosition} from './curriculum-model.mjs';
import {subjectCompletion} from './sidebar-path.mjs';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
// Line artwork adapted from the supplied portal and sprites.
const symbols={
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 check:'<path d="m5 12 5 5L20 7"/>',
 close:'<path d="M6 6 18 18M18 6 6 18"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 3v18l16-9Z"/>',
 save:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 again:'<path d="M2 10a9 9 0 1 1 2 8M2 4v6h6"/>',
 book:'<path d="M4 18V5q0-2 2-2h13v18H6a2 2 0 1 1 0-4h13M9 7h6"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>',
 starIcon:'<path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4-4.7-4.6 6.5-.9Z"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 world:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 pen:'<path d="m4 15 12-12 5 5-12 12-6 1zM13 6l5 5M15 21h6"/>',
 more:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 right:'<path d="m9 6 6 6-6 6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 code:'<path d="m6 7-5 5 5 5m12-10 5 5-5 5m-4-14-4 18"/>',
 projects:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M9 7V3h6v4M3 13h18M12 12v2"/>',
 settings:'<path d="M3 6h4m4 0h10M3 18h10m4 0h4"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="18" r="2"/>',
 theme:'<path d="M21 13A9 9 0 1 1 11 3a7.5 7.5 0 0 0 10 10Z"/>'
};
const icon=(id,n=19)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[id]}</svg>`;
const sprite=id=>`<img src="/quest/${id}.svg" alt="">`;

const learn=[['today','Today','grid'],['curriculum','Learning paths','map'],['curriculum/expeditions','Study plan','calendar'],['practice','Practice','code'],['review','Review','again']];
const work=[['projects','Projects','projects'],['atlas','Knowledge Atlas','compass'],['notebook','Notebook','book'],['insights','Insights','starIcon'],['settings','Data & settings','settings']];
const brand=`<a class="q-brand" href="#today">${sprite('peak')}<span>Learning <b>OS</b></span></a>`;
const close=`<button type="button" data-q-close aria-label="Close">${icon('close',22)}</button>`;

export function navigation({route,state,lessons,groups,context,tree}){
 const here=location.hash.startsWith('#curriculum/expeditions')?'curriculum/expeditions':route;
 const link=([id,name,art])=>`<a href="#${id}" ${id===here?'aria-current="page"':''}>${icon(art)}${name}${id==='review'?'<small data-q-due></small>':''}</a>`;
 const nav=`<nav class="q-nav" aria-label="Workspace"><span>Learning</span>${learn.map(link).join('')}<span>Workspace</span>${work.map(link).join('')}</nav>`;
 const sidebar=document.querySelector('#sidebar');
 const expanded=sidebar.querySelector('.q-tree')?.open??false;
 sidebar.innerHTML=brand+nav+`<details class="q-tree" ${expanded?'open':''}><summary>${icon('book')}Lesson index</summary>${context}${tree}</details>
 <footer>${icon('lock',16)} Local-first</footer>`;
 const bar=document.querySelector('#topbar');
 bar.innerHTML=`<div class="q-bar">${brand}<div class="breadcrumb"></div>
 <button id="search-open" aria-label="Search Learning OS" aria-keyshortcuts="/ Control+k Meta+k">${icon('search')}<span>Search lessons, projects and notes</span><kbd>/</kbd></button>
 <div class="top-actions"><div id="gw-timer" hidden><button type="button"></button><button type="button" aria-label="End timer" title="End timer" data-clear>×</button></div>
 <span id="save-status" role="status">Saved on this device</span>
 <button id="theme" aria-label="Toggle color theme" title="Toggle color theme">${icon('theme')}</button>
 <button class="q-points" aria-haspopup="dialog">${sprite('star')}<span></span></button>
 <button id="focus" aria-label="Toggle distraction-free mode">Focus</button></div></div>`;
 const dock=document.querySelector('#q-dock');
 dock.innerHTML=[learn[0],['curriculum','Paths','map'],learn[3],learn[4]].map(link).join('')+`<button aria-haspopup="dialog">${icon('more')}More</button>`;
 const dialog=document.querySelector('#q-dialog');
 if(dialog.open)dialog.close();
 function show(html){
  dialog.innerHTML=`<div class="q-modal-head"><span>Learning OS</span>${close}</div>${html}`;
  dialog.querySelector('[data-q-close]').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target.closest('a'))dialog.close()};
  dialog.showModal();
 }
 dock.querySelector('button').onclick=()=>show('<h2 id="q-title">More</h2>'+nav);
 const stats=()=>groups.map(g=>({...subjectCompletion(g,state),title:g.title}));
 const points=bar.querySelector('.q-points');
 const due=()=>lessons.filter(l=>state.reviews[l.id]?.due<=Date.now()).length;
 const count=()=>lessons.filter(l=>state.completed.includes(l.id)).length;
 function refresh(){
  const value=count(),reviews=due();
  points.querySelector('span').textContent=value+' / '+lessons.length;
  points.setAttribute('aria-label',`Progress, ${value} of ${lessons.length} study sessions complete`);
  points.title=points.getAttribute('aria-label');
  for(const el of document.querySelectorAll('[data-q-due]')){
   el.hidden=!reviews;el.textContent=reviews;el.setAttribute('aria-label',reviews+' due');
  }
 }
 dock.querySelector('button').addEventListener('click',refresh);
 points.onclick=()=>show(`<section class="q-stats">${sprite('tent')}<h2 id="q-title">Your progress</h2>
 <p>Completed study sessions by path</p>
 ${stats().map(g=>`<label>${esc(g.title)}<progress value="${g.completed}" max="${g.total}"></progress><span>${g.completed}/${g.total}</span></label>`).join('')}
 <p>${due()} reviews due · ${state.bookmarks.length} bookmarked</p>
 <a href="#insights">View evidence</a> <a class="button primary" href="#curriculum">Trail map</a></section>`);
 refresh();
 return refresh;
}

export function scene(desk=false){
 return `<div class="q-scene" aria-hidden="true"><div><img src="/quest/${desk?'study':'valley'}.png" fetchpriority="high" alt="">
 ${desk?'':'<i class="q-glow"></i><i class="q-sparks"></i><i class="q-embers"></i>'}</div></div>`;
}

function missions(pos,completed,resume){
 const {unit,lesson}=pos;
 const all=unit.lessons;
 const start=Math.max(0,Math.min(all.indexOf(lesson),all.length-4));
 const done=all.filter(l=>completed.has(l.id)).length;
 return `<section aria-labelledby="q-missions">
 <div class="q-line"><h2 id="q-missions">Unit missions</h2><span class="q-progress"><span aria-hidden="true">${all.map(l=>`<i class="${completed.has(l.id)?'filled':''}"></i>`).join('')}</span>${done}/${all.length} complete</span></div>
 <div class="q-cards">${all.slice(start,start+4).map((l,i)=>`<a class="q-card" href="${l.id===resume.lesson.id?esc(resume.href):lessonHref(l.id)}">
 <span class="q-art">${sprite(['slope','crystal','terminal','radio'][i])}${completed.has(l.id)?`<span aria-label="Session completed">${icon('check',18)}</span>`:''}</span>
 <span class="q-label">Lesson ${pad(start+i+1)}</span><strong>${esc(l.title)}</strong>
 <small>${l.minutes?icon('time',16)+' '+l.minutes+' min':''}${completed.has(l.id)?'<b>Completed</b>':''}</small></a>`).join('')}</div>
 <div class="q-coach">${sprite('tent')}<a href="#curriculum/trail/${lesson.id}">View all ${all.length} ${all.length===1?'mission':'missions'} on the trail ${icon('right',16)}</a></div></section>`;
}

export function camp({pos,resume,focus,expedition,completed,objective}){
 const {subject,unit,lesson}=pos;
 const name=expedition?.title||unit.title.replace(/^Unit \d+\s*[·:–-]\s*/i,'');
 const number=pad(subject.units.indexOf(unit)+1);
 const done=unit.lessons.every(l=>completed.has(l.id));
 const caption=expedition?.eyebrow||subject.title+' · Unit '+number;
 const description=expedition?.description||(done?'Unit complete. Revisit '+lesson.title+' or choose another mission.':resume.started?'Continue with '+lesson.title+'.':objective);
 return `<article class="q-hero continue-card">${scene()}<div class="q-words">
 <div class="q-flag">${sprite('flag')}${esc(caption)}</div>
 <h1 class="${name.length>36?'q-long':''}">${esc(name)}</h1><p>${esc(description)}</p>
 <div class="q-action"><a class="button primary" href="${esc(expedition?.href||resume.href)}" ${expedition?.start?'data-exp-start':''}>${icon('play',20)}${esc(expedition?.button||(resume.started?focus.action:'Start mission'))}</a>
 <span>${expedition?esc(expedition.chapter):lesson.minutes?icon('time',18)+' '+lesson.minutes+' min':''}</span></div>
 ${expedition?.footer?'<div class="q-footer">'+expedition.footer+'</div>':''}</div></article>
 ${missions(pos,completed,resume)}`;
}

export function practice({lessons,state}){
 const resume=resumePosition(lessons,state);
 if(!resume)return '<h1>Practice</h1><a href="#curriculum">Choose a path</a>';
 const l=resume.lesson;
 const rows=l.experience?.investigation?[['compass','Resume investigation',resume.href]]:[
 ['book','Worked example',lessonHref(l.id,'worked')],['code','Implementation',lessonHref(l.id,'implementation')],
 ...(!l.experience?.studio?[['pen','Mini checkpoint',lessonHref(l.id,'checkpoint')+'/challenge']]:[])];
 return `<div class="page-heading"><div class="eyebrow">Practice</div><h1>${esc(l.title)}</h1></div>
 <section class="panel q-rows">${rows.map(([art,title,href])=>`<a href="${esc(href)}">${icon(art)}${title}${icon('right')}</a>`).join('')}</section>
 <h2>Interactive labs</h2><div class="q-cards">${[['terminal','Python','Trace a loop','py-for-loops'],['crystal','NumPy','Explore arrays','arrays'],['slope','Models','Linear regression','sm-linear-investigation'],['pages','Data analysis','Explore a table','pd-tables']].map(([art,subject,title,id])=>{
 const item=lessons.find(l=>l.id===id);
 return item?`<a class="q-card" href="${lessonHref(item.id)}"><span class="q-art">${sprite(art)}</span><span class="q-label">${subject}</span><strong>${title}</strong></a>`:'';
 }).join('')}</div>`;
}

// Keep the one live form inside the lesson controller's query scope.
export function bindChallenge(root,signal){
 const quiz=root.querySelector('#quiz-form');
 if(!quiz)return;
 const prompt=quiz.previousElementSibling,feedback=quiz.nextElementSibling;
 const open=document.createElement('button'),dialog=document.createElement('dialog');
 open.type='button';open.className='q-open';open.textContent='Open challenge';open.setAttribute('aria-haspopup','dialog');
 dialog.className='q-challenge';dialog.setAttribute('aria-labelledby','q-question');
 dialog.innerHTML=`<div class="q-modal-head"><span>Mini checkpoint</span>${close}</div>`;
 prompt.id='q-question';
 prompt.before(open,dialog);
 const closeButton=dialog.querySelector('[data-q-close]');
 closeButton.onclick=()=>dialog.close();
 const bookmark=root.querySelector('#bookmark');
 const marker=document.createComment('Lesson bookmark');
 open.onclick=()=>{
  const top=scrollY;
  // Reuse the lesson bookmark and its persistence handler inside the modal.
  if(bookmark){
   bookmark.replaceWith(marker);
   closeButton.before(bookmark);
  }
  dialog.append(prompt,quiz,feedback);
  dialog.showModal();
  dialog.onclose=()=>{
   if(bookmark)marker.replaceWith(bookmark);
   dialog.after(prompt,quiz,feedback);
   if(!signal.aborted){open.focus({preventScroll:true});scrollTo(0,top)}
  };
 };
 signal.addEventListener('abort',()=>dialog.close(),{once:true});
 if(location.hash.endsWith('/checkpoint/challenge'))requestAnimationFrame(()=>{if(!signal.aborted)open.click()});
}
