import {esc} from '../immersion/scene.mjs';

const tablesAt=frame=>frame?.[6].tables||[];
const shape=t=>'('+t.shape.join(', ')+(t.kind==='Series'?',':'')+')';
const names=labels=>labels.some(x=>x!=null)?labels.map(x=>x??'—').join(' / '):'';

// A return separates successive calls even if the stack names match.
function changes(frames,i){
 const frame=frames[i],stack=frame[2],tables=tablesAt(frame);
 let prior=[];
 for(let j=i-1;j>=0;j--){
  const f=frames[j];
  if(f[2].length>stack.length)continue;
  if(f[2].length===stack.length&&!['return','unwind'].includes(f[1])&&stack.every((s,k)=>s===f[2][k]))prior=tablesAt(f);
  break;
 }
 const old=new Map(prior.map(t=>[t.name,t]));
 const updated=tables.filter(t=>JSON.stringify(t)!==JSON.stringify(old.get(t.name)));
 const gone=prior.filter(p=>!tables.some(t=>t.name===p.name));
 return {tables,old,updated,gone};
}

export function pandasEvents(frames){
 const events=[];
 frames.forEach((f,i)=>{
  const [line,event,stack,,out,detail]=f;
  const {updated,gone}=changes(frames,i);
  const messages=[...updated.map(t=>t.name+' '+shape(t)),...gone.map(t=>t.name+' left view')];
  if(event!=='line')messages.unshift(event==='exception'?detail:event);
  else if(i&&frames[i-1][2].length<stack.length)messages.unshift('call '+stack.at(-1));
  if(i&&frames[i-1][4]!==out)messages.push('output');
  if(messages.length)events.push({index:i,label:(i+1)+' · L'+line+' · '+messages.join(', ').slice(0,80)});
 });
 return events;
}

export function pandasScene(spec,frames,i,pick,source,position){
 const [,event,stack,,,detail,meta]=frames[i];
 const error=event==='exception'?detail+' was raised. Look at the highlighted line and Run details.':
  event==='unwind'?'An exception is leaving this scope. See Run details.':'';
 const {tables,old,updated}=changes(frames,i);
 // A final print should keep the most recently updated table in view.
 const recent=!updated.length&&event==='end'&&i>0?changes(frames,i-1).updated.at(-1)?.name:null;
 const table=tables.find(t=>t.name===(pick??recent))||updated.at(-1)||tables.at(-1);
 if(!table){
  const scope=stack.at(-1)==='<module>'?'the program':stack.at(-1);
  return {choices:[],heading:meta.tablesPartial?'Table preview unavailable':'No visible DataFrame or Series in '+scope,
   description:meta.tablesPartial?'Use Memory or print the table to inspect unsupported types.':'Assign a table to a local name. If you defined a function, add a call below it.',
   note:error||'Step forward to see what the highlighted line does. Memory shows the other local variables.'};
 }
 const before=old.get(table.name);
 // Compare positions. Sorting, duplicate labels and joins can all change
 // which record appears at a position. Never infer row lineage from it.
 const cells=table.grid.flatMap((row,r)=>row.map((value,c)=>{
  const missing=table.missing[r][c],was=before?.grid[r]?.[c];
  const changed=!!before&&(was!==value||before.missing[r]?.[c]!==missing||
   table.index[r]!==before.index[r]||table.columns[c]!==before.columns[c]||table.dtypes[c]!==before.dtypes[c]);
  const cell={r,c,value,missing,changed,label:r+','+c};
  const series=table.kind==='Series';
  cell.option='iloc['+(series?r:r+', '+c)+'] = '+value+(missing?' (missing)':'');
  cell.title=table.name+'.'+cell.option+' · row '+table.index[r]+(series?' · name ':' · column ')+table.columns[c]+' · '+table.dtypes[c];
  if(changed)cell.title+=was===undefined?' · new position':' · changed from '+was+' at row '+before.index[r]+', '+before.columns[c]+' ('+before.dtypes[c]+')';
  return cell;
 }));
 const selected=cells.find(x=>x.label===position)||cells.find(x=>x.changed)||cells[0];
 const aliases=table.ref==null?[]:tables.filter(t=>t!==table&&t.ref===table.ref).map(t=>t.name);
 const dims=before&&shape(before)!==shape(table)?shape(before)+' → '+shape(table):shape(table);
 const heading=[table.name,table.kind+' '+dims,aliases.length?'Same object as '+aliases.join(', '):'',
  table.clipped?'Partial preview '+table.index.length+' × '+table.columns.length:''].filter(Boolean).join(' · ');
 const description=selected?.title||'Empty '+table.kind+' · no cells to select';
 const note=error||(source===spec.code?spec.hint:'Select a cell to inspect its position and labels. Compare the same position across steps, especially after sorting or filtering.');
 return {table,cells,selected,key:table.name,choices:tables.map(t=>t.name),heading,description,note};
}

function markup(t,model){
 const axis=names(t.indexNames)||'index',columns=names(t.columnNames);
 const selected=model?.selected;
 const head=t.columns.map((label,c)=>'<th scope="col" class="'+(selected?.c===c?'pd-axis':'')+'">'+esc(label)+'<small>'+esc(t.dtypes[c])+'</small></th>').join('');
 const body=t.index.map((label,r)=>{
  const row=t.grid[r].map((value,c)=>{
   if(!model)return '<td>'+esc(value)+(t.missing[r][c]?' (missing)':'')+'</td>';
   const cell=model.cells[r*t.columns.length+c],active=selected===cell;
   return '<td><button type="button" data-pd-cell="'+cell.label+'" tabindex="'+(active?0:-1)+'" aria-pressed="'+active+
    '" title="'+esc(cell.title)+'" aria-label="'+esc(cell.title)+'" class="'+(cell.changed?'pd-changed ':'')+(cell.missing?'pd-missing':'')+'">'+
    esc(value)+(cell.missing?' <small>missing</small>':'')+'</button></td>';
  }).join('');
  return '<tr><th scope="row" class="'+(selected?.r===r?'pd-axis':'')+'">'+esc(label)+'</th>'+row+'</tr>';
 }).join('');
 return '<table class="pd-table" aria-label="'+esc(t.name+' '+t.kind+' '+shape(t))+'"><thead><tr><th scope="col">'+
  (columns?'<small>columns '+esc(columns)+'</small>':'')+esc(axis)+'</th>'+head+'</tr></thead><tbody>'+body+'</tbody></table>';
}

export function pandasText(frame){
 return tablesAt(frame).map(t=>'<strong>'+esc(t.name+' · '+t.kind+' '+shape(t))+(t.clipped?' · partial preview':'')+'</strong>'+markup(t)).join('');
}

export function pandasView(model){
 if(!model.table)return '<div class="pd-empty">Waiting for a table</div>';
 return '<div class="pd-plane">'+markup(model.table,model)+'</div>';
}
