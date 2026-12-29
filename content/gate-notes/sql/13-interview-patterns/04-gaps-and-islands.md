---
id: gaps-and-islands
subject: sql
chapter: interview-patterns
title: Gaps and islands, streaks
order: 4
prerequisites: [duplicates-and-latest]
pyq_topics: [db/sql]
est_minutes: 60
difficulty: advanced
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual: section 9.9 (Date/Time Functions and Operators), 9.22 (Window Functions), 9.26 (Set Returning Functions)."
updated: "2026-12-28"
---

A learning app shows a small flame: “5 days in a row”. Miss one day, and it falls back to 1. The table behind it holds only days: 1 March, 2 March, 3 March, 6 March, 7 March. **Where in this list is written that three of them belong together?**

Nowhere. The rows do not know each other. You have to find the runs, and there is one short trick for it.

:::why{#why}
- **The problem:** Questions like “longest streak”, “days without a sale” or “one visit to the site” speak about **neighbours in time**, not about single rows.
- **The obvious way:** Join each day with the next day.
- **Where it hurts:** You get pairs. A run of 30 days is 29 pairs, and nothing says that they are one run. A gap has no row at all, so there is nothing to join.
- **The idea:** Give all rows of one run the **same label**. Then it is an ordinary `GROUP BY`.
:::

:::terms{#terms}
- **Island:** A run of rows without a hole: 1, 2, 3 March.
- **Gap:** The hole between two islands: 4 and 5 March.
- **Streak:** An island of days for one person.
- **Session:** Clicks of one person that follow each other without a long pause. One visit.
- **`generate_series`:** A function that makes rows: all numbers or all days from one end to the other.
:::

## Pairs are not runs

Join each day with the day after it. The pairs are right, but look at what the answer does **not** say.

:::machine{#fig-pairs spec="sql-13-gap-pairs" depth="quick"}
:::

- The run 1, 2, 3 is there as two pairs. For the length you would have to follow the chain, step by step.
- 9 March stands alone. It has no pair and is lost, although it is a run of one day.

:::world{#world}
- **Learning and sport apps:** The streak is what brings people back each day.
- **Bookkeeping:** Invoice numbers must have no hole. The auditor asks: “Where is number 1043?”
- **Machines:** “From when to when was the server down?” The log has one line per minute, the report one line per breakdown.
- **Web statistics:** A visit ends, by common habit, after 30 minutes without a click. The table holds only clicks.
:::

## Missing numbers

**Picture it:** a class list with all numbers from 1 to 8. You tick everybody who is present. The numbers without a tick are missing. Without the class list you could not see who is missing.

:::machine{#fig-missing spec="sql-13-gap-missing" depth="quick"}
:::

**Rule:** make the complete list with `generate_series(first, last)`, and take away what is there: `NOT EXISTS`, `EXCEPT` or a `LEFT JOIN` with `IS NULL`.

- Days: `generate_series(DATE '2026-03-01', DATE '2026-03-31', INTERVAL '1 day')`. It gives timestamps, so add `::date`.
- Say where the list ends. Holes after the last row are seen only if **you** give the end.

::::example{#ex-missing level="easy" title="Which invoices are missing?" depth="quick"}
`invoice(no)` holds 1, 2, 4, 5, 8. Print the missing numbers between the smallest and the largest.

:::step{why="What is missing has no row, so the list must come from somewhere else."}
`generate_series(1, 8)`, or with the ends from the table: `(SELECT min(no) FROM invoice)` and `max`.
:::

:::step{why="Everything on the list without a partner is missing."}
`WHERE NOT EXISTS (SELECT 1 FROM invoice i WHERE i.no = g.n)`
:::

:::answer
**3, 6 and 7.**
:::
::::

**Spot it:** “missing”, “without any order”, “every day, also with 0”, “unused numbers”.

:::trick{#trick-count-missing title="How many are missing? Three numbers are enough" depth="quick"}
Missing $= \max - \min + 1 - \text{count}$. No list, no window.

- **Works when:** the values are whole numbers and all different.
- **Fails when:** a number is there twice. Then use `count(DISTINCT no)`.
- **Example:** 1, 2, 4, 5, 8: $8 - 1 + 1 - 5 = 3$ missing.
:::

::::example{#ex-days view="row" level="easy" title="The day with zero orders" adds="the calendar on the left keeps days that have no rows" depth="quick"}
“Orders for each day from 1 to 4 March.” On 3 March nobody ordered. Why does `GROUP BY ordered` not show a 0 for that day?

:::step{why="A group is made of rows. Without a row there is no group."}
The day must come from the calendar.
:::

:::step{why="count(*) would count the calendar row itself."}
`LEFT JOIN orders`, and `count(o.order_id)`.
:::

:::answer
**0** for 3 March. With `count(*)` it would be a wrong 1.
:::

:::machine{#fig-ex-days spec="sql-13-gap-days" depth="quick"}
:::
::::

::::example{#ex-ranges view="row" level="medium" title="From where to where?" adds="lead finds each hole without making a list" depth="quick"}
Print each hole as one row: `from`, `to`. The numbers are 1, 2, 4, 5, 8.

:::step{why="A hole lies between a number and the next one that is there."}
`lead(no) OVER (ORDER BY no) AS next`
:::

:::step{why="Next to each other means next = no + 1. Everything larger is a hole."}
`WHERE next > no + 1`, and print `no + 1` and `next - 1`.
:::

:::answer
**3 to 3 and 6 to 7.** This is also fast when a hole has a million numbers.
:::

:::machine{#fig-ex-ranges spec="sql-13-gap-ranges" depth="quick"}
:::
::::

::::example{#ex-first view="row" level="gate" title="The smallest free number" adds="a condition on the next number, and the end where it fails" depth="quick"}
`SELECT min(no) + 1 FROM invoice i WHERE NOT EXISTS (SELECT 1 FROM invoice x WHERE x.no = i.no + 1)`. What does it give for 1, 2, 4, 5, 8? And for 2, 3?

:::step{why="Which numbers have no next one?"}
2, 5 and 8. The smallest is 2, so 3 is free.
:::

:::step{why="It looks only behind numbers that exist."}
For 2, 3 it gives 4, although 1 is free.
:::

:::answer
**3** (right) and **4** (wrong: 1 is free). Add a row 0 to the list with `UNION ALL SELECT 0`.
:::
::::

:::practice{id="nx-sql-13-04-q01" view="row" title="How many days are missing?" depth="quick"}
:::
:::practice{id="nx-sql-13-04-q02" view="row" title="Where does the hole begin?" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s02" view="row" depth="quick"}
:::

## Date minus row number

**Picture it:** two people climb a stair. One takes a step for each **day** that passes, the other for each **row**.

While no day is missing, they climb together and the distance stays the same. After a hole the first one is further up: the distance is new.

:::machine{#fig-islands spec="sql-13-gap-islands" depth="quick"}
:::

**Rule:** `day - row_number() OVER (ORDER BY day)` is the same for all rows of a run. It is the label: `GROUP BY` it.

- The label is a date that means nothing. You only need that it is equal.
- For each person alone: `PARTITION BY who` in the window, and `who` in `GROUP BY` too.

::::example{#ex-streaks level="medium" title="Every streak with its length" depth="quick"}
Print for each run of Asha the first day, the last day and the number of days.

:::step{why="Three layers, one job each. First the number."}
`SELECT who, day, day - row_number() OVER (PARTITION BY who ORDER BY day)::int AS label FROM login`
:::

:::step{why="A window cannot stand in GROUP BY, so the label is made in an inner query."}
`GROUP BY who, label`
:::

:::step{why="Inside one run the ends are the smallest and the largest day."}
`min(day)`, `max(day)`, `count(*)`
:::

:::answer
**1–3 March: 3 days, 6–7 March: 2 days, 9 March: 1 day.**
:::
::::

**Spot it:** “in a row”, “consecutive”, “streak”, “from … to … without a break”.

:::trick{#trick-label title="Two counters, one difference" depth="quick"}
Look for a value that grows by 1 with every row **inside** a run, and subtract `row_number()`. The difference is the label.

- **Works when:** day, week number, seat number or `id` grow by exactly 1.
- **Fails when:** a day is there twice, or the ids have holes that mean nothing. Use `dense_rank`, or number the rows first.
- **Example:** seats 4, 5, 6, 9 minus 1, 2, 3, 4 → 3, 3, 3, 5.
:::

::::example{#ex-twice view="row" level="easy" title="Two logins on one day" adds="equal days must get one number, or the run breaks" depth="quick"}
Asha logs in on 1, 2, 2 and 3 March. How many runs does `day - row_number()` find?

:::step{why="The row number goes on, the day does not."}
The label falls by one in the middle: Feb 28, Feb 28, Feb 27, Feb 27.
:::

:::answer
**2 runs** in place of 1. With `dense_rank()`, or `SELECT DISTINCT who, day` first, it is one run. Then count with `count(DISTINCT day)`.
:::

:::machine{#fig-ex-twice spec="sql-13-gap-twice" depth="quick"}
:::
::::

::::example{#ex-longest view="row" level="medium" title="The longest streak of each person" adds="two GROUP BY, one on top of the other" depth="quick"}
Asha and Ravi both have runs. Print one row for each person.

:::step{why="First one row for each run …"}
`GROUP BY who, label` with `count(*) AS days`
:::

:::step{why="… then one row for each person, made of the runs."}
`SELECT who, max(days) … GROUP BY who`
:::

:::answer
**Asha 3, Ravi 4.** Without `who` in the first `GROUP BY`, runs of two people with the same label would melt together.
:::

:::machine{#fig-ex-longest spec="sql-13-gap-longest" depth="quick"}
:::
::::

::::example{#ex-state view="row" level="gate" title="From when to when was it down?" adds="the difference of two row numbers finds runs of equal values" depth="quick"}
A server writes its state each hour: up, up, down, down, up, up, up. Print each run with its state. The hours have no hole, so `hour - row_number()` is the same everywhere. What now?

:::step{why="Count all rows, and count the rows of each state alone."}
`row_number() OVER (ORDER BY hour) - row_number() OVER (PARTITION BY state ORDER BY hour)`
:::

:::step{why="While the state stays, both counters grow. When it changes, only one stands still."}
`GROUP BY state, label`
:::

:::answer
**up 1–2, down 3–4, up 5–7.** The state must be in `GROUP BY`: here the label 2 appears for down and for up.
:::

:::machine{#fig-ex-state spec="sql-13-gap-state" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-04-q03" view="row" title="How many different labels?" depth="quick"}
:::
:::practice{id="nx-sql-13-04-q04" view="row" title="What breaks the subtraction?" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s05" view="row" depth="quick"}
:::

## Three in a row

**Picture it:** you walk along a row of cards. At each card you look back at the last two. If all three show the same number, you have found it.

:::machine{#fig-three spec="sql-13-gap-three" depth="quick"}
:::

**Rule:** for a small fixed number look back with `lag(x)` and `lag(x, 2)`. For “N or more” make islands and keep those with `count(*) >= N`.

| The question | The short way |
|---|---|
| Which value came 3 times in a row? | `lag` twice, `DISTINCT` |
| Who was there on 3 days in a row? | `lag(day, 2) = day - 2` |
| Which runs are 5 or longer, and when? | islands, `HAVING count(*) >= 5` |

::::example{#ex-three level="medium" title="Three equal numbers in a row" depth="quick"}
`draw(id, num)` holds 1, 1, 1, 2, 1, 2, 2. Which number came at least three times in a row?

:::step{why="Each row must see the two before it."}
`lag(num) OVER (ORDER BY id) AS one_back`, `lag(num, 2) OVER (ORDER BY id) AS two_back`
:::

:::step{why="All three equal. The first two rows have NULL there, so they never pass."}
`WHERE num = one_back AND num = two_back`
:::

:::step{why="Four in a row would print the number twice."}
`SELECT DISTINCT num`
:::

:::answer
**1.** The number 2 came three times too, but not in a row.
:::
::::

**Spot it:** “three times in a row”, “on N consecutive days”, “rising for three days”.

:::trick{#trick-look-back title="N in a row: look N − 1 rows back" depth="quick"}
For days: who was there on N days in a row? `lag(day, N - 1) = day - (N - 1)`. If the row two places back is exactly two days old, the one between must be the day between.

- **Works when:** each person has every day only once.
- **Fails when:** a day is there twice. Use `DISTINCT` first.
- **Example:** N = 3, days 5, 6, 7: two rows back from 7 stands 5 = 7 − 2. Yes.
:::

::::example{#ex-hole view="row" level="easy" title="In a row, or next in the table?" adds="lag looks at the row before, which may lie days back" depth="quick"}
Sales were above 100 on 1, 2 and 5 March, and only these rows are left after `WHERE`. `lag` says that all three rows follow each other. Is it a run of three days?

:::step{why="lag knows rows, not the calendar."}
The row before 5 March is 2 March: three days back.
:::

:::answer
**No.** Compare the days as well: `day - lag(day) = 1`.
:::
::::

::::example{#ex-all-rows view="row" level="medium" title="Print every row of the run" adds="a row may be the last, the middle or the first of three" depth="quick"}
“Show the days of three or more crowded days in a row (100 visitors or more).” With `lag` alone you get only the **last** day of each three.

:::step{why="Islands of crowded days give each row the size of its run."}
Filter the crowded days, make the label, then `count(*) OVER (PARTITION BY label) AS size`.
:::

:::step{why="The window keeps the rows, GROUP BY would melt them."}
`WHERE size >= 3`
:::

:::answer
**2, 3 and 4 March.** 6 March is crowded too, but it stands alone.
:::

:::machine{#fig-ex-all spec="sql-13-gap-all" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="gate" title="Four days with one look back" adds="one comparison proves all the rows between" depth="quick"}
`SELECT DISTINCT who FROM (SELECT who, day, lag(day, 3) OVER (PARTITION BY who ORDER BY day) AS back FROM login) t WHERE back = day - 3`. The table has no day twice. What does it find?

:::step{why="Between back and day lie two rows, and only two free days."}
If the third row back is exactly three days old, both days between are there.
:::

:::answer
**Everybody with 4 or more days in a row**: Ravi, with 4, 5, 6 and 7 March.
:::

:::machine{#fig-ex-back spec="sql-13-gap-back" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-04-q05" view="row" title="Which run is long enough?" depth="quick"}
:::
:::practice{id="nx-sql-13-04-q06" view="row" title="What does lag say in the first row?" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s06" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s07" view="row" depth="quick"}
:::

## Sessions: a new visit after 30 minutes

**Picture it:** you write a diary of a guest. Each time a long pause ends, you turn a page. The number of the page is the number of the visit.

:::machine{#fig-sessions spec="sql-13-gap-sessions" depth="quick"}
:::

**Rule:** write a **1** where something new begins, else 0. The running sum of these ones is the number of the visit.

This pattern is stronger than the subtraction. It works for **every** idea of “new”: a pause that is too long, another page, another price.

::::example{#ex-visits level="medium" title="How many visits were there?" depth="quick"}
A visit ends when there is **no click for more than 30 minutes**. Count the visits of each person.

:::step{why="How long is the pause before this click? Only clicks of the same person count."}
`at - lag(at) OVER (PARTITION BY who ORDER BY at) AS pause`
:::

:::step{why="The first click has no pause. It begins a visit too."}
`CASE WHEN pause IS NULL OR pause > INTERVAL '30 min' THEN 1 ELSE 0 END AS new`
:::

:::step{why="To count visits, the ones are enough. The running sum is needed only to give each click its visit."}
`SELECT who, sum(new) … GROUP BY who`
:::

:::answer
**Asha 2, Ravi 2.**
:::
::::

**Spot it:** “sessions”, “visits”, “a break of more than …”, “until it changes”.

:::trick{#trick-flag-sum title="Flag, then add up" depth="quick"}
Any grouping of neighbours: `sum(flag) OVER (PARTITION BY who ORDER BY at)`, where `flag` is 1 on the first row of each group.

- **Works when:** each row can see alone, with one `lag`, whether something new begins.
- **Fails when:** two rows have the same `at`: the running sum gives both the same value. Add the key to `ORDER BY`.
- **Example:** flags 1, 0, 0, 1, 0 → visits 1, 1, 1, 2, 2.
:::

::::example{#ex-exact view="row" level="easy" title="Exactly 30 minutes" adds="the border decides, so ask for it" depth="quick"}
Ravi clicks at 10:05 and at 10:35. Is this a new visit?

:::step{why="The rule says: more than 30 minutes."}
35 − 5 = 30, and 30 > 30 is false.
:::

:::answer
**No**, the same visit. If the rule said “30 minutes or more”, it would be a new one. In an interview, ask.
:::
::::

::::example{#ex-length view="row" level="medium" title="How long did each visit last?" adds="the number of the visit is a label like any other" depth="quick"}
Print for each visit the first click, the number of clicks and the minutes from the first to the last click.

:::step{why="The running sum gives the label, then it is an ordinary GROUP BY."}
`GROUP BY who, visit`
:::

:::step{why="The length is the last click minus the first."}
`max(at) - min(at)`
:::

:::answer
Asha: **25 and 10 minutes**. Ravi: **30 and 0**. A visit with one click has length 0, because nobody knows when the person left.
:::

:::machine{#fig-ex-length spec="sql-13-gap-length" depth="quick"}
:::
::::

::::example{#ex-partition view="row" level="gate" title="The forgotten PARTITION BY" adds="clicks of other people fill the pause" depth="quick"}
Somebody writes `lag(at) OVER (ORDER BY at)`. Asha has a pause from 10:25 to 11:30. Ravi clicks at 11:20. What happens?

:::step{why="The row before 11:30 is now a click of Ravi."}
The pause is 10 minutes, so no new visit.
:::

:::answer
**Asha's second visit disappears.** The more people click, the fewer visits are found. On test data with one person the mistake does not show.
:::

:::machine{#fig-ex-partition spec="sql-13-gap-partition" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-04-q07" view="row" title="Count the visits" depth="quick"}
:::
:::practice{id="nx-sql-13-04-q08" view="row" title="Which flag begins a visit?" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s08" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-04-s09" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- What is missing has no row: make the full list with `generate_series`, then `NOT EXISTS`.
- Holes as ranges: `lead(no) > no + 1`, print `no + 1` and `next - 1`.
- Runs: `day - row_number()` stays the same inside a run. Group by it, and by the person.
- Two entries on one day break it: `DISTINCT` first, or `dense_rank`.
- Runs of equal values: total row number minus row number for each value.
- N in a row: `lag(day, N - 1) = day - (N - 1)`, or islands with `count(*) >= N`.
- Everything else: a 1 where something new begins, then the running sum.
:::
