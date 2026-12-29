# Compiler Design figures

One shell for every chapter. You write a function from data to steps; the shell gives the reader's input, tasks, Play,
the scrubber, keys, speed, full screen, phone layout and reduced motion. Code: `client/src/motion/compiler/`.

## A figure file

`content/gate-notes/cd/machines/cd-NN-name.json`, shown with `:::machine{#fig-name spec="cd-NN-name" depth="quick"}`:

```json
{ "kind": "compiler", "view": "ll/run", "title": "Stack, input and tree",
  "hint": "The top of the stack and the next token decide every move.",
  "data": { "rules": ["E → T E'", "E' → + T E' | ε", "T → id | ( E )"], "tries": ["id + id", "id )"] } }
```

`"rest": "last"` rests on the finished picture (reduced motion, print). What `data` holds is up to the view.

A figure plays by itself from its first step when it comes on screen (`motion/inView.ts`); the shell does it, you add nothing.
So step 1 must make sense alone, and **a playing figure never moves the page under it**. Recorder drawings (`m.table`,
`m.list`, `m.tree`, …) already keep room for their tallest step. Your own drawing that grows (a table gaining rows, a list of
items) goes inside `<Room most={…the tallest step…}>` from `motion/Room.tsx`.

## Adding a view

Each chapter has one file in `compiler/views/`, which only its own part edits:

| File | Chapter | File | Chapter |
|---|---|---|---|
| `pipeline.ts` | 1 | `code.ts` | 8 |
| `lexer.ts` | 2 | `runtime.ts` | 9 |
| `repair.ts` | 3 | `scope.ts` | 10 |
| `ll.ts` | 4 | `blocks.ts` | 11 |
| `lr0.ts` | 5 | `flow.ts` | 12 |
| `lr.ts` | 6 | `registers.ts` | 13 |
| `attributes.ts` | 7 | `revision.ts` | 14 |

When a file passes about 400 lines, move the work to `compiler/<chapter>/` and keep the table of views in it. `views.ll.run`
and `views.ll.cell` are the examples to copy. A view has:

- `controls(data)`: what the reader can change. `text` (one line), `lines` (a grammar or a program), `choice`, `number`. `order`: steps that the reader moves by dragging, with buttons
  or arrow keys; steps of one `group` never pass each other, and after a move the figure rests on its last step.
- `goals(data)`: up to 4 small tasks for a lab. Each is ticked, and its `why` shown, when the reader's own input has `met` it for a moment. Its `solution` is run by the check,
  and none may be reached when the figure opens. Example: `schedules/reorder` of the Databases course.
- `make(data, input)`: the steps, written with the recorder (`motion/record.ts`, `docs/ui/motion-library.md`):
  `m.table`, `m.grid`, `m.stack`, `m.array`, `m.tree`, `m.graph`, `m.scope`, `m.timeline`, `m.list`, … then
  `m.step(title, reason)`. Pass `code` to `motion()` and `line` to `step` for a program with its current line lit.
  Throw an `Error` with a plain sentence for input it cannot take; the reader sees that sentence.
- or `task(data)`: something the reader makes, with gaps to choose or type, and an exact check. `lines`
  prints code or a table under the question. When a wrong answer can be
  shown, return `show`, a Lesson of the case that breaks it. A lesson needs at least one task.
- `problems(data)`: refuse bad data early, if `make` would not.

A chapter that needs a drawing the recorder does not have adds its own kind, as in `docs/gate/toc/BENCHMARK.md` §9.

**Programs that run** (chapters 9 and 10): `runtime/lang.ts` reads a small C with nested procedures, `runtime/run.ts` runs it
under either scope rule and any of the five passing rules, and `records/` draws the records, links, heap cells and trees at a
constant height. The views `runtime.run`, `runtime.tree` and `scope.run` take any program. `_checks/cd/_lib09.py` is a second
interpreter of the same language for the proofs; `tests/compiler-runtime.test.js` compares the two on 400 invented programs.

**Reuse before you write:** `grammar.ts` (FIRST, FOLLOW, LL(1), items, automata, conflicts, both parser runs), `draw.ts`
(`parseTree`: always use it for a tree, a plain `m.tree` lays out two-child nodes as a search tree), `flowGraph` (`draw.ts`: basic blocks placed by their arrows, for chapters
11 to 13), `blocks/program.ts` (reads three-address code; leaders, blocks and arrows), `m.listing` (code that is cut or
rewritten line by line), and the figures of the
TOC course, which work in any subject: automata and NFAs (`automata.md`, `constructions.md`), derivations, two trees,
operator order (`grammars.md`), regular expressions (`regex-figures.md`), stacks (`pushdown.md`).

## What the build refuses

`npm run notes:build` runs the figure on everything it offers and refuses: a picture wider than a phone's folded example
(238 px, scaled by at most 9%), a word cut to "e…" (use `fitted` in place of `dense`), a step without a reason, a title over 60 or a reason over 260 characters, more than 40
steps, a task that refuses its own answer or accepts a second one. `tests/compiler-figures.test.js` also checks every
move: no box through a box, no arrow through a box.

Room on a phone is about 4 boxes in a row or 4 leaves in a tree. For a wide table show the columns in use, set the
structure's `textMode: 'wrap'` and `wrapMax`, or turn it (rules as rows). The reader's own input may be wider; it is
scaled down, so limit its length in `make`.

Look at a figure while you write it: `npm run client:dev`, then `/viz-lab?machine=cd/cd-04-run`.

## Semantic rules (chapter 7)

`attributes.ts` draws any grammar with rules in braces. A scheme is a list of lines such as
`E → E1 + T { E.val = E1.val + T.val }`; actions are `print '+'`, `print id.name` and `add(id.name, L.type)`, and `type(id.name)`
asks the symbol table. The whole notation is at the top of `compiler/attributes/scheme.ts`. The figure parses the input itself,
so the reader can type another one.

| View | Data | Shows |
|---|---|---|
| `attributes/run` | `scheme`, `tries`; `show` (attributes under the nodes), `names` (types of names), `parser` (reductions and the stack), `leaves` (actions as leaves), `tell`, `plain` | the tree being evaluated, the output, the symbol table |
| `attributes/own` | `schemes`: `{name, show, lines}`, the last line `input: …` | the same for rules the reader writes |
| `attributes/stack` | `scheme`, `show`, `tries` | values beside the symbols on the parser's stack |
| `attributes/classes` | `schemes`: `{name, lines}` | an arrow for each read; S-attributed, L-attributed or neither |
| `attributes/depend` | `scheme`, `tries` | the dependency graph over one tree, evaluated in order |
| `attributes/orders` | `nodes`: place of each, `arrows` | the evaluation orders of a graph, counted |
| `attributes/names` | `programs`: `{name, lines}` | a small program against the grammar, then against the symbol table |
| `attributes/choose` | `ask`, `clue`, `attr`, `counts`, `tests`, `rules`: `{of, choices}` | a task: pick an action for each rule |

All `cd-07-*.json` files are written by `_checks/cd/_figs07.py --write`, never by hand. `tests/compiler-attributes.test.js` compares
the engine with `_checks/cd/_lib07.py`.

Two options of the recorder came with this chapter: `dense: true` on a tree draws smaller circles closer together, for trees of
five and more leaves on a phone, and the group `'valued'` puts a clear background behind the values that stand on edges.
