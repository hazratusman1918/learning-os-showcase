/** Bounded teaching fits: SSE/(2n) + alpha*ratio*L1 + alpha*(1-ratio)*L2/2; centered, unpenalized intercept. */
export const ELASTIC_ALPHAS=[0,.03,.15,.6,2,32,80000];
export const ELASTIC_RATIOS=[0,.25,.5,.75,1];
export const ACTIVE_TOL=1e-8;
export const elasticDefaults=()=>({alpha:0,l1_ratio:.5,scaled:true,variation:0,units:0});
export function validateElastic(p){if(!ELASTIC_ALPHAS.includes(p.alpha)||!ELASTIC_RATIOS.includes(p.l1_ratio)||typeof p.scaled!=='boolean'||![0,1].includes(p.variation)||![0,1].includes(p.units))throw Error('Use the displayed strength, scaling, sample and units.');}
export const softThreshold=(rho,alpha)=>Math.sign(rho)*Math.max(Math.abs(rho)-alpha,0);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
export function elasticSchema(mode='guided',units=0){return mode==='guided'?{names:['Machine load','Load sensor B','Temperature','Cooling demand','Vibration'],units:['index',units?'milli-index':'index','°C','index','mm/s'],changed:1,factor:units?1000:1,pair:[0,1]}:{names:['Building area','Population','Population proxy','Utilization','Weather','Meter noise'],units:[units?'m²':'100 m²','hundreds','index','fraction','°C','index'],changed:0,factor:units?100:1,pair:[1,2]};}
export function elasticDataset(mode='guided',p=elasticDefaults()){
 const ind=mode==='independent',schema=elasticSchema(mode,p.units);
 return Array.from({length:40},(_,i)=>{const t=1.4*Math.sin(i*.91),u=Math.sin(i*2.37),v=Math.cos(i*1.71),q=Math.cos(i*.37),h=Math.sin(i*1.17),noise=Math.sin(i*2.91),split=i%4===0?'validation':'train';
 const features=ind?[2+.8*q,4+2*t,10+4*(t+.3*u),.6+.2*h,20+5*v,10+noise]:[5+2*t,5+2*(t+.2*u),20+5*v,3+q,2+.5*h];
 features[schema.changed]*=schema.factor;
 const y=(ind?100+.4*q+5*t+3*h-6*v:50+4*t+2*v+1.3*q)+.15*noise+(split==='train'?(ind?(p.variation?1.8:-.8)*u+.55*noise:(p.variation?.95:-.5)*u+.1*h):0);
 return {id:'r'+i,case:mode,features,x:features[0],y,split};});
}function solve(A,b){const n=b.length,a=A.map((r,i)=>[...r,b[i]]);for(let j=0;j<n;j++){let k=j;for(let i=j+1;i<n;i++)if(Math.abs(a[i][j])>Math.abs(a[k][j]))k=i;[a[k],a[j]]=[a[j],a[k]];if(Math.abs(a[j][j])<1e-13)throw Error('Singular OLS teaching data');const d=a[j][j];for(let t=j;t<=n;t++)a[j][t]/=d;for(let i=0;i<n;i++)if(i!==j){const z=a[i][j];for(let t=j;t<=n;t++)a[i][t]-=z*a[j][t];}}return a.map(r=>r[n]);}
export function fitElastic(rows,p,{maxIter=100000,tol=1e-10}={}){
 validateElastic(p);const train=rows.filter(r=>r.split==='train'),n=train.length,d=train[0]?.features.length;
 if(!d||n<=d||train.some(r=>r.features.length!==d||![r.y,...r.features].every(Number.isFinite)))throw Error('Use finite matching training rows.');
 const means=Array.from({length:d},(_,j)=>mean(train.map(r=>r.features[j]))),scales=means.map((m,j)=>p.scaled?Math.sqrt(mean(train.map(r=>(r.features[j]-m)**2)))||1:1),my=mean(train.map(r=>r.y));
 const X=train.map(r=>r.features.map((x,j)=>(x-means[j])/scales[j])),y=train.map(r=>r.y-my),G=means.map((_,j)=>means.map((_,k)=>mean(X.map(r=>r[j]*r[k])))),rhs=means.map((_,j)=>mean(X.map((r,i)=>r[j]*y[i]))),signalMax=Math.max(...rhs.map(Math.abs)),l1Strength=p.alpha*p.l1_ratio,l2Strength=p.alpha*(1-p.l1_ratio),alphaMax=p.l1_ratio>0?signalMax/p.l1_ratio:Infinity;
 let coef=(p.alpha===0||p.l1_ratio===0)?solve(G.map((r,j)=>r.map((v,k)=>v+(j===k?l2Strength:0))),rhs):Array(d).fill(0),iterations=0,kkt=Infinity,converged=false;
 const residualKKT=()=>Math.max(...coef.map((w,j)=>{const g=G[j].reduce((s,v,k)=>s+v*coef[k],0)-rhs[j]+l2Strength*w;return w!==0?Math.abs(g+l1Strength*Math.sign(w)):Math.max(0,Math.abs(g)-l1Strength);}));
 if(p.alpha===0||p.l1_ratio===0){kkt=residualKKT();converged=kkt<=tol*Math.max(1,signalMax);}
 else for(iterations=1;iterations<=maxIter;iterations++){
  for(let j=0;j<d;j++){const rho=rhs[j]-G[j].reduce((s,v,k)=>s+(j===k?0:v*coef[k]),0);coef[j]=G[j][j]+l2Strength===0?0:softThreshold(rho,l1Strength)/(G[j][j]+l2Strength);}
  kkt=residualKKT();if(kkt<=tol*Math.max(1,signalMax)){converged=true;break;}
 }
 const rawCoef=coef.map((w,j)=>w/scales[j]),rawIntercept=my-rawCoef.reduce((s,w,j)=>s+w*means[j],0);
 return {coef,rawCoef,rawIntercept,intercept:p.scaled?my:rawIntercept,means,scales,n,alpha:p.alpha,scaled:p.scaled,iterations:Math.min(iterations,maxIter),kkt,normalizedKKT:kkt/Math.max(1,signalMax),converged,alphaMax,signalMax,l1Strength,l2Strength,l1_ratio:p.l1_ratio,active:coef.filter(w=>Math.abs(w)>ACTIVE_TOL).length,exactZeros:coef.filter(w=>w===0).length,tiny:coef.filter(w=>w!==0&&Math.abs(w)<=ACTIVE_TOL).length};
}
export const elasticPredict=(m,r)=>m.rawIntercept+r.features.reduce((s,x,j)=>s+x*m.rawCoef[j],0);
export function elasticResult(mode,p){const rows=elasticDataset(mode,p),model=fitElastic(rows,p),predictions=rows.map(r=>({...r,prediction:elasticPredict(model,r),contributions:r.features.map((x,j)=>(p.scaled?(x-model.means[j])/model.scales[j]:x)*model.coef[j])}));for(const r of predictions)r.residual=r.y-r.prediction;const error=s=>mean(predictions.filter(r=>r.split===s).map(r=>r.residual**2)),train=error('train'),validation=error('validation'),l1=model.coef.reduce((s,w)=>s+Math.abs(w),0),l2=model.coef.reduce((s,w)=>s+w*w,0),l1Value=model.l1Strength*l1,l2Value=model.l2Strength*l2/2;return {rows,model,predictions,schema:elasticSchema(mode,p.units),train,validation,l1,l2,l1Value,l2Value,objective:train/2+l1Value+l2Value};}
export const elasticPaths=(mode,p,axis='alpha')=>(axis==='alpha'?ELASTIC_ALPHAS:ELASTIC_RATIOS).map(value=>({value,...elasticResult(mode,{...p,[axis==='alpha'?'alpha':'l1_ratio']:value})}));
export function elasticAdequate(r,c){const h=c.history.map(x=>x.settings),mixed=new Set(h.filter(p=>p.alpha>0&&p.l1_ratio>0&&p.l1_ratio<1).map(p=>p.alpha+':'+p.l1_ratio));return r.model.converged&&r.model.active>0&&r.validation<elasticResult('independent',{...c.settings,alpha:80000,l1_ratio:1}).validation*.35&&h.some(p=>p.alpha===0)&&h.some(p=>p.alpha>0&&p.l1_ratio===0)&&h.some(p=>p.alpha>0&&p.l1_ratio===1)&&mixed.size>=2&&h.some(p=>p.scaled)&&h.some(p=>!p.scaled)&&h.some(p=>p.variation===1);}


