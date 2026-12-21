import fs from 'node:fs';
const id='sm-logistic-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const guidedSolution=`import math

def linear_score(features, weights, intercept):
    return intercept + sum(w*x for w, x in zip(weights, features))

def sigmoid(z):
    # Both exponent arguments are nonpositive: no exp(1000) overflow.
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def probability(features, weights, intercept):
    return sigmoid(linear_score(features, weights, intercept))

def classify(features, weights, intercept, threshold):
    return int(probability(features, weights, intercept) >= threshold)

features = [selected['x'], selected['z']]
weights = [settings['b1'], settings['b2']]
print('Score:', linear_score(features, weights, settings['intercept']))
print('Estimated p(FAIL):', probability(features, weights, settings['intercept']))
print('Class:', classify(features, weights, settings['intercept'], settings['threshold']))
`;
const guidedStarter=`import math

# Two finite input features, two coefficients, one intercept.
# Input -> multiply each feature by its weight -> add intercept -> score.
def linear_score(features, weights, intercept):
    return 0.0  # Replace with the weighted sum.

def sigmoid(z):
    # Use exp(-z) when z >= 0; use exp(z)/(1+exp(z)) otherwise.
    # The branches are algebraically equal, but avoid overflow.
    return 0.5

def probability(features, weights, intercept):
    return 0.5  # Pass the calculated score into sigmoid.

def classify(features, weights, intercept, threshold):
    return 0  # Compare the probability; equality goes to class 1 here.

print('Selected inputs:', selected['x'], selected['z'])
`;
const guidedTests=`import math, copy
assert math.isclose(linear_score([2,3], [.4,-.6], 1), 0, abs_tol=1e-12), 'Add both signed contributions and the intercept.'
assert math.isclose(linear_score([4,1], [2,-1], -.5), 6.5)
for z in [-1000,-4,0,4,1000]:
    expected = 1/(1+math.exp(-z)) if z>=0 else math.exp(z)/(1+math.exp(z))
    assert math.isclose(sigmoid(z), expected, abs_tol=1e-12), 'Use a numerically safe sigmoid.'
assert sigmoid(-1000)==0 and sigmoid(1000)==1
x=[1,2]; w=[-2,1]; before=copy.deepcopy((x,w))
assert probability(x,w,0)==.5 and (x,w)==before
assert classify(x,w,0,.5)==1, 'Teaching policy includes the exact threshold.'
assert classify(x,w,0,.7)==0 and classify(x,w,0,.3)==1
assert math.isclose(probability([2,1],[.4,.2],-.3), sigmoid(.7))
assert classify([2,1],[.4,.2],-.3,.65)==1
assert classify([2,1],[.4,.2],-.3,.7)==0
`;
const library=`import numpy as np
from sklearn.linear_model import LogisticRegression

# Only training examples influence fitted parameters.
train = [r for r in rows if r['split'] == 'train']
validation = [r for r in rows if r['split'] == 'validation']
X_train = [[r['x'], r['z']] for r in train]
y_train = [r['y'] for r in train]
model = LogisticRegression(max_iter=1000, random_state=0)
model.fit(X_train, y_train)
X_validation = [[r['x'], r['z']] for r in validation]
scores = model.decision_function(X_validation)
positive_column = list(model.classes_).index(1)
probabilities = model.predict_proba(X_validation)[:, positive_column]
default_labels = model.predict(X_validation)
policy_labels = (probabilities >= settings['threshold']).astype(int)
print('Coefficients:', model.coef_, 'Intercept:', model.intercept_)
for row, z, p, default, chosen in zip(validation, scores, probabilities, default_labels, policy_labels):
    print(row['id'], 'score', round(float(z),3), 'p(FAIL)', round(float(p),3),
          'default', int(default), 'policy', int(chosen), 'actual', row['y'])
print('Fitting used', len(train), 'training rows. Threshold:', settings['threshold'])
`;
const libraryTests=`from sklearn.linear_model import LogisticRegression as _LR
import numpy as np
_train=[r for r in rows if r['split']=='train']
_v=[r for r in rows if r['split']=='validation']
_ref=_LR(max_iter=1000,random_state=0).fit([[r['x'],r['z']] for r in _train],[r['y'] for r in _train])
assert np.allclose(model.coef_,_ref.coef_) and np.allclose(model.intercept_,_ref.intercept_), 'Fit training rows only.'
_X=np.array([[r['x'],r['z']] for r in _v])
_s=_X@model.coef_[0]+model.intercept_[0]
assert np.allclose(scores,_s), 'decision_function exposes the raw weighted score.'
assert np.allclose(probabilities,1/(1+np.exp(-_s))), 'Read the probability column for class 1.'
assert np.array_equal(default_labels,(_s>0).astype(int)), 'sklearn uses a positive-score rule for binary classes [0,1].'
assert np.array_equal(policy_labels,(probabilities>=settings['threshold']).astype(int))
# Test exact tie separately; a naturally fitted row need not land at zero.
import copy
_tie=copy.deepcopy(model); _tie.coef_[:]=0; _tie.intercept_[:]=0
assert _tie.predict([[0,0]])[0]==0 and _tie.predict_proba([[0,0]])[0,1]==.5
`;
const independentSolution=`import math
from sklearn.linear_model import LogisticRegression

def fit_training(rows):
    train = [r for r in rows if r['split'] == 'train']
    return LogisticRegression(max_iter=1000, random_state=0).fit(
        [[r['x'], r['z']] for r in train], [r['y'] for r in train])

def forward(rows, weights, intercept, threshold):
    probabilities, labels = [], []
    for r in rows:
        z = intercept + weights[0]*r['x'] + weights[1]*r['z']
        if z >= 0:
            p = 1/(1+math.exp(-z))
        else:
            e = math.exp(z)
            p = e/(1+e)
        probabilities.append(p)
        labels.append(int(p >= threshold))
    return probabilities, labels

model = fit_training(rows)
validation = [r for r in rows if r['split'] == 'validation']
# Reassess the decision policy for THIS fitted model's probabilities.
policy_threshold = 0.6
probabilities, labels = forward(validation, model.coef_[0], model.intercept_[0], policy_threshold)
print('Independent coefficients:', model.coef_, model.intercept_)
print('Threshold policy:', policy_threshold)
for r,p,y in zip(validation, probabilities, labels):
    print(r['id'], 'estimated p(FAIL)', round(p,3), 'decision', y, 'actual', r['y'])
print('False alarms:', sum(y==1 and r['y']==0 for r,y in zip(validation,labels)))
print('Missed failures:', sum(y==0 and r['y']==1 for r,y in zip(validation,labels)))
`;
const independentStarter=`import math
from sklearn.linear_model import LogisticRegression

# Return a model fitted only on training rows, columns [x,z].
# Use max_iter=1000 and random_state=0 for reproducible checks.
def fit_training(rows):
    raise NotImplementedError('Choose the data allowed to influence fitting')

# Implement the forward calculation yourself. Do not call model.predict here.
# Return (list_of_probabilities, list_of_labels), preserving row order.
# Do not use row['y'] to compute a probability. Use a safe sigmoid.
def forward(rows, weights, intercept, threshold):
    raise NotImplementedError('Measurements -> score -> probability -> decision')

model = fit_training(rows)
validation = [r for r in rows if r['split']=='validation']
# This is a starting hypothesis, not an answer. Inspect probabilities and
# choose a policy for this fitted model and the stated inspection capacity.
policy_threshold = settings['threshold']
probabilities, labels = forward(validation, model.coef_[0], model.intercept_[0], policy_threshold)
print('Coefficients:', model.coef_, 'Intercept:', model.intercept_)
print('Probabilities:', probabilities, 'Decisions:', labels)
# Inspect actual labels to count mistakes. Compare a policy for the stated capacity.
`;
const independentTests=`import copy, math, numpy as np
from sklearn.linear_model import LogisticRegression as _LR
_train=[r for r in rows if r['split']=='train']
_expected=_LR(max_iter=1000,random_state=0).fit([[r['x'],r['z']] for r in _train],[r['y'] for r in _train])
assert np.allclose(model.coef_,_expected.coef_) and np.allclose(model.intercept_,_expected.intercept_)
_changed=copy.deepcopy(rows)
for r in _changed:
    if r['split']=='validation': r.update(x=999,z=-999,y=1-r['y'])
_m=fit_training(_changed)
assert np.allclose(_m.coef_,_expected.coef_) and np.allclose(_m.intercept_,_expected.intercept_), 'Held-aside rows must not influence fitting.'
_r=[{'x':2,'z':1},{'x':0,'z':0},{'x':-1000,'z':0},{'x':1000,'z':0}]
_before=copy.deepcopy(_r)
_p,_y=forward(_r,[1,-2],0,.5)
assert _r==_before and np.allclose(_p,[.5,.5,0,1]) and list(_y)==[1,1,0,1]
_p2,_y2=forward(_r,[1,-2],0,.7)
assert np.allclose(_p,_p2) and list(_y2)==[0,0,0,1], 'Threshold changes labels, not probabilities.'
_p3,_y3=forward([{'x':3,'z':1,'y':1}],[-1,2],.5,.4)
assert math.isclose(_p3[0],1/(1+math.exp(.5)),abs_tol=1e-12) and list(_y3)==[0]
assert forward([],[-1,2],0,.5)==([],[])
assert .05 <= policy_threshold <= .95
_val=[r for r in rows if r['split']=='validation']
_expected_p=_expected.predict_proba([[r['x'],r['z']] for r in _val])[:,list(_expected.classes_).index(1)]
assert np.allclose(probabilities,_expected_p), 'Report probabilities from your fitted training-only model.'
assert np.array_equal(labels,(_expected_p>=policy_threshold).astype(int))
_tp=sum(y==1 and r['y']==1 for y,r in zip(labels,_val))
_fp=sum(y==1 and r['y']==0 for y,r in zip(labels,_val))
assert _tp>=2 and _fp<=1, 'Reconsider the library model policy: detect at least two failures with at most one false alarm. Inspect its own probabilities, not the teaching model counts.'
`;
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can measurements tell us how likely a component is to fail before we choose an inspection decision?',simple:['Combine available features into a score; turn it into an estimated class probability; apply a separate decision threshold.','Changing a decision policy does not change what the model estimates.'],mentalModel:'Features → score → sigmoid → estimated probability → threshold → class.',takeaway:'Fitting determines estimated probabilities; a threshold converts those estimates into decisions with consequences.',objectives:['Trace a component through signed contributions, score, sigmoid, probability and class.','Compare coefficients and intercept changes with threshold-only changes.','Explain log loss through probability assigned to the actual class.','Diagnose missed failures, false alarms and overlapping features.','Implement the forward calculation, connect it to offline sklearn, and investigate a changed decision context.'],vocabulary:[['Estimated probability','A model output for a class, not guaranteed certainty.'],['Threshold','A decision cutoff applied after estimating probabilities.']],sources:['Original synthetic datasets and authored teaching activities.','Locally bundled scikit-learn 1.6.1 LogisticRegression implementation and executable API checks.'],review:{kind:'investigation',prompt:'Retrieve score, sigmoid, threshold and mistake consequences in changed contexts.',reference:'Separate probability estimation from class decision policy. Overlap cannot be fixed by a threshold alone.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-tree-investigation.json')).competencies).replaceAll('sm-tree-investigation',id)),investigation:{kind:'logistic',status:'canonical',lessonNumber:3,logisticPrimer:true,question:'How can measurements become an estimated failure probability, and how does that estimate become a decision?',stages:{
question:{title:'Estimate first. Decide second.',text:'Start with components whose inspection outcomes are not always obvious from their measurements. The probability estimate and the final class answer different questions.'},
mechanism:{title:'Follow one observation from contributions to class',text:'Read the selected component’s contributions before the notation. Explore the S-shaped score conversion, then distinguish the probability from its thresholded decision.'},
experiment:{title:'Probability & Decision Boundary Laboratory',text:'Predict, prepare a change, then reveal it. Compare one coefficient, the intercept and the threshold in separate experiments. Point selection and the sigmoid probe are ungated practice; free exploration is also available.'},
diagnosis:{title:'Which mistakes does this policy create?',text:'Two distinct problems: a screening policy misses failures, and overlapping features prevent perfect separation. Explain which intervention can help each problem.'},
code:{title:'Build the forward calculation',text:'Implement score, numerically safe sigmoid, estimated probability and thresholded label. The actual inspection result is not an input. You do not need to build an optimizer.'},
library:{title:'Recognize the mechanism inside LogisticRegression',text:'After passing the forward-mechanism checks, fit training rows with the locally bundled library. Inspect the raw score, probability columns and default versus chosen policy decisions.'},
independent:{title:'New components, different direction, scarce review capacity',text:'Now x₁ is seal strength and x₂ is load, measured before inspection on fixed 0–4 indices. Labels come later. Failures are less common. Extra inspections consume limited capacity: on these development rows, detect at least two failures with at most one false alarm. Inspect directions, fit training data, compare policies and explain what remains uncertain. The guided relationship need not transfer. No untouched final-test estimate is provided.'},
retrieval:{title:'Retrieve the probability–decision distinction',text:'Use these changed examples from memory. Existing scheduling and delayed independent evidence rules govern Retained status. Immediate guided success remains practice.'}},
diagnosis:[q('In the screening example, a lower threshold catches more actual failures but adds false alarms. What changed?',['The probability model was retrained','The decision policy changed; probabilities stayed fixed','The recorded actual labels changed'],1,'Thresholding changes the label assigned to an existing probability.'),q('Which action can help the two components with identical features and opposite labels?', ['Choose a perfect threshold','Inspect missing information and label quality; acknowledge overlap','Increase every coefficient until all labels are correct'],1,'Identical inputs receive identical predictions; different labels expose limits of the available information.'),q('How should the inspection team choose a threshold?', ['Always use 0.5','Always minimize false alarms regardless of missed failures','Compare error consequences on development data, then evaluate the final policy on untouched data'],2,'The decision context matters. Repeated threshold selection consumes development data.')],
independent:[q('What evidence should guide the sign of a coefficient in this changed case?',['Reuse the positive heat coefficient from the guided case','Inspect how labels vary with that feature while considering the other feature, then compare fitted probabilities','Read the validation labels as prediction inputs'],1,'Feature meanings and relationships changed; inspect before choosing.'),q('The library predicts probabilities different from the saved teaching model. Which comparison is valid?',['Apply a chosen policy to each model’s own probabilities and recount mistakes','Assume the teaching threshold guarantees the same counts for every model','Overwrite the target labels to match the model'],0,'Different fitting choices can give different probabilities. Recheck consequences for the model being used.'),q('What does meeting this small development-set policy establish?',['Universal certainty and calibrated probabilities','A useful candidate policy for this case, still requiring an untouched estimate and broader evidence','That future components cannot overlap'],1,'Small fixed data and repeated policy choices limit the claim.')],
retrieval:[q('A new score rises from +2 to +7. What happens to the positive-class probability?',['It approaches 1','It becomes negative','It remains 0.5'],0,'The sigmoid increases and approaches 1 for strongly positive scores.'),q('A coefficient is −0.8. Increasing its feature by 2, holding all else fixed, does what?',['Adds 1.6 to the score','Subtracts 1.6 from the score and lowers the positive-class probability','Changes only the threshold'],1,'The contribution changes by −0.8 × 2.'),q('After fitting, the policy threshold rises from 0.45 to 0.75. Does predict_proba change?',['Yes, it subtracts 0.30','No; fewer estimates may be labeled positive','Yes, fit runs again automatically'],1,'A threshold is applied after the probability computation.'),q('With threshold 0.6, which estimate is nearest the decision cutoff?',['0.12','0.59','0.94'],1,'0.59 is only 0.01 from the cutoff.'),q('In a medical referral example, missing cases is costly. Why consider a lower threshold?',['It can catch more positive cases, with potentially more false alarms','It guarantees that every probability is correct','It improves the fitted coefficients without training'],0,'A policy trades kinds of mistakes; it cannot guarantee outcomes.'),q('An estimated probability is 0.68 and the policy threshold is 0.8. What is the decision?',['Class 1 because probability exceeds 0.5','Class 0; the probability is still 0.68','The probability becomes 0.8'],1,'The current policy, not a universal 0.5 rule, chooses the class.'),q('Two identical feature rows have different actual labels. What follows?',['Every threshold can classify both correctly','The same deterministic feature-only rule cannot distinguish them','One can use their actual labels as inputs'],1,'No difference is available for the model to act on.'),q('Actual class is 0, but the model assigns probability 0.97 to class 1. What does log loss do?',['Rewards the confident output','Gives a large penalty because only 0.03 was assigned to the actual class','Ignores the probability and checks only the threshold'],1,'Confidently wrong probabilities receive a large penalty.')],
hints:['Separate two questions: did a parameter change the score, or did a threshold change only the decision?','For one row, multiply each feature by its coefficient, add the intercept, and locate that score on the sigmoid curve.','Pin a model before changing only its threshold. Compare the exact probability and the false-positive/false-negative counts.','For safe Python sigmoid, use exp(-z) when z is nonnegative; otherwise exp(z)/(1+exp(z)). Inspect the changed case rather than copying the guided signs.'],coding:{guided:{goal:'Implement linear_score, safe sigmoid, probability and classify for two finite features. Preserve inputs. Use p >= threshold, including equality. Test extreme scores without overflow.',starter:guidedStarter,solution:guidedSolution,tests:guidedTests},library:{goal:'Fit training rows only. Connect coefficients, raw scores, positive-class probabilities, default predictions and a custom threshold policy. The supplied program is executable; inspect the printed calculations.',starter:library,solution:library,tests:libraryTests},independent:{goal:'Implement fit_training(rows) using only training rows and forward(rows, weights, intercept, threshold) without label inputs. Return ordered probability and decision lists with safe extremes and no mutation. Choose policy_threshold in your code after inspecting the library probabilities; meet the same capacity requirement for this fitted model (at least two failures detected, at most one false alarm). A workspace threshold is only a starting hypothesis.',starter:independentStarter,solution:independentSolution,tests:independentTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const manifest=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));
if(!manifest.lessons.some(x=>x.id===id))manifest.lessons.push({id,title:'Logistic Regression',module:'supervised',prerequisites:['sm-linear-investigation','sm-tree-investigation','data-metrics'],difficulty:2,minutes:110,concepts:e.objectives,reviewTags:['supervised','logistic','probability','threshold'],attribution:'Original educational content.',recommendedPrevious:'sm-tree-investigation',competenciesRequired:[]});
fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(manifest,null,2)+'\n');
const curriculum=JSON.parse(fs.readFileSync('content/curriculum.json'));
if(!curriculum.chapters.some(x=>x.id==='supervised-logistic-regression')){const i=curriculum.chapters.findIndex(x=>x.id==='supervised-decision-trees');curriculum.chapters.splice(i+1,0,{id:'supervised-logistic-regression',subjectId:'supervised',title:'03 Logistic Regression',lessons:[id]});}
const module=curriculum.modules.find(x=>x.id==='supervised');module.outcome='Lessons 01–03: investigate numerical prediction, feature partitions and probability-based classification using model-specific mechanisms and offline libraries. Later lessons await approval.';
fs.writeFileSync('content/curriculum.json',JSON.stringify(curriculum,null,2)+'\n');
console.log('Authored canonical Logistic Regression Lesson 03. Existing lessons preserved.');
