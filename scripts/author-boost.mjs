import fs from 'node:fs';
const id='sm-boost-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const core=`def baseline(targets):
    if not targets:
        raise ValueError("At least one training target required")
    return sum(targets) / len(targets)

def residuals(actual, current):
    if len(actual) != len(current):
        raise ValueError("Matching observations required")
    return [y - prediction for y, prediction in zip(actual, current)]

def update(current, corrections, rate):
    if len(current) != len(corrections) or rate <= 0:
        raise ValueError("Matching corrections and a positive rate required")
    return [old + rate * correction for old, correction in zip(current, corrections)]

def additive(start, learner_outputs, rate):
    current = list(start)
    for corrections in learner_outputs:
        current = update(current, corrections, rate)
    return current
`;
const starter=`# Input -> calculation -> output. Return new lists; do not mutate inputs.
# baseline([2,4,9]) -> training mean. Reject an empty list.
def baseline(targets):
    pass

# One actual-minus-current value per matching pair. Reject unequal lengths.
def residuals(actual, current):
    pass

# Add rate times each correction. Reject unequal lengths or nonpositive rate.
def update(current, corrections, rate):
    pass

# learner_outputs is stages x observations; retain all earlier contributions.
def additive(start, learner_outputs, rate):
    pass
`;
const demo=`
train_targets = [r['y'] for r in rows if r['split'] == 'train']
initial = baseline(train_targets)
print('Training mean:', initial)
print('Starting selected residual:', residuals([selected['y']], [initial]))
print('Changed-value example:', additive([18,18], [[4,-2],[1,3]], .5))
`;
const tests=`import copy
assert baseline([3,6,12]) == 7
_a, _p, _c = [10,4,8], [7,7,7], [2,-1,0]
_before = copy.deepcopy([_a,_p,_c])
assert residuals(_a,_p) == [3,-3,1]
assert update(_p,_c,.25) == [7.5,6.75,7]
assert additive([5,5], [[2,-4],[-1,2]], .5) == [5.5,4]
assert additive([3,4], [], .2) == [3,4]
assert [_a,_p,_c] == _before
for _call in [lambda: baseline([]),lambda: residuals([1],[]),lambda: update([1],[],.2),lambda: update([1],[2],0)]:
    try: _call()
    except ValueError: pass
    else: raise AssertionError('Validate empty baseline, shape and positive rate')
`;
const lib=`import numpy as np
from sklearn.ensemble import GradientBoostingRegressor

def fit_training(rows, settings):
    train = [r for r in rows if r['split'] == 'train']
    model = GradientBoostingRegressor(loss='squared_error',
        n_estimators=settings['count'], learning_rate=settings['rate'],
        max_depth=settings['depth'], random_state=7)
    model.fit([[r['x']] for r in train], [r['y'] for r in train])
    return model

model = fit_training(rows, settings)
held = [r for r in rows if r['split'] == 'validation']
X = np.array([[r['x']] for r in held])
running = model.init_.predict(X).copy()
library_stages = list(model.staged_predict(X))
print('Starting mean:', running[0])
manual_stages = []
for stage, estimator in enumerate(model.estimators_[:, 0]):
    correction = estimator.predict(X)
    running = running + model.learning_rate * correction
    manual_stages.append(running.copy())
    assert np.allclose(running, library_stages[stage])
    print('Stage', stage+1, 'first query correction / prediction:', correction[0], running[0])
predictions = model.predict(X)
assert np.allclose(running, predictions)
print('Held-aside MSE:', np.mean((predictions - [r['y'] for r in held])**2))
`;
const libTests=`import copy
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor as _GB
_train = [r for r in rows if r['split']=='train']
_expected = _GB(loss='squared_error',n_estimators=settings['count'],learning_rate=settings['rate'],max_depth=settings['depth'],random_state=7).fit([[r['x']] for r in _train],[r['y'] for r in _train])
assert np.allclose(model.init_.predict(X), np.mean([r['y'] for r in _train])), 'Use only training targets for the baseline'
assert len(model.estimators_) == settings['count']
assert np.allclose(predictions,_expected.predict(X))
assert len(manual_stages)==settings['count']
for _manual,_actual in zip(manual_stages,model.staged_predict(X)):
    assert np.allclose(_manual,_actual), 'Every stage retains earlier corrections'
_changed=copy.deepcopy(rows)
for _row in _changed:
    if _row['split']=='validation': _row.update(x=999,y=-999)
_second=fit_training(_changed,settings)
assert np.allclose(model.predict(X),_second.predict(X)), 'Held-aside data must not fit the ensemble'
`;
const independentBottom=`
model = fit_training(rows, settings)
held = [r for r in rows if r['split']=='validation']
X = np.array([[r['x']] for r in held])
start = model.init_.predict(X).tolist()
outputs = [tree.predict(X).tolist() for tree in model.estimators_[:,0]]
manual_stages = [additive(start, outputs[:n], settings['rate']) for n in range(1,len(outputs)+1)]
predictions = additive(start, outputs, settings['rate'])
print('Baseline:', baseline([r['y'] for r in rows if r['split']=='train']))
print('Remaining errors:', residuals([r['y'] for r in held],predictions))
print('Independent held-aside MSE:', np.mean((np.array(predictions)-[r['y'] for r in held])**2))
`;
const fitCode=lib.slice(lib.indexOf('def fit_training'),lib.indexOf('\nmodel ='));
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can successive small corrections improve what the current model is still getting wrong?',simple:['Start with a training mean; inspect actual minus current predictions.','Fit a small tree to those remaining errors, add a scaled correction, and repeat.'],mentalModel:'Baseline → residual → correction learner → scaled addition → new residual → repeat.',takeaway:'Boosting adds dependent corrections. Learning rate, stage count and tree complexity must be evaluated together.',objectives:['Explain sequential correction before defining boosting.','Calculate a training-only mean, residuals and additive updates.','Trace one observation through every contribution.','Compare learning rate, stage count and depth using actual held-aside losses.','Diagnose noise fitting and overly aggressive corrections.','Implement the forward mechanism before real offline GradientBoostingRegressor.'],vocabulary:[['Correction learner','A small model of the current remaining errors.']],sources:['Original synthetic batch data and bounded squared-error teaching trees.','Bundled scikit-learn 1.6.1; staged additive identity verified by executable checks.'],review:{kind:'investigation',prompt:'Reconstruct a prediction from a mean and sequential corrections.',reference:'Fit each new squared-error tree to current training residuals; add rate times its output, retaining earlier trees.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-forest-investigation.json')).competencies).replaceAll('sm-forest-investigation',id)),investigation:{kind:'boost',status:'canonical',lessonNumber:6,boostPrimer:true,question:'Can successive small models focus on what the current model is still getting wrong?',stages:{
question:{title:'What remains wrong after one constant prediction?',text:'Begin with a small numerical-output dataset, its mean prediction and visible errors. Open the Algorithm Primer after inspecting that pattern.'},
mechanism:{title:'Learn the errors, then add a correction',text:'The lab now uses 24 training batches and 12 held-aside batches. Input x is measured before the output y. Inspect the training-only mean, one residual-target tree and its scaled update.'},
experiment:{title:'Sequential Correction Laboratory',text:'Predict, change, observe and explain. Step through the saved model from stage 0; select any batch to see how each tree contributes. Only training rows fit the baseline and correction trees.'},
diagnosis:{title:'When correcting more becomes less useful',text:'Distinguish repeatable remaining structure from an unusual training output. Inspect actual training and held-aside loss, then compare an excessive step size with smaller corrections.'},
code:{title:'Implement the additive mechanism',text:'Start with a mean, compute residuals, apply scaled corrections and retain earlier contributions. You do not need to implement a production optimizer or recursive tree builder.'},
library:{title:'Inspect sklearn one fitted stage at a time',text:'After mechanism checks, use the offline GradientBoostingRegressor. Verify the baseline plus each scaled tree against staged_predict and the final predict result.'},
independent:{title:'A different residual pattern and unusual batch',text:'Now x is cooling duration and y is measured strength after cooling. The target relationship, noise and difficult location differ. Establish a baseline, inspect residuals, compare rates and stage counts, control depth and justify a model. Repeatedly inspected held-aside rows are development data, not a final untouched test.'},
retrieval:{title:'Rebuild the reasoning from memory',text:'Use changed values and contexts. Guided help remains practice; existing independent evidence and delay rules determine Demonstrated and Retained status.'}},
diagnosis:[q('Training loss falls between stages 10 and 30 while held-aside loss rises. What should you inspect?', ['Whether later trees isolate unusual training residuals and worsen nearby predictions','Whether held-aside labels can be added to training for an unbiased test','Only the number of trees'],0,'Smaller training residuals are not automatically repeatable structure.'),q('A rate 2.4 update reverses residual signs and raises training loss. What happened?', ['The correction was scaled too aggressively','Earlier trees were removed','A smaller rate always solves every problem'],0,'An excessive step can overshoot; compare rate and stage count together.'),q('Is a small rate with one tree necessarily better than a larger rate?', ['Yes, smaller is always safer and more accurate','No; it can leave useful structure underfit without enough stages','Rate does not change predictions'],1,'Correction size and number of corrections interact.')],
independent:[q('Before choosing settings for cooling duration, what should you establish?', ['Copy the guided prediction curve','The new training mean and residual structure','The held-aside target mean as the fitted baseline'],1,'Start from the new data, with held-aside labels excluded from fitting.'),q('The later trees fit an isolated low training output. What evidence would support stopping earlier?', ['Lower held-aside error at an earlier stage and no repeatable local pattern','Lower training error alone','A larger ensemble always wins'],0,'Compare development behavior and inspect the difficult neighborhood.'),q('Why can the second tree change when learning rate changes?', ['It receives residuals left after a differently scaled first update','It always receives the original y unchanged','The first tree is deleted'],0,'Learners depend on prior predictions.')],
retrieval:[q('The current prediction is 9 and actual output 14. What target does a squared-error correction learner see here?', ['14','5','−5'],1,'The residual is 14−9=5.'),q('Current prediction 12, correction −6, rate 0.25: what is next?', ['10.5','6','13.5'],0,'Add 0.25×−6 to 12.'),q('Why do later boosting trees depend on earlier ones?', ['They learn the errors remaining after earlier contributions','They must use identical samples','They replace the first tree'],0,'Residual targets change after each update.'),q('How is this different from a Random Forest?', ['Boosting fits sequential corrections; a forest aggregates varied independent trees','Both are just majority votes','Forests also fit each new tree to the previous forest residuals'],0,'The dependency between learners is different.'),q('What does learning rate control?', ['How much each correction changes the ensemble','How many labels are available','The train/validation split'],0,'It multiplies each learner output.'),q('Baseline 8 and scaled contributions 2,−1,3 give what prediction?', ['12','3','8'],0,'Keep and sum all contributions.'),q('Why use small correction trees?', ['They can capture a simple remaining pattern while later trees add detail','They guarantee no overfitting','They do not use residuals'],0,'Limited individual complexity can support gradual learning.'),q('Does adding a new tree replace earlier trees?', ['Yes','No, it adds another contribution','Only at rate 1'],1,'The ensemble is additive.'),q('Why can training loss keep falling while validation worsens?', ['Late corrections can model training noise that does not repeat','Validation always trains the model','The baseline is recomputed from validation'],0,'Fitting observed residuals need not improve new cases.'),q('What does GradientBoostingRegressor.fit build?', ['A starting predictor and a sequence of dependent correction trees','A nearest-neighbor table','A guaranteed perfectly calibrated class probability'],0,'Inspect init_, estimators_ and staged_predict.')],
hints:['Select stage 0 and one batch. Compute actual minus the displayed mean before inspecting tree 1.','A correction leaf averages current training residuals. Multiply that output by the learning rate, then add it to the old prediction.','Hold depth fixed when comparing rates. The first tree can match, but later trees see different remaining errors.','For additive code, copy the starting list, loop through the stages and reuse your update function. Do not reset to the baseline inside the loop.'],coding:{guided:{goal:'Implement baseline, residuals, update and additive. Preserve inputs, validate matching lengths and positive rate, and keep earlier contributions.',starter:starter+demo,solution:core+demo,tests},library:{goal:'Fit training rows only. Inspect every fitted correction tree and verify the running sum against every staged_predict output and final predict.',starter:lib,solution:lib,tests:libTests},independent:{goal:'Implement the forward mechanism for the changed case, fit training rows only using your selected settings, and reconstruct every library stage by addition. Use the investigation to justify the choices; exact teaching/library tree identity is not required.',starter:starter+'\nimport numpy as np\nfrom sklearn.ensemble import GradientBoostingRegressor\n\ndef fit_training(rows, settings):\n    # Choose only training rows; use your count, rate and depth, squared_error, random_state=7.\n    pass\n'+independentBottom,solution:core+'\nimport numpy as np\nfrom sklearn.ensemble import GradientBoostingRegressor\n\n'+fitCode+independentBottom,tests:tests+libTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Gradient Boosting',module:'supervised',prerequisites:['sm-linear-investigation','sm-tree-investigation','sm-forest-investigation'],difficulty:2,minutes:120,concepts:e.objectives,reviewTags:['supervised','boosting','residuals','additive'],attribution:'Original educational content.',recommendedPrevious:'sm-forest-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-gradient-boosting')){const i=c.chapters.findIndex(x=>x.id==='supervised-random-forests');c.chapters.splice(i+1,0,{id:'supervised-gradient-boosting',subjectId:'supervised',title:'06 Gradient Boosting',lessons:[id]});}c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–06: investigate numerical prediction, partitions, probability decisions, neighborhoods, varied tree ensembles and sequential residual corrections through model-specific mechanisms and offline libraries. Later lessons await approval.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');console.log('Authored canonical Gradient Boosting Lesson 06 only.');
