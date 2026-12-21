# Curriculum interface upgrade — 27 September 2026

This upgrade builds on the installed native ES-module application, its 33 authored experiences, 35-module catalogue, and SQLite learner state. No lesson content, identifiers, existing URLs, exercise rules, runtime assets or historical evidence were replaced. Existing uncommitted Pandas and guided-lesson work was retained.

## Interface and structure

- Compact independent module disclosures, with the current lesson's module expanded on a first visit. The existing Pandas parent is a track heading; its twenty modules remain in catalogue order. Parent totals are rollups, never extra activities.
- Real lesson links, independent Preview buttons, named worked-example disclosures and supported step deep links. Activity types use the existing project/assessment references; the Pandas capstone is a Project.
- Desktop preview alongside the sequence; the same preview region moves immediately below the selected lesson at widths below 1200px. Tall previews scroll with the document. No additional scroll container.
- Curriculum-local search of module names/IDs, lesson titles, existing vocabulary, objectives and named walkthrough steps. Results retain module and progress context. Clearing search restores module expansion and previous browsing scroll.
- Wholly unimplemented modules in an ordered Coming later disclosure, preserving descriptions, topics and prerequisite guidance. No unavailable Start actions.
- The Curriculum sidebar keeps global destinations and the actual current path. Existing detailed navigation remains inside lessons.

## Progress and persistence

`curriculum-model.mjs` is the read-only adapter for availability, unique lesson counts, search, activity labels, resume and status. `curriculum-view.mjs` owns reusable module, row and preview renderers and their interactions. `curriculum.css` uses the existing dark/light theme tokens.

Completed means an explicitly recorded study session in `state.completed`; it does not certify understanding. Module totals count unique authored parent lessons, excluding individual walkthrough lines and planned modules. Mastered uses the original assessment criteria. The engine now also returns `proficiency`, the status before the existing overdue-review override, allowing mastery and review-due labels to coexist without altering assessment rules or existing consumers of `status`.

UI-only browsing preferences live under `usman-curriculum-view-v1` in browser localStorage: expanded modules, opened subtopics, search, preview selection and scroll. They are scoped to the browser/origin, are not exported as learning progress, and degrade to in-memory interaction if browser storage is blocked. Expansion choices are not overridden on subsequent renders.

The optional `lessonUI[id].section` adds section-level resume to existing version-1 state and its portable backups. It is validated against actual lesson anchors. A debounced scroll observer records only the current section, never evidence or completion. The existing `step` continues to track the selected worked-example line. Old state with a saved walkthrough line can reopen that line; state without either preference accurately offers lesson-level resume. Unavailable lesson references fall back to the first authored lesson without rewriting the historical reference from the curriculum page.

Existing `#lesson/<id>` URLs continue to open the lesson. Additive routes `#lesson/<id>/resume` and `#lesson/<id>/worked/<index>` restore saved or explicitly chosen positions. Lesson controller, editor, runner and assessment components are unchanged.

## Verification

Run:

```text
node --test tests/*.test.mjs
node scripts/validate-content.mjs
node scripts/validate-experience.mjs
node tests/curriculum-browser.mjs
node tests/browser.mjs
```

Browser tests use the documented PLAYWRIGHT_MODULE and CHROME_PATH environment variables. The new suite starts its own server on 4610/4611 with a temporary SQLite directory and blocks non-local network requests. Set CURRICULUM_OUTPUT to choose a report directory; its default is inside that temporary directory. It verifies all lesson routes, preview non-mutation, exact step links, section resume, independent completion/mastery/review labels, reload and server restart, legacy state, keyboard controls, browser history, responsive layouts and representative Python/NumPy/Pandas execution.

Visual inspection covers dark/light desktop and mobile inline previews. Automated overflow checks cover 320, 390, 768, 1000, 1200 and 1440px. This is Chrome-based verification, not a screen-reader certification or exhaustive cross-browser claim. Section resume returns to a named section and saved example line, not an exact reading pixel.

Verified on 27 September 2026: 43 unit/integration tests, all content/schema validation, ten curriculum browser scenarios and twelve existing browser regression scenarios passed. The latter includes all ten foundation exercise solutions and examples, incomplete-solution rejection, runner timeout/isolation, import/export, reviews and restart persistence. Curriculum tests additionally execute representative Pandas code. Installed-app screenshot checks compared its complete learner state to the pre-edit snapshot and found no changes, with no browser console errors. The new browser suite attempted no non-local requests.
