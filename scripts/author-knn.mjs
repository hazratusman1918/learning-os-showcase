import fs from 'node:fs';
const id='sm-knn-investigation',q=(prompt,options,correct,explanation)=>({prompt,options,correct,explanation});
const mechanism=`import math

def distance(a, b):
    return math.hypot(a[0]-b[0], a[1]-b[1])

def nearest(training, query, k):
    if not isinstance(k, int) or not 1 <= k <= len(training):
        raise ValueError('k must select between 1 and all training rows')
    # Sort a new list of positions, not the original rows.
    # The second key makes equal-distance behavior explicit.
    return sorted(range(len(training)), key=lambda i:
        (distance([training[i]['x'], training[i]['z']], query), i))[:k]

def vote(training, indices):
    ones = sum(training[i]['y'] == 1 for i in indices)
    return int(ones > len(indices)/2)  # Equal votes -> class 0.
`;
const guidedSolution=mechanism+`
# One raw-coordinate example. Scaling comes in the independent implementation.
training = [r for r in rows if r['split'] == 'train']
query = [settings['qx'], settings['qz']]
indices = nearest(training, query, settings['k'])
print('RAW ruler neighbors:', [training[i]['id'] for i in indices])
print('Distances:', [distance([training[i]['x'],training[i]['z']],query) for i in indices])
print('Vote:', vote(training, indices))
`;
const guidedStarter=`import math

# Input: two [x,z] points. Output: their straight-line distance.
# Subtract coordinates, square the gaps, add, then take the square root.
def distance(a, b):
    return 0.0

# Input: training row dictionaries, query [x,z], integer k.
# Output: k TRAINING positions ordered by (distance, original position).
# Reject k outside 1..len(training) with ValueError; never reorder training.
def nearest(training, query, k):
    return []

# Input: rows and selected positions. Output: class 0 or 1.
# More 1 labels -> 1; equal votes -> 0.
def vote(training, indices):
    return 0

print('3 across and 4 up gives distance:', distance([1,1],[4,5]))
`;
const guidedTests=`import copy, math
assert math.isclose(distance([1,1],[4,5]),5), 'Combine both coordinate gaps.'
assert math.isclose(distance([-2,3],[2,0]),5)
assert distance([2,7],[2,7])==0
t=[{'x':-1,'z':0,'y':1},{'x':1,'z':0,'y':0},{'x':0,'z':2,'y':1},{'x':4,'z':4,'y':0}]
before=copy.deepcopy(t)
assert nearest(t,[0,0],3)==[0,1,2], 'Equal distances keep training input order.'
assert nearest(t,[0,1.9],1)==[2]
assert t==before, 'Do not mutate or sort the training rows in place.'
assert vote(t,[0,1])==0, 'Equal class votes choose class 0.'
assert vote(t,[0,1,2])==1 and vote(t,[1,3])==0
for bad in [0,5,1.5]:
    try: nearest(t,[0,0],bad)
    except ValueError: pass
    else: assert False, 'Reject invalid k.'
`;
const independentCore=`
def classify_rows(rows, query, k, scaled):
    train = [r for r in rows if r['split'] == 'train']
    # Fit the ruler ONLY on training features. A constant feature uses range 1.
    minima = [min(r[f] for r in train) for f in ['x','z']]
    ranges = [max(r[f] for r in train)-minima[j] or 1
              for j,f in enumerate(['x','z'])]
    def transform(pair):
        return [(pair[j]-minima[j])/ranges[j] for j in range(2)] if scaled else list(pair)
    transformed = []
    for r in train:
        x,z = transform([r['x'],r['z']])
        transformed.append({'x':x,'z':z,'y':r['y']})
    indices = nearest(transformed, transform(query), k)
    return [train[i]['id'] for i in indices], vote(transformed, indices)
`;
const independentSolution=mechanism+independentCore+`
print('Chosen k/ruler:', settings['k'], settings['scaled'])
for r in rows:
    if r['split']=='validation':
        ids, prediction=classify_rows(rows,[r['x'],r['z']],settings['k'],settings['scaled'])
        print(r['id'],ids,'prediction',prediction,'actual',r['y'])
`;
const independentStarter=`import math

# Implement the same distance, nearest and vote contracts from the mechanism.
def distance(a,b):
    raise NotImplementedError('Use both gaps')

def nearest(training,query,k):
    raise NotImplementedError('Return stable ordered positions; preserve inputs')

def vote(training,indices):
    raise NotImplementedError('Use class 0 for equal votes')

# Return (ordered neighbor ID list, predicted class).
# Only rows with split == 'train' may supply neighbors or preprocessing.
# If scaled: (value - training minimum) / training range for each feature.
# A zero range is replaced with 1. Transform the query with those SAME values.
# Do not mutate rows or use query/validation labels to predict.
def classify_rows(rows,query,k,scaled):
    raise NotImplementedError('Choose neighbors using the requested ruler')

for r in rows:
    if r['split']=='validation':
        print(r['id'],classify_rows(rows,[r['x'],r['z']],settings['k'],settings['scaled']), 'actual',r['y'])
`;
const independentTests=guidedTests+`
# Independent reference on altered data, not only the visible case.
def reference(rows,query,k,scaled):
    t=[r for r in rows if r['split']=='train']
    lo=[min(r[f] for r in t) for f in ['x','z']]
    spans=[max(r[f] for r in t)-lo[j] or 1 for j,f in enumerate(['x','z'])]
    distances=[math.hypot(*[(r[f]-query[j])/(spans[j] if scaled else 1)
                           for j,f in enumerate(['x','z'])]) for r in t]
    ix=sorted(range(len(t)),key=lambda i:(distances[i],i))[:k]
    return [t[i]['id'] for i in ix],int(sum(t[i]['y'] for i in ix)>k/2)
before=copy.deepcopy(rows)
for ruler in [False,True]:
    for k in [1,3,7]:
        for query in [[200,8],[800,2],[500,5]]:
            assert classify_rows(rows,query,k,ruler)==reference(rows,query,k,ruler)
changed=copy.deepcopy(rows)
for r in changed:
    if r['split']=='validation': r.update(x=99999,z=-99999,y=1-r['y'])
assert classify_rows(changed,[220,8.05],3,True)==reference(rows,[220,8.05],3,True), 'Held-aside rows must not fit the ruler or become neighbors.'
constant=[{'id':'a','x':5,'z':0,'y':1,'split':'train'},{'id':'b','x':5,'z':2,'y':0,'split':'train'}]
assert classify_rows(constant,[5,1],1,True)==(['a'],1)
assert classify_rows(constant,[5,1],2,True)==(['a','b'],0)
assert rows==before, 'Preserve original row order and values.'
validation=[r for r in rows if r['split']=='validation']
mistakes=sum(classify_rows(rows,[r['x'],r['z']],settings['k'],settings['scaled'])[1]!=r['y'] for r in validation)
assert mistakes/len(validation)<=1/6, 'Return to your experiment and reconsider the local groups and ruler; meet the stated development criterion.'
`;
const library=`import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.neighbors import KNeighborsClassifier

training = [r for r in rows if r['split'] == 'train']
X = np.array([[r['x'],r['z']] for r in training], dtype=float)
y = np.array([r['y'] for r in training])
query = np.array([[settings['qx'],settings['qz']]], dtype=float)
scaler = MinMaxScaler().fit(X)  # Never fit on validation or the query.
Xt = scaler.transform(X) if settings['scaled'] else X
qt = scaler.transform(query) if settings['scaled'] else query
model = KNeighborsClassifier(n_neighbors=settings['k'], metric='euclidean', weights='uniform', algorithm='brute').fit(Xt,y)
distances, indices = model.kneighbors(qt)
probabilities = model.predict_proba(qt)
prediction = model.predict(qt)
all_distances, _ = model.kneighbors(qt, n_neighbors=len(training))
k = settings['k']
cutoff_tie = k < len(training) and np.isclose(all_distances[0,k-1],all_distances[0,k],rtol=0,atol=1e-12)
print('Neighbors:', [training[i]['id'] for i in indices[0]])
print('Distances:', distances[0])
print('Labels:', y[indices[0]])
print('Classes:', model.classes_, 'neighbor proportions:', probabilities[0])
print('Prediction:', prediction[0])
print('Equal distances across the k cutoff:', bool(cutoff_tie))
if cutoff_tie: print('Library may choose a different tied subset from our stable input-order rule. Inspect its returned neighbors.')
`;
const libraryTests=`import numpy as np
from sklearn.neighbors import KNeighborsClassifier as _K
from sklearn.preprocessing import MinMaxScaler as _S
train=[r for r in rows if r['split']=='train']
raw=np.array([[r['x'],r['z']] for r in train],dtype=float)
assert len(training)==len(train) and [r['id'] for r in training]==[r['id'] for r in train], 'Store training rows only.'
expected_scaler=_S().fit(raw)
assert np.allclose(scaler.data_min_,expected_scaler.data_min_) and np.allclose(scaler.data_max_,expected_scaler.data_max_), 'Fit preprocessing on training only.'
expected=expected_scaler.transform(raw) if settings['scaled'] else raw
eq=expected_scaler.transform([[settings['qx'],settings['qz']]]) if settings['scaled'] else np.array([[settings['qx'],settings['qz']]])
assert np.allclose(model._fit_X,expected)
assert model.n_neighbors==settings['k'] and model.weights=='uniform' and model.metric=='euclidean'
d=np.linalg.norm(expected-eq[0],axis=1)
order=sorted(range(len(train)),key=lambda i:(d[i],i))
assert np.allclose(distances[0],sorted(d)[:settings['k']],atol=1e-10)
assert np.allclose(distances[0],d[indices[0]],atol=1e-10)
if not cutoff_tie: assert set(indices[0])==set(order[:settings['k']])
ones=sum(train[i]['y'] for i in indices[0]); n=settings['k']
assert list(model.classes_)==[0,1]
assert np.allclose(probabilities[0],[1-ones/n,ones/n])
assert prediction[0]==int(ones>n/2)
tie=_K(n_neighbors=2,metric='euclidean',weights='uniform').fit([[0,0],[3,0]],[1,0])
assert tie.predict([[1,0]])[0]==0 and np.allclose(tie.predict_proba([[1,0]])[0],[.5,.5])
`;
const e={schemaVersion:2,contentVersion:1,lessonId:id,
why:'Can nearby known components help classify a new component?',simple:['Find similar examples using a stated distance ruler, then inspect and count their labels.','The ruler and neighborhood size determine which examples can influence a query.'],mentalModel:'New query → distance → nearest examples → labels → vote → prediction.',takeaway:'Nearest depends on the feature ruler; useful neighborhoods are neither automatically the smallest nor the largest.',objectives:['Trace a query through distances, stable neighbor ordering and a majority vote.','Compare local versus broad neighborhoods and their decision regions.','Demonstrate how training-only scaling changes neighbor selection.','Diagnose noisy neighbors and local groups overwhelmed by large k.','Implement the mechanism and connect it to offline sklearn before investigating changed geometry.'],vocabulary:[['Query','The observation needing a prediction.'],['Neighbor','A training example selected by distance.']],sources:['Original synthetic component datasets and authored activities.','Locally bundled sklearn implementation, checked against explicit distances and votes.'],review:{kind:'investigation',prompt:'Retrieve distance, neighbors, vote, scale and timing of work on changed examples.',reference:'Use the same training-only ruler for known examples and a new query. Inspect which labels actually vote.'},competencies:JSON.parse(JSON.stringify(JSON.parse(fs.readFileSync('content/experiences/sm-tree-investigation.json')).competencies).replaceAll('sm-tree-investigation',id)),investigation:{kind:'knn',status:'canonical',lessonNumber:4,knnPrimer:true,question:'If a new component resembles known components, can nearby examples help classify it?',stages:{
question:{title:'Start with resemblance',text:'Measurements are available before inspection. Known components have later PASS/FAIL labels; the new component does not. Which examples would you consult?'},
mechanism:{title:'Follow one query through its neighborhood',text:'First look at across/up gaps and the straight-line distance. Then inspect the ordered training examples, their labels and the vote. The query never becomes a training row.'},
experiment:{title:'Neighborhood Laboratory',text:'One synthetic row is one component, measured before inspection: flex x is on a 0–10 index, vibration z on a 0–1000 index. The later inspection label is PASS=0 or FAIL=1. Fifteen training rows supply neighbors; six held-aside rows check mistakes. Predict before revealing k or ruler changes. Selecting points and held-aside queries is ungated practice.'},
diagnosis:{title:'Too close to noise, or too far from the local pattern?',text:'Inspect two failures of the same query. Identify which labels controlled the answer before proposing a repair. More neighbors is not a universal improvement.'},
code:{title:'Build distance, ordering and the vote',text:'Reproduce the raw-coordinate mechanism before using a library. Input two measurements, calculate distances, return ordered positions, then vote. The raw code can differ from a scaled workspace: it deliberately uses a different ruler.'},
library:{title:'Recognize the mechanism inside KNeighborsClassifier',text:'After the mechanism checks, use the real local library to prepare training data and query its neighbors. Compare distances, labels and proportions with the same ruler and k.'},
independent:{title:'New geometry, different units, small groups',text:'These components come from a different process. x is load on a 0–1000 index; z is seal strength on a 0–10 index. Both are measured before inspection, with labels revealed later. The training collection has two FAIL and thirteen PASS observations. Inspect whether the minority forms meaningful local groups. Choose a ruler and compare at least two k values; use the six development rows to diagnose errors. Justify the choice and what could overturn it. Repeated choices on this tiny split are not an untouched final-test estimate.'},
retrieval:{title:'Retrieve the neighborhood reasoning',text:'Reason from these changed examples. Immediate guided completion remains practice; the existing evidence and delayed-review rules govern Demonstrated and Retained status.'}},
diagnosis:[q('The audited r0 label is wrong and k=1 follows it. What explains the prediction?',['The query label was used in training','The nearest stored label supplies the entire vote','A learned coefficient became negative'],1,'One neighbor has every vote at k=1.'),q('With k=15 the local PASS query becomes FAIL again. Why?',['Farther FAIL examples overwhelm the meaningful nearby PASS group','Larger k always fixes noise','The distance formula changed automatically'],0,'Broad neighborhoods can erase useful local structure.'),q('What should follow a promising validation comparison?',['Claim all future components will be correct','Audit suspicious labels and evaluate the final chosen rule on untouched examples','Insert the validation labels into neighbor lookup'],1,'Repeated development choices require an untouched estimate later.')],
independent:[q('How should this changed case guide the choice of k?',['Always copy guided k=3','Inspect local groups and held-aside mistakes under several k values','Use every training row regardless of geometry'],1,'Useful locality depends on the changed data.'),q('Which rows may fit the feature ruler?', ['Training and validation together','Training only, then reuse it for validation and query','Only the query'],1,'The query and held-aside data must not influence learned preprocessing.'),q('What does a low error on these six development rows establish?',['A candidate worth further checking, not universal accuracy','That minority labels are all noise','That future performance is guaranteed'],0,'Small samples and repeated choices limit the conclusion.')],
retrieval:[q('Query is (0,0). A=(3,4), B=(1,1), C=(0,3). Which is closest?', ['A','B','C'],1,'Distances are 5, square root of 2, and 3.'),q('Ordered distances are D=0.2 FAIL, B=0.5 PASS, A=0.8 PASS, C=1.1 FAIL. At k=3, which vote wins?', ['D,B,A: PASS wins 2–1','D,B,C: FAIL wins','All four vote'],0,'Select the three smallest distances first.'),q('Increasing k from 3 to 9 does what?', ['Relearns a coefficient','Includes a broader neighborhood, which can change the vote','Always improves validation accuracy'],1,'The decision becomes less local, with no accuracy guarantee.'),q('Why can k=1 react strongly to one mislabeled nearby example?', ['That example alone supplies the vote','Distance ignores all features','k=1 always chooses the majority of the entire dataset'],0,'There is no second label to counter the noisy neighbor.'),q('A small FAIL island sits within many PASS examples. Why can very large k miss it?', ['Distant PASS votes can overwhelm the local FAIL group','Large k only includes FAIL labels','Scaling always deletes the island'],0,'Excessively broad voting can smooth away local structure.'),q('One gap is 2 units and another is 400 units. What can raw Euclidean distance do?', ['Give the 400-unit gap much greater influence; scaling can change neighbors','Automatically treat both gaps equally','Ignore the larger gap'],0,'Squared raw gaps contribute 4 versus 160000.'),q('Why can an irrelevant feature hurt a neighbor rule?', ['Its differences can pull useful matches apart even though they do not explain the label','All extra features necessarily improve similarity','It changes known labels'],0,'Distance is only useful when the feature space represents relevant similarity.'),q('What does fit mainly do for this kNN classifier?', ['Learns line coefficients','Stores/prepares training examples; neighbor lookup happens for queries','Predicts every possible future query in advance'],1,'This timing of work motivates the name lazy learning.'),q('Four neighbors split 2 PASS and 2 FAIL. Under our explicit rule, what happens?', ['Class 0/PASS wins the tie','Random choice on every click','The query is added to break the tie'],0,'Deterministic ties prevent unexplained changes.')],
hints:['Start with one query. Read the smallest displayed distance and its label before thinking about the whole boundary.','Hold the ruler fixed and compare k=1,3,7, then the entire training set. Count which extra labels entered.','Raw numerical gaps and scaled gaps can rank the same rows differently. Fit minima and ranges only on training rows.','Sort a new list of training positions by (distance, original position); count labels only after selection. Reassess the changed geometry rather than copying guided settings.'],coding:{guided:{goal:'Implement distance(a,b), nearest(training,query,k) returning ordered training positions, and vote(training,indices). Use raw Euclidean distance, stable input-order distance ties, class 0 vote ties, valid integer k and no input mutation.',starter:guidedStarter,solution:guidedSolution,tests:guidedTests},library:{goal:'Inspect the supplied executable bridge: train-only MinMaxScaler, n_neighbors, Euclidean kneighbors, uniform votes and class proportions. Check the same query and ruler, including explicit cutoff-tie disclosure.',starter:library,solution:library,tests:libraryTests},independent:{goal:'Implement distance, nearest, vote and classify_rows(rows,query,k,scaled). Return ordered neighbor IDs and predicted class; fit any scaling on training only, preserve inputs, handle constant features and ties. Use your workspace k and ruler; the development criterion is error at most 1/6. Compare choices in the investigation before assessing them.',starter:independentStarter,solution:independentSolution,tests:independentTests}}}};
fs.writeFileSync('content/experiences/'+id+'.json',JSON.stringify(e,null,2)+'\n');
const manifest=JSON.parse(fs.readFileSync('content/lesson-manifest.json'));
if(!manifest.lessons.some(x=>x.id===id))manifest.lessons.push({id,title:'k-Nearest Neighbors',module:'supervised',prerequisites:['sm-logistic-investigation','data-preprocessing'],difficulty:2,minutes:110,concepts:e.objectives,reviewTags:['supervised','knn','distance','scaling'],attribution:'Original educational content.',recommendedPrevious:'sm-logistic-investigation',competenciesRequired:[]});
fs.writeFileSync('content/lesson-manifest.json',JSON.stringify(manifest,null,2)+'\n');
const curriculum=JSON.parse(fs.readFileSync('content/curriculum.json'));
if(!curriculum.chapters.some(x=>x.id==='supervised-knn')){const i=curriculum.chapters.findIndex(x=>x.id==='supervised-logistic-regression');curriculum.chapters.splice(i+1,0,{id:'supervised-knn',subjectId:'supervised',title:'04 k-Nearest Neighbors',lessons:[id]});}
curriculum.modules.find(x=>x.id==='supervised').outcome='Lessons 01–04: investigate numerical prediction, feature partitions, probability-based classification and neighborhood voting using model-specific mechanisms and offline libraries. Later lessons await approval.';
fs.writeFileSync('content/curriculum.json',JSON.stringify(curriculum,null,2)+'\n');
console.log('Authored canonical kNN Lesson 04 only.');
