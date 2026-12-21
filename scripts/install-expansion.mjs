import {readFileSync,writeFileSync} from 'node:fs';
import {developerLessons} from './developer-lessons.mjs';
const base=new URL('../content/',import.meta.url),curriculum=JSON.parse(readFileSync(new URL('curriculum.json',base))),manifest=JSON.parse(readFileSync(new URL('lesson-manifest.json',base)));
let lessons=developerLessons;
if(process.argv.includes('--visual')){const {visualLessons,visualDataset}=await import('./visual-lessons.mjs');lessons=[...lessons,...visualLessons];writeFileSync(new URL('datasets/visual-investigation.csv',base),visualDataset);}
for(const [module,title,prefix] of [['developer','Developer Foundations','dev-'],['visualization','Visual Reasoning','vr-']]){
 const authored=lessons.filter(e=>e.lessonId.startsWith(prefix));if(!authored.length)continue;
 const root=curriculum.modules.find(m=>m.id===module);root.status='available';root.subjectTitle=title;
 let previous=module==='developer'?'functions':'pd-capstone';
 for(const e of authored){
  e.track=module==='developer'?'developer':'visual';
  writeFileSync(new URL('experiences/'+e.lessonId+'.json',base),JSON.stringify(e,null,2)+'\n');
  const entry={id:e.lessonId,title:module==='developer'?e.worked.visual.title.replace(' — concrete state',''):e.title||e.worked.visual.title,module,prerequisites:[previous],difficulty:e.lessonId.endsWith('capstone')?3:2,minutes:e.lessonId.endsWith('capstone')?90:40,concepts:[e.lessonId.slice(prefix.length)],reviewTags:[module,e.lessonId.slice(prefix.length)],attribution:e.attribution,recommendedPrevious:previous,competenciesRequired:[]};
  const index=manifest.lessons.findIndex(l=>l.id===e.lessonId);if(index<0)manifest.lessons.push(entry);else manifest.lessons[index]=entry;
  previous=e.lessonId;
 }
}
// Canonical subject order; existing relative order and existing metadata are preserved.
const order=new Map(curriculum.modules.filter(m=>!m.parent).map((m,i)=>[m.id,i]));
function rootOf(id){let m=curriculum.modules.find(m=>m.id===id);while(m.parent)m=curriculum.modules.find(x=>x.id===m.parent);return m.id;}
const sequence=new Map(lessons.map((e,i)=>[e.lessonId,i]));
manifest.lessons.sort((a,b)=>order.get(rootOf(a.module))-order.get(rootOf(b.module))||(sequence.has(a.id)&&sequence.has(b.id)?sequence.get(a.id)-sequence.get(b.id):0));
writeFileSync(new URL('curriculum.json',base),JSON.stringify(curriculum,null,2)+'\n');writeFileSync(new URL('lesson-manifest.json',base),JSON.stringify(manifest,null,2)+'\n');console.log('Installed',lessons.length,'authored expansion lessons');
