/** Lesson 03: deterministic binary examples and a bounded teaching fit. No evidence logic. */
export function sigmoid(z){if(z>=0)return 1/(1+Math.exp(-z));const e=Math.exp(z);return e/(1+e);}
export const score=(r,p)=>p.intercept+p.b1*r.x+p.b2*r.z;
// Stable softplus form retains large confidently-wrong losses without log(0).
export const logLoss=(z,y)=>Math.max(z,0)-y*z+Math.log1p(Math.exp(-Math.abs(z)));
export function logisticDataset(mode='guided'){
 const train=mode==='independent'?[
 [0,3,1],[.5,4,1],[1,3.5,1],[1,1,0],[1.5,3,1],[1.5,.5,0],
 [2,2,0],[2,3.5,1],[2.5,1,0],[2.5,3,0],[3,1,0],[3,3,0],
 [3.5,.5,0],[3.5,2,0],[4,1,0],[4,4,0],[2,2,1],[2.5,2,0]]:[
 [0,.5,0],[.5,1,0],[1,.5,0],[1,2,0],[1.5,1.5,0],[2,1,0],
 [1.5,2.5,1],[2,2,0],[2,2,1],[2.5,1,0],[2.5,2.5,1],[3,1.5,1],
 [3,3,1],[3.5,2,1],[4,3.5,1],[.5,3,0],[1,3.5,1],[3.5,.5,0]];
 const validation=mode==='independent'?[[.5,3.5,1],[1,2.5,1],[2,3,1],[2,1,0],[1.5,2.5,0],[2,2.9,0],[3.5,3,0],[4,2,0]]:
 [[.5,.5,0],[1.5,1,0],[1.5,2,1],[2,2.5,1],[2.5,1.5,0],[3,2.5,1],[3.5,1,1],[4,3,1]];
 return [...train.map((a,i)=>({id:'r'+i,x:a[0],z:a[1],y:a[2],split:'train'})),...validation.map((a,i)=>({id:'v'+i,x:a[0],z:a[1],y:a[2],split:'validation'}))];
}
export const logisticDefaults=()=>({intercept:-4,b1:.8,b2:1.1,threshold:.5});
export function validateLogistic(p){for(const [k,min,max]of [['intercept',-10,10],['b1',-5,5],['b2',-5,5],['threshold',.05,.95]])if(!Number.isFinite(p[k])||p[k]<min||p[k]>max)throw Error('Use finite Logistic Regression controls within the displayed bounds.');return p;}
export function confusion(rows){const c={tp:0,fp:0,tn:0,fn:0};for(const r of rows)c[r.prediction?(r.y?'tp':'fp'):(r.y?'fn':'tn')]++;return c;}
export function logistic(rows,p){const predictions=rows.map(r=>{const raw=score(r,p),probability=sigmoid(raw);return {...r,score:raw,probability,prediction:Number(probability>=p.threshold),loss:logLoss(raw,r.y)};});const part=s=>predictions.filter(r=>r.split===s),avg=(s,k)=>part(s).reduce((a,r)=>a+k(r),0)/part(s).length;return {predictions,train:avg('train',r=>+(r.y!==r.prediction)),validation:avg('validation',r=>+(r.y!==r.prediction)),trainLoss:avg('train',r=>r.loss),validationLoss:avg('validation',r=>r.loss),counts:confusion(part('validation'))};}
export function fitLogistic(rows,p){const train=rows.filter(r=>r.split==='train');if(!train.length)throw Error('Training rows are required.');let q={intercept:0,b1:0,b2:0,threshold:p.threshold};for(let i=0;i<1200;i++){const gradients=[0,0,0];for(const r of train){const d=sigmoid(score(r,q))-r.y;gradients[0]+=d;gradients[1]+=d*r.x;gradients[2]+=d*r.z;}q.intercept=Math.max(-10,Math.min(10,q.intercept-.12*gradients[0]/train.length));q.b1=Math.max(-5,Math.min(5,q.b1-.12*gradients[1]/train.length));q.b2=Math.max(-5,Math.min(5,q.b2-.12*gradients[2]/train.length));}return q;}
export function logisticAdequate(r){return r.counts.fp<=1&&r.counts.tp>=2;}
/** Intersections of a probability contour with the displayed feature rectangle. */
export function boundary(p,probability){const level=Math.log(probability/(1-probability))-p.intercept,points=[];if(p.b2!==0)for(const x of [0,4]){const y=(level-p.b1*x)/p.b2;if(y>=0&&y<=4)points.push({x,y});}if(p.b1!==0)for(const y of [0,4]){const x=(level-p.b2*y)/p.b1;if(x>=0&&x<=4&&!points.some(p=>Math.abs(p.x-x)<1e-9&&Math.abs(p.y-y)<1e-9))points.push({x,y});}return points.slice(0,2);}
