# Project Laboratory levels — 3 October 2026

Implemented Sensor Data Quality Laboratory and Messy-data Investigation as executable Beginner / Advanced projects. This replaces the old future brief for project `eda`. Other project briefs and lesson teaching content are unchanged.

## Learning design

Messy-data Beginner uses the existing 122-row fictional orders dataset. Four cumulative stages cover inspecting and copying raw records, converting cities/amounts/dates, retaining rejected records with original row positions, and checking city totals while explaining limitations. Instructions explain terms before tasks, include examples, and offer four progressive hints followed by a separately confirmed solution reference. Negative amounts are quarantined under the stated nonnegative-sales policy; large values and unverified customer IDs are discussed rather than silently discarded.

Sensor Beginner retains the existing four-stage workshop and original draft/report keys, with clearer vocabulary, examples and reasons. The revised workshop version archives older checked-step history through the existing workshop mechanism.

Advanced is a distinct task for each project, not a hidden-instructions variant. Learners implement reusable functions, handle unfamiliar/empty/invalid inputs without mutation, compare two policies on the actual bundled data, and repair a separate faulty function. Sensor compares keeping duplicate usable IDs versus retaining the first usable row. Messy-data compares quarantining negatives versus retaining them as potential refunds. Both require a written policy justification, counterexample and limitations. Advanced does not expose hints or a solution reference in the learner UI.

## Architecture and persistence

New public/project-labs.mjs composes project cards and binds existing workshops/editors. Beginner and Advanced use separate workshop, code and report keys; selected level is stored in the existing drafts map. Sensor Beginner keeps sensor-lab-code and sensor-lab-report. Existing milestone arrays and their historical labels remain unchanged. No database schema or backup version change.

The shared workshop accepts optional editor/output namespaces so multiple projects do not collide, plus a checked-result callback. Its default behavior for lesson workshops is unchanged. Run still executes without assessment; Check validates the current and preceding requirements. Code changes require rechecking.

Beginner checks remain guided/hint/solution practice. Advanced final cumulative checks record versioned deterministic code and debugging events using existing task/competency mappings. Reports record explicit self-review, not automated correctness. These abilities alone do not confer Demonstrated or Retained, and no lesson completion is added. A narrowly scoped scheduleReview:false option prevents project-only evidence from creating inaccessible lesson review queue entries; default lesson scheduling is unchanged.

## Verification

- Full Node suite before the final preservation test: 97/97 passed.
- Final project tests: 4/4 passed, including archived Sensor history and unchanged legacy draft/report keys.
- Real-browser project suite: all four project/level combinations passed. Solutions pass and starters fail in bundled Python; tested Run vs Check, hints after an attempt, advanced independence, checked progress, code/report persistence, reload, level switching and report self-review.
- Learner-field comparisons confirm unchanged completion, reviews, notes, bookmarks, last lesson and historical project milestones. Browser suites used isolated temporary LEARNING_DATA_DIR directories, never the installed learner database.
- Established desktop regression: 12/12 passed, including real Python/NumPy examples and exercises, timeout, search, notes/projects, review scheduling, export/import, API isolation and restart persistence. One selector update opens the now-collapsed historical milestones before testing the same persistence behavior.
- Content validation and generated-catalogue consistency checks passed. Only the project search projection was regenerated; lessons and lesson catalogue are unchanged.
- Personally reviewed dark desktop screenshots and the light 1366x768 project workspace. No mobile tests were run.
- Reports: outputs/project-labs/results.json and outputs/project-labs/desktop-regression/browser-results.json. Screenshots in outputs/project-labs include sensor-lab.png, sensor-lab-advanced.png, eda.png, eda-advanced.png and eda-laptop-light.png.

An initial concurrent browser run hit the existing Python startup time limit. The isolated rerun passed all four project variants. Runner timeout policy was not changed.

## Files and boundaries

Project definitions: content/workshops/sensor-lab.json, sensor-lab-advanced.json, eda.json and eda-advanced.json. Project metadata and search: content/curriculum.json and content/search-index.json. UI/integration: public/project-labs.mjs, public/app.mjs, public/workshop.mjs, public/coding-workspace.css, public/engine.mjs and server.mjs. Authoring/test support: scripts/author-project-levels.mjs, tests/project-labs.test.mjs, tests/project-labs-browser.mjs, tests/fixtures/projects/*.py, and the historical-milestone selector in tests/desktop-regression.mjs.

Pre-existing uncommitted work was preserved; the repository-wide Git diff includes earlier work and is not a diff of this task alone.

## Limits and activation

Written decisions are self-reviewed. Deterministic tests check program behavior, not the truth of a real-world conclusion or the quality of prose. Project evidence does not award unrelated lesson competencies, and no new whole-project certification or delayed project retrieval flow was introduced. Datasets are small and fictional. The educational Python runner is not an anti-cheating exam system.

Restart the existing local application server once, then refresh the browser, because the server now serves the new project UI module. No installation or data migration is required.
