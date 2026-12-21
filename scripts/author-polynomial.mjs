import fs from 'node:fs';
const id='sm-polynomial-investigation';
const core=`import math
def scalar_features(x, degree):
    if isinstance(degree, bool) or not isinstance(degree, int) or not 1 <= degree <= 6:
        raise ValueError('Integer degree 1..6 required')
    if not isinstance(x, (int, float)) or not math.isfinite(x):
        raise ValueError('Finite scalar required')
    return [x**k for k in range(1, degree+1)]

def expand_rows(xs, degree):
    return [scalar_features(x, degree) for x in xs]

def expanded_predict(features, coefficients, intercept):
    if len(features) != len(coefficients):
        raise ValueError('Matching dimensions required')
    return intercept + sum(x*w for x,w in zip(features, coefficients))

def polynomial_predict(x, coefficients, intercept):
    return expanded_predict(scalar_features(x, len(coefficients)), coefficients, intercept)

def mse(actual, predicted):
    if not actual or len(actual) != len(predicted):
        raise ValueError('Nonempty matching observations required')
    return sum((y-p)**2 for y,p in zip(actual,predicted))/len(actual)

def interaction(x1, x2):
    return x1*x2

def two_features(row):
    if len(row) != 2:
        raise ValueError('Exactly two inputs required')
    x1,x2 = row
    return [x1,x2,x1*x1,interaction(x1,x2),x2*x2]

def compare_fits(actual, degree1_predictions, degree2_predictions):
    return [mse(actual,degree1_predictions),mse(actual,degree2_predictions)]
`;
const demo=`
# Practice: coefficients are supplied; you do not need to write a solver.
print('At x=2:', polynomial_predict(2, [4,-1], 3))
print('Two-input row:', two_features([2,3]))
# A verified least-squares routine supplies actual fitted diagnostic predictions.
import numpy as np
_x=np.array([-2.,-1.,0.,1.,2.]); _y=np.array([1.,4.,5.,4.,1.])
_a=np.column_stack([np.ones(5),_x]); _b=np.column_stack([_a,_x**2])
_p1=_a@np.linalg.lstsq(_a,_y,rcond=None)[0]; _p2=_b@np.linalg.lstsq(_b,_y,rcond=None)[0]
print('Fitted MSEs:', compare_fits(_y.tolist(),_p1.tolist(),_p2.tolist()))
`;
const starter=core.replace(/    return [^\n]+/g,'    raise NotImplementedError("Implement this step")');
const tests=`
assert scalar_features(-2,3)==[-2,4,-8]
assert scalar_features(0,1)==[0]
assert expand_rows([1,2],3)==[[1,1,1],[2,4,8]]
_xs=[1,2]; expand_rows(_xs,2); assert _xs==[1,2]
assert polynomial_predict(2,[4,-1],3)==7
assert polynomial_predict(2,[4,-1],13)==17
assert two_features([2,3])==[2,3,4,6,9]
assert interaction(-2,3)==-6
assert expanded_predict([2,3,4,6,9],[1,2,0,3,-1],5)==22
assert mse([1,3],[2,1])==2.5
assert compare_fits([1,4,5,4,1],[3,3,3,3,3],[1,4,5,4,1])==[2.8,0]
_r=[2,3];_w=[1,2,3,4,5];two_features(_r);expanded_predict(two_features(_r),_w,0);assert _r==[2,3] and _w==[1,2,3,4,5]
for _fn,_args in [(scalar_features,(2,0)),(scalar_features,(2,7)),(scalar_features,(2,1.5)),(scalar_features,(2,True)),(scalar_features,([2],2)),(polynomial_predict,(2,[],1)),(expanded_predict,([1],[1,2],0)),(two_features,([1,2,3],)),(mse,([],[])),(mse,([1],[1,2]))]:
    try: _fn(*_args)
    except ValueError: pass
    else: raise AssertionError('Invalid input must raise ValueError')
`;
const fit=`import numpy as np
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.pipeline import Pipeline
import sklearn

def fit_training(rows, settings):
    train = [r for r in rows if r['split']=='train']
    X = np.array([r['features'] for r in train]); y = np.array([r['y'] for r in train])
    degree = settings['degree']
    if degree < 1 or degree > (3 if X.shape[1]==2 else 6):
        raise ValueError('Unsupported degree')
    if len(train) < 1 + PolynomialFeatures(degree=degree, include_bias=False).fit(X).n_output_features_:
        raise ValueError('Too few observations')
    if not settings['interaction'] and X.shape[1]==2:
        # A small explicit transformer keeps only additive powers, in sklearn order.
        from sklearn.preprocessing import FunctionTransformer
        powers = PolynomialFeatures(degree=degree,include_bias=False).fit(X).powers_
        mask = np.count_nonzero(powers,axis=1)<=1
        steps=[('scale',StandardScaler()),('poly',PolynomialFeatures(degree=degree,include_bias=False)),('additive',FunctionTransformer(lambda Z: Z[:,mask]))]
    else:
        steps=[('scale',StandardScaler()),('poly',PolynomialFeatures(degree=degree,include_bias=False))]
    estimator = Ridge(alpha=settings['alpha'],solver='svd') if settings['alpha'] else LinearRegression(fit_intercept=True)
    return Pipeline(steps+[('model',estimator)]).fit(X,y)

model=fit_training(rows,settings)
X=np.array([r['features'] for r in rows]); predicted=model.predict(X)
print('Bundled sklearn:',sklearn.__version__)
print('Feature names:',model.named_steps['poly'].get_feature_names_out())
print('Powers:',model.named_steps['poly'].powers_)
print('First fitted predictions:',predicted[:4])
_poly=PolynomialFeatures(degree=2,include_bias=False)
print('fit_transform:',_poly.fit_transform([[2,3],[4,1]]))
print('transform:',_poly.transform([[1,2]]))
print('interaction_only:',PolynomialFeatures(2,interaction_only=True,include_bias=False).fit_transform([[2,3]]))
`;
const libTests=`
assert sklearn.__version__=='1.6.1'
assert np.array_equal(PolynomialFeatures(2,include_bias=False).fit_transform([[2,3]]),[[2,3,4,6,9]])
assert np.array_equal(PolynomialFeatures(2,interaction_only=True,include_bias=False).fit_transform([[2,3]]),[[2,3,6]])
assert np.array_equal(PolynomialFeatures(2,include_bias=True).fit_transform([[2,3]]),[[1,2,3,4,6,9]])
_train=[r for r in rows if r['split']=='train'];_X=np.array([r['features'] for r in _train]);_y=np.array([r['y'] for r in _train])
assert np.allclose(model.named_steps['scale'].mean_,_X.mean(axis=0),atol=1e-12)
_changed=[dict(r,features=[1000000]*len(r['features']),y=-999999) if r['split']!='train' else r.copy() for r in rows]
_other=fit_training(_changed,settings)
assert np.allclose(model.predict(_X),_other.predict(_X),atol=1e-8)
assert np.allclose(model.named_steps['scale'].mean_,_other.named_steps['scale'].mean_,atol=1e-12)
_Z=model[:-1].transform(_X);_reconstructed=model.named_steps['model'].intercept_+_Z@model.named_steps['model'].coef_
assert np.allclose(model.predict(_X),_reconstructed,atol=1e-9)
_ref=fit_training(rows,settings)
assert np.allclose(model.predict(X),_ref.predict(X),atol=1e-8)
`;
const changed=`
def irrigation_features(temperature, rainfall):
    # Raw-unit degree-2 expansion, with a separate intercept.
    return two_features([temperature,rainfall])

def irrigation_prediction(temperature, rainfall, weights, intercept):
    return expanded_predict(irrigation_features(temperature,rainfall),weights,intercept)
`;
const changedTests=`
assert irrigation_features(30,20)==[30,20,900,600,400]
assert irrigation_prediction(30,20,[1,-.2,.01,-.005,0],10)==42
assert abs(irrigation_prediction(18,50,[1,-.2,.01,-.005,0],10)-16.74)<1e-10
`;
const q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const diagnosis=[
 q('The degree-1 residual plot bends systematically and its development MSE is large. What should you investigate?',['Missing curvature in the representation','A guaranteed causal effect','Development labels as extra features'],0,'Compare the computed degree-2 fit; curvature is a plausible explanation, not the only possible one.'),
 q('With eight noisy rows, degree 6 fits training better than degree 2 but development worse. What does this support?',['Fitting some sample noise','A universal theorem that degree 6 is worse','Evidence that development should fit coefficients'],0,'The displayed errors support overfitting for this particular sample.'),
 q('Why inspect the training/development gap?',['It can reveal generalization problems alongside absolute errors','A gap proves one unique cause','Only training error matters'],0,'Both errors and sampling conditions matter; a gap is diagnostic evidence.'),
 q('At speed 110, fitted curves disagree outside the observed range. Which claim is justified?',['These estimates are unverified; seek new measurements','The smallest training SSE identifies the true outside curve','The synthetic formula is a manufacturing law'],0,'Training fit does not verify outside-range behavior.'),
 q('Raw powers near 10000 are rejected by the numerical check. What next?',['Scale using training data, reduce degree and inspect conditioning','Hide the warning','Increase degree until coefficients look larger'],0,'QR avoids squaring conditioning; it cannot fix every unsuitable representation.'),
 q('In 3s + 2sc, what is the change from adding one speed unit when cooling c=3?',['9','3','2'],0,'The increment is 3+2×3=9: cooling changes the speed effect.'),
 q('You repeatedly choose a degree from the same development scores. Is that an untouched final evaluation?',['No; reserve a new final test','Yes, because no coefficients use development labels','Yes if the curve is smooth'],0,'Selection uses development information even without direct coefficient fitting.'),
 q('Training SSE falls when a polynomial column is added. Does that establish a useful model?',['No; compare held-aside behavior and stability','Yes, always','Only if the coefficient is negative'],0,'Nested unregularized fitting rewards flexibility; generalization needs other evidence.')];
const independent=[q('What must the irrigation comparison hold fixed to attribute error changes to degree?',['Training/development observations, noise and fitting convention','Only chart colors','Nothing'],0,'Compare degrees on the same split and representation convention.'),q('How should rainfall enter if the temperature effect depends on rainfall?',['Include a temperature×rainfall product and compare development behavior','Add rainfall alone and call it an interaction','Use the development target as a feature'],0,'An additive rainfall term shifts the response but does not by itself change the temperature effect.'),q('A cold-weather query lies below every training temperature. What can you conclude?',['It is an unverified extrapolation requiring caution and new evidence','It must be accurate because degree 2 fits training','It can be verified by training MSE alone'],0,'State the domain limit independently of the selected degree.'),q('What model choice is defensible?',['Use recorded numerical comparisons, residuals and limits to justify a stable candidate','Always the largest degree','Always the minimum training error'],0,'The automated check verifies comparisons and a competitive development score; prose reasoning remains self-reviewed.')];
const retrieval=[q('A curved relation is fitted with y=b0+b1x+b2x². Is it linear in the learned coefficients?',['Yes','No','Only if x=0'],0,'Weights enter as a sum of fixed features multiplied by coefficients.'),q('For input −3, which degree-3 features exclude the constant?',['[−3,9,−27]','[−3,−6,−9]','[1,−3,9]'],0,'Use powers 1 through 3.'),q('What does degree 2 mean with two inputs?',['Total exponent at most 2','Exactly two coefficients','Each input can be squared and then multiplied together'],0,'x1²x2² has total degree 4.'),q('What does a squared feature add?',['A curved building block along one input','A new measured observation','A squared coefficient'],0,'The input is squared, not its learned weight.'),q('A model contains 4a+3ab. At b=2, increasing a by one changes prediction by:',['10','4','6'],0,'4+3×2=10.'),q('A straight-line residual plot arches across engine temperature. What is a useful next check?',['Try a curved representation on held-aside data','Assume random noise without checking','Delete all large residuals'],0,'Patterns can motivate a representation change, with alternative causes still possible.'),q('A flexible model has nearly zero training error but worse development error. What might have happened?',['Overfitting','Guaranteed success','Proof that development is mislabeled'],0,'Investigate sample noise and complexity.'),q('Can added unregularized nested columns increase the exact minimum training SSE?',['No, the old solution remains available','Always','Only when there is an intercept'],0,'Numerical errors or changed data/objectives are different cases.'),q('Which score helps compare candidate degrees for generalization?',['Development error, with a fresh final test after selection','Training error alone','Coefficient sum alone'],0,'Selection and final evaluation have separate roles.'),q('A retail model predicts far beyond its observed promotion range. Is the fit verified there?',['No','Yes if training MSE is small','Yes if features are squared'],0,'Extrapolation requires new evidence.'),q('Why can very large raw powers be troublesome?',['Columns can become poorly conditioned and roundoff-sensitive','The intercept becomes a target','PolynomialFeatures fits coefficients'],0,'Bound degree and inspect stable solvers and scaling.'),q('Where does fitted scaling belong?',['Inside a pipeline fitted on training rows','Fit once on train plus development','After looking at test targets'],0,'Keep learned preprocessing away from held-aside information.'),q('Which default avoids two constant terms?',['PolynomialFeatures(include_bias=False) then LinearRegression(fit_intercept=True)','Two explicit intercept columns','No estimator'],0,'Expansion transforms; the estimator fits a separate intercept.'),q('When might polynomial regression be inappropriate?',['Sharp discontinuities or high-dimensional feature growth without enough evidence','Whenever a curve exists','Whenever least squares is used'],0,'A bounded polynomial family is not a universal representation.')];
const stagePairs=[['question','Why doesn’t a straight line work?','Inspect fitted predictions and residuals before naming the method.'],['mechanism','From x to x²','Predict a weighted sum, then separate squared terms from interactions.'],['experiment','Curve & Interaction Laboratory','Predict, refit and compare expanded representations.'],['diagnosis','Diagnose the failure','Use computed errors, residuals and numerical warnings.'],['code','Build the mechanism in Python','Implement transformations before using a professional pipeline.'],['library','The offline sklearn bridge','Check the genuine fitted bundled runtime and training-only preprocessing.'],['independent','Changed case: irrigation demand','Make a plan, compare three degrees, interpret interaction and justify your selection.'],['retrieval','Retrieve and transfer','Answer changed-context questions from memory; delayed retention rules remain authoritative.']];
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can a linear estimator learn a curved relationship?',simple:['Inspect where a fitted straight line misses machine quality.','Expand inputs into powers and interactions, then fit linear coefficients.'],mentalModel:'Original inputs → training-fitted scaling → polynomial columns → weighted sum → predictions and held-aside errors.',takeaway:'Nonlinear in inputs can still mean linear in coefficients; more flexibility is not guaranteed generalization.',objectives:['Explain linear-in-coefficients polynomial regression.','Construct powers and interactions in a documented order.','Compare actual fitted curves and residuals on fixed splits.','Diagnose noise fitting, numerical conditioning and extrapolation.','Transfer a training-only pipeline to irrigation demand.'],vocabulary:[['Degree','Maximum total exponent in a generated feature.'],['Interaction','A product allowing the effect of one input to depend on another.'],['Extrapolation','Prediction outside the observed training range.']],sources:['Original deterministic synthetic manufacturing and irrigation scenarios.','Bundled sklearn 1.6.1 PolynomialFeatures and LinearRegression APIs.'],review:{kind:'investigation',prompt:'How can linear regression fit a curve without becoming nonlinear in its coefficients?',reference:'Transform inputs into powers and products; the fitted coefficients still multiply fixed columns and add together. Compare development evidence and extrapolation limits.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-elastic-investigation.json')).competencies).replaceAll('sm-elastic-investigation',id)),investigation:{kind:'polynomial',status:'canonical',lessonNumber:12,polynomialPrimer:true,question:'Can a linear estimator learn a curved relationship?',stages:Object.fromEntries(stagePairs.map(([k,title,text])=>[k,{title,text}])),diagnosis,independent,retrieval,hints:['Build x, x², x³ in order; the intercept stays separate.','Multiply each expanded term by its fitted coefficient and add the intercept.','Hold data fixed to compare degree; inspect both training and development MSE.','An interaction changes a conditional effect; extrapolation remains unverified.'],coding:{guided:{goal:'Implement scalar and batch expansion, prediction, MSE, two-feature expansion, interaction and a comparison of supplied fitted predictions. Follow the function order; validate dimensions, degree and separate intercept.',starter:starter+demo,solution:core+demo,tests},library:{goal:'Run and inspect a genuine training-only sklearn pipeline; verify feature order, coefficients, reconstruction and absence of development leakage.',starter:fit,solution:fit,tests:libTests},independent:{goal:'Implement raw-unit irrigation features and predictions on changed scales; independently check numerical calculations. Explain how the lab uses training-standardized inputs separately.',starter:starter+changed.replace('return two_features([temperature,rainfall])','raise NotImplementedError("Changed features")').replace('return expanded_predict(irrigation_features(temperature,rainfall),weights,intercept)','raise NotImplementedError("Changed prediction")'),solution:core+changed,tests:tests+changedTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Polynomial Regression',module:'supervised',prerequisites:['sm-linear-investigation','sm-ridge-investigation','data-preprocessing'],difficulty:2,minutes:140,concepts:e.objectives,reviewTags:['supervised','polynomial','interaction','generalization'],attribution:'Original educational content.',recommendedPrevious:'sm-elastic-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-polynomial-regression'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-elastic-net')+1,0,{id:'supervised-polynomial-regression',subjectId:'supervised',title:'12 Polynomial Regression',lessons:[id]});c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–12: investigate supervised models through distinct mechanisms and offline libraries, including polynomial curves and feature interactions. Later lessons await approval.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
