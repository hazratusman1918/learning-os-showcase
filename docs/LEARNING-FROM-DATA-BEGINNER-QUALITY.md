# Learning from Data: beginner-friendliness quality pass

Completed 2026-10-10. Scope: the existing 22 Learning from Data lessons. No major topics, algorithms, dependencies or Supervised Models lessons were added.

## Outcome and teaching pattern

Audited and improved all 22 lessons. The audit covered openings, assumed prerequisites, timing of vocabulary, data provenance, visual meaning, worked steps, prediction, diagnosis, hint progression and independent transfer. Existing assessment contracts and useful tasks were retained; repetitive explanations and thin worked examples were replaced.

The core reading sequence is now: concrete question → visible small dataset and information clock → learner prediction → revealed paper experiment and representation → observation → named meaning → diagnosis and changed-case practice. A short bridge connects prior knowledge. Optional details are closed under **Go deeper**, rather than presented as vocabulary or formula walls.

Each lesson identifies the underlying observation, measured quantities, inputs available before prediction, target, later information and potential leakage. A separate caption distinguishes aggregate table rows (runs, partitions, confusion counts or slices) from individual observations.

| Improvement | Coverage |
| --- | --- |
| Concrete openings, explanations and contextual terminology | 22 lessons |
| Small visible tables and six-part data stories | 22 |
| Paper prediction / experiment / observation / explanation activities | 22 |
| Quantitative charts using the existing renderer | 17 |
| Information-flow diagrams using the existing renderer | 7 |
| Existing adjustable labs with specific prediction/interpretation guides | 10 |
| Rewritten worked-example steps | 91 across 22 lessons |
| Error-diagnosis prompts strengthened | 22 |
| Progressive hints | 3 per item, 462 total |
| Preserved assessment items / mixed retrieval items | 154 / 41 |

Hints progress from directing attention to a method cue to explicit reasoning and an answer. Existing assistance tracking still applies. Guided work is followed by less supported and changed cases; final review removed repeated worked values from baseline, metrics, preprocessing, bias/variance and slice exercises. An ambiguous variance prompt and a subgroup question now include their own context. Existing independent code checks retain varied inputs and leakage rejection.

## Lesson-by-lesson audit and changes

| Lesson | Main weakness addressed / resulting teaching approach |
| --- | --- |
| data-question | Separate predicting missed appointments from proving reminders help; visible visits and action consequences precede vocabulary. |
| data-observations | Machine-day table separates rows from machines, inputs from later outcomes, and incomplete follow-up from confirmed negatives. |
| data-process | Support-ticket recording and closure policies show why recorded labels may differ from actual user experience. |
| data-questions | Store examples distinguish predicting, grouping and causal claims through what evidence each question needs. |
| data-baselines | Compare 91 correct cases with a 90-case majority rule; fit a demand comparator before evaluating it. Worked relative reduction differs from the independent case. |
| data-training | Fit a center on learning rows, freeze it, then apply it to a new record; distinguish estimation from application. |
| data-generalization | Two rules match the same three learning points but disagree on a new one. Both candidate curves are visible; the noisy adjustable lab is explicitly a separate experiment. |
| data-splits | Three lanes link records to fitting, development choices and final confirmation; repeated test consultation invalidates the untouched claim. |
| data-leakage | Perfect historical score leads to timestamp inspection, a copied outcome and boundary repair. Worked reasoning also covers global preprocessing, duplicate/group and future-to-past leakage. |
| data-losses | Two visible errors show absolute versus squared contributions; distinguish fitting loss from usefulness metrics and optional RMSE detail. |
| data-metrics | Missed fraud and false-alert consequences precede denominators. Counts, precision, recall, capacity and costs are connected; F1 stays optional. Separate populations are clearly labeled. |
| data-overfitting | Compare high errors, useful flexibility and a large generalization gap; actual fitted curves remain in the existing lab. Supplied diagnostic scores are labeled illustrative. |
| data-bias-variance | Repeated fitted predictions at one fixed input show systematic miss versus sensitivity before naming them. Scatter points avoid implying time continuity; no decomposition formula dump. |
| data-curves | Read levels and gaps together, compare a flat-high changed case, then choose another experiment rather than promise that more data must help. |
| data-preprocessing | Wrong/right flows and computed centers 5 versus 1 make held-out influence explicit, even without labels. Independent measurements differ from the worked example. |
| data-features | Construct a trailing feature only from completed days; inspect timestamps and target-derived summaries. Target encoding is explained inline where the task uses it. |
| data-pipelines | Compare data identity, split, fitted state, settings and score definitions; exact reproduction does not validate a leaked experiment. |
| data-cross-validation | One lucky split motivates five explicit held-out/fitting assignments; each fold refits every learned step and overlapping rounds are not independent studies. |
| data-shift | Earlier 10–30°C forecasts and future 35–45°C forecasts show unsupported inputs. Input change alone is not proof of harmful prediction; outcome evidence is still needed. |
| data-errors | Keep subgroup counts alongside equal rates; inspect failures, labels, measurement issues and tradeoffs. Independent rural/urban counts change the case. |
| data-discipline | Comparable run records distinguish a feature effect from changed data; preserve failed runs and separate exploration from confirmation. |
| data-capstone | Visible development days, fitted mean, validation MAE and a reserved final role support a defensible dossier. Explain the existing function's cutoff behavior and the limits of a disclosed historical example. |

## Browser and manual review

First applied the pattern to ten representatives: observations, generalization, splits, leakage, metrics, overfitting, curves, preprocessing, shift and capstone. Their 40 theme/layout combinations passed before extending the pattern to the other twelve.

The complete sweep covered all 22 lessons at 1366×900 and 1600×900 in light and dark themes: **88 combinations passed**. A final six-lesson sweep covers the adjusted changed-case exercises and visible held-out marker: **24 additional combinations**. Tests inspect the actual browser-rendered page, tables and SVG text bounds; they also exercise persisted prediction/explanation drafts, progressive hints, live prediction gates, guided submissions and retrieval availability. No page/table horizontal overflow, browser errors or external network requests were observed.

Manual screenshot inspection included all ten representatives, worked capstone reasoning, both themes, the full laptop page, cross-validation and bias/variance. Findings repaired: aggregate versus observation row ambiguity; leakage count axis exceeding 100; inappropriate connecting lines in preprocessing and repeated-sample plots; missing second candidate curve; misleading flow wording; light-theme table-label contrast. Table-label styling is scoped to the new data reading section.

Screenshots and machine-readable results:

- [Pilot results](../outputs/data-quality/pilot/results.json)
- [Full browser results](../outputs/data-quality/full/results.json)
- [Final changed-case results](../outputs/data-quality/targeted/results.json)
- [Observations, light laptop](../outputs/data-quality/full/data-observations-light-laptop.png)
- [Observations, dark laptop](../outputs/data-quality/full/data-observations-dark-laptop.png)
- [Generalization, both candidate rules](../outputs/data-quality/targeted/data-generalization-light-experiment.png)
- [Leakage, dark](../outputs/data-quality/full/data-leakage-dark-experiment.png)
- [Preprocessing, light](../outputs/data-quality/targeted/data-preprocessing-light-experiment.png)
- [Metrics worked reasoning](../outputs/data-quality/targeted/data-metrics-light-worked.png)
- [Capstone worked reasoning](../outputs/data-quality/full/data-capstone-light-worked.png)
- [Offline pipeline editor](../outputs/data-quality/runtime/data-pipeline-editor-light.png)

## Tests, contracts and learner-data verification

- `npm test`: **150 passed, zero failures**. New checks cover ordering/disclosure, valid and invalid justifications, confusion counts, error arithmetic, repeated-sample variance, train-only centering, disjoint folds, malformed content and escaped prose. Existing mastery, retention, migration, persistence and Mathematics tests pass.
- `npm run validate`: all **123 experiences**, curriculum and generated catalogue checks pass.
- Offline browser lifecycle: valid Python programs pass; incomplete starters and an all-data fitting implementation fail. Run records no evidence; independent checks and guided practice remain distinct. Editor reset/restore, dossier reload and review routing pass. [Runtime results](../outputs/data-quality/runtime/studio-lifecycle.json).
- [Scope verification](../outputs/data-quality/scope-verification.json): 22 lesson IDs, content versions, competencies, task positions, 154 answer/option contracts, 41 retrieval items, lab identities, reflection rubrics, coding contracts and capstone dossier stages are preserved.
- SHA-256 comparison confirms **21 protected runtime/curriculum files and all 101 other lesson files unchanged**. The entire Studio interaction/evidence binder is identical to the before-pass snapshot.
- SHA-256 comparison confirms all **three existing learner database files unchanged**. Browser checks use temporary databases and remove them afterward; no learner records are read into fixtures, migrated or reset.
- Only additive optional reading validation/rendering and scoped table-label styling changed outside content and test/report authoring. Existing chart, diagram, investigation, lab, editor/workshop, Current Path, scheduling, persistence and evidence engines were not changed. Generated catalogue/search artifacts were rebuilt.

Reproduce with `node scripts/author-data-quality.mjs`, `node scripts/build-catalogue.mjs`, `npm test`, `npm run validate`, `node tests/data-quality-browser.mjs --full`, `node tests/data-quality-browser.mjs --targeted`, `node tests/data-quality-runtime.mjs`, and `node scripts/verify-data-quality-scope.mjs`. Scope verification uses the local before-pass snapshot in outputs/data-quality/baseline.json.

## Remaining limits

This is an authored-content and browser quality review, not a novice usability study. A number of preserved bounded assessments use yes/no answers plus a selected justification; prose reasoning is self-reviewed rather than automatically semantically graded. Native paper-experiment disclosure permits self-paced reading; existing interactive labs still require a prediction before applying changed controls. Neither disclosure nor slider movement qualifies as independent mastery.

The fixed synthetic labs illustrate mechanisms, not guaranteed performance or statistically independent experimental replications. In particular, the bias/variance lab does not estimate a full repeated-sample decomposition. The capstone's historical labels exist in the course source and coding example: its reserved-day workflow teaches a boundary but cannot honestly be presented as genuinely unseen scientific evidence. These limits are explained in the lessons without changing the preserved engines.

## Explicit confirmations

1. Learning from Data remains about trustworthy learning from data, not an algorithm catalogue.
2. Core explanations introduce concepts through concrete experimental problems before naming them; there are no giant vocabulary or formula dumps in that flow.
3. Leakage, generalization, metrics and evaluation use predictions, visible evidence, calculations, diagnosis and limitations rather than definitions alone.
4. Guided interaction remains practice; reading, notes and control movement do not establish independent mastery.
5. Existing mastery/evidence rules, Demonstrated/Retained semantics, scheduling and learner persistence remain unchanged.
6. No Supervised Models expansion or unrelated curriculum work was performed.
