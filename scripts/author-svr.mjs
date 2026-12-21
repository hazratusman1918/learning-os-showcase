import fs from 'node:fs';
const id='sm-svr-investigation';
const core=String.raw`import math
def residual(actual, predicted):
    if not all(math.isfinite(x) for x in [actual,predicted]): raise ValueError('Finite values required')
    return actual-predicted
def absolute_error(actual, predicted):
    return abs(residual(actual,predicted))
def epsilon_loss(actual, predicted, epsilon):
    if not math.isfinite(epsilon) or epsilon<0: raise ValueError('Nonnegative finite epsilon required')
    return max(0,absolute_error(actual,predicted)-epsilon)
def aggregate_loss(actual, predicted, epsilon):
    if not actual or len(actual)!=len(predicted): raise ValueError('Matching nonempty observations required')
    return sum(epsilon_loss(y,p,epsilon) for y,p in zip(actual,predicted))
def linear_predict(features, weights, intercept):
    if not features or len(features)!=len(weights): raise ValueError('Matching dimensions required')
    if not all(math.isfinite(x) for x in [*features,*weights,intercept]): raise ValueError('Finite values required')
    return sum(x*w for x,w in zip(features,weights))+intercept
def linear_objective(weights, actual, predicted, C, epsilon):
    if not math.isfinite(C) or C<=0: raise ValueError('Positive C required')
    return .5*sum(w*w for w in weights)+C*aggregate_loss(actual,predicted,epsilon)
def rbf(a,b,gamma):
    if not a or len(a)!=len(b) or not math.isfinite(gamma) or gamma<=0: raise ValueError('Valid dimensions and gamma required')
    if not all(math.isfinite(x) for x in [*a,*b]): raise ValueError('Finite coordinates required')
    return math.exp(-gamma*sum((x-y)**2 for x,y in zip(a,b)))
def reconstruct(query, supports, dual, intercept, gamma):
    if len(supports)!=len(dual): raise ValueError('One dual coefficient per support required')
    return intercept+sum(d*rbf(s,query,gamma) for s,d in zip(supports,dual))
`;
const tests=String.raw`
import copy
assert residual(4,6)==-2 and absolute_error(4,6)==2
assert epsilon_loss(10,8,1)==1 and epsilon_loss(9,8,1)==0 and epsilon_loss(8.5,8,1)==0
assert aggregate_loss([10,9,8],[8,8,8],1)==1
assert linear_predict([2,3],[4,-1],5)==10
assert linear_objective([2,-1],[10,9],[8,8],3,1)==5.5
assert abs(rbf([0,0],[1,2],.5)-math.exp(-2.5))<1e-12
assert abs(reconstruct([1],[[0],[2]],[2,-1],3,.5)-(3+math.exp(-.5)))<1e-12
_x=[2,3];_old=copy.deepcopy(_x);linear_predict(_x,[4,-1],5);assert _x==_old
for _fn in [lambda:epsilon_loss(1,2,-1),lambda:aggregate_loss([],[],1),lambda:aggregate_loss([1],[1,2],1),lambda:linear_predict([1],[1,2],0),lambda:rbf([1],[1,2],1),lambda:rbf([1],[2],0),lambda:reconstruct([1],[[1]],[],0,1),lambda:epsilon_loss(float('nan'),1,1)]:
    try: _fn();raise AssertionError('Invalid input accepted')
    except ValueError: pass
`;
const starter=core.replace(/return [^\n]+/g,'raise NotImplementedError("Implement this mechanism")');
const fit=String.raw`import numpy as np
import warnings
from sklearn.svm import SVR
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
def fit_training(rows, settings):
    training=[r for r in rows if r['split']=='train']
    X=np.array([r['features'] for r in training]); y=np.array([r['y'] for r in training])
    model=Pipeline([('scale',StandardScaler() if settings['scaled'] else 'passthrough'),('svr',SVR(kernel=settings['kernel'],C=settings['C'],epsilon=settings['epsilon'],gamma=settings['gamma'],tol=1e-6,max_iter=200000))])
    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter('always');model.fit(X,y)
    for warning in caught: print('FIT WARNING:',str(warning.message))
    if model.named_steps['svr'].fit_status_!=0: raise ValueError('SVR did not converge; change settings')
    return model
model=fit_training(rows,settings)
svr=model.named_steps['svr']; X=np.array([r['features'] for r in rows])
coordinates=model.named_steps['scale'].transform(X) if settings['scaled'] else X
K=coordinates@svr.support_vectors_.T if settings['kernel']=='linear' else np.exp(-settings['gamma']*np.sum((coordinates[:,None,:]-svr.support_vectors_[None,:,:])**2,axis=2))
reconstructed=K@svr.dual_coef_[0]+svr.intercept_[0]
print('Support training indices:',svr.support_)
print('Support count:',svr.n_support_,'status:',svr.fit_status_,'iterations:',svr.n_iter_)
print('Predictions:',model.predict(X))
print('Maximum reconstruction error:',np.max(np.abs(model.predict(X)-reconstructed)))
if settings['kernel']=='linear': print('Linear weights:',svr.coef_)
`;
const libTests=String.raw`
import copy
assert np.allclose(model.predict(X),reconstructed,atol=1e-7)
assert svr.fit_status_==0
assert len(svr.support_)==len(svr.dual_coef_[0])==svr.n_support_[0]
_changed=copy.deepcopy(rows)
for _r in _changed:
    if _r['split']=='validation': _r['features']=[x+1000 for x in _r['features']];_r['y']+=10000
_second=fit_training(_changed,settings)
assert np.allclose(model.predict(X),_second.predict(X),atol=1e-9)
assert np.array_equal(svr.support_,_second.named_steps['svr'].support_)
if settings['scaled']:
    assert np.allclose(model.named_steps['scale'].mean_,np.mean([r['features'] for r in rows if r['split']=='train'],axis=0))
`;
const changed=String.raw`
def heating_coordinates(temperature,occupancy,means,scales):
    if len(means)!=2 or len(scales)!=2 or any(x<=0 for x in scales): raise ValueError('Two positive training scales required')
    return [(temperature-means[0])/scales[0],(occupancy-means[1])/scales[1]]
def heating_predict(temperature,occupancy,means,scales,supports,dual,intercept,gamma):
    return reconstruct(heating_coordinates(temperature,occupancy,means,scales),supports,dual,intercept,gamma)
`;
const changedTests=String.raw`
assert heating_coordinates(10,200,[5,100],[5,50])==[1,2]
assert abs(heating_predict(10,200,[5,100],[5,50],[[0,0],[1,2]],[2,-1],20,.5)-(19+2*math.exp(-2.5)))<1e-10
assert epsilon_loss(23,20,1)==2
try: heating_coordinates(1,2,[0,0],[0,1]);raise AssertionError('Zero scale accepted')
except ValueError: pass
`;
const q=(prompt,correct,wrong,explanation)=>({prompt,options:[correct,...wrong],correct:0,explanation});
const diagnosis=[
q('A wide tube has few violations but worse MSE. What should be checked?','Tolerance may ignore useful target variation',['Few violations prove high accuracy','The tube gives 95% coverage'],'Compare epsilon=5 with epsilon=1 on the fixed data and inspect both errors.'),
q('Small epsilon admits many supports. Does this prove failure?','No; inspect noise, fitting and development behavior',['Yes, every support is a mislabeled row','Yes, supports must be few'],'Small tolerance can chase measurement noise but the computed held-aside result matters.'),
q('C=.1 leaves high training and development errors. What test is useful?','Increase C on the same split and compare',['Train on development targets','Ignore training error'],'The evidence supports testing an overly strong flatness preference.'),
q('C=100 reduces training error. Is it necessarily the best choice?','No; compare development errors and stability',['Yes','Only support count matters'],'Strong penalties can fit noise; the observed trade-off is case-specific.'),
q('Linear residuals curve while RBF errors improve. What does that support?','The linear representation may be inadequate',['A guarantee for all future temperatures','Classification is required'],'Use a held-aside comparison; nonlinear fit can help here.'),
q('Very local gamma changes fit and held-aside errors. What next?','Compare locality settings with C and scaling fixed',['Always maximize gamma','Call gamma a target tolerance'],'Gamma controls similarity in fitted input coordinates.'),
q('Occupancy is hundreds while temperature is tens. Why inspect scaling?','Raw distances may be dominated by occupancy units',['Scaling must use all rows','Scaling changes epsilon to input units'],'Fit StandardScaler on training inputs only.'),
q('A new target falls outside the epsilon tube. Has a 95% interval failed?','No calibrated coverage was established',['Yes','Only if C is large'],'Epsilon is a loss tolerance in target units.'),
q('A query is beyond the observed temperature range. What is justified?','Treat the prediction as unverified extrapolation',['RBF proves physical truth there','Low training loss verifies it'],'Obtain observations in the new regime before claiming reliability.')];
const independent=[q('How should the heating scaler be fitted?','Only on training temperature and occupancy',['On both splits','On targets'],'Different feature scales require training-only treatment.'),q('Which coordinates belong in kernel reconstruction?','Query and supports in the same fitted coordinate system',['Raw query with scaled supports','Targets as coordinates'],'Use training means and scales.'),q('What supports a model choice?','Recorded comparisons, numerical errors and stated limits',['Largest C','Smallest epsilon'],'No single parameter setting is prescribed.'),q('What must be separated from machine checks?','Self-reviewed written reasoning',['Numerical loss','Support indices'],'The system verifies computations, not semantic truth of prose.')];
const retrieval=[q('A humidity target is 7, prediction 5, epsilon 2. Loss?','0',['2','4'],'Boundary loss is zero.'),q('A load target is 12, prediction 8, epsilon 1. Loss?','3',['4','1'],'Subtract tolerance from absolute error.'),q('Does an epsilon tube quantify uncertainty?','No, it defines an objective tolerance',['Yes, 95%','Yes, always calibrated'],'Coverage needs separate validation.'),q('What does increasing C do?','Increases the penalty weight on excess errors',['Always improves generalization','Changes target units'],'It changes the flatness/error trade-off.'),q('What is a support vector in SVR?','A training row with a solver-assigned nonzero dual coefficient',['Any development error','Every row outside a plot axis'],'Read support_ from the fitted solver.'),q('Can a boundary row be a support vector?','Yes',['Never','Only in classification'],'Numerical tolerances matter.'),q('What makes RBF more local?','Larger gamma in fixed coordinates',['Larger epsilon','More target units'],'Similarity decays faster with distance.'),q('Where should scaling be fitted?','Training inputs within the pipeline',['Combined splits','Final test targets'],'Protect evaluation boundaries.'),q('Does feature scaling change target epsilon units?','No',['Always','Only for RBF'],'Targets are not scaled here.'),q('How is a kernel prediction reconstructed?','Sum signed dual times kernel, plus intercept',['Count supports','Average targets without weights'],'Use fitted coordinates.'),q('Can a large training/development gap have multiple causes?','Yes; investigate sampling and fitting',['No, always one cause','No, ignore it'],'A symptom is evidence, not proof of cause.'),q('What should a nonzero fit_status_ trigger?','Inspect convergence warnings and revise configuration',['Hide the warning','Claim exact optimum'],'Do not present unconverged fitting as verified.'),q('How does RBF differ from polynomial expansion?','It uses similarity to supports rather than explicit polynomial columns',['It is the same transformation','It cannot curve'],'Both can model nonlinear relationships by different representations.'),q('After tuning repeatedly on development scores, what is needed?','A fresh final evaluation',['Call development an untouched test','Pick lowest training loss'],'Selection uses held-aside information.')];
const pairs=[['question','Which errors deserve attention?','Inspect the fitted calibration baseline and its residuals.'],['mechanism','From residual to epsilon loss','Calculate before revealing, then connect tolerance to the fitting objective.'],['experiment','ε-Tube & Support Vector Laboratory','Predict changes and inspect genuinely fitted support-vector models.'],['diagnosis','Diagnose SVR failure','Compare computed evidence before attempting explanations.'],['code','Build loss and kernel prediction','Implement mechanisms without writing a constrained optimizer.'],['library','Professional offline SVR','Fit the actual bundled pipeline and inspect solver attributes.'],['independent','Changed case: facility heating','Plan, compare models, reconstruct predictions and justify the evidence.'],['retrieval','Retrieve and transfer','Use changed contexts; delayed retention remains authoritative.']];
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can tolerating small errors produce a useful numerical prediction?',simple:['Inspect sensor calibration errors.','Balance function flatness against excess errors.'],mentalModel:'Input → training-fitted coordinates → kernel similarities → dual-weighted sum → target-unit tolerance.',takeaway:'Epsilon is a loss tolerance, not uncertainty; support identities and generalization must be inspected.',objectives:['Calculate epsilon-insensitive loss and a linear SVR objective.','Reconstruct predictions from genuine support vectors.','Compare C, epsilon, gamma and scaling on fixed splits.','Diagnose convergence and generalization limits.','Transfer SVR to two-feature heating demand.'],vocabulary:[['Epsilon','Target-unit tolerance in the loss.'],['Support vector','Training observation with nonzero fitted dual coefficient.'],['Gamma','RBF locality parameter in fitted input coordinates.']],sources:['Original deterministic sensor and facility scenarios.','Bundled sklearn 1.6.1 SVR runtime.'],review:{kind:'investigation',prompt:'How does tolerance differ from uncertainty, and how do supports reconstruct predictions?',reference:'Epsilon defines zero excess loss; prediction sums signed dual coefficients times kernels in fitted coordinates plus intercept. Coverage is not implied.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-polynomial-investigation.json')).competencies).replaceAll('sm-polynomial-investigation',id)),investigation:{kind:'svr',status:'canonical',lessonNumber:13,svrPrimer:true,question:'Can we tolerate small numerical errors while penalizing larger ones?',stages:Object.fromEntries(pairs.map(([k,title,text])=>[k,{title,text}])),diagnosis,independent,retrieval,hints:['Subtract epsilon from absolute residual, then clamp below at zero.','Use training-fitted coordinates for both supports and queries.','Compare fixed-split errors and convergence, not support count alone.'],coding:{guided:{goal:'Implement signed residual, absolute error, epsilon loss, aggregate loss, linear prediction, objective, RBF and kernel reconstruction. Validate inputs without mutating them.',starter,solution:core,tests},library:{goal:'Fit training-only StandardScaler/SVR and verify actual support identities, reconstruction, convergence and leakage isolation.',starter:fit,solution:fit,tests:libTests},independent:{goal:'Implement heating-specific coordinate transformation, epsilon loss and prediction reconstruction on changed scales. Written interpretation is checked separately by self-review.',starter:starter+changed.replace(/return [^\n]+/g,'raise NotImplementedError("Changed-case calculation")'),solution:core+changed,tests:tests+changedTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Support Vector Regression',module:'supervised',prerequisites:['sm-linear-investigation','sm-svm-investigation','sm-polynomial-investigation'],difficulty:2,minutes:140,concepts:e.objectives,reviewTags:['supervised','svr','kernels','generalization'],attribution:'Original educational content.',recommendedPrevious:'sm-polynomial-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-support-vector-regression'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-polynomial-regression')+1,0,{id:'supervised-support-vector-regression',subjectId:'supervised',title:'13 Support Vector Regression',lessons:[id]});c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–13 investigate supervised models through distinct mechanisms, including epsilon-tube regression and offline fitted kernels. Lesson 14 diagnosis is the next authorized implementation.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
