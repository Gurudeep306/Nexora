# Regular expression figures (`:::regex`)

Part of Nexora Motion (`client/src/motion/regex/`), beside the automata figures (`docs/ui/automata.md`),
whose stage, tape, buttons and layout it uses. Built for the GATE Theory of Computation course, chapter 4.

A lesson embeds a figure with `:::regex{#id spec="name" depth="quick"}`. The data is
`content/gate-notes/<subject>/regex/<name>.json`; `npm run notes:build` checks it with
`regexSpecProblems` (`spec.ts`). See them all: `npm run client:dev`, then `/viz-lab?regex=toc`.

Every file has `title`, an optional `hint` (one line under the drawing) and a `kind`:

| Kind | What the reader sees | Its fields |
|---|---|---|
| `expression` | Strings made part by part, and a string matched symbol by symbol. Own expression, own string | `expr`, `tabs`, `samples`, `tries`, `means` |
| `condition` | A condition turned into an expression by cutting one string | `condition` (`exactly`, `at-least`, `at-most`, `mod`, `no-pair`) |
| `compare` | Two expressions fed the same strings, then an exact verdict | `left`, `right`, `pairs` |
| `simplify` | An expression shortened one identity at a time. Own expression | `expr`, `more` |
| `blocks` | Strings of one length counted by their last block; warns when a string is cut in two ways | `blocks`, `length` |
| `direct` | The smallest DFA built from “what may still come?”, a table beside the machine. Own expression | `expr`, `more` |
| `miss` | Length by length until a string cannot be made | `expr` |
| `count` | Strings by length, overlaps struck | `parts`, `length`, `goal` (`in`, `out`) |
| `thompson` | An NFA built from the expression, then run | `expr`, `tries` |
| `options` | Four machines dropped one by one by short strings | `expr`, `options` |
| `remove` | States removed one at a time, in an order the reader chooses | `cases` (`name`, `machine`, `order`) |
| `equations` | One equation per state, solved; and why X = PX + Q gives P*Q | `loop`, `rest`, `cases` |
| `grammar` | Rules become arrows; a derivation and a run side by side | `grammars`, `tries`, `open` |
| `ring` | S → aᵏS \| aʳ as its smallest DFA | `step`, `stop` |
| `owed` | What stands behind the variable as two rules repeat | `pairs` |
| `ask` | The reader writes an expression or a grammar; checked exactly, with the shortest wrong string | `ask`, `answer`, `target`, `tip`, `machine` |

The rules are pure files that share no code with the checks in `content/gate-notes/_checks/toc/`:
`regex.ts` (read, print, match, compare), `simplify.ts` (shorten), `direct.ts` (straight to the smallest DFA),
`thompson.ts`, `eliminate.ts` (states and equations),
`grammar.ts`, `conditions.ts`. `frames.ts` and `stories.ts` turn them into steps. Nothing is typed that a
rule can work out. `tests/regex-motion.test.js` compares the rules with JavaScript's own matcher and with
brute force, tries every value a reader can set, and measures every picture at 292 and 640 px.
