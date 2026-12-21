# Supervised Models 13–14 — combined implementation closeout

Completed canonical Lesson 13 Support Vector Regression and Lesson 14 Diagnosing Model Failure. Stop after Lesson 14; the Supervised Modeling Capstone remains unimplemented. This is software and educational-content verification, not evidence that a human learner has understood or retained the material.

## Canonical integration and execution order

The original catalogue contained 133 lessons. Lesson 13 produced 134; Lesson 14 produced 135. Canonical validation confirms the sequence Polynomial Regression → Support Vector Regression → Diagnosing Model Failure, with routes `/#lesson/sm-svr-investigation` and `/#lesson/sm-failure-diagnosis`. Existing 133 manifest entries and curriculum chapters are preserved, with only the supervised outcome extended and the two new chapters inserted. No unrelated algorithm, project or curriculum expansion was implemented.

Lesson 13 was completed and passed its intermediate checkpoint before Lesson 14 began. The checkpoint included 263 units, 144 genuine sklearn refits, its complete eight-stage browser flow, the existing SVM browser regression and 96 solver comparisons, 134-lesson validation, vendor checks, all 194 protected sources and all three learner-file hashes. See [checkpoint](../outputs/supervised-13-14-quality/lesson13-checkpoint.json). There was no approval pause between the lessons.

## Delivered experiences

SVR uses the ε-Tube & Support Vector Laboratory: real fitted linear/RBF functions, epsilon boundaries, solver support identities, signed dual coefficients and fitted-coordinate reconstruction, C/epsilon/gamma/scaling investigations, baseline/error comparisons, convergence rejection, pins/history and a changed facility-heating case. The tube is explicitly not a prediction interval. Its bounded grid retains 144 actual sklearn states; 137 converge and seven are rejected by the UI with their warnings preserved.

Model Failure Detective is an evidence-led workspace: original claim, hypothesis-gated evidence cards, confusion/threshold metrics, real continuous scores, regression residuals and actual-versus-predicted charts, sample-counted slices, nine actual learning-curve fits per view, unavailable-information controls, shifted-input comparisons and a persistent investigation journal. Its municipal-demand case changes domain, geometry, scales, groups and noise, and accepts multiple evidence-supported diagnoses. Classification thresholds change the decision policy, not the fitted score model.

Both have eight stages, negative coding checks, real offline library bridges, independent computations and fourteen retrieval prompts. Guided checks remain practice, ordinary Run does not record assessment evidence, written reasoning is self-reviewed, and existing assistance and delayed Demonstrated/Retained rules remain authoritative. No competency, scheduling, persistence or recovery engine was changed.

See [Lesson 13 report](SUPPORT-VECTOR-REGRESSION-13-QUALITY.md) and [Lesson 14 report](MODEL-FAILURE-DIAGNOSIS-14-QUALITY.md) for stage walkthroughs and lesson-specific methods.

## Files

New production files: `public/svr-model.mjs`, `svr-grid.mjs`, `svr-lesson.mjs`, `failure-model.mjs`, `failure-classifier.mjs`, `failure-lesson.mjs`; the two scoped canonical experience JSON files; authoring/generation/runtime-verification scripts for each lesson; separate unit and browser suites; individual reports and this closeout. Evidence and reproducible verification helpers are under `outputs/svr-quality/`, `outputs/model-failure-quality/` and `outputs/supervised-13-14-quality/`.

Necessary shared modifications: investigation model/UI dispatch, server static allowlist, scoped lesson CSS, lesson manifest, curriculum, generated lessons/catalogue/search index, two sidebar count assertions and README. Original shared snapshots are retained in the combined evidence directory. Existing lesson-specific source files and all original experiences are protected by the original hash baseline.

## Numerical and software verification

- 273/273 cumulative unit tests passed; zero failures.
- Canonical validation passed at 135 lessons; all generated catalogue artifacts agree.
- 73/73 bundled runtime files verified.
- 290 new enumerated professional comparisons: SVR 144 refits with maximum prediction difference 0; Model Failure 144 QR/sklearn regression fits plus two classifier refits, maximum difference 5.638867150992155e-11. All use the existing bundled sklearn 1.6.1 runtime, without downloads or replacement runtimes.
- Prior enumerated comparison totals reported by the freshly executed harnesses: svm 96; bayes 192; ridge 112; lasso 128; elastic 560; polynomial 936. Ordinary library demonstrations are additional and are not inflated into this count.
- Complete eight-stage Lesson 14 flow passed after corrections; Lesson 13 was rerun successfully after Lesson 14 integration. Supplemental sidebar/theme/keyboard/reload and actual regression library checks passed.
- 12/12 established desktop checks passed.
- No unexpected browser errors, failed requests or external requests were recorded in successful suites. Deliberately incorrect Python and adversarial CSP fixtures remain expected negative checks.

| Prior canonical lesson | Final browser result | Duration |
|---|---|---|
| 01 · linear | Pass | 142.2 s |
| 02 · tree | Pass | 208.0 s |
| 03 · logistic | Pass | 109.7 s |
| 04 · knn | Pass | 123.2 s |
| 05 · forest | Pass | 150.0 s |
| 06 · boost | Pass | 119.4 s |
| 07 · svm | Pass | 191.4 s |
| 08 · bayes | Pass | 135.7 s |
| 09 · ridge | Pass | 246.9 s |
| 10 · lasso | Pass | 328.2 s |
| 11 · elastic | Pass | 871.7 s |
| 12 · polynomial | Pass | 967.8 s |

Source results: [final summary](../outputs/supervised-13-14-quality/final-summary.json), [unit output](../outputs/supervised-13-14-quality/final-unit.txt), [canonical validation](../outputs/supervised-13-14-quality/final-canonical.txt), [vendor integrity](../outputs/supervised-13-14-quality/final-vendor.txt), [prior browser batch](../outputs/supervised-13-14-quality/regressions-linear.json), [new browser queue](../outputs/supervised-13-14-quality/final-new-browser-queue.json).

## UX and performance

Both lessons were captured at 1366×768 and 1600×900 in light and dark themes, with automated overflow assertions and actual interaction states. Selected rows, pending changes, two pins, code drafts, saved evidence/journal, reload and keyboard behavior were exercised. Supplemental screenshots show the curriculum sidebar. Representative screenshots were visually inspected; this is not a claim of exhaustive human usability testing.

New SVR grid payload: 301051 bytes; classifier payload: 81252 bytes. These are local fitted-state artifacts. Browser reveal operations reconstruct or fit bounded models rather than launching arbitrary SVR optimization. Recorded SVR operation times range from 86 to 11897 ms; Lesson 14 from 72 to 11848 ms (mixed reveal and Python operations, not a universal responsiveness benchmark). Detailed stage timings are in each browser result.

## First-attempt failures and corrections

The initial SVR renderer had a nested-expression syntax error, fixed before successful browser execution. Sandbox loopback access returned EACCES; tests were rerun with loopback permission and isolated data, without changing product networking. An overlapping startup attempt is retained.

Lesson 14's initial prerequisite referenced a nonexistent lesson and was corrected to the existing data-metrics ID after canonical validation rejected it. A negative leakage test revealed that constant majority-class predictions can remain unchanged despite contaminated fitting. The tests were strengthened to independently verify training-only scaler means and fitted coefficient isolation. The first failed browser evidence is preserved. A later concurrent valid library run hit the existing 60-second limit; final browser flows were serialized and the limit was not changed. No passing criterion was weakened and no historical evidence was rewritten.

## Strict preservation against the original combined baseline

194/194 originally protected files are unchanged. All Lessons 01–12 and the original project/curriculum experiences retain their protected source bytes. The intermediate and final comparisons use the same original Lessons 13–14 baseline, never a replacement.

Original baseline timestamp: **2026-10-15T18:09:31.0159999Z**. Final comparison: **2026-10-16T03:38:34.1755581Z**. Main application ports were inactive and all three learner files were opened simultaneously with FileAccess.Read and FileShare.None. Hashing never opened SQLite. Every test server used a temporary LEARNING_DATA_DIR; the desktop restart check reused only its own isolated fixture. No real database, WAL or SHM was deleted, restored, overwritten, checkpointed or repaired.

| Learner file | Original SHA-256 | Final SHA-256 | Comparison |
|---|---|---|---|
| learning.sqlite | cdd5e6750cf22c50cdd67860469576f579acdb2629e8fcec41e2e93db303067d | cdd5e6750cf22c50cdd67860469576f579acdb2629e8fcec41e2e93db303067d | Match |
| learning.sqlite-wal | fe35b3f2b3c39dd669cc0e0556c7e729a09b4db6431e1452081115c74b6234d1 | fe35b3f2b3c39dd669cc0e0556c7e729a09b4db6431e1452081115c74b6234d1 | Match |
| learning.sqlite-shm | 9ff8adba17d5ca6de3e8ca15c0d42751e98633c9cac0b3dba5d24354b7fc5466 | 9ff8adba17d5ca6de3e8ca15c0d42751e98633c9cac0b3dba5d24354b7fc5466 | Match |

Evidence: [original baseline](../outputs/supervised-13-14-quality/original-inactive-baseline.json), [separate original copy](../outputs/supervised-13-14-quality/original-inactive-baseline-copy.json), [final exclusive-read comparison](../outputs/supervised-13-14-quality/final-data-20261016T033834168Z.json), [protected-source comparison](../outputs/supervised-13-14-quality/source-check-1792121907013.json). All three files match strictly; this is not inferred from a test server's isolation alone.

Historical context remains unchanged: Lesson 11's main database matched its original baseline, but WAL/SHM did not after confirmed real-app use; exact writer attribution was not established and no repair/rebaseline occurred. Lesson 12's separate original baseline passed all three comparisons. The new combined-run baseline was captured later and is not a correction to either historical record.

## Limits and handoff

These deterministic synthetic scenarios do not establish real-world laws, causality, fairness, calibrated uncertainty or deployment readiness. Small positive counts limit slice interpretation. Repeated development selection needs a fresh final test. Written reasoning remains self-reviewed. SVR is a bounded precomputed grid; nonconverged settings are rejected. Diagnostic high-degree extrapolation can be very poor despite finite, moderately conditioned fitting (worst tested condition bound 1910.419); this is shown as failure evidence, not a recommended model.

All requested implementation and verification work through Lesson 14 is complete. The next step is personal learner-side inspection. No Lesson 15 or capstone was started.
