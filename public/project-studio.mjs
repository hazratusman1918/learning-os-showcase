import {isProjectLab} from './project-labs.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Presentation only: IDs select artwork, never project capability or learner status.
const artwork={
 'sensor-lab':['blue','M3 17h4l3-10 4 18 4-14 3 6h8'],
 eda:['emerald','M5 5h22v22H5Z M5 12h22 M13 5v22 M19 18l2 2 5-5'],
 regression:['indigo','M5 4v23h24 M8 23 26 8 M10 13h.1 M17 20h.1 M22 6h.1'],
 classifier:['violet','M4 16h24 M16 4v24 M7 7h3v3H7Z M22 22h3v3h-3Z M21 7h3v3h-3Z'],
 recommend:['amber','M5 8h7v7H5Z M20 18h7v7h-7Z M12 11h11v7 M9 15v8h11'],
 anomaly:['rose','M3 24 8 21l5 2 4-17 5 16 7-2 M17 2v1'],
 images:['blue','M4 5h24v22H4Z M5 24l8-9 5 6 4-5 6 8 M21 10h.1'],
 nlp:['emerald','M4 6h24v16H14l-7 6v-6H4Z M9 11h14 M9 16h9'],
 rag:['indigo','M5 4h15v21H5Z M9 9h7 M9 14h5 M25 17a5 5 0 1 0 0 10a5 5 0 1 0 0-10 M28 26l3 4'],
 agent:['violet','M16 3 27 8v8c0 7-11 13-11 13S5 23 5 16V8Z M11 16l4 4 7-8'],
 api:['blue','M10 8 3 16l7 8 M22 8l7 8-7 8 M19 5l-6 22'],
 'finance-research':['amber','M5 5v22h23 M9 21l6-8 5 3 7-9 M23 7h4v4'],
 capstone:['violet','M4 5h9v9H4Z M20 19h9v9h-9Z M20 5h9v9h-9Z M4 19h9v9H4Z M13 9h7 M9 14v5 M24 14v5 M13 24h7'],
 'pandas-capstone':['emerald','M7 4h18v24H7Z M11 10h10 M11 16l2 2 3-4 M18 17h3 M11 23h10']
};
export function projectSaved(p,state){
 return (state.projects[p.id]||[]).some(i=>Number.isInteger(i)&&i>=0&&i<p.milestones.length)||
 ['-code','-report','-advanced-code','-advanced-report'].some(k=>!!state.drafts[p.id+k]?.trim())||
 Object.keys(state.workshops?.[p.id]?.attempts||{}).length>0||Object.keys(state.workshops?.[p.id+'-advanced']?.attempts||{}).length>0||
 (p.lessonId&&state.evidence.some(e=>e.lesson===p.lessonId));
}
export function projectStudio({projects,modules,lessons,state,renderDetail}){
 const names=new Map([...modules,...lessons].map(x=>[x.id,x.title])),available=projects.filter(p=>p.available).length;
 return `<section class="project-studio" aria-labelledby="studio-title"><header class="studio-heading"><div class="eyebrow">THE PROJECT LABORATORY</div><h1 id="studio-title">Project Studio</h1><p>Choose a practical investigation. Keep your reasoning, code and evidence together.</p><div class="studio-overview"><span>${available} available</span><span>${projects.length-available} upcoming briefs</span><span>Practice and self-review ≠ mastery</span></div></header><div class="studio-toolbar"><div role="group" aria-label="Filter projects">${[['all','All projects'],['available','Available'],['saved','Saved work'],['upcoming','Upcoming']].map(([id,label])=>`<button type="button" data-studio-filter="${id}" aria-pressed="${id==='all'}">${label}</button>`).join('')}</div><span data-studio-count role="status">${projects.length} projects</span></div><div class="studio-grid">${projects.map(p=>{
 const [tone,path]=artwork[p.id]||['violet','M5 5h22v22H5Z'],saved=!!projectSaved(p,state),milestones=new Set((state.projects[p.id]||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<p.milestones.length)).size;
 const kind=p.lessonId?'Interactive capstone':p.available?'Coding workshop':'Project brief';
 return `<details class="studio-card" data-studio-id="${esc(p.id)}" data-tone="${tone}" data-available="${!!p.available}" data-saved="${saved}"><summary><div class="studio-card-top"><span class="studio-icon"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg></span><span class="studio-availability">${p.available?'Available':'Upcoming · brief only'}</span></div><div class="studio-card-meta">${esc(p.level)} · ${kind}</div><h2>${esc(p.title)}</h2><p class="studio-description">${esc(p.objectives.join(' · '))}</p><p class="studio-prerequisites"><span>Useful foundations</span> ${p.prerequisites.map(id=>esc(names.get(id)||id)).join(' · ')}</p><div class="studio-card-bottom"><span data-studio-work>${saved?'Saved work':p.available?'Ready to explore':'Workspace not implemented'}${milestones?` · ${milestones}/${p.milestones.length} milestones (self-reported)`:''}</span><strong><span class="studio-open-label">${p.available?'Open project':'View brief'}</span><span class="studio-close-label">Close details</span> <span aria-hidden="true">↗</span></strong></div></summary><div class="studio-detail">${renderDetail(p)}${isProjectLab(p)?`<details class="studio-rubric"><summary>Evaluation rubric & further exploration</summary><h3>Evaluation rubric</h3><ul>${p.rubric.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Common mistakes</h3><ul>${p.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Extensions</h3><ul>${p.extensions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Reflection</h3>${p.reflection.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:''}</div></details>`;
 }).join('')}</div><p class="studio-empty" hidden>No projects match this filter. Saved work appears after you record milestones, write a project draft or attempt a linked capstone.</p></section>`;
}
export function bindProjectStudio({root,signal,state,projects}){
 const studio=root.querySelector('.project-studio');if(!studio)return;
 const cards=[...studio.querySelectorAll('.studio-card')];let active='all';
 const filter=()=>{let count=0;for(const card of cards){const project=projects.find(p=>p.id===card.dataset.studioId),saved=!!projectSaved(project,state),milestones=new Set((state.projects[project.id]||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<project.milestones.length)).size;card.dataset.saved=String(saved);card.querySelector('[data-studio-work]').textContent=(saved?'Saved work':project.available?'Ready to explore':'Workspace not implemented')+(milestones?` · ${milestones}/${project.milestones.length} milestones (self-reported)`:'');card.hidden=!(active==='all'||active==='available'&&card.dataset.available==='true'||active==='upcoming'&&card.dataset.available==='false'||active==='saved'&&card.dataset.saved==='true');if(!card.hidden)count++;}studio.querySelector('[data-studio-count]').textContent=`${count} ${count===1?'project':'projects'}`;studio.querySelector('.studio-empty').hidden=!!count;};
 studio.addEventListener('click',e=>{const button=e.target.closest('[data-studio-filter]');if(!button)return;active=button.dataset.studioFilter;studio.querySelectorAll('[data-studio-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));filter();},{signal});
 studio.addEventListener('toggle',e=>{if(e.target.matches('.studio-card'))filter();},{capture:true,signal});
 // Visible by default; observer only adds a one-time decorative entrance.
 if(!('IntersectionObserver' in window))return;const motion=matchMedia('(prefers-reduced-motion: reduce)');if(motion.matches)return;
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(motion.matches||entry.target.matches(':focus-within'))continue;entry.target.style.setProperty('--studio-delay',`${cards.indexOf(entry.target)%3*55}ms`);entry.target.classList.add('studio-entering');}},{threshold:.1});cards.forEach(c=>observer.observe(c));
 studio.addEventListener('animationend',e=>{if(e.animationName==='studio-enter')e.target.classList.remove('studio-entering');},{signal});
 studio.addEventListener('focusin',e=>{const card=e.target.closest('.studio-card');if(card){observer.unobserve(card);card.classList.remove('studio-entering');}},{signal});signal?.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
