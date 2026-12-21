# Supervised Modeling Capstone — Lesson 15 quality evidence

Status: **Implementation and required software verification complete; learner-side inspection required.** Generated 2026-10-16T14:08:54.999Z.

## Canonical integration and scope

The canonical experience is **Supervised Models → 15 · Supervised Modeling Capstone**, route `/#lesson/sm-supervised-capstone`. The manifest contains 136 lessons, including exactly fifteen Supervised Models lessons. All 135 prior entries, prior chapter membership and fourteen existing project briefs are preserved. No new subject, algorithm or unrelated brief was added. Stop after Lesson 15; the next major subject requires learner-side inspection and separate authorization.

## Files and architecture

New production modules: public/capstone-model.mjs (deterministic cases, metrics, readiness), public/capstone-runtime.mjs (real sklearn fitting and validation harness), public/capstone-ui.mjs (studio). New canonical content: content/experiences/sm-supervised-capstone.json. Authoring and verification: scripts/author-capstone.mjs, verify-capstone-runtime.mjs, verify-capstone-boundaries.mjs, verify-capstone-preservation.mjs, verify-capstone-closeout.mjs and report-capstone.mjs. Dedicated tests: tests/capstone.test.mjs, capstone-fixtures.mjs, capstone-browser.mjs and capstone-supplemental-browser.mjs. New documentation: docs/SUPERVISED-MODELING-CAPSTONE-15-QUALITY.md and docs/SUPERVISED-MODELS-CURRICULUM-CLOSEOUT.md. Evidence and reproducible helpers are in outputs/supervised-capstone-quality/.

Necessary shared changes are limited to capstone dispatch in public/investigation-ui.mjs and public/investigation-model.mjs, the server.mjs static serving allowlist, scoped public/lesson.css, content/lesson-manifest.json and content/curriculum.json, generated content/lessons.json, content/catalogue.json and content/search-index.json, README.md and two count expectations in tests/sidebar.test.mjs. Original shared snapshots are retained in the evidence directory. Existing model-specific sources and experiences are unchanged.

The studio composes the existing canonical shell, CodeMirror editor, isolated Python runner, data-chart renderer, draft persistence/recovery and versioned addEvidence/competency/schedule APIs. Its namespaced draft stores the two case workspaces, code, executed histories, journal, selected runs and commitments. Final reports also use the existing explanations map. Existing project milestones are integer arrays and cannot represent model runs; no new project management platform or project brief was created. The architecture inspection records the fourteen previous lessons, prior capstones, workshop/editor/runtime and evidence infrastructure.

## Eight-stage walkthrough

1. **Brief:** choose case A/B and save a pre-experiment plan identifying timing, target, metrics, error consequences and limitations. This snapshot precedes experimentation; its presence is a workflow gate, not evidence of correct reasoning.
2. **Data:** inspect training/development feature summaries, missingness, computed distribution bins, duplicates, class/target distribution, selectable feature–target plots and sample availability fields. Save an investigation before fitting. Final-test rows are absent from exploratory controls.
3. **Baseline:** construct an actual dummy Pipeline in the existing editor. Classification uses most-frequent class; regression uses training mean. Run is practice, while Validate and record stores a successful harness result without mastery credit.
4. **Experiments:** compare at least two distinct candidate families. The board reports actual training/development metrics, split, threshold, parameters, execution duration and status. Saved source, source SHA-256, dataset version, timestamp, sklearn version and assistance provenance support reconstruction. Failed or incomplete executions do not enter the board.
5. **Diagnostics:** select an executed run; inspect confusion counts, threshold studies, scores or residuals, subgroup counts/errors and largest mistakes. Save a hypothesis and controlled intervention before the next run.
6. **Validation:** interpret the linked before/after results. Readiness rejects an unchanged configuration/threshold and requires comparable splits and an interpretation. Improvement is not required for every intervention. Repeated development selection and out-of-range limitations are explicit.
7. **Final Submission:** write the structured engineering report, select a development-supported candidate, commit its source/configuration, and explicitly evaluate the untouched test once. Both cases and checked engineering-defense choices are required for cumulative evidence. Written correctness remains self-reviewed.
8. **Reflection:** reflect on assumptions, decisive experiments, remaining errors, new-data risks and classification/regression differences; answer fourteen changed-context retrieval questions. Study-session completion remains separate from competence.

## Datasets and split policies

Both cases contain 600 deterministic local synthetic observations. Seeds are 15071 (equipment) and 15093 (energy), version capstone-15-v1-equipment15071-energy15093. Generation is inspectable in capstone-model.mjs; no online dataset or runtime download is needed.

| Case | Train | Development | Test |
| --- | ---: | ---: | ---: |
| Equipment Failure Risk | 363 | 119 | 118 |
| Energy Demand Forecasting | 360 | 120 | 120 |

Equipment predicts a failure event within the next 30 operating days using age, temperature, vibration, load and service history. Event noise, about 19% positives, high-load cases, missing values, outlying measurements and repeated observations create evaluation difficulties. A post-horizon field is unavailable at decision time. Accuracy alone conceals missed events.

Energy predicts next operating-day kWh from forecast temperature, planned occupancy, floor area, planned hours and utilization. Nonlinear cooling demand, occupancy/utilization interaction, correlated inputs, differing scales, noise and hot/busy periods require different decisions. End-of-day meter information is unavailable prospectively. These are independent facility snapshots, not a validated time-series forecasting benchmark.

Exact duplicate feature vectors stay in the same partition. Equipment allocation is additionally class-stratified; all partitions use seeded allocation at approximately 60/20/20. Group rounding explains 363/119/118 for equipment. The UI explains that repeated entities or temporal deployment would require different splits. Synthetic data establishes neither causality nor real-world cost/safety guarantees.

## Baselines and reproducible comparison examples

These are executed verification fixtures, not supplied learner solutions or prescribed winning algorithms. Classification values below use threshold 0.5. Energy Ridge includes training-only scaling and degree-2 features.

| Case | Estimator | Development result |
| --- | --- | --- |
| equipment | DummyClassifier | F1 0.0000, recall 0.0000, accuracy 0.8067 |
| equipment | LogisticRegression | F1 0.4675, recall 0.7826, accuracy 0.6555 |
| equipment | RandomForestClassifier | F1 0.4314, recall 0.4783, accuracy 0.7563 |
| energy | DummyRegressor | MAE 374.7857, RMSE 453.9506 |
| energy | Ridge | MAE 60.7862, RMSE 86.0282 |
| energy | RandomForestRegressor | MAE 90.8900, RMSE 134.4752 |

The equipment majority baseline misses all 23 development positives despite 80.67% accuracy. A higher-recall candidate has lower accuracy and more false alarms, making the trade-off visible. Both regression candidates beat the mean baseline, while the simpler transformed Ridge fixture beats the forest fixture on development RMSE. No universal winner is claimed.

## Evaluation, diagnostics and final isolation

Learners return an unfitted sklearn Pipeline. The harness validates supported preprocessing and prior estimator families, fits only training rows, independently reconstructs the fit and computes predictions. Mean/median imputation statistics are checked against training observations. Stochastic estimators require integer seeds; parallel jobs are bounded to one, ensembles to 120, tree depth to 12, polynomial degree to 3 and iterative fits to 5000 iterations. The inherited Python timeouts remain unchanged.

Classification metrics derive from labels and thresholded probabilities using ≥; zero-denominator precision/recall/F1 are zero. A zero-threshold majority-negative baseline is rejected because it would turn into an all-positive policy. Regression computes residuals, MAE, MSE, RMSE and signed bias. JavaScript independently cross-checks development metrics against the returned actual sklearn predictions. Saved predictions retain full floating-point precision: review identified that rounding before thresholding could flip a boundary decision, so only presentation rounds values. The numerical suite verifies exact serialization against the raw sklearn scores. Threshold studies reuse scores, not fabricated models. Slice metrics include counts. The same existing chart renderer used by Lesson 14 displays computed scores/residuals.

Ordinary execution payloads exclude test rows. The commitment freezes selected source, configuration, threshold, development predictions and report snapshot. The final lock is persisted before computation. The committed pipeline is refitted on training data and must reproduce its saved development predictions before test metrics are returned. Test evaluation returns aggregate and slice metrics, not an exploratory row viewer. Further development and repeat final evaluation are blocked for this case/content version. Failed/interrupted finals remain visibly locked after reload; no silent reset or automatic retry is offered.

This is an educational boundary, not a secure examination system: local source, synthetic generation and exported state are inspectable. Deliberate harness/state tampering is not prevented. A genuinely new independent attempt after assisted work or a consumed test requires fresh assessment data/version rather than silently clearing the final lock. Recovery/export uses the existing application mechanisms.

## Competency, independence and retention

Normal Run, saved plans, notes, successful experiment recording and stage navigation do not add independent mastery evidence. Final cumulative code/debug/quiz events use current contentVersion 1 and existing task IDs only after both cases have baselines, distinct candidates, linked changed interventions, useful held-aside skill, committed final evaluations and correct defense choices. Configurations from multiple algorithm families are accepted. No accuracy target, time-to-finish or note-length score awards mastery.

Hints use the existing hint evidence provenance. Recent assistance and assistance retained on the submitted experiments qualify the cumulative result as assisted. Self-review records explanation evidence explicitly as self-review; automated checks do not semantically grade reports. Existing competency rules, assistance engine, persistence, recovery, Current Path and delayed retrieval were not changed. Independent retrieval inside the 24-hour delay cannot establish Retained. The two cumulative cases change domains, geometry, feature scales and task demands from earlier guided model laboratories; no complete solution is exposed in the capstone UI.

## Numerical, educational and browser verification

- Final cumulative unit results: 282 tests, zero failures, including capstone-specific metrics, splits, rejection, intervention, multiple-selection and retention checks. The first run was 279/281: two old sidebar expectations still said 14. They were updated to 15; assertions were not removed.
- 12 case/family/threshold configurations underwent 36 real bundled-sklearn validation executions, each including a second seeded fit for reproducibility. 7 negative fixtures reject incomplete code, wrong return type, unseeded fitting, unbounded ensembles, nonconvergence, a zero threshold that invalidates the majority-negative baseline, and incorrect committed reconstruction. This is separate new evidence from prior lessons' historical comparisons.
- Eight additional boundary checks independently recompute baseline/final metrics and perturb development/test inputs and targets to prove training fit, preprocessing and development selection remain unchanged. See runtime-results.json and boundary-results.json.
- Canonical validation passes at 136, and 73 bundled runtime files pass integrity checks. The existing sklearn 1.6.1 runtime is used without replacement.
- Full two-case browser flow passes all eight stages, negative starters, Run without evidence, saved experiments, diagnosis, commitment, final lock, defense, reflection, keyboard edits and reload. Every stage is captured at 1366×768 and 1600×900 in light/dark themes, with page-overflow assertions.
- Supplemental checks cover direct-link plan gating, computed distributions, detailed diagnostics/final/editor views, assistance qualification, interrupted-final persistence, source hashes and keyboard focus. Successful result files report no unexpected external requests, failed requests or console errors.

The first supplemental attempt produced a 409 stale-write conflict because the test fixture replaced API state then navigated with the prior in-memory revision. The fixture now navigates before replacing its isolated state and reloads afterward. The failed record remains in supplemental/failure-*.json. Product concurrency protection was not weakened. Incorrect learner starters and deliberately invalid pipelines are expected negative checks, not hidden failures.

The first k-NN regression compared newly rendered neighbors with older asynchronously saved settings. Its copied test now waits for saved k/scaling settings to match the controls before performing the same exact neighbor/prediction/proportion assertions. The first synchronization attempt also waited on controls absent from the mechanism stage; that wait is now conditional on the controls being present. Both failure logs remain. No prior lesson or original regression source was modified. The corrected full k-NN regression passed.

The first desktop run passed navigation and all ten real Python exercise solutions, then timed out waiting for the incomplete axes implementation to report an error. That original test did not capture the execution output on this failure, so its cause is not established. The copied test now waits for CodeMirror edits to reach the execution textarea and captures source/output/screenshots on failure. All original functional assertions and execution timeouts remain unchanged. The original log and pre-retry summary are preserved as desktop-first-attempt.log and regressions-before-desktop-retry.json; the full suite was rerun in a fresh temporary data directory.

An account usage limit interrupted automatic approval review before the final supplemental command could execute. On resumption, process inspection found no surviving regression batch; ten prior suites had completed, and Elastic Net had stopped mid-suite. The original baseline was retained and reverified, and the unfinished suites were restarted in new temporary data directories. No unexecuted or interrupted check is counted as passed.

## Fresh prior-model and desktop regressions

Every suite was copied into this evidence directory with output paths redirected; its existing meaningful assertions remain intact. Each server sets a temporary LEARNING_DATA_DIR. The desktop-only audit records no narrow viewport or mobile screenshot execution. Historical results are not substituted for these runs.

| Suite | Result | Duration |
| --- | --- | ---: |
| linear | Pass | 189.2 s |
| tree | Pass | 206.7 s |
| logistic | Pass | 163.1 s |
| knn | Pass | 110.3 s |
| forest | Pass | 129.7 s |
| boost | Pass | 96.7 s |
| svm | Pass | 125.6 s |
| bayes | Pass | 113.0 s |
| ridge | Pass | 140.1 s |
| lasso | Pass | 188.9 s |
| elastic | Pass | 1011.4 s |
| polynomial | Pass | 1042.8 s |
| svr | Pass | 129.4 s |
| failure | Pass | 128.6 s |
| desktop | Pass | 275.6 s |

See regressions-linear.json and each *-regression.log. The established desktop suite contains twelve checks. All fourteen previous-model regressions and all twelve desktop checks passed.

## Visual review, persistence and performance

Screenshots are under browser/ and supplemental/. Representative 1366×768 dark diagnostic and light/dark final/editor views were inspected. The initial header occupied too much vertical space and was compacted. Visual review also found the fallback textarea displayed above CodeMirror; adding the existing code-editor class restored the shared hidden-state styling. Supplemental assertions verify exactly one visible editor. Tables retain local overflow for wide metric columns; page overflow assertions pass. Selection, current case/run, practice-versus-final status and incomplete requirements remain visible. The studio reuses the page scroll and progressive details rather than introducing another application navigation hierarchy.

Recorded full-flow Python operations ranged from 14.10 to 23.05 seconds in this run, including cold isolated runtime startup. This is not a universal performance benchmark. Experiments are limited to 24 successful recorded runs per case. Code and run outputs live in normal draft persistence and export/recovery; no database schema changed. Large datasets, arbitrary preprocessing, production serving, calibrated probabilities, uncertainty guarantees and unlimited tuning are outside scope.

## Protected-source and learner-data preservation

The separate original Lesson 15 baseline was captured **2026-10-16T08:20:55.7775777Z** before implementation. Standard app ports were inactive; four pre-existing relative server processes owned no listeners. All three learner files were held simultaneously with FileAccess.Read and FileShare.None; hashing did not open SQLite. Original baseline and separate read-only copy remain unchanged. 215/215 protected files match, all 135 original canonical entries remain exact, project briefs are unchanged, and only the supervised outcome and new chapter differ in curriculum metadata.

| File | Original Lesson 15 SHA-256 | Final SHA-256 |
| --- | --- | --- |
| learning.sqlite | cdd5e6750cf22c50cdd67860469576f579acdb2629e8fcec41e2e93db303067d | cdd5e6750cf22c50cdd67860469576f579acdb2629e8fcec41e2e93db303067d |
| learning.sqlite-wal | fe35b3f2b3c39dd669cc0e0556c7e729a09b4db6431e1452081115c74b6234d1 | fe35b3f2b3c39dd669cc0e0556c7e729a09b4db6431e1452081115c74b6234d1 |
| learning.sqlite-shm | 9ff8adba17d5ca6de3e8ca15c0d42751e98633c9cac0b3dba5d24354b7fc5466 | 9ff8adba17d5ca6de3e8ca15c0d42751e98633c9cac0b3dba5d24354b7fc5466 |

Final exclusive-read comparison: **2026-10-16T14:08:46.3299243Z**, all three hashes match. No real database, WAL or SHM was deleted, checkpointed, overwritten, restored or repaired. Test servers use only their own temporary learner-data directories. The original baseline is never replaced after a mismatch.

Historical records remain intact: Lesson 11's main database matched but WAL/SHM differed after confirmed application use; writer attribution was not established and no repair/re-baseline occurred. Lesson 12 and Lessons 13–14 passed their separate original baselines. Lesson 15 does not rewrite those findings.

## Reproduction and evidence index

Run commands from the project root only after confirming the real app is inactive. Keep original-inactive-baseline.json and its read-only copy; never replace them. The browser scripts create fresh temporary LEARNING_DATA_DIR directories themselves. They use the locally installed Playwright and Chrome paths recorded in their sources; do not launch a general application server against real learner data for verification.

1. Run `node --test tests/*.test.mjs`, `npm run validate` and `node scripts/check-vendor.mjs` for unit, canonical and vendor checks.
2. Run `node scripts/verify-capstone-runtime.mjs` and `node scripts/verify-capstone-boundaries.mjs` for genuine offline numerical verification. These write runtime-results.json and boundary-results.json.
3. Run `node tests/capstone-browser.mjs`, then `node tests/capstone-supplemental-browser.mjs`. The supplemental test uses the full-flow workspace as a fixture in its own new temporary data directory. Results and screenshots are in browser/ and supplemental/.
4. Run `node outputs/supervised-capstone-quality/resume-regressions.mjs linear tree logistic knn forest boost svm bayes ridge lasso elastic polynomial svr failure desktop` for the fourteen prior-model suites and established desktop suite. This preserves prior logs and writes regressions-linear.json. The polynomial/elastic suites include their complete existing sklearn comparison matrices and take substantially longer than an ordinary smoke test.
5. Run `node scripts/verify-capstone-preservation.mjs` and the read-only `outputs/supervised-capstone-quality/verify-learner.ps1`. Inspect their timestamped records for mismatches; stop on any mismatch without repair or re-baselining.
6. Preserve command output in unit-final.txt, canonical.txt and vendor.txt within the evidence directory, regenerate reports with `node scripts/report-capstone.mjs`, then run `node scripts/verify-capstone-closeout.mjs`. The final acceptance aggregator rejects missing, failed or incomplete required evidence.

## Remaining risks and learner acceptance

Software checks verify deterministic computation, UI behavior, persistence and evidence boundaries. They do not prove learner understanding, report correctness, usability for every learner, real-world generalization, fairness, causality or educational effectiveness. Written decisions and engineering reports need learner-side review. Small event/slice counts restrict inference. Repeated development feedback can still overfit selection. Local files are inspectable and cannot supply exam secrecy. A locked failed final has no same-version retry by design; fresh evaluation data and an explicitly versioned assessment are needed for a renewed independent evaluation.

All requested software verification is complete through Lesson 15. The completed fifteen-lesson subject must undergo final learner-side inspection before any next major subject is authorized.
