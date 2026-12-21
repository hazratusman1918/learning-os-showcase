// Three.js handles the world, camera and orthographic projection. SVG keeps the
// labels crisp and lets the same scene work on laptops without a WebGL context.
import {OrthographicCamera, Vector3} from './three/three.core.min.js';
import {esc} from '../immersion/scene.mjs';

const colors={base:'#84aaff',active:'#ffbc74',result:'#55e5cb',warn:'#ff8496',quiet:'#597697'};
const fmt=n=>n.toFixed(2);
const point=([x,y])=>fmt(x)+','+fmt(y);
const path=points=>'M'+points.map(point).join('L');
const names=['base','result','active','warn','quiet'];
const defs=names.map(key=>`<linearGradient id="vl-${key}" x2="0" y2="1"><stop stop-color="${colors[key]}" stop-opacity=".72"/><stop offset="1" stop-color="${colors[key]}" stop-opacity=".24"/></linearGradient>`).join('');
export function project(frame,{yaw=.32,pitch=.48,zoom=1,selected=-1}={}){
 const {nodes,edges=[],kind}=frame;
 const grid=kind==='grid',stack=kind==='stack',refs=kind==='lists';
 // Keep names on a separate plane from the objects they refer to.
 const objects=refs?nodes.filter(([n])=>n.startsWith('List ')).length:0;
 const join=nodes.length===3&&edges.length===2&&edges.every(([,to])=>to===2);
 // Separate the frames in depth as the camera approaches a bird's-eye view.
 const spread=stack?Math.max(0,(pitch-.65)/.88)*2.04:0;
 const camera=new OrthographicCamera(-1,1,1,-1,.1,100);
 camera.position.set(20*Math.sin(yaw)*Math.cos(pitch),20*Math.sin(pitch),20*Math.cos(yaw)*Math.cos(pitch));
 camera.lookAt(0,0,0);
 camera.updateMatrixWorld();
 const raw=(x,y,z)=>{const p=new Vector3(x,y,z).project(camera);return [p.x,-p.y,p.z]};
 const bodies=nodes.map(([name,value,h,tone='base'],i)=>{
  const isObject=i<objects;
  const x=grid?(i%4-1.5)*1.48:stack?0:
   refs?(isObject?i-(objects-1)/2:i-objects-(nodes.length-objects-1)/2)*3.1:
   join?[ -1.65,1.65,0 ][i]:(i-(nodes.length-1)/2)*(kind==='array'?1.9:2.14);
  const z=grid?(Math.floor(i/4)-1)*1.48:stack?-spread*i:
   refs?(isObject?-1.65:1.65):join?(i===2?1.55:-1.55):0;
  const y=stack?i*1.04:0;
  const height=stack?.75:h;
  const dx=grid?.65:stack?2.35:isObject?1.32:kind==='array'?.92:.74,dz=grid?.65:stack?.87:.72;
  const ring=level=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>raw(x+a*dx,y+level,z+b*dz));
  return {i,x,y,z,tone,name,value,top:raw(x,y+height,z),depth:raw(x,y,z)[2],roof:ring(height),floor:ring(0)};
 });
 const bounds=bodies.flatMap(b=>[...b.roof,...b.floor]);
 const limits=i=>[Math.min(...bounds.map(p=>p[i])),Math.max(...bounds.map(p=>p[i]))];
 const [l,r]=limits(0),[a,b]=limits(1);
 const scale=Math.min(93,(stack?420:590)/(r-l), (grid?253:stack?240:196)/(b-a))*zoom;
 const place=([x,y])=>[(stack?473:360)+scale*(x-(l+r)/2),(grid||stack?151:177)+scale*(y-(a+b)/2)];
 const screen=(...p)=>point(place(raw(...p)));
 const floor=Array.from({length:21},(_,i)=>i-10).map(i=>
  'M'+screen(i,-.02,-10)+'L'+screen(i,-.02,10)+'M'+screen(-10,-.02,i)+'L'+screen(10,-.02,i)).join('');
 const face=(pts,fill,opacity=1)=>`<path d="${path(pts)}Z" fill="${fill}" fill-opacity="${opacity}"/>`;
 const ordered=[...bodies].sort((a,b)=>b.depth-a.depth);
 let shapes='',tags='';
 for(const body of ordered){
  const {tone,i,name,value}=body,c=colors[tone]||colors.base;
  const top=body.roof.map(place),bottom=body.floor.map(place);
  const [x,y]=place(body.top);
  const glow=selected===i||tone==='active';
  const outline=selected===i?'#fff':c;
  shapes+=`<g data-body="${i}" stroke="${outline}" stroke-width="${glow?2.1:1}" stroke-linejoin="round"><title>${esc(name)} · ${esc(value)}</title>`;
  if(!stack||!i)shapes+=`<path d="${path(bottom)}Z" transform="translate(1,6)" fill="#050c1b" opacity=".54" stroke="none"/>`;
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   if(top[j][0]<=top[k][0])continue;
   const pts=[top[j],top[k],bottom[k],bottom[j]];
   shapes+=face(pts,'#0d223f')+face(pts,'url(#vl-'+tone+')',j%2?.57:.94);
  }
  shapes+=face(top,'#162b45')+face(top,c,tone==='quiet'?.19:.88);
  const inner=top.map(([u,v])=>[x+.86*(u-x),y+.86*(v-y)]);
  shapes+=`<path d="${path(inner)}Z" stroke="white" stroke-opacity=".32" stroke-width="1" fill="none"/>`;
  if(grid&&tone==='quiet')shapes+=`<text x="${x}" y="${y+5}" font-size="15" stroke="none" fill="#c2d9fb">${Math.floor(i/4)},${i%4}</text>`;
  const text=String(value);
  if(!stack&&tone!=='quiet'){
   const size=Math.min(grid?18:23,Math.max(11,(Math.max(...top.map(p=>p[0]))-Math.min(...top.map(p=>p[0])))*1.22/(text.length||1)));
   shapes+=`<text x="${x}" y="${y+size*.34}" font-size="${size}" stroke="none" fill="#06162b" font-weight="750">${esc(text)}</text>`;
  }
  shapes+='</g>';
 }
 // Screen-space captions stay upright when the view rotates. Sort by projected
 // position so the leader lines do not cross after a half turn.
 if(!grid){
  const order=[...bodies].sort((a,b)=>a.top[0]-b.top[0]);
  for(const body of order){
   const [x,y]=place(body.top),i=body.i,c=colors[body.tone];
   const tx=stack?125:360+(order.indexOf(body)-(order.length-1)/2)*Math.min(182,692/order.length);
   const ty=stack?151+((nodes.length-1)/2-i)*74:27;
   const label=stack?body.name+' · '+body.value:body.name;
   const width=Math.min(stack?226:Math.min(156,680/order.length),Math.max(70,String(label).length*8.6+22));
   const target=stack?place(body.roof.reduce((best,p)=>best[0]<p[0]?best:p)):place(body.roof.reduce((best,p)=>best[1]<p[1]?best:p));
   tags+=`<g data-body="${i}"><path d="M${tx} ${ty} L${point(target)}" stroke="${c}" opacity=".7" stroke-dasharray="3 3"/><circle cx="${target[0]}" cy="${target[1]}" r="3" fill="${c}"/>
    <rect x="${tx-width/2}" y="${ty-15}" width="${width}" height="30" rx="7" fill="#102039" stroke="${c}" stroke-opacity=".56"/>
    <text x="${tx}" y="${ty+5}" fill="${c}" font-size="${Math.min(16,(width-12)*1.6/label.length)}" font-weight="600">${esc(label)}</text></g>`;
  }
 }
 const connections=edges.map(([from,to])=>{
  const [x,y]=place(bodies[from].top),[u,v]=place(bodies[to].top);
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
  if(d<58)return '';
  const shift=Math.min(.39,scale*.78/d);
  const lift=Math.min(68,d*.16);
  return `<path d="M${x+dx*shift} ${y+dy*shift} Q${(x+u)/2} ${(y+v)/2-lift} ${u-dx*shift} ${v-dy*shift}" fill="none" stroke="#eef9ff" stroke-width="2.5" marker-end="url(#vl-arrow)"/>`;
 }).join('');
 return `<svg viewBox="0 0 720 306" aria-hidden="true" text-anchor="middle" font-family="Consolas, monospace"><defs>${defs}<marker id="vl-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#eef9ff"/></marker></defs>
 <path d="${floor}" fill="none" stroke="#82b8ed" stroke-opacity=".15"/>${shapes}${connections}${tags}</svg>`;
}
