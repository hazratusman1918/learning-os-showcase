# Ridge Regression — Lesson 09 quality review

Canonical route: `#lesson/sm-ridge-investigation`, **Supervised Models → 09 Ridge Regression**. Only Ridge was implemented. Lessons 01–08 are preserved; Lesson 10 is not authorized.

## Eight-stage structure

| Stage | Learning experience |
| --- | --- |
| Question | A synthetic energy-use problem extends linear prediction to temperature, humidity and machine load. Two predictors overlap strongly. Ordinary least squares has large opposing coefficients; changing only training target r5 by 0.6 changes the weight allocation dramatically. The problem appears before the collapsible Algorithm Primer names the remedy. |
| Mechanism | Separate familiar prediction error from coefficient sizes. Compare squared norms 125.16 versus 12.50, then predict before revealing the combined objective. The intercept is explicitly unpenalized. A brief Lesson 01 bridge avoids reteaching ordinary regression. |
| Experiment | The Regularization Laboratory refits models at seven alpha settings, toggles training-fitted scaling and equivalent units, compares nearby samples, traces a selected observation and pins two complete model states. Predictions precede important reveals; interpretations remain practice. |
| Diagnose | Computed comparisons expose low-regularization instability and strong-regularization underfitting. A target/prediction plot shows useful variation disappearing as predictions approach the training mean. A short bias–variance bridge follows the behavior. |
| Code | Implement multi-feature prediction, MSE, squared-coefficient penalty, the mean objective and one small nonmutating gradient update. Finite-difference checks verify coefficient pressure, scaling by n and the unpenalized intercept. No full optimizer implementation is required. |
| Library | After passing mechanism checks, use a real offline StandardScaler/Ridge pipeline. Inspect alpha, coef_, intercept_, fit and predict, reconstruct raw-coordinate predictions, verify training-only fitting and compare alpha-zero with LinearRegression on the authored full-rank data. |
| Independent | Distance, pressure and travel proxy change the units, correlated pair, noise, useful signal and preferred tested strength. Require a plan, OLS plus multiple positive strengths, raw/scaled comparison, a nearby sample, path inspection, diagnosis, objective implementation and justification. No best alpha is supplied. |
| Retrieve | Ten changed-context questions cover coefficient pressure, alpha, underfitting, correlated predictors, scaling, non-sparse shrinkage, objective convention, development selection and joint refitting. Existing assistance and delayed-retention rules remain authoritative. |

## Regularization Laboratory

The defining visual is a three-feature coefficient-path plot, accompanied by signed coefficient bars and a fit-plus-penalty panel. Every path point is a fitted model at alpha 0, 0.01, 0.1, 1, 10, 100 or 1000. The horizontal axis is explicitly labeled as equally spaced tested-setting indices, not a linear alpha scale. Accessible numeric tables expose the fitted values.

Ridge decreases the overall squared coefficient norm as alpha increases. Individual correlated coefficients can redistribute, cross zero or initially move away from zero; the lesson does not falsely promise per-coefficient monotonic shrinkage. It explicitly distinguishes shrinkage from sparse feature selection. Lasso receives one future-facing sentence and no implementation.

The laboratory exposes training and development observations, predictions, coefficient sizes, alpha, training MSE, development MSE, squared norm, weighted penalty, total objective and selected-row contributions. Saved pending changes, two pins, recent history, selected observations and code drafts reuse the existing shell and persistence services. Preprocessing statistics are inspectable.

The guided standardized OLS fit has approximately **[-27.4007, 35.6086, 1.3842]** coefficients. Changing training target r5 by 0.6 yields coefficient-vector movement of **14.3025**. At alpha 0.1, movement is about **0.033**, over 100 times smaller, with comparable fit. These are computed results from the authored finite sample, not a universal guarantee. At alpha 1000, small coefficients lose useful structure and greatly increase both training and development error.

The independent case changes the correlated pair from temperature/humidity to distance/travel proxy, puts most useful signal in pressure, changes feature units and sample-specific noise, and has a different preferred tested strength. Its result must be reasoned through anew. The acceptance contract checks comparisons and reasonable development behavior rather than disclosing a single best alpha.

## Objective and intercept convention

The teaching fit minimizes **SSE + alpha × sum(w_j²)**, matching the bundled sklearn Ridge convention. The displayed equivalent mean objective is **MSE + (alpha/n) × sum(w_j²)**. Multiplying the complete objective by a positive constant preserves its minimizer. Using MSE + alpha × penalty without the division would instead correspond to sklearn alpha multiplied by n.

The intercept is never penalized. Standardized fits use a training-mean target intercept; raw-coordinate coefficients/intercept reconstruct the same predictions. Alpha changes fitting jointly, not a prediction threshold, validation-time adjustment or uniform post-fit coefficient multiplier. Total objective values at different alphas represent different preferences and are not an alpha-selection score.

The three-feature teaching solver centers training data and solves the regularized system with pivoting. The main lesson does not require matrix derivations, SVD theory or writing this optimizer. sklearn uses its professional SVD solver. Alpha-zero equivalence is checked numerically for these full-rank cases; the bridge recommends ordinary LinearRegression for an ordinary least-squares fit in normal use.

## Scaling, selection and practical guidance

The unit experiment compares the same humidity values in percent versus basis points, and independent distances in millimeters versus meters. Raw coefficients and squared penalties depend on units; refitting at the same positive alpha can change predictions. Training-fitted standardization makes equivalent unit descriptions agree within numerical tolerance. Both raw/scaled fits and their computed errors remain visible; scaling is not presented as a guarantee that any unchanged alpha improves validation error.

Means and population standard deviations are fitted only on training rows. Development values and labels are excluded from fitting and from preprocessing. Alpha comparisons use development data. Repeatedly inspected development rows are explicitly **not an untouched final test set**; no final test set is supplied in this small laboratory.

Practical guidance covers correlated numerical predictors, stable linear baselines, coefficient magnitude and retaining features. Limits include linearity in supplied features, scaling, development-based selection, lack of causal interpretation and lack of sparse feature selection.

## Code and offline library bridge

Mechanism checks cover prediction dimensions, hand-calculated MSE/penalty, alpha zero, invalid alpha, nonmutation, objective decrease for a bounded update and finite-difference derivatives. Independent code reconstructs the professional fit's predictions and objective.

The professional bridge maps alpha → regularization strength, coef_ → fitted-coordinate weights, intercept_ → unpenalized offset, fit → learning from training rows, predict → using learned coefficients. StandardScaler is inside the pipeline when enabled; raw mode uses passthrough. Tests deliberately corrupt development features/targets and confirm that scaler statistics and fitted predictions remain unchanged.

The existing bundled Python/sklearn runtime is reused. No package, download, runtime engine or external service was added. The objective and alpha-zero caution were checked against the bundled sklearn `_ridge.py` documentation and implementation.

## Shared changes and preservation

New production files are `public/ridge-model.mjs`, `public/ridge-lesson.mjs` and the canonical experience authored by `scripts/author-ridge.mjs`. Existing manifest/chapter routing and catalogue generation register one lesson. Minimal shared changes add kind dispatch, lesson rendering, an objective-reveal handler, the lesson-specific independent comparison predicate and static asset registration. Styling is scoped to `.ridge-canonical`; charts and mathematical notation reuse existing infrastructure. Sidebar counts, README and the supervised module outcome reflect Lesson 09.

No editor/workshop, Current Path, persistence/recovery, competency engine, Demonstrated/Retained rules or assistance-provenance implementation was changed. Guided work remains practice; ordinary Run adds no assessment evidence. Written interpretation remains self-reviewed. The shared shell is reused, not replaced.

## Verification

- **217/217 unit tests pass**, including eleven Ridge tests and all **112 offered model settings**. Tests cover objective identities, normal-equation residuals, coefficient paths, instability/stabilization, underfitting, unit equivalence, training-only scaling, intercept treatment, changed independent tradeoff and existing evidence semantics.
- Canonical validation passes: **130 lessons**, 35 modules, 14 projects; all experiences and generated catalogues validate.
- The final Ridge browser flow passes all eight stages plus Current Path, at **1366×768 and 1600×900 in both light and dark themes**, with no horizontal overflow. Keyboard interaction, pending-change reload, two pinned runs, selected observations, code-draft persistence and existing evidence gates pass. Browser errors, unexpected external requests and failed requests are all empty.
- Real offline sklearn agrees across **112 settings** (both cases, seven alphas, raw/scaled fits, both sample variants and both unit descriptions). The maximum observed prediction difference is **2.18634×10⁻¹¹**. Coefficients, intercepts and objectives are checked as well. Deliberately incorrect mechanism/library/independent programs fail their expected checks before corrected programs pass.
- All **eight prior-model browser regressions pass**: Linear Regression, Decision Trees, Logistic Regression, kNN, Random Forests, Gradient Boosting, SVM and Naive Bayes. Each reports empty browser-error, external-request and failed-request arrays. The runs take approximately 75–125 seconds per prior model.
- The established desktop suite passes **12/12 checks** in approximately 140 seconds, including offline navigation, Python exercises and worked examples, keyboard/search/themes, timeout recovery, state persistence, protected APIs, backup/import, reviews, runner isolation and restart recovery. Its intentional blocked cross-origin probe is expected; there are no unexpected browser errors or external requests.

Observed laboratory reveal times were **73–148 ms**. Guided mechanism execution/checks took about **5.1–6.5 s**; successful offline library checks took **13.0–15.0 s**, the independent check **15.2 s**, and the four 28-setting sklearn verification batches **12.6–16.5 s** each. These are local end-to-end observations, including the existing Python runtime overhead, not benchmark guarantees. No new runtime or dependency was added.

One verification iteration generated oversized temporary test drafts and encountered the existing 100,000-character draft limit. The browser test was split into bounded batches and now waits for a successful save readback before each batch. The persistence limit and implementation were preserved; ordinary authored lesson programs are much smaller. This test-harness correction is not a learner-data repair or re-baseline.

The isolated Random Forests regression copy initially compared the new displayed vote with settings that had not finished saving. Its copied reveal helper now waits until saved settings match the displayed controls before running the original numerical assertions. The original regression source, production lesson and numerical expectations remain unchanged; the first-attempt log is preserved.

## Learner-data precondition and history

Before baseline capture, ports 4310/4311 were inactive. All three real learner files then permitted exclusive read-only access. During baseline hashing, the database, WAL and SHM were held simultaneously with FileShare.None and FileAccess.Read; no SQLite connection was opened. This established that the real app did not hold the learner files open when the Lesson 09 baseline was taken. The user was asked to keep the real app closed during verification.

The original Lesson 09 baseline was captured before curriculum changes and is retained unchanged. Every test server receives an explicit temporary LEARNING_DATA_DIR and verifies its own server PID. Real learner files are never test inputs, deleted, restored or checkpointed. Hash verification uses raw file reads only.

The historical records remain intact: the earlier unexplained SHM observation, the disposable SQLite fixture showing possible SHM-only reader behavior, and the Lesson 08 WAL/SHM exception during user-confirmed concurrent app use. No historical process attribution is invented. Current hashes need only be compared with this exact inactive-app Lesson 09 baseline; old differences are not erased or reclassified.

The scope verifier protects **154 files**, including all **129 prior experiences**, model-specific files for Lessons 01–08 and their closeout records. Prior manifest/chapter entries and existing model/evidence operations are also compared with the captured source.

At final closeout, after every browser regression and the desktop suite, **learning.sqlite, learning.sqlite-wal and learning.sqlite-shm all match their exact original Lesson 09 baseline hashes**. All 154 protected files, prior metadata/chapter entries and existing evidence operations also pass preservation checks. No learner-data exception is required for this run.

## Screenshots and evidence

- [Algorithm Primer](../outputs/ridge-quality/browser/algorithm-primer.png), [ordinary coefficient instability](../outputs/ridge-quality/browser/ordinary-instability.png)
- [Coefficient paths](../outputs/ridge-quality/browser/coefficient-paths.png), [objective components](../outputs/ridge-quality/browser/objective-components.png), [selected contributions](../outputs/ridge-quality/browser/selected-contributions.png)
- [Nearby-sample stability](../outputs/ridge-quality/browser/nearby-sample-stability.png), [equivalent-unit scaling](../outputs/ridge-quality/browser/equivalent-units-scaling.png), [underfitting](../outputs/ridge-quality/browser/underfitting.png)
- [Independent case](../outputs/ridge-quality/browser/07-independent-1600-light.png), [retrieval](../outputs/ridge-quality/browser/08-retrieve-1600-dark.png)
- [Unit results](../outputs/ridge-quality/unit-results.txt), [canonical validation](../outputs/ridge-quality/validation-results.txt)
- [Ridge browser results](../outputs/ridge-quality/browser/results.json), [offline sklearn agreement](../outputs/ridge-quality/browser/sklearn-agreement-0.txt)
- [Desktop 12-check results](../outputs/ridge-quality/desktop-regression/browser-results.json)
- [Final regression and preservation summary](../outputs/ridge-quality/final-regression-summary.json)
- [Inactive-app proof](../outputs/ridge-quality/inactive-baseline-check.json), [original baseline](../outputs/ridge-quality/baseline.json), [scope verification](../outputs/ridge-quality/scope-verification.json)

## Remaining limitations

Fixed synthetic three-feature, full-rank regression cases, including sample-specific disturbances; no arbitrary data import or universal stability guarantee. The small teaching solver is a bounded educational implementation, not a replacement for a professional solver. Paths connect seven tested settings, not every possible alpha. Coefficients are not causal effects. Development rows are reused and are not a final test. Written reasoning is self-reviewed; browser tests do not establish human understanding or multi-day retention. Keyboard/layout checks are not formal screen-reader certification.

## Required confirmations

1. Ridge Regression is canonical Lesson 09.
2. Lessons 01–08 remain unchanged.
3. Ridge has its own coefficient-shrinkage/regularization environment.
4. Prediction error plus coefficient penalty is taught before the API; mechanism checks gate the bridge.
5. Alpha changes actual fitted coefficients.
6. Feature scaling is demonstrated through equivalent-unit refits.
7. Correlated-feature instability and Ridge stabilization are demonstrated numerically.
8. Ridge is not misrepresented as sparse feature selection.
9. Guided work remains practice under unchanged evidence semantics.
10. Independent work changes correlation, scale, noise and useful strength and requires new reasoning.
11. No Lasso or other algorithm was implemented.
12. Learner-data verification uses the exact baseline captured while exclusive read access established that the real app was inactive; all three learner files remain unchanged at closeout.
13. No unrelated curriculum expansion occurred. Work stops after Ridge; Lesson 10 awaits personal inspection and approval.
