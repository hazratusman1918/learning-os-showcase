# Mathematics + Learning from Data — 2 October 2026

Canonical installation: <repo-root>. Stages 1–6 complete. There are **121 experiences / 35 modules / 14 unchanged Project Laboratory briefs**. This expansion adds **32 Mathematics** and **22 Learning-from-Data** experiences. Existing uncommitted work was preserved; no commit or release archive was made.

## Mathematics inventory

1. Expressions, equations & mathematical claims (`math-language`)
2. Functions: meaning, rules & graphs (`math-functions`)
3. Composition & inverse relationships (`math-composition`)
4. Exponential growth, logarithms & scales (`math-exponentials`)
5. Summation, averages & weighted quantities (`math-sums`)
6. Vectors: coordinates, length & displacement (`math-vectors`)
7. Dot products: alignment & weighted sums (`math-dot`)
8. Matrices: shapes & linear maps (`math-matrices`)
9. Matrix multiplication & composition (`math-products`)
10. Transformations, basis vectors & determinants (`math-transformations`)
11. Systems, constraints & identifiability (`math-systems`)
12. Projections & least-squares geometry (`math-projections`)
13. Eigenvectors: invariant directions (`math-eigen`)
14. Change, limits & local approximation (`math-limits`)
15. Derivatives: local change from secants (`math-derivatives`)
16. Derivative rules with meaning (`math-rules`)
17. Chain rule: rates through composition (`math-chain`)
18. Partial derivatives & controlled change (`math-partials`)
19. Gradients, contours & directional change (`math-gradients`)
20. Loss surfaces, minima & gradient descent (`math-optimization`)
21. Random variables & probability distributions (`math-random-variables`)
22. Conditional probability: change the reference group (`math-conditional`)
23. Bayes: updating with base rates (`math-bayes`)
24. Expectation, decisions & loss (`math-expectation`)
25. Descriptive statistics & robust summaries (`math-description`)
26. Variance, standard deviation & covariance (`math-variance`)
27. Sampling, selection & the data-generating story (`math-sampling`)
28. Estimation & sampling variability (`math-estimation`)
29. Confidence intervals & honest uncertainty (`math-intervals`)
30. Hypothesis tests, effect sizes & decisions (`math-testing`)
31. Correlation, confounding & nonlinear dependence (`math-correlation`)
32. Mathematical reasoning capstone: a sensor calibration model (`math-capstone`)

## Learning-from-Data inventory

1. What does learning from data mean? (`data-question`)
2. Observations, features & targets (`data-observations`)
3. Data-generating processes & measurement (`data-process`)
4. Supervised and unsupervised questions (`data-questions`)
5. Baselines: earn complexity (`data-baselines`)
6. Training versus inference (`data-training`)
7. Generalization: beyond the observed sample (`data-generalization`)
8. Train, validation & test: design before fitting (`data-splits`)
9. Leakage: impressive results from invalid information (`data-leakage`)
10. Losses and metrics: quantities with a purpose (`data-losses`)
11. Metrics laboratory: thresholds, prevalence & consequences (`data-metrics`)
12. Underfitting and overfitting: diagnose the gap (`data-overfitting`)
13. Bias–variance intuition across repeated samples (`data-bias-variance`)
14. Learning curves: what would more data change? (`data-curves`)
15. Preprocessing boundaries: fit inside the split (`data-preprocessing`)
16. Feature engineering: useful information at the right time (`data-features`)
17. Pipelines and reproducible experiment records (`data-pipelines`)
18. Cross-validation with groups and time (`data-cross-validation`)
19. Distribution shift: a changing future (`data-shift`)
20. Error analysis: turn failures into hypotheses (`data-errors`)
21. Experimental discipline: revision without self-deception (`data-discipline`)
22. Learning-from-Data capstone: a defensible demand experiment (`data-capstone`)

## Architecture and pedagogy

The same manifest schema 1, experience schema 2, definition loader, catalogue generator and lesson route remain canonical. Experience schema 2 now accepts a validated studio variant. Coding lessons retain their original validation and renderer. Studio lessons use meaningful explanations, native MathML notation, worked arguments, missing-step guided practice, changed independent problems, misconception diagnosis, representation checks, self-reviewed justification and mixed retrieval. Mathematics has no required programming tasks. Norms/distance/scaling are consolidated into Vectors to keep the progression at 32 substantial experiences. Sources remain the reviewed per-lesson JSON; the author scripts are staging tools, not a second runtime curriculum.

public/studio-model.mjs validates the mode and performs bounded number/decimal/scientific-notation/fraction checks plus authored exact-token checks. An answer also needs its correct justification choice. No eval or submitted JavaScript expression execution is used. These are not general symbolic-equivalence checks. Native MathML supplies fractions, matrices, operators and expressions without remote fonts or a typesetting package. Worked reasoning fades into a missing-step problem, changed application and later unlabeled-method retrieval. Worked detail expansion, responses, hints, proposed/observed parameters, notes and capstone dossiers persist.

public/studio-labs.mjs produces existing data-chart specifications: affine functions, coordinate vectors, matrix transformations, secants/tangents, equal-loss contours with gradient/descent paths, one-dimensional optimization, repeated sampling and conditional-probability counts. The original numeric chart renderer gains optional equal axis geometry, preserved parametric traversal order and point suppression. Ordinary chart behavior remains unchanged. Axes, legends, descriptions, accessible tables and theme styling come from the existing renderer; there is no second plotting stack.

Data Investigation Labs use deterministic local data and explicit assumptions. Generalization/overfitting fit degree 1–5 polynomials with pivoted elimination to a noisy quadratic population and calculate actual training/unseen MSE. Controls expose training size, noise and flexibility. Learning curves refit at multiple sample sizes. Leakage contrasts a post-outcome lookup with a majority baseline. Metrics uses the disclosed illustrative score model TPR=1−t and FPR=(1−t)³ to calculate expected confusion counts, accuracy, precision, recall and costs. Preprocessing shows train-only versus all-data centering. Shift compares normal covariate densities and explicitly does not infer outcome failure from a marginal shift alone. Proposed parameters remain separate from observed parameters; every parameter change clears the prediction. Revealing requires a written prediction; explanations persist separately. Manipulation is guided practice.

## Capstones and evidence

Mathematical capstone: a sensor calibration memo connects matrix shapes, squared-error objective, chain-rule derivative, least-squares coefficient, residual orthogonality, gradient update and finite-data uncertainty. Independent changed-data checks are separate from the guided derivation and dossier.

Data capstone: a chronological demand investigation specifies units, prediction time, baseline, split, leakage exclusions, metrics, reproducible pipeline, error analysis and limitations. Six saved dossier stages accompany guided and independent Python pipeline tasks. Both reuse the original CodeMirror adapter and isolated Pyodide runner. Run records no assessment evidence. Behavioral checks test train-only fitting, split IDs, predictions, held-out MAE, input checksum, nonmutation, deterministic replay, arbitrary cutoffs, empty partitions and resistance to held-out-target changes. Incomplete starters and an intentionally leaked implementation fail. Reset/restore preserves the prior draft. Pipeline checks and prose review do not certify every scientific claim in the dossier.

Existing competencies.mjs and engine.mjs are unchanged. Studio semantic contracts map conceptual reasoning, independent transfer, diagnosis, self-reviewed explanation and delayed retrieval to existing task slots/evidence kinds. Mathematical solves use quiz/prediction/debug rather than inventing fake code evidence. The data capstone additionally requires independent code evidence in its transfer contract. Guided checks record practice with guided provenance, and cannot meet mapped independent requirements. Hints, solution reveals and corrective feedback record assistance; recent assistance blocks independent checks for 24 hours. Guided pipeline work also blocks independent pipeline qualification for that interval. Written steps are required but explicitly not automatically graded; the selected justification is what is checked deterministically.

Mixed retrieval combines changed contexts/numbers with earlier-concept problems later in each subject. It does not always announce the mathematical technique. Review links open the studio retrieval section, while self-rated review retains the original scheduling behavior. Demonstrated/Retained rules, delayed retention, recovery and old histories are unchanged. Completion remains navigation/study-session information. Current Path resolves math and ml through canonical module metadata into collapsible subjects; no lesson-to-subject UI map was added.

## Pilot findings and repairs

Four Mathematics pilots (Functions, Vectors, Derivatives, Conditional Probability) passed real 1600×1050 desktop interaction checks before remaining authoring. Four Data pilots (Generalization, Leakage, Metrics, Overfitting) likewise passed before rollout. Pilot and final screenshot inspection corrected theme control variables, unequal vector axes, and x-sorting of parametric contour paths. A shared-module syntax/asset allowlist issue was corrected before successful pilot runs. The capstone lifecycle test found an uppercase draft key rejected by the existing validator; lowercase persistence keys fixed it. Solution cancellation/reveal, assisted retrieval, saved feedback and review routing were tested. An editorial pass replaced answer-giving yes/no format instructions with neutral “Answer yes or no.” prompts.

## Verification

- **91/91 unit tests** (84 original tests retained; coding-only assertions remain scoped to coding lessons, and seven studio tests cover the new variant).
- Canonical validation: **121 experiences / 35 modules / 14 project briefs**; catalogue/search consistency passed.
- **54/54 new desktop experience scenarios**: mount, actual controls/geometry, prediction gates, guided checks, hints, state persistence and reload. No required math editor mounts; data capstone reuses the existing editor.
- **5/5 studio lifecycle groups**: independent versus assisted evidence, solution cancellation/reveal, scheduling, review navigation, notation/contours/themes, actual offline Python pipeline positive/negative checks, reset/restore and dossier persistence.
- **12/12 original desktop regression scenarios**, including all ten foundation Python/NumPy solutions/examples, negative checks, timeout, persistence, backup/import, protected APIs, review scheduling and restart.
- **68/68 vendor checksums** plus unchanged editor/license bundle verified. No new runtime dependency.
- Successful new browser reports: **zero external requests and zero page exceptions**. Existing desktop regression reports zero external requests. No mobile runs or screenshots.
- All **67 pre-existing experience SHA-256 hashes unchanged**, including all Developer Foundations and Visual Reasoning files. All **three installed learner-file hashes unchanged**. Tests use temporary LEARNING_DATA_DIR servers, verify identity, and remove only their own validated temporary directory. No production learner state was used as test input.

Evidence: [summary](../outputs/math-data/verification-summary.json), [unit log](../outputs/math-data/unit-final.txt), [validation](../outputs/math-data/validation-final.txt), [54-lesson desktop report](../outputs/math-data/final-studio-browser.json), [lifecycle](../outputs/math-data/studio-lifecycle.json), [original regression](../outputs/math-data/regression/browser-results.json), [integrity](../outputs/math-data/integrity.json). Earlier successful pilot records remain under outputs/math-data.

## Dependencies, performance and limits

No package, wheel, CDN, API or hosted service was added. The local Pyodide lock lists SymPy 1.13.3 plus mpmath 1.3.0, but they are not bundled or loaded for this work. The authored checks do not need a full CAS, so no dependency or cold symbolic-worker cost was accepted. There is no claim to accept arbitrary equivalent algebraic expressions.

The four new runtime JS/CSS files total **31,438 bytes** uncompressed. They are ordinary local modules; content remains per-lesson lazy loaded. Final catalogue is 425,413 bytes and search index 378,320 bytes. Existing Python/plotting dependency footprint is unchanged. Startup test requested neither Matplotlib/SymPy nor the editor bundle.

Local lifecycle samples: curriculum ready 826 ms; selected studio pages ready 126–210 ms; independent pipeline check 4303 ms including isolated worker execution and persistence polling. These are single local observations under development workload, not percentile benchmarks or guarantees. Full per-experience interaction times include many actions and reloads; they are not page-load timings. Pure chart models stay below the existing 500-point-per-series / 12-series bounds and only the displayed chart rerenders.

Limitations: no general CAS, automated proof verifier or prose grader. Numeric/choice checks verify authored contracts, not secure examinations or arbitrary reasoning. Native browser MathML has not undergone screen-reader certification. Polynomial fitting is a small teaching model with bounded degree/data, not a general numerical-analysis package. Synthetic experiments illustrate specified mechanisms; they do not establish real operational/causal facts. Sampling examples use fixed seeded simulations; intervals and testing require their stated assumptions. Independent retrieval is finite authored variation, not an unlimited problem generator. Capstone scientific justification remains self-reviewed. No autocomplete/LSP, plotting-worker redesign, new project briefs, unrelated curriculum roots, Expeditions, mobile work, database migrations or learner-history rewrites were introduced.

## Changed files and continuation

[Exact task file inventory](../outputs/math-data/files-changed.json) lists the 54 new experiences, canonical/generated integration, four studio runtime files, shared renderer/loader/review adjustments, authoring helpers, three new test files, four adapted tests, README and these documents. Git diff includes extensive earlier uncommitted work and must not be treated as this expansion alone. Outputs under outputs/math-data are synthetic test artifacts, not learner exports.

For future edits, change the canonical experience JSON and run node scripts/build-catalogue.mjs, then targeted tests. Author scripts captured staged authoring and should not be rerun over reviewed experiences without an intentional review; final consolidation, neutral response instructions, mixed retrieval and notation edits are already in canonical content. Do not recreate a second installation.

Confirmed: Mathematics is taught through mathematical representations and arguments; Learning from Data is an investigation subject rather than an algorithm catalogue; guided work does not equal independent mastery; Developer Foundations/Visual Reasoning remain byte-identical; no unrelated curriculum/platform/mobile scope was started; learner data remains untouched.

## Desktop screenshots

- [Functions — light](../outputs/math-data/math-functions-light.png)
- [Vectors — dark pilot](../outputs/math-data/math-vectors-dark.png)
- [Derivatives — dark](../outputs/math-data/math-derivatives-dark.png)
- [Conditional probability — light](../outputs/math-data/math-conditional-light.png)
- [Corrected contours — light](../outputs/math-data/math-contours-light.png) and [dark](../outputs/math-data/math-contours-dark.png)
- [Mathematical notation](../outputs/math-data/math-notation-light.png)
- [Metrics — light](../outputs/math-data/data-metrics-light.png)
- [Generalization — dark](../outputs/math-data/data-generalization-dark.png)
- [Leakage — light](../outputs/math-data/data-leakage-light.png)
- [Overfitting — dark](../outputs/math-data/data-overfitting-dark.png)
- [Reused pipeline editor](../outputs/math-data/data-pipeline-editor-light.png)
