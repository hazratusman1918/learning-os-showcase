/** Bounded teaching fits: SSE/(2n) + alpha*L1; centered, unpenalized intercept. */
export const LASSO_ALPHAS=[0,.03,.15,.6,2,8,80,80000];
export const ACTIVE_TOL=1e-8;
export const lassoDefaults=()=>({alpha:0,scaled:true,variation:0,units:0});
export function validateLasso(p){if(!LASSO_ALPHAS.includes(p.alpha)||typeof p.scaled!=='boolean'||![0,1].includes(p.variation)||![0,1].includes(p.units))throw Error('Use the displayed strength, scaling, sample and units.');}
export const softThreshold=(rho,alpha)=>Math.sign(rho)*Math.max(Math.abs(rho)-alpha,0);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
export function lassoSchema(mode='guided',units=0){return mode==='guided'?{names:['Machine load','Load proxy','Cooling demand','Sensor jitter'],units:['index',units?'milli-index':'index','index','index'],changed:1,factor:units?1000:1}:{names:['Floor area','Occupancy','Occupancy proxy','Insulation','Listing code'],units:[units?'m²':'100 m²','people','index','rating','index'],changed:0,factor:units?100:1};}
export function lassoDataset(mode='guided',p=lassoDefaults()){
 const ind=mode==='independent',schema=lassoSchema(mode,p.units);
 return Array.from({length:40},(_,i)=>{const t=Math.sin(i*.91)*1.4,v=Math.cos(i*1.71),u=Math.sin(i*2.37),q=Math.cos(i*.37),noise=Math.sin(i*2.91),split=i%4===0?'validation':'train';
 const features=ind?[2+.8*q,4+2*t,10+4*(t+.22*u),3+v,20+3*noise]:[5+2*t,5+2*(t+.22*u),3+v,10+noise];
 features[schema.changed]*=schema.factor;
 const y=(ind?140+1.4*q+5*t-7*v:40+4*t+2*v)+(ind?.1:.25)*noise+(split==='train'?((p.variation?(ind?1.4:.98):-(ind?.65:.48))*u+(ind?.8*noise:0)):0);
 return {id:'r'+i,case:mode,features,x:features[0],y,split};});
}
function solve(A,b){const n=b.length,a=A.map((r,i)=>[...r,b[i]]);for(let j=0;j<n;j++){let k=j;for(let i=j+1;i<n;i++)if(Math.abs(a[i][j])>Math.abs(a[k][j]))k=i;[a[k],a[j]]=[a[j],a[k]];if(Math.abs(a[j][j])<1e-13)throw Error('Singular OLS teaching data');const d=a[j][j];for(let t=j;t<=n;t++)a[j][t]/=d;for(let i=0;i<n;i++)if(i!==j){const z=a[i][j];for(let t=j;t<=n;t++)a[i][t]-=z*a[j][t];}}return a.map(r=>r[n]);}
export function fitLasso(rows,p,{maxIter=100000,tol=1e-10}={}){
 validateLasso(p);const train=rows.filter(r=>r.split==='train'),n=train.length,d=train[0]?.features.length;
 if(!d||n<=d||train.some(r=>r.features.length!==d||![r.y,...r.features].every(Number.isFinite)))throw Error('Use finite matching training rows.');
 const means=Array.from({length:d},(_,j)=>mean(train.map(r=>r.features[j]))),scales=means.map((m,j)=>p.scaled?Math.sqrt(mean(train.map(r=>(r.features[j]-m)**2)))||1:1),my=mean(train.map(r=>r.y));
 const X=train.map(r=>r.features.map((x,j)=>(x-means[j])/scales[j])),y=train.map(r=>r.y-my),G=means.map((_,j)=>means.map((_,k)=>mean(X.map(r=>r[j]*r[k])))),rhs=means.map((_,j)=>mean(X.map((r,i)=>r[j]*y[i]))),alphaMax=Math.max(...rhs.map(Math.abs));
 let coef=p.alpha===0?solve(G,rhs):Array(d).fill(0),iterations=0,kkt=Infinity,converged=false;
 const residualKKT=()=>Math.max(...coef.map((w,j)=>{const g=G[j].reduce((s,v,k)=>s+v*coef[k],0)-rhs[j];return w!==0?Math.abs(g+p.alpha*Math.sign(w)):Math.max(0,Math.abs(g)-p.alpha);}));
 if(p.alpha===0){kkt=residualKKT();converged=kkt<=tol*Math.max(1,alphaMax);}
 else for(iterations=1;iterations<=maxIter;iterations++){
  for(let j=0;j<d;j++){const rho=rhs[j]-G[j].reduce((s,v,k)=>s+(j===k?0:v*coef[k]),0);coef[j]=G[j][j]===0?0:softThreshold(rho,p.alpha)/G[j][j];}
  kkt=residualKKT();if(kkt<=tol*Math.max(1,alphaMax)){converged=true;break;}
 }
 const rawCoef=coef.map((w,j)=>w/scales[j]),rawIntercept=my-rawCoef.reduce((s,w,j)=>s+w*means[j],0);
 return {coef,rawCoef,rawIntercept,intercept:p.scaled?my:rawIntercept,means,scales,n,alpha:p.alpha,scaled:p.scaled,iterations:Math.min(iterations,maxIter),kkt,normalizedKKT:kkt/Math.max(1,alphaMax),converged,alphaMax,active:coef.filter(w=>Math.abs(w)>ACTIVE_TOL).length,exactZeros:coef.filter(w=>w===0).length,tiny:coef.filter(w=>w!==0&&Math.abs(w)<=ACTIVE_TOL).length};
}
export const lassoPredict=(m,r)=>m.rawIntercept+r.features.reduce((s,x,j)=>s+x*m.rawCoef[j],0);
export function lassoResult(mode,p){const rows=lassoDataset(mode,p),model=fitLasso(rows,p),predictions=rows.map(r=>({...r,prediction:lassoPredict(model,r),contributions:r.features.map((x,j)=>(p.scaled?(x-model.means[j])/model.scales[j]:x)*model.coef[j])}));for(const r of predictions)r.residual=r.y-r.prediction;const error=s=>mean(predictions.filter(r=>r.split===s).map(r=>r.residual**2)),train=error('train'),validation=error('validation'),penalty=model.coef.reduce((s,w)=>s+Math.abs(w),0);return {rows,model,predictions,schema:lassoSchema(mode,p.units),train,validation,penalty,weightedPenalty:p.alpha*penalty,objective:train/2+p.alpha*penalty};}
export const lassoPaths=(mode,p)=>LASSO_ALPHAS.map(alpha=>({alpha,...lassoResult(mode,{...p,alpha})}));
export function lassoAdequate(r,c){const h=c.history.map(x=>x.settings),alphas=new Set(h.filter(p=>p.alpha>0).map(p=>p.alpha));return r.model.converged&&r.model.active>0&&r.model.active<r.schema.names.length&&r.validation<lassoResult('independent',{...c.settings,alpha:80000}).validation*.3&&h.some(p=>p.alpha===0)&&alphas.size>=2&&h.some(p=>p.scaled)&&h.some(p=>!p.scaled)&&h.some(p=>p.variation===1);}


