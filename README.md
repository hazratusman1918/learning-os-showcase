# Usman AI/ML Learning OS

An **offline-first, local-first desktop learning environment** for mastering Python engineering, data analysis, mathematics, visual reasoning, and supervised machine learning—without accounts, API keys, cloud dependencies, or external runtime requests.

Built in Swat, Khyber Pakhtunkhwa, Pakistan, this showcase release prepares **Usman AI/ML Learning OS v0.4.0** for the **KP Digital Heroes Awards 2026** (Best App/Web Developer category).

![Today workspace with Swat Quest hero artwork and mission cards](docs/showcase/today.png)

---

## The Educational Problem & Solution

**The problem.** Students in regions with inconsistent internet access, limited hardware budgets, or unreliable cloud labs often struggle to learn AI and machine learning through browser-based notebooks and video-heavy platforms. Worse, passive course checklists reward *clicking through* lessons rather than genuinely predicting, building, debugging, and retaining core ideas over time.

**The solution.** Learning OS runs **completely locally** from a single Node.js 24+ command with a bundled Python 3.12 WebAssembly runtime (Pyodide 0.27.7), local SQLite persistence, interactive visual execution laboratories, and an evidence-based competency engine. It treats *practice*, *independent demonstration*, and *delayed retention* as distinct states—so progress reflects real understanding, not passive completion.

---

## Highlights & Major Features

- **Swat Quest desktop UI/UX**: Camp-based **Today** home screen, **Unit missions**, **Study desk**, interactive **Trail map** across 9 subjects and 63 units, and **6 original SVG learning-path landscape cards** with hover parallax, keyboard navigation, and direct map shortcuts.
- **Zero-network Python execution**: Bundled **Pyodide 0.27.7** running **Python 3.12**, **NumPy 2.0.2**, **Pandas 2.2.3**, **Matplotlib 3.8.4**, **scikit-learn 1.6.1**, and **SciPy 1.14.1** inside an isolated cross-origin Web Worker (`127.0.0.1:4311`).
- **Offline CodeMirror 6 coding workspace**: Syntax highlighting, folding, history, find/replace, separate **Run** vs **Check** controls, progressive hints, and draft persistence.
- **Live visual execution tracing**: Step through real Python, NumPy, Pandas DataFrame/Series, Data, Reliability, and Git executions frame by frame with cell-level change highlights, dtype indicators, memory references, and accessible text views.
- **Project IMMERSION**: Dedicated **Knowledge Atlas** (`/immersion#atlas`) displaying all 9 subjects and 228 lessons as isometric stacked plates, paired with 3 interactive runtime laboratories (**Object Identity**, **Stack & Scope**, and **Nested Iteration**).
- **Supervised ML Investigation Workspaces**: 15 eight-stage interactive laboratories covering classic supervised algorithms from Linear Regression through SVR, Failure Diagnosis, and the Supervised Modeling Capstone—each combining visual mechanism controls, prediction gates, diagnosis boards, mechanism-first coding, and an offline `scikit-learn` bridge.
- **Math & Data Studios**: 54 structured studios with native offline MathML, 15 domain lab engines, worked arguments, and reproducible pipeline capstones.
- **Evidence-based competency engine**: Strict separation between *Session Completed*, *Guided Practice*, *Demonstrated* (unassisted passing evidence), and *Retained* (delayed independent retrieval).
- **Resilient local persistence**: Single-file SQLite storage (`node:sqlite`, WAL mode) with ETag / `If-Match` revision checks, stale-tab conflict protection, version-1 JSON export/import, and 20 automatic recovery snapshots.
- **Desktop accessibility**: Full keyboard access, visible focus indicators, skip navigation, light/dark themes, distraction-free focus mode, and `prefers-reduced-motion` support.

---

## Verified Project Statistics

All counts below are computed directly from the repository catalogue, experience files, runtime modules, and isolated test run on **21 December 2026**. Planned items are explicitly separated from implemented features.

### Implemented Curriculum (9 Implemented Subjects · 63 Populated Units · 39 Playable Leaf Modules · 228 Implemented Lessons)

| Subject | Populated Units | Implemented Lessons | Estimated Study Time |
| --- | ---: | ---: | ---: |
| Python Foundations & Engineering | 12 | 92 | 3,955 min |
| Python Bridge (to NumPy) | 1 | 2 | 110 min |
| Developer Foundations | 1 | 16 | 1,075 min |
| Numerical Python (NumPy) | 1 | 8 | 520 min |
| Pandas (Working with Messy Data) | 20 | 23 | 945 min |
| Visual Reasoning | 1 | 18 | 770 min |
| Mathematics for Learning | 1 | 32 | 1,330 min |
| Learning from Data | 1 | 22 | 930 min |
| Supervised Models | 1 | 15 | 1,960 min |
| **Total implemented** | **63 populated units** | **228** | **11,595 min (~193.2 hrs)** |

**How these curriculum counts are defined (so there is no ambiguity):**
- **9 implemented subjects**: top-level subject roots containing authored lessons (out of 16 total top-level subjects in the scope map).
- **48 curriculum modules** (`content/curriculum.json`): **41 marked `available`** (comprising **39 playable leaf modules** that directly hold lessons plus **2 parent container modules**, `python-foundations` and `pandas`, that group sub-modules) and **7 `planned` scope-map modules** with no authored lessons yet (`evaluation`, `unsupervised`, `deep`, `modern`, `production`, `security`, `finance`).
- **63 populated units (chapters)**: ordered teaching chapters in `content/curriculum.json` used by the sidebar and trail map (for example, Supervised Models is 1 leaf module organized into 15 unit chapters).
- **39 playable leaf modules**: distinct `module` IDs referenced directly by entries in `content/catalogue.json`.
- **228 implemented lessons**: canonical authored lessons with matching validated experience files (`content/experiences/*.json`).
- **4 available Project Studio workspaces** (`sensor-lab`, `eda`, `regression`, `pandas-capstone`) vs **10 upcoming project briefs** (scope descriptions only; no runnable workspace yet).
- **16 lesson capstones**: unit-level and subject-level capstone lessons inside the 228-lesson catalogue (distinct from the 14 Project Studio entries).
- **15 supervised ML investigations**: dedicated 8-stage model laboratories inside the Supervised Models subject.

### Learning Experiences, Coding Activities, Visualizations & Assessments

| Category | Verified Count | Scope / Details |
| --- | ---: | --- |
| Learning experiences | **228** | One validated JSON schema per canonical lesson (`content/experiences/*.json`) |
| Runnable worked examples | **159** | **1,060** line-synchronized walkthrough steps |
| Standard visual maps | **159** | 107 mechanism maps, 23 DataFrame maps, 18 chart visuals, 11 NumPy/reference/flow/error diagrams |
| Core tested Python challenges | **477** | 159 beginner + 159 advanced + 159 executable debug repairs |
| Guided coding workshops | **8** | **25** multi-step guided coding steps |
| Guided prediction experiments | **269** | Across all 159 standard lessons |
| Checkpoint quizzes | **159** | Single-choice reasoning checks with explanations |
| Math & Data Studios | **54** | **30** interactive studios using **15** domain lab engines, **378** reasoning/assessment tasks, **163** reflection checks, **2** capstone pipeline coding tasks |
| Supervised ML investigations | **15** | **120** stages (8 per lesson), **15** coding + offline `scikit-learn` bridges, **15** independent changed-case challenges, **14** diagnosis boards, **161** retrieval prompts |
| Live execution / visual lab scenarios | **137** | 94 Python + 23 Pandas + 8 NumPy + 6 Data + 3 Reliability + 3 Git scenarios |
| Project IMMERSION labs | **3** | Standalone interactive runtime labs (`Object identity`, `Stack & scope`, `Nested iteration`) + Knowledge Atlas |
| Lesson capstones | **16** | Unit-level and subject-level capstones (3 include **14** track assessment items) |
| Project briefs (`Project Studio`) | **4 available** / 10 planned | `sensor-lab`, `eda`, `regression` (executable project workspace), `pandas-capstone`; 10 briefs remain unimplemented |
| Bundled CSV datasets | **10** | Original deterministic synthetic CSV files under `content/datasets/` |
| Spaced retrieval entries | **228** | One review entry per canonical lesson |
| Automated unit tests (isolated) | **424 / 424 passing** | Plus **6 / 6** validation checks (content, experiences, catalogue projection, 73 vendor files, CodeMirror bundle, 500-lesson / 50,000-evidence scale check) |

---

## Application Screenshots

All screenshots below were captured authentically from the running local application on desktop (`1440 × 900`) using an isolated, disposable learner database and zero external network access.

### Learning Paths & Trail Map
| Your learning paths (6 original SVG landscapes) | Camp-based trail map across 9 subjects |
| --- | --- |
| ![Six learning path cards with SVG landscapes](docs/showcase/learning-path-cards.png) | ![Learning paths trail map](docs/showcase/learning-paths.png) |

### Interactive Python & Pandas Live Execution
| Python Foundations with 3D Object Identity Lab | Pandas Living Execution (live Pyodide DataFrame trace) |
| --- | --- |
| ![Python Copying and List Aliases lesson](docs/showcase/python-lesson.png) | ![Pandas Living Execution DataFrame trace](docs/showcase/pandas-living.png) |

### Machine Learning Investigations & Project Studio
| Supervised ML 8-stage investigation workspace | Project Studio (4 available, 10 upcoming briefs) |
| --- | --- |
| ![Linear Regression 8-stage investigation](docs/showcase/ml-investigation.png) | ![Project Studio overview](docs/showcase/projects.png) |

### Project IMMERSION
| Knowledge Atlas (9 subjects, 228 lessons) | Interactive Object Identity Lab (live Pyodide trace) |
| --- | --- |
| ![Project IMMERSION Knowledge Atlas](docs/showcase/immersion-atlas.png) | ![Project IMMERSION Object Identity Lab](docs/showcase/immersion-lab.png) |

---

## Learning Methodology

Learning OS is structured around deliberate, verifiable understanding rather than streak gamification:

1. **Concrete question before code** — Python Foundations lessons lead with an **Understand · before the example** primer; Visual Reasoning lessons lead with chart reading before plotting; ML investigations open with an Algorithm Primer and concrete prediction problem.
2. **Prediction before execution** — Learners commit a prediction before stepping through live traces or running experiments.
3. **Guided practice ≠ independent mastery** — Viewing lessons, finishing walkthroughs, or completing guided workshops records *practice*. Only unassisted passing evidence qualifies as **Demonstrated**.
4. **Delayed retrieval for retention** — **Retained** status requires independent evidence after a scheduled spaced-review interval.
5. **Local-only ownership** — No telemetry, no dark patterns, no external grading servers.

---

## Project IMMERSION

Accessible at `/immersion#atlas`, **Project IMMERSION** is a focused visual companion layered onto the same canonical curriculum and isolated Python worker:

- **Knowledge Atlas**: Isometric stacked-plate map of all 9 subjects and 228 lessons (1 layer = up to 3 lessons, capped at 6 layers), with Map/List toggle, search, zoom/pan, keyboard selection, and live `Demonstrated`/`Retained` counts.
- **Interactive Runtime Laboratories**: Three bounded, live-traced laboratories covering concepts where static diagrams fall short:
  1. **Object identity** (`py-copying-aliases`) — live aliasing, mutation, shallow copying, and rebinding.
  2. **Stack & scope** (`py-function-scope`) — simultaneous call frames, local vs global bindings, and return flow.
  3. **Nested iteration** (`py-for-loops`) — 2.5D projected visit order with Top and accessible Text views.

See [docs/IMMERSION.md](docs/IMMERSION.md) for architecture details and design rationale.

---

## Interactive ML Laboratories

The **Supervised Models** subject implements 15 dedicated eight-stage investigation workspaces (`1. Question` → `2. Mechanism` → `3. Experiment` → `4. Diagnose` → `5. Code` → `6. Library` → `7. Independent` → `8. Retrieve`):

1. Linear Regression
2. Decision Trees
3. Logistic Regression
4. k-Nearest Neighbors
5. Random Forests
6. Gradient Boosting
7. Support Vector Machines
8. Naive Bayes
9. Ridge Regression
10. Lasso Regression
11. Elastic Net Regression
12. Polynomial Regression
13. Support Vector Regression
14. Diagnosing Model Failure
15. Supervised Modeling Capstone

Every laboratory uses real local math/models, explicit training-vs-validation boundaries, changed-case independent tasks, and an offline `scikit-learn 1.6.1` bridge after mechanism-first coding.

---

## Technology Stack

- **Runtime & Server**: Node.js 24+ built-in `node:http`, `node:fs/promises`, `node:crypto`, and `node:sqlite` (zero runtime npm dependencies).
- **Frontend**: Vanilla ES modules, semantic HTML5, CSS custom properties, native SVG, and offline MathML.
- **Code Editor**: Locally bundled **CodeMirror 6** (`@codemirror/*`, `@lezer/highlight`), built with `esbuild` (dev dependency only).
- **In-browser Python & ML Runtime**: Locally bundled **Pyodide 0.27.7** (WebAssembly) with **Python 3.12**, **NumPy 2.0.2**, **Pandas 2.2.3**, **Matplotlib 3.8.4**, **scikit-learn 1.6.1**, **SciPy 1.14.1**, **OpenBLAS 0.3.26**, **joblib 1.4.0**, **threadpoolctl 3.5.0**, and Python `sqlite3`.
- **3D Visual Utilities**: Locally bundled **Three.js** core (`public/visual-lab/three/three.core.min.js`, MIT).
- **Typography & Assets**: Locally bundled **DM Sans** / **DM Mono** (SIL OFL 1.1), original SVG landscapes/sprites, and C2PA-signed hero artwork. (`swat.woff` is excluded from the release due to unconfirmed licensing; display headings use bundled DM Sans Bold.)

---

## Architecture Overview

```mermaid
flowchart LR
  Browser["Desktop Browser<br/>http://127.0.0.1:4310"]
  AppServer["Node.js 24 App Server<br/>(strict CSP + session token + asset allowlist)"]
  SQLite["Local SQLite (WAL)<br/>data/learning.sqlite<br/>ETag / If-Match + 20 snapshots"]
  RunnerFrame["Isolated Runner Origin<br/>http://127.0.0.1:4311"]
  Worker["Pyodide 0.27.7 Web Worker<br/>Python 3.12 · NumPy · Pandas · sklearn · Matplotlib"]
  Content["Canonical Content<br/>228 experiences + 10 CSV datasets"]

  Browser <-->|"/api/state, /api/recovery,<br/>JSON export/import"| AppServer
  AppServer <-->|"transactional reads/writes"| SQLite
  AppServer -->|"static allowlist"| Content
  Browser <-->|"postMessage (origin-checked)"| RunnerFrame
  RunnerFrame --> Worker
```

**Security & isolation design:**
- **Dual-origin execution**: Untrusted learner Python code executes in a dedicated WebAssembly worker served from `http://127.0.0.1:4311`, isolated from the application origin (`4310`) and session token.
- **Strict Content Security Policy & host checking**: Rejects foreign `Host` headers, cross-origin `/api/*` writes, and unauthenticated API calls (`403`).
- **Revision-checked persistence**: Every mutation requires `X-Learning-Token` and a matching `If-Match` revision ETag; stale tabs receive `409 Conflict` instead of silently overwriting progress.
- **Explicit asset allowlist**: `server.mjs` only serves explicitly listed public modules, content JSON, datasets, and vendored runtime bundles—never arbitrary filesystem paths.

---

## Installation & Running Locally

### Supported platform
**Desktop and laptop computers only** (Chrome or Edge recommended). Keyboard and mouse are the primary interactions. Mobile and tablet layouts are not supported or maintained; see [docs/DESKTOP-ONLY.md](docs/DESKTOP-ONLY.md).

### Quick start
1. Install **Node.js 24 or later** from https://nodejs.org (no native Python install and no `npm install` needed to run).
2. Double-click **`Start-Learning.cmd`** on Windows, or run:
   ```bash
   node server.mjs
   ```
3. Open **http://127.0.0.1:4310** in Chrome or Edge.
4. Optional: open **http://127.0.0.1:4310/immersion#atlas** for Project IMMERSION.
5. Keep the terminal window open while studying; press `Ctrl+C` to stop safely.

> **Important:** Learning OS is a local server app, **not a PWA**. Both loopback ports `4310` and `4311` must be available (set `PORT` to use a different pair). Do not remove `public/vendor/pyodide/`.

### Learner data & backups
- Active state is stored locally in `data/learning.sqlite` (override with `LEARNING_DATA_DIR`).
- Export version-1 JSON backups regularly from **Data & settings → Export learning data**.
- Up to **20 automatic recovery snapshots** (pre-import, pre-reset, pre-restore, migration) are retained inside SQLite.
- Never commit `data/`, `*.sqlite*`, or personal backups to version control.

### Verification commands
All automated checks run against isolated temporary data directories and never touch your live `data/learning.sqlite`:

```bash
npm test                  # 424 unit & domain tests
npm run validate          # Content, experience schemas, and catalogue projection check
node scripts/check-vendor.mjs   # Verify 73 bundled runtime files & checksums
node scripts/check-editor.mjs   # Verify CodeMirror 6 bundle & license notices
node tests/scale.mjs            # Synthetic 500-lesson / 50,000-evidence benchmark
```

---

## Current Limitations

To keep expectations honest and accurate:

- **Partial curriculum beyond core tracks**: 7 planned scope-map subjects (`evaluation`, `unsupervised`, `deep`, `modern`, `production`, `security`, `finance`) do not yet have authored lessons.
- **Project workspaces**: 4 of 14 project briefs are available/implemented (`sensor-lab`, `eda`, `regression`, `pandas-capstone`); the remaining 10 are upcoming briefs only.
- **Assessment scope**: Quizzes are single-choice (no multiple-select or drag-to-order renderers yet). Coding checks provide educational feedback, not cheat-proof exam proctoring. Project milestones and reflections are self-reported.
- **Known grading limitations**: Automated Python checks are educational feedback, not cheat-proof proctoring. Certain capstone tasks still have documented false-positive grading gaps (see `docs/PYTHON-FOUNDATIONS-QUALITY-AUDIT.md`) awaiting a separately approved remediation pass.
- **No independent pedagogical or security certification**: Learning-outcome effectiveness has not yet been measured in a controlled learner study. Security controls (dual-origin worker, CSP, session token, revision checks) reduce accidental interference in local desktop use; they are not a formal security audit or multi-user sandbox guarantee.
- **Offline scope**: Once installed with Node.js 24+, core lessons, Python execution, notes, and backups run without external networking on supported desktop Chrome/Edge browsers. It is **not a PWA** and requires the local server process (`127.0.0.1:4310` and `4311`). Universal compatibility across all operating systems, browsers, or hardware has not been verified.
- **AI tutoring disabled**: `public/tutor.mjs` defines a future provider-independent adapter; no local or remote AI tutor is active.
- **Legacy browser test matrix**: `tests/python-foundations-browser.mjs` still contains outdated assumptions from earlier lesson counts. Older browser scripts use `PLAYWRIGHT_MODULE` (falling back to `'playwright'`) and `CHROME_PATH` rather than hardcoded local paths; see [docs/TESTING.md](docs/TESTING.md).
- **Platform & packaging**: Desktop/laptop only; no signed native installer or cloud sync yet.
- **Excluded display font**: `swat.woff` is excluded from this release because no redistribution license file was present; display headings use bundled SIL OFL 1.1 **DM Sans Bold** (`public/quest/dm7.ttf`).
- **Project license**: Not yet selected (pending owner approval). Third-party runtimes and fonts retain their upstream licenses; see [THIRD_PARTY.md](THIRD_PARTY.md).

---

## Future Roadmap

- Author remaining scope-map subjects (**Evaluation as engineering**, **Unsupervised learning**, **Deep learning**, **Modern AI systems**, **Production ML**, **Defensive AI security**, **AI + finance**).
- Build executable workspaces for the remaining **10 project briefs**.
- Harden automated grading (eliminating known false-positive cases documented in `docs/PYTHON-FOUNDATIONS-QUALITY-AUDIT.md`) and expand Project IMMERSION labs based on learner feedback.
- Update legacy mixed-layout browser suites to desktop-only scripts and remove hardcoded local test paths.
- Add optional, clearly separated provider-backed tutoring (without mixing AI hints into verified independent competency evidence).

---

## Attribution & Transparent AI-Assisted Development

This project was directed, designed, architected, curated, and verified by **Hazrat Usman** (Swat, Khyber Pakhtunkhwa, Pakistan).

In the spirit of full transparency for reviewers and award judges:
- **AI-assisted development**: Portions of curriculum authoring, UI/UX integration, test suites, visual laboratory modules, and documentation were developed collaboratively with AI coding assistants (**OpenAI Codex / GPT** for core iterative implementation and Swat Quest UI/UX integration; **Google Antigravity / Gemini** for release audit, verification, documentation, and showcase preparation).
- **AI-generated visual artwork**: The two Swat Quest hero illustrations (`public/quest/valley.png` and `public/quest/study.png`) are C2PA-signed images generated with ChatGPT / OpenAI `gpt-image` on 19 December 2026.
- **Human ownership & verification**: Scope decisions, educational standards, offline-first architecture rules, security boundaries, competency semantics, and final release approval are owned by Hazrat Usman.
- **Third-party software & fonts**: Pyodide, Python, NumPy, Pandas, Matplotlib, scikit-learn, SciPy, CodeMirror 6, Three.js, DM Sans, and DM Mono retain their respective upstream licenses and notices. See [THIRD_PARTY.md](THIRD_PARTY.md).
