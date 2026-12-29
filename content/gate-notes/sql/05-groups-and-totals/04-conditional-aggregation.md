---
id: conditional-aggregation
subject: sql
chapter: groups-and-totals
title: "Counting with a condition, and pivot"
order: 4
prerequisites: [group-by]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.18 (Conditional Expressions) and 4.2.7 (Aggregate Expressions)."
updated: "2026-12-28"
---

The Friday report has one line: **how many bookings, how many confirmed, how many waiting.** Three numbers, side by side.

Each number alone is easy. You know `count(*)`, and you know `WHERE`. But a query has only one `WHERE`, and here every number wants another one.

Scope: beyond the GATE syllabus. In interviews and at work you need it nearly every day.

:::why{#why}
- **The problem:** Several totals about the same rows, each with its own condition.
- **The obvious way:** One query for each number, and somebody copies them into one line.
- **Where it hurts:** Ten numbers are ten queries, and each reads the whole table. While they run, new bookings arrive, and the numbers no longer fit together.
- **The idea:** Read each row once and let **every counter ask its own question**. The condition moves from `WHERE` into the aggregate.
:::

:::terms{#terms}
- **CASE:** An expression that chooses a value: `CASE WHEN test THEN a ELSE b END`. Without `ELSE` it gives `NULL`.
- **Conditional count:** An aggregate around a `CASE`: only some rows are counted.
- **Pivot:** Turning the values of a column into columns of their own.
- **Share:** A part divided by the whole, often in percent.
:::

## Why not two conditions in WHERE?

The first try is to put both conditions into one query. Look at what comes out.

:::machine{#fig-both spec="sql-05-both" depth="quick"}
:::

- `WHERE` answers once for the whole query: the row stays, or it goes.
- A `CASE` inside `count` answers for **one counter**. The row stays for the others.

By hand you do the same. You go down the list once, with three tally marks on your paper: one for every booking, one if it is confirmed, one if it waits.

:::sql{#sql-first db="railway" title="The line of the report"}
```sql
SELECT count(*) AS total,
       count(CASE WHEN status = 'CNF' THEN 1 END) AS confirmed,
       count(CASE WHEN status = 'WL' THEN 1 END) AS waiting
FROM booking;
```
:::

:::world{#world}
- **A shop:** New customers and returning customers of each day, in one table.
- **An exam office:** Passed, failed and absent for each subject.
- **A bank:** Money in and money out of each account.
- **When not to use it:** When you need one number only. Then `WHERE` is shorter, and an index can help it.
:::

## Several counts in one pass

**Picture it:** a guard at the gate has three buttons. For every visitor the first is pressed. The second is pressed only for staff, the third only for women. One visitor can press all three, or only one.

:::machine{#fig-one-pass spec="sql-05-one-pass" depth="quick"}
:::

**Rule:** `count(CASE WHEN test THEN 1 END)` counts the rows for which the test is **true**. For the others `CASE` gives `NULL`, and `count` passes over `NULL`.

With `sum` you say it differently: `sum(CASE WHEN test THEN 1 ELSE 0 END)`. And with an amount in place of the 1 you add money: `sum(CASE WHEN test THEN amount END)`.

::::example{#ex-money level="easy" title="Large and small payments" depth="quick"}
In one row: how many payments are above 1000, and how much came by UPI?

:::step{why="The first number counts, and its condition is about the amount."}
`count(CASE WHEN amount > 1000 THEN 1 END)`
:::

:::step{why="The second adds. The value after THEN is what is added."}
`sum(CASE WHEN method = 'UPI' THEN amount END)`
:::

:::answer
**5 and 5470.** Check: counts with a test and its opposite must add up to `count(*)`, if no value is `NULL`.
:::
::::

**Spot it:** one line with several numbers, and each has its own “which” or “that”.

:::trick{#trick-null-zero title="count wants NULL, sum wants 0" depth="quick"}
Say what a “no” should give. For `count` it is `NULL`: leave out `ELSE`. For `sum` and `avg` of ones it is 0: write `ELSE 0`.

- **Works when:** the value after `THEN` is 1.
- **Fails when:** you average amounts. There a 0 pulls the average down; leave `ELSE` out.
- **Example:** `count(CASE … THEN 1 ELSE 0 END)` counts every row.
:::

::::example{#ex-else view="row" level="easy" title="Why does it say 13?" adds="ELSE 0 makes count count everything" depth="quick"}
Two bookings are waiting, but `count(CASE WHEN status = 'WL' THEN 1 ELSE 0 END)` prints 13. Why?

:::step{why="count does not look at the size of the value, only whether there is one."}
0 is a value, so each row is counted.
:::

:::answer
**Remove `ELSE 0`**, or change `count` into `sum`.
:::

:::machine{#fig-ex-else spec="sql-05-ex-else" depth="quick"}
:::
::::

::::example{#ex-filter view="row" level="medium" title="FILTER says it shorter" adds="standard SQL has a word for a counter with a condition" depth="quick"}
PostgreSQL also knows `count(*) FILTER (WHERE amount > 1000)`. Is this the same?

:::step{why="The condition stands behind one aggregate and rules only this one."}
The same rows are counted.
:::

:::answer
**Yes.** Use `FILTER` in PostgreSQL and SQLite, `CASE` where a query must run everywhere.
:::

:::machine{#fig-ex-filter spec="sql-05-ex-filter" depth="quick"}
:::
::::

::::example{#ex-bands view="row" level="gate" title="Small, middle, large" adds="the first true branch wins, so the order matters" depth="quick"}
Count payments up to 500, up to 1000 and above. Somebody writes the branches from small to large with `>`. What happens?

:::step{why="CASE stops at the first test that is true."}
Every payment is above 0, so all 12 land in “small”.
:::

:::answer
**Begin with the strictest test:** `> 1000`, then `> 500`, then `ELSE`.
:::

:::machine{#fig-ex-bands spec="sql-05-ex-bands" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-04-q01" view="row" title="count, sum and ELSE" depth="quick"}
:::
:::practice{id="nx-sql-05-04-q02" view="row" title="Which of them count the A?" depth="quick"}
:::
:::solve{id="nx-sql-05-04-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-04-s02" view="row" depth="quick"}
:::

## Rows into columns

**Picture it:** a wall with pigeonholes: one line for each train, one column for each status. You take the tickets one by one. The train tells you the line, the status the column.

:::machine{#fig-pivot spec="sql-05-pivot" depth="quick"}
:::

**Rule:** the column that makes the **lines** goes into `GROUP BY`. The column that makes the **columns** goes into the `CASE`s, one for each value, and stays out of `GROUP BY`.

SQL must know its columns before it runs. So you write down each status yourself. A new status needs a new `CASE`.

::::example{#ex-methods level="medium" title="From tall to wide" depth="quick"}
`GROUP BY method, day` gives one row for each pair. The manager wants one line for each day, and a column each for UPI, Card and Cash.

:::step{why="What should be a line? The day. It is the key, alone."}
`GROUP BY day`
:::

:::step{why="What should be a column? The way to pay. It goes into the tests."}
`sum(CASE WHEN method = 'UPI' THEN amount END) AS upi`, and the same for Card and Cash.
:::

:::answer
One line for each day, three sums in it. Check: the three columns of a line add up to `sum(amount)` of that day.
:::
::::

**Spot it:** the wanted table has **values** of your data as its headings: Jan, Feb, Mar or CNF, WL, CAN.

:::trick{#trick-heading title="Headings into CASE, lines into GROUP BY" depth="quick"}
Draw the wanted table. Write its first column after `GROUP BY`. Write one `CASE` for each other heading.

- **Works when:** the headings are known, such as twelve months.
- **Fails when:** they are not, such as all products of a shop. Then print the tall table and let the page turn it.
- **Example:** lines are trains, headings CNF, WL, CAN: one key, three `CASE`s.
:::

::::example{#ex-diagonal view="row" level="easy" title="A line for each train, but torn" adds="the heading column must leave the key" depth="quick"}
The pivot prints some trains on two lines. In one line only `cnf` is filled, in the other only `wl`. What is wrong?

:::step{why="Each line holds one status only, so status must be in the key."}
`GROUP BY train_no, status`
:::

:::answer
**Take `status` out of `GROUP BY`.**
:::

:::machine{#fig-ex-diagonal spec="sql-05-ex-diagonal" depth="quick"}
:::
::::

::::example{#ex-gap view="row" level="medium" title="A box that stays empty" adds="a sum that no row reaches is NULL, not 0" depth="quick"}
No mug was sold in January. What stands in the line Mug, column Jan?

:::step{why="Every CASE of this group gave NULL, and the sum of no value is NULL."}
`NULL`
:::

:::answer
**`NULL`.** For a 0 write `ELSE 0`, or `coalesce(sum(…), 0)`.
:::

:::machine{#fig-ex-gap spec="sql-05-ex-gap" depth="quick"}
:::
::::

::::example{#ex-text view="row" level="gate" title="Facts stored as rows" adds="max turns the one text of a group into a value" depth="quick"}
`fact(pid, what, val)` holds (1, city, Delhi), (1, meal, veg), (2, city, Jaipur). Make one line for each person.

:::step{why="A text cannot be added. But in each group at most one row passes the test, so the largest is that one."}
`max(CASE WHEN what = 'city' THEN val END)`
:::

:::answer
**(1, Delhi, veg) and (2, Jaipur, NULL).** An interview favourite.
:::

:::machine{#fig-ex-text spec="sql-05-ex-text" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-04-q03" view="row" title="How many boxes are empty?" depth="quick"}
:::
:::solve{id="nx-sql-05-04-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-04-s04" view="row" depth="quick"}
:::

## Shares and rates

**Picture it:** “three passengers are waiting” says little. Three of four is a disaster, three of four hundred is nothing. A share puts the part over the whole.

:::machine{#fig-share spec="sql-05-share" depth="quick"}
:::

**Rule:** share in percent = `100.0 * count(CASE WHEN test THEN 1 END) / count(*)`. Start with the decimal number, or the division of two integers cuts off everything after the point.

A shorter way is `avg(CASE WHEN test THEN 1.0 ELSE 0 END)`: the average of ones and zeros **is** the share.

::::example{#ex-write level="easy" title="How many percent are waiting?" depth="quick"}
Of all bookings, how many percent are waiting? One decimal place.

:::step{why="The part and the whole come from the same rows, so both fit into one SELECT."}
2 of 13.
:::

:::step{why="The decimal comes first. In 2 / 13 * 100.0 the damage is done before 100.0 is reached."}
`round(100.0 * count(CASE WHEN status = 'WL' THEN 1 END) / count(*), 1)`
:::

:::answer
**15.4.** $200 / 13 = 15.38$.
:::
::::

**Spot it:** “percentage”, “rate”, “share”, “how many of”.

:::trick{#trick-parts title="Write the part, the whole, then the point" depth="quick"}
Say both numbers in words: “late trains of **all** trains”. Write part / whole. Then put `100.0 *` in front.

- **Works when:** the whole is never 0. In a group there is at least one row, so `count(*)` is safe.
- **Fails when:** the whole has a condition too. It can be 0; write `nullif(whole, 0)`.
- **Example:** confirmed of not cancelled: both parts need a `CASE`.
:::

::::example{#ex-avg view="row" level="easy" title="The average of ones and zeros" adds="avg of a test is a share, if the zeros are there" depth="quick"}
10 of 13 bookings are confirmed. What does `avg(CASE WHEN status = 'CNF' THEN 1 ELSE 0 END)` give, and what without `ELSE 0`?

:::step{why="With the zeros: ten ones among 13 values."}
$10 / 13 = 0.769$
:::

:::step{why="Without them only the ones are left, and their average is 1."}
$10 / 10 = 1$
:::

:::answer
**0.769 and 1.** The second looks like “100 percent” and is always the same.
:::

:::machine{#fig-ex-avg spec="sql-05-ex-avg" depth="quick"}
:::
::::

::::example{#ex-refund view="row" level="medium" title="How much money went back?" adds="a share of sums, not of counts" depth="quick"}
For each way to pay: refunds as a percentage of the money that came in.

:::step{why="Part: the negative amounts, made positive. Whole: the positive ones."}
UPI: 310 of 5780.
:::

:::answer
**5.4 percent by UPI, 0 by Card and in cash.**
:::

:::machine{#fig-ex-refund spec="sql-05-ex-refund" depth="quick"}
:::
::::

::::example{#ex-zero-div view="row" level="gate" title="Division by zero" adds="nullif protects the whole" depth="quick"}
At one station no train stopped today. What does `100.0 * late / all_trains` do?

:::step{why="0 / 0 is an error, and an error ends the whole query, for all stations."}
“division by zero”
:::

:::answer
**Write `nullif(all_trains, 0)`.** The share is then `NULL`: not known.
:::

:::machine{#fig-ex-zero-div spec="sql-05-ex-zero-div" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-04-q04" view="row" title="Where does the point go?" depth="quick"}
:::
:::practice{id="nx-sql-05-04-q05" view="row" title="An average of a test" depth="quick"}
:::
:::solve{id="nx-sql-05-04-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-04-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `WHERE` decides for the whole query. A `CASE` inside an aggregate decides for one number.
- `count(CASE WHEN test THEN 1 END)` without `ELSE`; `sum(… THEN 1 ELSE 0 END)` with it.
- `CASE` takes the first branch that is true: strictest test first.
- Pivot: lines into `GROUP BY`, headings into `CASE`, and the heading column out of the key.
- An empty box is `NULL` with `sum`, 0 with `count`.
- Share: `100.0 * part / whole`, and `nullif(whole, 0)` when the whole can be 0.
:::
