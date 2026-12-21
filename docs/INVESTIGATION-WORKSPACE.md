# Supervised Models investigation prototypes — 4 October 2026

**Update, 6 October 2026:** Linear Regression is now canonical Lesson 01; Decision Trees remains a prototype. The architecture below is preserved. See [the canonical lesson handoff](LINEAR-REGRESSION-01.md) for the current primer, curriculum placement and verification.

Original prototype scope: exactly two experiences, `sm-linear-investigation` and `sm-tree-investigation`. The remaining Supervised Models curriculum is not authored. The subject is labeled **Supervised Models · prototypes** and its outcome explicitly describes the limited availability. Existing Project Laboratory briefs remain unchanged.

## Architecture

Canonical content remains manifest schema 1 plus per-experience schema 2. The additive `investigation` variant is validated by `public/investigation-model.mjs`, normalized by the existing lesson definition loader, and projected through the existing catalogue/search builder. There is no additional route or curriculum source.

`public/investigation-ui.mjs` renders and binds a focused stage workspace. It reuses the existing chart renderer, MathML notation helper, CodeMirror adapter, Python runner, save queue, evidence engine and competency status presentation. `public/investigation.css` supplies desktop-only layouts. The old scroll-position tracker delegates investigation stage restoration to this workspace. Current Path uses canonical chapter metadata; it has no special lesson-ID mapping.

The shared chart renderer adds optional per-series connections and circle/square/no-marker styles plus direct point labels. Existing defaults remain unchanged. Regression uses the same renderer for its prediction line and selected residual segment; tree data show explicit class labels and a root boundary. A semantic nested list represents a tree's split decisions, class counts and highlighted path; it is not a second plotting framework.

## Linear Regression stages

1. Question: a synthetic sensor calibration problem, fixed training/validation split.
2. Mechanism: one prediction, observed minus predicted residual, squared contribution, mean loss, and training gradient formulas.
3. Experiment: slope, intercept, learning rate, training outlier, and one gradient update. Important changes use a written prediction, a prepared proposal, and an explicit reveal. Current results remain unchanged until reveal. Linked row selection connects observed value, prediction, residual and calculation. Total training squared error and MSE are visible.
4. Diagnosis: a perfectly fitted short training range fails in a different operating region; the task asks for the supported explanation and a diagnostic next step. The fixed diagnostic example is separate from the saved experiment.
5. Code: implement prediction and MSE with boundary checks.
6. Library: unlocked by a passing guided mechanism check; real locally bundled `LinearRegression` fits the current training snapshot and reports validation MSE.
7. Independent: a changed input range and decreasing calibration relationship; learner plans an investigation, adjusts the model, justifies choices and implements training-only least squares. Checks exercise varied slopes/intercepts, held-out-target invariance, nonmutation and degenerate inputs.
8. Retrieval: changed conceptual quantities and training-boundary reasoning, using existing delayed qualification.

## Decision Tree stages

1. Question: synthetic binary inspection classification.
2. Mechanism: partition at `feature <= threshold`, weighted Gini, majority leaves, and deterministic tie handling.
3. Experiment: choose root feature and threshold; compare candidate group sizes/impurity and vary depth. Deeper nodes greedily choose training-only splits. The synthetic label exception creates an observable shallow/deep generalization difference.
4. Diagnosis: distinguish training improvement from validation deterioration and explain an individual majority-leaf misprediction.
5. Code: implement ordered nonmutating partitioning and binary Gini.
6. Library: actual offline `DecisionTreeClassifier` with a text tree and validation error. Its automatic root search is explicitly distinguished from the manually constrained teaching tree.
7. Independent: useful signal moves to another feature. Learner plans, chooses and diagnoses a model and implements best-split search across both features, with deterministic ties and validation-label exclusion.
8. Retrieval: changed Gini counts and split-boundary reasoning.

## Persistence and comparison

A versioned JSON string lives in the existing `state.drafts[lessonId + '-investigation']`; no database or export schema migration is introduced. Guided and independent cases keep separate settings, selected row, prediction, proposed change, explanation, plan, answers, code/library drafts, reset recovery drafts and output. Stage and mode persist. Dataset and fixed split reconstruct deterministically from model kind and case; no random resampling occurs on view changes or reload.

History retains the latest eight revealed experiments. Two pinned settings/results can be compared with rendered model views. Pins retain case and parameter context; adding an outlier is labeled as a training-data change. This is a bounded learning comparison, not a general experiment-management service.

Editor changes, notes and written responses use the existing debounced save queue; stage/model changes use immediate saves. A pending proposed experiment survives reload. Unprepared form changes are not committed experiment settings. A malformed saved workspace falls back to a fresh workspace view without changing other learner data.

## Evidence

Slider/control changes, row selection, pinning, stage navigation and Run produce no competency evidence. Saved guided interpretations, diagnosis and guided/library code checks are practice. Independent conceptual choices and model adequacy record quiz/debug evidence; independent code checks record code evidence. Written interpretation is explicitly self-reviewed and cannot be automatically certified by prose length.

Hints, corrective feedback and guided mechanism/library checks retain assistance provenance; recent assistance prevents subsequent checks from qualifying as unassisted for 24 hours. The existing competency engine alone decides Demonstrated and Retained. Retrieval is routed back into the workspace and scheduled through the existing scheduler; early retrieval cannot bypass the delayed requirement.

Independent assessment states its fixed-case validation criterion and checks the model result, choices, plan/explanation presence, and separate executable implementation. These are finite educational tasks, not secure examinations or proof of professional scientific competence.

## Offline runtime and limits

The installed Pyodide 0.27.7 lockfile pins scikit-learn 1.6.1, SciPy 1.14.1, OpenBLAS 0.3.26, joblib 1.4.0 and threadpoolctl 3.5.0. `scripts/bundle-supervised.mjs` verifies every downloaded and pre-existing dependency against that lockfile. `docs/SUPERVISED-BUNDLE.json` records versions, sizes, hashes and source; the main vendor checksum inventory includes these assets. Upstream wheel notices are retained under `public/vendor/pyodide/licenses/supervised` (including SciPy's bundled third-party notices).

Added compressed runtime assets total 26,063,859 bytes (24.86 MiB). They load only for submitted sklearn imports. The isolated runner allows 60 seconds for sklearn cold startup, matching plotting's existing allowance; ordinary runs retain 20 seconds. Core navigation loads no sklearn packages and needs no network.

Limits: fixed small synthetic datasets and authored questions; one manual root with automated child splits; no full decision-region surface, general experiment tracker, automatic prose grader, adaptive tutor, arbitrary dataset upload, or general numerical optimizer. The custom tree and sklearn tree intentionally use different root selection policies. Keyboard checks and desktop Chrome screenshots are not a formal screen-reader certification. Beginner usability still needs the user's personal review. No logistic regression or other model-family rollout was performed.

## Verification

Run `node --test tests/*.test.mjs`, `npm run validate`, and `node tests/investigation-browser.mjs`. The investigation browser suite uses its own temporary `LEARNING_DATA_DIR`, verifies server identity, blocks external requests, exercises real Pyodide/sklearn and deletes only its validated temporary directory. It verifies 1366×768 and 1440×900 layouts, both themes, keyboard row selection, model updates, pending/reload state, comparisons, incorrect/correct diagnosis, independent/guided code, Run/Check, editor restore, assistance, retrieval routing and legacy-lesson navigation. Existing desktop regression remains required because shared renderer/runtime integration changed.

The final user-facing report and screenshots are saved in the chat's outputs directory. Before/after hashes verify all 121 prior experiences and all three installed learner files. Neither installed learner state nor another learner database is used as test input.
