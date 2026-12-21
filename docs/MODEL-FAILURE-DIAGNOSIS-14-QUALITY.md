# Diagnosing Model Failure — Lesson 14 quality evidence

Canonical route: `/#lesson/sm-failure-diagnosis`. The catalogue now validates 135 experiences, following canonical Lesson 13 Support Vector Regression. No capstone or Lesson 15 is implemented. Final cumulative verification passed; this report does not claim human learning validation.

## Implementation and eight stages

Created `public/failure-model.mjs`, `public/failure-classifier.mjs`, `public/failure-lesson.mjs`, `scripts/generate-failure-classifier.mjs`, `scripts/author-failure.mjs`, `scripts/verify-failure-runtime.mjs`, `content/experiences/sm-failure-diagnosis.json`, and separate unit/browser suites. Shared changes are limited to dispatch, static serving, scoped styles, canonical metadata/generated catalogue/search and count assertions. Evidence, retention and persistence engines remain authoritative and unchanged.

1. A genuinely fitted classifier reports 95% development accuracy. The learner predicts what would establish readiness, then requests class balance and confusion evidence. The majority baseline also scores 95%, and all six development faults are missed.
2. The workflow is symptom → evidence → hypothesis → controlled test → result → revised conclusion. Worked confusion metrics and regression residuals precede the reveal. Metrics answer different questions; no symptom is assigned one guaranteed cause.
3. Model Failure Detective is an evidence-first board, visually distinct from the SVR tube. Eight evidence cards reveal data counts, confusion/errors, baselines, score/residual charts, slices, learning curves, known leakage and input distributions after a hypothesis. Controlled interventions preserve prediction/reveal gating. The journal retains hypotheses, evidence requests, settings, comparison states and interpretations.
4. Nine diagnostic investigations cover minority recall, underfitting, overfitting, unavailable information, metric/baseline mismatch, thresholds, subgroup errors, shift and fold preprocessing. Actual computed evidence and focused controls accompany attempted diagnosis; conclusions are bounded by the evidence.
5. Python tasks implement confusion counts, accuracy, precision, recall, F1, threshold decisions, residuals, MAE/RMSE, group counts/errors and train/development comparisons. A deliberately incorrect accuracy evaluator counts predicted negatives instead of correct predictions; learners repair it. Checks include zero denominators, invalid dimensions, finite values and nonmutation.
6. The actual bundled sklearn workflow fits a corrected training-only pipeline, dummy baseline, classification metrics, precision-recall curve and training-only stratified cross-validation. Regression uses MAE and sqrt(mean_squared_error), compatible with sklearn 1.6.1. The bridge explicitly identifies its simple linear regression baseline rather than claiming it equals every polynomial laboratory configuration.
7. Municipal demand changes the domain, feature scales, peak-group structure, temperature sequence and noise. The learner plans, requests multiple evidence types, compares complexity/representation and split policies, excludes unavailable outcomes, implements an independent before/after slice audit and justifies a bounded diagnosis. Numerical operations and evidence use are machine checked; prose is self-reviewed. No preferred path is disclosed.
8. Fourteen changed-context retrieval prompts revisit metrics, baselines, fitting, leakage, slices, shift and hypothesis testing. Existing assistance provenance and delayed independent retention remain unchanged.

## Computed methods and findings

Classification uses two genuine bundled sklearn logistic fits: available vibration measurements, and an intentionally invalid post-outcome resolution flag. The generator retains fitted scaler statistics, coefficients, intercepts and continuous scores. Thresholds recompute decisions and metrics without refitting or changing scores. There are 240 training and 120 development observations; development has six positives. Zero-denominator precision/recall/F1 are defined as zero.

Regression uses training-only original-input standardization and Householder QR least squares, with bounded degrees 1/2/5, training prefixes 24/48/96, optional known group/interaction features and interleaved or chronological splits. No normal equations are used. All 144 authored regression configurations are finite and fitted. The intentionally leaked target column is labeled unavailable at prediction time; it is never passed into the corrected professional pipeline.

Guided delivery regression has ordinary-operation MAE approximately 2.924 versus peak-operation MAE 12.053 (51 and 13 development observations respectively). A degree-2 group/interaction representation reduces development RMSE from about 6.742 to 2.018. Small-sample degree 5 can reduce training error while worsening held-aside predictions; later inputs also extend beyond the training range, so the gap is not attributed solely to noise fitting. Full computed findings, independent-case results and split statistics are in `outputs/model-failure-quality/authored-findings.json`.

The time split evaluates a later shifted period; the interleaved split answers a different question. Tables report sample counts, means and ranges, and do not treat distribution differences as causal proof. Actual-versus-predicted charts, residual plots, high-error observations and group metrics complement averages. No calibrated probability guarantee is made.

## Verification and preserved failures

- 273/273 cumulative unit tests passed, including ten new Lesson 14 tests.
- Canonical validation passed at 135 lessons.
- 146 professional comparisons passed: 144 QR-versus-sklearn regression configurations and two independently refitted classifiers. Maximum prediction difference was 5.638867150992155e-11 (`runtime-agreement.json`).
- Initial registration referenced a nonexistent prerequisite `data-evaluation`; canonical validation caught it. It was corrected to the existing `data-metrics` lesson. The failed validation log is retained.
- The first full browser flow exposed a weak leakage-negative check: leaky and clean classifiers both predicted the majority class, so comparing only hard predictions did not detect contaminated fitting. The checks were strengthened to compare scaler means and coefficients and independently recompute the expected training-only mean. Tests were not weakened. The first failed browser record and screenshot remain in the evidence directory; the corrected full flow passed in the final serialized run.
- The evidence board was visually inspected in light theme. It uses hypothesis-gated cards and explicit metrics rather than the SVR model layout. Final desktop/theming, keyboard, state and cumulative checks passed; see the combined closeout.

## Preservation and limits

The original combined-run baseline and its separate copy remain authoritative. All 194 pre-existing protected files currently match; all three learner files matched at the Lesson 13 checkpoint. Final closeout repeated the same original-baseline comparison after all suites; all three files match. Every test server uses its own temporary LEARNING_DATA_DIR. Lesson 11's historical WAL/SHM exception and Lesson 12's successful separate baseline are not changed.

These small synthetic scenarios teach controlled investigation, not causal identification, fairness certification or deployment readiness. Classification slices have few positives despite adequate overall counts; their recall differences are explicitly uncertain. A corrected known leakage source does not prove all leakage absent. Repeated development selection requires a fresh final evaluation. Human understanding has not been measured by software tests.

## Final cumulative closeout

273 unit tests, 135 canonical lessons, all twelve prior-model browser regressions, both new eight-stage flows, supplemental desktop checks and 12/12 established desktop checks passed. 194 protected sources and all three learner files match the original combined baseline. Model Failure evidence, performance, corrections and limitations are consolidated in [the combined closeout](SUPERVISED-MODELS-13-14-CLOSEOUT.md). Software verification does not establish human mastery.

## Final browser evidence and performance

[Eight-stage result and timings](../outputs/model-failure-quality/browser/results.json) records successful checks at both desktop sizes and both themes. Screenshots are stored beside that result. [Representative visual inspection notes](../outputs/supervised-13-14-quality/visual-review.md) distinguish inspected images from automated overflow assertions. Selected observations, pending/reveal state, pins, keyboard controls and draft reload were exercised.

The recorded 15 mixed reveal/Python operations ranged from 72 to 11848 ms. These include interpreter execution and are not a universal UI responsiveness benchmark. No browser errors, failed requests or unexpected external requests occurred in the successful flow.
