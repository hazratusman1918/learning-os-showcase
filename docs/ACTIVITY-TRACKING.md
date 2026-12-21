# Learning Activity Tracking — recovery and implementation report

Date: 19 October 2026. Scope: activity analytics and Today Learning Progress/History only.

## Recovered state

The interrupted work was present, not discarded. Git status contained a large, pre-existing set of modified and untracked files from curriculum and UI work. No reset, clean, checkout, stash or commit was performed. Recovery status is saved in `outputs/activity-tracking/resume-status.txt`.

Already implemented: `activity.mjs`, `activity-ui.mjs`, scoped `activity.css`, the Today integration, central Python execution tracking, evidence adapters, investigation/project/capstone hooks, historical recovery, unit tests and an isolated browser fixture. The SQLite aggregate and save-conflict architecture were reused. Learning Paths cards and entrance animations were already implemented and preserved.

The previous saved unit result had 22 passing tests. The previous browser result stopped at a Coding-filter expectation of 3; the correct fixture count is 4 because coded retrieval is also coding. All activity still has 7 distinct actions.

## Requirement classification at recovery

| Requirement | Recovered status | Completion in this continuation |
|---|---|---|
| Accurate coding attempts | Implemented, verification partial | Corrected workshop checks to use Check/passed labels even when checks are supplied separately from Python test text; verified Run/Check persistence |
| Persistent genuine activity | Implemented | Verified existing SQLite state, revision conflict, reload and snapshot recovery |
| Independent challenge submissions | Implemented through quiz evidence and central code execution | Unit-verified answer-submission recording and evidence isolation; not every specialized assessment UI was browser-tested |
| Retrieval attempts | Implemented | Browser-verified coded retrieval shares one event with its evidence |
| Meaningful experiments | Implemented | Browser-verified committed investigation reveal; slider changes excluded |
| Completed sessions | Implemented using authoritative completed lesson IDs | Retained unique canonical lesson completion count, not repeated-session or attempt estimates |
| Daily and historical counts | Implemented | Fixed absent-ledger cache access, tested append/timezone cache invalidation |
| Active days and streak | Implemented | Verified local midnight, DST repeated hour, today/yesterday grace and leap-year window |
| 12-month heatmap | Implemented, visual verification pending | Inspected dark/light screenshots; corrected adjacent month-label collision |
| Filters and daily details | Implemented | Verified totals, keyboard selection and code-free summaries; added older-date browsing |
| Existing history | Partially recoverable by design | Tested dated capstone recovery; skip malformed entries; no invented undated records |
| Duplicate prevention | Implemented | Verified repeated IDs, settled outcome protection, reload, snapshot restore and coded-retrieval correlation |
| Competency/retention rules | Preserved in implementation | Existing engine/persistence tests pass; no thresholds or grading changes |

Nothing was blocked by repository access. Historical absence cannot be repaired honestly and remains explicitly disclosed.

## Continuation changes

- Fixed an undefined activity-ledger access when rendering a legacy/empty state.
- Skipped malformed historical capstone run entries rather than failing initialization.
- Made the 100,000-record analytics limit non-blocking for learning and evidence updates. Records are preserved; a persisted capacity marker and visible warning disclose missing newer activity and incomplete totals/streaks.
- Corrected Check/outcome labels for workshop checks passed through the existing runtime `checks` option.
- Added a date selector for historical days outside the calendar window, retaining keyboard access to the calendar.
- Corrected leap-day window calculation and cramped adjacent month labels.
- Corrected browser fixture expectations and waited for both result and evidence saves before asserting persistence.
- Added focused edge-case, recovery and capacity tests; completed browser verification and screenshots.

## Persistence and schema

No SQL schema addition or migration was introduced by this feature. `storage.mjs` already stores the validated learner state as JSON in SQLite with revision checks and recovery snapshots (SQL schema version 2). Its pre-existing changes were preserved.

The additive, versioned field is:

`activity: { version: 1, startedAt: UTC_epoch_ms, events: [...], capacityReachedAt?: UTC_epoch_ms }`

Each event contains `id`, `category`, `type`, canonical lesson/project `ref`, UTC epoch `at`, `outcome`, `source`, and optional numeric `score`. IDs and action timestamps remain stable. A submitted execution may settle once to a terminal outcome; later result retries do not overwrite it. Source code, raw answers and personal text are not copied into analytics.

Initialization runs only when the ledger is absent. Deterministic historical IDs and an ID index prevent duplicate ingestion. Existing backups, revision conflict protection and snapshots include this optional field. Restoring an old backup restores its activity coverage as part of that saved state; it does not merge invented later history.

The ordinary application save/conflict behavior remains authoritative. An unsaved action is not guaranteed durable until saving succeeds. An interrupted run with a persisted submission remains `submitted`, not falsely successful.

## Exactly what counts

| Category | Recorded action |
|---|---|
| Coding | Accepted user Run/Check requests through the shared Python runner, including ordinary lessons, workshops, studios, investigations, projects and capstone execution |
| Retrieval | Existing review evidence events; coded retrieval records one runtime event and correlates the resulting evidence to avoid double counting |
| Answer submissions | Existing quiz evidence, including independent reasoning/assessment submissions that emit such evidence |
| Experiments | Successful investigation Observe/reveal actions; studio/chart prediction reveals emitting the existing `:lab` or `:lab-prediction` practice event |
| Projects | Newly checked project milestones, confirmed project report self-review, and accepted supervised capstone commitment |

Blocked/in-progress duplicate Run clicks do not reach recording. Views, navigation, ordinary typing, slider movement, hints, solution reveals, saving explanations and lesson completion are not counted as attempts. Existing assessment handlers that intentionally suppress unchanged repeat evidence retain that behavior. Project milestone ticks and reflections are self-reported, not correctness evidence.

Coded retrieval belongs to both the Coding and Retrieval filter views but occurs once in All activity. Capstone executions are coding actions, not a second experiment event. IDs, not renders, define records. No new activity event awards mastery or retention.

## Historical recovery and metric definitions

Recoverable: timestamped code-check and retrieval evidence; dated validated equipment/energy capstone runs and accepted dated commitments retained in the canonical capstone draft. Capstone drafts are read only for this mapping, with no code copied into history. These records are marked as recovered and incomplete.

Unavailable: unchecked past executions, complete workshop attempt timelines, undated/truncated experiment histories, elapsed study time, and repeated completed-session timelines. Historical completion flags never produce artificial attempts. The real database was not opened to count recoverable live records, so no claim is made about its historical event totals.

- Recorded coding attempts: all available coding records, including coded retrieval; partial older coverage is disclosed.
- Completed sessions: unique completed canonical lesson IDs / current canonical lesson count (136 in the browser fixture), not mastery.
- Active learning days: distinct local calendar days with qualifying events in the trailing 12 months.
- Activity streak: consecutive recorded local days ending today or yesterday. It describes recorded coverage, not proof of inactivity on unrecorded days.
- Demonstrated/Retained lessons: the existing authoritative `mastery` results per canonical lesson. These are lesson-level states, not newly invented competency counts.
- Heatmap: trailing 12 months, Sunday–Saturday rows, intensity 0 / 1 / 2–3 / 4–7 / 8+. UTC timestamps are grouped using one browser-local timezone, shown in the UI. History can browse earlier dates.

## Files

Feature files already present and reused: `public/activity.mjs`, `public/activity-ui.mjs`, `public/activity.css`, `tests/activity.test.mjs`, `tests/activity-browser.mjs`.

Feature integration already present: `public/app.mjs`, `public/engine.mjs`, `public/dashboard.mjs`, `public/index.html`, `public/investigation-ui.mjs`, `public/project-labs.mjs`, `public/capstone-ui.mjs`, `server.mjs`.

This continuation edited only `public/activity.mjs`, `public/activity-ui.mjs`, `public/activity.css`, `public/app.mjs`, `tests/activity.test.mjs`, `tests/activity-browser.mjs`, this report and activity-specific output reports/screenshots. No lesson/curriculum data, Learning Paths styling, grading or persistence implementation was edited during continuation.

## Verification

- `node --test tests/activity.test.mjs tests/engine.test.mjs tests/persistence.test.mjs`: 27 passed, 0 failed. Includes disposable SQLite databases; event identity/counts, partial historical mapping, timezone midnight/DST, empty state, caching, leap day, capacity behavior, revision conflict, reload, backup validation, snapshot restore and unchanged evidence semantics.
- `node tests/activity-browser.mjs`: disposable learner directory, separate local ports 4916/4917. Real local Python Run/Check, coded retrieval, linear-model reveal and project reflection; typing/control exclusion; filtering and per-cell totals; day details; keyboard navigation; old-date empty state; themes; reduced motion; exact ledger persistence across reload. No browser exceptions, failed requests or external requests.
- Desktop: initial empty-state viewport 1366×768; populated dark/light captures at 1366×900 and 1920×900 with no horizontal page overflow. Calendar overflow is contained in its own scroll area. No mobile testing.
- Screenshots: `outputs/activity-tracking/empty-dark.png`, `activity-1366-dark.png`, `activity-1366-light.png`, `activity-1920-dark.png`, `activity-1920-light.png`. Data shown is disposable fixture activity, never production data.
- No broad curriculum or all-model regression suite was run for this scoped continuation. Specialized hooks were inspected; not every model/project workflow was manually exercised.

## Performance and limits

No new dependencies, external analytics or runtime packages. Event-ID lookup and daily aggregation use in-memory indexes. The first daily aggregation is linear in recorded history; subsequent filter/day interactions reuse it. Detail rows paginate in batches of 20. SQLite still persists the aggregate through the established architecture, so serialization/save cost grows with history; this is not a new independent SQL query service.

The ledger has an explicit 100,000-event limit. At capacity, tracking stops with a persistent UI disclosure rather than blocking educational behavior. There is no automatic pruning or learner-data deletion. Existing 32 MB state/import limits still apply. A future larger-history storage design would be separate work.

## Preservation

The original activity-task learner baseline was retained, not reset or regenerated. Database, WAL and SHM were compared by exclusive read-only raw-file hashes; no SQLite connection, checkpoint, copy/restore or migration was performed on live learner data. Final results are in `outputs/activity-tracking/preservation-results.json`.

The continuation baseline checks preserved all curriculum files, dashboard/Learning Paths component, design-system styles, engine, investigation/project/capstone integrations, index, server and storage. The sole intentional continuation change among those files is the two runtime Check-label expressions in `public/app.mjs`.
