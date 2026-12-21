# Mathematics for Learning — beginner quality pass

10 October 2026. Canonical project: `<repo-root>`.

Audited and improved **all 32 existing Mathematics lessons**. No lesson, subject, assessment slot, competency, project brief, or mathematical topic was added. The original concrete datasets and assessment answers were retained. This working tree already contained extensive unrelated changes; it was not reset, committed, or packaged.

## Teaching changes

Each lesson now starts with a concrete problem and small example, followed by an actual numeric chart, a reading prompt, meaning in words, contextual terminology, and one compact native MathML representation. Worked reasoning follows before guided practice, a similar problem, a changed independent problem, diagnosis, representation checks, and mixed retrieval. Optional identities and qualifications are closed under **Go deeper**. The existing laboratory remains available after the worked example; a static first representation provides visual intuition before notation without changing prediction-gated laboratory behavior.

- Rewrote/resequenced 32 openings and meaning/notation explanations. Retained examples such as the delivery tariff, 3–4–5 displacement, detector counts, and calibration dataset instead of changing their mathematical tasks.
- Expanded 32 worked sequences into **142 explicit reasoning steps**: known quantities, target, method justification, legal operations, interpretation, and a check. Core steps open by default; learners can collapse them, and saved open/closed preferences continue to use the existing keys.
- Added **32 mathematical charts** using the existing chart renderer, with numerical data tables, axes, legends and reading guidance. These include function intersections, vector triangles, alignment, transformation geometry, secants/tangents, contours, optimization paths, distributions, intervals, and nonlinear counterexamples.
- Rewrote **20 existing lab guides** with concrete controlled changes and predictions. Distinguished each lab's actual model from the lesson's example where necessary.
- Improved **32 existing error-analysis prompts**, asking learners to identify an invalid inference and explain the repair or counterexample. No extra assessment task was introduced.
- Revised the **224 task hint sequences**, with an orienting cue, an explicit method cue, and a final result/explanation. Method cues intentionally provide substantial support; hints continue to mark the attempt as assisted. The existing mandatory justification choice and self-reviewed written reasoning remain.
- Kept all **61 mixed-retrieval problems**. Repaired an eigenvector lesson's retrieval reference to undefined “same A,B” by supplying the original matrices. Clarified “affine” inside the tariff question without changing its answer.

Terminology now follows a use: vector as a move, norm as length, scalar as a multiplier, projection as a closest allowed component, eigenvector as a preserved line, derivative as a local rate, gradient as coordinated partial rates, random variable as a numerical outcome, expectation as a probability-weighted average, variance as squared distance from a mean, covariance as paired centered movement. Bernoulli, odds, and transpose are explained in the core where existing questions require them, rather than left only in optional reference text.

ML relevance remains concrete where useful: feature coordinates and scaling, weighted scores, matrix input/output maps, local sensitivity and parameter updates, detector uncertainty, expected loss, distribution spread, and finite-data calibration. Ordinary mathematical examples remain meaningful without ML context.

## Lesson-by-lesson audit

Every row was checked for prerequisite assumptions, vocabulary and symbol timing, representation quality, legal reasoning steps, task difficulty, hints, diagnosis, and retrieval. Each received the common sequencing/hint improvements above; this table records its specific finding and repair.

| Lesson | Finding and improvement |
| --- | --- |
| Expressions, equations & mathematical claims | Definitions led the example. Begin with a bill, show its intersection with a price rule, justify equal operations, and expose division-by-zero loss of a solution. |
| Functions: meaning, rules & graphs | Strong tariff retained; graph now precedes formal notation, units and fixed charge are explicit, and affine wording is glossed. |
| Composition & inverse relationships | Symbols arrived before tracing a value. Compare both orders from input 3 and explain reverse operations and the square-root domain restriction. |
| Exponential growth, logarithms & scales | Exponential/log identities came too quickly. Count doublings first, invert the ratio, explain negative exponents; product identity stays optional. |
| Summation, averages & weighted quantities | Index notation led the story. Show equal sharing and frequency weights before Σ; check the denominator by reconstructing the total. |
| Vectors: coordinates, length & displacement | Strong walk retained; add equal-scale triangle, distinguish route/length/squared length and explain scale-by-coordinate before changed-unit tasks. |
| Dot products: alignment & weighted sums | Geometric identity preceded meaning. Begin with a weighted score and a horizontal alignment diagram; introduce cosine identity only as optional depth. |
| Matrices: shapes & linear maps | Abstract m×n statement lacked a concrete operation. Three rows acting on two inputs show why shape and output count matter; all three row calculations are explicit. |
| Matrix multiplication & composition | Product entries appeared without enough tracing. Trace the same point in both orders, compute the relevant row/column pairing, and connect it to the image of a unit vector. |
| Transformations, basis vectors & determinants | Basis/determinant terminology compressed the geometry. Show square-to-parallelogram, combine transformed unit moves, then interpret area and collapse. |
| Systems, constraints & identifiability | Elimination jumped from equations to values. Show line intersection, addition of whole equations, cancellation, substitution, and repeated/contradictory constraints. |
| Projections & least-squares geometry | Formula appeared before the closest-point problem. Minimize the extra horizontal squared distance, then connect the ratio and non-unit denominator. |
| Eigenvectors: invariant directions | Definition arrived before a preserved direction. Compare horizontal and diagonal images and require one common multiplier. Repair self-contained mixed retrieval. |
| Change, limits & local approximation | Cancellation was asserted briefly. Factor by expansion, retain the excluded input, plot both approaches, and separate the limit from the missing value. |
| Derivatives: local change from secants | Useful motion example retained; numeric expansion at time 2 precedes general x, with legal nonzero cancellation and a numerical approximation check. |
| Derivative rules with meaning | Power rule led the lesson. Compare a curve with its shifted copy, combine rates piece by piece, check a short step, then generalize. |
| Chain rule: rates through composition | Rate notation preceded the two-stage change. Trace intermediate 4, multiply local factors 8 and 3, and verify against a .01 input step. |
| Partial derivatives & controlled change | Instructions to treat a variable as constant needed a concrete slice. Substitute the held input, differentiate the remaining one-input rule, and check both directions numerically. |
| Gradients, contours & directional change | Gradient formula preceded its purpose. Compare equal-size moves, read circular contours, compute each partial, and distinguish first-order from finite change. |
| Loss surfaces, minima & gradient descent | Update/stability formulas were front-loaded. Begin with lowering a knob's error, verify loss reduction, and use oscillation as a counterexample. Stability identity stays optional. |
| Random variables & probability distributions | Elementary outcomes were useful but not visualized. Aggregate head counts into probabilities, distinguish outcomes from values, and explain density area and Bernoulli before their existing tasks. |
| Conditional probability | Strong count table retained; show only the conditioned group first, then contrast denominators and introduce bar notation. |
| Bayes | Count example retained; explain both joint routes and the missing odds bridge. Explicitly distinguish .8 worked sensitivity from .9 in the reused lab. |
| Expectation, decisions & loss | Mean/linearity statements compressed the reasoning. Show payoff probabilities, long-run weighting, net-cost calculation and why equal means need not mean equal risk. |
| Descriptive statistics & robust summaries | Show five observations before choosing summaries. Calculate total and middle position, then compare response to an extreme value. |
| Variance, standard deviation & covariance | Population/sample formulas and covariance came too early. Compare same-center distributions, square centered deviations, restore units, then compute both centered products. Sample correction stays optional. |
| Sampling, selection & the data-generating story | Abstract bias language lacked an immediate decision. Trace cycling-club recruitment, show records versus people, and distinguish selection from random variation. |
| Estimation & sampling variability | Variance formula led the lesson. Start with 12/20, distinguish that estimate from the separate p=.5 model, derive SE operations, and compare n=100 with n=400. |
| Confidence intervals & honest uncertainty | Coverage language preceded the interval. Build 8–12 from a dot and two margins; distinguish endpoints, width, mean uncertainty and individual outcomes. |
| Hypothesis tests, effect sizes & decisions | P-value definition lacked a worked probability. Count five-toss outcomes, state the predeclared tail, compare one-/two-sided questions, and separate detection from importance. |
| Correlation, confounding & nonlinear dependence | Normalization preceded the relationship. Plot a U-shaped counterexample and calculate cancellation of centered products; preserve causal limitations. |
| Mathematical reasoning capstone | Objective-to-solution jump hid the algebra. Expand three errors, show every chain factor, collect 28w−50, solve legally, check residual orthogonality and compare actual losses. Explain compact Σ and transpose notation used by existing tasks. |

## Rollout and browser review

Fifteen representative lessons were authored and browser-tested first: functions, vectors, dot products, matrices, transformations, derivatives, gradients, optimization, conditional probability, Bayes, expectation, variance, estimation, hypothesis testing and capstone. This covered all requested representative categories. The remaining 17 lessons were then updated.

Pilot: 60 lesson/viewport/theme cases. Full rollout: 128 cases. Final content/lab pass: another 128 cases. Each full pass covers all 32 lessons at **1366×900 and 1600×900**, dark and light. A final focused pass checks cleaner derivative/probability/SE ticks. No mobile scenarios were run.

Screenshot review found and fixed duplicated opening paragraphs, distracting fractional geometry ticks, unnecessarily dense contour markers, and overly generic statistical tick spacing. Reading graphics and native notation fit the laptop content column. Worked examples are visible and readable. Existing lab controls retain prediction gates, and saved hints/answers/collapsed steps survive reloads. A correct mixed-retrieval answer after hints remains assisted and schedules a review; opening/reading content creates no evidence. No document overflow, new-chart label clipping, browser exceptions, or external requests were found in the recorded checks.

Important lab boundaries are explicit: the matrix example is 3×2 while its geometry lab is 2×2; the Bayes lab fixes a different sensitivity; sampling dots represent sample fractions, not individual observations or confidence intervals; the capstone optimization lab uses w² as a warm-up rather than pretending it plots the calibration loss.

## Tests and preservation evidence

- `npm test`: **146 passed, 0 failed**. Includes competency, persistence, workshop, and studio contracts.
- Final targeted Mathematics/Studio tests: **10 passed, 0 failed**; validate sequencing, safe rendering, numerical representations, solutions and justifications, guided versus independent evidence, and delayed retention.
- `npm run validate`: passed; **123 experiences, 35 modules, 14 project briefs**; generated lesson/catalogue/search projections match canonical JSON.
- Scope verification checks all 32 IDs, schema/content versions, competencies, 224 answers and justification choices, task indexes, lab keys, reflection and capstone project stages against the pre-edit snapshot. These are unchanged.
- Byte fingerprints match for the lab-model file, engine, competencies, evidence, persistence, editor engine, runner/worker, Current Path implementation, storage/server, manifest and curriculum. Presentation changes are confined to optional reading-guide rendering, native-notation positioning, default worked-step disclosure and guide validation.
- All **three existing learner-data files match pre-edit SHA-256 fingerprints**. No learner content was exported or copied into test artifacts. Browser work used isolated temporary databases and removed them on completion.
- The older Studio browser smoke test was adjusted to explicitly close/reopen a worked step before checking persistence, so its assumption does not conflict with the improved default-open teaching presentation.

Detailed machine-readable evidence: [scope verification](../outputs/math-quality/scope-verification.json), [unit results](../outputs/math-quality/unit-tests.txt), [targeted results](../outputs/math-quality/final-targeted-tests.txt), [pilot browser results](../outputs/math-quality/pilot/results.json), [full results](../outputs/math-quality/full/results.json), [final results](../outputs/math-quality/final/results.json), [focused axis review](../outputs/math-quality/refinement/results.json).

## Screenshots

- [Functions, light laptop](../outputs/math-quality/final/math-functions-light-laptop.png)
- [Vectors, dark geometry](../outputs/math-quality/final/math-vectors-dark-meaning.png)
- [Matrices, light](../outputs/math-quality/final/math-matrices-light-meaning.png)
- [Transformations, dark](../outputs/math-quality/final/math-transformations-dark-meaning.png)
- [Derivatives, final dark diagram](../outputs/math-quality/refinement/math-derivatives-dark-meaning.png)
- [Derivatives, explained derivation](../outputs/math-quality/final/math-derivatives-light-worked.png)
- [Gradients, light contours](../outputs/math-quality/final/math-gradients-light-meaning.png)
- [Optimization, lab](../outputs/math-quality/final/math-optimization-light-lab.png)
- [Bayes, light counts](../outputs/math-quality/final/math-bayes-light-meaning.png)
- [Expectation, dark distribution](../outputs/math-quality/final/math-expectation-dark-meaning.png)
- [Variance, final light comparison](../outputs/math-quality/refinement/math-variance-light-meaning.png)
- [Estimation, final dark chart](../outputs/math-quality/refinement/math-estimation-dark-meaning.png)
- [Testing, light distribution](../outputs/math-quality/final/math-testing-light-meaning.png)
- [Capstone, light laptop](../outputs/math-quality/final/math-capstone-light-laptop.png)
- [Capstone, complete worked reasoning](../outputs/math-quality/final/math-capstone-dark-worked.png)

## Remaining limitations

This is an authored-content and browser review, not a novice learner study. The mathematics still assumes basic arithmetic, including fractions and squares; targeted bridges reconnect it without creating a new arithmetic curriculum. Written reasoning and scientific conclusions remain self-reviewed, not automatically proof-checked. Existing finite labs are intentionally reused: there is no new general symbolic engine, arbitrary gradient-field editor, or dedicated interval-coverage simulation. Their limits and differences from the examples are now stated. The shared renderer rounds some tick/table display values; explanations retain the exact fractions and calculation precision needed for tasks. Native MathML has not undergone a new screen-reader certification pass.

## Explicit confirmations

1. Mathematics now prioritizes **meaning before notation**.
2. No formula or vocabulary dumps remain in the **reviewed core flow**; optional identities and extra details use progressive disclosure.
3. Genuine numeric/geometric visuals and connected representations support the taught meaning; styled text is not used as a substitute for mathematical visuals.
4. Worked examples explain **why operations are valid and how to check them**, not only what steps to perform.
5. Mastery/evidence rules and Demonstrated/Retained semantics are unchanged. Math Studio architecture, editing/workshop engines, scheduling, Current Path, persistence, learner data and offline desktop scope are preserved.
6. No unrelated curriculum expansion was performed.

The canonical sources remain `content/experiences/math-*.json`. The authoring script records this quality pass; future edits should start from the reviewed canonical files and regenerate projections with `node scripts/build-catalogue.mjs`. Do not run historical expansion scripts over this content.
