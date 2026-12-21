// Teaching programs run in the same disposable Python worker as the lesson.
// Each scene is derived solely from the current recorded frame.
const cases={
 'dev-git-model':{
  kind:'stage',action:'Stage a change',
  prompt:'Which version gets committed if you edit a file again after staging it?',
  code:`working = {"train.py": "v1", "notes": "draft"}
index = {"train.py": "v1"}
working["train.py"] = "v2"
index["train.py"] = working["train.py"]
working["train.py"] = "v3"
commit = dict(index)
print(commit["train.py"])`
 },
 'dev-git-recovery':{
  kind:'history',action:'Merge and revert',
  prompt:'After a revert, can you still follow the parents back to the merge?',
  code:`parents = {"A": None, "B": "A", "C": "A"}
branches = {"main": "B", "feature": "C"}
head = branches["main"]
# Merge feature into main
parents["M"] = ["B", "C"]
branches["main"] = head = "M"
# Model a revert of M relative to its first parent
files = {"B": "v1", "C": "v2", "M": "v2"}
files["R"] = files["B"]
parents["R"] = "M"
branches["main"] = head = "R"
print(files[head], parents[head])`
 },
 'dev-collaboration':{
  kind:'merge',action:'Compare branches',
  prompt:'Which settings need a decision when two people edit the same configuration?',
  code:`base = {"seed": 7, "epochs": 5, "split": "v1"}
ours = dict(base)
theirs = dict(base)
ours["seed"] = 11
theirs["seed"] = 42
theirs["epochs"] = 8
del ours["split"]
print(ours["seed"], theirs["seed"])`
 }
};
export const gitCase=l=>l.module==='developer'&&Object.hasOwn(cases,l.id)?cases[l.id]:null;
const quoted=v=>v===undefined?'absent':v===null?'None':typeof v==='boolean'?(v?'True':'False'):JSON.stringify(v);
const equal=(a,b)=>a===b||typeof a==='number'&&typeof b==='boolean'&&a===Number(b)||typeof b==='number'&&typeof a==='boolean'&&b===Number(a);
const pending=label=>({heading:'Git model',description:label,note:'Step through the source or switch to Memory to inspect other variables.',choices:[]});
function snapshots(kind,values,selected){
 const merge=kind==='merge';
 const names=merge?['base','ours','theirs']:['working','index','commit'];
 const maps=names.map(name=>Array.isArray(values[name])?new Map(values[name]):null);
 if(!maps.some(Boolean))return null;
 const keys=[...new Set(maps.flatMap(m=>m?[...m.keys()]:[]))];
 if(!keys.length)return pending('The recorded snapshots have no entries yet.');
 const key=keys.includes(selected)?selected:keys[0];
 const [a,b,c]=maps.map(m=>m?.get(key));
 const all=maps.every(Boolean);
 const conflict=merge&&all&&!equal(a,b)&&!equal(a,c)&&!equal(b,c);
 const tiles=names.map((name,i)=>({
  name,caption:(merge?['Common base','Our branch','Their branch']:['Working tree','Staging area','Commit'])[i],
  value:maps[i]?quoted(maps[i].get(key)):'not recorded',
  tone:!maps[i]?'name':conflict&&i?'error':i===2&&!merge?'active':i===1&&maps[0]&&!equal(a,b)||i===2&&merge&&maps[0]&&!equal(a,c)?'change':'value'
 }));
 let note,verdict;
 if(merge){
  if(!all){verdict='Waiting for all three snapshots';note='Compare each branch with the common base before deciding whether edits conflict.'}
  else if(conflict){verdict='Conflict';note='Both sides changed this key differently. Choose a resolution before merging.'}
  else{
   const result=equal(a,b)?c:b;
   verdict='Clean merge → '+quoted(result);
   note=equal(b,c)?equal(a,b)?'Neither side changed this key.':'Both sides made the same change.':(equal(a,b)?'Only their branch':'Only our branch')+' changed this key. That change can be carried forward.';
  }
 }else{
  verdict=maps[2]?'Commit snapshot':maps[1]?'Staged snapshot':'Working tree';
  note=maps[2]&&maps[1]?equal(b,c)?'The commit matches the index here.'+(maps[0]&&!equal(a,c)?' The working tree differs.':''):'The current index differs from the commit.':
   maps[0]&&maps[1]?equal(a,b)?'The working tree and index agree for this path.':'The working tree differs. A commit made from this index would record '+quoted(b)+'.':'Watch which version enters the index.';
 }
 return {git:{kind,tiles},choices:keys,key,heading:key+'  ·  '+verdict,description:tiles.map(t=>t.name+' '+t.value).join('   /   '),note};
}
function history(values,selected){
 if(!Array.isArray(values.parents))return null;
 const parents=new Map(values.parents);
 if(!parents.size)return pending('The parent map is empty.');
 if(parents.size>6)return pending('The history view fits six commits. Use Memory for the larger map.');
 const order=[],edges=[],visiting=new Set(),lanes=new Map();
 function visit(id){
  if(visiting.has(id))throw Error('Cycle detected at '+id+'. A commit cannot be its own ancestor.');
  if(order.includes(id))return;
  if(!parents.has(id))throw Error('Missing parent '+id+'. Check the parent map.');
  visiting.add(id);
  const p=parents.get(id),list=p===null?[]:Array.isArray(p)?p:[p];
  if(list.some(v=>typeof v!=='string')||new Set(list).size!==list.length)throw Error('Use distinct commit names for parents.');
  for(const parent of list){visit(parent);edges.push([id,parent])}
  visiting.delete(id);
  const sibling=edges.some(([c,p])=>c!==id&&p===list[0]);
  lanes.set(id,list.length===1&&sibling?1:lanes.get(list[0])||0);
  order.push(id);
 }
 try{for(const id of parents.keys())visit(id)}catch(error){return pending(error.message)}
 const refs=new Map(values.branches||[]);
 if([...refs.values()].some(v=>!parents.has(v))||values.head!=null&&!parents.has(values.head))return pending('A branch or head points to an unknown commit. Check the recorded IDs.');
 const head=values.head,key=order.includes(selected)?selected:head??order.at(-1);
 const files=new Map(values.files||[]);
 const nodes=order.map(id=>({id,lane:lanes.get(id),head:id===head,active:id===key,
  refs:[...refs].filter(([,tip])=>id===tip).map(([name])=>name)}));
 const links=edges.filter(e=>e[0]===key).map(e=>e[1]);
 const label=links.length===2?'Merge parents '+links.join(' and '):links.length?'Parent '+links[0]:'Root commit';
 const heading=key+'  ·  '+label+(files.has(key)?'  ·  content '+quoted(files.get(key)):'');
 const description=nodes.map(n=>n.id+(n.head?' [HEAD]':'')+(n.refs.length?' ['+n.refs.join(', ')+']':'')+' → '+(edges.filter(e=>e[0]===n.id).map(e=>e[1]).join(' + ')||'root')).join('   /   ');
 const note=links.length===2?'Both lines point to parents of the merge. Select either parent to inspect its history.':
   links.length?'Follow the arrow to the parent. Adding a new commit keeps earlier commits in the history.':'This commit has no parent in the recorded history.';
 return {git:{kind:'history',nodes,edges},key,choices:order,heading,description,note};
}
export function gitScene(kind,frame,selected){
 const data=frame[6]?.repository;
 if(!data)return null;
 return kind==='history'?history(data,selected):snapshots(kind,data,selected);
}

