# Undecidability figures (`client/src/motion/decide/`)

One part of Nexora Motion: the boards of the undecidability chapter. A lesson uses one through a small JSON
file, with the same block as an automaton:

```
content/gate-notes/<subject>/machines/<name>.json   →   :::machine{#fig-x spec="<name>"}
```

The notes build refuses a bad file (`decideProblems` in `spec.ts`). Gallery in dev:
`/viz-lab?machine=toc/toc-10-halt,toc-10-table`.

## A story: `"kind": "decide"` with `scene`

| `scene` | Fields | What the student sees |
|---|---|---|
| `diagonal` | none | A list of languages, and the one it misses |
| `code` | `exps`: three powers | A number unpacked into strings; they type their own powers |
| `halt` | `says`; `mode`: opposite (default), copy, print | The judge H, and D that does the opposite; or a D that proves nothing |
| `turns` | `truth`, `need` (1 to 6); `event`: what is waited for, and its opposite | Two recognisers run in turns |
| `features` | `on`: ids from `FEATURES` | Which constructs can run without a limit |
| `reduce` | `fact`: one of `FACTS` | What a known fact gives through A ≤ B |
| `assemble` | `m`; `gate` (`first`, `halts`, `loops`, `end`): a test on N’s own input | The machine N built round M and w |
| `enter` | `run`: stops, loops | Halting rewired as entering a state |
| `pairs` | `a`, `b` (sum at most 4) | Pairs of numbers put in one list, by their sum |
| `blank` | `w`: 1, 10, 011 | The input moved inside the machine: halting on the blank tape |
| `sort` | `property`: an id from `PROPERTIES` | Machines sorted by a property; twins stay together or not |
| `limit` | `m`, `k` (1 to 3) | All inputs that k steps can tell apart |
| `table` | `cols`, `rows` (`q`, `cells`, `say`) | Decidable or not, one row at a time |
| `dominoes` | `sets` (`name`, `tiles`, `seq`, `why`: the reason it cannot close) | Post's dominoes laid one by one |
| `twin` | `tiles`, `orders` | The same tiles as two grammars |

Six more scenes (`examples.ts`) are for folded worked examples. The author gives the case, and the steps are
worked out from it. `start` and `end` are a title, a text and a result.

| `scene` | Fields | What the student sees |
|---|---|---|
| `choices` | `places`, `options`, `endless`, `start`, `end` | One member of a set as a row of choices, counted at each one |
| `run` | `machine`, `input`, `from`, `cells`, `steps`, `watch` (configuration, state, stop), `start`, `end` | A real run on a tape; the build refuses it when the watched thing does not happen |
| `sheet` | `cols`, `rows` (`name`, `cells`, `title`, `text`), `start`, `end` | Rows with their reasons, one at a time; a cell starts with `+` good, `-` bad, `*` the point |
| `chain` | `names`, `known`, `fact` | A known fact travels along several arrows |
| `grow` | `strings`, `test`, `n` or `only`, `end` | A language grows while M runs, and a condition is tested after each string |
| `flip` | `words`, `rows`, `out`, `rule` (swap, next), `start`, `end` | The diagonal of any table |

## Something to make: `ask` and `make`

`diagonal`, `judge`, `order`, `fill` (`cols`, `options`, `rows` with the right option of each cell and the reason),
and `lay` (`tiles`). A wrong answer is met with the case it gets wrong.

## Adding a scene

1. The rule goes in `rules.ts`, with no drawing. The steps go in `scenes.ts`: each step has a title, a reason and
   `draw(width)`, which places boxes, words and wires with `Pen`. An item that keeps its id between steps glides.
2. Add its fields to `spec.ts` and its control to `DecideFigure.tsx`.
3. Add every value a student can pick to `cases()` in `tests/decide.test.js`. The test draws every step at ten
   widths from 246 px and fails on an overlap, a word that does not fit, or text under 11 px.

The chapter's files are written by `content/gate-notes/_checks/toc/_figures10.py`; change that script, never the
JSON. Its tables come from `_decidability.py`, the one source for “is it decidable?” in this course.
