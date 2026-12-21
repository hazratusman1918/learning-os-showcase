import fs from 'node:fs';
const id='sm-bayes-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const core=`import math

def class_counts(rows):
    return [sum(r['split']=='train' and r['y']==y for r in rows) for y in (0,1)]

def class_priors(counts, fail_prior=None):
    if len(counts)!=2 or min(counts)<=0:
        raise ValueError('Both training classes required')
    if fail_prior is not None:
        if not 0 < fail_prior < 1:
            raise ValueError('Prior must be between zero and one')
        return [1-fail_prior, fail_prior]
    return [n/sum(counts) for n in counts]

def likelihood(rows, key, value, label, size, alpha):
    if label not in (0,1) or size<1 or not 0 <= value < size or alpha<0:
        raise ValueError('Valid label, category, size and alpha required')
    group=[r for r in rows if r['split']=='train' and r['y']==label]
    if not group:
        raise ValueError('Training class required')
    count=sum(r[key]==value for r in group)
    return (count+alpha)/(len(group)+alpha*size)

def log_scores(rows, query, features, alpha, fail_prior=None):
    scores=[math.log(p) for p in class_priors(class_counts(rows),fail_prior)]
    for key,size in features:
        for label in (0,1):
            p=likelihood(rows,key,query[key],label,size,alpha)
            scores[label]+=math.log(p) if p else -math.inf
    return scores

def choose(scores):
    if len(scores)!=2 or all(s == -math.inf for s in scores):
        raise ValueError('No supported prediction')
    return 1 if scores[1]>scores[0] else 0
`;
const starter=`import math
# Labels 0=PASS, 1=FAIL. Fit counts from rows with split='train' only.
def class_counts(rows):
    pass

# Return [P(PASS), P(FAIL)]. Optional fail_prior overrides empirical frequencies.
# Reject absent classes and a declared prior outside (0,1).
def class_priors(counts, fail_prior=None):
    pass

# (count + alpha)/(class total + alpha*size). Preserve rows.
# Reject invalid category, class label, negative alpha or an absent class.
def likelihood(rows, key, value, label, size, alpha):
    pass

# features is [(key, category_count), ...]. Query maps keys to integer codes.
# Add log prior and log likelihoods; exact zero likelihood contributes -math.inf.
def log_scores(rows, query, features, alpha, fail_prior=None):
    pass

# Largest log score; ties go to class 0. Reject two -infinity scores.
def choose(scores):
    pass
`;
const demo=`
print('Training counts:', class_counts(rows))
print('Training priors:', class_priors(class_counts(rows)))
print('Alarm/mark value 2 likelihood under PASS:', likelihood(rows,'a',2,0,3,1))
print('Tie example:', choose([-3,-3]))
`;
const tests=`import copy
import math
_fixture=[{'x':0,'y':0,'split':'train'},{'x':0,'y':0,'split':'train'},{'x':1,'y':0,'split':'train'},{'x':1,'y':1,'split':'train'},{'x':2,'y':1,'split':'validation'}]
_before=copy.deepcopy(_fixture)
assert class_counts(_fixture)==[3,1]
assert class_priors([3,1])==[.75,.25]
assert class_priors([3,1],.1)==[.9,.1]
assert abs(likelihood(_fixture,'x',2,0,3,1)-1/6)<1e-12
assert abs(likelihood(_fixture,'x',1,1,3,1)-2/4)<1e-12
assert likelihood(_fixture,'x',2,1,3,0)==0
_scores=log_scores(_fixture,{'x':1},[('x',3)],1)
assert all(abs(a-b)<1e-12 for a,b in zip(_scores,[math.log(.75*2/6),math.log(.25*2/4)]))
assert choose(_scores)==0 and choose([-9,-9])==0 and choose([-math.inf,-2])==1
assert all(s == -math.inf for s in log_scores(_fixture,{'x':2},[('x',3)],0))
assert _fixture==_before
for _fn in [lambda:class_priors([0,4]),lambda:class_priors([2,4],1),lambda:likelihood(_fixture,'x',3,0,3,1),lambda:likelihood(_fixture,'x',0,2,3,1),lambda:likelihood(_fixture,'x',0,0,3,-1),lambda:choose([-math.inf,-math.inf])]:
    try: _fn()
    except ValueError: pass
    else: raise AssertionError('Validate counts, priors, category bounds and undefined evidence')
`;
const encoding=`# Fixed instrument dictionaries, declared before fitting. Codes are category indices.
SCHEMAS = {
    'guided': [('x',['low','high']), ('z',['cool','hot']), ('a',['off','on','pulse'])],
    'independent': [('x',['intact','cracked','replaced']), ('z',['standard','rush']), ('a',['light','dark','blue'])]
}
QUERIES = {'guided': [[1,1,1],[0,0,0],[1,0,2],[1,0,0]],
           'independent': [[1,0,0],[0,1,1],[2,1,2],[0,0,2]]}

def encode_context(rows, settings):
    mode=rows[0]['case']
    schema=SCHEMAS[mode]
    query=dict(zip(['x','z','a'],QUERIES[mode][settings['query']]))
    source='a' if mode=='guided' else 'x'
    query['d']=query[source]
    features=[(key,len(values)) for (key,values),flag in zip(schema,['useX','useZ','useA']) if settings[flag]]
    if settings['duplicate'] and any(key==source for key,size in features):
        features.append(('d',next(size for key,size in features if key==source)))
    return features, query
`;
const libFit=`import numpy as np
from sklearn.naive_bayes import CategoricalNB

`+encoding+`
def fit_training(rows, settings):
    features, query=encode_context(rows,settings)
    train=[r for r in rows if r['split']=='train']
    prior=None if settings['prior']==-1 else [1-settings['prior'],settings['prior']]
    if not features:
        return None, features, query
    X=[[r[key] for key,size in features] for r in train]
    model=CategoricalNB(alpha=settings['alpha'],force_alpha=True,
        class_prior=prior,min_categories=[size for key,size in features])
    with np.errstate(divide='ignore',invalid='ignore'):
        model.fit(X,[r['y'] for r in train])
    return model, features, query
`;
const bridge=`
model, features, query=fit_training(rows,settings)
train=[r for r in rows if r['split']=='train']
counts=np.array([sum(r['y']==y for r in train) for y in (0,1)])
prior=counts/counts.sum() if settings['prior']==-1 else np.array([1-settings['prior'],settings['prior']])
manual_log=np.log(prior)
for key,size in features:
    for y in (0,1):
        n=sum(r['y']==y and r[key]==query[key] for r in train)
        p=(n+settings['alpha'])/(counts[y]+settings['alpha']*size)
        manual_log[y]+=np.log(p) if p else -np.inf
if model is not None:
    print('class_count_:',model.class_count_)
    print('class_log_prior_:',model.class_log_prior_)
    print('category_count_:',model.category_count_)
    print('feature_log_prob_:',model.feature_log_prob_)
    library_joint=model.class_log_prior_.copy()
    for j,(key,size) in enumerate(features):
        library_joint+=model.feature_log_prob_[j][:,query[key]]
    assert np.allclose(manual_log,library_joint)
else:
    print('Prior-only case: no evidence columns, so no estimator is fitted.')
print('Unnormalized log scores:',manual_log)
if np.isneginf(manual_log).all():
    posterior=None
    predicted=None
    print('Both class scores are zero: no supported normalized posterior. Inspect smoothing.')
else:
    stable=np.exp(manual_log-np.max(manual_log))
    posterior=stable/stable.sum()
    predicted=int(np.argmax(manual_log))
    if model is not None:
        Q=[[query[key] for key,size in features]]
        with np.errstate(divide='ignore',invalid='ignore'):
            assert np.allclose(posterior,model.predict_proba(Q)[0])
            assert np.allclose(np.log(posterior),model.predict_log_proba(Q)[0])
        assert predicted==model.predict(Q)[0]
    print('Normalized PASS/FAIL estimates:',posterior)
    print('Predicted class:',predicted,'(0=PASS, 1=FAIL)')
`;
const libTests=`import copy
_expected_counts=np.array([sum(r['split']=='train' and r['y']==y for r in rows) for y in (0,1)])
assert np.array_equal(counts,_expected_counts)
if model is not None:
    assert np.array_equal(model.class_count_,_expected_counts), 'Fit counts on training only'
    assert np.allclose(np.exp(model.class_log_prior_),prior)
    assert model.alpha==settings['alpha'] and model.force_alpha
    for j,(key,size) in enumerate(features):
        _counts=np.array([[sum(r['split']=='train' and r['y']==y and r[key]==v for r in rows) for v in range(size)] for y in (0,1)])
        assert np.array_equal(model.category_count_[j],_counts)
        _prob=(_counts+settings['alpha'])/(_expected_counts[:,None]+settings['alpha']*size)
        assert np.allclose(np.exp(model.feature_log_prob_[j]),_prob)
    _changed=copy.deepcopy(rows)
    for _r in _changed:
        if _r['split']=='validation': _r.update(x=99,z=99,a=99,d=99,y=1-_r['y'])
    _other,_,_=fit_training(_changed,settings)
    assert np.array_equal(model.class_count_,_other.class_count_)
    assert all(np.allclose(a,b) for a,b in zip(model.feature_log_prob_,_other.feature_log_prob_)), 'Held-aside rows cannot fit counts or encoding'
else:
    assert not features
assert not np.isnan(manual_log).any()
if posterior is not None: assert abs(sum(posterior)-1)<1e-12
`;
const independentExtra=`
implemented=log_scores(rows,query,features,settings['alpha'],None if settings['prior']==-1 else settings['prior'])
assert np.allclose(implemented,manual_log)
if posterior is not None: assert choose(implemented)==predicted
print('Independent forward scores:',implemented)
`;
const stages={question:['Which result does this evidence support?','Inspect categorical training examples and a new high/hot/on component before introducing probability notation.'],mechanism:['Prior → one likelihood → running evidence','Read class frequency first. Add one feature at a time, compare scores, and reveal normalization only after explaining relative support.'],experiment:['Evidence Laboratory · test the assumptions','Predict, change, observe and explain. Investigate duplicated evidence, sparse counts, smoothing and prior scenarios.'],diagnosis:['More confidence without new information?','Separate repeated evidence from independent measurements, and inspect whether the starting class frequency fits the intended setting.'],code:['Implement counts and evidence accumulation','Build training class counts, priors, categorical likelihoods, smoothed estimates, class log scores and deterministic prediction. Logs come after the multiplication ledger.'],library:['Inspect the real offline categorical classifier','After the mechanism check, map your counts and scores to CategoricalNB. Encoding is explicit, per feature and fixed before fitting.'],independent:['Changed inspections, balance and evidence structure','A new seal-inspection process has different category meanings, class balance, an unseen combination and two reports from a related source. Inspect the tables, compare assumptions and diagnose the result without copying guided settings.'],retrieval:['Reconstruct the evidence reasoning','Use changed contexts and numbers. Guided activity remains practice; existing independence and delayed-retrieval rules determine competency.']};
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'Which class makes these observations more plausible, and what happens when evidence repeats?',simple:['Start with how common each class is.','Compare within-class feature counts, combine likelihoods, then normalize relative support.'],mentalModel:'Prior → feature evidence → class likelihoods → combined scores → posterior / predicted class.',takeaway:'Naive Bayes accumulates class-conditional evidence; its probabilities depend on counts, priors and conditional independence.',objectives:['Read priors and likelihoods from training counts.','Accumulate one feature at a time before normalizing scores.','Demonstrate conditional independence and repeated evidence.','Investigate zero counts, smoothing and prior mismatch.','Implement log evidence before the offline CategoricalNB bridge.'],vocabulary:[['Prior','Starting class frequency before observed features.'],['Likelihood','How common the observed feature value is within a class.']],sources:['Original categorical inspection data and exact conditional-independence fixture.','Bundled scikit-learn 1.6.1 sklearn/naive_bayes.py docstrings and implementation verified locally.'],review:{kind:'investigation',prompt:'Explain how counts become class evidence, and why more columns need not mean more information.',reference:'Multiply a class prior by class-conditional likelihoods; normalize the scores. Smoothing addresses sparse zeros; dependence and prior mismatch can still distort estimates.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-svm-investigation.json')).competencies).replaceAll('sm-svm-investigation',id)),investigation:{kind:'bayes',status:'canonical',lessonNumber:8,bayesPrimer:true,question:'Which result does high vibration, hot temperature and alarm on support?',stages:Object.fromEntries(Object.entries(stages).map(([k,[title,text]])=>[k,{title,text}])),diagnosis:[q('Alarm and alarm mirror always report the same event. Why did FAIL confidence grow?', ['Two new independent events were observed','The product counted the same evidence as if it were independent','The class counts doubled'],1,'Two column names do not establish conditional independence.'),q('What should you inspect before deciding how to handle the mirror?', ['Within-class joint counts and measurement provenance','Only the highest posterior','Delete every correlated feature automatically'],0,'Inspect how information is collected; avoid automatic deletion.'),q('A balanced training sample is used for a process with rare failures. What might be mismatched?', ['The starting class prior','The category codes must become continuous','Smoothing proves deployment prevalence'],0,'Likelihoods and starting prevalence are separate parts of the model.'),q('Does a model estimate of 0.99 prove 99% certainty?', ['Yes, normalization guarantees calibration','No; estimates depend on data, priors and the independence assumption','Only if a column is duplicated'],1,'Normalization is arithmetic, not a calibration certificate.')],independent:[q('Which pair needs a conditional-dependence audit in the changed case?', ['Route and temperature from the old case','Seal and the second seal report','Every pair is guaranteed independent'],1,'Inspect row-level agreement and measurement provenance in this case.'),q('What does an all-zero score result for query 3 at alpha=0 justify?', ['Both classes are impossible in reality','Inspect sparse category counts and compare positive smoothing before interpreting a posterior','Normalize by zero and choose FAIL'],1,'Small-sample zeros are not logical impossibility.'),q('How should you justify the final result?', ['Copy guided class balance and alpha','Inspect new priors, useful likelihoods, repeated evidence and held-aside outcomes; state the assumptions','Choose the most confident number'],1,'Confidence alone does not establish correctness or calibrated probability.')],retrieval:[q('Before reading any sensor values, what does the prior represent?', ['The starting class prevalence','The final prediction after all evidence','The accuracy of the model'],0,'It is the starting class belief.'),q('What does P(red indicator | fault) mean?', ['Among faults, how often the indicator is red','Among red indicators, how often there is a fault','The probability that two events are independent'],0,'Condition on the class before counting the feature.'),q('Why multiply feature likelihoods within a class?', ['The model assumes their conditional joint likelihood factors this way','Multiplication proves causal independence','Every feature is a separate class'],0,'The factorization is the naive assumption.'),q('Why is it called naive?', ['It treats features as conditionally independent given the class','It has no prior','It cannot use categorical values'],0,'The simplifying assumption may not match the data.'),q('Two reports copy the same door sensor. What can go wrong?', ['A duplicate can add apparent confidence without new information','The model automatically detects redundancy','The prior always stays equal'],0,'Inspect dependence and provenance.'),q('Why can one zero likelihood destroy a class score?', ['A product containing zero is zero','The class must be impossible in the world','Taking logs makes zero positive'],0,'A zero estimate is consequential even in a small sample.'),q('A category occurs zero times among five examples with four possible categories. What does add-one give?', ['0/5','1/9','1/5'],1,'Add one to the count and four to the denominator.'),q('Why use log probabilities after understanding the product?', ['They turn small products into sums and reduce underflow','They remove the independence assumption','They fix incorrect labels'],0,'Same evidence ranking, safer arithmetic.'),q('Can changing only the class prior change the predicted class?', ['Yes; the same likelihood ratio is weighed against a different starting ratio','No; priors never affect posterior','Only if category encoding changes'],0,'Starting prevalence matters.'),q('Why might a 0.98 Naive Bayes estimate be overconfident?', ['Related evidence, uncertain likelihoods or mismatched priors can distort it','Any probabilities summing to one are calibrated','Smoothing guarantees certainty'],0,'Model probability follows assumptions and estimates.')],hints:['Count within each class; do not divide feature counts by the whole dataset.','Compare the two running scores after each factor. A smaller absolute score can still gain relative support.','A copied feature can repeat a likelihood factor; inspect joint counts conditioned on the class.','Logs turn multiplication into addition. Use negative infinity for a genuine zero likelihood, and distinguish an all-zero result from a nonzero tie.'],coding:{guided:{goal:'Implement training-only class counts, priors, likelihoods with additive smoothing, log scores and deterministic class selection. Test new counts, an unseen known category, nonmutation and ties.',starter:starter+demo,solution:core+demo,tests},library:{goal:'Fit CategoricalNB to included encoded training features only. Reconstruct scores and verify counts, priors, feature likelihoods, normalized/log posteriors and predictions. Handle a prior-only or undefined all-zero case honestly.',starter:libFit+bridge,solution:libFit+bridge,tests:libTests},independent:{goal:'Implement the forward count/log-score mechanism on the changed case and fit a matching training-only CategoricalNB. Compare assumptions in the investigation and justify the result; no best alpha or feature choice is provided.',starter:starter+'\nimport numpy as np\nfrom sklearn.naive_bayes import CategoricalNB\n\n'+encoding+'\ndef fit_training(rows, settings):\n    # Return model (or None for no features), feature pairs, and query.\n    # Fit only training rows with the selected alpha/prior and declared category sizes.\n    pass\n'+bridge+independentExtra,solution:core+libFit+bridge+independentExtra,tests:tests+libTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Naive Bayes',module:'supervised',prerequisites:['math-bayes','sm-logistic-investigation'],difficulty:2,minutes:120,concepts:e.objectives,reviewTags:['supervised','naive-bayes','likelihood','smoothing'],attribution:'Original educational content.',recommendedPrevious:'sm-svm-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');
const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-naive-bayes'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-support-vector-machines')+1,0,{id:'supervised-naive-bayes',subjectId:'supervised',title:'08 Naive Bayes',lessons:[id]});fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
