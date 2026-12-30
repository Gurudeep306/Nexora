# Graph theory: figures to work in

The live figures of Discrete Mathematics, chapter 8. The reader joins vertices, cuts a graph apart, lays one graph onto another, walks the bridges of Königsberg, pulls
crossings away, colours, pairs. Nothing is recorded and no verdict is typed. Code: `client/src/motion/graphs/`. The plan of the course:
[`docs/gate/dm/LIVE.md`](../gate/dm/LIVE.md). The chapters before: [`logic-figures.md`](logic-figures.md), [`sets-figures.md`](sets-figures.md), [`group-figures.md`](group-figures.md).

**Look first:** `npm run client:dev`, then `/viz-lab?machine=dm/dm-08-degrees`, `/viz-lab?machine=dm/dm-08-plane` and `/viz-lab?machine=dm/dm-08-solid`. A **new** figure file
shows up only after the dev server is started again.

## Files

A file lies in `content/gate-notes/dm/machines/dm-08-name.json` and is shown with `:::machine{#fig-name spec="dm-08-name" depth="quick"}`:

`{ "kind": "graph", "view": "…", "title": "…", "hint": "…", "items": [{ "name": "…", … }] }`

| `view` | Each item holds | The reader |
|---|---|---|
| `degrees` | a graph; `task` with `want` (`odd`, `distinct`, `regular`) and `answer`, or `"never"` with `why` | joins and cuts, and sees every edge counted at both ends |
| `havel` | `d`, 2 to 8 degrees | takes a list of degrees apart step by step, or changes it |
| `matrix` | a graph with at most 6 vertices, `pick` (two vertices), `k` (1 to 4) | taps a number of a power of the matrix and sees its walks |
| `rule` | `rule`, `n`, `from`, `to`, `pick`, `about` (and `k`, `steps`) | changes the size of a graph that is only described, and looks at one vertex or at the pieces |
| `iso` | `first`, `second` (two graphs) | finds partners, or the reason why there are none |
| `complement` | a graph with at most 6 vertices, a `task` | moves edges to the other side; can both sides be the same graph? |
| `cut` | a connected graph | takes out vertices and edges: cut vertices, bridges, smallest cuts |
| `split` | `sizes` of 2 to 4 pieces | moves vertices between the pieces and counts the edges |
| `span` | a connected graph | chooses edges until they form a spanning tree |
| `prufer` | `code` | turns a tree into its code and a code into its tree |
| `walk` | a connected graph, `mode` (`edges` or `vertices`), `start` | walks every edge once, or every vertex once |
| `plane` | a graph; `flat` (places without a crossing) if it is planar; `cut` | drags vertices until no two edges cross, and taps the faces |
| `solid` | `body` (a regular body) | turns a body in live 3D, opens its top side and lays it flat |
| `colour` | a graph; `of: "edges"` | colours by taps, greedily, with fewest colours, and asks for the reason |
| `match` | a graph, `start` (numbers of edges) | pairs, finds a path that helps, sees the smallest cover |
| `set` | a graph | chooses vertices: independent, and do the others cover all edges? |

A graph is written as `"names": "A B C"`, `"edges": "AB BC"` and, if the vertices shall not stand on a ring, `"at"` with their places. The check of the notes build refuses vertices
that stand on each other and edges that run through a vertex.

## How it is built

- **Rules** (`rules/`, plain TypeScript): `net.ts` (degrees, walks, partners, pieces, cuts), `trees.ts`, `tour.ts` (Euler and Hamilton), `plane.ts` (crossings, planarity, faces),
  `body.ts`, `paint.ts` (colours, matchings, covers, sets).
- **The second engine** is `content/gate-notes/_checks/dm/_graphs_vectors.py` with `graphlib.py`. `tests/graph-figures.test.js` compares the two on every file and on random graphs.
- **The drawing** of every graph is `Net.tsx`: tapping, dragging, arrow keys, double edges, tags on edges, marks beside vertices.
- **The shell** is `chip/shell.tsx`, the desk and the pickers are `logic/kit.tsx`. Class names start with `gr-`. Yellow is what the sentence talks about, red is what breaks, green is what holds.
- **The body** (`live/Body3D.tsx`) stands on the live 3D base ([live-3d.md](live-3d.md)).
- The recorded scenes of the chapter are written by `_checks/dm/_viz_ch8_l0N.py` with the helper `netdraw.py`. A `line` in a scene has no `width`; use its tone.
