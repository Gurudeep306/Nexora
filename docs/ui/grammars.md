# Grammar figures

Derivations, parse trees, exponent counts, normal forms and the CYK table, drawn
by Nexora Motion from one tested engine (`client/src/motion/grammars/`). A lesson
embeds one with `:::machine{spec="<file>"}`; the file is
`content/gate-notes/<subject>/machines/<file>.json` with `"kind": "grammar"`.
Look at one while writing it at `/viz-lab?machine=toc/toc-06-search` (dev only).

Nothing on screen is typed by hand. The author gives a grammar and the strings to
try; the engine works out the tree, the counts, the verdict and the words of
every step, so they are as true for the reader's own string as for ours.

## A file

```json
{ "kind": "grammar", "view": "derive", "title": "Two rules at work",
  "hint": "Circles are variables. Tiles are finished symbols.",
  "rules": ["S → aSb | ε"], "means": { "S → aSb": "One a and one b, together." },
  "tries": ["aabb", "ab", "", "abb"] }
```

One line in `rules` per variable, the start first; a capital letter is a variable.

| `view` | The question it answers | Needs |
|---|---|---|
| `derive` | How is this string made? (`orders: true` offers leftmost and rightmost) | `rules`, `tries`, `means` |
| `tally` | What does each rule add to each letter's count? | `rules`, `tally` |
| `pairs` | Both ends grow: must it be counted? | `n` |
| `search` | Which options can be generated, and where does a path die? | `rules`, `tries`, `keeps` |
| `plane` | Which count relation always holds? | `rules`, `tries`, `plane` |
| `charge` | How many steps does a derivation take? | `rules`, `tries` |
| `splits` | How many parse trees? (E → E+E) | `n` |
| `two-trees` | Is there a string with two trees, and which is the shortest? | `rules`, `tries` |
| `blocks` | An ambiguous grammar whose language is deterministic | `tries` |
| `overlap` | Why is a language inherently ambiguous? | `counts` |
| `simplify` | What is left after ε, unit, useless or CNF steps? | `grammars`, `stages` |
| `cnf-tree` | Why 2n − 1 steps in CNF? | `n` |
| `cyk` | Which variables make each piece? | `rules` in CNF, `tries` |
| `nests` | Three blocks: who is paired with whom? | `grammars` with a `relation`, `counts` |
| `order` | Which operator is done first, and what is the value? | `grammars` with `d` for a digit, `tries` |
| `loops` | Is the language empty, finite or infinite? | `grammars` |
| `height` | Longest and shortest string of a CNF tree of height h | `n` |
| `write` | The reader writes a grammar and it is checked | `rules` (the answer), `ask`, `clue`, `also` |
| `fill` | The reader fills a CYK table | `rules` in CNF, `word`, `ask`, `clue` |

`write` compares every string of up to 8 symbols and says so: no program can
decide in general whether two grammars make the same language. With
`also: "one-tree"` it also looks for a string with two trees, with
`also: "cnf"` it also checks the form.

## The look

A variable is a circle and a terminal is a tile, so the two differ without
colour. Filled ink is the variable being replaced now, blue is what the step
added, green and red are only for the answer. The controls are the ones of the
automata figures (`docs/ui/automata.md`).

## What the checks hold it to

`npm run notes:build` refuses a file whose picture overlaps or leaves its frame
at phone width (254 px, the inside of a figure on a 360 px screen), whose step text is longer than 260 characters, or
whose first run is too long. `tests/grammars.test.js` compares the engine with
languages written straight from their words, and runs every figure on the
strings, numbers and grammars a reader can put into it.

## Adding a kind of picture

Write a function in `views.ts` that returns frames (title, reason, scene), add
its name in `spec.ts` (`GRAMMAR_VIEWS`, `framesOf`) and its input in
`GrammarFigure.tsx`. A new family of figures registers its `kind` in
`client/src/motion/figures.ts` and `FigureByKind.tsx`.
