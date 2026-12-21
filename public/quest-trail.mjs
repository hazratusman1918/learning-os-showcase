import {subjectGroups, currentPosition} from './sidebar-path.mjs';
import {lessonHref, moduleProgress, resumePosition} from './curriculum-model.mjs';

const esc = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
const number = n => String(n).padStart(2, '0');
const pageSize = 8;
const river = 'M-10 305 Q150 177 256 236 T529 227 T788 212 T1030 180';

function selection({curriculum, lessons, state}) {
  const groups = subjectGroups(curriculum, lessons);
  const resume = resumePosition(lessons, state);
  const target = globalThis.location?.hash.match(/^#curriculum\/trail\/([^/]+)$/)?.[1];
  const position = currentPosition(groups, target) || currentPosition(groups, resume?.lesson.id);
  return {groups, resume, ...position};
}

function missions(unit, state, resume) {
  return `<div class="qt-row">
    <h3 id="trail-unit-title" tabindex="-1"><img src="/quest/tent.svg" alt="" width="34"> ${esc(unit.title)}</h3>
    <button type="button" data-trail-back>↑ Back to map</button>
  </div>
  <ol class="qt-missions" aria-label="Camp missions">${unit.lessons.map((lesson, index) => {
    const here = resume.lesson.id === lesson.id;
    const completed = state.completed.includes(lesson.id);
    const labels = [
      here && (resume.started ? 'Resume' : 'Start here'),
      completed && '✓ Completed',
      state.reviews[lesson.id]?.due <= Date.now() && 'Review due'
    ].filter(Boolean);
    return `<li><a href="${here ? resume.href : lessonHref(lesson.id)}" ${here ? 'aria-current="step"' : ''}>
      <span class="qt-number">${number(index + 1)}</span>
      <span>${esc(lesson.title)}${labels.length ? `<small>${labels.join(' · ')}</small>` : ''}</span>
      <span aria-hidden="true">→</span></a></li>`;
  }).join('')}</ol>`;
}

function route(subject, unit, state, resume) {
  const {units} = subject;
  const start = Math.floor(units.indexOf(unit) / pageSize) * pageSize;
  const camps = units.slice(start, start + pageSize);
  const progress = moduleProgress(subject.lessons, state);
  const ranges = units.length <= pageSize ? '' : units.map((_, i) => i % pageSize ? '' :
    `<button type="button" data-trail-range="${i}" aria-pressed="${i === start}" aria-controls="trail-map">
      Units ${number(i + 1)}–${number(Math.min(i + pageSize, units.length))}</button>`).join('');
  return `<div class="qt-row qt-progress">
    <span role="status">${progress.completed} of ${progress.total} lessons completed</span>
    ${ranges ? `<div class="qt-ranges">${ranges}</div>` : ''}
  </div>
  <div class="qt-terrain" id="trail-map">
    <svg class="qt-river" viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <path d="${river}" stroke="#1b4462" stroke-width="17"/>
      <path d="${river}" stroke="#296086" stroke-width="6"/>
    </svg>
    <svg class="qt-dots" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="3 9">
      ${camps.slice(1).map(() => '<path/>').join('')}
    </svg>
    <ol aria-label="Units in ${esc(subject.title)}" class="qt-camps">${camps.map((u, i) => {
      const {completed, total} = moduleProgress(u.lessons, state);
      const current = u.lessons.includes(resume.lesson);
      const done = completed === total;
      return `<li><button type="button" class="qt-stop${done ? ' qt-done' : ''}" data-camp="${esc(u.id)}"
        aria-pressed="${unit === u}" aria-controls="trail-missions" ${current ? 'aria-current="step"' : ''}>
        <span class="qt-pin"><span class="qt-marker">${number(start + i + 1)}</span></span>
        <span class="qt-place">${esc(u.title.replace(/^(?:Unit \d+ · |\d+ )/, ''))}</span>
        <span class="qt-count">${current ? 'Here · ' : ''}${done ? '✓ ' : ''}${completed}/${total}<span class="sr-only"> lessons completed</span></span>
      </button></li>`;
    }).join('')}</ol>
  </div>
  <div id="trail-missions">${missions(unit, state, resume)}</div>`;
}

export function renderTrail(context) {
  if (!context.lessons.length) return '';
  const {groups, subject, unit, resume} = selection(context);
  return `<section class="quest-trail" aria-labelledby="trail-heading">
    <div class="qt-kicker"><img src="/quest/flag.svg" alt="" width="20"> Trail map</div>
    <div class="qt-row">
      <h2 id="trail-heading">Learning paths</h2>
      <button type="button" data-trail-list><img src="/quest/pages.svg" alt="" width="20"> Curriculum list</button>
    </div>
    <div class="qt-row qt-tools">
      <select id="trail-subject" aria-label="Learning path">${groups.map(g =>
        `<option value="${esc(g.id)}" ${g === subject ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}</select>
      <p>Choose a camp to see its lessons.</p>
    </div>
    <div id="trail-track">${route(subject, unit, context.state, resume)}</div>
  </section>`;
}

// Follow actual pin centres so the line stays aligned as titles wrap or type scales.
function trace(map) {
  const svg = map.querySelector('.qt-dots');
  const bounds = svg.getBoundingClientRect();
  if (!bounds.width) return;
  const points = Array.from(map.querySelectorAll('.qt-pin'), pin => {
    const box = pin.getBoundingClientRect();
    return [box.left + box.width / 2 - bounds.left, box.top + box.height / 2 - bounds.top];
  });
  points.slice(1).forEach(([x, y], i) => {
    const [prevX, prevY] = points[i];
    let d = `M${prevX} ${prevY}`;
    if (i === 3) {
      const bend = bounds.width - 10;
      d += `C${bend} ${prevY + 25} ${bend} ${y - 25} ${x} ${y}`;
    } else {
      d += `Q${(prevX + x) / 2} ${(prevY + y) / 2 + (i % 2 ? 55 : -55)} ${x} ${y}`;
    }
    svg.children[i].setAttribute('d', d);
  });
}

export function bindTrail(root, signal, context) {
  const trail = root.querySelector('.quest-trail');
  if (!trail) return;
  const track = trail.querySelector('#trail-track');
  const select = trail.querySelector('#trail-subject');
  const {groups, resume} = selection(context);
  const observer = new ResizeObserver(() => trace(track));
  observer.observe(track.querySelector('.qt-camps'));
  signal.addEventListener('abort', () => observer.disconnect(), {once:true});
  // Segment i joins camps i and i + 1. Preview either end without selecting a camp.
  function preview(event) {
    if (!event.target.matches('.qt-stop')) return;
    const active = Array.from(track.querySelectorAll('.qt-stop'), stop => stop.matches(':hover, :focus-visible'));
    track.querySelectorAll('.qt-dots path').forEach((path, i) => {
      path.classList.toggle('qt-lit', active[i] || active[i + 1]);
    });
  }
  for (const type of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    track.addEventListener(type, preview, {capture:true, signal});
  }
  if (location.hash.startsWith('#curriculum/trail/')) {
    // An explicit trail link takes priority over the saved list scroll.
    queueMicrotask(() => { if (!signal.aborted) trail.scrollIntoView({block:'start'}); });
  }
  function show(subject, unit) {
    observer.disconnect();
    track.innerHTML = route(subject, unit, context.state, resume);
    observer.observe(track.querySelector('.qt-camps'));
    history.replaceState(history.state, '', '#curriculum/trail/' + encodeURIComponent(unit.lessons[0].id));
  }
  select.addEventListener('change', () => {
    const subject = groups.find(g => g.id === select.value);
    const unit = subject.units.find(u => u.lessons.includes(resume.lesson))
      || subject.units.find(u => u.lessons.some(l => !context.state.completed.includes(l.id)))
      || subject.units[0];
    show(subject, unit);
  }, {signal});
  trail.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const subject = groups.find(g => g.id === select.value);
    if (button.hasAttribute('data-trail-list')) {
      history.replaceState(history.state, '', '#curriculum');
      const search = root.querySelector('#curriculum-search');
      search.focus({preventScroll:true});
      search.scrollIntoView({block:'center'});
    } else if (button.hasAttribute('data-trail-back')) {
      const stop = track.querySelector('[data-camp][aria-pressed=true]');
      stop.focus({preventScroll:true});
      stop.scrollIntoView({block:'center'});
    } else if (button.hasAttribute('data-trail-range')) {
      show(subject, subject.units[Number(button.dataset.trailRange)]);
      track.querySelector('[data-trail-range][aria-pressed=true]').focus({preventScroll:true});
    } else if (button.hasAttribute('data-camp')) {
      show(subject, subject.units.find(u => u.id === button.dataset.camp));
      const title = track.querySelector('#trail-unit-title');
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'center'});
    }
  }, {signal});
}
