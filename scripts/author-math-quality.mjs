import {readFile,writeFile} from 'node:fs/promises';
import {content,diagnosis,formulas,labGuides} from './math-quality-content.mjs';
const ids=process.argv.slice(2).length?process.argv.slice(2):Object.keys(content);
for(const short of ids){
 const c=content[short];if(!c)throw Error('No reviewed content for '+short);
 const path=`content/experiences/math-${short}.json`,e=JSON.parse(await readFile(path,'utf8'));
 e.simple=[c.simple[1],c.bridge];e.why=c.simple[0];e.mentalModel=c.meaning;e.takeaway=c.meaning;
 e.objectives=['Explain the idea using the example and its representation.','Justify a calculation, check it, and diagnose an incorrect argument.','Choose and apply a method in a changed problem without step-by-step prompts.'];
 e.studio.reading={bridge:c.bridge,chart:c.chart,read:c.read,question:c.question,meaning:c.meaning,symbols:c.symbols,deeper:c.deeper};
 e.studio.notation={type:'text',value:formulas[short]};e.studio.notationLabel=formulas[short];
 if(short==='derivatives')e.studio.notation={type:'fraction',children:['s(2+h) − s(2)','h']};
 if(short==='conditional')e.studio.notation={type:'row',children:['P(D|+)',{type:'operator',value:'='},{type:'fraction',children:[90,180]}]};
 if(short==='matrices'){e.studio.notation={type:'row',children:['A = ',{type:'matrix',rows:[[1,2],[3,4],[5,6]]}]};e.studio.notationLabel='A has rows one two, three four, and five six';}
 e.studio.tasks.debug[0].prompt=diagnosis[short];
 e.studio.worked=c.worked.map(t=>{const [title,...text]=t.split('|');return {title,text:text.join('|')};});
 // Keep IDs, versions, answers, task indexes, competencies, lab keys and drafts stable.
 e.studio.tasks=Object.fromEntries(['implementation','prediction','advanced','debug','quiz','retrieval'].map(k=>[k,e.studio.tasks[k]]));
 e.vocabulary=[[short.replaceAll('-',' '),c.meaning]];
 if(e.studio.lab){if(!labGuides[short])throw Error('Missing lab guide '+short);e.studio.labQuestion=labGuides[short];}
 for(const [slot,ps] of Object.entries(e.studio.tasks))for(const p of ps){
  p.prompt=p.prompt.replace('is affine','has a constant rate (an affine rule)');
  if(slot==='retrieval'&&p.prompt.startsWith('For the same A,B,'))p.prompt=p.prompt.replace('For the same A,B,','For A=[[2,0],[0,1]] and B=[[1,1],[0,1]],');
  const answer=p.answer.value??p.answer.values[0];
  p.hints=[slot==='retrieval'?'First identify what is being asked and which earlier idea relates to it. The method is intentionally not named in the question.':c.focus,
   'Method cue: '+p.options[p.correct],
   'Work through it: '+p.explanation+' The result to check is '+answer+'. Explain why the operation and the reference quantities fit this question.'];
 }
 await writeFile(path,JSON.stringify(e,null,2)+'\n');
 console.log('Improved',e.lessonId);
}
