# Python Foundations & Engineering — Unit 05

Implemented 24 October 2026. Unit 05, **Files, errors and resource handling**, adds eight playable lessons after the Unit 04 function capstone.

| Order | Lesson | New idea |
| --- | --- | --- |
| 1 | Paths and the Working Directory | pathlib paths, current working directory, relative and absolute locations |
| 2 | Text Files and Managed Resources | UTF-8, replacing versus appending, with blocks and automatic closure |
| 3 | Read and Write CSV Rows | Headers, DictReader, DictWriter, newline handling and numeric conversion |
| 4 | Store Structured Data with JSON | Objects, arrays, type mapping, serialization and parsing |
| 5 | Read Tracebacks and Recognize Exceptions | Error type, source location, syntax versus runtime errors |
| 6 | Handle Expected Errors and Validate Data | Specific handlers, else, finally, raise, required fields and ranges |
| 7 | Find Patterns in Text with Regular Expressions | Raw patterns, search, fullmatch, groups and format limits |
| 8 | Mini Program: Validate and Summarize a File | A checked CSV-to-JSON report with explicit failure behavior |

Each lesson starts with a tailored **Understand · before the example** primer and a worked visual map synchronized to every code line. The route continues through prediction, experiments, a broken-example repair, a guided implementation, an advanced changed case, reflection and retrieval.

File examples use disposable temporary workspaces. They name UTF-8 explicitly, manage open file handles with context managers, use CSV and JSON parsers instead of manual string splitting, convert text fields before arithmetic and check data contracts before reporting. The capstone writes its JSON report only after all source rows pass its code and numeric checks. The exception lessons favor specific expected errors so unrelated defects remain visible.

## Curriculum routing

The python-foundations-unit-05 chapter contains the python-foundations-05 module, now marked available. Its eight lessons form a prerequisite route from py-functions-capstone to py-files-capstone. The subject now has 53 playable lessons across Units 01–06; Units 07–12 remain planned.

## Authoring and verification

scripts/python-foundations-unit-05.mjs is the canonical authoring source. It updates the eight experience files, lesson manifest, Unit 05 status, outcome, topics and chapter route. scripts/python-foundations-understand.mjs supplies the eight focused primers; scripts/python-foundations-visuals.mjs supplies the shared line-by-line visual maps.

Run node scripts/python-foundations-unit-05.mjs to regenerate the lessons, then node scripts/build-catalogue.mjs to rebuild derived lesson and search indexes. The full desktop and offline checks are listed in docs/TESTING.md.
