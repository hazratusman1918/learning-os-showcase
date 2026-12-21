import {subjectGroups,currentPosition} from '../sidebar-path.mjs';
import {createContentLoader} from '../content-loader.mjs';
import {competencyStatus} from '../competencies.mjs';
import {prepareEvidence} from '../evidence-index.mjs';
import {labs} from './models.mjs';
import {esc,icon,tile,num} from './scene.mjs';
import {atlas} from './atlas.mjs';
import {laboratory} from './lab.mjs';
import {study} from './practice.mjs';

const root=document.querySelector('#studio'),firstLab=Object.keys(labs)[0];
let lifecycle,context,theme,focusId,lastLab=firstLab;
const drafts=new Map(),progress=new Map();
async function get(path){
 const response=await fetch(path,{headers:path==='/api/state'?{'x-learning-token':document.querySelector('meta[name=learning-token]').content}:{}});
 if(!response.ok)throw Error('Cannot read '+path+' ('+response.status+')');
 return response.json();
}
function failure(error){
 const p=document.createElement('p');
 p.textContent=error.message;
 root.innerHTML='<section><h1>Workspace unavailable</h1><a href="">Retry</a> · <a href="/">Learning OS</a></section>';
 root.firstChild.prepend(p);
}
function rail({groups,pos,mode}){
 const {subject,unit,lesson}=pos;
 const select=(items,selected,label)=>`<label class="pathPicker"><span class="eyebrow">${label} <b>⌄</b></span><strong>${esc(selected.title)}</strong><select aria-label="${label}">${items.map(item=>`<option value="${item.lessons[0].id}" ${item===selected?'selected':''}>${esc(item.title)}</option>`).join('')}</select></label>`;
 return `<aside class="rail">
 <div class="eyebrow">Current path</div>
 <div class="subject">${tile(groups.indexOf(subject),3)}${select(groups,subject,'Subject')}</div>${select(subject.units,unit,'Unit')}
 
 <div class="eyebrow split">Lessons <span>${num(unit.lessons.length)}</span></div>
 <nav class="lessons" aria-label="Unit lessons">${unit.lessons.map((l,i)=>`<a href="#study/${l.id}" ${l===lesson?'aria-current="step"':''}><span>${num(i+1)}</span>${esc(l.title)}</a>`).join('')}</nav>
 <a class="browse" href="#atlas/${subject.id}/${unit.id}/${lesson.id}">${icon('atlas')} Explore this unit</a>
 </aside>`;
}
function render(){
 lifecycle?.abort();
 lifecycle=new AbortController();
 const {signal}=lifecycle;
 const {groups,current}=context;
 const [route,id,unit,node]=location.hash.slice(1).split('/');
 const mode=['study','lab'].includes(route)?route:'atlas';
 const locate=id=>currentPosition(groups,id);
 if(mode==='lab')lastLab=Object.hasOwn(labs,id)?id:lastLab;
 const pos=mode==='lab'?locate(lastLab):locate(mode==='study'?id:node)||locate(focusId)||current;
 if(mode!=='atlas'||locate(node))focusId=pos.lesson.id;
 const {lesson,subject}=pos;
 const labTarget=Object.hasOwn(labs,lesson.id)?lesson.id:lastLab;
 const links=[['study','Study',lesson.id],['lab','Laboratory',labTarget],['atlas','Atlas',mode==='atlas'?'':subject.id+'/'+pos.unit.id+'/'+lesson.id]];
 root.innerHTML=`<header><a class="brand" href="#atlas">${icon('logo')}<b>USMAN</b><span>Learning OS</span></a>
 <nav class="modes" aria-label="Workspace modes">${links.map(([key,label,target])=>`<a href="#${key}/${target}" ${mode===key?'aria-current="page"':''}>${icon(key)}${label}</a>`).join('')}</nav>
 <div class="actions"><span class="tag">Preview</span><button id="theme" aria-label="Switch color theme">${icon('theme')}</button><a href="/" title="Return to Learning OS">Exit ${icon('exit')}</a></div></header>
 <div class="body">${mode==='atlas'?'':rail({groups,pos,mode})}<main tabindex="-1"></main></div>`;
 root.querySelector('#theme').onclick=()=>document.documentElement.dataset.theme=theme=theme==='dark'?'light':'dark';
 for(const select of root.querySelectorAll('.rail select'))select.onchange=()=>location.hash='study/'+select.value;
 root.querySelector('[aria-current=step]')?.scrollIntoView({block:'nearest'});
 const main=root.querySelector('main');
 const args={...context,signal,main,pos,id,unit,node,drafts,progress,locate};
 document.title=(mode==='atlas'?'Knowledge Atlas':lesson.title)+' · Immersion';
 Promise.resolve().then(()=>mode==='atlas'?atlas(args):mode==='lab'?laboratory(args):study(args))
 .catch(e=>{if(!signal.aborted)failure(e)});
 main.focus({preventScroll:true});
}
try{
 const [curriculum,lessons,manifest,state]=await Promise.all(['/content/curriculum.json','/content/catalogue.json','/content/lesson-manifest.json','/api/state'].map(get));
 const groups=subjectGroups(curriculum,lessons),loader=createContentLoader(lessons);
 const current=currentPosition(groups,state.lastLesson);
 prepareEvidence(state);
 const status=l=>competencyStatus(state,l.id);
 const concepts=new Map(manifest.lessons.map(l=>[l.id,l.concepts]));
 context={groups,loader,lessons,status,concepts,current,completed:new Set(state.completed)};
 focusId=current?.lesson.id||groups[0].lessons[0].id;
 document.documentElement.dataset.theme=theme=state.theme==='light'?'light':'dark';
 window.addEventListener('hashchange',render);
 render();
}catch(e){failure(e)}
