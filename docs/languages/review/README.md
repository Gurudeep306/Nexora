# Fresh eyes: the reviews

Part 27 of [PARTS.md](../PARTS.md). Whoever writes here wrote none of the lessons. One file per part:

| File | Covers | Read at |
|---|---|---|
| [01.md](01.md) | the shared format, then `pl-loops` | launch branch, `b609671`; again at `d215b94e` and `c5d0c10c` |
| [02.md](02.md) | the course home and Your next language | PR 697, `8887538`; again at `872e7e4`: its findings are fixed |
| [03.md](03.md) | the six stops of Start and Values | PR 715, `b6780cf`; again at PR 736, `12a09a3d` |
| [04.md](04.md) | conditions, if and patterns | PR 699, `05eee7a`; again at `0b1cecbc` and `bd7de09b` |
| [07.md](07.md) | memory, records, debugging, errors and files | PR 714, `a13c7ce8` |

## Where it stands (2026-12-23)

**No stop has twelve yeses yet, so none can launch.** All fifteen stops that were read are in the
second format now, with nine to eleven of twelve. **Line 11 is open for every stop, because of shared faults** ([01.md](01.md)): some pictures shrink until
their words can't be read (E10), and Enter in the code box takes a word from the list (E12, fixed, waiting to be merged). The Loops thread reports E1 to E9 as fixed on the
launch branch; they get another look together with E10. Numbers in the tables are the lines of the quality bar, PLAN §9.

| Stop | Yes | Not yet | Not judged |
|---|---|---|---|
| `pl-loops` (second look) | 1, 2, 3, 4, 6, 7, 8, 9, 10, 12 | 5, 11 | |
| `pl-first-program` (second look) | 1 to 10, 12 | 11 | |
| `pl-variables` (second look) | 1, 3 to 10, 12 | 2, 11 | |
| `pl-numbers` (second look) | 1 to 4, 6 to 10, 12 | 5, 11 | |
| `pl-bits` (second look) | 1, 3 to 10, 12 | 2, 11 | |
| `pl-text` (second look) | 1 to 10, 12 | 11 | |
| `pl-input-output` (second look) | 1, 3 to 10, 12 | 2, 11 | |
| `pl-conditions` (third look) | 1 to 10, 12 | 11 | |
| `pl-if` (third look) | 1 to 10, 12 | 11 | |
| `pl-patterns` (third look) | 1 to 10, 12 | 11 | |
| `pl-memory` | 1, 3 to 6, 8 to 10, 12 | 2, 7, 11 | |
| `pl-structs` | 1, 3 to 10, 12 | 2, 11 | |
| `pl-debugging` | 1, 2, 4 to 10, 12 | 3, 11 | |
| `pl-errors` | 1, 3 to 5, 7 to 10, 12 | 2, 6, 11 | |
| `pl-files` | 1, 4 to 10, 12 | 2, 3, 11 | |

## What was done, and what was not

This is the first look at the first ten stops. [07.md](07.md) says what was done for its five. What the later looks did is in [01.md](01.md), [03.md](03.md) and [04.md](04.md).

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
