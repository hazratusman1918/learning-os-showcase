# Linear Regression · Lesson 01 quality review

10 October 2026. Scope: exactly one algorithm, Linear Regression. Work stops here pending the user's personal review; Lesson 02 is not authorized.

## Starting state and result

The repository already contained an earlier canonical promotion, recorded in LINEAR-REGRESSION-01.md. This execution audited and refined that implementation rather than rebuilding the investigation workspace or claiming to have created its existing features. The stable lesson is `sm-linear-investigation`, titled Linear Regression, in the first canonical Supervised Models chapter. Current Path supplies its normal numbering. Decision Trees remains a prototype in its existing separate chapter.

Compared with the original prototype, the completed lesson includes a sensor-based Algorithm Primer, parameter comparison charts before the equation, selected-observation calculations, worked fitting reasoning, a visual failure case, an offline library bridge, and a changed independent investigation. This execution added practical regression examples and an explicit classification contrast, a concrete larger-error penalty explanation, a two-observation route from residuals to MSE, diagnostic prompts about the learned range, and an explanation of the library solver versus the teaching gradient step. Retrieval now has six questions, and library checks verify numerical train-only fitting rather than merely output lengths.

## Final eight-stage structure

| Stage | Learner activity and verification |
| --- | --- |
| Question | Sensor input and known reference output introduce supervised learning. Regression predicts a number; classification predicts a category. House size/price, study hours/score and temperature/usage provide short transfer examples. A straight line and visual intercept/slope comparisons precede ŷ = b₀ + b₁x. Practical usefulness and limits stay in a compact disclosure. |
| Mechanism | A single actual reading is compared with its predicted point. Selection links x, y, prediction, residual, square and the appropriate split's average loss. Two opposite residuals show why signed errors must not cancel; a 3-unit miss contributes nine times a 1-unit miss. Optional gradient and centered-sums fitting explanations follow intuition and worked arithmetic. |
| Experiment | Slope, intercept, learning rate, training outlier, one update, selected observations, bounded history and two pinned comparisons remain. Prepared changes require prediction before reveal. Free exploration is available and does not produce mastery evidence. |
| Diagnose | An exact training fit on x=0–2 fails at x=3–5. A separate chart/table shows actuals, predictions, residuals and MSE ≈320.667. Prompts ask what looks good or suspicious, which region taught the model, and what to inspect next. |
| Code | Implement prediction and MSE using ordinary Python before the library. Empty/mismatched inputs have explicit behavior. Existing independent code later implements train-only fitting. Run and Check retain their distinct roles. |
| Library | Real bundled `sklearn.linear_model.LinearRegression` maps coefficient, intercept, fit and predict to the studied mechanism. Dense least squares solves the same objective without replaying the workspace's learning-rate steps. Numerical checks reject fitting all rows while leaving the visible train list intact. |
| Independent | New input range (−2 to 6.5 versus 0 to about 5.67), decreasing rather than increasing relationship, separate settings/history/drafts, learner plan and choices, implementation, diagnosis and self-reviewed explanation. Valid train-only fits pass; a leaked fit fails. |
| Retrieve | Changed residual/squared-error values, held-out target independence, negative slope meaning, residual magnitude comparison, intercept shift, and generalization outside the training range. Original question positions are retained; four new questions are appended. Existing delayed evidence rules still apply. |

Vocabulary appears in the relevant primer disclosures and calculations. The stored content vocabulary is not rendered as a glossary wall. The one-feature scope avoids a formal-assumptions lecture. New explanations explicitly distinguish the saved manual line, illustrative worked examples, separate diagnostic data and newly fitted library line.

## Visual and interaction findings

Existing chart and mechanism renderers were reused without modification. Actual and predicted points share x; the selected residual is a vertical segment. Linked arithmetic uses full precision with rounded display values and averages within the selected row's own split. Training and validation use distinct markers. Intercept and slope illustrations visibly lift or tilt the line before symbols are introduced.

Browser review exercises all eight stages at 1366×900 and 1600×900 in light and dark themes, plus existing 1366×768 and 1440×900 lifecycle contexts. Screenshots were inspected for the primer, linked calculation, experiment, diagnosis, code/library and retrieval. No page horizontal overflow was observed. Keyboard observation selection, prediction gating, pending-change reload, saved code, independent/guided separation, two-pin limit, history, free exploration and review scheduling are exercised.

The full browser test uses the normal `server.mjs` two-port startup with only ports and learner-data directory isolated. External requests are blocked and recorded. Actual offline scikit-learn execution is tested cold and after reload. The full run passed with zero failed requests, external requests or browser errors, including cold library execution and execution after reload. The occasional Failed to fetch state was not reproduced under normal two-port startup, so no speculative runtime patch was introduced. Measured basic Python runs/checks took 3.7–4.3 seconds; library checks took 15.5–19.0 seconds (cold check 17.8 seconds). No dependency was added and scikit-learn remains unloaded until requested.

## Verification artifacts

- [Full browser results and measured execution timings](../outputs/linear-quality/browser/browser-results.json)
- [Actual offline scikit-learn output](../outputs/linear-quality/browser/library-output.txt)
- [152 passing tests](../outputs/linear-quality/unit-tests.txt)
- [All 123 experiences and generated catalogue validated](../outputs/linear-quality/validation.txt)
- [Scope and learner-data verification](../outputs/linear-quality/scope-verification.json)
- [Primer, dark laptop](../outputs/linear-quality/browser/01-primer-dark-1366-dark.png)
- [Expanded primer and parameter visuals](../outputs/linear-quality/browser/01-primer-expanded.png)
- [Selected observation calculation](../outputs/linear-quality/browser/01-linked-row.png)
- [Experiment, light laptop](../outputs/linear-quality/browser/03-experiment-1366-light.png)
- [Generalization diagnosis, dark desktop](../outputs/linear-quality/browser/04-diagnosis-1600-dark.png)
- [Library, light desktop](../outputs/linear-quality/browser/06-library-1600-light.png)
- [Independent investigation](../outputs/linear-quality/browser/07-independent-1366-dark.png)
- [Retrieval](../outputs/linear-quality/browser/08-retrieve-1366-light.png)

Unit coverage includes numeric intercept/slope changes, residual/split-loss agreement, gradient improvement and held-out-label isolation, changed independent data, canonical metadata, primer ordering, selected-row linking, existing evidence rules, retention delays and persistence. Browser checks include failed starters, leaked library and independent fitting, valid Python, Run without evidence, guided Check practice, assisted independent provenance, and stage/draft restoration.

SHA-256 comparisons preserve all 122 other lesson files, including Decision Trees, and 18 protected runtime/metadata files. The investigation renderer/model, chart system, editor, persistence/recovery, evidence/competency engines, Current Path, server and curriculum metadata are unchanged. All three learner database files are unchanged. Tests use temporary learner databases and clean them up. No learner data is copied into test fixtures.

The lesson ID, content version, competency mappings, diagnosis and independent answer contracts, guided/independent coding contracts and original retrieval positions remain stable. Appending retrieval questions and strengthening a guided library check do not introduce a new mastery rule. Generated content/search artifacts were rebuilt from canonical sources.

## Remaining limits and approval boundary

This is a bounded synthetic one-feature lesson, not a complete statistical regression course or evidence of learner success in a novice study. Written explanation quality is self-reviewed. Independent work immediately following guided checks remains assisted under the existing 24-hour rule; the browser run does not bypass it or claim retention. Delay behavior is verified with established controlled-time tests rather than waiting 24 real hours. Existing learner histories are preserved rather than retroactively invalidated when retrieval coverage grows.

Confirmed: Linear Regression is a complete canonical lesson; the algorithm and its purpose are defined; mechanism understanding precedes scikit-learn; guided interaction remains practice; the independent case changes both range and relationship; Decision Trees and every other algorithm remain untouched; there is no unrelated curriculum expansion. Do not proceed to Lesson 02 until the user personally inspects and approves Lesson 01.
