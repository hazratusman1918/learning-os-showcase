# Regression experiment — third executable project

Completed 20 October 2026. The existing `regression` project is now available in Project Studio, alongside Sensor and Messy-data. Its original ID and four milestone positions are preserved. There are still 14 projects and 136 lessons; the catalogue has three executable workshops plus the existing linked Pandas capstone (4 available, 10 upcoming).

## Learning design

Beginner has four cumulative stages: inspect/split data and reject a later measurement; establish a training-mean baseline; fit training-only linear regression; choose on validation MAE, report final test MAE and inspect validation residuals by occupancy and worst row. Five progressive hints per stage include a deliberately revealed solution under the existing assistance mechanism.

Advanced implements general fit/predict functions with training-only standardization, constant-feature handling and regularized least squares. It compares alpha 0 and 10 by validation MAE, reports final test error, and repairs RMSE using cancellation and broadcasting counterexamples. Invalid input and non-mutation contracts are checked. Advanced exposes no hint or solution controls.

The 120-row fictional building-energy dataset has fixed 72/24/24 train/validation/test splits. Temperature and occupancy are assumed available at prediction time. `after_close_kwh` deliberately demonstrates future-information leakage and is excluded. The reproducible authored data and its limitations are documented beside the CSV. No real-world performance or deployment readiness is claimed.

Test reruns are not locked by the ordinary coding workspace. Learners are explicitly told to choose on validation before inspecting test error, and not to retune from the final score. This is educational feedback, not an anti-cheating exam. Reports remain self-reviewed, not automatically graded prose.

## Architecture and preserved behavior

The project reuses project-labs, the shared workshop and CodeMirror editor, the isolated Python runner, activity recording and existing state persistence. NumPy is already bundled; no dependencies or external services were added.

`workspace: "workshop"` opts the existing project into the established renderer. `isProjectLab` centralizes this decision while retaining compatibility for the original two projects. Optional canonical guidance fields supply project-specific foundations, deliverables, report instructions and the self-review confirmation; original project wording remains the fallback. The new CSV is exposed through one explicit runner asset allowlist entry and mounted only when requested by code/checks.

Beginner checks record practice. Advanced final cumulative checks record code/debugging evidence through the unchanged existing rules. Reports record self-review; no whole-project mastery, unrelated lesson completion or retention is awarded. Ordinary Run records activity but no assessment evidence. Beginner/Advanced code, reports and checked stages use separate established keys. Original regression milestone labels and numeric indices remain intact.

The old broad prerequisites (`supervised`, planned `evaluation`) are replaced for this activated project with existing concrete lessons: Linear Regression, data splits, leakage and metrics. No lessons or subjects were added or modified. Search was regenerated from canonical project metadata; lesson/catalogue projections remain unchanged.

## Files changed / added

- `content/curriculum.json`: activates only the existing regression project; accurate objectives, dataset, prerequisites, rubric and guidance.
- `content/search-index.json`: regenerated project search projection.
- `content/workshops/regression.json`, `regression-advanced.json`: guided and independent project contracts.
- `content/datasets/regression-energy.csv`, `regression-energy.md`: original fictional dataset and provenance/limits.
- `public/project-labs.mjs`: shared opt-in predicate and optional project-specific copy.
- `public/app.mjs`, `public/project-studio.mjs`: reuse that predicate to expose the new workspace/rubric.
- `public/worker.mjs`, `server.mjs`: narrowly scoped local dataset loading/serving.
- `scripts/author-regression-project.mjs`: reproducible project/data authoring source.
- `tests/fixtures/projects/regression.py`, `regression-advanced.py`: reference verification fixtures, not learner-state records.
- `tests/regression-project.test.mjs`, `regression-project-browser.mjs`: contracts, dataset and real-runner workflow verification.
- `tests/project-studio-browser.mjs`: updated expected availability (4/10), retains a future-brief test using classifier, verifies regression search.
- `README.md`, this report, and `outputs/regression-project/`: handoff and results. Catalogue browser screenshots/results are refreshed in `outputs/project-studio/`.

## Verification

- Full established unit suite: **299 passed, 0 failed** (`full-unit.txt`).
- Focused regression/project/activity tests: **18 passed, 0 failed** (`unit.txt`).
- Curriculum/schema/generated catalogue validation: passed; **136 lessons, 35 modules, 14 projects** (`validation.txt`).
- Real offline browser runner: both levels' reference implementations pass; starters fail; fitting coefficients on all splits is rejected; the cancellation-defective RMSE is rejected. Existing cumulative checks also cover unfamiliar inputs, invalid shapes/nonfinite values, constants, non-mutation, fixed splits and final reporting.
- UI execution: Run does not create assessment evidence; Check updates cumulative stages and correct evidence; activity IDs remain unique; code/report drafts persist across reload and remain separate by level; confirmed report produces self-reviewed evidence. Completion, reviews, notes, bookmarks, last lesson and historical project milestones remain unchanged in the disposable fixture.
- Both original workspaces still mount. Project Studio filters show 4 available and 10 upcoming; canonical search finds Regression experiment and routes to Projects. Existing Pandas capstone navigation passes.
- Dark/light desktop checks and screenshots: regression workspace at 1440×900/1366×900; catalogue at 1366/1440/1920×900. No horizontal page overflow, browser exceptions or external requests. No mobile tests.

Results: `outputs/regression-project/browser-results.json`, `catalogue-browser.txt`; screenshots `regression-dark.png`, `regression-advanced-dark.png`, `regression-light.png`.

## Preservation

Protected source hashes confirm unchanged lesson content, lesson manifest/catalogue/compatibility projections, Learning Paths/dashboard, shared design-system CSS, evidence engine, activity core and SQLite persistence implementation. Structural comparison confirms every other project and all subject/unit structure are unchanged. See `source-preservation.json` and `curriculum-preservation.json`.

The live learner DB/WAL/SHM were in use and could not be exclusively read. No fallback connection, copy, reset, restore or migration was attempted; no byte-for-byte live-data assertion is made. All tests used disposable learner directories and dedicated local ports. No test events were written to the real learner database. `learner-protection.json` records the access limitation.

## Open and scope boundary

Restart the running local server once, refresh, then open **Projects → Regression experiment → Open coding workshop**. Start with Beginner; Advanced remains a separate workspace. No installation or data migration is required.

Only this next existing project was activated. The remaining future briefs were not implemented. Full all-model browser regressions were not rerun; the shared unit suite, content validation, new real-Python workflows and focused catalogue/navigation checks passed.
