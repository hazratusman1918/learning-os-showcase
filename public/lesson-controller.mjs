import {numpyCase} from './visual-lab/numpy.mjs';
import {pandasCase} from './visual-lab/pandas-cases.mjs';
import {dataCase} from './visual-lab/data.mjs';
import {reliableCase} from './visual-lab/reliability.mjs';
import {gitCase} from './visual-lab/git.mjs';
import {bindExecution} from './execution-view.mjs';
import {bindTrace,revealedLevel} from './value-trace.mjs';
import {bindInvestigation} from './investigation-ui.mjs';
import {bindWorkshop} from './workshop.mjs';
import {bindStudio} from './studio-ui.mjs';
import {bindChartLab} from './chart-labs.mjs';
import {bindEditor} from './editor.mjs';
import {gradeAssessment,AssessmentFeedback,TrackReadiness} from './track-checkpoint.mjs';
import {addEvidence} from './engine.mjs';
import {lessonUI,helpLevel,gradePrediction} from './lesson-learning.mjs';
import {toolingTrace,esc,codeHTML,renderVisual,VisualExplanation,walkthroughDetail,HintLadder,MasteryEvidence,NextBestAction} from './lesson-components.mjs';

// An old comparison must not disclose a new task or mark its first attempt as assisted.
export function lessonReveals(ui,e){
 const key=name=>e.review.transfer?name+'-v'+e.contentVersion:name;
 const wasRevealed=name=>ui.revealed.includes(key(name));
 const revealed=name=>{if(!wasRevealed(name))ui.revealed.push(key(name));};
 return {wasRevealed,revealed};
}

/** Bind a lesson to existing storage and the existing isolated runner. No second store or runner. */
export function bindLesson({lesson:l,experience:e,state,save,debounceSave,toast,run,rerender}) {
 if(e.investigation)return bindInvestigation({lesson:l,experience:e,state,save,debounceSave,toast,run});
 if(e.studio)return bindStudio({lesson:l,experience:e,state,save,debounceSave,toast,run});
 const root=document.querySelector('.reference-lesson'),ui=lessonUI(state,l.id),abort=new AbortController();
 const $=s=>root.querySelector(s),on=(s,event,fn)=>$(s)?.addEventListener(event,fn,{signal:abort.signal});
 const advanced=ui.mode==='advanced',task=advanced?e.advanced:e.implementation,draftKey=advanced?l.id+'-advanced':l.id;
 const activity=name=>{if(!ui.activities.includes(name))ui.activities.push(name);};
 const {wasRevealed,revealed}=lessonReveals(ui,e);
 const refresh=()=>{if(!root.isConnected)return;$('#reference-evidence').innerHTML=MasteryEvidence(state,l.id);$('#reference-next').innerHTML=NextBestAction(state,l.id,e.assessment);if(e.assessment)$('#track-readiness').innerHTML=TrackReadiness(state,e);};
 const record=(kind,score,hints=0,taskId)=>{addEvidence(state,l.id,kind,score,hints,Date.now(),{contentVersion:e.contentVersion,...(kind==='code'&&!advanced&&((e.review.transfer||e.progression==='discover-build'||['developer','visual'].includes(e.track))||task.workshop&&state.evidence.some(x=>x.lesson===l.id&&x.kind==='practice'&&Date.now()-x.at<86400000))?{assistance:hints>=5?'solution':hints?'hint':'guided'}:{}),taskId:taskId||l.id+':'+(kind==='code'?(advanced?'advanced':'implementation'):kind),competencyId:({code:'implementation',prediction:'reasoning',quiz:'reasoning',debug:'debugging',explanation:'explanation'})[kind]||'practice'});refresh();save();};
 const readResult=key=>{try{return JSON.parse(state.drafts[key]||'null');}catch{return null;}};
 function feedback(result){
  if(!result)return;
  $('#prediction-feedback').innerHTML=`<h3>${result.outputCorrect&&result.mechanismCorrect?'Your output and mechanism match.':'Compare your prediction with the trace.'}</h3><div class="comparison-grid"><div><h4>Your submitted answer</h4><pre>${esc(result.answer)}</pre><p>${esc(result.reasoning)}</p></div><div><h4>Correct output</h4><pre>${esc(e.prediction.output)}</pre><p>${esc(e.prediction.feedback[result.mechanism]||'Trace each operation and compare with the worked example.')}</p></div></div><p>${result.outputCorrect?'✓ Output checked successfully.':'○ Output needs another look. Compare each line with the expected result.'} ${result.mechanismCorrect?'✓ Mechanism checked.':'○ Revisit the selected mechanism.'}</p><small>The output and selected mechanism are checked. Your written reasoning is saved for reflection, not automatically judged.</small>`;
 }
 const predictionKey=l.id+'-prediction-result'+(e.review.transfer?'-v'+e.contentVersion:'');
 feedback(readResult(predictionKey));
 bindChartLab({root,e,state,save,debounceSave,toast,signal:abort.signal});
 if(wasRevealed('debug'))$('#debug-feedback').innerHTML=`<p>${esc(e.debug.explanation)}</p><small>Comparison is guidance, not a grade for your diagnosis.</small>`;
 root.addEventListener('click',event=>{
  const jump=event.target.closest('[data-jump]');if(!jump)return;
  const target=$('#'+jump.dataset.jump);target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});
 },{signal:abort.signal});
 root.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',async()=>{if(ui.mode===button.dataset.mode)return;ui.mode=button.dataset.mode;await save();rerender();document.querySelector(`[data-mode="${ui.mode}"]`)?.focus({preventScroll:true});},{signal:abort.signal}));
 root.querySelectorAll('[data-implementation-view]').forEach(button=>button.addEventListener('click',async()=>{state.drafts[l.id+'-implementation-view']=button.dataset.implementationView;await save();rerender();},{signal:abort.signal}));
 on('#bookmark','click',()=>{state.bookmarks=state.bookmarks.includes(l.id)?state.bookmarks.filter(id=>id!==l.id):[...state.bookmarks,l.id];$('#bookmark').textContent=state.bookmarks.includes(l.id)?'★ Bookmarked':'☆ Bookmark';$('#bookmark').setAttribute('aria-pressed',state.bookmarks.includes(l.id));save();});
 on('#mark-read','click',()=>{activity('read');$('#mark-read').textContent='✓ Introduction read';refresh();save();});
 root.querySelectorAll('[data-line],[data-step]').forEach(button=>button.addEventListener('click',()=>{
  ui.step=Number(button.dataset.line??button.dataset.step);
  root.querySelectorAll('[data-line],[data-step]').forEach(b=>{const selected=Number(b.dataset.line??b.dataset.step)===ui.step;b.setAttribute('aria-pressed',selected);b.classList.toggle('active',selected);});
  $('#walkthrough-detail').innerHTML=walkthroughDetail(e,ui.step);$('#memory-container').innerHTML=VisualExplanation(e,ui.step);
  root.querySelectorAll('[data-domain-visual]').forEach(node=>{node.innerHTML=renderVisual(e.extensions[Number(node.dataset.domainVisual)].visual,ui.step);});save();
 },{signal:abort.signal}));
 if(!e.trace)on('#copy-example','click',async()=>{try{await navigator.clipboard.writeText(e.worked.code);toast('Example copied.');}catch{toast('Clipboard is unavailable here. Select and copy the code directly.');}});
 const work=async(code,tests,target,button,trace=false)=>{
  const control=$(button);control.disabled=true;
  try{return await run(code,tests,target,l.id,helpLevel(state,l.id),{record:false,trace,...(e.input?{inputs:[$('#lesson-input').value]}:{})});}
  finally{if(root.isConnected)control.disabled=false;}
 };
 if(e.review.transfer&&!e.trace)bindExecution({root,e,signal:abort.signal,work,toast});
 if(e.trace)bindTrace({root,e,signal:abort.signal,work,toast});
 else on('#run-example','click',async()=>{const result=await work(e.worked.code,e.worked.tests,'#example-output','#run-example');if(result?.ok){activity('example-run');save();refresh();}});
 on('#finish-walkthrough','click',()=>{activity('worked');refresh();save();toast('Walkthrough explored. Next, predict the changed example.');});
 for(const [selector,map,key] of [['#notes','notes',l.id],['#explanation','explanations',l.id],['#code','drafts',draftKey],['#prediction','drafts',l.id+'-prediction'],['#prediction-reason','drafts',l.id+'-reason'],['#debug-note','drafts',l.id+'-debug'],['#debug-code','drafts',l.id+'-debug-code'],['#experiment-code','drafts',l.id+'-experiment'],['#experiment-prediction','drafts',l.id+'-experiment-prediction'],['#lesson-input','drafts',l.id+'-input']])on(selector,'input',event=>{
  state[map][key]=event.target.value;if(selector==='#code'&&$('#code-preview'))$('#code-preview').innerHTML=codeHTML(event.target.value);
  if(selector==='#notes')$('#notes-save').textContent='Saving locally…';if(selector==='#explanation')$('#reflection-save').textContent='Saving locally…';debounceSave();
 });
 for(const [editor,button,check] of [['#code','#run-code-free','#run-code'],['#debug-code','#run-debug-free','#run-debug'],['#experiment-code','#run-experiment',null]])bindEditor($(editor),{run:()=>$(button)?.click(),check:()=>check&&$(check)?.click(),signal:abort.signal});
 if(!advanced&&task.workshop&&state.drafts[l.id+'-implementation-view']!=='whole')bindWorkshop({root:$('.workshop'),w:task.workshop,state,key:l.id+'-implementation',draftKey:l.id,starter:task.starter,lessonId:l.id,contentVersion:e.contentVersion,save,debounceSave,run,toast,signal:abort.signal,onEvidence:refresh});
 const scenario=gitCase(l)||reliableCase(l)||dataCase(l)||numpyCase(l)||pandasCase(l);
 if(e.review.transfer||toolingTrace(l)||scenario){
  const editors=[['code','run-code-free'],['workshop-code','[data-workshop-run]'],['experiment-code','run-experiment'],['debug-code','run-debug-free']];
  for(const [id,control] of editors){
   const node=$('#'+id),runButton=$(control.startsWith('[')?control:'#'+control);
   if(!node||!runButton)continue;
   const trace=document.createElement('button');
   trace.type='button';trace.dataset.myTrace=id;trace.textContent='Run in 3D';
   trace.title='Replay a practice run of this editor in 3D';
   runButton.after(trace);
  }
  root.addEventListener('click',async event=>{
   const button=event.target.closest('[data-my-trace]');
   if(!button||button.disabled)return;
   const id=button.dataset.myTrace;
   const example=id==='example'&&(toolingTrace(l)||scenario);
   const editor=id==='scenario'&&scenario?{id,value:scenario.code}:example?{id:'example',value:e.worked.code}:id==='main'?$('#code')||$('#workshop-code'):$('#'+id);
   if(!editor)return;
   if(id==='experiment-code'&&$('#experiment-prediction').value.trim().length<5){
    toast('Write a short prediction before running your experiment.');$('#experiment-prediction').focus();return;
   }
   try{
    const {openTrace}=await import('./visual-lab/execution.mjs');
    if(!abort.signal.aborted&&button.isConnected)openTrace({editor,lesson:l,signal:abort.signal,run,sample:$('#lesson-input')?.value,auto:id!=='main'});
   }catch{toast('Could not open 3D execution. Your code is still in the editor.')}
  },{signal:abort.signal});
 }
 on('#run-code-free','click',()=>work($('#code').value,'','#output','#run-code-free'));
 on('#run-debug-free','click',()=>work($('#debug-code').value,'','#debug-output','#run-debug-free'));
 root.querySelectorAll('[name=mechanism]').forEach(r=>r.addEventListener('change',()=>{state.drafts[l.id+'-mechanism']=r.value;debounceSave();},{signal:abort.signal}));
 document.addEventListener('learning-save',event=>{if(!root.isConnected)return;$('#notes-save').textContent=event.detail.ok?'Saved on this device':'Not saved — see top bar';$('#reflection-save').textContent=event.detail.ok?'Saved locally · not AI-graded':'Not saved — see top bar';},{signal:abort.signal});
 on('#prediction-form','submit',event=>{
  event.preventDefault();const answer=$('#prediction').value,reasoning=$('#prediction-reason').value,mechanism=Number(new FormData(event.target).get('mechanism'));
  try{const result={...gradePrediction(answer,reasoning,mechanism,e.prediction),answer,reasoning,mechanism};const serialized=JSON.stringify(result);
   if(state.drafts[predictionKey]!==serialized){activity('prediction');const assisted=wasRevealed('prediction');state.drafts[predictionKey]=serialized;revealed('prediction');record('prediction',result.score,assisted?1:0);}
   feedback(result);
  }catch(error){toast(error.message);}
 });
 root.querySelectorAll('[data-planning]').forEach(box=>box.addEventListener('change',()=>{const name=(advanced?'plan-advanced-':'plan-')+box.dataset.planning;if(box.checked)activity(name);else ui.activities=ui.activities.filter(x=>x!==name);save();},{signal:abort.signal}));
 on('#reset-code','click',()=>{if(confirm('Replace this mode’s code draft with its starter? Your other mode’s draft stays saved.')){state.drafts[draftKey+'-before-reset']=$('#code').value;$('#code').value=task.starter;$('#restore-code').disabled=false;$('#code').dispatchEvent(new Event('input'));}});
 on('#restore-code','click',()=>{if(confirm('Restore the saved pre-reset draft?')){const old=state.drafts[draftKey+'-before-reset'];state.drafts[draftKey+'-before-reset']=$('#code').value;$('#code').value=old;$('#code').dispatchEvent(new Event('input'));}});
 on('#reset-debug','click',()=>{if(confirm('Replace this repair with its broken starter? Your draft will be retained.')){state.drafts[l.id+'-debug-code-before-reset']=$('#debug-code').value;$('#debug-code').value=e.debug.starter;$('#debug-code').dispatchEvent(new Event('input'));$('#restore-debug').disabled=false;}});
 on('#restore-debug','click',()=>{if(confirm('Restore the saved repair draft?')){const old=state.drafts[l.id+'-debug-code-before-reset'];state.drafts[l.id+'-debug-code-before-reset']=$('#debug-code').value;$('#debug-code').value=old;$('#debug-code').dispatchEvent(new Event('input'));}});
 on('#run-code','click',async()=>{const hints=helpLevel(state,l.id),code=$('#code').value;const result=await work(code,task.tests,'#output','#run-code');if(!result)return;activity('implementation');record('code',result.ok?1:0,Math.max(hints,helpLevel(state,l.id)));toast(result.ok?'Checks passed. Now repair the broken version and explain the difference.':'Attempt saved. Open the test explanations to understand the failed contract.');});
 const hintTask=e.review.transfer?l.id+(advanced?':advanced':':implementation'):undefined;
 const visibleHelp=()=>e.review.transfer?revealedLevel(state,e,advanced):helpLevel(state,l.id);
 const renderHints=()=>{const level=visibleHelp();$('#hint-count').textContent=`Help level ${level}/5`;$('#hint-ladder').innerHTML=HintLadder(e,level,advanced);};
 const attempted=()=>state.evidence.some(x=>x.lesson===l.id&&x.kind==='code'&&(!e.review.transfer||(x.contentVersion===e.contentVersion&&x.taskId===l.id+':'+(advanced?'advanced':'implementation'))));
 on('#hint','click',()=>{
  if(!attempted())return toast('Run an attempt first. Even a failing attempt gives you something concrete to investigate.');
  const level=visibleHelp();if(level>=4)return toast(level===5?'All five help levels are already revealed.':'You have reached partial code. Use Reveal solution for the final level.');
  record('hint',0,level+1,hintTask);renderHints();
 });
 on('#solution','click',()=>{
  if(!attempted())return toast('Try the implementation before opening the hint ladder.');
  if(visibleHelp()<4)return toast('Work through the four progressive hints before revealing the full solution.');
  if(visibleHelp()===5)return;
  if(confirm('Reveal the guided solution? Assisted attempts earn less evidence. You can return later for an independent attempt.')){record('solution',0,5,hintTask);renderHints();}
 });
 root.querySelectorAll('[data-experiment]').forEach(button=>button.addEventListener('click',()=>{const example=e.experiments[Number(button.dataset.experiment)];if($('#experiment-code').value!==e.experiments[0].code&&state.drafts[l.id+'-experiment']&&!confirm('Replace the current experiment draft with this preset?'))return;$('#experiment-code').value=example.code;$('#experiment-code').dispatchEvent(new Event('input'));$('#experiment-question').textContent=example.question;state.drafts[l.id+'-experiment-index']=button.dataset.experiment;save();},{signal:abort.signal}));
 on('#run-experiment','click',async()=>{if($('#experiment-prediction').value.trim().length<5)return toast('Write a short prediction before running your experiment.');const result=await work($('#experiment-code').value,'','#experiment-output','#run-experiment');if(result){activity('experiment');save();}});
 on('#run-broken','click',async()=>{await work(e.debug.code,'','#broken-output','#run-broken');});
 on('#check-debug','click',()=>{if($('#debug-note').value.trim().length<20)return toast('Describe the symptom and likely cause before comparing.');revealed('debug');$('#debug-feedback').innerHTML=`<p>${esc(e.debug.explanation)}</p><small>Your written diagnosis is saved but not automatically graded. Passing repair tests adds checked debugging evidence.</small>`;save();});
 on('#run-debug','click',async()=>{if($('#debug-note').value.trim().length<20)return toast('Write a diagnosis before testing your repair.');const hints=Math.max(helpLevel(state,l.id),wasRevealed('debug')?1:0);const result=await work($('#debug-code').value,e.debug.tests||e.implementation.tests,'#debug-output','#run-debug');if(!result)return;activity('debug');record('debug',result.ok?1:0,Math.max(hints,helpLevel(state,l.id),wasRevealed('debug')?1:0));});
 on('#save-explanation','click',()=>{const explanation=$('#explanation').value;if(explanation.trim().length<30)return toast('Add your own example and a limitation before recording the reflection.');activity('reflection');if(state.drafts[l.id+'-reflection-recorded'+(e.review.transfer?'-v'+e.contentVersion:'')]!==explanation){state.drafts[l.id+'-reflection-recorded'+(e.review.transfer?'-v'+e.contentVersion:'')]=explanation;record('explanation',.5);}else save();refresh();toast('Reflection saved. This is self-reported evidence, not an automatic correctness grade.');});
 on('#quiz-form','submit',event=>{event.preventDefault();const choice=Number(new FormData(event.target).get('answer')),correct=choice===e.checkpoint.correct;record('quiz',correct?1:0,wasRevealed('checkpoint')?1:0);revealed('checkpoint');activity('checkpoint');save();$('#quiz-feedback').innerHTML=`<p class="feedback" data-result="${correct?'pass':'retry'}">${correct?'✓ Correct.':'○ Revisit the reasoning.'} ${esc(e.checkpoint.explanation)}</p>`;event.target.querySelector('button').disabled=true;refresh();});
 on('#complete','click',()=>{if(!state.completed.includes(l.id))state.completed.push(l.id);activity('complete');save();refresh();$('#complete').textContent='✓ Study session recorded';toast('Study recorded. Readiness still depends on implementation, reasoning and later retrieval.');});
 if(e.assessment){
 root.querySelectorAll('#track-assessment input').forEach(input=>input.addEventListener('change',()=>{state.drafts[l.id+'-exam-'+input.name.split('-')[1]]=input.value;debounceSave();},{signal:abort.signal}));
 on('#assessment-reason','input',ev=>{state.drafts[l.id+'-exam-reason']=ev.target.value;debounceSave();});
 on('#track-assessment','submit',ev=>{ev.preventDefault();if($('#assessment-reason').value.trim().length<30)return toast('Explain one choice in your own words before checking.');try{const data=new FormData(ev.target),answers=e.assessment.map((_,i)=>data.get('assessment-'+i)===null?-1:Number(data.get('assessment-'+i))),result=gradeAssessment(e.assessment,answers),previous=state.drafts[l.id+'-assessment-result'];state.drafts[l.id+'-assessment-result']=JSON.stringify(result);$('#assessment-feedback').innerHTML=AssessmentFeedback(e,result);if(previous!==JSON.stringify(result))record('quiz',result.score,previous?1:0,l.id+':assessment');save();refresh();}catch(error){toast(error.message);}});
 }
 return ()=>abort.abort();
}

export const bindReferenceLesson=bindLesson;
