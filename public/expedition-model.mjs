import {competencyStatus} from './competencies.mjs';
import {nextAction} from './lesson-learning.mjs';
import {validateExpeditionState,validDate} from './expedition-state.mjs';

export function localDate(now=Date.now()){const d=new Date(now);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
const dayOf=date=>new Date(date+'T12:00:00').getDay();
const following=date=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+1);return localDate(d);};
export function validateDefinition(def,lessons){
  if(!def||def.schemaVersion!==1||def.id!=='foundation-pilot'||def.revision!==1||typeof def.title!=='string'||!Array.isArray(def.activities)||def.activities.length!==5)throw Error('Unsupported Expedition definition');
  const expected=['objects','functions','arrays','indexing','masks'];
  if(def.activities.some((a,i)=>a.id!==expected[i]||a.lessonId!==expected[i]))throw Error('Invalid pilot references');
  const byId=new Map(lessons.map(l=>[l.id,l])),visiting=new Set(),seen=new Set();
  function visit(id){if(visiting.has(id))throw Error('Cyclic Expedition prerequisite');if(seen.has(id))return;const l=byId.get(id);if(!l?.contract)throw Error('Missing Expedition content: '+id);visiting.add(id);l.prerequisites.forEach(visit);visiting.delete(id);seen.add(id);}
  expected.forEach(visit);return def;
}
export function compatible(enrollment,def){return enrollment?.definitionId===def?.id&&enrollment.revision===def?.revision;}
export function progress(state,def,lessons,now=Date.now()){
  return def.activities.map(a=>{const lesson=lessons.find(l=>l.id===a.lessonId),skill=lesson?.contract?competencyStatus(state,lesson.id,now,lesson.contract):null,studied=state.completed.includes(a.lessonId);const prerequisiteGaps=(lesson?.prerequisites||[]).filter(id=>{const l=lessons.find(x=>x.id===id);return !l?.contract||!competencyStatus(state,id,now,l.contract).demonstrated;});return {...a,lesson,skill,studied,prerequisiteGaps,satisfied:studied||!!skill?.demonstrated};});
}
export function plan(state,def,lessons,preferences,now=Date.now()){
  if(!validDate(preferences.startDate)||!preferences.days?.length||preferences.days.some(d=>!Number.isInteger(d)||d<0||d>6))throw Error('Choose a valid start date and at least one study day.');
  const schedule={...(state.expeditions?.schedule||{})};let date=preferences.startDate;
  for(const a of progress(state,def,lessons,now)){
    if(a.satisfied&&schedule[a.id])continue;
    if(a.satisfied)continue;
    while(!preferences.days.includes(dayOf(date)))date=following(date);
    schedule[a.id]=date;date=following(date);
  }
  return schedule;
}
export function enroll(state,def,lessons,preferences,now=Date.now()){
  const value={schemaVersion:1,definitionId:def.id,revision:def.revision,status:'active',...preferences,contentVersions:Object.fromEntries(def.activities.map(a=>[a.lessonId,lessons.find(l=>l.id===a.lessonId).version])),schedule:plan(state,def,lessons,preferences,now),deferred:{},session:null};
  validateExpeditionState(value);return value;
}
export function recommendation(state,def,lessons,now=Date.now()){
  const e=state.expeditions,today=localDate(now),byId=new Map(lessons.map(l=>[l.id,l]));
  const none=reason=>({kind:'none',reason});
  if(!e||e.status!=='active')return null;
  if(!compatible(e,def))return none('This saved Expedition revision is unavailable. Your records are preserved; pause it to use ordinary continuation.');
  const selected=e.session?.selection;
  if(selected){if(!byId.get(selected.lessonId)?.contract)return none('The selected content is unavailable. End this activity and choose another.');return {...selected,pinned:true,minutes:e.session.minutes};}
  const session=e.session?.date===today?e.session:null,minutes=session?.minutes??e.minutes;
  if(minutes===0||(!session&&(today<e.startDate||!e.days.includes(dayOf(today)))))return none('Nothing scheduled for this study window. You can choose an activity or start a planning session.');
  const deferred=id=>e.deferred[id]&&e.deferred[id]>=today;
  const rows=progress(state,def,lessons,now);
  const action=(row,reason)=>{
    const n=nextAction(state,row.lessonId,now);
    // A prior study marker should lead to a missing requirement, not forced rereading.
    const gap=row.skill?.competencies.find(c=>!c.delayedHours&&!c.met);
    const target=row.studied&&gap?(gap.id==='reasoning'&&!gap.missingKinds.includes('prediction')?'checkpoint':gap.target):state.lessonUI?.[row.lessonId]?.section?'resume':n.target;
    return {kind:'lesson',lessonId:row.lessonId,target:target==='review'?'understand':target,reason,minutes};
  };
  if(e.reviews&&!session?.reviewHandled){
    const due=rows.filter(r=>r.lesson&&state.reviews[r.lessonId]?.due<=now&&!deferred(r.id)).sort((a,b)=>state.reviews[a.lessonId].due-state.reviews[b.lessonId].due||a.id.localeCompare(b.id));
    if(due.length)return {kind:'review',lessonId:due[0].lessonId,target:'review',reason:'This is the oldest due review in your Expedition. Review practice does not itself certify retention.',minutes};
  }
  const ordered=rows.filter(r=>!deferred(r.id)&&e.schedule[r.id]<=today).sort((a,b)=>e.schedule[a.id].localeCompare(e.schedule[b.id])||def.activities.findIndex(x=>x.id===a.id)-def.activities.findIndex(x=>x.id===b.id));
  const row=ordered.find(r=>!r.satisfied)||rows.find(r=>r.studied&&!r.skill?.demonstrated&&!deferred(r.id)&&(!e.schedule[r.id]||e.schedule[r.id]<=today));
  if(!row)return none(rows.every(r=>r.satisfied)?'Planned study is satisfied. Demonstrated and Retained remain separate; reviews continue in the existing queue.':'No unfinished activity is scheduled yet. Adjust dates or choose an activity.');
  if(!row.lesson)return none('Required content is unavailable. Your schedule and history are preserved.');
  const visited=new Set();
  function prerequisite(id){if(visited.has(id))return null;visited.add(id);const l=byId.get(id);if(!l?.contract)return {missing:id};for(const p of l.prerequisites){const nested=prerequisite(p);if(nested)return nested;const pLesson=byId.get(p);if(!competencyStatus(state,p,now,pLesson.contract).demonstrated)return {lesson:pLesson};}return null;}
  const gap=prerequisite(row.lessonId);
  if(gap?.missing)return none('Required prerequisite content is unavailable: '+gap.missing);
  if(gap?.lesson){if(deferred(gap.lesson.id))return none('The prerequisite '+gap.lesson.title+' is deferred today. Change your choice or study another activity.');const r={lessonId:gap.lesson.id,studied:state.completed.includes(gap.lesson.id),skill:competencyStatus(state,gap.lesson.id,now,gap.lesson.contract)};return action(r,`${row.lesson.title} lists an unmet prerequisite. Practice the missing requirement in ${gap.lesson.title}; no full lesson repeat is required.`);}
  return action(row,row.studied?'Your study session is recorded. This targets a missing current-version competency requirement.':'Continue this scheduled activity at your saved position. The session budget is not a completion-time promise.');
}
export function selectActivity(state,def,lessons,id,now=Date.now(),kind='lesson'){
  const row=progress(state,def,lessons,now).find(r=>r.lessonId===id);
  if(!row?.lesson||!compatible(state.expeditions,def))throw Error('Activity unavailable');
  const gaps=row.lesson.prerequisites.filter(p=>{const l=lessons.find(x=>x.id===p);return !l?.contract||!competencyStatus(state,p,now,l.contract).demonstrated;});
  const gap=row.skill?.competencies.find(c=>!c.delayedHours&&!c.met),target=gap?.id==='reasoning'&&!gap.missingKinds.includes('prediction')?'checkpoint':gap?.target||'understand';
  return {kind,lessonId:id,target:kind==='review'?'review':row.studied&&!row.skill.demonstrated?target:state.lessonUI?.[id]?.section?'resume':'understand',reason:gaps.length?'Your choice. Prerequisite evidence is still needed for '+gaps.join(', ')+'. This choice awards no qualification.':'Your selected activity. Existing progress is preserved.',startedAt:now};
}
export function pin(state,choice,now=Date.now()){
  if(!choice||choice.kind==='none')throw Error('No activity to start');
  const e=state.expeditions;
  if(!e.session||e.session.date!==localDate(now))e.session={date:localDate(now),minutes:e.minutes,reviewHandled:false,selection:null};
  e.session.selection={lessonId:choice.lessonId,kind:choice.kind,target:choice.target,reason:choice.reason,startedAt:now};
}
export function finish(state){const s=state.expeditions?.session;if(!s)return;if(s.selection?.kind==='review')s.reviewHandled=true;s.selection=null;}
export function href(choice){return choice.kind==='review'?`#review/${choice.lessonId}`:`#lesson/${choice.lessonId}/${choice.target}`;}
