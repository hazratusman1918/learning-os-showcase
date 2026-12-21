# Visual Map upgrade — 26 September 2026

Implemented across all ten existing Python → NumPy lessons. Objects retains its reference SVG with a current-line indicator and stronger reference/mutation emphasis. The other nine maps now use purpose-built diagrams rather than text trace cards.

- Functions: definition, previewed body, call inputs, computation, return and stored answer.
- Arrays: indexed row/column grid, dimensions, element count and selected coordinate.
- Indexing: highlighted source slice, shared storage boundary, before/after mutation.
- Masks: aligned values, True/False decisions and filtered output.
- Broadcasting: right-aligned dimensions, implicit leading 1, conceptual row reuse and resulting matrix.
- Axes: per-column arithmetic, axis-0 collapse, output shape and centered matrix.
- Reshape: flat sequence, reshaped grid, transpose and tracked element.
- Dot product: matching multiplications, individual products and scalar sum.
- Sorting: source records, argsort positions and paired reordered records. The map explicitly distinguishes this deterministic example from random permutations.

Shared grid, node, arrow, shape, grouping and stage primitives support data-driven diagrams. Named phases decouple operations from literal code-line indices. A generic data-flow renderer supports future model, retrieval and tensor pipelines; specialized future diagrams can extend the registry without replacing lesson routing or persistence. See [VISUAL-MAPS.md](VISUAL-MAPS.md).

## Verification

- 31 unit/integration tests passed, including visual arithmetic, phase mapping, schema rejection, escaping, progress and SQLite compatibility.
- All 10 experiences passed content validation.
- All 81 authored Python programs passed the browser runtime audit, including exact example outputs, valid solutions and expected defective implementations.
- All 10 lessons passed the migration browser interaction suite; saved state survived browser closure and server restart.
- All 10 maps passed keyboard selection for every code line, notes/selection persistence, and advanced-mode checks.
- Six widths checked per map: 390, 768, 1000, 1200, 1440 and 1800 pixels. No page overflow or clipped diagram-cell labels.
- Browser suites blocked external network requests; no external requests or browser errors were recorded.
- Diagram screenshots were inspected for educational clarity and alignment. The reduction layout was corrected so its arrows align with source columns.
- Installed E: drive app loaded every experience with no browser errors. Its complete saved state matched the backup exactly.

Tests use temporary databases. The installation retained the existing learner database; a separate backup was made before copying files. This change does not alter mastery scoring or storage schemas.

Future specialized Pandas, ML, attention and tensor visualizations are extension work, not claimed as complete curriculum. Existing maps are small teaching examples, not a general-purpose plotting library.
