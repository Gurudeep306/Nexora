# Fresh eyes: the reviews

Part 27 of [PARTS.md](../PARTS.md). Whoever writes here wrote none of the lessons. One file per part:

| File | Covers | Read at |
|---|---|---|
| [01.md](01.md) | the shared format, then `pl-loops` | launch branch, `b609671`; again at `d215b94e`, `c5d0c10c`, `75afb82d` and, with the ten steps, PR 804, `c38c9ab1a`, `65cee14a` |
| [02.md](02.md) | the course home and Your next language | PR 697, `8887538`; again at `872e7e4`: its findings are fixed |
| [03.md](03.md) | the six stops of Start and Values | PR 715, `b6780cf`; again at PR 736, `12a09a3d`, and PR 771, `fcabd7b8`; with the ten steps, PR 815, `0ab56348`, and `e5446efd`; fresh look with the ten steps, `9fd7a3ac`; the fixes at `b25e34d5` |
| [04.md](04.md) | conditions, if and patterns | PR 699, `05eee7a`; again at `0b1cecbc`, `bd7de09b` and PR 787, `ee5ef4a9`; with the ten steps, PR 817, `e5446efd`; fresh look with the ten steps, `9fd7a3ac`; the fixes at `b25e34d5` |
| [05.md](05.md) | functions, scope, passing, recursion and closures | `75afb82d`; again at PR 791, `23d87c43`, and PR 797, `b62b7385`; fresh look with the ten steps, `9fd7a3ac` |
| [06.md](06.md) | arrays, grids, strings, maps and iteration | `fcabd7b8`; again at PR 799, `d7ca7b5f`, and PR 802, `177c6a5d`; fresh look with the ten steps, `9fd7a3ac`; the fixes at `b25e34d5` |
| [07.md](07.md) | memory, records, debugging, errors and files | PR 714, `a13c7ce8`; again at PR 774, `15848455`; fresh look with the ten steps, `9fd7a3ac`; the fixes at `b25e34d5` |
| [08.md](08.md) | modules, testing, projects and the next language | `d3eea25c`; again at PR 796, `3e635509` and `6452f48c`; fresh look with the ten steps, `9fd7a3ac`; the fixes at `b25e34d5` |
| [09.md](09.md) | the C++ track | PR 844, `99d6bc75` |
| [10.md](10.md) | the Python track | launch branch, `c46d7ebfd`; all twelve lines at `9fd7a3ac`; the corrections at `b25e34d5` |
| [11.md](11.md) | the Java track | launch branch, `9fd7a3ac`; the corrections at `b25e34d5` |
| [12.md](12.md) | the C track | launch branch, `9fd7a3ac`; again at PR 846, `05f64291` |
| [13.md](13.md) | the JavaScript track | launch branch, `9fd7a3ac`; the corrections at `b25e34d5` |
| [14.md](14.md) | the Go track | launch branch, `9fd7a3ac`; the corrections at `b25e34d5` |
| [15.md](15.md) | the Rust track | launch branch, `a2b014db`; again at PR 845, `10e45c13` |
| [20.md](20.md) | syntax atlas A: thirteen languages, one page each | PR 801, `54b75320b`; again at `30c1fbf07` and `d946001ee` |
| [21.md](21.md) | syntax atlas B: twelve languages, one page each | PR 809, `089c79863`; again at `ad4e0916` |
| [23.md](23.md) | the six checkpoints | launch branch, `8024498d`; again at `790b0fa2` and `c9a413a1` |
| [24.md](24.md) | the practice sets of stages 1 to 4 | PR 769, `468f5b1b`; again at `17c5b5f2` |
| [25.md](25.md) | the practice sets of the twelve later stops | launch branch, `9fd7a3ac`; the fixes at `b25e34d5` |

What comes next, in this order:

1. Two small points, G21 and G22 (below).
2. The language tracks, once each has its ten steps. C is ready.

## The ten steps and the thirteenth line (2026-12-24)

gurudeep asked for a flow of ten steps in every lesson, and for one question after each: *would a first-time reader know what this is, why it exists, how it works and when to use it?*
The steps are judged for a stop as a whole, the question for every page. A yes from before stands for every line that the change doesn't touch. New text opens lines 4, 6, 8, 9, 10 and 11 again.

| Step | It is there when |
|---|---|
| 1 Scene | Anyone can picture it, no programming word is in it, and the lesson's own program solves that same situation |
| 2 What people did before | It says what they did and what it cost, with a number or a failure. History has a source; otherwise it says "without it" |
| 3 The idea | One or two sentences and a picture. Each part of the comparison matches a part of the code, and it says where it stops matching |
| 4 The words | Each is explained before it is used, also in captions, buttons and notes beside the code |
| 5 Building up | The smallest case first, one new thing at a time |
| 6 The rule | Only after the picture, with a why for every line |
| 7 A worked run | Real values, every step, the same as the real output in all seven languages |
| 8 Use | Two real uses with a source, and one case where it is the wrong tool |
| 9 Mistakes and recap | What you did, what you see, what to do instead. The recap reads in under a minute and says nothing new |
| 10 Exercises | They come last. The one question inside an animation may stay. Predict-then-run may stand before the worked run, but after the rule |

**Line 13:** the reviewer reads only the page, as a beginner, and points at one sentence each for *what*, *why*, *how* and *when*. One missing means no.

**Style:** points, no block over three lines at 390 px, no picture that explains nothing. Every old animation, exercise, id and link is still there.
Limits agreed with the authors: the old blocks keep about 150 words a page; the new parts have 80 to 420 words, and a point has at most 24 (30 for the scene).

## Where it stands (2026-12-25)

All shared stops but Loops were read again from the start, by someone who had not seen them. Of the twenty points they found, G1 to G20, all are fixed, and the fixes were looked at. **All twenty-nine shared stops have line 13 and the ten steps**, but for one question in `pl-text`.

| Lessons | Line 13 and the ten steps | Still open |
|---|---|---|
| Loops ([01.md](01.md)) | yes | |
| Start and Values, six stops ([03.md](03.md)) | yes | small: G21 in `pl-text` |
| Conditions, if and patterns ([04.md](04.md)) | yes | |
| Functions, five stops ([05.md](05.md)) | yes | |
| Collections, five stops ([06.md](06.md)) | yes | |
| Memory and files, five stops ([07.md](07.md)) | yes | small: G22 in `pl-memory` |
| Real programs, four stops ([08.md](08.md)) | yes | |
| The C++ track ([09.md](09.md)) | yes, but for the pages in its list | its 17 points |
| The Python track ([10.md](10.md)) | yes | |
| The Java track ([11.md](11.md)) | yes | |
| The C track ([12.md](12.md)) | yes | C28, C29 (wording) |
| The JavaScript track ([13.md](13.md)) | yes | |
| The Go track ([14.md](14.md)) | yes | |
| The Rust track ([15.md](15.md)) | yes | |

The 20 points of the fresh look at the shared stops, P8 to P15, J1 to J5, S1 to S8 and the Go track's G1 to G11 were
fixed on the launch branch on 2026-12-25, after the files that list them were written.

The table below holds the older looks at lines 1 to 12. Where the two differ, the newer one above counts.

The shared faults
E1 to E10, E12 and E13 ([01.md](01.md)) are fixed in the format. Numbers in the tables are the lines of the quality bar, PLAN §9.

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
| `pl-strings` (third look) | 1 to 12 | | |
| `pl-maps-sets` (third look) | 1 to 12 | | |
| `pl-iteration` (third look) | 1 to 12 | | |
| `pl-memory` (second look) | 1 to 12 | | |
| `pl-structs` (second look) | 1 to 12 | | |
| `pl-debugging` (second look) | 1 to 12 | | |
| `pl-errors` (second look) | 1 to 12 | | |
| `pl-files` (second look) | 1 to 12 | | |
| `pl-modules` (third look) | 1 to 12 | | |
| `pl-testing` (second look) | 1 to 12 | | |
| `pl-projects` (third look) | 1 to 12 | | |
| `pl-next-language` (second look) | 1 to 12 | | |

The checkpoints and practice sets have no animation and teach nothing new, so lines 2 and 8 don't apply to them:

| | Every line that applies | Still open |
|---|---|---|
| Checkpoints ([23.md](23.md)) | all six | |
| Practice sets ([24.md](24.md)) | all fifteen | |
| Practice sets of the later stops ([25.md](25.md)) | all twelve | |

An atlas page is a reference, one program and one line for each stop, so lines 2, 3 and 5 don't apply to it:

| | Yes | Not yet |
|---|---|---|
| Syntax atlas A ([20.md](20.md)) | 1, 4, 6 to 12: all that apply | |
| Syntax atlas B ([21.md](21.md)) | 1, 4, 6 to 12: all that apply | |

## What was done, and what was not

This is the first look at the first ten stops. [05.md](05.md), [06.md](06.md) and [07.md](07.md) say what was done for theirs. What the later looks did is in [01.md](01.md), [03.md](03.md), [04.md](04.md), [05.md](05.md), [07.md](07.md), [08.md](08.md), [23.md](23.md), [24.md](24.md) and [25.md](25.md), and in the newest section of [06.md](06.md).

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
