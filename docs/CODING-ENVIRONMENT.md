# Coding environment v2 — historical Phase 5 record

Superseded by [the installed CodeMirror workspace and workshops](CODING-WORKSHOPS.md) and [upgrade verification](CODING-UPGRADE-HANDOFF.md). The textarea implementation and mixed mobile browser command below describe the earlier implementation; do not run that legacy suite unchanged. Current validation is desktop-only.

The editor remains a native textarea; no editor framework or package was added. Main implementation, debugging and experiment editors support Tab indentation, Shift+Tab unindent, Ctrl/Cmd+Enter run, paired brackets and a line/column indicator. Press Escape then Tab to leave the editor by keyboard. Reset retains its confirmation and mode-specific drafts.

Python error guidance is deterministic and supplementary. Syntax/indentation, names, types, keys/columns, indices, values, assertions, NumPy shapes, Pandas masks and timeouts have concise explanations. The original traceback remains in the original output element. Guidance does not fabricate expected/observed values or available columns. Authored test messages and explained checks remain the source of exercise-specific expectations.

The evidence panel shows the latest eight implementation/debug/review attempts with recorded score, assistance, assessment provenance, content version and time. This reads existing local evidence; it does not retain duplicate code snapshots or mark new competencies. Unknown historical provenance is labeled as such.

Debugging remains a separate real task/evidence kind, with authored broken code, diagnosis, executable repair and guidance. Existing beginner/advanced exercises and progressive hints are preserved. A new five-stage task sequence has not been imposed on content; task authoring should continue to follow the actual concept and learner readiness rather than mechanically generating extra steps.

Run `node --test tests/editor.test.mjs` and `node tests/editor-browser.mjs` (Playwright environment as in README). Browser checks include indentation and keyboard exit, run shortcut, brackets, cursor position, raw/error guidance, checked execution, attempt history, draft reload and mobile overflow. Optional EDITOR_OUTPUT captures screenshots.
