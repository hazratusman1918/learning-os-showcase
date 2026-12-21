import fs from 'node:fs';
const id='sm-svm-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const core=`def score(features, weights, bias):
    if len(features) != len(weights):
        raise ValueError("Matching feature and weight lengths required")
    return sum(x*w for x,w in zip(features,weights)) + bias

def classify(value):
    return 1 if value >= 0 else -1

def functional_margin(label, value):
    if label not in (-1, 1):
        raise ValueError("Use labels -1 or +1")
    return label * value

def violates(label, value):
    return functional_margin(label, value) < 1

def hinge(label, value):
    return max(0, 1 - functional_margin(label, value))
`;
const starter=`# Compute forward mechanics, not the optimizer. Preserve input lists.
# Matching vectors -> dot product plus bias; reject unequal lengths.
def score(features, weights, bias):
    pass

# Negative -> -1, nonnegative -> +1 (our explicit boundary-tie convention).
def classify(value):
    pass

# Label must be -1 or +1; reject other labels.
def functional_margin(label, value):
    pass

# True if functional margin < 1, including correctly classified near points.
def violates(label, value):
    pass

# No penalty beyond the correct margin; positive penalty inside or wrong side.
def hinge(label, value):
    pass
`;
const demo=`
print('Score:', score([2, -1], [.5, 2], .25))
for value in [-2, .4, 1, 2]:
    print('Positive label:', value, 'class', classify(value), 'margin', functional_margin(1,value), 'violation', violates(1,value), 'hinge', hinge(1,value))
`;
const tests=`import copy
_x, _w = [3,-2], [.5,1.5]
_before = copy.deepcopy([_x,_w])
assert score(_x,_w,.25) == -1.25
assert [_x,_w] == _before
assert [classify(x) for x in [-2,0,3]] == [-1,1,1]
assert functional_margin(-1,-.4) == .4
assert violates(-1,-.4) and not violates(-1,-1)
assert hinge(-1,-2) == 0
assert abs(hinge(1,.4)-.6)<1e-12
assert hinge(-1,2) == 3
for _fn in [lambda: score([1],[],0),lambda: functional_margin(0,2),lambda: hinge(2,1)]:
    try: _fn()
    except ValueError: pass
    else: raise AssertionError('Validate feature lengths and signed labels')
`;
const fit=`import numpy as np
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler

def fit_training(rows, settings):
    train = [r for r in rows if r['split'] == 'train']
    X_train = np.array([[r['x'], r['z']] for r in train])
    y_train = np.array([r['y'] for r in train])
    scaler = StandardScaler() if settings['scaled'] else None
    Z_train = scaler.fit_transform(X_train) if scaler is not None else X_train
    model = SVC(kernel="linear", C=settings['C'], tol=1e-3)
    model.fit(Z_train, y_train)
    return model, scaler, Z_train
`;
const bridge=`
model, scaler, Z_train = fit_training(rows, settings)
held = [r for r in rows if r['split']=='validation']
X = np.array([[r['x'],r['z']] for r in held])
Z = scaler.transform(X) if scaler is not None else X
manual_scores = Z @ model.coef_[0] + model.intercept_[0]
scores = model.decision_function(Z)
predictions = model.predict(Z)
assert np.allclose(manual_scores, scores)
# Check nonzero signs; libsvm resolves an exact zero internally.
assert all(p == (1 if s > 0 else -1) for p,s in zip(predictions,scores) if abs(s)>1e-8)
assert np.allclose(model.support_vectors_, Z_train[model.support_])
print('coef_:', model.coef_, 'intercept_:', model.intercept_)
print('support_ (training indices):', model.support_)
print('support_vectors_ (model coordinates):', model.support_vectors_)
print('decision_function:', scores)
print('predict:', predictions)
print('Held-aside error:', np.mean(predictions != [r['y'] for r in held]))
`;
const libTests=`import copy
from sklearn.svm import SVC as _SVC
_train = [r for r in rows if r['split']=='train']
_raw = np.array([[r['x'],r['z']] for r in _train])
assert model.kernel == 'linear' and model.C == settings['C'] and not model.probability
if settings['scaled']:
    assert np.allclose(scaler.mean_, _raw.mean(axis=0)), 'Fit scaling on training only'
    assert np.allclose(scaler.scale_, _raw.std(axis=0))
assert len(Z_train)==len(_train)
assert np.allclose(model.support_vectors_, Z_train[model.support_])
assert np.allclose(model.dual_coef_ @ model.support_vectors_, model.coef_)
assert np.allclose(manual_scores,model.decision_function(Z))
_expected = _SVC(kernel='linear',C=settings['C'],tol=1e-3).fit(Z_train,[r['y'] for r in _train])
assert np.allclose(scores,_expected.decision_function(Z))
assert np.array_equal(predictions,_expected.predict(Z))
_changed=copy.deepcopy(rows)
for _r in _changed:
    if _r['split']=='validation': _r.update(x=9999,z=-9999,y=-_r['y'])
_other,_scaler,_Z=fit_training(_changed,settings)
assert np.allclose(_other.coef_,model.coef_) and np.allclose(_other.intercept_,model.intercept_), 'Held-aside data must not fit the boundary'
if scaler is not None: assert np.allclose(_scaler.mean_,scaler.mean_)
`;
const independentBottom=`
forward = [score(x.tolist(),model.coef_[0].tolist(),float(model.intercept_[0])) for x in Z]
assert np.allclose(forward,scores)
print('Functional margins:', [functional_margin(r['y'],s) for r,s in zip(held,forward)])
print('Hinge penalties:', [hinge(r['y'],s) for r,s in zip(held,forward)])
`;
const stages={question:['Which perfect separator leaves room for change?','Inspect three valid boundaries before naming the safety space.'],mechanism:['Boundary → distance → margin → support vectors','Trace geometry first. Compare influential and distant observations, then connect features to a signed score.'],experiment:['Margin Laboratory · tolerate or react?','Begin clean, introduce one unusual observation, then compare tolerance, scaling and held-aside behavior.'],diagnosis:['A difficult point versus useful structure','Inspect two failures: excessive sensitivity to an unusual point and excessive tolerance that ignores useful geometry.'],code:['Implement the forward mechanism','Write scores, signs, functional margins, violation checks and hinge losses. Do not implement an SVM optimizer.'],library:['Inspect the real offline linear SVC','After mechanism checks, inspect the professional optimizer’s fitted boundary and support vectors. Fit preprocessing and the model on training rows only.'],independent:['Changed geometry · different feature units · new unusual point','Now feature x is vibration in a large numerical unit and z is a compact shape measurement. The class boundary is oblique and the unusual point is in a different neighborhood. Include it, compare at least two C settings and raw/scaled geometry, identify influential points, inspect violations and held-aside behavior, then justify a final model without copying the guided choice.'],retrieval:['Rebuild margin reasoning in a new context','Answer from memory. Guided activity remains practice; unchanged independence and delay rules govern Demonstrated and Retained.']};
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Many boundaries separate the same labels. Which leaves the safest space?',simple:['Compare valid separating lines before introducing formulas.','Inspect which observations constrain the margin, then trade violations against width.'],mentalModel:'Candidate boundary → nearest observations → margin → support vectors → soft-margin tradeoff → prediction.',takeaway:'A wider useful margin can support generalization, but tolerance, scaling and unusual observations need held-aside checks.',objectives:['Compare valid boundaries by geometric distance.','Explain support-vector influence through a controlled point movement.','Trace features to signed score, class, functional margin and hinge loss.','Investigate C, training-only scaling and held-aside behavior.','Use offline linear SVC after implementing the forward mechanism.'],vocabulary:[['Margin','A buffer around a separating boundary.']],sources:['Original synthetic two-feature classification cases.','scikit-learn 1.6 SVC documentation: https://scikit-learn.org/1.6/modules/generated/sklearn.svm.SVC.html'],review:{kind:'investigation',prompt:'Explain why the nearest influential observations matter, and when tolerating a violation helps.',reference:'Compare margin, violations and held-aside performance in consistent feature units. Score sign gives a class, not a probability.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-boost-investigation.json')).competencies).replaceAll('sm-boost-investigation',id)),investigation:{kind:'svm',status:'canonical',lessonNumber:7,svmPrimer:true,question:'All three boundaries classify training points correctly. Are they equally good?',stages:Object.fromEntries(Object.entries(stages).map(([k,[title,text]])=>[k,{title,text}])),diagnosis:[q('Which training observation triggers the noisy-case change?', ['The held-aside rows','The unusual point labeled +1 in the negative neighborhood','Every distant point equally'],1,'Inspect noise and the newly active support vectors.'),q('From C=1 to C=100 in the fixed noisy case, what improves?', ['Training classification error','Neither training classification error nor held-aside error; the margin narrows','All generalization guarantees'],1,'Training classification is already correct, while enforcing the margin more strictly worsens development behavior.'),q('Why is C=0.001 failing here?', ['Tolerance ignores useful structure and the majority class dominates','A wider band always guarantees improvement','Validation should fit the scaler'],0,'A wide band can contain many violations and mistakes.'),q('Does this prove the unusual label is wrong?', ['Yes, any support vector is noise','No; inspect provenance and new observations before deciding','Remove every mistake'],1,'Rare structure and noise need evidence beyond one development split.')],independent:[q('What should determine whether scaling matters in the changed case?', ['The feature units, training-fitted transformation and controlled held-aside comparison','Copy the guided raw boundary','Fit the transform to every visible point'],0,'Only training rows fit preprocessing; compare consequences.'),q('Which observations can be support vectors?', ['Any held-aside row near the line','Training observations with nonzero influence in the fitted solution, including some inside the margin','Only misclassified observations'],1,'Support is a fitted training property.'),q('How do you justify C for this new geometry?', ['Choose the largest because training accuracy is all that matters','Compare at least two penalties, violations, margin and held-aside predictions; explain limits','The smallest is always safest'],1,'A changed tradeoff requires new evidence.')],retrieval:[q('Two separators classify the same parts correctly. Why consider the wider empty margin?', ['It leaves more room for measurement variation near the boundary','It proves zero future error','It ignores all training data'],0,'Geometric room can improve robustness, without a guarantee.'),q('What is a support vector in a fitted SVM?', ['An influential training observation with a nonzero support coefficient','Every held-aside observation','A class probability'],0,'Soft-margin supports can lie on or inside the band.'),q('Why can moving a support vector reshape the boundary?', ['It can change an active constraint on the margin','Its ID is alphabetically first','Only the number of rows matters'],0,'Some observations constrain the optimum more than distant inactive ones.'),q('A query has decision score −2.3. What does its sign tell you?', ['Class +1 with probability 2.3','The negative side, hence class −1','Exactly 23% probability'],1,'The sign determines the side; magnitude is not probability.'),q('What does C control?', ['The penalty assigned to training margin violations relative to width','The number of classes','The probability threshold'],0,'It trades violation cost against the weight penalty.'),q('Why can very large C react strongly to an unusual training label?', ['Violations become expensive, so fitting that point can reshape the boundary','It ignores that point','It removes scaling'],0,'Inspect development behavior and label quality.'),q('Why can very small C underfit?', ['It can tolerate violations of useful structure too cheaply','A large margin always overfits','It creates extra features automatically'],0,'Too much tolerance can discard useful separation.'),q('Why can switching a measurement from meters to millimeters change an unscaled fit?', ['It changes distances and the geometry of the weight penalty','Labels automatically change','SVM is unit invariant without preprocessing'],0,'Training-fitted scaling can make relative feature geometry more appropriate.'),q('For label −1 and score −0.25, what is the hinge loss?', ['0 because the class is correct','0.75 because the point is inside its margin','1.25'],1,'Functional margin is 0.25; loss is 1−0.25.'),q('How can a kernel help with a central class surrounded by another?', ['Richer comparisons can yield a curved boundary in original coordinates','It guarantees calibrated probabilities','It makes every dataset linearly separable in the original plot'],0,'This is optional nonlinear depth, not the core linear lesson.')],hints:['Compare perpendicular distances, not horizontal gaps to a tilted line.','A fitted support vector has a positive support coefficient; a held-aside point cannot influence the fitted boundary.','Read y times the score: below 1 means a margin violation, even when its sign is correct.','Implement the dot product first, then reuse label times score in both violates and hinge.'],coding:{guided:{goal:'Implement score, classify, functional_margin, violates and hinge using signed labels. Validate vector lengths and labels; preserve inputs.',starter:starter+demo,solution:core+demo,tests},library:{goal:'Fit training rows only with StandardScaler when selected and SVC(kernel="linear"). Verify coefficients, support indices/vectors, decision scores and predicted classes.',starter:fit+bridge,solution:fit+bridge,tests:libTests},independent:{goal:'Implement the same forward contracts on changed observations, fit training-only preprocessing and linear SVC using your chosen settings, reconstruct held-aside scores and explain margin violations. The experiment must compare C and scale; no best setting is supplied.',starter:starter+'\nimport numpy as np\nfrom sklearn.svm import SVC\nfrom sklearn.preprocessing import StandardScaler\n\ndef fit_training(rows, settings):\n    # Return model, scaler (or None), transformed training matrix. Fit training only.\n    pass\n'+bridge+independentBottom,solution:core+fit+bridge+independentBottom,tests:tests+libTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Support Vector Machines',module:'supervised',prerequisites:['sm-logistic-investigation','sm-knn-investigation'],difficulty:2,minutes:120,concepts:e.objectives,reviewTags:['supervised','svm','margin','support-vectors'],attribution:'Original educational content.',recommendedPrevious:'sm-boost-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-support-vector-machines'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-gradient-boosting')+1,0,{id:'supervised-support-vector-machines',subjectId:'supervised',title:'07 Support Vector Machines',lessons:[id]});fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
