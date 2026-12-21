# IMMERSION · Verification record

13 December 2026 · Windows desktop · Node 24.21.0 and installed Chrome 158.0.8127.109 under external Playwright. These are local observations on disposable data.

## Visual review

| Screen | What to inspect |
|---|---|
| [Atlas](immersion/atlas.png) · [Subject](immersion/subject.png) · [Unit](immersion/unit.png) · [List](immersion/list.png) | Stack height, active marker, chapter labels, metadata-backed arrows, practical alternative and evidence preview |
| [Study](immersion/workspace.png) · [Current Path](immersion/sidebar.png) · [Execution](immersion/console.png) | Untruncated subject and unit, selected lesson, conceptual diagram, actual CodeMirror edit and local Python result |
| [Prediction](immersion/identity-predict.png) · [Aliasing](immersion/identity.png) · [Rebinding](immersion/identity-changed.png) | Gated stepper, two names pointing to the same list and subsequent separation |
| [Call stack](immersion/scope.png) · [Returned](immersion/scope-changed.png) | Three simultaneous frames and the remaining module frame |
| [Iteration](immersion/loops.png) · [Orbit](immersion/orbit.png) · [Top](immersion/top.png) · [Skipped](immersion/loops-changed.png) · [Text](immersion/history.png) | Compare visit order and height, occlusion, omitted increments and accessible sequence |
| [Light mode](immersion/laptop.png) · [Laptop unit](immersion/laptop-unit.png) · [Dense subject](immersion/dense.png) | 1280 × 720 desktop, reduced motion, long titles and scrolling |

First inspection found a camera direction that let tall columns obscure earlier visits and intercept pointer clicks. Reversed the initial viewpoint, adjusted scale and height, added Top and tested selection, rotation and Text. User rotation can still hide lower faces. Revised the sidebar after duplicate selectors clipped long names. Corrected return explanations to identify the active callee. Aligned the editor gutter and atlas links. Changed case collection after observing fresh Python startup costs on every switch. The final test also checks that editing and reasoning survive a mode switch within the tab.

## Measurements

| Operation | Observations in ms | Summary |
|---|---|---|
| Production copying lesson before edits | 2133, 1169, 1131 | Median 1169 · approximately 2.77 MB |
| Production copying lesson after edits | 1324, 1088, 1068 | Median 1088 · same observed bytes |
| Experimental atlas | 380, 814, 701 | Median 701 · 1,801,598 resource bytes |
| First trace for identity, scope and iteration | 2912, 3419, 3440 | One execution per lab |
| Switching to alternate cases | 16, 14, 17, 17, 11, 12 | Range 11–17 |
| Orbit handler plus layout | 30 updates | Median 1.9 · 95th percentile 3.2 |

1440 × 900, headless Chrome, default device scale, local HTTP, request interception allowing only the two loopback origins. Same page with an intervening about:blank, three full navigations in each series. Resource timing sums encoded resource body sizes as observed in the top window, excluding the main document and nested worker traffic. Startup is navigation start through the test observing CodeMirror or an atlas node plus two animation frames. Browser automation and cold process effects are included. These small samples do not establish a statistically significant production change.

Lab startup is route navigation to visible SVG including the actual worker. Alternate cases use cached checkpoints collected by the same Python run. Case switching measures Playwright selection through enabled controls. Orbit samples cover 30 alternating rotations, one per animation frame, measuring handler work and synchronous layout. No claim about full-frame GPU time, retained memory, background power or a guaranteed frame rate. All measurements are from the final separate run unless labelled baseline.

## Regression ledger

| Check | Result |
|---|---|
| Node before | 300 passed of 305 |
| Node after | 304 passed of 309, all four new tests passed |
| Existing failures | Five in python-first.test.mjs, python-foundations.test.mjs and sidebar.test.mjs still assume 53 lessons or six populated units. Left unchanged. |
| Validation and assets | Before and after, 228 lessons and experience schemas, 48 modules, 14 projects, standalone workshop and catalogue checks passed. 73 vendor files verified. |
| Desktop production | [All 12 scenarios](immersion/browser-results.json) passed. Separate editor, competency and recovery suites passed, covering stale writes, snapshots, checked evidence metadata, assistance and editor persistence. |
| Experiment | Search, hierarchy, list, pan, zoom, keyboard selection, draft retention, Python edit/run, prediction lock, step, reset, replay/pause, object picking, three traces per model, alternate views, theme and reduced motion passed. No console errors, page exceptions or non-loopback attempts observed. |
| Python outcomes | Shared, copied and rebound lists printed mint, tea and tea. Local, global and changed argument cases printed 10, 22 and 10. Row, column and skipped variants printed 12, 12 and 9. |

## Learner-data verification

All application launches by the test harness used fresh OS temporary directories. The three ordinary lesson visits were deliberately measured on the fixture and generated three saves. The experimental section then compared the entire fixture state and ETag before and after. Both were unchanged at revision 3. No non-GET requests occurred during prototype use. The production regression exercises writes only in its own disposable fixture.

Read-only filesystem SHA-256 measurements matched before and after for all three installed files. The installed store was never opened with SQLite, migrated, copied, checkpointed or restored. SHM is volatile. File hashes show byte equality at the observations and do not certify database health or constitute a recoverable backup.

| File | Matching SHA-256 |
|---|---|
| learning.sqlite | 884A5AC8131DC59CDB40C152EC1F65AD4262C6FB9CCC42B7515C8E198ECF6A8F |
| learning.sqlite-wal | 57DA37C627DDC288B11DE26475258608AFCF349DD3BD90DDC9FFC70DE038175E |
| learning.sqlite-shm | AB6AFD26C3B826FC20DFB2CFFFD245CE277ABB755EDE49FB10CDF8ACAFF8A949 |

## Reproduction

Run in the application directory with PLAYWRIGHT_MODULE pointing to the external package and CHROME_PATH to installed Chrome. Keep EDITOR_OUTPUT and TEST_SCREENSHOT_DIR unset to exclude narrow captures. These commands are independent. The full Node suite returns a failing status as noted above. The baseline flag measures production only at the current checkout. Original observations are retained in [baseline.json](immersion/baseline.json) and [review.json](immersion/review.json). Generated local checks use outputs/immersion.

```powershell
Get-ChildItem data/learning.sqlite* | Get-FileHash
node tests/immersion-browser.mjs --baseline
node --test tests/*.test.mjs
node --test tests/immersion.test.mjs
npm.cmd run validate
node scripts/check-vendor.mjs
node tests/competencies-browser.mjs
node tests/editor-browser.mjs
node tests/recovery-browser.mjs
node tests/desktop-regression.mjs
node tests/immersion-browser.mjs
Get-ChildItem data/learning.sqlite* | Get-FileHash
```

No mobile checks, full 228-lesson UI sweep, human comprehension testing or assistive-technology certification were performed. See the [audit and review guide](IMMERSION.md) for limitations and recommendations.
