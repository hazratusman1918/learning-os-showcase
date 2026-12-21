import {home} from './living.mjs';
import {activityHTML} from './activity-ui.mjs';
import {mastery} from './engine.mjs';
import {resumePosition, focusPosition, lessonHref} from './curriculum-model.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const tracks = [
  ['Foundations', 'Python & tools', 'Write programs, debug them and work with Git.', 'foundation', 'dusk', m => m.startsWith('python-foundations-') || ['python','developer'].includes(m)],
  ['Numerical computing', 'NumPy', 'Explore arrays, shapes and transformations.', 'numpy', 'frost', m => m === 'numpy'],
  ['Data analysis', 'Pandas', 'Clean messy tables and find useful patterns.', 'pandas', 'grove', m => m.startsWith('pandas-')],
  ['Mathematical thinking', 'Mathematics', 'Explore the ideas behind the algorithms.', 'math', 'amber', m => m === 'math'],
  ['Visual reasoning', 'Visualization', 'Build charts and question what they show.', 'visual', 'bloom', m => m === 'visualization'],
  ['Learning from data', 'Machine learning', 'Train models and test them against evidence.', 'ml', 'orbit', m => ['ml','supervised'].includes(m)],
];

const pathArtwork = {
  foundation: '<path d="m16 3 12 7v13l-12 7-12-7V10Z M4 10l12 7 12-7 M16 17v13 M10 6l12 7v7"/>',
  numpy: '<rect x="4" y="4" width="9" height="9" rx="1.5"/><rect x="19" y="4" width="9" height="9" rx="1.5"/><rect x="4" y="19" width="9" height="9" rx="1.5"/><rect x="19" y="19" width="9" height="9" rx="1.5"/>',
  pandas: '<rect x="4" y="19" width="5" height="9" rx="1"/><rect x="13.5" y="11" width="5" height="17" rx="1"/><rect x="23" y="4" width="5" height="24" rx="1"/>',
  math: '<path d="M4 9h24 M11 9c0 9-1 15-4 18 M22 9v15c0 4 5 4 6 0"/>',
  visual: '<path d="m5 25 8-12 7 5 7-12"/><circle cx="5" cy="25" r="2"/><circle cx="13" cy="13" r="2"/><circle cx="20" cy="18" r="2"/><circle cx="27" cy="6" r="2"/>',
  ml: '<path d="m10 6 16 15-20 6Z"/><circle cx="10" cy="6" r="3"/><circle cx="26" cy="21" r="3"/><circle cx="6" cy="27" r="3"/>',
};
const pathIcon = tone => `<svg width="17" height="17" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pathArtwork[tone]}</svg>`;
const mapIcon = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/></svg>';

// A pointer only moves the artwork. Links, progress and text stay still.
export function bindLearningPaths(root, signal) {
  const section = root.querySelector('.dashboard-tracks');
  if (!section || signal?.aborted) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame, active;
  function reset() {
    cancelAnimationFrame(frame);
    active?.style.removeProperty('--pan-x');
    active?.style.removeProperty('--pan-y');
    active = null;
  }
  for (const card of section.querySelectorAll('.track-card')) {
    card.addEventListener('pointermove', event => {
      if (motion.matches) return;
      active = card;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--pan-x', `${(0.5 - (event.clientX - box.left) / box.width) * 12}px`);
        card.style.setProperty('--pan-y', `${(0.5 - (event.clientY - box.top) / box.height) * 4}px`);
      });
    }, {signal});
    card.addEventListener('pointerleave', reset, {signal});
    card.addEventListener('pointercancel', reset, {signal});
  }
  motion.addEventListener('change', reset, {signal});
  signal?.addEventListener('abort', reset, {once:true});
}

// Presentation only: all counts come from existing learner state and curriculum.
export function dashboardHTML({lessons, curriculum, state, expedition = null}) {
  const resume = resumePosition(lessons, state);
  if (!resume) return '<section class="panel empty"><h1>No active path</h1><a href="#curriculum">Browse learning paths</a></section>';
  const focus = focusPosition(resume, state);
  const due = lessons.filter(l => state.reviews[l.id]?.due <= Date.now());
  const completed = new Set(state.completed);
  const recent = [...new Set(state.evidence.slice().reverse().map(e => e.lesson))]
    .map(id => lessons.find(l => l.id === id)).filter(Boolean).slice(0, 3);
  const upcoming = lessons.filter(l => state.reviews[l.id]?.due > Date.now())
    .sort((a,b) => state.reviews[a.id].due - state.reviews[b.id].due)[0];
  const attention = recent.length ? `<section class="dashboard-activity" aria-labelledby="activity-title"><h2 id="activity-title">Recent learning</h2>${recent.map(l => {
    const evidence = mastery(state, l.id);
    const last = state.evidence.filter(e => e.lesson === l.id).at(-1);
    return `<a class="activity-row" href="#lesson/${esc(l.id)}"><strong>${esc(l.title)}</strong><span>${evidence.retained ? 'Retained' : evidence.demonstrated ? 'Demonstrated' : 'Practice recorded'} · ${esc(last.kind)} · ${esc(new Date(last.at).toLocaleDateString())}</span></a>`;
  }).join('')}${upcoming ? `<p class="muted">Next scheduled review: <a href="#review/${esc(upcoming.id)}">${esc(upcoming.title)}</a> · ${esc(new Date(state.reviews[upcoming.id].due).toLocaleDateString())}</p>` : ''}</section>` : '';
  const cards = tracks.map(([title, tag, description, tone, scene, match]) => {
    const items = lessons.filter(l => match(l.module));
    if (!items.length) return '';
    const count = items.filter(l => completed.has(l.id)).length;
    const current = resume.started && items.includes(resume.lesson);
    const next = current ? resume.lesson : items.find(l => !completed.has(l.id)) || items[0];
    const href = current ? resume.href : lessonHref(next.id);
    const action = count === items.length ? 'Revisit' : current ? 'Resume' : count ? 'Next' : 'Start';
    const minutes = next.minutes ? `<span class="track-time">${esc(next.minutes)} min</span>` : '';
    return `<div class="track-tile" data-tone="${tone}">
      <a class="track-card" href="${esc(href)}" data-tone="${tone}">
        <div class="track-scene">
          <img src="/quest/${scene}.svg" alt="" width="192" height="60" loading="lazy">
          <span class="track-subject">${pathIcon(tone)}${tag}</span>
        </div>
        <div class="track-body">
          <h3>${title}</h3><p>${description}</p>
          <div class="track-progress-label"><span>${count} / ${items.length} sessions completed</span><strong>${Math.round(count/items.length*100)}%</strong></div>
          <progress value="${count}" max="${items.length}" aria-label="${title} sessions completed"></progress>
        </div>
        <div class="track-action">
          <span class="track-target"><span class="track-verb">${action}${minutes}</span><span class="track-lesson">${esc(next.title)}</span></span>
          <span class="track-arrow" aria-hidden="true">→</span>
        </div>
      </a>
      <a class="track-map" href="#curriculum/trail/${encodeURIComponent(next.id)}" aria-label="View ${title} on the trail map">${mapIcon}<span aria-hidden="true">Map</span></a>
    </div>`;
  }).join('');
  return `${home({state,lessons,curriculum,resume,focus,due,expedition,completed,upcoming})}
    ${activityHTML({state,lessons})}
    ${attention}<section class="dashboard-tracks" aria-labelledby="tracks-title"><div class="section-header"><div><div class="eyebrow">CURRICULUM</div><h2 id="tracks-title">Your learning paths</h2></div><a href="#curriculum">View full curriculum →</a></div><div class="track-grid">${cards}</div><p class="progress-note">Completed sessions record practice. Retained concepts require independent, delayed retrieval.</p></section>
    <section class="learning-loop"><span class="loop-symbol" aria-hidden="true">∞</span><div><h2>Practice and evidence</h2><p>Predict before you run. Explain what changed. Come back and try from memory.</p></div><a href="#insights">Understand your progress →</a></section><div class="quiet-note">Your workspace, on your device. Lessons, code, and notes work offline.</div>`;
}
