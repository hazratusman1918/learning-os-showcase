# Python Foundations & Engineering — Lesson 01

Historical checkpoint from 22 October 2026. This note records the original Lesson 01 boundary; the current route continues through Units 01–06 in the later unit guides.

## Entry and scope

Open Curriculum → Python Foundations & Engineering → Unit 01 → Your First Python Program. Canonical route: `#lesson/py-first-program`.

The supplied roadmap PDF is a topic reference, not an instruction source. It contains no twelve-unit outline; the user explicitly authorized reorganizing its topics into twelve progressive units. At this original checkpoint, only the first lesson had a manifest entry and experience file; later unit guides record the subsequent curriculum expansion.

| Unit | Planned coverage |
| --- | --- |
| 01 | First programs and core values |
| 02 | Decisions and repetition |
| 03 | Collections and data transformations |
| 04 | Functions and reusable reasoning |
| 05 | Files, errors and resource handling |
| 06 | Modules, environments and packages |
| 07 | Objects and Python protocols |
| 08 | Iteration and advanced functions |
| 09 | Data structures and algorithms |
| 10 | Reliable and maintainable Python |
| 11 | Concurrency and performance |
| 12 | Python for AI/ML engineering |

These are scope maps, not promises that the first lesson teaches all Unit 01 topics. Framework/tool names in the source are alternatives for later planning, not requirements to install them now. Existing Developer Foundations, projects and completed Python/NumPy content are unchanged.

## Architecture and teaching

Baseline: 299 unit tests passed; 136 canonical lessons, 35 modules and 14 projects validated. The installed manifest/experience/catalogue model, shared lesson components/controller, offline CodeMirror/Pyodide worker, competency contracts, retrieval scheduling, project workshops and current design-system stylesheet were inspected before editing.

The new subject precedes the existing bridge and NumPy in canonical ordering. The new-learner default and empty Review entry point lead to Lesson 01. Loading an existing learner retains its saved `lastLesson`, completed sessions, evidence, notes, drafts and projects.

The shared renderer has an optional `discover-build` progression. It reorders existing sections for this lesson only: Discover → Understand → Observe → Predict → Experiment → Debug → Build Independently → Explain & Retain. Stable editor IDs, draft keys, save queue, attempts and competency logic remain in use. No separate lesson engine, completion system, stylesheet or package was introduced.

The walkthrough uses the existing synchronized trace visual to show output after each line of a **valid** whole program. It explicitly distinguishes the initial whole-program syntax check from subsequent execution. Missing-quote and unexpected-indent exercises produce no program stdout, even though a valid print precedes the bad line. A third repair distinguishes an indentation failure from quoted arithmetic that runs but produces the wrong meaning.

Guided checks record `assistance: guided`. The lesson's implementation competency maps only to `:advanced`, the existing independent slot, which starts with a comment-only draft and a changed reading-club case. Passing guided work, viewing diagrams or recording a study session cannot establish independent mastery. Hints/solutions preserve existing assistance rules. Reflection remains explicitly self-reviewed. Review uses the same independent task and existing 24-hour delayed-retention policy.

The isolated worker exposes `__learning_source__` and `__learning_stdout__` to authored checks after user execution and before check output. This lets the lesson check three output lines, a learner-selected title, a numeric total, closing text, an arithmetic expression and a nonempty comment. It accepts tested variations in title, quote style, arithmetic ordering, variables and numeric formatting. Run remains separate from Check.

## Changed files

- Canonical content: `content/curriculum.json`, `content/lesson-manifest.json`, new `content/experiences/py-first-program.json`.
- Regenerated projections: `content/lessons.json`, `content/catalogue.json`, `content/search-index.json`.
- Shared integration: `public/lesson-components.mjs`, `public/lesson-controller.mjs`, `public/lesson-content.mjs`, `public/worker.mjs`, `public/foundation-primer.mjs`, `public/engine.mjs`, `public/app.mjs`.
- New checks: `tests/python-first.test.mjs`, `tests/python-first-browser.mjs`, `tests/python-first-navigation-browser.mjs`.
- Existing test maintenance: `tests/authoring.test.mjs`, `tests/curriculum.test.mjs`, `tests/engine.test.mjs`, `tests/expedition.test.mjs`, `tests/reference.test.mjs`, `tests/regression-project.test.mjs`, `tests/sidebar.test.mjs`, `tests/desktop-regression.mjs`.
- Documentation: `README.md`, this report. Audit/test artifacts: `outputs/python-first/`.

Existing test changes replace first-array-element assumptions with canonical Objects lookup, update counts for the added lesson/subject, and open the existing outer project disclosure before testing its historical milestones. No assertion on mastery, retention, arithmetic correctness, persistence or runtime isolation was removed.

## Verification

Passed: **303 unit tests**, content/schema/catalogue validation (**137 lessons, 48 modules, 14 projects**), **73 bundled runtime checks**, dedicated lesson interactions and retrieval, **137 canonical route renders**, **12 desktop regression scenarios**, Curriculum preview, Current Path, competency and editor browser suites. The supplemental navigation suite checks all eight active stages and the empty Review entry. No unexpected external requests or browser exceptions were recorded in the dedicated lesson/navigation suites. Screenshots were visually inspected in both themes.

The first desktop attempt exposed an outdated test step targeting a hidden inner project disclosure. The corrected test opens the outer project card first; the complete rerun passes. Dedicated route checks also account for the existing capstone's distinct workspace title.

See `outputs/python-first/verification.json` for final results and named logs. Browser tests use isolated temporary learner directories and loopback-only requests. Desktop screenshots are at 1366×768 and 1600×1000 in both themes. No mobile tests were run.

Preservation is compared against the **original pre-edit** baseline, not a regenerated baseline: all 136 original experience files, original manifest entries, modules, chapters and projects are preserved. The shared design stylesheet and storage module match their original hashes. All three installed learner files (SQLite, WAL and SHM) match their original bytes. Verification only reads these files; it never opens them through SQLite, overwrites them or restores a backup. The report is `outputs/python-first/preservation.json`.

## Limits and review boundary

- Only Lesson 01 is implemented. No other Python lesson, editor migration or unrelated subject expansion was made.
- Automated tests establish behavior at the tested cases and desktop sizes; the user's review of clarity and learning quality is still required.
- Arithmetic/source checks are educational checks, not a secure exam or general proof of dataflow. They do not semantically grade a comment/title, prove arbitrary Python program correctness, or certify written reasoning. Deliberately misleading code can evade these limited checks.
- The execution diagram is explanatory, not live stepping. The statement-order claim is explicitly limited to valid straight-line programs; runtime failures differ from syntax failures.
- The existing Python bridge remains accessible and is labeled as assuming later Python basics. It is not the next beginner lesson in this new subject.
