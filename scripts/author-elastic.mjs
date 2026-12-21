import fs from 'node:fs';
const id='sm-elastic-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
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

def l2_squared(weights):
    return sum(w*w for w in weights)

def elastic_objective(features, targets, weights, intercept, alpha, ratio):
    if not 0<=ratio<=1 or alpha<0 or not targets or len(features)!=len(targets):
        raise ValueError('Check alpha and batch dimensions')
    return mse(targets,[linear_predict(x,weights,intercept) for x in features])/2+alpha*ratio*l1_norm(weights)+alpha*(1-ratio)*l2_squared(weights)/2

def soft_threshold(rho, alpha):
    if alpha<0:
        raise ValueError('Nonnegative threshold required')
    return math.copysign(max(abs(rho)-alpha,0),rho)

def coordinate_update(column, remaining_targets, alpha, ratio):
    # Remaining targets exclude the intercept and all OTHER feature contributions.
    if not column or len(column)!=len(remaining_targets) or alpha<0 or not 0<=ratio<=1:
        raise ValueError('Matching nonempty vectors and nonnegative alpha required')
    n=len(column)
    rho=sum(x*y for x,y in zip(column,remaining_targets))/n
    z=sum(x*x for x in column)/n
    denominator=z+alpha*(1-ratio)
    return soft_threshold(rho,alpha*ratio)/denominator if denominator else 0.0
`;
const starter=`# Objective: MSE/2 + alpha*ratio*L1 + alpha*(1-ratio)*L2_squared/2.
# The intercept is NOT penalized. rho and z both use mean, not sum.
# coordinate_update receives one centered feature and remaining centered targets.
# Do not mutate any input. See the worked calculation, then implement these functions.
def linear_predict(features, weights, intercept):
    pass

def mse(actual, predicted):
    pass

def l1_norm(weights):
    pass

def l2_squared(weights):
    pass

def elastic_objective(features, targets, weights, intercept, alpha, ratio):
    pass

def soft_threshold(rho, alpha):
    pass

def coordinate_update(column, remaining_targets, alpha, ratio):
    pass
`;
const demo=`
# Centered feature [-1,1], remaining targets [-.8,.8]: rho=.8 and z=1.
# alpha=.4, ratio=.5: threshold=.2; denominator=1.2; weight=.5.
# Predict the update if ratio becomes 1, then edit and run.
print('Mixed coordinate:',coordinate_update([-1,1],[-.8,.8],.4,.5))
print('Objective:',elastic_objective([[1,2],[2,1]],[4,3],[1,-.5],2,.2,.5))
`;
const tests=`
import copy
assert linear_predict([2,-1],[.5,2],4)==3
assert mse([2,5],[1,7])==2.5
assert l1_norm([3,-1,0])==4
assert soft_threshold(.4,.6)==0 and soft_threshold(-.4,.6)==0
assert abs(soft_threshold(-1,.2)+.8)<1e-12
assert soft_threshold(.6,.6)==0
assert coordinate_update([0,0],[2,3],.1,1)==0
assert abs(coordinate_update([-2,2],[-1,1],.2,1)-.45)<1e-12
_X=[[1.,2.],[2.,-1.],[-1.,0.]];_y=[4.,0.,-2.];_w=[.3,-.4];_b=1.2
_saved=copy.deepcopy((_X,_y,_w))
_fit=mse(_y,[linear_predict(x,_w,_b) for x in _X])
assert abs(elastic_objective(_X,_y,_w,_b,.2,1)-(_fit/2+.14))<1e-12
assert elastic_objective(_X,_y,_w,_b,0,1)==_fit/2
# Moving target and intercept together leaves residuals/penalty unchanged.
assert abs(elastic_objective(_X,[y+9 for y in _y],_w,_b+9,.2,1)-elastic_objective(_X,_y,_w,_b,.2,1))<1e-12
_column=[-1.,1.,-2.,2.];_remaining=[-.3,.3,-.6,.6];_saved_col=_column.copy();_saved_rem=_remaining.copy()
_update=coordinate_update(_column,_remaining,.2,1)
def _one(w): return mse(_remaining,[w*x for x in _column])/2+.2*abs(w)
assert _one(_update)<=_one(0) and _one(_update)<=_one(.3)
assert _column==_saved_col and _remaining==_saved_rem and (_X,_y,_w)==_saved
for _bad in [lambda:linear_predict([1],[1,2],0),lambda:mse([],[]),lambda:soft_threshold(1,-1),lambda:coordinate_update([1],[],.1,1),lambda:elastic_objective(_X,_y,_w,_b,-1,.5)]:
    try: _bad()
    except ValueError: pass
    else: raise AssertionError('Reject invalid dimensions or negative strength')
assert l2_squared([3,-1,0])==10
assert abs(coordinate_update([-1,1],[-.8,.8],.4,.5)-.5)<1e-12
assert coordinate_update([-1,1],[-.1,.1],.4,.5)==0
assert abs(coordinate_update([-1,1],[-.8,.8],.4,0)-.8/1.4)<1e-12
assert abs(elastic_objective(_X,_y,_w,_b,.4,.5)-(_fit/2+.2*.7+.1*.25))<1e-12
for _ratio in [-.1,1.1]:
    for _bad in [lambda:elastic_objective(_X,_y,_w,_b,.2,_ratio),lambda:coordinate_update([-1,1],[-1,1],.2,_ratio)]:
        try: _bad()
        except ValueError: pass
        else: raise AssertionError('Reject invalid mixing ratio')
`;
const fit=`import numpy as np
import warnings
from sklearn.exceptions import ConvergenceWarning
from sklearn.linear_model import ElasticNet, Lasso, Ridge, LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

def fit_training(rows, settings):
    train=[r for r in rows if r['split']=='train']
    X=np.array([r['features'] for r in train],dtype=float)
    y=np.array([r['y'] for r in train],dtype=float)
    a=settings['alpha']; r=settings['l1_ratio']
    if a==0:
        estimator=LinearRegression()
    elif r==0:
        estimator=Ridge(alpha=len(train)*a,solver='svd')
    elif r==1:
        estimator=Lasso(alpha=a,max_iter=100000,tol=1e-12,selection='cyclic')
    else:
        estimator=ElasticNet(alpha=a,l1_ratio=r,max_iter=100000,tol=1e-12,selection='cyclic')
    model=Pipeline([('scale',StandardScaler() if settings['scaled'] else 'passthrough'),('model',estimator)])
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
fitted=model.named_steps['model'];scaler=model.named_steps['scale']
Z=scaler.transform(X) if settings['scaled'] else X
pred=model.predict(X)
loss=float(np.mean((y-pred)**2)/2)
l1=float(np.abs(fitted.coef_).sum());l2=float(np.square(fitted.coef_).sum())
a=settings['alpha']*settings['l1_ratio'];b=settings['alpha']*(1-settings['l1_ratio'])
objective=loss+a*l1+b*l2/2
print('coef_:',fitted.coef_,'intercept_:',fitted.intercept_)
print('Active |weight| > 1e-8:',int(np.sum(np.abs(fitted.coef_)>1e-8)))
print('Exact zero:',int(np.sum(fitted.coef_==0)))
print('Fit half-MSE, L1 value, L2 value, objective:',loss,a*l1,b*l2/2,objective)
print('Training MSE:',2*loss,'Development MSE:',float(np.mean((dy-model.predict(D))**2)))
if settings['alpha']>0 and settings['l1_ratio']>0:
    print('n_iter_, dual_gap_:',fitted.n_iter_,fitted.dual_gap_)
    assert fitted.n_iter_<fitted.max_iter and fitted.dual_gap_<1e-8*max(1,float(np.var(y)))
else:
    print('Endpoint: LinearRegression at zero strength; Ridge(n*alpha) for pure L2.')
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
_g=Z.T@(pred-y)/len(y)+b*fitted.coef_
assert abs(float(np.mean(pred-y)))<1e-7
for _j,_w in enumerate(fitted.coef_):
    if abs(_w)>1e-8:
        assert abs(_g[_j]+a*np.sign(_w))<1e-5
    else:
        assert abs(_g[_j])<=a+1e-5
`;
const extra=`
manual=elastic_objective(Z.tolist(),y.tolist(),fitted.coef_.tolist(),float(fitted.intercept_),settings['alpha'],settings['l1_ratio'])
assert abs(manual-objective)<1e-7
assert np.allclose([linear_predict(x.tolist(),fitted.coef_.tolist(),float(fitted.intercept_)) for x in Z],pred)
print('Changed-case objective reconstructed:',manual)
`;
const stages={question:['Fewer inputs, less arbitrary selection?','Inspect overlapping energy sensors and compare ordinary, Ridge and Lasso behavior before naming a mixture.'],mechanism:['Two kinds of coefficient pressure','Calculate fit, absolute and squared costs separately. Then combine thresholding with an enlarged coordinate denominator.'],experiment:['Penalty Mixer & Feature Stability Laboratory','Hold strength fixed while changing mixture, then reverse the experiment. Use actual fitted paths, shared weights and development predictions.'],diagnosis:['A mixture is a tradeoff, not a guarantee','Diagnose sample-sensitive selections, over-regularization, scaling and misleading model-selection scores.'],code:['Implement one mixed coordinate','Predict, calculate half-MSE, L1 and squared L2, then implement the combined objective and a transparent update.'],library:['Inspect the offline professional optimizer','Fit training-only pipelines and check convergence. Verify the correctly normalized Ridge, Lasso and ordinary endpoints.'],independent:['Changed case: facility water demand','Six new inputs change correlation, scales, noise and useful signal. Compare endpoints and mixtures; justify your numerical choice.'],retrieval:['Transfer penalty-mixing reasoning','Use fresh examples to distinguish strength, mixture, survival, convergence and model-selection evidence.']};
const diagnosis=[
q('At alpha=.6, which observation suggests sample-sensitive Lasso selection?',['The selected load sensor switches between A and B','Both sensor names remain unchanged','The split contains development rows'],0,'The numerical comparison shows one sensor replacing the other under pure L1.'),
q('The half mix retains both load sensors. What is justified?',['Elastic Net always groups correlated features','L2 permits shared influence in this authored fit; inspect coefficients and development error','The mixture proves both sensors are causal'],1,'Sharing occurs here, but neither stability nor improved predictions is guaranteed.'),
q('At alpha=32 and ratio=.5, predictions become constant. Why?',['Useful signals fell inside the all-zero threshold','The model learned nonlinear structure','The intercept was penalized'],0,'Both training and development errors reveal underfitting.'),
q('The OLS fit uses opposing sensor weights. What should you investigate?',['Training error alone','Coefficient movement across nearby samples and development predictions','Whether the largest coefficient must be causal'],1,'Weak penalty may leave unstable or unnecessary complexity; verify rather than assume.'),
q('Changing sensor B to milli-units changes the raw fit. What next?',['Fit scaling on all rows','Compare training-standardized equivalent-unit fits','Delete development rows to conceal the difference'],1,'Both penalties act on coordinate-dependent coefficients.'),
q('A weight is small or zero. What does it establish?',['This fitted rule uses little or none of that coordinate, conditional on settings and other inputs','The measurement is universally irrelevant','A causal effect is exactly zero'],0,'Predictive use is not causal importance.'),
q('Which score can compare different parameter pairs for selection?',['Total regularized objective, regardless of its changing weights','Development prediction error, with complexity and sensitivity considered','Only the smallest L1 norm'],1,'Different alpha/ratio objectives encode different preferences; totals are not comparable selection scores.'),
q('Why not select alpha and ratio by minimum training MSE?',['Training fit rewards flexibility; compare development outcomes and leave a final test untouched','Training MSE already measures unseen performance','L2 always fixes overfitting'],0,'Reused development data is not an untouched final test.')];
const independent=[q('Which overlap deserves inspection in the facility case?',['Population and its proxy, using values and sample comparisons','The old machine-load sensor labels','No overlap survives standardization'],0,'The inputs and meanings have changed.'),q('How should you reproduce the pure-L2 endpoint?',['Ridge(alpha=alpha)','Ridge(alpha=n_training*alpha) with identical preprocessing','Lasso(alpha=alpha)'],1,'Multiplying the mixed objective at ratio zero by 2n gives SSE+n*alpha*L2.'),q('What supports your selected configuration?',['Convergence, development predictions, surviving inputs and sensitivity evidence','Most zero coefficients regardless of error','A low weighted objective compared across ratios'],0,'No particular endpoint or mixture is universally preferred. Written justification remains self-reviewed.'),q('What should a zero meter-noise weight mean?',['This fitted rule excludes it under these choices; no causal conclusion follows','It can never contain useful information','The scaler removed the target'],0,'Selection is conditional on data and modeling choices.')];
const retrieval=[q('Why mix penalties for two interchangeable instruments?',['To permit elimination while moderating concentration on one predictor','To guarantee identical coefficients','To learn nonlinear interactions automatically'],0,'L1 and L2 express different preferences; outcomes require inspection.'),q('At alpha=.8 and ratio=.25, what are effective L1 and L2 strengths?',['.2 and .6, with .6/2 multiplying squared weights','.25 and .75','.8 and .25'],0,'Strength and realized penalty value are different quantities.'),q('Holding ratio fixed, what can increasing alpha do?',['Increase both kinds of pressure and eventually underfit','Only change a prediction threshold after training','Guarantee every individual weight decreases monotonically'],0,'The coefficients are refitted; individual paths need not be monotone.'),q('For rho=.3, z=2, alpha=.4 and ratio=.5, the update is:',['.1/2.2','0.3/2','0.3−0.4'],0,'Threshold=.2 and L2 adds .2 to the denominator.'),q('Does pure L2 normally yield exact sparse zeros at finite strength?',['No, it usually shrinks without a positive threshold interval','Yes, every small weight is rounded','Only when development labels are used'],0,'Exact zeros and tiny nonzeros must be distinguished.'),q('Two correlated features survive a mixed fit. Is this guaranteed on new samples?',['No; inspect sample sensitivity and predictions','Yes, whenever ratio is below one','Yes, because standardization proves independence'],0,'Shared influence is possible, not guaranteed.'),q('A measurement changes from kilograms to grams. Which comparison is sound?',['Fit preprocessing on training rows and compare equivalent standardized coordinates','Fit means using development rows too','Ignore units because coefficients have names'],0,'Raw coefficient penalties depend on units.'),q('Adding 50 to every target should do what to an unpenalized intercept model?',['Shift the intercept by 50 with unchanged weights and residuals','Add 50 to every weight','Increase both penalties'],0,'The baseline offset is not penalized.'),q('With n=40, alpha=.2 and ratio=0, equivalent Ridge strength is:',['8','.2','.005'],0,'Ridge uses SSE+strength*L2; the mixed objective uses SSE/(2n)+alpha*L2/2.'),q('Which professional endpoints avoid unsuitable coordinate-descent calls?',['LinearRegression for alpha zero, Ridge(n*alpha) for pure L2, Lasso for pure L1','ElasticNet(alpha=0) for everything','Ridge(alpha=alpha) for every ratio'],0,'Use matched preprocessing and check normalization.'),q('A warning reports failure to converge. What next?',['Inspect iterations, dual gap, stationarity, scaling and tolerance before trusting the fit','Hide the warning because predictions exist','Claim exact optimality from a large iteration budget'],0,'Diagnostics are evidence, not cosmetic output.'),q('A nearly empty model has poor development predictions. What does that suggest?',['Over-regularization; simpler is not automatically better','Successful causal discovery','Development should choose weights directly'],0,'Select parameters with development evidence and reserve a final test. Zero weights do not establish causal irrelevance.')];
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can fewer inputs coexist with less arbitrary correlated selection?',simple:['Inspect overlapping measurements and sample-sensitive coefficients before mixing penalties.','Balance fit against absolute and squared coefficient pressure, then inspect what survives.'],mentalModel:'Prediction error + L1 elimination pressure + L2 sharing pressure → actual refit → coefficient survival and development tradeoff.',takeaway:'Elastic Net offers a two-parameter compromise, not guaranteed stability, grouping, accuracy or causal discovery.',objectives:['Distinguish overall alpha from L1 mixing ratio.','Calculate the correctly normalized mixed objective and coordinate update.','Inspect fitted two-dimensional paths, survival and correlated sample behavior.','Demonstrate training-only scaling and numerical endpoint equivalence.','Choose a justified model on changed development evidence.'],vocabulary:[['Mixing ratio','The share of overall strength allocated to L1 rather than L2.'],['Effective strength','alpha times ratio for L1; alpha times one minus ratio for L2.'],['Realized penalty','Effective strength multiplied by the fitted coefficient norm, including the half factor for L2.']],sources:['Original deterministic industrial-energy and facility-water-demand cases.','Bundled sklearn ElasticNet, Lasso, Ridge and LinearRegression implementations and docstrings.'],review:{kind:'investigation',prompt:'Why can a mixed penalty change correlated-feature survival without guaranteeing better predictions?',reference:'L1 thresholds weak residual signals while L2 shrinks shared weights; sample, units, signal and strength still matter. Compare converged development predictions.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-lasso-investigation.json')).competencies).replaceAll('sm-lasso-investigation',id)),investigation:{kind:'elastic',status:'canonical',lessonNumber:11,elasticPrimer:true,question:'Can fewer inputs coexist with less arbitrary correlated selection?',stages:Object.fromEntries(Object.entries(stages).map(([k,[title,text]])=>[k,{title,text}])),diagnosis,independent,retrieval,hints:['Compute half-MSE, absolute sum and squared sum separately; exclude the intercept.','Effective strengths are alpha*ratio and alpha*(1-ratio); L2 value includes a half factor.','A mixed coordinate uses soft_threshold(rho,alpha*ratio)/(z+alpha*(1-ratio)).','Compare actual development predictions, shared survival and nearby samples; no mixture is guaranteed best.'],coding:{guided:{goal:'Implement prediction, MSE, L1, squared L2, the combined half-MSE objective, soft threshold and one nonmutating mixed coordinate update. Validate dimensions, alpha and ratio.',starter:starter+demo,solution:core+demo,tests},library:{goal:'Fit training-only pipelines, inspect convergence and predictions, and use correctly normalized professional endpoints.',starter:fit+bridge,solution:fit+bridge,tests:libTests},independent:{goal:'Reconstruct the combined objective on six changed facility inputs; verify training-only fitting, convergence and predictions. Compare OLS, Ridge, Lasso and multiple mixed settings and justify the result.',starter:starter+fit+bridge+extra,solution:core+fit+bridge+extra,tests:tests+libTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Elastic Net Regression',module:'supervised',prerequisites:['sm-ridge-investigation','sm-lasso-investigation','data-preprocessing'],difficulty:2,minutes:140,concepts:e.objectives,reviewTags:['supervised','elastic-net','penalty-mixing','feature-stability'],attribution:'Original educational content.',recommendedPrevious:'sm-lasso-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-elastic-net'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-lasso-regression')+1,0,{id:'supervised-elastic-net',subjectId:'supervised',title:'11 Elastic Net Regression',lessons:[id]});c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–11: investigate prediction, partitions, probabilities, neighborhoods, ensembles, sequential corrections, margins, categorical evidence, shrinkage, sparse selection and mixed-penalty feature stability through distinct mechanisms and offline libraries. Later lessons await approval.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
