import {validateMechanism,renderMechanism} from './mechanism-diagrams.mjs';
import {validateConceptScene,renderConceptScene} from './concept-scenes.mjs';
/** Local, declarative concept diagrams. No lesson IDs, network, or learner-state writes. */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const diagramTypes=['mechanism','concept-scene','function-flow','array-grid','array-view','boolean-mask','broadcasting','reduction','reshape-transpose','dot-product','sorting','data-flow'];
export const diagramPhases={
 'function-flow':['define','compute-preview','return-preview','call','print'],
 'array-grid':['import','create','shape','size','select'],
 'array-view':['import','create','slice','mutate','print'],
 'boolean-mask':['import','create','compare','filter','print-mask','print-result'],
 'broadcasting':['import','create','align','add','print'],
 'reduction':['import','create','reduce','center','print-means','print-centered'],
 'reshape-transpose':['import','create','reshape','transpose','print-reshape','print-transpose'],
 'dot-product':['import','features','weights','multiply','sum','print-products','print-score'],
 'sorting':['import','features','labels','argsort','print-order','gather-features','gather-labels']
};
const arrow=label=>`<div class="vm-arrow"><span aria-hidden="true">↓</span> ${esc(label)}</div>`;
const box=(label,value,active=false)=>`<div class="vm-node ${active?'vm-active':''}"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`;
const shape=s=>`<span class="vm-shape">shape ${esc(s)}</span>`;
function grid(label,rows,{active=[],muted=[],indices=false,dimensions=false}={}){
 return `<div class="vm-grid-block"><div class="vm-label">${esc(label)}</div><table class="vm-grid"><caption class="sr-only">${esc(label)}</caption>${dimensions?'<thead><tr><th scope="col">row / col</th>'+rows[0].map((_,i)=>`<th scope="col">${i}</th>`).join('')+'</tr></thead>':''}<tbody>${rows.map((row,r)=>'<tr>'+(dimensions?`<th scope="row">${r}</th>`:'')+row.map((x,c)=>`<td data-value="${esc(x)}" class="${active.includes(r*row.length+c)?'vm-active':''} ${muted.includes(r*row.length+c)?'vm-muted':''}">${indices?`<small>[${r*row.length+c}]</small>`:''}<span>${esc(x)}</span>${active.includes(r*row.length+c)?'<i class="vm-cell-mark" aria-label="Highlighted">•</i>':''}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
}
const note=t=>`<p class="vm-note">${esc(t)}</p>`;
const pending=t=>box('Not yet created',t);
const positions=a=>a.flat().map((_,i)=>i);
const dims=a=>'('+a.length+', '+a[0].length+')';
const renderers={
 'function-flow':(v,s)=>{
  const p=v.data;return box('Definition · saved instructions',`${p.name}(values)`,s===0)+
   (s<3?note(s===0?'Defining the function does not run its body.':'Body preview: this line runs only when the function is called.'):'')+
   `<div class="vm-call ${s<3?'vm-preview':''}">${box(s<3?'Later call (preview)':'Call · inputs',`${p.name}([${p.input.join(', ')}])`,s===3)}${arrow('values enters function')}${grid('values',[p.input])}${arrow('sum(values)')}${box('Local result',p.input.reduce((a,b)=>a+b,0),s===1)}${arrow('return result')}${box('Caller stores answer',p.input.reduce((a,b)=>a+b,0),s===2||s===3)}${s===4?arrow('print(answer) → '+p.input.reduce((a,b)=>a+b,0)):''}</div>`;
 },
 'array-grid':(v,s)=>{const a=v.data.values,r=a.length,c=a[0].length,[row,col]=v.data.selection;return s===0?pending('a'):grid('a · two axes',a,{dimensions:true,active:s===4?[row*c+col]:s===1?positions(a):[]})+shape(dims(a))+'<div class="vm-dimensions">'+box('axis 0',r+' rows',s===2)+box('axis 1',c+' columns',s===2)+'</div>'+(s===3?box('ndim = 2 · size = '+r+' × '+c,r*c+' elements',true):s===4?arrow('a['+row+', '+col+'] → '+a[row][col].toFixed(1)):note('Indices start at 0. Shape counts how many positions each axis has.'));},
 'array-view':(v,s)=>{
  if(s===0)return pending('a');const a=[...v.data.values];if(s>=3)a[v.data.start]=v.data.replacement;
  return grid('a · shared data buffer',[a],{indices:true,active:s>=2?a.map((_,i)=>i).filter(i=>i>=v.data.start&&i<v.data.stop):[]})+(s>=2?arrow('slice ['+v.data.start+':'+v.data.stop+']')+`<div class="vm-shared">${grid('b · window onto the same buffer',[a.slice(v.data.start,v.data.stop)],{indices:true,active:s>=3?[0]:[]})}<span class="vm-link-label">↖ shared storage with a[${v.data.start}:${v.data.stop}]</span></div>`:'')+(s>=3?box('Mutation through b[0]',`${v.data.values[v.data.start]} → ${v.data.replacement}`,true):note('The stop index (3) is excluded.'))+note('A slice is a view. Using .copy() would allocate independent array data.');
 },
 'boolean-mask':(v,s)=>{
  if(s===0)return pending('a');const a=v.data.values,yes=a.map((x,i)=>x>v.data.threshold?i:-1).filter(i=>i>=0),no=a.map((_,i)=>i).filter(i=>!yes.includes(i));
  return grid('a · original values',[a],{active:s>=2?yes:[],muted:s>=2?no:[]})+(s>=2?arrow(`a > ${v.data.threshold}`)+grid('mask · one decision per value',[a.map(x=>x>v.data.threshold?'✓ True':'× False')],{active:yes,muted:no}):'')+(s>=3?arrow('keep only True positions')+grid('kept · independent result',[a.filter(x=>x>v.data.threshold)],{active:yes.map((_,i)=>i)}):'')+note('Filtering keeps order. The original array is unchanged.');
 },
 'broadcasting':(v,s)=>{
  if(s===0)return pending('x');const {values,offsets}=v.data;
  return grid('x',values)+shape(dims(values))+(s>=2?`<div class="vm-alignment"><small>Align from the right ←</small><table><tbody><tr><th>x</th><td>${values.length}</td><td class="vm-active">${offsets.length}</td></tr><tr><th>offsets</th><td>1 <small>implicit</small></td><td class="vm-active">${offsets.length}</td></tr></tbody></table><span>1 → ${values.length} expands · ${offsets.length} = ${offsets.length} matches</span></div>`+grid('offsets',[offsets]):'')+(s>=3?arrow('reuse offsets for each row · +')+`<div class="vm-reuse">${grid('Conceptual expansion (no tiled copy required)',values.map(()=>offsets))}</div>`+arrow('element by element')+grid('y',values.map(row=>row.map((x,i)=>x+offsets[i])),{active:positions(values)})+shape(dims(values)):'');
 },
 'reduction':(v,s)=>{
  if(s===0)return pending('x');const a=v.data.values,means=a[0].map((_,c)=>a.reduce((t,r)=>t+r[c],0)/a.length);
  return grid('x · shape '+dims(a),a)+(s>=2?`<div class="vm-collapse" style="grid-template-columns:repeat(${means.length},minmax(0,1fr))">${means.map((_,c)=>'<span>↓ ('+a.map(r=>r[c]).join(' + ')+') / '+a.length+'</span>').join('')}</div>`+grid('means · axis 0 collapsed',[means],{active:means.map((_,i)=>i)})+shape('('+means.length+',)'):'')+(s>=3?arrow('x − means · subtract each column mean')+grid('centered',a.map(r=>r.map((x,c)=>x-means[c])),{active:positions(a)})+shape(dims(a)):note('axis=0 combines entries down each column. One mean survives per column.'));
 },
 'reshape-transpose':(v,s)=>{
  if(s===0)return pending('a');const a=v.data.values,[rows,cols]=v.data.shape,f=v.data.focus,b=Array.from({length:rows},(_,r)=>a.slice(r*cols,(r+1)*cols)),c=b[0].map((_,i)=>b.map(r=>r[i]));
  return grid('a · shape ('+a.length+',)',[a],{active:[f]})+(s>=2?arrow('reshape'+dims(b)+' · retain flat order')+grid('b · shape '+dims(b),b,{active:[f],dimensions:true}):'')+(s>=3?arrow('b.T · swap axes')+grid('c · shape '+dims(c),c,{active:[(f%cols)*rows+Math.floor(f/cols)],dimensions:true}):'')+note('Follow • value '+a[f]+'. Every layout still contains the same '+a.length+' values. Transpose swaps the two coordinates.');
 },
 'dot-product':(v,s)=>{
  if(s===0)return pending('x');const {x,w}=v.data,products=x.map((a,i)=>a*w[i]);return grid('x',[x])+(s>=2?grid('w',[w]):'')+(s>=3?`<div class="vm-products">${products.map((p,i)=>box(`${x[i]} × (${w[i]})`,p,true)).join('')}</div>`+shape('('+x.length+',)'):'')+(s>=4?arrow('add products: '+products.map(x=>`(${x})`).join(' + '))+box('x @ w · scalar',products.reduce((a,b)=>a+b,0),true)+shape('()'):'')+note('x * w keeps the products. x @ w adds them into one score.');
 },
 'sorting':(v,s)=>{
  if(s===0)return pending('x');const {x,y}=v.data,order=x.map((_,i)=>i).sort((i,j)=>x[i]-x[j]);
  return `<table class="vm-records"><caption>Original paired records</caption><thead><tr><th>index</th><th>x</th>${s>=2?'<th>y</th>':''}</tr></thead><tbody>${x.map((a,i)=>`<tr><th>${i}</th><td>${a}</td>${s>=2?`<td>${y[i]}</td>`:''}</tr>`).join('')}</tbody></table>`+(s>=3?arrow('argsort(x) returns positions, not values')+grid('order',[order],{active:order.map((_,i)=>i)}):'')+(s>=5?arrow('gather using the same order')+`<table class="vm-records"><caption>Reordered records</caption><thead><tr><th>from index</th><th>x[order]</th>${s>=6?'<th>y[order]</th>':''}</tr></thead><tbody>${order.map(i=>`<tr><th>${i} →</th><td>${x[i]}</td>${s>=6?`<td>${y[i]}</td>`:''}</tr>`).join('')}</tbody></table>`:'')+note('This example sorts deterministically. A seeded random permutation supplies shuffled positions instead; apply those same positions to both arrays.');
 },
 'data-flow':(v,s)=>v.data.nodes.map((n,i)=>(i?arrow(v.data.edges[i-1]):'')+box(n.label,n.value,v.stages[s].focus===i)).join('')
};
export function renderDiagram(v,step){if(v.type==='mechanism')return renderMechanism(v,step);if(v.type==='concept-scene')return renderConceptScene(v,step);
 const s=Math.max(0,Math.min(step,v.stages.length-1));
 return `<figure class="visual-map vm-${esc(v.type)}" data-visual-type="${esc(v.type)}" data-visual-step="${s}" aria-label="${esc(v.title)}"><div class="vm-stage" role="status">Line ${s+1} · ${esc(v.stages[s].label)}</div><div class="vm-scene">${renderers[v.type](v,diagramPhases[v.type]?diagramPhases[v.type].indexOf(v.stages[s].phase):s)}</div><figcaption>${esc(v.caption)}</figcaption></figure>`;
}
export function validateDiagram(v,steps){if(v.type==='mechanism')return validateMechanism(v,steps);if(v.type==='concept-scene')return validateConceptScene(v,steps);
 const fail=m=>{throw Error('Visual diagram: '+m);};
 if(!Array.isArray(v.stages)||v.stages.length!==steps||v.stages.some(x=>typeof x.label!=='string'||!x.label.trim()))fail('stages must align with code lines');
 if(diagramPhases[v.type]&&v.stages.some(x=>!diagramPhases[v.type].includes(x.phase)))fail('unknown operation phase');
 if(!v.data||typeof v.caption!=='string')fail('data and caption required');
 const vector=(a,n)=>Array.isArray(a)&&a.length>0&&a.length<=8&&(!n||a.length===n)&&a.every(Number.isFinite);
 const mat=a=>Array.isArray(a)&&a.length>0&&a.length<=8&&vector(a[0])&&a.every(x=>vector(x,a[0].length));
 const d=v.data;
 const valid={
  'function-flow':()=>typeof d.name==='string'&&vector(d.input),
  'array-grid':()=>Array.isArray(d.values)&&d.values.length>0&&d.values.length<=8&&d.values.every(r=>vector(r,d.values[0].length))&&Array.isArray(d.selection)&&d.selection.length===2&&d.selection.every(Number.isInteger)&&d.selection[0]>=0&&d.selection[0]<d.values.length&&d.selection[1]>=0&&d.selection[1]<d.values[0].length,
  'array-view':()=>vector(d.values)&&Number.isInteger(d.start)&&Number.isInteger(d.stop)&&d.start>=0&&d.stop>d.start&&d.stop<=d.values.length&&Number.isFinite(d.replacement),
  'boolean-mask':()=>vector(d.values)&&Number.isFinite(d.threshold)&&d.values.some(x=>x>d.threshold),
  'broadcasting':()=>mat(d.values)&&vector(d.offsets,d.values[0].length),
  'reduction':()=>mat(d.values),
  'reshape-transpose':()=>vector(d.values)&&Array.isArray(d.shape)&&d.shape.length===2&&d.shape.every(n=>Number.isInteger(n)&&n>0)&&d.shape[0]*d.shape[1]===d.values.length&&Number.isInteger(d.focus)&&d.focus>=0&&d.focus<d.values.length,
  'dot-product':()=>vector(d.x)&&vector(d.w,d.x.length),
  'sorting':()=>vector(d.x)&&vector(d.y,d.x.length),
  'data-flow':()=>Array.isArray(d.nodes)&&d.nodes.length>0&&d.nodes.every(n=>typeof n.label==='string'&&typeof n.value==='string')&&Array.isArray(d.edges)&&d.edges.length===d.nodes.length-1&&d.edges.every(x=>typeof x==='string')&&v.stages.every(x=>Number.isInteger(x.focus)&&x.focus>=0&&x.focus<d.nodes.length)
 };
 if(!valid[v.type]?.())fail('invalid '+v.type+' data');
}
