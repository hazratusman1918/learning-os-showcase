# Pandas release validation — 26 September 2026

The complete track extends the existing shared lesson engine. It does not reset storage, replace the Python/NumPy path, or author Machine Learning content.

## Scope

20 modules: foundations; selection; filtering; modification; missing data; duplicates; sorting; text cleaning; type conversion; transformations; GroupBy; aggregation; merge/concat; reshape; dates; categories; import/export; EDA; messy data; capstone.

23 authored lessons, 69 runnable worked/prediction/experiment examples, 46 implementation tasks (guided and advanced), 23 debugging repairs, five progressive hint levels per task, 150 explicit implementation assertions, and 23 lesson retrieval prompts. Filtering and GroupBy include executable review tasks.

Eight original CC0 synthetic datasets: students, customers, products, weather, employees, sales, messy orders and a JSON ledger. The largest fixture has 122 records. All are bundled with the local Pandas 2.2.3 runtime.

## Shared components

DataFramePreview and DataFrameMap extend the existing visual dispatch with real indexed tables, Boolean and missing-cell highlights, grouped tables, join keys, shape changes, result types and original-mutation signals. Every worked line has a runtime-generated snapshot. Tables use local HTML/CSS and no external service.

TrackCheckpoint and TrackReadiness add ten capstone competencies and actionable readiness evidence using existing locally persisted drafts and evidence. The capstone project has a cleaning/analysis contract, changed-input tests, a weighted rubric, independent work and delayed retrieval requirements. Written analytical conclusions require human review; saving text does not certify correctness.

## Verified results

- 37 unit/integration tests passed.
- Content and shared-schema validation passed for all 33 lessons, 35 modules and 14 projects.
- 184 Pandas runtime/audit cases passed across 23 lessons, including authored outputs, solutions, broken-code failures and generated visual snapshots.
- All 23 Pandas lessons passed browser interaction checks across four batches; focused capstone checks additionally verified all five hint levels and persisted ten-question results.
- Every worked line was keyboard-selected and its visual checked in all 23 lessons. Layouts passed at widths 1600, 1000, 768 and 390 pixels.
- Existing Python/NumPy browser regression suite passed all 12 scenarios, including execution, timeout, API isolation, backup/import and restart persistence.
- Browser suites blocked non-local requests and recorded zero external requests. Four Pandas test batches verified full server/browser restart persistence and preservation of seeded NumPy data.
- 25 bundled runtime assets passed checksum validation.

Detailed machine-readable reports: pandas-content-results.json, pandas-browser-results.json, pandas-browser-results-focus-pd-capstone.json, pandas-visual-results.json and browser-results.json.

## Limits and next steps

Execution uses a fresh isolated virtual filesystem per run; exported virtual files are not persisted as host files. CSV and JSON practice works offline; native Excel engines are not bundled. Table previews show at most eight rows with the actual full shape labeled. Review self-grades and written reasoning require honest learner or human assessment.

Before Machine Learning, complete the capstone independently, explain cleaning decisions and rejected/unmatched records, return for delayed retrieval, and gather learner feedback on unclear explanations. No ML batch was created and no Git push was made.

Suggested commit: `feat: add complete offline Pandas learning track and capstone`.

See PANDAS.md for the full lesson map, authoring workflow, dataset details and assessment model.

## Installed application verification

Installed at `<repo-root>` on local branch `feature/pandas-track`. All 144 release files were hash-verified after copying; an existing-file backup and SQLite snapshot were created before installation. The installed app loaded all 33 experiences without browser errors. Its actual isolated runner loaded Pandas 2.2.3 and all eight bundled datasets with external requests blocked, and parsed the 122-row messy-orders fixture. The entire saved learner state matched the pre-install backup exactly after these checks. See pandas-installed-results.json. No commit or push was performed.
