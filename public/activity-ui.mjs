import {activityIndex,categories,shiftDay,isCoding} from './activity.mjs';
import {mastery} from './engine.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={coding:'Coding',retrieval:'Retrieval',experiments:'Experiments',projects:'Projects',challenges:'Answer submissions'};
const number=n=>n.toLocaleString();
const dateLabel=key=>new Intl.DateTimeFormat(undefined,{dateStyle:'long',timeZone:'UTC'}).format(new Date(key+'T12:00:00Z'));
export function activityHTML({state,lessons}) {
  const a=state.activity,index=activityIndex(a),statuses=lessons.map(l=>mastery(state,l.id));
  const stats=[['Recorded coding attempts',index.totals.coding,'Runs and checks; older history is partial'],['Completed sessions',lessons.filter(l=>state.completed.includes(l.id)).length,`Recorded lesson completions / ${lessons.length}`],['Active learning days',index.activeDays,'In the trailing 12 months'],['Activity streak',index.streak,'Consecutive days; today or yesterday'],['Demonstrated lessons',statuses.filter(s=>s.demonstrated).length,`Authoritative evidence / ${lessons.length}`],['Retained lessons',statuses.filter(s=>s.retained).length,`Delayed retrieval evidence / ${lessons.length}`]];
  return `<section class="learning-activity" aria-labelledby="activity-heading"><div class="activity-heading"><div><div class="eyebrow">PRACTICE & EVIDENCE</div><h2 id="activity-heading">Learning progress</h2></div><span class="activity-principle">Activity is practice, not mastery.</span></div><div class="activity-stats">${stats.map(([label,value,note])=>`<article><span>${label}</span><strong>${number(value)}</strong><small>${note}</small></article>`).join('')}</div><div class="activity-surface"><div class="activity-toolbar"><div><h3>Learning activity</h3><p id="activity-total"></p></div><label>Show <select id="activity-filter"><option value="all">All activity</option>${categories.filter(c=>c!=='challenges').map(c=>`<option value="${c}">${labels[c]}</option>`).join('')}</select></label></div><p class="activity-tracking">${a?`Tracking started ${esc(new Date(a.startedAt).toLocaleDateString())}. Earlier history contains only recoverable checks, retrieval and dated capstone records.`:'Activity tracking has not started yet.'} Missing records mean unknown activity, not proof of inactivity.</p>${a?.capacityReachedAt?'<p class="activity-tracking" role="status">Activity storage reached its 100,000-record limit. New activity is not recorded; totals and streaks are incomplete. Existing history and learning evidence are preserved.</p>':''}<div class="activity-scroll" tabindex="0" aria-label="Activity calendar; scroll horizontally if needed"><div id="activity-calendar"></div></div><div class="activity-key"><span id="activity-zone"></span><div aria-label="Activity intensity legend">Less ${[0,1,2,3,4].map(i=>`<i class="activity-cell level-${i}" aria-hidden="true"></i>`).join('')} More <small>0 · 1 · 2–3 · 4–7 · 8+</small></div></div><p id="activity-preview" role="status">Focus or hover a day to inspect its counts. Select a day to read its history.</p><details class="activity-history"><summary>Daily activity history</summary><label class="activity-date-label">Choose a date, including older history <input id="activity-history-date" type="date" max="${index.today}"></label><div id="activity-detail"><p>Select a day in the calendar. Older unrecorded runs cannot be reconstructed.</p></div></details><p class="activity-footnote">All activity includes answer submissions. Coded retrieval appears in both Coding and Retrieval filters, once in All activity. Runs without a saved result remain “submitted”; they are not reported as successful.</p></div></section>`;
}
export function bindActivity({root,state,lessons,curriculum,signal}) {
  const section=root.querySelector('.learning-activity');if(!section)return;
  // One pass through the ledger; changing filters and selecting days reuse the index.
  const index=activityIndex(state.activity),filter=section.querySelector('#activity-filter'),calendar=section.querySelector('#activity-calendar'),detail=section.querySelector('#activity-detail');
  const titles=new Map([...lessons,...(curriculum.projects||[])].map(l=>[l.id,l.title]));
  let selected=null,limit=20;
  const eventsFor=day=>(index.days.get(day)||[]).filter(e=>filter.value==='all'||(filter.value==='coding'?isCoding(e):e.category===filter.value));
  const describe=day=>{
    const events=eventsFor(day),counts=categories.map(c=>{const n=events.filter(e=>e.category===c).length;return n?`${labels[c]}: ${n}`:'';}).filter(Boolean);
    return `${dateLabel(day)} · ${events.length} recorded ${events.length===1?'action':'actions'}${counts.length?' · '+counts.join(', '):' · No qualifying records; older activity may be unavailable.'}`;
  };
  const renderDetail=()=>{
    if(!selected)return;
    const events=eventsFor(selected).slice().sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
    detail.innerHTML=`<h4>${esc(dateLabel(selected))}</h4><p>${esc(describe(selected))}</p>${events.length?`<ol>${events.slice(0,limit).map(e=>`<li><time datetime="${new Date(e.at).toISOString()}">${esc(new Date(e.at).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit',timeZone:index.timeZone}))}</time><div><strong>${esc(titles.get(e.ref)||e.ref)}</strong><span>${labels[e.category]} · ${esc(e.type.replaceAll('-',' '))}</span>${e.source!=='recorded'?'<small>Recovered record · historical coverage is incomplete</small>':''}</div><span class="activity-outcome">${esc(e.outcome.replaceAll('-',' '))}${e.score!==undefined?' · score '+Math.round(e.score*100)+'%':''}</span></li>`).join('')}</ol>${events.length>limit?'<button type="button" data-activity-more>Show 20 more</button>':''}`:'<p class="activity-empty">No recorded actions match this day and filter. Browsing, typing and moving controls are not counted.</p>'}`;
  };
  const render=()=>{
    let day=index.start;const offset=new Date(day+'T12:00:00Z').getUTCDay(),cells=Array.from({length:offset},()=>'<span class="activity-cell activity-padding" aria-hidden="true"></span>'),weeks=[];let total=0,lastMonth='';
    for(let position=offset;day<=index.today;position++,day=shiftDay(day,1)) {
      const n=eventsFor(day).length;total+=n;const level=n===0?0:n===1?1:n<=3?2:n<=7?3:4;
      const week=Math.floor(position/7),month=day.slice(0,7);if(month!==lastMonth){if(week>0&&weeks[week-1])weeks[week-1]='';weeks[week]=new Intl.DateTimeFormat(undefined,{month:'short',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));lastMonth=month;}
      cells.push(`<button type="button" class="activity-cell level-${level}" data-activity-day="${day}" tabindex="${day===((selected&&selected>=index.start&&selected<=index.today)?selected:index.today)?0:-1}" aria-pressed="${day===selected}" aria-label="${esc(describe(day))}" title="${esc(describe(day))}"></button>`);
    }
    const columns=Math.ceil(cells.length/7);
    calendar.innerHTML=`<div class="activity-months" aria-hidden="true">${Array.from({length:columns},(_,i)=>`<span>${esc(weeks[i]||'')}</span>`).join('')}</div><div class="activity-grid-wrap"><div class="activity-weekdays" aria-hidden="true">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<span>${d}</span>`).join('')}</div><div class="activity-grid" role="group" aria-label="Daily recorded learning activity">${cells.join('')}</div></div>`;
    section.querySelector('#activity-total').textContent=`${number(total)} recorded actions · ${dateLabel(index.start)} – ${dateLabel(index.today)}`;
    section.querySelector('#activity-zone').textContent=`Calendar timezone: ${index.timeZone}`;
    if(!total)section.querySelector('#activity-preview').textContent='No recorded activity in this range and filter. Your next qualifying attempt will appear here.';
    renderDetail();
  };
  const dateInput=section.querySelector('#activity-history-date');
  dateInput.addEventListener('change',()=>{const value=dateInput.value;if(!value||!dateInput.validity.valid)return;selected=value;limit=20;render();},{signal});
  filter.addEventListener('change',()=>{limit=20;render();},{signal});
  const preview=e=>{const b=e.target.closest('[data-activity-day]');if(b)section.querySelector('#activity-preview').textContent=describe(b.dataset.activityDay);};
  section.addEventListener('pointerover',preview,{signal});section.addEventListener('focusin',preview,{signal});
  section.addEventListener('click',e=>{
    if(e.target.closest('[data-activity-more]')){limit+=20;renderDetail();return;}
    const b=e.target.closest('[data-activity-day]');if(!b)return;
    selected=b.dataset.activityDay;dateInput.value=selected;limit=20;
    for(const cell of calendar.querySelectorAll('button')){cell.tabIndex=cell===b?0:-1;cell.setAttribute('aria-pressed',String(cell===b));}
    renderDetail();section.querySelector('.activity-history').open=true;
  },{signal});
  calendar.addEventListener('keydown',e=>{
    const b=e.target.closest('[data-activity-day]');if(!b)return;
    const buttons=[...calendar.querySelectorAll('button')],i=buttons.indexOf(b),delta={ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7}[e.key];
    if(delta===undefined&&!['Home','End'].includes(e.key))return;e.preventDefault();
    const next=buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,i+delta))];
    buttons.forEach(c=>c.tabIndex=c===next?0:-1);next.focus();
  },{signal});
  render();
}
