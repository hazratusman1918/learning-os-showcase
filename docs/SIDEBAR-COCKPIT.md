# Desktop learning navigator — second pass

2 October 2026. Scope: navigation and desktop presentation only.

## Result

The former six-row workspace launcher used 300px at 1366×768 and left the path only 218px. The new two-column, three-row launcher uses 117px including its heading. A compact current-position block shows the canonical subject, unit, lesson number/title and next destination. The 286px sidebar preserves the Usman brand and compresses Local-first / Data & settings into one footer row.

The layout is a viewport-height flex column. Brand, launcher, current context, path heading and footer are fixed portions; the tree takes the remaining space with `flex:1; min-height:0; overflow-y:auto`. There is one tree scroll container, no nested unit scrolling or arbitrary path height. At 1366×768 it receives 391px; at 1440×900, 523px; at 1600×1050, 673px; at 1920×1080, 703px. All four sizes retain the footer without sidebar or horizontal page overflow.

## Canonical grouping contract

Existing `curriculum.chapters` is reused as the unit representation. The minimal additive extension is `subjectId` plus `lessons` for chapters that group lessons within a root module. Existing Pandas chapters retain `modules` membership. A chapter must contain exactly one nonempty list: `modules` or `lessons`. Root-module order determines subjects; chapter array order determines units; manifest order determines lessons. IDs, parent modules, prerequisites and teaching content are unchanged.

`subjectGroups` validates known members, subject ownership, unique chapter IDs, exact-once lesson membership, full coverage and preservation of manifest order. The existing content validator invokes this model. No grouping table, prefix inference or alternate curriculum representation exists in the UI. Small future subjects without chapter metadata have a generic Lessons unit; authors should provide canonical chapters for larger subjects.

All seven implemented subjects use units: Python 1, Developer Foundations 5, NumPy 3, Pandas 8, Visual Reasoning 4, Mathematics 8, Learning from Data 7. Each of the 121 lessons appears exactly once.

### Mathematics for Learning

| Unit | Lessons |
| --- | ---: |
| Language & functions | 5 |
| Vectors & matrices | 8 |
| Calculus & local change | 6 |
| Optimization | 1 |
| Probability & expectation | 4 |
| Descriptive statistics | 2 |
| Sampling & inference | 5 |
| Integration & capstone | 1 |

### Learning from Data

| Unit | Lessons |
| --- | ---: |
| Foundations & framing | 4 |
| Baselines & generalization | 3 |
| Evaluation design & metrics | 4 |
| Fit & learning curves | 3 |
| Features & pipelines | 4 |
| Diagnosis & shift | 2 |
| Experimental discipline & capstone | 2 |

## Interaction and semantics

The position uses the existing active lesson or `state.lastLesson`. No extra current-position state is introduced. Direct navigation opens the correct subject/unit and reveals the active link after layout. The current subject/unit remain open so their lesson remains discoverable; all other branches expand independently. Native details/summary retain disclosure semantics and Enter/Space activation. Tab works normally; arrows, Home and End provide optional tree traversal. Focus outlines remain visible.

Subject and unit counts use unique `state.completed` membership. They are labelled Completed and explicitly described as study completion, not mastery. Current/completed/available status uses a dot/check/open circle with accessible labels. Counts refresh through the existing save event without rebuilding editors. Full lesson labels wrap at a readable size, with aligned numbers/status and a subtle current background/accent edge.

Expansion preferences migrate the previous subject-only browser preference into `usman-sidebar-navigation-v2`, with separate subject/unit booleans. These are local UI preferences, outside learner state and backups. Invalid/unavailable browser storage falls back safely. No strict accordion, new search, dependencies, network calls, evidence changes or database migration.

## Verification and artifacts

Targeted unit checks cover order, exact-once membership, canonical deep-link context, read-only rendering, completion semantics, and rejection of overlapping, incomplete, reordered and cross-subject assignments. The desktop browser script uses a temporary `LEARNING_DATA_DIR`, verifies its server PID and removes only its own checked temporary directory. It visits all 121 routes, checks active-link visibility, launcher sizing, footer/scroll bounds, keyboard navigation, persisted disclosures, multiple units, both themes, completion counts and protected learner-state fields.

Screenshots and machine-readable results live in `outputs/sidebar-v2`: Mathematics at all four sizes, Learning from Data, collapsed subjects, multiple units, lower Mathematics/capstone and light theme. Screenshots were visually inspected. No mobile checks were performed.

Teaching and installed learner-data SHA256 baselines are recorded in `baseline-integrity.json`; final verification results are in `integrity-results.json`. All 121 experience hashes and the installed `learning.sqlite` hash are unchanged. The installed WAL and transient shared-memory hashes changed during the run, so complete live-file byte stability cannot be certified. These installed files were only read for hashing; all test servers used temporary data directories. The browser fixture separately verifies preservation of completion, evidence, reviews, notes, drafts, projects and workshops under navigation.

Final results: 93/93 unit tests; canonical validation for all 121 experiences, 35 modules and 14 projects; generated catalogue/search consistency; 8 targeted desktop browser checks including every lesson route; 12/12 established desktop regression scenarios. Zero unexpected page errors and external requests. The real offline Python/NumPy regression, hints/reveal/reset, persistence, reviews, backup/import, API isolation and restart behavior all pass.

## Files in this change

- `content/curriculum.json`: canonical unit metadata only.
- `public/sidebar-path.mjs`: grouping, current context, rendering, expansion/scroll/keyboard controller.
- `public/sidebar-path.css`: compact desktop cockpit presentation.
- `public/app.mjs`: launcher/context/footer integration.
- `tests/sidebar.test.mjs`, `tests/sidebar-browser.mjs`: targeted checks.
- `docs/SIDEBAR-COCKPIT.md`, `docs/SIDEBAR-HIERARCHY.md`: handoff and historical pointer.

## Limits

Expansion preferences are browser-local and do not travel with learner backups. The current branch stays expanded; inactive branches may be collapsed freely. Native desktop scrollbar visibility follows OS/browser settings; the scroll area has a usable 10px styled scrollbar when displayed. Existing historical responsive CSS remains; no mobile work or unrelated feature work was started. No lesson content, mastery, evidence, editor/workshop, review or project semantics changed.
