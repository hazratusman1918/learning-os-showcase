# Supervised Models · 03 Logistic Regression

Completed 11 October 2026. Exactly one new algorithm lesson was authored. Lessons 01 and 02 remain approved and unchanged. Stop here until the user personally inspects and approves Lesson 03.

## Delivered lesson

`sm-logistic-investigation` is canonical **Supervised Models → 03 Logistic Regression**, using the existing manifest, experience schema, catalogue projections, chapter metadata, route and Current Path. There was no Logistic Regression prototype to promote in this repository; this lesson adds model-specific content to the established investigation shell. The catalogue now contains 124 experiences.

The mental model is **features → weighted contributions → score → sigmoid → estimated probability → threshold → predicted class**. The lesson does not introduce the model as “Linear Regression for classification.” A short parameter-fitting bridge appears after the probability mechanism is established.

| Stage | Teaching and learner action |
|---|---|
| Question | A four-row component table includes identical measurements with opposite outcomes. One row, measurement timing, features and target are explicit before the algorithm definition. The compact Algorithm Primer distinguishes probability from class, addresses the regression name, and provides a concise uses/limitations disclosure. |
| Mechanism | Select a component and inspect the intercept and each signed feature contribution before the equation. The selected calculation is first in the right column. Explore a genuine S-shaped sigmoid with a keyboard-operable score probe. Trace its probability through the current threshold to a class. The equation is optional detail after the curve. |
| Experiment | Independently change one coefficient, the intercept or the threshold. Predict, prepare, reveal, observe and explain. A training-only teaching fit adjusts parameters without changing the threshold. Free exploration and the sigmoid probe remain ungated practice. Pin two models to compare the selected score/probability/decision, boundary, confusion counts and log loss. |
| Diagnose | A fixed screening model misses failures at the default threshold; a lower threshold catches more failures and adds false alarms. Separate questions diagnose opposite labels at identical feature values, where threshold adjustment cannot produce perfect separation. Learners explain a next action and the limitations of development-set policy selection. |
| Code | Implement a weighted score, safe sigmoid, estimated probability and thresholded class. Checks include both coefficient signs, exact threshold equality, very large scores, unchanged inputs and varied probabilities. No optimizer implementation is required. |
| Library | After passing mechanism checks, run the bundled `sklearn.linear_model.LogisticRegression`. Map `coef_`, `intercept_`, `decision_function`, `predict_proba` and `predict` to the mechanism. Inspect class-column ordering, default versus custom decisions, training-only fitting and the concise default-regularization disclosure. |
| Independent | A different component population uses seal strength and load, fewer failures, a reversed useful coefficient direction and limited review capacity. Learners plan, fit training rows, inspect probabilities, compare policies, diagnose errors and implement the forward mechanism. The code task requires a policy that also meets capacity for the library model’s own probabilities. |
| Retrieve | Eight changed-context questions cover score direction, negative coefficients, threshold invariance, proximity to the cutoff, error consequences, probability versus class, overlap and confidently wrong log loss. Existing scheduling and delayed qualification remain intact. |

## Probability environment and mathematical checks

Both cases use original, deterministic synthetic data: 18 training and 8 held-aside development/validation rows. The guided features are heat and vibration indices on a fixed 0–4 instrument scale; independent features are seal strength and load on the same bounded scale. Measurements precede inspection. Later inspection labels are evaluation targets, never forward-prediction inputs. The scale is a specified instrument scale, not a transformation fitted on all rows.

The environment uses the existing chart renderer for observations, equal-probability contours, the current decision boundary, sigmoid curves and log-loss bars. Training circles and validation squares have class-specific legends; selected points, the observation picker and row buttons all select the same numerical trace. Contours remain fixed when only the threshold changes; the decision boundary moves. A boundary outside the displayed rectangle is explained rather than drawn incorrectly. Constant-score, vertical and horizontal boundary cases are covered by numerical tests.

One worked trace uses heat=2.5, vibration=2.5, coefficients 0.8/1.1 and intercept −4: contributions −4 + 2 + 2.75 give score 0.75, sigmoid gives approximately 0.679, and the default threshold predicts FAIL. Raising only the threshold to 0.7 preserves 0.679 and changes the decision to PASS. Pins display that distinction explicitly. Displayed values are rounded; decisions use full precision.

The log-loss example assigns FAIL probabilities 0.90, 0.51 and 0.05 to an actual failure. Correct penalties are approximately 0.105, 0.673 and 2.996. A bar chart establishes the consequence before an optional formula. Stable score-based loss avoids `log(0)` even for extreme scores. Probabilities are consistently described as model estimates, never as guaranteed certainty or perfect calibration.

Fitting is a bounded, deterministic teaching calculation: 1,200 small training-only gradient adjustments, with the displayed parameter bounds. It is not claimed to be the same solver as sklearn or an exact unconstrained optimum. The threshold does not participate in fitting or log loss. Validation values and labels cannot influence the teaching fit.

## Independent assessment and library precision

The independent task changes the data, feature meaning/direction, class balance and decision consequence. Its stated development criterion is at least two actual failures detected with at most one false alarm. The initial transferred model and the default threshold do not satisfy the teaching case. No correct threshold is revealed in the learner-facing starter or instructions.

Browser review found that a successful teaching-model policy could still fail for the regularized library model. The independent code checks now require learners to inspect that model’s probabilities and choose `policy_threshold` in their code. A blindly transferred policy is explicitly rejected. This is a task criterion within the existing independent code evidence path, not a change to mastery semantics. The reference implementation detects two failures with zero false alarms and acknowledges one missed failure on the small fixed development set. The dataset has no untouched final test, and the lesson says so.

The library program fits training rows only and exposes all required outputs. Tests reject using held-aside rows and verify that changing held-aside features/labels cannot alter the fitted result. Independent forward checks require safe extreme probabilities, ordered outputs, no input mutation and no use of labels as prediction inputs.

One API edge case is explicit: for binary classes `[0,1]`, the bundled sklearn model predicts class 1 for a positive raw score and class 0 at exactly zero. The teaching/custom policy uses `p >= threshold`, including equality. Thus the exact 0.5 tie differs; away from that tie the default decisions agree. A real offline sklearn test forces a zero score to verify this behavior. The lesson also explains `classes_` column ordering and that `predict()` does not consume the workspace’s custom threshold.

Guided code/library checks and explanations remain practice. Selection, probe motion, fitting controls, pinning and Run record no mastery evidence. Existing assistance provenance, independent requirements, self-reviewed prose and delayed retention remain unchanged.

## Shared changes and preservation

New lesson-specific modules: `public/logistic-model.mjs` and `public/logistic-lesson.mjs`.

The existing investigation model/UI dispatch recognizes the new kind, defaults, bounded controls, visuals, fit action and independent task criterion. The eight-stage shell, save mechanism, editor adapter, runner, evidence engine and Current Path implementation are reused.

The shared chart renderer has one opt-in capability: a point may expose a selection ID, accessible label and keyboard focus. Charts with selectable points use an SVG group role; ordinary charts retain their previous image role and markup. The investigation binder handles Enter/Space for those selected points. Labels and IDs are escaped. No second chart framework, package, runtime wheel or dependency was introduced.

The server’s existing static allowlist includes the two new local modules. Styling is scoped to `.logistic-canonical`. The sidebar unit test’s expected lesson/chapter counts change from two to three. Generated projections were rebuilt from canonical metadata; there is no parallel curriculum or route.

[SHA-256 and structural verification](../outputs/logistic-quality/scope-verification.json) confirms:

- All 123 prior experience files are byte-for-byte unchanged.
- Both approved teaching modules, manifest entries and chapters are unchanged.
- All 133 protected files match their baseline hashes, including evidence, persistence, recovery, storage, editor adapter, runner and app code.
- Existing regression/tree calculations, prediction gating, history and pin functions are unchanged.
- All three actual learner SQLite-related files retain their baseline hashes.
- No other algorithm or unrelated curriculum content was added.

Browser tests used isolated temporary learner directories. The real learner database was not used for testing or migration. Existing learner history is not invalidated retroactively.

## Verification results

- [Unit suite](../outputs/logistic-quality/unit-tests.txt): **161 passed, zero failures**. New coverage includes threshold invariance, stable extreme loss/sigmoid, boundary geometry, training isolation, changed-direction transfer, policy adequacy, existing delayed evidence contracts and opt-in point selection.
- [Validation](../outputs/logistic-quality/validation.txt): **124 experiences**; curriculum and generated lesson/catalogue/search checks passed.
- [Full Logistic Regression browser suite](../outputs/logistic-quality/browser/results.json): all eight stages plus Current Path; 36 light/dark snapshots across 1366×900 and 1600×900. Prediction gates, unchanged probabilities under threshold changes, coefficients/intercept, fitting, pin limits, correct/incorrect code, real sklearn, leaked fitting, invalid policy, independent reasoning, assistance, retrieval and reload passed.
- [Final visual/keyboard check](../outputs/logistic-quality/browser/visual-results.json): contributions-first layout in both themes and sizes; SVG point selection by keyboard, score probe, actual CodeMirror typing and saved draft restoration passed.
- [Linear Regression regression](../outputs/logistic-quality/linear-regression/browser-results.json): all eight approved stages passed.
- [Decision Tree regression](../outputs/logistic-quality/decision-trees/results.json): all eight stages plus Current Path passed, including its real sklearn bridge and delayed runtime check. The established test was run with only its output destination redirected.
- [Established desktop regression](../outputs/logistic-quality/desktop-regression/browser-results.json): **12/12 checks** passed, including ten Python/NumPy solutions, worked examples and failures, timeout, themes/keyboard, notes, backup/import, reviews, runner isolation and browser/server restart persistence.

The Logistic Regression full and final focused runs recorded **zero browser errors, failed requests or external requests**. No horizontal overflow was observed at the tested desktop/laptop sizes. Screenshots were visually inspected, including the primer, selected calculation, sigmoid, threshold comparison, diagnosis, library and independent views.

Test-development corrections are documented rather than counted as passes: browser/Node fitted values needed a floating-point tolerance; the threshold test needed a row that actually crossed its chosen cutoff; collapsed independent details needed reopening after a redraw. Playwright’s rich-text fill generated CSP console complaints, so code fixtures now use the existing textarea/editor input bridge, while the focused test verifies real keyboard typing separately. The final keyboard persistence check explicitly waits for the server save and saved status; an earlier asynchronous wait advanced too early. No editor, CSP or persistence infrastructure was changed to make tests pass.

## Screenshots

- [Algorithm Primer](../outputs/logistic-quality/browser/algorithm-primer.png)
- [Contributions before notation · dark laptop](../outputs/logistic-quality/browser/02-mechanism-1366-dark.png)
- [Sigmoid exploration](../outputs/logistic-quality/browser/sigmoid-mechanism.png)
- [Selected numerical trace](../outputs/logistic-quality/browser/selected-calculation.png)
- [Threshold-only two-run comparison](../outputs/logistic-quality/browser/threshold-comparison.png)
- [Log-loss intuition](../outputs/logistic-quality/browser/log-loss.png)
- [Policy and overlap diagnosis](../outputs/logistic-quality/browser/diagnosis-policies.png)
- [Offline library bridge · light desktop](../outputs/logistic-quality/browser/06-library-1600-light.png)
- [Independent changed case](../outputs/logistic-quality/browser/07-independent-1366-dark.png)
- [Changed-context retrieval](../outputs/logistic-quality/browser/08-retrieve-1366-light.png)
- [Current Path](../outputs/logistic-quality/browser/09-current-path-1366-light.png)

[Actual library output](../outputs/logistic-quality/browser/library-output.txt) and [independent output](../outputs/logistic-quality/browser/independent-output.txt) preserve the executed numerical results.

## Runtime and remaining limitations

The final full run measured basic Python checks/runs at 2.6–3.5 seconds, successful library checks at 9.8–11.1 seconds, and the successful independent fit/forward/policy check at 14.1 seconds. These are local measurements, not a latency guarantee. Existing runtime timeouts remain unchanged. The two new modules total **21,992 bytes uncompressed** (3,387 model + 18,605 teaching); all charts reuse bundled rendering.

This is a two-feature synthetic binary-classification lesson, not a general model trainer or a calibration course. It uses probability contours rather than a dense heatmap. Fitting is bounded, and the professional implementation intentionally differs from the teaching fit. Written explanations remain self-reviewed. The fixed development criterion is educational evidence, not proof of deployment readiness. No novice usability study, formal screen-reader audit or real-time 24-hour retention wait was conducted; existing controlled-time tests cover delayed semantics.

If the application server was already running before this change, restart it before reviewing the new module allowlist. Normal startup remains the existing local launcher; no install or download is needed.

## Required confirmations

1. Logistic Regression is canonical Lesson 03.
2. Linear Regression and Decision Trees remain unchanged in lesson content, teaching modules, metadata and chapters.
3. Logistic Regression has its own probability/threshold teaching environment.
4. Score → sigmoid → probability → decision is taught and checked before library access.
5. Changing the threshold does not refit the model or alter its probabilities.
6. Guided work remains practice under the unchanged evidence semantics.
7. Independent work changes the data, useful feature direction and decision context, including a separate library-policy check.
8. No other algorithm was implemented.
9. No unrelated curriculum expansion occurred.

**Stopped after Logistic Regression. Lesson 04 requires personal inspection and approval.**
