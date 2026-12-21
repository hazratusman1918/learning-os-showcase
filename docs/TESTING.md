# Validation record

> **Current policy (29 September 2026): desktop/laptop only.** Mobile/tablet results below are historical, not ongoing requirements. Do not run mobile checks, narrow-breakpoint validation or mobile screenshot captures. Several scripts below mix desktop and mobile checks: do not execute them unchanged. Inspect and select only desktop coverage; see [the script inventory and policy](DESKTOP-ONLY.md) and root AGENTS.md.

Environment: Windows, Node 24.19.0, installed Google Chrome driven by Playwright. The app's dependencies are bundled; the browser test tool is a development dependency and is not required for study.

## Automated checks

`node --test tests/engine.test.mjs`: 9 passing tests for completion-versus-mastery, delayed retrieval, hint penalties, review intervals, malformed backup validation, search, local-calendar streaks, SQLite initialization/reopening/snapshots, and content graph validation/cycle detection.

`tests/browser.mjs`: 12 passing browser scenarios validate primary navigation, all ten reference exercise solutions and all ten worked examples under actual bundled Pyodide+NumPy, rejection of every incomplete starter, failed attempts, hints, solution reveal, code reset, light theme, keyboard search, termination of an infinite loop after 20 seconds, notes, quiz, bookmarks, explanations, search, project milestone persistence, forbidden API access, rejected malformed imports, backup download/import, due review rescheduling, runner isolation and data retention across browser closure/server restart. Also checks a 390px viewport for horizontal overflow. Machine-readable results are in `browser-results.json`.

The browser context intercepts and **blocks all requests except 127.0.0.1**. The successful run attempted zero external resource requests. This verifies application operation without internet resources while preserving the loopback connection required by the local architecture. It is not a claim that the machine's Wi-Fi adapter was physically disabled. A final manual check can disconnect Wi-Fi, start the server, study and execute a challenge.

The security test intentionally triggers a CSP error by trying to fetch the learning API from the runner. This expected refusal is excluded from the unexpected-browser-error assertion.

## Release checks

1. Run unit/content validation and browser tests after scoring, storage, network or content changes.
2. Verify vendor hashes with `node scripts/check-vendor.mjs`.
3. Inspect desktop screenshots only; check light theme and keyboard/mouse interaction.
4. Test representative incorrect solutions and all worked examples.
5. Ensure all browser requests are loopback-only and runtime assets exist locally.
6. Preserve notices when redistributing Pyodide and NumPy.
7. Never ship test data as the learner's `data/` folder.

## Limitations

Revision conflicts now protect stale browser saves, and synthetic 500-lesson/50,000-event qualification is documented in PERFORMANCE.md. There is no multi-user service, OS-level sandbox penetration certification, screen-reader certification, or exhaustive browser compatibility claim. The first schema migration is covered; future migration paths need their own fixtures. Browser-generated screenshots are evidence of layout at tested viewports, not proof of universal accessibility. See README for explicitly deferred product features.

## Shared migration validation (v0.3)

`npm test` now includes engine, reference and migration unit tests. `tests/migration-browser.mjs` validates every guided experience using the shipped Pyodide/NumPy runtime, including exact worked and prediction outputs, solutions, advanced solutions, experimental programs and rejection of deliberately broken implementations. It exercises every lesson’s modes, hints, prediction comparison, repair, reflection, notes, responsive layout and restart persistence using a legacy-state fixture. `docs/migration-browser-results.json` records the completed run. All external browser requests are blocked; loopback remains available.

`tests/browser.mjs` retains the original backup/import, review rescheduling, runner isolation and timeout checks, with the new progressive hint flow. Specialized future domains have a unit-tested declarative panel contract; this does not claim that future Pandas/ML lessons or advanced tensor simulators already exist.

Pandas: run `npm run test:pandas` for actual bundled-runtime content checks and UI/persistence tests. See [PANDAS.md](PANDAS.md) for batch execution and environment configuration.

## Current hardening validation (Phases 2–7)

The historical records above describe earlier releases. [Phase 7 handoff](PHASE-7-HANDOFF.md) records the suite and browser results at that release, including all 33 authored lessons. Run `npm test`, `npm run validate`, and `node scripts/check-vendor.mjs`.

`npm run test:python-foundations` exercises all 53 playable Python Foundations lessons in Units 01–06. It checks each desktop route, its before-example primer and visual map, and runs worked and prediction examples, beginner and advanced solutions, experiments, and intentional debug failures and the while-loop timeout in the bundled Python runtime. Unit 05 exercises safe paths, text, CSV, JSON, validation and reporting. Unit 06 exercises imports, packages, main guards, offline environment setup guidance, TOML metadata and project-tool comparisons. It uses an isolated temporary learner database and blocks external browser requests. This suite uses desktop viewports only.

With the existing `PLAYWRIGHT_MODULE` and optional `CHROME_PATH` environment variables, run `node tests/concept-scenes-browser.mjs`, `node tests/recovery-browser.mjs`, and `node tests/competencies-browser.mjs`. Each starts a separate temporary database/server. `SCENE_OUTPUT` optionally selects the scene screenshot directory. The scene test uses a test-only intercepted experience; it never replaces production curriculum. The existing `tests/visuals-browser.mjs` covers every authored lesson and writes screenshots/reports under docs/visual-maps; redirect its output in a local test copy if preserving prior artifacts.

## Dedicated coding upgrade (29 September 2026)

Use `tests/coding-workspace-browser.mjs`, `tests/coding-content-browser.mjs`, and `tests/desktop-regression.mjs` for the current editor and desktop functional checks. These use isolated temporary learner databases. `CODING_OUTPUT` optionally writes desktop-only screenshots/reports. Do not use the historical mixed-layout suites above unchanged. See [the closeout record](CODING-UPGRADE-HANDOFF.md) for final results and [the workspace contract](CODING-WORKSHOPS.md) for architecture and commands.
