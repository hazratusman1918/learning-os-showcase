import {loadDefinitions} from './lesson-definitions.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {normalizeLesson} from '../public/lesson-content.mjs';
import {contractForExperience} from '../public/competencies.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export function compactSearchText(text){return [...new Set(text.toLocaleLowerCase().match(/[\p{L}\p{N}_]+/gu)||[])].join(' ');}
export async function generateCatalogue(projectRoot=root){
 const read=async p=>JSON.parse(await readFile(resolve(projectRoot,p),'utf8'));
 const definitions=await loadDefinitions(projectRoot),curriculum=await read('content/curriculum.json'),catalogue=[],search=[];
 for(const {metadata:l,experience:e,lesson:n} of definitions){
  catalogue.push({id:l.id,title:l.title,module:l.module,prerequisites:l.prerequisites,difficulty:l.difficulty,minutes:l.minutes,version:e.contentVersion,objectives:e.objectives,review:e.review,sections:n.sections.slice(0,3).map(s=>({stage:s.stage,text:s.text})),contract:contractForExperience(e),experience:{...(e.input?{input:{value:e.input.value}}:{}),takeaway:e.takeaway,vocabulary:e.vocabulary,worked:{steps:(e.investigation?Object.values(e.investigation.stages):(e.studio?.worked||e.worked.steps)).map(s=>({title:s.title}))},assessment:!!e.assessment,...(e.investigation?{investigation:{kind:e.investigation.kind}}:{}),...(e.studio?{studio:{kind:e.studio.kind}}:{}),advanced:{goal:e.investigation?e.investigation.coding.independent.goal:e.studio?e.studio.tasks.advanced[0].prompt:e.advanced.goal,tests:e.investigation?"":e.studio?"":e.advanced.tests}}});
  search.push({type:'Lesson',id:l.id,title:l.title,location:l.module,text:e.takeaway,haystack:compactSearchText(l.title+' '+l.module+' '+JSON.stringify(e))});
 }
 for(const p of curriculum.projects)search.push({type:'Project',id:p.id,title:p.title,location:p.level,text:p.description||p.title,haystack:compactSearchText(JSON.stringify(p))});
 return {'lessons.json':definitions.map(({lesson})=>{const {experience,...compatibility}=lesson;return compatibility;}),'catalogue.json':catalogue,'search-index.json':search};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const outputs=await generateCatalogue();for(const [name,data] of Object.entries(outputs)){const path=resolve(root,'content',name),text=JSON.stringify(data)+'\n';if(process.argv.includes('--check')){if(await readFile(path,'utf8').catch(()=>null)!==text)throw Error(name+' is stale; run node scripts/build-catalogue.mjs');}else await writeFile(path,text);console.log(name,Buffer.byteLength(text),'bytes');}
}

