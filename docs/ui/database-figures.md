# Database figures

The figures of the Databases course: `"kind": "database"`. They stand on the stage of the Computer Networks figures, so **[`network-figures.md`](network-figures.md) holds here too**: figure files, `rest`, `wide`, big scenes with
`acts`, controls, tasks, tones, the rule "same id = same thing". This page has what is different. Code: `client/src/motion/database/`. The bar: `docs/gate/cn/BENCHMARK.md` §2.

**Look first**: `npm run client:dev`, then `/viz-lab?machine=dbms/db-00-example`: one short figure for every panel. The code to copy is `database/views/example.ts`; a chapter's real views are in `views/dependencies.ts`.
(Restart the dev server after adding a figure file: it lists them when it starts.)

## Writing a view

```ts
import { view, type Views } from '../../compiler/view.ts'
import { rail } from '../railway.ts'
import { db } from '../picture.ts'

export const views: Views = {
  waiting: view<{ day: string }>({
    controls: (d) => [{ kind: 'choice', key: 'day', label: 'Day', options: [['15 Jan', '15 January'], ['16 Jan', '16 January']], value: d.day }],
    make: (_, input) => {
      const d = db('Who is on that day?')
      const cols = ['pnr', 'pid', 'day', 'status']
      const all = rail('booking', { cols })
      const keep = rail('booking', { cols, rows: (r) => r.day === input.day })
      d.step('The whole table', 'A selection looks at one row after another.', [{ id: 'x', kind: 'relations', tables: [all] }])
      d.step(`Only ${input.day}`, 'The rows that pass are copied as they are.', [{ id: 'x', kind: 'relations', tables: [all, { ...keep, id: 'result', name: 'result', rows: keep.rows.map((r) => ({ ...r, from: `booking.${r.id}` })) }] }])
      return d.done()
    },
  }),
}
```

Steps, titles and reasons have the limits of the network figures: at most 14 steps, 60 and 260 characters, 3 panels a step.

## Panels

| Kind | Shows | Notes |
|---|---|---|
| `relations` | Tables as a database client shows them: frame, keys, types, grid, numbers at the right edge. Side by side, below each other on a phone | A column's `mark`: `key`, `foreign`. `null` is drawn as a quiet NULL. A new row's `from: 'student.1'` (or two rows, for a join): each cell flies from the column of the same name. `arrows` from a cell (`student.1.dept_id`) to a row. Row tone `gone` strikes it out. `tones` marks single cells. `student.*.dept_id` is the heading of a column and `student.*` the heading line. `stack: true` gives every table a line of its own where they do not fit side by side, so that no arrow runs through a neighbour. Give tables so that the pointing one stands left with its foreign key last |
| `er` | ER diagrams in Chen's notation | `part`: `entity`, `weak`, `rel`, `idrel`, `attr`, `key`, `partial`, `multi`, `derived`, `isa`. `at` is a column and a row, halves allowed; `small` is the place on a phone. A link's `label` stands at its `a` end, `total` draws a double line, `arrow` an arrowhead at `a` (at most one), `feet` crow's feet at both ends (`'0..N'`), `bend` a curve (an entity related to itself). `frames` draw a dashed box round nodes (aggregation) |
| `keys` | B-trees and B+ trees | `slots`: most keys in a node. Keys glide when nodes split; a key **copied** up needs its own `id` and `from`. `next` links leaves, `path` lights arrows (`"r>b"`). One key too many stands outside the node. Lies on its side on a phone |
| `plan` | Operator trees | `note` over a node: rows or blocks that come out; `flow` 1 to 4 makes the line above it thicker. A node keeps its id when it moves |
| `net` | Precedence and wait-for graphs, any small graph | On a ring, or `at` a column and row |
| `schedule` | Transactions as columns, time running down | At most 14 operations. A swap is seen as a swap. `arrows` for conflicts |
| `sessions` | Two or more programs side by side, line by line, as in two terminals | A line: `who`, `does`, `says` (the answer of the database), `from` (where a value came from: it flies in), `wait` (this program stands still), `at` (lines with the same number stand side by side). Under it goes a `relations` panel with the live values |
| `lattice` | All ways to mix two programs, as ways through a grid | At most 5 steps on a side. `walls` are pairs that conflict, `corners` carry the number of ways that lead there, `path` is one way |
| `pages` | Blocks on a disk, frames of a buffer, buckets, sorted runs | `size`: records in a page. `frames` draws empty places. `from: 'disk.b2'` copies a page |
| `hardware` | A real hard disk, SSD or flash chip, rendered in 3D from code (`scripts/dbms/parts/storage.py`, pictures in `client/public/dbms/`) | `of: 'disk'`: `head` is the track under the head, 0 is the outermost of 5; `away`: degrees until the lit sector is under it (200, then 0; below 0 once it has passed). `marks`: a track with a `sector`, `pages` of a flash block, a `chip`, each with a name at `at` and a line to `to`, in cm of the model |
| `blockset` | Columns of blocks and arrows between them: an index and its file, levels, a directory and its buckets, overflow chains | A row's id is `column.block.row`. `arrows` go from a row or a block to a later column, or to the next block of the same column. `size` draws the free places. `from` lets a new row fly out of another one |
| `fds` | Attributes and dependency arrows under them | At most 7 dependencies. `groups` are brackets over some attributes: a key, a part of a decomposition |
| `grid` | A field of all pairs of two lists, with rectangles painted on it | Shares of rows, blocks against blocks, bars. An area's `tag` stands in where its `label` has no room |
| `ring` | Machines and keys at places on a circle | Consistent hashing. `arcs` run clockwise |
| `cube` | A cube of numbers as slabs, the first one in front | `out` brings a slab to the front, and the others close up behind it. Only slabs that nothing covers show numbers |

All network panels work as well: `table` (a matrix, a log), `formula`, `plot`, `line`, `lanes`, `bits`, `map` for stories (parts `database` and `file` are new). Combine at most three.

- A table on a phone has about 40 letters across a row. Choose the columns that the step needs with `table(name, { cols })`.
- **Rows come from `railway.ts`** (`rail(…)`; older figures: `college.ts`), results are worked out from them. Never type a result.
- Ids with a dot are refused; `p` and `a` are not ids for a table.
- A story on the map without code: `"view": "story/tell"`, as in `cn/TEACHING.md` §3.

## Queries: `algebra/…` and `calculus/…`

A figure of chapters 4 and 5 holds a query and names its tables; the rows of every step are worked out (`rules/algebra.ts`, `rules/calculus.ts`). No code is needed for a new one.

- **`tables`**: `"booking"`, or `{ "of": "booking", "cols": "pid status", "keep": ["4101", "4102"] }` (`keep` names rows by their key, a key of two columns as `29417-3A`), `{ "ask": "π[pid](booking)" }`, or rows of its own `{ "cols": "A* B", "rows": [[1, 2]] }`. The train bookings and the college are both found by name.
- **Algebra**: `rows` (one operator, row by row), `run` (a whole expression with its tree), `lab` (the reader's own expression; `goals` are small tasks, judged by the rows), `build` (an expression put together from `parts`, with `goals`; a part that comes too early says what it needs), `same` (two expressions side by side), `partners`, `missing`, `atleast`, `way`, `size`, `push`, `swap`, `fill`, `sql`.
- **Calculus**: `walk` (each row is a candidate, with witness or counterexample), `lab`, `all`, `imply`, `share`, `letters`, `grows` (is it safe?), `languages` (one question in algebra, both calculi and SQL; `tests/database-queries.test.js` asks PostgreSQL), `mirror`, `ring`.

In `relations`, a place may show one table after another (`result 1`, then `result 2`, under one id). Each name has columns of its own, in the middle of the place.

## A new panel kind

All courses that use the network stage share one list of kinds, so a name may be taken only once: `addPanels` throws when two courses use the same one.

Its type in `picture.ts`, a file in `panels/` (numbers in, shapes out, no React), one line in `panels/register.ts`, an example in `views/example.ts`, a row here. A commit of its own.

## What the tests hold every figure to

`tests/database-figures.test.js` and `database-overlap.test.js`, for everything a figure offers, at 238 (328 when `wide`), 640 and 860 px: nothing leaves the stage, no two texts touch, no shape jumps between two frames, no id twice, at most 320 shapes.
