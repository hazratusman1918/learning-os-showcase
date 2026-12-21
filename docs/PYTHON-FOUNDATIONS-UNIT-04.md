# Python Foundations & Engineering — Unit 04

Implemented 23 October 2026. Unit 04, **Functions and reusable reasoning**, adds nine playable lessons after Unit 03.

| Order | Lesson | New idea |
| --- | --- | --- |
| 1 | Define and Call a Function | `def`, indentation, execution order and repeated calls |
| 2 | Parameters and Arguments | Required values, positional calls and keyword calls |
| 3 | Optional Arguments and Defaults | Required versus optional parameters and overriding a default |
| 4 | Return Values, Not Just Output | `return`, `print`, `None` and reuse at the call site |
| 5 | Local Names and Scope | Parameters, local assignments and outside names |
| 6 | Useful Built-in Functions | `len`, `sum`, `min`, `max` and `sorted` |
| 7 | Break a Task into Small Functions | Focused responsibilities and composing returned values |
| 8 | Small Functions with `lambda` | Short function expressions and `sorted(key=...)` |
| 9 | Mini Program: Reusable Order Summary | A connected order calculation with functions and built-ins |

The prerequisites form a single route from the Unit 03 collections capstone through all nine lessons. Each lesson begins with a tailored **Understand · before the example** primer and a topic-specific visual flow map. The worked sequence, prediction, experiments, debugging repair, guided task, independent changed case, reflection and retrieval cover both what code displays and what values return to callers.

The examples keep function responsibilities small, pass changing data through parameters, and separate calculations from display. The defaults lesson explains that defaults are evaluated once and flags the shared mutable-default pitfall; the scope lesson makes dependencies visible; the lambda lesson keeps the use narrow and practical with a sorting key. Unit 05 introduces file-related exceptions; recursion, decorators, generators and advanced functional tools remain later topics.

## Curriculum routing

The `python-foundations-unit-04` chapter contains the `python-foundations-04` module, now marked `available`. The subject currently has 53 playable lessons across Units 01–06; Units 07–12 remain planned.

## Authoring and content model

`scripts/python-foundations-unit-04.mjs` authors the nine Unit 04 experiences and updates canonical metadata. `scripts/python-foundations-understand.mjs` provides the primer wording, and `scripts/python-foundations-visuals.mjs` provides the line-synchronized flow visual helper. `scripts/python-foundations-audit-additions.mjs` supplies the four focused additions discovered during review of Units 01 and 03: numeric operators, list slices and methods, dictionary iteration and safe lookup, and set operations.

The catalogue build completed and validated the lesson schemas and route references. Full test suites were not run.
