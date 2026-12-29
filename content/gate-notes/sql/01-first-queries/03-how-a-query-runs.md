---
id: how-a-query-runs
subject: sql
chapter: first-queries
title: "The order a query runs in"
order: 3
prerequisites: [first-select]
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual: SELECT (Description, and Output Names under GROUP BY and ORDER BY), section 7.2; MySQL 8.4 manual, section 15.2.13 (SELECT)."
updated: "2026-12-28"
---

The booking office adds a fee of 50 to every fare and wants to see only the tickets over 1000. The query gives the sum a name in its first line and uses this name in its third.
**PostgreSQL answers: column “total” does not exist.** But there it stands, two lines above!

The name is there for your eyes. For the database it is not there **yet**, because a query does not run from top to bottom.

Scope: **GATE 2027**. Whoever knows the running order can work out any query on paper, one small table after another.

:::why{#why}
- **The problem:** A query with seven clauses. What does it print?
- **The obvious way:** Read it like a story, from the first word to the last.
- **Where it hurts:** The first word is `SELECT`: which columns to print. But of which rows? Nobody has read a table yet.
- **The idea:** Begin where the rows come from. Each clause takes the table that the one before has left, and hands on a new one.
- **What you get:** One long query becomes a few small tables, and you can check each of them.
:::

:::terms{#terms}
- **WHERE:** Tests single rows. Those that fail go.
- **GROUP BY:** Puts rows with the same value together, and makes one row of each group.
- **Count:** `count(*)` is the number of rows in a group. `sum(x)` adds up a column.
- **HAVING:** Tests whole groups. Those that fail go.
- **ORDER BY:** Sorts the finished rows. `DESC` means the largest first.
- **LIMIT 2:** Keeps the first two rows.
:::

## The busiest trains, by hand

You have 13 booking slips and no computer. Which two trains have the most confirmed tickets?

1. Lay all slips on the table.
2. Throw out the slips that are waiting or cancelled.
3. Make one pile for each train.
4. Throw out the piles with only one slip.
5. For each pile, write train and number on a card.
6. Sort the cards, the largest number first.
7. Keep the first two.

These are `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`, in this order. Nobody would write the cards first.

:::world{#world}
- **“Top 10 songs of the week”:** Filter the week, group by song, count, sort, keep 10. The same seven steps.
- **An error in the night:** A report stops with “column does not exist”. Knowing the order, you find the clause in a minute.
- **A faster report:** What `WHERE` removes, nobody has to group or sort. So filter as early as possible.
- **Inside the machine:** PostgreSQL may take another road, such as an index. It must reach the same answer as this order.
:::

## Follow a query clause by clause

**Picture it:** a row of people stands at a long table. Each does one job, then pushes the slips to the next. Nobody can use what a person further down has not done yet.

| Runs | Clause | Takes | Hands on |
|---|---|---|---|
| 1 | `FROM`, joins | tables | rows |
| 2 | `WHERE` | rows | fewer rows |
| 3 | `GROUP BY` | rows | one row for each group |
| 4 | `HAVING` | groups | fewer groups |
| 5 | `SELECT` | rows or groups | the columns of the answer |
| 6 | `DISTINCT` | answer rows | different rows |
| 7 | `ORDER BY` | answer rows | the same, sorted |
| 8 | `LIMIT` | sorted rows | the first few |

**Rule:** `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`. A clause that is missing is passed over.

:::machine{#fig-run spec="sql-01-run" depth="quick"}
:::

Now choose “no WHERE” under the figure. The waiting tickets stay, and every number after that step is different.

Run it here, change it, and press **How it runs** for your own version:

:::sql{#sql-run db="railway" title="The busiest trains" guess="How many rows? And which train comes first?"}
```sql
SELECT train_no, count(*) AS tickets
FROM booking
WHERE status = 'CNF'
GROUP BY train_no
HAVING count(*) >= 2
ORDER BY tickets DESC, train_no
LIMIT 2;
```
:::

::::example{#ex-track level="easy" title="Write the number of rows beside each clause" depth="quick"}
The query above, on 13 bookings: 10 confirmed, 2 waiting, 1 cancelled.

:::step{why="FROM hands over everything."}
13 rows.
:::

:::step{why="WHERE keeps the confirmed ones."}
10 rows.
:::

:::step{why="GROUP BY makes one row for each different train among these 10."}
6 rows.
:::

:::step{why="HAVING wants two tickets or more. Three trains have only one."}
3 rows. SELECT and ORDER BY do not change the number.
:::

:::answer
`LIMIT 2` leaves **2 rows**. The road was 13, 10, 6, 3, 2.
:::
::::

**Spot it:** a question on the result or the number of rows of a query with several clauses.

:::trick{#trick-order title="Number the clauses first" depth="quick"}
Before you compute, write 1 beside `FROM`, 2 beside `WHERE`, and so on. `SELECT` stands on top and gets number 5. Then work in the order of the numbers.

- **Works when:** you want to know the answer of a query.
- **Fails when:** you ask how fast it is. The machine is free to take another road to the same answer.
- **Example:** `SELECT b FROM t WHERE a > 1 ORDER BY c`: 1 `FROM`, 2 `WHERE`, 5 `SELECT`, 7 `ORDER BY`.
:::

::::example{#ex-empty view="row" level="easy" title="WHERE throws everything out" adds="groups are made only from rows that are left" depth="quick"}
No booking has the status `XX`. What do these two print?

`SELECT train_no, count(*) FROM booking WHERE status = 'XX' GROUP BY train_no`
`SELECT count(*) FROM booking WHERE status = 'XX'`

:::step{why="GROUP BY gets no row, so there is no train and no group."}
The first prints no row.
:::

:::step{why="Without GROUP BY everything is one group, even when it is empty."}
The second prints one row.
:::

:::answer
**No row, and one row with 0.** Trains with 0 tickets never appear by grouping alone.
:::
::::

::::example{#ex-before view="row" level="medium" title="500 before, 500 after" adds="the same number in WHERE and in HAVING" depth="quick"}
Two queries add up payments for each method. One has `WHERE amount > 500`, the other `HAVING sum(amount) > 500`. Is the answer the same?

:::step{why="WHERE tests each payment before anything is added."}
Cash paid 540 and 310. The 310 goes, 540 is left.
:::

:::step{why="HAVING tests the finished sum."}
540 + 310 = 850 is over 500, so Cash stays with 850.
:::

:::answer
**No.** Cash has 540 in one and 850 in the other.
:::

:::machine{#fig-ex-before spec="sql-01-ex-before" depth="quick"}
:::
::::

::::example{#ex-distinct view="row" level="gate" title="DISTINCT and LIMIT together" adds="which of the two last steps runs first" depth="quick"}
The passengers live in Delhi (3), Jaipur (2), Mumbai (2) and Ahmedabad (1). How many rows has `SELECT DISTINCT city FROM passenger ORDER BY city LIMIT 3`?

:::step{why="DISTINCT comes before ORDER BY and LIMIT."}
8 rows become 4 cities.
:::

:::step{why="LIMIT cuts the sorted list of cities."}
Ahmedabad, Delhi, Jaipur.
:::

:::answer
**3 rows.** Had `LIMIT` run first, Ahmedabad and two of Delhi would have left only 2.
:::

:::machine{#fig-ex-distinct spec="sql-01-ex-distinct" depth="quick"}
:::
::::

:::practice{id="nx-sql-01-03-q01" view="row" title="The running order" depth="quick"}
:::
:::practice{id="nx-sql-01-03-q02" view="row" title="Rows after WHERE and HAVING" depth="quick"}
:::
:::practice{id="nx-sql-01-03-q05" view="row" title="DISTINCT with LIMIT 3" depth="quick"}
:::
:::practice{id="nx-sql-01-03-q06" view="row" title="Groups of no rows" depth="quick"}
:::
:::solve{id="nx-sql-01-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-03-s05" view="row" depth="quick"}
:::

## Which name exists here?

**Picture it:** a baby gets its name on the day it is born. Before that day nobody can call it. `SELECT` is the birthday of every name that you give with `AS`.

- A clause that runs **before** `SELECT` knows only the columns of the tables.
- A clause that runs **after** `SELECT` knows the new names too.

:::machine{#fig-names spec="sql-01-names" depth="quick"}
:::

**Rule:** a name given with `AS` can be used in `ORDER BY`. It cannot be used in `WHERE` or `HAVING`, and not beside it in the same `SELECT` list. PostgreSQL and MySQL also allow it in `GROUP BY`.

::::example{#ex-back level="easy" title="Back to the booking office" depth="quick"}
`SELECT train_no, amount + 50 AS total FROM fare WHERE total > 1000 ORDER BY total`. Which of the two uses of `total` is wrong?

:::step{why="Give each use the number of its clause. SELECT is number 5."}
`WHERE` has number 2, `ORDER BY` has number 7.
:::

:::step{why="A smaller number than 5 comes too early."}
2 is too early, 7 is late enough.
:::

:::answer
Only the one in `WHERE`. Write `WHERE amount + 50 > 1000` and leave `ORDER BY total` as it is.
:::
::::

**Spot it:** an alias in `WHERE` or `HAVING`, or the message “column … does not exist” about a name you have just invented.

:::trick{#trick-five title="Smaller than 5? Too early" depth="quick"}
Look at the number of the clause. Below 5, use the expression itself. Above 5, you may use the name.

- **Works when:** the name was made in the `SELECT` of the **same** query.
- **Fails when:** the name comes from a query in brackets after `FROM`. Then it is an ordinary column, known from number 1 on.
- **Example:** `HAVING` is number 4, so `HAVING count(*) > 2`, never `HAVING n > 2`.
:::

::::example{#ex-repair view="row" level="easy" title="Two ways to repair it" adds="an inner query makes the name earlier" depth="quick"}
Repair `… WHERE total > 1000` in two ways.

:::step{why="The table's own columns are known everywhere."}
`WHERE amount + 50 > 1000`
:::

:::step{why="A query in brackets belongs to FROM, so it is finished before WHERE begins."}
`FROM (SELECT train_no, amount + 50 AS total FROM fare) f WHERE total > 1000`
:::

:::answer
Both give the same rows. In the second, `total` is born one query earlier.
:::

:::machine{#fig-ex-repair spec="sql-01-ex-repair" depth="quick"}
:::
::::

::::example{#ex-shadow view="row" level="medium" title="An alias with an old name" adds="the name exists twice" depth="quick"}
`SELECT class, -amount AS amount FROM fare ORDER BY amount`. By which `amount` is it sorted?

:::step{why="ORDER BY runs after SELECT and looks at the columns of the answer first."}
There `amount` is the negative number.
:::

:::answer
**By the new one,** so the dearest class leads. `ORDER BY fare.amount` takes the stored column. In `GROUP BY` it is the other way round: the stored column wins.
:::

:::machine{#fig-ex-shadow spec="sql-01-ex-shadow" depth="quick"}
:::
::::

::::example{#ex-five view="row" level="gate" title="Which of these four stop?" adds="the rule on four places at once" depth="quick"}
Each on `fare`, in PostgreSQL:

1. `SELECT amount + 50 AS t, t * 2 FROM fare`
2. `SELECT amount + 50 AS t FROM fare ORDER BY t`
3. `SELECT amount + 50 AS t FROM fare ORDER BY t + 1`
4. `SELECT class, max(amount) AS t FROM fare GROUP BY class HAVING t > 900`

:::step{why="Inside one SELECT list all columns are worked out together. None can use its neighbour."}
1 stops.
:::

:::step{why="PostgreSQL takes the alias in ORDER BY only when it stands alone, not inside a calculation."}
2 runs, 3 stops.
:::

:::answer
**1, 3 and 4 stop.** 4 has the alias in `HAVING`, which runs before `SELECT`.
:::
::::

:::practice{id="nx-sql-01-03-q03" view="row" title="Which queries run?" depth="quick"}
:::
:::solve{id="nx-sql-01-03-s02" view="row" depth="quick"}
:::

## Read an error message

**Picture it:** a teacher reads your sentence aloud and stops at the first word that does not fit. The finger points at this word. The mistake may be the word itself, or something just before it.

- The message says **what** did not fit and in which line.
- PostgreSQL stops at the first error. Repair it, run again, and read the next one.

:::machine{#fig-errors spec="sql-01-errors" depth="quick"}
:::

**Rule:** read three things: the kind of error, the word in quotes, and the line. “Syntax error” means the grammar is broken. “Does not exist” means a name was not found.

::::example{#ex-read level="easy" title="Take a message apart" depth="quick"}
`ERROR: column "Delhi" does not exist, LINE 3: WHERE city = "Delhi"`

:::step{why="The kind: a name was looked for and not found."}
PostgreSQL thinks that Delhi is a column.
:::

:::step{why="What makes it think so? Double quotes always mean a name."}
The text should stand in single quotes.
:::

:::answer
`WHERE city = 'Delhi'`.
:::
::::

**Spot it:** a question that shows a query and asks why it fails, or which of several queries is legal.

:::trick{#trick-before title="Look one word back" depth="quick"}
At a syntax error, look first at the word **before** the pointer: a comma too many, a comma missing, a bracket left open.

- **Works when:** the message says “syntax error at or near”.
- **Fails when:** it says “does not exist”. Then the pointer stands on the wrong word itself.
- **Example:** `count(* FROM t`: the pointer is on `FROM`, the missing bracket is before it.
:::

::::example{#ex-after view="row" level="easy" title="Two mistakes, one message" adds="PostgreSQL does not see every mistake" depth="quick"}
`SELECT name city, phone FORM passenger`. The query should print three columns. What does PostgreSQL complain about?

:::step{why="After phone a second word without a comma is an alias."}
So `FORM` is read as the new name of `phone`, and nothing is wrong yet.
:::

:::step{why="After an alias, no other word can follow without a comma."}
At `passenger` it stops.
:::

:::answer
It names `passenger`, but `FORM` is wrong. That a comma is missing after `name`, it will never say.
:::

:::machine{#fig-ex-after spec="sql-01-ex-after" depth="quick"}
:::
::::

::::example{#ex-where-count view="row" level="medium" title="A count in WHERE" adds="the running order explains the message" depth="quick"}
`SELECT train_no, count(*) FROM booking WHERE count(*) >= 3 GROUP BY train_no` stops. Why, and what helps?

:::step{why="WHERE is number 2, the groups are made at number 3."}
There is nothing to count yet.
:::

:::answer
Move the test to `HAVING count(*) >= 3`, which is number 4.
:::

:::machine{#fig-ex-where-count spec="sql-01-ex-where-count" depth="quick"}
:::
::::

::::example{#ex-when view="row" level="gate" title="An error that does not come" adds="three moments at which an error can appear" depth="quick"}
Which of these stop? (a) `SELECT nme FROM passenger WHERE false`, (b) `SELECT 10 / (pid - 1) FROM passenger WHERE false`, (c) `SELECT 10 / (pid - 1) FROM passenger`

:::step{why="Grammar and names are checked before the first row is read."}
(a) stops, although no row would come out.
:::

:::step{why="A division happens only when a row reaches SELECT."}
In (b) no row gets there. In (c) the passenger with `pid` 1 does.
:::

:::answer
**(a) and (c) stop.** (c) says “division by zero”. A query can run today and fail tomorrow with other rows.
:::
::::

:::practice{id="nx-sql-01-03-q04" view="row" title="What does the pointer mean?" depth="quick"}
:::
:::solve{id="nx-sql-01-03-s04" view="row" depth="quick"}
:::

:::summary{#summary}
- A query runs in this order: `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`.
- Each clause takes the table of the one before and hands on a new one.
- `WHERE` tests single rows before the groups, `HAVING` tests whole groups after them.
- A name given with `AS` exists only after `SELECT`: in `ORDER BY` yes, in `WHERE` and `HAVING` no.
- `LIMIT` is the last step, after `DISTINCT` and the sort.
- At a syntax error, look one word before the pointer. At “does not exist”, look at the word itself.
:::
