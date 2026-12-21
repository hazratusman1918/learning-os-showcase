# Python Foundations & Engineering — Unit 07

Unit 07, **Objects and Python protocols**, is complete with six playable lessons. It follows the first six units’ beginner route and adds an **Understand · before the example** primer, a source-line-synchronized visual map, prediction, experiments, debugging, guided implementation, an independent changed case and retrieval reflection to every lesson.

| Order | Lesson | Core ideas |
| --- | --- | --- |
| 01 | Create Objects from a Class | Classes, instances, `__init__`, `self`, attributes and methods |
| 02 | Compose Objects to Model Relationships | Has-a relationships, references, components and delegation |
| 03 | Model Is-A Relationships with Inheritance | Base classes, subclasses, inherited state and `super()` |
| 04 | Override Methods and Extend Parent Behavior | Dynamic dispatch, overriding and cooperative parent behavior |
| 05 | Represent Records with Dataclasses | Annotated fields, generated methods, defaults and value equality |
| 06 | Connect Objects to Built-In Protocols | Special methods, `len`, string display and comparisons |

The sequence moves from independent instances to relationships, then introduces inheritance only after learners have seen composition. Dataclasses and protocols come after state and method behavior. Python does not enforce exclusive ownership for composed objects; the composition lesson states this limit directly.

## Authoring

Lessons 01–02 are authored in `scripts/python-foundations-unit-07.mjs`; lessons 03–06 and Units 08–11 are authored in `scripts/python-foundations-units-07-12.mjs`. Unit 12 lesson specifications live in `scripts/python-foundations-units-12.mjs`. Run the shared author and catalogue generation commands after editing:

```text
node scripts/python-foundations-units-07-12.mjs
node scripts/build-catalogue.mjs
```

The bundled Python lesson runtime runs the examples locally. No external packages or machine-level setup are needed for Unit 07.

## References

- [Python Tutorial: Classes](https://docs.python.org/3/tutorial/classes.html)
- [Python Data Model](https://docs.python.org/3/reference/datamodel.html)
