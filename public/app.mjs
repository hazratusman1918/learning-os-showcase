import {navigation,bindChallenge,practice} from './quest.mjs';
import {renderTrail,bindTrail} from './quest-trail.mjs';
import {projectStudio,bindProjectStudio} from './project-studio.mjs';
import {initializeActivity,recordActivity,finishActivity} from './activity.mjs';
import {bindActivity} from './activity-ui.mjs';
import {validateDefinition} from './expedition-model.mjs';
import {expeditionHTML,continuation,bindExpedition} from './expedition-ui.mjs';
let expeditionDefinition=null,expeditionError=null;
import {bindWorkspace} from './living.mjs';
import {dashboardHTML, bindLearningPaths} from './dashboard.mjs';
import {subjectGroups,currentPosition,pathHTML,currentContextHTML,createPathNavigation} from './sidebar-path.mjs';
import {showConsole} from './console.mjs';
import {bindEditor} from './editor.mjs';
import {projectCard,bindProjectLabs,isProjectLab} from './project-labs.mjs';
import {showPythonGuidance} from './python-errors.mjs';
import {createContentLoader} from './content-loader.mjs';
import {prepareEvidence} from './evidence-index.mjs';
import {runtimeDependencies} from './runtime-dependencies.mjs';
import {measure,timing} from './performance.mjs';
const startupStarted=performance.now();
let contentLoader,renderEpoch=0,searchDocuments=[],searchBase,searchLoading,pythonRuns=0;
import {createPersistence,downloadBackup} from './persistence.mjs';
import {recoveryPanel,bindRecovery} from './recovery.mjs';
import {createCurriculum} from './curriculum-view.mjs';
import {resumePosition} from './curriculum-model.mjs';
import {bindLessonPosition} from './lesson-position.mjs';
import {normalizeLesson,codingReviewTask} from './lesson-content.mjs';
import {renderLesson} from './lesson-components.mjs';
import {bindLesson} from './lesson-controller.mjs';
import {emptyState,mastery,schedule,addEvidence,searchIndex,search,streak,DAY} from './engine.mjs';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const token=$('meta[name="learning-token"]').content,runnerOrigin=$('meta[name="runner-origin"]').content;
let referenceCleanup,curriculumCleanup,positionCleanup,curriculumView;
let state,lessons,curriculum,route,active,saveTimer,saveQueue=Promise.resolve(),saveError=false,pendingWrites=0,runCount=0,pending=null,hintLevel=0;
const label=s=>s.replace(/\b\w/g,c=>c.toUpperCase());
const persistence=createPersistence({token,onConflict:showConflict});
const api=(...args)=>persistence.api(...args);
function showConflict(){
 if($('#save-conflict'))return;
 const panel=document.createElement('section');panel.id='save-conflict';panel.className='panel save-conflict';panel.setAttribute('role','alert');
 panel.innerHTML='<h2>Another session saved newer learning data</h2><p>Saving is paused here to protect both versions. Export this tab’s unsaved work before loading the latest saved version.</p><button id="export-unsaved">Export this tab’s work</button> <button id="reload-current">Load latest saved version</button>';
 $('#main').before(panel);$('#export-unsaved').onclick=()=>downloadBackup(state,'usman-unsaved-work');$('#reload-current').onclick=()=>{if(confirm('Reload the saved version? Unsaved changes in this tab will be discarded. Export them first if needed.')){saveError=false;clearTimeout(saveTimer);saveTimer=null;location.reload();}};
}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),4500);}
function updateSaveStatus(){
 const status=$('#save-status');
 if(!status)return;
 status.toggleAttribute('data-error',saveError);
 status.textContent=saveError?(persistence.conflicted?'Conflict · saving paused':'Save failed · export a backup'):
  saveTimer?'Unsaved changes…':pendingWrites?'Saving…':'Saved on this device';
}
function save(){
 clearTimeout(saveTimer);saveTimer=null;if(!state)return Promise.resolve(false);
 const snapshot=structuredClone(state);pendingWrites++;updateSaveStatus();
 saveQueue=saveQueue.catch(()=>{}).then(()=>measure('state-save-client',()=>api('state','PUT',snapshot))).then(()=>{saveError=false;document.dispatchEvent(new CustomEvent('learning-save',{detail:{ok:true}}));return true;}).catch(e=>{document.dispatchEvent(new CustomEvent('learning-save',{detail:{ok:false}}));saveError=true;toast(e.message);return false;}).finally(()=>{pendingWrites--;updateSaveStatus();});return saveQueue;
}
function debounceSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,350);updateSaveStatus();}
addEventListener('beforeunload',e=>{if(saveTimer||saveError||pendingWrites){e.preventDefault();e.returnValue='';}});
function moduleName(id){return curriculum.modules.find(m=>m.id===id)?.title||id;}
function statusChip(id){const m=mastery(state,id);return `<span class="chip ${m.status.replaceAll(' ','-')}">${esc(label(m.status))}</span>${m.reviewDue?'<span class="chip">Review due</span>':''}`;}
function navigate(path){location.hash=path;}
const pathNavigation=createPathNavigation((()=>{try{return localStorage;}catch{return undefined;}})());
let refreshNavigation;
document.addEventListener('learning-save',()=>refreshNavigation?.());
function shell(){
 const pathGroups=subjectGroups(curriculum,lessons),pathCurrent=active?.id||state.lastLesson;
 document.documentElement.dataset.theme=state.theme;
 refreshNavigation=navigation({route,state,lessons,groups:pathGroups,
  context:currentContextHTML(pathGroups,pathCurrent),tree:pathHTML(pathGroups,state,pathCurrent)});
 updateSaveStatus();
 pathNavigation.bind($('#sidebar'),pathGroups,pathCurrent,state);
 $('#search-open').onclick=openSearch;$('#theme').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=state.theme;save();};$('#focus').onclick=()=>document.body.classList.toggle('focus-mode');
}
function heading(kicker,title,description){return `<div class="page-heading"><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${description}</p></div>`;}
function today(){return dashboardHTML({lessons,curriculum,state,expedition:continuation(state,expeditionDefinition,lessons)});}
function curriculumPage(){if(location.hash.startsWith('#curriculum/expeditions'))return expeditionHTML({state,def:expeditionDefinition,lessons,error:expeditionError});curriculumView=createCurriculum({curriculum,lessons,state});return renderTrail({curriculum,lessons,state})+'<p><a href="#curriculum/expeditions">Optional Foundation Expedition →</a></p>'+curriculumView.html();}
function lessonPage(l){const position=l.review?.transfer?currentPosition(subjectGroups(curriculum,lessons),l.id):null,index=position?position.number-1:lessons.indexOf(l);return (state.expeditions?.session?.selection?'<p><a href="#today">← Expedition session / end activity</a></p>':'')+'<a class="curr-back-link" href="#curriculum">← Back to curriculum</a>'+renderLesson(l,l.experience,state,{index,total:position?.subject.lessons.length??lessons.length,moduleTitle:moduleName(l.module),next:position?position.next:lessons[index+1],related:lessons.find(x=>x.id===(l.experience.relatedLesson||l.prerequisites.at(-1)))});}
function reviewSample(l){
 if(!l.experience.input)return '';
 const value=state.drafts[l.id+'-review-input']??l.review.transfer?.sample??state.drafts[l.id+'-input']??l.experience.input.value;
 return `<label>Review response for input() <input maxlength="200" id="sample-${l.id}" data-review-sample="${l.id}" value="${esc(value)}"></label>`;
}
function reviewInputs(l){
 return l.experience.input?[$('#sample-'+l.id).value]:[];
}
function reviewPage(){const entries=lessons.filter(l=>state.reviews[l.id]).sort((a,b)=>state.reviews[a.id].due-state.reviews[b.id].due);return heading('RETRIEVE, DON’T JUST REREAD','Review & retrieval','Try closed-book recall first. Self-grades schedule practice; they are not an objective certification of understanding.')+(!entries.length?'<div class="panel empty"><h2>Your review queue starts with practice.</h2><p>Submit a prediction, quiz or coding attempt to schedule a concept.</p><a href="#lesson/py-first-program">Start Your First Python Program →</a></div>':entries.map(reviewCard).join(''));}
function reviewCard(l){
 const r=state.reviews[l.id],due=r.due<=Date.now();
 let task;
 try{
  task=codingReviewTask(l.id,l.version,l.review,l.experience.advanced,l.experience.input);
 }catch{
  return `<article class="panel review-card"><h2>${esc(l.title)}</h2><p role="alert">Transfer exercise unavailable. Check the lesson content and reload. No review was graded.</p></article>`;
 }
 return `<article class="panel review-card"><div class="eyebrow">${due?'DUE NOW':'UPCOMING · '+new Date(r.due).toLocaleDateString()}</div><h2>${esc(l.title)}</h2><p>${esc(l.review.prompt)}</p><p class="muted">Vary retrieval: explain today, predict a changed example next time, then debug or reimplement it.</p><label for="review-${l.id}">Closed-book response</label><textarea id="review-${l.id}">${esc(state.drafts[l.id+'-review']||'')}</textarea>${(l.experience.studio||l.experience.investigation)?`<p><a class="button" href="#lesson/${l.id}/retrieval">Open lesson retrieval</a></p>`:l.review.kind==='code'?`${reviewSample(l)}<button data-review-run="${l.id}">Run retrieval checks</button><pre class="output" id="review-output-${l.id}" aria-live="polite">Write from memory before checking.</pre>`:`<details class="retrieval-practice"><summary>Independent coding retrieval</summary><p>${esc(task.goal)}</p>${reviewSample(l)}<p>${l.review.transfer?'Apply what you learned to this changed task from memory.':'Reimplement this existing advanced task from memory.'} Checked success after the retention delay can establish retention; your written self-review still schedules practice.</p><label for="retrieval-${l.id}">Your independent implementation</label><textarea id="retrieval-${l.id}" data-retrieval-draft="${l.id}">${esc(state.drafts[l.id+'-retrieval']||'')}</textarea><button data-review-run="${l.id}">Run retrieval checks</button><pre class="output" id="review-output-${l.id}" aria-live="polite">Write from memory before checking.</pre></details>`}<details class="review-reference" data-lesson="${l.id}"><summary>Compare with reference</summary><p>${esc(l.review.reference)}</p><p>${esc(l.sections[2].text)}</p></details><div class="review-grades" data-lesson="${l.id}">${['Again · couldn’t retrieve','Hard · needed help','Good · mostly correct','Easy · clear & independent'].map((g,i)=>`<button data-grade="${i}" disabled>${g}</button>`).join('')}</div><a href="#lesson/${l.id}">Revisit lesson or code →</a></article>`;
}
function projectDetail(p){return isProjectLab(p)?projectCard(p,state):`<article class="panel project-card" id="project-${p.id}"><div class="eyebrow">${p.level} · ${p.available?'READY TO BUILD':'FUTURE BRIEF'}</div><h2>${esc(p.title)}</h2><p>${esc(p.objectives.join(' · '))}</p><details ${p.available?'open':''}><summary>Project brief & rubric</summary><p><b>Prerequisites:</b> ${esc(p.prerequisites.join(', '))}</p><h3>Requirements</h3><ul>${p.requirements.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p><b>Dataset:</b> ${p.available?`<a download href="/content/${p.dataset}">Download original synthetic practice data</a>`:esc(p.dataset)}</p>${p.lessonId?`<p><a class="button primary" href="#lesson/${p.lessonId}">Open interactive capstone →</a></p>`:""}${p.datasets?`<ul>${p.datasets.map(file=>`<li><a download href="/content/datasets/pandas/${esc(file)}">${esc(file)}</a></li>`).join("")}</ul>`:""}<h3>Milestones</h3>${p.milestones.map((x,i)=>`<label class="milestone"><input type="checkbox" data-project="${p.id}" data-step="${i}" ${(state.projects[p.id]||[]).includes(i)?'checked':''}>${esc(x)}</label>`).join('')}<h3>Evaluation rubric</h3><ul>${p.rubric.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Common mistakes</h3><ul>${p.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Extensions</h3><ul>${p.extensions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Reflection</h3><p>${esc(p.reflection.join(' '))}</p></details></article>`;}
function projectsPage(){return projectStudio({projects:curriculum.projects,modules:curriculum.modules,lessons,state,renderDetail:projectDetail});}
function notebook(){return heading('YOUR PERSONAL KNOWLEDGE BASE','Study notebook','Notes, explanations, bookmarks, and mistakes belong to you. Search them with Ctrl + K.')+`<section class="panel"><h2>Bookmarks</h2><div class="bookmark-list">${state.bookmarks.map(id=>`<a class="button" href="#lesson/${id}">${esc(lessons.find(l=>l.id===id)?.title||id)}</a>`).join('')||'<p>No bookmarks yet.</p>'}</div></section>${lessons.filter(l=>state.notes[l.id]||state.explanations[l.id]||state.drafts[l.id+'-debug']).map(l=>`<article class="panel"><h2><a href="#lesson/${l.id}">${esc(l.title)}</a></h2>${[['Margin notes',state.notes[l.id]],['Teach it back',state.explanations[l.id]],['Debugging journal',state.drafts[l.id+'-debug']]].filter(([,v])=>v).map(([k,v])=>`<h3>${k}</h3><p class="preserve">${esc(v)}</p>`).join('')}</article>`).join('')||'<div class="panel empty">Your first note starts in the margin of a lesson.</div>'}`;}
function insights(){const failed=state.evidence.filter(e=>['code','quiz','prediction'].includes(e.kind)&&e.score<.5).slice(-10).reverse();return heading('MEANINGFUL PROGRESS','Learning insights','A score summarizes evidence. It is not a probability and does not replace careful self-assessment.')+`<div class="panel"><details class="evidence-method"><summary>How the evidence score works</summary><p><b>Score:</b> coding 30%, quiz 20%, later retrieval 20%, prediction 10%, debugging reflection 10%, explanation 10%. Each averages the last three attempts. Each hint level discounts that attempt by 12% (maximum 60%).</p></details><p><b>Competencies:</b> Demonstrated requires every current-version competency; Retained adds independent delayed retrieval at least 24 hours afterwards. Review due is a separate reminder. Historical scores alone cannot certify current competencies. Explanation remains self-reviewed.</p><p>Study sessions recorded: ${state.completed.length}. Review accuracy (self-graded): ${(()=>{const r=state.evidence.filter(e=>e.kind==='review');return r.length?Math.round(r.reduce((s,e)=>s+e.score,0)/r.length*100)+'% across '+r.length+' reviews':'No reviews yet';})()}. Solution reveals: ${state.evidence.filter(e=>e.kind==='solution').length}.</p></div><div class="table-scroll"><table><thead><tr><th>Concept</th><th>State</th><th>Evidence score</th><th>Weak prerequisite</th></tr></thead><tbody>${lessons.map(l=>`<tr><td><a href="#lesson/${l.id}">${esc(l.title)}</a></td><td>${statusChip(l.id)}</td><td>${mastery(state,l.id).score}/100</td><td>${esc(l.prerequisites.filter(id=>mastery(state,id).score<60).join(', ')||'—')}</td></tr>`).join('')}</tbody></table></div><h2>Recent mistakes to revisit</h2>${failed.map(e=>`<a class="lesson-row" href="#lesson/${e.lesson}">${esc(lessons.find(l=>l.id===e.lesson)?.title||e.lesson)}<span>${e.kind} · ${new Date(e.at).toLocaleString()}</span></a>`).join('')||'<p>No unsuccessful attempts recorded yet.</p>'}`;}
function settings(){return heading('LOCAL BY DESIGN','Data & settings','No account, telemetry, or cloud storage. Keep an exported backup somewhere you control.')+recoveryPanel()+`<section class="panel"><h2>Portable backup</h2><p>Exports include notes, explanations, code drafts, attempts, review schedules, bookmarks and project milestones. Import replaces the current state after validation; a pre-import snapshot stays in SQLite.</p><button id="export" class="primary">Export learning data</button><label class="button" for="import">Import backup…</label><input type="file" id="import" accept="application/json,.json" hidden><p id="import-status" role="status"></p></section><section class="panel"><h2>Offline operation</h2><p>Keep the local server running, then disconnect Wi-Fi or external networking. All lessons, fonts, code execution and storage use only this device. This is a local web application, not an installable PWA; the local server must be running.</p><p>Python runs in a separate-origin WebAssembly worker with a 20-second limit. No arbitrary Python runs inside the application server.</p></section><section class="panel"><h2>AI tutor · optional extension</h2><p>No provider is configured in this release. Progressive lesson hints work offline. A provider-independent context adapter is included for later integration. API keys are never requested or stored here.</p></section><section class="panel"><h2>Reset learning data</h2><p>Export a backup first. A local pre-reset snapshot is also retained.</p><label for="reset-confirm">Type RESET to confirm</label><input id="reset-confirm" autocomplete="off"><button id="reset-all" class="danger">Reset all progress</button></section>`;}
function highlight(code){return esc(code).replace(/(#[^\n]*|\b(?:def|return|if|else|for|in|import|from|raise|try|except|assert|pass|and|not|or|True|False|None)\b)/g,t=>`<span class="${t.startsWith('#')?'comment':'keyword'}">${t}</span>`);}
function render(){if(!state||!lessons||!curriculum)return;const activityAdded=initializeActivity(state);const epoch=++renderEpoch,started=performance.now();prepareEvidence(state);pageAbort?.abort();positionCleanup?.();positionCleanup=null;curriculumCleanup?.();curriculumCleanup=null;referenceCleanup?.();referenceCleanup=null;const parts=location.hash.slice(1).split('/');route=parts[0]||'today';active=route==='lesson'?lessons.find(l=>l.id===parts[1]):null;document.body.dataset.page=route;shell();if(activityAdded)debounceSave();if(active&&!active.loaded){$('#main').innerHTML='<h1>Loading lesson…</h1><p>Opening local lesson content.</p>';contentLoader.load(active.id).then(()=>{if(epoch===renderEpoch)render();}).catch(error=>{if(epoch!==renderEpoch)return;$('#main').innerHTML='<h1>Unable to load this lesson</h1><p>'+esc(error.message)+'</p><button id="retry-lesson">Try again</button> <a href="#curriculum">Return to curriculum</a>';$('#retry-lesson').onclick=render;});return;}const pages={practice:()=>practice({lessons,state}),atlas:()=>'<div id="knowledge-atlas">Opening Knowledge Atlas…</div>',today,curriculum:curriculumPage,review:reviewPage,projects:projectsPage,notebook,insights,settings};$('#main').innerHTML=active?lessonPage(active):(pages[route]?pages[route]():heading('NOT FOUND','This page isn’t available.','Use the curriculum to find a lesson.'));window.scrollTo(0,0);bind();if(route==='curriculum'&&!location.hash.startsWith('#curriculum/expeditions')){curriculumCleanup=curriculumView.bind($('#main'));bindTrail($('#main'),pageAbort.signal,{curriculum,lessons,state});}if(route==='review'&&parts[1]){const review=$('#review-'+parts[1]);review?.closest('.review-card')?.scrollIntoView({block:'start'});review?.focus({preventScroll:true});}if(active){state.lastLesson=active.id;positionCleanup=bindLessonPosition({lesson:active,state,save,debounceSave,target:parts[2],step:parts[3]===undefined?undefined:Number(parts[3])});save();}document.title=(active?.title||label(route))+' · Usman Learning OS';timing(route==='curriculum'?'curriculum-render':'page-render',started);}
function event(id,type,fn){const el=$(id);if(el)el.addEventListener(type,fn);}
function record(kind,score,hints=0,id=active.id){addEvidence(state,id,kind,score,hints,Date.now(),{contentVersion:lessons.find(l=>l.id===id)?.version??null,taskId:id+':'+kind});save();}
let pageAbort;
function bind(){
 pageAbort?.abort();pageAbort=new AbortController();
 if(route==='atlas'){
  const host=$('#knowledge-atlas'),signal=pageAbort.signal;
  import('./visual-lab/atlas-view.mjs').then(({openAtlas})=>openAtlas({host,state,lessons,curriculum,signal})).catch(()=>{
   if(!signal.aborted)host.innerHTML='Map unavailable. <a href="#curriculum">Open curriculum</a>';
  });
 }
 if(active?.review?.transfer){
  const host=$('#visual-practice'),signal=pageAbort.signal,id=active.id;
  import('./visual-lab/workspace.mjs').then(({mount})=>{
   if(!signal.aborted&&host?.isConnected)mount({host,id,signal,run});
  }).catch(()=>{if(!signal.aborted&&host)host.textContent='Visual lab unavailable. Reload or continue with the walkthrough below.'});
 }
 bindWorkspace({root:$('#main'),signal:pageAbort.signal,state,lessons,resume:route==='today'?resumePosition(lessons,state):null,toast});
 if(route==='today'){bindLearningPaths($('#main'),pageAbort.signal);bindActivity({root:$('#main'),state,lessons,curriculum,signal:pageAbort.signal});}
 bindExpedition({root:$('#main'),state,def:expeditionDefinition,lessons,save,render,navigate});
 if(route==='settings')bindRecovery({root:$('#main'),api,beforeReplace:()=>save(),replace:s=>{state=s;render();toast('Recovery point restored. The previous state was preserved.');}});
 if(active){bindChallenge($('#main'),pageAbort.signal);referenceCleanup=bindLesson({lesson:active,experience:active.experience,state,save,debounceSave,toast,run,rerender:()=>{const y=scrollY;render();scrollTo(0,y);}});return;}
 if(route==='projects')bindProjectStudio({root:$('#main'),signal:pageAbort.signal,state,projects:curriculum.projects});
 if(route==='projects')bindProjectLabs({root:$('#main'),state,save,debounceSave,run,toast,signal:pageAbort.signal});
 document.querySelectorAll('[data-project]').forEach(el=>el.onchange=()=>{const p=el.dataset.project,i=Number(el.dataset.step),steps=new Set(state.projects[p]||[]);if(el.checked&&!steps.has(i))recordActivity(state,{category:'projects',type:'project-milestone',ref:p});el.checked?steps.add(i):steps.delete(i);state.projects[p]=[...steps];save();});
 document.querySelectorAll('[data-review-sample]').forEach(el=>el.oninput=()=>{state.drafts[el.dataset.reviewSample+'-review-input']=el.value;debounceSave();});
 document.querySelectorAll('.review-card textarea').forEach(el=>el.oninput=()=>{state.drafts[el.dataset.retrievalDraft?el.dataset.retrievalDraft+'-retrieval':el.id.replace('review-','')+'-review']=el.value;debounceSave();});
 document.querySelectorAll('[data-review-run]').forEach(button=>{const id=button.dataset.reviewRun,l=lessons.find(x=>x.id===id),editor=$(l.review.kind==='code'?'#review-'+id:'#retrieval-'+id);const free=document.createElement('button');free.textContent='Run without checks';button.before(free);free.onclick=()=>run(editor.value,'','#review-output-'+id,id,0,{record:false,inputs:reviewInputs(l)});bindEditor(editor,{run:()=>free.click(),check:()=>button.click(),signal:pageAbort.signal});});
 document.querySelectorAll('[data-review-run]').forEach(button=>button.onclick=async()=>{
  const id=button.dataset.reviewRun,l=lessons.find(x=>x.id===id);
  let task;
  try{task=codingReviewTask(id,l.version,l.review,l.experience.advanced,l.experience.input);}
  catch{return toast('Transfer exercise unavailable. Check the lesson content and reload.');}
  const code=$(l.review.kind==='code'?'#review-'+id:'#retrieval-'+id).value;
  const assisted=()=>state.evidence.some(e=>e.lesson===id&&['hint','solution'].includes(e.kind)&&Date.now()-e.at<DAY);
  const hints=Number(assisted()),session=state;
  button.disabled=true;
  try{
   const result=await run(code,task.tests,'#review-output-'+id,id,hints,{record:false,inputs:reviewInputs(l)});
   if(!result||session!==state)return;
   const help=hints||Number(assisted());
   addEvidence(state,id,'review',result.ok?1:0,help,Date.now(),{contentVersion:l.version,taskId:id+':retrieval',competencyId:'retention',activityId:result.activityId});
   state.reviews[id]=schedule(state.reviews[id],result.ok?(help?1:3):0,Date.now(),l.difficulty);
   await save();
   toast(help?'Assisted retrieval saved for practice.':'Checked retrieval saved. Your next review is scheduled.');
  }finally{if(button.isConnected)button.disabled=false;}
 });
 document.querySelectorAll('.review-reference').forEach(el=>el.ontoggle=()=>{if(el.open){addEvidence(state,el.dataset.lesson,'hint',0,1,Date.now(),{contentVersion:lessons.find(l=>l.id===el.dataset.lesson).version,taskId:el.dataset.lesson+':retrieval',competencyId:'retention'});save();}if(el.open)document.querySelectorAll(`.review-grades[data-lesson="${el.dataset.lesson}"] button`).forEach(b=>b.disabled=false);});
 document.querySelectorAll('[data-grade]').forEach(el=>el.onclick=()=>{const id=el.parentElement.dataset.lesson,grade=Number(el.dataset.grade);if($(`#review-${id}`).value.trim().length<15)return toast('Write a retrieval attempt before grading.');addEvidence(state,id,'review',grade/3,0,Date.now(),{contentVersion:lessons.find(l=>l.id===id).version,taskId:id+':retrieval',competencyId:'retention',assistance:'self-review',assessment:'self-review'});state.reviews[id]=schedule(state.reviews[id],grade,Date.now(),lessons.find(l=>l.id===id).difficulty);save();render();toast('Review saved and next retrieval scheduled.');});
 event('#export','click',()=>downloadBackup(state));
 event('#import','change',async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>32*1024*1024)throw Error('Backup exceeds 32 MB');const b=JSON.parse(await file.text());const checked=await api('import/validate','POST',b);if(!confirm(`Validated backup: ${checked.notes} notes, ${checked.evidence} evidence events, ${checked.completed} completed sessions. Replace current state? A recovery point will be retained.`))return;if(!await save())return;state=await api('import','POST',b);render();toast('Backup imported successfully.');}catch(err){$('#import-status').textContent=err.message;}});
 event('#reset-all','click',async()=>{try{if($('#reset-confirm').value!=='RESET')return toast('Type RESET to confirm.');if(!await save())return;state=await api('reset','POST',{confirm:'RESET'});render();toast('Learning state reset. A recovery point was retained.');}catch(e){toast(e.message);}});
}
function run(code,tests,target,lesson,hints,options={}){
 if(pending){toast('A Python run is already in progress; it has a 20-second limit.');return Promise.resolve(null);}
 const activityState=state,activityId=recordActivity(state,{category:target.startsWith('#review-output-')?'retrieval':'coding',type:(tests||options.checks?.length)?'code-check':'code-run',ref:lesson||active?.id||'workspace',outcome:'submitted'});save();
 return new Promise(resolve=>{const id=++runCount;pending={id,activityId,activityState,target,lesson,hints,tests,options,resolve,targetElement:$(target),started:performance.now(),measurement:pythonRuns++?'python-repeat-isolated':'python-first'};const dependencies=runtimeDependencies(code,tests+JSON.stringify(options.checks||[]));$(target).textContent='Starting isolated Python'+(dependencies.packages.length?' + '+dependencies.packages.join(' + '):'')+'…';$('#runner').contentWindow.postMessage({type:'run',id,code,tests,dependencies,theme:document.documentElement.dataset.theme,checks:options.checks||[],inputs:options.inputs||[],trace:options.trace===true},runnerOrigin);setTimeout(()=>{if(pending?.id===id){const p=pending;pending=null;finishActivity(p.activityState,p.activityId,'timeout');if(state===p.activityState)save();if(p.targetElement?.isConnected)p.targetElement.textContent='Runner did not respond. Check both local ports and reload.';p.resolve(null);}},(options.trace===true&&!tests&&!options.checks?.length?45000:0)+(dependencies.packages.some(p=>['matplotlib','scikit-learn'].includes(p))?65000:25000));});
}
addEventListener('message',e=>{if(e.origin!==runnerOrigin||e.source!==$('#runner').contentWindow||e.data.type!=='result'||e.data.id!==pending?.id)return;const p=pending;pending=null;finishActivity(p.activityState,p.activityId,e.data.ok?((p.tests||p.options.checks?.length)?'passed':'completed'):'failed');if(state===p.activityState)save();timing(p.measurement,p.started);if(p.targetElement?.isConnected)p.targetElement.textContent=e.data.output;showPythonGuidance(p.targetElement,e.data.output,e.data.ok);showConsole(p.targetElement,e.data);if(p.tests&&p.options.record!==false){record('code',e.data.ok?1:0,p.hints,p.lesson);toast(e.data.ok?'Checks passed. Now explain why the implementation works.':'Attempt recorded. Read the error and test one hypothesis.');}p.resolve({...e.data,activityId:p.activityId});});
async function openSearch(){if(!state||!lessons||!curriculum)return;$('#search-dialog').showModal();$('#search-input').focus();$('#search-results').textContent='Loading local search…';try{searchBase??=await(searchLoading??=fetch('/content/search-index.json').then(r=>{if(!r.ok)throw Error('Search index unavailable');return r.json();}).catch(e=>{searchLoading=null;throw e;}));searchDocuments=[...searchBase,...Object.entries(state.notes).filter(([,text])=>text.trim()).map(([id,text])=>({type:'Note',id,title:lessons.find(l=>l.id===id)?.title||id,location:'Notebook',text,haystack:(text+' '+(lessons.find(l=>l.id===id)?.title||id)).toLocaleLowerCase()}))];renderSearch();}catch(e){$('#search-results').textContent=e.message;}}
function renderSearch(){const results=measure('search',()=>search(searchDocuments,$('#search-input').value));if(!$('#search-input').value.trim()){
  const host=$('#search-results');
  host.replaceChildren(...Array.from(document.querySelectorAll('#sidebar .q-nav a'),a=>{
   const link=a.cloneNode(true);link.className='search-result q-destination';link.removeAttribute('aria-current');
   link.onclick=()=>$('#search-dialog').close();return link;
  }));
  return;
 }
 $('#search-results').innerHTML=results.map(r=>`<a class="search-result" href="#${r.type==='Project'?'projects':'lesson/'+r.id}"><span class="eyebrow">${esc(r.type)} / ${esc(r.location)}</span><strong>${esc(r.title)}</strong><small>${esc(r.text.slice(0,150))}…</small></a>`).join('')||'<p>No matching content. Try “shape”, “copy”, or words from a note.</p>';$('#search-results').querySelectorAll('a').forEach(a=>a.onclick=()=>$('#search-dialog').close());}
$('#search-dialog').addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!event.isComposing){event.preventDefault();$('#search-dialog').close();}
});
$('#close-search').onclick=()=>$('#search-dialog').close();$('#search-input').oninput=renderSearch;
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.repeat||document.querySelector('dialog[open]'))return;
 const slash=e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.target.closest('input,textarea,select,[contenteditable],.cm-editor,[role=textbox]');
 if(slash||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();openSearch();}
});
// Keep the lesson hash when skipping over the rail and header.
$('.skip').addEventListener('click',event=>{
 event.preventDefault();
 $('#main').focus({preventScroll:true});
 window.scrollTo(0,0);
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('hashchange',()=>{if(saveTimer)save();render();});
async function recoveryStartup(error){
 $('#sidebar').innerHTML='<a class="brand" href="#settings">Usman Learning OS · Recovery</a>';$('#main').innerHTML='<h1>Learning data needs recovery</h1><p>'+esc(error.message)+'</p>'+recoveryPanel()+'<section class="panel"><h2>Restore from a backup file</h2><label for="recovery-import">Select an exported learning backup</label><input type="file" id="recovery-import" accept=".json,application/json"><p id="recovery-import-status" role="status"></p></section>';
 await bindRecovery({root:$('#main'),api,onRecovery:info=>persistence.initializeRecovery(info.revision),replace:()=>location.reload()});
 $('#recovery-import').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>32*1024*1024)throw Error('Backup exceeds 32 MB');const backup=JSON.parse(await file.text());const checked=await api('import/validate','POST',backup);if(!confirm(`Import validated backup with ${checked.evidence} evidence events? The previous raw state will be preserved.`))return;await api('import','POST',backup);location.reload();}catch(e){$('#recovery-import-status').textContent=e.message;}};
}
try{state=await api('state');[lessons,curriculum]=await Promise.all([fetch('/content/catalogue.json').then(r=>{if(!r.ok)throw Error('Curriculum catalogue unavailable');return r.json();}),fetch('/content/curriculum.json').then(r=>r.json())]);contentLoader=createContentLoader(lessons);try{const r=await fetch('/content/expeditions/foundation-pilot-v1.json');if(!r.ok)throw Error('Local Expedition definition unavailable');expeditionDefinition=validateDefinition(await r.json(),lessons);}catch(error){expeditionError=error.message;}render();timing('startup-shell',startupStarted);}catch(e){if(e.code==='STATE_INVALID')await recoveryStartup(e);else $('#main').innerHTML=`<h1>Unable to open the learning system</h1><p>${esc(e.message)}</p><p>Check the local server and reload. Your SQLite data has not been reset.</p>`;}

addEventListener('beforeunload',e=>{if(saveTimer||pendingWrites||saveError){e.preventDefault();e.returnValue='';}});
