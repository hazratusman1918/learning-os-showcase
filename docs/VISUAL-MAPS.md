# Concept visualization system

All ten Python → NumPy worked examples now have real diagrams. Selecting a code line or numbered explanation changes the map, using the existing saved walkthrough position. Diagram selection awards no mastery and writes no new storage fields. Notes, review, hints, evidence and code execution use their existing systems.

## Architecture

`public/visual-maps.mjs` owns pure HTML renderers, validated numeric data, named operation phases, and reusable grid, node, arrow, dimension and grouping primitives. `public/visual-maps.css` owns the visual language. No dependencies, remote assets, animation, diagram library, or Python execution are needed to render a map.

`lesson-components.mjs` dispatches the visual type; it retains the original nested-list SVG and legacy table/equation/trace/flow renderers for compatibility. New content should use the diagram types rather than text traces. Optional domain panels use the same dispatch and update when a code line is selected.

Each worked map contains `type`, `title`, `data`, `stages`, and `caption`. Each code line needs a stage `{label, phase}`. The phase is a named operation, not an assumed line number: repeat phases for comments or print statements, or move them when the code changes. `diagramPhases` lists the accepted names. The renderer calculates outputs from numeric inputs; authors do not separately maintain result arrays.

Example:

```json
{
  "type": "array-grid",
  "title": "Rows, columns and coordinates",
  "data": {"values": [[1, 2, 3], [4, 5, 6]], "selection": [1, 2]},
  "stages": [
    {"label": "Load NumPy", "phase": "import"},
    {"label": "Create the array", "phase": "create"},
    {"label": "Read its shape", "phase": "shape"},
    {"label": "Count axes and elements", "phase": "size"},
    {"label": "Select row 1, column 2", "phase": "select"}
  ],
  "caption": "Indices count from zero. Shape counts positions."
}
```

## Current families

| Type | Data | Teaching purpose |
|---|---|---|
| references | Original nested-list example | Names → outer list → shared inner lists; mutation |
| function-flow | name, input | Sum-function definition versus call, return and caller storage |
| array-grid | values (matrix), selection [row,col] | Shape, axes, count and selected coordinate |
| array-view | values, start, stop, replacement | Contiguous slice and mutation through its first element |
| boolean-mask | values, threshold | Greater-than comparison, aligned decisions, independent selection |
| broadcasting | values (matrix), offsets (matching columns) | Right alignment, implicit leading 1, conceptual reuse and addition |
| reduction | values (matrix) | Column means, axis 0 collapse and centering |
| reshape-transpose | values, shape [rows,cols], focus (flat index) | Reshape, transpose and tracking the same element |
| dot-product | x, w (same length) | Pairwise products versus scalar sum |
| sorting | x, y (same length) | argsort positions and maintaining paired records |
| data-flow | nodes [{label,value}], edges [labels] | Future dataset/model/metric, retrieval or tensor pipelines |

Numeric diagrams intentionally use small finite examples (vectors up to eight values, grids up to eight rows/columns). These are teaching diagrams, not a general plotting engine. Their operations are explicit: `reduction` currently means axis-0 mean; `function-flow` illustrates sum; broadcasting covers a row vector plus matrix. Add a specialized renderer and validator for a different operation instead of relabeling an incorrect diagram. References retain their specific nested-list model.

`data-flow` stages use `{label, focus: nodeIndex}` instead of a phase. It supports any number of steps independently of the nodes. Existing `table` panels support locally rendered labeled rows and columns. Future table transformations, tensor axes, attention matrices or computation graphs should extend this registry; they do not need a new page, controller, storage schema or mastery model.

The Python Foundations Units 01–06 use the existing `mechanism` SVG map family. Their authored diagrams show lesson-specific relationships such as input → conversion → result, list → index → selected item, and variable names → shared object. Selecting any worked-example line highlights the related node and updates its values. `scripts/python-foundations-visuals.mjs` is the shared authoring source; each unit generator applies it when rebuilding experience JSON.

## Authoring and validation

For the current foundation batch, edit `scripts/upgrade-visuals.mjs`, then run it with Node. `scripts/author-foundation.mjs` also applies this source, so regenerating lessons preserves the visual upgrade. For future lessons, author the same validated JSON directly. Keep the input values identical to the code and put computed phases only after the corresponding operation. Body-line previews in a function must be marked as previews: defining a function does not execute its body.

Add any new type to the renderer registry, validator and accepted phase map. Use escaped text only, semantic tables or an accessible SVG, and meaningful labels in addition to color. No raw HTML from content. Use locally served assets only. If a new module is introduced, add it to the server's static allowlist.

Run:

```text
npm test
npm run validate
npm run test:visuals
npm run test:migration
```

Browser tests accept `PLAYWRIGHT_MODULE` and `CHROME_PATH` when using a bundled runtime. They use temporary databases, not the learner's database. Visual tests exercise every code line with the keyboard, persist notes and selection, switch modes, and check page/cell overflow at 390, 768, 1000, 1200, 1440 and 1800 pixels. External requests are blocked. Screenshots and a machine-readable report are saved in `docs/visual-maps/`.

The broader migration suite executes all 81 authored Python programs, checks exact outputs, tests hint and mastery behavior, and verifies persistence after server restart. Manual screenshot review complements tests; it does not replace learner usability studies.
