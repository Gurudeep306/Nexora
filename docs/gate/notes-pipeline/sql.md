# SQL (`sql`): the job book

How separate sessions write the SQL course at the same time. Read this first, then:

| File | What it holds |
|---|---|
| [`docs/gate/sql/OUTLINE.md`](../sql/OUTLINE.md) | Every lesson with its fixed slug, every kind of question with its animation, and the past questions of each |
| [`docs/teaching/FLOW.md`](../../teaching/FLOW.md) | How a lesson opens and explains |
| [`docs/gate/toc/BENCHMARK.md`](../toc/BENCHMARK.md), [`docs/gate/cn/BENCHMARK.md`](../cn/BENCHMARK.md) §2 | The bar for lessons, and for animations |
| [`docs/ui/sql-figures.md`](../../ui/sql-figures.md) | Figures, live queries and checked problems |
| [`README.md`](README.md) | The pipeline: folders, frontmatter, checks |

**Where they differ:** the owner's words, then `FLOW.md`, this file, the benchmarks, `README.md`.
**The model:** `content/gate-notes/sql/04-joining-tables/01-inner-join.md`, read at `/courses/sql/inner-join`. Every lesson is held to it.

## What the owner asked for (2026-12-25)

- SQL as advanced and as good as possible, with a proper compiler.
- Whoever finishes can solve any SQL question: companies, GATE, anywhere.
- All kinds of diagrams, every part in detail, animations from start to end. No relief on the content.
- One body of lessons, used by the DBMS course and by the SQL course for placements.

## Who owns what

| Part | Chapters | Lessons | Views file |
|---|---|---|---|
| **A** First queries, rows, values | `01-first-queries`, `02-choosing-rows`, `03-working-with-values` | 11 | `rows.ts` |
| **B** Joining tables | `04-joining-tables`, lessons 02 to 05 (01 is the model) | 4 | `joins.ts` |
| **C** Groups and totals | `05-groups-and-totals` | 6 | `groups.ts` |
| **D** Queries inside queries | `06-queries-inside-queries` | 6 | `nested.ts` |
| **E** Windows and recursion | `07-window-functions`, `08-recursive-queries` | 6 | `windows.ts` |
| **F** Making and changing tables | `09-making-and-changing-tables` | 5 | `schema.ts` |
| **G** Transactions, programs, speed | `10-transactions-in-sql`, `11-programs-in-the-database`, `12-fast-queries` | 9 | `engine.ts` |
| **H** Interviews, other databases | `13-interview-patterns`, `14-other-databases` | 9 | `patterns.ts` |
| **Base** | the model lesson, `15-mastery`, the course home, the joining of all parts | 4 | the four shared views |

**Yours alone:** your chapter folders (`_meta.json`, lessons, `practice.json`, `problems.json`); figures `sql/machines/sql-NN-…json` with your chapter
numbers; your views file `client/src/motion/sql/views/<file>.ts`, already registered; checks `content/gate-notes/_checks/sql/chNN_*.py`; errata `_errata/sql-NN.md`.

| Shared file | Rule |
|---|---|
| `client/src/sql/` (editor, lens, judge, data), `client/src/motion/sql/` outside your views file, `scripts/gate-notes/` | The base. Found a bug? A small fix in a commit of its own, reported, so the others get it |
| `src/gate/solutions/<paper>.json` | Only your own question ids. Never reformat the file |
| `docs/gate/sql/OUTLINE.md` | Only your own chapters and their rows in the table |
| `sql/_meta.json`, `content/nexus/sql.json`, `AGENTS.md`, this file | The base |
| `src/gate/notes/*.json`, `sql/_coverage.md`, `content/courses/_tree.json`, `client/src/lib/site-counts.json` | Built by scripts. **Do not commit them on your branch** (`git checkout -- <file>` before each commit); the shared branch builds them |

A part may split or join lessons inside its own chapters when its plan is better: change the outline (rows, slugs, totals), keep the slugs that stay, say it in the report.

## Branches

- **The shared branch is `claude/project-thread-bsfq9u`.** Start yours from it. The base (pull request 856) went live on 2026-12-26; the branch stays the place
  where the parts meet, and the base keeps it level with `main`.
- Push after every finished lesson. Unpushed work is lost when a session stops.
- **Parts do not merge to `main`** and open no pull request there: report the branch and what is finished. The base merges it in, builds the shared files and
  releases. The subject is `hidden` (staff only) until all parts are in.
- Links to lessons of another part (`lesson:slug`) fail the build until that lesson exists. Write its name in plain words; the base makes the links at the end.

## What teaches what, with the DBMS course

- DBMS teaches: relational model, algebra, normal forms, storage and indexes as structures, the theory of schedules, locks, MVCC and recovery, how an optimiser works.
- SQL teaches: every statement, reading a real plan, choosing an index for a query, transaction commands and isolation levels tried in two sessions.
- Say in one line where the other half is. Do not teach it twice.
- **DBMS chapter 6 is SQL lessons**, shown there through `shared` (`README.md` §2), never copied: how-a-query-runs, null-logic, inner-join, outer-joins, group-by,
  having, scalar-subqueries, in-any-all, correlated-and-exists, for-all, set-operations, with-queries, algebra-to-sql, constraints, foreign-keys, insert-update-delete. Their
  main example is the train bookings (`client/src/sql/data/railway.sql`). Keep these slugs.

**Two sessions (part G).** PostgreSQL in the browser has one connection, so it cannot show two people at once. Use the repo's own database, NexoraDB
(`client/src/engineering/engines/db/`, its README): it runs two sessions with locks and MVCC, step by step. Say in the lesson that this is our model, and check
each claim about PostgreSQL in its manual (chapter 13).

## A lesson

1. **Opening** as in `FLOW.md`: a real problem, `:::why`, `:::terms`, the first idea that fails as a small figure, one example by hand, then the first query as `:::sql`.
   Set `"flow": true` in the chapter's `_meta.json`.
2. **`:::world`**: where it is used, and when **not** to use it.
3. **One `##` section for each kind of question** of the outline: picture it, the figure, the **Rule**, a worked example with `why` on every step, **Spot it:**, one or two
   `:::trick`, three or more folded examples (easy, medium, gate; at least two with a figure), the past questions, our own questions.
4. **How to think**, in every section: from the words of the question to the tables, then the bridge, the filter, the groups, the columns. Never only the finished query.
5. **`:::solve`**: at least **four a lesson**, from easy to hard; two or three in every section that asks for a query. An interview lesson has eight or more.
6. **`practice.json`**: at least five questions with `common_wrong`: count the rows, find the mistake, say what is printed.
7. **Past questions**: check the key by running it. Its solution gets a `shortcut` (`Works when`, `Fails when`).
8. **`:::summary`**, at most seven lines.

**Interview questions** are written by us, about our tables. No question is copied from a site, and no company is named as having asked it.
**Other databases:** the text and the editor speak PostgreSQL. Where MySQL, Oracle or SQL Server differ in a way that is asked, one line says so, with the version, checked in their manual.
**`scope`**: `beyond` for chapters 7, 8 and 10 to 14, and for lessons the GATE syllabus does not name.

## Words

| Say | Not |
|---|---|
| table, row, column | relation, tuple, attribute (except in a past question, with one line that they are the same) |
| the rows that stay, the rows that go | surviving, qualifying |
| partner, bridge (the joining condition) | matching tuple |
| group, partition (of a window), frame | |
| `NULL`: “not known”. Three answers: true, false, unknown | “NULL equals nothing”, “NULL value is zero” |

Keywords in capitals, names in small letters, one clause a line. Short plain sentences, points before paragraphs, no long dashes.

## Order of work, and the checks

1. Read the files above and the model lesson **in the browser**. Read every past question of yours in full.
2. One lesson completely, looked at on a wide screen and at 360 px, light and dark. Push. Then the next.
3. A second pass over all of them: missing kinds of question, weak hidden tables, figures that only decorate.

```bash
npm run notes:build                                   # answers every query; fails on a wrong one
node scripts/gate-notes/toc-benchmark.mjs sql 05      # the measured part of the bar, for chapter 05
node scripts/gate-notes/flow-check.mjs sql 05         # the opening
node --test tests/sql-*.test.js                       # figures, judge, lens
python3 content/gate-notes/_checks/sql/outline_pyq_assignment.py
```
