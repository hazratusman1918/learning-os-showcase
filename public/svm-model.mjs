/** Small deterministic linear soft-margin SVM; dual pair ascent, training-only transforms. */
export const svmDefaults=()=>({C:100,scaled:true,outlier:false,move:0});
export function validateSVM(p){if(![.001,.3,1,100].includes(p.C)||typeof p.scaled!=='boolean'||typeof p.outlier!=='boolean'||![0,1,2].includes(p.move))throw Error('Use the displayed C, scaling, noise and movement choices.');}
export function svmDataset(mode='guided',p=svmDefaults()){
 const a=[[-3,-1,-1],[-2,1,-1],[-1,0,-1],[-2,-2,-1],[1,0,1],[2,1,1],[3,-1,1],[2,-2,1]];
 const b=[[-3,-2,-1],[-2,0,-1],[0,2,-1],[-1,-1,-1],[0,-2,1],[2,0,1],[3,2,1],[1,-1,1]];
 const independent=mode==='independent';const points=independent?b:a;
 const rows=points.map(([x,z,y],i)=>({id:'r'+i,x:independent?x*40:x,z:independent?z:z*20,y,split:'train'}));
 if(p.move===1)rows[0].x+=independent?8:.4;
 if(p.move===2)rows[2].x+=independent?24:.6;
 if(p.outlier)rows.push({id:'noise',x:independent?-40:-1.5,z:independent?-2:55,y:1,split:'train'});
 const held=independent?[[-2,-1,-1],[-1,1,-1],[-.5,2,-1],[1,-2,1],[1.5,0,1],[2,2,1]]:[[-1.4,-1,-1],[-1.5,1,-1],[-1.5,2,-1],[1.4,-1,1],[1.5,1,1],[.8,2,1]];
 return rows.concat(held.map(([x,z,y],i)=>({id:'v'+i,x:independent?x*40:x,z:independent?z:z*20,y,split:'validation'})));
}
export function transformFor(rows,scaled){const t=rows.filter(r=>r.split==='train');const mean=[0,0],scale=[1,1];if(scaled)for(const [j,k]of ['x','z'].entries()){mean[j]=t.reduce((s,r)=>s+r[k],0)/t.length;scale[j]=Math.sqrt(t.reduce((s,r)=>s+(r[k]-mean[j])**2,0)/t.length)||1;}return {mean,scale,apply:r=>[(r.x-mean[0])/scale[0],(r.z-mean[1])/scale[1]]};}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
export function fitSVM(rows,p){
 validateSVM(p);const transform=transformFor(rows,p.scaled),t=rows.filter(r=>r.split==='train'),X=t.map(transform.apply),a=t.map(()=>0),w=[0,0],C=p.C;let iterations=0;
 for(;iterations<50000;iterations++){
  let best=null;
  for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){
   const yi=t[i].y,yj=t[j].y,d=[X[i][0]-X[j][0],X[i][1]-X[j][1]],eta=dot(d,d),g=yi-yj-dot(w,d);
   const bi=yi===1?[-a[i],C-a[i]]:[a[i]-C,a[i]],bj=yj===1?[a[j]-C,a[j]]:[-a[j],C-a[j]];
   const lo=Math.max(bi[0],bj[0]),hi=Math.min(bi[1],bj[1]),step=eta>1e-18?Math.max(lo,Math.min(hi,g/eta)):(g>0?hi:lo),gain=g*step-.5*eta*step*step;
   if(gain>1e-16&&(!best||gain>best.gain))best={i,j,d,step,gain};
  }
  if(!best)break;const {i,j,d,step}=best;a[i]+=t[i].y*step;a[j]-=t[j].y*step;w[0]+=step*d[0];w[1]+=step*d[1];
 }
 const eps=1e-7,free=t.map((r,i)=>({r,i})).filter(({i})=>a[i]>eps&&a[i]<C-eps);let b;
 if(free.length)b=free.reduce((s,{r,i})=>s+r.y-dot(w,X[i]),0)/free.length;
 else {let lo=-Infinity,hi=Infinity;for(let i=0;i<t.length;i++){const v=t[i].y-dot(w,X[i]);if((t[i].y===1&&a[i]<eps)||(t[i].y===-1&&a[i]>C-eps))lo=Math.max(lo,v);else hi=Math.min(hi,v);}b=(lo+hi)/2;}
 const norm=Math.hypot(...w),predictions=rows.map(r=>{const coordinates=transform.apply(r),score=dot(w,coordinates)+b,functional=r.y*score;return {...r,coordinates,score,prediction:score>=0?1:-1,functional,hinge:Math.max(0,1-functional),distance:norm?score/norm:0,support:r.split==='train'&&a[t.indexOf(r)]>eps};});
 const error=split=>{const q=predictions.filter(r=>r.split===split);return q.filter(r=>r.prediction!==r.y).length/q.length;};
 const objective=.5*norm**2+C*predictions.filter(r=>r.split==='train').reduce((s,r)=>s+r.hinge,0),dual=a.reduce((s,v)=>s+v,0)-.5*norm**2;
 return {rows,predictions,w,b,alpha:a,transform,norm,margin:2/norm,train:error('train'),validation:error('validation'),supports:predictions.filter(r=>r.support),violations:predictions.filter(r=>r.split==='train'&&r.functional<1-1e-5),iterations,gap:objective-dual};
}
const cache=new Map();
export function svmResult(mode,p){const key=JSON.stringify([mode,p]);if(!cache.has(key)){if(cache.size>150)cache.clear();cache.set(key,fitSVM(svmDataset(mode,p),p));}return cache.get(key);}
export function candidates(){const rows=svmDataset('guided').filter(r=>r.split==='train').map(r=>({...r,z:r.z/20}));return [{name:'A · close shave',w:[1,0],b:.85},{name:'B · centered',w:[1,0],b:0},{name:'C · tilted',w:[1,.55],b:0}].map(p=>({...p,rows,distances:rows.map(r=>(p.w[0]*r.x+p.w[1]*r.z+p.b)/Math.hypot(...p.w)),nearest:Math.min(...rows.map(r=>Math.abs(p.w[0]*r.x+p.w[1]*r.z+p.b)/Math.hypot(...p.w)))}));}
export function svmAdequate(r,c){return r.validation<=1/3&&new Set(c.history.map(h=>h.settings.C)).size>=2&&new Set(c.history.map(h=>h.settings.scaled)).size===2&&c.settings.outlier;}



