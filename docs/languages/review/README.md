# Fresh eyes: the reviews

Part 27 of [PARTS.md](../PARTS.md). Whoever writes here wrote none of the lessons. One file per part:

| File | Covers | Read at |
|---|---|---|
| [01.md](01.md) | the shared format, then `pl-loops` | launch branch, `b609671`; again at `d215b94e`, `c5d0c10c` and `75afb82d` |
| [02.md](02.md) | the course home and Your next language | PR 697, `8887538`; again at `872e7e4`: its findings are fixed |
| [03.md](03.md) | the six stops of Start and Values | PR 715, `b6780cf`; again at PR 736, `12a09a3d`, and PR 771, `fcabd7b8` |
| [04.md](04.md) | conditions, if and patterns | PR 699, `05eee7a`; again at `0b1cecbc`, `bd7de09b` and PR 787, `ee5ef4a9` |
| [05.md](05.md) | functions, scope, passing, recursion and closures | `75afb82d`; again at PR 791, `23d87c43`, and PR 797, `b62b7385` |
| [06.md](06.md) | arrays, grids, strings, maps and iteration | `fcabd7b8`; again at PR 799, `d7ca7b5f` |
| [07.md](07.md) | memory, records, debugging, errors and files | PR 714, `a13c7ce8`; again at PR 774, `15848455` |
| [08.md](08.md) | modules, testing, projects and the next language | `d3eea25c`; again at PR 796, `3e635509` |
| [23.md](23.md) | the six checkpoints | launch branch, `8024498d`; again at `790b0fa2` and `c9a413a1` |
| [24.md](24.md) | the practice sets of stages 1 to 4 | PR 769, `468f5b1b`; again at `17c5b5f2` |

What comes next, in this order:

1. The last open points: strings, maps and iteration (A13 to A17), modules and projects (P13 to P15).
2. `first-screen.cjs` once more on parts 5, 6 and 8 after they are merged. Loops, recursion and all of part 7 passed on the launch branch `02777ef7` (32 pages, both sizes, seven languages). Part 3 passed again after its merge (launch branch `647fe331`, 30 pages, both sizes, seven languages).
3. The language tracks are reviewed separately, once they are written.

## Where it stands (2026-12-23)

**Twenty-four of the twenty-nine stops have twelve yeses: Loops, the six of Start and Values, conditions, if and patterns** (PR 787), **functions, scope, passing, recursion and closures** (C14's fix is in PR 797, not merged yet), **testing and the next language** (PR 796, not merged yet), **arrays and grids** (PR 799, not merged yet), **and memory, records, debugging, errors and files** (PR 792). All twenty-nine stops of the shared path have been read. The shared faults
E1 to E10, E12 and E13 ([01.md](01.md)) are fixed in the format, so line 11 is now each stop's own: some pictures still have words that are too small, and `first-screen.cjs`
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
| `pl-closures` (third look) | 1 to 12 | | |
| `pl-arrays` (second look) | 1 to 12 | | |
| `pl-grids` (second look) | 1 to 12 | | |
| `pl-strings` (second look) | 1, 2, 4 to 9, 11, 12 | 3, 10 | |
| `pl-maps-sets` (second look) | 1, 4 to 9, 11, 12 | 2, 3, 10 | |
| `pl-iteration` (second look) | 1 to 9, 11, 12 | 10 | |
| `pl-memory` (second look) | 1 to 12 | | |
| `pl-structs` (second look) | 1 to 12 | | |
| `pl-debugging` (second look) | 1 to 12 | | |
| `pl-errors` (second look) | 1 to 12 | | |
| `pl-files` (second look) | 1 to 12 | | |
| `pl-modules` (second look) | 1 to 9, 11, 12 | 10 | |
| `pl-testing` (second look) | 1 to 12 | | |
| `pl-projects` (second look) | 1, 2, 4 to 9, 11, 12 | 3, 10 | |
| `pl-next-language` (second look) | 1 to 12 | | |

The checkpoints and practice sets have no animation and teach nothing new, so lines 2 and 8 don't apply to them:

| | Every line that applies | Still open |
|---|---|---|
| Checkpoints ([23.md](23.md)) | all six | |
| Practice sets ([24.md](24.md)) | all fifteen | |

## What was done, and what was not

This is the first look at the first ten stops. [05.md](05.md), [06.md](06.md) and [07.md](07.md) say what was done for theirs. What the later looks did is in [01.md](01.md), [03.md](03.md), [04.md](04.md), [05.md](05.md), [07.md](07.md), [08.md](08.md), [23.md](23.md) and [24.md](24.md).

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
