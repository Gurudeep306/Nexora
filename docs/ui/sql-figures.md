# SQL in lessons: figures, live queries, checked problems

**Nobody types a result.** You write the question; PostgreSQL 19 writes the answer while the notes are built. The same
PostgreSQL (PGlite, Apache-2.0) runs in the reader's browser, so what a lesson shows is what the reader gets.

| You want | You write | Section |
|---|---|---|
| A query shown step by step | a figure with `lens/steps` | 2 |
| A story on tables: a first idea, a mistake, arrows between rows | a figure with `story/tell` | 3 |
| Two queries that look alike | a figure with `compare/two` | 4 |
| Statements that change tables, or fail | a figure with `change/script` | 5 |
| Two people on one database: who sees what, who waits, a deadlock | a figure with `sessions/run` | 5b |
| A query in the text with its result, to change and run | `:::sql` | 7 |
| A problem the reader solves by writing SQL | `:::solve` and `problems.json` | 8 |

The lesson to copy from: `content/gate-notes/sql/04-joining-tables/` and its figures `sql/machines/sql-04-*.json`.

## 1. The tables

`"db"` names a file of `client/src/sql/data/`:

| Name | Holds | Good for |
|---|---|---|
| `college` | department, teacher, student, course, enrolled, prereq | lessons of chapters 1 to 6, and the DBMS course |
| `company` | dept, emp, project, works_on | managers, equal salaries, interview questions |
| `shop` | customer, product, orders, item | dates, money, running totals |
| `busy` | train (12), passenger (4000), booking (24,000), no index but the primary keys; `look('SELECT …')` gives the plan of a query as rows | plans, indexes, slow queries (chapter 12) |
| `empty` | nothing | tables of your own, made in `setup` |

- Some facts are missing on purpose: Zoya has no department, Chemistry has no student, Robotics has no teacher.
- **`setup`** is SQL that runs after the tables are loaded. Make small tables of your own there, or add the awkward row.
- **A new file in `data/` or a changed row belongs to the base**: every figure of the course depends on these rows. Ask.

## 2. A query, step by step: `lens/steps`

```json
{ "kind": "sql", "view": "lens/steps", "title": "Each student finds one department",
  "hint": "Zoya has no department. She is not in the answer.",
  "data": { "db": "college", "sql": "SELECT s.name, d.building\nFROM student s\nJOIN department d ON d.dept_id = s.dept_id" } }
```

- This is all. The query is taken apart, PostgreSQL answers each stage, and the steps, lines, groups, ticks and sentences are made from that.
- It draws: CTEs, recursion round by round, every join, `USING`, subqueries (once, or once for each row), `WHERE` with yes, no and unknown, groups,
  `HAVING`, windows with the frame of one row, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`, and `UNION`, `INTERSECT`, `EXCEPT`.
- `"rows": 6` in `data` shows fewer rows of a long table.
- The reader gets the same drawing for any own query, with the button **How it runs**.
- **Choose the query so that the point of the lesson is visible in few rows**: 3 to 8 rows, at most 5 columns.
- **When not to use it:** when the reader should first see the idea without SQL. Then tell a story.

## 3. A story on tables: `story/tell`

```json
{ "kind": "sql", "view": "story/tell", "title": "The building of Asha, found by hand",
  "data": {
    "db": "college",
    "asks": { "student": "SELECT roll, name, dept_id FROM student WHERE roll <= 3 ORDER BY roll",
              "department": "SELECT dept_id, building FROM department ORDER BY dept_id" },
    "steps": [
      { "title": "Two lists, and one question", "text": "Where does Asha sit?", "show": [{ "of": "student", "lit": { "1": "now" } }, "department"] },
      { "title": "Find the row with the same value", "text": "The row CS holds the building.", "result": "Asha sits in Block A",
        "show": [{ "of": "student", "lit": { "1.dept_id": "now" } }, { "of": "department", "lit": { "CS": "now" } }],
        "links": [["student:1", "department:CS"]] } ] } }
```

- **`asks`**: queries by name. Always `ORDER BY`, so that the rows cannot change places.
- **`steps`**: `title`, `text`, `show`; when useful `result`, `sql` (a statement beside the tables), `lit` (pieces of that statement; `"id#2"` is the second place), `links`.
- **`show`**: a name, or `{ "of": name, … }` with `as` (its id on the stage), `name` (over the table; `""` for none), `cols`, `soft` (columns that may go on a phone),
  `rows`, `lit` (a row `"1"`, a column `"building"`, a cell `"1.dept_id"`), `marks` (`{"1": "yes"}`), `at` (after which statement of `script`).
- **A row's name** is its value in the first column; say `"keys": { "enrolled": ["roll", "course_id"] }` when that is not enough. A table with the same `as` on two steps keeps its rows: they glide.
- Tones: `now` (this step), `seen`, `done`, `bad`, `gone`. One `now` idea a step.
- For tables that change, write `script` (statements) and `watch` (queries asked after each).

## 4. Two queries side by side: `compare/two`

```json
{ "kind": "sql", "view": "compare/two", "title": "With the bridge, and without it",
  "data": { "db": "college", "names": ["With the bridge", "Without it"],
            "asks": { "a": "SELECT …", "b": "SELECT …" },
            "lit": [["s.dept_id = d.dept_id"], ["d.building = 'Block A'"]],
            "say": ["About the first.", "About the second.", "About the difference."] } }
```

Rows that only one of them has are coloured by the build. `"first": ["r", "s"]` shows other queries of `asks` before.

**`compare/hunt`** (`sql-15-g-hunt`, `sql-15-t-fails`): are two queries always the same? The reader picks a pair and what the table `s` holds (ordinary, a repeat, a `NULL`,
empty). `pairs` have `name`, `names`, `a`, `b`, `lit` and one sentence `say` for each of the `worlds`. `setup` makes `s0`, `s1` …, one for each world, and `r` if a query reads it.
`asks` holds `r`, `s0` … and, for pair i, world k: `"i-k-a"`, `"i-k-b"`, the query with `FROM s` written as `FROM sk s`. The build says what is missing.

**The figure on the course's page** is view `course/map`: one question for each chapter in `client/src/motion/sql/course.ts`. PostgreSQL's answers are written to
`course.gen.ts` by `node --experimental-strip-types scripts/gate-notes/sql-course-map.mjs`; a test fails while they are old.

## 5. Statements that change tables: `change/script`

```json
{ "kind": "sql", "view": "change/script", "title": "The parent goes, and its children",
  "data": { "db": "empty", "setup": "CREATE TABLE …; INSERT …;",
            "script": ["DELETE FROM dept WHERE id = 1"], "watch": { "dept": "TABLE dept", "emp": "SELECT * FROM emp ORDER BY id" },
            "start": "Two departments and three people.", "say": [["The department goes", "CASCADE takes its people with it."]] } }
```

New rows and changed cells are lit, rows that go turn grey once, and an error stands there in PostgreSQL's words.

## 5b. Two sessions: `sessions/run`

PostgreSQL in the browser has one connection, so NexoraDB runs these figures. What each session sees, waits for or is refused is worked out, never typed.

```json
{ "kind": "sql", "view": "sessions/run", "title": "Who has to wait?", "wide": true,
  "data": { "setup": "CREATE TABLE …; INSERT …;", "who": ["Asha", "Ravi"], "watch": "SELECT * FROM account ORDER BY id",
            "start": "What the reader sees first.", "locks": true,
            "steps": [{ "by": 0, "sql": "BEGIN; UPDATE …", "title": "Asha changes row 1", "why": "One or two sentences." }] } }
```

- `by` is a place in `who`. Names have at most six letters, or they touch the clock on a phone. `"sql": "CRASH"` restarts the server.
- `watch` reads one table, ordered by its first column, which names the rows.
- `levels`: isolation levels the reader can choose. A step says something else at another level with `"at": { "repeatable read": { "title", "why" } }`.
- `locks: true` adds a column with the holder of each row. `show: "circle"` draws who holds and who waits; it needs exactly two rows.
- After a change run `python3 content/gate-notes/_checks/sql/ch10_sessions.py`: it plays every such figure in two connections of a real PostgreSQL server and compares each step.

## 6. A view of your own

When none of the four fits (an index as a tree, two sessions side by side, a calendar), write a view in **your part's file**
`client/src/motion/sql/views/<part>.ts`; all of them are registered already. The best model is `views/compare.ts`.

- A view is a function from the figure's `data` to steps. `f.step(title, reason, panels, { result })`. The shell draws, times and folds.
- Panels: `sql` and `rel` (`motion/sql/panels.ts`), and every panel of the networks course: `table`, `map`, `time`, `states`, `plot`, `lanes`, `formula` … (`motion/network/picture.ts`,
  [`network-figures.md`](network-figures.md)). `beside: true` puts a panel at the right when there is room. For a tree or a graph a view may return a
  recording of Nexora Motion instead (`m.tree`, `m.graph`), as the views in `motion/compiler/views/` do.
- `controls` and `tasks` let the reader change something: see the network views.
- Ask PostgreSQL through `asks`, `sql` or `script` and read `got`, `trace`, `states`. **Never write a result into the file.**
- Whatever has the same id on two steps moves; a cell with `from` comes out of another one.

**The views of `rows.ts`**, free to use in any lesson:

| View | What the reader does | Data |
|---|---|---|
| `rows/choices` | changes a clause; the whole query is taken apart again (as `lens/steps`) | `choices`: `[{ label, options }]`; `runs`: one statement for each combination, `"0-2"` = first option of the first choice, third of the second |
| `rows/names` | picks the clause that uses an alias | `alias`, `means`, `places`: `[{ name, clause, sql, why }]`; those that run also in `asks` by their number, those that fail in `script` |
| `rows/errors` | reads PostgreSQL's words on a broken query, then sees it repaired | `broken`: `[{ name, means, say }]`, `script`: the broken ones, `asks`: the repaired ones by number |
| `rows/truth` | sets two sides of AND or OR to true, false or unknown | `asks.all`: nine rows p, q, p AND q, p OR q from PostgreSQL |
| `rows/keep` | picks a statement; the rows it takes are lit in the whole list | `asks.all`, `over` (its heading), `start`, `label`, `variants`: `[{ name, sql, why, read? }]`, what each takes in `asks` by its number |
| `rows/span` | picks a condition; it lies as a bar on a line of numbers or days | `asks.points` (row, place as a number, more columns), `from`, `to`, `ticks`, `variants`: `[{ name, sql, bars, why, end }]` |
| `rows/like` | types a LIKE pattern and sees which piece covers which letters | `asks.names`, `tries`, what each try finds in `asks` by its number |
| `rows/sort` | picks two sort keys; frames for the first, the second sorts inside | `asks.start`, `"0a"` (first key), `"0b"` (both), `variants`: `[{ name, by, one, two }]` |
| `rows/branches` | follows each row to the first true branch of a CASE | `asks` by number with the columns `hit` and `label`; `variants`: `[{ name, branches, end }]` |
| `rows/move` | picks a function; each value goes to its new place on a line | `asks.points` (row, place as a number, more columns), in `asks` by number (row, new place, printed value), `from`, `to`, `ticks`, `variants`: `[{ name, sql, why, end }]` |
| `rows/letters` | picks a function; the letters it takes are lit under their numbers | `asks` by number (text, first letter, how many, printed value), `column`, `start`, `label`, `variants`: `[{ name, sql, why, end }]` |

**Views for joins** (`views/joins.ts`; copy the example file and change the queries):

| View | Shows | Example |
|---|---|---|
| `joins/path` | the tables as a map, the foreign keys as arrows, and the joins along the path of a question the reader picks | `sql-04-m-path` |
| `joins/kinds` | one pair of tables under JOIN, LEFT, RIGHT and FULL | `sql-04-o-kinds` |
| `joins/climb` | a tree (managers); each self join is one step up | `sql-04-e-climb` |
| `joins/ways` | rows as arrows; the join as two-step ways, counted at each place in the middle | `sql-04-c-ways` |
| `joins/bands` | a number that falls into one band, with `BETWEEN` or half-open | `sql-04-b-bands` |
| `joins/overlap` | a new booking against the ones that are there | `sql-04-d-overlap` |

**Three languages** (`views/languages.ts`): `languages/steps` writes a question in algebra, calculus and SQL, lights one part in all three at once, and shows what
PostgreSQL gives for that part. `questions`: `[{ name, say, algebra, calculus, sql, steps: [{ title, why, lit: [[…], […], […]], show }] }]`; `asks.q1`, `asks.q2` … are the
`sql` of the questions, the other `asks` the parts. Example: `sql-06-l-steps`.

**Views for tables, keys and rules** (`views/schema.ts`; a `script` runs for real, so a refused statement shows PostgreSQL's own words):

| View | Shows | Example |
|---|---|---|
| `schema/form` | a paper form becomes a `CREATE TABLE`, field by field | (for “create table”) |
| `schema/blueprint` | the plan of several tables, read from the catalogue | (for “create table”) |
| `schema/gate` | rows arrive one by one; the rule that stops one is named | `sql-09-c-ex-cross` |
| `schema/enter` | the reader puts a row together; the rules are asked in PostgreSQL's order. A rule with `to` draws a line to the row it finds. More fields are fine: `sql-09-form` has them | `sql-09-f-enter` |
| `schema/arrows` | tables with foreign keys as lines, and what a delete does under each rule the reader picks (`stories`) | `sql-09-f-rules` |
| `schema/flow` | a script, statement by statement: `read` lights the cells that are read, `from` lets a value travel from cell to cell, `links` draws the pairs | `sql-09-d-update` |
| `schema/refused` | a task: which statements go through? | `sql-09-c-ex-task` |

**Views for windows and recursion** (`views/windows.ts`, where every field is described; `sql` is the statement that PostgreSQL runs):

| View | Shows | Example |
|---|---|---|
| `windows/beside` | `GROUP BY` folds the rows, `OVER` keeps them and writes the total beside each. `asks.rows`, `asks.groups` | `sql-07-over-beside` |
| `windows/slide` | any window function, row by row: the part as a frame, the rows of the window in grey, the current row in blue, and a sentence that says where the value comes from. It is worked out for aggregates, the ranking functions, `lag`, `lead`, `first_value`, `last_value` and `nth_value`. `choose` lets the reader switch between several windows | `sql-07-lag-last` |
| `windows/curve` | the values and the smooth line of a moving average, with one frame drawn. `asks.rows` has three columns | `sql-07-frame-curve` |
| `windows/rounds` | `WITH RECURSIVE` round by round: the working table that is read, and the result that grows. `parts` names the pieces of the statement to light, `say` replaces the sentence of a round, `answer` adds the query after it | `sql-08-tree-ex-reach` |
| `windows/tree` | the same rounds on a drawing: a tree places itself, a map with circles gets its places in `at`. `parts` adds the statement | `sql-08-tree-route` |

Programs, users and injection (chapter 11):

| View | Draws | Example |
|---|---|---|
| `engine/program` | a PL/pgSQL program line by line, with its variables, a cursor's finger and the rows it hands out. Written by `_checks/sql/ch11_programs.py --write`, which lets PostgreSQL note every line; never by hand | `sql-11-refund` |
| `inject/login` | the reader types into a form; the text becomes part of a statement or a parameter, and NexoraDB runs it. Red letters are read as SQL. `tries` are answered by PostgreSQL as well (`asks.t0`, `t1` …), and both must agree | `sql-11-login` |
| `plans/tree` | a plan from the inside out, rows flowing up. `plans` lists one or more to choose from: `name`, `ask` (a name in `asks`, always `SELECT * FROM look($q$…$q$)`), `sql` (what stands on the stage), `end`, and in `say` your own words for a step by its id (`p` the top, `p0`, `p00` …). `show`: `rows`, `guess` (expected against real) or `pages` | `sql-12-loops` |
| `plans/pages` | the pages of a table as squares and those a query touches: `read` and `use` name asks that give page numbers | `sql-12-ex-scans` |
| `plans/looks` | nested loop, hash and merge join on two small tables, looks counted | `sql-12-joins` |

**Limits, checked by the build:** 14 steps, 3 panels a step, title 60 letters, reason 260, hint 160. It must fit a stage of **238 px** (a folded example
on a phone), or 328 px with `"wide": true` for a figure that is never folded. No text under 11 px.

**Look at it:** `npm run client:dev`, then `/viz-lab?machine=sql/sql-05` (every figure whose name you give). At 1280 and at 360 px, light and dark, every step.

## 7. A live query: `:::sql`

````
:::sql{#sql-first db="college" title="Each student with the building"}
```sql
SELECT s.name, d.building
FROM student s
JOIN department d ON d.dept_id = s.dept_id;
```
:::
````

- The result stands under it at once, without loading anything. **Change it and run it** opens the editor there.
- `guess="How many rows?"` hides the result until the reader has thought. Use it often.
- `expect="error"` for a statement that must fail; the build demands the error. A block ` ```setup ` before the query makes your own tables.
- The answer must be the same each time: an `ORDER BY` where the order matters, no `now()`, no `random()`. The build runs it twice.

## 8. A problem to solve: `:::solve`

In the lesson: `:::solve{id="nx-sql-04-01-s01" view="row" depth="quick"}`. In the chapter's `problems.json`:

| Field | What |
|---|---|
| `id` | `nx-sql-CC-LL-sNN` |
| `title`, `level`, `tags` | `easy`, `medium` or `hard` |
| `db`, `setup` | the tables |
| `ask` | the question, with every column name it wants. Say what happens with ties, `NULL` and repeated rows |
| `start` | text in the editor at the beginning, if any |
| `hints` | from a nudge to nearly the answer |
| `solutions` | `sql`, `name`, `note`. Two different ways where there are two |
| `wrong` | **mistakes people really make**, each with its `why`. The reader who makes it reads this sentence |
| `cases` | hidden tables: `name` and the `sql` that changes the rows. An empty table, a tie, a `NULL`, a group without rows |
| `ordered` | `true` only when the question asks for an order |
| `probe` | for `INSERT`, `UPDATE`, `CREATE …`: the query that reads what the answer left |
| `uses`, `avoid` | words the question asks for or forbids (“without a window function”) |

**The build proves it:** every solution passes every case, every wrong answer fails one, and no two wrong answers are confused. If a wrong answer is
accepted, the cases are too weak: add one. Answers are compared as bags of rows; column names do not matter, their number and order do.
