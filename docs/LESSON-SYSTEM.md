# Shared guided lesson system (v0.3)

The Objects lesson is now a content instance of the same system used by every lesson. There is no legacy lesson-page fallback. All ten Python → NumPy routes render through `renderLesson` and bind through `bindLesson`.

## Responsibilities

| Module | Responsibility |
| --- | --- |
| `public/lesson-content.mjs` | Version-2 content validation; normalize compact catalogue metadata and experience data for navigation, review and search |
| `public/lesson-components.mjs` | OverviewCards, WorkedExample, walkthroughDetail, VisualExplanation, LearningSupport, PredictionExercise, ImplementationTask, HintLadder, ExperimentSection, DebugChallenge, TeachBack, LearningUtilities, MasteryEvidence, NextBestAction and optional DomainPanels |
| `public/lesson-controller.mjs` | One interaction lifecycle with abortable handlers, existing save queue, existing isolated Python runner, draft preservation and assistance recording |
| `public/lesson-learning.mjs` | Lesson preferences, hint window, prediction comparison, evidence presentation and next-action decisions |
| `public/engine.mjs` | Unchanged shared mastery, retrieval scheduling, portable-state validation and search |
| `public/lesson.css` | Shared dark/light, responsive and reduced-motion teaching layout |

`renderReferenceLesson` and `bindReferenceLesson` remain compatibility aliases, not separate implementations. CSS class names retaining “reference” are stable hooks, not a special case in routing. Only the reference-map visual renderer knows the Objects example.

## Content and future domains

Each catalogue entry resolves automatically to `content/experiences/<id>.json`. There is no lesson-ID conditional and no custom page to register. A new Mathematics, Pandas, ML, LLM or MLOps lesson inherits modes, prediction, implementation, debugging, reflection, hints, notes, evidence, review and styling by satisfying this contract.

The current ten experiences are loaded locally at startup for complete offline search. This keeps search and route behavior consistent at this size. For hundreds of lessons, split the search index from experience bodies and lazy-load bodies; no large-curriculum performance claim is made in this release.

Visuals are declarative and escaped:

- `references`: the original pointer diagram.
- `trace`: one textual state/shape diagram per worked code line.
- `equation`: one readable arithmetic/equation trace per line, with a caption.
- `table`: headers and rows for local dataset/metric or before/after panels.
- `flow`: ordered nodes for a pipeline or architecture walkthrough.

Optional `extensions` use `{title, explanation, visual}` and the same visual registry. Example: ML may add Dataset, Model and Metric panels; Pandas may add before/after tables; tensor or attention teaching may use labeled traces. A future interactive tensor, attention or graph widget requires a new registered renderer, validator and keyboard/offline tests. These specialized simulators are extension points, not shipped simulators. Equation visuals are Unicode text, not a new remote mathematical rendering dependency.

## State compatibility

Portable learner state stays version 1; SQLite stays schema 1. Content schema is independently versioned at 2. Stable lesson IDs remain `objects`, `functions`, `arrays`, `indexing`, `masks`, `broadcasting`, `axes`, `reshape`, `linear`, `random`.

- Existing notes, bookmarks, reviews, evidence and beginner drafts retain their keys.
- Beginner implementation function names and contracts remain compatible with the prior curriculum.
- Advanced code uses `<id>-advanced`, separately from the beginner draft.
- `lessonUI[id]` stores mode, selected walkthrough line, activities and answer/guidance reveals. Old backups lacking it are normalized additively.
- Experiment preset index and code persist in the existing drafts map.
- Planning checkboxes are separate for beginner and advanced tasks.

Content changes do not reset mastery or fabricate attempts. Tests use separate temporary databases, never the learner database.

## Evidence and assistance

Reading and completing a page record activity only. Prediction checks the supplied output and selected mechanism separately; prose reasoning is saved, not graded as correct based on length. Text-output comparison ignores indentation and comma spacing but is not a Python interpreter. JSON-line comparison remains supported for the Objects prediction.

Implementation and debugging evidence require executable checks. Reflection remains self-reported half credit. The last three attempts in each evidence category contribute to the existing transparent weighted score. Each hint level discounts evidence by 12%. Mastery requires an independent coding success and successful delayed retrieval, not completion.

Hints unlock progressively after a coding attempt. Levels 1–4 lead to a separately confirmed fifth-level solution. Assistance is lesson-scoped across modes and persists for 24 hours; changing mode does not erase assistance. This is educational feedback, not an anti-cheating examination system.

## Completed migration

1. Objects: existing gold-standard content retained.
2. Functions: call/return trace, input contract, fractional-mean bug; weighted-mean extension.
3. Arrays: dimensional layout and dtype; independent-storage extension.
4. Indexing: view offsets and mutation; reversed-stride selection extension.
5. Masks: element decisions and filtering; whole-row filtering extension.
6. Broadcasting: right-aligned shapes and feature offsets; row scaling extension.
7. Axes: reduction direction and safe standardization; train-only transformation extension.
8. Reshape: value positions, transpose and assembly; empty-safe sample flattening extension.
9. Dot products: explicit products and sums, geometric limits; multiple linear outputs extension.
10. Randomness: shared permutations, stable sorting and repeatability limits; stable paired sorting extension.

## Next batch

Pandas: Series/DataFrames and schema inspection → indexing/filtering → missing values and duplicates → grouped summaries → joins and reshaping → an audited cleaning project. Package and validate its offline runtime dependencies before marking lessons runnable. Then visualization and integrated mathematics can use the same contract. Later curriculum tracks remain prerequisite maps and project briefs until original, tested experiences are authored.
