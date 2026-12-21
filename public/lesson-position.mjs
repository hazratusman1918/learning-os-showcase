import {sections} from './curriculum-model.mjs';

/** Navigation preferences only: never completion, assessment evidence or reviews. */
export function bindLessonPosition({lesson,state,save,debounceSave,target,step}) {
  if(lesson.experience.investigation)return ()=>{}; // Workspace owns its persistent stage and linked views.
  const ui=state.lessonUI[lesson.id], root=document.querySelector('.reference-lesson');
  const section=target==='resume'?ui.section:target;
  const node=(sections[section]||lesson.experience.studio&&['independent','retrieval'].includes(section))&&root.querySelector('#'+section);
  if(node){node.scrollIntoView({block:'start'});node.setAttribute('tabindex','-1');node.focus({preventScroll:true});}
  const nodes=[...root.querySelectorAll('.anchor-stage[id]')].filter(n=>sections[n.id]);
  const stageNodes=[...root.querySelectorAll('.anchor-stage[id]')];
  const stageLinks=[...root.querySelectorAll('.learning-flow [data-jump],.learning-flow a')];
  const indicate=()=>{
    const visible=stageNodes.filter(n=>n.getBoundingClientRect().top<=180).at(-1)||stageNodes[0];
    for(const link of stageLinks){
      const id=link.dataset.jump||link.getAttribute('href')?.split('/').at(-1);
      if(id===visible?.id)link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    }
  };
  indicate();
  let timer,disposed=false;
  const remember=()=>{
    if(disposed||!root.isConnected)return;
    indicate();
    const current=nodes.filter(n=>n.getBoundingClientRect().top<=180).at(-1)||nodes[0];
    if(current&&ui.section!==current.id){ui.section=current.id;debounceSave();}
  };
  const scroll=()=>{clearTimeout(timer);timer=setTimeout(remember,200);};
  addEventListener('scroll',scroll,{passive:true});
  // The selected walkthrough line continues to use the existing lesson controller.
  if(Number.isInteger(step)&&lesson.experience.worked.steps[step])root.querySelector(`[data-step="${step}"]`)?.click();
  return ()=>{clearTimeout(timer);remember();disposed=true;removeEventListener('scroll',scroll);};
}
