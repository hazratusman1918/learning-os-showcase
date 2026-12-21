# Learning OS 2.0 UI audit

18 October 2026. Scope: presentation throughout the existing desktop OS.

## Repository inventory

- Seven workspace routes: Today, Curriculum (including optional Expedition), Review, Projects, Notebook, Insights, Settings; hash-based lesson routes retain section and walkthrough positions.
- `app.mjs` owns shell, routing and utility pages. `dashboard.mjs` owns Today; `curriculum-view.mjs` owns the outline/preview browser. `sidebar-path.mjs` already provides metadata-driven subjects, units, current context and disclosure persistence.
- 136 canonical experiences load lazily through `content-loader.mjs`. `lesson-components.mjs` and `studio-ui.mjs` provide ordinary documents, workshops, mathematics/data studios and capstones. `investigation-ui.mjs` surrounds fourteen distinct supervised model environments; `capstone-ui.mjs` provides the fifteenth experience.
- CodeMirror, console, workshop and project infrastructure already exist. SVG charts, visual maps, mechanism diagrams and model-specific labs should retain their internal layouts and educational colors.
- `design-system.css` is already the final shared stylesheet. Earlier domain styles provide functional layouts; refine the final presentation layer rather than introducing a second theme or component framework.
- SQLite and existing JSON drafts own learner state, including investigation/capstone positions. No new persistence format is needed. Completion, objective evidence, assistance and delayed retention remain separate.

## Findings and implementation direction

| Area | Finding | Refinement |
| --- | --- | --- |
| Tokens | Colors exist; radius, spacing, motion and typography are scattered | Extend the existing theme contract with shared scales and semantic colors |
| Shell | 300px sidebar and 68px top bar compete with laptop content | Compact rail/top bar; retain one path scrollbar and disclosures |
| Today | Large generic greeting, decorative geometry, generic resume action | Compact heading, precise Current Focus, saved-stage context, quieter paths |
| Curriculum | Strong existing outline/preview and canonical hierarchy | Refine row density, selection and surfaces; preserve behavior |
| Lessons | Rounded, shadowed cards around most prose | Document sections with functional inset surfaces and readable rhythm |
| Investigations | Sound specialized labs; small context and uneven stage affordances | Consistent stage rail, explicit stage context, neutral task surfaces |
| Coding | Existing Run/Check and console separation | Preserve editor behavior; quieter frame, consistent controls and feedback |
| Utility pages | Identical card framing and slogan-like titles | Clear page names, notebook reading width, review focus and structured tables |
| Accessibility | Existing semantics and focus support | Consistent focus/disabled states and reduced-motion coverage |

## Boundaries and discrepancies

The Prototype 2/3 artifacts were not supplied with this request; implement the stated structural and atmospheric principles rather than claiming pixel fidelity. The historical Phase 7 handoff names E: and 33 experiences; D: and the current 136-entry catalogue are authoritative. All 15 Supervised Models experiences include the capstone (fourteen investigations plus capstone), rather than fifteen investigations plus an additional capstone.

Baseline: `outputs/ui-redesign/baseline.json` contains immutable source and exclusive-read learner DB/WAL/SHM hashes. Existing extensive uncommitted work is preserved. Browser tests must launch their own servers with isolated learner directories. No live database connection, copying over learner files, curriculum regeneration or new dependency is needed.
