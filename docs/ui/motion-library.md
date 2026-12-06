# Nexora Motion — the animation library

`client/src/motion/` is the one library every new animation on the site is
built with. You write what happens to the data; the library draws it in the
site's solid look (light and dark), places everything for the screen width,
routes every arrow, and animates every change. You never position a box,
draw an arrow or time a movement by hand.

Try it: `npm run client:dev`, then open `/motion-lab` (every lesson), or
`/motion-lab?l=round-robin&step=5&theme=light` (one lesson, one step, one mode).

## How a lesson is written

```ts
import { motion } from '@/motion/record'

const m = motion({ id: 'list-insert', eyebrow: 'Linked list', title: 'Insert after a node',
  code: { lang: 'C', lines: ['node->next = prev->next;', 'prev->next = node;'] } })
const L = m.list('L', [12, 24, 36])          // three records, head points at the first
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
pictures the library works out the movement in three beats:

1. **Detach**: references that change pull back into the field that held
   them; freed blocks fade.
2. **Move**: blocks glide to their new places (values trading places in a row
   arc one over, one under); pointer tags glide; a state machine's token
   travels along the transition.
3. **Attach**: new blocks settle in, new references grow from their field to
   the target, changed values cross-fade and glow once, signals flow down
   their wires, K-map groups fade in.

Beats with nothing to do are skipped.

## Structures

| Call | Draws | Verbs |
|---|---|---|
| `m.list(id, values, { captions?, head? })` | linked records (data + next) | `create`, `setNext`, `next`, `at`, `setHead`, `tidy`, `free`, `setValue` |
| `m.array(id, values, { index?, vertical? })` | cells in a row (or a memory column) | `at`, `get`, `set`, `swap`, `move`, `mark`, `values` |
| `m.tree(id)` | rooted tree (binary sides kept) | `node`, `setRoot`, `attach`, `bst`, `remove`, `kids`, `left`, `right` |
| `m.graph(id, nodes, edges, { directed? })` | graph / state machine | `edge`, `markEdge`, `adj`, `setLabel`, `accept`, `startAt` |
| `m.stack(id, values)` | open tray, bottom up | `push`, `pop`, `top`, `size` |
| `m.queue(id, values)` | row, front on the left | `enqueue`, `dequeue`, `front`, `size` |
| `m.hash(id, buckets)` | bucket column with chains | `insert`, `chain`, `bucket` |
| `m.table(id, columns, rows)` | relation / process table | `add`, `remove`, `get`, `set`, `mark`, `order`, `row` |
| `m.grid(id, values, { rowHeads?, colHeads? })` | K-map, DP table, matrix | `get`, `set`, `mark`, `corner`, `region`, `arrow` |
| `m.timeline(id, { lanes? })` | Gantt chart | `bar`, `extend`, `clock` |
| `m.circuit(id)` | logic circuit | `input`, `output`, `gate`, `wire`, `set`, `evaluate` |

Shared verbs on `m`: `mark(ids, tone)`, `calm()`, `point(name, blockId, tone)`,
`unpoint(name)`, `set({ var: value })` (the variables row), `link(...)`.

**Tones mean state, never decoration**: `active` (changing now, the accent),
`focus` (being looked at), `done` (finished/correct), `warn`, `error`,
`muted` (ruled out).

## Inputs

Wrap a lesson in a `LessonMaker` with `inputs` and a `make(inputs)` function;
the player shows the fields and rebuilds the lesson on **Run**. Throw an
`Error` with a plain sentence for bad input (`parseNumbers` helps).

## Quality rules (checked by `tests/nexora-motion.test.js`)

Every frame of every lesson, at 880 px and at a 330 px phone width:
- no two blocks overlap;
- no arrow passes through a block it does not connect;
- every arrow's tip lands on its target's edge;
- a change at t = 1 is exactly the next picture; at t = 0 nothing jumps.

Add your lesson to `LESSONS` (`lessons.ts`) and the test covers it.

## Look

`motion.css`: blocks are filled surfaces lit from above (1px rim, faint ring,
one soft shadow) on a stage one step darker than the panel, using only the
site's tokens, so light and dark both follow the theme. Arrows are 2px with
solid darts, a halo in the stage colour where they cross, and rounded
corners; references start from a dot in the field that holds them; `NULL` is
written out. Text is measured and fitted (shrinks to 12px, then trims with an
ellipsis and a tooltip). Reduced motion makes every change instant.
