# Random Forests — Lesson 05 quality report

Review date: 11 October 2026. Scope: Random Forests only. Canonical experience: `sm-forest-investigation`, Supervised Models → 05 Random Forests. Lesson 06 remains unauthorized pending personal inspection and approval.

## Final learning flow

| Stage | What the learner does |
| --- | --- |
| Question | Compare two training collections differing in one label, inspect the resulting trees and changed query prediction, then open the compact Algorithm Primer. |
| Mechanism | Inspect six original rows and actual samples with replacement; see repetitions and omissions before learning “bootstrap.” Separately inspect candidate features at each split. |
| Experiment | Use the Forest Laboratory to compare 1, 3, 7 and 15 trees, sampling, candidate-feature count, maximum depth, seed and one changed training label. Predict before revealing an experiment, observe its result, explain it and pin two runs. |
| Diagnose | Explain an unstable individual tree, a more stable aggregate, remaining errors and identical trees repeating the same mistake. Inspect how useful feature variation changes this particular case. |
| Code | Implement deterministic bootstrap indices, aggregation of several trees’ labels, majority voting and explicit class-0 ties. Preserve inputs and query order. |
| Library | Run the bundled offline `RandomForestClassifier`; inspect fitted estimators, samples and individual leaf probabilities; reproduce its mean probability vectors and final decisions. |
| Independent | Investigate a different dataset, useful feature relationship and noisy observation. Compare a single tree and forest, inspect at least three trees, compare feature choices, diagnose errors, implement aggregation and justify the chosen model. |
| Retrieve | Answer ten changed-context questions about replacement sampling, useful diversity, votes, stability, identical errors, per-split feature choices, interpretation and fitted estimators. Existing delay and assistance rules remain in force. |

The lesson adds a model-specific environment rather than copying a line/residual, probability/threshold or neighborhood laboratory. Its central sequence is varied training views → different trees → individual predictions → aggregation → stability. Vocabulary appears alongside the mechanism it names. The practical-use section covers nonlinear tabular relationships and interactions, computation and memory costs, interpretability, imperfect probability calibration and the limits of poor data. Optional out-of-bag intuition stays in progressive disclosure.

## Forest Laboratory and numerical findings

The guided dataset contains 28 synthetic training components and 12 held-aside components. Measurements precede the later inspection label. The laboratory exposes the original rows, a selected held-aside query, actual fitted tree miniatures, individual predictions, vote tally, minority disagreement and aggregate prediction. Selecting a tree reveals all 28 sample draws in order, repeated and omitted row IDs, candidate features at each visited node, the selected question, branch, reached leaf and a complete fitted-tree diagram with the query path. Selecting the aggregate returns to all-tree reasoning.

Row sampling and feature randomness are separate controls and explanations. Feature candidates are sampled anew at split nodes; no permanent per-tree feature subset is claimed. The deterministic teaching generator and saved seed reproduce the same samples and trees after reload. Increasing tree count preserves the existing prefix of trees. Free query/tree inspection is ungated practice; important model changes use the existing prediction/prepare/observe flow. History remains bounded to eight runs and two pins.

The authored stability example is calculated from the actual teaching trees:

- Query `v1` has measurements `(3.8, 4.6, 9.4)` and actual class PASS. Flipping the unusual training row `r6` changes a full-data single tree’s query decision from FAIL to PASS. The tree is allowed a maximum depth of four; its realized depth can be smaller.
- With 15 trees, bootstrap sampling, two candidate features per split, maximum depth four and seed one, six tree predictions change. FAIL votes fall from 7/15 to 1/15, while the aggregate remains PASS. Held-aside error remains 2/12: stability is not presented as perfection.
- Fifteen identical full-data/all-feature trees repeat the same wrong query prediction. Allowing two candidate features diversifies trees but still leaves that decision wrong; one candidate feature changes the aggregate and reduces this example’s held-aside errors from 3/12 to 2/12. Randomness is explicitly not a universal accuracy guarantee.

Unanimous, close-vote and strong-majority cases are inspectable. Vote proportions describe this ensemble’s outputs, not guaranteed real-world failure probabilities.

## Coding and professional bridge

Three coding tasks use the existing offline editor and runtime. The first supplies a deterministic draw helper and asks the learner to build bootstrap sampling and hard-vote aggregation. Checks cover repetitions, omitted rows, valid indices, class-0 ties, multiple queries, input validation and nonmutation. No optimized tree builder or full forest implementation is required.

The library stage maps count to `n_estimators`, depth to `max_depth`, split candidates to `max_features`, sampling to `bootstrap`, seed to `random_state`, individual trees to `estimators_`, and final decisions to `predict`. It inspects `estimators_samples_` and the actual fitted estimators.

The distinction between teaching hard votes and sklearn aggregation is explicit: sklearn averages the trees’ class-probability vectors and selects the largest mean, rather than necessarily taking a majority of hard labels. Leaf class fractions supply those vectors. The example `[0.51, 0.51, 0.00]` gives two hard FAIL votes but an average FAIL estimate of 0.34. The offline checks compare the manual mean with `predict_proba` and its selected class with `predict`. Class order and ties are explicit; calibration remains separate.

The teaching splitter is deliberately bounded and may stop when sampled candidates provide no improvement. sklearn can inspect additional features to obtain a valid partition and uses its own implementation. Exact tree identity is not claimed. Inspectable chosen sklearn features are not misrepresented as a complete record of every candidate considered.

The independent case changes the measurements to load, seal wear and cooling response, changes the useful relationship and unusual label, and supplies new rows. It requires comparison and inspection choices before existing independent evidence can be recorded. Its code fits only training rows and implements both hard aggregation and mean probability aggregation. Tests deliberately contaminate held-aside inputs to reject leakage. Guided Run/Check, visual exploration and explanations remain practice; self-reviewed explanations are not claimed to be automatic semantic grading.

## Architecture and preservation

New lesson-specific modules are `public/forest-model.mjs` and `public/forest-lesson.mjs`; canonical content is generated by `scripts/author-forest.mjs`. Existing investigation model/UI dispatch gained conditional forest branches. CSS additions are scoped to `.forest-canonical`. Static asset registration, canonical metadata, catalogue/search outputs and the sidebar count were updated. The existing chart renderer and read-only `treeDiagram` renderer are reused. There is no new route, plotting framework, investigation shell, persistence schema, editor, evidence engine or review scheduler.

The baseline verifier checks 139 protected files, including all 125 pre-existing experience files and the approved model-specific teaching modules. Prior chapter/manifest entries, prior model calculations and evidence operations match the baseline. Existing competency, Demonstrated/Retained, assistance and scheduling semantics remain unchanged.

## Verification results

- Unit suite: **177/177 passed**, including nine new forest tests for sampling, split candidates, deterministic prefixes, held-aside isolation, votes/ties, stability, diversity, changed-case requirements and evidence rules.
- Content/schema/catalogue validation: **126 canonical experiences passed**.
- Full Random Forest browser suite: **all eight stages and Current Path passed** at 1366×900 and 1600×900 in both themes. Numerical samples, candidate features, individual/aggregate predictions, gates, bounded history/pins, bad and good code, leakage rejection, independent work, retrieval, keyboard controls and reload persistence passed. No unexpected browser errors, failed requests or external requests.
- Final focused visual/interaction review: **passed** at 1366×768 and 1600×900 in both themes. Actual miniatures, duplicate/omitted rows, full path, aggregate selection and unanimous/close/majority cases passed. No page horizontal overflow, browser errors or external requests. The large full-tree inspector has its own bounded scrolling area.
- Prior lessons: **all four full browser regressions passed** — [Linear Regression](../outputs/forest-quality/linear-regression/browser-results.json), [Decision Trees](../outputs/forest-quality/tree-regression/results.json), [Logistic Regression](../outputs/forest-quality/logistic-regression/results.json) and [kNN](../outputs/forest-quality/knn-regression/results.json).
- Established desktop regression: **12/12 checks passed**, including offline navigation, ten Python/NumPy exercise solutions and worked examples, hints/search/themes, useful failure feedback, infinite-loop termination, persistence, protected APIs, rejected malformed imports, backup/import round trip, review scheduling, runner isolation and browser/server restart. [Desktop results](../outputs/forest-quality/desktop-regression/browser-results.json). The deliberate prohibited runner request produced the expected CSP rejection; no unexpected browser errors or external resource requests were accepted.

During verification, an assessment fixture reused a variable name and overwrote independent output labels; the fixture was corrected and the complete forest browser suite rerun successfully. The first Decision Trees regression hit its existing 60-second allowance while several cold Python browser suites ran concurrently; its isolated rerun passed without changing the lesson or time allowance, including the deliberately delayed run at 38.4 seconds.

Measured forest update/render interactions were 87–114 ms in the full browser run. Mechanism Python Run/Check took approximately 4.2–5.3 seconds; successful offline library checks took 23.7–23.8 seconds and the independent check 26.9 seconds under concurrent test load. These are observed development-run timings, not production benchmarks. No additional external runtime or package download is required.

## Browser evidence and screenshots

The final manual screenshot review covered the concrete question, bootstrap/per-node inspector, actual tree miniatures, light/dark laboratory, code, library mapping and changed-context retrieval. Text and controls were readable at the tested desktop/laptop sizes. The tally was moved below tree inspection so actual trees appear earlier in the laboratory; the full fitted tree remains available on demand. A final review clarified the distinction between the fixed 15-tree worked diagnosis and the learner's current laboratory settings; the focused visual suite and all nine forest unit tests passed again after that wording change.

- [Final laboratory, laptop/light](../outputs/forest-quality/final-visuals/experiment-1366-light.png)
- [Actual trees, samples and highlighted query path](../outputs/forest-quality/final-visuals/sample-features-path.png)
- [Fifteen varied trees](../outputs/forest-quality/final-visuals/fifteen-varied-trees.png)
- [Question, laptop/dark](../outputs/forest-quality/final-visuals/question-1366-dark.png)
- [Diagnosis, desktop/light](../outputs/forest-quality/final-visuals/diagnosis-1600-light.png)
- [Independent case, laptop/light](../outputs/forest-quality/final-visuals/independent-1366-light.png)
- [Mechanism code](../outputs/forest-quality/browser/05-code-1366-light.png)
- [Offline library bridge](../outputs/forest-quality/browser/06-library-1366-dark.png)
- [Retrieval](../outputs/forest-quality/browser/08-retrieve-1366-light.png)
- [Full browser results](../outputs/forest-quality/browser/results.json), [final visual results](../outputs/forest-quality/final-visuals/results.json), [unit results](../outputs/forest-quality/unit-results.txt), [validation results](../outputs/forest-quality/validation-results.txt), [scope/hash verification](../outputs/forest-quality/scope-verification.json).

## Learner-data verification — explicit exception

All browser suites use disposable learner directories. The real `data/learning.sqlite` and `data/learning.sqlite-wal` retain their exact baseline SHA-256 hashes, preserving the persistent database/WAL bytes. However, **the volatile `data/learning.sqlite-shm` hash changed during this work**. Its cause was not established. It was not overwritten, restored or re-baselined. Consequently, the requested claim that every learner-data file hash is unchanged cannot be made.

| File | Baseline SHA-256 | Final SHA-256 |
| --- | --- | --- |
| learning.sqlite | `b9582b0c71f48c22d533f04752b85f12ed8fb35fea9c352bb634f21dc41a9972` | Same |
| learning.sqlite-wal | `0bb78cc1c9d7bd5b47ff1a1087b2212f863bbfd0d08b0878d96f5bdcaa3656b5` | Same |
| learning.sqlite-shm | `91ead7ba1fc8ab0d5635698a577c809af5790095824b9f7e0ff77d49a2892d1b` | `ff271af465a54541aa123b054a524d649985f74b25d7e1c7802e9a2636775044` |

## Remaining limitations

The small synthetic dataset and fixed held-aside collection support learning experiments, not claims about real-world accuracy or a final untouched production test. Forests are bounded to 15 trees, depth four and three available features. Teaching hard votes and sklearn probability averaging are deliberately different and labeled. Natural-language explanations use the existing self-review workflow. Browser checks establish functioning content and interactions; they do not establish that an actual novice has learned the concepts. Delayed-retention rules are tested, but no multi-day human learning study was performed. The shared-memory hash exception remains unresolved.

## Required confirmations

1. Random Forests is canonical Lesson 05 in the existing curriculum.
2. Lessons 01–04 content and model-specific modules remain unchanged.
3. Random Forests has its own ensemble/disagreement/stability environment.
4. Bootstrap diversity → different trees → aggregation is taught and checked before the library API; actual learner understanding still requires study and assessment.
5. Row sampling and per-split feature randomness are taught as distinct mechanisms.
6. Saved randomness is deterministic and reproducible.
7. Guided interaction remains practice, with existing mastery/evidence semantics.
8. Independent work changes the ensemble problem and requires new investigation and reasoning.
9. No Boosting or other additional algorithm was implemented.
10. No unrelated curriculum expansion occurred. Work stops after Lesson 05.
