# Authoring guided lessons

All lessons use the shared system documented in `LESSON-SYSTEM.md`. Content lives in `content/experiences/<id>.json`; catalogue metadata, sequence guidance and conceptual prerequisites live in `content/lesson-manifest.json`. Schema version 2 is enforced both during validation and application startup. There is no special Objects-only route or fallback to compressed lessons.

## Add a lesson

1. Add catalogue metadata: stable `id`, `title`, `module`, `prerequisites`, `minutes`, `difficulty` (1–3), `concepts` and `reviewTags`. The module must exist in `curriculum.json`. Prerequisites form an acyclic graph. Do not rename an existing ID without a learner-state migration.
2. Author a matching experience JSON file. Use a migrated concept as a structural reference, but write new explanations, examples, mistakes and hints appropriate to the topic. Do not mechanically substitute topic names.
3. Set `schemaVersion: 2`, `contentVersion` to a positive integer and `lessonId` to the catalogue ID.
4. Validate and test. Adding metadata and the experience file automatically wires routing, search, notes, hints, evidence, modes and review. No page-component edit is required.

## Required experience fields

- `simple` (at least two paragraphs), `why`, `takeaway`, `objectives`, `mentalModel`.
- `vocabulary`: `[term, definition]` pairs. `mistakes`: 2–5 `{belief, correction}` entries.
- `depth`: `detailed` and `technical` explanations, stating assumptions and limits.
- `worked`: filename, code, output, executable tests, notice list, visual and one step per code line. Each step includes title, syntax, state, returned and misunderstanding. Explain blank lines if used; keep introductory code short.
- `prediction`: code, prompt, expected output, options, correct index, feedback for every option and executable tests. `format` is `text` or `json-lines`. Require reasoning without pretending it is automatically graded.
- `implementation` and `advanced`: goal, before checklist, conceptual plan, starter, solution, executable tests, explained `checks`, five progressive hints. The beginner task also supplies `known`. Advanced mode must meaningfully deepen the challenge.
- `experiments`: titled questions, editable code and author-verification tests.
- `debug`: faulty code, repair starter, observedOutput, prompt and explanation. The repair uses implementation tests by default; an optional `tests` field can supply another contract.
- `reflection`, `reflectionChecks`, `connections`, `checkpoint` (prompt, options, correct index, explanation), `review` (kind, prompt, reference), primary `sources` and attribution.
- Optional `relatedLesson` and `extensions` for domain-specific panels. See the local visual registry in `lesson-components.mjs`.

Use plain text and local declarative diagrams. Never embed raw HTML, remote assets, executable JavaScript or credentials. Equation traces use readable Unicode notation. New rendering types need a validator, renderer and offline/accessibility tests before content can depend on them.

## Executable checks

Each exercise runs in a fresh isolated Python worker. Import NumPy explicitly. State input assumptions and test values, shape, ownership and invalid/boundary behavior where relevant. Verify exact worked/prediction outputs and that the deliberately broken implementation fails the contract. The shipped migration test iterates over all catalogue experiences automatically.

Tests explain a contract, not a hidden grading trick. Written explanations and self-graded reviews remain self-reported. No textual length threshold establishes correctness. Each hint ladder should progress from concept to direction, pseudocode, partial code and a full guided solution.

## Source conventions

Experience JSON is the runtime content source. `scripts/foundation-a.mjs`, `foundation-b.mjs` and `foundation-c.mjs` preserve the authored source for this migration; `author-foundation.mjs` intentionally rebuilds its nine JSON experiences and catalogue exercise/review metadata. If editing a batch lesson, update its authoring source too before regenerating. New lessons do not need to join this batch generator. The old `build-content.mjs` is guarded against overwriting the migrated corpus.

## Batch quality gate

Run `npm test`, `npm run validate`, `node scripts/check-vendor.mjs`, and `npm run test:migration`. Run `node tests/browser.mjs` for backup/import, API isolation and runner timeout regression checks. Browser tests need Playwright and Chrome, but learners do not. Test new dependencies without external requests. Inspect desktop/laptop layouts and keyboard/mouse interaction only. Do not validate mobile, tablet or narrow responsive layouts or generate mobile screenshots. Before running any mixed browser script listed above, select desktop-only coverage as described in [DESKTOP-ONLY.md](DESKTOP-ONLY.md); root AGENTS.md takes precedence over historical instructions.

Project briefs still require objectives, prerequisites, requirements, licensed/local dataset metadata, milestones, rubric, mistakes, extensions and reflection. Planned tracks are not finished lessons. Before expanding an algorithm track, cover assumptions, mechanics, evaluation, failure modes, alternatives and a project instead of generating generic algorithm pages.

See [Visual map authoring](VISUAL-MAPS.md) for synchronized diagrams and future domain extensions.

Pandas authoring, executable snapshot generation and the capstone contract are documented in [PANDAS.md](PANDAS.md).

See [Canonical authoring model](AUTHORING-V2.md). Regenerate compatibility/navigation/search outputs with `node scripts/build-catalogue.mjs` after authoring changes. Do not hand-edit content/lessons.json or the runtime catalogue/search index.
