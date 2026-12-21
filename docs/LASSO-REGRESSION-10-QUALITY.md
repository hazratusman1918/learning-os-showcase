# Lasso Regression — Lesson 10 quality review

Canonical experience: **Supervised Models → 10 · Lasso Regression**, route `#lesson/sm-lasso-investigation`. Exactly one lesson is added. Lesson 11, Elastic Net and other algorithms are outside this implementation.

## Eight-stage learning experience

| Stage | Implemented experience |
| --- | --- |
| Question | An engineering team wants useful energy predictions from fewer measurements. A visible eight-row preview and expandable full dataset expose machine load, an overlapping proxy, cooling demand and sensor jitter. An ordinary fit precedes the collapsible Algorithm Primer. |
| Mechanism | Compare L1 and L2 costs for the same vectors, predict before revealing the penalty comparison and full objective, then manipulate a one-coordinate soft threshold. The intercept is explicitly excluded. |
| Experiment | A distinct Feature Selection Laboratory puts retained inputs and active count first, with real coefficient paths, a feature-survival matrix, fit/complexity metrics, selected-observation contributions, two pins and predicted changes. |
| Diagnose | Six cases cover weak regularization, excessive regularization, correlated substitutes, raw units, misleading zero-coefficient claims and training-only model selection. Computed tables and an underfitting plot supply the evidence. |
| Code | Implement multi-feature prediction, MSE, L1, the half-MSE objective, soft threshold and one coordinate update. Worked numbers lead into edits and debugging. This is not an industrial optimizer implementation exercise. |
| Library | Mechanism checks gate the existing offline Python/sklearn bridge. Training-only StandardScaler/Pipeline fitting exposes Lasso coefficients, predictions, iteration count, convergence tolerance and dual gap. Alpha zero uses LinearRegression. |
| Independent | A property resource-demand case has five inputs instead of four, different meanings and units, changed useful signal, a different correlated pair and different noise. Learners compare ordinary regression and multiple positive strengths, scales and samples; calculate the objective and justify a sparse-useful choice. No preferred alpha is disclosed. |
| Retrieve | Twelve changed-context questions cover penalties, zero intervals, signed thresholding, strength, scaling, correlation, normalization, intercept treatment, development selection, inappropriate uses and causal caution. Existing provenance and delayed-retention rules apply. |

The primer connects briefly to Linear Regression and Ridge. Lasso can give a useful sparse linear baseline when measuring fewer inputs is valuable; it does not guarantee the true subset, causality, stable selection or good performance when many small effects matter.

## Computed laboratory behavior

Every path point refits the model. No coefficient is obtained by multiplying an earlier fit by a display factor. The path uses tested strengths 0, 0.03, 0.15, 0.6, 2, 8, 80 and 80000. The first settings resolve the standardized sparse-fit transition; the larger settings cover raw-unit scales, including the proxy converted to milli-index. The exact training-derived all-zero threshold is shown for every current fit. In the default standardized guided case it is about **3.9406**, bracketed by tested strengths 2 and 8. The independent standardized threshold is about **4.9609**. The strongest offered setting exceeds the threshold in every authored configuration.

The horizontal path positions are explicitly labeled **tested-setting indices**, not equally spaced numeric alpha values. Exact values are provided in the survival matrix and accessible chart table. Individual coefficients and selected identities need not change monotonically. Nonzero reporting uses `|w| > 1e-8` in fitted coordinates. Exact solver zeros are separately labeled “0 · off”; smaller nonzero values are “tiny” and are never represented as exact zeros.

For guided sample A, alpha 0.6 gives approximately **[3.3303, 0, 0.8655, 0]** in standardized coordinates: load and cooling remain. Training MSE is approximately **0.8908**, development MSE **0.6006**. Sample B at the same alpha instead retains the load proxy and cooling, with the load coefficient exactly zero. Only training targets change; features, split and development targets remain fixed. This illustrates sample-sensitive selection among substitutes, not a universal stability benefit.

At standardized alpha 8, all guided weights are zero, prediction is the training-target mean, and development MSE rises to approximately **16.97**. The prediction plot makes this lost variation visible. A smaller model can underfit. Small positive strengths can also reduce cancellation between large opposite ordinary coefficients; neither the fewest inputs nor the smallest training error is the sole selection criterion.

The independent case uses floor area, occupancy, an occupancy proxy, insulation and listing code. Its synthetic sample disturbance makes a different tested strength preferable from the guided case. Automated author tests verify this difference without exposing that setting in learner-facing content. The acceptance contract requires converged, nonempty sparse predictions with meaningful development performance, actual comparisons, diagnosis choices and checked mechanism code. Written strategy and justification remain explicitly self-reviewed; text length is not treated as semantic correctness.

## Objective, solver and numerical conventions

The objective is **SSE/(2n) + alpha × Σ|w_j|**, equivalently **MSE/2 + alpha × L1**. It matches bundled sklearn 1.6.1 Lasso. Lesson 09 Ridge used SSE + alpha×Σw²: equal numeric alpha values must not be interpreted as equal regularization pressure. Total objectives with different alphas are different preference functions, not development-selection scores.

Training features and targets are centered to fit an unpenalized intercept. When enabled, population standard deviations are fitted on training rows only. The teaching solver uses cyclic coordinate descent on the centered Gram system. For each coordinate, it computes remaining-target signal rho and average squared feature z, then sets `w = soft_threshold(rho, alpha)/z`. Constant centered features receive zero. Alpha-zero ordinary fits use a small pivoted linear solve on the authored full-rank matrices.

The teaching budget is 100000 sweeps. A fit is reported converged only when its maximum KKT residual, divided by `max(1, alpha_max)`, is at most **1e-10**. The interface exposes both status and diagnostics. A unit test deliberately limits fitting to one sweep and verifies a visible nonconverged result instead of an unsupported optimality claim. This is a numerical stationarity check for a convex objective, not exact arithmetic or a generic production solver guarantee.

The professional bridge uses `Lasso(max_iter=100000, tol=1e-12, selection='cyclic')` for positive strengths and `LinearRegression` at zero. It converts ConvergenceWarning to a failing check, inspects `n_iter_` and `dual_gap_`, reconstructs predictions in fitted and raw coordinates and verifies stationarity. The local bundled docstring was inspected; no online service, package download or replacement runtime was introduced.

## Scaling, leakage and selected observations

The guided proxy can be represented in index or milli-index (×1000); independent floor area in hundreds of square meters or square meters (×100). At the same positive alpha, raw penalties can change fitted selection and predictions. Training-fitted standardization restores equivalent-unit fits within numerical tolerance. Both raw/scaled outcomes are computed and displayed; scaling is not advertised as improving every arbitrary alpha choice.

Preprocessing statistics exclude development rows. Tests replace development features and labels with extreme values and confirm the learned model is unchanged. Shifting the target and intercept together preserves the feature coefficients and penalty. A selected observation shows raw measurements, fitted weights, contributions and intercept leading to its prediction and residual.

Strength comparisons use the fixed development split. Repeatedly inspected development observations are explicitly not an untouched final test set. No final-test performance claim is made.

## Files and integration

New production files:

- `public/lasso-model.mjs`: deterministic four/five-feature cases, coordinate solver, paths, diagnostics and independent adequacy predicate.
- `public/lasso-lesson.mjs`: primer, penalty/threshold mechanism, survival laboratory, diagnostic visuals and bridge explanation.
- `scripts/author-lasso.mjs` and `content/experiences/sm-lasso-investigation.json`: canonical content and Python exercises.

Necessary shared updates:

- `public/investigation-model.mjs`: Lasso dispatch, defaults and canonical validation.
- `public/investigation-ui.mjs`: Lasso rendering/controls, local reveal handlers and lesson-specific adequacy dispatch.
- `server.mjs`: two local asset registrations.
- `public/lesson.css`: styling scoped to `.lasso-canonical`.
- `content/lesson-manifest.json`, `content/curriculum.json`: one lesson/chapter and updated supervised outcome.
- Generated `content/lessons.json`, `content/catalogue.json`, `content/search-index.json`; `README.md` and `tests/sidebar.test.mjs` lesson/unit counts.

New tests and evidence helpers include `tests/lasso-quality.test.mjs`, `tests/lasso-quality-browser.mjs` and `scripts/verify-lasso-quality-scope.mjs`. This report is `docs/LASSO-REGRESSION-10-QUALITY.md`. Under `outputs/lasso-quality/`, baseline capture, integration, regression runner, visual closeout, final verification and report-finalization scripts retain the run’s reproducible evidence. Isolated copies of prior regression scripts write only this run’s evidence directory; original sources and old outputs remain preserved. The copied Forest harness retains the previously documented save-readback wait before numerical assertions.

No editor, workshop, Current Path, persistence/recovery, competency engine, assistance provenance or Demonstrated/Retained implementation is replaced. Guided execution and supplied examples remain practice. Run does not create independent assessment evidence.

## Verification status

- Full unit suite: **227/227 pass**, including ten new Lasso tests and all **128 offered numerical configurations**.
- Canonical validation: **131 lessons**, 35 modules and 14 projects; exactly one new lesson.
- Bundled runtime integrity: **73 files verified**.
- Lasso browser flow: all eight stages plus Current Path pass at **1366×768 and 1600×900**, light and dark. Prediction/reveal gates, two-pin limit, pending-change reload, keyboard selection/editing, saved drafts, guided practice and delayed retrieval pass. Deliberately incomplete code and development-leaking library/independent implementations fail the assessment checks.
- Offline sklearn: **128/128 configurations agree** on predictions, coefficients, intercepts, objectives, active counts and exact-zero masks. All professional fits pass convergence-warning, iteration-budget and dual-gap checks. Maximum prediction difference is **3.300083×10⁻⁶**; comparison tolerances are 2e−5 for predictions/coefficients and 1e−5 for objectives.
- Final visual closeout checks the enlarged scoped chart and visible curriculum sidebar at both sizes/themes. There is no horizontal overflow. Browser error, failed-request and unexpected external-request arrays are empty in both flows.
- All **nine prior-model browser regressions pass**: Linear Regression, Decision Trees, Logistic Regression, kNN, Random Forests, Gradient Boosting, SVM, Naive Bayes and Ridge. Each reports empty browser-error, external-request and failed-request arrays.
- The established desktop suite passes **12/12 checks**, including offline navigation, Python exercises/worked examples, keyboard/search/themes, error and timeout handling, persistence, API protection, backup/import, review scheduling, runner isolation and restart recovery. Its deliberate blocked cross-origin probe is expected; unexpected browser errors and external requests are absent.

Observed reveal-plus-save latency was **83–316 ms**. Successful mechanism execution/checking took **5.2–6.8 seconds**; library checks **19.0–20.9 seconds**, independent checking **20.2 seconds**, and each 16-fit sklearn comparison batch **11.5–23.9 seconds** end to end. Prior regressions were running concurrently, and these figures include the existing runtime startup/loading overhead; they are not performance guarantees.

Complete prior-model regressions took approximately **146–294 seconds** each in this run. The desktop suite took **293 seconds**, including its intentional timeout/recovery test.

The first browser attempt used the test option string `.6` rather than the actual serialized select value `0.6`; it timed out before proceeding. Correcting that test selector produced a passing full flow. The chart sizing and integer setting-index ticks were subsequently checked in the focused final visual run. No product expectations or assessment thresholds were weakened to make tests pass.

The first Naive Bayes regression attempt read the saved two-step ledger while the keyboard reveal already displayed three steps. Its isolated test copy now waits for saved settings to match the visible controls before comparing numbers; the same synchronization is applied to the isolated Ridge copy. Original regression sources, lesson content and numerical assertions remain unchanged. The Bayes first-attempt log and failed run record are retained alongside the rerun evidence. This is test synchronization, not a persistence-engine modification or a learner-data repair.

## Learner-data precondition and preservation

Before curriculum edits, ports 4310/4311 were inactive and all three real learner files were held simultaneously with exclusive read-only access while SHA-256 hashes were captured. No SQLite connection was opened. The original baseline includes 161 protected files and all 130 earlier experiences, including Lesson 09 source, authoring script, tests and quality record.

Every browser test uses a temporary LEARNING_DATA_DIR, validates the owned server PID and leaves the real database out of test inputs. No real file is deleted, restored, checkpointed, overwritten or repaired. The exact original Lesson 10 baseline is retained for final comparison; there is no re-baselining.

The earlier unexplained SHM event, disposable WAL/SHM experiment and Lesson 08 concurrent-app exception remain in their historical records. This lesson makes no new attribution claim about those past events.

## Final original-baseline comparison

After all test servers finished, every learner file matched the exact original inactive-app baseline. All **161 protected files**, all **130 previous experiences**, prior metadata/chapter entries and existing evidence operations passed preservation checks. Lessons **01–09 are preserved**. No learner-data exception or re-baseline is needed for Lesson 10.

| File | Original Lesson 10 SHA-256 | Final SHA-256 comparison |
| --- | --- | --- |
| data/learning.sqlite | `b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972` | Identical |
| data/learning.sqlite-shm | `060422cc18ee27e16f63bce4449c8fd07410dc6efc375d08e90f5e9562510f18` | Identical |
| data/learning.sqlite-wal | `c556626c064f6aee144f3698f8393cf2998f684ef3657fdcf4c3d8a17677bf34` | Identical |

The complete before/after values and final check timestamp are retained in the scope-verification JSON.

## Evidence

- [Inactive-app proof](../outputs/lasso-quality/inactive-baseline-check.json), [original baseline](../outputs/lasso-quality/baseline.json), [scope verification](../outputs/lasso-quality/scope-verification.json)
- [Unit results](../outputs/lasso-quality/unit-results.txt), [canonical validation](../outputs/lasso-quality/validation-results.txt), [computed authored cases](../outputs/lasso-quality/numerical-cases.jsonl)
- [Final regression summary](../outputs/lasso-quality/final-regression-summary.json), [desktop 12-check results](../outputs/lasso-quality/desktop-regression/browser-results.json)
- [Bundled Lasso docstring](../outputs/lasso-quality/bundled-lasso-docstring.txt)
- [Algorithm Primer](../outputs/lasso-quality/browser/algorithm-primer.png), [soft threshold](../outputs/lasso-quality/browser/soft-threshold.png), [feature survival](../outputs/lasso-quality/browser/feature-survival.png)
- [Correlated selection](../outputs/lasso-quality/browser/correlated-selection.png), [scaling](../outputs/lasso-quality/browser/scaling.png), [underfitting](../outputs/lasso-quality/browser/underfitting.png)
- [Full browser results](../outputs/lasso-quality/browser/results.json), [final visual results](../outputs/lasso-quality/browser/visual-closeout.json), [solver diagnostics](../outputs/lasso-quality/browser/solver-diagnostics.png)
- [Changed independent case](../outputs/lasso-quality/browser/07-independent-1600-light.png), [retrieval](../outputs/lasso-quality/browser/08-retrieve-1600-dark.png), [sidebar layout](../outputs/lasso-quality/browser/11-sidebar-laboratory-1366-dark.png)
- [Offline sklearn batch evidence](../outputs/lasso-quality/browser/sklearn-agreement-0.txt) (eight numbered batch files, 0 through 112, in the same directory)

## Limitations and execution boundary

Synthetic, fixed, small full-rank datasets; no arbitrary import, universal sparsity guarantee or causal inference. The bounded teaching solver is not a replacement for sklearn. Numeric active tolerances depend on fitted coordinates. Paths connect a finite tested set. Development data is reused. Written reasoning remains self-reviewed; automated checks cannot establish genuine human understanding or multi-day retention. Desktop keyboard/layout verification is not formal screen-reader certification.

Lasso is canonical Lesson 10 and has its own feature-selection environment. Numerical visuals come from fitted models. The independent challenge changes feature count, meanings, units, correlation, noise and useful tradeoff. Guided work remains practice. No unrelated curriculum, Elastic Net, Polynomial Regression or Lesson 11 is implemented. The original-baseline closeout check confirms that learner-data safety and prior-source preservation remain intact. Work stops after Lesson 10; Lesson 11 awaits personal inspection and approval.
