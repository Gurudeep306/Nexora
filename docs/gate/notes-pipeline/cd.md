# Compiler Design (`cd`): the job book

The plan for a complete GATE Compiler Design course, and how separate sessions build it at the same time. Read this
first, then:

| File | What it holds |
|---|---|
| [`docs/gate/cd/OUTLINE.md`](../../gate/cd/OUTLINE.md) | Every lesson, every kind of problem with its animation, and the exact past questions (PYQs) in each |
| [`docs/gate/cd/BENCHMARK.md`](../../gate/cd/BENCHMARK.md) | The quality bar: that of the TOC course, and what this subject adds |
| [`docs/ui/compiler-figures.md`](../../ui/compiler-figures.md) | How to make a figure |
| [`README.md`](README.md) | The pipeline: folders, frontmatter, checks, pull requests |

**Where they differ, this order wins: the owner's words below, then `cd/BENCHMARK.md`, `toc/BENCHMARK.md`, this file,
then `README.md` and `content/gate-notes/_style.md`.** The pipeline's length rules (6,000 words, 15 examples a lesson) do
not apply. The finished model is the TOC course: `content/gate-notes/toc/` and `/courses/toc`.

## What the owner asked for (2026-12-23, and the TOC wishes that carry over)

- The best Compiler Design course on the internet: intuitive, full of diagrams and animations, professionally built.
- Complete for GATE, no topic left out, and closely tied to the PYQs.
- To the point, not a heavy notes course. As many examples and animations as useful, folded so the page stays short.
- As many tricks as useful, in the lessons and under the PYQs.
- After writing, go through every part again: nothing missing, everything checked.
- Every part to the same quality. All lessons go live together, as the entire subject.

## How a lesson opens (2026-12-24)

Chapters 1 to 13 follow the site's teaching flow (`docs/teaching/FLOW.md`, `flow: true` in each `_meta.json`): an
everyday hook, `:::why`, a story scene, `:::terms`, one small example by hand, then the lesson as before, with
`:::world` and a **Picture it:** line before each **Spot it:**. Chapter 14 is revision and opens with the whole story.

- Story scenes (`viz/cd-story-*.json`) are written by `_checks/cd/chNN_stories.py` with `_stories.py`, never by hand:
  `python3 content/gate-notes/_checks/cd/ch05_stories.py --write`. Look at them wide and at 330 px, light and dark.
- `ch11_lessons.py` and `_lib12.py` read the code printed in the lessons: a new code block there must fit them.

## The syllabus

The official GATE 2027 CS paper names: lexical analysis, parsing, syntax-directed translation; runtime environments;
intermediate code generation; local optimisation; data-flow analyses: constant propagation, liveness analysis, common
subexpression elimination ([source](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf)).

In our bank it carries 4 to 8 marks in every paper from 2016 to 2026. Those years hold 69 of the 214 questions, most
of them on parsing, translation, liveness and basic blocks.

| Not named in the syllabus | How the course treats it |
|---|---|
| Register allocation, code generation | GATE support: 8 PYQs, the last in 2017. Chapter 13, short |
| Linking and loading | GATE support: one lesson; old papers |
| Operator precedence parsing | GATE, low priority: one short lesson |
| Garbage collection | One category |
| Reaching definitions, φ-functions | GATE support: needed to understand what is named |
| LR(k) for k > 1, GLR, instruction scheduling, loop vectorising, type inference | Left out |

## The order, and why

Strong courses agree on the spine: scanning, top-down, bottom-up, semantic analysis, intermediate code, runtime,
optimisation, registers ([Stanford CS143](https://web.stanford.edu/class/archive/cs/cs143/cs143.1112/syllabus.html),
[Cornell CS 4120](https://www.cs.cornell.edu/courses/cs4120/2022sp/schedule.html),
[IISc on NPTEL](https://arctest.dev.nptel.ac.in/content/syllabus_pdf/106108052.pdf)). This course makes four choices:

1. **Grammar repair is its own chapter**, before any parser: precedence, ambiguity and left recursion have 27 PYQs.
2. **Bottom-up parsing is two chapters.** Items, goto and LR(0) conflicts first; SLR, LALR and CLR as three answers to one
   question: when may the parser reduce?
3. **Scope and parameter passing stand apart from activation records**: 20 PYQs, all "what does it print?".
4. **Liveness comes before the other analyses**: it is asked most, and registers need it.

The TOC course already teaches regular expressions, NFA to DFA, derivations and ambiguity. Say in one line what is needed
and link (`lesson:toc/<id>`); never teach it again.

## The parts

Each part is one session, one branch and its own folders. No two parts share a lesson, a category, a PYQ or a views file.

| Part | Folder | Lessons | Categories | PYQs | Views file | Figures it needs first |
|---|---|---|---|---|---|---|
| **A** Compiler and scanner | `01-compiler-pipeline`, `02-lexical-analysis` | 5 | 15 | 31 | `pipeline.ts`, `lexer.ts` | a statement through the phases; scanner with two pointers |
| **B** Grammars | `03-grammars-for-parsing` | 4 | 16 | 27 | `repair.ts` | who-can-stand-first graph; rules rewritten; most trees exist in `grammars.md` |
| **C** Top-down | `04-top-down-parsing` | 4 | 12 | 29 | `ll.ts` | sets filling; the table filling; the run exists |
| **D** Bottom-up | `05-bottom-up-parsing` | 4 | 12 | 15 | `lr0.ts` | shift-reduce with handle; item set growing; automaton |
| **E** SLR, LALR, CLR | `06-lr-parsers` | 3 | 10 | 14 | `lr.ts` | lookaheads carried; states sliding together; ACTION table |
| **F** Translation | `07-syntax-directed-translation` | 4 | 12 | 25 | `attributes.ts` | tree with values rising and types going across; output line |
| **G** Intermediate code | `08-intermediate-code` | 4 | 12 | 14 | `code.ts` | code written from a tree; three tables; jump lists |
| **H** Runtime, scope, parameters | `09-runtime-environments`, `10-scope-and-parameters` | 5 | 15 | 34 | `runtime.ts`, `scope.ts` | a small interpreter: call stack, links, five passing rules |
| **I** Blocks and local optimisation | `11-local-optimisation` | 3 | 10 | 11 | `blocks.ts` | leaders and flow graph; DAG growing; block rewritten |
| **J** Data flow and registers | `12-data-flow-analysis`, `13-registers` | 5 | 15 | 14 | `flow.ts`, `registers.ts` | sets moving over a flow graph; live ranges as bars |
| **K** Revision and joining | `14-revision` | 2 | 3 | 0 | none | none |

### When each part can start

1. **A to J can all start at once**, each branch from the shared branch. None waits for another. "Needs first" in the
   outline is what a student reads first, not what a session waits for.
2. D and E both use `compiler/grammar.ts`, which is finished: items, automata and conflicts of all four methods.
   I and J both draw a flow graph of blocks. **Part I owns the drawing** (`flowGraph` in `compiler/draw.ts`) and pushes
   it as its first commit; J may start with chapter 13 and takes it from the shared branch.
3. **K finishes last**, once A to J are on the shared branch.

### How the subject goes live: all at once

- **The shared branch is `claude/project-thread-9hc192`.** The session that planned the course looks after it. Start your
  branch from it. When your part is finished and its checks pass, push your own branch and report it ready; the shared
  branch's session merges it in.
- **No part merges to `main` alone.** Merging to `main` deploys the live site.
- Generated files are built again on the shared branch. Commit them on yours only if a check needs them.

### Rules that keep the parts apart

**Yours alone:** your chapter folders (lessons, `_meta.json`, `practice.json`); `_checks/cd/chNN_*.py` and
`_checks/cd/_libNN.py`; `_errata/cd-NN.md`; figure files `machines/cd-NN-…`; your views files and `compiler/<chapter>/`.

| Shared file | Rule |
|---|---|
| `_checks/cd/cdlib.py`, `compiler/grammar.ts`, `view.ts`, `CompilerFigure.tsx`, `spec.ts`, `compiler.css`, both `BENCHMARK.md` | Frozen. If one needs a change, make it a small commit of its own and report it, so the other parts get it |
| `compiler/draw.ts` | Add a function; never change one |
| `src/gate/solutions/<paper>.json` | Edit only your own question ids; never reformat the file |
| `docs/gate/cd/OUTLINE.md` | Edit only your own chapters and their rows in the table |
| `content/nexus/cd.json`, `AGENTS.md`, `cd/_meta.json`, this file | The shared branch only |
| `src/gate/notes/*.json`, `cd/_coverage.md`, `content/courses/_tree.json`, `client/src/lib/site-counts.json` | Built by scripts; run them again, never merge by hand |

- **Links between parts:** `lesson:<id>` fails the build until that lesson exists. Name an unfinished lesson in plain
  words; Part K turns those into links.
- **Lesson ids are fixed** in the outline.

### Order of work inside a part

1. Read the four files above, two TOC lessons in the browser, and every one of your PYQs in full with its solution.
2. Work out every key by program. Build the views. Write one lesson completely and hold it against the benchmark.
3. Write the rest, then the second pass the owner asked for: missing kinds of question, examples, tricks, figures.
4. Run the checks of `toc/BENCHMARK.md` §8, look at every figure at 1280 px and 360 px in both modes, push, report.

### Part K: joining

Turn plain names into links; link every lesson to its concept in `content/nexus/cd.json` and set `notesSubject` and
`syllabus` there; write the revision lessons and the tests; check that `_coverage.md` says 214 of 214; read all lessons in
order as a student would and list anything below the bar; set the subject to `published`; one pull request to `main`.

## Past questions

- Use only questions in `src/gate/questions.json`, by id. **Never type a year, a question or a key from memory.**
- Every PYQ in your part is embedded once with `:::pyq`, in the category the outline gives it. Moving one to a better
  category of yours is fine: change the outline on the same branch.
- **Work out every key again** in your check script. In the bank 88 keys are marked official and 126 solved.
- A key you can show is wrong goes in `content/gate-notes/_errata/cd-NN.md` with the proof. Do not edit
  `questions.json` or `src/gate/fixes/`.
- Every solution needs its trick (the `shortcut` field): 51 of the 214 have one today, and those need the new form too.
- 17 questions are flagged. Tell the student plainly when a printed question is flawed:

| Question | What to know |
|---|---|
| `cse-1991-a-1-xi` | 6 memory accesses without storing the result, 7 with it |
| `cse-1991-a-3-x` | Option D is debatable |
| `cse-1991-b-10-b` | Several right answers; ours changes only the right sides |
| `cse-1992-a-2-xiii` | Options A and B were garbled in the scan and restored |
| `cse-1995-a-46` | No option is the usual left-to-right postfix; B is accepted |
| `cse-1995-b-58-b` | Some count `2.5A` as a lexical error |
| `cse-1999-a-40` | Without useless symbols such a grammar is always ambiguous (A); the accepted key is C |
| `cse-2002-a-18` | Aliasing is the real difference and is not an option; D is accepted |
| `cse-2003-cs-18` | Published keys differ (B or C) |
| `cse-2004-cs-38` | The caret in the options is faint in the scan |
| `cse-2005-cs-14` | Left recursive and also ambiguous; B is accepted |
| `cse-2005-cs-60` | Option D cannot be read in the reprint |
| `cse-2005-cs-61` | Disputed: `fro(…)` is a valid call to an undeclared function in old C |
| `cse-2005-cs-83b` | Misprints in the reprint |
| `cse-2006-cs-55` | The code is blurred in the scan; aliasing breaks S1 |
| `cse-2006-cs-58` | The second index is read as `$` |
| `cse-2015-1-cs-55` | 8 is the key; 7 if the result has a name of its own |

## Checking

- `cdlib.py` holds the grammar tools. Your own tools (a tokenizer, an evaluator, an interpreter with five passing rules, a
  data-flow solver) go in `_libNN.py`. The same facts in the figures come from TypeScript, so a test compares the two on
  many inputs, as `tests/compiler-figures.test.js` does for grammars.
- Check a small procedure by a second method: liveness by walking all paths, registers by trying every order, a
  repaired grammar by listing all strings up to length 6.
- Books, for facts only: Aho, Lam, Sethi and Ullman, *Compilers*; Cooper and Torczon, *Engineering a Compiler*; Appel,
  *Modern Compiler Implementation*. Write everything in our own words with our own examples. The third-party handwritten
  notes are not used (`docs/kb/README.md`).
