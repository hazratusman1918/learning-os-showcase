import {lessonEvidence} from './evidence-index.mjs';
/** Current contracts are content metadata; learner history is never rewritten. */
const contracts=new Map();
const kinds=['quiz','prediction','code','debug','explanation','review','project'];
const targets=['understand','prediction-stage','implementation','debug-stage','reflection','checkpoint','track-checkpoint','review'];
export function defaultCompetencies(id){return [
 {id:'reasoning',title:'Reasoning',description:'Predict the result and check the underlying distinction.',requiredEvidenceKinds:['prediction','quiz'],mappedTasks:[id+':prediction',id+':quiz'],threshold:.8,target:'prediction-stage'},
 {id:'implementation',title:'Implementation',description:'Pass implementation checks independently.',requiredEvidenceKinds:['code'],mappedTasks:[id+':implementation',id+':advanced'],threshold:1,independent:true,target:'implementation'},
 {id:'debugging',title:'Debugging',description:'Repair an incorrect implementation and pass its checks.',requiredEvidenceKinds:['debug'],mappedTasks:[id+':debug'],threshold:1,target:'debug-stage'},
 {id:'explanation',title:'Explanation',description:'Explain with an example and limitation; assessed by self-review.',requiredEvidenceKinds:['explanation'],mappedTasks:[id+':explanation'],threshold:.5,assessments:['self-review'],target:'reflection'},
 {id:'retention',title:'Retention',description:'Retrieve successfully after demonstrating the required abilities.',requiredEvidenceKinds:['review'],mappedTasks:[id+':retrieval'],threshold:.8,independent:true,delayedHours:24,target:'review'}
 ];}
export function validateCompetencies(items,taskIds){
 if(!Array.isArray(items)||!items.length)throw Error('Competencies must be a nonempty list');const ids=new Set();
 for(const c of items){
  if(!c||!/^[a-z][a-z0-9-]*$/.test(c.id)||ids.has(c.id))throw Error('Invalid or duplicate competency ID');ids.add(c.id);
  for(const k of ['title','description'])if(typeof c[k]!=='string'||!c[k].trim())throw Error('Missing competency '+k);
  if(!Array.isArray(c.requiredEvidenceKinds)||!c.requiredEvidenceKinds.length||c.requiredEvidenceKinds.some(k=>!kinds.includes(k))||new Set(c.requiredEvidenceKinds).size!==c.requiredEvidenceKinds.length)throw Error('Invalid competency evidence kinds');
  if(!Array.isArray(c.mappedTasks)||!c.mappedTasks.length||c.mappedTasks.some(t=>typeof t!=='string'||taskIds&&!taskIds.includes(t)))throw Error('Invalid competency task mapping');
  if(!Number.isFinite(c.threshold)||c.threshold<=0||c.threshold>1)throw Error('Invalid competency threshold');
  if(c.independent!==undefined&&typeof c.independent!=='boolean')throw Error('Invalid independence requirement');
  if(c.delayedHours!==undefined&&(!Number.isFinite(c.delayedHours)||c.delayedHours<1||!c.requiredEvidenceKinds.includes('review')))throw Error('Invalid delayed retrieval requirement');
  if(c.assessments!==undefined&&(!Array.isArray(c.assessments)||!c.assessments.length||c.assessments.some(a=>!['deterministic','self-review','human','ai'].includes(a))))throw Error('Invalid competency assessment provenance');
  if(!targets.includes(c.target))throw Error('Invalid competency navigation target');
 }
 if(!items.some(c=>!c.delayedHours)||!items.some(c=>c.delayedHours))throw Error('Competencies require demonstration and delayed retrieval');
 return items;
}
export function contractForExperience(e){
 const id=e.lessonId,taskIds=['prediction','quiz','implementation','advanced','debug','explanation','retrieval',...(e.assessment?['assessment']:[])].map(k=>id+':'+k);
 const competencies=e.competencies||[...defaultCompetencies(id),...(e.assessment?[{id:'checkpoint',title:'Track checkpoint',description:'Check reasoning across the complete workflow.',requiredEvidenceKinds:['quiz'],mappedTasks:[id+':assessment'],threshold:.8,target:'track-checkpoint'}]:[])];
 validateCompetencies(competencies,taskIds);return {schemaVersion:1,contentVersion:e.contentVersion,competencies};
}
export function registerContract(id,contract){validateCompetencies(contract.competencies);if(!Number.isSafeInteger(contract.contentVersion)||contract.contentVersion<1)throw Error('Invalid competency content version');contracts.set(id,structuredClone(contract));}
export function currentContract(id){return contracts.get(id)||{schemaVersion:1,contentVersion:1,competencies:defaultCompetencies(id)};}
const independent=e=>e.hints===0&&e.assistance==='none'&&e.assessment==='deterministic';
export function competencyStatus(state,id,now=Date.now(),contract=currentContract(id)){
 const history=lessonEvidence(state,id),events=history.filter(e=>e.contentVersion===contract.contentVersion&&e.at<=now);
 const qualify=(c,after=-Infinity)=>{
  const matches=events.filter(e=>c.mappedTasks.includes(e.taskId)&&e.score>=c.threshold&&(!c.independent||independent(e))&&(!c.assessments||c.assessments.includes(e.assessment))&&e.at>=after&&!['solution','ai-solution'].includes(e.assistance));
  const required=c.requiredEvidenceKinds.map(kind=>matches.filter(e=>e.kind===kind).sort((a,b)=>a.at-b.at)[0]);
  return {...c,met:required.every(Boolean),at:required.every(Boolean)?Math.max(...required.map(e=>e.at)):null,selfReviewed:required.some(e=>e?.assessment==='self-review'),missingKinds:c.requiredEvidenceKinds.filter((_,i)=>!required[i])};
 };
 const base=contract.competencies.filter(c=>!c.delayedHours).map(c=>qualify(c)),demonstrated=base.every(c=>c.met),demonstratedAt=demonstrated?Math.max(...base.map(c=>c.at)):null;
 const delayed=contract.competencies.filter(c=>c.delayedHours).map(c=>qualify(c,demonstrated?demonstratedAt+c.delayedHours*3600000:Infinity));
 const retained=demonstrated&&delayed.every(c=>c.met),status=retained?'retained':demonstrated?'demonstrated':events.some(e=>kinds.includes(e.kind))?'practicing':history.length?'learning':'not started';
 return {status,demonstrated,demonstratedAt,retained,competencies:[...base,...delayed],historicalCount:history.length-events.length,contentVersion:contract.contentVersion,reviewDue:!!state.reviews[id]&&state.reviews[id].due<=now};
}
