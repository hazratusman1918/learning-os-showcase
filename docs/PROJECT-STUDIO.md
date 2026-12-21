# Project Studio catalogue redesign

Completed 20 October 2026. Scope: Projects discovery and presentation only.

## Inspection and design decisions

The canonical curriculum defines 14 projects. Sensor Data Quality Laboratory and Messy-data Investigation already have Beginner/Advanced coding workshops. Pandas auditable orders investigation links to an existing interactive lesson capstone. Eleven other projects are future briefs. Those definitions and their ordering remain unchanged.

Metadata supplies title, level, availability, prerequisites, objectives, requirements, dataset links, milestones, rubric, mistakes, extensions and reflection. There is no canonical category field or authoritative whole-project completion flag. Cards therefore show existing difficulty plus the actual experience format (coding workshop, interactive capstone or project brief). No invented subject categories, completion percentages or mastery badges were added.

Filters: All projects, Available (3), Upcoming (11), Saved work. Saved work comes from existing valid milestone ticks, nonempty project code/report drafts, workshop attempts or evidence for the linked capstone. It is not a certification of progress. Milestone counts explicitly say self-reported. An upcoming brief remains upcoming even if its historical checklist has ticks. Filter state is transient and adds no persistence fields.

## Implementation

- Compact desktop grid with project-specific lightweight SVGs, restrained subject-related accents and subtle surface gradients.
- Canonical titles/objectives and resolved prerequisite titles, with no invented descriptions or prerequisite completion claims.
- Native keyboard-operable disclosures. Opening a card expands it to the grid width so the existing workshop or brief has adequate space.
- Existing project detail rendering moved intact from the page-wide map to a render function. Existing workshops, level controls, report editors, dataset downloads, milestone inputs and capstone route remain in place.
- Existing canonical rubric/mistake/extension/reflection metadata is also visible for the two implemented workshops.
- One-time IntersectionObserver entrances: 12px rise, 380ms, 55ms stagger. Cards are visible by default; no animation library or JavaScript-dependent hidden state. Keyboard focus skips entrance, and reduced motion disables transitions/animation. Animation classes are removed after entrance so hover elevation continues to work.
- Scoped CSS only. Both themes use existing tokens. Sidebar, Today, Learning Paths, lessons and global navigation were not redesigned.

## Files changed

- `public/project-studio.mjs` — new catalogue renderer, actual saved-work derivation, filters and optional animation binding.
- `public/project-studio.css` — new styles scoped to `.project-studio`.
- `public/app.mjs` — delegates Projects presentation to the catalogue; reuses existing detail renderer and bindProjectLabs.
- `public/index.html` — loads the scoped stylesheet.
- `server.mjs` — serves the two new static assets through the existing allowlist.
- `tests/project-studio-browser.mjs` — focused disposable UI/navigation fixture.
- `docs/PROJECT-STUDIO.md` — this report.
- `outputs/project-studio/` — screenshots, baseline/report files and test results.

## Verification

Existing `tests/project-labs.test.mjs`: 4 passed, 0 failed. Covers distinct project levels, legacy draft/report keys, evidence boundaries and archived workshop progress.

`tests/project-studio-browser.mjs`: passed on a temporary learner directory and dedicated ports 4920/4921. Checks all 14 cards; available/upcoming/saved filters; honest empty state; keyboard expansion; preserved brief/rubric; no milestone/evidence changes from browsing; hover after entrance; workshop mounting; Beginner/Advanced switching; report persistence and reload; saved-work filter; and the existing `#lesson/pd-capstone` link. No browser exceptions or failed requests. No external requests or heavy plotting/ML packages were required.

Dark/light desktop screenshots and no-horizontal-page-overflow checks at 1366×900, 1440×900 and 1920×900. Reduced-motion behavior verified. No mobile checks or broad all-lesson regressions. Existing Python execution was not re-exercised end to end during this presentation-only pass; its implementation remains unchanged.

Screenshots: `outputs/project-studio/catalogue-{1366,1440,1920}-{dark,light}.png`.

## Preservation and limits

Source hash comparison confirms that all content files, Learning Paths/dashboard, shared design-system CSS, engine, storage and project-labs implementation are unchanged. The only changed pre-existing source files are app.mjs, index.html and server.mjs; new files are listed above.

The live database/WAL/SHM were locked by another process when an exclusive raw read was attempted. That access failed; no fallback read, database connection, copying, restoration, migration or write was attempted. A byte-for-byte learner-file comparison cannot be claimed for this pass. Every test server was explicitly given a temporary LEARNING_DATA_DIR and never used the live directory. See data-protection.json and source-preservation.json in the output folder.

Future briefs retain their existing generic objectives and self-reported milestone controls; they were not rewritten as implemented projects. No new project, educational rule, state schema or database migration was introduced. No Completed filter is presented because the repository cannot substantiate that whole-project status.

Restart the running local server once and refresh to load the newly allowlisted assets. No dependency installation or data migration is needed. Work stops at catalogue presentation for inspection.
