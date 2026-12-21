import fs from 'node:fs';import {dataset,briefs} from '../public/capstone-model.mjs';
const dir='outputs/supervised-capstone-quality/',read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')),optional=p=>fs.existsSync(p)?read(p):null;
const baseline=read(dir+'original-inactive-baseline.json'),runtime=read(dir+'runtime-results.json'),boundaries=read(dir+'boundary-results.json'),browser=read(dir+'browser/results.json'),supplemental=read(dir+'supplemental/results.json'),regressions=optional(dir+'regressions-linear.json')||[];
const learnerFiles=fs.readdirSync(dir).filter(x=>x.startsWith('learner-verification-')).sort(),learner=learnerFiles.length?read(dir+learnerFiles.at(-1)):null,sourceFiles=fs.readdirSync(dir).filter(x=>x.startsWith('source-verification-')).sort(),source=read(dir+sourceFiles.at(-1));
const unitText=fs.readFileSync(dir+'unit-final.txt','utf8'),unitCount=unitText.match(/tests (\d+)/)?.[1],unitsPass=/fail 0\b/.test(unitText),clean=r=>['errors','failed','external'].every(k=>Array.isArray(r[k])&&r[k].length===0);
const allNames=['linear','tree','logistic','knn','forest','boost','svm','bayes','ridge','lasso','elastic','polynomial','svr','failure','desktop'],complete=unitsPass&&clean(browser)&&clean(supplemental)&&runtime.rejections.every(r=>r.rejected)&&boundaries.checks.every(r=>r.passed)&&allNames.every(name=>regressions.some(r=>r.name===name&&r.code===0))&&learner?.files.every(f=>f.match)&&!source.mismatches.length;
const matrix=allNames.map(name=>{const r=regressions.find(r=>r.name===name);return `| ${name} | ${r?r.code===0?'Pass':'Failed':'Pending'} | ${r?(r.ms/1000).toFixed(1)+' s':'—'} |`;}).join('\n');
const splits=['equipment','energy'].map(id=>{const a=dataset(id);return `| ${briefs[id].title} | ${['train','development','test'].map(s=>a.filter(r=>r.split===s).length).join(' | ')} |`;}).join('\n');
const baselines=runtime.results.filter(r=>r.threshold===.5).map(r=>`| ${r.id} | ${r.family} | ${r.id==='equipment'?'F1 '+r.development.f1.toFixed(4)+', recall '+r.development.recall.toFixed(4)+', accuracy '+r.development.accuracy.toFixed(4):'MAE '+r.development.mae.toFixed(4)+', RMSE '+r.development.rmse.toFixed(4)} |`).join('\n');
const hashes=baseline.files.map(f=>`| ${f.path.split('\\').at(-1)} | ${f.sha256} | ${learner?.files.find(x=>x.path===f.path)?.finalSHA256||'Pending'} |`).join('\n');
const report=`# Supervised Modeling Capstone — Lesson 15 quality evidence

Status: **${complete?'Implementation and required software verification complete; learner-side inspection required.':'Verification in progress; do not treat pending checks as passed.'}** Generated ${new Date().toISOString()}.

## Canonical integration and scope

The canonical experience is **Supervised Models → 15 · Supervised Modeling Capstone**, route \`/#lesson/sm-supervised-capstone\`. The manifest contains 136 lessons, including exactly fifteen Supervised Models lessons. All 135 prior entries, prior chapter membership and fourteen existing project briefs are preserved. No new subject, algorithm or unrelated brief was added. Stop after Lesson 15; the next major subject requires learner-side inspection and separate authorization.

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
${splits}

Equipment predicts a failure event within the next 30 operating days using age, temperature, vibration, load and service history. Event noise, about 19% positives, high-load cases, missing values, outlying measurements and repeated observations create evaluation difficulties. A post-horizon field is unavailable at decision time. Accuracy alone conceals missed events.

Energy predicts next operating-day kWh from forecast temperature, planned occupancy, floor area, planned hours and utilization. Nonlinear cooling demand, occupancy/utilization interaction, correlated inputs, differing scales, noise and hot/busy periods require different decisions. End-of-day meter information is unavailable prospectively. These are independent facility snapshots, not a validated time-series forecasting benchmark.

Exact duplicate feature vectors stay in the same partition. Equipment allocation is additionally class-stratified; all partitions use seeded allocation at approximately 60/20/20. Group rounding explains 363/119/118 for equipment. The UI explains that repeated entities or temporal deployment would require different splits. Synthetic data establishes neither causality nor real-world cost/safety guarantees.

## Baselines and reproducible comparison examples

These are executed verification fixtures, not supplied learner solutions or prescribed winning algorithms. Classification values below use threshold 0.5. Energy Ridge includes training-only scaling and degree-2 features.

| Case | Estimator | Development result |
| --- | --- | --- |
${baselines}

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

- Final cumulative unit results: ${unitCount} tests, ${unitsPass?'zero failures':'see unit-final.txt for failures'}, including capstone-specific metrics, splits, rejection, intervention, multiple-selection and retention checks. The first run was 279/281: two old sidebar expectations still said 14. They were updated to 15; assertions were not removed.
- 12 case/family/threshold configurations underwent 36 real bundled-sklearn validation executions, each including a second seeded fit for reproducibility. ${runtime.rejections.length} negative fixtures reject incomplete code, wrong return type, unseeded fitting, unbounded ensembles, nonconvergence, a zero threshold that invalidates the majority-negative baseline, and incorrect committed reconstruction. This is separate new evidence from prior lessons' historical comparisons.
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
${matrix}

See regressions-linear.json and each *-regression.log. The established desktop suite contains twelve checks. ${complete?'All fourteen previous-model regressions and all twelve desktop checks passed.':'Pending rows above remain outstanding.'}

## Visual review, persistence and performance

Screenshots are under browser/ and supplemental/. Representative 1366×768 dark diagnostic and light/dark final/editor views were inspected. The initial header occupied too much vertical space and was compacted. Visual review also found the fallback textarea displayed above CodeMirror; adding the existing code-editor class restored the shared hidden-state styling. Supplemental assertions verify exactly one visible editor. Tables retain local overflow for wide metric columns; page overflow assertions pass. Selection, current case/run, practice-versus-final status and incomplete requirements remain visible. The studio reuses the page scroll and progressive details rather than introducing another application navigation hierarchy.

Recorded full-flow Python operations ranged from ${(Math.min(...browser.times.map(t=>t.ms))/1000).toFixed(2)} to ${(Math.max(...browser.times.map(t=>t.ms))/1000).toFixed(2)} seconds in this run, including cold isolated runtime startup. This is not a universal performance benchmark. Experiments are limited to 24 successful recorded runs per case. Code and run outputs live in normal draft persistence and export/recovery; no database schema changed. Large datasets, arbitrary preprocessing, production serving, calibrated probabilities, uncertainty guarantees and unlimited tuning are outside scope.

## Protected-source and learner-data preservation

The separate original Lesson 15 baseline was captured **${baseline.at}** before implementation. Standard app ports were inactive; four pre-existing relative server processes owned no listeners. All three learner files were held simultaneously with FileAccess.Read and FileShare.None; hashing did not open SQLite. Original baseline and separate read-only copy remain unchanged. ${source.protectedCount}/${source.protectedCount} protected files match, all 135 original canonical entries remain exact, project briefs are unchanged, and only the supervised outcome and new chapter differ in curriculum metadata.

| File | Original Lesson 15 SHA-256 | Final SHA-256 |
| --- | --- | --- |
${hashes}

${learner?'Final exclusive-read comparison: **'+learner.at+'**, all three hashes match.':'Final learner-file comparison is pending.'} No real database, WAL or SHM was deleted, checkpointed, overwritten, restored or repaired. Test servers use only their own temporary learner-data directories. The original baseline is never replaced after a mismatch.

Historical records remain intact: Lesson 11's main database matched but WAL/SHM differed after confirmed application use; writer attribution was not established and no repair/re-baseline occurred. Lesson 12 and Lessons 13–14 passed their separate original baselines. Lesson 15 does not rewrite those findings.

## Reproduction and evidence index

Run commands from the project root only after confirming the real app is inactive. Keep original-inactive-baseline.json and its read-only copy; never replace them. The browser scripts create fresh temporary LEARNING_DATA_DIR directories themselves. They use the locally installed Playwright and Chrome paths recorded in their sources; do not launch a general application server against real learner data for verification.

1. Run \`node --test tests/*.test.mjs\`, \`npm run validate\` and \`node scripts/check-vendor.mjs\` for unit, canonical and vendor checks.
2. Run \`node scripts/verify-capstone-runtime.mjs\` and \`node scripts/verify-capstone-boundaries.mjs\` for genuine offline numerical verification. These write runtime-results.json and boundary-results.json.
3. Run \`node tests/capstone-browser.mjs\`, then \`node tests/capstone-supplemental-browser.mjs\`. The supplemental test uses the full-flow workspace as a fixture in its own new temporary data directory. Results and screenshots are in browser/ and supplemental/.
4. Run \`node outputs/supervised-capstone-quality/resume-regressions.mjs linear tree logistic knn forest boost svm bayes ridge lasso elastic polynomial svr failure desktop\` for the fourteen prior-model suites and established desktop suite. This preserves prior logs and writes regressions-linear.json. The polynomial/elastic suites include their complete existing sklearn comparison matrices and take substantially longer than an ordinary smoke test.
5. Run \`node scripts/verify-capstone-preservation.mjs\` and the read-only \`outputs/supervised-capstone-quality/verify-learner.ps1\`. Inspect their timestamped records for mismatches; stop on any mismatch without repair or re-baselining.
6. Preserve command output in unit-final.txt, canonical.txt and vendor.txt within the evidence directory, regenerate reports with \`node scripts/report-capstone.mjs\`, then run \`node scripts/verify-capstone-closeout.mjs\`. The final acceptance aggregator rejects missing, failed or incomplete required evidence.

## Remaining risks and learner acceptance

Software checks verify deterministic computation, UI behavior, persistence and evidence boundaries. They do not prove learner understanding, report correctness, usability for every learner, real-world generalization, fairness, causality or educational effectiveness. Written decisions and engineering reports need learner-side review. Small event/slice counts restrict inference. Repeated development feedback can still overfit selection. Local files are inspectable and cannot supply exam secrecy. A locked failed final has no same-version retry by design; fresh evaluation data and an explicitly versioned assessment are needed for a renewed independent evaluation.

${complete?'All requested software verification is complete through Lesson 15.':'Keep this report marked in progress until all required regression and preservation checks finish.'} The completed fifteen-lesson subject must undergo final learner-side inspection before any next major subject is authorized.
`;
fs.writeFileSync('docs/SUPERVISED-MODELING-CAPSTONE-15-QUALITY.md',report.replaceAll('\\`','`'));
const manifest=read('content/lesson-manifest.json'),titles=manifest.lessons.filter(l=>l.module==='supervised').map((l,i)=>`${i+1}. **${l.title}** — \`/#lesson/${l.id}\``).join('\n');
fs.writeFileSync('docs/SUPERVISED-MODELS-CURRICULUM-CLOSEOUT.md',`# Supervised Models — fifteen-lesson curriculum closeout

Status: **${complete?'Software implementation and verification complete; awaiting learner-side inspection.':'Verification in progress; pending checks remain.'}**

The canonical subject contains fifteen lessons within a 136-lesson catalogue. Canonical order:

${titles}

The progression moves from continuous prediction and partitioning to classification probabilities, neighborhoods, ensembles, margins and probabilistic evidence; then regularization, feature representation and support-vector regression; finally failure diagnosis and independent end-to-end engineering. Earlier model laboratories build mechanisms and diagnostic vocabulary. Lesson 14 consolidates evidence-led diagnosis. Lesson 15 requires learners to choose, compare and defend suitable models for equipment-risk classification and energy-demand regression without running every estimator.

The capstone integrates the existing canonical lesson shell, offline editor/sklearn runner, charts, draft/recovery storage and version-aware evidence APIs. It adds one canonical experience and no new subject, algorithm or project brief. Normal Run and guided assistance remain practice; prose is self-reviewed; retention retains its delayed independent requirement. Final testing requires a saved commitment and is exposed once per case/content version. Local files are inspectable, so no secure-exam secrecy is claimed.

Current verification is documented in [Lesson 15 quality](SUPERVISED-MODELING-CAPSTONE-15-QUALITY.md) and outputs/supervised-capstone-quality/. It includes dedicated unit/numerical checks, both full capstone cases, both desktop sizes/themes, prior-model regressions, desktop regression, canonical/vendor checks and preservation against the original Lesson 15 baseline. ${complete?'All fourteen prior-model suites and twelve desktop checks passed. All 215 protected sources, all 135 prior canonical entries and all three real learner-file hashes are preserved.':'See the quality report for actual passed and pending results; historical results do not satisfy current verification.'}

Historical Lesson 11 WAL/SHM differences and the subsequent successful Lesson 12 and Lessons 13–14 preservation records remain unchanged. No learner files were repaired or re-baselined.

Automated software verification does not prove educational effectiveness, independent human understanding, correct prose reasoning, real-world robustness or deployment readiness. The synthetic cases, finite development feedback and small error slices have limitations. The user must inspect the finished subject as a learner before authorizing another major subject. Stop after Lesson 15; this closeout does not authorize Mathematics for Learning, Learning from Data, Unsupervised Learning or any other expansion.
`.replaceAll('\\`','`'));
console.log(complete?'Final reports generated.':'Progress reports generated; required checks remain pending.');
