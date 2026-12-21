// Each scenario runs in the offline practice worker. The panels read recorded
// locals, never re-run Python or reconstruct results from the source text.
const cases={
 'dev-api':{
  tab:'Response',action:'Inspect a response',
  prompt:'The server reports success. Can you trust every amount in the JSON?',
  code:`import json
status = 200
body = '{"items":[4,-1,"3",0]}'
accepted, rejected = [], []
if status == 200:
    record = json.loads(body)
    items = record["items"]
    for amount in items:
        valid = type(amount) in (int, float) and amount >= 0
        if valid:
            accepted.append(amount)
        else:
            rejected.append(amount)
print(status, accepted, rejected)`,
  panels:[
   ['Validation','amount accepted rejected','Compare the string "3" with the number 3. Change the status to 503 to see whether parsing runs.'],
   ['Response','status body record','The status controls whether this example reads the body. Parsing JSON and checking the values are separate steps.']
  ]
 },
 'dev-sql':{
  tab:'Query',action:'Group sales',
  prompt:'Can two sales below the minimum still qualify when the database groups them?',
  code:`import sqlite3
sales = [("A", 2), ("B", 4), ("A", 3)]
minimum = 5
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE sales (category TEXT, amount INTEGER)")
db.executemany("INSERT INTO sales VALUES (?, ?)", sales)
query = "SELECT category, SUM(amount) FROM sales GROUP BY category"
groups = db.execute(query + " ORDER BY category").fetchall()
filtered = query + " HAVING SUM(amount) >= ? ORDER BY category"
result = db.execute(filtered, (minimum,)).fetchall()
db.close()
print(result)`,
  panels:[
   ['Group filter','groups minimum result','HAVING applies to group totals. Try 4 and 6 as thresholds and compare the returned rows.'],
   ['Source rows','sales groups result','Compare the two A rows with their combined total. Each query runs on this temporary SQLite table.']
  ]
 },
 'dev-structures':{
  tab:'Containers',action:'Track repeated keys',
  prompt:'What does a frequency table remember that a list of unique names loses?',
  code:`tags = ["b", "a", "b", "c", "a"]
counts = {}
first_seen = []
for tag in tags:
    fresh = tag not in counts
    if fresh:
        first_seen.append(tag)
    counts[tag] = counts.get(tag, 0) + 1
print(first_seen)
print(counts)`,
  panels:[
   ['First visits','tag first_seen counts','Follow the second b. Which container changes? Swap the first two tags and compare the order.'],
   ['Membership','tags tag fresh','fresh is assigned after the membership check. Step past the assignment before reading its new value.']
  ]
 },
 'dev-complexity':{
  tab:'Work',action:'Count pair visits',
  prompt:'If the input grows from three to six items, how many more pairs will the loop visit?',
  code:`for n in (3, 6):
    predicted = n * (n - 1) // 2
    visits = 0
    for left in range(n):
        for right in range(left + 1, n):
            visits += 1
    print(n, visits, predicted)`,
  panels:[
   ['Operation count','n predicted visits','Compare the printed totals with the prediction. The formula skips enumeration. visits counts pairs, not elapsed time.'],
   ['Pair indices','left right visits','Only the increment counts a visit. When the inner range is empty, right keeps its previous value.'],
   ['Formula','n pairs predicted','A direct count uses n times (n − 1) divided by two. Compare with a loop over the same input size.']
  ]
 },
 'dev-reproducible':{
  tab:'Run record',action:'Compare two runs',
  prompt:'Two inputs have the same length and seed. Will their fingerprints match?',
  code:`import hashlib
raw = b"amount:2"
changed = b"amount:3"
seed = 17
pins = ["numpy==2.0.2"]
first = hashlib.sha256(raw).hexdigest()
second = hashlib.sha256(changed).hexdigest()
same_bytes = raw == changed
same_hash = first == second
sizes = (len(raw), len(changed))
print(sizes, same_bytes, same_hash)
print(first)
print(second)`,
  panels:[
   ['Fingerprints','first second same_hash','Python compares both full SHA-256 digests. Edit the second input to match the first and compare again.'],
   ['Input bytes','raw changed sizes','A single byte can change the digest without changing the input length.'],
   ['Run settings','seed pins same_bytes','These are recorded settings. Changing the seed alone leaves these input bytes unchanged.']
  ]
 },
 'dev-capstone':{
  tab:'Project',action:'Audit a sales report',
  prompt:'What happens to the report when the same sale appears twice?',
  code:`import json
raw = '[["x","A",2],["y","B",4],["x","A",2],["z","A",3]]'
rows = json.loads(raw)
seen, totals, skipped = set(), {}, []
for sale, category, amount in rows:
    if sale in seen:
        skipped.append(sale)
        continue
    seen.add(sale)
    totals[category] = totals.get(category, 0) + amount
report = json.dumps(totals, sort_keys=True)
files = {"sales.json": raw, "report.json": report}
print(report)
print("Skipped", skipped)`,
  panels:[
   ['Audit','sale skipped totals','This preview skips repeated IDs. Try a new ID on the third row. The independent reconciliation task requires rejecting duplicates.'],
   ['Project files','rows report files','The source and report are strings in a dictionary. No project files are written to disk.']
  ]
 }
};
export const dataCase=l=>l.module==='developer'&&Object.hasOwn(cases,l.id)?cases[l.id]:null;
const vars=frame=>new Map(frame?.[3].map(([name,,value])=>[name,value]));
const sameFrame=(a,b)=>a&&a[2].length===b[2].length&&a[2].every((name,i)=>name===b[2][i]);
function changes(frames,i){
 const frame=frames[i],prior=frames[i-1];
 const old=vars(sameFrame(prior,frame)?prior:null);
 return frame[3].filter(([name,,value])=>old.get(name)!==value);
}
export function dataEvents(frames){
 const items=[];
 for(const [i,frame] of frames.entries()){
  const [line,event,stack,,out,detail]=frame;
  const previous=frames[i-1];
  const change=changes(frames,i).map(r=>r[0]).join(', ');
  const label=event==='exception'?detail:event!=='line'?event:
   previous&&stack.length>previous[2].length?'call '+stack.at(-1):
   out!==(previous?.[4]??'')?'output':change;
  if(label)items.push({index:i,label:(i+1)+' · L'+line+' · '+label.slice(0,60)});
 }
 return items;
}

export function dataScene(spec,frames,i,pick,source){
 const frame=frames[i],values=vars(frame);
 const [line,event,stack,rows,out,detail,meta]=frame;
 const changed=changes(frames,i).map(r=>r[0]);
 const groups=spec.panels.map(([key,fields,note])=>({key,names:fields.split(' '),note}));
 const available=groups.filter(group=>group.names.some(n=>values.has(n)));
 const selected=groups.find(g=>g.key===pick)||available.sort((a,b)=>
  b.names.filter(n=>values.has(n)).length-a.names.filter(n=>values.has(n)).length)[0];
 const error=event==='exception'||event==='unwind';
 const choices=groups.filter(g=>frames.some(f=>f[3].some(r=>g.names.includes(r[0])))).map(g=>g.key);
 const active=stack.at(-1)==='<module>'?'Program':stack.at(-1);
 const tile=(caption,value,tone='value')=>({caption,value:value??'—',tone});
 let tiles,note;
 if(selected){
  tiles=selected.names.map(name=>tile(name,values.get(name),changed.includes(name)?'change':'value'));
  if(!selected.names.some(name=>values.has(name)))note='None of these names are visible at this event. Step ahead or choose another panel.';
  else if(source===spec.code)note=selected.note;
  else note='These previews use matching names in the current scope. A dash means the name is unavailable. Choose Memory to inspect other variables.';
 }else{
  const recent=changes(frames,i).at(-1)||rows.at(-1);
  const output=meta.outputCut?'Truncated':out.trimEnd().split('\n').at(-1);
  tiles=[tile('Scope',active,'active'),tile(recent?.[0]??'Local',recent?.[2],'change'),
   event==='return'?tile('Returned',detail):tile('Last output',output||'—')];
  note='Step through the recorded locals. Choose Memory to inspect any variable or add a function call in Edit copy.';
 }
 if(error)note=event==='exception'?detail+' was raised. Follow the next event to check how the program responds.':'An exception is leaving '+active+'. See Run details for the outcome.';
 const heading=(selected?.key||active)+' · L'+line+(error?' · '+(event==='exception'?detail:'Unwinding'):'');
 const description=tiles.map(t=>t.caption+' = '+t.value).join('   ·   ');
 return {tiles,choices,key:selected?.key,heading,description,note};
}

