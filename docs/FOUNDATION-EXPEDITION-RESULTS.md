# Foundation pilot implementation report — 9 October 2026

## Implemented

Optional versioned enrollment for Objects, Functions, Arrays, Indexing and Masks. The existing Today continuation card displays one explainable recommendation. Prior study and current competency qualification are read separately; neither is backfilled or fabricated. Existing lessons, workshops, reviews, projects and sidebar hierarchy are reused.

Study-day/date preferences, stated session minutes, a review preference, defer-today, explicit activity choice, pause/resume, pinned activities, and previewed rescheduling are implemented. Existing exports, imports, snapshots, revision conflicts and recovery preserve the additive enrollment namespace. No database migration or new evidence engine was added.

## Exact source file inventory

Created:

- `content/expeditions/foundation-pilot-v1.json`
- `public/expedition-state.mjs`
- `public/expedition-model.mjs`
- `public/expedition-ui.mjs`
- `tests/expedition.test.mjs`
- `tests/expedition-browser.mjs`
- `docs/FOUNDATION-EXPEDITION.md`
- `docs/FOUNDATION-EXPEDITION-RESULTS.md` (this report)

Modified:

- `public/app.mjs`: route, loading, control bindings, review focus, session return link, and Curriculum entry.
- `public/dashboard.mjs`: optional continuation presentation and nonduplicated review link.
- `public/engine.mjs`: import/call the additive namespace validator only.
- `public/design-system.css`: small Expedition layout rules and hidden Apply-button rule.
- `server.mjs`: allowlist the three new browser modules.
- `tests/competencies-browser.mjs`: update obsolete textarea selectors to existing whole-task and CodeMirror controls; preserve competency assertions.
- `README.md`: pilot entry and documentation link.

Reports, integrity manifests and screenshots were generated under `outputs/expedition/`. Pre-existing repository changes were preserved; the repository-wide Git diff is not a diff of this pilot alone.

## Final verification

- `npm test`: **137/137 passed**, including **16 new Expedition tests**.
- `npm run validate`: passed for 123 experiences, 35 modules, 14 projects, workshop validation, and generated catalogue/search consistency.
- `tests/expedition-browser.mjs`: **16/16 scenarios passed**; no unexpected browser errors or external requests.
- `tests/desktop-regression.mjs`: **12/12 scenarios passed**, including all ten original Python/NumPy solutions, worked examples, failing starters, timeout, notes, projects, review scheduling, import/export, runner isolation and restart persistence.
- `tests/competencies-browser.mjs`: passed its combined gap-guidance, version/task/provenance, independent delayed retrieval, and persisted-assistance scenario using real Python.
- `tests/recovery-browser.mjs`: all **3 reported groups passed** (stale writes/unsaved export, corruption/restore/invalid import, desktop layout/errors). Mobile screenshot option was disabled.

Actual Chrome interaction covered enrollment preview/apply, existing and fresh profiles, prerequisite advice, saved workshop draft/stage, explicit choice, pinned reload, pause/resume, deferral, review focus, rescheduling, backup download/file import, snapshot restoration, content-version notice, server restart and conflicting tabs.

Dark 1366×900 and light 1440×1000 screenshots were inspected. One primary Continue action remains in the existing card; no added dashboard or nested scrolling panel. Existing Current Path links remain canonical. Keyboard focus and page overflow assertions passed. The Expedition page uses ordinary page scrolling.

## Failures encountered and resolved

- Initial browser startup was blocked by sandbox localhost `EACCES`; approved isolated browser commands ran outside that restriction.
- One unit test incorrectly treated the store's numeric snapshot ID as an object; corrected.
- Browser fixtures needed full reloads after direct synthetic imports and server restart (hash navigation retained old in-memory state/token); corrected.
- Button text assertions needed whitespace normalization around decorative arrows; corrected.
- Snapshot testing initially selected an old list item before refresh, then used the wrong response property. The test now waits for the newly created `snapshotId` explicitly.
- Visual inspection caught the shared button CSS overriding the Apply button's hidden attribute. Fixed and covered by a browser visibility assertion.
- The pre-existing competency browser test targeted obsolete textarea controls. Updated its selectors for the already-installed guided workshop/CodeMirror UI; assertions passed on rerun.

No test failures remain unresolved in the final runs.

## Integrity

All test databases were synthetic and isolated in temporary directories with dedicated ports. No test opened or migrated the installed learner database. Read-only SHA-256 comparisons confirmed byte-identical `data/learning.sqlite`, `data/learning.sqlite-wal`, and `data/learning.sqlite-shm` before and after verification.

Hashes also confirmed unchanged `public/competencies.mjs`, `public/evidence.mjs`, `public/lesson-learning.mjs`, `content/catalogue.json`, and `content/lesson-manifest.json`. The engine change is limited to validation of the optional namespace; scoring and retrieval scheduling functions are unchanged.

Evidence: `outputs/expedition/integrity-before.json`, `integrity-after.json`, `contracts-before.json`, `contracts-after.json`, `browser-results.json`, `desktop/browser-results.json`, and suite logs.

## Limits and deferred work

This is a five-lesson pilot, not a full 90-day curriculum. Scheduling places one unfinished activity per selected day and does not estimate a finish date or track elapsed study time. End activity releases the planning selection; it never marks learning complete. Ending a review activity consumes the session's review suggestion allowance even without a submission, while preserving the actual review due date.

Only one enrollment is supported. Definition-upgrade UI, advanced forecasts/analytics, external runtimes, new lessons/projects and all remaining 90-day stages are deferred. Backward import of old learner backups is supported; compatibility with older application binaries is not promised. A week-long real-learner trial remains necessary to evaluate pacing and usefulness.

## Personal inspection

1. Restart your usual Learning OS server and refresh the browser.
2. Open Curriculum → Optional Foundation Expedition (or `#curriculum/expeditions`). Review the recognized prior study/competency labels.
3. Choose study days and minutes, preview, then enroll. This intentionally saves your chosen enrollment but adds no learning evidence.
4. Open Today. Continue uses the existing lesson/review UI. Return to Today and reload to check the pinned activity; End activity releases it.
5. Use View Expedition / adjust plan to preview a reschedule or Pause Expedition to return to normal continuation.
6. Export through Data & settings when you want a portable backup. Do not import synthetic test artifacts into your real profile.

No further rollout or Phase 2 work was begun.
