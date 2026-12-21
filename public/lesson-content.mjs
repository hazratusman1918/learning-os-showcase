import {validateVisualReading} from './visual-reading.mjs';
import {validateInvestigation} from './investigation-model.mjs';
import {validateFoundationPrimer} from './foundation-primer.mjs';
import {validateWorkshop} from './workshop-model.mjs';
import {validateStudio} from './studio-model.mjs';
import {contractForExperience,registerContract} from './competencies.mjs';
import {validateDataFrameMap} from './dataframe-maps.mjs';
import {diagramTypes,validateDiagram} from './visual-maps.mjs';
import {validateChart,validateLab} from './data-charts.mjs';
/** Shared content contract. Lessons contain data, never raw HTML or executable JavaScript. */
export const EXPERIENCE_VERSION=2;
const fail=message=>{throw Error(message);};
const text=(v,name)=>typeof v==='string'&&v.trim().length>0||fail(`Missing text: ${name}`);
const list=(v,name)=>Array.isArray(v)&&v.length>0||fail(`Missing list: ${name}`);
export function validateVisual(v,steps){
 if(v?.type==='data-chart'){validateChart(v);return;}
 if(v?.type==='dataframe'){text(v.title,'visual title');validateDataFrameMap(v,steps);return;}
 if(v&&diagramTypes.includes(v.type)){text(v.title,'visual title');validateDiagram(v,steps);return;}
 if(!v||!['references','trace','equation','table','flow'].includes(v.type))fail('Unknown visual type');
 text(v.title,'visual title');
 if(['trace','equation'].includes(v.type)){list(v.frames,'visual frames');if(v.frames.length!==steps)fail('Visual frames must align with code lines');v.frames.forEach(x=>text(x,'visual frame'));}
 if(v.type==='table'){list(v.headers,'table headers');list(v.rows,'table rows');if(v.rows.some(r=>!Array.isArray(r)||r.length!==v.headers.length))fail('Table row width mismatch');}
 if(v.type==='flow')list(v.nodes,'flow nodes');
}
// The review catalogue is usable before a full experience has been loaded.
// Reject a missing changed task even when the compact record has no trace metadata.
const transferVersions=new Map([
 ["py-first-program", 6],
 ["py-numbers-calculations", 3],
 ["py-number-operators", 3],
 ["py-text-strings", 3],
 ["py-variables", 3],
 ["py-ask-user", 3],
 ["py-convert-input", 3],
 ["py-first-mini-program", 3],
 ["objects", 3],
 ["functions", 3],
 ["py-comparisons", 3],
 ["py-boolean-logic", 3],
 ["py-if-else", 3],
 ["py-elif-decisions", 3],
 ["py-for-loops", 3],
 ["py-while-loops", 3],
 ["py-decisions-and-loops", 3],
 ["py-lists-indexing", 3],
 ["py-list-traversal", 3],
 ["py-list-slices-methods", 3],
 ["py-tuples-unpacking", 3],
 ["py-dictionaries-keys", 3],
 ["py-dictionary-iteration", 3],
 ["py-sets-membership", 3],
 ["py-set-operations", 3],
 ["py-copying-aliases", 3],
 ["py-comprehensions", 3],
 ["py-collections-capstone", 3],
 ["py-function-definition-call", 3],
 ["py-function-parameters", 3],
 ["py-default-arguments", 3],
 ["py-return-values", 3],
 ["py-function-scope", 3],
 ["py-function-builtins", 3],
 ["py-function-decomposition", 3],
 ["py-lambdas-key", 3],
 ["py-functions-capstone", 3],
 ["py-paths-pathlib", 2],
 ["py-text-files", 2],
 ["py-csv-files", 2],
 ["py-json-files", 2],
 ["py-exceptions-tracebacks", 2],
 ["py-exception-handling", 2],
 ["py-regular-expressions", 2],
 ["py-files-capstone", 2],
 ["py-imports-basics", 2],
 ["py-standard-library", 2],
 ["py-own-modules", 2],
 ["py-packages", 2],
 ["py-main-guard", 2],
 ["py-virtual-environments", 2],
 ["py-pip-pypi", 2],
 ["py-pyproject-toml", 2],
 ["py-tooling-choices", 2],
 ["py-package-capstone", 2],
 ["py-classes-objects", 2],
 ["py-object-composition", 2],
 ["py-inheritance-basics", 2],
 ["py-method-overriding", 2],
 ["py-dataclasses", 2],
 ["py-special-methods-protocols", 2],
 ["py-iterators-next", 2],
 ["py-custom-iterators", 2],
 ["py-generators-yield", 2],
 ["py-generator-expressions", 2],
 ["py-closures-nonlocal", 2],
 ["py-decorators", 2],
 ["py-lazy-pipeline-capstone", 2],
 ["py-complexity-intuition", 2],
 ["py-arrays-dynamic-lists", 2],
 ["py-linked-lists", 2],
 ["py-hash-tables", 2],
 ["py-stacks", 2],
 ["py-queues-deques", 2],
 ["py-heaps-priority-queues", 2],
 ["py-trees-traversal", 2],
 ["py-recursion", 2],
 ["py-search-sort-capstone", 2],
 ["py-structures-capstone", 2],
 ["py-testing-unittest", 2],
 ["py-pytest-doctest", 2],
 ["py-typing-validation", 2],
 ["py-format-lint-docs", 2],
 ["py-quality-capstone", 2],
 ["py-profile-performance", 2],
 ["py-gil-concurrency", 2],
 ["py-async-programming", 2],
 ["py-concurrency-capstone", 2],
 ["py-reproducible-pipelines", 2],
 ["py-python-config", 2],
 ["py-numpy-handoff", 2],
 ["py-api-framework-choices", 2],
 ["py-packaging-release", 2],
 ["py-python-engineering-capstone", 2]
]);
export function codingReviewTask(id,version,review,advanced,input){
 const required=transferVersions.has(id) && version>=transferVersions.get(id);
 if(required || review?.transfer!==undefined){
  if(review?.kind!=='explain')fail('Invalid review mode for transfer practice');
  text(review.transfer?.goal,'transfer goal');
  text(review.transfer?.tests,'transfer tests');
  const {sample}=review.transfer;
  if(sample!==undefined && (!input || typeof sample!=='string' || sample.length>200))fail('Invalid transfer sample');
  if(id==='py-convert-input' && required && (typeof input?.value!=='string' || sample===undefined))fail('Missing transfer input');
  return review.transfer;
 }
 return review?.kind==='code'?review:advanced;
}
export function validateExperience(e,expectedId){
 if(e.schemaVersion!==EXPERIENCE_VERSION)fail('Unsupported lesson content schema');
 if(!/^[a-z0-9-]+$/.test(e.lessonId)||expectedId&&e.lessonId!==expectedId)fail('Lesson ID mismatch');
 if(!Number.isInteger(e.contentVersion)||e.contentVersion<1)fail('Invalid content version');
 if(e.trace!==undefined){
  if(!['bindings','conversion'].includes(e.trace))fail('Unknown worked trace');
  if(!e.review?.transfer)fail('Missing transfer practice');
 }
 codingReviewTask(e.lessonId,e.contentVersion,e.review,e.advanced,e.input);
 if(e.review?.transfer)text(e.debug?.tests,'debug tests');
 if(e.progression!==undefined&&e.progression!=='discover-build')fail('Unknown instructional progression');
 if(e.foundation)validateFoundationPrimer(e.foundation);
 if(e.visualReading)validateVisualReading(e.visualReading);
 if(e.investigation){validateInvestigation(e);contractForExperience(e);return true;}
 if(e.studio){validateStudio(e);contractForExperience(e);return true;}
 for(const k of ['why','takeaway','mentalModel','reflection'])text(e[k],k);
 for(const k of ['simple','objectives','vocabulary','mistakes','experiments','reflectionChecks','connections','sources'])list(e[k],k);
 if(e.simple.length<2||e.mistakes.length<2||e.mistakes.length>5)fail('Insufficient explanation or mistake coverage');
 e.vocabulary.forEach(x=>{if(!Array.isArray(x)||x.length!==2)fail('Vocabulary needs term and definition');x.forEach(v=>text(v,'vocabulary'));});
 e.mistakes.forEach(m=>{text(m.belief,'belief');text(m.correction,'correction');});
 text(e.depth?.detailed,'detailed explanation');text(e.depth?.technical,'technical explanation');
 if(e.assessment){list(e.assessment,'assessment');for(const q of e.assessment){text(q.skill,'skill');text(q.prompt,'prompt');text(q.explanation,'explanation');list(q.options,'options');if(!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)fail('Invalid assessment answer');}}
 const w=e.worked;for(const k of ['filename','code','output','tests'])text(w?.[k],'worked '+k);
 if(w.steps.length!==w.code.split('\n').length)fail('Walkthrough must explain every code line');
 w.steps.forEach(s=>['title','syntax','state','returned','misunderstanding'].forEach(k=>text(s[k],k)));
 if(w.question!==undefined||w.predict!==undefined){text(w.question,'worked question');text(w.predict,'worked prediction');}
 list(w.notice,'notice');validateVisual(w.visual,w.steps.length);
 for(const t of [e.implementation,e.advanced]){
  for(const k of ['goal','starter','solution','tests'])text(t?.[k],k);
  for(const k of ['before','plan','hints','checks'])list(t[k],k);
  if(t.hints.length!==5||!t.tests.includes('assert'))fail('Five hints and executable assertions required');
  t.hints.forEach(h=>{text(h.title,'hint title');text(h.text||h.code,'hint explanation');});
  t.checks.forEach(c=>{text(c.code,'test code');text(c.meaning,'test meaning');});
 }
 list(e.implementation.known,'known concepts');
 for(const q of [e.prediction,e.checkpoint]){text(q?.prompt,'question');list(q.options,'options');if(!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)fail('Question answer index out of range');}
 const p=e.prediction;for(const k of ['code','output','tests'])text(p[k],'prediction '+k);
 if(p.format&&!['text','json-lines'].includes(p.format))fail('Unknown prediction format');
 if(p.feedback.length!==p.options.length)fail('Every mechanism needs feedback');
 e.experiments.forEach(x=>['title','question','code','tests'].forEach(k=>text(x[k],'experiment '+k)));
 for(const k of ['code','starter','observedOutput','prompt','explanation'])text(e.debug?.[k],'debug '+k);
 for(const x of e.extensions||[]){text(x.title,'panel title');text(x.explanation,'panel explanation');validateVisual(x.visual,w.steps.length);if(x.comparison){text(x.comparison.explanation,'comparison explanation');validateChart(x.comparison.visual);}if(x.optional!==undefined&&typeof x.optional!=='boolean')fail('Invalid optional chart flag');}
 for(const k of ['prompt','reference','kind'])text(e.review?.[k],'review '+k);
 if(e.implementation.workshop)validateWorkshop(e.implementation.workshop);
 if(e.chartLab)validateLab(e.chartLab);
 contractForExperience(e);
 return true;
}
export function normalizeLesson(l,e){
 validateExperience(e,l.id);
 registerContract(l.id,contractForExperience(e));
 if(e.investigation)return {...l,version:e.contentVersion,objectives:e.objectives,experience:e,review:e.review,exercise:{prompt:e.investigation.coding.independent.goal,starter:'',solution:'',tests:'',hints:[]},sections:[{stage:'Question',text:e.why},{stage:'Mechanism',text:e.simple.join(' ')},{stage:'Mental model',text:e.mentalModel}]};
 if(e.studio)return {...l,version:e.contentVersion,objectives:e.objectives,experience:e,review:e.review,exercise:{prompt:e.studio.tasks.advanced[0].prompt,starter:'',solution:'',tests:'',hints:[]},sections:[{stage:'Meaning',text:e.simple.join(' ')},{stage:'Why',text:e.why},{stage:'Mental model',text:e.mentalModel}]};
 return {...l,version:e.contentVersion,objectives:e.objectives,experience:e,review:e.review,
  exercise:{id:l.id+'-code',prompt:e.implementation.goal,starter:e.implementation.starter,solution:e.implementation.solution,tests:e.implementation.tests,hints:e.implementation.hints.map(h=>h.text||h.code)},
  quiz:{...e.checkpoint,id:l.id+'-quiz',type:'single'},
  sections:[{stage:'Simple explanation',text:e.simple.join(' ')},{stage:'Why this matters',text:e.why},{stage:'How to think about this',text:e.mentalModel},{stage:'Worked example',text:e.worked.notice.join(' '),code:e.worked.code},{stage:'Depth',text:e.depth.technical}]};
}
