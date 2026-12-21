# Pandas authoring map

Preserve the existing `pandas` prerequisite and outcome: audit, clean and join datasets without silently changing their meaning. Implement 20 submodules under it: foundations (Series/DataFrames and inspection), selection (columns and label/position), filtering, modification, missing data, duplicates, sorting, text, conversion, transformation, grouping, aggregation, joins (merge and concat), reshape, dates, categories, files, EDA, messy workflows and capstone. This is 23 lessons, not 20 oversized API surveys.

The existing lesson schema, evidence, runner isolation, hint ladder, reviews and persistence remain authoritative. Add a table-snapshot visual family, generated from execution and compared during validation. Small values, decomposed expressions and explicit type/mutation signals precede independent tasks. Optional advanced tasks introduce realistic constraints; staged details teach supporting APIs.

Runtime: bundle Pandas 2.2.3 matching Pyodide 0.27.7, python-dateutil 2.9.0.post0, pytz 2024.1 and six 1.16.0. Check package bytes against the existing Pyodide lock hashes. Do not silently teach Pandas 3.x copy behavior. Use explicit copies and single .loc assignment, avoiding chained assignment. The local filesystem is per-run memory, not the host filesystem.

Validate foundations before further authoring; then validate selection/cleaning, grouping/joins/reshaping, and final workflow/capstone batches. Pin deterministic expected outputs and contract checks. Keep synthetic data attribution and include malformed values intentionally. Preserve the existing user SQLite database; test using separate temporary databases. Do not push Git changes.
