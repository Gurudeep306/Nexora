---
id: product-questions
subject: sql
chapter: interview-patterns
title: Growth, retention, funnels
order: 5
prerequisites: [gaps-and-islands]
pyq_topics: [db/sql]
est_minutes: 65
difficulty: advanced
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual: sections 9.21 (Aggregate Functions), 9.22 (Window Functions) and 4.2.8 (Window Function Calls)."
updated: "2026-12-29"
---

A small app had 4 visits in January, 3 in February and 5 in March. “We grow!”, somebody says. Then another person asks: “How many **people** were that? How many of them came back? And where do we lose them?”

One table can answer all three questions: who was there, and on which day. **What do you count, and what do you divide it by?**

:::why{#why}
- **The problem:** A company wants to know if people like its product. The table knows only single visits.
- **The obvious way:** Count the rows of each month.
- **Where it hurts:** One busy person looks like ten. And a growing number can hide that nobody ever comes back.
- **The idea:** First make **one row for each person**: the first day, the months, the steps reached. Then count people, not rows.
:::

:::terms{#terms}
- **Active user:** A person with at least one visit in the time you look at. Daily: DAU, monthly: MAU.
- **Cohort:** All people who began in the same month.
- **Retention:** The part of a cohort that is active again later.
- **Funnel:** Steps in a fixed order, such as look, cart, pay. At each step some people leave.
- **Median:** The value in the middle of the sorted list. Half lie below, half above.
:::

## Rows are not people

Count the same table twice: once the rows, once the people.

:::machine{#fig-twice spec="sql-13-prod-twice" depth="quick"}
:::

- January has 4 visits but 3 people, because Asha came twice.
- The rows grow from 3 to 5 in March, the people only from 3 to 4.

:::world{#world}
- **Apps and shops:** “Monthly active users” stands in the reports of nearly every online company.
- **Schools:** Of those who began the course in June, how many still learn in August? That is retention.
- **Hospitals:** Registered, seen by a doctor, came to the second visit. A funnel.
- **Interviews for data jobs:** These four questions come again and again: active, retention, funnel, median.
:::

## Active users, new and returning

**Picture it:** a guest book at the door. Somebody who writes a name for the **first** time is new. Every later month with that name is a return.

:::machine{#fig-active spec="sql-13-prod-active" depth="quick"}
:::

**Rule:** find the first month of each person with `min(day)`. In that month the person is new, in every later month returning.

- `date_trunc('month', day)` cuts a day down to the first of its month.
- `count(DISTINCT who)` counts people. `count(*)` counts visits.
- With `FILTER (WHERE …)` both numbers come out of one query.

::::example{#ex-active level="medium" title="New and returning in one query" depth="quick"}
For each month print the active people, the new ones and the returning ones.

:::step{why="One row for each person and month. Two visits in one month become one row."}
`SELECT DISTINCT who, date_trunc('month', day)::date AS month FROM visit`
:::

:::step{why="The first month of the person must stand beside each of these rows."}
`min(month) OVER (PARTITION BY who) AS first`
:::

:::step{why="Now each row knows whether it is new. Count with a condition."}
`count(*)`, `count(*) FILTER (WHERE month = first)`, `count(*) FILTER (WHERE month > first)`
:::

:::answer
**January 3 = 3 + 0, February 3 = 2 + 1, March 4 = 1 + 3.** Test: active = new + returning in each month.
:::
::::

**Spot it:** “active users”, “new users”, “came back”, “growth compared with last month”.

:::trick{#trick-new-sum title="All the new ones are all the people" depth="quick"}
Every person is new exactly once. So the new users of all months add up to `count(DISTINCT who)` of the whole table.

- **Works when:** you check your answer: $3 + 2 + 1 = 6$ people.
- **Fails when:** the query looks only at a part of the time. Then somebody may seem new who came last year.
- **Example:** active people do **not** add up: $3 + 3 + 4 = 10$, but only 6 people.
:::

::::example{#ex-window view="row" level="easy" title="New, or only new to your filter?" adds="the filter on time must come after the first day is found" depth="quick"}
“New users of March.” Somebody writes `WHERE day >= '2026-03-01'` and then takes `min(day)` of each person. What comes out?

:::step{why="WHERE runs first. The visits of January are gone when min looks."}
Asha, Ravi and Omar seem to begin in March.
:::

:::answer
**4 in place of 1.** Find the first day over **all** rows, and filter afterwards: `HAVING min(day) >= '2026-03-01'`.
:::
::::

::::example{#ex-growth view="row" level="medium" title="Growth compared with the month before" adds="lag on a table of months, and what to divide by" depth="quick"}
Revenue: January 200, February 250, March 200. Print the growth in percent.

:::step{why="First one row for each month, then look one row back."}
`lag(total) OVER (ORDER BY month) AS before`
:::

:::step{why="Growth is the change divided by the OLD value."}
`round(100.0 * (total - before) / before, 1)`
:::

:::answer
**NULL, 25.0, −20.0.** Up by 25 % and down by 20 % leads back to the same 200.
:::

:::machine{#fig-ex-growth spec="sql-13-prod-growth" depth="quick"}
:::
::::

::::example{#ex-lost view="row" level="gate" title="Who did not come back?" adds="an anti-join of a month with the next one" depth="quick"}
Print for each month how many people were active in the month **before** but not in this one.

:::step{why="A person who is missing has no row this month. Start from the month before."}
From each pair (person, month) ask: is there a pair with the next month?
:::

:::step{why="No partner means lost. The lost person counts for the next month."}
`WHERE NOT EXISTS (… n.month = m.month + INTERVAL '1 month')`
:::

:::answer
**February 2** (Ravi and Divya), **March 1** (Zoya). For April the table ends, so do not count March yet.
:::

:::machine{#fig-ex-lost spec="sql-13-prod-lost" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-05-q01" view="row" title="Add up the active users?" depth="quick"}
:::
:::practice{id="nx-sql-13-05-q02" view="row" title="Growth in percent" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s03" view="row" depth="quick"}
:::

## Retention by cohort

**Picture it:** three school classes, each begun in another month. After one month you count each class again, and after two. The youngest class has not lived two months yet, so its line is shorter. The table becomes a **triangle**.

:::machine{#fig-cohort spec="sql-13-prod-cohort" depth="quick"}
:::

**Rule:** three values for each visit: **who**, the **cohort** (first month) and the **age** (months since then). Then `GROUP BY cohort, age` and `count(DISTINCT who)`.

- Age in months: `(year(month) − year(first)) × 12 + month(month) − month(first)`, with `extract`.
- Divide by the size of the cohort: that is the number at age 0.

::::example{#ex-cohort level="gate" title="Fill the triangle" depth="quick"}
Print for each cohort and each age the number of active people.

:::step{why="The cohort comes from the first visit of each person."}
`f AS (SELECT who, date_trunc('month', min(day)) AS cohort FROM visit GROUP BY who)`
:::

:::step{why="Join it back to the visits. Now each visit knows its age."}
`FROM f JOIN visit v USING (who)`, and the age as above.
:::

:::step{why="Asha came twice in January, so count people."}
`SELECT cohort, age, count(DISTINCT who) … GROUP BY cohort, age`
:::

:::answer
January: **3, 1, 2**. February: **2, 1**. March: **1**. The number may rise again: Ravi was away in February and back in March.
:::
::::

**Spot it:** “of those who joined in …”, “after 7 days”, “came back the next day”, “retention”.

:::trick{#trick-denominator title="Fix the lower number first" depth="quick"}
Before you write, finish the sentence: “out of all people who …”. That is the number below the line, and it stays the same for the whole row.

- **Works when:** you ask for a part: retention, conversion, share.
- **Fails when:** a join has removed people already. Count the cohort **before** you join.
- **Example:** 2 of 3 people of January came back in March: 67 %, not 2 of 4 active ones.
:::

::::example{#ex-age view="row" level="easy" title="How old is this visit?" adds="months are counted by the calendar, not by 30 days" depth="quick"}
First visit on 31 January, next one on 1 February. Age 0 or age 1?

:::step{why="By calendar months the name of the month decides."}
February − January = 1, although only one day has passed.
:::

:::answer
**1** by the calendar, **0** by full 30 days. Both are used, so say which one you take.
:::
::::

::::example{#ex-nextday view="row" level="medium" title="Back on the next day" adds="one row for each person with a yes or no, then avg" depth="quick"}
Which part of all players came again on the day **after** their first day?

:::step{why="One row is one player: the first day."}
`SELECT who, min(day) AS first FROM play GROUP BY who`
:::

:::step{why="LEFT JOIN keeps the players who did not come back."}
`LEFT JOIN play p ON p.who = f.who AND p.day = f.first + 1`
:::

:::step{why="Upper number: found partners. Lower number: all players."}
`round(1.0 * count(p.who) / count(*), 2)`
:::

:::answer
**0.50**: 2 of 4 players.
:::

:::machine{#fig-ex-nextday spec="sql-13-prod-nextday" depth="quick"}
:::
::::

::::example{#ex-unknown view="row" level="gate" title="Zero, or not known yet?" adds="an empty cell can mean two very different things" depth="quick"}
The data ends in March. For the cohort of February nothing stands at age 2, and for a cohort of January nothing at age 1. Which of them is a 0?

:::step{why="Age 1 of January is February. That month is over and in the table."}
Nobody came: a true 0.
:::

:::step{why="Age 2 of February is April. It has not happened yet."}
Nobody can know it: leave it empty.
:::

:::answer
Print a 0 only if cohort + age is not later than the last month of the data. Otherwise young cohorts look worse than they are.
:::

:::machine{#fig-ex-unknown spec="sql-13-prod-unknown" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-05-q03" view="row" title="Read a cohort table" depth="quick"}
:::
:::practice{id="nx-sql-13-05-q04" view="row" title="Which query gives the share?" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s05" view="row" depth="quick"}
:::

## Funnels

**Picture it:** a kitchen funnel: wide above, narrow below. Five people look at a thing, three put it into the cart, one pays. The question is **between which two steps** most people are lost.

:::machine{#fig-funnel spec="sql-13-prod-funnel" depth="quick"}
:::

**Rule:** one row for each person with the time of each step. A step counts only if the step before was reached, **and earlier**.

- `min(at) FILTER (WHERE what = 'view') AS view` turns rows into columns.
- Then `count(*) FILTER (WHERE view < cart AND cart < pay)`. With a missing step the comparison is `NULL`, and the person is not counted.

::::example{#ex-funnel level="medium" title="Three numbers in the right order" depth="quick"}
`step(who, what, at)`. How many people viewed, then put into the cart, then paid?

:::step{why="Rows of one person must come together, so that times can be compared."}
One row for each person, with the columns `view`, `cart`, `pay`.
:::

:::step{why="Zoya's cart is older than the view. Omar paid before looking at this product."}
Compare the times: `view < cart`, and `cart < pay`.
:::

:::answer
**5, 3, 1.** Without the order it would be 5, 4, 2: too good to be true.
:::
::::

**Spot it:** “conversion”, “how many go on to the next step”, “where do we lose them”.

:::trick{#trick-funnel title="A funnel never gets wider" depth="quick"}
Each number must be at most as large as the one before. If a later step has more, you counted events, or you forgot the order.

- **Works when:** each step needs the one before.
- **Fails when:** there are side doors, such as paying from an old cart. Then ask what counts.
- **Example:** 5 → 3 → 1 is possible, 5 → 3 → 4 is a mistake.
:::

::::example{#ex-two-rates view="row" level="easy" title="Out of the step before, or of all?" adds="two different lower numbers for the same step" depth="quick"}
100 looked, 40 put into the cart, 10 paid. What is the conversion of the last step?

:::step{why="Two questions hide in one word."}
Of those with a cart: $10 / 40$. Of all who looked: $10 / 100$.
:::

:::answer
**25 % and 10 %.** The first shows where to repair, the second how good the whole is. $0.4 \times 0.25 = 0.1$.
:::
::::

::::example{#ex-first view="row" level="medium" title="The first view, and any later cart" adds="min for each step can pick the wrong pair" depth="quick"}
Suppose Zoya comes back: cart at 9:00, view at 9:30, and into the cart again at 9:40. With `min(at)` for each step: does Zoya count?

:::step{why="min takes the first cart, and that is older than the view."}
9:30 < 9:00 is false: not counted.
:::

:::step{why="But there is a cart after the view."}
Ask step by step: the first cart **after** the first view.
:::

:::answer
**No with `min`, yes in truth.** Safer is a join: `c.at > v.at`, and then the smallest of these.
:::

:::machine{#fig-ex-first spec="sql-13-prod-first" depth="quick"}
:::
::::

::::example{#ex-limit view="row" level="gate" title="Paid within ten minutes" adds="a time limit belongs into the same comparison" depth="quick"}
Count the people who paid at most 10 minutes after the view, and the part of all viewers.

:::step{why="Both limits speak about the same two rows."}
`p.at > v.at AND p.at <= v.at + INTERVAL '10 min'`
:::

:::step{why="In WHERE the condition would remove the viewers who did not pay."}
Put it into the `ON` of a `LEFT JOIN`, and count `DISTINCT` people on both sides.
:::

:::answer
**1 of 5: 20 %.**
:::

:::machine{#fig-ex-limit spec="sql-13-prod-limit" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-05-q05" view="row" title="Where are most people lost?" depth="quick"}
:::
:::practice{id="nx-sql-13-05-q06" view="row" title="Whom does the condition count?" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s06" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s07" view="row" depth="quick"}
:::

## Running shares, moving averages, median

**Picture it:** five people stand in a row, sorted by what they earn. The **median** is the person in the middle. If the richest earns ten times more, the middle person stays the same. The average does not.

:::machine{#fig-median spec="sql-13-prod-median" depth="quick"}
:::

**Rule:** the median is `percentile_cont(0.5) WITHIN GROUP (ORDER BY v)`. By hand: number the sorted rows and take the average of the one or two in the middle.

| The question | The window or function |
|---|---|
| median | `percentile_cont(0.5) WITHIN GROUP (ORDER BY v)` |
| total so far | `sum(v) OVER (ORDER BY day)` |
| share so far | the total so far, divided by `sum(v) OVER ()` |
| average of 3 days | `avg(v) OVER (ORDER BY day RANGE BETWEEN '2 days' PRECEDING AND CURRENT ROW)` |

::::example{#ex-median level="medium" title="The median without the function" depth="quick"}
MySQL 8.4 has no median function. How do you find it with `row_number`?

:::step{why="The middle needs the place of each row and the number of rows."}
`row_number() OVER (ORDER BY v) AS n`, `count(*) OVER () AS c`
:::

:::step{why="For 5 rows this is place 3 and 3, for 4 rows place 2 and 3. Whole number division does it."}
`WHERE n IN ((c + 1) / 2, (c + 2) / 2)`
:::

:::step{why="One value stays itself, two are averaged."}
`avg(v)`
:::

:::answer
10, 20, 30, 40: places 2 and 3, so **25**. In MySQL write `DIV` in place of `/`.
:::
::::

**Spot it:** “typical”, “half of them”, “the top products that make 80 %”, “7-day average”.

:::trick{#trick-middle title="The middle from both ends" depth="quick"}
The places in the middle are `(c + 1) / 2` and `(c + 2) / 2`, both as whole numbers. For an odd number they are equal.

- **Works when:** `NULL`s are removed first. They would be counted in `c`.
- **Fails when:** the database divides with a remainder, as MySQL and Oracle do. Use `DIV` or `trunc`.
- **Example:** c = 7 → 4 and 4. c = 8 → 4 and 5.
:::

::::example{#ex-share view="row" level="easy" title="Which products make 80 percent?" adds="a running sum divided by the total" depth="quick"}
Sales: Lamp 50, Bag 30, Mug 15, Pen 5. Print the share so far, from the largest down.

:::step{why="The running sum goes up to this row, the empty window over all rows."}
`sum(v) OVER (ORDER BY v DESC, name)` and `sum(v) OVER ()`
:::

:::answer
**50, 80, 95, 100 %.** Two of four products make 80 % of the sales.
:::

:::machine{#fig-ex-share spec="sql-13-prod-share" depth="quick"}
:::
::::

::::example{#ex-moving view="row" level="medium" title="Three rows are not three days" adds="RANGE counts days, ROWS counts rows" depth="quick"}
Sales on 1, 2, 3, 5 and 6 March: 40, 20, 60, 30, 50. What does `ROWS 2 PRECEDING` average on 5 March?

:::step{why="The two rows before are 2 and 3 March. The first of them is three days old."}
$(20 + 60 + 30) / 3 = 36.7$
:::

:::step{why="RANGE with 2 days takes 3, 4 and 5 March. The 4th has no row."}
$(60 + 30) / 2 = 45$
:::

:::answer
**36.7 or 45.** And if the quiet day should count as 0, make the calendar first: $90 / 3 = 30$.
:::

:::machine{#fig-ex-moving spec="sql-13-prod-moving" depth="quick"}
:::
::::

::::example{#ex-disc view="row" level="gate" title="A median that nobody earns" adds="percentile_disc picks a value that is there" depth="quick"}
Salaries: 40, 50, 90, 100. What do `percentile_cont(0.5)` and `percentile_disc(0.5)` give?

:::step{why="cont goes to the point halfway between the two in the middle."}
$(50 + 90) / 2 = 70$
:::

:::step{why="disc takes the first value where at least half of the rows are reached."}
2 of 4 rows are reached at 50.
:::

:::answer
**70 and 50.** Ask which one is wanted. With an odd number of rows both are equal.
:::
::::

:::practice{id="nx-sql-13-05-q07" view="row" title="Median and average" depth="quick"}
:::
:::practice{id="nx-sql-13-05-q08" view="row" title="Moving average over a hole" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s08" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s09" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-05-s10" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Count people, not rows: `count(DISTINCT who)`. One row for each person first.
- New = the month is the first month of the person, found over **all** rows.
- Cohort table: who, first month, age. Divide by the size at age 0. Not yet known is not 0.
- Funnel: the times of the steps side by side, `view < cart AND cart < pay`. It never gets wider.
- Growth: change divided by the **old** value, `lag` after grouping.
- Median: `percentile_cont(0.5)`, or the places `(c + 1) / 2` and `(c + 2) / 2`.
- Averages over days: `RANGE`, or a calendar first. `ROWS` jumps over quiet days.
:::
