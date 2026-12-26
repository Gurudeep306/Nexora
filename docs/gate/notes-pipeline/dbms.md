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

## What the owner asked for (2026-12-25)

- The Databases course the way every other subject is, with the same quality and professional content.
- **All kinds of diagrams** and all parts properly shown. Everything in detail, no shortcut on content.
- SQL and all the languages of databases written properly and **connected** to this course. The SQL course is used here and for placements.
- With it, anyone can solve any question on it, in GATE, at companies and elsewhere.
- Several sessions work side by side, each on its part.

From earlier rounds, for every subject: every formula derived, with an example; very many animations, big ones that show how things really work; as the last part the
whole subject in one large scene.

## Where the course lives

`content/gate-notes/dbms/`, read at `/courses/dbms` and `/courses/dbms/<slug>`. The bank calls the subject `db`, so topics are `db/er`, `db/ra`, `db/normalization`,
`db/transactions`, `db/indexing`.

**SQL is written once, in the subject `sql`** (`/courses/sql/<slug>`, its own thread). It fills place 6 of our chapter list.

| | This course | The SQL course |
|---|---|---|
| Languages | Relational algebra, tuple and domain calculus, with a runner | Every SQL statement, on a real PostgreSQL in the page (`:::sql`, `:::query`) |
| Constraints | What a key and a foreign key mean, and what an update may break | How to declare them |
| Performance | Costs of joins, operator trees, choosing a plan | Reading a real plan |
| Transactions | Why anomalies happen, locks, timestamps, versions | The commands, two sessions tried live |
| Questions | 236 (three filed under SQL are about foreign keys: `cse-2005-cs-76`, `cse-2001-a-50`, `it-2004-it-78`) | 53 |

No lesson here teaches a SQL statement. Say in plain words which SQL lesson belongs beside yours; the base makes the links at the end.

## Who owns what

| Part | Chapters | Lessons | PYQs | 2016 or later | Views files | Rules files |
|---|---|---|---|---|---|---|
| **A** Foundations | 1 why databases, 2 ER model, 3 relational model | 13 | 27 | 9 | `intro.ts`, `er.ts`, `relations.ts` | `rules/er.ts`, `rules/integrity.ts` |
| **B** Query languages | 4 relational algebra, 5 calculus | 14 | 51 | 10 | `algebra.ts`, `calculus.ts` | `rules/algebra.ts`, `rules/calculus.ts` |
| **C** Design | 7 functional dependencies, 8 normal forms | 16, `closure` is done | 62 | 19 | `dependencies.ts`, `forms.ts` | `rules/fd.ts` |
| **D** Storage and indexes | 9 storage, 10 indexing | 14 | 49 | 11 | `storage.ts`, `index.ts` | `rules/storage.ts`, `rules/btree.ts`, `rules/hash.ts` |
| **E** Processing and beyond | 11 query processing, 15 beyond one server | 10 | 7 | 1 | `processing.ts`, `beyond.ts` | `rules/cost.ts` |
| **F** Transactions | 12 transactions and schedules | 7 | 30 | 14 | `schedules.ts` | `rules/schedule.ts` |
| **G** Concurrency and recovery | 13 concurrency control, 14 recovery | 13 | 10 | 5 | `locking.ts`, `recovery.ts` | `rules/locks.ts`, `rules/log.ts` |
| **Base** | 16 the whole database, 17 revision, the course home, the release | 4 | 0 | 0 | `finale.ts`, `revision.ts`, `course.ts`, `story.ts`, `example.ts` | |

- **G uses F's `rules/schedule.ts`** (reading a schedule, conflicts). F writes that file first and pushes it. Until then G starts with recovery.
- **E uses D's words and symbols** for blocks and indexes: they are in the table below, so nobody waits.
- A part may split or join lessons inside its own chapters when its plan is better: change the outline on your branch (the assignment check must pass), keep the slugs that stay,
  and say it in your report.

**Yours alone:** your chapter folders; `_checks/dbms/chNN_*.py`, `_figsNN.py` and your own `_lib_*.py`; `docs/gate/dbms/formulas/NN.json` for your chapters; `_errata/dbms-NN.md`;
figure files `dbms/machines/dbms-NN-…`; your views and rules files, and a folder `client/src/motion/database/<name>/` beside them; your tests `tests/database-<part>.test.js`.

| Shared file | Rule |
|---|---|
| `client/src/motion/database/`: `picture.ts`, `panels/`, `spec.ts`, `database.css`, `college.ts` | The base's. A small fix or a new panel kind: a commit of its own, reported, so the others get it |
| `client/src/motion/network/`, `compiler/` | The shared stage under our figures. Do not change it for one figure |
| `_checks/dbms/`: `dbmslib.py`, `_tricks.py`, `_practice.py`, `_figs.py`, `_lib_fd.py`, `college.py`, `teaching.py`, `formulas.py` | Add, never change what is there |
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

## One college for the whole course

`client/src/motion/database/college.ts` for figures, `_checks/dbms/college.py` for checks, and the SQL course's `college.sql` hold the same rows:

- `department(dept_id, name, building)`: 4 rows, one without students
- `teacher(teacher_id, name, dept_id, salary, head_id)`: 5 rows, `head_id` points into the same table
- `student(roll, name, dept_id, year, cgpa)`: 8 rows, two called Ravi, one without a department
- `course(course_id, title, dept_id, credits, teacher_id)`: 6 rows, one without a teacher
- `enrolled(roll, course_id, marks)`: 12 rows, one without marks yet. Asha and Divya take all three CS courses, for division
- `prereq(course_id, needs_id)`: 4 rows, a chain of three for recursion

Examples in words use these tables. Abstract questions keep $R(A, B, C)$, as in the exam. A past question keeps its own tables. Never add a row on your own: ask the base.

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
3. Build **the big scene** of your part, then one lesson completely, and hold both against the benchmark. Push.
4. Write the rest. Then a second pass: missing kinds of question, examples, tricks, figures, wording.
5. Run the checks of `dbms/BENCHMARK.md` §5, look at every figure at 1280 px and 360 px in both modes, push, report.

## Past questions

- Only questions in `src/gate/questions.json`, by id. **Never type a year, a question or a key from memory.** Every PYQ of your part is embedded once, in the category of the outline.
- **Work out every key again** in your check script. If it differs, stop: write `_errata/dbms-NN.md` with the proof and report it. Do not edit `questions.json` or `src/gate/fixes/`.
- Every solution needs its trick (`shortcut`): the move on this question, then **Works when** and **Fails when**, at most 90 words. Read the whole solution and repair what is wrong or unclear in it.
- 24 questions of the bank's `db` are flagged (`needsReview`): read their `reviewNote`, and tell the student plainly when a printed question is flawed. `it-2007-cs-68` has a key that was changed without an official one: part C
  proves the right one.

## The base's last part

Merge the parts; fill in links and prerequisites; link every lesson in `content/nexus/dbms.json`; write the finale and the revision chapter; check that `_coverage.md` misses nothing; read
all lessons in order as a student would; hold every figure against the animation bar; delete the `db-00-…` example figures; then one pull request to `main`, with the subject `published`.

## Books, for facts only

Silberschatz, Korth, Sudarshan, *Database System Concepts*; Elmasri, Navathe, *Fundamentals of Database Systems*; Ramakrishnan, Gehrke, *Database Management Systems*; Garcia-Molina, Ullman, Widom,
*Database Systems: The Complete Book*; the PostgreSQL documentation (open). Everything is written in our own words with our own examples. Third-party notes are not used.
