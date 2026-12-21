import {validateWorkshop} from '../public/workshop-model.mjs';
import {readFileSync} from 'node:fs';
import {validateExperience} from '../public/lesson-content.mjs';
export {validateExperience};
const base=new URL('../content/',import.meta.url),lessons=JSON.parse(readFileSync(new URL('lessons.json',base)));
for(const l of lessons){const e=JSON.parse(readFileSync(new URL('experiences/'+l.id+'.json',base)));validateExperience(e,l.id);if(e.relatedLesson&&!lessons.some(x=>x.id===e.relatedLesson))throw Error('Unknown related lesson');}
console.log(`Shared lesson schema validated: ${lessons.length} guided experiences.`);

validateWorkshop(JSON.parse(readFileSync(new URL('../content/workshops/sensor-lab.json',import.meta.url),'utf8')));console.log('Standalone project workshop validated.');
