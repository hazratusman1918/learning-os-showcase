# Pandas beginner teaching quality — 9 October 2026

Scope: all 23 existing Pandas lessons. No lessons, modules, datasets, dependencies or learning-engine features were added. Canonical lesson IDs, executable contracts and evidence versions are preserved.

## Audit findings and decisions

The existing subject was stronger than the earlier foundation vocabulary pass: its runnable examples, small datasets, prediction tasks, experiments and synchronized DataFrame snapshots were useful. Those were retained. Weaknesses were mostly sequencing and presentation:

- `.loc`/`.iloc` still carried the older 21-definition introduction and lengthy primer.
- Other lessons often assumed that terse terms and generic “Inspect df” state text were enough to explain an operation.
- The first selected code line imports Pandas, so its visual has no data yet. A learner could encounter code before seeing the data problem.
- Some experiments introduced operations before explaining them. Pandas places experiments before implementation, so explanations attached only to practice arrived too late.
- Some fourth hints already contained the complete answer, and the concat scaffold had an unfinished `if` block.
- Dense tables competed with code and explanations in the shared desktop columns. Before/after tables needed more reading width.

Seven pilot lessons covered foundations, selection, missingness, grouping, joins, messy data and capstone. Browser checks and screenshot review preceded the remaining sixteen lessons. Review refinements clarified the difference between the messy-data policy and the capstone policy, distinguished two inputs from a transformation arrow, removed an empty glossary, and made leading/trailing spaces visible in quoted table cells.

## Teaching and presentation changes

Each lesson now begins with a concrete situation, a short explanation, a prerequisite reminder and a small data transformation. There are three essential terms per lesson. Additional comparisons are closed disclosures; the original technical explanations remain available through optional depth.

The `.loc`/`.iloc` introduction now has three essential terms instead of 21 upfront definitions. Useful earlier definitions remain in the vertical optional glossary, in groups of at most five and with one entry open at a time. The other lessons already had short vocabularies; their improvement is placement and explanation, not a claim of large vocabulary reduction.

The existing DataFrame table renderer now supports row highlighting and explicit position labels for the teaching scenes. It shows significant whitespace in quotes, and optional string quoting distinguishes raw numeric text from parsed numbers. Missing cells retain a textual marker. Long names wrap. Worked Pandas visuals have the full reading-column width below the code and explanation, while the progress sidebar stays separate. Wide genuine datasets may scroll inside their labeled table region, never across the document.

Original worked snapshots remain unchanged and synchronized with selected code lines. New compact scenes precede code; 29 table scenes are authored across the subject. Two optional cleaning workflow maps connect decisions to resulting records and checks. Each lesson has a substantially clearer state explanation at its important operation, a purpose before the worked code, and terminology explained before the existing experiment. Thirteen partial-code hints are now valid, incomplete scaffolds rather than full answers or malformed code. Assertions and their grading behavior are unchanged.

## Lesson-by-lesson audit

| Lesson | Main improvement; material retained |
| --- | --- |
| Series, DataFrames & labeled data | Table → Series with shape comparison; meaningful student-ID index comparison; dictionary bridge. Existing selection example retained. |
| Inspect before you change anything | Preview versus full shape; dtype in context; missing-score count and `info()` return explained. Existing inspection example retained. |
| Select columns without losing the table | Name versus list selection; optional Series/one-column DataFrame comparison; scalar selection explained before experiment. |
| Labels with loc, positions with iloc | Labels beside zero-based positions, highlighted row, equivalent single-row selectors, and optional endpoint comparison. Long legacy primer moved behind reference. |
| Build a Boolean filter one piece at a time | Source + mask → selected rows, row highlights, NumPy bridge, AND/OR explained before experiment. |
| Create, rename & remove columns deliberately | Copy → calculated column; explicit source preservation and assignment effect. Existing bonus task retained. |
| Missing values are a question, not a nuisance | Obvious missing cells, observed-only result, optional fill-versus-drop arithmetic and policy costs. Zero remains a legitimate value. |
| Duplicate rows versus repeated events | Exact duplicate versus repeat customer; all-column and key-only checks distinguished. |
| Sort whole records, then rank them | Names, values and labels move together; ties and top/bottom selection explained. |
| Clean text without erasing meaning | Visible whitespace, trim then lowercase, preservation of missingness and meaning. |
| Convert values and expose failed conversions | Raw quoted text + parsed values → failure mask; old gaps distinguished from new failures. |
| Vectorize first; use map and apply deliberately | Receipt totals first; alignment bridge; custom function and remainder explained near experiment. |
| GroupBy: split, apply, combine | Group membership and actual mean arithmetic before syntax; result labels; size/count distinction near experiment. Existing per-line grouped tables retained. |
| Choose the quantity you want to summarize | Sum, mean, median and observed count answer different questions; row/observed/distinct counts connected to practice. |
| Merge records using keys | Two input tables + matched result; key highlights; unmatched IDs identified; optional left-join result. Beginner inner join distinguished from independent left join. |
| Concat stacks tables, it does not match keys | Two input tables → stacked records; fresh index and schema mismatches explained. |
| Wide and long tables tell the same measurements | Store/month amounts stay attached across melt; identifiers and pivot ambiguity explained. |
| Dates are typed values, not just strings | Parsing, NaT, date mask and calendar accessors introduced near use. |
| Categories and meaningful order | Low → medium → high before dtype syntax; unknown-label conversion distinguished from existing missingness. |
| Load and export local datasets | Selected table → reloaded table; file boundary and worker lifetime; leading-zero identifiers connected to the task. |
| EDA starts with a question | Amount preview → coverage/range summary; full-data calculation distinguished from preview; extremes are clues, not automatic errors. |
| Investigate a messy extract | Three selected real records → suspect subset; inspect/partition/reconcile workflow. This task accepts parsed negative amounts; it does not borrow the capstone’s stricter policy. |
| Pandas checkpoint: defend a complete workflow | Raw city labels → cleaned labels → optional grouped summary; workflow map; exact policy visible before both task modes. Existing capstone requirements and rubric retained. |

## Before/after examples

- Before: “Inspect df and selected.” After: labels 20, 30 and 40 remain beside scores 61, 91 and 74, with a visual explaining why position 1 names label 20.
- Before: GroupBy terminology and method calls. After: A’s 100 + 200 + 300 divided by 3 gives 200; B’s 300 + 300 divided by 2 gives 300, then the calls are connected to these steps.
- Before: missing-value commands without enough visible decision comparison. After: `[0, missing, 80]` has observed mean 40; filling with zero changes it to approximately 26.67. The replacement is an assumption.
- Before: matching syntax. After: customer 1 matches two orders; customers 2 and 3 and order customer 4 lack partners. The optional left result shows the missing cells explicitly.

## Verification

Final machine-readable results are stored in `outputs/pandas-quality/`. The dedicated browser suites use temporary test databases and block external requests. The installed learner database was not opened, copied or used as a fixture.

- Canonical validation: 123 experiences, generated projections consistent.
- Unit tests: 140 passed.
- Pilot layout: 42 scenarios (seven lessons × three desktop sizes × two themes).
- Full layout: 138 scenarios, 690 selected worked frames. Sizes: 1366×768, 1440×900, 1600×1050; light and dark.
- Final presentation checks: 18 polish scenarios and 30 final-detail scenarios passed, including compact/empty glossary behavior, two-input arrows, quoted raw text, masks and long-name wrapping at all three widths.
- Runtime audit: all 23 lessons and 184 program checks passed, including current canonical examples, predictions, guided and independent solutions, experiments, broken-program rejection and unchanged worked snapshots in bundled Pandas. Partial-code hints also compile.
- Representative interactions: eight lessons passed editor, prediction, hint, debugging, advanced submission, capstone reasoning, review, seeded NumPy-data preservation and restart-persistence checks. Both existing guided workshops additionally passed all seven step checks and retained guided-practice evidence.
- Established desktop regression: all 12 checks passed, including ten Python/NumPy lessons, timeout recovery, backup/import protection, review scheduling, runner isolation and restart persistence. It ran separately after the Pandas checks.

The final aggregate is [verification-summary.json](../outputs/pandas-quality/verification-summary.json). Completed browser runs recorded no unexpected page errors or external requests. Personally reviewed screenshots include all seven pilot areas, the optional glossary, final conversion tables and the guided workshop presentation.

The initial glossary test incorrectly toggled an already-open one-entry disclosure closed on its second theme pass; the test now explicitly checks both states. The first runtime audit needed a dataset dependency marker because its base64 payload hides file paths from normal dependency detection. A concurrent cold runtime attempt exceeded the existing 20-second limit; the standalone audit passed without weakening that limit. The interaction harness was updated to recognize the existing guided-workshop editor before switching to the whole-task editor; both paths then passed.

`preservation-results.json` compares against the pre-edit source snapshot: all 100 non-Pandas experiences are unchanged; worked code, outputs, tests and original visual frames are unchanged; task solutions, starters, assertions, prediction, debugging, review, assessment and content versions are unchanged. Engine, competencies, controller, workshop, editor, persistence, recovery, Current Path, storage, curriculum and manifest hashes match. Changed hints and planning/check explanations are teaching text only.

## Screenshot evidence

- [Labels and positions](../outputs/pandas-quality/full/pd-loc-iloc-1366-light-primer.png)
- [Optional glossary at laptop width](../outputs/pandas-quality/full/pd-loc-iloc-1366-dark-reference.png)
- [Missing-score decision](../outputs/pandas-quality/full/pd-missing-1366-dark-primer.png)
- [GroupBy arithmetic](../outputs/pandas-quality/full/pd-groupby-1366-dark-primer.png)
- [Join inputs and result](../outputs/pandas-quality/polish/pd-merge-1366-light-primer.png)
- [Messy-data records](../outputs/pandas-quality/full/pd-messy-1366-light-primer.png)
- [Capstone workflow](../outputs/pandas-quality/full/pd-capstone-1366-dark-pipeline.png)

## Remaining limitations

This is a reviewed teaching repair, not a novice usability study. The capstone remains demanding by design. Compact scenes use small examples or explicitly labeled previews, not a complete spreadsheet interface. Technical edge cases stay optional, and the data workflow policy is specific to the synthetic task. File export remains limited to the existing isolated worker; no host-file or runtime behavior changed.

Confirmed: no giant vocabulary dumps; useful transformations shown visually; terminology normally placed near first use; improved sequencing and examples rather than simply added prose; mastery/evidence semantics unchanged; no unrelated curriculum expansion.
