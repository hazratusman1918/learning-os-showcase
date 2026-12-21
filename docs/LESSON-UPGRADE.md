# Reference lesson upgrade — 2026-09-25

The working project at `<repo-root>` was inspected and used as the baseline. Its application code matched the saved original implementation. Only **Objects, references & copying** uses the new teaching layout. The other nine lessons, curriculum IDs, routes, project lab, notes, review scheduler, SQLite database and separate-origin Pyodide runner remain in place.

## Learner experience

The opening cards explain what a reference is and why accidental sharing matters. The four-line worked example pairs numbered, selectable code with a synchronized explanation and an SVG object graph. The graph distinguishes an outer list from its two inner lists. Selecting a line exposes syntax and state changes; expanding the explanation adds return values and a likely misunderstanding.

The learner then predicts a different example: a shallow copy, a shared inner-row mutation, and an outer-list append. Both printed lines and a selected mechanism are checked. A written reason is required and saved, but is explicitly **not semantically graded**. Answers stay out of the feedback area until submission. Repeating the identical submission does not create more evidence; a corrected attempt after feedback is assisted.

Beginner implementation provides a concrete contract, planning checklist, optional conceptual plan, editable code, named assertions and test explanations. Each of five help levels has a different teaching purpose. A learner must try before opening help, and reveal levels 1–4 before the full guided solution. Levels persist across refresh and count against the current 24-hour help window. Historical help records remain in the evidence history.

Advanced mode uses a separate code draft and adds deeper nesting and repeated-reference tests with `copy.deepcopy`. It defaults to more compact reading and additional technical detail. Switching mode never overwrites the other draft.

Experiment presets are editable and require a written prediction. Debugging uses an intentionally shallow copy and a separate repair editor. A diagnosis is saved before guidance appears. Only a repair that passes actual Python identity/mutation tests earns full debugging evidence. Reflection is autosaved and can be explicitly recorded as partial self-reported evidence. The final checkpoint distinguishes mutation from reassignment.

## Components and data

- `content/experiences/objects.json`: original lesson-specific explanations, walkthrough steps, diagrams' state descriptions, hints, test explanations, experiments and assessment contracts. This is independent of the existing generated `lessons.json`; running `scripts/build-content.mjs` does not erase the experience.
- `public/lesson-components.mjs`: scoped teaching components including WorkedExample, memory map, HintLadder, MasteryEvidence and NextBestAction; all learner text is escaped.
- `public/lesson-controller.mjs`: event bindings with lifecycle cleanup. It delegates saves to the existing API and runs Python through the existing runner adapter.
- `public/lesson-learning.mjs`: pure grading, help-window, evidence-summary and recommendation logic.
- `public/lesson.css`: scoped dark/light responsive styles; no fonts, icons or scripts are loaded from a CDN.

The runner adapter now returns a Promise and captures its original output element. A result from a previous page cannot overwrite a newly opened editor's output. Reflections and notes use the same existing storage maps. New example text is included in the existing offline search index.

## Compatibility and evidence

SQLite stays at schema version 1. The portable state format also remains version 1, with one **optional additive field**, `lessonUI`. Old backups without it are accepted and receive an empty object. Each lesson entry contains `mode`, `step`, `activities`, and `revealed`. No existing evidence, note, code draft, bookmark, project milestone or review schedule is rewritten by the upgrade.

Reading, example exploration and study completion appear as activity checks, not correctness claims. They award no mastery points. The existing mastery weights and delayed retrieval requirement are retained. Prediction checks and executable repairs provide stronger evidence; free-form explanation remains partial self-report. The right panel provides the score breakdown and distinguishes untested, passed, assisted, partial and self-reported categories. A single next-action button prioritizes due review, walkthrough, prediction, implementation, debugging, reflection and checkpoint, then later independent retrieval.

This remains a learning tool, not a tamper-resistant examination system. Learners can inspect local content, including solutions. Length checks only require an attempt; they do not establish correctness. No AI provider is enabled or implied.

## Validation

Run:

```text
node --test tests/engine.test.mjs tests/reference.test.mjs
node scripts/validate-content.mjs
node scripts/validate-experience.mjs
node scripts/check-vendor.mjs
node tests/reference-browser.mjs
node tests/browser.mjs
```

The browser scripts use temporary databases, real Chrome, and the bundled Pyodide runtime. They block every request except loopback. Tests cover legacy state migration, every new executable example, both implementation modes, rejected shallow-copy repairs, progressive hints, solution gating, prediction comparison, autosave, refresh, server restart, old routes, responsive widths, keyboard navigation and light/focus modes. They do not edit the live learner database.

Inspect `reference-browser-results.json` and `browser-results.json` for actual run outcomes; screenshots accompany the reference tests. Physical Wi-Fi disconnection and formal screen-reader certification are not claimed. Browser request interception establishes independence from external resources.

## Authoring the next lesson

Create concept-specific experience JSON, validate every example against the shipped Python runtime, and adapt the diagram to the concept before enabling that lesson's new renderer. Do not copy the objects lesson's metaphors, predictions or tests into unrelated concepts. The current renderer deliberately enables only the reviewed reference lesson; later concepts need their own content and visuals.

Primary terminology was checked against [Python's copy documentation](https://docs.python.org/3/library/copy.html) and [list operations](https://docs.python.org/3/tutorial/datastructures.html). The educational text and diagrams are original; these sources are optional references, not runtime dependencies.
