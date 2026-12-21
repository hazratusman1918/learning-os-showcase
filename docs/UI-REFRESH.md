# Learning OS visual refresh — 8 October 2026

The approved direction combines the dark Learnly dashboard and Mimo course/workspace references with an Omoskillo-inspired light workspace and dark sidebar. The implementation is original CSS and markup; no external fonts, reference artwork, network dependencies, or UI packages were added.

## Delivered

- Shared charcoal/violet dark theme and white/lavender light theme through the existing saved theme switch.
- Dashboard with a resume action, review queue, real learner metrics, six grouped learning paths, and original decorative SVG geometry.
- Course cards count unique completed lesson IDs. Completion, retention, and due reviews remain distinct. The resume action uses the existing curriculum resume helper.
- Matching curriculum cards, previews, lesson stages, worked-code panels, visual maps, guided workshops, editors, and controls. Existing lesson layouts and controls remain in use; this is a visual refresh, not a new IDE or lesson engine.
- Desktop layouts at 1100, 1366, and 1600 pixels. Existing course-tree interactions and focus mode are retained.

## Files

- `public/dashboard.mjs`: dashboard renderer, reading existing learner state.
- `public/design-system.css`: shared visual styles loaded after component styles.
- `public/app.mjs`: dashboard renderer import and integration.
- `public/index.html`: stylesheet registration.
- `server.mjs`: explicit static allowlist entries for the two new assets.

These last three files already contained substantial uncommitted project work; changes were targeted and that work was preserved. No curriculum, persistence, mastery, review scheduling, or learner database changes were made.

## Validation

- 66 page/theme/desktop-width layout checks passed across eleven routes, including Python, Pandas, Mathematics and Linear Regression; no document horizontal overflow.
- Course-card navigation, search open/results/close, focus mode, theme persistence and reduced-motion checks passed. No external requests or browser exceptions.
- All 12 scenarios in `tests/desktop-regression.mjs` passed, including real Python/NumPy solutions and examples, failed starters, timeout, notes, quiz, bookmark, search, projects, review scheduling, backup/import and restart persistence.
- All 21 engine, curriculum and sidebar unit tests passed.
- JavaScript syntax checks and changed tracked-file whitespace checks passed.
- Desktop dashboard, curriculum, lesson, worked-example and coding screenshots were visually reviewed in both themes. Visual testing used isolated temporary learner databases, never the installed learner database.

Evidence: `outputs/ui-refresh/visual-checks.json`, `outputs/ui-refresh/regression/browser-results.json`, and PNG previews in `outputs/ui-refresh/`. The isolated visual-check script is `outputs/ui-refresh/verify.mjs`. No mobile testing was performed.

## Open the result

Restart the local server using `Start-Learning.cmd`, then reload the application. Restart is necessary if the old server is still running because the explicit asset allowlist now includes the new dashboard module and stylesheet.
