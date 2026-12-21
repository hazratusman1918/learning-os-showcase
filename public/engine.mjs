import {validateActivity,evidenceActivity} from './activity.mjs';
import {validateWorkshopState} from './workshop-model.mjs';
import {validateExpeditionState} from './expedition-state.mjs';
import {lessonEvidence,invalidateEvidence} from './evidence-index.mjs';
import {competencyStatus,currentContract} from './competencies.mjs';
import {evidenceMetadata,validateEvidenceMetadata,isIndependent} from './evidence.mjs';
export const DAY=86400000;
export const emptyState=()=>({version:1,notes:{},bookmarks:[],drafts:{},explanations:{},projects:{},evidence:[],reviews:{},lastLesson:'py-first-program',theme:'dark',completed:[],lessonUI:{}});
export function validateState(s){
 if(!s||s.version!==1)throw Error('Unsupported backup version');
 for(const k of ['notes','drafts','explanations','projects','reviews'])if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))throw Error(`Invalid ${k}`);
 for(const k of ['bookmarks','completed'])if(!Array.isArray(s[k])||s[k].some(x=>typeof x!=='string'))throw Error(`Invalid ${k}`);
 for(const k of ['notes','drafts','explanations'])for(const [id,v] of Object.entries(s[k]))if(!/^[a-z0-9-]+$/.test(id)||typeof v!=='string'||v.length>100000)throw Error(`Invalid ${k} entry`);
 if(!Array.isArray(s.evidence)||s.evidence.length>100000)throw Error('Invalid evidence');
 const kinds=['quiz','code','prediction','debug','explanation','review','project','hint','solution','practice'];
 for(const e of s.evidence)if(!e||typeof e.lesson!=='string'||!kinds.includes(e.kind)||!Number.isFinite(e.score)||e.score<0||e.score>1||!Number.isFinite(e.at)||!Number.isInteger(e.hints)||e.hints<0||e.hints>5)throw Error('Invalid learning event');
 const eventIds=new Set();
 for(const e of s.evidence){validateEvidenceMetadata(e);if(e.eventId){if(eventIds.has(e.eventId))throw Error('Duplicate evidence event ID');eventIds.add(e.eventId);}}
 for(const r of Object.values(s.reviews))if(!r||!Number.isFinite(r.due)||!Number.isFinite(r.interval)||r.interval<0||r.interval>365||!Number.isFinite(r.ease)||r.ease<1.3||r.ease>3||!Number.isInteger(r.repetitions)||r.repetitions<0)throw Error('Invalid review schedule');
 for(const p of Object.values(s.projects))if(!Array.isArray(p)||p.some(x=>!Number.isInteger(x)||x<0||x>100))throw Error('Invalid project progress');
 if(!['light','dark'].includes(s.theme)||typeof s.lastLesson!=='string')throw Error('Invalid preferences');
 if(s.lessonUI!==undefined){
  if(!s.lessonUI||typeof s.lessonUI!=='object'||Array.isArray(s.lessonUI))throw Error('Invalid lesson preferences');
  for(const [id,p] of Object.entries(s.lessonUI)){
   if(!/^[a-z0-9-]+$/.test(id)||!p||!['beginner','advanced'].includes(p.mode)||!Number.isInteger(p.step)||p.step<0||p.step>100)throw Error('Invalid lesson mode or step');
   if(p.section!==undefined&&!['understand','worked','prediction-stage','implementation','experiment','debug-stage','reflection','checkpoint','track-checkpoint'].includes(p.section))throw Error('Invalid lesson section');
   for(const key of ['activities','revealed'])if(!Array.isArray(p[key])||p[key].length>30||p[key].some(v=>typeof v!=='string'||v.length>80))throw Error('Invalid lesson activity');
  }
 }
 validateActivity(s.activity);
 validateWorkshopState(s.workshops);
 validateExpeditionState(s.expeditions);
 return {...structuredClone(s),lessonUI:structuredClone(s.lessonUI||{})};
}
export function mastery(state,id,now=Date.now()){
 const all=lessonEvidence(state,id), kinds=['quiz','code','prediction','debug','explanation','review'];
 const scores=Object.fromEntries(kinds.map(k=>{const e=all.filter(e=>e.kind===k).slice(-3);return[k,e.length?e.reduce((s,x)=>s+x.score*(1-Math.min(x.hints,5)*.12),0)/e.length:0]}));
 const score=Math.round(100*(scores.quiz*.2+scores.code*.3+scores.prediction*.1+scores.debug*.1+scores.explanation*.1+scores.review*.2));
 const c=competencyStatus(state,id,now);
 const independent=c.competencies.some(x=>x.independent&&!x.delayedHours&&x.met);
 return {score,status:c.status,proficiency:c.status,scores,independent,later:c.retained,...c};
}
export function schedule(previous,grade,now=Date.now(),difficulty=2){
 if(!Number.isInteger(grade)||grade<0||grade>3)throw Error('Invalid review grade');
 const p=previous||{interval:0,ease:2.3,repetitions:0};
 const ease=Math.max(1.3,Math.min(3,p.ease+(grade===3?.1:grade===2?0:-.2)));
 const interval=grade===0?1:grade===1?1:!p.repetitions?Math.max(1,4-difficulty):Math.min(365,Math.max(2,Math.round(p.interval*ease*(grade===2?.8:1))));
 return {due:now+interval*DAY,interval,ease,repetitions:grade<2?0:p.repetitions+1};
}
export function addEvidence(state,lesson,kind,score,hints=0,now=Date.now(),metadata={}){
 const event={lesson,kind,score,hints,at:now,...evidenceMetadata(lesson,kind,hints,metadata)};validateEvidenceMetadata(event);state.evidence.push(event);invalidateEvidence(state);evidenceActivity(state,event,metadata);
 if(metadata.scheduleReview!==false&&!state.reviews[lesson]&&kind!=='hint'&&kind!=='solution'&&kind!=='practice')state.reviews[lesson]=schedule(null,2,now);
 return state;
}
export function searchIndex(lessons,projects,state){
 return [...lessons.map(l=>({type:'Lesson',id:l.id,title:l.title,location:l.module,text:[l.title,...l.objectives,...l.sections.map(s=>s.text),l.exercise.prompt,l.exercise.starter,l.experience?JSON.stringify(l.experience):''].join(' ')})),...projects.map(p=>({type:'Project',id:p.id,title:p.title,location:p.level,text:JSON.stringify(p)})),...Object.entries(state.notes).filter(([,v])=>v.trim()).map(([id,text])=>({type:'Note',id,title:lessons.find(l=>l.id===id)?.title||id,location:'Notebook',text}))];
}
export function search(index,query){const terms=query.toLocaleLowerCase().match(/[\p{L}\p{N}_]+/gu)||[];if(!terms.length)return[];const hits=[];for(const d of index){const text=d.haystack||(d.title+' '+d.text).toLocaleLowerCase();if(terms.every(t=>text.includes(t)))hits.push({...d,rank:terms.reduce((n,t)=>n+(d.title.toLocaleLowerCase().includes(t)?3:0)+1,0)});}return hits.sort((a,b)=>b.rank-a.rank).slice(0,30);}

export function streak(evidence,now=new Date()){
 const key=d=>`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
 const dates=new Set(evidence.map(e=>key(new Date(e.at))));let n=0,d=new Date(now);
 if(!dates.has(key(d)))d.setDate(d.getDate()-1);
 while(dates.has(key(d))){n++;d.setDate(d.getDate()-1);}return n;
}
