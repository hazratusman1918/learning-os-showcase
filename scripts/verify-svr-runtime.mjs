import fs from 'node:fs';import assert from 'node:assert/strict';import {loadPyodide} from '../public/vendor/pyodide/pyodide.mjs';import grid from '../public/svr-grid.mjs';
const py=await loadPyodide({indexURL:process.cwd()+'/public/vendor/pyodide/'});await py.loadPackage('scikit-learn');
py.globals.set('grid_json',JSON.stringify(grid));
const code=String.raw`import json, warnings, numpy as np
from sklearn.svm import SVR
from sklearn.preprocessing import StandardScaler
g=json.loads(grid_json);max_error=0.;checked=0
for state in g['states']:
    rows=g['datasets'][state['mode']];t=[r for r in rows if r['split']=='train'];X=np.array([r['features'] for r in t]);y=np.array([r['y'] for r in t]);A=np.array([r['features'] for r in rows]);p=state['settings']
    scaler=StandardScaler().fit(X) if p['scaled'] else None
    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter('always')
        model=SVR(kernel=p['kernel'],C=p['C'],epsilon=p['epsilon'],gamma=p['gamma'],tol=1e-6,max_iter=200000).fit(scaler.transform(X) if scaler else X,y)
    predicted=model.predict(scaler.transform(A) if scaler else A)
    error=float(np.max(np.abs(predicted-state['predictions'])));max_error=max(max_error,error)
    assert error<1e-9
    assert np.array_equal(model.support_,state['support'])
    assert np.allclose(model.dual_coef_[0],state['dual'],atol=1e-10)
    assert model.fit_status_==state['status']
    checked+=1
json.dumps(dict(comparisons=checked,maxPredictionDifference=max_error,converged=sum(s['status']==0 for s in g['states']),nonconverged=sum(s['status']!=0 for s in g['states'])))
`;
const results=JSON.parse(await py.runPythonAsync(code));assert.equal(results.comparisons,grid.states.length);fs.writeFileSync('outputs/svr-quality/runtime-agreement.json',JSON.stringify({at:new Date().toISOString(),runtime:grid.runtime,...results},null,2));console.log(results);
