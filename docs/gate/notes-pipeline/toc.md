# Theory of Computation (`toc`): the job book

The plan for a complete GATE Theory of Computation course, taught from zero, and how separate
sessions build it at the same time. Read this first, then:

| File | What it holds |
|---|---|
| `docs/gate/toc/OUTLINE.md` | Every lesson, every problem category with its animation, and the exact past questions (PYQs) in each |
| `docs/gate/toc/BENCHMARK.md` | The quality bar, set by the finished DFA lessons (written by the benchmark part; if it is missing, that part has not finished: do not start) |
| [`README.md`](README.md) | The pipeline: folders, frontmatter, checks, pull requests |

**Where they differ, this order wins: the owner's words below, then `BENCHMARK.md`, then this file,
then `README.md` and `content/gate-notes/_style.md`.** For `toc`, the pipeline's length rules
(6,000 words, 15 examples a lesson) and the style guide's "fuller, bulky explanations" do not apply.

## What the owner asked for (2026-12-22)

- Not a heavy notes course. Short, to the point, taught like a top GATE teacher.
- From zero to advanced, the whole subject, every chapter to the same depth. DFA was only an example.
- Each topic shown by its **categories of problems**, each category animated properly.
- Connected to all the PYQs, with questions of our own.
- One quality bar for every part, and a premium look.

## The syllabus

The official GATE 2027 CS paper (IIT Madras), section 6, has the same topics as 2026: regular
expressions and finite automata; context-free grammars and push-down automata; regular and
context-free languages, pumping lemma; Turing machines and undecidability.
Sources: [GATE 2027 CS syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf),
[GATE 2026 CS syllabus](https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/CS_2026_Syllabus.pdf).

It is four lines long, so the past questions decide the depth. In our bank TOC carries 5 to 10
marks in every paper from 2016 to 2026 (5 in each 2026 paper), and 85 of its 306 questions are from
those years.

| Topic not named in the syllabus | How the course treats it |
|---|---|
| Myhill–Nerode | GATE support: a short lesson; it explains the "minimum states" questions, and IT 2006 asked it by name |
| CYK | GATE support: a short lesson; no past question fills a table |
| Moore and Mealy machines | GATE, low priority: a short lesson; not asked under TOC since 1997 |
| Context-sensitive languages, LBA | Inside the hierarchy lesson; they appear in options |
| Greibach normal form | One animation inside the normal-forms lesson |
| Post's correspondence problem | Beyond GATE: `scope: beyond` |
| P, NP and NP-completeness | Left out: not in the TOC syllabus; NP questions sit under Algorithms in our bank |

## The order, and why

Strong courses agree on the spine: DFA, NFA, regular expressions, non-regular languages, grammars,
PDA, Turing machines, decidability, reductions
([MIT 18.404J](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/pages/calendar/),
[IIT Kanpur on NPTEL](https://archive.nptel.ac.in/content/syllabus_pdf/106104028.pdf),
[IIT Hyderabad on NPTEL](https://archive.nptel.ac.in/content/syllabus_pdf/106106242.pdf),
[Cornell CS 4810](https://www.cs.cornell.edu/courses/cs4810/2025sp/schedule.htm),
[Stanford CS103](https://web.stanford.edu/class/archive/cs/cs103/cs103.1204/handouts/overview.html)).
This course makes three choices of its own:

1. **Minimisation comes straight after the subset construction**, because "how many states" is asked
   far more often than the pumping lemma.
2. **"Regular or not?" and "Context-free or not?" are their own chapters**, built around spotting the
   pattern first. The pumping lemma follows as the proof, since GATE asks for the verdict.
3. **Countability sits just before the halting problem**, because both use the same diagonal picture.

## The shape of every lesson

`BENCHMARK.md` sets the exact limits. Every part keeps this shape:

1. A one-line promise and a small puzzle.
2. The idea in one animation.
3. **The categories, in the outline's order.** Each one has: how to recognise it, its animation, one
   worked example, its PYQs, one question to try.
4. Traps and the fast way in the exam.
5. A one-screen summary, then the practice questions.

Full proofs go in `depth="deep"` blocks, so they are there without being in the way.

## Past questions

- Use only questions in `src/gate/questions.json`, by id. **Never type a year, a question or a key from
  memory**, and never invent one. If a question seems to be missing, report it.
- Every PYQ in your part is embedded once with `:::pyq{id="…" tests="…"}`, in the category the outline
  gives it. Moving one to a better category is fine: change the outline on the same branch.
- **Work out every key again** in your check script, before you rely on it. In the bank 47 `toc` keys
  are marked official and 259 are marked solved. `_checks/toc/bank_keys.py` already recomputes 29 that a
  program can count or build; all 29 agree.
- 25 questions are flagged `needsReview`, nearly all for an unclear scan. Their `reviewNote` says what
  is doubtful. Tell the student plainly when a printed question is flawed. Those that need care:

| Question | What is wrong |
|---|---|
| `cse-1992-a-2-xvii` | Option B is false exactly as printed |
| `cse-1998-b-65-a`, `-b` | A misprinted move changes the language |
| `cse-2000-a-2-8` | No option is strictly right; D is the accepted one |
| `cse-2002-a-43` | Published keys differ (A or B) |
| `cse-2005-cs-53` | The figure's start state is not accepting, so option B is right only for strings with an `a` |
| `it-2005-cs-38` | Published keys differ (A or D) |
| `it-2007-cs-48` | The scan prints `yBB`; the key needs `xBB` |
| `it-2007-cs-50` | Some labels of P and Q cannot be read; worked out by program in `ch03_pyqs.py`, key A holds |
| `cse-2008-cs-49` | Option A has one row printed wrongly |

- A key you can show is wrong goes in `content/gate-notes/_errata/toc-NN.md` (NN = your chapter) with the
  proof. Do not edit `questions.json` or `src/gate/fixes/`.
- Other subjects in the bank hold questions a TOC student must be able to answer: ambiguity and parse trees
  under Compiler Design, state machines under Digital Logic, countable sets under Discrete Maths. They keep
  their subject in the bank, and are **not** counted in the 306. Embed one as an extra `:::pyq` row when your
  chapter teaches the idea it tests; leave out those that need parsing (LL, LR) or circuits.

## The parts

Each part is one session, one branch and one folder. No two parts share a lesson, a category or a PYQ.

| Part | Folder | Lessons | Categories | PYQs | Drawing it adds first |
|---|---|---|---|---|---|
| **Benchmark** | `02-finite-automata` | 2 | 14 | 33 | `client/src/motion/automata/`, `:::machine`, `toclib.py` |
| **A** NFA and the smallest DFA | `03-nfa-and-minimisation` | 6 | 26 | 34 | none: subset table, pair grid and group splits use what exists |
| **B** Regular expressions | `04-regular-expressions` | 4 | 14 | 40 | none: arrows labelled with expressions |
| **C** Regular or not? | `05-regular-or-not` | 4 | 15 | 35 | none: the split string x y z, bins |
| **D** Context-free grammars | `06-context-free-grammars` | 4 | 15 | 36 | derivation with its parse tree; CYK triangle |
| **E** Pushdown automata | `07-pushdown-automata` | 3 | 10 | 29 | a machine with input tape and stack |
| **F** Context-free or not? | `08-context-free-or-not` | 3 | 11 | 33 | matching arcs over a string (nested, crossing) |
| **G** Turing machines and classes | `09-turing-machines` | 4 | 15 | 27 | a two-way tape with blanks; nested class regions |
| **H** Undecidability | `10-undecidability` | 6 | 13 | 34 | reduction boxes; the diagonal table |
| **I** Start and finish | `01-foundations`, `11-revision` | 2 | 8 | 5 | `client/src/motion/strings/`, `:::strings`; also joins the subject together (below) |

### When each part can start

1. **A to H and Part I's `01-foundations` all run together**, each branch started from the benchmark's
   work. None needs another's files.
2. **Part I finishes last**, once A to H are on the shared branch.

### How the subject goes live: all at once

The owner's rule (2026-12-22): lessons are merged together, as the entire subject. So:

- **No chapter merges to `main` alone**, the benchmark included. Merging to `main` deploys the live site.
- **The shared branch is `claude/project-thread-30tcgo`.** One session looks after it. When your chapter
  is finished and its checks pass, push your own branch and report it ready; that session merges it in.
- **Conflicts in shared files are settled once, on the shared branch**, and the generated files are
  built again there. Commit them on your own branch only if your checks need them.
- **The whole subject merges to `main` in one go** when all 11 chapters are in and checked together.

### Rules that keep the parts apart

**Yours alone:** your chapter folder (lessons, `_meta.json`, `practice.json`);
`_checks/toc/chNN_*.py` and your own library file `_checks/toc/_libNN.py`; `_errata/toc-NN.md`; figure
files named `toc-NN-…` in `toc/machines/` and `toc/viz/`; your drawing folder
`client/src/motion/<name>/`; your lab file.

**Shared files, where two parts could clash:**

| File | Rule |
|---|---|
| `client/src/motion/automata/`, the `:::machine` block, `_checks/toc/toclib.py`, `BENCHMARK.md`, `toc/_meta.json` | Frozen after the benchmark. If one needs a change, make it a separate small commit and report it, so it reaches the shared branch and the other parts first |
| `client/src/motion/model.ts`, `layout.ts`, `MotionStage.tsx`, `scripts/build-gate-notes.js`, `client/src/gate/notes/labs/index.ts` | D, E, F, G and H may need to add lines here for a new drawing or lab. Put the drawing in your own folder, add only the lines that register it, and make it **your first commit**, before any lesson. On a conflict keep both sides |
| `src/gate/solutions/<paper>.json` | One paper's questions belong to several parts. Edit only your own question ids; never reformat the file |
| `docs/gate/toc/OUTLINE.md` | Edit only your own chapter's section and its row in the chapter table |
| `content/nexus/toc.json`, `AGENTS.md`, this file | Part I only |
| `src/gate/notes/*.json`, `toc/_coverage.md`, `content/courses/_tree.json`, `client/src/lib/site-counts.json` | Built by scripts. Run the script again after merging, commit the result. Never merge them by hand |

- **Links between parts:** `lesson:<id>` fails the build until that lesson exists. Name an unfinished
  lesson in plain words; Part I turns those into links at the end.
- **Lesson ids are fixed** in the outline, because progress and links are stored by id.

### Part I: joining it together

Once A to H are on the shared branch: turn plain names into links; link every lesson to its concept in
`content/nexus/toc.json` and set `notesSubject` and `syllabus` there; write the revision lesson; check
that `_coverage.md` says 306 of 306; read all 38 lessons in order as a student would, and list anything
below the benchmark; then mark the subject complete.

## Live Labs

| Lab | Tabs | Part |
|---|---|---|
| `automaton-lab` | `dfa`, `build` | Benchmark (it may use `:::machine` for both instead) |
| `automaton-lab` | `nfa`, `subset`, `product`, `minimise` | A |
| `regex-lab` | `test`, `build`, `eliminate` | B |
| `pumping-game` | `regular` | C |
| `pumping-game` | `cfl` | F (its own component file) |
| `grammar-lab` | `derive`, `trees`, `cnf`, `cyk` | D |
| `pda-lab` | `run`, `cfg` | E |
| `tm-lab` | `run`, `library` | G |

If the benchmark's `:::machine` block already does a tab's job, use the block and skip the tab.

## Checking the maths

- Compare every machine, expression and grammar with its description on **all strings up to length 8**
  or more. For a PDA or Turing machine, bound the steps and say so.
- Compute every minimal state count; never type one.
- Take what a figure shows from the same code that the check runs.
- The closure and decidability tables come from one place: Part G writes `_checks/toc/_closure.py` and
  Part H `_checks/toc/_decidability.py`, with a reason per cell. Part I's revision lesson reads both.

## Books, for checking facts only

Sipser, *Introduction to the Theory of Computation*; Hopcroft, Motwani and Ullman, *Introduction to
Automata Theory, Languages, and Computation*; Kozen, *Automata and Computability*; Linz, *An
Introduction to Formal Languages and Automata*. Write everything in our own words with our own examples.
The third-party handwritten notes are not used (`docs/kb/README.md`).
