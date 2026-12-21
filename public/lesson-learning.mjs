import {mastery, DAY} from './engine.mjs';

export function lessonUI(state, id) {
  state.lessonUI ??= {};
  return state.lessonUI[id] ??= {mode: 'beginner', step: 0, activities: [], revealed: []};
}
export function helpLevel(state, id, now = Date.now()) {
  return Math.max(0, ...state.evidence.filter(e => e.lesson === id && now-e.at < DAY && ['hint','solution'].includes(e.kind)).map(e => e.hints));
}
export function gradePrediction(answer, reasoning, mechanism, question) {
  const normalize = text => {
    try { return text.trim().split(/\r?\n/).map(line => JSON.stringify(JSON.parse(line))).join('\n'); }
    catch { return null; }
  };
  const norm=question.format==='text'?t=>t.trim().replace(/\r/g,'').split('\n').map(x=>x.trim().replace(/\s*,\s*/g,',').replace(/([\[(])\s+/g,'$1').replace(/\s+([\])])/g,'$1')).join('\n'):normalize;
  const outputCorrect = norm(answer) !== null && norm(answer) === norm(question.output);
  const mechanismCorrect = Number(mechanism) === question.correct;
  if (reasoning.trim().length < 15) throw Error('Explain your reasoning before checking.');
  return {outputCorrect, mechanismCorrect, score: (Number(outputCorrect)+Number(mechanismCorrect))/2};
}
export function nextAction(state, id, now = Date.now()) {
  const ui=state.lessonUI?.[id],m=mastery(state,id,now);
  if(!state.evidence.some(e=>e.lesson===id)){
    if(!ui?.activities.includes('read'))return {target:'understand',title:'Start with the simple explanation',text:'Read the opening explanation and build a mental model.'};
    if(!ui?.activities.includes('worked'))return {target:'worked',title:'Trace the worked example',text:'Follow the data through the example before predicting.'};
  }
  const gap=m.competencies.find(c=>!c.delayedHours&&!c.met);
  if(gap){const target=gap.id==='reasoning'&&!gap.missingKinds.includes('prediction')?'checkpoint':gap.target;return {target,title:'Practice '+gap.title.toLowerCase(),text:gap.description+' Current-version evidence is still needed.'};}
  return {target:'review',title:m.reviewDue?'Retrieve this concept again':m.retained?'Plan the next retrieval':'Build delayed retention',text:m.retained?'Your demonstrated abilities and delayed retrieval remain recorded. Use spaced review to keep them available.':'You have demonstrated the required abilities. Successful independent retrieval at least 24 hours later establishes retention.',external:true};
}
export function evidenceRows(state,id,now=Date.now()) {
  const m=mastery(state,id,now);
  return [['quiz','Checkpoint',20],['prediction','Prediction',10],['code','Implementation',30],['debug','Debugging',10],['explanation','Reflection',10],['review','Retrieval',20]].map(([kind,title,weight])=>{
    const attempts=state.evidence.filter(e=>e.lesson===id&&e.kind===kind),latest=attempts.at(-1);
    return {kind,title,weight,contribution:Math.round(m.scores[kind]*weight*10)/10,status:!latest?'Not tested':kind==='explanation'?'Self-reported':latest.score===1?(latest.hints?'Passed with help':'Checked successfully'):latest.score===0?'Needs practice':'Partial evidence'};
  });
}
