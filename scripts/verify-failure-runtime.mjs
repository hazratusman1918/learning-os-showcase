import fs from 'node:fs';import {loadPyodide} from '../public/vendor/pyodide/pyodide.mjs';import {failureResult,failureDefaults,failureClassifier} from '../public/failure-model.mjs';
const cases=[];for(const mode of ['guided','independent'])for(const split of ['random','time'])for(const degree of [1,2,5])for(const sample of [24,48,96])for(const representation of [0,1])for(const leak of [0,1]){const settings={...failureDefaults(mode),track:'regression',split,degree,sample,representation,leak},r=failureResult(mode,settings);cases.push({mode,settings,rows:r.rows,predictions:r.predictions.map(x=>x.prediction),metrics:r.metrics,mean:r.model.mean,scale:r.model.scale});}
const py=await loadPyodide({indexURL:process.cwd()+'/public/vendor/pyodide/'});await py.loadPackage('scikit-learn');py.globals.set('payload',JSON.stringify({cases,classifier:failureClassifier}));
const result=JSON.parse(await py.runPythonAsync(String.raw`import json,numpy as np
from sklearn.linear_model import LinearRegression,LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error,mean_squared_error,confusion_matrix
p=json.loads(payload);maximum=0.;checks=0
for c in p['cases']:
    rows=c['rows'];t=[r for r in rows if r['split']=='train'];d=c['settings']['degree'];rep=c['settings']['representation'];leak=c['settings']['leak']
    scaler=StandardScaler().fit(np.array([[r['x']] for r in t]))
    assert abs(scaler.mean_[0]-c['mean'])<1e-10
    def design(rs):
        u=scaler.transform(np.array([[r['x']] for r in rs]))[:,0]
        columns=[u**k for k in range(1,d+1)]
        if rep:columns.extend([np.array([r['z'] for r in rs]),np.array([r['z'] for r in rs])*u])
        if leak:columns.append(np.array([r['y'] for r in rs]))
        return np.array(columns).T
    model=LinearRegression().fit(design(t),[r['y'] for r in t]);pred=model.predict(design(rows))
    error=float(np.max(np.abs(pred-c['predictions'])));maximum=max(maximum,error);assert error<1e-6,(c['settings'],error)
    for split in ['train','validation']:
        ix=[i for i,r in enumerate(rows) if r['split']==split];actual=[rows[i]['y'] for i in ix]
        assert abs(mean_absolute_error(actual,pred[ix])-c['metrics'][split]['mae'])<1e-6
        assert abs(np.sqrt(mean_squared_error(actual,pred[ix]))-c['metrics'][split]['rmse'])<1e-6
    checks+=1
g=p['classifier'];rows=g['rows'];t=[r for r in rows if r['split']=='train']
for leak in [0,1]:
    X=np.array([r['features']+([r['postOutcome']] if leak else []) for r in t]);A=np.array([r['features']+([r['postOutcome']] if leak else []) for r in rows]);y=[r['y'] for r in t]
    model=Pipeline([('scale',StandardScaler()),('model',LogisticRegression(C=1,max_iter=1000,tol=1e-9,random_state=13))]).fit(X,y)
    scores=model.predict_proba(A)[:,1];assert np.allclose(scores,g['fits'][str(leak)]['scores'],atol=1e-10)
    checks+=1
json.dumps(dict(comparisons=checks,regressionComparisons=len(p['cases']),classifierComparisons=2,maxPredictionDifference=maximum))
`));
fs.writeFileSync('outputs/model-failure-quality/runtime-agreement.json',JSON.stringify({at:new Date().toISOString(),runtime:'bundled sklearn 1.6.1',...result},null,2));console.log(result);
