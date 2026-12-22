# Fresh eyes: the reviews

Part 27 of [PARTS.md](../PARTS.md). Whoever writes here wrote none of the lessons. One file per part:

| File | Covers | Read at |
|---|---|---|
| [01.md](01.md) | the shared format, then `pl-loops` | launch branch, `b609671`; again at `d215b94e` and `c5d0c10c` |
| [02.md](02.md) | the course home and Your next language | PR 697, `8887538`; again at `872e7e4`: its findings are fixed |
| [03.md](03.md) | the six stops of Start and Values | PR 715, `b6780cf` |
| [04.md](04.md) | conditions, if and patterns | PR 699, `05eee7a` |

## Where it stands (2026-12-22)

**No stop has twelve yeses yet, so none can launch.** The gaps are few and the same ones come back: the first
screen, replies to wrong answers, and tasks that printing the answer passes. Most of them are the second lesson
format, which has landed since. Loops is in that format now and is closest:
ten of twelve. **Two faults in the code editor block every stop** (E1 and E2 in [01.md](01.md)): it loses `f`, `[` and `]`, and in
Python Enter after a colon inserts a word. Numbers in the tables are the lines of the quality bar, PLAN §9.

| Stop | Yes | Not yet | Not judged |
|---|---|---|---|
| `pl-loops` (second look) | 1, 2, 3, 4, 6, 7, 8, 9, 10, 12 | 5, 11 | |
| `pl-first-program` | 1, 4, 6, 8 | 2, 3, 5, 7, 9, 10 | 11, 12 |
| `pl-variables` | 1, 4, 6, 8 | 2, 3, 5, 7, 9, 10 | 11, 12 |
| `pl-numbers` | 1, 4, 6, 8, 9 | 2, 3, 5, 7, 10 | 11, 12 |
| `pl-bits` | 1, 4, 6, 8, 9 | 2, 3, 5, 7, 10 | 11, 12 |
| `pl-text` | 1, 4, 6, 8, 9 | 2, 3, 5, 7, 10 | 11, 12 |
| `pl-input-output` | 1, 4, 6, 8, 9 | 3, 5, 7, 10 | 2, 11, 12 |
| `pl-conditions` | 1, 3, 6, 8 | 2, 4, 5, 9, 10 | 7, 11, 12 |
| `pl-if` | 1, 3, 8 | 2, 4, 5, 6, 7, 9, 10 | 11, 12 |
| `pl-patterns` | 1, 3, 4, 6, 8 | 2, 5, 9, 10 | 7, 11, 12 |

## What was done, and what was not

This is the first look. What the second look at Loops did is in [01.md](01.md).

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
