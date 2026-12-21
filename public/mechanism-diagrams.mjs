/** Small offline diagram primitive: authored geometry, semantic nodes and directed relations.
 * No evaluation, layout dependency, network calls or learner-state writes.
 */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kinds=['state','table','file','commit','boundary'];
export function validateMechanism(v,steps){
 const text=x=>typeof x==='string'&&x.trim().length>0,finite=x=>Number.isFinite(x)&&x>=0&&x<=2000;
 const fail=()=>{throw Error('Invalid mechanism diagram');};
 if(!text(v.title)||!text(v.caption)||!Array.isArray(v.frames)||v.frames.length!==steps||!steps)fail();
 for(const f of v.frames){
  if(!text(f.description)||!finite(f.height)||f.height<100||!Array.isArray(f.nodes)||!f.nodes.length||f.nodes.length>24||!Array.isArray(f.edges)||f.edges.length>40)fail();
  const ids=new Set();
  for(const n of f.nodes){if(!/^[a-zA-Z0-9_-]+$/.test(n.id)||ids.has(n.id)||!kinds.includes(n.kind)||!text(n.label)||!Array.isArray(n.lines)||n.lines.length>6||n.lines.some(x=>!text(x))||![n.x,n.y,n.w,n.h].every(finite)||n.w<40||n.h<30||n.x+n.w>640||n.y+n.h>f.height)fail();ids.add(n.id);}
  for(const e of f.edges){if(!ids.has(e.from)||!ids.has(e.to)||!text(e.label)||!Array.isArray(e.points)||e.points.length<2||e.points.length>8||e.points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(finite)||p[0]>640||p[1]>f.height)||![e.labelX,e.labelY].every(finite)||e.labelX>640||e.labelY>f.height)fail();}
 }return true;
}
export function renderMechanism(v,step=0){
 const i=Math.max(0,Math.min(step,v.frames.length-1)),f=v.frames[i];
 const node=n=>{
  const shape=n.kind==='commit'?`<ellipse cx="${n.x+n.w/2}" cy="${n.y+n.h/2}" rx="${n.w/2}" ry="${n.h/2}"/>`:n.kind==='file'?`<path d="M${n.x},${n.y} H${n.x+n.w-18} L${n.x+n.w},${n.y+18} V${n.y+n.h} H${n.x} Z M${n.x+n.w-18},${n.y} V${n.y+18} H${n.x+n.w}"/>`:`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${n.kind==='table'?0:9}"/>`;
  return `<g class="mechanism-node mechanism-${n.kind} ${n.active?'mechanism-active':''}">${shape}<text class="mechanism-label" x="${n.x+n.w/2}" y="${n.y+24}" text-anchor="middle">${esc(n.label)}</text>${n.kind==='table'?`<path d="M${n.x},${n.y+34} H${n.x+n.w}"/>`:''}${n.lines.map((line,j)=>`<text x="${n.x+n.w/2}" y="${n.y+49+j*23}" text-anchor="middle">${esc(line)}</text>`).join('')}</g>`;
 };
 const labels=new Map(f.nodes.map(n=>[n.id,n.label]));
 const insight=f.insight||{};
 const reading=insight.code||insight.syntax||insight.state||insight.returned||insight.misunderstanding?`<section class="mechanism-reading" aria-label="Current line explanation"><h4>Follow this line</h4><dl>${insight.code?`<div><dt>Current code</dt><dd><code>${esc(insight.code)}</code></dd></div>`:''}${insight.syntax?`<div><dt>Python reads</dt><dd>${esc(insight.syntax)}</dd></div>`:''}${insight.state?`<div><dt>State now</dt><dd>${esc(insight.state)}</dd></div>`:''}${insight.returned?`<div><dt>Effect</dt><dd>${esc(insight.returned)}</dd></div>`:''}${insight.misunderstanding?`<div class="mechanism-caution"><dt>Watch for</dt><dd>${esc(insight.misunderstanding)}</dd></div>`:''}</dl></section>`:'';
 return `<figure class="visual-map mechanism-diagram" data-visual-type="mechanism" data-visual-step="${i}" aria-label="${esc(v.title)}"><div class="vm-stage" role="status">${esc(f.description)}</div><svg viewBox="0 0 640 ${f.height}" role="img" aria-label="${esc(v.title+' — '+f.description)}"><title>${esc(v.title)}</title><desc>${esc(f.nodes.map(n=>n.label+': '+n.lines.join('; ')).join('. '))}. ${esc(f.edges.map(e=>labels.get(e.from)+' → '+e.label+' → '+labels.get(e.to)).join('. '))}</desc>${f.edges.map(e=>{const a=e.points.at(-2),b=e.points.at(-1),angle=Math.atan2(b[1]-a[1],b[0]-a[0]),back=[b[0]-9*Math.cos(angle),b[1]-9*Math.sin(angle)],left=[back[0]+4*Math.sin(angle),back[1]-4*Math.cos(angle)],right=[back[0]-4*Math.sin(angle),back[1]+4*Math.cos(angle)];return `<g class="mechanism-edge ${e.dashed?'mechanism-dashed':''} ${e.active?'mechanism-edge-active':''}"><polyline points="${e.points.map(p=>p.join(',')).join(' ')}"/><polygon points="${[b,left,right].map(p=>p.join(',')).join(' ')}"/><text x="${e.labelX}" y="${e.labelY}" text-anchor="middle">${esc(e.label)}</text></g>`;}).join('')}${f.nodes.map(node).join('')}</svg><figcaption>${esc(v.caption)}</figcaption>${reading}<details><summary>Read diagram as text</summary><ul>${f.nodes.map(n=>`<li><strong>${esc(n.label)}:</strong> ${esc(n.lines.join('; '))}</li>`).join('')}</ul><ol>${f.edges.map(e=>`<li>${esc(labels.get(e.from))} → ${esc(e.label)} → ${esc(labels.get(e.to))}</li>`).join('')}</ol></details></figure>`;
}
