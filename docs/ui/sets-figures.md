# Sets, relations and functions: figures to work in

The live figures of Discrete Mathematics, chapters 3 and 4. The reader drags elements between circles, opens boxes, draws arrows, moves elements between classes, writes a list
that is never complete, combs an order into its diagram, walks to a join. Nothing is recorded and no verdict is typed. Code: `client/src/motion/sets/`. The plan of the course:
[`docs/gate/dm/LIVE.md`](../gate/dm/LIVE.md). The figures of chapters 1 and 2: [`logic-figures.md`](logic-figures.md).

**Look first:** `npm run client:dev`, then `/viz-lab?machine=dm/dm-03-circles`, `/viz-lab?machine=dm/dm-03-build` and `/viz-lab?machine=dm/dm-03-domino`. A **new** figure file
shows up only after the dev server is started again.

## Files

A file lies in `content/gate-notes/dm/machines/dm-03-name.json` and is shown with `:::machine{#fig-name spec="dm-03-name" depth="quick"}`:

`{ "kind": "discrete", "view": "…", "title": "…", "hint": "…", "items": [{ "name": "…", … }] }`, with 1 to 6 items. (The kind is `discrete`, because `sets` was taken.)

| `view` | Each item holds | The reader |
|---|---|---|
| `regions` | `left`, or `left` and `right` to compare; `put` (regions at the start) | lights regions, steps through both sides, drags numbers, writes an own expression |
| `boxes` | `set` and the things to ask about | asks "element or subset?", looks into inner boxes, takes the power set, in live 3D |
| `choices` | the allowed regions | forbids regions; each element chooses; the count is a power |
| `twin` | `n`, `pairs` (`"1>2"`), `labels` | draws arrows or fills cells; six properties, each with the pair that breaks it; closures one arrow at a time |
| `warshall` | `n`, `pairs` | allows one more junction in each round |
| `chain` | columns `a`, `b`, `c`; arrows `first`, `second`; `functions` | composes two relations or two functions, and sees the way through the middle |
| `cells` | `n`, `rules` | switches rules on; loops and mirrored pairs choose; the count follows |
| `classes` | `labels` and `part`, or `rule` (`mod`, or `square`) with `about` | moves elements between classes; the square falls into blocks; walks through all partitions |
| `cross` | `rows`, `cols` | two equivalence relations as rows and columns: ∩, ∪ and the closure |
| `map` | `f` (numbers from 0), `n` | moves arrows; one-to-one, onto, inverse |
| `image` | `f`, `n`, `side`, `first`, `second`, `op` | compares "combine first" with "send first" |
| `funcs` | `of`, `m`, `n` | counts functions and walks through them |
| `diagonal` | `rows` (7 × 7 digits), `subsets` | flips digits; the new row is on no list |
| `walk` | `by`: `pairs`, `fractions`, `power` | numbers an endless square |
| `domino` | `claim` (a name in `rules/infinite.ts`), `about`, `push`, `gap` | pushes base cases; an arch is a proved step |
| `comb` | an order | strikes out loops and short cuts one at a time, until the Hasse diagram is left |
| `bounds` | an order, `pick` | puts points into a set: minimal, maximal, least, greatest, upper and lower bounds |
| `layers` | an order | the longest chain and the layers; the largest antichain and the fewest chains |
| `line` | an order | takes the free elements one by one; how many lines each choice leaves |
| `join` | an order, `pick` (two) | the common bounds of two points and the nearest one, or why there is none |
| `partners` | an order, `pick` (one) | who completes the point: join 1 and meet 0 |
| `triple` | a lattice, `pick` (three) | both sides of the distributive law, and how often it fails |
| `block` | `tops`, `as` (`numbers` with `primes`, `sets`, `bits`), `pick` | turns a box of beads in live 3D and stands it on its corner |

An order is `numbers` under "divides", `sets` under "is a subset of" (`"ab"`, `""` is the empty set), or `points` with `up` (`"a<b"`). The drawing finds its own places;
`at` sets them by hand, for a diagram that must look like the exam's.

`twin`, `map` and `chain` can hold a task: `want` (the values to reach), `task` (the sentence), and `answer`, or `"answer": "never"` with `why`. The notes build refuses a task that is done
before it begins or whose answer fails; the tests search **all** relations or functions of that size before they accept a `never`.

## How it is built

- **Rules** (`rules/`, plain TypeScript): `expr.ts` (set expressions), `boxes.ts`, `choices.ts`, `relation.ts`, `map.ts`, `infinite.ts`, `order.ts`.
- **The second engine** is `content/gate-notes/_checks/dm/_sets_vectors.py`, with Python sets, `rellib.py` and `orderlib.py`. `tests/sets-figures.test.js` compares the two on every file and on random cases.
- **The shell** is `chip/shell.tsx`, the desk and the pickers are `logic/kit.tsx`. Class names start with `dz-`. Yellow is what the sentence talks about, red is what breaks, green is new.
- **The boxes** (`live/Boxes3D.tsx`) and the block (`live/Block3D.tsx`) stand on the live 3D base ([live-3d.md](live-3d.md)).
