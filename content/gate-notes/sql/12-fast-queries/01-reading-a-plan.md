---
id: reading-a-plan
subject: sql
chapter: fast-queries
title: Reading a plan with EXPLAIN
order: 1
prerequisites: [sql/inner-join]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. All plans and page counts were measured in PostgreSQL on 24,000 bookings made for this chapter."
  - "Facts checked against the PostgreSQL 19 manual: 14.1 (Using EXPLAIN), 14.2 (Statistics Used by the Planner) and EXPLAIN."
updated: "2026-12-29"
---

The page “My journeys” was fast in January. In December it needs four seconds, and nobody has changed a line of it.
**Which part of the query takes the time?** The SQL does not say. The database does, if you ask.

:::why{#why}
- **The problem:** A slow query looks just like a fast one. SQL says what you want, not how it is found.
- **The obvious way:** Rewrite it a little and hope.
- **Where it hurts:** You change the part that was fast already.
- **The idea:** Put `EXPLAIN ANALYZE` in front. The database shows each step, with the rows that went through.
:::

:::terms{#terms}
- **Plan:** The steps by which the database finds the answer.
- **Seq Scan:** Reads the whole table.
- **Index Scan:** Goes through an index to the rows.
- **Page:** The block of 8 kB in which rows are read from the disk.
- **Expected rows:** What PostgreSQL guessed before it began.
- **loops:** How often a step was run.
:::

:::machine{#fig-problem spec="sql-12-problem" depth="quick"}
:::

## Scan, filter, sort

**Picture it:** a kitchen. The order comes from above, but the work begins at the bottom, with the vegetables. Each cook hands on what the next one needs.

:::machine{#fig-tree spec="sql-12-tree" depth="quick"}
:::

As text, a plan is a list. The more a line is indented, the earlier it runs.

:::sql{#sql-plan db="busy" title="The plan as PostgreSQL prints it"}
```sql
EXPLAIN (ANALYZE,
  COSTS OFF, TIMING OFF,
  SUMMARY OFF, BUFFERS OFF)
SELECT pnr, amount FROM booking
WHERE day = '2026-03-01'
ORDER BY amount DESC
LIMIT 5;
```
:::

**Rule:** Begin at the deepest line. Ask three things of each step: how many rows came out, how many were thrown away, and how many pages were read.

`EXPLAIN` alone only shows the plan. With `ANALYZE` the query really runs, so put a `DELETE` between `BEGIN` and `ROLLBACK`.

::::example{#ex-read level="medium" title="What is wrong here?" depth="quick"}
```text
Sort
  rows=6 loops=1
  -> Seq Scan on booking
     rows=6 loops=1
     Filter: (pid = 1234)
     Removed: 23994
```

:::step{why="The deepest line runs first."}
The scan reads the table and gives 6 rows to the sort.
:::

:::step{why="Compare what is kept with what is thrown away."}
6 rows kept, 23,994 read for nothing.
:::

:::answer
Sorting six rows is no work. The scan is the problem: an index on `pid` would lead straight to the six rows.
:::
::::

**Spot it:** a big number after **Rows Removed by Filter**, next to a small number of rows.

:::trick{#trick-removed title="Kept against thrown away" depth="quick"}
Divide the removed rows by the kept rows. A big result means: an index may help.

- **Works when:** the filter stands at a scan of a big table.
- **Fails when:** the table is small. Twelve trains fit on one page, and no index beats one page.
- **Example:** 23,994 against 6: about 4000 read for one kept.
:::

::::example{#ex-scans view="row" level="easy" title="By number or by passenger" adds="An index scan reads three pages, a seq scan all of them" depth="quick"}
`pnr` is the primary key of `booking`, `pid` has no index. What does each search read?

:::step{why="A primary key always comes with an index."}
`pnr = 12345`: Index Scan. `pid = 1234`: Seq Scan.
:::

:::answer
**3 pages against 177**, for one row and for six.
:::

:::machine{#fig-ex-scans spec="sql-12-ex-scans" depth="quick"}
:::
::::

::::example{#ex-group view="row" level="medium" title="What does GROUP BY keep in memory?" adds="A hash aggregate stores groups, not rows" depth="quick"}
24,000 bookings are counted by `status`, which has three values. How many entries does the Hash Aggregate hold?

:::step{why="Each row only adds one to a number that is already there."}
One entry for each status.
:::

:::answer
**Three.** Grouping by `pnr` would need 24,000 entries. Then the memory matters.
:::

:::machine{#fig-ex-group spec="sql-12-ex-group" depth="quick"}
:::
::::

::::example{#ex-limit view="row" level="gate" title="Does LIMIT 5 make it fast?" adds="LIMIT stops a scan, but not a sort" depth="quick"}
Five waiting bookings are wanted: once any five, once the five dearest. How many pages are read?

:::step{why="Limit asks for one row at a time and stops after the fifth."}
Without `ORDER BY` the scan ends early.
:::

:::step{why="The dearest row could be the last one."}
With `ORDER BY` the sort must see all rows.
:::

:::answer
**3 pages against 177.**
:::

:::machine{#fig-ex-limit spec="sql-12-ex-limit" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-01-q01" view="row" title="Which line first?" depth="quick"}
:::
:::practice{id="nx-sql-12-01-q02" view="row" title="How many rows were read?" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s02" view="row" depth="quick"}
:::

## Three ways to join

**Picture it:** you have four slips with passenger numbers and a list of names. You can go down the list for each slip. You can first put the names into drawers. Or you sort both and go down with two fingers.

:::machine{#fig-joins spec="sql-12-joins" depth="quick"}
:::

**Rule:** PostgreSQL chooses the way itself.

- **Nested Loop:** few rows outside, and an index inside.
- **Hash Join:** many rows and an `=`. The smaller table goes into memory.
- **Merge Join:** both sides are sorted already.

How each of them works inside is in the database course: [Sort-merge and hash joins](lesson:dbms/sort-hash-joins).

::::example{#ex-looks level="medium" title="Count the looks" depth="quick"}
100 bookings, 1000 passengers, no index. How many looks does each way need?

:::step{why="The loop goes through all passengers for each booking."}
Nested loop: 100 × 1000 = 100,000.
:::

:::step{why="Each table is read once."}
Hash join: 1000 + 100 = 1100.
:::

:::answer
**100,000 against 1100.** With an index on `passenger.pid` the loop is good again: 100 short searches.
:::
::::

**Spot it:** the plan says `Nested Loop`, `Hash Join` or `Merge Join`. Under it stand two inputs. Of a hash join the lower one, `Hash`, must be ready first.

:::trick{#trick-loop title="Is this nested loop good?" depth="quick"}
Look at its second input. An Index Scan there is good. A Seq Scan there is bad.

- **Works when:** few rows come from the first input.
- **Fails when:** the first input gives very many rows. Then even short searches add up.
- **Example:** 5 bookings and 5 searches: 17 pages. 24,000 bookings: 11,480 pages.
:::

::::example{#ex-few view="row" level="easy" title="Only five bookings" adds="Few rows outside: nested loop" depth="quick"}
The join with `passenger` runs for `pnr <= 5` only. Is a hash table worth it?

:::step{why="A hash table needs all 4000 passengers first."}
That is 41 pages, for five names.
:::

:::answer
**No.** Five searches in the index are cheaper: a nested loop with 17 pages in all.
:::

:::machine{#fig-ex-few spec="sql-12-ex-few" depth="quick"}
:::
::::

::::example{#ex-small view="row" level="medium" title="Does the order in FROM matter?" adds="PostgreSQL turns inner joins round itself" depth="quick"}
`FROM booking JOIN train` or `FROM train JOIN booking`? One table has 24,000 rows, the other 12.

:::step{why="The planner tries the inputs both ways and compares the cost."}
The small table goes into the hash table each time.
:::

:::answer
**No, the plan is the same.** Write the join so that people can read it.
:::

:::machine{#fig-ex-small spec="sql-12-ex-small" depth="quick"}
:::
::::

::::example{#ex-ways view="row" level="gate" title="What the other ways would cost" adds="For all rows, reading both tables once wins" depth="quick"}
All 24,000 bookings with their names. PostgreSQL takes a hash join. What if we forbid it with `SET enable_hashjoin = off`?

:::step{why="This switch is for trying things out, never for a program."}
A merge join must sort the bookings first. A nested loop makes thousands of searches.
:::

:::answer
**218, 230 and 11,480 pages.** The merge join also pays for the sorting.
:::

:::machine{#fig-ex-ways spec="sql-12-ex-ways" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-01-q03" view="row" title="Which join will it be?" depth="quick"}
:::
:::practice{id="nx-sql-12-01-q04" view="row" title="Count the looks yourself" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s04" view="row" depth="quick"}
:::

## Expected against real

**Picture it:** you cook for a party. For 12 guests you go to the shop on foot. If 1200 come, that was the wrong plan, although you did nothing wrong on the way.

:::machine{#fig-guess spec="sql-12-guess" depth="quick"}
:::

A line of a plan shows both: `(cost=0.00..537.00 rows=120)` was **expected**, `(actual rows=12135.00)` came.

:::sql{#sql-guess db="busy" title="A guess that is far off"}
```sql
EXPLAIN (ANALYZE, TIMING OFF,
  SUMMARY OFF, BUFFERS OFF)
SELECT * FROM booking
WHERE EXTRACT(year FROM day) = 2026;
```
:::

**Rule:** Go up from the deepest line and look for the **first** step where expected and real rows are far apart. Ten times is a lot. Everything above it was planned with a wrong number.

::::example{#ex-cost level="medium" title="Is a cost of 537 slow?" depth="quick"}
Query A has `cost=0.00..537.00`, query B `cost=0.00..5.10`. May you say “A needs 537 milliseconds”?

:::step{why="Cost counts pages and rows, each with a fixed price."}
One page read in order costs 1. It is a price in points, not a time.
:::

:::answer
**No.** The cost only serves to compare plans of the **same** query. For the time, look at `actual time` or `Execution Time`. [How the cost is added up](lesson:dbms/reading-explain).
:::
::::

**Spot it:** `rows=1` was expected and thousands came. Or a nested loop with a very big `loops`.

:::trick{#trick-first title="The first wrong guess" depth="quick"}
From below, stop at the first line that is off by ten times. Repair that one.

- **Works when:** statistics are old (`ANALYZE`), or a function hides a column (write a range).
- **Fails when:** a `LIMIT` stands above. Then few rows come because the step was stopped, not because the guess was bad.
- **Example:** 480 expected, 5 came, under `LIMIT 5`: all is well.
:::

::::example{#ex-average view="row" level="easy" title="Where does the 32 come from?" adds="Without other knowledge: rows divided by different values" depth="quick"}
`day = '2026-03-01'` was expected to give 32 rows. The table has 24,000 rows and about 740 different days.

:::step{why="PostgreSQL knows how many different values there are. It takes them as equally frequent."}
24,000 / 740 ≈ 32.
:::

:::answer
An average day. Very frequent values are kept in a list of their own, so for them the guess is better.
:::
::::

::::example{#ex-stale view="row" level="medium" title="After a big load" adds="Old numbers lead to a wrong guess, ANALYZE makes new ones" depth="quick"}
23,900 rows were loaded a minute ago. The plan expects 1 row and gets 12,304. What do you do?

:::step{why="The numbers about the columns come from a sample that was taken before."}
They know nothing of the new days.
:::

:::answer
Run **`ANALYZE import;`**. It reads a sample and takes a moment.
:::

:::machine{#fig-ex-stale spec="sql-12-ex-stale" depth="quick"}
:::
::::

::::example{#ex-two view="row" level="gate" title="Two conditions, half the rows" adds="PostgreSQL multiplies as if columns had nothing to do with each other" depth="quick"}
One booking in 12 is for train 29101, one in 50 is waiting. What is expected for both together, and why do more come?

:::step{why="It multiplies the two parts."}
24,000 / 12 / 50 = 40.
:::

:::answer
**40 expected, 80 came.** This train has more people waiting than others. For columns that hang together there is `CREATE STATISTICS`.
:::

:::machine{#fig-ex-two spec="sql-12-ex-two" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-01-q05" view="row" title="Where did it go wrong?" depth="quick"}
:::
:::practice{id="nx-sql-12-01-q06" view="row" title="What does cost tell you?" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s06" view="row" depth="quick"}
:::

## A step that runs again and again

**Picture it:** you need 20 things from the shop. You can go once with a list, or 20 times. Each single way is short.

:::machine{#fig-loops spec="sql-12-loops" depth="quick"}
:::

**Rule:** In a plan, `rows` is the number **for one round**. Multiply it by `loops`. The time of a step is for one round as well. Only the pages (`Buffers`) are added up already.

::::example{#ex-multiply level="medium" title="A harmless line?" depth="quick"}
```text
-> Seq Scan on booking
   actual time=0.9..1.4
   rows=6 loops=4000
```
6 rows in 1.4 milliseconds. Is this step fast?

:::step{why="Both numbers are for one round."}
Rows: 6 × 4000 = 24,000. Time: 1.4 ms × 4000.
:::

:::answer
**5.6 seconds.** This is the step to repair.
:::
::::

**Spot it:** the word `SubPlan`, or `loops=` with a big number at a Seq Scan.

:::trick{#trick-loops title="Loops first" depth="quick"}
Look through the plan for big `loops`, and multiply before you judge.

- **Works when:** a step below reads pages in each round.
- **Fails when:** the step is `Materialize` or `Memoize`. Its rows come from memory.
- **Example:** 177 pages with `loops=20` are 3540 pages.
:::

::::example{#ex-once view="row" level="easy" title="Does this subquery run 24,000 times?" adds="A subquery without an outer column runs once" depth="quick"}
`WHERE amount > (SELECT avg(amount) FROM booking)`

:::step{why="Does the subquery name a column of the row outside?"}
No. So its answer is the same for all rows.
:::

:::answer
**It runs once.** The plan calls it `InitPlan`.
:::

:::machine{#fig-ex-once spec="sql-12-ex-once" depth="quick"}
:::
::::

::::example{#ex-many view="row" level="medium" title="loops=24000 and still fine" adds="Rounds from memory cost no pages" depth="quick"}
A nested loop has a `Materialize` as its second input, with `loops=24000`. Is that the slow step?

:::step{why="What does one round read?"}
Three rows that are kept in memory.
:::

:::answer
**It reads no page.** It still compares 72,000 pairs, which is fast for so few. With 3000 rows instead of 3 it would hurt.
:::

:::machine{#fig-ex-many spec="sql-12-ex-many" depth="quick"}
:::
::::

::::example{#ex-own view="row" level="gate" title="Whose pages are these?" adds="The numbers of a step hold those of its children" depth="quick"}
A Hash Join shows `Buffers: shared hit=218`. Below it, one scan shows 177 and the other 41. How many pages did the join itself read?

:::step{why="Time and pages of a step contain everything below it."}
218 − 177 − 41.
:::

:::answer
**None.** Take away the children before you blame a step.
:::
::::

:::practice{id="nx-sql-12-01-q07" view="row" title="Rows in all" depth="quick"}
:::
:::practice{id="nx-sql-12-01-q08" view="row" title="The guilty step" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-01-s08" view="row" depth="quick"}
:::

Elsewhere: MySQL has `EXPLAIN ANALYZE` with a similar tree, SQL Server shows the “actual execution plan” as a picture, and Oracle uses `DBMS_XPLAN`. SQLite says `EXPLAIN QUERY PLAN`, without numbers.

:::world{#world}
- **On call:** `auto_explain` writes the plan of each slow query into the log, so you see it the next morning.
- **Which query at all?** The extension `pg_stat_statements` adds up the time of all queries. Begin with the first of that list.
- **Interviews:** “This query is slow, what do you do?” The first sentence is: “I look at the plan.”
- **When not to use it:** With `ANALYZE` on a statement that changes data, outside a transaction. It really deletes.
:::

:::summary{#summary}
- Read a plan from the deepest line up.
- Many rows removed, few kept: think of an index.
- Nested loop for few rows, hash join for many, merge join for sorted ones.
- Cost is a price, not a time.
- Repair the first step where expected and real rows are far apart.
- `rows` and time are for one round: multiply by `loops`.
- Pages and time of a step contain its children.
:::
