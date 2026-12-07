# Nexora Motion — the one animation library

Every animation on NexoraGuru is drawn by `client/src/motion/`. You describe
what happens to the data; the library places it for the screen width, routes
every arrow, draws it in the site's solid look (light and dark), and animates
each change. Nobody positions a box, draws an arrow or times a movement by
hand, and no page keeps its own drawing code.

- Gallery (dev only): `npm run client:dev`, then `/motion-lab`.
  - `?l=round-robin&step=5&theme=light`: one library lesson, one step, one mode.
  - `?topic=linked-lists&algo=ll-reverse`: a DSA lesson animation in its real player.
  - `?gate=cse-2007-cs-75`: a GATE solution. `?viz=dl/arithmetic-shift`: a notes figure.
    These two read files outside the client folder; screenshot scripts serve them
    to the page at `/lab-gate/<paper>.json` and `/lab-viz/<subject>/<name>.json`.
- Tests: `tests/nexora-motion*.test.js` (see [Quality](#quality-what-the-tests-check)).

## The four ways an animation reaches the screen

| Content | Written as | Drawn by |
|---|---|---|
| New lessons, any subject | the recorder (`motion/record.ts`) | `MotionPlayer` or `MotionStage` |
| DSA lessons, Solve dry run, Mirror Run | an algorithm that records trace frames (`learn/engine`) | `FramePlayer` → `MotionStage` through `motion/adapt/trace.ts` |
| GATE solutions | scene frames in `src/gate/solutions/<paper>.json` | `SceneCanvas` → `MotionStage` through `motion/adapt/gate.ts` (equations and code stay text) |
| GATE notes figures | hand-placed scenes in `content/gate-notes/<subject>/viz/*.json` | `viz/VizScene.tsx`, drawn with the library's faces, wires and darts |

**Write new animations with the recorder.** The other three are formats that
already hold hundreds of animations; they are converted, not hand-drawn.

## Writing a lesson with the recorder

```ts
import { motion } from '@/motion/record'

const m = motion({ id: 'list-insert', eyebrow: 'Linked list', title: 'Insert after a node',
  code: { lang: 'C', lines: ['node->next = prev->next;', 'prev->next = node;'] } })
const L = m.list('L', [12, 24, 36])          // three records; `head` points at the first
m.step('The chain', 'Each next field stores the following record.')
const n = L.create(18)                        // floats under the row: nothing points to it yet
m.point('node', n, 'active')
m.step('Allocate', 'A new record; next is NULL.')
L.setNext(n, L.at(1))
m.step('Copy the successor first', '…', { line: 1 })
L.setNext(L.at(0), n)
m.step('Redirect the predecessor', '…', { line: 2 })
L.tidy()                                      // slide the row into chain order
m.step('Linked in', '…', { result: 'O(1) once prev is found' })
export default m.done()
```

Every `m.step(title, text, { line, result })` takes a picture. Between two
pictures the library plays three beats, skipping any with nothing to do:

1. **Detach**: references that change pull back into their field; removed blocks fade.
2. **Move**: blocks glide to new places (values swapping in a row arc one over,
   one under); tags glide; a state machine's token travels the transition.
3. **Attach**: new blocks settle in, new arrows grow from their field, changed
   values cross-fade and glow once, signals flow down wires, groups and new
   labels fade in.

To show it: `<MotionPlayer lesson={lesson} />` (with controls, code and text), or
`<MotionStage frames={lesson.frames} index={i} label="…" />` inside your own player.
Give a lesson **inputs** by exporting a `LessonMaker` (`inputs` plus `make(inputs)`);
throw an `Error` with a plain sentence for bad input (`parseNumbers` helps).
Add the maker to `LESSONS` in `motion/lessons.ts` and the tests cover it.

## Structures

| Call | Draws | Verbs |
|---|---|---|
| `m.list(id, values, { captions?, head? })` | linked records (data + next) | `create`, `setNext`, `next`, `at`, `setHead`, `tidy`, `free`, `setValue` |
| `m.array(id, values, { index?, vertical? })` | cells in a row (or a memory column) | `at`, `get`, `set`, `swap`, `move`, `mark`, `values` |
| `m.tree(id)` | rooted tree; edges come from the children | `node`, `setRoot`, `attach`, `bst`, `remove`, `kids`, `left`, `right` |
| `m.graph(id, nodes, edges, { directed? })` | graph or state machine | `edge`, `markEdge`, `adj`, `setLabel`, `accept`, `startAt` |
| `m.stack(id, values)` / `m.queue(id, values)` | open tray / row with a front | `push`, `pop`, `top` / `enqueue`, `dequeue`, `front` |
| `m.hash(id, buckets)` | bucket column with chains | `insert`, `chain`, `bucket` |
| `m.table(id, columns, rows)` | relation, process table, page table | `add`, `remove`, `get`, `set`, `mark`, `order`, `row` |
| `m.grid(id, values, { rowHeads?, colHeads? })` | K-map, DP table, matrix | `get`, `set`, `mark`, `corner`, `region`, `arrow` |
| `m.timeline(id, { lanes? })` | Gantt chart | `bar`, `extend`, `clock` |
| `m.circuit(id)` | logic circuit, wired pin to pin | `input`, `output`, `gate`, `wire`, `set`, `evaluate` |

Shared verbs on `m`: `mark(ids, tone)`, `calm()`, `point(name, blockId, tone)`,
`unpoint(name)`, `set({ var: value })` (the variables row), `link(...)`.

The frame model (`motion/model.ts`) also has structures the adapters use, which
you can build directly in a frame: `axis` (a number line with points and
intervals), `venn` (two or three sets, shaded regions), `sequence` (lifelines and
messages), `note` (an operator between structures, such as × or =), forests
(`roots`), array `ranges`, bars (`level`) and dense cells, B-tree nodes (shape
`keys`), dashed links and timeline `ticks`.

**Tones mean state, never decoration**: `active` (changing now, the accent),
`focus` (being looked at), `done` (finished or correct), `warn`, `error`,
`muted` (ruled out). `cat1`–`cat3` only tell groups apart (K-map groups, sets).

## Adding a new subject (ML, DL, anything)

Most subjects need no new code: find the structure that *is* the idea.

| Idea | Use |
|---|---|
| A neural network's layers | `m.graph` with nodes placed in columns (`[layer, row]`); mark the active weights with `markEdge` |
| An attention or confusion matrix | `m.grid` with `rowHeads`/`colHeads`; `mark` cells, `region` blocks |
| Gradient descent on a line | an `axis` structure with a point that glides from step to step |
| A decision tree | `m.tree` with edge labels (`edgeStyle`) |
| Batches, queues of jobs | `m.queue`, `m.timeline` |
| A pipeline of stages | `m.grid` (rows = items, columns = time) or `m.timeline` with lanes |

Write the lesson in `client/src/motion/lessons-<subject>.ts`, export its makers,
add them to `LESSONS`, open `/motion-lab?l=<id>` in light, dark and at phone
width, and run the tests.

## Extending the library (a picture nothing fits)

Add it once, in the library, never in a page:

1. **Model** (`model.ts`): the new `StructureKind` and the fields it needs. A
   frame stays plain data with no pixels.
2. **Recorder** (`record.ts`): a `m.<kind>()` call and an API class with verbs
   that change data.
3. **Layout** (`layout.ts`): a builder that places blocks for a given width
   (blocks, trays, marks, zones, rules, lines, shapes) and its entry in `BUILDERS`.
4. **Drawing** (`Stage.tsx`, `motion.css`): only if it needs a new shape or
   decoration. Colours come from site tokens; boxes are solid surfaces.
5. **Movement** (`choreo.ts`): usually nothing. Blocks glide, values cross-fade
   and new decorations fade by id.
6. **A lesson and a test**: add a lesson using it to `LESSONS`. The geometry
   tests then cover it at wide and phone widths.

When a content format gains a new kind (a GATE scene kind, a trace structure),
handle it in its adapter. `tests/nexora-motion-pipeline.test.js` fails until you do.

## Notes figures: rules the drawing follows

Notes figures (`content/gate-notes/<subject>/viz/*.json`) are placed by hand, so
`viz/VizScene.tsx` follows a few rules that authors can rely on:

- **Loops.** A `box` with no label laid over a grid, table, bit row or labelled
  box is a loop around them (a K-map group, a field bracket): it is drawn
  see-through, so what it surrounds stays readable. On a grid, a loop that runs
  past the map's edge is a wrap-around group: it is cut at the edge and left open.
- **Text that fits.** A label inside a shape (box, node, table cell, Gantt bar)
  wraps at word breaks if there is height, else shrinks (never below the readable
  floor nor 70%), else ends with "…" and keeps the whole text as a tooltip. Free
  text never ends in "…": it wraps (on phones, or wherever the floor has made it
  larger than written) or shrinks. Code listings shrink long lines and clip the
  rest at the panel's edge.
- **Tables** take `colW`, one width per column (also per layout), when columns
  need different widths.
- **The view** is fitted to everything any step draws, measured after labels
  wrap; text that later grows on a phone makes it taller, never wider.
- **Leaving something out of a layout:** use `"only": "wide"` or `"only":
  "narrow"`. Text placed wholly outside the canvas is not drawn either, but
  prefer `only`.
- **Charts** grow each bar from its own base.

Check figures with the gallery (`/motion-lab?viz=<subject>/<name>`) in light,
dark and at 360 px. Keep numbers in figure text tidy: write `0.1`, never the
float noise a script can print (`0.09999999999999998`).

## Quality: what the tests check

- `nexora-motion.test.js`: every library lesson, every frame, at 880 and 330 px:
  - no overlaps;
  - no arrow through a block;
  - tips on edges;
  - t = 1 lands exactly on the next picture, and t = 0 does not jump.
- `nexora-motion-dsa.test.js`: every DSA lesson animation (167 algorithms) through the trace adapter.
- `nexora-motion-gate.test.js`: every GATE solution with a picture (900+) through the gate adapter.
- `nexora-motion-pipeline.test.js`:
  - every trace, scene and notes kind has a drawing;
  - retired renderers stay retired.

Before pushing UI changes to animations, also look at a few in `/motion-lab` in
light, dark and at 360 px.

## Look

`motion.css`:
- **Blocks** are filled surfaces lit from above (a 1px rim, a faint ring, one
  soft shadow) on a stage one step darker than the panel. Only site tokens are
  used, so light and dark both follow the theme. An embedded stage carries its
  own surface, so arrow halos match what is behind them.
- **Arrows** are 2px with solid darts, a halo where they cross, and rounded
  corners. References start from a dot in the field that holds them, and
  `NULL` is written out.
- **Text** is measured and fitted: it shrinks to 12px, then trims with an
  ellipsis and a tooltip.
- **Reduced motion** makes every change instant.
