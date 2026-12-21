const id=x=>typeof x==='string'&&/^[a-z][a-z0-9-]*$/.test(x),text=x=>typeof x==='string'&&x.trim().length>0;
export function validateWorkshop(w){
 if(!w||w.schemaVersion!==1||!id(w.id)||!Number.isSafeInteger(w.version)||w.version<1||!text(w.title)||!text(w.objective)||!['workshop','project'].includes(w.kind)||!Array.isArray(w.steps)||w.steps.length<2||w.steps.length>20)throw Error('Invalid workshop definition');
 const ids=new Set();for(const s of w.steps){if(!s||!id(s.id)||ids.has(s.id))throw Error('Invalid workshop step ID');ids.add(s.id);for(const k of ['title','instruction','concept','why','expected'])if(!text(s[k]))throw Error('Missing workshop '+k);if(!Array.isArray(s.checks)||!s.checks.length||s.checks.length>20)throw Error('Invalid step checks');for(const c of s.checks)if(!text(c.label)||!text(c.code)||!text(c.feedback))throw Error('Invalid behavioral check');if(!Array.isArray(s.hints)||s.hints.length!==5||s.hints.some(h=>!text(h)))throw Error('Workshop needs five authored hint levels');}return true;
}
export function workshopProgress(state,key,w){
 state.workshops??={};let p=state.workshops[key];if(!p||p.version!==w.version){if(p){state.workshops[key+'-v'+p.version]=p;}p=state.workshops[key]={version:w.version,current:w.steps[0].id,completed:{},hints:{},attempts:{},failures:{}};}
 if(!w.steps.some(s=>s.id===p.current))p.current=w.steps[0].id;return p;
}
export function validateWorkshopState(map){
 if(map===undefined)return;if(!map||Array.isArray(map)||typeof map!=='object'||Object.keys(map).length>5000)throw Error('Invalid workshop progress');
 for(const [key,p] of Object.entries(map)){if(!id(key)||!p||!Number.isSafeInteger(p.version)||p.version<1||!id(p.current))throw Error('Invalid workshop progress entry');for(const field of ['completed','hints','attempts','failures']){if(!p[field]||typeof p[field]!=='object'||Array.isArray(p[field]))throw Error('Invalid workshop '+field);for(const [step,value] of Object.entries(p[field])){if(!id(step))throw Error('Invalid saved step');if(field==='completed'){if(!value||typeof value.hash!=='string'||!/^[a-f0-9]{64}$/.test(value.hash)||!Number.isFinite(value.at))throw Error('Invalid step completion');}else if(!Number.isSafeInteger(value)||value<0||(field==='hints'&&value>5))throw Error('Invalid workshop counter');}}}
}
export function stepChecks(w,current){const index=w.steps.findIndex(s=>s.id===current);if(index<0)throw Error('Unknown workshop step');return w.steps.slice(0,index+1).flatMap(s=>s.checks.map((c,i)=>({...c,id:s.id+'-'+i,step:s.id})));}
export function applyCheck(p,w,checks,result,hash,at=Date.now()){
 p.attempts[p.current]=(p.attempts[p.current]||0)+1;
 if(!result.ok)p.failures[p.current]=(p.failures[p.current]||0)+1;
 for(const s of w.steps.filter(s=>checks.some(c=>c.step===s.id))){const expected=checks.filter(c=>c.step===s.id),passed=!result.error&&expected.every(c=>result.checks?.some(r=>r.id===c.id&&r.ok===true));if(passed)p.completed[s.id]={hash,at};else delete p.completed[s.id];}
 return !!p.completed[p.current]&&p.completed[p.current].hash===hash;
}
export async function codeHash(code){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code)))].map(n=>n.toString(16).padStart(2,'0')).join('');}
