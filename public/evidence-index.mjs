// Explicit frame preparation avoids rescanning the entire history for every lesson.
// Records are append-only in the application. Import replaces the state object.
const indexes=new WeakMap();
export function prepareEvidence(state){const grouped=new Map();for(const e of state.evidence){if(!grouped.has(e.lesson))grouped.set(e.lesson,[]);grouped.get(e.lesson).push(e);}indexes.set(state,{events:state.evidence,length:state.evidence.length,grouped});return state;}
export function invalidateEvidence(state){indexes.delete(state);}
export function lessonEvidence(state,id){const index=indexes.get(state);return index&&index.events===state.evidence&&index.length===state.evidence.length?index.grouped.get(id)||[]:state.evidence.filter(e=>e.lesson===id);}
