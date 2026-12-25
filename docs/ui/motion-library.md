# Nexora Motion — the one animation library

Every animation on NexoraGuru is drawn by `client/src/motion/`. You describe
what happens to the data; the library places it for the screen width, routes
every arrow, draws it in the site's solid look (light and dark), and animates
each change. Nobody positions a box, draws an arrow or times a movement by
hand, and no page keeps its own drawing code.

**Type inside figures (Nexora Ink, D8 as 03 §G1 reads it):** program tokens
(values, indices, variable and pointer names, addresses) are data from code,
so they are set in JetBrains Mono; every name or label written for people
(box titles, captions, edge labels, step sentences, counters) is Inter.

- Gallery: `npm run client:dev`, then `/motion-lab` (off the live site, `client/src/config/labs.ts`).
  - `?l=round-robin&step=5&theme=light`: one library lesson, one step, one mode.
  - `?topic=linked-lists&algo=ll-reverse`: a DSA lesson animation in its real player.
  - `?gate=cse-2007-cs-75`: a GATE solution. `?viz=dl/arithmetic-shift`: a notes figure.
    These two read files outside the client folder; screenshot scripts serve them
    to the page at `/lab-gate/<paper>.json` and `/lab-viz/<subject>/<name>.json`.
- Tests: `tests/nexora-motion*.test.js` (see [Quality](#quality-what-the-tests-check)).

## The Ink figure grammar (behind the `ui_ink` switch)

Nexora Ink (docs/redesign/03 §G, D29, research/12) restyles the library
itself, so every figure on the site changes at once when the switch is on;
with it off, the solid look below draws and moves exactly as before.

- **Tokens** (`motion.css`, under `:root[data-ui='ink']`): one ink at five
  strengths (`--fig-ink` 92%, `--fig-line` 70%, `--fig-quiet` 45%,
  `--fig-faint` 20%, `--fig-wash` 7% of `--text` on `--bg`), `--fig-accent`
  (`--link`, one element per frame), `--fig-error`, `--fig-index` for small
  text (`--text-3`; quiet and faint are never text). Strokes 1.25px (1.5 on
  touch), 2px emphasis, 1px guides; radius 2 for data cells, 4 for named
  boxes (`R_CELL`, `R_BOX` in `grammar.ts`). No shadows, rims or glows.
- **States** (`grammar.ts`): write `current`, `compared`, `visited`, `named`,
  `done`, `ghost`, `warn`, `error`, `group1`–`group3`; the old tone names
  stay as aliases. Per frame at most one current, two compared, one named
  and one error or warn. `tests/nexora-motion-grammar.test.js` holds every
  run to a ratchet (`tests/fixtures/motion-state-limits.json`): a new run must
  keep the limits, an old one may only improve. After fixing a lesson, run
  `node scripts/motion/state-limits.cjs --write-baseline`.
- **Motion** (`choreo.ts` with `{ ink: true }`, `bezier.ts`): Carbon's
  curves, no glow or scale; leaving fades in place in 180 ms, entering fades
  in 240 ms with a 4px rise, values cross-fade in 180 ms; a pointer slide
  takes 320 ms + 70 ms a cell (at most 600), a swap one 1 s stage, each stage
  at most 1 s. Paused or off-screen figures cut to the end.
- **The Figure shell** (`Figure.tsx`, `Scrubber.tsx`, `CodePanel.tsx`,
  `figure.css`): no card; the drawing on page paper, a hairline, the caption
  "Fig. n.m", the controls with a tick scrubber (an ARIA slider), and the step
  sentence underneath. `MotionPlayer` renders it under Ink. The reader will
  number figures through `FigureNumberContext` (`figureNumber.ts`).
- **Gallery**: `/motion-lab` under Ink shows the grammar sheet, every
  structure kind (`gallery.ts` adds the kinds the lessons do not draw) and a
  contact sheet of every step.

Finite automata have their own drawing inside the library: `client/src/motion/automata/`, guide
[`automata.md`](automata.md). It uses the same `Figure` shell through its `draw` prop. Strings and languages (cutting,
joining, powers) are drawn the same way by `client/src/motion/strings/`, guide [`strings-figures.md`](strings-figures.md).
Stack machines are drawn the same way by `client/src/motion/pushdown/`, guide [`pushdown.md`](pushdown.md).
Turing machines, language classes and grammars at their gates live in `client/src/motion/turing/`: [`turing.md`](turing.md).
The undecidability boards work the same way: `client/src/motion/decide/`, guide [`decide.md`](decide.md).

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

A step that fills a table at once stays light on a phone (VISUALS.md §6.5):
when more than `BULK_BLOCKS` (8) blocks arrive in one step, they arrive a row
at a time, top to bottom, over the attach beat (`enterDelays`,
`ENTER_SPREAD`). Each box costs the browser a layout when it first appears.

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
| `m.grid(id, values, { rowHeads?, colHeads? })` | K-map, DP table, matrix, a picture's pixels | `get`, `set`, `mark`, `corner`, `region`, `arrow`, `paint` (a pixel's own colour, `#rrggbb`, drawn inside the cell with its value readable on it: the one colour that is data, not state) |
| `m.timeline(id, { lanes? })` | Gantt chart | `bar`, `extend`, `clock` |
| `m.circuit(id)` | logic circuit, wired pin to pin | `input`, `output`, `gate`, `wire`, `set`, `evaluate` |
| `m.filemap(id, layers)` | a project's files in layer bands (the engineering Project map) | `file`, `imports`, `hop`, `rest` |
| `m.system(id)` | machines on a grid, drawn with their insides and state (`parts.tsx`), joined by links | `part`, `load`, `connect`, `flow`, `traffic` (dots moving along a link, denser for a higher rate; still under reduced motion) |
| `m.classes(id)` | a code design: class cards (kind line, name, fields, a rule, methods; rows wrap, never cut) on a grid of cells (`at: [col, row]`, columns and rows sized for the widest and tallest card over the run), and object cards with live field values | `card`, `row` (light one field or method row), `rest`, `relate` (UML ends: `extends` and `implements` a hollow triangle, `implements` and `uses` dashed, `has` a hollow diamond at the owner), `instance` (an object to its class, dashed), `call` (an arrow between object cards), `tone` |
| `m.flow(id, edges)` | a flow graph of basic blocks: cards in rows, arrows at right angles in lanes of their own (`flow.ts`); one column where the columns do not fit. `edges` names every arrow of the run, so nothing moves when one appears | `block`, `edge`, `markEdge`, `line` (one line of a block), `sets` (words over the name and under the lines), `rest` |
| `m.space(id, places, { tp, shared?, unit?, scale? })` | the space-time picture: distance across, time down, both to scale ([guide](space-and-ring.md)) | `send`, `clock`, `heard`, `stop`, `span`, `moment`, `dot`, `state`, `tone`, `clear` |
| `m.ring(id, stations, { bits? })` | stations round one cable, frames as arcs ([guide](space-and-ring.md)) | `arc`, `at`, `station`, `centre`, `remove` |
| `m.listing(id, lines)` | a program, one box per line, cut into named groups and rewritten line by line | `at`, `text`, `set`, `add`, `remove`, `beside` (a few words next to a line), `cut` |

Shared verbs on `m`: `mark(ids, tone)`, `calm()`, `point(name, blockId, tone)`,
`unpoint(name)`, `set({ var: value })` (the variables row), `link(...)`.

The frame model (`motion/model.ts`) also has structures the adapters use, which
you can build directly in a frame: `axis` (a number line with points and
intervals), `venn` (two or three sets, shaded regions), `sequence` (lifelines and
messages), `note` (an operator between structures, such as × or =), forests
(`roots`), array `ranges`, bars (`level`) and dense cells, B-tree nodes (shape
`keys`), dashed links and timeline `ticks`.

**Program text** (opt in, on the structure `m.array` returns, as `a.s`): `tape: true` draws characters side by side
without frames, wrapping like text, and each of its `ranges` as one solid piece (a token); `listing: true` puts lines of
code under each other, with `ranges` as lit lines. Give their blocks `group` `'char'` or `'line'`. `snug: true` on a table
keeps no room for row pointers, so three columns fit a phone. Helpers: `compiler/lexer/stage.ts` (`tape`, `box`, `listing`, `sheet`).

**Tones mean state, never decoration**: `active` (changing now, the accent),
`focus` (being looked at), `done` (finished or correct), `warn`, `error`,
`muted` (ruled out). `cat1`–`cat3` only tell groups apart (K-map groups, sets).

## Text: fit or wrap

A structure's `textMode` decides what happens to a value too long for its box:

- `fit` (the default, every existing figure): shrink to 12 px, then trim with
  an ellipsis and keep the whole text as a tooltip.
- `wrap`: break into lines at word boundaries (`Intl.Segmenter`; a word
  longer than a line breaks between characters) and grow the box by whole
  lines, so a label is never cut. Use it for teaching labels and anything
  that will be translated. Every block of that kind keeps the height the
  longest value in the run needs (`Metrics.lines`).
  A structure's `wrapMax` sets the longest line (px, default 196): a wide
  table that must fit a phone takes more lines instead (the Bytes view
  puts one byte's bits to a line).

`wrapLines(text, size, max)` and `lineHeight(size)` (layout.ts) are the same
functions the stage draws with, so a test can check exactly what a learner
sees. `measureFrames(frames, { wrap: true })` turns wrap on for a whole run
(tests), except for structures that set `textMode: 'fit'`.

**Pseudo-language** (`motion/pseudo.ts`): `pseudoFrames(frames)` redraws any
animation with every word 40% longer and accented, the way translations run
long; numbers, ids and table row and column names stay as they are. The
tests draw every animation this way in wrap mode.

## Every frame of a run is laid out first (foresight)

`MotionStage` lays a run out with `layoutRun(frames, metrics, width,
{ foresight: true })`: `planSlots` reads every frame first and gives each
structure one place for the whole run, as large as it ever gets, so nothing
moves when something new appears or grows. Structures that are never on the
stage together (one picture replacing another) share a place. Inside a
structure the same rule holds: wrapped array rows, grid and timeline heading
columns, tree level spacing and grid gaps keep what the run needs anywhere.
Use `layoutFrame` alone only for a single picture.

A frame with `snug: true` (`trace(body, { snug: true })` in a lesson) is laid out with tight spacing: smaller boxes and
gaps, and room for pointer tags and captions only where the run has any. Use it when a picture with several parts is scaled
down on a phone and its text falls under 11 px. Runs without it are laid out as before.

## Between the pictures

The choreography keeps every box clear while it moves (VISUALS.md §1, change
in stages):

- **Values trading places along a row** (arrays, queues, lists) lift out of
  it, slide, then settle: rightward ones over, leftward ones under, by half a
  box past a neighbour and a whole box past more. Values moving the same way
  share one lane (`rowLanes`). A row that reorders reserves that room in
  every frame (`Metrics.reach`). A row moved as a whole glides flat.
- **Other moves that would collide** (a wrapped list re-slotting on a phone)
  are planned (`movePlan`): paths bow aside, or blocks go one after another,
  in the first plan that keeps every box clear and on the stage; when none
  exists they cross-fade to their new places, as reduced motion does.

## Labels and arrows

- **Arrow labels** try places along their line, then beside it, then a fine
  scan within 40 px of it, until no other label, box or arrow is under them;
  labels still in conflict look again once the others have settled. Crossing
  arrows with the same words share one label (`also`).
- **Pointer tags** of neighbouring blocks push apart; each caret still points
  at its own block (`DrawTag.at`).
- **Graph arrows** route by least cost: never through a state when the room
  kept for a self-loop will do; a two-way pair keeps to its own side unless
  only the other is clear. Fixed-position graphs spread just enough that no
  two nodes touch.
- Grids whose arrows carry labels leave a gap as wide as the widest label.
- **Names kept clear**: a mark with `clear` (a file map's band name) is an
  obstacle for every connector (`FrameLayout.clear`, passed to `routeWires`);
  curved links pay for crossing one, and the rest check fails if a line still
  runs over it.
- Hit tests are exact (Liang–Barsky clipping, `segmentHits`), not sampled.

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
- `nexora-motion-midframes.test.js`: every transition of every library, DSA
  and GATE animation at t = 0.25, 0.5 and 0.75, at 760 and 330 px: no moving
  box through another box, no arrow through a box, nothing leaves the stage.
- `nexora-motion-stability.test.js`: over each run, landmarks (trays,
  titles) never move and a box moves only when its own structure changed;
  every frame at rest has no overlap, no arrow through a box, and no label on
  a label, a box or an arrow.
- `nexora-motion-wrap.test.js`: wrap mode keeps every word and grows the box;
  every animation in wrap mode and the pseudo-language passes the same checks.

The checks themselves live in `tests/helpers/motion-check.js` (`midframes`,
`stability`, `rest`, `labels`, `loadRuns`), for any new test to reuse.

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
  ellipsis and a tooltip; in wrap mode it breaks into whole lines instead.
- **Cards** (shape `card`, the `classes` kind): a class card has its kind
  line (`«interface»`, `object`), its name, then its fields and methods under
  a thin rule, in mono; a row lit by `row(…, { tone })` gets a quiet fill in
  its tone. A card's width is its widest line within 132–300 px, rounded up so
  the widest line never wraps by a fraction.
- **UML ends** (`Link.ends`): a hollow triangle at the head for extends and
  implements, a hollow diamond at the tail for has; filled with the stage, so
  the line never shows through.
- `MotionStage minWidth`: a wide picture on a phone is drawn at least this
  wide, so its text stays readable, and scrolls inside its own box.
- **Reduced motion** makes every change instant.
