# Naive Bayes — Lesson 08 quality review

Canonical: **Supervised Models → 08 Naive Bayes**, `#lesson/sm-bayes-investigation`. Only categorical Naive Bayes was implemented. Functional verification passes; real-file immutability has a documented exception during confirmed concurrent app use. Lesson 09 is not authorized.

## Eight-stage structure

| Stage | Production learning experience |
| --- | --- |
| Question | Twenty component inspections and a high/hot/on query invite reasoning from counts before notation. The Algorithm Primer connects prior → feature evidence → combination → comparison and distinguishes this from Logistic Regression's score/sigmoid mechanism. |
| Mechanism | Begin with 12 PASS and 8 FAIL, then within-class counts such as alarm-on 7/8 versus 1/12. A brief Bayes prerequisite bridge returns immediately to the counts. Add features through Predict → Prepare → Reveal → Explain. Compare running scores before revealing normalization. |
| Experiment | Change query, included evidence, alpha, prior scenario and copied report; pin two runs. Controlled independence tables, actual zero-frequency counts, smoothing and prior-shift comparisons expose consequences. Ordinary multiplication precedes optional log-space disclosure. |
| Diagnose | Examine overconfidence from a copied alarm and a balanced training prior that may mismatch rare deployment failures. Inspect provenance, dependence and the starting belief; features are not automatically deleted. |
| Code | Implement class counts, priors, categorical likelihoods, smoothed counts, log scores and deterministic selection. Checks cover changed frequencies, unseen known-category values, nonmutation, ties and undefined all-zero evidence. |
| Library | Real offline CategoricalNB. Existing mechanism checks gate the bridge. Inspect fitted counts, log priors and likelihoods, then reconstruct scores and compare normalized/log probabilities and predictions. |
| Independent | Seal/route/mark data changes class balance to 6 PASS/14 FAIL, category vocabulary, useful evidence, sparse query and copied source. Require a plan, controlled smoothing/copy/prior comparisons, held-aside inspection, diagnosis, log-score implementation and justification. No best alpha is supplied. |
| Retrieve | Ten changed-context questions cover prior, likelihood direction, multiplication, independence, repeated evidence, zeros, smoothing, logs, prior changes and overconfidence. Existing assistance and delayed-retention rules remain authoritative. |

## Evidence Laboratory and teaching decisions

The distinct visual identity is a pair of vertical evidence ledgers. Cards show class counts, used priors, observed category counts, each added likelihood and running class scores. The query remains visible. Disclosures expose raw/smoothed fractions, all category counts and held-aside predictions. Normalization divides scores by their common total and carries an explicit assumption/estimation caution.

Guided defaults include no features: the learner sees the prior first. Each feature toggle changes the corresponding factor. Prepared changes persist across reload without being silently applied. Two pins retain model settings. A genuine zero likelihood is distinct from numerical underflow; two zero class scores produce no supported posterior or prediction, not a fabricated probability or tie.

The independence experiment uses two exact 32-row joint-count fixtures with identical conditional marginal frequencies. Case A has conditionally independent sources by construction. Case B copies the first report. One positive report gives 75% FAIL; naive multiplication gives 90% after two reports in either case. Joint counts support 90% in A but only 75% in B. The extra confidence can therefore follow an assumption rather than new information. The main saved lab also compares source-only and duplicated evidence.

The zero-frequency experiment uses actual counts: alarm=pulse occurs in **0/12 PASS** and **1/8 FAIL**. Alpha 0, 0.5, 1 and 5 are compared using all three alarm categories in the denominator. Pseudocount intuition precedes the add-one formula. Smoothing addresses sparse estimated likelihoods; it does not repair dependence or invent an unknown category vocabulary.

The prior experiment fixes likelihoods while changing FAIL prevalence from 50% to 1%, reversing the selected query's prediction. These are declared scenarios, not priors fitted to held-aside data. Training prevalence need not represent deployment prevalence.

Log-space disclosure follows the multiplication ledger. It connects products to sums of natural logs, demonstrates underflow with `0.01**200`, and explains normalization by subtracting the largest log score. Logs cannot repair an actual zero likelihood.

Practical guidance covers fast training/prediction, baseline use, suitable small or high-dimensional data, transparent evidence, dependence, overconfidence, smoothing and matching the variant to feature type. A short family disclosure describes CategoricalNB, BernoulliNB, MultinomialNB and GaussianNB. **No Gaussian demonstration or extra variant implementation was added**; the optional demonstration was omitted to keep the core focused.

## Code and offline sklearn bridge

The bundled sklearn runtime is reused, with no dependency downloads or runtime changes. CategoricalNB uses alpha, force_alpha=True, explicit min_categories and optional class_prior. Each feature has a transparent, predefined instrument dictionary; codes are column-local indices, not distances or ordered magnitudes. Only training rows fit counts. Held-aside values and labels cannot alter fitted counts or vocabulary.

Mappings: class_count_ → class counts; class_log_prior_ → prior; category_count_ and feature_log_prob_ → conditional evidence; alpha → pseudocounts; predict_proba → normalized estimates; predict_log_proba → log posterior; predict → class. The prior-only case is handled without fitting zero feature columns. Intentional alpha-zero cases report undefined all-zero evidence explicitly.

## Integration and preserved architecture

New production modules: `public/bayes-model.mjs` and `public/bayes-lesson.mjs`. `scripts/author-bayes.mjs` authors the canonical experience and registers its existing manifest/chapter route. Shared edits are limited to model dispatch, control parsing, lesson rendering/reveal handlers, static asset registration and scoped `.bayes-canonical` CSS. Sidebar expectations increase from seven to eight supervised lessons. README, module outcome and generated catalogues reflect Lesson 08.

No editor, workshop, persistence/recovery, Current Path, competency engine, Demonstrated/Retained rule or assistance-provenance implementation changed. Existing stages, history, pins, evidence recording and Python execution services are reused. The verifier compares saved pre-run hashes/source rather than treating the mature, already-dirty Git checkout as a clean baseline.

## Verification

- **206/206 unit tests pass.** Ten new tests include hand-count checks and all **1,536 offered setting combinations**, normalization, zeros, training-only fitting, independence and existing competency semantics.
- Canonical validation: **129 lessons**, 35 modules, 14 projects; all experiences and generated catalogues validate.
- **All eight Lesson 08 browser stages pass**, plus Current Path. Negative starter/leakage checks fail as intended; corrected code succeeds. Run creates no assessment evidence; guided checks remain practice.
- Real offline sklearn agreement: **192 settings** across both datasets, four alphas, three priors, four queries and both copy states. Maximum posterior difference: **7.771561172376096e-16**. Scores agree across all 192 settings; posterior and prediction agree for the 186 settings with supported evidence. In the six all-zero cases, both class log scores are −∞. The lesson wrapper deliberately withholds the estimator's argmax label rather than treating an undefined normalization as a valid prediction.
- Browser coverage includes staged evidence, normalization/duplicate prediction gates, pins, smoothing, prior reversal with unchanged likelihoods, independent reasoning/code, retrieval delay, pending-state reload and keyboard draft persistence. All eight stages were captured in dark/light at **1366×768 and 1600×900**. No horizontal overflow, unexpected browser errors, failed requests or external requests.
- Additional edge browser checks pass: removing evidence, suppressing an inactive copied factor, keyboard select control, the real offline prior-only library branch, undefined evidence and the changed-case count table. [Edge results](../outputs/bayes-quality/edge-browser/results.json), [changed counts](../outputs/bayes-quality/edge-browser/independent-counts.png), [undefined evidence](../outputs/bayes-quality/edge-browser/undefined-evidence.png).
- All **seven prior-model browser regressions pass**: Linear Regression, Decision Trees, Logistic Regression, kNN, Random Forests, Gradient Boosting and SVM. The established desktop suite passes **12/12 checks**, including real Python/NumPy, navigation, persistence/restart, backup/import, review scheduling and runner isolation. No unexpected errors or external requests. [Regression summary](../outputs/bayes-quality/final-regression-summary.json), [desktop checks](../outputs/bayes-quality/desktop-regression/browser-results.json).

Measured evidence reveals took 101–165 ms; mechanism runs 7.2–7.7 s; successful library checks 18.3–28.0 s; independent check 28.2 s. The two 96-case agreement batches took 35.2–36.6 s each. These are browser-test wall times including worker/package startup, with some regression work concurrent, not isolated benchmarks or latency guarantees. Existing runtime time allowances were reused.

## Learner-data safety and historical record

Every browser test uses an isolated temporary learner directory. Real learner files are read only for hashes, never opened through SQLite, replaced, deleted, checkpointed or used for tests.

The main database matched the Lesson 07 closeout at this run's start. WAL and SHM already differed from that earlier closeout **before Lesson 08 work began**. This discrepancy was reported and preserved; it is not silently treated as a passing historical comparison. The original Lesson 08 baseline remains intact. Intermediate checks passed, but the final hash check found new WAL and SHM changes; the main database hash still matched. **Real-file immutability did not pass.** The user confirmed that the real Learning OS app was open or used concurrently. That is consistent with WAL/SHM activity, but exact process attribution was not established. Every test server explicitly used a temporary LEARNING_DATA_DIR. No real database was opened through SQLite for this investigation, and no files or baseline hashes were replaced. The process responsible for historical changes remains unidentified. Earlier SHM-only observations and the disposable SQLite fixture remain in prior closeouts; the fixture demonstrates a possible mechanism, not attribution.

The scope verifier confirms **150 protected files**, including all **128 prior experiences and Lessons 01–07 model-specific modules**, remain byte-for-byte unchanged. Prior manifest/chapter entries and existing evidence operations are preserved. See the final per-file hashes, original baseline and explicit historical comparison below.

## Screenshots and evidence

- [Algorithm Primer](../outputs/bayes-quality/browser/algorithm-primer.png)
- [Evidence Laboratory](../outputs/bayes-quality/browser/evidence-laboratory.png), [stepwise ledger](../outputs/bayes-quality/browser/evidence-ledger.png), [normalization](../outputs/bayes-quality/browser/normalization.png)
- [Independence experiment](../outputs/bayes-quality/browser/independence-experiment.png), [zero counts and smoothing](../outputs/bayes-quality/browser/zero-and-smoothing.png), [log evidence](../outputs/bayes-quality/browser/log-evidence.png)
- [Mechanism, laptop dark](../outputs/bayes-quality/browser/02-mechanism-1366-dark.png), [independent case](../outputs/bayes-quality/browser/07-independent-1600-light.png), [retrieval](../outputs/bayes-quality/browser/08-retrieve-1600-dark.png)
- [Browser results and timings](../outputs/bayes-quality/browser/results.json), [library output](../outputs/bayes-quality/browser/library-output.txt), [independent output](../outputs/bayes-quality/browser/independent-output.txt)
- [Sklearn agreement batch 1](../outputs/bayes-quality/browser/sklearn-agreement-0.txt), [batch 2](../outputs/bayes-quality/browser/sklearn-agreement-96.txt)
- [Unit results](../outputs/bayes-quality/unit-results.txt), [validation](../outputs/bayes-quality/validation-results.txt), [scope verification](../outputs/bayes-quality/scope-verification.json), [original baseline](../outputs/bayes-quality/baseline.json), [historical comparison](../outputs/bayes-quality/historical-data-comparison.json), [this-run learner-data investigation](../outputs/bayes-quality/learner-data-investigation.json)

## Remaining limitations

Small synthetic categorical cases and fixed vocabulary; no arbitrary data import or generic production classifier. Probabilities are not calibrated guarantees. Repeatedly inspected held-aside rows are development data, not untouched final evaluation. Written justifications remain self-reviewed, not automatically understood. Deterministic/browser checks do not establish human understanding or multi-day retention. Keyboard/layout checks are not formal screen-reader certification. Historical WAL/SHM attribution remains unknown. This run also has a documented real-file immutability exception during confirmed concurrent app use.

## Required confirmations

1. Naive Bayes is canonical Lesson 08.
2. Lessons 01–07 remain unchanged.
3. Naive Bayes has its own evidence-accumulation environment.
4. Prior → likelihoods → combined evidence → posterior is taught before the library API; mechanism checks gate the bridge.
5. Conditional independence is demonstrated with joint-count and copied-evidence comparisons.
6. Zero frequency and smoothing are demonstrated using actual counts.
7. Logs appear only after ordinary probability multiplication in the teaching sequence.
8. Guided work remains practice under unchanged evidence semantics.
9. Independent work changes class balance/evidence structure and requires new reasoning.
10. No other algorithm was implemented; family variants are brief explanatory context only.
11. Test learner-data isolation remains intact. **The separate requirement that all real files remain unchanged is not confirmed:** WAL and SHM changed while the user reports concurrent real-app use. The main database is unchanged; original hashes and the failed verifier are preserved.
12. No unrelated curriculum expansion occurred. Work stops after Naive Bayes; Lesson 09 awaits personal inspection and approval.


