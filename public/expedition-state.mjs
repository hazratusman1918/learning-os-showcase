// Pure validation: no curriculum loading, clocks, persistence or evidence mutation.
export const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value+'T12:00:00Z')) && new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;
const id = value => typeof value==='string' && /^[a-z][a-z0-9-]{0,79}$/.test(value);
export const targets=['understand','worked','prediction-stage','implementation','debug-stage','reflection','checkpoint','track-checkpoint','resume','review'];
export function validateExpeditionState(value) {
  if(value===undefined)return;
  const fail=()=>{throw Error('Invalid or unsupported Expedition data');};
  if(!value||value.schemaVersion!==1||!id(value.definitionId)||!Number.isSafeInteger(value.revision)||value.revision<1||!['active','paused'].includes(value.status))fail();
  if(!validDate(value.startDate)||!Array.isArray(value.days)||!value.days.length||value.days.length>7||new Set(value.days).size!==value.days.length||value.days.some(d=>!Number.isInteger(d)||d<0||d>6)||!Number.isInteger(value.minutes)||value.minutes<0||value.minutes>240||typeof value.reviews!=='boolean')fail();
  for(const name of ['schedule','deferred']) {
    const map=value[name];
    if(!map||typeof map!=='object'||Array.isArray(map)||Object.keys(map).length>100||Object.entries(map).some(([k,v])=>!id(k)||!validDate(v)))fail();
  }
  const s=value.session;
  if(!value.contentVersions||typeof value.contentVersions!=='object'||Array.isArray(value.contentVersions)||Object.keys(value.contentVersions).length>100||Object.entries(value.contentVersions).some(([k,v])=>!id(k)||!Number.isSafeInteger(v)||v<1))fail();
  if(s!==null){
    if(!s||!validDate(s.date)||!Number.isInteger(s.minutes)||s.minutes<0||s.minutes>240||typeof s.reviewHandled!=='boolean')fail();
    if(s.selection!==null){const a=s.selection;if(!a||!id(a.lessonId)||!['lesson','review'].includes(a.kind)||!targets.includes(a.target)||typeof a.reason!=='string'||a.reason.length>600||!Number.isFinite(a.startedAt)||a.startedAt<0)fail();}
  }
}
