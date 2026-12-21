// Numeric local diagnostics only: no learner text, code, IDs or telemetry.
const samples=[];
export function timing(name,started){const duration=performance.now()-started;samples.push({name,ms:Math.round(duration*100)/100});if(samples.length>200)samples.shift();return duration;}
export function measure(name,fn){const start=performance.now();try{const result=fn();if(result?.then)return result.finally(()=>timing(name,start));timing(name,start);return result;}catch(e){timing(name,start);throw e;}}
export function performanceSnapshot(){return samples.map(s=>({...s}));}
if(typeof window!=='undefined')window.learningPerformance=performanceSnapshot;
