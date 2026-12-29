---
id: frames
subject: sql
chapter: window-functions
title: "Running totals and moving averages"
order: 4
prerequisites: [lag-and-lead]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, section 4.2.8 (Window Function Calls)."
updated: "2026-12-29"
---

Look out of a train window. You do not see the whole country, only a piece of it, and with every second the piece moves on. The country is the table, and the piece is the **frame**.

So far the frame was chosen for you: the whole part, or everything up to the current row. Now you choose it. That gives you the balance of an account, the average of the last seven days, and the answer to a trap that costs many people their interview.

Scope: beyond the GATE syllabus. In interviews “running total” and “moving average” are standard, and “why does your total jump?” is the question behind them.

:::why{#why}
- **The problem:** The railway gets one payment after another. Beside each one should stand how much money came in **up to then**.
- **The obvious way:** Write the balance by hand: the one above, plus this one.
- **Where it hurts:** SQL has no “the one above” for a value that is being worked out. An inner query can add everything up to here, but it starts at the first row again and again. For 1000 rows that is about 500,000 additions.
- **The idea:** Tell each row which rows it may add. The rows are sorted, so a beginning and an end are enough. The database keeps the sum and adds only what is new.
:::

:::terms{#terms}
- **Frame:** The rows of its part that a row works with.
- **Running total:** The sum from the first row to this one.
- **Moving average:** The average of a frame that keeps its size and slides down.
- **PRECEDING, FOLLOWING:** Before and after the current row, in the order of the window.
- **UNBOUNDED:** Without a limit: to the edge of the part.
- **Peers:** Rows that are equal in the `ORDER BY` of the window.
:::

## The frame in one sentence

Stand on one row and stretch out both arms. The left hand is the beginning, the right hand the end.

:::machine{#fig-hand spec="sql-07-frame-hand" depth="quick"}
:::

A window has three parts, always in this sequence, and each can be left out:

| Part | Answers |
|---|---|
| `PARTITION BY …` | Which rows belong together? |
| `ORDER BY …` | In which order do they stand? |
| `ROWS BETWEEN … AND …` | How far does each row see? |

:::sql{#sql-first db="railway" title="Two frames side by side"}
```sql
SELECT pay_id, amount,
  sum(amount) OVER (ORDER BY pay_id
    ROWS UNBOUNDED PRECEDING) AS total,
  sum(amount) OVER (ORDER BY pay_id
    ROWS 2 PRECEDING) AS last3
FROM payment
ORDER BY pay_id
LIMIT 6;
```
:::

`ROWS 2 PRECEDING` is short for `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.

:::world{#world}
- **A bank book:** The balance after each entry is a running total.
- **Weather and illness:** “The 7 day average” evens out that fewer cases are reported on Sundays.
- **A mobile plan:** “You have used 80 percent of your data” is a running total against a limit.
- **When not to use it:** If only the last total is asked, a plain `sum` is enough.
:::

## The running total

**Picture it:** a snowball that rolls down the list. It takes every row with it and loses none.

:::machine{#fig-running spec="sql-07-frame-running" depth="quick"}
:::

**Rule:** `sum(x) OVER (ORDER BY … ROWS UNBOUNDED PRECEDING)`. Without the word `ROWS`, rows that are **equal in the order come in together**.

::::example{#ex-book level="easy" title="Fill in the balance" depth="quick"}
Payments: 540, 1180, 2150, 540. Give the running total.

:::step{why="Each total is the one above plus the own amount."}
540, then $540 + 1180 = 1720$.
:::

:::step{why="Go on in the same way."}
$1720 + 2150 = 3870$, then $3870 + 540 = 4410$.
:::

:::answer
**540, 1720, 3870, 4410.** Check: the last total is the sum of all.
:::
::::

**Spot it:** “so far”, “up to this day”, “balance”, “cumulative”, “when did it first reach …”.

:::trick{#trick-default title="No frame written? Look for equals" depth="quick"}
With `ORDER BY` and no frame, underline the rows that are equal in the order. They all get the total of the **last** of them.

- **Works when:** the output of a running total is asked.
- **Fails when:** `ROWS` is written. Then every row stands alone.
- **Example:** 10, 20, 20, 30 gives 10, 50, 50, 80. With `ROWS`: 10, 30, 50, 80.
:::

::::example{#ex-restart view="row" level="easy" title="One balance for each way to pay" adds="PARTITION BY starts the total again" depth="quick"}
How does the running total change with `PARTITION BY method`?

:::step{why="Each part is sorted and added by itself."}
At the first payment of a new method the total is again just this amount.
:::

:::answer
**It starts again in each part.** The last total of every part is the sum that `GROUP BY method` would print.
:::

:::machine{#fig-ex-restart spec="sql-07-frame-ex-restart" depth="quick"}
:::
::::

::::example{#ex-tie view="row" level="medium" title="Why does the total jump?" adds="the default frame takes the equal rows too" depth="quick"}
On 16 January there are payments of 1180 and 310. With `ORDER BY day` and no frame, what stands beside each of them?

:::step{why="The default frame ends after the last row of the same day."}
Both rows see $540 + 1180 + 310$.
:::

:::answer
**2030, twice.** That is right for “up to this day”, and wrong for “up to this payment”. For the second, add a unique key to the order: `ORDER BY day, pay_id`.
:::

:::machine{#fig-ex-tie spec="sql-07-frame-ex-tie" depth="quick"}
:::
::::

::::example{#ex-pareto view="row" level="gate" title="Which trains bring the first 80 percent?" adds="a running total divided by the whole total" depth="quick"}
Sort the trains by income, and print beside each how many percent it and all better ones bring in together.

:::step{why="The running total goes from the best train to this one."}
`sum(earned) OVER (ORDER BY earned DESC, train_no)`
:::

:::step{why="The whole total is the same sum with an empty OVER."}
`sum(earned) OVER ()`
:::

:::answer
**The first divided by the second, times 100.** Two windows with two frames may stand in one expression.
:::

:::machine{#fig-ex-pareto spec="sql-07-frame-ex-pareto" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-04-q01" view="row" title="Beside the first 20" depth="quick"}
:::
:::practice{id="nx-sql-07-04-q02" view="row" title="When ROWS changes nothing" depth="quick"}
:::
:::solve{id="nx-sql-07-04-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-04-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-04-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-04-s05" view="row" depth="quick"}
:::

## The moving average

**Picture it:** a card with a slot for three lines. You slide it down the list and read the average of what you see.

:::machine{#fig-moving spec="sql-07-frame-moving" depth="quick"}
:::

**Rule:** for the last $n$ rows write `ROWS BETWEEN n-1 PRECEDING AND CURRENT ROW`. At the top the frame is smaller, and `avg` divides by the rows that **are there**.

What is it good for? It takes the jumps out of a curve:

:::machine{#fig-curve spec="sql-07-frame-curve" depth="quick"}
:::

::::example{#ex-slide level="medium" title="Slide by hand" depth="quick"}
Income of four days: 1620, 3210, 540, 1180. Give the average of the last three days, for each day.

:::step{why="The first two frames are not full yet."}
$1620$, then $(1620 + 3210) / 2 = 2415$.
:::

:::step{why="From the third row on the frame holds three rows."}
$(1620 + 3210 + 540) / 3 = 1790$
:::

:::step{why="1620 leaves, 1180 comes in."}
$(3210 + 540 + 1180) / 3 \approx 1643$
:::

:::answer
**1620, 2415, 1790, 1643.**
:::
::::

**Spot it:** “the last 7 days”, “rolling”, “moving average”, “smoothed”, “this and the two before”.

:::trick{#trick-count title="Count the row itself" depth="quick"}
A frame from $a$ PRECEDING to $b$ FOLLOWING holds $a + 1 + b$ rows. The 1 is the row itself.

- **Works when:** the frame is written with `ROWS`, away from the edges.
- **Fails when:** it is written with `RANGE`: then the number of rows depends on the data.
- **Example:** 7 days up to today: 6 PRECEDING. 7 days around today: 3 and 3.
:::

::::example{#ex-middle view="row" level="easy" title="The row in the middle" adds="FOLLOWING brings rows from below" depth="quick"}
`ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING`. How many rows hold the frames of 5 rows?

:::step{why="The first row has nobody above it, the last nobody below it."}
2, 3, 3, 3, 2.
:::

:::answer
**2, 3, 3, 3, 2.** Such a line does not come late. But it needs tomorrow’s value, so it cannot be drawn for today.
:::

:::machine{#fig-ex-middle spec="sql-07-frame-ex-middle" depth="quick"}
:::
::::

::::example{#ex-young view="row" level="medium" title="Only full frames" adds="count over the same frame says whether it is full" depth="quick"}
The first two averages rest on one and two rows. How do you print `NULL` there?

:::step{why="Give the window a name, and count with it."}
`WINDOW w AS (ORDER BY day ROWS 2 PRECEDING)`
:::

:::step{why="Three rows mean: the frame is full."}
`CASE WHEN count(*) OVER w = 3 THEN avg(x) OVER w END`
:::

:::answer
**Count the frame.** A `CASE` without `ELSE` gives `NULL`. The curve above was made in this way: its smooth line begins on day 3.
:::
::::

::::example{#ex-days view="row" level="gate" title="Three days, not three rows" adds="RANGE with an interval measures days" depth="quick"}
There is no income row for 19 January. What is the sum of the **last three days** on the 20th?

:::step{why="Three days are the 18th, 19th and 20th. ROWS 2 PRECEDING would reach back to the 17th."}
`RANGE BETWEEN '2 days' PRECEDING AND CURRENT ROW`
:::

:::step{why="The 19th has no row, so it adds nothing."}
$1180 + 3640$
:::

:::answer
**4820.** With `ROWS` it would be 5360, and the 17th would count although it is too old.
:::

:::machine{#fig-ex-days spec="sql-07-frame-ex-days" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-04-q03" view="row" title="The average in row 4" depth="quick"}
:::
:::practice{id="nx-sql-07-04-q04" view="row" title="The last seven days" depth="quick"}
:::
:::solve{id="nx-sql-07-04-s03" view="row" depth="quick"}
:::

## ROWS, RANGE and GROUPS

**Picture it:** a street. “One house back” counts houses. “100 metres back” measures. “One family back” counts families, however many people live in each.

:::machine{#fig-three spec="sql-07-frame-three" depth="quick"}
:::

**Rule:** the number before `PRECEDING` means something else each time.

| Word | `1 PRECEDING` means | Equal rows |
|---|---|---|
| `ROWS` | one row | separate |
| `RANGE` | a value up to 1 smaller | together |
| `GROUPS` | one group of equal rows | together |

When you write no frame, it is `RANGE UNBOUNDED PRECEDING`.

::::example{#ex-three level="medium" title="One row, three sums" depth="quick"}
Days 1, 1, 2, 4 with the amounts 10, 20, 30, 40. Give the sum on day 4 with `1 PRECEDING` to `CURRENT ROW`.

:::step{why="ROWS: the row before is day 2."}
$30 + 40 = 70$
:::

:::step{why="RANGE: the days 3 and 4. Day 3 has no row."}
$40$
:::

:::step{why="GROUPS: the group before is day 2, also when it is two days away."}
$30 + 40 = 70$
:::

:::answer
**70, 40, 70.** On day 2 it is 50, 60, 60: there the two rows of day 1 make the difference.
:::
::::

**Spot it:** “several rows a day”, “days may be missing”, “within 5 of”, “frame clause”.

:::trick{#trick-word title="Ask: what does the 1 count?" depth="quick"}
Rows, distance or groups? For `ROWS` number the lines. For `RANGE` subtract the values. For `GROUPS` put a bracket round equal rows and number the brackets.

- **Works when:** a question gives a frame and asks for sums.
- **Fails when:** `RANGE` is used with two order columns and a number: that is an error, because a distance needs one column.
- **Example:** days 1, 1, 2, 4, on day 4: line 3, days from 3 on, bracket 2.
:::

::::example{#ex-others view="row" level="easy" title="The average of the others" adds="EXCLUDE takes a row out of its own frame" depth="quick"}
Compare each salary with the average of the **other** people of Engineering.

:::step{why="The frame is the whole part, without the row itself."}
`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING EXCLUDE CURRENT ROW`
:::

:::answer
**For Anita: $(180000 + 120000 + 120000) / 3 = 140000$.** Where `EXCLUDE` is missing, write `(sum(x) OVER () - x) / (count(*) OVER () - 1)`.
:::

:::machine{#fig-ex-others spec="sql-07-frame-ex-others" depth="quick"}
:::
::::

::::example{#ex-near view="row" level="medium" title="People who earn about the same" adds="RANGE measures the distance of any number, not only of days" depth="quick"}
How many people earn at most 20000 more or less than you, you included?

:::step{why="The distance of the salaries counts, not the number of rows."}
`RANGE BETWEEN 20000 PRECEDING AND 20000 FOLLOWING`
:::

:::answer
**Hari with 80000 finds 3:** Isha, Hari and Farhan. Isha finds only 2, because Farhan is 30000 away.
:::

:::machine{#fig-ex-near spec="sql-07-frame-ex-near" depth="quick"}
:::
::::

::::example{#ex-luck view="row" level="gate" title="A total that changes overnight" adds="ROWS with ties has no fixed answer" depth="quick"}
`sum(amount) OVER (ORDER BY day ROWS UNBOUNDED PRECEDING)` gives other numbers today than yesterday, with the same data. How can that be?

:::step{why="Two rows have the same day. The order does not say which is first."}
The database may read them in either sequence. `ROWS` treats them separately.
:::

:::answer
**The order has ties.** The first of the two gets either $540 + 1180$ or $540 + 310$. Add a unique key: `ORDER BY day, pay_id`. The rule: with `ROWS`, always order by something unique.
:::
::::

:::practice{id="nx-sql-07-04-q05" view="row" title="GROUPS minus RANGE" depth="quick"}
:::
:::practice{id="nx-sql-07-04-q06" view="row" title="True or not?" depth="quick"}
:::
:::solve{id="nx-sql-07-04-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- A frame has a beginning and an end: `BETWEEN … PRECEDING AND … FOLLOWING`.
- Running total: `ORDER BY` a unique key. Without a frame, equal rows come in together.
- The last $n$ rows: `n-1 PRECEDING`. At the top the frame is smaller; `count(*)` over the same window tells you.
- `ROWS` counts rows, `RANGE` measures values, `GROUPS` counts groups of equal rows.
- Missing days: `RANGE BETWEEN '2 days' PRECEDING AND CURRENT ROW`.
- `EXCLUDE CURRENT ROW` leaves the row itself out.
:::
