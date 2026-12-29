---
id: lag-and-lead
subject: sql
chapter: window-functions
title: "lag, lead, first_value, last_value"
order: 3
prerequisites: [ranking]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.22 (Window Functions) and 4.2.8 (Window Function Calls)."
updated: "2026-12-29"
---

“We sold for 2,100 rupees in March.” Is that good? Nobody can say, until somebody adds: “and for 2,750 in January.” A number becomes news only beside the number before it.

In a table these two numbers stand in **two rows**. An expression in `SELECT` sees only one. This lesson gives it an arm that reaches into the row above, the row below, the first and the last.

Scope: beyond the GATE syllabus. “Growth against last month”, “three in a row” and “warmer than yesterday” are asked in interviews again and again.

:::why{#why}
- **The problem:** A railway knows what it earned on each day. The office wants to see how much more or less that was than the day before.
- **The obvious way:** Write `earned - …` in `SELECT`. But the second number is in another row, and there is no word for “the line above”.
- **Where it hurts:** A self join can bring the row before, but the partner must be searched for: “the largest day that is smaller than mine”.
- **The idea:** The window has sorted the rows already. So let a function count: one row back, one row ahead, the first, the last.
:::

:::terms{#terms}
- **lag:** The value from an earlier row of the part. (To lag is to be behind.)
- **lead:** The value from a later row of the part.
- **Offset:** How many rows back or ahead; 1 when nothing is written.
- **Growth:** The difference, divided by the older value.
- **Frame:** The rows of its part that a row may use. Without a word about it, the frame ends at the row itself.
:::

## Two numbers in two rows

The difference is a simple subtraction. Getting both numbers into one row is the work.

:::machine{#fig-hand spec="sql-07-lag-hand" depth="quick"}
:::

1. Sort the rows, so that “before” has a meaning.
2. Bring the older value into the row.
3. Now every expression can use both.

:::sql{#sql-first db="railway" title="Each payment, and the one before it"}
```sql
SELECT pay_id, amount,
  lag(amount) OVER (ORDER BY pay_id) AS was,
  amount - lag(amount) OVER (ORDER BY pay_id) AS diff
FROM payment
ORDER BY pay_id
LIMIT 5;
```
:::

:::world{#world}
- **A water meter:** The bill is this reading minus the last one. The meter itself shows only the total.
- **A share price:** “Plus 2 percent today” compares with the last day of trading, not with last year.
- **A sports table:** “4 points behind the leader” compares every row with the first.
- **When not to use it:** For one single comparison, such as this year against last year, two sums with `FILTER` are simpler.
:::

## The row before, the row after

**Picture it:** people in a queue. Everybody can tap the shoulder of the person in front, or turn round. The first one taps into the air.

:::machine{#fig-back spec="sql-07-lag-back" depth="quick"}
:::

**Rule:** `lag(value, offset, stand-in)`. The offset is 1 and the stand-in is `NULL` when you leave them out. `lead` is the same in the other direction. Neither ever leaves its part.

::::example{#ex-queue level="easy" title="Read off lag and lead" depth="quick"}
Three fares, sorted: 310, 540, 1180. What do `lag` and `lead` write beside 540, and beside 1180?

:::step{why="lag looks at the row above, lead at the row below."}
Beside 540: 310 and 1180.
:::

:::step{why="1180 is the last row, so nothing is below it."}
Beside 1180: 540 and `NULL`.
:::

:::answer
**540 gets 310 and 1180. 1180 gets 540 and `NULL`.**
:::
::::

**Spot it:** “the previous …”, “the next …”, “since the last …”, “two days in a row”, “has changed”.

:::trick{#trick-arm title="Lag looks up, lead looks down" depth="quick"}
Write the rows in the order of the window. The column of `lag` is the value column pushed one line down. For `lead` push it one line up. Fill the hole with `NULL`.

- **Works when:** you must give the whole output by hand.
- **Fails when:** a new part begins. Each part gets its own hole.
- **Example:** 310, 540, 1180 gives lag `NULL`, 310, 540.
:::

::::example{#ex-default view="row" level="easy" title="A 0 for the first row" adds="the third argument stands in where no row is" depth="quick"}
`lag(amount, 1, 0)` writes 0 in the first row. When is that right?

:::step{why="Ask what the 0 would mean."}
For a stock or an account, 0 is true: before the first entry nothing was there.
:::

:::answer
**Only if 0 is a fact.** For a price or a temperature it is a lie: the first day would look like a jump from 0. Keep `NULL` there.
:::

:::machine{#fig-ex-default spec="sql-07-lag-ex-default" depth="quick"}
:::
::::

::::example{#ex-next view="row" level="medium" title="When does each passenger travel again?" adds="PARTITION BY ends the reach of the arm" depth="quick"}
Asha travels on the 15th, 16th and 20th, Ravi on the 15th and 16th. How many `NULL`s does `lead(day) OVER (PARTITION BY pid ORDER BY day)` give for these two?

:::step{why="The last row of each part has nobody after it."}
Asha’s 20th and Ravi’s 16th.
:::

:::answer
**2, one for each part.** Without `PARTITION BY` the arm would reach on, and one person would get the journey of another.
:::

:::machine{#fig-ex-next spec="sql-07-lag-ex-next" depth="quick"}
:::
::::

::::example{#ex-known view="row" level="gate" title="The last price that is known" adds="IGNORE NULLS looks past the holes" depth="quick"}
A price is written down only when it changes: 95, `NULL`, `NULL`, 97, `NULL`. How do you fill the holes?

:::step{why="lag(price) looks at the row before, even if that is a hole."}
On day 3 it gives `NULL`.
:::

:::step{why="IGNORE NULLS leaves the holes out of the count."}
`last_value(price) IGNORE NULLS OVER (ORDER BY day)`
:::

:::answer
**95, 95, 95, 97, 97.** PostgreSQL knows `IGNORE NULLS` since version 19. Not every database has it.
:::

:::machine{#fig-ex-known spec="sql-07-lag-ex-known" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-03-q01" view="row" title="The sum of all differences" depth="quick"}
:::
:::practice{id="nx-sql-07-03-q02" view="row" title="The same value, another call" depth="quick"}
:::
:::solve{id="nx-sql-07-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-03-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-03-s04" view="row" depth="quick"}
:::

## Growth from one row to the next

**Picture it:** a child against the marks on the door frame. “3 cm more” is the difference. “3 percent more” needs the old height as well.

:::machine{#fig-growth spec="sql-07-lag-growth" depth="quick"}
:::

**Rule:** $\text{growth} = \dfrac{\text{new} - \text{old}}{\text{old}} = \dfrac{\text{new}}{\text{old}} - 1$. The **old** value is always under the line. If the values are sums, build the sums first and let the window work on them.

::::example{#ex-months level="medium" title="Three months of a shop" depth="quick"}
A shop sold for 2750 in January, 2100 in February and 2100 in March. Give the growth of each month.

:::step{why="January has no month before it in this table."}
`NULL`
:::

:::step{why="February: new minus old, divided by old."}
$(2100 - 2750) / 2750 \approx -23.6\%$
:::

:::step{why="March is equal to February."}
$0 / 2100 = 0\%$
:::

:::answer
**`NULL`, −23.6, 0.0.** Note the difference: `NULL` means nobody knows, 0 means nothing changed.
:::
::::

**Spot it:** “growth”, “change against last month”, “month over month”, “by how many percent”.

:::trick{#trick-ratio title="New through old, minus one" depth="quick"}
Do not subtract first. Divide new by old and take 1 away: $45 / 50 = 0.9$, so minus 10 percent.

- **Works when:** both values are above 0.
- **Fails when:** the old value is 0: the growth does not exist, and SQL stops with “division by zero”. Below 0, as with losses, the sign misleads.
- **Example:** 80 to 100: $1.25 - 1 = +25\%$. Back to 80: $0.8 - 1 = -20\%$, not −25.
:::

::::example{#ex-integer view="row" level="easy" title="Every growth is 0" adds="whole numbers lose the percent" depth="quick"}
The prices are integers. `(price - was) / was * 100` for 100 after 80 prints 0. Why?

:::step{why="Integer divided by integer stays an integer in PostgreSQL. The rest is cut off."}
$20 / 80 \to 0$, and $0 \cdot 100 = 0$.
:::

:::answer
**The rest was lost before the 100 came.** Write `100.0 * (price - was) / was`. Now the first step is already decimal.
:::

:::machine{#fig-ex-integer spec="sql-07-lag-ex-integer" depth="quick"}
:::
::::

::::example{#ex-zero view="row" level="medium" title="Growth from nothing" adds="NULLIF turns a zero into not known" depth="quick"}
A shop sold nothing on Monday and 500 on Tuesday. The query stops with “division by zero”. What should be printed?

:::step{why="From 0 to 500 there is no percentage: no number times 0 gives 500."}
Not 0, not 100, not 500.
:::

:::step{why="NULLIF(x, 0) gives NULL when x is 0, and dividing by NULL gives NULL."}
`(new - old) / NULLIF(old, 0)`
:::

:::answer
**`NULL`: not known.** The other rows are printed as before.
:::
::::

::::example{#ex-gap view="row" level="gate" title="The row before is not yesterday" adds="lag counts rows, not days" depth="quick"}
Bookings exist for the 15th, 16th, 17th, 18th and 20th. What does `lag(day)` give on the 20th, and is it “yesterday”?

:::step{why="The row above the 20th is the 18th."}
The 19th is not in the table, so `lag` cannot see that it is missing.
:::

:::answer
**The 18th, two days earlier.** Compare the dates: use the value only if `lag(day)` is `day - 1`. Or fill in the missing days first, as in [WITH RECURSIVE](lesson:recursive-with).
:::

:::machine{#fig-ex-gap spec="sql-07-lag-ex-gap" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-03-q03" view="row" title="March against February" depth="quick"}
:::
:::practice{id="nx-sql-07-03-q04" view="row" title="Exactly 25.0" depth="quick"}
:::
:::solve{id="nx-sql-07-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-03-s05" view="row" depth="quick"}
:::

## The first and the last of the part

**Picture it:** you walk along a row of seats from the front to the back. The first seat you have seen from the start. The last one you see only when you arrive.

:::machine{#fig-last spec="sql-07-lag-last" depth="quick"}
:::

**Rule:** with `ORDER BY` and no frame, the frame reaches from the first row to **the current one** (and the rows equal to it).

- `first_value` is right at once: the first row is in every frame.
- `last_value` gives only the row itself. Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.

::::example{#ex-behind level="medium" title="How far behind the best?" depth="quick"}
Print for each employee how much less they earn than the best paid person of the department.

:::step{why="The best of the part is the first row when the order is falling."}
`first_value(salary) OVER (PARTITION BY dept_id ORDER BY salary DESC)`
:::

:::step{why="Subtract the own salary."}
Bala: $250000 - 180000 = 70000$.
:::

:::answer
`first_value(…) OVER (…) - salary`. For a number `max(salary) OVER (PARTITION BY dept_id)` does the same. For the **name** of the best you need `first_value`.
:::
::::

**Spot it:** “behind the leader”, “since the start”, “the name of the best beside each row”, “against the first month”.

:::trick{#trick-last title="last_value without a frame is the row itself" depth="quick"}
If you see `last_value` with `ORDER BY` and no `ROWS`, the answer is the current row, or its last equal.

- **Works when:** an exam prints such a query and asks for the output.
- **Fails when:** there is no `ORDER BY` in `OVER`. Then the frame is the whole part, but “last” has no meaning.
- **Example:** salaries 170, 160, 90: `last_value` gives 170, 160, 90.
:::

::::example{#ex-best view="row" level="easy" title="The best salary beside everybody" adds="first_value needs no word about the frame" depth="quick"}
In Sales Gita earns 170000, Chitra 160000, Farhan 90000. What does `first_value(salary) OVER (PARTITION BY dept_id ORDER BY salary DESC)` give for Farhan?

:::step{why="His frame begins with the first row of his part."}
That is Gita.
:::

:::answer
**170000.** Engineering has its own first row, with 250000.
:::

:::machine{#fig-ex-best spec="sql-07-lag-ex-best" depth="quick"}
:::
::::

::::example{#ex-turn view="row" level="medium" title="The lowest without last_value" adds="turning the order makes the last row the first" depth="quick"}
You want the name of the lowest paid person beside every row, and you do not want to write a frame. How?

:::step{why="In the turned order the lowest salary stands at the top, and the top is in every frame."}
`first_value(name) OVER (ORDER BY salary)`
:::

:::answer
**Turn the order and take the first.** With a second key, turn that one too, or a tie is decided the other way round.
:::

:::machine{#fig-ex-turn spec="sql-07-lag-ex-turn" depth="quick"}
:::
::::

::::example{#ex-nth view="row" level="gate" title="The second best beside each row" adds="nth_value is NULL until the frame has reached row n" depth="quick"}
`nth_value(name, 2) OVER (ORDER BY salary DESC)` over Gita, Chitra, Farhan, Hari, Isha. What stands beside Gita?

:::step{why="Her frame holds only herself, so there is no second row."}
`NULL`
:::

:::answer
**`NULL` for Gita, Chitra for the four others.** With the whole part as frame, Gita gets Chitra as well.
:::

:::machine{#fig-ex-nth spec="sql-07-lag-ex-nth" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-03-q05" view="row" title="last_value in every row" depth="quick"}
:::
:::practice{id="nx-sql-07-03-q06" view="row" title="The fourth value of the frame" depth="quick"}
:::
:::solve{id="nx-sql-07-03-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `lag` looks one row back, `lead` one row ahead. At the edge of the part stands `NULL`.
- Growth is (new − old) / old. Begin with `100.0 *`, and guard the old value with `NULLIF(old, 0)`.
- `lag` counts rows, not days. If days can be missing, compare the dates.
- `first_value` is right at once. `last_value` needs a frame that reaches to the end.
- `IGNORE NULLS` jumps over holes.
- To filter by any of these, put the window into an inner query.
:::
