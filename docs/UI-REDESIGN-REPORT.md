# Learning OS 2.0 — global UI redesign

Completed 19 October 2026 · <repo-root>

## Scope and architecture

This is a shared presentation redesign across the whole installed OS. All 136 canonical experiences continue to use the existing lesson/studio/investigation renderers. The fourteen specialized Supervised Models investigations and the fifteenth capstone keep their own mathematics, diagrams, laboratories and assessments.

The pre-implementation inventory is in `UI-REDESIGN-AUDIT.md`. The existing final stylesheet, `public/design-system.css`, remains the shared presentation layer. No framework, new frontend dependency, theme loader, curriculum mapping or alternate renderer was introduced. Existing uncommitted repository work was preserved.

## Product changes

- **Design system:** neutral navy-charcoal dark palette and neutral light palette; restrained violet selection and primary actions; shared semantic colors, spacing, typography, surface/control radii, focus rings and motion durations. Soft shadows are reserved for dialogs. No glass effects or new artwork.
- **Shell and navigation:** a 276px sidebar and 54px top bar give content more desktop width and height. Workspace, current context, hierarchical Current Path and utilities remain distinct. Existing subject/unit disclosure persistence and next-lesson metadata remain intact.
- **Today:** compact heading, Current Focus, precise saved-stage actions, upcoming review and recent learning where actual evidence exists. Decorative SVG hero removed. Real practice/completion measures remain explicitly separate from retained competencies. Due-review count now reflects scheduled reviews independently of Demonstrated status, matching the Review route; scheduling itself is unchanged.
- **Curriculum:** existing outline/preview structure retained; quieter expanded rows, contextual continuation and consistent controls. Today and Curriculum share the same read-only `focusPosition` presentation helper. Capstone continuation uses its saved stage number; no invented task position is shown.
- **Lesson documents:** compact headers, readable open prose, functional inset surfaces, less card nesting, consistent code/lab frames. Lesson utilities no longer have a second small scroll area. Ordinary lesson/studio navigation indicates the visible section with `aria-current=step`; it uses existing scroll tracking and does not change persistence rules.
- **Investigations and laboratories:** clear selected stages, explicit “Stage N of 8” context, restrained independent-stage treatment and unchanged model-specific environments. Prediction gates continue to control when results become visible.
- **Coding and projects:** neutral editor surfaces, consistent toolbar and workshop selection, Run/Check hierarchy retained, readable output, semantic pass/failure borders, distinct project levels and workbench framing. CodeMirror and Python/sklearn execution code are untouched.
- **Review, Notebook, Insights:** straightforward page titles; focused retrieval writing areas; notebook prose with a comfortable reading measure; clearer evidence tables and expandable score methodology. No analytics were fabricated.
- **Settings and system surfaces:** page heading precedes recovery controls; consistent backup/import controls, search dialog, form fields, empty states, feedback and disabled states. Existing error/recovery behavior remains intact.
- **Accessibility and interaction:** visible keyboard outlines, `aria-current` section indication, consistent disabled treatment, preserved semantic chart descriptions, restrained hover/press transitions, and global reduced-motion handling. No decorative transitions reveal predictions. Shared body/secondary/accent text and primary-button token pairings exceed 4.5:1 in both themes (minimum 5.35:1); this is a token-level check, not a claim that every specialized SVG label has been contrast-audited. Ratios are saved in `outputs/ui-redesign/token-contrast.json`.

## Evidence and screenshots

Open `../outputs/ui-redesign/gallery.html` for before/after comparisons, both themes, all fifteen supervised experiences, and populated notes/review/insights, coding, project and laboratory views. Images use isolated test learners, never the live database.

`tests/ui-redesign-browser.mjs` checks every canonical lesson plus the seven workspace pages in both themes at 1366×768, 1366×900, 1440×900, 1600×900 and 1920×1080: **1,430 route/theme/viewport checks**, zero horizontal page overflow, zero browser exceptions, failed requests or external requests. It also verifies that navigation does not award evidence/completion or change notes/reviews/projects, and that saved investigation continuation survives reload and appears in Today/Curriculum.

The established full Pandas, Visual Reasoning, Mathematics and Learning from Data quality suites also pass. They exercise expanded terminology, worked diagrams, optional depth, prediction gates, hints and persisted interaction state; results are in `outputs/ui-redesign/subject-quality-results.json`.

`tests/ui-archetypes-browser.mjs` exercises populated study surfaces, representative workspaces, search, keyboard focus, current-section indication and reduced motion. Its results and screenshots are under `outputs/ui-redesign/archetypes`.

Detailed final suite results are recorded in `outputs/ui-redesign/regression-results.json`, `desktop-regression.txt`, `unit-tests.txt` and `validation.txt`. Earlier failed attempts remain available; no assertions or runtime limits were removed to obtain a pass.

## Preservation and performance

The immutable pre-edit baseline contains hashes of 449 source/content files and exclusive-read hashes of the live SQLite database, WAL and SHM. `outputs/ui-redesign/preservation.json` compares against it without opening SQLite. All three learner files remain byte-for-byte identical; all curriculum content remains unchanged. No database restoration or re-baselining was performed. The storage module also matches its historical protected baseline. Root server/package files were not edited; they were not included in this task's source hash inventory.

No new runtime packages, fonts, network requests or image assets were added. The complete navigation sweep requests no WASM, wheel or OpenBLAS packages. Code/ML packages still load only through existing execution paths. Layout timing in the smoke report is diagnostic under test load, not a controlled performance benchmark; no unsupported speedup claim is made.

## Deliberate boundaries and discrepancies

- Prototype 2/3 source artifacts were not supplied. The implementation follows the brief's structural and atmospheric direction, without claiming pixel fidelity.
- Current repository reality is 136 canonical experiences, with fourteen supervised investigations plus the capstone as Lesson 15. The historical Phase 7 handoff's E: path and 33-experience inventory are superseded.
- Existing specialized chart palettes and some domain-specific density/spacing remain where they convey pedagogy. Internal lessons were not flattened into identical templates.
- Supporting regression maintenance: the sidebar test now compares route IDs against the canonical manifest instead of the obsolete 121 count; studio hints are selected by their explicit task ID; completion checks verify the subject count plus the shared Completed legend; the editor test uses the existing Whole task CodeMirror view and current Run/Check shortcuts, preserving indentation, bracket, focus escape, errors, history and persistence assertions. The final sidebar refinement reclaims eight pixels below the brand so the established minimum path-height check remains satisfied.
- The older general investigation browser test referenced a tree disclosure superseded by the canonical tree diagram. It now checks the actual selected tree path and highlighted nodes; its output path is repository-local. Functional coverage was retained.
- No mobile implementation, new curriculum, subject, lesson, changed assessment contract, altered competency mapping, evidence rule, review schedule or assistance provenance was introduced.

## Final verification and acceptance

All fifteen acceptance criteria are confirmed below. Final verification on 19 October 2026:

- Complete established unit suite: **285 passed, zero failed/skipped**.
- Content/schema/catalogue validation: **136 lessons, 35 modules, 14 projects; passed**.
- Established desktop regression: **passed**, including real Python execution, errors/timeouts, search, notes, project persistence, review, backup/import and browser/server restart.
- Model and supporting regression inventory: **37 suites passed**. This includes all existing supervised-model browser suites, both capstone suites, Current Path, curriculum preview, CodeMirror, coding workspace, recovery, project labs, Expedition, studio/expansion lifecycle, competency evidence and foundation suites.
- Full subject quality suites: **4 passed** (Pandas, Visual Reasoning, Mathematics, Learning from Data).
- Final all-route sweep: **1,430 checks passed**, both themes at all five requested sizes; zero page overflow, exceptions, failed/external requests or heavy runtime navigation requests.
- Final representative archetypes: **passed**; populated Today, review, notebook, insights, labs, workshops, projects, capstones, search, current-section indication, keyboard focus and reduced motion.
- Learner DB/WAL/SHM and every curriculum file: **unchanged against the original pre-edit baseline**.

Machine-readable summary: `outputs/ui-redesign/verification.json`. The gallery contains 59 route screenshots, 36 workspace details and 62 model/capstone details, with 58 before images available for comparison. Model-detail screenshots precede only the final eight-pixel sidebar brand-gap refinement; the route and archetype screenshots reflect the final CSS.

Earlier attempts are preserved. A concurrent Decision Trees runtime timeout passed when rerun alone without changing its limit or assertions. The other legacy test corrections are described above. No test was disabled, no numerical tolerance relaxed and no learner file restored to manufacture a pass.

| # | Acceptance criterion | Evidence / result |
| --- | --- | --- |
| 1 | Whole OS redesign | Shared presentation applies to all seven workspace routes and lesson archetypes. |
| 2 | All canonical lessons inherit it | All 136 canonical experiences passed the shared-shell route sweep. |
| 3 | Specialized environments retained | Domain renderers and model logic unchanged; all fifteen supervised experiences visually reviewed. |
| 4 | Avoid generic dashboard patterns | Compact Current Focus, neutral surfaces, open document sections; no decorative hero art, invented metrics or new generic card grid. |
| 5 | Consistent system | Existing final stylesheet now defines shared colors, typography, spacing, controls, radii, focus and motion. |
| 6 | Clearer context / next action | Compact contextual shell, current subject/unit/lesson, metadata-driven path, visible section/stage and specific continuation actions. |
| 7 | Saved-state resume surfaced | Existing investigation/capstone drafts and ordinary reading position feed Today/Curriculum; reload/resume browser check passes. |
| 8 | Completion is not mastery | Completed counts remain labeled; guided work remains practice, with evidence/retention presented separately. |
| 9 | Evidence semantics unchanged | No competency, evidence, assistance, assessment or delayed-retrieval code changed. Unit and browser evidence checks cover those contracts. |
| 10 | Code/labs/projects functional | Existing editor/runtime and model modules retained; desktop suite and dedicated workflows exercise execution, feedback and persistence. |
| 11 | Both themes | Both themes covered by route sweep and representative screenshots. |
| 12 | No page overflow at tested sizes | 1,430 route/theme/viewport checks across the five requested desktop sizes; no horizontal page overflow. Code/table-local scrolling remains intentional. |
| 13 | Learning data protected | Original database/WAL/SHM hashes unchanged; isolated learners used throughout. |
| 14 | Existing regressions | **Passed:** all model suites, both capstone suites, established desktop suite and supporting regressions; see the execution summary above. |
| 15 | No mobile/curriculum expansion | No mobile scenarios run, no subject/lesson added, all content hashes unchanged. |


## Remaining visual boundaries

Specialized chart labels, some denser domain tables and educational semantic palettes retain their existing local styling. They passed their relevant desktop checks, but this work does not claim a universal pixel-level redesign or contrast audit of every SVG mark. Existing internal code/table scroll areas remain where needed; the page itself does not overflow at tested sizes. The presentation uses installed system fonts and existing DOM/SVG assets, with no added frontend dependency. The final shared CSS is approximately 18 KB; no controlled load-time benchmark was conducted. No outstanding failure remains in the executed verification inventory.
