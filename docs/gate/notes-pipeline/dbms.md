# Databases (`dbms`): the job book and the shared contract

The plan for a complete Databases course for GATE and beyond, and how separate sessions write it at the same time. Read this first, then:

| File | What it holds |
|---|---|
| [`docs/teaching/FLOW.md`](../../teaching/FLOW.md) | The flow of every lesson. Binding |
| [`docs/gate/dbms/OUTLINE.md`](../../gate/dbms/OUTLINE.md) | Every lesson with its fixed slug, every kind of problem with its animation, and its past questions (PYQs) |
| [`docs/gate/dbms/BENCHMARK.md`](../../gate/dbms/BENCHMARK.md) | The quality bar, and the facts that books get wrong |
| [`docs/ui/database-figures.md`](../../ui/database-figures.md) | How to make a figure and a big scene |
| [The model lesson](../../../content/gate-notes/dbms/07-functional-dependencies/04-closure.md) | `closure`: open it, its figures and its three check files beside your own |

**Where they differ, this order wins:** the owner's words, `FLOW.md`, `dbms/BENCHMARK.md`, `cn/BENCHMARK.md` and `cn/TEACHING.md`, `toc/BENCHMARK.md`, this file, then
[`README.md`](README.md) and `content/gate-notes/_style.md`.

## The owner's brief (2026-12-28; it replaces every earlier one)

1. **Build only what helps someone understand databases.** Before a lesson, a figure or a chapter: "What does the learner understand after this that they didn't before?" No clear
   answer, leave it out. No filler, no history chapter, no decorative 3D. The quality of the Computer Organisation course, without copying its content or structure.
2. **Keep and improve the good lessons.** Nothing is rewritten from zero. Lessons that repeat each other are merged or dropped.
3. **One database through the whole course: the train bookings** (below). Design it, turn it into tables, query it, find its flaws, normalise it, index it, let many people book at
   once, crash it and recover it. Small separate examples only where a GATE question needs them.
4. **What each GATE topic must show.** Why databases: two people edit the same file and data goes wrong in front of the learner. ER: real requirements become entities, keys and
   cardinalities, then tables, with the reason for each table and the fewest tables. Relational model: try to insert, update or delete a row and see which constraint stops it, and why.
   Algebra and calculus: rows move through each operator, with the same question in algebra, calculus and SQL side by side. SQL: the real order of execution, with the table after each
   step. Dependencies and normal forms: first the update, insert and delete problems of a bad table. Files and indexes: records in blocks, block reads counted with and without an
   index, every split, merge and borrow visible. Transactions: two side by side with the live values, so that a lost update or a dirty read is seen to happen.
5. **Every past question has a place in a lesson**, with a solution in steps and a proven shortcut where one exists. At the end a formula sheet, a trick sheet and timed tests with new
   questions.
6. **Labs that really compute**, inside the lesson where they are needed, each with a small task: ER to tables; algebra and SQL step by step (the PostgreSQL in the page where it
   fits); normalisation of any dependencies, with reasons; B and B+ trees with the reader's keys and order, disk reads counted; schedules with the precedence graph, the locks and the
   final values; crash and recovery, stopped at any moment.
7. **The look: professional and realistic, never cartoonish.** No pastel boxes, no cartoon people, no icon-style pictures. The real thing here is data: tables look like a real database
   tool, with realistic rows; pages, trees, logs and schedules are precise technical drawings. A realistic 3D picture only where the physical object matters (how a disk or an SSD reads a
   block). An animation shows a change: a row moves, a page splits, a lock waits. The learner can pause, step back, change the input and try again. Original work only.
   "I want the best real animations possible for all parts": this holds for the finished chapters too.
8. **Extra chapters after the GATE ones, marked as extra**, and only these five: inside PostgreSQL; slow queries; crashes and many users; more than one machine; SQL or NoSQL (each kind
   with a problem it solves better, and when not to use it). From official documentation and original papers, with links to the sources.
9. **Checks.** Every answer worked out a second time by a separate program and compared with the official key. Every SQL example run on real PostgreSQL. Every lesson opened at 360 px and
   on a laptop, light and dark. What failed or was not checked is said.
10. **Nothing goes live before the owner has seen the finished GATE part and said yes.** The same again for the extra part.

Teaching style: real problem, why the idea was needed, intuition, basics, build-up, the rule, a worked example, where it is used, common mistakes, recap, questions. A step that adds
nothing is skipped. Simple English in short points, nothing important assumed.

## Where the course lives

`content/gate-notes/dbms/`, read at `/courses/dbms` and `/courses/dbms/<slug>`. The bank calls the subject `db`, so topics are `db/er`, `db/ra`, `db/normalization`,
`db/transactions`, `db/indexing`.

**SQL is written once, in the subject `sql`** (`/courses/sql/<slug>`, its own thread). Eight of its lessons are chapter 6 here, by a link with the same progress.

| | This course | The SQL course |
|---|---|---|
| Languages | Relational algebra, tuple and domain calculus, with a runner | Every SQL statement, on a real PostgreSQL in the page (`:::sql`, `:::query`) |
| Constraints | What a key and a foreign key mean, and what an update may break | How to declare them |
| Performance | Costs of joins, operator trees, choosing a plan | Reading a real plan |
| Transactions | Why anomalies happen, locks, timestamps, versions | The commands, two sessions tried live |
| Questions | 236 here (three filed under SQL are about foreign keys: `cse-2005-cs-76`, `cse-2001-a-50`, `it-2004-it-78`) | 53 |

No lesson here teaches a SQL statement. Say in plain words which SQL lesson belongs beside yours; the base makes the links at the end.

## Who owns what

| Part | Chapters | Views files | Rules files |
|---|---|---|---|
| **A** | 1 what a database is for, 2 ER model, 3 relational model | `intro.ts`, `er.ts`, `relations.ts` | `rules/er.ts`, `rules/integrity.ts` |
| **B** | 4 relational algebra, 5 calculus | `algebra.ts`, `calculus.ts` | `rules/algebra.ts`, `rules/calculus.ts` |
| **SQL threads** | 6 SQL, eight lessons of the subject `sql` | `motion/sql/` | PostgreSQL itself |
| **C** | 7 functional dependencies, 8 normal forms | `dependencies.ts`, `forms.ts` | `rules/fd.ts` |
| **D** | 9 files on the disk, 10 indexes | `storage.ts`, `index.ts` | `rules/storage.ts`, `rules/btree.ts`, `rules/hash.ts` |
| **E** | 11 what a query costs; extra 16, 17, 19, 20 | `processing.ts`, `beyond.ts` | `rules/cost.ts` |
| **F** | 12 transactions; the timed tests of chapter 15 | `schedules.ts` | `rules/schedule.ts` |
| **G** | 13 concurrency control, 14 recovery; extra 18 | `locking.ts`, `recovery.ts` | `rules/locks.ts`, `rules/log.ts` |
| **Base** | the sheets of chapter 15, the course home, the shared tools, joining, the release | `finale.ts`, `revision.ts`, `course.ts`, `story.ts`, `example.ts` | |

- The outline has the lessons and their numbers. A lesson that moves to another chapter keeps its slug, its figure files, its practice ids and its checks (`git mv`, then its `chapter`
  and `order`); its new chapter gets a `_meta.json` and a `practice.json`.
- A part may split or join lessons inside its own chapters when its plan is better: change the outline on your branch (the assignment check must pass), keep the slugs that stay,
  and say it in your report.

**Yours alone:** your chapter folders; `_checks/dbms/chNN_*.py`, `_figsNN.py` and your own `_lib_*.py`; `docs/gate/dbms/formulas/NN.json` for your chapters; `_errata/dbms-NN.md`;
figure files `dbms/machines/dbms-NN-…`; your views and rules files, and a folder `client/src/motion/database/<name>/` beside them; your tests `tests/database-<part>.test.js`.

| Shared file | Rule |
|---|---|
| `client/src/motion/database/`: `picture.ts`, `panels/`, `spec.ts`, `database.css`, `college.ts`, `railway*.ts`, `client/src/sql/data/railway.sql` | The base's. A small fix or a new panel kind: a commit of its own, reported, so the others get it |
| `client/src/motion/network/`, `compiler/` | The shared stage under our figures. Do not change it for one figure |
| `_checks/dbms/`: `dbmslib.py`, `_tricks.py`, `_practice.py`, `_figs.py`, `_lib_fd.py`, `college.py`, `railway.py`, `teaching.py`, `formulas.py` | Add, never change what is there |
| `src/gate/solutions/<paper>.json` | Only your own question ids. Never reformat the file |
| `docs/gate/dbms/OUTLINE.md` | Only your own chapters and their rows in the table |
| `content/nexus/dbms.json`, `dbms/_meta.json`, `AGENTS.md`, this file | The base only |
| `src/gate/notes/*.json`, `dbms/_coverage.md`, `content/courses/_tree.json`, `client/src/lib/site-counts.json` | Built by scripts. Do not commit them on your branch; the shared branch builds them |

Nobody edits a list to register something: a lesson exists because its file does, a figure because its JSON does, a view because it is in your views file. **All views files are
already there and registered.**

## Branches

- **The shared branch is `claude/project-thread-yz0wac`.** Start your branch from it. Merge it into yours when the base reports a fix.
- Push to your own branch after every finished lesson. Unpushed work gets lost when a session stops.
- When a chapter is finished and its checks pass, report it. The shared branch merges it in.
- **No part merges to `main`**: that deploys the live site. The whole course goes in as one pull request, after the base's check of the whole.
- A finished lesson says `status: published`. The subject stays `draft` in `dbms/_meta.json` until the release. A half-done lesson says `status: draft` and is seen with
  `npm run notes:build -- --drafts`; do not leave one on the shared branch.
- `lesson:<slug>` and `prerequisites` fail the build until that lesson exists. Name an unfinished lesson in plain words and leave it out of `prerequisites`; the outline has the
  list ("Needs first"), and the base fills both in at the end.

## The train bookings, one database for the whole course

`client/src/sql/data/railway.sql` is the one source: the SQL editor and every `:::sql` query run on it. `node scripts/gate-notes/railway.mjs` runs it on PostgreSQL, checks it and writes the
same rows for the figures (`rail('booking', …)` from `database/railway.ts`) and for the checks (`_checks/dbms/railway.py`). Trains and people are made up. See it: `/viz-lab?machine=dbms/db-00-bookings`.

- `station(code, name, city)`; one city, Bhopal, has no train
- `train(train_no, name, from_code, to_code, departs, return_no)`: `return_no` points into the same table
- `fare(train_no, class, amount)` and `seat(train_no, seat_no, class)`: keys of two columns
- `run(train_no, day, seats_left)`: a train on one day. `seats_left` is the number that two people change at once
- `passenger(pid, name, phone, city)`: two people called Ravi Kumar; Zoya (8) has booked nothing
- `booking(pnr, pid, train_no, day, seat_no, status)`: `CNF`, `WL` (waiting, `seat_no` is NULL) or `CAN`; one seat of one run is sold once
- `payment(pay_id, pnr, amount, method)`: booking 4109 has none, booking 4113 has a refund

Asha (1) and Divya (5) have booked every train from Delhi: division and "for all". Never add a row on your own: ask the base. Larger numbers for costs ("40,00,000 bookings, 200 bytes each") are
stated in the lesson. Abstract questions keep $R(A, B, C)$ and $X, Y$, as in the exam; a past question keeps its own tables.

**From the college to the trains.** Lessons written before use the college (`college.ts`). In each lesson the opening, the main figure and the first worked example move to the train
bookings; a small college example may stay where it teaches something of its own.

## Words and symbols, the same in every chapter

| Symbol | Meaning |
|---|---|
| $R(A, B, C)$, $r$ | a relation schema; its rows at one moment (the instance) |
| $\sigma, \pi, \rho, \times, \bowtie, \div, \cup, \cap, -$ | the operators of relational algebra; $⟕, ⟖, ⟗$ outer joins; $\gamma$ grouping |
| $X \to Y$, $X^+$ | "X gives Y"; the closure |
| $n_r$, $b_r$ | rows of $r$; blocks of $r$ |
| $B$, $M$ | bytes in a block; blocks (frames) of memory |
| bfr | records in a block (blocking factor), always rounded down |
| $p$, $p_{leaf}$ | order: the most **children** of an inner node; the most **keys** of a leaf. A question's own definition wins, and the lesson says so |
| $r_1(X)$, $w_1(X)$, $c_1$, $a_1$ | T1 reads X, writes X, commits, aborts |
| $T_i \to T_j$ | in a precedence graph: $T_i$ must come first |
| `<T1, X, old, new>` | a log record |

- Say table, row, column in the first two chapters, then relation, tuple, attribute as well; a sentence uses one family.
- "Transaction T1", "the lock manager", "block" on the disk and "page" in memory hold the same bytes. An index "points at" a record or a block: say which.
- 1 KB is 1024 bytes for blocks and files. A question's own words win.

## Order of work inside a part

1. Read the files above, the model lesson in the reader, and every one of your PYQs in full with its solution.
2. Work out every key by program. Write your rules file, its Python twin and the test that compares them.
3. Build one lesson completely, with its main figure, and hold both against the benchmark. Push.
4. Write the rest. Then a second pass: missing kinds of question, examples, tricks, figures, wording.
5. Run the checks of `dbms/BENCHMARK.md` §5, look at every figure at 1280 px and 360 px in both modes, push, report.

## Past questions

- Only questions in `src/gate/questions.json`, by id. **Never type a year, a question or a key from memory.** Every PYQ of your part is embedded once, in the category of the outline.
- **Work out every key again** in your check script. If it differs, stop: write `_errata/dbms-NN.md` with the proof and report it. Do not edit `questions.json` or `src/gate/fixes/`.
- Every solution needs its trick (`shortcut`): the move on this question, then **Works when** and **Fails when**, at most 90 words. Read the whole solution and repair what is wrong or unclear in it.
- 24 questions of the bank's `db` are flagged (`needsReview`): read their `reviewNote`, and tell the student plainly when a printed question is flawed. `it-2007-cs-68` has a key that was changed without an official one: part C
  proves the right one.

## The new brief on a finished chapter

1. Ask rule 1 of the brief about each figure and section. What answers it badly goes, or becomes a better one.
2. Replace story maps with person, house or shop icons (`intro/…`, `story/…`) by the real thing: rows in tables, pages, a log, two sessions side by side.
3. Give each lesson **one main figure the reader works with**: change the input, see the computed result, solve the small task (`goals`; steps to reorder with `order`: `docs/ui/compiler-figures.md`).
4. Move the main example to the train bookings.
5. Look at every changed figure at 1280 and 360 px in both modes.

## The base's last part

Merge the parts; fill in links and prerequisites; link every lesson in `content/nexus/dbms.json`; write the sheets of the revision chapter; check that `_coverage.md` misses nothing; read
all lessons in order as a student would; hold every figure against the animation bar; delete the `db-00-…` example figures; then one pull request to `main`, with the subject `published`.

## Books, for facts only

Silberschatz, Korth, Sudarshan, *Database System Concepts*; Elmasri, Navathe, *Fundamentals of Database Systems*; Ramakrishnan, Gehrke, *Database Management Systems*; Garcia-Molina, Ullman, Widom,
*Database Systems: The Complete Book*; the PostgreSQL documentation (open). The extra chapters link the official pages and the original papers they use. Everything is written in our own words with our own examples. Third-party notes are not used.
