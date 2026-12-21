import fs from 'node:fs';
import {loadPyodide} from '../public/vendor/pyodide/pyodide.mjs';
const py=await loadPyodide({indexURL:process.cwd()+'/public/vendor/pyodide/'});
await py.loadPackage('scikit-learn');
const source=String.raw`
import json, math, warnings
import numpy as np
import sklearn
from sklearn.svm import SVR
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
assert sklearn.__version__ == '1.6.1'
datasets={}
for mode in ['guided','independent']:
    rows=[]
    for split,n in [('train',30),('validation',18)]:
        for i in range(n):
            u=(i+.35*(split=='validation'))/(n-1+.7*(split=='validation'))
            if mode=='guided':
                x=5+35*u
                features=[x]
                y=12+.65*x+5*math.sin((x-5)/35*math.pi*1.6)+.7*math.sin(i*2.3+(split=='validation'))
            else:
                x=-8+26*u
                z=20+((i*13+(7 if split=='validation' else 0))%31)*9
                features=[x,z]
                y=30-1.2*x+.025*z+.004*z*(10-x)+3*math.sin(x/6)+math.sin(i*1.7)*1.2
            rows.append(dict(id=('r' if split=='train' else 'v')+str(i),features=features,x=x,z=features[-1],y=y,split=split))
    datasets[mode]=rows
states=[]; baselines={}
for mode,rows in datasets.items():
    train=[r for r in rows if r['split']=='train']; X=np.array([r['features'] for r in train]); y=np.array([r['y'] for r in train]); allX=np.array([r['features'] for r in rows])
    base=LinearRegression().fit(X,y)
    baselines[mode]=dict(coef=base.coef_.tolist(),intercept=float(base.intercept_),predictions=base.predict(allX).tolist())
    for kernel in ['linear','rbf']:
      for C in [.1,10,100]:
       for epsilon in [.1,1,5]:
        for gamma in ([.5] if kernel=='linear' else [.05,.5,5]):
         for scaled in [False,True]:
            scaler=StandardScaler().fit(X) if scaled else None
            Z=scaler.transform(X) if scaled else X
            with warnings.catch_warnings(record=True) as caught:
                warnings.simplefilter('always')
                model=SVR(kernel=kernel,C=C,epsilon=epsilon,gamma=gamma,tol=1e-6,max_iter=200000).fit(Z,y)
            query=scaler.transform(allX) if scaled else allX
            predictions=model.predict(query)
            supports=model.support_vectors_; dual=model.dual_coef_[0]
            K=query@supports.T if kernel=='linear' else np.exp(-gamma*np.sum((query[:,None,:]-supports[None,:,:])**2,axis=2))
            reconstruction=K@dual+model.intercept_[0]
            assert np.max(np.abs(predictions-reconstruction))<1e-7
            states.append(dict(mode=mode,settings=dict(kernel=kernel,C=C,epsilon=epsilon,gamma=gamma,scaled=scaled),mean=scaler.mean_.tolist() if scaled else [0.]*X.shape[1],scale=scaler.scale_.tolist() if scaled else [1.]*X.shape[1],support=model.support_.tolist(),vectors=supports.tolist(),dual=dual.tolist(),intercept=float(model.intercept_[0]),coef=model.coef_[0].tolist() if kernel=='linear' else None,predictions=predictions.tolist(),status=int(model.fit_status_),iterations=int(model.n_iter_),warnings=[str(w.message) for w in caught],maxReconstructionError=float(np.max(np.abs(predictions-reconstruction)))))
json.dumps(dict(runtime='bundled Pyodide / sklearn '+sklearn.__version__,tol=1e-6,max_iter=200000,datasets=datasets,baselines=baselines,states=states))
`;
const grid=JSON.parse(await py.runPythonAsync(source));
fs.mkdirSync('outputs/svr-quality',{recursive:true});
fs.writeFileSync('outputs/svr-quality/grid-generation.py',source);
fs.writeFileSync('public/svr-grid.mjs','// Actual offline sklearn fits. Regenerate with scripts/generate-svr-grid.mjs.\nexport default '+JSON.stringify(grid)+';\n');
fs.writeFileSync('outputs/svr-quality/grid-generation.json',JSON.stringify({at:new Date().toISOString(),runtime:grid.runtime,count:grid.states.length,converged:grid.states.filter(s=>!s.status).length,warnings:grid.states.filter(s=>s.warnings.length).map(s=>({mode:s.mode,settings:s.settings,warnings:s.warnings})),maxReconstructionError:Math.max(...grid.states.map(s=>s.maxReconstructionError))},null,2));
console.log('Generated',grid.states.length,'genuine states;',grid.states.filter(s=>s.status).length,'nonconverged states retained and explicitly rejected by the lab.');
