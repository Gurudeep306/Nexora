# Logic figures: switches, clauses and a small world

The live figures of Discrete Mathematics, chapters 1 and 2. The reader switches letters, takes premises away, cuts a cube with clauses, or arranges pieces on a
board while sentences turn true or false. Nothing is recorded and no verdict is typed. Code: `client/src/motion/logic/`. The plan of the course:
[`docs/gate/dm/LIVE.md`](../gate/dm/LIVE.md).

**Look first:** `npm run client:dev`, then `/viz-lab?machine=dm/dm-01-falsify`, `/viz-lab?machine=dm/dm-01-forms` and `/viz-lab?machine=dm/dm-02-order`. A **new**
figure file shows up only after the dev server is started again.

## Files

A file lies in `content/gate-notes/dm/machines/dm-NN-name.json` and is shown with `:::machine{#fig-name spec="dm-NN-name" depth="quick"}`. The notes build refuses a file
that is not sound: a formula that cannot be read, a task that is done before it begins, an answer that does not solve its task.

`{ "kind": "logic", "view": "…", "title": "…", "hint": "…", "items": [{ "name": "…", … }] }`, with 1 to 6 items:

| `view` | Each item holds | The reader |
|---|---|---|
| `tree` | `text`; `means` (what the letters stand for) | switches letters; truth climbs the tree level by level; every world at the side |
| `same` | `all`: 2 to 4 formulas, compared with the first | finds the worlds where they differ, or none; writes another formula in place of one |
| `falsify` | `text` | wishes the formula false and follows what is forced; chooses where nothing is; every way has to clash |
| `argue` | `premises` (a formula, or `[formula, "what was said"]`), `then`, `means` | switches premises on; worlds fall away; a red one is a counterexample. Without `then`: who can be telling the truth? |
| `cube` | `clauses`, or `ones` (eight digits, TTT to FFF) | turns the eight worlds; a clause cuts a face, an edge or a corner; or taps corners and reads DNF and CNF |
| `kit` | `kit`: `not and or imp iff xor nand nor T F` | builds the 16 functions of p and q round by round |
| `resolve` | `clauses`, `about` | resolves cards until □ |

`{ "kind": "world", "title": "…", "scenes": […] }`. A scene:

| Field | Does |
|---|---|
| `pieces` | `"a big red cube 2,3"`: name a to f, size, colour, shape, column from the left and row from the front (1 to 5) |
| `says` | 1 to 4 sentences. Words: `Cube Ball Cone Big Small Red Blue White`, `LeftOf RightOf Behind InFront Bigger`, and `R` for the arrows |
| `arrows`, `links` | Arrows can be drawn; `"a>b"` are there at the start, `"a>a"` is a loop |
| `want`, `task`, `answer` | The values to reach, what to try, and a world that does it: `{ "pieces": […], "links": […] }` |
| `"answer": "never"`, `why` | No world does it, and the reason. Only for what is **proved** impossible in every finite world, never for "hard to find" |

## How it is built

- **Rules** (`rules/`, plain TypeScript): `tree.ts` (layout and reasons), `force.ts` (making a formula false), `clauses.ts`, `kit.ts`, `cube.ts`, `world.ts`. Formulas are read by the
  engines of the two Labs (`gate/notes/labs/logicLogic.ts`, `predLogic.ts`).
- **The second engine** is `content/gate-notes/_checks/dm/_live_vectors.py`, on `logiclib.py` and `predlib.py`. `tests/logic-figures.test.js` compares the two on every file and on random
  cases, tries every small world against each `never`, and checks that each figure stands in a lesson.
- **The shell** (caption, sentence, playing until the reader takes over) is `chip/shell.tsx`, shared with Digital Logic. Yellow is true, grey is false, red is where something breaks.
- **The board** (`live/World3D.tsx`) stands on the live 3D base ([live-3d.md](live-3d.md)). It turns only a little, so that left stays left. The flat board in `WorldFigure.tsx` does everything
  too, for devices without WebGL.
