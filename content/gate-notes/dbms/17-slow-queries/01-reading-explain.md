---
id: reading-explain
subject: dbms
chapter: slow-queries
title: Reading EXPLAIN
order: 1
prerequisites: [life-of-a-query, estimating-sizes]
pyq_topics: []
est_minutes: 30
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every plan on this page was printed by a real PostgreSQL 19 on 6000 passengers and 24,000 bookings (scripts/gate-notes/postgres.mjs). The numbers are worked out again by _checks/dbms/ch17_lessons.py, ch17_tricks.py and ch17_practice.py."
  - "PostgreSQL documentation, Using EXPLAIN: https://www.postgresql.org/docs/current/using-explain.html, Statistics Used by the Planner: https://www.postgresql.org/docs/current/planner-stats.html, and the cost constants: https://www.postgresql.org/docs/current/runtime-config-query.html"
  - "Leis et al., How Good Are Query Optimizers, Really?, 2015 (wrong guesses of rows do more harm than wrong costs)."
updated: "2026-12-29"
---

The page “who is waiting for a seat on 15 January” was fast all year. Before the holiday it is slow. Nobody has changed the program. Do we need a faster machine, or is one small number wrong?

This chapter is **beyond the GATE syllabus**. It is what developers do when a page is slow.

:::why{#why}
- **The problem:** A query is slow, and its text does not say why. The text names no index, no join method and no order.
- **The obvious way:** Guess. Add an index here, rewrite a line there, and measure again.
- **Where it hurts:** Most guesses miss. An index that is not used helps nobody and makes every booking dearer.
- **The idea:** Ask the database. `EXPLAIN` shows the plan, and `EXPLAIN ANALYZE` runs it and writes the truth beside every guess.
:::

:::terms{#terms}
- **Cost:** The planner's price for a step, in its own unit. One page read in order costs 1.
- **Guessed rows:** How many rows the planner expects from a step.
- **Actual rows:** How many came, for **one** run of the step.
- **Loops:** How often the step ran.
- **Buffers:** Pages that a step touched, those of the steps below it included.
- **Statistics:** Counts about the values of each column. `ANALYZE` collects them from a sample.
:::

## One line of a plan

All bookings of passenger 4000 are wanted. This is what PostgreSQL prints:

```text
Seq Scan on booking
  (cost=0.00..453.00
   rows=4 width=8)
  (actual rows=4.00 loops=1)
  Filter: (pid = 4000)
  Rows Removed by Filter: 23996
  Buffers: shared hit=153
```

- **What:** a sequential scan. The whole table is read.
- **Guess:** 4 rows for a cost of 453. The cost before the first row is 0.
- **Truth:** 4 rows came, in one run.
- **Waste:** 23,996 rows were read for nothing, from 153 pages. This line asks for an index.

## A plan is a tree

A real query has several steps. In the text, a step that stands further to the right works for the step above it. So we read **from the inside out**.

:::machine{#fig-explain spec="dbms-17-explain" depth="quick"}
:::

- The slow plan touches 1869 pages, the other one 203. The answer is the same.
- Only one number was wrong: 19 rows were expected, and 572 came.

:::intuition{#picture title="Keep this picture" depth="quick"}
A cook plans for 19 guests and walks to the cellar once for each of them. That is fine. Then 572 guests come, and the cook still walks for each one.

The walking is not the mistake. The number of guests was.
:::

:::world{#world}
- **Try it:** The [SQL editor](/learn/sql-editor) runs a real PostgreSQL. Put `EXPLAIN ANALYZE` before any query.
- **Read more:** [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) in the documentation walks through many plans.
- **How bad are guesses?** A [study of 2015](https://doi.org/10.14778/2850583.2850594) found them wrong by a factor of 1000 and more in joins of many tables.
- **Other systems:** MySQL has `EXPLAIN` too, and SQLite has `EXPLAIN QUERY PLAN`.
:::

## Where does the time go?

**Picture it:** a bill of a workshop. The last line is the sum, but you want to know which part was dear. So you go through the lines, and from each you take away what is listed below it already.

- `actual rows` and `loops` belong together: **multiply** them.
- `Buffers` of a step contains its children: **subtract** them.

Here every booking looks for its passenger in this way. One line says `rows=1` and looks harmless. How many pages does it touch?

:::machine{#fig-runs spec="dbms-17-runs" depth="quick"}
:::

:::note{#rule-own title="Rule: rows, own pages, cost of a scan" depth="quick"}
$$\text{rows} = \text{actual rows} \cdot \text{loops}$$

$$\text{own} = \text{pages} - \text{pages of the children}$$

A sequential scan of $b$ pages and $n$ rows with one condition costs

$$b + 0.01\,n + 0.0025\,n$$

1 for a page, 0.01 for a row, 0.0025 for one test. These are the standard settings.
:::

::::example{#ex-loops level="medium" title="The harmless line" depth="quick"}
A nested loop has touched 1869 pages. Below it stand a sequential scan (153 pages) and an index scan (`rows=1 loops=572`, 1716 pages). Which step costs the most, and how much is one run of it?

:::step{why="The nested loop contains both of its children."}
$1869 - 153 - 1716 = 0$ pages of its own
:::

:::step{why="One run is the total divided by the number of runs."}
$1716 / 572 = 3$ pages
:::

:::answer
The **index scan**. One run is cheap, 3 pages. The 572 runs are not.
:::
::::

**Spot it:** a printed plan with `cost`, `rows` and `loops`, or the question which step to repair.

:::trick{#trick-gap title="Look for the first wrong guess" depth="quick"}
Go from the inside out. Stop at the first step whose guess is wrong by a factor of 10 or more. All steps above it were planned with that number.


- **Works when:** the plan was run with `ANALYZE`, so the truth is known.
- **Fails when:** all guesses are right and it is still slow. Then an index may be missing.
- **Example:** 19 against 572 at the scan of `booking`. The nested loop above it follows from that.
:::

:::trick{#trick-thrown title="Rows removed: ask for an index" depth="quick"}
Compare “Rows Removed by Filter” with the rows that stay. If nearly all are thrown away, an index on that column is worth a try.


- **Works when:** few rows stay in a large table.
- **Fails when:** the table is one or two pages, or most of the rows stay. Then reading all of it is right.
- **Example:** 23,996 removed, 4 kept.
:::

::::example{#ex-seq view="row" level="easy" title="Read one scan" adds="removed rows and kept rows make the table" depth="quick"}
A scan of `booking` gives 4 rows and removes 23,996. How many rows does the table have, and which share is useful?

:::step{why="Each row either stays or is removed."}
$4 + 23{,}996 = 24{,}000$ rows
:::

:::answer
**24,000 rows**, and one in 6000 is useful.
:::

:::machine{#fig-x-seq spec="dbms-17-ex-seq" depth="quick"}
:::
::::

::::example{#ex-merge view="row" level="medium" title="A plan with a sort" adds="the pages of a step contain those below it" depth="quick"}
A merge join has touched 221 pages, its index scan 68, and its sort 153. Below the sort is a scan of `booking` with 153 pages. How many pages did the sort read itself?

:::step{why="The sort contains the scan below it."}
$153 - 153 = 0$
:::

:::answer
**None.** It sorted in memory. Its price is time and memory, not pages.
:::

:::machine{#fig-x-merge spec="dbms-17-ex-merge" depth="quick"}
:::
::::

::::example{#ex-cost view="row" level="gate" title="Where does 453 come from?" adds="the cost is a small sum, not a time" depth="quick"}
`booking` has 153 pages and 24,000 rows. The query has one condition. Work out the cost of the sequential scan.

:::step{why="One for each page."}
$153$
:::

:::step{why="Each row is handled and tested once."}
$24{,}000 \cdot (0.01 + 0.0025) = 300$
:::

:::answer
$153 + 300 = $ **453**, as in the plan. It is no number of milliseconds.
:::
::::

:::practice{id="nx-dbms-17-01-q01" view="row" title="Rows and loops" depth="quick"}
:::
:::practice{id="nx-dbms-17-01-q02" view="row" title="Whose pages are these?" depth="quick"}
:::
:::practice{id="nx-dbms-17-01-q03" view="row" title="The cost of a scan" depth="quick"}
:::

## Why did the planner guess wrong?

**Picture it:** you plan a wedding with last year's address list. Two things can go wrong. The list is **old**, and new families are missing. Or two facts belong together: whoever lives in that house also has that surname.

- **Old statistics:** 4000 bookings for a new day have come since the last `ANALYZE`. The planner knows of none.
- **Columns that depend on each other:** the planner multiplies the shares of `day` and `status`, as if they had nothing to do with each other.

:::machine{#fig-stale spec="dbms-17-stale" depth="quick"}
:::

:::note{#rule-repair title="Rule: repair the number, not the plan" depth="quick"}
- **Old:** run `ANALYZE booking`. PostgreSQL also does it by itself after many changes.
- **Dependent:** let it count the pairs, with `CREATE STATISTICS` on both columns, and run `ANALYZE`.

Without that, two conditions are guessed as

$$n \cdot p_1 \cdot p_2$$
:::

::::example{#ex-holiday level="medium" title="Where do the 19 rows come from?" depth="quick"}
Of 24,000 bookings, 800 are for 15 January, and 572 are waiting. All waiting ones are for that day. What does the planner guess for both conditions, and what is true?

:::step{why="The shares of the two conditions, each counted alone."}
$800 / 24{,}000$ and $572 / 24{,}000$
:::

:::step{why="It multiplies, as if the two were independent."}
$24{,}000 \cdot \frac{800}{24{,}000} \cdot \frac{572}{24{,}000} \approx 19$
:::

:::answer
**19 guessed, 572 true.** A waiting list exists only where a day is full, so the two columns depend on each other.
:::
::::

**Spot it:** a guess of 1 row beside thousands of real ones, a table that has just been filled, or two conditions that say nearly the same.

:::trick{#trick-one title="One row expected? Be careful" depth="quick"}
A guess of `rows=1` below a nested loop is the most common reason of a sudden slow query. Ask how many rows really come.


- **Works when:** the condition is not on a whole key.
- **Fails when:** it is on the primary key. Then 1 is certain.
- **Example:** `day = '2027-02-01'`: 1 expected, 4000 came, and the index scan ran 4000 times.
:::

::::example{#ex-skew view="row" level="easy" title="One column alone" adds="frequent values are counted, so one column is guessed well" depth="quick"}
There are only two values of `status` here, and 572 of 24,000 bookings are waiting. Does PostgreSQL guess 12,000 for `status = 'WL'`?

:::step{why="Evenly spread, each of the two values would have half of the rows."}
That would be 12,000.
:::

:::step{why="ANALYZE stores how often the most frequent values occur."}
So the share of `WL` is known.
:::

:::answer
**No, it guesses 572 or close to it.** The error comes only when two columns are combined.
:::

:::machine{#fig-x-skew spec="dbms-17-ex-skew" depth="quick"}
:::
::::

::::example{#ex-counted view="row" level="medium" title="After ANALYZE" adds="the same query gets another plan" depth="quick"}
For the 4000 bookings of 1 February, the old plan touched 12,179 pages. `ANALYZE` has run, and the table has 179 pages, `passenger` 50. What does a hash join touch?

:::step{why="Both tables are read once, and the rest happens in memory."}
$179 + 50$
:::

:::answer
**229 pages**, about 50 times fewer.
:::

:::machine{#fig-x-counted spec="dbms-17-ex-counted" depth="quick"}
:::
::::

::::example{#ex-turn view="row" level="gate" title="Was the slow plan ever right?" adds="a plan is good or bad for a number of rows" depth="quick"}
Each row costs 3 pages in the nested loop. The hash join costs 50 pages more than the scan of `booking`, however many rows come. Up to how many rows does the nested loop touch fewer pages?

:::step{why="The scan of booking is the same in both, so leave it out."}
$3 \cdot n < 50$
:::

:::answer
**Up to 16 rows.** For the expected 1 row it was the right plan. For 4000 it was not.
:::
::::

:::practice{id="nx-dbms-17-01-q04" view="row" title="True about EXPLAIN" depth="quick"}
:::
:::practice{id="nx-dbms-17-01-q05" view="row" title="City and pin code" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- `EXPLAIN` shows the plan. `EXPLAIN ANALYZE` runs the query and shows the truth too.
- Read from the inside out. Rows times loops. Pages minus the pages of the children.
- The cost is a sum in units of one page, not a time.
- Stop at the first guess that is wrong by a factor of 10.
- Old statistics: `ANALYZE`. Dependent columns: `CREATE STATISTICS`.
:::

Next: one step of a plan was called Sort. What does it do when the rows do not fit into memory?
