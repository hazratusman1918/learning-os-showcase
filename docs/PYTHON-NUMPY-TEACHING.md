# Python and NumPy: explain before applying

Updated 8 October 2026. The two Python lessons and all eight NumPy lessons now use the existing visible foundation primer before the first worked example. The Pandas lesson `pd-loc-iloc` receives the same treatment because the request explicitly identified loc/iloc as confusing operations. Other Pandas lessons are unchanged.

## Teaching order and coverage

Each lesson introduces its subject and starting knowledge, defines its vocabulary, develops the concepts in four sequenced sections (five for Pandas indexing), explains seven or eight notation/API forms, and offers three or four self-checks with revealable explanations. These appear before runnable examples, prediction and implementation in both Beginner and Advanced modes.

The definitions distinguish Python keywords from library functions, attributes, methods and indexers. The operation explanations address what an operation means, accepted inputs, returned values and shapes, sharing or mutation behavior, and mistakes that can produce plausible-looking results.

| Lesson | Central distinctions |
| --- | --- |
| Objects | Names versus objects; mutation versus rebinding; shallow versus deep copies and repeated references |
| Functions | Definition versus call; parameter versus argument; return versus print; validation, weighted means and tests |
| Arrays | Element count versus axis count; shape versus dtype; conversion versus ownership |
| Indexing | Positions, slices, negative steps; basic views versus gathered copies; reading versus indexed assignment |
| Masks | Decisions versus selected values; finite versus positive; cell masks versus row masks |
| Broadcasting | Trailing-axis compatibility; feature offsets versus row factors; shape compatibility versus intended meaning |
| Axes | Reduced versus remaining axes; centering versus standardization; zero scales and training-only statistics |
| Reshape | Reshape versus transpose; sample-preserving flattening; concatenate versus stack |
| Linear algebra | Elementwise products versus dot products; contracted axes; multiple outputs and bias |
| Randomness | Seed versus generator state; values versus argsort positions; aligned permutations and stable ties |
| Pandas loc/iloc | Labels versus positions; inclusive label stops versus excluded positional stops; scalar/Series/DataFrame results; at/iat and missing selectors |

The Pandas explanation is scoped to the bundled Pandas 2.2.3 runtime. Simple label-slice examples explicitly assume an ordered unique index. It does not teach `.loc` or `.iloc` as NumPy methods. The NumPy indexing explanation separates gathering a copied selection from assigning directly into an indexed target.

## Canonical content and preservation

Teaching content lives in `content/experiences/<id>.json`; `foundation` uses the existing validated renderer. The vocabulary is also projected into offline search. No new runtime dependency, rendering path or scoring interaction was added. Regenerate projections with `node scripts/build-catalogue.mjs` after edits.

The editorial script in `outputs/python-numpy-foundations/expand.mjs` records the one-time authoring pass and rejects overwriting an existing primer. It is not the source for subsequent changes. Edit canonical JSON directly.

Before/after fingerprints confirm every worked example, experiment, prediction, task, solution, assertion, debugging exercise, checkpoint, review and evidence version is unchanged across all 11 lessons. All 112 other experience files are unchanged. Stable lesson IDs and prerequisites remain intact. Existing longer lesson estimates are retained; minimum estimates are 55 minutes for Python and 65 minutes for the NumPy and Pandas indexing lessons. Reading the new material awards no mastery evidence.

## Verification

- `npm test`: 118 tests, including definition visibility and explanation-before-code ordering in both modes, plus offline search coverage.
- `npm run validate`: all 123 experience schemas and generated catalogue/search projections.
- `node tests/python-numpy-foundations-browser.mjs`: isolated temporary database; all 11 pages in both modes; keyboard self-checks; existing executable examples, predictions, solutions and experiments in bundled Python; semantic checks from `tests/fixtures/python-numpy-primer.py`; note persistence; no evidence from reading; no external requests; 1280/1600 desktop glossary screenshots in light and dark themes.
- `outputs/python-numpy-foundations/preservation-results.json`: unchanged activities, evidence versions and unrelated experiences.

Semantic runtime checks cover alias/deep-copy behavior, NumPy sharing and indexed assignment, broadcast orientation, finite masks, axis shapes and zero-scale transforms, reshape versus transpose, dot products, stable sort and permutations, and Pandas label/position selection, result types and errors. These checks substantiate the taught distinctions; they do not claim to measure a learner’s understanding.

The existing lesson source references remain available. Indexing behavior was checked against the official [NumPy 2.0 indexing guide](https://numpy.org/doc/2.0/user/basics.indexing.html) and [Pandas 2.2.3 indexing guide](https://pandas.pydata.org/pandas-docs/version/2.2/user_guide/indexing.html), then exercised in the bundled runtime.
