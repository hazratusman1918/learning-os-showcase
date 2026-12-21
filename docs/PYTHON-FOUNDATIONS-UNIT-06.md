# Python Foundations & Engineering — Unit 06

Implemented 24 October 2026. Unit 06, **Modules, environments and packages**, adds ten playable lessons after the Unit 05 file-workflow capstone.

| Order | Lesson | New idea |
| --- | --- | --- |
| 01 | Import Modules and Names | Module namespaces, selected imports, qualified names and aliases |
| 02 | Choose a Standard Library Tool | Reuse collections, statistics and datetime |
| 03 | Create and Import Your Own Module | Put reusable functions in a project .py file |
| 04 | Organize Related Modules into a Package | Package folders, __init__.py, submodules and a small public API |
| 05 | Separate Importing from Running a Script | __name__, __main__, entry points and import side effects |
| 06 | Isolate a Project with a Virtual Environment | Create and activate .venv, select its interpreter and recreate it |
| 07 | Install Third-Party Packages with pip | PyPI, interpreter-aware installs, requirements and package review |
| 08 | Describe a Project with pyproject.toml | Project metadata, runtime dependencies, build requirements and lockfiles |
| 09 | Choose a Project and Environment Tool | Compare uv, Poetry and Conda by workflow and existing project state |
| 10 | Capstone: Build a Small Study Report Package | Import a package API, validate scores and create a summary |

Every lesson begins with **Understand · before the example**, then presents a line-synchronized visual map, worked code, prediction, experiments, a debugging task, guided implementation, changed-case challenge and retrieval reflection. The route builds on Units 01–05 and leaves Units 07–12 planned.

The bundled Python runner is intentionally offline and runs in the browser. It can execute standard-library and temporary-package examples, but it does not install packages on the learner’s machine or create a local operating-system virtual environment. Lessons therefore explain terminal setup commands separately from the runnable Python example; no package downloads are needed to study this unit.

## Authoring and checks

scripts/python-foundations-unit-06.mjs is the canonical source for the ten experiences, visual frames, manifest entries and curriculum status/topics. scripts/python-foundations-understand.mjs contains the focused beginner primers. Re-run the generator after editing lesson source, then rebuild and validate the catalogue.

The desktop-only npm run test:python-foundations browser suite covers every route, before-example primer, visual map, worked example, prediction, beginner and advanced solution, experiment and intentional debug case. It also checks desktop navigation, overflow and blocked external requests.

## References

- [Python Tutorial: Modules](https://docs.python.org/3/tutorial/modules.html)
- [Python: The __main__ top-level environment](https://docs.python.org/3/library/__main__.html)
- [Python venv](https://docs.python.org/3/library/venv.html)
- [pip User Guide](https://pip.pypa.io/en/stable/user_guide/)
- [PyPI: Finding and installing packages](https://docs.pypi.org/using-pypi/finding-and-installing/)
- [Python Packaging User Guide: Writing pyproject.toml](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/)
- [uv projects](https://docs.astral.sh/uv/guides/projects/)
- [Poetry basic usage](https://python-poetry.org/docs/basic-usage/)
- [Conda environment management](https://docs.conda.io/projects/conda/en/stable/user-guide/tasks/manage-environments.html)
