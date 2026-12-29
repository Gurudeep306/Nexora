---
id: grouping-sets
subject: sql
chapter: groups-and-totals
title: "ROLLUP, CUBE and GROUPING SETS"
order: 6
prerequisites: [group-by]
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.2.4 (GROUPING SETS, CUBE, and ROLLUP) and 9.21 (Aggregate Functions, Grouping Operations)."
updated: "2026-12-28"
---

Every printed bill has it: single lines, then a **subtotal**, and at the end one **total**. The numbers are of three different sizes, and still they stand in one table.

`GROUP BY` gives you one size at a time. This lesson shows how one query gives you all of them.

Scope: beyond the GATE syllabus. It is standard SQL, used in reports and asked in interviews about data.

:::why{#why}
- **The problem:** A report needs the pairs, the subtotals and the grand total together.
- **The obvious way:** Three queries, glued together with `UNION ALL`.
- **Where it hurts:** The table is read three times. A `WHERE` changed in one query and forgotten in another gives totals that do not fit.
- **The idea:** Tell `GROUP BY` **a list of groupings**. The rows are the same for all of them.
:::

:::terms{#terms}
- **Subtotal:** The total of one part, such as one train.
- **Grand total:** The total of all rows.
- **Grouping set:** One list of columns to group by. The empty list `()` puts all rows into one group.
- **ROLLUP:** Drops the columns one after the other, from the right.
- **CUBE:** Takes every choice of the columns.
:::

## How far do three queries take you?

The small table `money` holds the payments of two trains. Look at the long way first, then at the short one.

:::machine{#fig-glued spec="sql-05-glued" depth="quick"}
:::

- Each of the three queries is a plain `GROUP BY` with one column less.
- A subtotal has no single method. So `NULL` must stand in that column.

:::sql{#sql-first db="railway" title="Bookings of each train, with subtotals"}
```sql
SELECT train_no, status, count(*) AS bookings
FROM booking
GROUP BY ROLLUP (train_no, status)
ORDER BY train_no NULLS LAST, status NULLS LAST;
```
:::

:::world{#world}
- **A shop:** Sales by product, by group of products, and in total.
- **A company:** Costs by team, by department, and for the whole company.
- **A dashboard:** One query fills the small numbers and the big one.
- **When not to use it:** When another program adds up the rows again. It would add the subtotals too.
:::

## Subtotals

**Picture it:** a sheet of paper with a table. First you add up each small box. Then you fold away the last column and add again. Then you fold away the next one, until one number is left.

:::machine{#fig-levels spec="sql-05-levels" depth="quick"}
:::

**Rule:** each way of writing stands for a list of grouping sets.

- `ROLLUP (a, b)` is `(a, b)`, `(a)`, `()`.
- `CUBE (a, b)` is `(a, b)`, `(a)`, `(b)`, `()`.
- `GROUPING SETS ((a), (b))` is exactly the list you write.

::::example{#ex-rows level="medium" title="How many lines has the report?" depth="quick"}
Train 29101 was paid by UPI and in cash, train 29417 by UPI and by card. How many rows give `ROLLUP (train_no, method)` and `CUBE (train_no, method)`?

:::step{why="Only pairs that occur make a row. There is no line for 29101 by card."}
4 pairs.
:::

:::step{why="ROLLUP drops the method, then the train."}
$4 + 2 + 1 = 7$
:::

:::step{why="CUBE also drops the train alone. Three methods occur."}
$7 + 3 = 10$
:::

:::answer
**7 and 10.**
:::
::::

**Spot it:** “with subtotals”, “and a line for all”, or totals of different sizes in one table.

:::trick{#trick-levels title="n + 1 levels, or 2 to the n" depth="quick"}
Count the levels first, then the rows on each level. `ROLLUP` of $n$ columns has $n + 1$ levels, `CUBE` has $2^n$.

- **Works when:** you count the values that **occur** on each level.
- **Fails when:** you multiply. Pairs that never occur have no row.
- **Example:** `CUBE` of 3 columns: 8 levels. `ROLLUP`: 4.
:::

::::example{#ex-total view="row" level="easy" title="One line for all" adds="ROLLUP of a single column adds the grand total" depth="quick"}
You have the money for each method. Add a line for all methods.

:::step{why="Dropping the only column leaves (), and that is one group with all rows."}
`GROUP BY ROLLUP (method)`
:::

:::answer
**One more row: `NULL`, 10190.**
:::

:::machine{#fig-ex-total spec="sql-05-ex-total" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="medium" title="Which subtotal do you get?" adds="ROLLUP drops from the right, so the order matters" depth="quick"}
`ROLLUP (train_no, method)` or `ROLLUP (method, train_no)`: which one gives a total for each method?

:::step{why="The last column goes first."}
What stands in front stays longest.
:::

:::answer
**`ROLLUP (method, train_no)`.** The large unit first, as year before month.
:::

:::machine{#fig-ex-order spec="sql-05-ex-order" depth="quick"}
:::
::::

::::example{#ex-fixed view="row" level="gate" title="Subtotals, but no grand total" adds="a column outside ROLLUP stays in every grouping" depth="quick"}
What does `GROUP BY train_no, ROLLUP (method)` give?

:::step{why="ROLLUP (method) is (method) and (). The train is added to both."}
`(train_no, method)` and `(train_no)`
:::

:::answer
**Pairs and trains, without a line for all.**
:::

:::machine{#fig-ex-fixed spec="sql-05-ex-fixed" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-06-q01" view="row" title="Count the rows of ROLLUP" depth="quick"}
:::
:::practice{id="nx-sql-05-06-q02" view="row" title="Count the rows of CUBE" depth="quick"}
:::
:::practice{id="nx-sql-05-06-q03" view="row" title="The same as ROLLUP" depth="quick"}
:::
:::practice{id="nx-sql-05-06-q04" view="row" title="Adding up a report" depth="quick"}
:::
:::solve{id="nx-sql-05-06-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-06-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-06-s03" view="row" depth="quick"}
:::

## Which NULL is it?

**Picture it:** two empty boxes on a form. One is empty because nobody knew the answer. The other is empty because the question was not asked. They look the same. You need a mark that says why.

:::machine{#fig-which-null spec="sql-05-which-null" depth="quick"}
:::

**Rule:** `grouping(x)` is **1** if this row was made with `x` dropped, and **0** if `x` was in the key. It says nothing about the value.

::::example{#ex-name level="medium" title="Give each line its name" depth="quick"}
Bookings by coach. A line without a coach should say “no seat”, and the last line “all”.

:::step{why="First the question where the NULL comes from."}
`WHEN grouping(coach) = 1 THEN 'all'`
:::

:::step{why="Every other NULL is one of the data."}
`ELSE coalesce(coach, 'no seat')`
:::

:::answer
`CASE WHEN grouping(coach) = 1 THEN 'all' ELSE coalesce(coach, 'no seat') END`
:::
::::

**Spot it:** `ROLLUP` or `CUBE` on a column that can be `NULL`, or two total lines where one is expected.

:::trick{#trick-grouping title="Ask grouping, not the value" depth="quick"}
Wherever you want to write `x IS NULL` to find a subtotal, write `grouping(x) = 1`.

- **Works when:** always. It is also right for columns without `NULL`.
- **Fails when:** it stands in `WHERE`. There are no groups yet; use `HAVING`.
- **Example:** only the grand total: `HAVING grouping(a, b) = 3`.
:::

::::example{#ex-label view="row" level="easy" title="Two lines called all" adds="coalesce cannot tell the two NULLs apart" depth="quick"}
`coalesce(coach, 'all')` prints “all” twice, with 3 and with 13. Which line is wrong?

:::step{why="Three bookings have no seat, so their coach is NULL in the data."}
3 is the group without a coach.
:::

:::answer
**The line with 3.** Use `CASE WHEN grouping(coach) = 1`.
:::

:::machine{#fig-ex-label spec="sql-05-ex-label" depth="quick"}
:::
::::

::::example{#ex-only view="row" level="medium" title="Leave the pairs out" adds="HAVING can choose the level" depth="quick"}
From `ROLLUP (train_no, method)` keep only the subtotals and the grand total.

:::step{why="On both levels the method was dropped."}
`HAVING grouping(method) = 1`
:::

:::answer
**3 rows.** `ROLLUP (train_no)` alone would give the same.
:::

:::machine{#fig-ex-only spec="sql-05-ex-only" depth="quick"}
:::
::::

::::example{#ex-bits view="row" level="gate" title="grouping() with two columns" adds="several columns are read as a binary number" depth="quick"}
What does `grouping(train_no, method) = 2` mean?

:::step{why="Each column is one binary digit, the last one on the right. 1 means dropped."}
2 is `10`: train dropped, method kept.
:::

:::answer
**The total of one method.** `ROLLUP (train_no, method)` never gives 2, `CUBE` does.
:::

:::machine{#fig-ex-bits spec="sql-05-ex-bits" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-06-q05" view="row" title="Find the total line" depth="quick"}
:::
:::practice{id="nx-sql-05-06-q06" view="row" title="Read the number" depth="quick"}
:::
:::solve{id="nx-sql-05-06-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-06-s05" view="row" depth="quick"}
:::

:::summary{#summary}
- `GROUPING SETS` groups the same rows several times in one query.
- `ROLLUP (a, b)`: pairs, then `a`, then all. The last column is dropped first.
- `CUBE` takes every choice: $2^n$ levels.
- A dropped column shows `NULL`. The data can hold `NULL` too.
- `grouping(x) = 1` finds the subtotals; choose levels with `HAVING`.
- Never add up a report that already has subtotals in it.
:::
