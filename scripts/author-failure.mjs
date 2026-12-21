import fs from 'node:fs';const id='sm-failure-diagnosis';
const core=String.raw`import math
def threshold_predictions(scores, threshold):
    if not 0<=threshold<=1 or not all(math.isfinite(s) and 0<=s<=1 for s in scores): raise ValueError('Valid scores and threshold required')
    return [int(s>=threshold) for s in scores]
def confusion(actual,predicted):
    if not actual or len(actual)!=len(predicted) or not all(x in [0,1] for x in [*actual,*predicted]): raise ValueError('Matching binary arrays required')
    return {'tp':sum(y==1 and p==1 for y,p in zip(actual,predicted)),'fp':sum(y==0 and p==1 for y,p in zip(actual,predicted)),'tn':sum(y==0 and p==0 for y,p in zip(actual,predicted)),'fn':sum(y==1 and p==0 for y,p in zip(actual,predicted))}
def accuracy(counts):
    n=sum(counts.values())
    return (counts['tp']+counts['tn'])/n if n else 0
def precision(counts):
    n=counts['tp']+counts['fp']
    return counts['tp']/n if n else 0
def recall(counts):
    n=counts['tp']+counts['fn']
    return counts['tp']/n if n else 0
def f1(counts):
    p,r=precision(counts),recall(counts)
    return 2*p*r/(p+r) if p+r else 0
def residuals(actual,predicted):
    if not actual or len(actual)!=len(predicted) or not all(math.isfinite(x) for x in [*actual,*predicted]): raise ValueError('Matching finite arrays required')
    return [y-p for y,p in zip(actual,predicted)]
def mae(actual,predicted):
    r=residuals(actual,predicted)
    return sum(abs(x) for x in r)/len(r)
def rmse(actual,predicted):
    r=residuals(actual,predicted)
    return math.sqrt(sum(x*x for x in r)/len(r))
def group_errors(actual,predicted,groups):
    residuals(actual,predicted)
    if len(groups)!=len(actual): raise ValueError('One group per observation required')
    result={}
    for group in sorted(set(groups)):
        indices=[i for i,g in enumerate(groups) if g==group]
        a=[actual[i] for i in indices];p=[predicted[i] for i in indices]
        result[group]={'n':len(indices),'mae':mae(a,p),'rmse':rmse(a,p)}
    return result
def compare_errors(train_y,train_p,dev_y,dev_p):
    return {'train':rmse(train_y,train_p),'development':rmse(dev_y,dev_p),'gap':rmse(dev_y,dev_p)-rmse(train_y,train_p)}
def debug_accuracy(actual,predicted):
    # Repair the misleading evaluator: accuracy counts matches, not predicted zeros.
    return accuracy(confusion(actual,predicted))
`;
const tests=String.raw`
import copy
assert threshold_predictions([.2,.5,.8],.5)==[0,1,1]
c=confusion([1,1,0,0],[1,0,1,0]);assert c=={'tp':1,'fp':1,'tn':1,'fn':1}
assert accuracy(c)==precision(c)==recall(c)==f1(c)==.5
zero={'tp':0,'fp':0,'tn':5,'fn':0};assert precision(zero)==recall(zero)==f1(zero)==0
assert accuracy({'tp':0,'fp':0,'tn':0,'fn':0})==0
assert debug_accuracy([1,0,1,0],[0,0,0,0])==.5
assert residuals([3,1],[1,2])==[2,-1]
assert mae([3,1],[1,2])==1.5 and abs(rmse([3,1],[1,2])-math.sqrt(2.5))<1e-12
g=group_errors([2,6,10],[1,4,5],['normal','normal','peak']);assert g['normal']['n']==2 and g['normal']['mae']==1.5 and g['peak']['n']==1 and g['peak']['mae']==5
assert compare_errors([1,2],[1,2],[3,4],[1,2])=={'train':0,'development':2,'gap':2}
a=[1,0,1];old=copy.deepcopy(a);confusion(a,[1,1,0]);assert a==old
for fn in [lambda:confusion([],[]),lambda:confusion([2],[0]),lambda:residuals([1],[1,2]),lambda:rmse([float('nan')],[1]),lambda:group_errors([1],[1],[]),lambda:threshold_predictions([.2],2),lambda:threshold_predictions([float('nan')],.5)]:
    try: fn();raise AssertionError('Invalid input accepted')
    except ValueError: pass
`;
const starter=core.replace(/return [^\n]+/g,'raise NotImplementedError("Implement diagnostic calculation")').replace('raise NotImplementedError("Implement diagnostic calculation")\n', 'raise NotImplementedError("Implement diagnostic calculation")\n');
const broken=starter.replace(/def debug_accuracy[\s\S]*$/,`def debug_accuracy(actual,predicted):\n    # BUG: a majority predictor looks perfect even when positives are missed.\n    return predicted.count(0)/len(predicted)\n`);
const lib=String.raw`import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, PolynomialFeatures
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score, f1_score, precision_recall_curve, mean_absolute_error, mean_squared_error
from sklearn.model_selection import cross_validate, StratifiedKFold, KFold
def fit_training(rows,settings):
    training=[r for r in rows if r['split']=='train']
    X=np.array([r['features'] for r in training]);y=np.array([r['y'] for r in training])
    if settings['track']=='classification': estimator=LogisticRegression(C=1,max_iter=1000,tol=1e-9,random_state=13)
    else: estimator=LinearRegression()
    pipeline=Pipeline([('scale',StandardScaler()),('model',estimator)])
    return pipeline.fit(X,y)
model=fit_training(rows,settings)
train=[r for r in rows if r['split']=='train'];dev=[r for r in rows if r['split']=='validation']
X=np.array([r['features'] for r in train]);y=np.array([r['y'] for r in train]);D=np.array([r['features'] for r in dev]);actual=np.array([r['y'] for r in dev])
if settings['track']=='classification':
    scores=model.predict_proba(D)[:,1];predicted=(scores>=settings['threshold']).astype(int)
    baseline=DummyClassifier(strategy='most_frequent').fit(X,y)
    print('Confusion matrix:',confusion_matrix(actual,predicted,labels=[0,1]))
    print('Accuracy / precision / recall / F1:',accuracy_score(actual,predicted),precision_score(actual,predicted,zero_division=0),recall_score(actual,predicted,zero_division=0),f1_score(actual,predicted,zero_division=0))
    print('Majority baseline:',accuracy_score(actual,baseline.predict(D)))
    curve=precision_recall_curve(actual,scores);print('PR curve threshold count:',len(curve[2]))
    cv=cross_validate(model,X,y,cv=StratifiedKFold(3,shuffle=True,random_state=13),scoring=['accuracy','recall'])
    print('Training-only fold recall:',cv['test_recall'])
else:
    predicted=model.predict(D);baseline=DummyRegressor(strategy='mean').fit(X,y)
    print('MAE / RMSE:',mean_absolute_error(actual,predicted),np.sqrt(mean_squared_error(actual,predicted)))
    print('Mean baseline RMSE:',np.sqrt(mean_squared_error(actual,baseline.predict(D))))
    print('This bridge uses a simple two-input linear diagnostic baseline; compare its representation with the laboratory explicitly.')
print('No post-outcome feature enters this corrected pipeline.')
`;
const libTests=String.raw`
import copy
changed=copy.deepcopy(rows)
for r in changed:
    if r['split']=='validation':r['features']=[x+1000 for x in r['features']];r['y']+=10000
second=fit_training(changed,settings)
assert np.allclose(model.predict(D),second.predict(D),atol=1e-9)
assert np.allclose(model.named_steps['scale'].mean_,np.mean([r['features'] for r in rows if r['split']=='train'],axis=0))
assert np.allclose(model.named_steps['scale'].mean_,second.named_steps['scale'].mean_)
assert np.allclose(model.named_steps['model'].coef_,second.named_steps['model'].coef_)
assert model.named_steps['model'].n_features_in_==2
if settings['track']=='classification':
    assert confusion_matrix(actual,predicted,labels=[0,1]).sum()==len(actual)
    assert len(curve[0])==len(curve[2])+1
`;
const changed=String.raw`
def demand_audit(actual,before,after,peak_flags):
    labels=['peak' if p else 'ordinary' for p in peak_flags]
    return {'before':group_errors(actual,before,labels),'after':group_errors(actual,after,labels),'overall_before':rmse(actual,before),'overall_after':rmse(actual,after)}
`;
const changedTests=String.raw`
a=demand_audit([40,42,80,90],[39,43,60,65],[40,41,76,86],[0,0,1,1])
assert a['before']['peak']['n']==2 and a['before']['peak']['mae']==22.5
assert a['after']['peak']['mae']==4 and a['after']['ordinary']['mae']==.5
assert a['overall_after']<a['overall_before']
`;
const q=(prompt,good,bad,explanation)=>({prompt,options:[good,...bad],correct:0,explanation});
const diagnosis=[q('A classifier gets 95% accuracy and zero recall. What evidence challenges deployment readiness?','The majority baseline and missed-positive counts',['Accuracy alone proves readiness','Recall is irrelevant'],'The computed baseline also gets 95%; six development faults are missed.'),q('Training and development residuals show similar structured misses. What test is useful?','Change representation while holding evaluation fixed',['Always increase training time','Declare overfitting from training accuracy'],'A missing representation is plausible but requires a controlled comparison.'),q('Degree 5 improves training more than held-aside errors. What can that support?','Possible overfitting alongside sample and split checks',['Guaranteed overfitting for every degree 5 fit','Always use degree 5'],'The actual learning curves must be checked; no one curve proves a unique cause.'),q('The final resolution flag makes historical evaluation excellent. What boundary failed?','Information was unavailable at prediction time',['The feature name was too long','Every correlated feature is forbidden'],'Exclude the known post-outcome source and reevaluate.'),q('What makes the accuracy headline incomplete?','It does not describe the costs and counts of missed positives',['Accuracy is never useful','F1 always answers every business question'],'Choose metrics according to the decision and compare baselines.'),q('Lowering the threshold changes recall and false alarms. What changed?','The decision policy on fixed fitted scores',['The fitted coefficients','Probability calibration was guaranteed'],'Inspect recomputed counts and operational trade-offs.'),q('Peak operations have larger residuals. What should be done?','Inspect counts, representation and measurements; test a targeted change',['Infer a cause from one group difference','Delete the peak rows'],'Slices reveal concentration but do not establish causality.'),q('Later temperatures exceed the training range. What does this establish?','An input-distribution difference and extrapolation risk',['Proof shift caused every error','Guaranteed model failure without labels'],'Compare labeled performance and competing hypotheses.'),q('A scaler was fitted before cross-validation on all observations. What correction is needed?','Fit preprocessing inside each training fold',['Only rename the split','Use final targets to scale'],'The fitting boundary includes learned preprocessing.')];
const independent=[q('What is a defensible demand diagnosis?','Use overall and sliced evidence, a controlled intervention and stated limits',['Choose the largest model','Rely on average error alone'],'Several evidence-supported interpretations may be reasonable.'),q('Which comparison isolates representation best?','Same rows, degree and split with only the representation changed',['Change every setting at once','Compare classification error with RMSE'],'Hold other factors fixed where possible.'),q('What does shifted temperature establish?','A distribution difference needing performance investigation',['Proven cause of every peak error','No need for new labels'],'Evidence and proven cause differ.'),q('How should written conclusions be treated?','Self-reviewed separately from numerical checks',['Automatically correct when long','Mastery from a checklist'],'The system checks calculations and evidence use, not prose semantics.')];
const retrieval=[q('A rare-event detector gets 99% accuracy. What next?','Inspect prevalence, baseline and confusion counts',['Deploy immediately','Ignore false negatives'],'Accuracy can hide missed minority events.'),q('What is recall measuring?','Detected positives divided by all actual positives',['Correct alarms divided by alarms','All correct predictions'],'Precision asks a different question.'),q('A threshold is lowered. What is typically traded?','More detections against more false alarms',['Automatic recalibration','Refitting coefficients'],'Recompute actual counts; inspect the case.'),q('Why use a dummy baseline?','To judge whether a model improves on a simple rule',['To guarantee deployment','To optimize every metric'],'Baselines anchor interpretation.'),q('What may structured residuals suggest?','Missing representation or another systematic issue to test',['One proven cause','Always random noise'],'Investigate alternatives.'),q('A small training error and large development error suggest what?','Possible overfitting, shift or sampling differences',['Guaranteed success','One certain cause'],'Compare data and absolute scores.'),q('A claim-closure code is known only after an outcome. Can it predict that outcome prospectively?','Not legitimately under that availability constraint',['Yes if accurate historically','Yes if numeric'],'Check when features exist.'),q('Where should imputation statistics be fitted during CV?','Inside each training fold',['On all data first','On the final test'],'Learned preprocessing can leak.'),q('Why report slice counts?','Small samples make differences uncertain',['Counts prove causation','Counts replace metrics'],'Inspect support before interpreting differences.'),q('A deployment input mean shifts. What follows?','Investigate; performance harm is not established by that alone',['All predictions are wrong','No labels are needed'],'Shift detection is not causal proof.'),q('Why inspect RMSE and MAE together?','Large errors affect squared loss more strongly',['They are identical','Either identifies the failed subgroup'],'Slicing provides additional information.'),q('After repeated development tuning, is that an untouched test?','No',['Yes','Only if accuracy improved'],'Reserve final evaluation.'),q('What makes a hypothesis test useful?','Predict supporting and contradicting evidence before a focused change',['Change all settings blindly','Select only confirming observations'],'Use controlled comparisons.'),q('A corrected pipeline improves a score. What should a conclusion include?','The numerical result, limits and next experiment',['Guaranteed production success','A claim that all leakage is gone'],'Evidence supports bounded conclusions.')];
const pairs=[['question','The suspiciously good model','Decide what evidence would test the headline claim.'],['mechanism','Reason from symptoms to controlled tests','Calculate metrics and form a falsifiable diagnostic hypothesis.'],['experiment','Model Failure Detective — Evidence & Diagnosis Laboratory','Request evidence, compare hypotheses and test focused interventions.'],['diagnosis','Investigate multiple failure modes','Use computed symptoms and controlled tests; state what remains uncertain.'],['code','Build and debug diagnostic calculations','Implement metrics, slices and train/development comparisons.'],['library','An offline professional diagnostic workflow','Fit corrected pipelines, baselines and fold-safe evaluation.'],['independent','Changed case: municipal demand','Investigate peak periods and changed conditions with multiple evidence types.'],['retrieval','Retrieve diagnostic reasoning','Transfer the workflow to changed contexts; delayed retention still applies.']];
const e={schemaVersion:2,contentVersion:1,lessonId:id,why:'A good reported score can conceal unreliable predictions. How can evidence reveal what to test next?',simple:['Inspect the claim, split, baseline and errors.','Test competing explanations using focused changes.'],mentalModel:'Symptom → evidence → hypothesis → controlled test → result → revised conclusion.',takeaway:'A useful diagnosis explains what failed, how the evidence supports it and what remains uncertain.',objectives:['Compute classification and regression metrics correctly.','Compare baselines, slices and learning curves.','Identify information leakage and evaluation boundaries.','Investigate shift without claiming unproven causation.','Test a targeted intervention in a changed demand scenario.'],vocabulary:[['Diagnostic hypothesis','An explanation with testable supporting and contradicting evidence.'],['Leakage','Use of information forbidden by prediction-time or evaluation boundaries.'],['Error slice','Metrics for a defined subgroup, shown with sample counts.']],sources:['Original deterministic fault, delivery and municipal scenarios.','Bundled sklearn 1.6.1 metrics and pipelines.'],review:{kind:'investigation',prompt:'How would you investigate a model with a good average score but harmful mistakes?',reference:'Inspect baselines, confusion/residuals, slices, split and availability. Form competing hypotheses, run controlled tests and state uncertainty.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-polynomial-investigation.json')).competencies).replaceAll('sm-polynomial-investigation',id)),investigation:{kind:'failure',status:'canonical',lessonNumber:14,failurePrimer:true,question:'A model reports a good score but causes problems. How do we investigate?',stages:Object.fromEntries(pairs.map(([k,title,text])=>[k,{title,text}])),diagnosis,independent,retrieval,hints:['Compare the majority baseline and recall with the headline accuracy.','Inspect counts and errors by group before inferring a cause.','Change one factor on a fixed split where possible; check availability and preprocessing.','A distribution difference motivates a test; it is not proof of performance loss.'],coding:{guided:{goal:'Implement confusion counts, accuracy, precision, recall, F1, thresholds, residuals, MAE/RMSE, group summaries and train/development comparison. Repair debug_accuracy, which wrongly counts negative predictions as correct.',starter:broken,solution:core,tests},library:{goal:'Run a genuine corrected training-only pipeline, baseline, metrics and bounded cross-validation; verify development perturbations cannot change fitting.',starter:lib,solution:lib,tests:libTests},independent:{goal:'Independently audit changed municipal demand errors before/after an intervention, including group counts and numerical comparisons. Keep self-reviewed conclusions separate.',starter:broken+changed.replace(/return [^\n]+/g,'raise NotImplementedError("Independent demand audit")'),solution:core+changed,tests:tests+changedTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');const m=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));if(!m.lessons.some(x=>x.id===id))m.lessons.push({id,title:'Diagnosing Model Failure',module:'supervised',prerequisites:['sm-svr-investigation','data-metrics','sm-polynomial-investigation'],difficulty:2,minutes:150,concepts:e.objectives,reviewTags:['supervised','diagnosis','evaluation','leakage'],attribution:'Original educational content.',recommendedPrevious:'sm-svr-investigation',competenciesRequired:[]});fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(m,null,2)+'\n');const c=JSON.parse(fs.readFileSync('content/curriculum.json'));if(!c.chapters.some(x=>x.id==='supervised-failure-diagnosis'))c.chapters.splice(c.chapters.findIndex(x=>x.id==='supervised-support-vector-regression')+1,0,{id:'supervised-failure-diagnosis',subjectId:'supervised',title:'14 Diagnosing Model Failure',lessons:[id]});c.modules.find(x=>x.id==='supervised').outcome='Lessons 01–14 investigate supervised models, epsilon-tube regression and evidence-based failure diagnosis through independent transfer and offline professional workflows. The capstone remains a separate future lesson.';fs.writeFileSync('content/curriculum.json',JSON.stringify(c,null,2)+'\n');
