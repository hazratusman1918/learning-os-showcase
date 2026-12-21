/** Finite categorical Naive Bayes; explicit instrument category dictionaries, training-only counts. */
export const bayesDefaults=()=>({alpha:0,prior:-1,query:0,useX:false,useZ:false,useA:false,duplicate:false});
export function validateBayes(p){if(![0,.5,1,5].includes(p.alpha)||![-1,.5,.01].includes(p.prior)||![0,1,2,3].includes(p.query)||['useX','useZ','useA','duplicate'].some(k=>typeof p[k]!=='boolean'))throw Error('Use the displayed query, evidence switches, prior and smoothing settings.');}
export function bayesSchema(mode='guided'){return mode==='independent'?{title:'Seal inspection',features:[{key:'x',name:'Seal',values:['intact','cracked','replaced']},{key:'z',name:'Route',values:['standard','rush']},{key:'a',name:'Mark',values:['light','dark','blue']}],copy:'x',copyName:'Second seal report',queries:[[1,0,0],[0,1,1],[2,1,2],[0,0,2]]}:{title:'Component inspection',features:[{key:'x',name:'Vibration',values:['low','high']},{key:'z',name:'Temperature',values:['cool','hot']},{key:'a',name:'Alarm',values:['off','on','pulse']}],copy:'a',copyName:'Alarm mirror',queries:[[1,1,1],[0,0,0],[1,0,2],[1,0,0]]};}
export function bayesDataset(mode='guided'){
 const independent=mode==='independent';
 const pass=independent?[[0,0,0],[0,1,1],[0,0,1],[0,1,0],[2,0,0],[2,1,1]]:[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,1,0],[0,1,0],[0,1,0],[0,0,1],[1,0,0],[1,0,0],[1,1,0]];
 const fail=independent?[[1,0,0],[1,1,0],[1,0,1],[1,1,1],[1,0,2],[1,1,2],[1,0,0],[1,1,1],[1,0,2],[1,1,0],[1,0,1],[1,1,2],[0,0,2],[0,1,2]]:[[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1,0,1],[1,0,1],[0,1,1],[0,1,2]];
 const held=independent?[[1,0,0,1],[1,1,2,1],[0,1,0,0],[2,0,1,0],[0,0,2,1],[1,0,1,1]]:[[1,1,1,1],[0,0,0,0],[0,1,0,0],[1,0,1,1],[0,1,2,1],[1,1,0,0]];
 const copy=bayesSchema(mode).copy;const make=(v,y,id,split)=>{const r={id,case:mode,x:v[0],z:v[1],a:v[2],y,split};r.d=r[copy];return r;};return [...pass.map((v,i)=>make(v,0,'p'+i,'train')),...fail.map((v,i)=>make(v,1,'f'+i,'train')),...held.map((v,i)=>make(v,v[3],'v'+i,'validation'))];
}
export function activeFeatures(p,mode='guided'){const s=bayesSchema(mode),a=s.features.filter((f,i)=>p[['useX','useZ','useA'][i]]);if(p.duplicate&&a.some(f=>f.key===s.copy))a.push({...s.features.find(f=>f.key===s.copy),key:'d',name:s.copyName});return a;}
export function fitBayes(rows,p,mode='guided'){
 validateBayes(p);const train=rows.filter(r=>r.split==='train'),features=activeFeatures(p,mode),classCounts=[0,1].map(y=>train.filter(r=>r.y===y).length);if(classCounts.some(n=>!n))throw Error('Both training classes required.');
 const priors=p.prior===-1?classCounts.map(n=>n/train.length):[1-p.prior,p.prior];const counts=features.map(f=>[0,1].map(y=>f.values.map((_,v)=>train.filter(r=>r.y===y&&r[f.key]===v).length)));
 const likelihoods=features.map((f,j)=>[0,1].map(y=>counts[j][y].map(n=>(n+p.alpha)/(classCounts[y]+p.alpha*f.values.length))));return {features,classCounts,priors,counts,likelihoods};
}
export function evidenceFor(model,query){
 let scores=[...model.priors],logs=scores.map(Math.log);const ledger=[{name:'Prior',scores:[...scores],logs:[...logs]}];
 model.features.forEach((f,j)=>{const values=[0,1].map(y=>model.likelihoods[j][y][query[f.key]]);if(values.some(v=>v===undefined))throw Error('Query category outside the declared schema.');scores=scores.map((s,y)=>s*values[y]);logs=logs.map((s,y)=>s+Math.log(values[y]));ledger.push({name:f.name,key:f.key,value:query[f.key],likelihoods:values,counts:[model.counts[j][0][query[f.key]],model.counts[j][1][query[f.key]]],scores:[...scores],logs:[...logs]});});
 const maximum=Math.max(...logs);const weights=logs.map(x=>Math.exp(x-maximum)),sum=weights[0]+weights[1],posterior=maximum===-Infinity?null:weights.map(x=>x/sum),prediction=posterior?(logs[1]>logs[0]?1:0):null;return {ledger,scores,logs,posterior,prediction};
}
export function bayesResult(mode,p){const rows=bayesDataset(mode),schema=bayesSchema(mode),model=fitBayes(rows,p,mode),v=schema.queries[p.query],query={x:v[0],z:v[1],a:v[2]};query.d=query[schema.copy];const evidence=evidenceFor(model,query),predictions=rows.map(r=>({...r,...evidenceFor(model,r)})),error=split=>{const a=predictions.filter(r=>r.split===split);return a.filter(r=>r.prediction!==r.y).length/a.length;};return {rows,schema,model,query,...evidence,predictions,train:error('train'),validation:error('validation')};}
export function bayesAdequate(r,c){const h=c.history;return c.settings.alpha>0&&r.posterior!==null&&r.validation<=1/3&&h.some(x=>x.settings.alpha===0)&&h.some(x=>x.settings.alpha>0)&&h.some(x=>x.settings.duplicate)&&h.some(x=>!x.settings.duplicate)&&new Set(h.map(x=>x.settings.prior)).size>=2&&r.model.features.length>0;}
/** A separate exact conditional-independence fixture: 16 rows per class. */
export function independenceExample(duplicate=false){const priors=[.5,.5],like=[.25,.75];return {priors,likelihoods:[like,like],scores:priors.map((p,y)=>p*like[y]*like[y]),one:priors.map((p,y)=>p*like[y]),jointCounts:duplicate?[[12,0,0,4],[4,0,0,12]]:[[9,3,3,1],[1,3,3,9]],duplicate};}

