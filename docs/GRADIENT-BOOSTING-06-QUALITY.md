# Gradient Boosting — Lesson 06 quality report

12 October 2026. Canonical experience: `sm-boost-investigation`, Supervised Models → 06 Gradient Boosting. Scope is squared-error regression-first Gradient Boosting only. Lesson 07 requires personal approval and has not been started.

## Eight-stage learning flow

| Stage | Learner experience |
| --- | --- |
| Question | Inspect five numerical targets, their mean prediction of 20 and residuals −8, −5, −1, 4, 10. Ask what a new small model could correct before opening the Algorithm Primer. |
| Mechanism | Inspect the training-only baseline, select an observation, move through stages 0–3, see a residual-target tree and calculate old prediction + rate × correction = new prediction. |
| Experiment | Compare 1, 3, 10 and 30 correction stages; rates 0.2, 0.5, 1 and an explicitly excessive 2.4 stress test; and depths 1–3. Predict before revealing important changes, inspect the staged sum, explain the outcome and pin two runs. |
| Diagnose | Inspect actual noise-fitting and overshoot cases. Compare training and held-aside loss, the unusual row's residual and early versus late corrections. |
| Code | Implement a training mean, residuals, one scaled update and additive prediction from several learners; preserve inputs and validate contracts. |
| Library | Run offline `GradientBoostingRegressor`, inspect `init_` and `estimators_`, reconstruct every staged prediction and compare with `staged_predict` and `predict`. |
| Independent | Investigate changed cooling-duration/strength data, different residual signs and an unusually low observation in a different location. Choose and compare rates/counts, inspect stages, diagnose errors, implement updates and justify a bounded model. |
| Retrieve | Ten changed-context questions test residual targets, scaled arithmetic, sequential dependency, the forest contrast, weak learners, retained contributions, noise fitting and fitted library state. |

The Algorithm Primer follows the concrete remaining-error problem. “Weak learner,” “stage,” “learning rate” and “boosting” appear where useful, rather than in a vocabulary wall. A short Linear Regression bridge recalls actual minus prediction. The optional gradient explanation connects the negative derivative of half squared error to residuals and explains that other losses use their own correction targets. The core remains concrete squared-error regression; classification is mentioned briefly without a second implementation.

## Sequential Correction Laboratory

The laboratory uses 24 synthetic training batches and 12 held-aside batches. Input x is known before the later measured output y. The baseline is calculated only from training targets. Every stage fits a small deterministic regression tree to current training residuals, predicts corrections at all inputs and adds learning rate times those corrections. Validation labels never fit the mean or trees.

Visible elements include original observations, an exact step-shaped ensemble curve, selected residual segment, linked point/table/select controls, stage buttons, an actual correction-tree diagram with highlighted selected path, residual-target plot, per-row before/correction/added/after/residual calculations, stage MSE curves and a selected-observation additive breakdown. The stage buttons inspect an existing sequence without changing its parameters. The contribution bars exclude the large baseline once corrections exist so small signed additions remain visible; the exact baseline-plus-contributions sum remains alongside them.

The forest/boosting diagram shows independent forest trees converging to aggregation versus a sequential chain in which updated predictions determine the next residuals. This is a new model-specific environment within the existing shell, not a reused Forest Laboratory.

Important changes retain Predict → Change → Observe → Explain. Free exploration and stage/point selection remain practice. Experiment history retains eight runs and two pinned comparisons; history includes predictions and explanations. Saved case state preserves parameters, selected observation, inspected stage, drafts and history across reload.

## Numerical teaching checks

- In the five-row worked example, the mean is 20. The first depth-1 correction tree splits at x = 3.5; its left leaf mean is −14/3 and right leaf mean is 7. At rate 0.5, the last observation moves from prediction 20 to 23.5, leaving residual 6.5.
- At a fixed initial state, changing learning rate does not change the first correction tree. It changes the contribution and therefore the residuals available to later trees. This distinction is explained and tested.
- Guided depth 3, rate 0.2: stage 3 training/held-aside MSE is approximately 6.74/3.94; stage 10 is 0.74/7.90; stage 30 is 0.01/12.22. Later trees reduce the unusual r14 training residual while degrading held-aside predictions.
- At depth 1, rate 2.4 raises training MSE from approximately 13.01 at baseline to 17.11 after the first correction and 40.92 after three. It is labeled a deliberately excessive stress test. Rate 1 is not taught as automatically unstable; small rates can underfit with too few stages.
- The independent data changes the target relationship, noise pattern and difficult location to r4. For example, rate 0.2/depth 1 improves held-aside MSE from approximately 20.58 at baseline to 4.22 at stage 10. No universally best setting is disclosed.

All displayed diagnosis values come from the actual teaching model and data. The fixed worked diagnosis is labeled separately from the learner's current saved model. The repeatedly inspected held-aside collection is called development data, not a final untouched evaluation.

## Coding and sklearn bridge

The guided implementation covers `baseline`, `residuals`, `update` and `additive`. Checks include changed values, signed corrections, multiple stages, no mutation, shape errors and positive rates. No production tree builder or optimizer is requested.

The bridge maps correction count to `n_estimators`, scaling to `learning_rate`, weak-tree complexity to `max_depth`, baseline to `init_.predict`, learners to `estimators_[:, 0]`, staged output to `staged_predict`, and the final sum to `predict`. The learner's code reconstructs every library stage from actual fitted learner outputs. Tests reject fitting with held-aside rows and verify that modifying held-aside inputs/targets cannot change the fitted training model.

The teaching implementation uses deterministic midpoint squared-error splits and leaf means. sklearn has optimized tree fitting, numerical handling and its own configured rules; exact teaching/library tree identity is not claimed. The relevant behavior was checked against the bundled version and the official [scikit-learn 1.6.1 API documentation](https://scikit-learn.org/1.6/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html).

Independent checks require at least two rates and two stage counts, three inspected stages, held-aside MSE below 60% of the starting mean-model error, correct diagnosis choices and the implementation. These are lesson task criteria within existing evidence semantics. Written justifications retain the existing self-review status; interaction alone is not independent mastery. Assistance and delayed retrieval rules are unchanged.

## Safety preflight and learner data

The [preflight investigation](GRADIENT-BOOSTING-06-PREFLIGHT.md) was completed before curriculum edits. The real learner database was never opened through SQLite or used for tests; only hashes and file metadata were read. No SHM deletion, restore, checkpoint or destructive intervention occurred.

A new synthetic SQLite fixture reproduced a read transaction changing only SHM, with database and WAL hashes identical before/after the read. This is consistent with SQLite's transient WAL-index/read-mark behavior, documented in the official [WAL format](https://www.sqlite.org/walformat.html). It does not establish which process caused the historical Lesson 05 exception. Generic Node server processes were present, but no learning-app listener was found on ports 4310/4311 at inspection; historical attribution remains unavailable.

Before this run, WAL and SHM already differed from the Lesson 05 closeout. The historical record is preserved, not replaced to make a check pass. This run's start/final comparison is separate:

| File | Lesson 06 start SHA-256 | Final check |
| --- | --- | --- |
| learning.sqlite | `b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972` | Unchanged during this run. |
| learning.sqlite-wal | `495261e10e80715d10c856e9fc17bf5df8ead0b512d25394b0559958817f3c64` | Unchanged during this run. |
| learning.sqlite-shm | `aecf0cc64d0e81dea05bdb22e82d84b8bcaa75d820e5f94933dc368cd3782a48` | Unchanged during this run; historical exception remains separately recorded. |

All 47 existing server-launching test files inspected at preflight explicitly override `LEARNING_DATA_DIR`. Two older tests use timestamped work scratch directories, while this run's lesson and regression suites use isolated temporary directories. The two new boosting browser suites also create isolated temporary directories. No persistence safety defect was established and no persistence redesign was made. [Fixture evidence](../outputs/boost-quality/shm-fixture.json), [dated preflight hashes/audit](../outputs/boost-quality/preflight.json) and [final scope verification](../outputs/boost-quality/scope-verification.json) retain the details.

## Shared changes and preservation

Added `public/boost-model.mjs`, `public/boost-lesson.mjs`, the canonical experience and its authoring script. Shared investigation model/UI additions are conditional dispatch, stage-selection binding and the new lesson's adequacy criterion. Existing chart rendering is reused; no second chart framework was added. Styles are scoped to `.boost-canonical`, including full-width coding/retrieval layouts. Static assets, canonical manifest/chapter, generated catalogue/search, sidebar counts and README are updated.

The preservation verifier checks 142 protected files including all 126 prior experience files and the model-specific modules for Lessons 01–05. Prior metadata/chapter entries, existing model calculations and evidence operations remain unchanged. Current Path, investigation shell, editor/workshop engines, competency/retention rules, persistence/recovery, offline-first design and desktop-only scope remain intact.

## Verification and browser review

- Unit tests: **186/186 passed**, including nine new tests for hand-calculated residual trees, every staged sum, training-only fitting, deterministic prefixes, rate interaction, actual noise/overshoot behavior, changed-case requirements, eight-stage rendering and evidence semantics.
- Content/schema/catalogue validation: **127 canonical lessons passed**.
- Full lesson browser suite: **all eight stages plus Current Path passed**, including real offline Python/sklearn, wrong starter rejection, leakage rejection, per-stage numeric identity, gates, history/pins, changed independent assessment, retrieval, reload and keyboard interaction. No browser errors, failed requests or external requests.
- Focused final visual suite: **passed** at 1366×768 and 1600×900 in both themes, including 30 stages/depth 3 and the excessive-rate stress case, actual correction trees, per-row calculations and additive contributions. No horizontal page overflow, browser errors or external requests.
- All five full prior-model browser regressions passed: [Linear Regression](../outputs/boost-quality/linear-regression/browser-results.json), [Decision Trees](../outputs/boost-quality/tree-regression/results.json), [Logistic Regression](../outputs/boost-quality/logistic-regression/results.json), [kNN](../outputs/boost-quality/knn-regression/results.json) and [Random Forests](../outputs/boost-quality/forest-regression/results.json). Decision Trees ran separately for its deliberate delayed-runtime check, which passed without changing its timeout.
- Established desktop regression: **12/12 checks passed**, covering offline navigation, ten original Python/NumPy exercises and worked examples, failed-code feedback, infinite-loop termination, hints/search/themes, persistence, protected APIs, malformed-import rejection, backup/import round trip, review scheduling, runner isolation and browser/server restart. [Desktop results](../outputs/boost-quality/desktop-regression/browser-results.json). Its intentional prohibited runner request produced the expected CSP rejection; unexpected browser errors and external resource requests were absent.

An initial keyboard-reload test navigated before the existing debounced save completed; the test now waits for persisted state and the full rerun passed. No editor/persistence behavior was changed. Screenshot review also refined sampled curves into exact step boundaries, separated the baseline from correction bars so small additions remain visible, and gave coding/retrieval stages full-width space. The final focused visual and nine boosting unit tests were rerun after those refinements.

Measured revealed-model renders were 93–195 ms. Successful mechanism Run/Check took about 4.1–5.9 seconds, library checks 14.8–17.6 seconds, and the independent check 25.0 seconds in this development run. These are observed wall-clock timings rather than hardware-independent benchmarks. The existing bundled Python/sklearn runtime was used without downloads.

## Screenshots and evidence

- [Question and algorithm contrast](../outputs/boost-quality/final-visuals/question-1366-light.png)
- [Sequential laboratory](../outputs/boost-quality/final-visuals/experiment-1600-light.png)
- [One selected update](../outputs/boost-quality/final-visuals/selected-update.png)
- [Additive contributions](../outputs/boost-quality/final-visuals/additive-contributions.png)
- [Actual deeper correction tree](../outputs/boost-quality/final-visuals/deep-correction-tree.png)
- [All per-row calculations](../outputs/boost-quality/final-visuals/row-calculations.png)
- [Diagnosis](../outputs/boost-quality/final-visuals/diagnosis-1600-light.png)
- [Independent changed case](../outputs/boost-quality/final-visuals/independent-1366-dark.png)
- [Code workspace](../outputs/boost-quality/final-visuals/code-1366-light.png)
- [Library stage](../outputs/boost-quality/final-visuals/library-1600-light.png)
- [Retrieval](../outputs/boost-quality/final-visuals/retrieval-1600-dark.png)
- [Full browser results](../outputs/boost-quality/browser/results.json), [final visual results](../outputs/boost-quality/final-visuals/results.json), [unit results](../outputs/boost-quality/unit-results.txt), [validation results](../outputs/boost-quality/validation-results.txt).

## Remaining limitations

The lab intentionally uses one input, small fixed synthetic datasets, squared-error loss and bounded shallow trees. Its repeated development comparisons are not production performance claims. Very aggressive settings can produce large losses; this is a labeled stress test. Teaching and sklearn trees need not match exactly. Explanations are self-reviewed, not automatically understood or graded. Functionality and pedagogy were reviewed in-browser, but an actual novice learning study and multi-day retention study were not performed. The historical SHM process cannot be identified from available evidence.

## Required confirmations

1. Gradient Boosting is canonical Lesson 06.
2. Lessons 01–05 remain unchanged.
3. Gradient Boosting has a distinct sequential-correction environment.
4. Baseline → residual → correction learner → updated prediction → repeat is taught and checked before the library API; individual learner understanding still requires study and assessment.
5. Parallel forest aggregation and sequential boosting correction are explicitly distinguished visually and in reasoning tasks; later boosting learners depend on earlier predictions.
6. Learning rate and stage count are taught as interacting choices.
7. Guided interaction remains practice under unchanged evidence semantics.
8. Independent work changes the residual/noise problem and requires new reasoning.
9. No XGBoost, LightGBM, CatBoost or other additional algorithm was implemented.
10. The learner-data SHM exception was investigated without destructive intervention.
11. No unrelated curriculum expansion occurred. Work stops after Lesson 06.
