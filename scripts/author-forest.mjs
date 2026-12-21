import fs from 'node:fs';const id='sm-forest-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const helper=`# Supplied reproducible draw rule. You do not need to derive this generator.
def draw_index(n, state):
    state = (1664525 * state + 1013904223) % (2**32)
    return int(state / (2**32) * n), state
`;
const core=helper+`
def bootstrap_indices(n, seed):
    if not isinstance(n,int) or n < 1:
        raise ValueError('Positive training size required')
    state, indices = seed % (2**32), []
    for _ in range(n):
        index, state = draw_index(n, state)
        indices.append(index)  # Keep repeats: sampling is WITH replacement.
    return indices

def aggregate_votes(per_tree):
    if not per_tree or not per_tree[0] or any(len(t)!=len(per_tree[0]) for t in per_tree):
        raise ValueError('Use a nonempty rectangular table: one row per tree')
    if any(v not in (0,1) for t in per_tree for v in t):
        raise ValueError('Binary votes required')
    proportions = [sum(column)/len(per_tree) for column in zip(*per_tree)]
    labels = [int(p > .5) for p in proportions]  # Equal votes -> class 0.
    return labels, proportions
`;
const guidedStarter=helper+`
# Draw n indices in 0..n-1. Call supplied draw_index n times, carrying state.
# Keep duplicates and order. Same n/seed must produce the same result.
# Reject noninteger or nonpositive n with ValueError.
def bootstrap_indices(n, seed):
    return []

# per_tree is a rectangular list: each tree contributes one label per query.
# Return (list_of_majority_labels, list_of_FAIL_vote_fractions), query order kept.
# Equal counts -> class 0. Preserve inputs. Reject empty/ragged/nonbinary input.
def aggregate_votes(per_tree):
    return [], []

print('Six draws:', bootstrap_indices(6,1))
print('Two queries:', aggregate_votes([[1,0],[0,0],[1,1]]))
`;
const guidedSolution=core+`
print('Six draws:', bootstrap_indices(6,1))
print('Two queries:', aggregate_votes([[1,0],[0,0],[1,1]]))
`;
const guidedTests=`import copy, math
assert bootstrap_indices(6,1)==[1,2,3,4,0,2], 'Keep the carried state, repeat draws, and preserve order.'
assert bootstrap_indices(6,2)==[1,2,1,4,4,0]
assert bootstrap_indices(1,3)==[0]
assert bootstrap_indices(12,7)==bootstrap_indices(12,7)
assert len(bootstrap_indices(12,7))==12 and all(0<=i<12 for i in bootstrap_indices(12,7))
for n in [0,-1,1.5]:
    try: bootstrap_indices(n,1)
    except ValueError: pass
    else: assert False, 'Reject invalid sample sizes.'
votes=[[1,0,1],[0,0,1],[1,1,0]]; before=copy.deepcopy(votes)
_vote_labels,_vote_proportions=aggregate_votes(votes)
assert _vote_labels==[1,0,1] and all(math.isclose(a,b) for a,b in zip(_vote_proportions,[2/3,1/3,2/3]))
assert votes==before
assert aggregate_votes([[0,1],[1,0]])==([0,0],[.5,.5]), 'Resolve ties to class 0.'
assert aggregate_votes([[0,1]])==([0,1],[0,1])
for bad in [[],[[]],[[0],[0,1]],[[2]]]:
    try: aggregate_votes(bad)
    except ValueError: pass
    else: assert False, 'Reject empty, ragged or nonbinary votes.'
`;
const library=`import numpy as np
from sklearn.ensemble import RandomForestClassifier

training = [r for r in rows if r['split'] == 'train']
X = np.array([[r['x'],r['z'],r['w']] for r in training])
y = np.array([r['y'] for r in training])
query = np.array([[selected['x'],selected['z'],selected['w']]])
model = RandomForestClassifier(n_estimators=settings['count'], max_depth=settings['depth'],
    max_features=settings['maxFeatures'], bootstrap=settings['bootstrap'],
    random_state=settings['seed'], n_jobs=1).fit(X,y)
tree_labels = [int(t.predict(query)[0]) for t in model.estimators_]
tree_probabilities = np.array([t.predict_proba(query)[0] for t in model.estimators_])
mean_probabilities = tree_probabilities.mean(axis=0)
probabilities = model.predict_proba(query)[0]
prediction = int(model.predict(query)[0])
print('Individual classes:', tree_labels)
print('Individual FAIL fractions:', tree_probabilities[:,1])
print('Hard FAIL vote fraction:', sum(tree_labels)/len(tree_labels))
print('Mean probability vector:', mean_probabilities, 'classes:', model.classes_)
print('Library probability vector:', probabilities, 'decision:', prediction)
for i,tree in enumerate(model.estimators_[:3]):
    sample = model.estimators_samples_[i]
    print('Tree',i+1,'drawn row IDs:', [training[j]['id'] for j in sample])
    print('Unique rows:',len(set(sample)),'nodes:',tree.tree_.node_count,'depth:',tree.get_depth())
    print('Chosen split feature positions:',tree.tree_.feature[tree.tree_.feature>=0])
print('Chosen split features are inspectable; candidate subsets are not exposed by this array.')
print('The library averages leaf proportions; our visual model counts hard classes.')
`;
const libraryTests=`import numpy as np
from sklearn.ensemble import RandomForestClassifier as _RF
train=[r for r in rows if r['split']=='train']
assert [r['id'] for r in training]==[r['id'] for r in train], 'Fit training rows only.'
expected=_RF(n_estimators=settings['count'],max_depth=settings['depth'],max_features=settings['maxFeatures'],bootstrap=settings['bootstrap'],random_state=settings['seed'],n_jobs=1).fit([[r['x'],r['z'],r['w']] for r in train],[r['y'] for r in train])
assert len(model.estimators_)==settings['count']
for a,b in zip(model.estimators_,expected.estimators_):
    assert np.array_equal(a.tree_.feature,b.tree_.feature) and np.allclose(a.tree_.threshold,b.tree_.threshold)
assert np.allclose(probabilities,tree_probabilities.mean(axis=0))
assert np.allclose(probabilities,expected.predict_proba(query)[0])
assert prediction==model.classes_[np.argmax(probabilities)]
assert all(len(ix)==len(train) and all(0<=j<len(train) for j in ix) for ix in model.estimators_samples_)
assert np.allclose(np.mean([[.49,.51],[.49,.51],[1,0]],axis=0),[.66,.34]), 'Soft averaging is not a majority of hard labels.'
`;
const independentCore=`import numpy as np
from sklearn.ensemble import RandomForestClassifier

def fit_training(rows, settings):
    train=[r for r in rows if r['split']=='train']
    return RandomForestClassifier(n_estimators=settings['count'],max_depth=settings['depth'],
        max_features=settings['maxFeatures'],bootstrap=settings['bootstrap'],
        random_state=settings['seed'],n_jobs=1).fit(
        [[r['x'],r['z'],r['w']] for r in train],[r['y'] for r in train])

def aggregate_probabilities(per_tree):
    # Input shape: trees × queries × [PASS fraction, FAIL fraction].
    mean=np.mean(np.array(per_tree),axis=0)
    labels=np.argmax(mean,axis=1).tolist()  # First class wins exact ties.
    return mean.tolist(), labels
`;
const independentSolution=core+'\n'+independentCore+`
model=fit_training(rows,settings)
validation=[r for r in rows if r['split']=='validation']
Xv=[[r['x'],r['z'],r['w']] for r in validation]
individual=[t.predict_proba(Xv).tolist() for t in model.estimators_]
probabilities, labels=aggregate_probabilities(individual)
for row,p,y in zip(validation,probabilities,labels):
    print(row['id'],'mean FAIL fraction',round(p[1],3),'decision',y,'actual',row['y'])
print('Settings:',settings)
print('Compare this library result with your teaching hard-vote result; the exact trees and aggregation differ.')
`;
const independentStarter=helper+`
import numpy as np
from sklearn.ensemble import RandomForestClassifier

# Reproduce deterministic sampling and hard-vote aggregation contracts.
def bootstrap_indices(n,seed):
    raise NotImplementedError('Keep repeats and draw order')

def aggregate_votes(per_tree):
    raise NotImplementedError('Aggregate each query; preserve inputs and tie rule')

# Fit only training rows. Use saved count, depth, maxFeatures, bootstrap, seed;
# n_jobs=1. Feature order is x,z,w. Do not let held-aside rows train trees.
def fit_training(rows,settings):
    raise NotImplementedError('Build the chosen bounded ensemble')

# Input: trees × queries × two class fractions. Return mean vectors and labels.
# Class order is [0,1]. Equal means -> 0. Preserve query order and inputs.
def aggregate_probabilities(per_tree):
    raise NotImplementedError('Average probability vectors, not hard labels')

model=fit_training(rows,settings)
validation=[r for r in rows if r['split']=='validation']
Xv=[[r['x'],r['z'],r['w']] for r in validation]
individual=[t.predict_proba(Xv).tolist() for t in model.estimators_]
probabilities,labels=aggregate_probabilities(individual)
for r,p,y in zip(validation,probabilities,labels): print(r['id'],p,y,'actual',r['y'])
`;
const independentTests=guidedTests+`
import numpy as np
from sklearn.ensemble import RandomForestClassifier as _RF
sample=[[[.49,.51],[.1,.9]],[[.49,.51],[.9,.1]],[[1,0],[.5,.5]]]
before=copy.deepcopy(sample)
p,decisions=aggregate_probabilities(sample)
assert np.allclose(p,[[.66,.34],[.5,.5]]) and decisions==[0,0]
assert sample==before
train=[r for r in rows if r['split']=='train']
expected=_RF(n_estimators=settings['count'],max_depth=settings['depth'],max_features=settings['maxFeatures'],bootstrap=settings['bootstrap'],random_state=settings['seed'],n_jobs=1).fit([[r['x'],r['z'],r['w']] for r in train],[r['y'] for r in train])
changed=copy.deepcopy(rows)
for r in changed:
    if r['split']=='validation': r.update(x=999,z=-999,w=999,y=1-r['y'])
second=fit_training(changed,settings)
assert len(model.estimators_)==settings['count']
for a,b,c in zip(model.estimators_,expected.estimators_,second.estimators_):
    assert np.array_equal(a.tree_.feature,b.tree_.feature) and np.array_equal(c.tree_.feature,b.tree_.feature), 'Held-aside rows must not train the forest.'
    assert np.allclose(a.tree_.threshold,b.tree_.threshold) and np.allclose(c.tree_.threshold,b.tree_.threshold)
assert np.allclose(probabilities,expected.predict_proba(Xv))
assert np.array_equal(labels,expected.predict(Xv))
`;
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Can varied trees counter the sensitivity of a single tree?',simple:['Different training views can produce different trees and errors.','Combine their predictions, then inspect whether stability and held-aside performance actually improved.'],mentalModel:'Training data → varied samples/features → different trees → individual predictions → aggregation → decision.',takeaway:'Diversity can reduce some instability, but identical errors and poor features survive aggregation.',objectives:['Explain instability before defining an ensemble.','Inspect repeated/omitted bootstrap rows and separate per-split candidate features.','Trace several fitted trees and reconcile disagreement with the aggregate.','Compare one tree and forests under a controlled row perturbation.','Implement sampling and aggregation, then connect them to real offline RandomForestClassifier.','Investigate a changed feature relationship and retrieve the reasoning later.'],vocabulary:[['Ensemble','Several fitted learners whose outputs are combined.'],['Bootstrap sample','Repeated draws with replacement from training rows.']],sources:['Original synthetic components and deterministic teaching forest.','Locally bundled scikit-learn 1.6.1, verified by executable ensemble checks.'],review:{kind:'investigation',prompt:'Recall variation, aggregation, stability and the limits of shared errors.',reference:'Row sampling and split-feature sampling are distinct; sklearn averages tree class probabilities.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-knn-investigation.json')).competencies).replaceAll('sm-knn-investigation',id)),investigation:{kind:'forest',status:'canonical',lessonNumber:5,forestPrimer:true,question:'Can many varied trees make a more stable decision than one sensitive tree?',stages:{
question:{title:'One changed label, a different decision',text:'Start with two nearly identical training collections. Observe the single-tree decision before opening the ensemble explanation.'},
mechanism:{title:'Two distinct sources of variation',text:'First draw rows with replacement. Then restrict candidate features afresh at each split. Inspect what each fitted tree actually received and predicted.'},
experiment:{title:'Forest Laboratory',text:'Predict, change, observe and explain. Twenty-eight synthetic training components supply the samples; twelve held-aside components supply queries and evaluation. Features x=heat, z=vibration and w=pressure are measured before the later inspection label.'},
diagnosis:{title:'Stability is earned, not guaranteed by tree count',text:'Compare the controlled one-row perturbation and a collection of identical trees. Separate changed individual decisions from the aggregate, and stability from accuracy.'},
code:{title:'Build varied samples and combine votes',text:'Use the supplied reproducible draw rule; implement sampling with replacement and aggregation across queries. You do not need to build recursive trees or an optimized forest.'},
library:{title:'Inspect the real fitted ensemble',text:'Only after the sampling and aggregation checks, use the bundled RandomForestClassifier. Inspect estimators_, samples, leaf proportions and the mean behind predict_proba and predict.'},
independent:{title:'A changed process and a different shared error',text:'Now x is load, z is seal wear and w is cooling response, all 0–10 indices measured before inspection. The useful relationship and the unusual training observation changed. Compare one tree and multiple trees, all versus fewer candidate features, inspect at least three individual trees and diagnose held-aside mistakes. Choose bounded settings and justify what extra evidence would change your mind. These twelve repeatedly inspected rows are development data, not an untouched final test.'},
retrieval:{title:'Retrieve why variation and aggregation work together',text:'Use these changed examples from memory. Guided help remains practice; the existing independent-evidence rules and review delay still determine Demonstrated and Retained status.'}},
diagnosis:[q('Several individual trees change their answer after one training label changes, but the forest answer stays the same. What does this establish?',['The aggregate resisted this particular perturbation, not every possible error','The forest cannot overfit','No individual tree changed'],0,'Aggregate stability is a measured result for a particular change.'),q('Fifteen identical trees all misclassify a component. What does voting accomplish?', ['Fifteen copies guarantee accuracy','It repeats the shared mistake','It automatically finds a new feature'],1,'Perfectly shared errors are not canceled by aggregation.'),q('Why separate bootstrap and max_features experiments?', ['They both choose one permanent feature list per tree','One varies sampled rows; the other varies candidate features at individual splits','They only change plot colors'],1,'These are distinct sources of diversity.')],
independent:[q('Which evidence should guide the changed-case setting?', ['Copy the guided seed and assume its accuracy transfers','Compare held-aside errors, sensitivity and individual disagreement under the changed features','Choose the most trees regardless of results'],1,'More trees is not a substitute for evaluating the new problem.'),q('All trees fail on the same type of component. What is a useful next action?', ['Inspect available features, labels and shared splits before adding copies','Declare their unanimous answer certain','Fit on held-aside labels and report their score as unseen'],0,'Missing information and shared bias can survive aggregation.'),q('The teaching hard vote and library prediction differ. What should you inspect?', ['Only tree count','Exact fitted trees and mean leaf class fractions versus hard class votes','Whether the query has a label that can replace the output'],1,'Different algorithms and aggregation rules can produce different decisions.')],
retrieval:[q('Six training rows are drawn six times with replacement. Can one row appear three times?', ['Yes; some other rows may be omitted','No; it is always a permutation','Only validation rows can repeat'],0,'Replacement permits repeats and omissions.'),q('Seven tree predictions contain four class-1 and three class-0 labels. What is the teaching hard vote?', ['Class 0','Class 1','No decision'],1,'Four is the majority.'),q('Why should trees not all be identical?', ['Different useful errors can offset; identical errors repeat','Identical errors cancel automatically','Randomness guarantees every tree improves'],0,'Diversity can help without guaranteeing improvement.'),q('If every tree makes the same mistake, does adding twenty copies fix it?', ['Yes','No; the shared mistake remains','Only if the copies are renamed'],1,'Aggregation cannot create missing information.'),q('Row sampling differs from feature randomness because…', ['Rows determine training examples; feature subsets constrain candidate questions at each split','One feature subset is permanently assigned to each tree','Both alter the query’s true label'],0,'Candidate feature selection occurs as splits are considered.'),q('Why can a forest be more stable than one tree?', ['A changed detail need not move enough individual predictions to change the aggregate','Every tree becomes shallow automatically','Its predictions ignore training data'],0,'Aggregation can damp some individual sensitivity.'),q('Why is a large forest harder to interpret?', ['A prediction combines many different rules and paths','Individual trees stop existing','The features have no names'],0,'Inspecting one path does not explain the entire ensemble.'),q('What does RandomForestClassifier.fit produce?', ['Stored nearest neighbors only','A collection of fitted Decision Trees in estimators_','A single sigmoid coefficient'],1,'Inspect the actual fitted estimators.'),q('Three leaf FAIL fractions are 0.6,0.6,0.0. What does sklearn average?', ['The fractions: mean 0.4, favoring class 0','Only hard labels: two class-1 votes must win','A guaranteed real-world probability'],0,'Soft averaging can differ from hard voting; calibration is separate.'),q('Does increasing tree count solve a missing important measurement?', ['Always','No; all trees may share the same information gap','Only if the seed changes'],1,'Poor features cannot be rescued merely by adding trees.')],
hints:['Hold the query, depth and seed fixed while changing just one source of variation. Compare the individual votes and the aggregate separately.','A repeated sample ID means another training draw, not another original component. Omitted rows did not fit that tree.','Inspect candidate lists at two different nodes in one tree. Feature subsampling is per split, while bootstrap samples belong to trees.','For code, carry the supplied generator state across draws; transpose the tree-by-query vote table to aggregate one query at a time.'],coding:{guided:{goal:'Implement bootstrap_indices(n,seed) using the supplied draw rule, preserving repeated draws. Implement aggregate_votes(per_tree) returning ordered majority labels and FAIL fractions, with class-0 ties, input validation and no mutation.',starter:guidedStarter,solution:guidedSolution,tests:guidedTests},library:{goal:'Run and inspect the real local forest with saved count/depth/features/bootstrap/seed. Compare individual labels and leaf fractions with their mean, predict_proba and predict. Fit training rows only.',starter:library,solution:library,tests:libraryTests},independent:{goal:'Reproduce sampling and hard votes, fit only training rows using your saved settings, and implement aggregate_probabilities for trees × queries × classes. Compare mean fractions and labels with the actual library ensemble; preserve inputs and deterministic ties. Use your investigation to justify the model; library trees need not match the teaching trees.',starter:independentStarter,solution:independentSolution,tests:independentTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Random Forests',module:'supervised',prerequisites:['sm-tree-investigation','sm-knn-investigation','data-generalization'],difficulty:2,minutes:120,concepts:e.objectives,reviewTags:['supervised','forest','bootstrap','diversity'],attribution:'Original educational content.',recommendedPrevious:'sm-knn-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-random-forests')){const i=c.chapters.findIndex(x=>x.id==='supervised-knn');c.chapters.splice(i+1,0,{id:'supervised-random-forests',subjectId:'supervised',title:'05 Random Forests',lessons:[id]});}c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–05: investigate numerical prediction, partitions, probability decisions, neighborhoods and varied tree ensembles through model-specific mechanisms and offline libraries. Later lessons await approval.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');console.log('Authored canonical Random Forests Lesson 05 only.');
