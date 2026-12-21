import {existsSync as canonicalExists} from 'node:fs';
if(canonicalExists(new URL('../content/lesson-manifest.json',import.meta.url)))throw Error('This historical rebuilder is retired for canonical content. Edit lesson-manifest.json and experiences, then run build-catalogue.mjs.');
// Authored concept-specific teaching data. Run only when intentionally rebuilding this batch.
import {readFileSync,writeFileSync} from 'node:fs';
import {foundationA} from './foundation-a.mjs';
import {foundationB} from './foundation-b.mjs';
import {foundationC} from './foundation-c.mjs';
const base=new URL('../content/',import.meta.url),lessons=JSON.parse(readFileSync(new URL('lessons.json',base)));
for(const spec of [...foundationA,...foundationB,...foundationC]){
 const l=lessons.find(x=>x.id===spec.id),old=l.exercise;
 const task={goal:spec.goal,known:spec.known,before:spec.before,plan:spec.plan,starter:old.starter,solution:old.solution,tests:old.tests+'\n'+(spec.extraTests||''),checks:spec.checks,hints:[{title:'Conceptual',text:spec.hints[0]},{title:'Direction',text:spec.hints[1]},{title:'Pseudocode',code:spec.plan.join('\n')},{title:'Partial code',code:spec.hints[2]},{title:'Full guided explanation',text:spec.hints[3]}]};
 const advanced={...spec.advanced,known:spec.known,hints:[{title:'Conceptual',text:spec.advanced.hints[0]},{title:'Direction',text:spec.advanced.hints[1]},{title:'Pseudocode',code:spec.advanced.plan.join('\n')},{title:'Partial code',code:spec.advanced.hints[2]},{title:'Full guided explanation',text:spec.advanced.hints[3]}]};
 const steps=spec.steps.map(([title,syntax,state,returned,misunderstanding])=>({title,syntax,state,returned,misunderstanding}));
 const e={schemaVersion:2,contentVersion:1,lessonId:l.id,simple:spec.simple,why:spec.why,takeaway:spec.takeaway,objectives:l.objectives,mentalModel:spec.mentalModel,vocabulary:spec.vocabulary,mistakes:spec.mistakes.map(([belief,correction])=>({belief,correction})),depth:spec.depth,
 worked:{filename:l.id+'.py',code:spec.code,output:spec.output,tests:spec.workedTests,steps,notice:spec.notice,visual:{type:spec.visualType||'trace',title:spec.visualTitle,frames:spec.frames||steps.map(s=>s.state),caption:spec.visualCaption}},prediction:{format:'text',...spec.prediction},implementation:task,advanced,experiments:spec.experiments,debug:spec.debug,reflection:spec.reflection,reflectionChecks:spec.reflectionChecks,connections:spec.connections,checkpoint:spec.checkpoint||l.quiz,relatedLesson:spec.relatedLesson,sources:spec.sources,review:spec.review,attribution:'Original teaching content and diagrams; executable examples verified with the bundled Python/NumPy runtime.'};
 writeFileSync(new URL('experiences/'+l.id+'.json',base),JSON.stringify(e,null,2)+'\n');
 // Preserve lesson IDs and legacy draft function signatures. Keep search/review metadata in the catalogue.
 l.version=2;l.minutes=spec.minutes||40;l.review=spec.review;l.exercise={...old,prompt:task.goal,tests:task.tests,hints:task.hints.map(h=>h.text||h.code)};
}
writeFileSync(new URL('lessons.json',base),JSON.stringify(lessons,null,2)+'\n');

const {applyVisuals}=await import('./upgrade-visuals.mjs');applyVisuals();
