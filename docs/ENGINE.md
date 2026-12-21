# Engine and maintenance

## Request flow

Browser on 127.0.0.1:4310 → ES modules + original JSON content → token-protected local API → SQLite. A second server on 4311 serves only runner assets. The parent sends code through origin-checked postMessage. The runner creates a fresh Web Worker, loads local Pyodide and NumPy, evaluates learner code and tests, returns bounded output, then terminates the worker. Every run has a 20-second wall-clock limit. No learner Python reaches the Node process.

The runner CSP allows only its own static origin for fetch. It cannot access the application API; the API also rejects a mismatched Origin and requires a session token. Host validation reduces DNS-rebinding exposure. The application exposes an explicit static path allowlist; data is never served. There is no remote tutor network allowance. Browser isolation does not guarantee safety from all runtime vulnerabilities or memory exhaustion; maintain and regression-test dependencies. Do not publish this localhost service as a public application.

## Storage version 1

`PRAGMA user_version = 1`. `state(id=1, json TEXT)` stores a validated learning aggregate. `snapshots(id, created, json)` stores the previous aggregate before import/reset. WAL and write transactions provide atomic state replacement. The current small single-learner corpus does not justify a heavily normalized schema. The evidence array is append-only through normal UI use, but an intentional backup import may replace history. It is not an audit/security log.

State fields: `version`, `notes`, `bookmarks`, `drafts`, `explanations`, `projects`, `evidence`, `reviews`, `lastLesson`, `theme`, `completed`. Evidence entries contain lesson ID, kind, score in [0,1], hint level in [0,5], and epoch milliseconds. Review entries contain due time, interval days, ease and repetition count.

Portable backup envelope: `{ "format": "usman-learning-os", "version": 1, "exportedAt": "ISO timestamp", "state": { ... } }`. UTF-8 JSON, maximum 8 MB, no executable code is evaluated during import. Unknown versions fail closed. New schema versions require ordered migrations and tests starting from every supported predecessor. The initial migration creates version 1 from an empty database; future migrations must not erase existing data.

To recover a snapshot, stop the app, copy the database as a precaution, open it with a SQLite tool, inspect `SELECT id, created FROM snapshots`, and wrap the desired snapshot JSON in the backup envelope. Import that backup through the app. Do not edit the database while the server is running.

## Mastery model

Each category uses the average of its latest three evidence entries, including failures. Effective score per attempt is `score × (1 − 0.12 × hintLevel)`. Category weights: quiz .20, code .30, prediction .10, debugging .10, explanation .10, review .20. Missing evidence contributes zero. Round the weighted sum to a percentage. This is an explainable rubric, **not a calibrated probability**.

States: no evidence → Not started; initial reflection → Learning; objective attempt → Practicing; coding and quiz category scores each at least .6 → Provisional. Mastered additionally requires score ≥80, an unassisted passing code attempt, nonzero debugging and explanation evidence, and retrieval ≥.8 at least 24 hours after a passing code attempt. A past-due review with coding success changes the display to Needs review. Opening/completing lessons adds no mastery score.

Prediction comparison receives at most .75; ungraded debugging and explanation receive .5. Self-graded review remains imperfect evidence and is labeled accordingly. A full solution lowers coding independence for the current 24-hour help window; coming back later allows an independent attempt. This discourages immediate copying without permanently penalizing a learner who sought help.

## Review scheduling

First practice schedules a review in two days by default. A review grade 0/1 schedules one day and resets successful repetitions. Grades 2/3 schedule 1–3 days initially depending on difficulty, then multiply the previous interval by bounded ease (1.3–3), with a .8 factor for grade 2. Intervals cap at 365 days. Errors reduce ease; easy retrieval raises it. Dates are real timestamps; streaks use local calendar days. Clock errors affect scheduling and should be corrected at OS level.

Current review UI uses explanation prompts, reference comparison and self-grading, with a link to reimplement/debug. It suggests varying retrieval but does not yet automatically rotate quiz types. Add objective retrieval tasks before treating the score as stronger evidence.

## Search and scale

Search builds in-memory documents on demand from lessons, their example/exercise text, projects and personal notes. It requires all query tokens and ranks title matches above body matches. The small corpus does not yet use a persistent inverted index. Before hundreds of lessons, benchmark and move document indexing behind a SQLite FTS adapter; preserve stable result IDs and location labels. Large assets remain separate from initial JSON. The Python runtime loads only when running code.

## AI contract

`public/tutor.mjs` provides mode names, a bounded context builder and DisabledTutor. A real provider should expose a backend `respond({mode, context, message, helpLevel})` yielding text and provenance. Use explicit provider selection, secret storage outside the web root, bounded history, timeouts and cancellation. Do not send notes or full history by default. Tutor output is untrusted text, never HTML or executable commands. Ollama/local inference can implement the same contract; no integration is claimed in this release. Test provider failures with all core routes still operational.

## Contribution conventions

Keep domain rules in engine.mjs, persistence in storage.mjs, network policy in server.mjs, and content outside UI code. Stable IDs are permanent data keys. Changes to scoring or review must include boundary tests and an explicit note on existing state. Never introduce a CDN dependency. Use system fonts or locally licensed assets. Add only validated curriculum batches, and keep planned modules labeled. No telemetry without an explicit product decision.
