---
id: recursive-with
subject: sql
chapter: recursive-queries
title: "WITH RECURSIVE: a query that feeds itself"
order: 1
prerequisites: [frames]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, section 7.8.2 (Recursive Queries)."
updated: "2026-12-29"
---

A shop opens a report: Monday 12 orders, Tuesday 9, Thursday 14. The owner nods and moves on. Nobody asks about Wednesday. **On Wednesday the shop was down**, and the report did not say so: a day without orders has no row.

A query can only show rows that are somewhere. Today you learn to **make** rows: count, build a calendar, take a text apart. The tool is a query that reads its own result.

Scope: beyond the GATE syllabus. It is the most feared part of SQL in interviews, and it follows one small loop.

:::why{#why}
- **The problem:** The railway wants a line for every day, also for the 19th, when nobody booked.
- **The obvious way:** Write the days down: `SELECT … UNION ALL SELECT … UNION ALL SELECT …`.
- **Where it hurts:** The number of lines is fixed when you write it. A month needs 30, a year 365. And if you do not know how many steps there will be, you cannot write it at all.
- **The idea:** Each line is made from the line before. So write one first line and **one rule**, and repeat the rule until it finds nothing.
:::

:::terms{#terms}
- **Recursion:** Something that uses its own result to go on.
- **Start (anchor):** The query before `UNION`. It runs once.
- **Repeating part:** The query after `UNION`. It runs again and again.
- **Working table:** The rows that were new in the last round. Only these are read.
- **Calendar:** A table with one row for each day.
:::

## The day that nobody sees

Count the bookings for each day, and look for the 19th.

:::machine{#fig-hand spec="sql-08-rec-hand" depth="quick"}
:::

The whole form has three parts:

1. the **start**: the first row or rows,
2. the **rule**: how the next rows follow from the last ones, and when to stop,
3. the query below it, which reads the finished result like any table.

:::sql{#sql-first db="empty" title="Start, rule, and the query below"}
```sql
WITH RECURSIVE c AS (
  SELECT date '2027-01-15' AS day
  UNION ALL
  SELECT day + 1 FROM c
  WHERE day < date '2027-01-20'
)
SELECT day, to_char(day, 'Dy') AS weekday
FROM c;
```
:::

:::world{#world}
- **Reports without holes:** Every chart by day or month needs a calendar, or a bad day is not seen.
- **Savings and loans:** The balance of next month follows from the balance of this month.
- **Families and networks:** Who works under whom, which station can be reached. The next lesson does this.
- **When not to use it:** For plain numbers or days PostgreSQL has `generate_series`. And if every row can be worked out alone, no recursion is needed.
:::

## Counting up

**Picture it:** a chain letter. You write one letter. Whoever gets it writes the next. Nobody reads the old letters again, only the one that just arrived.

:::machine{#fig-count spec="sql-08-rec-count" depth="quick"}
:::

**Rule:** run the start. Then repeat: read the working table, find new rows, put them into the result **and** make them the next working table. Stop when no row is found.

`WHERE` in the repeating part is the brake. It tests the **old** row, before the new one is made.

::::example{#ex-trace level="easy" title="Trace it with a pencil" depth="quick"}
`SELECT 5 AS x UNION ALL SELECT x - 2 FROM r WHERE x > 0`. Which rows come out?

:::step{why="The start gives the first row."}
5
:::

:::step{why="5 > 0, so 3 is made. 3 > 0, so 1 is made."}
3, then 1
:::

:::step{why="1 > 0 is true for the old row, so one more row is made."}
−1
:::

:::answer
**5, 3, 1, −1.** From −1 nothing comes, and it stops. The last row passes the limit, because only the old row was tested.
:::
::::

**Spot it:** “all numbers from … to …”, “for each day, also the empty ones”, “step by step until”, “the next one depends on the last one”.

:::trick{#trick-table title="Three columns on paper" depth="quick"}
Write a table: round, working table, new rows. Copy the new rows into the next line as working table. Stop when “new rows” is empty.

- **Works when:** a question asks for the output or for the number of rows.
- **Fails when:** there are hundreds of rounds. Then look for the law: each round doubles, or adds 3.
- **Example:** 2, times 3 while below 50: 2, 6, 18, 54. Four rows, three rounds that find something.
:::

::::example{#ex-powers view="row" level="easy" title="Powers of two" adds="a row can carry more than one value" depth="quick"}
Print $2^1$ to $2^5$ beside the numbers 1 to 5.

:::step{why="The row has two columns, and the rule says how each one goes on."}
`i + 1` and `power * 2`
:::

:::answer
**(1, 2), (2, 4), (3, 8), (4, 16), (5, 32).** The start must have the same number of columns as the rule, and matching types.
:::

:::machine{#fig-ex-powers spec="sql-08-rec-ex-powers" depth="quick"}
:::
::::

::::example{#ex-clock view="row" level="medium" title="It stops without a WHERE" adds="UNION ends a circle, UNION ALL runs for ever" depth="quick"}
A medicine is taken every 4 hours, first at 3. `SELECT (hour + 4) % 12 FROM r`. At which hours of the clock?

:::step{why="3, 7, 11, and then 15 % 12."}
3 again.
:::

:::step{why="UNION drops rows that are already in the result."}
Nothing new is left, so the recursion ends.
:::

:::answer
**3, 7, 11.** With `UNION ALL` the 3 would be kept, and the query would run until somebody stops it. Every database has a way to stop it: a time limit, a limit of rounds, or you.
:::

:::machine{#fig-ex-clock spec="sql-08-rec-ex-clock" depth="quick"}
:::
::::

::::example{#ex-fib view="row" level="gate" title="1, 1, 2, 3, 5, 8" adds="what the rule needs must stand in the row" depth="quick"}
Every number is the sum of the **two** before it. But a round sees only the last row. How do you do it?

:::step{why="Carry both numbers in one row: this one and the next one."}
Start: `a = 1, b = 1`
:::

:::step{why="The next becomes the current one, and the sum becomes the next."}
`SELECT b, a + b FROM f WHERE b < 10`
:::

:::answer
**The rows (1, 1), (1, 2), (2, 3), (3, 5), (5, 8), (8, 13): 6 rows.** Column `a` holds 1, 1, 2, 3, 5, 8.
:::

:::machine{#fig-ex-fib spec="sql-08-rec-ex-fib" depth="quick"}
:::
::::

:::practice{id="nx-sql-08-01-q01" view="row" title="Times three" depth="quick"}
:::
:::practice{id="nx-sql-08-01-q02" view="row" title="Which one never ends?" depth="quick"}
:::
:::practice{id="nx-sql-08-01-q03" view="row" title="From both sides" depth="quick"}
:::
:::practice{id="nx-sql-08-01-q04" view="row" title="What a round can see" depth="quick"}
:::
:::solve{id="nx-sql-08-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-08-01-s04" view="row" depth="quick"}
:::

## Filling the missing days

**Picture it:** a wall calendar with a box for each day. You write the bookings into the boxes. An empty box stays on the wall.

:::machine{#fig-days spec="sql-08-rec-days" depth="quick"}
:::

**Rule:** calendar **left**, data right.

- `FROM calendar LEFT JOIN data ON …` keeps every day.
- `count(column of the data)` gives 0 for an empty day. `count(*)` would give 1.
- For sums write `coalesce(sum(x), 0)`, because the sum of nothing is `NULL`.
- Conditions on the data belong into `ON`.

::::example{#ex-income level="medium" title="Income, with the empty day" depth="quick"}
Print the income of each day from the 18th to the 20th. The payments are 1180 on the 18th, and 2150 and 1490 on the 20th.

:::step{why="Three days, three rows, whatever happened."}
Calendar: 18, 19, 20.
:::

:::step{why="The 19th has no partner. The sum of no value is NULL."}
1180, `NULL`, 3640
:::

:::step{why="Here nobody paid, and that is known: it is 0."}
`coalesce(sum(p.amount), 0)`
:::

:::answer
**1180, 0, 3640.** Now a moving average with `ROWS` is right as well: every day has exactly one row.
:::
::::

**Spot it:** “also days without …”, “show 0”, “for every month of the year”, “find the missing numbers”.

:::trick{#trick-calendar title="Three places to check" depth="quick"}
Calendar on the left? Counted a column of the right table? No word about the right table in `WHERE`?

- **Works when:** zeros are missing in the output, or stand there as 1.
- **Fails when:** a whole day at the edge is missing. Then the start or the end of the calendar is wrong.
- **Example:** 1 instead of 0 on the 19th: `count(*)` was used.
:::

::::example{#ex-series view="row" level="easy" title="The ready-made calendar" adds="generate_series does the same without recursion" depth="quick"}
Is there a shorter way in PostgreSQL?

:::step{why="It takes a beginning, an end and a step."}
`generate_series(date '2027-01-15', date '2027-01-20', interval '1 day')`
:::

:::answer
**Yes, `generate_series`.** With days it gives a date **and** a time, so add `::date`. Many databases do not have it, and there the recursion is the way.
:::
::::

::::example{#ex-on view="row" level="medium" title="The 0 that disappears again" adds="a condition in WHERE undoes the LEFT JOIN" depth="quick"}
You add `WHERE b.status = 'CNF'` and the 19th is gone. Why?

:::step{why="The 19th has no booking, so every column of b is NULL there."}
`NULL = 'CNF'` is not true.
:::

:::answer
**`WHERE` runs after the join and throws the empty day away.** Put the condition into `ON`: it chooses the partners, and a day without a partner still stays.
:::

:::machine{#fig-ex-on spec="sql-08-rec-ex-on" depth="quick"}
:::
::::

::::example{#ex-split view="row" level="gate" title="One text, many rows" adds="the rest of the text is the state that shrinks" depth="quick"}
`'UPI,Card,Cash'` should become three rows. What does each round do?

:::step{why="A comma at the end makes every word look alike."}
Rest: `UPI,Card,Cash,`
:::

:::step{why="Take the word before the first comma, and keep what is behind it."}
`split_part(rest, ',', 1)` and `substr(rest, strpos(rest, ',') + 1)`
:::

:::answer
**It bites off one word until the rest is empty.** The recursion must end, because the rest gets shorter in each round.
:::

:::machine{#fig-ex-split spec="sql-08-rec-ex-split" depth="quick"}
:::
::::

:::practice{id="nx-sql-08-01-q05" view="row" title="Which count prints 0?" depth="quick"}
:::
:::practice{id="nx-sql-08-01-q06" view="row" title="Rows before grouping" depth="quick"}
:::
:::solve{id="nx-sql-08-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-08-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-08-01-s05" view="row" depth="quick"}
:::

:::summary{#summary}
- `WITH RECURSIVE name AS (start UNION ALL rule)`, then a query that reads `name`.
- A round reads only the rows that the last round has found.
- It stops when a round finds nothing. `WHERE` tests the old row, so one value may pass the limit.
- `UNION` stops at repeated rows. `UNION ALL` without a brake never stops.
- What the rule needs must stand in the row.
- Missing days: calendar left, `LEFT JOIN`, conditions in `ON`, count a column of the data.
:::
