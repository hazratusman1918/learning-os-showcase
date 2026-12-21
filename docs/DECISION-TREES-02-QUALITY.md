# Supervised Models · 02 Decision Trees

Quality pass and canonical promotion: 10 October 2026. Exactly one algorithm is promoted. Lesson 01 was personally approved before this work; Lesson 03 remains unauthorized until the user inspects and approves Lesson 02.

## What changed from the prototype

The existing `sm-tree-investigation` ID, eight-stage shell, dataset generator, bounded tree fitting, experiment state and assessment engine are retained. The lesson is now canonical Lesson 02 in the `supervised-decision-trees` chapter. No parallel routing or curriculum source was introduced. Linear Regression's lesson JSON, teaching module, manifest entry and first chapter remain unchanged.

The prototype's formula-first introduction and indented text tree were replaced in the canonical tree view by a four-component classification primer, actual node-and-arrow tree diagrams, highlighted root-to-leaf calculations, a class-composition chart, a prediction-gated candidate laboratory, and a calculated shallow/deep diagnosis. This follows **question → partition → group quality → repeated questions → path → leaf → prediction**, rather than copying the line/residual/loss sequence.

## Final learning flow

| Stage | Teaching and interaction |
| --- | --- |
| Question | Four measured components pose a PASS/FAIL decision. A simple threshold creates two groups before naming split, root, node, branch or leaf. The Algorithm Primer defines supervised classification and explains useful applications and limitations. The separate live dataset and its normalized measurement indices are identified explicitly. |
| Mechanism | Compare separated and mixed class groups visually. Gini is named only after mixing has meaning. An optional calculation derives 0, 0.375 and 0.5 from small counts and explains weighting by child size. One observation follows the actual current questions to a majority leaf. A brief worked search bridge prepares the later code task. |
| Experiment | Six candidate questions across x and z require a prediction before groups/scores appear. Each result lists actual training row IDs, child class counts, both child Gini scores, weighted impurity and improvement. The root/depth controls retain their separate predict/prepare/reveal cycle and optional free exploration. |
| Diagnose | A fixed, computed shallow/deep comparison uses the real guided dataset. The deeper tree isolates exceptional training row r18 and worsens held-aside performance. A misclassified validation row has its complete path highlighted, with actual training leaf counts and a majority prediction explanation. |
| Code | Preserve implementation of `split_groups` and binary `gini`, including boundary convention, order and nonmutation. Connect these to size-weighted candidate evaluation. Independent work extends them into deterministic midpoint best-split search; no full recursive library clone is required. |
| Library | Real offline `DecisionTreeClassifier` fits training rows, uses `max_depth`, exports its questions, and reports the selected input's `decision_path`, final `apply` leaf and prediction. The manual teaching root is explicitly distinguished from the library's automatic root search. |
| Independent | The useful signal moves from x to z. Learners inspect the new labels, predict candidate quality, choose and compare questions, control complexity, explain the result and implement train-only split search. The guided case remains separately saved. The introduction no longer gives away which feature is useful. |
| Retrieve | Eight questions cover mixing, a changed two-question path, equality at a threshold, moving a threshold, majority leaves, overfitting and reassessing useful features. Original first-two positions and the existing delayed evidence rules are retained. |

The lesson briefly acknowledges numerical-target trees but teaches binary classification only. It contains no core discussion or implementation of ensembles or other algorithms. Just-in-time terminology replaces the prototype's formula-first explanation; there is no rendered glossary wall.

## Model-specific visuals and reasoning

- Small primer table: one component per row, two inputs available before inspection, later class result.
- Existing numeric scatter chart: circles/squares separate fitting and held-aside rows, labels identify class 0/PASS and 1/FAIL, a boundary shows the chosen root, and selecting a row marks the corresponding point.
- Tree-only chart refinements use integer ticks and explicit temperature/vibration index labels, without changing the shared renderer or Linear Regression plot.
- Actual fitted tree diagrams reuse the established mechanism renderer. Each node contains its question or predicted class and training class counts. Branches label YES/≤ and NO/>. Selected nodes are highlighted and the textual trace states every comparison, reached leaf and prediction.
- Depth 1, 2 and 5 reveal additional actual questions, stopping when the bounded algorithm has no useful permitted split. Maximum depth is distinguished from the actual grown depth. Two pinned runs show their structures as well as boundaries, errors and selected paths.
- Pure/mixed class bars give impurity an observable meaning before its optional formula. Candidate tables identify the exact observations used in each score.

The diagnostic values are calculated, not invented: root x≤2.5 at depth 1 makes **1/16 training mistakes and 0/8 validation mistakes**. At maximum depth 5, the actual tree reaches depth 3 and makes **0/16 training mistakes and 3/8 validation mistakes**. Additional z≤3 and x≤4.875 questions isolate the unusual training example. A single synthetic split does not establish a universal depth ranking.

## Assessment and runtime findings

Browser negative testing discovered that the prototype's independent tests could accept a search that included validation rows: the original adversarial values did not necessarily move the optimal cut. Two new tests now ensure validation inputs cannot create candidate thresholds or make an unsplittable training set splittable. The function contract, solution, tie rules, task ID, evidence mapping and independent threshold are unchanged.

Library checks now verify that the fitted root received exactly the training count, enforce the configured depth bound, and check the selected path starts at the root and ends at a true leaf. Valid solutions pass and all-data implementations are rejected. Run remains exploration; guided checks remain practice. Immediate independent attempts after guided help remain assisted under the existing rule. Prose quality remains self-reviewed.

A concurrent browser run exposed a real watchdog mismatch: the runner allows 60 seconds for scikit-learn, while the app previously stopped waiting at 25 seconds. The app now uses the existing heavy-runtime 65-second outer allowance for scikit-learn as well as Matplotlib. Ordinary runs keep their existing limits. This is a one-condition timeout repair, not a new runner architecture, dependency or evidence rule. A deliberately delayed sklearn Run is included in final verification to exceed the old 25-second cutoff.

## Verification and artifacts

- [Unit results](../outputs/tree-quality/unit-tests.txt): 155 tests, including numerical partitions/weighted scores, nonmutation, held-out-label isolation, majority paths, actual depth comparison, changed-feature advantage, canonical metadata and existing competency/persistence rules.
- [Content validation](../outputs/tree-quality/validation.txt): all 123 experiences and generated curriculum/catalogue checks.
- [Decision Tree browser results and timing](../outputs/tree-quality/browser/results.json).
- [Linear Regression full eight-stage regression results](../outputs/tree-quality/linear-regression/browser-results.json).
- [Established desktop regression results](../outputs/tree-quality/desktop-regression/browser-results.json).
- [Scope and learner-data hashes](../outputs/tree-quality/scope-verification.json).

The dedicated Decision Tree browser suite exercises all eight stages in both themes at 1366×900 and 1600×900, selected-row keyboard navigation, exact path highlight counts, candidate gates, depth changes, pin limits, separate cases, real Python and sklearn, leaked implementations, code/selection/stage reload and retrieval scheduling. It blocks external requests and records browser/resource failures. Tests use temporary learner storage rather than the user's database.

Screenshots:

- [Algorithm Primer](../outputs/tree-quality/browser/primer-expanded.png)
- [Candidate split laboratory](../outputs/tree-quality/browser/candidate-splits.png)
- [Misclassified training component](../outputs/tree-quality/browser/misclassified-training-path.png)
- [Deep-tree validation path](../outputs/tree-quality/browser/deep-validation-path.png)
- [Light laptop experiment](../outputs/tree-quality/browser/03-experiment-1366-light.png)
- [Dark desktop diagnosis](../outputs/tree-quality/browser/04-diagnosis-1600-dark.png)
- [Offline library bridge](../outputs/tree-quality/browser/06-library-1600-light.png)
- [Independent changed-feature case](../outputs/tree-quality/browser/07-independent-1366-dark.png)
- [Retrieval](../outputs/tree-quality/browser/08-retrieve-1366-light.png)
- [Current Path](../outputs/tree-quality/browser/09-current-path-1366-light.png)

## Final results and performance

The clean final browser run passed all eight stages plus Current Path, with 36 light/dark layout snapshots across laptop and desktop sizes. Browser errors, failed requests and external requests were all empty. No horizontal overflow was observed. The established desktop suite passed all 12 checks; the approved Linear Regression lesson passed its full eight-stage regression suite. Final unit results: 155 passed, zero failures.

Measured basic Python checks/runs took 2.9–5.5 seconds. Successful normal library checks took 20.7–21.6 seconds; the intentional leaked-library rejection took 26.8 seconds. A deliberately delayed sklearn Run completed successfully in 47.4 seconds, beyond the former 25-second outer cutoff and within the existing heavy-runtime allowance. These are local run measurements, not guaranteed latency. The new tree teaching module is 13,139 bytes uncompressed; no plotting system or dependency was added.

The earlier failed runs identified the independent-test gap and watchdog mismatch described above. A final test-only Current Path selector was corrected to the existing `.current-context` element; the application navigation itself did not need repair. The final report links the successful run.

## Scope and limitations

SHA-256 verification protects 122 other lesson files, including Linear Regression, and its teaching module. Existing tree/regression dataset and mathematical model functions are unchanged. The original investigation binder is unchanged except for the tree-only candidate-reveal handler, which stores a draft and records no mastery evidence. Competency/evidence engines, editor/workshop, persistence/recovery and Current Path architecture are unchanged. All three learner database files retain their hashes. The canonical tree chapter/title and shared validation/header dispatch are updated through existing metadata and rendering paths.

This is a synthetic binary-classification investigation and a browser/content quality review, not a novice usability study or a general-purpose tree trainer. The candidate laboratory illustrates six cuts; independent code searches all training midpoints. Diagrams use readable indented node-and-arrow geometry rather than a wide full binary layout. Written reasoning remains self-reviewed. Retention delays are covered by existing controlled-time tests, not a real 24-hour wait. Existing learner history is preserved, not invalidated retroactively.

Confirmed: Decision Trees is canonical Lesson 02; Linear Regression content is unchanged; its teaching is specific to partition/purity/path reasoning; mechanism understanding precedes the library; guided exploration remains practice; independent work changes the useful feature; no other algorithms were implemented; no unrelated expansion occurred. Stop here until the user personally approves Lesson 02.
