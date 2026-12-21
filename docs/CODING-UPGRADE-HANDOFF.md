# Coding workspace upgrade closeout — 29 September 2026

## Interruption audit

The editor bundle, shared adapter/workspace, workshop engine, six guided lesson definitions, sensor project, structured runner feedback, private result channel, and guided-evidence safeguard were already installed. The feedback duplication and sensor structured-array/NaN assertion fixes were already installed. All 33 original implementation, advanced and worked programs had passed; desktop functional regression had passed. The final installation was stopped by usage-limit approval processing, not a source or test error.

At resume, 37 of 40 staged files matched installation. The remaining changes were whole-task/debug reset-and-restore controls in lesson-components/controller and correcting the project-only test's report filename/message. A project-only success had overwritten the full-content report with an empty lesson list, so that old report was not evidence of final all-content success.

After resume: installed those changes, expanded cancel/reset/restore browser assertions, reran targeted workshop/persistence/project checks, and performed one final full unit/content/desktop regression milestone. Updated these persistent records. No learner database or Git history was modified.

## Coverage

All 33 authored lessons use CodeMirror for implementation (beginner and advanced), debugging and experimentation. Coding retrieval also uses the shared adapter. Written answers, explanations, diagnoses, notes and project reports intentionally remain ordinary text fields. Hidden synchronized textareas remain compatibility/failure fallbacks; no normal visible basic code editor remains.

| Lesson ID | Code editor | Implementation structure |
| --- | --- | --- |
| objects | CodeMirror | 3 guided steps + whole task |
| functions | CodeMirror | 2 guided steps + whole task |
| arrays | CodeMirror | 2 guided steps + whole task |
| indexing | CodeMirror | Focused whole task |
| masks | CodeMirror | Focused whole task |
| broadcasting | CodeMirror | Focused whole task |
| axes | CodeMirror | 3 guided steps + whole task |
| reshape | CodeMirror | Focused whole task |
| linear | CodeMirror | Focused whole task |
| random | CodeMirror | Focused whole task |
| pd-tables | CodeMirror | Focused whole task |
| pd-inspect | CodeMirror | Focused whole task |
| pd-columns | CodeMirror | Focused whole task |
| pd-loc-iloc | CodeMirror | Focused whole task |
| pd-filter | CodeMirror | Focused whole task |
| pd-modify | CodeMirror | Focused whole task |
| pd-missing | CodeMirror | Focused whole task |
| pd-duplicates | CodeMirror | Focused whole task |
| pd-sort | CodeMirror | Focused whole task |
| pd-text | CodeMirror | Focused whole task |
| pd-types | CodeMirror | Focused whole task |
| pd-transform | CodeMirror | Focused whole task |
| pd-groupby | CodeMirror | Focused whole task |
| pd-aggregate | CodeMirror | Focused whole task |
| pd-merge | CodeMirror | Focused whole task |
| pd-concat | CodeMirror | Focused whole task |
| pd-reshape | CodeMirror | Focused whole task |
| pd-dates | CodeMirror | Focused whole task |
| pd-categories | CodeMirror | Focused whole task |
| pd-files | CodeMirror | Focused whole task |
| pd-eda | CodeMirror | Focused whole task |
| pd-messy | CodeMirror | 3 guided steps + whole task |
| pd-capstone | CodeMirror | 4 guided steps + whole task |

Six guided lessons contain 17 steps. The sensor project adds four milestones, for 21 steps across seven activities. The other available project opens the Pandas capstone; twelve future briefs remain planned. Other focused tasks retain their single-task structure, without artificial numbered subdivisions. All appropriate existing code-entry activities are migrated; no editor migration backlog remains for implemented activities.

## Behavior and evidence

One program carries forward, all steps can be revisited, and cumulative behavioral checks expose earlier regressions. Five progressive hints culminate in an explicitly confirmed solution reveal. Run records no assessment evidence. Steps record practice, attempts, failures and assistance, not mastery. Whole-task submissions after guided practice remain guided for 24 hours. Later independent evidence and delayed retention use the existing authoritative competency rules. Draft keys and previous history are preserved; additive workshop state is validated and covered by existing revision/recovery protection.

## Verification

- Unit suite: 73/73 passed.
- Targeted workshop/persistence suite: 11/11 passed, including corruption recovery, stale writes, migrations and guided versus independent evidence.
- Targeted desktop editor/workshop suite: passed lazy initialization, Run/Check, hints/solution confirmation, failed checks, carry-forward/navigation/reload, reset/cancel/restore, find/undo, debugging, coding retrieval and forged-result rejection.
- Targeted sensor-project recheck: passed before the full milestone.
- Content validation: 33 lessons, 35 modules, 14 projects, 33 shared experiences, standalone workshop and generated catalogue/search consistency passed.
- Checksums: all 25 runtime files and editor/license bundle verified.
- Final full content browser run: all 33 lessons passed original implementation/advanced/worked programs, three active editor mounts per lesson, six guided lesson contracts and rejection of their incomplete starters; sensor project checks/persistence and light theme passed. Zero external requests and zero page exceptions.
- Final desktop functional regression: 12/12 scenarios passed, including all ten original reference solutions/examples, timeout termination, backup/import, API restrictions, reviews, local persistence and server restart. Zero external requests; no unexpected browser errors.
- Baseline comparison: original implementation/advanced/worked programs and tests unchanged in all six edited experiences.
- Desktop screenshots inspected in dark and light themes. Desktop viewports were 1600×1000 and 1440×1050/1000; no mobile tests or captures.
- Final retained editor-ready samples: 56.3, 15.2, 20.7 and 26.5 ms. These are local initialization observations, not a comprehensive performance benchmark. Curriculum startup does not request the lazy editor bundle; the runtime remains isolated per run.

Machine-readable final results and desktop screenshots are saved in the chat workspace under outputs/coding-upgrade. All tests used temporary learner databases. No installed learner data was read or changed.

## Architecture and limitations

See [CODING-WORKSHOPS.md](CODING-WORKSHOPS.md) for authoring, persistence, evidence, runner and editor decisions. The lazy offline CodeMirror bundle is 439,291 bytes; startup curriculum does not load it. No npm installation is required to run the application. No language server or semantic type checker; parser warnings are advisory. Undo history is session-local, while code drafts persist. Authored local checks are educational feedback, not a secure exam or VM. Written project interpretation is self-reviewed. No unrelated development phase started. Phase 1 Git/checkpoint work remains deferred, and prior uncommitted work is preserved.

## Files changed by this dedicated upgrade

This inventory excludes earlier platform work already present in the working tree. Generated search content is refreshed from canonical sources; original final assessment programs/contracts are preserved.

- README.md
- THIRD_PARTY.md
- content/experiences/arrays.json
- content/experiences/axes.json
- content/experiences/functions.json
- content/experiences/objects.json
- content/experiences/pd-capstone.json
- content/experiences/pd-messy.json
- content/search-index.json
- content/workshops/sensor-lab.json
- docs/CODING-ENVIRONMENT.md
- docs/CODING-UPGRADE-HANDOFF.md
- docs/CODING-WORKSHOPS.md
- docs/TESTING.md
- package-lock.json
- package.json
- public/app.mjs
- public/coding-workspace.css
- public/console.mjs
- public/editor-engine.mjs
- public/editor.mjs
- public/engine.mjs
- public/evidence.mjs
- public/index.html
- public/lesson-components.mjs
- public/lesson-content.mjs
- public/lesson-controller.mjs
- public/runner.mjs
- public/vendor/editor/LICENSES.txt
- public/vendor/editor/editor.mjs
- public/vendor/editor/manifest.json
- public/worker.mjs
- public/workshop-model.mjs
- public/workshop.mjs
- scripts/build-catalogue.mjs
- scripts/build-editor.mjs
- scripts/check-editor.mjs
- scripts/validate-experience.mjs
- server.mjs
- tests/coding-content-browser.mjs
- tests/coding-workspace-browser.mjs
- tests/desktop-regression.mjs
- tests/migration.test.mjs
- tests/workshop.test.mjs

