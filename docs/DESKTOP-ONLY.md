# Desktop-only platform policy and responsive audit

Effective 29 September 2026. Desktop/laptop is the only supported platform; keyboard and mouse are the primary inputs. No mobile/tablet/touch-first design, implementation, optimization, testing, narrow-breakpoint validation or mobile screenshots unless explicitly requested later. Root AGENTS.md makes this a standing instruction.

This is a source/documentation audit, not a responsive validation run. No application code, test cases, CSS or screenshots were removed. No browser suite or screenshot capture was run for this change. Historical mobile results remain records of earlier work, not current support promises. Phase 8 has not started.

## Existing code and its desktop impact

| Location | Existing support | Desktop impact and recommendation |
| --- | --- | --- |
| public/style.css | max-width 800px changes sidebar to horizontal navigation, hides navigation details, stacks dashboard/cards and shrinks controls | Narrow-screen branch. Candidate for later removal, after checking desktop navigation dependencies. Inactive above its threshold; retain unmaintained for now. |
| public/lesson.css | Two max-width 650px rules stack teaching/code/visual panels and alter typography/spacing | Narrow-screen branches; candidates for later removal. No ordinary wide-desktop effect while inactive. Retain unmaintained now. |
| public/visual-maps.css | max-width 650px changes visual layout | Narrow-screen visual branch; same recommendation. |
| public/curriculum.css | Two max-width 800px rules change sidebar, module rows, preview controls and disclosure sizing | Narrow-screen branches; same recommendation. |
| public/recovery.css | max-width 760px adjusts conflict-banner grid placement and margins | Tiny dormant rule; little maintenance cost. Leave in place, unmaintained. |
| public/style.css | max-width 1150px changes shell/lesson layout and hides save status; min-width 1600px adds spacing | Not exclusively mobile. Can affect PC windows and zoom. Keep; future changes should be justified by desktop use. The hidden save-status behavior is worth considering during a desktop usability pass, not silently changing in this audit. |
| public/lesson.css | 1500px, 1200px and 1000px layout transitions | Reorganize worked code, visuals and utilities on desktop/laptop windows. Keep; deleting these can damage laptop layouts. Do not perform a narrow-breakpoint test pass. |
| public/curriculum-view.mjs and public/curriculum.css | 1199px JS/CSS threshold moves preview inline, changes focus scrolling and empty-preview visibility; resize listener also updates preview height behavior | Shared with smaller PC windows. Keep the paired behavior until a desktop preview redesign is explicitly warranted. Removing only CSS or only JS risks a misplaced preview. |
| public/visual-maps.css and public/curriculum.css | min-width 1201px and 1600px rules | Desktop behavior. Keep. |
| Shared CSS/HTML/controller | Flexible grids, wrapping, scrollable code/tables, viewport metadata, reduced-motion queries, focus/keyboard controls | Not mobile-only. Keep: useful for desktop content, zoom and accessibility. No dedicated touch input handler or mobile-device emulation was found in first-party UI/test sources. Bundled vendor files were not modified. |

No new desktop defect was established by this read-only audit. CSS width queries depend on the browser viewport, not device type, so even a small threshold can activate in a resized or zoomed PC browser. This is why blanket deletion is not recommended.

## Existing test work

Eleven browser scripts contain narrow-screen checks or optional mobile captures:

- tests/browser.mjs: 390px overflow and mobile.png inside restart/persistence coverage.
- tests/reference-browser.mjs: 1024/768/390px loop and reference-mobile.png mixed with keyboard, theme and focus checks.
- tests/migration-browser.mjs: 768/390px loop inside lesson migration/interaction checks.
- tests/visuals-browser.mjs: 1000/768/390px entries among desktop visual widths.
- tests/pandas-browser.mjs and tests/pandas-visuals-browser.mjs: 1000/768/390px entries among desktop checks.
- tests/curriculum-browser.mjs: 1000/768/390/320px and inline-preview assertions mixed with desktop keyboard/navigation checks.
- tests/performance-browser.mjs: 390px resize before synthetic lesson navigation.
- tests/concept-scenes-browser.mjs: 1000/768/390px loop; SCENE_OUTPUT also creates scene-mobile.png.
- tests/editor-browser.mjs: EDITOR_OUTPUT triggers a 390px resize and editor-mobile.png.
- tests/recovery-browser.mjs: TEST_SCREENSHOT_DIR triggers a 390px resize and recovery-mobile.png.

Do not run the mixed scripts unchanged. In future authorized test maintenance, remove their mobile/narrow-screen branches and captures while retaining desktop keyboard, runtime, persistence, recovery, mastery and offline assertions. In particular, never delete a whole test simply because its label says responsive: it may also protect learner data. Editor/recovery checks can run on desktop with their mobile-triggering screenshot variables unset; inspect their current source first. Pure Node unit tests, content/schema validation and vendor checks do not require a mobile layout target.

## Screenshots and documentation

Repository artifacts explicitly named for mobile: docs/mobile.png, docs/reference-mobile.png and docs/reference-mobile-detail.png. Historical JSON reports under docs record mobile/responsive scenarios or viewport arrays. Desktop screenshots in docs/visual-maps and docs/pandas-screenshots are not mobile artifacts merely because their generating scripts also checked small widths.

The separate chat workspace outputs also contain curriculum-mobile*.png and Phase 2/5/7 mobile, recovery-mobile, editor-mobile and scene-mobile captures. These are historical evidence outside the canonical source installation. Do not regenerate them. Keep them as archives; removal later has no application effect but would discard verification history.

Historical mobile/responsive wording exists in docs/CURRICULUM-UPGRADE.md, LESSON-SYSTEM.md, LESSON-UPGRADE.md, DECISIONS.md, CODING-ENVIRONMENT.md, PERSISTENCE.md, VISUAL-ENGINE-V2.md, PHASE-7-HANDOFF.md and result JSON files. Their earlier results remain accurate history. Current platform policy and execution guidance in AGENTS.md, README.md, TESTING.md and AUTHORING.md take precedence.

## Recommended disposition

Safest future cleanup: mobile-only viewport iterations, captures and current support claims; preserve the remaining desktop portions of mixed tests. The isolated 650/800px CSS branches are later removal candidates, not a reason for an immediate redesign. Leave small dormant fallback rules and historical artifacts in place without maintenance. Retain shared desktop/laptop layout rules, keyboard/mouse functionality, reduced-motion support and semantic accessibility.

No removal is necessary to apply the desktop-only policy now. The policy changes future work and test selection immediately; runtime behavior remains unchanged.
