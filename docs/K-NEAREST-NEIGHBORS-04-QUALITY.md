# Supervised Models — 04 · k-Nearest Neighbors

Canonical lesson: `sm-knn-investigation`. Open **Supervised Models → 04 k-Nearest Neighbors** in the existing Current Path. This delivery stops at Lesson 04; Lesson 05 is not authorized.

## Teaching and lesson structure

The lesson uses the existing eight-stage investigation shell. Its internal environment is specific to kNN: **query → distance → nearest examples → labels → vote → prediction**. It does not borrow line/residual, tree/path or sigmoid/threshold controls.

| Stage | Delivered learning experience |
| --- | --- |
| Question | A visible four-row component dataset and an unknown query on an equal-scale plot. The learner chooses similar examples before opening the Algorithm Primer. The primer defines supervised kNN classification, explains the sequence and gives practical uses and limitations. |
| Mechanism | A genuine 3–4–5 right-triangle visual precedes the optional Euclidean formula. The active query, chosen neighbors, kth-neighbor radius, selected point’s coordinate gaps, precise distance, ranked rows, class counts and prediction stay connected. Both vote ties and distance ties are explained. |
| Experiment | A Neighborhood Laboratory with k, raw/training-range ruler and two query-coordinate controls. Predict → prepare → reveal → explain remains the default. Compare k=1,3,7,15, actual voting regions, bounded history and two pinned runs. Query/point inspection and explicit free exploration remain practice. |
| Diagnose | A confirmed mislabeled nearest example controls k=1; a moderate neighborhood counters it; the global majority at k=15 overwhelms the useful local group. Questions require a mechanism and a next diagnostic action. The lesson distinguishes audited noise from a legitimate small group. |
| Code | Implement Euclidean distance, distances to training rows, stable nearest-position selection and deterministic majority voting. Checks cover changed values, invalid k, nonmutation, equal distances and equal votes. No neighbor index or optimizer is required. This initial exercise uses raw coordinates, explicitly distinguished from a scaled workspace. |
| Library | Real offline `sklearn.neighbors.KNeighborsClassifier` after mechanism checks. Map k to `n_neighbors`, distance to `metric`, lookup to `kneighbors`, voting to `predict`, and neighbor proportions to `predict_proba`. Train-only `MinMaxScaler` reproduces the teaching ruler. Explain storage/preparation during fit and query-time work before naming lazy/instance-based learning. |
| Independent | New geometry, swapped feature scales and a minority class: two FAIL versus thirteen PASS training rows. The learner must compare at least two k values and both rulers, inspect held-aside mistakes, implement preprocessing and prediction, diagnose and justify a choice. The guided choice does not transfer. No recommended k/scaling answer appears in the challenge. |
| Retrieve | Nine changed examples covering geometry, ranked k=3 voting, broader neighborhoods, noise, missed local structure, scale, irrelevant features, fit-time versus query-time work and vote ties. Existing review scheduling and delayed evidence rules remain in force. |

Vocabulary arrives with its use; there is no glossary wall. Both datasets state what one row means, which measurements exist before prediction, when the label arrives, and which rows may supply neighbors or preprocessing. No other model, regression variant, optimized neighbor index or unrelated topic was added.

## Numerical and visual evidence

The guided query is `(2.1, 210)`. With k=3:

| Ruler | Neighbors, in order | PASS / FAIL | Prediction |
| --- | --- | --- | --- |
| Raw units | r0, r6, r5 | 0 / 3 | FAIL |
| Training-range scaled | r0, r1, r2 | 2 / 1 | PASS |

Scaled distances for those three selected rows are approximately `0.007407`, `0.067304`, `0.070928`. The offline sklearn run returns the same neighbors and distances, proportions `[2/3, 1/3]` in class order `[0,1]`, and class 0. See [actual library output](../outputs/knn-quality/browser/library-output.txt).

The comparison has its own prediction gate and reveals training minima/ranges plus the query transformation. Raw and scaled plots use equal geometric units on both axes; the raw plot intentionally compresses the small-range feature. Its caption explains why. This avoids drawing a misleading visual distance with independently stretched axes. Precise distances and ranked tables remain available.

The background evaluates the same vote at 576 query locations. Unit tests independently check cell-center predictions. A radius guide shows the kth distance, and outlined points identify the actual voters. Light-theme screenshot review found overly prominent cell borders; the final scoped styling removes them. Axis labels now name the active case’s features, and outline colors agree with the legend.

The guided scaled query changes predictions across k=1,3,7,15: **FAIL, PASS, PASS, FAIL**. In the independent case, the guided scaled k=3 gives development error 0.5; scaled k=1 gives 0 on the six fixed development rows, while raw k=1 still gives 0.5. The small sample and repeated development choices are explicitly not a final untouched accuracy estimate. See [independent implementation output](../outputs/knn-quality/browser/independent-output.txt).

Equal class votes select class 0. Teaching distance ties retain training input order. The library bridge explicitly detects ties across the kth cutoff: sklearn can choose a different tied subset, so checks compare actual returned neighbors and their votes rather than falsely promising identical tie ordering. Uniform votes and Euclidean distance are explicit.

## Architecture and preservation

New model and teaching modules: `public/knn-model.mjs` and `public/knn-lesson.mjs`. Authored content uses the existing experience, manifest, chapter and generated catalogue pipeline. There is no new route or parallel curriculum source.

Shared changes are limited to kNN dispatch/defaults/content validation, a query picker and comparison-reveal binding, a lesson-specific adequacy criterion, static module delivery, and optional bounded classification cells in the existing chart renderer. Styling is scoped to `.knn-canonical`. The existing prediction gate, history/pin machinery, editor, runtime, evidence operations, Current Path, persistence and recovery services are reused.

[Scope verification](../outputs/knn-quality/scope-verification.json) compares the pre-change baseline with the final files:

- All **124 pre-existing experience files** are byte-for-byte unchanged.
- **136 protected files** match SHA-256 hashes, including approved teaching modules and protected learning infrastructure.
- Prior manifest entries, chapters and project metadata remain unchanged; only Lesson 04 and the Supervised Models outcome description were added/updated.
- Prior regression, tree and logistic mechanisms remain unchanged. Existing evidence operations and engines remain unchanged.
- `data/learning.sqlite`, `data/learning.sqlite-shm` and `data/learning.sqlite-wal` retain their original SHA-256 hashes. Tests use isolated temporary learner directories.

Guided exploration/checks remain practice. The independent model criterion belongs to this lesson’s existing assessment contract; it does not change competency/evidence semantics. Assistance provenance, explanation self-review, Demonstrated requirements and delayed Retained requirements remain unchanged.

## Verification

| Verification | Result |
| --- | --- |
| Established unit suite, including seven new kNN tests | **168/168 passed** |
| Content, experience and generated catalogue validation | **125 lessons passed** |
| kNN full browser flow | All eight stages, plus Current Path, passed |
| kNN final visual/interaction pass | k=1/3/7/15 regions, raw/scaled ruler, custom query movement, vote tie and Space-key selection passed |
| Linear Regression browser regression | All eight stages passed |
| Decision Trees browser regression | All eight stages plus Current Path passed |
| Logistic Regression browser regression | All eight stages plus Current Path passed |
| Established desktop regression | **12/12 passed**, including runtime isolation, import/export, persistence and restart |
| Scope and learner-data verification | Passed |

The kNN browser run exercised locked/unlocked library access, a failing starter, successful mechanism code, a Run without assessment evidence, actual offline sklearn, rejected training/validation leakage, failed and successful independent choices/code, two-run limits, gate persistence, separate case state, reloads, keyboard editing and retrieval provenance. Browser page/console errors, failed requests and external requests were all **zero** in that run.

Dark/light checks covered 1366×900 and 1600×900 throughout the eight stages, with a final 1366×768 laptop pass. No horizontal page overflow was found. Screenshots were inspected for every stage; the final boundary and scaling images were rechecked after visual corrections. This is browser/engineering review, not a claim that a novice usability study was conducted.

Artifacts:

- [kNN full browser results and timings](../outputs/knn-quality/browser/results.json)
- [Final visual checks](../outputs/knn-quality/final-visuals/results.json)
- [Unit results](../outputs/knn-quality/unit-results.txt)
- [Linear Regression regression](../outputs/knn-quality/linear-regression/browser-results.json)
- [Decision Trees regression](../outputs/knn-quality/tree-regression/results.json)
- [Logistic Regression regression](../outputs/knn-quality/logistic-regression/results.json)
- [Desktop regression](../outputs/knn-quality/desktop-regression/browser-results.json)

## Screenshots

- [Algorithm Primer](../outputs/knn-quality/browser/algorithm-primer.png)
- [Geometry and linked neighborhood](../outputs/knn-quality/browser/02-mechanism-1600-dark.png)
- [Final raw/scaled comparison and ruler calculations](../outputs/knn-quality/final-visuals/scaling-light.png)
- [k=1 boundary](../outputs/knn-quality/final-visuals/boundary-k1-dark.png), [k=3 boundary](../outputs/knn-quality/final-visuals/boundary-k3-dark.png), [k=7 boundary](../outputs/knn-quality/final-visuals/boundary-k7-dark.png), [k=15 boundary](../outputs/knn-quality/final-visuals/boundary-k15-dark.png)
- [Diagnosis](../outputs/knn-quality/browser/diagnosis.png)
- [Code](../outputs/knn-quality/browser/05-code-1366-light.png) and [library mapping](../outputs/knn-quality/browser/library-mapping.png)
- [Final independent geometry](../outputs/knn-quality/final-visuals/independent-plot-1366-light.png)
- [Retrieval](../outputs/knn-quality/browser/08-retrieve-1366-dark.png)

## Runtime and limitations

Measured kNN prepare/reveal rendering took **132–241 ms** in the full browser run. Successful mechanism execution/checks took approximately **3.6–3.7 s**, offline sklearn checks **14.1–15.7 s**, and the independent implementation check **6.0 s**. These include browser/worker overhead on this machine, not a cross-device benchmark. The chart cache is bounded to eight region grids; histories retain eight runs and comparisons two pins.

The 24×24 region display is an explicitly labeled approximation; exact neighbor ordering, distances and predictions use full numerical calculations. Raw-unit compression is intentional and accompanied by a ranked table. Synthetic datasets are small teaching cases. k is bounded to the 15 available training rows. Written explanations are self-reviewed, and engineering checks cannot prove learner understanding. Actual multi-day learner retention and screen-reader user testing were not performed; the existing delay semantics are covered by deterministic tests. No claim of real-world predictive performance is made.

## Required confirmations

1. kNN is canonical **Lesson 04**.
2. Lessons **01–03 remain unchanged** in content, teaching modules and prior metadata; regression tests pass.
3. kNN has its own **neighborhood/distance teaching environment**.
4. **Distance → neighbors → vote → prediction** is taught and checked before the library API becomes available.
5. **Feature scaling changes actual neighbor selection and the vote**, with visible before/after evidence.
6. Guided interaction and guided coding remain **practice**.
7. Independent work changes the **geometry, feature scales, class proportions and useful k**, requiring new reasoning.
8. **No other algorithm was implemented.**
9. **No unrelated curriculum expansion occurred.** Work stops after kNN pending the user’s review of Lesson 04.
