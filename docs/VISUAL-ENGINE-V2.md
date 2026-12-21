# Visual teaching engine v2

The existing Python/NumPy operation renderers and executable Pandas snapshots remain intact. They already synchronize with selected code lines, describe shape/mutation/returned objects and provide table semantics. Rebuilding them would lose useful teaching behavior.

The additional `concept-scene` contract provides reusable typed nodes and relationships for future domains. Primitive kinds cover objects/references/scope, arrays/axes/copy/view, tables/masks/joins, datasets/features/models/loss, tensors/layers/gradients and tokens/embeddings/query/key/value/attention/context. These are rendering primitives, not authored lessons or claims that future curriculum exists.

Each frame has a mandatory textual description, nodes with stable IDs/kind/label/value and optional shape, labeled edges, and explicit focused node IDs. Frames align one-to-one with worked code lines. The validator rejects unknown kinds, dangling relationships, invalid shapes and missing descriptions. Focus is labeled in text, not color alone. Every relationship is readable as source → operation → target. No animation or external dependency is needed.

The renderer does not invent numeric results or infer what code does. Authors must supply meaningful state and verify it against executable examples; use the existing specialized numeric/table renderers when they teach the concept better. Future primitives can be added centrally with validation and tests. `tests/concept-scenes.test.mjs` checks synchronization, missing-output states, future-domain reuse, invalid contracts and escaping; existing visual tests cover all current lessons.

## Authoring a scene

Place a `type: "concept-scene"` object in `worked.visual` (or an existing extension visual). Supply `title`, `caption`, and one `frames` entry per worked code line. Each frame has this shape:

```json
{
  "description": "The variable refers to one mutable list.",
  "nodes": [
    {"id": "name", "kind": "binding", "label": "a", "value": "variable name"},
    {"id": "value", "kind": "mutable-value", "label": "List", "value": "[1, 2]"}
  ],
  "edges": [{"from": "name", "to": "value", "label": "refers to"}],
  "focus": ["value"]
}
```

Node kinds are listed centrally in `public/concept-scenes.mjs`; an optional `shape` is an array of non-negative integer dimensions (at most eight). IDs must be unique within each frame; edges and focus must refer to existing IDs. Do not put future computed output in an earlier frame. Existing worked-line controls select these frames automatically, and the selected line uses the existing local lesson preferences. Viewing a frame creates no mastery evidence.

Run `npm test` and `npm run validate`. The dedicated `node tests/concept-scenes-browser.mjs` verifies the shared lesson integration using a temporary, test-only example. It covers keyboard line selection, readable relationships, both themes, mobile reflow, notes/frame persistence and unchanged evidence. See [Phase 7 handoff](PHASE-7-HANDOFF.md) for the completed verification and scope boundaries.
