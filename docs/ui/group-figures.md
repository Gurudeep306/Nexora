# Operations, groups and rings: figures to work in

The live figures of Discrete Mathematics, chapter 5. The reader breaks a law in a table, turns a body in live 3D, fills the table of a group, walks round a clock with one
element, lays a group out with cosets, takes a power with 100 digits apart. Nothing is recorded and no verdict is typed. Code: `client/src/motion/groups/`. The plan of the
course: [`docs/gate/dm/LIVE.md`](../gate/dm/LIVE.md). The chapters before: [`logic-figures.md`](logic-figures.md), [`sets-figures.md`](sets-figures.md).

**Look first:** `npm run client:dev`, then `/viz-lab?machine=dm/dm-05-solid`, `/viz-lab?machine=dm/dm-05-latin` and `/viz-lab?machine=dm/dm-05-cosets`. A **new** figure file
shows up only after the dev server is started again.

## Files

A file lies in `content/gate-notes/dm/machines/dm-05-name.json` and is shown with `:::machine{#fig-name spec="dm-05-name" depth="quick"}`:

`{ "kind": "group", "view": "…", "title": "…", "hint": "…", "items": [{ "name": "…", … }] }`

| `view` | Each item holds | The reader |
|---|---|---|
| `table` | an operation; `sign`, `about` | taps a law and sees the evidence, or changes a result and breaks the law |
| `rule` | `rule` (`a*a + b*b`), `second`, `try` (three numbers), `from` (0, 1, or -6 for all integers) | changes three numbers or writes an own rule; the figure looks for the triple that fails |
| `solid` | `body` (`triangle`, `square`, `brick`), `first`, `then` | makes two turns in live 3D and sees the single turn they equal |
| `latin` | `names`, `table` with `·` for empty cells, `about` | fills cells, guesses, and lets forced cells fall into place |
| `wheel` | `add` or `mod` (3 to 18), `pick` | walks with one element: its order, its inverse, the generators |
| `cosets` | an operation that is a group, `from` (names) | makes a subgroup and lays the whole group out with its cosets, left or right |
| `power` | `a`, `k`, `n` | takes a large power apart in three lines, or an own one |
| `ring` | `n` (2 to 12), `row` | changes the modulus: which rows hold a 1, which hold a 0 too early |

An operation is one of: `add` (n), `times` (`"units"` or a list) with `mod`, `product` (`[2, 2]`), `body`, or `names` with `table`.

## How it is built

- **Rules** (`rules/`, plain TypeScript): `group.ts` (tables: laws, powers, subgroups, cosets, forced cells) and `number.ts` (rules on numbers, orders, powers).
- **The second engine** is `content/gate-notes/_checks/dm/_groups_vectors.py` with `grouplib.py`. `tests/group-figures.test.js` compares the two on every file and on random cases.
- **The shell** is `chip/shell.tsx`, the desk and the pickers are `logic/kit.tsx`. Class names start with `gp-`. Yellow is what the sentence talks about, red is what breaks, green is what holds.
- **The body** (`live/Solid3D.tsx`) stands on the live 3D base ([live-3d.md](live-3d.md)).
- A rule on **all** integers is tested on a range of numbers. The sentence says "the search finds no triple", and the proof stands in the lesson.
