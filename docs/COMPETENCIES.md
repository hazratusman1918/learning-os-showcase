# Competency engine v2

Scores summarize the last three attempts in each activity category, including historical practice. They do not establish mastery. Current qualification requires mapped task evidence for the current content version. No learner history is rewritten or deleted by this upgrade.

## States

Not started → Learning → Practicing → Demonstrated → Retained. A due review is an independent flag and does not erase demonstrated abilities or retention history. Completion remains a study-session marker.

Default requirements are reasoning (prediction and checkpoint), independently checked implementation, checked debugging, and a self-reviewed explanation. The explanation requirement explicitly records self-review, not an objective correctness judgment. Capstones with a track assessment additionally require that assessment; the simple mini-checkpoint cannot replace it. Repeated easy activities cannot fill other requirements. Solution and ai-solution records remain practice history and cannot qualify. Independence requires no hints, assistance=none and deterministic assessment. The optional future AI assessment categories do not independently certify work.

Retained requires all demonstration requirements plus successful independent retrieval at least 24 hours after the last requirement was first established. Retrieval completed before demonstration, or inside the delay, cannot qualify. Policies can set a different delayedHours value in the contract. Self-rated review is useful practice but is not independent retention evidence. Written reviews also offer optional independent coding retrieval using the existing authored advanced task and tests. This reuses real content, not newly authored variants. Reference/solution/hint use in the last 24 hours prevents independent retrieval qualification.

## Authoring contract

The shared lesson validator accepts optional `competencies` alongside existing content. Otherwise `contractForExperience` derives the default contract from the real tasks, without duplicating lesson files. Contract schema version is 1. Content versions remain author-maintained positive integers; bump contentVersion when the task/competency contract changes meaningfully.

Each competency specifies `id`, `title`, `description`, `requiredEvidenceKinds`, `mappedTasks`, `threshold`, `target`, and optionally `independent`, `assessments`, `delayedHours`. All required evidence kinds must pass; mapped tasks identify eligible alternatives. Example semantic IDs include construct-mask or debug-mask. Task mappings are checked against the lesson's actual shared task slots: lesson-id:prediction, :quiz, :implementation, :advanced, :debug, :explanation, :retrieval, and :assessment when present. Titles/descriptions must be authored, not inferred pedagogical claims. The same explicitly mapped task may support multiple semantic requirements. Evidence retains its recorded activity competency plus the task mapping used to evaluate semantic requirements.

Contracts load with normalized content and are centrally evaluated by public/competencies.mjs. Engine status, curriculum badges, next action, progress panel and capstone readiness share that calculation. Next action prioritizes missing demonstration requirements ahead of review timers. The weighted score remains available separately.

## Legacy history

Events with missing or different contentVersion remain saved, visible in practice scores and exports, and counted in the progress panel as historical/unversioned evidence. They cannot automatically certify the current contract. A lower qualification after upgrade does not mean notes, completion or evidence were reset. There is no guessed backfill of old task IDs, versions or assistance.

## Verification

Competency unit tests cover completion without evidence, repeated coding, assisted and later independent success, delayed retrieval after full demonstration, concurrent review-due status, honest self-review, changed versions, task mappings, future timestamps, semantic definitions and separate capstone assessment. Reference and curriculum regressions verify gap-based next actions and independent completion/retention/review labels.
