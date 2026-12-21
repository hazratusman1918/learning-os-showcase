# Beginner experience repair — 8 October 2026

Scope: the existing Python → Developer Foundations → NumPy path, 26 lessons. No subjects, assessments or learning-engine features were added.

## What failed in the earlier pass

The earlier pass confused prerequisite understanding with prerequisite memorization. It placed 18–24 definitions, long conceptual sections and syntax reference before every example. It also retained a second vocabulary card after the example. The old `.vocabulary-card dl` desktop flex rule laid unwrapped `dt`/`dd` children side by side when “More vocabulary” opened, extending content under the progress sidebar and beyond the document width.

The repository has one historical commit and substantial pre-existing uncommitted work, so the audit used the available diff, the prior editorial scripts and handoff documents, current source, and a complete pre-repair content snapshot. Before screenshots reproduce the narrow columns and sidebar overlap. No clean historical checkpoint was assumed or restored.

## The repaired reading path

- A short concrete situation and explanation lead the lesson in both learning modes.
- A short prerequisite bridge reconnects an earlier idea without repeating an entire lesson.
- Only three essential terms appear before the example (the contract allows 2–5). Across the path, 576 upfront definitions became 78 essential definitions.
- A worked-example purpose introduces the particular operations just before the code uses them. Practice receives a separate bridge for the next step in difficulty.
- Original deeper explanations and syntax remain available after the worked example in closed “Go deeper” topics.
- “Additional vocabulary” is an optional vertical reference. Groups contain at most five terms; native exclusive disclosures allow one group and one definition open at a time. Long terms wrap. No tooltip, drawer, state store or dependency was added.
- The duplicate “Key vocabulary / More vocabulary” block is removed from the repaired lessons. The shared reference component also prevents the former flex-layout bug wherever it is used.
- Glossary and depth disclosure state is intentionally not persisted. Native disclosure is keyboard accessible and resets on page reload. Existing learner notes and code drafts retain their normal persistence.

## Rollout and personal review

The shared component was repaired first. Objects, Paths and NumPy Indexing were then authored and inspected at 1366×768, 1440×900 and 1600×1050, light and dark. Only after the pilot checks and screenshot review were complete was the pattern applied to the remaining 23 lessons. Screenshots are retained separately under `outputs/beginner-repair/before`, `pilot`, `full` and `visuals`.

The review looked for a comprehensible situation, readable terms, a useful mechanism picture and a reason for each new operation. It did not require every term to appear before coding. A stale path-diagram caption found during visual review was corrected, as was its initial unbound-root display.

## Lesson-by-lesson decisions

| Lesson | Primary explanation and bridge |
| --- | --- |
| Objects | Shared shopping list; mutation versus rebinding; copying introduced when independent editing is needed |
| Functions | Reusing a calculation; argument in, returned value out; averaging follows addition |
| Terminal | Finding the current folder; listing versus changing location; simulated commands explained at practice |
| Paths | School-folder tree; relative versus absolute location; path-name operations before file reading |
| Imports | Reusing tools.py; search/load/execute/name availability; dictionary-to-namespace bridge |
| Environments | Different library versions on two computers; requirements versus installed values |
| Git model | Saved edits versus selected snapshot; working tree, staging area and commit |
| Git recovery | Following parent links; preserve current work before choosing a recovery action |
| Collaboration | Both edits compared with a shared base; disagreement alone is insufficient |
| Debugging | Fractional mean exposes floor division; change one cause and compare observations |
| Testing | A revealing input rather than a reassuring example; output, preservation and failure |
| Structure | Reusable calculation separated from display; grouping accumulator introduced during practice |
| API | Response text becomes structured values; status, parsing and validation remain distinct |
| SQL | One table and one sum first; grouping and group filtering introduced at the task |
| Data structures | Names versus distinct names versus counts; choose a container for the question |
| Complexity | Count classmates’ handshakes; calculating a count differs from listing every pair |
| Reproducibility | What a teammate needs to rerun a result; a fingerprint is not the original data |
| Developer capstone | Hand over a usable project in guided stages; reconnect modules, tests and metadata |
| Arrays | Plant measurements; two axes versus six elements; dtype introduced as representation |
| Indexing | Edit selected readings; view-to-source positions and explicit independence |
| Masks | Decisions first, selection second; finite checks added when filtering requires them |
| Broadcasting | Three column offsets reused across two rows; row factors introduced later |
| Axes | Separate height and weight means; centering first, spread and standardization at practice |
| Reshape | Six values into rows; reshaping versus exchanging axis roles |
| Linear | Contributions 8 and -3, then score 5; matrix/multiple-output generalization later |
| Randomness | Move student names with scores; positional order before random shuffling |

Paths’ optional advanced explanation was substantially rewritten: it now starts with an entered `../../private/passwords.txt`, explains why inspecting its written components may help, and only then names that action “lexical validation.” Useful limitations about real filesystem resolution remain available.

## Visual changes

Added compact pre-example diagrams for shared object references and mutation, the school filesystem tree, selected NumPy positions sharing storage, terminal folder navigation, and ordinary import resolution. Reused the existing mechanism renderer, including its text alternative.

Replaced seven text-only worked maps: terminal, paths, environments, collaboration, project structure, Counter and reproducibility. Their nodes contain actual locations, versions, values or outputs; arrows show the operation connecting them. Frames remain aligned with code selection. Existing NumPy array, mask, broadcasting, reduction, reshape, multiplication and sorting diagrams, and the established Git/SQL/API diagrams, were preserved.

Objects’ append, Indexing’s view mutation and Paths’ path construction now show explicit before/after state where the reasoning matters. Trivial import syntax stays brief.

## Verification and data boundary

Commands and reports:

- `npm run validate`: all canonical schemas and generated projections.
- `npm test`: 121 tests; old assertions rewarding exhaustive upfront vocabulary were replaced with essential-term placement and optional-reference checks.
- `tests/beginner-repair-browser.mjs`: before, pilot and full modes; all requested desktop sizes and both themes; essential-term budget, every glossary entry, document width, definition width, sidebar containment, keyboard use, optional depth, note persistence and no reading evidence.
- `tests/beginner-visuals-browser.mjs`: all 26 lessons and every selected visual frame at the requested sizes and themes; diagram/code synchronization and containment.
- `tests/expansion-browser.mjs` with `EXPANSION_SUBJECT=developer`: all 16 developer examples, predictions, beginner/advanced solutions, experiments, workshop checks and rejection of broken/incomplete programs.
- `tests/desktop-regression.mjs`: established desktop functional regression, including Python/NumPy exercises, code editing, hints, notes, quizzes, review scheduling, backup/import checks, runner isolation, timeouts and restart persistence.

Machine-readable reports and screenshots live in `outputs/beginner-repair`; the developer runtime suite retains its normal report in `outputs/expansion/browser-developer.json`. Test servers use separate temporary databases. The installed learner database was not read, written or used as a fixture.

Final recorded results: 121 unit tests passed; 18 pilot layout scenarios and 156 full-path layout scenarios passed; 156 visual scenarios exercised 672 selected frames; all 16 developer runtime lessons passed; the established desktop regression passed. No unexpected browser errors or external requests occurred in the completed layout/visual runs. The first desktop regression timed out during concurrent browser work; it passed when rerun alone with added failure diagnostics and unchanged functional assertions. The guided-practice bridge is shown only in Beginner mode, so it does not give the wrong task instructions above an independent Advanced exercise.

Representative evidence:

- [Before: vocabulary overflow](../outputs/beginner-repair/before/dev-paths-1366-dark.png)
- [After: Paths primer](../outputs/beginner-repair/full/dev-paths-1366-dark-primer.png)
- [After: expanded reference](../outputs/beginner-repair/full/dev-paths-1366-dark-reference.png)
- [Objects mental model](../outputs/beginner-repair/full/objects-1440-light-primer.png)
- [Path construction state](../outputs/beginner-repair/visuals/dev-paths-1366-light-last-frame.png)
- [Imports namespace/call mechanism](../outputs/beginner-repair/visuals/dev-imports-1366-dark-last-frame.png)
- [Broadcasting state](../outputs/beginner-repair/visuals/broadcasting-1366-dark-last-frame.png)
- [Verification summary](../outputs/beginner-repair/verification-summary.json)

`preservation-results.json` verifies unchanged exercise code, tests, solutions, predictions, debugging activities, reviews and evidence versions; all 97 out-of-scope experiences are byte-equivalent as parsed JSON. Engine, competency, controller, workshop, editor, persistence, recovery, Current Path and storage source hashes are unchanged. Only presentation, teaching content, associated validation/tests, documentation and generated content projections were edited.

## Limits and follow-up

The technical depth is preserved and some advanced tasks are intentionally demanding; it is now opt-in rather than required introductory reading. Filesystem, import and Git exercises remain bounded offline simulations, not a host operating-system lab. Existing long code lines may scroll within their code panels; the document and vocabulary must not scroll horizontally. The remaining Pandas primers are outside this repair’s requested scope. Screenshot review and executable checks support the design, but do not replace observing a novice learner use it.
