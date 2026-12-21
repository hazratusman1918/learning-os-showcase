# Persistence and recovery (Phase 2)

The portable learner format remains version 1. SQLite schema 2 adds a monotonic revision and recovery metadata without rewriting historical evidence. On the first launch of this version, schema 1 migrates inside a single transaction and captures its raw aggregate before migration. Failed migrations roll back. A newer database schema is rejected; downgrading the application is not a supported migration.

## Concurrent sessions

`GET /api/state` returns the learner object and an ETag containing the current revision. Mutating state, import, reset, restore and snapshot requests require the corresponding `If-Match` header. Missing revisions return 428; stale revisions return 409. The SQLite transaction checks the revision before any replacement or snapshot. The browser serializes its writes and pauses after a conflict. Export that tab's work before loading the newer state. No automatic merge or synchronization is claimed. Recovery-list reads cannot update a tab's save revision.

## Recovery

Data & settings lists timestamps, reasons, validity and counts for the newest 20 recovery points. Manual points are available; imports, resets and restoration capture the previous raw state first. Invalid imports and invalid recovery points cannot replace active state. JSON validation can run before import confirmation through `/api/import/validate` without mutation. Restoring increments the revision; older browser tabs must reload.

If active learner JSON is invalid, startup displays recovery and backup-import tools independently of normal curriculum initialization. Invalid snapshots are visible but cannot be restored. Raw corrupt state is preserved before a successful replacement. This recovers invalid aggregate data inside a readable SQLite database. Physical database corruption, disk loss, or a missing state row may require a separate exported backup or filesystem recovery. Snapshots in the same database are not disk-loss protection. Retention intentionally bounds history to 20, including migration and pre-restoration snapshots.

## Evidence compatibility

Existing `lesson`, `kind`, `score`, `hints` and `at` fields are preserved. New events add event ID, task ID, competency ID, content version, assistance and assessment provenance. Unknown legacy versions remain unknown; historical events are not rewritten with invented versions. Reflection and self-graded review are explicitly self-review. Assistance accepts none, hint, solution, self-review, ai-hint, ai-debug and ai-solution for future compatibility; this does not add an AI tutor. Explicit solution/AI assistance cannot establish independent implementation. Competency qualification and version-aware mastery are the next phase.

## Verification

`node --test tests/*.test.mjs` includes migration preservation and rollback, concurrent stores, stale writes, bounded snapshots, corruption restoration, invalid restore, evidence metadata and browser persistence-client logic. `node tests/recovery-browser.mjs` uses a temporary database, blocked external requests and separate ports 4510/4511 to test HTTP conflicts, local unsaved export, import validation and recovery after deliberate corruption. Set PLAYWRIGHT_MODULE and CHROME_PATH as described in README. Optional TEST_SCREENSHOT_DIR captures desktop/mobile recovery layouts.

Restart the local server to load upgraded backend code. Existing browser sessions must reload to obtain revision metadata. Never run old and new server versions against the same database. Phase 1 Git/CI/release work is deferred by request; no Git milestone is claimed.
