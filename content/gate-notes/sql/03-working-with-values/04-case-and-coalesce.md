---
id: case-and-coalesce
subject: sql
chapter: working-with-values
title: "CASE, COALESCE and NULLIF"
order: 4
prerequisites: [null-logic, types-and-numbers]
pyq_topics: [db/sql]
est_minutes: 35
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.18 (Conditional Expressions) and 4.2.14 (Expression Evaluation Rules)."
updated: "2026-12-28"
---

A table of seats has left and right mixed up. Somebody runs two statements: every left becomes right, then every right becomes left.
**Now all seats are left, and nobody can undo it.**

One statement with an “if” inside would have done it. In SQL the “if” is called `CASE`.

Scope: **beyond GATE**. Swapping two values and counting into columns are classics of interviews.

:::why{#why}
- **The problem:** Reports want words: low, middle, high. The table has numbers.
- **The obvious way:** One query for each label, and put them together by hand.
- **Where it hurts:** Ten labels, ten queries, and a row that fits into two of them.
- **The idea:** Let each row walk down a list of questions and stop at the first yes.
:::

:::terms{#terms}
- **Branch:** One `WHEN question THEN value`.
- **ELSE:** The value for rows that no branch has taken. Without it: `NULL`.
- **coalesce(a, b, …):** The first value from the left that is not `NULL`.
- **nullif(a, b):** `NULL` if the two are equal, else a.
:::

## Sorting letters into pigeonholes

A clerk has three holes: below 50 g, below 500 g, all others.

1. A letter weighs 20 g. Is it below 50? Yes: first hole.
2. It is below 500 as well. But it already lies in a hole.
3. A parcel of 900 g is refused twice and lands in “all others”.

Exchange the first two labels, and the first hole stays empty for ever. The order of the questions is part of the answer.

:::sql{#sql-first db="railway" title="A word for each fare"}
```sql
SELECT train_no, class, amount,
  CASE WHEN amount < 500 THEN 'low'
       WHEN amount < 1500 THEN 'middle'
       ELSE 'high' END AS label
FROM fare
ORDER BY amount, train_no;
```
:::

:::world{#world}
- **Income tax:** Slabs with limits. Each rupee falls into the first slab that fits.
- **Grades:** 90 and above is A, 80 and above is B. Begin at the top.
- **Delivery address:** Use the address of the order; if there is none, that of the customer. That is `coalesce`.
- **Dashboards:** “Paid”, “open” and “late” side by side are sums with a `CASE` inside.
:::

## Labels with CASE

**Picture it:** a ball falls down a stair with holes. It drops into the first hole that is large enough.

:::machine{#fig-case spec="sql-03-case" depth="quick"}
:::

**Rule:** the first branch that is true gives the value, the others are not asked. If none is true, `ELSE` answers; without `ELSE` it is `NULL`. All branches need the same type.

::::example{#ex-grade level="easy" title="Which grade for 85?" depth="quick"}
`CASE WHEN m >= 90 THEN 'A' WHEN m >= 80 THEN 'B' WHEN m >= 50 THEN 'C' ELSE 'F' END`

:::step{why="Ask from top to bottom."}
85 ≥ 90? No.
:::

:::step{why="The first yes decides."}
85 ≥ 80? Yes.
:::

:::answer
**B.** That 85 ≥ 50 is true as well plays no part.
:::
::::

**Spot it:** “mark as”, “category”, “if … then”, words in the answer that are in no table.

:::trick{#trick-first title="Test the branch with a value that fits two" depth="quick"}
Take a value for which two branches are true. If the wrong one stands above, change their order: the narrowest question goes first.

- **Works when:** the limits lie inside each other: below 500, below 1500.
- **Fails when:** the branches exclude each other, such as `class = 'SL'` and `class = '3A'`. Then the order does not matter.
- **Example:** 310 fits both `< 500` and `< 1500`, so `< 500` goes first.
:::

::::example{#ex-else view="row" level="easy" title="A row without a label" adds="what happens without ELSE" depth="quick"}
2A and 3A get the label AC. What does SL get?

:::step{why="No branch is true, and there is no ELSE."}
`NULL`
:::

:::answer
Write `ELSE 'no AC'`. A `NULL` in a report always raises questions.
:::

:::machine{#fig-ex-else spec="sql-03-ex-else" depth="quick"}
:::
::::

::::example{#ex-types view="row" level="medium" title="full, or a number?" adds="one type for all branches" depth="quick"}
Print `full` when no seat is left, else the number of seats.

:::step{why="A column has one type. A text and a number do not fit together."}
PostgreSQL stops with an error.
:::

:::answer
Make both texts: `seats_left::text`.
:::

:::machine{#fig-ex-types spec="sql-03-ex-types" depth="quick"}
:::
::::

::::example{#ex-groups view="row" level="gate" title="Count your own labels" adds="GROUP BY on a CASE" depth="quick"}
How many bookings have a seat, and how many have none?

:::step{why="The label is a value like any other. Group by it."}
`GROUP BY kind`, the name of the `CASE`
:::

:::answer
Two rows. PostgreSQL and MySQL allow the name there; in SQL Server you repeat the whole `CASE`.
:::

:::machine{#fig-ex-groups spec="sql-03-ex-groups" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-04-q01" view="row" title="80 and two true branches" depth="quick"}
:::
:::practice{id="nx-sql-03-04-q02" view="row" title="CASE x WHEN NULL" depth="quick"}
:::
:::solve{id="nx-sql-03-04-s01" view="row" depth="quick"}
:::

## A value instead of NULL

**Picture it:** you call a friend. The mobile phone is off, so you try the number at home, then you write. You stop at the first way that works.

:::machine{#fig-coalesce spec="sql-03-coalesce" depth="quick"}
:::

**Rule:** `coalesce(a, b, c)` gives the first value from the left that is not `NULL`. `nullif(a, b)` goes the other way: it makes `NULL` out of a value you do not want.

::::example{#ex-left level="easy" title="From the left" depth="quick"}
What does `coalesce(NULL, 0, 7)` give?

:::step{why="The first one is not known. The next one is 0."}
0 is a value. It is not `NULL`.
:::

:::answer
**0.** In the same way an empty text `''` is a value and is taken.
:::
::::

**Spot it:** “show 0 if there is none”, “or else”, “division by zero”.

:::trick{#trick-missing title="Is it zero, or is it not known?" depth="quick"}
Before you write `coalesce(x, 0)`, ask what the missing value means. No order is 0 rupees. A test that was not written is not 0 marks.

- **Works when:** you fill gaps in a sum, a count or a label.
- **Fails when:** an average follows: a new 0 pulls it down.
- **Example:** `coalesce(sum(amount), 0)` for a customer without orders is right.
:::

::::example{#ex-place view="row" level="easy" title="Two averages" adds="coalesce inside avg" depth="quick"}
Marks 8, 6 and `NULL`. What do `avg(marks)` and `avg(coalesce(marks, 0))` give?

:::step{why="avg passes over NULL and divides by 2."}
14 / 2 = 7
:::

:::step{why="With the 0 there are three values."}
14 / 3 = 4.67
:::

:::answer
**7 and 4.67.** Two different questions.
:::

:::machine{#fig-ex-place spec="sql-03-ex-place" depth="quick"}
:::
::::

::::example{#ex-zero view="row" level="medium" title="An ad nobody saw" adds="nullif against division by zero" depth="quick"}
Clicks per 100 views, but one ad has 0 views.

:::step{why="Make NULL out of the 0. A division by NULL is NULL and no error."}
`100.0 * clicks / nullif(views, 0)`
:::

:::answer
The ad gets `NULL`: its rate is not known. All others are printed.
:::

:::machine{#fig-ex-zero spec="sql-03-ex-zero" depth="quick"}
:::
::::

::::example{#ex-empty view="row" level="gate" title="Empty is not NULL" adds="both functions, one inside the other" depth="quick"}
`nick` holds `NULL`, `''` or a name. Show the name if there is one, else `guest`.

:::step{why="coalesce would take the empty text, because it is a value."}
First make `NULL` out of it: `nullif(nick, '')`
:::

:::answer
`coalesce(nullif(nick, ''), 'guest')`. For blanks, `trim(nick)` goes inside.
:::
::::

:::practice{id="nx-sql-03-04-q03" view="row" title="The first that is there" depth="quick"}
:::
:::practice{id="nx-sql-03-04-q04" view="row" title="100 / nullif(x, 0)" depth="quick"}
:::
:::solve{id="nx-sql-03-04-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-03-04-s04" view="row" depth="quick"}
:::

## CASE in UPDATE, ORDER BY and sum

**Picture it:** two people exchange chairs. If they stand up at the same time, it works. If one after the other sits down, somebody lands on a lap.

:::machine{#fig-swap spec="sql-03-swap" depth="quick"}
:::

**Rule:** `CASE` may stand wherever a value may stand. In `UPDATE` all rows look at their **old** values, so one statement can swap. In `ORDER BY` it gives each value a number. Inside `sum` it counts.

::::example{#ex-swap level="easy" title="Swap 1 and 0" depth="quick"}
A column `is_open` holds 1 and 0. Turn it round.

:::step{why="Every row sees its old value."}
`SET is_open = CASE is_open WHEN 1 THEN 0 ELSE 1 END`
:::

:::answer
Shorter for numbers: `SET is_open = 1 - is_open`.
:::
::::

**Spot it:** “swap”, “in the order: urgent, normal, low”, “one column for each status”.

:::trick{#trick-else title="ELSE keeps the old value" depth="quick"}
In an `UPDATE`, end the `CASE` with `ELSE column`. Then rows that you forgot stay as they are.

- **Works when:** only some values change.
- **Fails when:** the table is large and few rows change: then add a `WHERE`, or every row is written.
- **Example:** `SET price = CASE WHEN price > 100 THEN price - 10 ELSE price END`.
:::

::::example{#ex-order view="row" level="easy" title="Waiting list first" adds="your own order" depth="quick"}
Sort by status: WL, then CNF, then CAN.

:::step{why="Give each status its place as a number."}
`CASE status WHEN 'WL' THEN 1 WHEN 'CNF' THEN 2 ELSE 3 END`
:::

:::answer
Put it into `ORDER BY`, with `pnr` behind it for equal ones.
:::

:::machine{#fig-ex-order spec="sql-03-ex-order" depth="quick"}
:::
::::

::::example{#ex-raise view="row" level="medium" title="A different raise for each class" adds="several changes in one UPDATE" depth="quick"}
SL goes up by 10, 3A by 50, the others stay.

:::step{why="One pass, and each row finds its branch."}
`SET amount = CASE class WHEN … ELSE amount END`
:::

:::answer
Two separate statements could raise one row twice, if the first moves it into the condition of the second.
:::

:::machine{#fig-ex-raise spec="sql-03-ex-raise" depth="quick"}
:::
::::

::::example{#ex-pivot view="row" level="gate" title="Statuses as columns" adds="CASE inside sum" depth="quick"}
One row for each day, with the number of CNF and of WL side by side.

:::step{why="A row that fits counts 1, another one 0."}
`sum(CASE WHEN status = 'CNF' THEN 1 ELSE 0 END)`
:::

:::answer
One such sum for each column. PostgreSQL has a shorter form: `count(*) FILTER (WHERE status = 'CNF')`.
:::

:::machine{#fig-ex-pivot spec="sql-03-ex-pivot" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-04-q05" view="row" title="An UPDATE without ELSE" depth="quick"}
:::
:::solve{id="nx-sql-03-04-s03" view="row" depth="quick"}
:::

:::summary{#summary}
- `CASE`: the first true branch wins, the others are not asked.
- No `ELSE` means `ELSE NULL`. All branches have one type.
- `CASE x WHEN NULL` never fits. Write `WHEN x IS NULL`.
- `coalesce` gives the first value that is not `NULL`; 0 and `''` are values.
- `x / nullif(y, 0)` gives `NULL` instead of an error.
- `UPDATE … SET x = CASE …` swaps values in one statement.
:::
