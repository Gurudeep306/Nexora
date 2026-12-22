# Constructions on automata

The figures of the NFA chapter: a machine is run, joined, converted, combined or shrunk, one reasoned step at a
time. They sit on the automata stage (`docs/ui/automata.md`) and are embedded the same way:

```md
:::machine{#fig-subset spec="toc-03-subset" depth="quick"}
:::
```

A file in `content/gate-notes/<subject>/machines/` that has a **`kind`** is a construction. The notes build checks
it with `constructProblems`. Look at one on `/viz-lab?machine=toc/toc-03-subset` in `npm run client:dev`.

Every file has `kind`, `title`, `hint` and the fields below. Machines are written as in `automata.md`, each with a
`name`. Kinds that read a string need `tries`.

| `kind` | What it shows | Fields |
|---|---|---|
| `tree` | Every run of an NFA as a growing tree | `machines`, `tries` |
| `sets` | The live set, with ε-closure steps | `machines`, `tries` |
| `versus` | Two machines on one string, and the shortest difference | two `machines`, `tries` |
| `swap` | A machine beside itself with the rings swapped | `machines`, `tries` |
| `guess` | An NFA built by wait, guess, check, for a pattern the student types | `alphabet`, `guess` |
| `substrings` | The NFA for all substrings of a string the student types | `alphabet`, `w` |
| `list` | The shortest strings one by one, then the pattern | `machines` with `words`, `says`, `others` |
| `join` | Union, concatenation and star by ε-arrows | two `machines`, `op`, `tries` |
| `subset` | The table of sets, and the DFA drawing itself | `machines` |
| `window` | k-th from the end: NFA against DFA | `alphabet`, `sym`, `k`, `tries` |
| `sizes` | One NFA size, every DFA size, and the claims each pair breaks | `machines` |
| `product`, `together` | Building the product; running the pair | two `machines` (complete DFAs), `op` |
| `complement` | Complete, then swap, or swapped too early | one machine, `says`, `deadAt`, `tries` |
| `inside` | The search for a bad pair | two `machines` (complete DFAs) |
| `remove-eps` | Slide, read, slide: the machine without ε-arrows, row by row | `machines` |
| `reverse` | Arrows turned round, then the reverse as a DFA | `machines`, `tries` |
| `equal` | The pairs of two DFAs until one pair disagrees | `machines` (complete DFAs; the first against each other one) |
| `pair-table` | The table-filling method, marked by rounds | `machines` (complete DFAs) |
| `writes` | One string through a Mealy machine, with the job of each state | `writers` (`name`, `writer`, `says`, `number`), `tries` |
| `minimise`, `minimise-writer` | Splitting groups until nothing splits | `machines` or `writer` |
| `pair` | Two tokens on one string | one machine, `pair` |
| `change` | The least size before and after a change to the language | `machines`, `how`, `w` |
| `adder`, `convert`, `merge` | Addition, Mealy and Moore, unknown start | `a` and `b`; `writer`, `tries`; `machines`, `tries` |
| `make-nfa`, `make-writer` | The student builds one, checked exactly | `ask`, and `machines` with `most`, or `writer` |

## How it fits together (`client/src/motion/nfa/`)

| File | Job |
|---|---|
| `rules.ts` | Subsets, products, splitting, witnesses, outputs. No drawing |
| `place.ts` | Grid places for a machine that was worked out, by trying layouts and keeping the cleanest |
| `story.ts` | A construction → its steps, and what each pane shows at each step |
| `spec.ts` | What an author writes, what a student can change, and the check of a file |
| `Construct.tsx`, `Make.tsx` | The figure, and the two "build it yourself" tables |

**A new construction** needs a story, a case in `tell`, its fields in `FIELDS`, and a rule tested by brute force in
`tests/nfa-constructions.test.js`. That test also checks every setting a student can reach: panes in step with the
text, and a clean picture at 254 px (the reader on a 360 px phone), 292 px and 640 px.
