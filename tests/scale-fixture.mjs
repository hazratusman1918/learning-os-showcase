import {defaultCompetencies} from '../public/competencies.mjs';
import {emptyState,DAY} from '../public/engine.mjs';
/** Synthetic content exists only in tests, never in the authored catalogue. */
export function scaleFixture(template,count=500){
 const lessons=[],tasks=[],state=emptyState(),now=Date.now(),modules=[];
 for(let i=0;i<Math.ceil(count/10);i++)modules.push({id:'scale-module-'+i,title:'Synthetic module '+i,outcome:'Synthetic scale qualification',topics:['arrays','shape','mask'],prerequisites:[],status:'available'});
 for(let i=0;i<count;i++){
  const id='scale-'+i,l=structuredClone(template);Object.assign(l,{id,title:'Synthetic lesson '+i,module:modules[Math.floor(i/10)].id,prerequisites:[],version:1,contract:{schemaVersion:1,contentVersion:1,competencies:defaultCompetencies(id)}});lessons.push(l);
  for(let j=0;j<20;j++)tasks.push({id:id+':task-'+j,lessonId:id,kind:['prediction','implementation','debugging','explanation'][j%4]});
  for(let j=0;j<10;j++)state.notes[id+'-note-'+j]='Synthetic note about shape, masks and arrays. '.repeat(5);
  for(let j=0;j<100;j++){const kind=['prediction','quiz','code','debug','explanation','review'][j%6];state.evidence.push({eventId:id+'-event-'+j,lesson:id,kind,score:1,hints:0,at:now-(100-j)*DAY,contentVersion:1,taskId:id+':'+({code:'implementation',review:'retrieval'}[kind]||kind),competencyId:({code:'implementation',debug:'debugging',review:'retention'}[kind]||kind),assistance:kind==='explanation'?'self-review':'none',assessment:kind==='explanation'?'self-review':'deterministic'});}
  state.reviews[id]={due:now-DAY,interval:5,ease:2.3,repetitions:100};
 }
 state.lastLesson=lessons[0].id;return {lessons,tasks,state,curriculum:{modules,projects:[]}};
}
