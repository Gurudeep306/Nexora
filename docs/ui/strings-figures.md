# Strings and languages figures (`client/src/motion/strings/`)

One part of Nexora Motion: strings, sets of strings, and what joining, powers and star do to them. Lessons use it
through a small JSON file:

```
content/gate-notes/<subject>/strings/<name>.json   →   :::strings{#fig-x spec="<name>"}
```

The notes build refuses a bad file (`stringsSpecProblems` in `spec.ts`). Gallery in dev: `/viz-lab?strings=toc` or
`/viz-lab?strings=toc/toc-01-cut`.

Every file has a `title`, an optional `hint` (one line under the drawing) and a `kind`:

| `kind` | It shows | Fields | The student can set |
|---|---|---|---|
| `language` | All strings of a and b up to length 4, and which ones a language keeps | `reading`: equal, free, same, twice, mirror | the language |
| `parts` | A window of every length over a string; repeats are crossed out | `word` | the string; substrings, prefixes or suffixes |
| `join` | The product of two finite sets, pair by pair | `a`, `b` (`""` is ε, `[]` is ∅) | both sets |
| `dials` | {aⁿ}{bⁿ} as a square of free choices, with {aⁿbⁿ} on its diagonal | `i`, `j` | both numbers |
| `cut` | Cutting a string into pieces from L, backing up at a dead end | `pieces`, `tries` | the string and the pieces |
| `powers` | L⁰, L¹, L², … over one letter, as dots at lengths, until two rows are equal | `lengths`: `first`, `every` (0: only that length), `eps` | all three |
| `make` | Make it yourself: write L so that L* is the language asked for | `ask`, `clue`, `want` (the pieces of an answer) | L |

The limits a student can reach are in `LIMITS` (`spec.ts`); everything inside them fits 292 px.

## How it fits together

| File | Job |
|---|---|
| `rules.ts` | The rules, with no drawing: parts, products, cuts, powers, the exact check of `make`. Node uses it too |
| `frames.ts` | A case → the steps the student watches, each with a title and a reason |
| `StringsStage.tsx` | Draws one step and plays the change to it. The picture has its full size from the first step |
| `StringsFigure.tsx`, `Make.tsx`, `SetField.tsx`, `Shown.tsx` | The controls, and the picture in the library's `Figure` shell |

`tests/strings-figures.test.js` checks what the figures say against brute force, for every value a student can set
or a large family of them.
