import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');
const c=read('content/curriculum.json');
for(const p of c.projects.slice(0,2)){p.level='Beginner / Advanced';p.available=true;}
Object.assign(c.projects[1],{prerequisites:['pd-messy'],dataset:'datasets/pandas/messy-orders.csv',objectives:['Find data problems','Keep the original records','Clean with a clear policy','Check the result and explain its limits'],requirements:['Use the bundled fictional order records with Pandas','Keep a trace from each output row to its source','Separate rejected records from accepted records','Explain negative amounts, repeated orders and unusually large amounts','Provide a repeatable program, checks and a written investigation'],milestones:['Problem specification','Baseline','Evaluation','Delivery'],rubric:['Correct transformations and unchanged source records','Account for every accepted and rejected row','Test missing, invalid and repeated values','Explain decisions and limits without claiming real-world certainty'],mistakes:['Treating missing amounts as zero','Deleting unusual values without a reason','Counting repeated orders twice'],extensions:['Compare a refunds-allowed policy with a nonnegative-sales policy'],reflection:['How did your policy change the totals?','What information would you ask the data owner for?']});
write('content/curriculum.json',c);
const sensor=read('content/workshops/sensor-lab.json');sensor.version=2;sensor.title='Sensor data quality laboratory · Beginner';sensor.level='beginner';sensor.objective='Investigate nine fictional sensor readings using NumPy. Keep the original values, count problems, prepare comparable measurements, and explain what you cannot conclude.';
const explanations=[['A named field is a column you can request by name, such as raw["temperature"]. An independent copy owns its own storage.','Example: x = np.array([20., 22.]); saved = x.copy(). Changing x later will not change saved.'],['A repeated ID is an identifier that appears more than once. It may be a repeated reading or a copied record; the ID alone cannot tell us.','Example: IDs [4, 4, 7] have one extra occurrence, not two.'],['Finite means an ordinary number, not a missing number (NaN) or infinity. A mask is a True/False decision for each row. Keeping the same row across every column preserves its meaning.','Example: np.isfinite([20., np.nan]) gives [True, False]. Keep temperature 200: unusual does not by itself prove incorrect.'],['A feature is a measured column. Standardizing subtracts that column’s average and divides by its standard deviation (its typical spread). axis=0 means calculate separately down each column.','Example: [20., 22.] has mean 21 and population spread 1, giving [-1., 1.]. A constant column has spread zero; divide by 1 instead so it becomes zeros.']];
sensor.steps.forEach((s,i)=>{s.concept=explanations[i][0];if(!s.instruction.startsWith(explanations[i][1]))s.instruction=explanations[i][1]+' '+s.instruction;s.hints[0]=explanations[i][0];});write('content/workshops/sensor-lab.json',sensor);
const step=(id,title,instruction,concept,why,expected,checks,hints)=>({id,title,instruction,concept,why,expected,checks,hints});const check=(label,code,feedback)=>({label,code,feedback});
const messySolution=`import pandas as pd
raw = pd.read_csv('/datasets/messy-orders.csv')
raw_copy = raw.copy(deep=True)
repeated = int(raw.duplicated().sum())
work = raw.copy(deep=True)
work['source_row'] = range(len(work))
work['city'] = work['city'].str.strip().str.title()
work['amount'] = pd.to_numeric(work['amount'], errors='coerce')
work['date'] = pd.to_datetime(work['date'], errors='coerce')
bad = raw.duplicated() | work['amount'].isna() | (work['amount'] < 0) | work['date'].isna()
clean = work.loc[~bad].copy()
rejected = work.loc[bad].copy()
summary = clean.groupby('city')['amount'].sum()
print('Accepted:', len(clean), 'Rejected:', len(rejected))
print(summary)
`;
const reference=`import pandas as pd
_source = pd.read_csv('/datasets/messy-orders.csv')
_expected = _source.copy(deep=True)
_expected['source_row'] = range(len(_expected))
_expected['city'] = _expected['city'].str.strip().str.title()
_expected['amount'] = pd.to_numeric(_expected['amount'], errors='coerce')
_expected['date'] = pd.to_datetime(_expected['date'], errors='coerce')
_bad = _source.duplicated() | _expected['amount'].isna() | (_expected['amount'] < 0) | _expected['date'].isna()
`;
const hints=(a,b,c,d)=>[a,b,c,d,messySolution];
const messy={schemaVersion:1,id:'eda',version:1,kind:'project',level:'beginner',title:'Messy-data investigation · Beginner',objective:'Question: what are the recorded sales totals by city after applying a clear cleaning rule? These 122 fictional rows contain copied orders, inconsistent city names, missing or unreadable amounts, a negative amount, an unreadable date and a very large amount. A clean table is not proof the records are true.',starterCode:"import pandas as pd\n# Read the data first, then build your investigation.\n",steps:[
step('inspect','Look before changing anything',"Load /datasets/messy-orders.csv into raw with pd.read_csv. Save raw_copy = raw.copy(deep=True). Print raw.head(), raw.dtypes and raw.isna().sum(). Set repeated to the count from raw.duplicated().sum(). Do not remove anything yet.",'A DataFrame is a table. A missing value is an empty or unknown entry. A duplicate here means a complete row copied exactly. Example: two identical receipts should not count as two sales.','Keeping the source lets you check whether cleaning lost or changed information.','raw, an independent raw_copy, and repeated computed from the source.',[check('Original records preserved',reference+"pd.testing.assert_frame_equal(raw, _source)\npd.testing.assert_frame_equal(raw_copy, _source)\nassert raw is not raw_copy\nassert repeated == int(_source.duplicated().sum())",'Read the original file, copy it, and count complete repeated rows before cleaning.')],hints('Start with observation, not deletion.','Use pd.read_csv and .copy(deep=True).','raw.duplicated() marks extra identical rows True.','repeated = int(raw.duplicated().sum())')),
step('prepare','Make comparable values',"Create work from raw.copy(deep=True). Add source_row with range(len(work)): this is each row’s original position. Clean city with .str.strip().str.title(). Convert amount with pd.to_numeric(errors='coerce') and date with pd.to_datetime(errors='coerce'). Example: ' Lahore ' becomes 'Lahore'; 'unknown' becomes a missing number, never zero.",'Parsing means interpreting text as a number or date. Coerce means mark text that cannot be interpreted as missing.','Consistent types allow meaningful comparisons; a source position lets you explain each decision.','work with normalized cities, numeric amounts, parsed dates and source_row.',[check('Conversions and row trace',reference+"pd.testing.assert_frame_equal(work, _expected)",'Make a copy, keep row positions, trim city spaces, and convert amounts and dates without inventing values.')],hints('Treat missing as unknown, not as a sale of zero.','Use errors="coerce" for both conversions.','Use str.strip before str.title.','work["source_row"] = range(len(work))')),
step('separate','Keep rejected rows for review',"For this nonnegative-sales report, reject extra exact copies, missing/unreadable amounts, negative amounts and unreadable dates. A negative amount could be a refund: keep it in rejected for the owner to review. Combine these conditions into bad, then use work.loc[~bad].copy() as clean and work.loc[bad].copy() as rejected. Keep 999999: no upper business limit was supplied.",'Quarantine means set a record aside, without destroying it. A rule is a stated choice, not a discovery that every excluded row is wrong.','Every source row must appear once in either accepted or rejected records.','clean and rejected follow the stated rule, preserve source_row and account for all rows.',[check('Cleaning rule and rejected records',reference+"pd.testing.assert_frame_equal(clean, _expected.loc[~_bad])\npd.testing.assert_frame_equal(rejected, _expected.loc[_bad])\nassert len(clean)+len(rejected)==len(raw)",'Combine duplicate, amount and date conditions with |. Keep rejected records and keep unusually large valid values.')],hints('Reject a row when any stated rejection condition is true.','Use raw.duplicated() so source_row does not prevent finding copied rows.','Combine .isna(), amount < 0 and duplicate flags with |.','~bad selects rows not rejected.')),
step('validate','Check totals and explain limits',"Create summary = clean.groupby('city')['amount'].sum(). A group is rows sharing a city; sum adds their amounts. Print accepted and rejected counts plus summary. Then write the investigation below: name your policy, quote counts, explain the negative and large amounts, and state why this file cannot establish real city sales. A customer ID 99 lacks a verified customer lookup here, so do not claim every customer is valid.",'Validation means checking that the result obeys your rule. It cannot prove the source reflects reality.','A reproducible total must come with its assumptions and uncertainty.','summary matches the cleaned records; the raw source remains unchanged. Written conclusions are self-reviewed.',[check('Totals agree and original survives',reference+"pd.testing.assert_series_equal(summary, _expected.loc[~_bad].groupby('city')['amount'].sum())\npd.testing.assert_frame_equal(raw, _source)\npd.testing.assert_frame_equal(raw_copy, _source)",'Group only accepted rows. Check that the original data still matches the file.')],hints('Compute totals from clean, not raw.','Group on city and sum amount.','Compare accepted + rejected with the input count.','summary = clean.groupby("city")["amount"].sum()'))]};write('content/workshops/eda.json',messy);
// Advanced functions must generalize to unfamiliar inputs; no guided reference is shipped.
const advancedHints=Array(5).fill('No solution reference in this independent project. Return to Beginner for guided practice.');
let sensorAdvancedCode=`import numpy as np
def investigate(values, ids, duplicates='keep'):
    values = np.asarray(values, dtype=float)
    ids = np.asarray(ids)
    mask = np.isfinite(values).all(axis=1)
    if duplicates == 'first':
        seen=set()
        for i, ident in enumerate(ids):
            if mask[i]:
                if ident in seen: mask[i]=False
                else: seen.add(ident)
    rows=np.flatnonzero(mask)
    clean=values[mask].copy()
    if len(clean):
        means=clean.mean(axis=0); scales=clean.std(axis=0)
        normalized=(clean-means)/np.where(scales==0,1,scales)
    else: normalized=clean.copy()
    return {'rows':rows, 'ids':ids[mask].copy(), 'normalized':normalized, 'rejected':np.flatnonzero(~mask)}
def repair_scale(values):
    values=np.asarray(values,dtype=float)
    spread=values.std(axis=0)
    return (values-values.mean(axis=0))/np.where(spread==0,1,spread)
`;
const sensorCheck=`import numpy as np
for values,ids in [(np.array([[1.,7.],[3.,7.],[np.nan,8.],[9.,7.]]),np.array([1,1,2,3])),(np.array([[np.inf,2.],[np.nan,1.]]),np.array([2,3])),(np.array([[5.,5.]]),np.array([9])),(np.empty((0,2)),np.array([],dtype=int))]:
 for policy in ['keep','first']:
    saved=values.copy(); saved_ids=ids.copy(); r=investigate(values,ids,policy)
    mask=np.isfinite(values).all(axis=1)
    if policy=='first':
        seen=set()
        for i,x in enumerate(ids):
            if mask[i]:
                if x in seen: mask[i]=False
                else: seen.add(x)
    rows=np.flatnonzero(mask); good=values[mask]
    expected=(good-good.mean(axis=0))/np.where(good.std(axis=0)==0,1,good.std(axis=0)) if len(good) else good
    np.testing.assert_equal(r['rows'],rows);np.testing.assert_equal(r['rejected'],np.flatnonzero(~mask));np.testing.assert_equal(r['ids'],ids[mask]);np.testing.assert_allclose(r['normalized'],expected)
    np.testing.assert_equal(values,saved);np.testing.assert_equal(ids,saved_ids)
`;
let messyAdvancedCode=`import pandas as pd
import numpy as np
def clean_orders(frame, negatives='quarantine'):
    work=frame.copy(deep=True)
    work['source_row']=range(len(work))
    work['city']=work['city'].fillna('Unknown').str.strip().str.title().replace('', 'Unknown')
    work['amount']=pd.to_numeric(work['amount'],errors='coerce')
    work['date']=pd.to_datetime(work['date'],errors='coerce')
    bad=frame.duplicated() | ~np.isfinite(work['amount']) | work['date'].isna()
    if negatives=='quarantine': bad=bad | (work['amount']<0)
    clean=work.loc[~bad].copy(); rejected=work.loc[bad].copy()
    return {'clean':clean,'rejected':rejected,'summary':clean.groupby('city')['amount'].sum()}
def repair_total(frame):
    return pd.to_numeric(frame['amount'],errors='coerce').sum()
`;
const messyCheck=`import pandas as pd
import numpy as np
frames=[pd.DataFrame({'order_id':[1,1,2,3,4,5,6], 'city':[' a ',' a ','A',None,'B','b','a'], 'amount':['10','10','-4','unknown','20','inf','0'], 'date':['2025-01-01']*5+['bad','2025-01-01']}), pd.DataFrame({'order_id':[8,9], 'city':['','z'], 'amount':['2','5'], 'date':['bad','2025-03-01']}), pd.DataFrame({'order_id':[], 'city':[], 'amount':[], 'date':[]}).astype({'city':'object'})]
for frame in frames:
 for policy in ['quarantine','keep']:
    original=frame.copy(deep=True); r=clean_orders(frame,policy)
    expected=frame.copy(deep=True);expected['source_row']=range(len(frame));expected['city']=expected['city'].fillna('Unknown').str.strip().str.title().replace('','Unknown');expected['amount']=pd.to_numeric(expected['amount'],errors='coerce');expected['date']=pd.to_datetime(expected['date'],errors='coerce')
    bad=frame.duplicated() | ~np.isfinite(expected['amount']) | expected['date'].isna()
    if policy=='quarantine': bad=bad | (expected['amount']<0)
    pd.testing.assert_frame_equal(r['clean'],expected.loc[~bad]);pd.testing.assert_frame_equal(r['rejected'],expected.loc[bad]);pd.testing.assert_series_equal(r['summary'],expected.loc[~bad].groupby('city')['amount'].sum());pd.testing.assert_frame_equal(frame,original)
`;
const advanced=(id,title,objective,instruction,code,debugInstruction,debugCode,starter)=>({schemaVersion:1,id:id+'-advanced',version:1,kind:'project',level:'advanced',title:title+' · Advanced',objective,starterCode:starter,steps:[step('investigation','Independent investigation',instruction,'Choose your algorithm and your own tests. Record a plan and policy justification in the investigation report.','The same function must work on new records, not only this file.','Pass behavioral checks including empty inputs and conflicting policies.',[check('Generalization and source preservation',code,'Compare the returned rows, rejected rows and outputs with the contract. Test edge cases separately; do not hard-code the bundled result.')],advancedHints),step('debug','Repair and defend',debugInstruction,'Use a small counterexample to expose the defect. Explain why your repair works.','A passing happy-path example can conceal a broken edge case.','Earlier investigation checks and the independent repair both pass.',[check('Repair handles unseen cases',debugCode,'Construct a case that fails the starter and verify a general repair without mutating the input.')],advancedHints)]});
write('content/workshops/sensor-lab-advanced.json',advanced('sensor-lab','Sensor data quality laboratory','Design a repeatable investigation of /datasets/sensors.csv. Compare keeping repeated usable IDs with keeping only their first usable occurrence. Explain whether either policy is justified by the available information.',"Implement investigate(values, ids, duplicates='keep') for a numeric n×2 array and aligned IDs. Reject rows with any nonfinite value. With duplicates='first', keep the first finite row for each ID; with 'keep', retain every finite row. Return a dict: rows and rejected are original zero-based positions; ids are aligned retained IDs; normalized is per-column population standardization of retained rows. Constant columns become zeros. Empty/all-invalid input returns shape (0,2). Do not mutate either input. Use it on the bundled data; compare both policies and report evidence for your preferred choice.",sensorCheck,'Repair repair_scale(values), which incorrectly uses one overall average and spread. It accepts a nonempty finite n×2 matrix. Handle constant columns, preserve input, and include a counterexample and explanation in your report.',"x=np.array([[2.,7.],[4.,7.],[6.,7.]])\nsaved=x.copy()\nnp.testing.assert_allclose(repair_scale(x),np.array([[-1.224744871391589,0],[0,0],[1.224744871391589,0]]))\nnp.testing.assert_equal(x,saved)\nnp.testing.assert_equal(repair_scale(np.array([[4.,9.]])),np.zeros((1,2)))", "import numpy as np\n# Design investigate(values, ids, duplicates='keep').\n\ndef repair_scale(values):\n    return (values - values.mean()) / values.std()\n"));
write('content/workshops/eda-advanced.json',advanced('eda','Messy-data investigation','Investigate /datasets/messy-orders.csv. Compare treating negative amounts as refunds with quarantining them. Defend a recommendation, quantify its effect on city totals and explain what the data cannot establish.',"Implement clean_orders(frame, negatives='quarantine'). Preserve input and all columns; add zero-based source_row positions. Normalize city whitespace and title case; missing/blank city becomes 'Unknown'. Parse amounts and dates; reject nonfinite/unreadable amounts, unreadable dates and extra exact source-row duplicates. Quarantine negative amounts only for negatives='quarantine'; keep them for 'keep'. Do not silently drop large values or unverified customer IDs. Return a dict with clean, rejected (preserving original indices), and summary (amount sum grouped by city). Handle empty input and unfamiliar records. Choose your design and tests; compare both policies on the actual file.",messyCheck,'Repair repair_total(frame). Its starter adds text rather than amounts. Convert valid numbers, ignore unreadable/missing values, preserve signed amounts and return zero when no numbers remain. Do not mutate the frame. Provide a counterexample, explain the defect and justify the repair.',"f=pd.DataFrame({'amount':['12','3','bad',None,'-2']});before=f.copy(deep=True)\nassert repair_total(f)==13\npd.testing.assert_frame_equal(f,before)\nassert repair_total(pd.DataFrame({'amount':['bad',None]}))==0", "import pandas as pd\nimport numpy as np\n# Design clean_orders(frame, negatives='quarantine').\n\ndef repair_total(frame):\n    return frame['amount'].sum()\n"));

const sa=read('content/workshops/sensor-lab-advanced.json');sa.steps[0].instruction+=' Store the two bundled-file results in comparisons, keyed by keep and first.';sa.steps[0].checks.push(check('Bundled sensor policy comparison',"_raw=np.genfromtxt('/datasets/sensors.csv',names=True,delimiter=',')\n_values=np.column_stack((_raw['temperature'],_raw['vibration']))\nfor _policy in ['keep','first']:\n    _result=investigate(_values,_raw['id'],_policy)\n    for _key in ['rows','ids','normalized','rejected']:\n        np.testing.assert_allclose(comparisons[_policy][_key],_result[_key])",'Run both policies on the original bundled sensor data and store the results in comparisons.'));write('content/workshops/sensor-lab-advanced.json',sa);
const ma=read('content/workshops/eda-advanced.json');ma.steps[0].instruction+=' Store bundled-file results in comparisons, keyed by quarantine and keep.';ma.steps[0].checks.push(check('Bundled orders policy comparison',"_raw=pd.read_csv('/datasets/messy-orders.csv')\nfor _policy in ['quarantine','keep']:\n    _result=clean_orders(_raw,_policy)\n    for _key in ['clean','rejected']:\n        pd.testing.assert_frame_equal(comparisons[_policy][_key],_result[_key])\n    pd.testing.assert_series_equal(comparisons[_policy]['summary'],_result['summary'])",'Apply both policies to the bundled orders, store comparisons, and explain the changed totals.'));write('content/workshops/eda-advanced.json',ma);
sensorAdvancedCode+="\nraw=np.genfromtxt('/datasets/sensors.csv',names=True,delimiter=',')\nvalues=np.column_stack((raw['temperature'],raw['vibration']))\ncomparisons={policy:investigate(values,raw['id'],policy) for policy in ['keep','first']}\n";
messyAdvancedCode+="\nraw=pd.read_csv('/datasets/messy-orders.csv')\ncomparisons={policy:clean_orders(raw,policy) for policy in ['quarantine','keep']}\n";
fs.mkdirSync('tests/fixtures/projects',{recursive:true});fs.writeFileSync('tests/fixtures/projects/sensor-lab-advanced.py',sensorAdvancedCode);fs.writeFileSync('tests/fixtures/projects/eda-advanced.py',messyAdvancedCode);
