// Measured in diagram units. Distances and surface finishes carry no memory-size semantics.
import {OrthographicCamera,Vector3} from './three/three.core.min.js';
import {esc} from '../immersion/scene.mjs';

const pal={
 base:['#435366','#172434','#09101c'], steel:['#74869b','#41536b','#253348'],
 name:['#57769b','#2c4969','#223448'], active:['#a8f3dc','#53c7b0','#216f67'],
 value:['#e1e8f1','#adc0d4','#647a95'], change:['#ffdb9e','#f4ae5a','#9d582e'],
 error:['#ffb7b4','#f78080','#943949']
};
const defs=Object.entries(pal).map(([id,[a,b,c]])=>
 `<linearGradient id="ex-${id}" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="${a}"/><stop offset=".85" stop-color="${b}"/><stop offset="1" stop-color="${b}"/></linearGradient>
 <linearGradient id="ex-rim-${id}" x2="0" y2="1"><stop stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('');
const points=ps=>ps.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' ');
const trim=(s,n)=>Array.from(String(s)).length>n?Array.from(String(s)).slice(0,n-1).join('')+'…':String(s);
function text(x,y,str,size,color='#e1efff',limit=18){
 return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="600"><title>${esc(str)}</title>${esc(trim(str,limit))}</text>`;
}
export function renderInstrument(model,{yaw=.21,pitch=.59}={}){
 const camera=new OrthographicCamera(-1,1,1,-1,1,5000);
 camera.position.set(1600*Math.sin(yaw)*Math.cos(pitch),1600*Math.sin(pitch),1600*Math.cos(yaw)*Math.cos(pitch));
 camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const at=(x,y,z)=>{const p=new Vector3(x,y,z).project(camera);return [410+p.x,215-p.y,p.z]};
 const poly=(points3,fill,stroke='none',opacity=1)=>`<polygon points="${points(points3)}" fill="${fill}" stroke="${stroke}" opacity="${opacity}" stroke-width=".85" stroke-linejoin="round"/>`;
 const ring=(x,y,z,w,d,r)=>[[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]].map(([u,v])=>at(x+u,y,z+v));
 let world='';
 const edge=(a,b,color,width=1)=>`<polyline points="${points([a,b])}" stroke="${color}" stroke-width="${width}" fill="none"/>`;
 for(let i=-18;i<=18;i++){
  world+=edge(at(-700,-80,i*36),at(700,-80,i*36),'#213041',.8);
  world+=edge(at(i*36,-80,-700),at(i*36,-80,700),'#213041',.8);
 }
 function plate(x,y,z,w,d,h,tone,shadow=true){
  const [light,,dark]=pal[tone];
  const top=ring(x,y,z,w,d,9),rim=ring(x,y-4,z,w+2,d+2,10),foot=ring(x,y-h,z,w+2,d+2,10);
  if(shadow)world+=poly(ring(x+4,y-h-4,z+7,w+3,d+3,10),'#020810','none',.6);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   if(rim[i][0]<=rim[j][0])continue;
   const side=[rim[i],rim[j],foot[j],foot[i]];
   world+=poly(side,'url(#ex-rim-'+tone+')',dark);
   if(i!==4)world+=poly(side,'#060f1c','none',i%2?.14:.34);
   world+=poly([top[i],top[j],rim[j],rim[i]],i===4?light:dark);
  }
  world+=poly(top,'url(#ex-'+tone+')',light);
  return at(x,y,z);
 }
 function screw(x,y,z){
  const [a,b]=at(x,y,z);
  world+=`<ellipse cx="${a}" cy="${b}" rx="5" ry="3.8" fill="#09121f" stroke="#69788a"/><path d="M${a-2} ${b+1}l4 -2" stroke="#9bacbe"/>`;
 }
 if(model.array){
  const {cells,selected,rows,cols}=model.array;
  const step=Math.min(188,680/Math.max(cols,1));
  let labels='';
  if(!cells.length)world+=text(410,215,'Empty array',22);
  for(const cell of cells){
   const x=(cell.c-(cols-1)/2)*step;
   const y=((rows-1)/2-cell.r)*Math.min(132,292/Math.max(rows-1,1))+x*Math.sin(yaw)*Math.tan(pitch)*.84;
   const tone=cell.changed?'change':cell===selected?'active':cell.value==='False'?'name':'value';
   const color=tone==='name'?'#f2f7fc':'#0b2032';
   const [a,b]=plate(x,y,0,step/2-8,rows===4?31:39,14,tone);
   const width=step*Math.cos(yaw)-14;
   labels+='<rect x="'+(a-width/2)+'" y="'+(b-21)+'" width="'+width+'" height="42" rx="7" fill="url(#ex-'+tone+')" stroke="'+(cell===selected?'#96ffe6':'#21354b')+'" stroke-width="'+(cell===selected?3:1)+'"/>';
   labels+=text(a,b-4,cell.label.replaceAll(' ',''),14,color,Math.floor(width/9));
   labels+=text(a,b+15,cell.value,18,color,Math.floor(width/11));
  }
  world+=labels;
 }else if(model.git||model.tiles){
  // Keep labels facing the reader. Only the mechanism rotates.
  const {nodes,edges,tiles,kind}=model.git||model;
  const badge=(x,y,label,tone,limit=12)=>{
   const w=Math.min(limit,Array.from(label).length)*10+24;
   world+='<rect x="'+(x-w/2)+'" y="'+(y-15)+'" width="'+w+'" height="28" rx="5" fill="#0b1826" stroke="'+tone+'"/>';
   world+=text(x,y+5,label,16,tone,limit);
  };
  if(kind==='history'){
   const split=nodes.some(n=>n.lane);
   const columns=new Map(),used=new Set();
   for(const n of nodes){
    let col=Math.max(0,...edges.filter(e=>e[0]===n.id).map(e=>1+columns.get(e[1])));
    while(used.has(col+'-'+n.lane))col++;
    used.add(col+'-'+n.lane);columns.set(n.id,col);
   }
   const span=Math.max(...columns.values());
   const step=Math.min(205,612/Math.max(span,1));
   const coords=new Map(nodes.map(n=>{
    const x=(columns.get(n.id)-span/2)*step;
    // Keep lanes apart at the steepest orbit.
    const y=(split?(n.lane? -91:91):0)+x*Math.sin(yaw)*Math.tan(pitch)*.72;
    return [n.id,[x,y,0]];
   }));
   const loc=id=>at(...coords.get(id));
   for(const [child,parent] of edges){
    const a=loc(child),b=loc(parent);
    const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy);
    const u=dx/dist,v=dy/dist;
    const c=[b[0]-u*46,b[1]-v*46];
    const tone=nodes.find(n=>n.id===child).active?'#8eeddb':'#8caac8';
    world+=edge(a,b,'#091522',10)+edge(a,b,tone,3);
    world+=poly([c,[c[0]-u*13+v*7,c[1]-v*13-u*7],[c[0]-u*13-v*7,c[1]-v*13+u*7]],tone);
   }
   for(const n of nodes){
    const [x,y,z]=coords.get(n.id);
    plate(x,y-9,z,44,32,19,'base');
    const [a,b]=plate(x,y+7,z,39,27,14,n.active?'change':n.head?'active':'value');
    world+=text(a,b+6,n.id,17,'#0c1a28',6);
    if(n.head||n.refs.length)badge(a,b+(n.lane?55:-49),[...(n.head?['HEAD']:[]),...n.refs].join(' · '),n.head?'#86ebd1':'#c6dcfb',Math.min(14,Math.floor(step*Math.cos(yaw)/10)-2));
   }
  }else{
   // Keep three labelled snapshots readable at every camera angle.
   for(const [i,item] of tiles.entries()){
    const y=140-i*140;
    plate(0,y-14,0,271,42,17,'base');
    const [a,b]=plate(-145,y,0,110,37,14,'name');
    const [c,d]=plate(112,y,0,142,37,14,item.tone);
    world+=text(a,b+5,item.caption,17,'#f2f7fc',17);
    world+=text(c,d+6,item.value,19,item.tone==='name'?'#f2f7fc':'#0f2130',19);
   }
  }
 }else if(model.stack){
  let labels='';
  const n=model.stack.length,space=Math.min(78,245/Math.max(n-1,1));
  model.stack.forEach((frame,i)=>{
   const y=(i-(n-1)/2)*space+14,active=i===n-1;
   const [a,b]=plate(0,y,0,237,48,20,active?model.error?'error':'active':'name',!i);
   const wide=Math.min(350,frame.label.length*10+28);
   labels+=`<rect x="${a-wide/2}" y="${b-12}" width="${wide}" height="24" rx="4" fill="${active?'#caf5e8':'#12253a'}" stroke="${active?'#bbead8':'#567997'}"/>`;
   labels+=text(a,b+5,frame.label,16,active?'#0a2025':'#f3f7ff',32);
   screw(-213,y,0);screw(213,y,0);
  });
  world+=labels;
 }else{
  const {names,cells,changed,error}=model;
  const columns=model.columns||(cells.length===1?1:cells.length<=4?2:4);
  const rows=Math.ceil(cells.length/columns),unit=396/columns;
  const height=rows===1?86:140;
  // Independent name terminals feed a single object. Draw the wire on the floor.
  const namesZ=names.map((_,i)=>(i-(names.length-1)/2)*119);
  for(const z of namesZ){
   const a=at(-173,-31,z),b=at(-80,-31,model.pair?z:0);
   const d='M'+points([a])+' C'+points([at(-116,-31,z),at(-148,-31,model.pair?z:0),b]);
   world+=`<path d="${d}" stroke="#05101a" stroke-width="12" fill="none"/><path d="${d}" stroke="#418e86" stroke-width="6" fill="none"/><path d="${d}" stroke="#a6f8e4" stroke-width="2" fill="none"/>`;
  }
  plate(147,-28,0,222,height+9,22,'base');
  plate(147,-16,0,214,height,12,'steel',false);
  plate(147,-14,0,202,height-10,5,'base',false);
  for(const s of [-1,1])for(const t of [-1,1])screw(147+s*205,-15,t*(height-13));
  const caps=cells.map(([key,value],i)=>{
   const x=147+(i%columns-(columns-1)/2)*unit,z=(Math.floor(i/columns)-(rows-1)/2)*119;
   return {key,value,i,x,z,depth:at(x,0,z)[2]};
  }).sort((a,b)=>b.depth-a.depth);
  for(const {key,value,i,x,z} of caps){
   const tone=error?'error':changed.includes(i)?'change':'value';
   const [a,b]=plate(x,11,z,unit/2-7,rows===1?59:51,24,tone);
   if(key!=='')world+=text(a,b-8,key,14,'#293d52',Math.floor(unit/10));
   world+=text(a,b+(key===''?6:14),value,columns===1?21:17,'#0c1a28',Math.floor((unit-17)/(columns===1?13:11)));
  }
  for(const [i,z] of namesZ.entries()){
   plate(-264,-17,z,96,51,23,'base');
   const [a,b]=plate(-264,4,z,90,44,21,i===0||model.pair?'active':'name');
   world+=text(a,b+6,names[i],17,i===0||model.pair?'#102b32':'#f3f9ff',15);
  }
 }
 return `<svg viewBox="0 0 820 430" preserveAspectRatio="xMidYMid meet" font-family="Consolas, monospace" text-anchor="middle" aria-hidden="true"><defs>${defs}</defs>${world}</svg>`;
}
