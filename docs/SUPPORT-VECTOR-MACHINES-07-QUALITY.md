# Support Vector Machines — Lesson 07 quality report

12 October 2026. Canonical experience: `sm-svm-investigation`, Supervised Models → **07 Support Vector Machines**. Only SVM was implemented. Stop here: Lesson 08 requires personal inspection and approval.

## Eight-stage learning flow

| Stage | Experience |
| --- | --- |
| Question | Three lines classify the same eight training observations correctly. Predict which leaves more room, then reveal nearest perpendicular distances, signed sides and highlighted nearest observations. |
| Mechanism | Name boundary, margin and support vector through the Algorithm Primer. Compare controlled distant/support point moves, then connect features → signed score → side → class. Distance mathematics and optimization are disclosed progressively. |
| Experiment | Margin Laboratory: clean separator first, unusual training point second, tolerance before C. Predict/change/observe/explain across four C values, raw/training-scaled geometry, optional noise and point movement. Pin two runs and inspect history. |
| Diagnose | Compare a high-C fit that narrows the band and harms held-aside predictions without improving classification error, then very small C that discards useful class structure. Label provenance remains a question, not an automatic deletion rule. |
| Code | Implement dot-product score, sign-based class, signed-label functional margin, violation predicate and hinge loss. No quadratic-programming, SMO or production optimizer assignment. |
| Library | Run real offline SVC(kernel="linear") with training-only preprocessing. Inspect coef_, intercept_, support_vectors_, support_, decision_function and predict; reconstruct scores and check the dual-coefficient weight identity. |
| Independent | New oblique geometry, vibration units 40 times the base coordinate, compact second feature, and a differently located unusual point. Plan, identify likely supports, include the unusual point, compare at least two C settings and raw/scaled fits, inspect violations/development errors, implement the forward mechanism and justify the choice. No best setting is disclosed. |
| Retrieve | Ten changed-context questions cover wider margins, support influence, score signs, C, outlier sensitivity, underfitting, units, hinge reasoning and nonlinear kernels. Existing delay and assistance rules remain in force. |

The primer follows the concrete question, not a vocabulary wall. Practical strengths and limits include moderate-sized datasets, useful margins, nonlinear kernels, influential observations, scaling, training expense, tuning and interpretation. A decision score is explicitly distinguished from Logistic Regression probability. Probability calibration is not enabled or taught as the core output.

## Margin Laboratory and numerical accuracy

The main cases contain eight original training rows, six held-aside rows and an optional ninth unusual training observation. Signed labels are −1/+1. Equal units on both plot axes preserve perpendicular geometry. Solid line: score zero. Dashed lines: scores −1/+1. Gold rings: positive dual support coefficients. Underlines: training margin violations. Hollow symbols: held-aside observations. Selected points have a perpendicular distance segment and linked numerical trace. A row selector and table support keyboard use.

Candidate boundaries have nearest distances 0.15, 1 and approximately 0.789; full empty widths are twice those distances. All eight signs match their labels. Opposite observations at (−1,0) and (1,0) bound the possible full hard margin by 2, achieved by the centered line. Candidate nearest-point markers are labeled separately from fitted support coefficients.

The controlled movement demonstration holds feature units and plot limits fixed. Moving distant r0 from −3 to −2.6 leaves w=[1,0], b=0 unchanged. Moving support r2 from −1 to −0.4 shifts the boundary from x=0 to x=0.3 and narrows the full width from 2 to 1.4. In the main experiment, refitting a scaler can also transmit a distant point's effect; that distinction is stated.

The bounded deterministic teaching solver minimizes the binary linear soft-margin hinge objective through dual pair updates, with an unregularized offset. Training rows alone fit the transform and model. It is an internal teaching implementation, not an assignment or a replacement for sklearn. Unit checks cover dual feasibility, convergence and primal-dual gaps across **96** offered combinations: 2 datasets × 2 scale choices × 2 noise choices × 4 C values × 3 movements. The earlier progress count of 192 was a reporting arithmetic error; three 32-case offline runtime batches establish 96 comparisons. Maximum observed teaching/sklearn decision-score difference was **0.004265**, below the cross-check tolerance of 0.02 with sklearn's normal 0.001 convergence tolerance. Exact support choices in degenerate solutions are not promised.

The clean default uses C=100 and has an empty separating buffer. In the noisy scaled guided case, C=1 yields training/held-aside error 0/0 and full margin about 1.293; C=100 yields 0/0.167 and margin about 0.657. C=0.001 yields training/held-aside error about 0.444/0.5 despite a huge nominal band. A soft band need not be empty; width alone is not quality. C=0.3 supplies a more tolerant intermediate comparison.

Functional margin is y×score; a margin violation means that value is below 1. Hinge is max(0,1−y×score). Correct but close observations can have positive hinge loss. Distance is score/‖w‖; full fitted margin width is 2/‖w‖. Teaching ties at zero map to +1; library sign comparisons exclude exact numerical ties and use sklearn's own predict output.

## Scaling and optional kernels

The guided second feature uses a scale factor of 20, while the independent first feature uses 40. The scaling disclosure fits raw and standardized models to identical training rows/settings, shows both actual boundaries and metrics, and prints training means and standard deviations. Held-aside changes cannot affect either fitted statistics or parameters. Raw and standardized widths are labeled as different coordinate units; they are not ranked directly by magnitude.

Optional depth shows a fixed real offline sklearn linear/RBF comparison on 16 observations: an offset inner cluster surrounded by an outer ring. Both use C=1, RBF gamma=1. Linear training error is 0.3125; RBF training error is 0. These are **training-only demonstration results**, not a validation claim or recommendation. Region colors are actual predictions on a 41×41 grid; the border is an approximate grid contour. No kernel tuning curriculum, polynomial kernels, multiclass theory or probability calibration was added.

The fixture is generated by `tests/svm-kernel-build.mjs` through the existing offline browser runner. The first perfectly symmetric fixture produced near-zero linear scores and visually noisy numerical tie regions; visual inspection caught this, and the final fixture offsets the inner cluster so the linear comparison has a meaningful boundary. The final screenshot and generated fixture agree.

## Coding, evidence and architecture

The guided task checks signed arithmetic, correct-side violations, zero hinge beyond the margin, wrong-side penalties, input preservation, shape errors and signed-label validation. The library fits only training rows, uses StandardScaler when selected and SVC(kernel="linear"), leaves probability disabled, and verifies all requested fitted attributes against actual calculations. Deliberately leaking held-aside rows is rejected. Independent code reconstructs held-aside scores through the learner's forward functions and calculates margins/hinge values.

Independent deterministic criteria require two or more C choices, both scale choices, the unusual point included, held-aside error at most 1/3, correct reasoning/diagnosis choices and a separate executable implementation check. Support-vector identification and prose justification are explicitly self-reviewed. Interaction alone does not establish independent competence. Guided checks remain practice; Demonstrated/Retained, assistance provenance and delayed retrieval rules are unchanged.

Added SVM model, lesson renderer, optional kernel fixture, canonical experience, authoring script and focused tests/verifier. Shared changes are SVM-only dispatch/default/validation branches, two prediction-gated reveal bindings, the SVM task adequacy branch, scoped styles and static-asset registration. The manifest/chapter and generated catalogue/search projections contain one new lesson. README, supervised outcome text and two sidebar-count test expectations were updated. There is no parallel routing, new persistence engine, editor change, mastery system or runtime dependency.

## Verification and browser findings

- **196/196 unit tests pass**, including ten SVM tests.
- **128 canonical lessons validate**, including schema and generated catalogue/search checks.
- **All eight SVM stages plus Current Path pass** in the full browser flow. Wrong starters and leakage are rejected; Run stays exploratory, guided Check stays practice; independent checks and retrieval preserve assistance/delay semantics.
- **96 teaching/libsvm configurations agree** in three bounded batches using the real offline sklearn runtime.
- **All six prior-model browser regressions pass**: Linear Regression, Decision Trees, Logistic Regression, kNN, Random Forests and Gradient Boosting.
- **Established desktop regression: 12/12 pass**, including all original Python/NumPy exercises/examples, timeout handling, hints/search/themes, persistence/restart, protected APIs, invalid import rejection, backup/import, reviews and runner isolation.
- Final SVM visual suite passes 1366×768 and 1600×900 in light/dark themes, including raw/high C, wide-band underfitting, scaling, movement, diagnosis, independent and retrieval views. No horizontal page overflow. Screenshots were visually inspected.
- Final SVM suites report no browser errors, failed requests or external requests. The desktop suite's deliberately prohibited cross-origin runner request is an expected CSP rejection.

Test iteration history is retained honestly: sandbox localhost access initially failed with EACCES, so browser processes ran with loopback access and disposable data. An extra numerical test initially exceeded code-size/runtime limits; it was compacted and batched without raising engine limits. An early ring assertion included the additional movement plots and was narrowed to the saved-model plot. A theme variable mismatch and inconsistent movement plot limits were repaired within SVM styling/rendering. Logistic Regression's first run used a server started before the new optional asset was registered and received a 404; a fresh-server full rerun passed. The aggregate first-attempt log retains that failure; the separate final summary links the successful rerun. No prior lesson was modified to make its test pass.

## Runtime and performance

No Python/sklearn packages were downloaded or added. The existing bundled Pyodide/scikit-learn runtime and runner were reused. In the successful full flow, model reveals took **82–211 ms**, mechanism Run/Check about **5.7–5.9 seconds**, successful library checks **26.0–33.7 seconds**, and the independent successful check **22.8 seconds**. Numerical batches took **31.6–35.3 seconds** each. These are local wall-clock observations with other regressions running, not universal benchmarks. Existing 20-second ordinary / 60-second sklearn allowances remain unchanged. The small reference kernel grid is precomputed, so viewing it starts no Python runtime.

## Learner-data history and preservation

The repository contained extensive pre-existing uncommitted work. No reset, cleanup, commit or replacement was performed. The older Phase 7 handoff's E: installation path is historical; the current installation is <repo-root>. README's earlier Lesson 07 authorization restriction is superseded by this explicit request; Lesson 08 remains unauthorized.

Real learner files were only read for byte hashes. No SQLite connection, checkpoint, restore or deletion was made against them. All test servers override LEARNING_DATA_DIR with isolated disposable directories, and browser cleanup verifies the temporary-path boundary.

This run's baseline was captured before lesson edits at 2026-10-12T03:55:58.983Z (08:55:58 Pakistan time). The main database matched Lesson 06's closeout, but **WAL and SHM already differed at this run's start**. That intervening activity is unattributed. The Lesson 05 SHM exception and Lesson 06 disposable reader fixture remain preserved; the fixture establishes that SHM-only reader changes are possible, not which historical process caused them. No historical record was overwritten to declare success.

| File | Lesson 07 starting SHA-256 | Final status |
| --- | --- | --- |
| learning.sqlite | `b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972` | Unchanged |
| learning.sqlite-wal | `4065232c9cc365db93551eccdef3db440e15eb4275dd56ae72b6b14b8f66e390` | Unchanged |
| learning.sqlite-shm | `6ceb3e8331c22214b0d09e1ba9ded9ff85fff20a3fffc196909b9022858a629b` | Unchanged |

The final verifier confirms **145 protected files**, including **all 127 prior experiences and all model-specific modules for Lessons 01–06**, remain byte-for-byte unchanged. Prior manifest/chapter entries and existing model/evidence operations are preserved. All three learner-file hashes match this run's original baseline. See [scope verification](../outputs/svm-quality/scope-verification.json), [baseline](../outputs/svm-quality/baseline.json) and [historical comparison](../outputs/svm-quality/historical-data-comparison.json).

## Screenshots and evidence

- [Margin Laboratory](../outputs/svm-quality/final-visuals/margin-laboratory.png)
- [Question / candidate boundaries](../outputs/svm-quality/final-visuals/candidate-boundaries.png)
- [Algorithm Primer](../outputs/svm-quality/browser/algorithm-primer.png)
- [Support-vector movement](../outputs/svm-quality/final-visuals/support-vector-movement.png)
- [Raw versus training-scaled geometry](../outputs/svm-quality/final-visuals/scaling.png)
- [Selected score and hinge reasoning](../outputs/svm-quality/final-visuals/score-hinge.png)
- [Optional fitted linear/RBF comparison](../outputs/svm-quality/final-visuals/kernel.png)
- [Independent changed case](../outputs/svm-quality/final-visuals/independent-1600-light.png)
- [Code](../outputs/svm-quality/browser/05-code-1366-light.png), [library](../outputs/svm-quality/browser/06-library-1600-light.png), [retrieval](../outputs/svm-quality/final-visuals/retrieval-1600-dark.png)
- [Full browser results](../outputs/svm-quality/browser/results.json), [final visuals](../outputs/svm-quality/final-visuals/results.json), [unit results](../outputs/svm-quality/unit-results.txt), [validation](../outputs/svm-quality/validation-results.txt), [all regression summary](../outputs/svm-quality/final-regression-summary.json), [desktop checks](../outputs/svm-quality/desktop-regression/browser-results.json).

## Remaining limitations

Fixed small synthetic two-feature binary cases; no arbitrary dataset import, multiclass curriculum or optimizer assignment. The teaching solver is bounded and numerically approximate. Raw-unit plots intentionally compress the small-scale feature under equal-axis geometry. Repeated held-aside comparisons are development use, not unbiased final evaluation. Kernel depth is a frozen fitted illustration with a sampled boundary, not a tuning lab. Written justifications and support predictions are self-reviewed, not machine-understood. Keyboard/browser checks do not constitute formal screen-reader certification. No novice-learning study or multi-day retention study was performed. Historical WAL/SHM process attribution remains unavailable.

## Required confirmations

1. SVM is canonical Lesson 07.
2. Lessons 01–06 remain unchanged.
3. SVM has its own boundary/margin/support-vector environment.
4. Margin reasoning precedes the library API; mechanism checks gate the bridge.
5. Hard-margin intuition comes before soft-margin C.
6. Feature scaling is demonstrated with actual fitted boundaries and metrics.
7. Linear SVM is core; the fitted RBF illustration remains optional and secondary.
8. Guided work remains practice under unchanged evidence semantics.
9. Independent work changes geometry, scale and outlier tradeoff.
10. No other algorithm was implemented.
11. Learner-data isolation and safety remain intact; all three files are unchanged during this run.
12. No unrelated curriculum expansion occurred. Work stops after SVM; Lesson 08 awaits personal approval.
