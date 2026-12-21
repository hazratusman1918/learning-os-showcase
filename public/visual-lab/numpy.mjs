// Practice programs are separate from graded starters and examples.
const lessons={
 arrays:{
  action:'Explore dimensions',
  prompt:'Where does the value 5 land when six numbers become a stack of two tables?',
  code:`values = np.arange(1, 7)
matrix = values.reshape(2, 3)
stack = np.stack([matrix, matrix + 10]).astype(float)
print(stack.shape, stack.dtype)
print(stack[0, 1, 1], stack[1, 1, 1])`,
  hint:'Compare values, matrix and the two stack slices. The first index selects a table, then a row and a column.'
 },
 indexing:{
  action:'Edit a slice',
  prompt:'Which edit reaches the original array, and which stays in the copy?',
  code:`a = np.array([10, 20, 30, 40])
view = a[1:3]
copy = view.copy()
view[0] = 99
copy[1] = -1
print(a.tolist(), copy.tolist())`,
  hint:'Select a and step over both assignments. The slice shares elements with a. The copy has its own storage.'
 },
 masks:{
  action:'Filter readings',
  prompt:'Which values survive a positive check but fail a finite check?',
  code:`readings = np.array([-2., 0., 3., np.inf, np.nan, 5.])
positive = readings > 0
finite = np.isfinite(readings)
mask = positive & finite
kept = readings[mask]
print(kept.tolist())`,
  hint:'Compare positive, finite and mask at index 3. Both conditions must hold. The kept values retain their order.'
 },
 broadcasting:{
  action:'Align the axes',
  prompt:'How does a length-three offset differ from a two-row column of factors?',
  code:`x = np.array([[1, 2, 3], [4, 5, 6]])
offsets = np.array([10, 20, 30])
shifted = x + offsets
factors = np.array([2, 3])[:, None]
scaled = x * factors
print(shifted.tolist())
print(scaled.tolist())`,
  hint:'Match shapes from the right. The offsets repeat across rows. Each factor applies across one row because its final axis has length one.'
 },
 axes:{
  action:'Center a table',
  prompt:'Which axis should you reduce to get one average per column? What happens to a constant column?',
  code:`x = np.array([[1., 10., 5.], [3., 20., 5.]])
means = x.mean(axis=0, keepdims=True)
centered = x - means
row_means = x.mean(axis=1, keepdims=True)
by_row = x - row_means
print(means.tolist())
print(centered.tolist())`,
  hint:'Compare means (1, 3) with row_means (2, 1). In centered, the last column has zero deviation in both rows.'
 },
 reshape:{
  action:'Compare layouts',
  prompt:'Will reshaping to (3, 2) give the same neighbors as transposing a (2, 3) matrix?',
  code:`a = np.arange(6).reshape(2, 3)
reshaped = a.reshape(3, 2)
transposed = a.T
joined = np.concatenate([a, a], axis=0)
stacked = np.stack([a, a], axis=0)
print(reshaped.tolist())
print(transposed.tolist())
print(joined.shape, stacked.shape)`,
  hint:'Compare [0, 1] in reshaped and transposed. Then compare joined and stacked. Only stack adds a new axis.'
 },
 linear:{
  action:'Build two scores',
  prompt:'Which products contribute to each output, and what changes after adding a bias?',
  code:`x = np.array([[2, 3], [1, 5]])
w = np.array([4, -1])
products = x * w
row_sums = products.sum(axis=1)
scores = x @ w
adjusted = scores + 2
print(row_sums.tolist(), scores.tolist())
print(adjusted.tolist())`,
  hint:'Compare products with row_sums and scores. Each score combines one row with the same weights. The bias shifts both scores.'
 },
 random:{
  action:'Keep pairs aligned',
  prompt:'If two keys tie, which partner comes first? Can a shuffle keep every pair together?',
  code:`keys = np.array([30, 10, 20, 10])
ids = np.array([1, 2, 3, 4])
order = np.argsort(keys, kind="stable")
sorted_keys = keys[order]
sorted_ids = ids[order]
seed = 7
perm = np.random.default_rng(seed).permutation(len(keys))
shuffled = np.column_stack((keys[perm], ids[perm]))
print(sorted_ids.tolist())
print(shuffled.tolist())`,
  hint:'IDs 2 and 4 tie on the key 10. Check their order after the stable sort. Each shuffled row uses one shared index for its key and ID.'
 }
};
for(const spec of Object.values(lessons)){
 spec.tab='Arrays';
 spec.code='import numpy as np\n'+spec.code;
}
export const numpyCase=l=>l.module==='numpy'&&Object.hasOwn(lessons,l.id)?lessons[l.id]:null;


const shapeOf=dims=>'('+dims.join(', ')+(dims.length===1?',':'')+')';
const arraysAt=f=>f?.[6].arrays||[];
function previous(frames,i){
 const stack=frames[i][2];
 for(let j=i-1;j>=0;j--){
  const f=frames[j];
  if(f[2].length<stack.length||f[2].length===stack.length&&['return','unwind'].includes(f[1]))break;
  if(f[2].length===stack.length&&f[2].every((s,k)=>stack[k]===s))return arraysAt(f);
 }
 return [];
}
export function numpyEvents(frames){
 const events=[];
 for(const [i,f] of frames.entries()){
  const [line,event,stack,,out,detail]=f,prior=frames[i-1];
  const old=previous(frames,i);
  const updates=arraysAt(f).filter(a=>{
   const before=old.find(x=>x.name===a.name);
   return !before||before.dtype!==a.dtype||shapeOf(before.shape)!==shapeOf(a.shape)||
    JSON.stringify(before.planes)!==JSON.stringify(a.planes);
  });
  const message=event==='exception'?detail:event!=='line'?event:
   updates.length?updates.map(a=>a.name+' '+shapeOf(a.shape)).join(', '):
   prior&&out!==prior[4]?'output':prior&&stack.length>prior[2].length?'call '+stack.at(-1):'';
  if(message)events.push({index:i,label:(i+1)+' · L'+line+' · '+message.slice(0,68)});
 }
 return events;
}

// Explanations apply only to the original teaching programs. Values in the
// equations are read from the snapshot, including the NumPy result itself.
function explain(spec,items,name,cell){
 const [r,c]=cell.coord,at=(key,i,j)=>items.find(a=>a.name===key)?.planes[0]?.grid[j==null?0:i]?.[j??i];
 const v=cell.value;
 switch(name){
  case 'stack':return 'Table '+r+', row '+c+', column '+cell.coord[2]+' holds '+v+'. Compare the same position in the other table.';
  case 'view':return 'view['+r+'] and a['+(r+1)+'] use the same storage. Both currently read '+v+'.';
  case 'copy':return 'Compare copy['+r+'] = '+v+' with a['+(r+1)+'] = '+at('a',r+1)+'. Editing one leaves the other unchanged.';
  case 'mask':return 'At index '+r+', '+at('readings',r)+' gives '+at('positive',r)+' AND '+at('finite',r)+' → '+v+'.';
  case 'shifted':return 'Column '+c+' uses offsets['+c+'] in every row. '+at('x',r,c)+' + '+at('offsets',c)+' = '+v+'.';
  case 'scaled':return 'Row '+r+' uses factors['+r+', 0] in every column. '+at('x',r,c)+' × '+at('factors',r,0)+' = '+v+'.';
  case 'centered':return 'Subtract column '+c+'’s mean. '+at('x',r,c)+' − '+at('means',0,c)+' = '+v+'.';
  case 'by_row':return 'Subtract row '+r+'’s mean. '+at('x',r,c)+' − '+at('row_means',r,0)+' = '+v+'.';
  case 'transposed':return 'Swapping axes takes a['+c+', '+r+'] to transposed['+r+', '+c+']. Both read '+v+'.';
  case 'reshaped':return 'Read across the original rows. Flat position '+(r*2+c)+' becomes reshaped['+r+', '+c+'] = '+v+'.';
  case 'scores':case 'row_sums':return 'Row '+r+' combines both products. '+at('products',r,0)+' + ('+at('products',r,1)+') = '+v+'.';
  case 'adjusted':return 'Score '+at('scores',r)+' + bias 2 = '+v+'. Compare scores and row_sums.';
  case 'sorted_ids':case 'sorted_keys':return 'Output index '+r+' comes from input index '+at('order',r)+'. Compare the IDs tied on key 10.';
  case 'shuffled':return 'Both entries in row '+r+' come from input index '+at('perm',r)+'. This keeps the key and ID together.';
  default:return spec.hint;
 }
}

export function numpyScene(spec,frames,i,pick,source,position){
 const frame=frames[i],items=arraysAt(frame);
 const [,event,stack,rows,out,detail,meta]=frame;
 const error=event==='exception'?detail+' was raised. Inspect the shapes and check Run details.':
  event==='unwind'?'An exception is leaving this scope. See Run details.':'';
 const planes=items.flatMap(a=>(a.planes.length?a.planes:[{prefix:[],grid:[]}]).map(p=>({
  a,p,key:a.name+(p.prefix.length?'['+p.prefix.join(',')+', …]':'')
 })));
 if(!planes.length){
  const scope=stack.at(-1)==='<module>'?'Program':stack.at(-1);
  const value=event==='return'?detail:rows.at(-1)?.[2]||'—';
  const tiles=[{caption:'Scope',value:scope,tone:'active'},{caption:event==='return'?'Returned':'Local preview',value,tone:'value'},
   {caption:'Output',value:meta.outputCut?'Truncated':out.trimEnd().split('\n').at(-1)||'—',tone:'value'}];
  return {tiles,heading:'No numeric array visible',description:tiles.map(t=>t.caption+' = '+t.value).join(' · '),
   note:error||'Assign a NumPy result to a name, or add a call below a function definition. Use Memory for other values.',choices:[]};
 }
 const {a,p,key}=planes.find(x=>x.key===pick)||planes.find(x=>x.a===items.at(-1));
 const old=previous(frames,i).find(x=>x.name===a.name&&x.dtype===a.dtype&&shapeOf(x.shape)===shapeOf(a.shape));
 const last=old?.planes.find(q=>q.prefix.join()===p.prefix.join());
 const cells=p.grid.flatMap((row,r)=>row.map((value,c)=>{
  const coord=a.shape.length===0?[]:a.shape.length===1?[c]:[...p.prefix,r,c];
  return {r,c,coord,label:coord.length?'['+coord.join(', ')+']':'[()]',value,changed:!!last&&last.grid[r]?.[c]!==value};
 }));
 const selected=cells.find(x=>x.label===position)||cells.find(x=>x.changed)||cells[0];
 const overlap=a.shared.length?'Shares elements with '+a.shared.join(', '):items.length>1?'No known overlap with other displayed arrays':'';
 const summary=[overlap,a.unknown.length?'Overlap unresolved with '+a.unknown.join(', '):'',
  cells.length<a.size?'Showing '+cells.length+' of '+a.size+' values':''].filter(Boolean).join(' · ');
 const heading=key+' · shape '+shapeOf(a.shape)+' · '+a.dtype+' · '+a.shape.length+'D · size '+a.size;
 const description=[selected?a.name+selected.label+' = '+selected.value:'Empty array',summary,
  cells.map(x=>x.label+' '+x.value+(x.changed?' (changed)':'')).join('   ')].filter(Boolean).join(' · ');
 const guidance=!cells.length?'At least one axis has length zero. No element can be selected.':
  source===spec.code?explain(spec,items,a.name,selected):
  'Select a variable and a coordinate. Gold marks a changed preview. Use Memory to inspect other locals.';
 return {array:{cells,selected,rows:p.grid.length,cols:p.grid[0]?.length||0},heading,description,
  key,choices:planes.map(x=>x.key),note:error||guidance};
}
