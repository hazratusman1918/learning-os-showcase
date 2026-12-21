export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const num=i=>String(i).padStart(2,'0');
export const short=s=>s.replace(/^Unit \d+\s*·\s*/i,'');
const paths={
 logo:'M12 2 1 8l11 6 11-6Z M2 13l10 5 10-5M2 18l10 5 10-5',
 atlas:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 study:'M12 6 Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 lab:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 theme:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 2v20M15 5v14M18 7v10',
 exit:'M14 5h6v14h-6M16 12H3m5-5-5 5 5 5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1',
 fit:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
 play:'M7 4v16l12-8Z',reset:'M4 11a8 8 0 1 1 1 6M4 4v7h7',
 code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
};
export const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
export const colors=['#70e3cb','#9bbaff','#f9bd84','#7ed3fb','#c6a3ff','#ff9984','#9ea1ff','#c1de82','#f0a6d0'];
const marks=['>_','{ }','⌘','[ ]','▦','◒','Σ','∿','⑂'];
// Each plate represents a group of lessons. The height is bounded for legibility.
export function tile(index,layers,mark=marks[index]){
 const color=colors[index],shape='M-48 0 -4 -23 Q0 -25 4 -23 L48 0 4 23 Q0 25 -4 23Z';
 return `<svg class="tile" viewBox="-58 -30 116 90" aria-hidden="true" color="${color}">
 <ellipse cx="0" cy="${layers*5+15}" rx="45" ry="13" fill="#02070f" opacity=".3"/>
 ${Array.from({length:layers},(_,j)=>{
 const top=j===layers-1;
 return `<g transform="translate(0 ${(layers-j-1)*5})">
 <path d="M-48 0v5L0 30 48 5V0" fill="currentColor"/>
 <path d="M-48 0v5L0 30V24Z" opacity=".32"/><path d="M48 0v5L0 30V24Z" opacity=".58"/>
 <path d="${shape}" fill="currentColor" stroke="${top?'#ffffff':'#101e2b'}" stroke-opacity=".65"/>
 ${top?'':'<path d="'+shape+'" opacity=".35"/>'}</g>`;
 }).join('')}
 <path d="${shape}" transform="scale(.84)" stroke="#182b42" stroke-opacity=".35" fill="none"/>
 <text transform="matrix(1 .49 -1 .49 0 4)" fill="#122334" text-anchor="middle" font-family="Consolas,monospace" font-weight="bold" font-size="20">${esc(mark)}</text></svg>`;
}

// A captured pointer moves only the active viewport. Dispose queued work on navigation.
export function drag(surface,signal,move){
 let start,raf,suppress=false;
 const stop=()=>{start=null;cancelAnimationFrame(raf);raf=0};
 surface.addEventListener('dragstart',e=>e.preventDefault(),{signal});
 surface.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button:not(.node),a,input,select'))return;
  start={x:e.clientX,y:e.clientY};suppress=false;
 },{signal});
 surface.addEventListener('pointermove',e=>{
  if(!start||!(e.buttons&1))return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(!suppress&&Math.hypot(dx,dy)<4)return;
  surface.setPointerCapture(e.pointerId);suppress=true;
  if(raf)return;
  raf=requestAnimationFrame(()=>{raf=0;if(start){move(dx,dy);start={x:e.clientX,y:e.clientY}}});
 },{signal});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,stop,{signal});
 surface.addEventListener('click',e=>{if(suppress&&e.detail){e.stopPropagation();suppress=false}},{signal,capture:true});
 signal.addEventListener('abort',()=>cancelAnimationFrame(raf),{once:true});
}
export const pick=(key,description,body)=>`<g tabindex="0" role="button" data-pick="${key}" aria-label="${esc(description)}"><title>${esc(description)}</title>${body}</g>`;
export function scene(label,body){
 return `<svg viewBox="0 0 600 380" role="group" aria-label="${esc(label)}" class="scene">
 <defs><linearGradient id="face" x2="0" y2="1"><stop stop-color="white" stop-opacity=".16"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs>
 ${body}</svg>`;
}

// Orthographic camera. Rotate world coordinates around Z, tilt and sort far to near.
// Height encodes the exact visit ordinal.
export function lattice(frames,yaw,pitch,selected){
 const c=Math.cos(yaw),s=Math.sin(yaw),t=Math.sin(pitch),u=Math.cos(pitch);
 const project=([x,y,z])=>[300+71*(x*c-y*s),212+71*((x*s+y*c)*t-z*u)];
 const face=(points,fill)=>`<polygon points="${points.map(p=>project(p).join(',')).join(' ')}" fill="${fill}" stroke-linejoin="round" stroke="var(--surface)" stroke-width="1.3"/>`;
 const cells=[];
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  const x=col-1.5,y=row-1,f=frames.find(f=>f.row===row&&f.col===col);
  const key=row+'-'+col,active=f&&f===frames.at(-1),h=f&&!f.skipped?f.count*.12:.04;
  const corners=[[-.46,-.46],[.46,-.46],[.46,.46],[-.46,.46]].map(([a,b])=>[x+a,y+b,h]);
  const roof=active||selected===key?'#ffc180':f?.skipped?'#dc8e92':f?'#73dfc8':'#536981';
  const sides=corners.map((a,i)=>{
   const b=corners[(i+1)%4];
   if((a[0]+b[0]-2*x)*s+(a[1]+b[1]-2*y)*c<0)return '';
   return face([a,b,[b[0],b[1],0],[a[0],a[1],0]],active?'#be7a42':i%2?'#226e72':'#399a93');
  }).join('');
  const [tx,ty]=project([x,y,h]);
  const desc=`Row ${row}, column ${col} · ${f?(f.skipped?'continue skipped the increment':'visit '+f.count):'not yet processed'}`;
  cells.push({depth:x*s+y*c,body:pick(key,desc,sides+face(corners,roof)+`<text x="${tx}" y="${ty+5}" text-anchor="middle" fill="${f||selected===key?'#132335':'white'}">${f?.skipped?'×':f?.count??'·'}</text>`)});
 }
 const axis=(p,title)=>{const [x,y]=project(p);return `<text class="dim" x="${x}" y="${y+5}" text-anchor="middle">${title}</text>`};
 return scene('Column, row and visit order',cells.sort((a,b)=>a.depth-b.depth).map(c=>c.body).join('')+
 [0,1,2,3].map(i=>axis([i-1.5,c>=0?1.79:-1.79,0],'c'+i)).join('')+
 [0,1,2].map(i=>axis([s>=0?2.3:-2.3,i-1,0],'r'+i)).join(''));
}
