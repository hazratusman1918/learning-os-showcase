# Visual Reasoning beginner quality pass — 10 October 2026

Scope: all 18 existing Visual Reasoning lessons, in the existing repository at <repo-root>. No lessons or subjects were added. Canonical IDs, content versions, executable assessment contracts, retrieval tasks and the four-stage capstone workshop were preserved. The working tree already contained substantial uncommitted work; no reset, commit or regeneration from historical lesson scaffolds was performed.

## Audit and teaching decisions

The strongest material was already in the concrete dot, eight-delivery histogram, paired scatter, timestamp, baseline repair and capstone examples. Those datasets and code walkthroughs were retained. The weaker introductions started with definitions, chart names or abstract rules. Several experiments used a generic boundary-input prompt, and some comparison labs switched datasets without making that clear.

Every lesson now has a short question/data/bridge, a real chart using the existing renderer, a prediction, an explanation of its axes and information-carrying marks, contextual terminology, a supported interpretation and an explicit limit. The chart-reading sequence precedes plotting code in both modes. The existing line-by-line worked code then explains how that chart is built. Interpretations are available behind a disclosure; reading creates no evidence.

| Lesson audited and improved | Audit finding / decision |
| --- | --- |
| Why visualization works | Abstract opening (externalizes comparisons); unrelated bar/time datasets in a selection lab. |
| Visual encodings | Good concrete dots and radius warning; no chart before code, and comparison prompt lacks a specific numerical question. |
| Choosing the right chart | Chart-name list precedes question; too many chart names before learners use them. |
| Matplotlib foundations | Figure/Axes/artists introduced before showing the plot they will build. |
| Distributions & histogram laboratory | Strong eight-observation example; ECDF and density presented as required next steps; interval boundaries need explicit ticks. |
| Comparisons & grouped data | Middle-half meaning not explained before quartiles; lab claims to compare means/spread but switches to unrelated order counts with a stale 100-order caption. |
| Relationships & correlation laboratory | Strong paired observation and exception; lab terms slope/noise/outlier need contextual explanation. |
| Time series laboratory | Strong timestamps and smoothing example; lab needs a controlled first comparison and explanation of mean aggregation. |
| Multivariable data | Abstract opening and insufficient guidance for reading area; add concrete parcels and explicitly readable sizes. |
| Axes, scales & transformations | Additive/ratio vocabulary comes before concrete values; axis lab needs a first one-variable comparison. |
| Color, annotation & emphasis | Good threshold graph; introduction is abstract and annotation could be mistaken for global maximum. |
| Uncertainty & variation | Lists interval names before explaining supplied margins; distinguish illustrative margins from calculated confidence. |
| Misleading visualizations | Strong baseline arithmetic; many other failure modes only named in a dense guidance paragraph. |
| Exploratory vs explanatory graphics | Abstract framing; second lab chart has wrong channel label and orders caption. |
| Storytelling with data | Reasoning template without a concrete observation first; preserve raw sequence and qualify headline. |
| Accessible visualization | Useful solid/dashed target representation; reconnect labels to a concrete reading question. |
| Recreate & critique a visualization | Useful source/repair pair; late source chart and inaccessible encoding language in generic critique prompt. |
| Visual Reasoning capstone | Strong four-stage workshop and synthetic-data caveats; reference gallery needs to be clearly separate from CSV results. |

## Explanations, vocabulary and examples

- Rewrote abstract openings and purpose statements in ordinary language. Seven already strong examples received sequencing and interpretation refinements rather than replacement.
- Introduced distribution/bin, correlation/outlier, scale, uncertainty, encoding, aggregation, trend and variability at their point of use. No upfront glossary was added. Existing vocabulary remains in the compact, closed, vertical reference.
- Kept ECDF and density comparisons as optional visual depth. ECDF now starts with “how many finished by 15 minutes?”; density clearly describes a mathematical curve rather than extra observations.
- Made each worked-example reading explicit: data → question → picture choice → mapping → observation → interpretation limit → code. Original worked programs and their tests remain in place.
- Replaced all 18 generic experiment prompts with chart-specific prediction and interpretation activities. Where changing data intentionally invalidates original checks, the prompt distinguishes exploratory Run from the original Check contract.
- Kept five-level hints, debugging, independent changed-case challenges and delayed retrieval. Guidance is stronger early; later lessons ask learners to challenge headlines, choose views and defend their choices.

## Visuals and labs

- Reused the numeric chart and lab infrastructure. Added an optional content-only reading guide and paired optional chart panels; no new rendering engine, editor or evidence system.
- Added same-data position/area comparison and a color/shape example. Labels state what sizes mean, and no shape implies a numeric ordering.
- Fixed the comparison lab: it now compares route means 20.8/22 with the spread of the same ten delivery observations. It previously switched to unrelated grouped order counts with an incorrect 100-order caption.
- Fixed the exploratory route-summary chart’s axis and stale orders caption. It now explicitly identifies separate supplied route medians rather than pretending they were calculated from the five paired observations.
- Histogram, scatter, axis and time labs give a controlled first change, a prediction question, evidence-based observation guidance and interpretation limits. Existing prediction gates and saved critique keys remain unchanged.
- Explained sample-versus-bin changes; noise/slope/outlier; mean aggregation versus totals; last-available-observation smoothing; and why missing time is not zero. Generated mathematical scatter values are not described as physical delivery minutes.
- Kept truncated/zero-baseline and cherry-picked/full-period comparisons. Added optional before/after comparisons for aspect ratio, averages hiding spread, hidden uncertainty, misleading color cues and category ordering. Correlation-versus-cause is explained through the scatter example and a concrete traffic alternative.
- Critique consistently uses five accessible questions: intended message, first impression, possible confusion, proposed change, and why the change improves the answer.
- Capstone guidance distinguishes the four-row warm-up, separate illustrative gallery and 72-row investigation CSV. Learners still choose their questions and final representations. Written conclusions remain self-reviewed.

## Browser review and refinements

The seven requested pilots were authored, tested and screenshots inspected before the remaining eleven lessons were changed. Pilot results: 28 desktop/theme cases at 1366 and 1600 pixels, dark/light. The full and final passes each cover all 18 lessons at both sizes/themes (72 cases each), including optional references and comparisons, both learner modes, prediction gating, critique reload and guided-only lab evidence. No mobile checks were run.

Screenshots revealed a clipped parcel label, very small parcel markers, awkward fractional tick labels, an incorrect Demand legend and a capstone heading repeating the entire task brief. The heading is now “Investigate delivery times”; its objective and checks are unchanged. Authored chart spacing, marker sizes and ticks were refined. The final test explicitly checks visible SVG text against its clipping bounds as well as document width. Lab vertical ranges remain automatic so control changes do not clip generated values. Extra optional-panel screenshots have distinct filenames rather than overwriting one another.

These are visual/interaction reviews, not a novice usability study or proof that every learner will understand. Long code lines retain the existing internal code-panel scrolling.

## Verification

- Unit suite: 143 tests passed.
- Canonical content validation: 123 experiences, 35 modules and 14 existing project briefs; generated projections match.
- Vendor checks and editor bundle checks passed.
- Pilot: 28 cases passed; full: 72 cases passed; final readability pass: 72 cases passed, with zero browser exceptions/external requests.
- Offline Matplotlib/Pyodide runtime: all 18 lessons passed 90 positive activities and 54 rejected starter/faulty programs, including cumulative workshop assertions.
- Capstone UI: four cumulative stages checked as guided practice, persisted code/checks on reload, and actual Matplotlib output reviewed.
- Final existing desktop regression: 12/12 scenarios passed, including Python/NumPy, hints, notes, review scheduling, backup validation/import, runner isolation, timeout and restart persistence.
- Final targeted detail pass: 20 desktop/theme cases after scatter tick and table-summary refinements; no clipping/overflow, browser exceptions or external requests.

Machine-readable evidence is under outputs/visual-quality: audit.json, pilot/results.json, full/results.json, final/results.json, unit-tests.txt, validation.txt, vendor.txt, editor.txt and preservation-results.json.

## Learner data and scope verification

All test servers explicitly use separate temporary LEARNING_DATA_DIR directories. No test queried, imported, reset or wrote the installed learner database. Preservation hashes confirm all 105 out-of-scope experience files and the checked engine, competencies, lesson controller, workshop model and storage sources remain unchanged. The server edit only registers the new local static reading-guide module. Chart/lab algorithms, mastery requirements and evidence provenance are unchanged; chart-lab edits are teaching labels/prompts only.

**Qualified learner-file result:** data/learning.sqlite matches the starting SHA-256 hash. Its WAL and SHM sidecars do not: their last-write timestamps are 9 October at 20:09 and 20:02, after the baseline at 19:48. Their writer was not established. Existing server processes were observed, but that does not prove attribution. We did not open or restore these files, and we do not claim byte-for-byte preservation of the complete live learner state. Restoring an old sidecar could destroy legitimate learner activity, so none was attempted.

## Remaining weak areas

- Independent ECDF and full capstone work remain demanding; optional depth is available, but learner review is still needed to judge pacing.
- Text checks confirm presence rather than correctness of critique or causal reasoning. This is an existing, explicitly disclosed limitation, not a new mastery rule.
- Some optional charts and generated lab views have several concepts; they are separated from the first simple example and should be tested with a novice.
- Synthetic demonstrations do not establish real service performance. Interval methods must be stated before using uncertainty in a real conclusion.

## Explicit confirmations

1. No vocabulary dumps were introduced.
2. Visual questions, data and simple chart readings precede formal terminology and plotting code.
3. Each important graph has a learning purpose, readable quantities and a stated interpretation boundary; auxiliary views state when they use different data.
4. Beginner-friendliness comes from sequencing, examples, prediction and interpretation, not extra definitions.
5. Existing mastery/evidence semantics, Demonstrated/Retained rules, guided assistance and delayed retrieval remain unchanged.
6. No unrelated curriculum expansion was performed: no Supervised Models, Mathematics, Learning from Data, Expeditions, mobile support, editor/sidebar redesign or learner schema changes.

## Maintainer continuity

The canonical teaching content is content/experiences/vr-*.json. Do not rerun the historical scripts/visual-lessons.mjs or install-expansion.mjs over these reviewed lessons. The one-time editorial scripts under outputs/visual-quality record this pass; they are not a supported regenerating author source. Regenerate only the derived catalogue with node scripts/build-catalogue.mjs after intentional content edits.

The content-only visualReading contract is validated/rendered by public/visual-reading.mjs and placed before WorkedExample. Optional extension comparisons are validated in lesson-content and rendered in DomainPanels. Chart/lab geometry, numerical transformations and event provenance are reused. The data-table summary now says “plotted values” rather than calling aggregated summaries individual observations.

If a local app server has been running since before this pass, restart it to load the new static-asset registration, then reload the lesson. Do not reset or import learner data.

Final presentation polish added 8 cases for the compact capstone heading and fixed shared bounds in the hidden-uncertainty comparison.

## Screenshot evidence

- [Question before code: histogram](../outputs/visual-quality/final/vr-distributions-1366-dark-reading.png)
- [Position compared with area](../outputs/visual-quality/final/vr-encodings-1366-light-optional-0.png)
- [Readable parcel areas and labels](../outputs/visual-quality/final/vr-multivariable-1366-light-reading.png)
- [Same observations, different aspect ratios](../outputs/visual-quality/details/vr-misleading-1366-light-optional-0.png)
- [Same observations, average versus spread](../outputs/visual-quality/details/vr-misleading-1366-dark-optional-1.png)
- [Critique source and repair context](../outputs/visual-quality/details/vr-critique-1366-light-reading.png)
- [Compact capstone workshop](../outputs/visual-quality/final-polish/vr-capstone-dark-workshop.png)
- [Actual capstone Python figures](../outputs/visual-quality/capstone/visual-capstone-python-figures.png)
- [Verification summary](../outputs/visual-quality/verification-summary.json)
