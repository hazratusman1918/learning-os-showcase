# Foundation Expedition pilot

Scope: the optional five-lesson Foundation pilot only. No later rollout or unrelated platform phase is implemented.

## Inspect it

Restart the local server, refresh the browser, and open Curriculum → Optional Foundation Expedition. Direct route: `#curriculum/expeditions`.

Review recognized prior study and current competency labels. Select study days, a start date, minutes available per session, and the review preference. Preview enrollment before applying it. Enrollment never adds lesson completion or evidence.

Today uses the existing continuation card with one primary action. Continue selects and saves an activity; its target and explanation stay pinned across reloads and dates. Use End activity to release it. End activity does not complete a lesson or record evidence. New planning session resets the one-review allowance and uses the current date and stated budget. A new day without a pinned activity uses the regular study-day preference. No elapsed time is measured or deducted.

Choose activity explicitly overrides its planned date and advisory prerequisite readiness. Zero-minute budgets require adjustment before an explicit activity can start. Defer today preserves canonical review due dates. Pause restores ordinary Today continuation. Replanning previews dates before applying, preserves dates for satisfied study activities, and ends the pinned activity. One unfinished activity is placed on each chosen study day; the pilot does not forecast lesson completion or pack activities by estimated duration.

## Records and evidence

The immutable local definition references `objects`, `functions`, `arrays`, `indexing`, and `masks`. Their content and competency contracts are unchanged. `state.completed` remains an unversioned study marker; no timestamp or content version is inferred. Demonstrated lessons without a study marker satisfy the planning activity without writing a new marker. Missing independent evidence can still cause targeted prerequisite practice.

`competencyStatus()` remains authoritative for Demonstrated and Retained. `nextAction()` and existing section/resume routes supply learning destinations. Reviews use the existing queue and grading controls. A due review may be practice rather than eligible independent retention; no Expedition action certifies it.

The optional `state.expeditions` namespace contains schema/definition revisions, content versions observed at enrollment (for change notices only), preferences, accepted dates, deferrals, and the planning session/selection. It stores no grades or copied competency results. Rendering never invokes the mutating workshop initializer or writes learner records. Existing workshop drafts/checks remain owned by the workshop system.

Definition revisions are pinned. Unknown revisions are preserved and shown as unavailable rather than automatically upgraded. Content-version changes produce an explicit notice; historical evidence is preserved and the existing engine evaluates the current contract. The pilot has no definition-upgrade UI.

## Recommendation order

1. Continue a pinned learner selection, including across date changes.
2. Explicitly chosen activities can bypass the planning schedule, with prerequisite advice.
3. On an eligible study day/session, offer the oldest due, non-deferred pilot review when enabled and not already handled in this session.
4. Consider unfinished scheduled activities in accepted-date/definition order; replace with the earliest unmet prerequisite where needed. Prerequisites need not have today's date, but a deferred prerequisite is not silently bypassed.
5. When study markers satisfy the plan but current qualification is missing, offer targeted evidence work. Otherwise show a quiet planning message.

Due-review ties use stable IDs. Prerequisites use canonical order. Zero time, a future start, and non-study days remain quiet unless the learner starts a planning session or makes an explicit selection. Ending a review activity marks the review allowance handled even if no answer was submitted; its canonical due date and evidence remain unchanged.

## Persistence

The version-1 portable backup and SQLite schema remain unchanged. The optional namespace is explicitly validated. Old backups lacking it remain valid; unsupported namespace schemas fail validation. Import remains whole-state replacement, with the existing pre-import snapshot. There is no promise that older application binaries understand new enrollment data.

All saves, exports, snapshots, recovery and stale-tab handling use the existing mechanisms. No new endpoints or database tables. Browser modules are explicitly allowlisted. No external resources are requested.

## Verification and boundaries

Run `node --test tests/expedition.test.mjs` and `node tests/expedition-browser.mjs`. Browser tests allocate a new temporary directory, verify the dedicated server PID on ports 4876/4877, block non-test network requests, and use synthetic state. They never target the installed learner database. Outputs and screenshots are in `outputs/expedition/`.

The existing desktop regression, competency browser and recovery browser suites provide additional checks. Do not enable mobile screenshot options. Integrity manifests compare hashes of installed learner files and canonical contracts before/after testing without opening the installed database.

Deferred: all remaining 90-day content, new subjects or projects, multiple active Expeditions, advanced forecasts/analytics, external runtimes, runtime automation, and automatic definition migrations. A real learner's week-long trial is still needed to assess usefulness and pacing; browser tests do not substitute for that trial.
