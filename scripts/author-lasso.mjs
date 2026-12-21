import fs from 'node:fs';
const id='sm-lasso-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const core=`import math

def linear_predict(features, weights, intercept):
    if len(features)!=len(weights):
        raise ValueError('Matching dimensions required')
    return intercept+sum(x*w for x,w in zip(features,weights))

def mse(actual, predicted):
    if not actual or len(actual)!=len(predicted):
        raise ValueError('Nonempty matching observations required')
    return sum((y-p)**2 for y,p in zip(actual,predicted))/len(actual)

def l1_norm(weights):
    return sum(abs(w) for w in weights)

def lasso_objective(features, targets, weights, intercept, alpha):
    if alpha<0 or not targets or len(features)!=len(targets):
        raise ValueError('Check alpha and batch dimensions')
    return mse(targets,[linear_predict(x,weights,intercept) for x in features])/2+alpha*l1_norm(weights)

def soft_threshold(rho, alpha):
    if alpha<0:
        raise ValueError('Nonnegative threshold required')
    return math.copysign(max(abs(rho)-alpha,0),rho)

def coordinate_update(column, remaining_targets, alpha):
    # Remaining targets exclude the intercept and all OTHER feature contributions.
    if not column or len(column)!=len(remaining_targets) or alpha<0:
        raise ValueError('Matching nonempty vectors and nonnegative alpha required')
    n=len(column)
    rho=sum(x*y for x,y in zip(column,remaining_targets))/n
    z=sum(x*x for x in column)/n
    return soft_threshold(rho,alpha)/z if z else 0.0
`;
const starter=`# Objective: MSE/2 + alpha*sum(abs(weights)); intercept is NOT penalized.
# coordinate_update receives one centered feature and remaining centered targets.
# Do not mutate any input. See the worked calculation, then implement these functions.
def linear_predict(features, weights, intercept):
    pass

def mse(actual, predicted):
    pass

def l1_norm(weights):
    pass

def lasso_objective(features, targets, weights, intercept, alpha):
    pass

def soft_threshold(rho, alpha):
    pass

def coordinate_update(column, remaining_targets, alpha):
    pass
`;
const demo=`
# Worked one-coordinate calculation: x=[-1,1], remaining=[-.4,.4].
# rho=.4, z=1. At alpha=.6: max(.4-.6,0)=0, so weight=0.
# At alpha=.2: weight=.2. Change the remaining targets and predict again.
print('Soft threshold:',soft_threshold(.4,.6))
print('Coordinate update:',coordinate_update([-1,1],[-.4,.4],.2))
print('Objective:',lasso_objective([[1,2],[2,1]],[4,3],[1,-.5],2,.2))
`;
const tests=`
import copy
assert linear_predict([2,-1],[.5,2],4)==3
assert mse([2,5],[1,7])==2.5
assert l1_norm([3,-1,0])==4
assert soft_threshold(.4,.6)==0 and soft_threshold(-.4,.6)==0
assert abs(soft_threshold(-1,.2)+.8)<1e-12
assert soft_threshold(.6,.6)==0
assert coordinate_update([0,0],[2,3],.1)==0
assert abs(coordinate_update([-2,2],[-1,1],.2)-.45)<1e-12
_X=[[1.,2.],[2.,-1.],[-1.,0.]];_y=[4.,0.,-2.];_w=[.3,-.4];_b=1.2
_saved=copy.deepcopy((_X,_y,_w))
_fit=mse(_y,[linear_predict(x,_w,_b) for x in _X])
assert abs(lasso_objective(_X,_y,_w,_b,.2)-(_fit/2+.14))<1e-12
assert lasso_objective(_X,_y,_w,_b,0)==_fit/2
# Moving target and intercept together leaves residuals/penalty unchanged.
assert abs(lasso_objective(_X,[y+9 for y in _y],_w,_b+9,.2)-lasso_objective(_X,_y,_w,_b,.2))<1e-12
_column=[-1.,1.,-2.,2.];_remaining=[-.3,.3,-.6,.6];_saved_col=_column.copy();_saved_rem=_remaining.copy()
_update=coordinate_update(_column,_remaining,.2)
def _one(w): return mse(_remaining,[w*x for x in _column])/2+.2*abs(w)
assert _one(_update)<=_one(0) and _one(_update)<=_one(.3)
assert _column==_saved_col and _remaining==_saved_rem and (_X,_y,_w)==_saved
for _bad in [lambda:linear_predict([1],[1,2],0),lambda:mse([],[]),lambda:soft_threshold(1,-1),lambda:coordinate_update([1],[],.1),lambda:lasso_objective(_X,_y,_w,_b,-1)]:
    try: _bad()
    except ValueError: pass
    else: raise AssertionError('Reject invalid dimensions or negative strength')
`;
const fit=`import numpy as np
import warnings
from sklearn.exceptions import ConvergenceWarning
from sklearn.linear_model import Lasso, LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

def fit_training(rows, settings):
    train=[r for r in rows if r['split']=='train']
    X=np.array([r['features'] for r in train],dtype=float)
    y=np.array([r['y'] for r in train],dtype=float)
    estimator=LinearRegression() if settings['alpha']==0 else Lasso(alpha=settings['alpha'],max_iter=100000,tol=1e-12,selection='cyclic')
    model=Pipeline([('scale',StandardScaler() if settings['scaled'] else 'passthrough'),('lasso',estimator)])
    with warnings.catch_warnings():
        warnings.simplefilter('error',ConvergenceWarning)
        model.fit(X,y)
    return model
`;
const bridge=`
model=fit_training(rows,settings)
train=[r for r in rows if r['split']=='train']; dev=[r for r in rows if r['split']=='validation']
X=np.array([r['features'] for r in train]);y=np.array([r['y'] for r in train])
D=np.array([r['features'] for r in dev]);dy=np.array([r['y'] for r in dev])
fitted=model.named_steps['lasso'];scaler=model.named_steps['scale']
Z=scaler.transform(X) if settings['scaled'] else X
pred=model.predict(X)
loss=float(np.mean((y-pred)**2)/2);penalty=float(np.abs(fitted.coef_).sum())
print('coef_:',fitted.coef_,'intercept_:',fitted.intercept_)
print('Active |weight| > 1e-8:',int(np.sum(np.abs(fitted.coef_)>1e-8)))
print('Exact zero:',int(np.sum(fitted.coef_==0)))
print('Fit half-MSE, L1, weighted penalty, objective:',loss,penalty,settings['alpha']*penalty,loss+settings['alpha']*penalty)
print('Training MSE:',2*loss,'Development MSE:',float(np.mean((dy-model.predict(D))**2)))
if settings['alpha']>0:
    print('n_iter_, dual_gap_:',fitted.n_iter_,fitted.dual_gap_)
    assert fitted.n_iter_<fitted.max_iter and fitted.dual_gap_<1e-8*max(1,float(np.var(y)))
else:
    print('OLS baseline uses LinearRegression, not Lasso(alpha=0).')
if settings['scaled']:
    print('Training-only means/scales:',scaler.mean_,scaler.scale_)
    raw_coef=fitted.coef_/scaler.scale_
    raw_intercept=fitted.intercept_-np.dot(raw_coef,scaler.mean_)
else:
    raw_coef=fitted.coef_;raw_intercept=fitted.intercept_
assert np.allclose(pred,X@raw_coef+raw_intercept)
`;
const libTests=`
import copy
assert np.allclose(pred,Z@fitted.coef_+fitted.intercept_)
if settings['scaled']:
    assert np.allclose(scaler.mean_,X.mean(axis=0))
    assert np.allclose(scaler.scale_,X.std(axis=0))
    assert abs(fitted.intercept_-y.mean())<1e-8
_saved_rows=copy.deepcopy(rows)
_changed=[dict(r,features=[x+10000 for x in r['features']],y=r['y']+999) if r['split']=='validation' else copy.deepcopy(r) for r in rows]
_other=fit_training(_changed,settings)
assert np.allclose(_other.predict(X),pred,atol=1e-7)
assert rows==_saved_rows
# Stationarity: nonzero weights balance signed L1 pressure; zeros stay within it.
_g=Z.T@(pred-y)/len(y)
assert abs(float(np.mean(pred-y)))<1e-7
for _j,_w in enumerate(fitted.coef_):
    if abs(_w)>1e-8:
        assert abs(_g[_j]+settings['alpha']*np.sign(_w))<1e-5
    else:
        assert abs(_g[_j])<=settings['alpha']+1e-5
`;
const extra=`
manual=lasso_objective(Z.tolist(),y.tolist(),fitted.coef_.tolist(),float(fitted.intercept_),settings['alpha'])
assert abs(manual-(loss+settings['alpha']*penalty))<1e-7
assert np.allclose([linear_predict(x.tolist(),fitted.coef_.tolist(),float(fitted.intercept_)) for x in Z],pred)
print('Changed-case objective reconstructed:',manual)
`;
const stages={question:['Useful predictions with fewer inputs?','Inspect four engineering measurements before choosing which a prediction rule should retain.'],mechanism:['Why can a weight become exactly zero?','Compare absolute and squared penalties, then work through a soft threshold before fitting many coordinates.'],experiment:['Feature Selection Laboratory','Predict, refit, inspect survival and development predictions, then explain the tradeoff.'],diagnosis:['Fewer features is not automatically better','Use computed fit, scaling and sample comparisons to diagnose underfitting and unstable selection.'],code:['Implement the sparsity mechanism','Build prediction, MSE, L1, the half-MSE objective, soft threshold and one simple coordinate update.'],library:['Inspect real offline Lasso fitting','Connect the mechanism to a training-only pipeline; verify convergence, coefficients and predictions.'],independent:['Changed case: property resource demand','Five new inputs, changed signal, units, correlation and noise require fresh comparisons and a justified selection.'],retrieval:['Transfer sparse-regression reasoning','Reconstruct assumptions and mechanisms in new contexts; guided completion is not mastery.']};
const diagnosis=[q('At low alpha, which evidence justifies removing an input?',['Its name sounds unimportant','Compare its fitted behavior, development predictions and sample sensitivity','Lowest training error proves every input is necessary'],1,'Predictive usefulness needs evidence, and may depend on other available inputs.'),q('Alpha=8 removes all guided inputs and raises both errors. What happened?',['Perfect feature selection','Underfitting: useful variation was removed','A new nonlinear relationship'],1,'The intercept-only prediction loses structure.'),q('The retained member of a correlated pair switches between A and B. What follows?',['The selected feature is the true cause','Selection can be sample-sensitive; inspect substitutions and prediction behavior','Lasso always stabilizes the subset'],1,'Overlapping measurements can substitute for one another.'),q('A proxy recorded in milli-units survives a raw fit. Why investigate scaling?',['Small raw coefficients cost less L1 for the same predictive contribution','Bigger units always add information','Scaling should fit all observations'],0,'Coordinate units affect the penalty; fit preprocessing on training only.'),q('A coefficient is exactly zero. What does this establish?',['The feature has no real-world value','The fitted rule does not use it at this alpha, with these other inputs and this sample','It cannot be correlated with the target'],1,'Zero is conditional on fitting choices, not causal proof.'),q('Why not choose the smallest training error or compare total objectives across alphas?',['Training-only selection rewards flexibility; objectives at different alpha encode different preferences','Both always give the best sparse model','Development data should fit the coefficients'],0,'Compare candidates using development outcomes and intended complexity; reserve final test data.')];
const independent=[q('Which overlap should you investigate in the property case?',['Machine load/cooling from the old problem','Occupancy and occupancy proxy using their values and sample comparison','No correlation can exist after scaling'],1,'The geometry and meanings have changed.'),q('What supports the final subset?',['A converged fit, sparse-useful tradeoff on development data and sensitivity checks','Any model with the most zeros','Only minimum training error'],0,'Real numerical evidence matters; explanations remain self-reviewed.'),q('What does a zero listing-code weight mean?',['No causality is proven; this fitted prediction rule does not use it','The code is universally meaningless','The target was not used during fitting'],0,'Avoid causal or universal interpretations of a selected subset.'),q('How should you compare equivalent floor-area units?',['Fit the scaler using all rows','Use training-only statistics and compare raw versus standardized fits','Choose alpha on a final test repeatedly'],1,'Changing units changes raw coefficient pressure, not the observations.')];
const retrieval=[q('For [−2,1], what are L1 and L2 costs?',['3 and 5','5 and 3','−1 and 5'],0,'Absolute sizes versus squared sizes.'),q('Why can Lasso set a weight exactly to zero?',['Soft threshold maps a range of weak residual signals to zero','It rounds all small coefficients after fitting','Its sigmoid saturates'],0,'Zero is part of the fitting mechanism.'),q('With ρ=−.7, z=1 and alpha=.5, one updated coefficient is:',['−.2','−1.2','0.7'],0,'Subtract the threshold from magnitude and restore the sign.'),q('What does a large alpha risk in a demand model?',['Removing useful inputs and underfitting','Guaranteed causal discovery','Always more active features'],0,'Complexity reduction can go too far.'),q('A length feature changes from meters to centimeters. What matters?',['Raw weights and L1 costs change; training-only scaling can restore comparable coordinates','Only the label changes','The target must be multiplied by 100'],0,'Penalties depend on feature units.'),q('Two redundant sensors exchange selected status after resampling. What should you conclude?',['Selection uncertainty requires inspection','One sensor is proven fraudulent','Lasso has no numerical solution'],0,'Substitutable predictors can have unstable identities.'),q('Which is the Lasso convention taught here?',['MSE/2 + alpha times absolute coefficients','MSE + alpha/n times squared coefficients','SSE minus absolute coefficients'],0,'Do not equate numerical alpha with Ridge’s differently normalized objective.'),q('Why exclude the intercept from the L1 penalty?',['The baseline offset is fitted separately; shifting the target should not penalize feature use','Intercepts cannot change','Only negative coefficients are penalized'],0,'Centering handles the baseline without regularizing it.'),q('Where should strength be selected?',['Development data; keep the final test untouched','Only training error','Refit preprocessing on development targets'],0,'Repeated comparisons use development evidence.'),q('When might a sparse Lasso rule be inappropriate?',['When many small effects matter or correlated selection is unstable','Whenever there are numeric features','Whenever the intercept is nonzero'],0,'The preference for sparsity is a modeling choice, not a universal truth.'),q('Does Ridge normally share Lasso’s exact-zero selection mechanism?',['No: squared pressure usually shrinks without forcing zeros','Yes: they differ only in names','Both are post-fit thresholds'],0,'Both change fitting, with different penalties and normalization.'),q('Can a zero coefficient prove a feature is not causal?',['No, zero depends on the other inputs, alpha and sample','Yes, provided training error is low','Yes, provided scaling is enabled'],0,'Prediction and causal inference are different tasks.')];
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can a useful predictor depend on fewer measurements?',simple:['Inspect redundant and weak inputs before naming sparse regression.','Balance half mean squared error against absolute coefficient size, then observe inputs switch off.'],mentalModel:'Prediction error + absolute-weight pressure → refit with soft thresholds → some exact zeros → prediction-versus-complexity tradeoff.',takeaway:'Lasso can select a sparse linear rule, but units, correlated substitutes, convergence and development evidence matter.',objectives:['Explain L1 and exact-zero weights using soft thresholds.','Inspect actual coefficient paths and feature survival.','Diagnose scaling, correlated selection and underfitting.','Implement objective and coordinate mechanics before a professional pipeline.','Justify a sparse model on changed development evidence without causal claims.'],vocabulary:[['Sparse model','A fitted rule with some exactly zero coefficients.'],['Soft threshold','Reduce signal magnitude by alpha, stop at zero, and restore its sign.']],sources:['Original synthetic engineering and property resource-demand cases.','Bundled sklearn Lasso implementation/docstrings: half-MSE plus alpha times L1, coordinate descent and dual-gap stopping.'],review:{kind:'investigation',prompt:'Why can a sparse rule change selected inputs across similar samples, and what does zero mean?',reference:'L1 fitting can switch off weights; correlated substitutes, units and alpha affect which remain. Zero does not establish causal irrelevance.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-ridge-investigation.json')).competencies).replaceAll('sm-ridge-investigation',id)),investigation:{kind:'lasso',status:'canonical',lessonNumber:10,lassoPrimer:true,question:'Can useful predictions need fewer inputs?',stages:Object.fromEntries(Object.entries(stages).map(([k,[title,text]])=>[k,{title,text}])),diagnosis,independent,retrieval,hints:['L1 adds absolute weights; never include the intercept.','Hold other feature contributions fixed: inspect the remaining target for one coordinate.','Subtract alpha from signal magnitude, stop at zero, restore sign, then divide by average squared feature.','Compare converged fits on development data, using training-only scaling; exact zero is not causal proof.'],coding:{guided:{goal:'Implement prediction, MSE, L1, half-MSE Lasso objective, soft threshold and a nonmutating one-coordinate update. Reject negative alpha and invalid batch dimensions.',starter:starter+demo,solution:core+demo,tests},library:{goal:'Fit training-only StandardScaler/Lasso, use ordinary LinearRegression at alpha zero, inspect actual convergence and reconstruct predictions.',starter:fit+bridge,solution:fit+bridge,tests:libTests},independent:{goal:'Implement the same mechanism on the changed five-feature case, fit a training-only pipeline, verify objective and convergence, and justify a sparse-useful selection using development evidence.',starter:starter+fit.replace(/    model.fit\(X,y\)/,'    model.fit(X,y)')+bridge+extra,solution:core+fit+bridge+extra,tests:tests+libTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Lasso Regression',module:'supervised',prerequisites:['sm-ridge-investigation','data-preprocessing'],difficulty:2,minutes:130,concepts:e.objectives,reviewTags:['supervised','lasso','sparsity','feature-selection'],attribution:'Original educational content.',recommendedPrevious:'sm-ridge-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-lasso-regression'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-ridge-regression')+1,0,{id:'supervised-lasso-regression',subjectId:'supervised',title:'10 Lasso Regression',lessons:[id]});c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–10: investigate numerical prediction, partitions, probabilities, neighborhoods, tree ensembles, sequential corrections, margins, categorical evidence, coefficient regularization and sparse feature selection through distinct mechanisms and offline libraries. Later lessons await approval.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
