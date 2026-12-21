# Python Foundations & Engineering — Unit 08

Unit 08, **Iteration and advanced functions**, has seven playable lessons. Learners move from consuming iterators to implementing lazy workflows and function wrappers. Each lesson includes the beginner primer, line-synchronized visual map, prediction, editable experiment, debugging repair, guided task, independent task and retrieval reflection.

| Order | Lesson | Core ideas |
| --- | --- | --- |
| 01 | Consume Iterators One Value at a Time | Iterable vs iterator, `iter`, `next` and exhaustion |
| 02 | Build a Small Custom Iterator | `__iter__`, `__next__`, iteration state and `StopIteration` |
| 03 | Produce Values with `yield` | Generator functions, suspended state and lazy values |
| 04 | Filter and Transform Lazily | Generator expressions, filters and on-demand work |
| 05 | Remember State with a Closure | Enclosing scope, captured values and `nonlocal` |
| 06 | Wrap Functions with Decorators | Wrappers, argument forwarding, metadata and call flow |
| 07 | Capstone: Build a Lazy Reading Pipeline | Streaming filter/transform stages and consumption |

The capstone connects generator functions and generator expressions. It emphasizes when iteration happens and what state is retained instead of treating lazy syntax as a collection already built in memory.

## Authoring

Unit 08 specifications and the shared Units 07–11 authoring entry point are in `scripts/python-foundations-units-07-12.mjs`. Regenerate with the commands in [Unit 07 authoring](PYTHON-FOUNDATIONS-UNIT-07.md#authoring).

## References

- [Python Tutorial: Iterators](https://docs.python.org/3/tutorial/classes.html#iterators)
- [Python Tutorial: Generators](https://docs.python.org/3/tutorial/classes.html#generators)
