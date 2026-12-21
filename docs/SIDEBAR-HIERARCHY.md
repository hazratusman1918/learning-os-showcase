# Current Path subject hierarchy

The current implementation is the second-pass desktop cockpit documented in [SIDEBAR-COCKPIT.md](SIDEBAR-COCKPIT.md). The record below describes the historical first pass; its subject-only behavior and measurements are superseded.

Desktop-only navigation upgrade, 29 September 2026. No editor/workshop, competency, review, lesson content, recovery, or learner database migration.

## Before and after

Previously app.mjs built a flat non-Pandas lesson list using ID-prefix filtering, then appended separately hardcoded Pandas chapter disclosures. The curriculum page removed that list entirely. The new reusable sidebar-path module is used throughout the normal shell, including Curriculum, and resolves each lesson's module through canonical module.parent relationships to its root subject. Root module order determines subject order; canonical lesson manifest order determines lesson order. No separate list of lesson assignments exists.

Only canonical metadata additions are optional subjectTitle values on the existing Python, NumPy and Pandas roots. All other roots automatically fall back to their existing title. No lesson IDs, routes, assessment programs or prerequisite relationships changed. Validation rejects duplicate lessons/modules, missing parents, cyclic parent chains and lessons without a subject.

| Subject | Available lessons |
| --- | ---: |
| Python | 2 |
| NumPy | 8 |
| Pandas | 23 |

Objects and Functions correctly belong to Python, not NumPy. Future subjects need only the existing module/parent/lesson metadata; no component rewrite. Empty planned subjects stay in the Curriculum roadmap until they have actual lessons.

## Interaction

Native details/summary provides keyboard Enter/Space activation and accessible disclosure semantics. Several subjects can remain open. Boolean expansion choices are stored in browser-local UI preferences (usman-sidebar-subjects-v1), separately from learner state and backups. Unavailable browser storage gracefully falls back to the current session.

A changed lesson opens its subject, including deep links, then brings the active link into the path viewport after lazy loading. Subsequent shell renders do not override manual collapse. A Current subject label remains visible even when collapsed. The current lesson has a dot, border, bold text and aria-current; completed lessons have a check and accessible Completed label. A current/completed lesson retains both facts in its accessible label.

Progress is unique state.completed lesson count / available subject lesson count, visibly labelled completed. It is not a mastery percentage. No evidence or competency calculations are added. Counts and status labels refresh through the existing learning-save event without rebuilding editors or the sidebar.

Only the path scrolls; workspace destinations and Data & settings remain accessible. Subject headers remain sticky within their group. There is no continuous path line. Existing global search (Ctrl K), Today/Curriculum continue actions and lesson navigation are retained without redundant sidebar search/resume panels.

## Verification

Targeted tests verify canonical membership, exact-once rendering, order, generic future nesting, invalid mappings, completion semantics and read-only rendering. Desktop browser checks visit every one of the 33 lesson routes, test keyboard toggles, multiple open groups, active/deep-link behavior, expansion reload, completion states and active-link viewport visibility after lazy loading.

The browser fixture seeds existing workshop progress before navigating; lesson mounting's pre-existing empty-record initialization is not treated as a sidebar mutation. Existing completion, drafts, notes, evidence, reviews, projects and workshop records are compared before/after and remain unchanged. Test databases are isolated from the installed learner database.

Final unit suite: 76/76 passed. Content validation passed for 33 lessons, 35 modules, 14 projects, shared experiences and generated catalogue/search consistency. Targeted desktop sidebar checks passed with zero page exceptions and external requests. Full desktop regression passed all 12 scenarios: real Python/NumPy, examples and failed starters, hints/reset/theme/search, timeout, notes/projects/reviews, backup/import, API isolation and restart persistence. The final save-event count refresh and scroll-layout timing fixes were then covered by the targeted desktop suite; the full suite was not redundantly rerun. No unexpected browser errors or external requests were reported.

Desktop screenshots cover NumPy active, Pandas active with NumPy collapsed, multiple open subjects, completed Python, and later/scrolled Pandas. Artifacts are under the chat workspace outputs/sidebar; synthetic completion counts are test fixtures, never real learner data.

## Files

- public/sidebar-path.mjs: grouping, rendering and UI preference/controller logic.
- public/sidebar-path.css: desktop hierarchy/scroll/focus-compatible styling.
- public/app.mjs: replace old path rendering with the reusable hierarchy.
- public/index.html and server.mjs: serve/load the new assets.
- content/curriculum.json: three optional subject display titles.
- scripts/validate-content.mjs: validate subject resolution.
- tests/sidebar.test.mjs and tests/sidebar-browser.mjs: targeted coverage.
- docs/SIDEBAR-HIERARCHY.md: this record.

## Limits

Expansion preferences are browser-local and are not portable learner backup data. No sidebar-only search or virtualization was added; existing search remains available. Planned subjects without lessons are intentionally excluded from Current Path. Existing historical responsive CSS was not changed or tested. No mobile work, Expeditions, unrelated phase or coding-workspace redesign was performed.


