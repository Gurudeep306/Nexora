# Fresh eyes: the reviews

Part 27 of [PARTS.md](../PARTS.md). Whoever writes here wrote none of the lessons. One file per part:

| File | Covers | Read at |
|---|---|---|
| [01.md](01.md) | the shared format, then `pl-loops` | launch branch, `b609671`; again at `d215b94e`, `c5d0c10c` and `75afb82d` |
| [02.md](02.md) | the course home and Your next language | PR 697, `8887538`; again at `872e7e4`: its findings are fixed |
| [03.md](03.md) | the six stops of Start and Values | PR 715, `b6780cf`; again at PR 736, `12a09a3d`, and PR 771, `fcabd7b8` |
| [04.md](04.md) | conditions, if and patterns | PR 699, `05eee7a`; again at `0b1cecbc`, `bd7de09b` and PR 787, `ee5ef4a9` |
| [05.md](05.md) | functions, scope, passing, recursion and closures | `75afb82d` |
| [06.md](06.md) | arrays, grids, strings, maps and iteration | `fcabd7b8` |
| [07.md](07.md) | memory, records, debugging, errors and files | PR 714, `a13c7ce8`; again at PR 774, `15848455` |
| [08.md](08.md) | modules, testing, projects and the next language | `d3eea25c` |
| [23.md](23.md) | the six checkpoints | launch branch, `8024498d` |
| [24.md](24.md) | the practice sets of stages 1 to 4 | PR 769, `468f5b1b` |

What comes next, in this order:

1. Parts 5, 6 and 8 again when their fixes are in, and the same for the checkpoints and the practice sets.
2. `first-screen.cjs` once more on part 7 (PR 774) after it is merged, because the player's layout changed in `f28ff06b`. Part 3 passed again after its merge (launch branch `647fe331`, 30 pages, both sizes, seven languages).
3. The language tracks are reviewed separately, once they are written.

## Where it stands (2026-12-23)

**Nineteen stops have twelve yeses: Loops, the six of Start and Values, conditions, if and patterns** once PR 787 is in the launch branch, **functions, scope, passing and recursion** once PR 791 is, **and memory, records, debugging, errors and files** once PR 774 is. All twenty-nine stops of the shared path have been read. The shared faults
E1 to E10 and E12 ([01.md](01.md)) are fixed in the format, so line 11 is now each stop's own: some pictures still have words that are too small, and `first-screen.cjs`
measures them.  Numbers in the tables are the lines of the quality bar, PLAN §9.

| Stop | Yes | Not yet | Not judged |
|---|---|---|---|
| `pl-loops` (third look) | 1 to 12 | | |
| `pl-first-program` (third look) | 1 to 12 | | |
| `pl-variables` (third look) | 1 to 12 | | |
| `pl-numbers` (third look) | 1 to 12 | | |
| `pl-bits` (third look) | 1 to 12 | | |
| `pl-text` (third look) | 1 to 12 | | |
| `pl-input-output` (third look) | 1 to 12 | | |
| `pl-conditions` (fourth look) | 1 to 12 | | |
| `pl-if` (fourth look) | 1 to 12 | | |
| `pl-patterns` (fourth look) | 1 to 12 | | |
| `pl-functions` (second look) | 1 to 12 | | |
| `pl-scope` (second look) | 1 to 12 | | |
| `pl-passing` (second look) | 1 to 12 | | |
| `pl-recursion` (second look) | 1 to 12 | | |
| `pl-closures` (second look) | 1 to 9, 11, 12 | 10 | |
| `pl-arrays` | 1, 4 to 9, 12 | 2, 3, 10, 11 | |
| `pl-grids` | 1, 2, 5 to 9, 12 | 3, 4, 10, 11 | |
| `pl-strings` | 1, 3 to 9, 12 | 2, 10, 11 | |
| `pl-maps-sets` | 1, 3, 7 to 9, 12 | 2, 4, 5, 6, 10, 11 | |
| `pl-iteration` | 1, 5, 7 to 9, 12 | 2, 3, 4, 6, 10, 11 | |
| `pl-memory` (second look) | 1 to 12 | | |
| `pl-structs` (second look) | 1 to 12 | | |
| `pl-debugging` (second look) | 1 to 12 | | |
| `pl-errors` (second look) | 1 to 12 | | |
| `pl-files` (second look) | 1 to 12 | | |
| `pl-modules` | 1, 4 to 10, 12 | 2, 3, 11 | |
| `pl-testing` | 4 to 6, 8 to 12 | 1, 2, 3, 7 | |
| `pl-projects` | 1, 4, 7 to 12 | 2, 3, 5, 6 | |
| `pl-next-language` | 1, 4, 5, 7 to 12 | 2, 3, 6 | |

The checkpoints and practice sets have no animation and teach nothing new, so lines 2 and 8 don't apply to them:

| | Every line that applies | Still open |
|---|---|---|
| Checkpoints ([23.md](23.md)) | Values | Decide and repeat, Functions, Collections, Memory and records, When things go wrong |
| Practice sets ([24.md](24.md)) | nine of fifteen | Conditions, If, Loops, Functions, Scope, Recursion |

## What was done, and what was not

This is the first look at the first ten stops. [05.md](05.md), [06.md](06.md) and [07.md](07.md) say what was done for theirs. What the later looks did is in [01.md](01.md), [03.md](03.md), [04.md](04.md) and [07.md](07.md).

Done:

- The pages, questions and Python version of all ten stops were read, and parts of one other language for each.
- `verify.mjs` ran on all ten stops and passed. That was before the last commits of parts 3 and 4; their own checks cover those.
- Every page's animation was looked at in Python, light, at three steps including the last. Seventeen runs with an odd
  input (0, 1, one item, all negative, a Hindi word) in Go, Rust and C.
- On `pl-loops/while` in Go: a wrong prediction, the mistake, and a task sent in unsolved.
- axe on ten pages, one or more per stop: at 390 px dark in Python on all ten, at 1280 px light in Go on nine. No violations.
- Go code through `gofmt`, Rust through `clippy`, Python through `ruff`. C, C++, Java and JavaScript style was only read.

Not done yet, so lines 11 and 12 stay open: a pass with the keyboard alone, a look at whether reduced motion is right, every step of
every animation, and a wrong answer to every question. These come with the second look, when the second format is in.

A yes on line 8 means that the books and the official source are named in the lesson; the books themselves were not opened.
