# Discrete Mathematics (`dm`): the job book

The plan for a complete GATE Discrete Mathematics course, and how separate sessions build it at the same time. It replaces
the older plan of 8 chapters. Read this first, then:

| File | What it holds |
|---|---|
| [`docs/gate/dm/OUTLINE.md`](../../gate/dm/OUTLINE.md) | Every lesson, every kind of problem with its animation, and the exact past questions (PYQs) in each |
| [`docs/gate/dm/BENCHMARK.md`](../../gate/dm/BENCHMARK.md) | The quality bar: that of the TOC course, and what this subject adds |
| [`docs/ui/discrete-figures.md`](../../ui/discrete-figures.md) | How to make a figure: nets, Venn diagrams, tasks the reader taps |
| [`README.md`](README.md) | The pipeline: folders, frontmatter, checks, pull requests |

**Where they differ, this order wins: the owner's words below, then `dm/BENCHMARK.md`, `toc/BENCHMARK.md`, this file,
then `README.md` and `content/gate-notes/_style.md`.** The pipeline's length rules (6,000 words, 15 examples a lesson) do
not apply. The finished models are `content/gate-notes/toc/` (`/courses/toc`) and `content/gate-notes/cd/` (`/courses/cd`).

## What the owner asked for (2026-12-23, and the TOC and Compiler Design wishes that carry over)

- All parts of Discrete Mathematics, complete, fully aligned with the GATE syllabus.
- Very detailed, with many diagrams and many animations; the subject is full of pictures, so show them.
- The same premium quality as the TOC and Compiler Design courses, the best possible.
- To the point, not a heavy notes course: the detail is in figures, folded examples and tricks, so the page stays short.
- As many tricks as useful, in the lessons and under the PYQs.
- After writing, go through every part again: nothing missing, everything checked.
- Every part to the same quality. All lessons go live together, as the entire subject.

## The syllabus

The official GATE 2027 CS paper names, under Engineering Mathematics, Discrete Mathematics: propositional and first order
logic; sets, relations, functions, partial orders and lattices; monoids, groups; graphs: connectivity, matching, colouring;
combinatorics: counting, recurrence relations, generating functions
([source](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf)). Linear algebra, calculus and
probability are other parts of Engineering Mathematics and not in this course.

In our bank the subject carries 3 to 15 marks in every paper from 2016 to 2026. Those years hold 83 of the 392 questions,
most of them on first-order logic, groups, recurrences, and colouring and matching.

| Not named in the syllabus | How the course treats it |
|---|---|
| Euler and Hamiltonian tours, planar graphs, trees | GATE support: asked again and again. Chapters 12 and 13 |
| Modular arithmetic, rings and fields | GATE support: one lesson, powers mod n first |
| Proof methods, countability | GATE support: two short lessons |
| Sums, pigeonhole | GATE support: one lesson each |
| Shortest paths, Kruskal and Prim as algorithms, network flow | Belong to Algorithms; name and link |
| Numerical methods, coding theory, Pólya counting, Ramsey numbers beyond R(3, 3) | Left out |

## The parts

Each part is one session, one branch and its own folders. No two parts share a lesson, a category, a PYQ or a views file.

| Part | Folder | Lessons | Categories | PYQs | Views file | Figures it needs first |
|---|---|---|---|---|---|---|
| **A** Propositional logic | `01-propositional-logic` | 4 | 17 | 42 | `logic.ts` | a truth table filling for any formula; one law rewriting a formula; resolution as a tree |
| **B** First-order logic | `02-predicate-logic` | 4 | 15 | 36 | `predicates.ts` | a small world of dots and arrows in which a formula is tested; the order of quantifiers on a grid |
| **C** Sets, proofs, functions | `03-sets-and-proofs`, `05-functions` | 7 | 23 | 46 | `sets.ts`, `functions.ts` | shading exists; arrows of a function; two arrows in a row |
| **D** Relations | `04-relations` | 4 | 13 | 34 | `relations.ts` | matrix and arrows side by side; a closure growing; classes forming |
| **E** Orders and lattices | `06-posets-lattices` | 4 | 11 | 24 | `posets.ts` | Hasse diagram exists; bounds climbing; chains cut from an order |
| **F** Monoids and groups | `07-algebraic-structures` | 5 | 19 | 47 | `groups.ts` | Cayley table filling; powers going round a circle; cosets tiling the group |
| **G** Counting | `08-counting` | 4 | 16 | 35 | `counting.ts` | a tree of choices; arrangements falling together when order is dropped; stars and bars |
| **H** Inclusion, sums, recurrences | `09-inclusion-pigeonhole-sums`, `10-recurrences` | 6 | 21 | 38 | `inclusion.ts`, `recurrences.ts` | regions counted twice and corrected; a string cut by its last letter; series multiplied term by term |
| **I** Graphs and degrees | `11-graphs` | 4 | 13 | 26 | `graphs.ts` | degrees exists; a degree sequence laid off; two drawings gliding into one |
| **J** Connectivity and trees | `12-connectivity-and-trees` | 4 | 14 | 29 | `connectivity.ts` | components flooding; a cut vertex taken out; spanning trees listed |
| **K** Tours and planar graphs | `13-tours-and-planarity` | 3 | 7 | 15 | `planar.ts` | a pen that never lifts; an edge moved until nothing crosses; faces counted |
| **L** Colouring, matching, covers | `14-colouring-and-matching` | 5 | 12 | 20 | `colouring.ts` | colouring by hand exists; an augmenting path flipping; a cover against a matching |
| **M** Revision and joining | `15-revision` | 3 | 2 | 0 | `revision.ts` | none |

### When each part can start

1. **A to L can all start at once**, each branch from the shared branch. None waits for another. "Needs first" in the outline
   is what a student reads first, not what a session waits for.
2. The graph parts (I to L) share `discrete/graph.ts` and `net/`, which are finished. An algorithm only one chapter draws
   lives in that chapter's folder.
3. **M finishes last**, once A to L are on the shared branch.

### How the subject goes live: all at once

- **The shared branch is `claude/project-thread-xrdhrv`.** The session that planned the course looks after it. Start your
  branch from it. When your part is finished and its checks pass, push your own branch and report it ready; the shared
  branch's session merges it in.
- **No part merges to `main` alone.** Merging to `main` deploys the live site.
- Generated files are built again on the shared branch. Commit them on yours only if a check needs them.

### Rules that keep the parts apart

**Yours alone:** your chapter folders (lessons, `_meta.json`, `practice.json`); `_checks/dm/chNN_*.py`, `_checks/dm/_libNN.py`
and `_checks/dm/_figsNN.py`; `_errata/dm-NN.md`; figure files `machines/dm-NN-…`; your views files and `discrete/<chapter>/`.

| Shared file | Rule |
|---|---|
| `_checks/dm/{logiclib,predlib,rellib,graphlib,_bank,_tricks}.py`, `discrete/net/`, `discrete/venn/`, `discrete/graph.ts`, `discrete/setexpr.ts`, `discrete/spec.ts`, `DiscreteFigure.tsx`, `compiler/{view,check}.ts`, `ViewFigure.tsx`, both `BENCHMARK.md` | Frozen. If one needs a change, make it a small commit of its own and report it, so the other parts get it |
| `src/gate/solutions/<paper>.json` | Edit only your own question ids; never reformat the file |
| `docs/gate/dm/OUTLINE.md` | Edit only your own chapters and their rows in the table |
| `content/nexus/dm.json`, `AGENTS.md`, `dm/_meta.json`, `tests/toc-benchmark.test.js`, this file | The shared branch only |
| `src/gate/notes/*.json`, `dm/_coverage.md`, `content/courses/_tree.json`, `client/src/lib/site-counts.json` | Built by scripts; run them again, never merge by hand |

- **Links between parts:** `lesson:<id>` fails the build until that lesson exists. Name an unfinished lesson in plain
  words; Part M turns those into links.
- **Lesson ids are fixed** in the outline.

### Parts A and B: the old lessons

Chapters 1 and 2 already have five long lessons in the older notes style, on the live site. **Replace them**: same folders,
same ids where the outline keeps them (links and progress are stored by id), new files in the new form.

- Delete, on your own branch, the old lessons, their `viz/dm-…` scenes, `_plan.md`, and the old checks of your chapter
  (`lessons_chN`, `pyq_chN`, `viz_chN`, `_sol_chN*`, `_viz_chN*`, `_prac_chN*`, `l1_*` or `l2_*`).
- Keep `lab_vectors_chN.json`, `lN_lab_vectors.py`, `logiclib.py`, `predlib.py` and the labs `truth-table` and
  `quantifier-lab`; use the labs in the new lessons if they earn their place.
- Never give an old practice id to a different question. A good old question may stay under its id.
- `_outline.md` (the older plan) and `dmlib.py` go when nothing reads them; Part M removes what is left.

### Order of work inside a part

1. Read the four files above, two TOC lessons in the browser, and every one of your PYQs in full with its solution.
2. Work out every key by program. Build the views. Write one lesson completely and hold it against the benchmark.
3. Write the rest, then the second pass the owner asked for: missing kinds of question, examples, tricks, figures.
4. Run the checks of `toc/BENCHMARK.md` §8, look at every figure at 1280 px and 360 px in both modes, push, report.

### Part M: joining

Turn plain names into links; link every lesson to its concept in `content/nexus/dm.json` and set `syllabus` there; write the
formula page, the tricks page (built by script) and the tests; add `dm` to `tests/toc-benchmark.test.js`; check that
`_coverage.md` says 392 of 392; read all lessons in order as a student would and list anything below the bar; set the subject
to `published`; one pull request to `main`.

## Past questions

- Use only questions in `src/gate/questions.json`, by id. **Never type a year, a question or a key from memory.**
- Every PYQ in your part is embedded once with `:::pyq`, in the category the outline gives it. Moving one to a better
  category of yours is fine: change the outline on the same branch.
- **Work out every key again** in your check script. In the bank 118 keys are marked official and 274 solved.
- A key you can show is wrong goes in `content/gate-notes/_errata/dm-NN.md` with the proof. Do not edit
  `questions.json` or `src/gate/fixes/`.
- Every solution needs its trick in the new form (the `shortcut` field).
- 21 questions have a printed figure. Draw the same graph, with the same names in the same places.
- Some questions are flagged. Tell the student plainly when a printed question is flawed:

| Question | What to know |
|---|---|
| `cse-1993-ii-a-8-5` | Option D is read differently in some reprints |
| `cse-1993-ii-b-17` | The data do not fix one value: anything from 5 to 10 fits |
| `cse-1994-b-37-c`, `-d` | The numbering was retyped; the paper says question 15 |
| `cse-1998-a-23` | "Different lengths" can be read two ways; n(n + 1)/2 is accepted |
| `cse-1998-a-38` | Options A and C print the same |
| `cse-1999-a-3` | A superscript of option A is blurred; the answer is D |
| `cse-2000-a-2-6` | B can fail for a special S such as {∅}; B is accepted |
| `cse-2000-b-4-a`, `-b` | Cut off in the scan and restored |
| `cse-2003-cs-34` | The reprint mistypes m − kn |
| `cse-2003-cs-35` | The reprint has √(n − 1); the original is √(n + 1) |
| `cse-2003-cs-71` | Option D prints the same as B |
| `cse-2004-cs-23`, `cse-2004-cs-24` | Blurred connectives or symbols in the scan |
| `cse-2004-cs-73` | The key was changed from C to A, by proof |
| `cse-2005-cs-50` | Five options, two of them unreadable; C = i + 1 |
| `cse-2008-cs-30` | A is meant; the scope of a quantifier is loose |
| `cse-2008-cs-79` | No option is right (x₅ = 13): marks to all |
| `cse-2013-cs-26` | The key was changed from B to A: the line graph of K₁,₅ is K₅ |
| `cse-2015-2-cs-55` | As printed D is valid too; C is the key |
| `it-2004-it-34` | B and D are both right |
| `it-2008-it-76` | A stray equals sign in option A |

## Checking

- First `pip install sympy networkx==3.4.2`. The tools are written: `logiclib.py` (truth tables, normal forms, resolution), `predlib.py` (small models), `rellib.py`
  (relations, closures, partitions, functions), `graphlib.py` (from degrees to colouring, matching and planarity, with the
  graphs of ten PYQs). `_bank.py` checks keys and practice; `_tricks.py` checks that every trick has a proof. Orders, groups,
  counting and recurrences need a `_libNN.py` of their own.
- **Two ways for every number**: the formula and a list made by brute force on small cases. The same facts in the figures
  come from TypeScript, so a test of your own compares the two (`tests/discrete-<chapter>.test.js`).
- Books, for facts only: Rosen, *Discrete Mathematics and Its Applications*; Lehman, Leighton and Meyer, *Mathematics for
  Computer Science*; West, *Introduction to Graph Theory*; Graham, Knuth and Patashnik, *Concrete Mathematics*. Write
  everything in our own words with our own examples. The third-party handwritten notes are not used (`docs/kb/README.md`), and
  their authors are never named.
