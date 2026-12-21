import fs from 'node:fs';const id='sm-ridge-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const core=`import math

def linear_predict(features, weights, intercept):
    if len(features)!=len(weights):
        raise ValueError('Feature and coefficient lengths must agree')
    return intercept + sum(x*w for x,w in zip(features,weights))

def mse(actual, predicted):
    if not actual or len(actual)!=len(predicted):
        raise ValueError('Use nonempty, matching observations')
    return sum((y-p)**2 for y,p in zip(actual,predicted))/len(actual)

def coefficient_penalty(weights):
    return sum(w*w for w in weights)

def ridge_objective(features, targets, weights, intercept, alpha):
    if alpha<0:
        raise ValueError('alpha must be nonnegative')
    predictions=[linear_predict(x,weights,intercept) for x in features]
    return mse(targets,predictions) + alpha/len(targets)*coefficient_penalty(weights)

def ridge_step(features, targets, weights, intercept, alpha, rate):
    if not targets or len(features)!=len(targets) or alpha<0 or rate<=0:
        raise ValueError('Check batch, alpha and step size')
    errors=[linear_predict(x,weights,intercept)-y for x,y in zip(features,targets)]
    n=len(targets)
    dw=[2*sum(e*x[j] for e,x in zip(errors,features))/n+2*alpha*w/n for j,w in enumerate(weights)]
    db=2*sum(errors)/n
    return [w-rate*g for w,g in zip(weights,dw)], intercept-rate*db
`;
const starter=`# Implement the mean objective: MSE + (alpha/n)*sum(weights squared).
# The intercept is never penalized. Return new weights; do not mutate inputs.
def linear_predict(features, weights, intercept):
    pass

def mse(actual, predicted):
    pass

def coefficient_penalty(weights):
    pass

def ridge_objective(features, targets, weights, intercept, alpha):
    pass

def ridge_step(features, targets, weights, intercept, alpha, rate):
    pass
`;
const demo=`
X=[[1.,2.,-1.],[2.,1.,0.],[0.,-1.,1.]]
y=[4.,3.,-2.]
w=[1.,.5,-.2]
b=.3
print('Predictions:', [linear_predict(x,w,b) for x in X])
print('Coefficient penalty (no intercept):', coefficient_penalty(w))
print('Mean objective at alpha=2:', ridge_objective(X,y,w,b,2))
print('One small update:', ridge_step(X,y,w,b,2,.01))
`;
const tests=`
import copy, math
assert linear_predict([2,-1,3],[.5,2,-1],4)==0
assert mse([2,5],[1,7])==2.5
assert abs(coefficient_penalty([8.2,-7.6,.4])-125.16)<1e-10
_X=[[1.,2.],[2.,-1.],[-1.,0.]];_y=[4.,0.,-2.];_w=[.3,-.4];_b=1.2;_alpha=3.
_saved=copy.deepcopy((_X,_y,_w))
_fit=mse(_y,[linear_predict(x,_w,_b) for x in _X])
assert abs(ridge_objective(_X,_y,_w,_b,_alpha)-(_fit+_alpha/3*.25))<1e-10
assert ridge_objective(_X,_y,_w,_b,0)==_fit
_next,_nextb=ridge_step(_X,_y,_w,_b,_alpha,.001)
assert (_X,_y,_w)==_saved and _next is not _w
assert ridge_objective(_X,_y,_next,_nextb,_alpha)<ridge_objective(_X,_y,_w,_b,_alpha)
# Finite differences check the penalty scaling and unpenalized intercept.
_eps=1e-5
for _j in range(2):
    _plus=_w.copy();_minus=_w.copy();_plus[_j]+=_eps;_minus[_j]-=_eps
    _g=(ridge_objective(_X,_y,_plus,_b,_alpha)-ridge_objective(_X,_y,_minus,_b,_alpha))/(2*_eps)
    assert abs((_w[_j]-_next[_j])/.001-_g)<1e-6
_gb=(ridge_objective(_X,_y,_w,_b+_eps,_alpha)-ridge_objective(_X,_y,_w,_b-_eps,_alpha))/(2*_eps)
assert abs((_b-_nextb)/.001-_gb)<1e-6
assert ridge_step(_X,_y,_w,_b,0,.001)[1]==_nextb
for _fn in [lambda:linear_predict([1],[1,2],0),lambda:mse([],[]),lambda:ridge_objective(_X,_y,_w,_b,-1)]:
    try: _fn()
    except ValueError: pass
    else: raise AssertionError('Invalid input must be rejected')
`;
const libFit=`import numpy as np
from sklearn.linear_model import Ridge, LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

def fit_training(rows, settings):
    train=[r for r in rows if r['split']=='train']
    X=np.array([[r['x'],r['z'],r['w']] for r in train],dtype=float)
    y=np.array([r['y'] for r in train],dtype=float)
    model=Pipeline([('scale',StandardScaler() if settings['scaled'] else 'passthrough'),
                    ('ridge',Ridge(alpha=settings['alpha'],fit_intercept=True,solver='svd'))])
    model.fit(X,y)
    return model
`;
const bridge=`
model=fit_training(rows,settings)
train=[r for r in rows if r['split']=='train']
dev=[r for r in rows if r['split']=='validation']
X=np.array([[r['x'],r['z'],r['w']] for r in train]); y=np.array([r['y'] for r in train])
D=np.array([[r['x'],r['z'],r['w']] for r in dev]); dy=np.array([r['y'] for r in dev])
fitted=model.named_steps['ridge']; scaler=model.named_steps['scale']
Z=scaler.transform(X) if settings['scaled'] else X
pred=model.predict(X)
sse=float(np.sum((y-pred)**2)); penalty=float(np.sum(fitted.coef_**2))
print('alpha:',fitted.alpha)
print('coef_ (fitted coordinates):',fitted.coef_)
print('intercept_ (not penalized):',fitted.intercept_)
print('Training MSE:',sse/len(train))
print('Development MSE:',float(np.mean((dy-model.predict(D))**2)))
print('SSE, squared-coefficient penalty, weighted penalty, total objective:',sse,penalty,settings['alpha']*penalty,sse+settings['alpha']*penalty)
if settings['scaled']:
    raw_coef=fitted.coef_/scaler.scale_
    raw_intercept=fitted.intercept_-np.dot(raw_coef,scaler.mean_)
    print('Training-only scaler mean/scale:',scaler.mean_,scaler.scale_)
else:
    raw_coef=fitted.coef_;raw_intercept=fitted.intercept_
print('Raw-coordinate coefficients/intercept:',raw_coef,raw_intercept)
assert np.allclose(pred,raw_intercept+X@raw_coef)
assert np.allclose(pred,fitted.intercept_+Z@fitted.coef_)
if settings['alpha']==0:
    ordinary=LinearRegression().fit(Z,y)
    assert np.allclose(ordinary.predict(Z),pred,atol=1e-7)
    print('Alpha zero agrees with ordinary least squares on this full-rank dataset.')
`;
const libTests=`
assert abs(fitted.alpha-settings['alpha'])<1e-12
assert np.allclose(model.predict(X),model.named_steps['ridge'].predict(Z))
if settings['scaled']:
    assert np.allclose(scaler.mean_,X.mean(axis=0))
    assert np.allclose(scaler.scale_,X.std(axis=0))
    assert np.allclose(fitted.intercept_,y.mean())
# Alter only development features/targets. Neither scaler nor fit may change.
_changed=[dict(r, x=r['x']+99999,z=r['z']-2222,w=r['w']+777,y=r['y']+8888) if r['split']=='validation' else dict(r) for r in rows]
_original=[dict(r) for r in rows]
_other=fit_training(_changed,settings)
assert np.allclose(_other.predict(X),model.predict(X),atol=1e-8)
assert rows==_original
# Stationarity of SSE + alpha*norm², including the intercept condition.
_residual=pred-y
assert abs(_residual.sum())<1e-6
assert np.allclose(Z.T@_residual+settings['alpha']*fitted.coef_,0,atol=1e-5)
`;
const extra=`
forward=[linear_predict(x.tolist(),fitted.coef_.tolist(),float(fitted.intercept_)) for x in Z]
assert np.allclose(forward,pred)
manual=ridge_objective(Z.tolist(),y.tolist(),fitted.coef_.tolist(),float(fitted.intercept_),settings['alpha'])
assert abs(manual-(sse+settings['alpha']*penalty)/len(train))<1e-7
print('Independent forward objective:',manual)
`;
const stages={question:['Similar predictions, unstable coefficients','Inspect a multi-feature energy fit and a nearby training sample before introducing regularization.'],mechanism:['Prediction error and coefficient size are different quantities','Read fit error and squared coefficient sizes separately, then combine them with alpha. The intercept is not penalized.'],experiment:['Regularization Laboratory · change the fitted model','Predict, refit, observe and explain. Compare alpha, equivalent units, training-only scaling and nearby samples.'],diagnosis:['Too little stability, or too little fit?','Use computed coefficients, error and perturbation behavior to diagnose instability and underfitting.'],code:['Implement coefficient pressure','Build multi-feature prediction, MSE, squared-coefficient penalty, the correctly scaled objective and one bounded gradient step.'],library:['Inspect a professional Ridge fit','Use a training-fitted pipeline and compare coefficients, intercept, predictions and objective convention with the teaching mechanism.'],independent:['Changed correlations, units and signal','The useful signal, correlated pair, scales and noise differ. Inspect the new evidence and compare models without copying a guided setting.'],retrieval:['Reconstruct regularization reasoning','Answer in changed contexts. Guided work remains practice; existing independent evidence and delayed-retrieval rules remain authoritative.']};
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can similar training predictions hide fragile, unnecessarily large coefficient values?',simple:['Start with a multi-feature fit whose coefficients move under a small sample change.','Separate prediction error from coefficient size, then balance them through a refitted objective.'],mentalModel:'Prediction error + weighted coefficient penalty → regularized fit → smaller overall coefficient norm → fit-versus-stability tradeoff.',takeaway:'Ridge changes fitting by penalizing squared coefficient size; scaling and development-set comparison matter.',objectives:['Compare ordinary and regularized fits under a small training perturbation.','Read coefficient paths and correctly scaled objectives.','Demonstrate unit sensitivity and training-only scaling.','Diagnose instability and strong-regularization underfitting.','Implement objective mechanics before an offline Ridge pipeline.'],vocabulary:[['Regularization','A preference in model fitting, here for smaller coefficients.'],['Shrinkage','Pulling the overall coefficient magnitude toward zero through fitting.']],sources:['Original deterministic synthetic energy and process datasets.','Bundled scikit-learn Ridge/StandardScaler implementation and docstrings; SSE + alpha times squared coefficient norm.'],review:{kind:'investigation',prompt:'Why can a slightly worse training fit be more stable, and why do units affect Ridge?',reference:'The coefficient penalty changes the fit; correlated features can trade weights. Standardize using training-only statistics and compare alpha on development data.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-bayes-investigation.json')).competencies).replaceAll('sm-bayes-investigation',id)),investigation:{kind:'ridge',status:'canonical',lessonNumber:9,ridgePrimer:true,question:'Why do similar samples produce different large coefficients?',stages:Object.fromEntries(Object.entries(stages).map(([k,[title,text]])=>[k,{title,text}])),diagnosis:[q('The temperature/humidity weights oppose each other and shift sharply after r5 changes. What should you inspect?',['Only training MSE','Correlated features, coefficient movement and development behavior','A classification threshold'],1,'Similar predictions can conceal unstable weight allocations.'),q('Alpha=1000 produces small weights but much larger train and development error. What happened?',['Useful structure was suppressed: underfitting','Small coefficients prove the best model','The held-aside labels trained the model'],0,'The fit preference has become too weak relative to the penalty.'),q('Which comparison is justified across candidate alphas?',['Choose the smallest total objective across different alphas','Compare development behavior and stability using the same split','Choose using a final test after every change'],1,'Different alpha values define different objective functions.'),q('Why is shrinking all OLS coefficients afterward different?',['Ridge jointly refits coefficients and intercept subject to its objective','Ridge is only a display effect','They are always identical'],0,'Correlated features can redistribute their weights during fitting.')],independent:[q('How should equivalent distance units be handled?',['Fit preprocessing on all rows','Inspect raw versus training-scaled fits and hold development data out of fitting','Drop the units from documentation'],1,'Penalty size depends on coordinate units.'),q('Which relationship needs a stability check in this new case?',['Temperature and humidity from the guided case','Distance and travel proxy; inspect their overlap and nearby-sample fits','All features are automatically independent'],1,'The correlated pair has changed.'),q('What supports a final alpha choice?',['Maximum shrinkage alone','A comparison of OLS and several Ridge strengths, development error, stability and limitations','The lowest training error alone'],1,'The useful tradeoff must be reconsidered for the new data.')],retrieval:[q('Training error is low but coefficients swing across nearby samples. Why add a penalty?',['To trade some fit for smaller, less sensitive coefficients','To guarantee causality','To change the output threshold'],0,'Fit quality is not the whole story.'),q('What does alpha control?',['The strength of squared-coefficient pressure during fitting','The number of target classes','A prediction-time threshold'],0,'It changes learned coefficients.'),q('What can very large alpha do?',['Suppress useful structure and underfit','Guarantee zero development error','Turn the model nonlinear'],0,'Predictions can approach the training mean.'),q('Why do overlapping predictors destabilize ordinary coefficients?',['Several weight allocations can predict similarly','They force every weight to be zero','They remove the intercept'],0,'Small sample changes can redistribute weight.'),q('A sensor changes from meters to centimeters. Why does raw Ridge change?',['Coefficient size and its penalty depend on units','The observations gained new information','Units only affect text labels'],0,'Training-fitted scaling addresses unit imbalance.'),q('Does Ridge normally perform sparse feature selection?',['Yes, it deliberately zeros most features','No, it generally shrinks coefficients without forcing exact zeros','Only if the intercept is large'],1,'Special exact zeros are not a sparse selection mechanism.'),q('With n=10 and sklearn alpha=2, which mean objective matches its minimizer?',['MSE + 2 times penalty','MSE + 0.2 times penalty','MSE minus penalty'],1,'Divide the entire SSE objective by n.'),q('Where should alpha be compared?',['On development data; keep the final test untouched','Repeatedly on the final test','Only by training error'],0,'Repeated selection uses development evidence.'),q('Why is post-fit uniform shrinking not generally Ridge?',['Ridge jointly refits the coefficients under a changed objective','Ridge never changes predictions','Ridge only scales targets'],0,'The optimum responds to feature relationships.'),q('What does Ridge.fit change versus ordinary least squares?',['It penalizes squared coefficients while fitting; the intercept stays unpenalized here','It adds a class threshold','It guarantees all features have causal effects'],0,'Prediction error and coefficient pressure are balanced.')],hints:['Separate prediction loss from coefficient size; a negative weight still has a positive square.','Inspect which predictors overlap and how a small training change reallocates their weights.','StandardScaler fits means and population standard deviations on training rows only.','Use MSE + alpha/n times squared weights to match sklearn; never include the intercept in the penalty.'],coding:{guided:{goal:'Implement prediction, MSE, squared-coefficient penalty, the mean Ridge objective and a small nonmutating gradient update. Keep the intercept unpenalized.',starter:starter+demo,solution:core+demo,tests},library:{goal:'Fit a training-only Ridge pipeline. Inspect coef_, intercept_, alpha, fit and predict; compare the objective convention and alpha-zero behavior carefully.',starter:libFit+bridge,solution:libFit+bridge,tests:libTests},independent:{goal:'Implement objective mechanics and a matching training-only pipeline for the changed case; justify the model in your saved investigation, without a supplied best alpha.',starter:starter+`\nimport numpy as np\nfrom sklearn.linear_model import Ridge, LinearRegression\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import Pipeline\n\ndef fit_training(rows,settings):\n    # Fit only training rows. Return a Pipeline with scale and ridge steps.\n    pass\n`+bridge+extra,solution:core+libFit+bridge+extra,tests:tests+libTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Ridge Regression',module:'supervised',prerequisites:['sm-linear-investigation','data-bias-variance','data-preprocessing'],difficulty:2,minutes:120,concepts:e.objectives,reviewTags:['supervised','ridge','regularization','coefficients'],attribution:'Original educational content.',recommendedPrevious:'sm-bayes-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-ridge-regression'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-naive-bayes')+1,0,{id:'supervised-ridge-regression',subjectId:'supervised',title:'09 Ridge Regression',lessons:[id]});c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–09: investigate numerical prediction, partitions, probability decisions, neighborhoods, varied tree ensembles, sequential residual corrections, support-vector margins, categorical evidence and coefficient regularization through distinct mechanisms and offline libraries. Later lessons await approval.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
