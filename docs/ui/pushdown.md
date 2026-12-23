# Stack machine figures (`client/src/motion/pushdown/`)

One part of Nexora Motion: it draws pushdown automata, runs strings with the stack beside the machine, follows
every live branch of a guess, and turns grammars into machines. Lessons use it like the automata figures:

```
content/gate-notes/<subject>/machines/<name>.json  with  "kind": "pushdown"   →   :::machine{#fig-x spec="<name>"}
```

The notes build refuses a bad file (`pushdownProblems` in `spec.ts`). Gallery in dev:
`/viz-lab?machine=toc/toc-07-first,toc-07-range`.

## A machine

```json
{
  "alphabet": ["a", "b"],
  "states": [{ "id": "push", "means": "store one X for each a" }, { "id": "end" }],
  "start": "push", "bottom": "Z", "accept": ["end"], "by": "final",
  "moves": [["push", "a", "Z", "push", "XZ"], ["push", "", "Z", "end", "Z"]]
}
```

A move is `[from, letter, pop, to, push]`. An empty letter reads nothing. An empty pop does not look at the top.
Stack strings are written **top first**: `"XZ"` leaves X on top. `by` is `final`, `empty` or `both`.

## What to show

| `show` | Draws | Fields |
|---|---|---|
| `machine` | The machine, built step by step or run | `tabs` (`build`, `run`), `view` (`stack`, `height` for the stack-height line, `branches` for one stack per live branch), `picks` (`name`, `says`, `machine` with `steps`, or `range`), `vary`, `guess` |
| `signal` | Two machines side by side on the same string, one with a marked middle | `mark`, `left`, `right`, `tries` |
| `count` | Every string of one length, accepted or not | `rule` (`fewer`, `at-most`, `between`), `length` |
| `limit` | A stack with a limit unfolded into states | `places` |
| `grammar` | Expand and match, with the derivation beside the stack | `picks` (`name`, `rules`: `S -> aSb \| ab`, `tries`) |
| `bricks` | A run as a wall of `[p X q]` bricks and the rules they give | `machine` (empty stack, one symbol popped by every move), `tries` |
| `power` | Classes with and without guessing | `rows` (`name`, `same`, `gap`, `why`) |
| `rings` | Classes inside classes; the student picks a language and sees it tested from the inside out | `rings` (inside out: `name`, `also`, `witness`, `why`), `picks` (`name`, `why`: one reason per class tested, the last one is where it stands) |
| `fill` | The student finishes the machine | `ask`, `help`, `machine`, `slots` (`at`, `options`, `right`), `upto`, `deterministic` |

Two stack machines cannot be compared exactly by any program. So `fill` tries **every string up to `upto`**, says
so, and answers with the shortest string the student's machine gets wrong.

## Files

`pda.ts` (rules: search, branches, grammars, bricks), `families.ts` (range and counting machines), `layout.ts`
(states and labels, with its own check for clashes), `frames.ts` (steps in words), `spec.ts` (what an author writes),
`stage.tsx`, `views.tsx`, `Fill.tsx`, `PushdownFigure.tsx`. Tested by `tests/pushdown.test.js` against brute force,
for every value a student can set, and at 292 px and 640 px.
