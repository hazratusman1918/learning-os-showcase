import {normalizeLesson} from './lesson-content.mjs';
import {registerContract} from './competencies.mjs';
import {measure} from './performance.mjs';
export function createContentLoader(lessons,fetcher=fetch){
 const byId=new Map(lessons.map(l=>[l.id,l])),pending=new Map();
 for(const l of lessons)registerContract(l.id,l.contract);
 async function load(id){
  const lesson=byId.get(id);if(!lesson)throw Error('This lesson is unavailable.');if(lesson.loaded)return lesson;if(pending.has(id))return pending.get(id);
  const request=measure('lesson-load',async()=>{const response=await fetcher('/content/experiences/'+encodeURIComponent(id)+'.json');if(!response.ok)throw Error('Lesson content is unavailable. Check the local files and try again.');const experience=await response.json();if(experience.contentVersion!==lesson.version)throw Error('Curriculum metadata is out of date. Run the content catalogue generator and reload.');Object.assign(lesson,normalizeLesson(lesson,experience),{loaded:true});return lesson;});
  pending.set(id,request);try{return await request;}finally{pending.delete(id);}
 }
 return {load};
}
