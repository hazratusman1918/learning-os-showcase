/** Extension contract: implement on a trusted backend; never store provider secrets in the UI. */
export const tutorModes=['socratic','explain','hint','debug','examiner','code-reviewer','project-mentor','devils-advocate','research-assistant'];
export function tutorContext(lesson,state){return {lesson:{id:lesson.id,title:lesson.title,objectives:lesson.objectives,prerequisites:lesson.prerequisites},recentAttempts:state.evidence.filter(e=>e.lesson===lesson.id).slice(-5),explanation:(state.explanations[lesson.id]||'').slice(0,2000)};}
export class DisabledTutor {async respond(){return {available:false,message:'AI tutoring is not configured. The lesson hints and review prompts work offline.'};}}
