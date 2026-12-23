# Automata figures (`client/src/motion/automata/`)

One part of Nexora Motion: it draws finite automata, builds them step by step, runs strings, counts strings,
compares two machines, and checks a machine the student makes. Lessons use it through a small JSON file:

```
content/gate-notes/<subject>/machines/<name>.json   →   :::machine{#fig-x spec="<name>"}
```

The notes build refuses a bad file (`machineSpecProblems` in `spec.ts`). Gallery in dev:
`/viz-lab?machine=toc` or `/viz-lab?machine=toc/toc-02-ends-with,toc-02-divisible`.

## What to write

```json
{
  "title": "Ends with",
  "hint": "A state’s name is the longest end of the string that still helps.",
  "tabs": ["build", "run"],
  "vary": true,
  "tries": ["1101", "0010"],
  "family": { "kind": "ends", "w": "01", "alphabet": ["0", "1"] }
}
```

| Field | Meaning |
|---|---|
| `tabs` | `build` (each arrow with its reason), `run` (a string, the student's own too), `count` (strings of each length, needs `length`). The first opens |
| `family` | A machine worked out from its parameters. `vary: true` lets the student change them |
| `machine` | Or a machine written out: `alphabet`, `states` (`id`, `label`, `at: [column, row]`, `means`, `dead`), `start`, `accept`, `delta`. With `steps` it has a build tab |
| `tries` | Strings offered under Run, at most 12 symbols |
| `challenge` | `{ ask, hint }`: the student fills the table. The machine is the hidden answer. `tabs` is `[]` |
| `compare` | `{ left, right }`, each `{ name, family or machine }`: both read one string, and "Find a difference" searches for the shortest witness. `tabs` is `["run"]` |

**Families:** `starts`, `ends`, `contains`, `avoids` (`w`), `count` (`of`, `op`: exactly, at-least, at-most, mod),
`grid` and `one-count` (`m`, `n`, `when`: both, either, not), `divisible` (`n`, `r`), `product` (`n`, `goal`),
`from-start` (`k`, `sym`, `after`), `from-end` (`k`, `sym`), `first-last` (`same`), `unary` (`blocks`).

**NFAs:** in `delta`, give a list (`"0": ["p", "q"]`) or an `"ε"` entry. Run then lights the whole set of states.
`count`, `challenge` and `compare` are for DFAs.

## How it fits together

| File | Job |
|---|---|
| `machine.ts` | The rules, with no drawing: run, ε-closure, count, shortest difference, least size. Node uses it too |
| `families.ts` | Parameters → machine and build steps, each with its reason |
| `layout.ts` | Bends, loops and labels chosen so nothing touches; a long row turns upright on a phone |
| `frames.ts` | A build, a run, a count or a comparison → the steps the student watches |
| `MachineStage.tsx` | Draws one step and plays the change to it |
| `MachineFigure.tsx`, `Challenge.tsx`, `Compare.tsx`, `RunRow.tsx` | The figure a lesson shows, in the library's `Figure` shell |

A machines file with a `kind` is a construction (NFA runs, subset construction, product, minimising, Mealy and
Moore): see `docs/ui/constructions.md`.

Give states a grid place and nothing else. Never place an arrow or a label. On a phone the drawing may turn, so no
text may say left, right, up or down.

**A new family** needs a case in `make`, `describe`, `familyProblems` and `Vary`, and a rule written from its
words in `tests/automata.test.js`. The tests then check, for every value a student can set: the language against
brute force, the least number of states, that every piece appears once and after its ends, that the number of
states said is true, and a clean picture at 292 px and 640 px.
