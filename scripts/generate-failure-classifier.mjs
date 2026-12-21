import fs from 'node:fs';import {loadPyodide} from '../public/vendor/pyodide/pyodide.mjs';
const py=await loadPyodide({indexURL:process.cwd()+'/public/vendor/pyodide/'});await py.loadPackage('scikit-learn');
const code=String.raw`import json, math, numpy as np, sklearn
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import cross_validate, StratifiedKFold
rows=[]
for split,n in [('train',240),('validation',120)]:
 for i in range(n):
    y=int(i%20==0);phase=i+(241 if split=='validation' else 0)
    x=math.sin(phase*1.13)+.65*y;z=math.cos(phase*.37)
    rows.append(dict(id=('r' if split=='train' else 'v')+str(i),x=x,z=z,features=[x,z],y=y,split=split,group='high vibration' if x>.3 else 'ordinary vibration',postOutcome=y))
t=[r for r in rows if r['split']=='train'];y=np.array([r['y'] for r in t]);fits={}
for leak in [False,True]:
 X=np.array([r['features']+([r['postOutcome']] if leak else []) for r in t]);A=np.array([r['features']+([r['postOutcome']] if leak else []) for r in rows])
 model=Pipeline([('scale',StandardScaler()),('model',LogisticRegression(C=1,max_iter=1000,tol=1e-9,random_state=13))]).fit(X,y)
 m=model.named_steps['model'];s=model.named_steps['scale'];scores=model.predict_proba(A)[:,1]
 assert np.allclose(scores,1/(1+np.exp(-((A-s.mean_)/s.scale_@m.coef_[0]+m.intercept_[0]))))
 fits[str(int(leak))]=dict(scores=scores.tolist(),mean=s.mean_.tolist(),scale=s.scale_.tolist(),coef=m.coef_[0].tolist(),intercept=float(m.intercept_[0]),iterations=m.n_iter_.tolist())
X=np.array([r['features'] for r in t]);baseline=DummyClassifier(strategy='most_frequent').fit(X,y)
cv=cross_validate(Pipeline([('scale',StandardScaler()),('model',LogisticRegression(max_iter=1000,random_state=13))]),X,y,cv=StratifiedKFold(3,shuffle=True,random_state=13),scoring=['accuracy','recall'],return_train_score=True)
json.dumps(dict(runtime=sklearn.__version__,rows=rows,fits=fits,baseline=baseline.predict(np.array([r['features'] for r in rows])).tolist(),cv={k:v.tolist() for k,v in cv.items() if 'score' not in k and k not in ['fit_time','score_time']}))
`;
const g=JSON.parse(await py.runPythonAsync(code));fs.mkdirSync('outputs/model-failure-quality',{recursive:true});fs.writeFileSync('outputs/model-failure-quality/classifier-generation.py',code);fs.writeFileSync('public/failure-classifier.mjs','// Genuine bundled sklearn fits; postOutcome is intentionally impermissible.\nexport default '+JSON.stringify(g)+';\n');console.log('Generated two fitted classifiers and training-only cross-validation',g.cv);
