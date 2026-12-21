import {readFile} from 'node:fs/promises';import {resolve} from 'node:path';
import {normalizeLesson,validateExperience} from '../public/lesson-content.mjs';import {contractForExperience} from '../public/competencies.mjs';
/** One logical Lesson definition: authored metadata + authored teaching experience. */
export async function loadDefinitions(root){
 const manifest=JSON.parse(await readFile(resolve(root,'content/lesson-manifest.json'),'utf8'));
 if(manifest.schemaVersion!==1||!Array.isArray(manifest.lessons))throw Error('Unsupported lesson manifest schema');
 const ids=new Set(),definitions=[];
 for(const metadata of manifest.lessons){
  if(!/^[a-z0-9-]+$/.test(metadata.id)||ids.has(metadata.id))throw Error('Invalid or duplicate lesson ID');ids.add(metadata.id);
  for(const key of ['title','module'])if(typeof metadata[key]!=='string'||!metadata[key].trim())throw Error('Missing lesson metadata '+key);
  if(!Array.isArray(metadata.prerequisites)||metadata.prerequisites.some(x=>typeof x!=='string'))throw Error('Invalid prerequisites');
  if(!Number.isInteger(metadata.difficulty)||metadata.difficulty<1||metadata.difficulty>3)throw Error('Invalid lesson difficulty');
  const experience=JSON.parse(await readFile(resolve(root,'content/experiences',metadata.id+'.json'),'utf8'));validateExperience(experience,metadata.id);
  definitions.push({metadata,experience,lesson:normalizeLesson(metadata,experience),contract:contractForExperience(experience)});
 }
 const byId=new Map(definitions.map(d=>[d.metadata.id,d]));
 for(const {metadata:m} of definitions){
  for(const id of m.prerequisites)if(!ids.has(id))throw Error('Unknown prerequisite '+id);
  if(m.recommendedPrevious!==undefined&&m.recommendedPrevious!==null&&(!ids.has(m.recommendedPrevious)||m.recommendedPrevious===m.id))throw Error('Invalid recommended previous lesson');
  if(m.competenciesRequired!==undefined){if(!Array.isArray(m.competenciesRequired))throw Error('Invalid required competencies');for(const c of m.competenciesRequired)if(!byId.get(c.lessonId)?.contract.competencies.some(x=>x.id===c.competencyId))throw Error('Unknown prerequisite competency');}
 }
 return definitions;
}
