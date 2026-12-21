import {readFile,writeFile} from 'node:fs/promises';
import {content,tableMeanings} from './data-quality-content.mjs';
for(const short of process.argv.slice(2).length?process.argv.slice(2):Object.keys(content)){
 const c=content[short];if(!c)throw Error('Missing reviewed content '+short);
 const path=`content/experiences/data-${short}.json`,e=JSON.parse(await readFile(path,'utf8'));
 e.why=c.question;e.simple=[c.intro,c.bridge];e.mentalModel=c.meaning;e.takeaway=c.meaning;
 e.objectives=['Identify the observation, available inputs, outcome and information clock in this example.','Predict a result, inspect the experiment, and explain what the evidence supports.','Diagnose an invalid claim and reason through a changed case independently.'];
 e.studio.dataReading={story:c.story,table:c.table,tableMeaning:tableMeanings[short],prediction:c.prediction,experiment:c.experiment,charts:c.charts||[],diagrams:c.diagrams||[],observation:c.observation,meaning:c.meaning,deeper:c.deeper};
 e.studio.worked=c.worked.map(t=>{const [title,...text]=t.split('|');return {title,text:text.join('|')};});
 e.studio.tasks.debug[0].prompt=c.diagnosis;
 // Existing assessment positions, answers, options and contracts stay stable.
 e.studio.tasks=Object.fromEntries(['implementation','prediction','debug','quiz','advanced','retrieval'].map(k=>[k,e.studio.tasks[k]]));
 if(e.studio.lab){if(!c.lab)throw Error('Missing lab guide '+short);e.studio.labQuestion=c.lab;}
 for(const [slot,ps]of Object.entries(e.studio.tasks))for(const p of ps){
  if(p.prompt==='Their population variance is what?')p.prompt='Predictions 2,4,6 from independent fitted samples: what is their population variance?';
  if(short==='bias-variance'&&slot==='advanced')p.prompt='A new demand experiment gives predictions 1,3,5 from three independently fitted samples at one fixed input. What is their population variance? Explain why shifting all predictions by a constant does not change spread.';
  if(short==='preprocessing'&&slot==='advanced')p.prompt='New measurements: training inputs 2,4; held-out inputs 6,8. An invalid pipeline fits one center using all four. What mean does it obtain? Explain which inputs crossed the boundary.';
  if(p.prompt==='Does equal error rate imply equal uncertainty for A and B? Answer yes or no.')p.prompt='Slice A has 2 errors in 10 cases; B has 20 in 100. Does their equal error rate imply equal uncertainty? Answer yes or no.';
  if(short==='errors'&&slot==='advanced')p.prompt='A new audit finds 1 error in 5 rural cases and 40 in 200 urban cases. Does their equal error rate imply equal uncertainty? Answer yes or no and justify using the sample sizes.';
  if(p.prompt==='Is target encoding computed on the complete dataset safe before splitting? Answer yes or no.')p.prompt='A category is replaced by its average outcome (target encoding), calculated using the complete dataset before splitting. Is that safe? Answer yes or no.';
  p.hints=[slot==='retrieval'?'Identify the decision, available information and requested quantity. Choose the earlier idea that fits this changed case.':c.focus,'Method cue: '+p.options[p.correct],'Reasoning check: '+p.explanation+' Expected answer: '+(p.answer.value??p.answer.values[0])+'. Explain the information boundary or denominator that makes this answer valid.'];
 }
 e.vocabulary=[[e.lessonId.replace('data-','').replaceAll('-',' '),c.meaning]];
 await writeFile(path,JSON.stringify(e,null,2)+'\n');console.log('Improved',e.lessonId);
}
