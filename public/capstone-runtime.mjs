import {dataset,developmentRows} from './capstone-model.mjs';
// Harness is educational validation, not a sandbox against deliberate tampering.
export const harness=String.raw`
import json, time, warnings, numpy as np
from sklearn.base import clone
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, PolynomialFeatures
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, mean_absolute_error, mean_squared_error
from sklearn.utils.validation import check_is_fitted
from sklearn.exceptions import NotFittedError, ConvergenceWarning
_started=time.perf_counter()
_rows=_payload['rows']; _classification=_payload['case']=='equipment'
_train=[r for r in _rows if r['split']=='train']
_dev=[r for r in _rows if r['split']=='development']
_X=np.array([r['x'] for r in _train],dtype=float); _y=np.array([r['y'] for r in _train])
_D=np.array([r['x'] for r in _dev],dtype=float)
_model=build_model()
assert isinstance(_model,Pipeline), 'Return an unfitted sklearn Pipeline'
assert 2<=len(_model.steps)<=4, 'Use a bounded preprocessing pipeline'
assert isinstance(_model.steps[0][1],SimpleImputer), 'Imputation must be fitted inside the pipeline'
assert _model.steps[0][1].strategy in ('mean','median'), 'Use training mean or median imputation'
for _name,_step in _model.steps[:-1]:
    assert type(_step) in (SimpleImputer,StandardScaler,PolynomialFeatures), 'Use the supported studied preprocessing steps'
    if isinstance(_step,PolynomialFeatures):assert _step.degree in (1,2,3), 'Bound polynomial degree to 1–3'
_est=_model.steps[-1][1]; _family=type(_est).__name__
_allowed=['DummyClassifier','LogisticRegression','DecisionTreeClassifier','KNeighborsClassifier','RandomForestClassifier','GradientBoostingClassifier','SVC','GaussianNB'] if _classification else ['DummyRegressor','LinearRegression','Ridge','Lasso','ElasticNet','DecisionTreeRegressor','KNeighborsRegressor','RandomForestRegressor','GradientBoostingRegressor','SVR']
assert _family in _allowed and type(_est).__module__.startswith('sklearn.'), 'Use an appropriate previously studied estimator'
for _step in [_s for _,_s in _model.steps]:
    try:check_is_fitted(_step)
    except NotFittedError:pass
    else:raise AssertionError('Return an unfitted pipeline; the harness owns the fitting boundary')
_params=_model.get_params(deep=True)
for _key,_value in _params.items():
    if _key.endswith('random_state'):assert isinstance(_value,int), 'Set explicit integer random_state'
    if _key.endswith('n_jobs'):assert _value==1, 'Set n_jobs=1 for bounded offline fitting'
    if _key.endswith('n_estimators'):assert 1<=_value<=120, 'Bound ensembles to 120 estimators'
    if _key.endswith('degree'):assert 1<=_value<=3, 'Bound degree'
    if _key.endswith('max_depth'):assert _value is not None and 1<=_value<=12, 'Set explicit max_depth from 1–12'
    if _key.endswith('max_iter'):assert 1<=_value<=5000, 'Bound max_iter to 5000'
if _family=='DummyClassifier':
    assert _est.strategy=='most_frequent', 'Use a majority baseline'
    assert _payload['threshold']>0, 'A zero threshold would turn the majority-negative baseline into all-positive decisions'
if _family=='DummyRegressor':assert _est.strategy=='mean', 'Use a training-mean baseline'
with warnings.catch_warnings():
    warnings.simplefilter('error',ConvergenceWarning)
    _model.fit(_X,_y)
    _again=clone(_model).fit(_X,_y)
def _values(model,X):
    if _classification:
        assert hasattr(model,'predict_proba'), 'For threshold studies enable predict_proba (SVC probability=True)'
        return model.predict_proba(X)[:,list(model.classes_).index(1)]
    return model.predict(X)
_values_dev=_values(_model,_D)
assert np.isfinite(_values_dev).all(), 'Predictions must be finite'
assert np.allclose(_values_dev,_values(_again,_D),rtol=1e-7,atol=1e-7), 'Reconstruction must reproduce development predictions'
_expected=np.nanmedian(_X,axis=0) if _model.steps[0][1].strategy=='median' else np.nanmean(_X,axis=0)
assert np.allclose(_model.steps[0][1].statistics_,_expected), 'Imputation must use training statistics only'
def _metrics(rows,values):
    y=np.array([r['y'] for r in rows]); p=(values>=_payload['threshold']).astype(int) if _classification else values
    if _classification:
        tn,fp,fn,tp=confusion_matrix(y,p,labels=[0,1]).ravel()
        return dict(n=len(y),tp=int(tp),tn=int(tn),fp=int(fp),fn=int(fn),accuracy=accuracy_score(y,p),precision=precision_score(y,p,zero_division=0),recall=recall_score(y,p,zero_division=0),f1=f1_score(y,p,zero_division=0))
    return dict(n=len(y),mae=mean_absolute_error(y,p),mse=mean_squared_error(y,p),rmse=float(np.sqrt(mean_squared_error(y,p))),bias=float(np.mean(y-p)))
_result=dict(family=_family,config={k:repr(v) for k,v in _params.items() if '__' in k},train=_metrics(_train,_values(_model,_X)),development=_metrics(_dev,_values_dev),values=[float(v) for v in _values_dev],baseline=_family.startswith('Dummy'),imputation=_model.steps[0][1].statistics_.tolist(),split='duplicate-grouped seeded 60/20/20; class-stratified for equipment',seconds=time.perf_counter()-_started,sklearn=__import__('sklearn').__version__)
if _payload.get('final'):
    assert np.allclose(_values_dev,_payload['expected'],rtol=1e-6,atol=1e-6), 'Committed source no longer reproduces the selected run'
    _test=[r for r in _rows if r['split']=='test']
    _v=_values(_model,np.array([r['x'] for r in _test],dtype=float))
    assert np.isfinite(_v).all(), 'Final predictions must be finite'
    _result['test']=_metrics(_test,_v)
    _result['testSlices']={g:_metrics([r for r in _test if r['group']==g],np.array([v for r,v in zip(_test,_v) if r['group']==g])) for g in set(r['group'] for r in _test)}
print('CAPSTONE_RESULT:'+json.dumps(_result,separators=(',',':'),allow_nan=False))
`;
export function program(id,code,threshold=.5,final=false,expected=[]){const payload={case:id,rows:final?dataset(id):developmentRows(id),threshold,final,expected};return {code:'import json\n# sklearn imports enable the existing offline dependency loader.\nimport sklearn\n'+code,tests:'_payload=json.loads('+JSON.stringify(JSON.stringify(payload))+')\n'+harness};}
export function parseResult(out){if(!out?.ok)throw Error('Execution failed; no validated run was recorded.');const lines=(out.output||'').split('\n').filter(l=>l.startsWith('CAPSTONE_RESULT:'));if(lines.length!==1)throw Error('Missing or ambiguous computed result. Keep printed output concise.');return JSON.parse(lines[0].slice(16));}
