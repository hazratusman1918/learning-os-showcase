/** Bounded squared-error boosting: deterministic teaching CART, no learner storage. */
export const average=a=>a.reduce((s,v)=>s+v,0)/a.length;
export const boostDefaults=()=>({count:3,rate:.2,depth:1});
export function validateBoost(p){if(![1,3,10,30].includes(p.count)||![.2,.5,1,2.4].includes(p.rate)||![1,2,3].includes(p.depth))throw Error('Choose 1/3/10/30 stages, rate 0.2/0.5/1/2.4 and depth 1–3.');}
export function boostDataset(mode='guided'){
 const independent=mode==='independent',signal=x=>independent?25-1.2*x+4*Math.cos(x*1.3):10+1.5*x+5*Math.sin(x*.7);
 const train=Array.from({length:24},(_,i)=>{const x=Number((.1+i*.4).toFixed(2));return {id:'r'+i,x,y:Number((signal(x)+Math.sin(i*2.7)*.35+(i===(independent?4:14)?(independent?-9:12):0)).toFixed(3)),split:'train'};});
 const validation=Array.from({length:12},(_,i)=>{const x=Number((.3+i*.8).toFixed(2));return {id:'v'+i,x,y:Number((signal(x)+Math.cos(i*1.7)*.15).toFixed(3)),split:'validation'};});return [...train,...validation];
}
export function correctionTree(rows,depth,path='root'){
 const value=average(rows.map(r=>r.y)),sse=rows.reduce((s,r)=>s+(r.y-value)**2,0),node={path,value,n:rows.length,sse};if(!depth||rows.length<2)return node;
 const xs=[...new Set(rows.map(r=>r.x))].sort((a,b)=>a-b);let best=null;
 for(let i=1;i<xs.length;i++){const threshold=(xs[i-1]+xs[i])/2,left=rows.filter(r=>r.x<=threshold),right=rows.filter(r=>r.x>threshold),lm=average(left.map(r=>r.y)),rm=average(right.map(r=>r.y)),loss=left.reduce((s,r)=>s+(r.y-lm)**2,0)+right.reduce((s,r)=>s+(r.y-rm)**2,0);if(!best||loss<best.loss-1e-10)best={threshold,left,right,loss};}
 if(!best||sse-best.loss<=1e-10)return node;return {...node,threshold:best.threshold,left:correctionTree(best.left,depth-1,path+'L'),right:correctionTree(best.right,depth-1,path+'R')};
}
export function correctionAt(tree,x){let n=tree;const path=[];while(n.left){const left=x<=n.threshold;path.push({id:n.path,threshold:n.threshold,left});n=left?n.left:n.right;}return {value:n.value,path,leaf:n.path};}
export function boost(rows,p){
 validateBoost(p);const train=rows.filter(r=>r.split==='train');if(!train.length)throw Error('Training rows required.');const baseline=average(train.map(r=>r.y)),mse=(pred,split)=>{const a=rows.map((r,i)=>({r,p:pred[i]})).filter(a=>a.r.split===split);return average(a.map(a=>(a.r.y-a.p)**2));};
 let values=rows.map(()=>baseline);const timeline=[{stage:0,values:[...values],train:mse(values,'train'),validation:mse(values,'validation'),residuals:rows.map((r,i)=>r.y-values[i])}];const trees=[];
 for(let stage=1;stage<=p.count;stage++){const residuals=rows.map((r,i)=>r.y-values[i]),tree=correctionTree(rows.map((r,i)=>({...r,y:residuals[i]})).filter(r=>r.split==='train'),p.depth),corrections=rows.map(r=>correctionAt(tree,r.x).value),before=[...values];values=values.map((v,i)=>v+p.rate*corrections[i]);trees.push(tree);timeline.push({stage,tree,before,corrections,contributions:corrections.map(x=>p.rate*x),values:[...values],residuals:rows.map((r,i)=>r.y-values[i]),train:mse(values,'train'),validation:mse(values,'validation')});}
 const last=timeline.at(-1);return {rows,baseline,trees,timeline,train:last.train,validation:last.validation,predictions:rows.map((r,i)=>({...r,prediction:last.values[i],residual:r.y-last.values[i],contributions:timeline.slice(1).map(s=>s.contributions[i])}))};
}
export const boostResult=(mode,p)=>boost(boostDataset(mode),p);
export const predictionAt=(r,p,x,stage=p.count)=>r.baseline+r.trees.slice(0,stage).reduce((s,t)=>s+p.rate*correctionAt(t,x).value,0);
export function boostAdequate(r,c){const h=c.history.map(h=>h.settings);return r.validation<r.timeline[0].validation*.6&&new Set(h.map(p=>p.rate)).size>=2&&new Set(h.map(p=>p.count)).size>=2&&new Set(c.inspectedStages||[]).size>=3;}
