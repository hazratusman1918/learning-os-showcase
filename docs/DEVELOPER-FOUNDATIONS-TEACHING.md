# Developer Foundations: explain before applying

Updated 8 October 2026. All 16 existing Developer Foundations lessons now include a visible primer before the worked example in Beginner and Advanced modes.

Each lesson contains a topic orientation, starting-knowledge refresher, 12 topic-specific definitions plus 12 Python language refreshers, three sequenced explanatory sections, a notation and syntax guide, and two self-checks with revealable explanations. The explanations distinguish the actual subject from its offline Python simulation. Every worked-code line has an authored explanation and concrete state description. Existing diagrams remain aligned with unchanged code.

Coverage: terminal/filesystem; paths and text decoding; imports and namespaces; environments and dependencies; Git staging/snapshots; ancestry and recovery; collaboration and conflicts; debugging; testing; project structure; HTTP/JSON; SQL; data structures/BFS; complexity/binary search; reproducibility; integrated project capstone.

## Canonical authoring

Edit `content/experiences/dev-*.json`. The optional `foundation` field holds `orientation`, `prerequisites`, `sections` (title and paragraphs), `syntax` (term/definition pairs), and `readiness` (question/answer records). Vocabulary remains in the shared `vocabulary` field so catalogue search also finds it. `public/foundation-primer.mjs` validates and renders the new teaching structure with escaped text. `lesson-content.mjs` invokes its validator; `lesson-components.mjs` places it before executable activities. Other tracks do not acquire a primer automatically.

Run `node scripts/build-catalogue.mjs` after canonical edits. The migration script under `outputs/developer-foundations` records this editorial pass; it is not an ongoing authoring source and should not be rerun over later canonical edits.

## Existing learner state

Lesson IDs, prerequisites, task identifiers, exercise source, assertions, solutions and assessment contracts are unchanged. Evidence content versions are preserved because assessed behavior is unchanged; the primer has its own revision. Existing drafts, notes, results and progress are not migrated or rewritten. Opening self-checks is self-reviewed reading and records no mastery evidence. Time estimates are now at least 65 minutes per lesson, with at least 100 minutes for the capstone; longer existing estimates are preserved.

## Verification

- `npm run validate`: shared schemas and generated projections.
- `npm test`: all 116 tests pass, including complete glossary visibility and teaching order in both modes, escaped text and malformed-primer rejection.
- `node tests/developer-foundations-browser.mjs`: all 16 lessons, both modes, keyboard self-checks, 1280/1600 desktop screenshots in both themes, note persistence, no evidence from reading and no external network requests. Uses an isolated temporary database.
- `EXPANSION_SUBJECT=developer node tests/expansion-browser.mjs`: existing executable examples, predictions, implementation/advanced solutions, experiments, capstone workshop checks and rejection of incomplete or buggy programs in the bundled browser Python runtime. Uses an isolated temporary database.

The tests verify contracts and rendering; they do not certify that every learner will understand every explanation. Further refinements should be driven by specific points of confusion while retaining the explain-before-example sequence.
