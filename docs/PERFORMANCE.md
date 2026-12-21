# Performance and scale — Phase 4

## Loading and search

Startup reads learner state, curriculum structure and `content/catalogue.json`. It does not fetch full lesson experiences. A lesson is fetched on navigation, validated and cached; concurrent requests share one promise, failed requests can retry, and late responses cannot navigate away from the current route. Preview, subtopics, progress contracts and resume metadata come from the compact catalogue. Closed modules create lesson rows only when opened.

`node scripts/build-catalogue.mjs` derives catalogue and compact search documents from the existing lessons, experience files and curriculum. It does not author teaching content. Run it after content changes. `npm run validate` checks that generated files are current. The search index loads once on first global search. Notes are indexed when the dialog opens; typing searches the prepared documents. Curriculum search caches title, module, vocabulary and named-step metadata. IDs, routes and lesson explanations are unchanged.

## Runtime and caching

Code and tests request only their NumPy/Pandas imports. Python fundamentals load neither; Pandas implies NumPy. The dataset bundle loads only when the run references /datasets/. Dependencies use a local allowlist. Dynamic imports and unusual import syntax may need an explicit import supported by this detector; no remote package installer was added.

All actual runs still get a new worker with the existing timeout. A separate benchmark measured a warm interpreter, which was fast but retained variables. We deliberately retain isolated assessment execution; a safe reusable exploration mode is future work. Static bundled runtime responses now support ETags and conditional 304 responses with revalidation. They are not globally no-store or indefinitely immutable under unversioned URLs. Learner APIs remain no-store.

## State and measurements

Prepared evidence groups avoid scanning the full history separately for every lesson during rendering. Records are append-only; imports replace state and new evidence invalidates the index. Portable state remains version 1 and SQLite remains schema 2. HTTP/import limits rise from 8 MB to 32 MB to fit qualified history sizes; the existing 100,000-evidence validation limit remains.

`window.learningPerformance()` exposes the most recent 200 numeric browser timing samples. The authenticated local `/api/performance` endpoint exposes bounded numeric server validation/save samples. Neither records learner text, code or telemetry. `npm run test:scale` measures validation, mastery, curriculum HTML/search, state save/read and heap growth. `node tests/performance-browser.mjs` measures actual startup, lesson loading, search, isolated Python, a separate warm experiment, cache behavior and large HTTP saves. Tests use synthetic data and temporary databases.

## Qualification on this Windows machine

Dataset: 500 lessons, 2,500 competency definitions, 10,000 synthetic tasks, 50,000 evidence events (including review history), 5,000 notes, 500 review schedules. Serialized state: 13,095,464 bytes. These fixtures never enter the real curriculum or learner database.

Initial Node measurements: validation 191 ms; all 500 mastery calculations 38 ms; curriculum HTML 6 ms; 25 curriculum searches 13 ms; 25 global searches 43 ms; SQLite save 469 ms; validated read 336 ms. Transient heap growth was approximately 131 MiB, including fixture, validation copies and serialization. This is not a leak or peak-memory certification.

Browser measurements: full synthetic startup 970 ms; search interaction 23 ms; HTTP state save 931 ms. Subsequent client save including request/response work took approximately 2 seconds. Real catalogue shell startup: 141 ms. Isolated Python runs: 1.99 s first, 1.93 s repeated; NumPy 3.53 s; Pandas 5.80 s. The separate warm experiment: interpreter startup 1.72 s, first expression 15.7 ms, next expression 1.7 ms, with retained globals confirmed.

Numbers are observations, not universal latency guarantees. Coarse regression ceilings are intentionally hardware-tolerant. Large history still uses aggregate JSON and full-state saves; incremental persistence and longer soak tests remain future optimizations. No new dependency, cloud service, or backend was introduced.
