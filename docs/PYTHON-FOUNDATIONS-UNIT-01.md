# Python Foundations & Engineering — Unit 01

Implemented 23 October 2026. Unit 01 now contains eight playable beginner lessons.

| Order | Lesson | New idea |
| --- | --- | --- |
| 1 | Your First Python Program | Output, strings, numeric expressions, comments and syntax |
| 2 | Numbers and Calculations | Arithmetic, number values and operator precedence |
| 3 | Powers, Division and Remainders | `**`, `//`, `%`, and quotient/remainder reasoning |
| 4 | Text and Strings | Quoted text, concatenation and the distinction between text and arithmetic |
| 5 | Names for Values | Variables, assignment, updating values and formatted strings |
| 6 | Ask the User | `input()`, prompts, returned text and personalized output |
| 7 | From Text to Numbers | `int()`, `float()` and why input needs conversion before arithmetic |
| 8 | Build a Small Program | A complete input → conversion → calculation → labeled output sequence |

Each new lesson has a dedicated **Understand · before the example** section with a short bridge and essential symbols or concepts, followed by a worked example with a synchronized trace, a prediction, small experiments, a debugging repair, a guided task, an independent changed case, reflection and retrieval. The sequence reuses the shared Python editor, isolated worker, draft storage, evidence and review systems. Units 02–06 are now playable in the existing twelve-unit map; Units 07–12 remain planned.

## Sample input

The runner did not previously accept interactive standard input. Lessons 6–8 add an explicit sample-response field above the lesson workspace. Its value is supplied to `input()` for each example, experiment, debugging task and coding run, and it is saved with the learner's existing drafts. During retrieval, the last saved sample is reused. Inputs are limited to eight strings of at most 200 characters in the isolated worker.

This is a local practice input control, not a terminal session. Invalid numeric text still raises the ordinary Python conversion error; input validation and recovery belong in a later unit.

## Authoring and content model

`scripts/python-foundations-unit-01.mjs` authors the original route, while `scripts/python-foundations-audit-additions.mjs` adds the numeric-operator lesson and places it before Text and Strings. `scripts/python-foundations-understand.mjs` holds their tailored pre-example primers and the later unit primers; `scripts/python-foundations-visuals.mjs` holds their topic-specific, line-synchronized visual maps. These sources write the experience JSON and update canonical metadata. `content/experiences/` and `content/lesson-manifest.json` remain the runtime sources; `content/lessons.json`, `content/catalogue.json` and `content/search-index.json` are generated projections.

The initial Lesson 01 handoff remains in [PYTHON-FIRST-PROGRAM.md](PYTHON-FIRST-PROGRAM.md); it records the state and verification at that earlier checkpoint. This follow-on implementation was authored and the catalogue projections regenerated. The unit authoring/build step completed successfully; the full test suites were not run for this change.
