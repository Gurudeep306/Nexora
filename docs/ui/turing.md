# Turing machine and class figures (`client/src/motion/turing/`)

One part of Nexora Motion: a head on an endless tape, machines side by side, machines wired as boxes, and the
language classes as rings. Lessons use it through the same block as automata:

```
content/gate-notes/<subject>/machines/<name>.json   →   :::machine{#fig-x spec="<name>"}
```

`"kind": "turing"` picks this library, `show` picks the story. The notes build refuses a bad file
(`turingSpecProblems` in `spec.ts`). Gallery in dev: `/viz-lab?machine=toc/toc-09-abc,toc-09-mix`.

| `show` | What the reader sees | Fields besides `title` and `hint` |
|---|---|---|
| `run` | One machine on one tape, with its table. The reader types a string | `machine`, `tabs` (`changes`, `moves`), `tries`, `table`, `computes`, `rounds`, `forever` |
| `trio` | Two or three machines on the same input | `machines` (`name`, `machine`, `forever`), `tries` |
| `make` | Build it yourself. Checked on every input up to `upTo` | `machine` (the hidden answer), `ask`, `clue`, `upTo`, `decides` (check yes or no, not the tape), `readOnly` (no write column) |
| `tracks` | Two tapes kept as two tracks of one | `tries` |
| `tree` | A guessing machine searched level by level, or one branch first | `tries`, `swap` (compare with yes and no swapped instead) |
| `snapshots` | A fixed work tape folded into a finite automaton | `tries`, `cells` (1 to 3) |
| `boxes` | Machines wired into a new one, with yes and no lamps | `ops`, `cls` |
| `switch` | Two deciders, one of them right | none |
| `printers` | The same language printed in length order and in any order | `tries` |
| `graph` | From a function to its graph and back | `tries` |
| `subsets` | Every certificate of a small subset-sum question | `goal` |
| `climb` | Two classes and an operation: the smallest class that is certain | `op`, `a`, `b`, `notA`, `notB` |
| `rings` | Languages dropped into the class rings, with an optional quiz | `drops`, `quiz` |
| `gates` | A grammar at the gates of types 3, 2, 1, 0. The reader types one | `tries` |
| `stacks` | One tape cut at the head into two stacks | `machine`, `tries` |
| `derive` | The shortest derivation of a string, or a search that ends without it | `grammar` (rules that never shrink), `says` (one line per rule), `tries` |
| `counters` | A finite automaton with one or two counters | `machine` (`input`, `counters`, `start`, `accept`, `rules[state][symbol] = [next, changes, why]`), `tries` |
| `queue` | A queue checks `x#x` | `tries` |
| `fold` | A two-way tape folded onto two tracks | `goal` (the cell the head walks to) |
| `heads` | Two reading heads check aⁿbⁿcⁿ | `tries` |
| `turns` | Machines that take turns, so that none is waited for | `rows` (`label`, `yes`: the move of its answer), `together`, `until` (`first`, `all`), `done` |
| `sift` | Candidates tested one after the other | `what` (`divisor`, `square`, `digit`, `print`), `start` |
| `cut` | Every cut of a word for A·B, or for A* | `a`, `b` (leave out for the star), `tries` |

A machine is `input`, `symbols`, `states` (`id`, `means`), `start`, `accept`, `reject`, and `rules`:
`rules[state][symbol] = [next state, what to write, "L" | "R" | "S", reason]`. `"="` writes back what was read.
A missing rule halts and says no. ⊔ is the blank.

| File | Job |
|---|---|
| `tm.ts`, `grammar.ts`, `classes.ts` | The rules, with no drawing. Node uses them too |
| `closureTable.ts` | Written by `content/gate-notes/_checks/toc/_closure.py --write`: figures and answer keys share one table |
| `frames.ts` | From the rules to the steps the reader watches, each with a reason |
| `more.ts`, `moreStages.tsx` | The same for the extra examples: counters, queue, fold, heads, turns, sift, cut |
| `stages.tsx`, `turing.css` | Draw one step |
| `TuringFigure.tsx`, `Make.tsx`, `spec.ts` | The figure in a lesson, the table the reader fills, and the check of a spec file |

`tests/turing.test.js` runs every machine on all short strings and walks through every input, class and switch a
reader can choose.
