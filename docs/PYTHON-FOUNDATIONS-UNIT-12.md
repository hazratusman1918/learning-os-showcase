# Python Foundations & Engineering — Unit 12

Unit 12, **Python for AI/ML engineering**, completes the twelve-unit route with six playable lessons. The focus is the dependable Python around an analysis or model: repeatable inputs and transformations, explicit settings, numerical-array handoff, clean service boundaries and installable project artifacts.

| Order | Lesson | Core ideas |
| --- | --- | --- |
| 01 | Make a Data Pipeline Reproducible | Deterministic stages, local random generators and provenance |
| 02 | Load and Validate Configuration | Environment values, parsing, defaults and range checks |
| 03 | Move Numeric Work into NumPy Arrays | `ndarray`, dtype, shape, vectorization and broadcasting |
| 04 | Keep Service Boundaries Thin | Request validation, ordinary core functions and framework fit |
| 05 | Package a Python Project for Reuse | Project layout, `pyproject.toml`, metadata and distributions |
| 06 | Capstone: Build a Reproducible Data Summary | Validated records, deterministic aggregation and handoff context |

The final lesson integrates contracts, functions, a stable summary shape and run metadata. The packaging lesson teaches the release path without publishing an artifact. The NumPy lesson links ordinary Python inputs to array shape and dtype.

## Authoring

Unit 12 specifications live in `scripts/python-foundations-units-12.mjs` and are written by the shared `scripts/python-foundations-units-07-12.mjs` author. Regenerate with the commands in [Unit 07 authoring](PYTHON-FOUNDATIONS-UNIT-07.md#authoring).

## References

- [Python `random`](https://docs.python.org/3/library/random.html)
- [Python `os.environ`](https://docs.python.org/3/library/os.html#os.environ)
- [NumPy: The absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html)
- [Python Packaging User Guide: Packaging Python Projects](https://packaging.python.org/en/latest/tutorials/packaging-projects/)
