// Authored map data lives independently of UI and can be regenerated without touching learner data.
import {readFileSync,writeFileSync} from 'node:fs';
import {diagramPhases} from '../public/visual-maps.mjs';
export const visuals={
 functions:{type:'function-flow',data:{name:'total',input:[2,5]},labels:['Save the definition','Preview the computation','Preview the return','Call, compute, return, store','Print the stored answer'],caption:'Dashed call preview explains the body; actual execution starts at line 4.'},
 arrays:{type:'array-grid',data:{values:[[1,2,3],[4,5,6]],selection:[1,2]},labels:['Load NumPy','Create a 2 × 3 array','Count positions along each axis','Count axes and all elements','Select row 1, column 2'],caption:'Two rows × three columns = six elements. Coordinates use zero-based indices.'},
 indexing:{type:'array-view',data:{values:[10,20,30,40],start:1,stop:3,replacement:99},labels:['Load NumPy','Allocate the source array','Create a shared view','Mutate the shared element','Observe the original array'],caption:'b[0] and a[1] address the same element. The dashed enclosure is a window, not a copied buffer.'},
 masks:{type:'boolean-mask',data:{values:[-2,0,3,5],threshold:0},labels:['Load NumPy','Create original values','Compare every value with zero','Gather True positions','Print the mask','Print the filtered array'],caption:'Each decision sits beneath its original value. Only ✓ True values flow into the result.'},
 broadcasting:{type:'broadcasting',data:{values:[[1,2,3],[4,5,6]],offsets:[10,20,30]},labels:['Load NumPy','Create the matrix','Right-align the shapes','Reuse offsets and add','Print the result'],caption:'The missing leading dimension behaves as 1. A dimension of 1 can expand to match 2.'},
 axes:{type:'reduction',data:{values:[[1,10],[3,20]]},labels:['Load NumPy','Create two rows of measurements','Reduce axis 0 into column means','Subtract the means','Print the means','Print centered values'],caption:'The row axis disappears during mean(axis=0). Subtraction broadcasts the means back across rows.'},
 reshape:{type:'reshape-transpose',data:{values:[0,1,2,3,4,5],shape:[2,3],focus:3},labels:['Load NumPy','Create a flat sequence','Arrange into two rows','Swap rows and columns','Print the reshaped array','Print the transpose'],caption:'Reshape retains the flat traversal order. Transpose exchanges coordinates (row, col) → (col, row).'},
 linear:{type:'dot-product',data:{x:[2,3],w:[4,-1]},labels:['Load NumPy','Create feature values','Create weights','Multiply corresponding entries','Sum the products','Print the product vector','Print the scalar score'],caption:'Two multiplications followed by one addition. A scalar has no axes: shape ().'},
 random:{type:'sorting',data:{x:[30,10,20],y:[300,100,200]},labels:['Load NumPy','Create feature values','Pair labels by position','Find the sorting permutation','Print the positions','Reorder x','Reorder y with identical positions'],caption:'Read the “from index” column to follow each record. Paired features and labels must travel together.'}
};
export function applyVisuals(){for(const [id,v] of Object.entries(visuals)){
 const file=new URL('../content/experiences/'+id+'.json',import.meta.url),e=JSON.parse(readFileSync(file));
 e.worked.visual={type:v.type,title:e.worked.visual.title,data:v.data,stages:v.labels.map((label,i)=>({label,phase:diagramPhases[v.type][i]})),caption:v.caption};
 e.contentVersion=Math.max(2,e.contentVersion);writeFileSync(file,JSON.stringify(e,null,2)+'\n');
}}
if(process.argv[1]&&new URL('file:///'+process.argv[1].replaceAll('\\','/')).href===import.meta.url)applyVisuals();
