import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {emptyState} from '../public/engine.mjs';
import {dashboardHTML} from '../public/dashboard.mjs';
import {practice} from '../public/quest.mjs';
import {renderTrail} from '../public/quest-trail.mjs';
import {subjectGroups} from '../public/sidebar-path.mjs';
import {resumePosition} from '../public/curriculum-model.mjs';

const load = name => JSON.parse(readFileSync(new URL('../content/'+name+'.json',import.meta.url),'utf8'));
const curriculum = load('curriculum');
const lessons = load('catalogue');
const groups = subjectGroups(curriculum, lessons);
const context = state => ({state, lessons, curriculum});

function pathCards(state) {
  const html = dashboardHTML(context(state));
  return [...html.matchAll(/<div class="track-tile"[^>]*>([\s\S]*?)<\/a>\s*<a class="track-map" href="([^"]+)"/g)]
    .map(([, body, map]) => ({
      lesson: body.match(/class="track-card" href="([^"]+)"/)[1], map,
      count: Number(body.match(/<progress value="(\d+)"/)[1]),
      total: Number(body.match(/<progress value="\d+" max="(\d+)"/)[1]),
      action: body.match(/class="track-verb">([^<]+)/)[1],
      art: body.match(/src="(\/quest\/[a-z]+\.svg)"/)[1]
    }));
}

test('the six paths pair each lesson with its trail map and a bundled landscape', () => {
  const state = emptyState(), before = structuredClone(state);
  const cards = pathCards(state);
  assert.deepEqual(cards.map(card => card.total), [110,8,23,32,18,37]);
  assert.equal(new Set(cards.map(card => card.art)).size, 6);
  for (const card of cards) {
    assert.equal(card.action, 'Start');
    assert.equal(card.count, 0);
    const id = card.lesson.split('/')[1];
    assert.ok(lessons.some(lesson => lesson.id === id));
    assert.equal(card.map, '#curriculum/trail/' + id);
    assert.match(readFileSync(new URL('../public'+card.art, import.meta.url),'utf8'), /^<svg /);
  }
  assert.deepEqual(state, before);
});

test('path actions preserve saved sections, ignore stale or duplicate completions and allow revisiting', () => {
  const state = emptyState();
  state.lastLesson = 'arrays';
  state.lessonUI.arrays = {section:'implementation'};
  state.completed = ['py-first-program','py-first-program','stale'];
  const [first, second] = pathCards(state);
  assert.equal(first.action, 'Next');
  assert.equal(first.count, 1);
  assert.equal(first.lesson, '#lesson/py-numbers-calculations');
  assert.equal(second.action, 'Resume');
  assert.equal(second.lesson, '#lesson/arrays/resume');
  assert.equal(second.map, '#curriculum/trail/arrays');
  state.lastLesson = 'removed';
  state.completed = lessons.filter(l => l.module==='numpy').map(l => l.id);
  const complete = pathCards(state)[1];
  assert.equal(complete.count, 8);
  assert.equal(complete.action, 'Revisit');
  assert.equal(complete.lesson, '#lesson/arrays');
  assert.deepEqual(state.evidence, []);
});

test('a trail segment connects each adjacent pair of visible camps', () => {
  const state = emptyState();
  for (const group of groups) {
    state.lastLesson = group.lessons[0].id;
    const html = renderTrail(context(state));
    const count = Math.min(group.units.length, 8);
    assert.equal(html.match(/class="qt-marker"/g).length, count);
    const segments = html.match(/<svg class="qt-dots"[^>]*>([\s\S]*?)<\/svg>/)[1];
    assert.equal((segments.match(/<path\/>/g) || []).length, count - 1);
  }
});

test('Today and the trail keep every unit reachable with the saved lesson and real durations', () => {
  const seen = new Set();
  const state = emptyState();
  for (const {units} of groups) for (const unit of units) {
    const lesson = unit.lessons.at(-1);
    state.lastLesson = lesson.id;
    state.lessonUI[lesson.id] = {section:'implementation', step:0, mode:'beginner', activities:[], revealed:[]};
    const before = structuredClone(state);
    const href = resumePosition(lessons,state).href;
    const dashboard = dashboardHTML(context(state));
    const trail = renderTrail(context(state));
    const cards = [...dashboard.matchAll(/class="q-card" href="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(cards.length,Math.min(4,unit.lessons.length));
    assert.ok(cards.includes(href));
    assert.ok(dashboard.includes('class="button primary" href="'+href+'"'));
    assert.ok(dashboard.includes(lesson.minutes+' min'));
    assert.ok(trail.includes('data-camp="'+unit.id+'"'));
    assert.ok(trail.includes('href="'+href+'"'));
    const links = [...trail.matchAll(/href="#lesson\/([^/"]+)/g)].map(m=>m[1]);
    assert.deepEqual(links,unit.lessons.map(l=>l.id));
    for (const id of links) seen.add(id);
    assert.deepEqual(state,before);
  }
  assert.deepEqual([...seen].sort(),lessons.map(l=>l.id).sort());
});

test('New, stale, completed and empty paths do not invent progress', () => {
  const state = emptyState();
  const fresh = dashboardHTML(context(state));
  assert.match(fresh,/Start mission/);
  assert.doesNotMatch(fresh,/\bXP\b/);
  assert.match(fresh,/valley\.png/);
  state.lastLesson = 'removed-lesson';
  assert.ok(dashboardHTML(context(state)).includes('href="#lesson/'+lessons[0].id+'"'));
  state.lastLesson = lessons[0].id;
  state.completed = groups[0].units[0].lessons.map(l=>l.id);
  const done = dashboardHTML(context(state));
  assert.match(done,/Unit complete/);
  assert.match(done,/Session completed/);
  assert.match(renderTrail(context(state)),/qt-done/);
  assert.deepEqual(state.evidence,[]);
  const empty = {...context(state), lessons:[]};
  assert.match(dashboardHTML(empty),/No active path/);
  assert.match(practice(empty),/Choose a path/);
  assert.equal(renderTrail(empty),'');
});

test('Practice links only to available lessons and respects specialist workspaces', () => {
  const state = emptyState();
  const initial = practice(context(state));
  assert.match(initial,/py-first-program\/checkpoint\/challenge/);
  for (const [,id] of initial.matchAll(/href="#lesson\/([^/"]+)/g)) {
    assert.ok(lessons.some(l=>l.id===id));
  }
  for (const lesson of lessons.filter(l=>l.experience?.investigation || l.experience?.studio)) {
    state.lastLesson = lesson.id;
    assert.doesNotMatch(practice(context(state)),/checkpoint\/challenge/);
  }
  assert.deepEqual(state.evidence,[]);
});
