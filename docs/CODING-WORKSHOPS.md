# Desktop coding workspace and implementation workshops

This is the dedicated coding-experience upgrade, not a start of the unrelated Phase 8 roadmap. Desktop/laptop, keyboard and mouse only. No mobile tests or screenshots are part of this work.

## Architecture decision

The frontend remains native ES modules and shared lesson components. CodeMirror 6 replaces the textarea editing surface through an adapter; the existing textarea/draft key remains a synchronized compatibility boundary for the lesson controllers. Notes, explanations, diagnoses and written recall remain text fields. The adapter destroys views when their page lifecycle ends and caches a single dynamic import; it does not rebuild an editor for each keystroke or step change.

CodeMirror's modular packages and Python grammar suit a lightweight teaching workspace better than introducing an IDE service. Only the selected editor extensions are bundled. The engine includes Python syntax highlighting/indentation, line numbers, matching/paired brackets and quotes, history, folding, active-line highlighting, selection, find/replace and parser warnings. Parser warnings are advisory; actual Python execution is authoritative. There is no language server, debugger, terminal emulator or AI completion.

The editor bundle and licenses are shipped under public/vendor/editor. Exact direct dependency versions and the transitive lockfile are recorded in package.json/package-lock.json. Node dependencies are build-time only; learners still run node server.mjs without npm install or a network connection. Rebuild with npm ci followed by npm run build:editor; verify with npm run check:editor. The main-page CSP permits the editor's generated style element using a nonce, not unsafe script evaluation. Generic editor UI accepts a language parameter; Python extensions live in the engine adapter. Future runtimes can implement the same execution/result boundary without changing step navigation.

## Coding surfaces

All 33 lessons use the richer editor for implementation/advanced tasks, debugging and experiments. Coding retrieval uses it too; written recall does not. Run executes without tests or evidence. Check uses the authored assessment contract. Ctrl/Cmd+Enter runs; Ctrl/Cmd+Shift+Enter checks; Ctrl/Cmd+F opens find/replace; Ctrl/Cmd+Z undoes; Tab indents; Escape then Tab leaves the editor. The editor can be resized vertically and scrolled in both directions.

The six guided implementations are Objects, Functions, Arrays, Axes/normalization, Pandas messy-order cleaning, and the Pandas capstone. They contain 3, 2, 2, 3, 3 and 4 steps respectively. Guided steps and Whole task are two views of the same program/draft. The existing Advanced mode remains a distinct, less-scaffolded task with its separate draft. Existing final tests, solutions, task IDs and content versions were preserved: only additive guidance was authored, not a changed competency contract.

The sensor laboratory now has four code milestones (load/preserve, inspect IDs, filter with provenance, normalize/test) and a separate self-reviewed analysis field for unusual values and limitations. Its existing milestone checkboxes remain historical self-reports and do not certify code. The Pandas project opens its interactive capstone workspace. The other twelve project briefs remain planned; no misleading executable activity was invented for them.

The remaining 27 lesson implementations remain focused whole tasks. Their editor, Run/Check separation, output and draft behavior are upgraded. They were not split solely to increase step counts. Debug repairs, experiments and independent challenges retain their distinct pedagogy. Further step authoring should be justified by a real sequential contract, not generated mechanically from code lines.

## Workshop contract and persistence

An optional implementation.workshop has schemaVersion 1, id, version, kind, title, objective and steps. Each step has a stable id, title, instruction, concept, why, expected result, behavioral checks, and five authored hint levels. A check has a label, Python code and failure guidance. Standalone project definitions use the same contract. The shared validator runs during content validation and project binding.

One program carries forward through every step. All steps are visible and selectable; there are no artificial locks or forced automatic advances. Check step runs the selected and preceding checks, so later success cannot conceal a broken earlier requirement. Each requirement reports its own pass/fail result. Equally correct implementations are accepted through values, shapes, types, mutation and behavioral assertions rather than source-code matching. The final lesson step also runs the original complete implementation contract.

Optional state.workshops stores version, selected step, completed checks with code SHA-256/time, hint levels, attempt counts and failed-check counts. Code stays in the original drafts map. Historical completion is explicitly labelled checked earlier; editing code requires rechecking. A workshop-version change retains the old progress under a versioned key and never deletes the program. No database schema or portable backup version change is needed. Existing revisions, conflict handling, snapshots, imports and recovery protect the additive state. Validation rejects malformed workshop state. Reset asks for confirmation, retains a pre-reset draft and supports restoration; unsaved/in-flight/failed writes trigger the browser's leave-page warning where supported.

## Evidence and assistance

Run records no assessment evidence. Step checks record kind practice, task/step identifiers, content version, assistance and result; these events do not contribute to numerical mastery scores or mapped competencies. Failure counts are descriptive, not penalties. Progressive hints require an attempt; levels 1–4 precede a separately confirmed level-5 solution reveal. Viewing a solution does not replace learner code.

Guided practice has explicit assistance guided when no more substantial help was used. A Whole task check immediately following workshop practice remains guided for 24 hours; it cannot masquerade as independent implementation. Hint/solution provenance remains stronger when applicable. The distinct Advanced task can supply later independent evidence, and existing delayed independent retrieval remains required for Retained. Existing Demonstrated/Retained contracts remain authoritative. Self-reviewed project writing is not automatically graded for correctness.

## Runner and feedback

The existing separate local runner origin and fresh-per-execution Pyodide worker remain. NumPy/Pandas load only when code/checks require them. The worker now returns separate stdout, stderr, Python exception and per-requirement results while preserving the raw combined output/tracebacks for compatibility. A private transferred MessagePort carries results; ordinary learner global postMessage cannot forge success. This closes that specific result-channel issue, not all possible cheating: browser/Pyodide remains an educational execution environment, not a VM or secure exam. Authored assertions are visible local content. Workers retain the existing timeout.

## Verification commands (desktop only)

- npm test; npm run validate; node scripts/check-vendor.mjs; npm run check:editor.
- node tests/coding-workspace-browser.mjs: editing and workshop lifecycle, persistence/reset, Run/Check, hints, navigation, real Python/NumPy/debugging, independent assessment and result-channel negative check.
- node tests/coding-content-browser.mjs: all 33 editor surfaces and original implementation/advanced/worked programs in bundled Python, all migrated workshop solutions and rejected starters, sensor project persistence and light theme.
- node tests/desktop-regression.mjs: desktop adaptation of the original functional suite, retaining imports, API isolation, timeout, reviews, navigation and restart persistence.

Set PLAYWRIGHT_MODULE and CHROME_PATH as documented in README; CODING_OUTPUT is an optional desktop-only screenshot/report directory for the three new suites. They use separate test databases. Do not run older mixed mobile/desktop browser suites unchanged. No installed learner database is used for development.

## Limits

Editor history is session-local; saved drafts survive reload. Syntax warnings are parser hints, not a Python type checker. There are no semantic indentation guides or autocomplete service. Worker startup remains isolated rather than warm. Project interpretation and real-world plausibility require learner review; deterministic checks do not judge the quality of written conclusions. Previously generated mobile artifacts remain historical and are not regenerated. Phase 1 Git/checkpoint work remains deferred; all pre-existing uncommitted work must be preserved.
