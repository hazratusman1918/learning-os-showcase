# Phase 0 — requirements and risks

An empty Windows workspace with Node 24 is the starting environment. No existing application, package manager executable, or repository conventions were found. This release targets the first major milestone: a durable learning engine and a Python-to-NumPy vertical slice. The later curriculum is a prerequisite map, not a claim that full lessons exist.

## Acceptance requirements

Start locally, disconnect external connectivity, study, execute Python/NumPy, submit assessments, write notes, bookmark, search, export, restart, and recover the same learning state. Opening a lesson never establishes mastery. No authentication service, CDN, telemetry, or remote database. Setup may download dependencies; the assembled distribution must contain them.

## Architecture comparison

| Choice | Offline / Windows | Python execution | Maintenance / packaging | Decision |
|---|---|---|---|---|
| PWA + IndexedDB | Good after caching; browser eviction and origin identity need care | Pyodide | Easy deployment; portable backups essential | Viable, but less direct data ownership |
| Tauri | Native Windows, WebView2 prerequisite | Worker or separately sandboxed sidecar | Rust and native build tools increase setup | Defer native shell |
| Electron | Bundles browser | Worker; avoid Node access in renderer | Larger distribution and security update burden | Unnecessary first release |
| Local web app + Node + SQLite | Explicit local files; no external connection required | Separate-origin Pyodide worker | Node 24 required; no npm build dependencies | Selected |
| Local native Python subprocess | Native NumPy | OS isolation needed beyond a subprocess | Windows sandbox setup is substantial | Rejected for arbitrary learner code |

Frontend: native ES modules and semantic HTML/CSS. A small app does not require a framework; domain logic and content are separate modules. SQLite uses Node's built-in node:sqlite API (experimental warning on this runtime). Server binds to 127.0.0.1, validates Host/Origin and a per-session request token, and never executes learner Python. API writes are bounded and validated. Do not expose this personal app to a LAN or the public internet.

Python: pinned Pyodide 0.27.7 plus its matching NumPy wheel, served on a second loopback port. The runner iframe and worker have no learning API. CSP restricts connections to the runner origin; the application API refuses its origin. Each run uses a fresh worker with a 20-second limit. This is browser isolation, not a hardened multi-tenant execution service. Memory pressure can still affect the browser; learner code is intended to be locally authored. Tests are educational feedback, not tamper-proof exams.

Storage: a validated SQLite JSON aggregate and learning-event history committed in a transaction. Schema version in PRAGMA user_version; imports run through a versioned, bounded portable JSON format. Import replaces learning state only after validation and saves a pre-import snapshot. SQLite remains outside static web roots. One learner, one local installation; no cloud synchronization.

Search: local full-text token matching across structured lesson, exercise, project and note text. Small corpus fits in memory; rebuild note entries after save. SQLite FTS can replace the adapter if benchmarks justify it.

Content: original JSON with stable IDs, versions, objectives, prerequisites, cycle sections, executable examples, coding tests, hints, quizzes, and retrieval prompts. A validator checks IDs, references, graph cycles and essential fields. Expansion requires worked examples and passing executable solutions, not bulk prose generation.

Mastery: transparent evidence model documented in ENGINE.md; no fabricated probability. Review uses varied prompts and graded recall, with provisional self-assessment distinguished from objective evidence.

AI: optional provider contract is deferred until the offline slice passes. No secrets in browser storage. Local-model integration is an extension point, not a working feature in this release.

## Research and assumptions

Primary documentation retrieved during setup: https://pyodide.org/en/stable/usage/webworker.html and https://tauri.app/start/prerequisites/. Pyodide package metadata verified against https://registry.npmjs.org/pyodide/0.27.7. Pinned runtime behavior is verified by executable browser tests rather than assuming latest documentation matches the release. Node SQLite is verified against the installed Node runtime. All external references are optional reading, never fetched during study.

Risks: Node must remain installed; pinned runtime updates require regression testing; browser memory limits; local disk loss requires exported backups; self-scored explanation quality cannot be established without an examiner. Dataset used in the initial lab is original synthetic data. Historical finance results never guarantee future returns.

# Phase 3 — design system

Information architecture: Today, Curriculum, Review, Projects, Notebook, Insights, Settings. Lessons use breadcrumbs, objectives, a learning-cycle reading column, coding lab and retrieval assessment. Warm paper/dark graphite, restrained teal accents, system fonts and monospace code, visible focus outlines, semantic controls, descriptive status text, responsive sidebar. Keyboard: Ctrl/Cmd+K searches, Escape dismisses search. Focus mode hides navigation. Theme preference persists locally. Feedback uses text as well as color.
