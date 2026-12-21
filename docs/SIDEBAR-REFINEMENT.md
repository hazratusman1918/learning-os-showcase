# Sidebar refinement — 2 October 2026

Scope: desktop sidebar presentation and interaction only. This supersedes the active-branch locking behavior described in SIDEBAR-COCKPIT.md. Existing uncommitted project work was preserved.

## Interaction diagnosis and repair

The controller explicitly prevented clicks on an open active summary, reopened active details in its toggle handler, initialized expansion as active OR preference on every bind, and disallowed ArrowLeft collapse for current branches. A ResizeObserver and every toggle also revealed the current lesson, causing unwanted scrolling.

Active location now supplies highlighting and current context independently of expansion. A changed lesson ID opens its canonical subject and unit once. Manual clicks record expansion synchronously in the existing usman-sidebar-navigation-v2 localStorage preference, so rapidly coalesced native toggle events cannot lose intent. Subsequent shell renders and learning-save events respect those preferences. ArrowLeft uses the same toggle path. Deferred destination reveal survives lazy-loading shell replacement; its scroll position is recorded synchronously, and a manual toggle cancels pending reveal.

Reload/direct entry is intentionally a new navigation session: it reveals the current destination even if it was previously collapsed. Other subject/unit open and closed preferences survive reload. Same-lesson navigation to Workspace pages preserves collapse and scroll. Preferences remain browser-local, outside learner state and backups.

## Presentation

Workspace remains a two-column, three-row launcher with consistent 16px SVG stroke icons, aligned labels/count, quiet hover and active states. Its measured height is 113px versus the historical original vertical launcher's 300px (62% less).

Current context uses quiet 11px subject/unit labels, a dominant 14px lesson title and number, and the actual next lesson title. The tree uses 13px semibold subjects, 12px regular units and lightweight 12px lesson rows. Counts align independently of wrapping titles. Nested borders and active subject backgrounds are removed; the active lesson has a subtle tint and thin accent. The width is 300px, up from 286px, giving long labels more useful room without excessive width.

Only Current Path scrolls. Fixed branding, orientation and quiet utility footer remain visible. The tree takes all remaining flex height: 371px at 1366x768 with a wrapping Mathematics next-title context, 653px at 1600x1050. Developer context leaves approximately 387px at laptop size. Manual toggles do not scroll back to the current lesson; browser clamping at the end of a shortened scroll range remains normal behavior.

Native details/summary semantics, Enter/Space and Tab remain. Summaries expose synchronized aria-expanded, arrow navigation can collapse the active branch, focus is visible, and aria-current remains on a hidden active lesson. The chevron transition is 140ms and disabled for reduced motion. No animated content-height transition is used.

## Verification

- node --test tests/sidebar.test.mjs: 6/6 passed.
- node tests/sidebar-browser.mjs: passed; 121 routes, direct entry, current-context, active/completed semantics, active collapse through saves and shell rerenders, destination reveal, subject toggles, keyboard/ARIA, rapid clicks, reload preferences in both directions, scroll preservation, four desktop sizes, reduced motion, and learner-field preservation. No page errors or external requests.
- node tests/desktop-regression.mjs: all 12 established desktop scenarios passed, including actual Python/NumPy, examples, failed starters, hints/reset/theme/search, timeout, notes/projects/reviews, backup/import, API isolation and restart persistence.
- Personally inspected screenshots: developer-1366-dark.png, developer-1366-light.png, developer-long-titles-1600.png, data-1366.png, math-1600.png and multiple-units-large.png under outputs/sidebar-polish. Includes 22-lesson Data and 32-lesson Mathematics, long names and lower tree positions.
- Test reports: outputs/sidebar-polish/browser-results.json and outputs/sidebar-polish/desktop-regression/browser-results.json.

Both browser suites launch with isolated LEARNING_DATA_DIR paths. Sidebar tests compare completion, evidence, reviews, notes, drafts, projects and workshops before/after navigation. No installed learner database was used or migrated. No curriculum, lesson content, mastery, editor, review scheduling, mobile or other unrelated implementation was changed.

## Changed files and limits

public/sidebar-path.mjs, public/sidebar-path.css, public/app.mjs (sidebar import/launcher only), tests/sidebar.test.mjs, tests/sidebar-browser.mjs, and this report. Generated evidence is in outputs/sidebar-polish.

All expanded units can be manually collapsed, including the active unit. Manual collapse is not forcibly reopened; changing lessons reveals the destination. Subjects, units and lessons have separate visual hierarchy. Screenshots were visually reviewed at 1366x768, not only checked programmatically. Workspace is substantially smaller than the original, and Current Path receives all remaining sidebar height.

Limits: preferences are local to this browser; reload reveals the destination by policy. Visual and keyboard checks used desktop Chrome, not a formal assistive-technology certification. Mobile was neither modified nor tested.
