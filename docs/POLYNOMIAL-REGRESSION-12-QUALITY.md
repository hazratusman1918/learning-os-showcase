# Polynomial Regression — Lesson 12 quality record

Canonical Lesson 12 is implemented and functional verification passed: 255 unit tests, 936 polynomial/sklearn configurations, all eight lesson stages, all eleven prior-model regressions and the established 12-check desktop suite. All three learner files match the original Lesson 12 inactive-app baseline. Historical Lesson 11 results are context, not evidence for this run. Stop after Lesson 12 for learner inspection.

## Canonical integration and files

Canonical route: `/#lesson/sm-polynomial-investigation`, **Supervised Models → 12 Polynomial Regression**. The inspected catalogue had 132 experiences; one addition produces 133. No Lesson 13 is implemented.

New production files: `public/polynomial-model.mjs`, `public/polynomial-lesson.mjs`, `scripts/author-polynomial.mjs`, `content/experiences/sm-polynomial-investigation.json`. New verification files: `tests/polynomial-quality.test.mjs`, `tests/polynomial-quality-browser.mjs`, `scripts/verify-polynomial-quality-scope.mjs`, this report, and `outputs/polynomial-quality/` evidence.

Shared changes are scoped dispatch/hooks in `public/investigation-model.mjs` and `public/investigation-ui.mjs`, two static module registrations in `server.mjs`, scoped `public/lesson.css` rules, manifest/chapter registration, generated `lessons.json`, `catalogue.json` and `search-index.json`, README and two explicit Supervised Models chapter/count assertions in `tests/sidebar.test.mjs`. Prior model source files, competency engine, persistence engine and bundled Python runtime are not edited.

## Eight-stage walkthrough

1. **Question:** synthetic machine-quality observations, an actual fitted degree-1 line and residual plot precede a collapsible Algorithm Primer. Learners predict a shape; the primer connects engineered columns to Linear Regression Lesson 01.
2. **Mechanism:** raw x, x² and x³ are expanded in a numerical table. A prediction gate reveals `3+4×2−1×4=7` and a product contribution of 12. Degree, linear-in-coefficients reasoning, nested least-squares training SSE and the distinction between squares and interactions are explicit.
3. **Experiment:** the Curve & Interaction Laboratory connects original inputs, training-standardized coordinates, generated powers, fitted coefficients, contributions and predictions. Actual curves, distinct train/development markers, residuals, metrics, two pinned overlays, pending/reveal, selected rows and eight-run history reuse established persistence. Collapsed panels progressively introduce residuals, shaded outside-range estimates and a conditional two-input prediction grid.
4. **Diagnose:** eight investigations cover missing curvature, fitting noise, generalization gaps, extrapolation, raw-power instability, interactions, selection leakage and confusing training fit with useful predictions. Computed examples support the questions; explanations appear after a diagnostic attempt.
5. **Code:** ordered exercises implement scalar and batch expansion, predictions with a separate intercept, MSE, degree-2 two-input features, interactions and a comparison of real fitted predictions. NumPy `lstsq` supplies the diagnostic fits; learners do not implement a production solver. Checks cover powers, ordering, dimensions, nonmutation, invalid degree, incompatible vectors and intercept translation.
6. **Library:** the bundled sklearn 1.6.1 pipeline scales original inputs using training rows, expands powers without a bias column, and fits LinearRegression with a separate intercept. It exposes fit, transform, fit_transform, names, powers, interaction_only and predict. Optional Ridge uses SVD and penalizes expanded powers of the standardized original inputs. No second scaling after expansion is implied.
7. **Independent:** irrigation demand changes feature meanings, units, correlation, interaction, noise and observations. A plan is required before preparing a fit. Learners compare degrees 1, 2 and 3 on identical sample/noise settings, interpret residuals and rainfall interactions, address outside-range conditions and implement changed raw-unit feature calculations. A selection within 25% of the best recorded comparable development MSE is accepted; no degree is announced as the required answer. Numerical work is checked separately from self-reviewed prose.
8. **Retrieval:** fourteen changed-context questions cover representation, powers, degree, coefficient linearity, squares, interactions, residuals, under/overfitting, training/development separation, extrapolation, conditioning, pipelines/leakage and unsuitable use cases. Existing assistance provenance and delayed-retention rules remain authoritative.

Guided checks remain practice. Automated verification establishes program behavior, not human comprehension or genuine delayed retention. Written-answer presence gates do not certify understanding.

## Feature and numerical conventions

One input uses powers 1 through degree 6. Two inputs use total-degree ordering compatible with sklearn: degree 2 is `[x1, x2, x1², x1*x2, x2²]`. Two-input degree is bounded at 3; degree 3 requires at least 16 training observations. Additive mode omits cross terms. The constant is excluded from generated features and fitted once as an intercept.

Training-only population means and standard deviations transform original inputs **before** expansion. Householder QR solves a rectangular system directly. Optional Ridge augments the matrix with square-root-alpha diagonal rows for non-intercept columns. Normal equations are not used. Training SSE is nonincreasing only when comparing nested, unregularized, properly solved models on identical data.

Float64 computations reject nonfinite values, deficient rank, insufficient observations and an infinity-norm condition estimate of R above 1e8. The authored grid has 936 finite configurations; maximum observed bound is **148.39923343040357**. Rank-deficient systems are rejected rather than silently selecting a nonunique coefficient vector. Professional comparisons use absolute prediction/coefficient/intercept tolerance 1e-7, with coefficient relative tolerance 1e-8.

The 936 configurations span two domains, one/two inputs, every allowed degree/sample pairing, noise multipliers 0/1/2, alpha 0/.1/10 and additive/interaction choices. Some flags are intentionally equivalent in one-input cases. Dataset generation, splits and sample-specific noise are deterministic and inspectable. Development features and targets never fit means, scales or coefficients.

## Computed curves, samples, residuals and extrapolation

Manufacturing, eight training rows, noise multiplier 1, no regularization:

| Degree | Training MSE | Development MSE | Speed 110 estimate, unverified |
|---|---:|---:|---:|
| 1 | 83.609033 | 54.594157 | 84.464923 |
| 2 | 3.181575 | 3.121218 | -1.154161 |
| 6 | 0.415791 | 5.525713 | -514.737239 |

Degree 1 leaves systematic curved residuals. Degree 2 captures useful curvature. With eight noisy observations, degree 6 reduces training error but increases development error. This is an authored counterexample to choosing only by training fit. It is not a universal rule: at 16 training rows degree 2 has development MSE 3.223105 and degree 6 has 3.162860.

Changing sample size changes training locations and sample-specific noise; development locations remain fixed. Changing noise multiplier changes both splits. The UI tells learners to hold observations and fitting conventions fixed when attributing differences to degree.

The training speed range is 20–80. Outside-range shading and numerical predictions are explicitly labeled unverified. Diverging curves and physically implausible values illustrate missing evidence; no synthetic-generator curve is displayed as verified outside-range truth. Residual patterns can have causes besides missing polynomial features.

## Interactions and changed-case evidence

Degree-2 manufacturing with 16 training observations: additive powers have development MSE **23.313863**; adding the cross term gives **3.225923**. The analogous irrigation comparison is **15.524602 → 0.959779**. Numeric surface grids and contribution tables show fitted conditional predictions; controls vary each original input separately. A product term changes the effect of one feature with the other, unlike an added independent term.

The independent domain uses temperatures near 13–37 and rainfall on a different scale from manufacturing cooling. Its development MSEs at 16 rows and noise 1 are approximately **27.560, 0.960, 1.844** for degrees 1, 2, 3. These numbers support the validation fixture; the lesson does not announce a preferred degree before investigation. Repeated development-based selection is explicitly distinguished from a fresh final test.

## Verification evidence

- Final full unit run: **255/255 passed**, including 14 new polynomial tests. The additional check verifies least-squares residual orthogonality and Ridge stationarity with an unpenalized intercept. The resumed run also passed 255/255; see [resumed unit results](../outputs/polynomial-quality/resumed-unit-closeout.txt).
- Canonical validation: **133** experiences with catalogue consistency after regeneration.
- Runtime integrity: **73 bundled files verified**. No external downloads or replacement runtime.
- Professional comparison: **936/936** configurations across 84 successful batches; largest prediction difference **3.055333763768431e-13**, below 1e-7. Twelve additional extrapolation fits agree with the same bundled runtime. The complete eight-stage flow passed again after both visual fixes, including exact probe prediction checks, incomplete-code and leakage rejection, independent computations, negative retrieval and saved-state behavior.
- Additional sidebar checks passed at 1366×768 and 1600×900, dark/light, without horizontal page overflow. Keyboard focus, shape-prediction reload, selected-row reconciliation after sample reduction and the independent pre-training strategy gate passed. See `outputs/polynomial-quality/visual/results.json`.

Local teaching-fit performance across 936 computations: median **0.1944 ms**, p95 **0.9053 ms**, maximum **5.4728 ms**. These are observations on this machine, not performance guarantees. Recorded resumed Python runs/checks ranged **3855–17863 ms**; Reveal plus save ranged **85–112 ms**. These timings include cold scientific imports and deliberate negative checks; they do not describe every first-run batch.

Supplemental checks passed diagnostic-feedback gating, actual editor keyboard input and reload, and 12 additional sklearn extrapolation-fit comparisons (without claiming outside-range truth). See outputs/polynomial-quality/supplemental/results.json.

Screenshots and machine-readable evidence live in `outputs/polynomial-quality/browser/` and `outputs/polynomial-quality/visual/`. Numeric source results are in `numerical-results.json`. Final screenshots were visually inspected, including the sidebar at both desktop sizes, expanded feature contributions, the corrected input probe and visibly shaded extrapolation. The first finite-value browser checks missed the two UI defects documented below; targeted corrected checks now cover those behaviors.


## Prior-model and desktop closeout

All eleven prior-model browser regressions passed in this Lesson 12 run: Linear Regression, Decision Trees, Logistic Regression, k-Nearest Neighbors, Random Forests, Gradient Boosting, Support Vector Machines, Naive Bayes, Ridge, Lasso and Elastic Net. The **12/12 desktop checks** passed, including core Python/NumPy execution, deliberate invalid programs, keyboard/theme controls, search, notes, persistence, backup/import, review scheduling and runner isolation. The explicit adversarial runner fetch is expected to trigger CSP; no unexpected browser errors or external requests were reported.

The usage-limit interruption occurred after Lesson 12's corrected flow and ten prior regressions passed. Elastic Net had completed its 560 professional comparisons but not its final browser steps. On continuation, process/port inspection found those test processes stopped. The interrupted log was preserved; Elastic Net's full stage flow was repeated with its completed numerical sweep retained, then the desktop suite ran. The resumed full unit suite again passed **255/255**, and canonical validation confirmed **133 lessons**. No new baseline was created.

Evidence: [combined verification](../outputs/polynomial-quality/final-verification-summary.json), [936-case agreement audit](../outputs/polynomial-quality/numerical-agreement-summary.json), [final Lesson 12 flow](../outputs/polynomial-quality/browser-final-flow.txt), [resumed units](../outputs/polynomial-quality/resumed-unit-closeout.txt), [canonical validation](../outputs/polynomial-quality/resumed-validation.txt), [desktop results](../outputs/polynomial-quality/desktop-regression/browser-results.json), [interruption record](../outputs/polynomial-quality/limit-interruption-resumption.json). Each harness used an isolated temporary learner directory; the desktop persistence test restarted only against its own temporary fixture.

Selected screenshots: [curve with sidebar](../outputs/polynomial-quality/visual/sidebar-curve-1366-light.png), [feature inspector](../outputs/polynomial-quality/visual/feature-inspector.png), [shaded extrapolation](../outputs/polynomial-quality/visual/extrapolation-open.png), [corrected interaction probe](../outputs/polynomial-quality/visual/interaction-sidebar.png), [independent irrigation case](../outputs/polynomial-quality/visual/sidebar-independent-1600-light.png).

## First attempts and corrections

The first canonical generated-file check detected a stale search index after a changed coding assertion. The first full unit run likewise failed catalogue equality on that stale generated artifact. The index was regenerated; the full suite passed 254/254. Logs remain in `validation-first.txt` and `unit-first.txt`; assertions were not weakened.

Implementation review consolidated initially duplicated static route allowlist lines into two entries in the existing list, restored the Elastic Net library-panel stage condition after dispatch insertion, aligned the documented two-input degree-3 minimum sample policy, persisted the initial shape response and reconciled selected rows after sample reduction. No prior lesson source was changed. An attempted nonexistent `check-supervised.mjs` command failed; the actual `check-vendor.mjs` workflow verified all 73 files. This command error is not represented as a runtime failure or successful check.

During review, a future independent-stage harness click was found to target a button inside a collapsed panel. The owned Lesson 12 test harness and its isolated server were stopped after **360 successful comparisons**. The harness now opens the panel explicitly and deduplicates repeated datasets, allowing batches of 24 instead of 6 under the unchanged payload guard. The resumed run repeats the eight-stage flow and starts professional comparisons at offset 360. Earlier successful files and browser-first.txt remain preserved; no tolerance or behavioral assertion was weakened. See harness-resume.json.

Visual inspection found two defects not caught by the initial finite-value assertions: Reveal redrew the extrapolation panel closed, and numeric probe steps were anchored to fractional lower bounds, rejecting ordinary values such as 55. Revealed panels now remain open and probes accept any finite in-range value. Browser checks now assert the two visible shaded regions, saved probe coordinates and the exact expected fitted prediction. Original collapsed/unchanged screenshots are retained as extrapolation-first-collapsed.png and interaction-first-unchanged.png. The final eight-stage flow passed after these corrections without redoing the already verified 936 numerical configurations.

## Source and learner-data preservation

The pre-change source baseline records 177 protected files, all 132 prior experience sources, prior model code/tests/quality records and the original Lesson 11 baseline/comparison evidence. Final strict comparison passes: **177/177 protected files unchanged**. All prior manifest entries, chapters, module metadata outside the declared outcome edit and project structures also match the baseline.

The new **Lesson 12 inactive-app baseline** was captured at **2026-10-15T08:17:37.0342123Z**. Elevated Windows process/port inspection found no listening Node ports, including 4310/4311. Four existing `node ./server.mjs` processes had ambiguous project paths; the user explicitly confirmed the Learning OS was closed and would remain closed. All three real learner files were held simultaneously with FileMode.Open, FileAccess.Read, FileShare.None while hashing. No SQLite connection was opened.

Baseline evidence is preserved separately in `inactive-baseline-check.json` and `original-inactive-baseline-copy.json`. It is not a replacement for Lesson 11's baseline. Every browser server uses its own temporary LEARNING_DATA_DIR. No real learner file is deleted, overwritten, restored, checkpointed or repaired.

| Real learner file | Original Lesson 12 SHA-256 |
|---|---|
| learning.sqlite | b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972 |
| learning.sqlite-wal | d38b7bf5b530968624b0ebc1d088b60636e1bd4c777269216e8db8821df95aec |
| learning.sqlite-shm | a9d6918d2a87ee7067019097ff85135d3f71d4f2a8daca0ae890aad955f0c18b |

Closeout exclusive-read timestamp: **2026-10-15T13:23:51.3138729Z**. Real-app ports 4310/4311 were inactive. All three files were held simultaneously with exclusive read-only handles and hashed without opening SQLite. All three hashes match the original Lesson 12 baseline exactly. See [strict comparison](../outputs/polynomial-quality/scope-verification.json), [closeout proof](../outputs/polynomial-quality/inactive-final-check.json), [original baseline](../outputs/polynomial-quality/inactive-baseline-check.json) and [separate original evidence copy](../outputs/polynomial-quality/original-inactive-baseline-copy.json).

| File | Closeout SHA-256 | Original-baseline result |
|---|---|---|
| learning.sqlite | b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972 | MATCH |
| learning.sqlite-wal | d38b7bf5b530968624b0ebc1d088b60636e1bd4c777269216e8db8821df95aec | MATCH |
| learning.sqlite-shm | a9d6918d2a87ee7067019097ff85135d3f71d4f2a8daca0ae890aad955f0c18b | MATCH |

### Historical Lesson 11 exception — unchanged

Lesson 11's main database matched its original baseline; WAL and SHM did not. The user confirmed real application use during an interruption. Exact writer attribution was not established. No learner file was repaired, overwritten or re-baselined. This Lesson 12 baseline does **not** correct Lesson 11's failed preservation comparison. Original Lesson 11 documentation and evidence remain protected.

## Limitations and boundary

Small synthetic finite cases, bounded degrees and a conservative rejection policy; no arbitrary data import or universal model-selection guarantee. The numeric prediction grid is an accessible surface representation, not a draggable 3D renderer. Two-input curve plots are conditional slices at the training mean of the second input; scatter observations have different second-input values, as the caption states. Development data is reused for selection. Written reasoning remains self-reviewed; automated checks cannot certify learning or elapsed retention. Desktop verification is not formal screen-reader certification.

Polynomial Regression is canonical Lesson 12. Lessons 01–11 and their source files remain preserved. The distinct laboratory uses real fitted models and correctly ordered powers/interactions; bundled professional predictions agree. Guided work remains practice, the changed irrigation case tests transfer, and existing competency, assistance, delayed-retention and persistence rules remain authoritative. All learner-data files match the original Lesson 12 baseline. No unrelated algorithms were implemented. **Stop after Lesson 12; learner-side inspection is next.**
