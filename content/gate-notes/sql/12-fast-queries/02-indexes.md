---
id: indexes
subject: sql
chapter: fast-queries
title: Indexes that help, and indexes that do not
order: 2
prerequisites: [sql/reading-a-plan]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. All plans and page counts were measured in PostgreSQL on 24,000 bookings made for this chapter."
  - "Facts checked against the PostgreSQL 19 manual: chapter 11 (Indexes), CREATE INDEX and 5.5.5 (Foreign Keys)."
updated: "2026-12-29"
---

Your new site finds a booking at once. A year later it takes a second, then three.
**Why does a search get slower when nobody has touched it, and how can one line of SQL repair it?**

:::why{#why}
- **The problem:** The rows of a table lie in the order in which they came. To find some, all must be read.
- **The obvious way:** An index on every column, to be safe.
- **Where it hurts:** Each `INSERT` must now write into all of them, and half of them are never used.
- **The idea:** Look at the `WHERE`, the `JOIN` and the `ORDER BY` of the slow query. Make the one index that fits.
:::

:::terms{#terms}
- **Index:** A sorted list of values. Each entry names the place of its row.
- **Page:** The block of 8 kB in which rows are read.
- **Composite index:** An index on several columns.
- **Covering index:** One that holds everything a query asks for.
- **Partial index:** One that holds only some of the rows.
:::

:::machine{#fig-grow spec="sql-12-grow" depth="quick"}
:::

## One row out of many

**Picture it:** the index at the end of a book. You look up a word, find three page numbers, and open only these pages.

:::machine{#fig-find spec="sql-12-find" depth="quick"}
:::

**Rule:** `CREATE INDEX ON table (column)` helps when a query wants **few** rows out of many. `PRIMARY KEY` and `UNIQUE` make an index by themselves. A foreign key does **not**.

How the tree inside an index is built is in the database course: [Searching in a B+ tree](lesson:dbms/bplus-search).

::::example{#ex-count level="medium" title="How many pages with the index?" depth="quick"}
The six bookings of a passenger lie in six different pages. The index is two pages deep.

:::step{why="Walk down the index: root, then leaf."}
2 pages.
:::

:::step{why="Each entry leads to a page of the table."}
6 pages.
:::

:::answer
**8 pages** instead of 177. If all six rows were in one page, it would be 3.
:::
::::

**Spot it:** a Seq Scan on a big table that throws nearly everything away.

:::trick{#trick-where title="Which column needs it?" depth="quick"}
Take the column that stands alone in the `WHERE` or `ON` and leaves the fewest rows.

- **Works when:** it leaves a few percent of a big table or less.
- **Fails when:** the column has two or three values, such as a status.
- **Example:** `pid` leaves 6 of 24,000 rows, `status = 'CNF'` leaves 22,560.
:::

::::example{#ex-day view="row" level="easy" title="34 rows, but not 34 pages" adds="Rows that lie together cost fewer pages" depth="quick"}
34 bookings are for the first of March. Does the index on `day` lead to 34 pages?

:::step{why="Bookings are stored as they came in. For one day most came in within a month."}
Several rows of that day share a page.
:::

:::answer
**No, only to nine.** With two pages of the index that makes 11.
:::

:::machine{#fig-ex-day spec="sql-12-ex-day" depth="quick"}
:::
::::

::::example{#ex-fk view="row" level="medium" title="The slow DELETE" adds="A foreign key column has no index by itself" depth="quick"}
Deleting **one** passenger takes a second. The passenger has no bookings. Why?

:::step{why="Before the row goes, PostgreSQL must be sure that no booking points to it."}
It searches `booking` for this `pid`, and there is no index.
:::

:::answer
Make one on `booking (pid)`. It also helps each join with `passenger`.
:::

:::machine{#fig-ex-fk spec="sql-12-ex-fk" depth="quick"}
:::
::::

::::example{#ex-writes view="row" level="gate" title="What does an index cost?" adds="Each index must be written with every new row" depth="quick"}
`booking` has only its primary key. You add three more indexes. What happens to an `INSERT` of 1000 rows?

:::step{why="Each new row needs an entry in each index."}
Four entries a row in place of one.
:::

:::answer
It touches **about three times** as many pages, 9500 in place of 3000. Drop an index that nobody uses.
:::

:::machine{#fig-ex-writes spec="sql-12-ex-writes" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-02-q01" view="row" title="Count the pages" depth="quick"}
:::
:::practice{id="nx-sql-12-02-q02" view="row" title="Who makes the index?" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s02" view="row" depth="quick"}
:::

## Several columns: which order?

**Picture it:** a phone book is sorted by last name, then by first name. “All Kumars” is easy. “Everybody called Ravi” means reading the whole book.

:::machine{#fig-phone spec="sql-12-phone" depth="quick"}
:::

**Rule:** First the columns with `=`, then **one** column with a range or the `ORDER BY`. An index on `(a, b)` also serves queries on `a` alone. For `b` alone it is a poor help.

::::example{#ex-order level="medium" title="Build the index for a query" depth="quick"}
```sql
WHERE day >= '2026-03-01'
  AND train_no = 29101
```

:::step{why="Which column has an =?"}
`train_no`. It goes first, wherever it stands in the `WHERE`.
:::

:::step{why="Then the range."}
`day`.
:::

:::answer
`CREATE INDEX ON booking (train_no, day);` The order in the `WHERE` does not matter, the order in the index does.
:::
::::

**Spot it:** two conditions in one `WHERE`, or a condition and an `ORDER BY … LIMIT`.

:::trick{#trick-block title="One block or many?" depth="quick"}
Write a few entries in sorted order and mark those you want. Do they stand in one block?

- **Works when:** you test it for each query that shall use the index.
- **Fails when:** you stop at “both columns are in it”. Marked entries that are scattered cost much more.
- **Example:** `(train, day)` for one train in March: one block. `(day, train)`: thirty small pieces.
:::

::::example{#ex-second view="row" level="easy" title="Only the second column" adds="Without the first column there is no block" depth="quick"}
There is an index on `(train_no, day)`. Does it help for `day = '2026-03-01'` alone?

:::step{why="The entries of this day are scattered: some under each train."}
There is no single place to begin.
:::

:::answer
**Hardly.** Since version 18, PostgreSQL can jump from train to train. With 12 trains that is still useful. With 4000 passengers in front it is not.
:::
::::

::::example{#ex-eqfirst view="row" level="medium" title="One train, three months" adds="= before range keeps the index walk short" depth="quick"}
Same query, two indexes: `(train_no, day)` and `(day, train_no)`. How many pages of the index are read?

:::step{why="In the second one, all trains of three months lie between the entries you want."}
They are read and passed over.
:::

:::answer
**2 against 8.** The more trains there are, the bigger the difference.
:::

:::machine{#fig-ex-eqfirst spec="sql-12-ex-eqfirst" depth="quick"}
:::
::::

::::example{#ex-sorted view="row" level="gate" title="The index that sorts for you" adds="An index also gives an order, so LIMIT can stop early" depth="quick"}
`WHERE train_no = 29101 ORDER BY day LIMIT 5`. 2000 rows fit. Which index makes it fast?

:::step{why="Within one train, the entries of (train_no, day) stand in the order of day."}
No sorting is needed, and `LIMIT` stops after five.
:::

:::answer
**`(train_no, day)`: 6 pages against 177.** `DESC` works too: the index is read backwards.
:::

:::machine{#fig-ex-sorted spec="sql-12-ex-sorted" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-02-q03" view="row" title="How far does the index reach?" depth="quick"}
:::
:::practice{id="nx-sql-12-02-q04" view="row" title="Which queries does it serve?" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s04" view="row" depth="quick"}
:::

## Covering, partial, expression

**Picture it:** three small books beside the big one. One already has the phone number next to the name. One lists only the open cases. One is sorted by nickname.

:::machine{#fig-cover spec="sql-12-cover" depth="quick"}
:::

```sql
-- covering
CREATE INDEX ON booking (pid)
  INCLUDE (amount);
-- partial: some rows only
CREATE INDEX ON booking (day)
  WHERE status = 'WL';
-- expression
CREATE INDEX ON passenger
  (lower(email));
```

**Rule:** The query must fit the index. Covering: it asks for **no other** column. Partial: it repeats the **same condition**. Expression: it writes the **same expression**.

::::example{#ex-which level="medium" title="Which kind helps here?" depth="quick"}
A nightly job looks for unpaid orders: 300 of two million. `SELECT * FROM orders WHERE NOT paid ORDER BY created`

:::step{why="All columns are wanted, so covering would double the table."}
Not covering.
:::

:::step{why="Only very few rows are ever asked for."}
Partial, and sorted by what the query sorts by.
:::

:::answer
`CREATE INDEX ON orders (created) WHERE NOT paid;` Paid orders cost nothing in it.
:::
::::

**Spot it:** `Index Only Scan` in a plan means covering. The same constant in every query (`status = 'WL'`) asks for a partial index. A function around the column asks for an expression.

:::trick{#trick-star title="SELECT * takes it away" depth="quick"}
Name only the columns you need. Then an index may cover the query.

- **Works when:** a query runs very often and needs one or two columns.
- **Fails when:** the table changes all the time. PostgreSQL then has to look into the table whether a row is visible (`Heap Fetches`), until `VACUUM` has run.
- **Example:** `sum(amount)` for one passenger: 3 pages in place of 8.
:::

::::example{#ex-lower view="row" level="easy" title="Login with capital letters" adds="An index can hold the result of a function" depth="quick"}
`WHERE lower(email) = 'kabir.verma7@mail.example'` is slow, although `email` has an index. What helps?

:::step{why="The index is sorted by email, with capitals and all."}
It says nothing about `lower(email)`.
:::

:::answer
An index on **`(lower(email))`**: 3 pages in place of 41.
:::

:::machine{#fig-ex-lower spec="sql-12-ex-lower" depth="quick"}
:::
::::

::::example{#ex-partial view="row" level="medium" title="Only the waiting list" adds="A partial index is small, but needs its condition in the query" depth="quick"}
The office only ever looks at waiting bookings, 480 of 24,000. How small can the index be?

:::step{why="Rows that do not fit the WHERE of the index are not in it."}
480 entries.
:::

:::answer
**4 pages in place of 24.** But a query without `status = 'WL'` cannot use it.
:::

:::machine{#fig-ex-partial spec="sql-12-ex-partial" depth="quick"}
:::
::::

::::example{#ex-seat view="row" level="gate" title="Unique, but only for some rows" adds="A partial UNIQUE index is a rule" depth="quick"}
A seat may have many cancelled bookings, but only one valid one. `UNIQUE (train, no)` is too strict. What then?

:::step{why="A partial index leaves rows out. A unique one compares only the rows it holds."}
Leave out what is cancelled.
:::

:::answer
`CREATE UNIQUE INDEX … WHERE status = 'CNF'`. It holds with two sessions as well, unlike a check in your program.
:::

:::machine{#fig-ex-seat spec="sql-12-ex-seat" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-02-q05" view="row" title="Without opening the table" depth="quick"}
:::
:::practice{id="nx-sql-12-02-q06" view="row" title="How much smaller?" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s06" view="row" depth="quick"}
:::

## Why was it not used?

**Picture it:** you want to read nearly every page of a book. Nobody would do that by way of the index at the end.

:::machine{#fig-unused spec="sql-12-unused" depth="quick"}
:::

**Rule:** There are two reasons. The index **cannot** be used, because the column does not stand alone. Or it **should not**, because too many rows are wanted or the table is tiny. Repair the first. Leave the second to the planner.

::::example{#ex-three level="medium" title="Can or cannot?" depth="quick"}
There is an index on `pid`. Which of these can use it: `pid = 5`, `pid + 1 = 6`, `pid IN (5, 9)`, `pid <> 5`?

:::step{why="The index is sorted by pid, not by pid + 1."}
`pid + 1 = 6` cannot. Write `pid = 6 - 1`.
:::

:::step{why="Everything except 5 is nearly the whole table."}
`<>` is never searched with a B-tree index.
:::

:::answer
**`pid = 5` and `pid IN (5, 9)`.** The second walks down twice.
:::
::::

**Spot it:** a function, a cast or a sum on the side of the column. `%` as the first sign of a pattern. An `OR` of which one half has no index.

:::trick{#trick-alone title="Leave the column alone" depth="quick"}
Move everything to the other side, until the bare column stands on one side.

- **Works when:** the operation can be turned round: `price * 2 > 100` becomes `price > 50`.
- **Fails when:** it cannot, as with `lower(email)`. Then index the expression.
- **Example:** `booked_at::date = d` becomes `booked_at >= d AND booked_at < d + 1`.
:::

::::example{#ex-like view="row" level="easy" title="Ends with, begins with" adds="A leading % takes away the place to begin" depth="quick"}
Which one can use an index on `name`: `LIKE 'Kiran R%'` or `LIKE '%Reddy'`?

:::step{why="A sorted list can only be entered if you know the beginning."}
`Kiran R` is a beginning.
:::

:::answer
**The first.** In PostgreSQL the index must be made with `text_pattern_ops`, or with the collation `C`. For “contains” there is the extension `pg_trgm`.
:::

:::machine{#fig-ex-like spec="sql-12-ex-like" depth="quick"}
:::
::::

::::example{#ex-func view="row" level="medium" title="All of one day" adds="A cast on the column becomes a range" depth="quick"}
`booked_at` has an index and holds date and time. `WHERE booked_at::date = '2026-03-01'` still reads everything. Repair it.

:::step{why="Say with the bare column when this day begins and ends."}
From midnight on, and before the next midnight.
:::

:::answer
**3 pages against 177.** Use `<` for the end. `BETWEEN` would take in the next midnight.
:::

:::machine{#fig-ex-func spec="sql-12-ex-func" depth="quick"}
:::
::::

::::example{#ex-or view="row" level="gate" title="Half of an OR" adds="OR needs an index for both halves" depth="quick"}
`WHERE pid = 1234 OR amount = 300`. There is an index on `pid` only. Is it used?

:::step{why="Rows with amount = 300 can be anywhere."}
To find them, the whole table must be read. Then the index on `pid` saves nothing.
:::

:::answer
**No.** With a second index on `amount` PostgreSQL can ask both and unite the places (`BitmapOr`). With `AND`, one index is enough.
:::
::::

:::practice{id="nx-sql-12-02-q07" view="row" title="Who stands alone?" depth="quick"}
:::
:::practice{id="nx-sql-12-02-q08" view="row" title="Is the planner wrong?" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-02-s08" view="row" depth="quick"}
:::

Elsewhere: MySQL makes an index for each foreign key by itself, and stores the rows inside the primary key. It has no partial indexes. SQL Server says “filtered index” and also has `INCLUDE`. Oracle has indexes on expressions.

:::world{#world}
- **On a live system:** `CREATE INDEX CONCURRENTLY` builds it without stopping the writers.
- **Cleaning up:** `pg_stat_user_indexes` counts how often each index was used. Zero for months: a candidate to drop.
- **Interviews:** “Which index would you make for this query?” Answer with the order of the columns, and say why.
- **When not to use it:** For small tables, for columns with few values, and for tables that are mostly written, such as logs.
:::

:::summary{#summary}
- An index pays when few rows out of many are wanted.
- `PRIMARY KEY` and `UNIQUE` bring one along, a foreign key does not.
- Order: columns with `=`, then the range or the `ORDER BY`.
- `INCLUDE` covers, `WHERE` makes it partial, `(lower(x))` indexes an expression.
- The column must stand alone. No `%` in front.
- For half the table, a full read is right.
- Every index makes writing slower.
:::
