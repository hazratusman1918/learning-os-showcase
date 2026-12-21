/** Small original binary datasets and transparent, uniform-vote kNN. */
export function knnDataset(mode='guided'){
 const train=mode==='guided'?[
 [2.05,205,1],[1.6,170,0],[2.7,240,0],[1.5,250,0],[2.8,130,0],
 [8.2,206,1],[7.6,208,1],[8.7,290,1],[7.2,360,1],[9.4,750,1],
 [8.4,900,1],[.4,20,0],[9.8,990,1],[5.5,650,1],[6.2,800,1]]:[
 [200,8,1],[180,6.8,0],[240,7,0],[221,1,0],[780,2,1],
 [750,3.2,0],[810,3,0],[801,8.5,0],[20,.2,0],[980,9.8,0],
 [450,4,0],[520,6,0],[400,8.8,0],[600,1,0],[100,3,0]];
 const validation=mode==='guided'?[[2.1,210,0],[2.3,185,0],[1.9,245,0],[8,250,1],[8.9,810,1],[6,740,1]]:
 [[220,8.05,1],[230,8.1,1],[800,2.1,1],[185,6.6,0],[530,6.1,0],[805,8.2,0]];
 return [...train.map(([x,z,y],i)=>({id:'r'+i,x,z,y,split:'train'})),...validation.map(([x,z,y],i)=>({id:'v'+i,x,z,y,split:'validation'}))];
}
export const knnDefaults=(mode='guided')=>({k:3,scaled:true,qx:mode==='guided'?2.1:220,qz:mode==='guided'?210:8.05});
export function validateKNN(p){if(!Number.isInteger(p.k)||p.k<1||p.k>15||typeof p.scaled!=='boolean'||!['qx','qz'].every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=1000))throw Error('Use an integer k from 1 to 15, a scaling choice, and finite query coordinates from 0 to 1000.');return p;}
export function rulers(rows){const train=rows.filter(r=>r.split==='train');if(!train.length)throw Error('Training observations are required.');return ['x','z'].map(f=>{const lo=Math.min(...train.map(r=>r[f])),hi=Math.max(...train.map(r=>r[f]));return {lo,range:hi-lo||1};});}
export const transform=(r,scale,scaled)=>scaled?[(r.x-scale[0].lo)/scale[0].range,(r.z-scale[1].lo)/scale[1].range]:[r.x,r.z];
export const euclidean=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function neighbors(rows,query,k,scaled=true){const train=rows.filter(r=>r.split==='train');if(!Number.isInteger(k)||k<1||k>train.length)throw Error('k must fit the available training set.');const scale=rulers(rows),q=transform(query,scale,scaled);const ranked=train.map((r,index)=>({...r,index,coordinates:transform(r,scale,scaled),distance:euclidean(q,transform(r,scale,scaled))})).sort((a,b)=>a.distance-b.distance||a.index-b.index);const chosen=ranked.slice(0,k),ones=chosen.filter(r=>r.y===1).length;return {ranked,chosen,zeros:k-ones,ones,prediction:Number(ones>k/2),proportion:ones/k,scale,query:q,radius:chosen.at(-1).distance};}
export function knn(rows,p){const predictions=rows.map(r=>({...r,...neighbors(rows,r,p.k,p.scaled)}));const error=split=>{const a=predictions.filter(r=>r.split===split);return a.filter(r=>r.y!==r.prediction).length/a.length;};return {predictions,train:error('train'),validation:error('validation'),query:neighbors(rows,{x:p.qx,z:p.qz},p.k,p.scaled)};}
export function knnAdequate(r,c){const comparisons=c.history.map(h=>h.settings);return r.validation<=1/6&&new Set(comparisons.map(p=>p.k)).size>=2&&new Set(comparisons.map(p=>p.scaled)).size===2;}
export function decisionCells(rows,p,limit,steps=24){const width=limit/steps,cells=[];for(let j=0;j<steps;j++)for(let i=0;i<steps;i++){const x=(i+.5)*width,z=(j+.5)*width,scale=rulers(rows),query=p.scaled?{x:x*scale[0].range+scale[0].lo,z:z*scale[1].range+scale[1].lo}:{x,z};cells.push({x:i*width,y:j*width,width,height:width,category:neighbors(rows,query,p.k,p.scaled).prediction});}return cells;}
