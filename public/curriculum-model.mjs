import {mastery} from './engine.mjs';

export const sections = {understand:'Introduction',worked:'Worked example','prediction-stage':'Prediction',implementation:'Implementation',experiment:'Experiment','debug-stage':'Debugging',reflection:'Reflection',checkpoint:'Mini checkpoint','track-checkpoint':'Track checkpoint'};
export const lessonHref = (id, section = '', step) => `#lesson/${encodeURIComponent(id)}${section ? '/'+encodeURIComponent(section) : ''}${Number.isInteger(step) ? '/'+step : ''}`;
export function learningStatus(state, id, now = Date.now()) {
  const evidence = mastery(state, id, now);
  return {completed:state.completed.includes(id), mastered:evidence.retained,
    reviewDue:!!state.reviews[id] && state.reviews[id].due<=now,
    label:({demonstrated:'Demonstrated',retained:'Retained',practicing:'Practicing',learning:'In progress','not started':'Not started'})[evidence.proficiency] || 'In progress'};
}
export function moduleLessons(module, modules, lessons) {
  const ids = new Set([module.id]);
  for (let changed = true; changed;) {changed=false;for(const m of modules)if(ids.has(m.parent)&&!ids.has(m.id)){ids.add(m.id);changed=true;}}
  return lessons.filter(l=>ids.has(l.module));
}
export function moduleProgress(items, state) {
  const ids=[...new Set(items.map(l=>l.id))];
  return {total:ids.length,completed:ids.filter(id=>state.completed.includes(id)).length};
}
export function resumePosition(lessons, state) {
  const saved=lessons.find(l=>l.id===state.lastLesson), lesson=saved||lessons[0];
  if(!lesson)return null;
  const started=!!saved && (!!state.lessonUI?.[saved.id] || state.lastLesson!==lessons[0].id || state.evidence.some(e=>e.lesson===saved.id) || state.completed.includes(saved.id) || !!state.notes[saved.id] || !!state.drafts[saved.id]);
  const ui=started?state.lessonUI?.[lesson.id]:undefined, section=sections[ui?.section]?ui.section:'';
  const step=(lesson.experience?.studio?.worked||lesson.experience?.worked?.steps)?.[ui?.step];
  return {lesson,started,stale:!saved,section,href:lessonHref(lesson.id,started?(section?'resume':step?'worked':''): '',started&&!section&&step?ui.step:undefined),
    detail:section?`Resume at ${sections[section]}${section==='worked'&&step?' · '+step.title:''}.`:started?(step?`Saved walkthrough: ${step.title}. The last reading section was not recorded.`:'Resume this lesson. No last section was saved.'):'Begin with the first available lesson.'};
}
export function activityType(lesson, curriculum) {
  if(curriculum.projects.some(p=>p.available&&p.lessonId===lesson.id))return 'Project';
  return lesson.experience?.assessment?'Checkpoint':'Lesson';
}
export function subtopics(lesson) {
  const e=lesson.experience;
  return e?.investigation?.stages?Object.entries(e.investigation.stages).map(([section,s])=>({title:s.title,section})):e?(e.studio?.worked||e.worked.steps).map((s,i)=>({title:s.title,section:'worked',step:i})):[];
}
const searchCaches=new WeakMap();
export function searchCurriculum(query,curriculum,lessons){
 const terms=query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);if(!terms.length)return[];
 let cache=searchCaches.get(lessons);
 if(!cache||cache.curriculum!==curriculum){const byId=new Map(curriculum.modules.map(m=>[m.id,m]));const docs=lessons.map(l=>{const m=byId.get(l.module),parent=byId.get(m?.parent),topics=subtopics(l),e=l.experience;return {lesson:l,module:m,topics,text:[l.title,curriculum.chapters?.find(c=>c.id===m?.chapter)?.title,m?.id,m?.title,parent?.id,parent?.title,m?.topics.join(' '),...(l.objectives||[]),e?.takeaway,...(e?.vocabulary||[]).flat(),...topics.map(t=>t.title)].join(' ').toLocaleLowerCase()};});for(const m of curriculum.modules)if(!moduleLessons(m,curriculum.modules,lessons).length)docs.push({module:m,planned:true,text:[m.title,m.outcome,...m.topics].join(' ').toLocaleLowerCase()});cache={curriculum,docs};searchCaches.set(lessons,cache);}
 return cache.docs.filter(d=>terms.every(t=>d.text.includes(t))).map(({text,...d})=>d.planned?d:{...d,topics:d.topics.filter(t=>terms.every(q=>t.title.toLocaleLowerCase().includes(q)))});
}

// Read only navigation context from existing drafts; never create learning evidence.
export function focusPosition(resume, state) {
  const id = resume.lesson.id;
  for (const kind of ['investigation', 'capstone']) {
    try {
      const saved = JSON.parse(state.drafts[id + '-' + kind]);
      const stage = saved?.stage;
      if (kind === 'capstone' && Number.isInteger(stage) && stage >= 0 && stage < 8)
        return {action: `Resume stage ${stage + 1}`, detail: `Last position: capstone · Stage ${stage + 1} of 8`};
      if (kind === 'investigation' && ['question','mechanism','experiment','diagnosis','code','library','independent','retrieval'].includes(stage)) {
        const title = stage[0].toUpperCase() + stage.slice(1);
        return {action: `Resume ${title}`, detail: `Last position: ${title} · ${saved.mode === 'independent' ? 'Independent case' : 'Guided practice'}`};
      }
    } catch { /* Missing or invalid navigation draft falls back to the canonical resume. */ }
  }
  return {action: resume.started ? (resume.section ? `Resume ${sections[resume.section]}` : 'Resume lesson') : 'Open first lesson', detail: resume.detail};
}
