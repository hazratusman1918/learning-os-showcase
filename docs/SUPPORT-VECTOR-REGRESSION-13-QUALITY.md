# Support Vector Regression — Lesson 13 quality evidence

Canonical route: `/#lesson/sm-svr-investigation`. Starting catalogue: 133; after this lesson: 134. This report covers software verification, not human learning validation. Lesson 14 and final cumulative verification are documented in the combined closeout.

## Implementation

Created `public/svr-model.mjs`, `public/svr-grid.mjs`, `public/svr-lesson.mjs`, `scripts/generate-svr-grid.mjs`, `scripts/author-svr.mjs`, `scripts/verify-svr-runtime.mjs`, `content/experiences/sm-svr-investigation.json`, and separate unit/browser suites. Necessary shared dispatch, static serving, scoped CSS, manifest, curriculum, generated catalogue/search and sidebar count assertions were extended. Existing competency, evidence, persistence and runtime engines were not changed.

## Eight stages

1. Synthetic sensor calibration starts with a genuinely fitted linear SVR, residual inspection and a tolerance prediction before the optional primer. Links connect ordinary regression, SVM classification and polynomial features.
2. Worked signed residual, absolute error and epsilon loss calculations precede the reveal. The objective explains flatness, C, target-unit epsilon and an unpenalized intercept.
3. The ε-Tube & Support Vector Laboratory shows training/development points, prediction ± epsilon, actual solver supports, pins, history and selected-row dual/kernel reconstruction. Separate comparisons distinguish changing a loss tolerance at fixed predictions from refitting. Residuals, baseline metrics and outside-range predictions have progressive panels.
4. Nine diagnostic investigations use computed fixed-data comparisons and require an attempted explanation before feedback. Large/small epsilon and C, linear curvature, gamma locality, scaling, uncertainty confusion and extrapolation are distinguished.
5. Mechanism Python implements residuals, absolute and epsilon loss, aggregation, linear predictions/objective, RBF similarity and support reconstruction. Invalid inputs, dimensions, boundaries and nonmutation are checked; no optimizer implementation is required.
6. The actual offline sklearn pipeline exposes support_, support_vectors_, dual_coef_, intercept_, coef_, n_support_, fit_status_ and n_iter_. Training-only scaler isolation is tested by changing development observations.
7. Facility heating changes inputs to temperature and occupancy, scales, noise and geometry. Independent checks require both kernels, multiple C/epsilon/gamma values, raw/scaled comparisons and a numerically competitive recorded selection. Changed-code checks reconstruct heating predictions in fitted coordinates. Written reasoning remains self-reviewed; no preferred configuration is disclosed.
8. Fourteen changed-context retrieval prompts retain the established assistance and delayed-retention rules. Guided checks remain practice; ordinary Run records no assessment evidence.

## Numerical methods and results

`generate-svr-grid.mjs` uses the existing bundled Pyodide and sklearn 1.6.1, with no replacement runtime or downloads. It fits 144 deterministic states: two scenarios, linear/RBF, bounded C/epsilon/gamma and input-scaling choices. Each retains actual fitted support indices, transformed support coordinates, signed dual coefficients, intercept, predictions, fit status, iteration count and warnings. No coefficient interpolation is used.

There are 137 converged fits and seven raw-coordinate fits reaching max_iter=200000. Those seven remain in provenance but are rejected before a UI reveal; no unconverged model is presented as valid. Solver tolerance is 1e-6, display boundary tolerance 1e-5, and reconstruction agreement tolerance 1e-7. Linear gamma is explicitly ignored. StandardScaler fits 30 training rows; 18 development rows are held aside. Target units remain unchanged.

All 144 states were independently refitted in bundled sklearn: maximum prediction difference **0**, with identical support indices and matched dual coefficients/status. See `outputs/svr-quality/runtime-agreement.json`. Browser-side reconstruction of every grid prediction also passes. The sensor case at C=10, epsilon=1 has linear train/development MSE 5.0850/4.5322 and RBF MSE 0.5082/0.4353. These are authored-case observations, not universal parameter rules. Outside-range predictions are explicitly unverified.

## Verification and corrections

- 263/263 cumulative unit tests passed, including eight new SVR tests (`full-unit-checkpoint.txt`).
- Canonical validation passed at 134 lessons (`canonical-checkpoint.txt`).
- 73 bundled runtime files passed vendor integrity checks (`vendor-checkpoint.txt`).
- Complete eight-stage SVR browser flow passed, including incorrect starters, leakage-inducing library edit rejection, prediction gating, pending reload, two-pin limit, keyboard selection, independent computations and retrieval (`browser/results.json`).
- Every browser stage was captured at 1366×768 and 1600×900 in both themes, with no asserted horizontal overflow. Representative dark experiment and light mechanism screenshots were visually inspected. Browser errors, failed requests and unexpected external requests are empty in the successful run.
- A first renderer syntax error was caught before browser execution and corrected (missing closing delimiter in a nested residual-chart expression). No behavioral expectation was weakened.
- Initial sandboxed browser readiness attempts failed because loopback fetch returned EACCES; the server used a temporary directory throughout. Re-running with loopback access resolved this. Startup diagnostics and first failure records are retained. One overlapping startup attempt is also retained; subsequent successful run owns its server PID and temporary database.

## Protection and limitations

The original combined baseline is `outputs/supervised-13-14-quality/original-inactive-baseline.json`, captured 2026-10-15T18:09:31.0159999Z with all three files simultaneously opened read-only and exclusively. A separate read-only copy is retained. The intermediate Lesson 13 comparison matches all three original hashes. All 194 protected files are unchanged. The previous Lesson 11 WAL/SHM exception and successful separate Lesson 12 record remain intact.

The grid is deliberately bounded; arbitrary SVR optimization is not performed in the browser. Unsupported/nonconverged settings are rejected. Heating curves are conditional slices at occupancy 160; scatter observations have varying occupancy and the selected numeric reconstruction uses both actual features. The tube is not calibrated uncertainty. Independent prose is self-reviewed, and repeated development selection requires a fresh final test. Human learning and deployment suitability have not been validated.

The prior-model checkpoint and final cumulative regressions passed; see the combined closeout.

## Final cumulative closeout

273 unit tests, 135 canonical lessons, all twelve prior-model browser regressions, both new eight-stage flows, supplemental desktop checks and 12/12 established desktop checks passed. 194 protected sources and all three learner files match the original combined baseline. SVR evidence, performance, corrections and limitations are consolidated in [the combined closeout](SUPERVISED-MODELS-13-14-CLOSEOUT.md). Software verification does not establish human mastery.

## Final browser evidence and performance

[Eight-stage result and timings](../outputs/supervised-13-14-quality/svr-final-browser/results.json) records successful checks at both desktop sizes and both themes. Screenshots are stored beside that result. [Representative visual inspection notes](../outputs/supervised-13-14-quality/visual-review.md) distinguish inspected images from automated overflow assertions. Selected observations, pending/reveal state, pins, keyboard controls and draft reload were exercised.

The recorded 16 mixed reveal/Python operations ranged from 86 to 11897 ms. These include interpreter execution and are not a universal UI responsiveness benchmark. No browser errors, failed requests or unexpected external requests occurred in the successful flow.
