# Elastic Net Regression — Lesson 11 quality closeout

Canonical **Supervised Models → 11 Elastic Net Regression** is implemented and its functional verification passed. **The original-baseline learner-data gate failed at resumed closeout: WAL/SHM changed during an interruption in which the user confirmed real-app use; the main database is unchanged.** No clean learner-data preservation claim is made. Work stops here; Lesson 12 remains unauthorized. Historical Lessons 09/10 results were treated as context, not current evidence.

## Route and implementation scope

- Lesson ID: `sm-elastic-investigation`; route: `/#lesson/sm-elastic-investigation`.
- Chapter: `supervised-elastic-net`, immediately after Lasso; prerequisites are Ridge, Lasso and preprocessing.
- Exactly one experience added: **131 → 132** canonical lessons, and **10 → 11** Supervised Models chapters. Existing chapter order, lesson metadata and projects pass baseline comparison.
- New production files: `public/elastic-model.mjs`, `public/elastic-lesson.mjs`, `scripts/author-elastic.mjs`, `content/experiences/sm-elastic-investigation.json`.
- New verification/documentation: `tests/elastic-quality.test.mjs`, `tests/elastic-quality-browser.mjs`, `scripts/verify-elastic-quality-scope.mjs`, this report, and the dedicated evidence directory.
- Minimal shared changes: imports/dispatch and Lesson 11 hooks in `public/investigation-model.mjs` and `public/investigation-ui.mjs`; scoped `.elastic-canonical` styling in `public/lesson.css`; two static module entries in `server.mjs`; manifest/chapter/module outcome, generated `lessons.json`, `catalogue.json`, `search-index.json`; README and the two justified chapter/count assertions in `tests/sidebar.test.mjs`.
- No changes to prior lesson sources, protected assessments, competency semantics, editor/workshop engines, persistence/recovery, Current Path implementation or Python runtime. Regression adaptations live only in this run's evidence directory.

## Eight-stage walkthrough

1. **Question:** inspect five real synthetic engineering measurements, identify overlapping load sensors, and compare computed OLS/Ridge/Lasso weights and development predictions. The collapsible Algorithm Primer introduces Elastic Net after the problem. It explains suitable numerical linear baselines, possible shared influence, scaling, underfitting and causal limitations.
2. **Mechanism:** predict a manual fixed-vector objective before reveal; inspect half-MSE, L1 and L2 contributions. Change alpha and mixture separately. A worked coordinate shows thresholding followed by an enlarged denominator. Intercept exclusion and endpoint normalization are explicit.
3. **Experiment:** the persistent **Penalty Mixer & Feature Stability Laboratory** includes both controls, effective versus realized penalty values, actual refitted paths in both dimensions, exact-zero/tiny/active survival, training/development MSE, selected-row contribution trace, scaling and nearby-sample comparisons. A collapsed 7×5 development map uses real fits; selecting a cell prepares a change, and Reveal applies it only after a prediction. Two pins, eight-run history and pending settings use existing persistence.
4. **Diagnose:** eight questions cover sample-sensitive pure L1, shared mixed weights, excess/insufficient pressure, units, causal misinterpretation, incomparable weighted objectives, and training-only parameter selection. Computed tables and underfitting predictions support the explanations.
5. **Code:** implement linear prediction, MSE, absolute norm, squared norm, the combined objective, soft threshold and one mixed coordinate update. Tests cover calculations, dimensions, negative strength, ratio bounds, nonmutation, zero features and unpenalized intercept translation. A supplied run remains practice; an unfinished solution fails.
6. **Library:** the existing offline sklearn 1.6.1 runtime uses training-only StandardScaler/Pipeline and deterministic cyclic descent, with explicit warning and gap checks. The bridge is gated by mechanism checks. Mappings cover alpha, ratio, coefficients, intercept, fit/predict, iteration budget, tolerance, iterations and dual gap. Optional cross-validation context is brief.
7. **Independent:** facility water demand has six differently interpreted inputs: area, population, population proxy, utilization, weather and meter noise. Scales, correlation, signal, noise and sample sensitivity change. The contract requires a plan, actual OLS/Ridge/Lasso and two distinct mixed comparisons, raw/scaled fitting, sample B, a converged nonempty useful model, correct changed-case choices, and correct objective/library computations. Development MSE must be below 35% of its intercept-only reference; no preferred pair is disclosed. A defensible endpoint is permitted—mixing is not guaranteed best. Written justification remains explicitly self-reviewed.
8. **Retrieve:** twelve changed-context prompts cover purpose, strengths versus mixture, coordinate mechanics, exact zero, correlated inputs, units, intercept, n×alpha conversion, professional endpoints, convergence and underfitting/model selection. Existing assistance provenance and delayed retention remain unchanged.

Guided checks do not automatically award Demonstrated or Retained status. Unit and browser checks preserve that distinction; automated tests cannot certify a person's understanding or actual multi-day retention.

## Mathematical convention and solver

`SSE/(2n) + alpha*ratio*sum(abs(w)) + alpha*(1-ratio)*sum(w²)/2`.

The intercept is fitted by centering and is never penalized. Scaling uses only the 30 training rows, with population standard deviations; ten development rows assess predictions afterward. Raw and standardized coordinate traces reconstruct the same fitted predictions.

- Effective L1 strength is `a=alpha*ratio`; effective L2 strength is `b=alpha*(1-ratio)`. Realized values are `a*L1` and `b*L2/2`.
- Coordinate quantities are `rho=mean(x_j*remaining_target)` and `z=mean(x_j²)`; the update is `soft_threshold(rho,a)/(z+b)`.
- Alpha zero: direct centered OLS, compared with professional LinearRegression.
- Ratio zero: direct centered solve, compared with professional Ridge at **n×alpha**, not the same numerical Ridge alpha.
- Ratio one: Lasso objective, additionally compared with ElasticNet(l1_ratio=1).
- Interior ratios: bounded deterministic cyclic coordinate descent, maximum 100000 sweeps, normalized KKT tolerance 1e-10. The KKT residual is normalized by max(1, largest centered training feature-target signal). Professional tolerance is 1e-12 with 100000 iterations; warnings are treated as errors for normal fits.
- All **560** authored settings converged. Maximum teaching sweeps: **711**; maximum normalized KKT residual: **9.988431555950122e-11**. A one-sweep budget is deliberately detected as unconverged in both teaching and professional checks.
- For positive ratio, all-zero threshold is `max(abs(mean(centered_X*centered_y)))/ratio`. Across cases, units and ratios it ranges from **4.03955** to **33485.398301**. The path [0, .03, .15, .6, 2, 32, 80000] covers weak, useful, scaled all-zero and converted-raw all-zero regimes. Pure L2 has no general finite sparse threshold.
- Exact solver zeros are shown separately from tiny nonzeros; active means |coefficient| > 1e-8 in fitted coordinates. No coefficients are rounded to manufacture sparsity.
- Strength-path x coordinates are explicitly labeled setting indices mapped to alpha values, not a falsely linear alpha axis. The ratio path uses its actual values. Lines connect tested fits only. Individual weights and identities can be nonmonotonic.

## Computed correlated-feature results

Guided standardized fits at alpha=.6; unchanged feature rows and development targets, with nearby training-target variation:

| L1 ratio | Sample | Load / overlapping sensor weights | Active | Development MSE |
|---|---|---|---|---|
| 1 | A | 3.387647 / 0 | 3 | 1.021175 |
| 1 | B | 0 / 3.509611 | 3 | 1.010996 |
| 0.5 | A | 1.756782 / 1.401471 | 4 | 1.136391 |
| 0.5 | B | 1.523235 / 1.757309 | 4 | 0.93714 |
| 0 | A | 1.59886 / 1.417033 | 5 | 1.277694 |
| 0 | B | 1.501871 / 1.620803 | 5 | 1.060579 |

Pure L1 switches selected sensor identity. The mixed fit retains both with less coefficient movement, but its development error is worse on sample A and better on sample B. The interface states this rather than promising universal improvement or grouping. At ratio=.5 and alpha=32, all guided coefficients are zero and predictions lose variation.

## Scaling and independent transfer

The guided second sensor changes units by ×1000; independent area changes by ×100. Raw penalties and fitted predictions change. Training-standardized equivalent-unit coefficients and predictions agree numerically. Tests replace every development feature/target with extreme values and verify that fitted training statistics and coefficients do not change. Inputs are not mutated.

The independent case changes from five to six features and moves the correlated pair to population/proxy. Its best tested pure-L1 strength differs from the guided case; no such answer is disclosed in the lesson. Independent numerical evidence is checked separately from prose self-review. Reused development observations are explicitly not an untouched final test.

## Verification results

The browser, numerical and prior-model regression results below completed on October 13 before the interruption. On October 15 continuation, the [full unit suite](../outputs/elastic-net-quality/resumed-unit-results.txt) again passed 241/241 and [canonical validation](../outputs/elastic-net-quality/resumed-validation.txt) again confirmed 132 lessons. Protected-source comparison also passed; the original-baseline learner-file comparison failed as documented below. Browser results are preserved evidence from the completed run, not a claim that the entire browser suite was repeated on October 15.

- Full unit suite: **241/241** (227 prior + 14 new); [final log](../outputs/elastic-net-quality/full-unit-final.txt). Scoped tests also passed after the marker-label visual refinement.
- Canonical validation: **132** experiences; generated catalogue consistency passed.
- Bundled runtime integrity: **73 files** verified; no new package, network dependency or second runtime.
- Offline sklearn: **560/560** configurations, 36 batches across the preserved runs. Counts: 80 OLS settings, 96 positive pure-L2 settings, 96 pure-L1 settings and 288 interior mixtures. Tests compare coefficients, intercepts, all predictions, objectives, active counts, exact-zero masks and convergence; Lasso endpoints additionally match ElasticNet(ratio=1). Largest observed prediction difference: **0.000003862140516730506**, below the declared 2e-5 tolerance. Objective agreement tolerance is 1e-5; these are numerical, not exact-arithmetic claims.
- Lesson 11 browser: all eight stages, deliberate incorrect code and development leakage rejected, mechanism gate, Run-without-evidence, manual objective/update, both actual-fit paths, grid values and pending/reveal behavior, correlation, scaling, selected trace, two-pin limit, keyboard editor/selection and reload passed.
- All **10 prior model browser regressions** passed, plus the established **12-check desktop suite**. See [combined results](../outputs/elastic-net-quality/final-regression-summary.json).
- 1366×768 and 1600×900, dark/light, focus and visible-sidebar layouts, expanded grid/survival tables: passed without horizontal page overflow. Final browser and visual runs report no unexpected console/page errors, failed requests or external requests.
- **168 protected files** unchanged, including all 131 pre-existing experiences and prior model source/tests/quality records. Existing manifest entries, chapters, projects and evidence operations also pass comparison.

## First-attempt failures and corrections

The first full unit run passed 240/241; the remaining sidebar chapter-count assertion still expected ten chapters. Both explicit counts now reflect the verified single addition to eleven. No behavioral assertion was weakened.

The first Lesson 11 browser run exposed two new implementation defects: a grid listener returned a safety wrapper instead of invoking it, and inline mixer styles were rejected by the existing CSP. The handler now uses the wrapper correctly; fixed scoped CSS classes implement the five ratios without weakening CSP. The first log and screenshot are preserved. The corrected complete run passed. Saved-state read-back waits in the new harness follow the existing debounced persistence contract; they do not bypass product gates.

The second browser run passed all stage checks through Library and 272 professional configurations. Its next 16-case batch crossed the guided/independent dataset boundary and serialized eight datasets: 87,734 characters before the Python wrapper, exceeding the harness's unchanged 70,000-character guard. Node 24 obscured the assertion with an error-source formatting exception (`Unterminated template`). The browser itself reported no console/page or request failures. `batch-capacity-investigation.json`, `browser-second.log` and `second-browser-failure.png` preserve the evidence.

The harness now splits at the dataset boundary: the two replacement payloads contain 41,430 and 54,910 serialized characters. All numerical tolerances and assertions remain unchanged. The final run repeats the complete eight-stage flow and resumes numerical batches at offset 272; the preceding 272 successful comparisons remain recorded. The final evidence therefore contains 36 successful batch files covering all 560 configurations, rather than one uninterrupted comparison run.


## Performance and visual evidence

Local teaching-fit timing across 560 computations: median **0.4142 ms**, p95 **2.5026 ms**, maximum **7.2997 ms**. Browser Reveal plus persistence ranged **112–194 ms**. Python/check runs ranged **4034–19869 ms**, including cold bundled scientific imports and negative tests. These are local observations under concurrent regression load, not a performance guarantee.

- [Algorithm Primer](../outputs/elastic-net-quality/browser/algorithm-primer.png)
- [Mixed coordinate mechanism](../outputs/elastic-net-quality/browser/mixed-coordinate.png)
- [Penalty mixer](../outputs/elastic-net-quality/browser/penalty-mixer.png)
- [Final strength path and survival](../outputs/elastic-net-quality/browser/final-strength-path.png)
- [Final mixing path and survival](../outputs/elastic-net-quality/browser/final-mixing-path.png)
- [Two-parameter grid](../outputs/elastic-net-quality/browser/two-parameter-grid.png)
- [Correlated samples](../outputs/elastic-net-quality/browser/correlated-stability.png)
- [Scaling](../outputs/elastic-net-quality/browser/scaling.png), [underfitting](../outputs/elastic-net-quality/browser/underfitting.png)
- [Solver diagnostics](../outputs/elastic-net-quality/browser/solver-diagnostics.png)
- [Sidebar laboratory](../outputs/elastic-net-quality/browser/11-sidebar-laboratory-1366-dark.png)
- [Changed independent case](../outputs/elastic-net-quality/browser/12-final-independent-sidebar-1600-light.png)
- [Browser results](../outputs/elastic-net-quality/browser/results.json), [final visual checks](../outputs/elastic-net-quality/browser/visual-closeout.json)
- [All numerical configurations](../outputs/elastic-net-quality/numerical-results.json), [bundled estimator source](../outputs/elastic-net-quality/bundled-elasticnet-source.txt), [first sklearn batch](../outputs/elastic-net-quality/browser/sklearn-agreement-0.txt)

## Learner-data protection

Before curriculum changes, real-app ports 4310/4311 were inactive and all three real learner files were held **simultaneously with exclusive read-only file access** (FileMode.Open, FileAccess.Read, FileShare.None) for SHA-256 hashing. No SQLite connection was opened. Original baseline timestamp: **2026-10-13T15:49:11.3696785Z**. That baseline was retained unchanged; final comparison uses it, not an updated reference.

All test servers use isolated temporary LEARNING_DATA_DIR paths. Real learner files were never test input, deleted, overwritten, restored, checkpointed or repaired. On October 15 resumption, exclusive read-only access again succeeded and the real-app ports were inactive. The main database matches the October 13 baseline; WAL and SHM do not. The user confirmed opening or using the real app during the interruption. This is context, not proof of the exact writer. The strict scope-verification command still fails for the mismatched WAL; its gate was not weakened. Earlier matching checks remain recorded in scope-first.txt. No baseline replacement or repair was attempted.

| File | Original SHA-256 | Final SHA-256 | Result |
|---|---|---|---|
| data/learning.sqlite-wal | e3347f322049d315c7666d84cffde1a5d1f9cf93d0a186ecaa1c7b0575ac4b4a | d38b7bf5b530968624b0ebc1d088b60636e1bd4c777269216e8db8821df95aec | MISMATCH |
| data/learning.sqlite-shm | 60dbd45bffa74324cc5eb6a3df7ba0eb3c596ba81fea7abd7dca3004a1ec6d42 | a9d6918d2a87ee7067019097ff85135d3f71d4f2a8daca0ae890aad955f0c18b | MISMATCH |
| data/learning.sqlite | b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972 | b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972 | unchanged |

[Original inactive-app proof](../outputs/elastic-net-quality/inactive-baseline-check.json), [immutable run baseline](../outputs/elastic-net-quality/baseline.json), [final scope/hash comparison](../outputs/elastic-net-quality/scope-verification.json), [final exclusive-read proof](../outputs/elastic-net-quality/inactive-final-check.json), [user-confirmed interruption record](../outputs/elastic-net-quality/resumption-exception.json).

Historical WAL/SHM records remain intact: the older SHM-only incident's writer remains unidentified; the Naive Bayes run had a documented concurrent-app-use exception acknowledged by the user. This run does not revise those facts.

## Limitations and execution boundary

Small deterministic synthetic full-rank datasets, finite parameter grids and a bounded teaching solver; no arbitrary data import or universal selection/stability guarantee. The raw-coordinate active threshold is coordinate-dependent and disclosed. Squared/absolute penalty weights and total objectives must not be compared as model-selection scores across settings. Development data is reused, not a final test. Written reasoning is self-reviewed, and desktop checks are not formal screen-reader certification.

Elastic Net is canonical Lesson 11. Lessons 01–10 are preserved. The distinct laboratory explores both strength and mixture through actual fitted coefficients and professional numerical comparisons. Guided work remains practice; the six-feature independent case tests changed-case computation and reasoning. **Learner-data isolation was used for every test, but unchanged-file verification is incomplete: the main database matches the original inactive-app baseline; WAL/SHM do not.** User-confirmed real-app use during the interruption is documented without assigning an exact writer. No other lesson, algorithm or unrelated curriculum was implemented. **Stop after Lesson 11 and await learner-side inspection.**
