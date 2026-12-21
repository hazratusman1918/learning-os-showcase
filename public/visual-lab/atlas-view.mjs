import {atlas} from '../immersion/atlas.mjs';
import {subjectGroups,currentPosition} from '../sidebar-path.mjs';
import {competencyStatus} from '../competencies.mjs';

export async function openAtlas({host,state,lessons,curriculum,signal}){
 const response=await fetch('/content/lesson-manifest.json',{signal});
 if(!response.ok)throw Error('Atlas metadata unavailable');
 const manifest=await response.json();
 if(signal.aborted||!host.isConnected)return;
 const groups=subjectGroups(curriculum,lessons);
 const locate=id=>currentPosition(groups,id);
 const current=locate(state.lastLesson);
 const [,subject,chapter,node]=location.hash.split('/');
 const group=groups.find(g=>g.id===subject),unit=group?.units.find(u=>u.id===chapter);
 const concepts=new Map(manifest.lessons.map(l=>[l.id,l.concepts||[]]));
 atlas({main:host,groups,lessons,current,concepts,id:group?.id,unit:unit?.id,node,
  status:l=>competencyStatus(state,l.id,Date.now(),l.contract),completed:new Set(state.completed),locate,signal,embedded:true});
 const world=host.querySelector('.world');
 world.dataset.size=String(world.querySelectorAll('.node').length);
 host.querySelector('.stage').style.setProperty('--map-rows',world.style.gridTemplateRows.match(/repeat\((\d+)/)?.[1]||3);
 if(current){
  const resume=document.createElement('a');
  resume.textContent='Find my lesson ↗';
  resume.href='#atlas/'+current.subject.id+'/'+current.unit.id+'/'+current.lesson.id;
  host.querySelector('.crumb').append(' · ',resume);
 }
}
