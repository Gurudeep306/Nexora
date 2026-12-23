# Discrete Mathematics figures

The same shell as Compiler Design (`docs/ui/compiler-figures.md`: read it first; the file format, `controls`, `make`,
`task`, `problems`, autoplay and what the build refuses are all there), with two drawings of its own: **nets** (dots and
lines) and **Venn diagrams**. Code: `client/src/motion/discrete/`.

`content/gate-notes/dm/machines/dm-NN-name.json`, shown with `:::machine{#fig-name spec="dm-NN-name" depth="quick"}`:

```json
{ "kind": "discrete", "view": "graphs/degrees", "title": "Every edge adds two to the sum of degrees",
  "hint": "The number beside a vertex is its degree so far.", "rest": "last",
  "data": { "tries": ["ab bc ca cd", "ab bc cd de ea"] } }
```

Look at it while you write: `npm run client:dev`, then `/viz-lab?machine=dm/dm-11-degrees` (comma for more than one;
restart the dev server if a new file does not show).

## The files

| File in `discrete/views/` | Chapter | File | Chapter |
|---|---|---|---|
| `logic.ts` | 1 | `inclusion.ts` | 9 |
| `predicates.ts` | 2 | `recurrences.ts` | 10 |
| `sets.ts` | 3 | `graphs.ts` | 11 |
| `relations.ts` | 4 | `connectivity.ts` | 12 |
| `functions.ts` | 5 | `planar.ts` | 13 |
| `posets.ts` | 6 | `colouring.ts` | 14 |
| `groups.ts` | 7 | `revision.ts` | 15 |
| `counting.ts` | 8 | | |

Only the part that owns the chapter edits its file. Past about 400 lines, move work to `discrete/<chapter>/`. Examples to
copy: `sets/shade` (Venn), `graphs/degrees` (a net the reader types), `posets/hasse` (levels, edges taken away),
`colouring/paint` (a task the reader taps).

## Which drawing for what

| To show | Use |
|---|---|
| A graph, a tree, a Hasse diagram, the arrows of a function or relation, a group round a circle, a matching | `Net` |
| Two or three sets, inclusion and exclusion | `Venn` |
| A truth table, a Cayley table, an adjacency matrix, a relation's matrix, Pascal's triangle, a grid of cases | `m.table`, `m.grid` |
| Boxes and choices, stars and bars, strings being built | `m.array`, `m.list` |
| A recursion tree, a tree of choices, a formula's tree | `m.tree` (`parseTree` in `compiler/draw.ts`) or `Net` with `levels` |
| A derivation line by line, a proof with its reasons | `m.listing` |

`m.graph` and `m.venn` of the library are too wide for a phone from 8 vertices or 3 sets on; use `Net` and `Venn`.

## Net

```ts
const m = motion({ id, eyebrow, title })
const g = new Net(m, circle(['a', 'b', 'c']), [['a', 'b'], ['b', 'c', '7']], { directed: true })
g.step('Three vertices', 'Two edges join them.')
g.mark('b', 'now').markEdge('a', 'b', 'on').tag('b', 2)
g.step('b has degree 2', 'Two edges end at it.')
return g.done()          // not m.done()
```

Take every step with `g.step`. What `m` holds as well (`m.table`, `m.queue`) is drawn under the net and changes with the same
steps: a matrix beside its graph, the queue of a search.

- **Change it:** `join`, `cut`, `add`, `remove`, `move` (dots glide, edges follow), `label`, `tag` (a few characters outside
  the dot), `g.ring = 'b'` (a ring that glides to the next dot: a walk, a pointer).
- **Tones** (`mark`, `markEdge`, `calm`): `now` this step's one thing; `seen` looked at; `on` chosen (tree, matching, cover);
  `ok` and `bad` a verdict only; `gone` out of play.
- **Classes** (`colour(id, 1…6)`, `g.edge(a, b).colour`, `groups`, `faces`): only when the class itself is taught (a
  colouring, components, cosets, faces). Always show the class in a tag, a label or the step's words too; never by colour alone.
- **`groups`** draws a soft surface round dots that belong together; keep the members of one group next to each other.
  **`faces`** shades the area between corners given in order.
- **Edges** are straight. Two between the same dots bend by themselves; a loop stands outside. `bend: 0.2` bends one,
  `labelAt: 0.3` moves a label off a crossing.
- **Places** (`discrete/graph.ts`): `circle`, `wheel`, `columns`, `row`, `lattice`, `petersen`, `cube`, `levels` (orders and
  trees, from their covers). Or give `[x, y]` for each dot, y downwards; the whole run is fitted to the stage. Copy a past
  question's drawing as it is printed. `crossings(picture)` in `net/layout.ts` proves a drawing plane.
- **The reader's own graph:** `readGraph('ab bc ca')`, with `loops`, `multi`, `directed`, `most`. It answers bad input with
  a sentence. `degree`, `neighbours`, `components`, `complement` are there; an algorithm of one chapter lives in that
  chapter's folder, and a test compares it with `graphlib.py`.

A node's text of three or more characters becomes a pill. About five dots of one or two characters fit side by side on a phone.

## Venn

```ts
const v = new Venn(m, { A: 'Chess', B: 'Cards', C: 'Carrom' })
v.text('AB', '5').shade('AB', 'now')
v.step('Five play both', 'They were counted twice.')
return v.done()
```

Regions are named by the sets they are in: `A`, `AB`, `ABC`, and `-` for outside all. `v.where((has) => has.A && !has.B)`
gives the regions of a condition. Tones: `now`, `on`, `ok`, `bad`. Set names have at most 15 characters, a region two short
lines. For four sets use a table of the 16 regions.

`setexpr.ts` reads what the reader types: `(A ∪ B) − C'`, also `|`, `&`, `-`, `^`.

## A task the reader taps

Give the task `tap: { key, picture: g.picture(), pick: 'nodes' | 'edges', colours? }`, and leave `gaps: []` or add gaps.
With `colours: 3` a tap goes to the next class; without it a tap chooses or drops. The answer is a sorted text:
`a=1,b=2` with classes, `a>b,c>d` for edges (`g.edgeId(a, b)`), `a,c` for dots. Read it with `tapped(given[key])`. It works
with the keyboard. **Accept every right answer**, not only the stored one, and answer a wrong one with `show`: the edge
that breaks it, marked `bad`.

## What the build refuses here

On top of the list in `compiler-figures.md`: two dots on one place, an edge through a dot that is not its end, a word that
touches another word or a dot, a region that does not exist, a board wider than a phone, a board that accepts nothing tapped.
`tests/discrete-figures.test.js` runs every figure on everything it offers.
