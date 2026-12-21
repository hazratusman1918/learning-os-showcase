# Python Foundations & Engineering — Unit 03

Implemented 23 October 2026. Unit 03, **Collections and data transformations**, adds eleven playable lessons to the route after Unit 02.

| Order | Lesson | New idea |
| --- | --- | --- |
| 1 | Lists and Indexing | Ordered values, zero-based indexes and negative indexes |
| 2 | Update and Traverse Lists | Iterate through values, mutate items and build a result list |
| 3 | List Slices and Common Methods | Slices, exclusive stop indexes, append, pop and mutation |
| 4 | Tuples and Unpacking | Group fixed values and assign them to names |
| 5 | Dictionaries and Key Lookup | Map descriptive keys to values and update entries |
| 6 | Visit Dictionary Keys and Values | `get`, `keys`, `values`, `items` and pair unpacking |
| 7 | Sets and Membership | Keep unique values and check membership without relying on order |
| 8 | Compare Sets with Set Operations | Union, intersection, difference and symmetric difference |
| 9 | Copying and List Aliases | Understand shared references, mutation and shallow copies |
| 10 | Comprehensions and Transformations | Build a list by transforming and filtering source values |
| 11 | Mini Program: Transform a Score List | Combine lists, a comprehension and a dictionary summary |

Every lesson starts with the tailored **Understand · before the example** section, then moves through a worked trace, prediction, experiments, debugging repair, guided practice, an independent changed case, reflection and retrieval. Each worked example also has a topic-specific SVG visual map that highlights the relevant collection, operation and result as the learner selects each code line. The examples use small collections so learners can trace each value. The copying lesson explains the shallow-copy limit, and the set lesson avoids relying on display order.

## Curriculum routing

The `python-foundations-unit-03` chapter contains the `python-foundations-03` module, now marked `available`. The lesson prerequisites form an ordered route from `py-decisions-and-loops` through all eleven lessons. The parent subject reports Units 01–06 as playable; Units 07–12 remain planned.

## Authoring and content model

`scripts/python-foundations-unit-03.mjs` authors the original eight experiences and updates the canonical manifest and curriculum metadata. The shared `scripts/python-foundations-understand.mjs` source contains the tailored pre-example primers, while `scripts/python-foundations-audit-additions.mjs` authors the three additional coverage lessons. `scripts/python-foundations-visuals.mjs` holds the lesson-specific diagram states and is used by each unit authoring script, so regenerated lessons retain their visual maps. The catalogue build regenerates `content/lessons.json`, `content/catalogue.json` and `content/search-index.json` from canonical content.

The unit authoring script and catalogue build completed successfully. Catalogue generation validated the lesson schemas and prerequisite references. Full test suites were not run for this change.
