import {drag,esc,icon,tile,num,short} from './scene.mjs';
import {labs} from './models.mjs';

export function atlas({main,groups,lessons,current,concepts,id,unit,node,status,completed,locate,signal,embedded=false}){
 const subject=groups.find(s=>s.id===id),chapter=subject?.units.find(u=>u.id===unit);
 const items=chapter?.lessons||subject?.units||groups;
 const index=groups.indexOf(subject),path='#atlas'+(subject?'/'+id:'')+(chapter?'/'+unit:'');
 const href=l=>{const p=locate(l.id);return '#atlas/'+p.subject.id+'/'+p.unit.id+'/'+l.id};
 const contains=(item,lesson)=>item?.lessons?item.lessons.includes(lesson):item===lesson;
 const here=items.find(a=>contains(a,current?.lesson));
 let selected=items.find(a=>a.id===node)||here||items[0];
 const title=chapter?short(chapter.title):subject?.title||'Knowledge Atlas';
 const level=chapter?'Lesson':subject?'Unit':'Subject';
 const rows=Math.ceil(items.length/(items.length>9?4:3));
 const cols=Math.ceil(items.length/rows);
 main.className='atlas';
 main.innerHTML=`<div class="atlasTop"><div>
 <nav class="crumb" aria-label="Atlas level"><a href="#atlas">Atlas</a>${subject?` / <a href="#atlas/${id}">${esc(subject.title)}</a>`:' / All subjects'}${chapter?' / Unit '+num(subject.units.indexOf(chapter)+1):''}</nav>
 <h1>${esc(title)}</h1></div>
 <div class="search">${icon('search')}<input type="search" aria-label="Search lessons or concepts" placeholder="Find a lesson or concept"><div class="results" hidden></div></div></div>
 <div class="atlasGrid"><section class="map sheet">
 <div class="bar"><div class="seg"><button id="space" aria-pressed="true">${icon('atlas')} Map</button><button id="list" aria-pressed="false">${icon('list')} List</button></div>
 <span>${items.length} ${level.toLowerCase()}${items.length===1?'':'s'}${chapter?'':' · '+(subject?.lessons.length??lessons.length)+' lessons'}</span></div>
 <div class="stage blueprint" tabindex="0" aria-label="Drag to pan, scroll to zoom or use arrow and plus or minus keys">
 <div class="world"><svg class="edges" aria-hidden="true"></svg>${items.map((a,i)=>{
 const n=a.lessons?.length,p=index<0?i:index;
 return `<button class="node" data-index="${i}" aria-pressed="${a===selected}">
 ${tile(p,n?Math.min(6,Math.ceil(n/3)):1,subject?num(i+1):undefined)}
 <b>${esc(short(a.title))}</b>
 <small>${a===here?'<span class="dot">Current</span> · ':''}${n?n+' lesson'+(n===1?'':'s'):esc(status(a).status)}</small></button>`;
 }).join('')}</div></div>
 <div class="mapFoot"><span>${chapter?'Arrows show prerequisites within this unit':'Each layer represents up to 3 lessons · Stacks capped at 6'}</span>
 <div class="tools"><button id="minus" aria-label="Zoom out">−</button><output>100%</output><button id="plus" aria-label="Zoom in">+</button><button id="fit" aria-label="Fit map">${icon('fit')}</button></div></div></section>
 <aside class="inspect sheet" aria-label="Selection"></aside></div>`;
 const $=selector=>main.querySelector(selector),world=$('.world'),stage=$('.stage'),nodes=[...world.querySelectorAll('button')];
 world.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;
 world.style.gridTemplateRows=`repeat(${rows},minmax(0,1fr))`;
 function inspect(){
  const a=selected,n=items.indexOf(a),children=a.units||a.lessons;
  const related=!children&&lessons.filter(l=>l!==a&&concepts.get(l.id).some(c=>concepts.get(a.id).includes(c)));
  const refs=arr=>arr.map(l=>`<a href="${href(l)}">${esc(l.title)} ↗</a>`).join('');
  const evidence=children?null:status(a);
  $('.inspect').innerHTML=`<div class="split"><span class="eyebrow">${level} / ${num(n+1)}</span>${a===here?'<span class="dot">Current path</span>':''}</div>
   <h2>${esc(a.title)}</h2>
   ${children?`<p>${a.units?a.units.length+' unit'+(a.units.length===1?'':'s')+' · ':''}${a.lessons.length} lesson${a.lessons.length===1?'':'s'} · ${a.lessons.reduce((s,l)=>s+l.minutes,0)} min</p>
   <a class="primary" href="${path}/${a.id}">Explore ${level.toLowerCase()} →</a>
   <div class="counts">${['demonstrated','retained'].map(key=>`<div><strong>${a.lessons.filter(l=>status(l).status===key).length}</strong>${key}</div>`).join('')}</div>
   <h3>${a.units?'Units':'Lessons'}</h3>
   <nav class="contents">${children.map((b,i)=>`<a href="${path}/${a.id}/${b.id}"><small>${num(i+1)}</small>${esc(short(b.title))}</a>`).join('')}</nav>`:
   `<p>${esc(a.experience.takeaway)}</p>
   ${embedded?`<a class="primary" href="#lesson/${a.id}">${a.review?.transfer?'Open lesson & 3D lab':'Open lesson'} →</a>`:`<a class="primary" href="#study/${a.id}">Study lesson →</a>
   ${labs[a.id]?`<a class="secondary" href="#lab/${a.id}">Open laboratory</a>`:''}
   <a href="/#lesson/${a.id}">Full lesson ↗</a>`}
   <h3>Evidence · ${esc(evidence.status)}</h3>
   <p>${evidence.competencies.filter(c=>c.met).length} of ${evidence.competencies.length} criteria met · ${completed.has(a.id)?'Session complete':'Session incomplete'}</p>
   <h3>Prerequisites</h3>${refs(a.prerequisites.map(id=>lessons.find(l=>l.id===id)))||'None listed'}
   <h3>Concepts</h3><p>${esc(concepts.get(a.id).join(' · '))}</p>
   ${related.length?'<h3>Shared concept tags</h3>'+refs(related):''}`}`;
  $('.inspect').scrollTop=0;
 }
 nodes.forEach((button,i)=>button.onclick=()=>{
  selected=items[i];nodes.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
  inspect();
  if(chapter){history.replaceState(null,'',href(selected));if(embedded)return;document.querySelector('.modes a').href='#study/'+selected.id;
   document.querySelector('.modes a:nth-child(2)').href='#lab/'+(labs[selected.id]?selected.id:Object.keys(labs)[0]);}
 });
 inspect();
 const input=$('input'),results=$('.results');
 input.oninput=()=>{
  const term=input.value.trim().toLowerCase();
  results.hidden=!term;
  const matches=lessons.filter(l=>[l.title,...concepts.get(l.id)].join(' ').toLowerCase().includes(term));
  results.innerHTML=matches.map(l=>`<a href="${href(l)}">${esc(l.title)}<small>${esc(locate(l.id).subject.title)}</small></a>`).join('')||'No matching lessons';
 };
 $('.search').onkeydown=e=>{
  if(e.key==='Escape'){results.hidden=true;input.focus()}
  if(e.key==='Enter'&&e.target===input&&!results.hidden)results.querySelector('a')?.click();
 };
 $('.search').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))results.hidden=true};
 input.onfocus=input.oninput;
 let x=0,y=0,z=1,list=false;
 function draw(){
  const maxX=world.offsetWidth*z/2,maxY=world.offsetHeight*z/2;
  x=Math.max(-maxX,Math.min(x,maxX));y=Math.max(-maxY,Math.min(y,maxY));
  world.style.transform=`translate(${x}px,${y}px) scale(${z})`;
  $('output').textContent=Math.round(z*100)+'%';
 }
 function fit(){stage.scrollTo(0,0);z=1;x=0;y=0;draw()}
 function zoom(delta){z=Math.min(2.5,Math.max(.55,z+delta));draw()}
 $('#minus').onclick=()=>zoom(-.15);$('#plus').onclick=()=>zoom(.15);$('#fit').onclick=fit;
 stage.onwheel=e=>{if(!list&&!e.ctrlKey){e.preventDefault();zoom(-Math.sign(e.deltaY)*.1)}};
 stage.onkeydown=e=>{
  if(list)return;
  const d={ArrowLeft:[35,0],ArrowRight:[-35,0],ArrowUp:[0,35],ArrowDown:[0,-35]}[e.key];
  if(d){x+=d[0];y+=d[1];draw()}else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?-.15:.15);else if(e.key==='0')fit();else return;
  e.preventDefault();
 };
 drag(stage,signal,(dx,dy)=>{if(!list){x+=dx;y+=dy;draw()}});
 function edges(){
  if(!chapter||list)return;
  $('.edges').innerHTML='<defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path fill="var(--muted)" d="M0 0 8 4 0 8Z"/></marker></defs>'+
  items.flatMap((l,i)=>l.prerequisites.map(p=>{
   const j=items.findIndex(a=>a.id===p);
   if(j<0)return '';
   const center=b=>{const t=b.querySelector('.tile'),r=t.getBoundingClientRect(),p=b.getBoundingClientRect();return [b.offsetLeft+b.offsetWidth/2,b.offsetTop+(r.top-p.top+r.height*.38)*b.offsetHeight/p.height]};
   const [a,b]=center(nodes[j]),[c,d]=center(nodes[i]);
   const path=Math.floor(j/cols)===Math.floor(i/cols)?`M${a+46} ${b}L${c-46} ${d}`:`M${a+46} ${b}H${world.clientWidth-6}V${(nodes[i].offsetTop+nodes[j].offsetTop+nodes[j].offsetHeight)/2}H6V${d}H${c-46}`;
   return `<path d="${path}" marker-end="url(#arrow)"/>`;
  })).join('');
 }
 const observer=new ResizeObserver(edges);observer.observe(world);
 signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
 for(const key of ['space','list'])$('#'+key).onclick=()=>{
  list=key==='list';stage.classList.toggle('flat',list);fit();
  $('#list').setAttribute('aria-pressed',list);$('#space').setAttribute('aria-pressed',!list);
  $('.mapFoot').hidden=list;
 };
}
