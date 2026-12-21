/** Declarative future-domain primitives; authored explanations remain the authority. */
export const primitiveKinds=['object','reference','binding','mutable-value','function-frame','scope','array','shape','axis','slice','selection','broadcast','vectorized-operation','copy','view','dataframe','series','row','column','mask','filter','transformation','group','aggregation','join','missing-value','feature','target','dataset','train-test-split','model','prediction','residual','loss','decision-boundary','confusion-matrix','tensor','layer','activation','forward-pass','gradient','parameter-update','token','embedding','position','query','key','value','attention-weights','context','next-token'];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateConceptScene(v,steps){
 const text=x=>typeof x==='string'&&x.trim().length>0,fail=message=>{throw Error('Concept scene: '+message);};
 if(!v||!text(v.title)||!text(v.caption)||!Array.isArray(v.frames)||v.frames.length!==steps||!steps)fail('frames must align with code lines');
 for(const frame of v.frames){if(!frame||!text(frame.description)||!Array.isArray(frame.nodes)||frame.nodes.length>64||!Array.isArray(frame.edges)||!Array.isArray(frame.focus))fail('invalid frame');const ids=new Set();
  for(const node of frame.nodes){if(!node||typeof node.id!=='string'||!/^[a-zA-Z0-9_-]+$/.test(node.id)||ids.has(node.id)||!primitiveKinds.includes(node.kind)||!text(node.label)||!text(node.value))fail('invalid node');ids.add(node.id);if(node.shape!==undefined&&(!Array.isArray(node.shape)||node.shape.length>8||node.shape.some(n=>!Number.isSafeInteger(n)||n<0)))fail('invalid shape');}
  if(frame.focus.some(id=>!ids.has(id)))fail('unknown focused node');for(const edge of frame.edges)if(!edge||!ids.has(edge.from)||!ids.has(edge.to)||!text(edge.label))fail('invalid relationship');
 }return true;
}
export function renderConceptScene(v,step){
 const index=Math.max(0,Math.min(step,v.frames.length-1)),frame=v.frames[index],labels=new Map(frame.nodes.map(n=>[n.id,n.label]));
 return `<figure class="visual-map concept-scene" data-visual-type="concept-scene" data-visual-step="${index}" aria-label="${esc(v.title)}"><div class="vm-stage" role="status">Line ${index+1} · ${esc(frame.description)}</div><ol class="concept-nodes">${frame.nodes.map(n=>`<li class="vm-node ${frame.focus.includes(n.id)?'vm-active':''}"><small>${esc(n.kind.replaceAll('-',' '))}${frame.focus.includes(n.id)?' · current focus':''}</small><strong>${esc(n.label)}</strong><span>${esc(n.value)}</span>${n.shape?`<span class="vm-shape">shape (${n.shape.join(', ')}${n.shape.length===1?',':''})</span>`:''}</li>`).join('')}</ol>${frame.edges.length?`<ol class="concept-relations" aria-label="Relationships">${frame.edges.map(e=>`<li>${esc(labels.get(e.from))} → ${esc(e.label)} → ${esc(labels.get(e.to))}</li>`).join('')}</ol>`:''}<figcaption>${esc(v.caption)}</figcaption></figure>`;
}
