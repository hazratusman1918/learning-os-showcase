/** Bounded educational checks: no eval, executable expressions or general CAS claims. */
import {labControls} from './studio-labs.mjs';
import {validateChart} from './data-charts.mjs';
import {validateMechanism} from './mechanism-diagrams.mjs';
import {validateDataFrameMap} from './dataframe-maps.mjs';
export const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function numericAnswer(raw){
 const s=String(raw).trim();if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?:\s*\/\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/i.test(s))return NaN;
 const [a,b]=s.split('/').map(Number);return b===undefined?a:b===0?NaN:a/b;
}
export function checkProblem(p,answer,reason){
 const ok=p.answer.type==='number'?Number.isFinite(numericAnswer(answer))&&Math.abs(numericAnswer(answer)-p.answer.value)<=(p.answer.tolerance??1e-8):p.answer.values.includes(String(answer).trim().toLowerCase().replace(/\s+/g,''));
 return ok&&String(reason)===String(p.correct);
}
export function validateStudio(e){
 const s=e.studio,nonempty=x=>typeof x==='string'&&x.trim();
 if(!['math','investigation'].includes(s?.kind)||!nonempty(e.why)||!nonempty(e.mentalModel)||e.simple?.length<2||!e.competencies?.length)throw Error('Invalid studio explanation/contract');
 if(!s.worked?.length||s.worked.some(x=>!nonempty(x.title)||!nonempty(x.text)))throw Error('Invalid worked derivation');
 if(s.dataReading){const d=s.dataReading;
  if(!Array.isArray(d.story)||d.story.length!==6||d.story.some(x=>!nonempty(x)))throw Error('Invalid data story');
  for(const k of ['tableMeaning','prediction','experiment','observation','meaning'])if(!nonempty(d[k]))throw Error('Invalid data experiment '+k);
  validateDataFrameMap({frames:[{operation:'Inspect',returned:'Teaching table',modified:false,tables:[d.table]}]},1);
  if(!Array.isArray(d.charts)||!Array.isArray(d.diagrams)||!d.charts.length&&!d.diagrams.length)throw Error('Missing data experiment representation');
  d.charts.forEach(validateChart);d.diagrams.forEach(v=>validateMechanism(v,1));
  if(!Array.isArray(d.deeper)||d.deeper.some(x=>!nonempty(x)))throw Error('Invalid data optional details');
 }
 if(s.reading){
  for(const field of ['bridge','read','question','meaning','symbols'])if(!nonempty(s.reading[field]))throw Error('Invalid mathematical reading guide: '+field);
  validateChart(s.reading.chart);
  if(!Array.isArray(s.reading.deeper)||s.reading.deeper.some(x=>!nonempty(x)))throw Error('Invalid mathematical optional depth');
 }
 const slots=['prediction','implementation','advanced','debug','quiz','retrieval'];
 for(const slot of slots){const problems=s.tasks?.[slot];if(!Array.isArray(problems)||!problems.length)throw Error('Missing studio task '+slot);for(const p of problems){if(!nonempty(p.prompt)||!nonempty(p.explanation)||!Array.isArray(p.options)||p.options.length<2||!Number.isInteger(p.correct)||!p.options[p.correct]||!p.hints?.length)throw Error('Invalid studio problem');if(p.answer?.type==='number'){if(!Number.isFinite(p.answer.value)||p.answer.tolerance!==undefined&&(!Number.isFinite(p.answer.tolerance)||p.answer.tolerance<0))throw Error('Invalid numeric answer');}else if(p.answer?.type!=='structural'||!p.answer.values?.length)throw Error('Invalid structural answer');}}
 if(!nonempty(s.reflection)||!s.reflectionChecks?.length)throw Error('Missing reasoning rubric');
 for(const field of ['takeaway','mentalModel'])if(!nonempty(e[field]))throw Error('Missing studio '+field);
 for(const field of ['objectives','vocabulary','mistakes','connections','sources'])if(!Array.isArray(e[field])||!e[field].length)throw Error('Missing studio '+field);
 if(s.lab&&(!labControls[s.lab]||!nonempty(s.labQuestion)))throw Error('Invalid studio laboratory');
 if(s.notation){mathML(s.notation);if(!nonempty(s.notationLabel))throw Error('Missing notation description');}
 for(const mode of ['coding','independentCoding'])if(s[mode]){for(const field of ['goal','starter','solution','tests'])if(!nonempty(s[mode][field]))throw Error('Invalid studio pipeline');if(!s[mode].tests.includes('assert'))throw Error('Missing pipeline checks');}
 return true;
}
/** Small declarative MathML vocabulary. Text is always escaped. */
export function mathML(node){
 if(typeof node==='string'||typeof node==='number')return `<mi>${escape(node)}</mi>`;
 if(!node||!['row','fraction','power','matrix','text','operator','number'].includes(node.type))throw Error('Unknown notation node');
 if(node.type==='matrix')return '<mrow><mo>[</mo><mtable>'+node.rows.map(r=>'<mtr>'+r.map(v=>'<mtd>'+mathML(v)+'</mtd>').join('')+'</mtr>').join('')+'</mtable><mo>]</mo></mrow>';
 const tag={row:'mrow',fraction:'mfrac',power:'msup',text:'mtext',operator:'mo',number:'mn'}[node.type];
 return `<${tag}>${node.children?node.children.map(mathML).join(''):escape(node.value)}</${tag}>`;
}
export function notation(node,label){return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="block" aria-label="${escape(label)}">${mathML(node)}</math>`;}
export function studioContract(id){return [
 {id:'conceptual',title:'Conceptual reasoning',description:'Translate meaning and select a valid justification.',requiredEvidenceKinds:['prediction','quiz'],mappedTasks:[id+':prediction',id+':quiz'],threshold:1,independent:true,target:'prediction-stage'},
 {id:'transfer',title:'Independent solving and transfer',description:'Solve the changed problem with its valid justification without assistance.',requiredEvidenceKinds:['quiz'],mappedTasks:[id+':advanced'],threshold:1,independent:true,target:'implementation'},
 {id:'diagnosis',title:'Error diagnosis',description:'Identify the invalid inference and justify its repair.',requiredEvidenceKinds:['debug'],mappedTasks:[id+':debug'],threshold:1,independent:true,target:'debug-stage'},
 {id:'explanation',title:'Written justification (self-reviewed)',description:'Compare your reasoning with the explicit rubric; prose is not automatically graded.',requiredEvidenceKinds:['explanation'],mappedTasks:[id+':explanation'],threshold:1,assessments:['self-review'],target:'reflection'},
 {id:'retention',title:'Mixed delayed retrieval',description:'Choose and apply a method in a changed setting at least 24 hours after demonstration.',requiredEvidenceKinds:['review'],mappedTasks:[id+':retrieval'],threshold:1,independent:true,delayedHours:24,target:'review'}
 ];}
