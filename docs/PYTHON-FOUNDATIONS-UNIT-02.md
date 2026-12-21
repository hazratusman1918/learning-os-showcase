# Python Foundations & Engineering — Unit 02

Implemented 23 October 2026. Unit 02 makes the next planned route, **Decisions and repetition**, playable with seven lessons. The sequence assumes Unit 01 and keeps each new control-flow idea small before combining them.

| Order | Lesson | New idea |
| --- | --- | --- |
| 1 | Compare Values | Equality and ordering comparisons; `True` and `False` |
| 2 | Combine Yes-or-No Questions | `and`, `or` and Boolean conditions |
| 3 | Choose with if and else | Conditional blocks, indentation and two paths |
| 4 | Choose Among Several Paths | Ordered `elif` branches and decision boundaries |
| 5 | Repeat with for and range | Iteration, range boundaries and a running total |
| 6 | Repeat with while | Loop conditions, state changes and termination |
| 7 | Mini Program: Decide and Repeat | Input conversion, a decision and a finite loop together |

The prerequisite route runs in order from `py-first-mini-program` through the seven Unit 02 lessons. Every lesson begins with a tailored **Understand · before the example** section: a short bridge and an at-a-glance list of essential symbols or ideas. It is followed by a worked trace, a prediction, experiments, a debugging repair, guided practice, an independent changed case, reflection and retrieval. The capstone uses Unit 01's local sample-response field for `input()` and changes the score to show how the selected branch affects repeated output.

## Curriculum routing

The existing `python-foundations-unit-02` chapter contains the `python-foundations-02` module, which now has `available` status and the seven lesson records. The parent subject now reports Units 01–06 as playable; Units 07–12 stay planned. The route is linked to the Unit 01 module in the curriculum map, and each lesson has its own ordered prerequisite edge.

## Authoring and content model

`scripts/python-foundations-unit-02.mjs` is the authoring source for this unit. It uses `scripts/python-foundations-understand.mjs` for the lesson-specific pre-example primers and `scripts/python-foundations-visuals.mjs` for the line-synchronized visual maps, then writes the seven experience JSON files and updates the canonical manifest and curriculum metadata. `node scripts/build-catalogue.mjs` regenerates `content/lessons.json`, `content/catalogue.json` and `content/search-index.json` from those canonical sources.

The authoring script and catalogue build completed successfully. The catalogue's content validation checked the experience schema and route references. Full test suites were not run for this change.
