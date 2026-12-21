/** Practice analytics only. This module never awards or changes learning evidence. */
export const ACTIVITY_VERSION = 1;
export const categories = ['coding','retrieval','experiments','projects','challenges'];
const outcomes = ['submitted','completed','passed','failed','timeout','self-reviewed'];
const indexes = new WeakMap();
const dailyIndexes = new WeakMap();
const safeId = v => typeof v === 'string' && /^[a-zA-Z0-9:._-]{1,240}$/.test(v);
const validTime = at => Number.isFinite(at) && at >= 0 && at <= 8640000000000000;
export function validateActivity(a) {
  if (a === undefined) return;
  if (!a || a.version !== ACTIVITY_VERSION || !validTime(a.startedAt) || !Array.isArray(a.events) || a.events.length > 100000) throw Error('Invalid activity history');
  if (a.capacityReachedAt !== undefined && !validTime(a.capacityReachedAt)) throw Error('Invalid activity capacity timestamp');
  const ids = new Set();
  for (const e of a.events) {
    if (!e || !safeId(e.id) || ids.has(e.id) || !categories.includes(e.category) || !safeId(e.type) || !safeId(e.ref) || !validTime(e.at) || !outcomes.includes(e.outcome) || !['recorded','evidence-history','workspace-history'].includes(e.source)) throw Error('Invalid activity event');
    if (e.score !== undefined && (!Number.isFinite(e.score) || e.score < 0 || e.score > 1)) throw Error('Invalid activity score');
    ids.add(e.id);
  }
}
export function initializeActivity(state, now = Date.now()) {
  if (state.activity) return false;
  state.activity = {version:ACTIVITY_VERSION,startedAt:now,events:[]};
  // These records attest to checks/retrieval, not to all historical executions.
  state.evidence.forEach((e,index) => {
    if (!['code','review'].includes(e.kind) || !validTime(e.at) || !safeId(e.lesson)) return;
    recordActivity(state,{id:'history:'+(e.eventId || `${e.kind}:${index}`),category:e.kind==='code'?'coding':'retrieval',type:e.kind==='code'?'historical-code-check':'historical-retrieval',ref:e.lesson,at:e.at,outcome:e.assessment==='self-review'?'self-reviewed':e.score===1?'passed':'failed',score:e.score,source:'evidence-history'});
  });
  // The canonical capstone retains dated validated executions. Other model histories
  // and workshop counters have no per-attempt dates and cannot become calendar events.
  let capstone;
  try { capstone=JSON.parse(state.drafts['sm-supervised-capstone-capstone']||'null'); } catch { /* No recoverable workspace. */ }
  for (const caseId of ['equipment','energy']) {
    const c=capstone?.cases?.[caseId];
    for (const run of Array.isArray(c?.runs)?c.runs:[]) {
      if (!run || typeof run !== 'object') continue;
      const at=Date.parse(run.at);
      if (run.ok===true && safeId(run.id) && validTime(at)) recordActivity(state,{id:`history:capstone:${caseId}:${run.id}`,category:'coding',type:'historical-capstone-run',ref:'sm-supervised-capstone',at,outcome:'passed',source:'workspace-history'});
    }
    const at=Date.parse(c?.commit?.at);
    if (c?.commit && validTime(at))recordActivity(state,{id:`history:capstone:${caseId}:commit:${at}`,category:'projects',type:'capstone-commit',ref:'sm-supervised-capstone',at,outcome:'completed',source:'workspace-history'});
  }
  return true;
}
function eventIndex(state) {
  const a = state.activity;
  if (!a) return null;
  let index = indexes.get(a);
  if (!index || index.size !== a.events.length) { index = new Map(a.events.map(e=>[e.id,e])); indexes.set(a,index); }
  return index;
}
export function recordActivity(state, {id=crypto.randomUUID(),category,type,ref,at=Date.now(),outcome='completed',score,source='recorded'}) {
  const index = eventIndex(state);
  if (!index) return null; // Legacy consumers can continue to use evidence independently.
  if (index.has(id)) return id;
  const event={id,category,type,ref,at,outcome,source,...(score===undefined?{}:{score})};
  validateActivity({version:1,startedAt:state.activity.startedAt,events:[event]});
  // Analytics must never prevent a learning action or an evidence update.
  if (state.activity.events.length >= 100000) { state.activity.capacityReachedAt ??= Date.now(); return null; }
  state.activity.events.push(event);index.set(id,event);return id;
}
export function finishActivity(state,id,outcome) {
  const e=eventIndex(state)?.get(id);
  // The identity, reference and UTC start time never change; a result can settle once.
  if (e?.outcome==='submitted' && outcomes.includes(outcome) && outcome!=='submitted') e.outcome=outcome;
}
export function evidenceActivity(state,e,metadata={}) {
  if (!state.activity || metadata.activityId) return;
  let category,type;
  if (e.kind==='review') {category='retrieval';type='retrieval-check';}
  else if (e.kind==='quiz') {category='challenges';type='answer-submission';}
  else if (e.kind==='practice' && /:(lab|lab-prediction)$/.test(e.taskId||'')) {category='experiments';type='prediction-reveal';}
  if (category) recordActivity(state,{id:'evidence:'+e.eventId,category,type,ref:e.lesson,at:e.at,outcome:e.assessment==='self-review'?'self-reviewed':category==='experiments'?'completed':e.score===1?'passed':'failed',score:e.score});
}
const dateFormatters=new Map();
export const isCoding=e=>e.category==='coding'||['code-check','code-run'].includes(e.type);
export const dayKey=(at,timeZone)=>{
  if(!dateFormatters.has(timeZone))dateFormatters.set(timeZone,new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}));
  const p=Object.fromEntries(dateFormatters.get(timeZone).formatToParts(new Date(at)).map(p=>[p.type,p.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
export function shiftDay(key,amount) { const d=new Date(key+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+amount);return d.toISOString().slice(0,10); }
export function activityIndex(activity,timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone,now=Date.now()) {
  const today=dayKey(now,timeZone),date=new Date(today+'T12:00:00Z');date.setUTCFullYear(date.getUTCFullYear()-1);if(date.getUTCMonth()!==Number(today.slice(5,7))-1)date.setUTCDate(0);
  const cached=activity&&dailyIndexes.get(activity);
  if(cached && cached.events===activity.events && cached.length===activity.events.length && cached.value.today===today && cached.value.timeZone===timeZone)return cached.value;
  const start=shiftDay(date.toISOString().slice(0,10),1),days=new Map(),totals=Object.fromEntries(categories.map(c=>[c,0]));
  for (const e of activity?.events||[]) {
    const key=dayKey(e.at,timeZone);
    if (!days.has(key))days.set(key,[]);
    days.get(key).push(e);totals[e.category]++;if(e.category!=='coding'&&isCoding(e))totals.coding++;
  }
  let streak=0,key=days.has(today)?today:shiftDay(today,-1);
  while(days.has(key)){streak++;key=shiftDay(key,-1);}
  const activeDays=[...days.keys()].filter(k=>k>=start&&k<=today).length;
  const value={today,start,days,totals,activeDays,streak,timeZone};
  if(activity)dailyIndexes.set(activity,{events:activity.events,length:activity.events.length,value});
  return value;
}
