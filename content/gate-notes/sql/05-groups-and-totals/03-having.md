---
id: having
subject: sql
chapter: groups-and-totals
title: "HAVING against WHERE"
order: 3
prerequisites: [group-by]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, section 7.2.3 (The GROUP BY and HAVING Clauses) and the SELECT reference page."
updated: "2026-12-28"
---

The railway wants to know which ways to pay bring in the large amounts: **show only those where a payment is above ₹1000 on average.**

You can already make one row for each way to pay: Card 1290, Cash 425, UPI 683.75. Now two of the three rows must go. `WHERE` is the word for that, so you try it:

:::sql{#sql-refused db="railway" title="The first try" expect="error"}
```sql
SELECT method, avg(amount)
FROM payment
WHERE avg(amount) > 1000
GROUP BY method;
```
:::

Scope: **GATE 2027**. “WHERE or HAVING?” is asked in nearly every SQL interview.

:::why{#why}
- **The problem:** A test about a whole group: keep Card, because its average is above 1000.
- **The obvious way:** Write it into `WHERE`.
- **Where it hurts:** `WHERE` looks at one payment at a time, before any group exists. At that moment there is no average to compare.
- **The idea:** A second filter that runs **after** the groups are made. It is called **HAVING**.
:::

:::terms{#terms}
- **Group:** All rows with the same value in the column after `GROUP BY`. That value is the **key**.
- **Aggregate:** One value made from the rows of a group: `count`, `sum`, `avg`, `min`, `max`.
- **WHERE:** A test on one row, before the groups.
- **HAVING:** A test on one group, after them.
:::

## The answer is a table too

How would you help yourself without a new word? The grouped answer is a table with a column `average`. Put a second query around it, and there `WHERE` works.

:::machine{#fig-outer spec="sql-05-outer" depth="quick"}
:::

- Both queries do the same work in the same order.
- `HAVING` only saves you the outer query.
- So keep this sentence: **HAVING is a WHERE on the finished groups.**

:::world{#world}
- **A shop:** Products sold more than 100 times this month.
- **A bank:** Accounts with more than 20 transfers in one hour, to look at by hand.
- **Clean data:** Phone numbers that belong to more than one customer.
- **When not to use it:** When one row alone can answer the question. `WHERE` does it earlier, with less to group.
:::

## A test on the whole group

**Picture it:** the groups are closed envelopes, and each has its total written on the front. You read the front and keep the envelope, or you throw it away with everything inside. You never take out a single slip.

:::machine{#fig-weigh spec="sql-05-weigh" depth="quick"}
:::

**Rule:** `HAVING` keeps the groups for which its condition is true. It may use the key and any aggregate, also one that is not in `SELECT`.

::::example{#ex-trains level="easy" title="Trains with at least two confirmed seats" depth="quick"}
Print the trains that have at least two confirmed bookings.

:::step{why="Each train: the key."}
`GROUP BY train_no`
:::

:::step{why="Confirmed: one booking can answer this."}
`WHERE status = 'CNF'`
:::

:::step{why="At least two: no single booking knows how many others there are. Only the group does."}
`HAVING count(*) >= 2`
:::

:::answer
**29101, 29205 and 29417.** They have 3, 2 and 2. The other three have one each.
:::
::::

**Spot it:** “more than five students”, “at least two”, “on average above”, “in total over”.

:::trick{#trick-one-row title="Can one row answer it?" depth="quick"}
Read the condition and imagine a single row in your hand. If you can say yes or no, it is `WHERE`. If you need the others too, it is `HAVING`.

- **Works when:** the condition stands alone. Split it at “and” first.
- **Fails when:** the row is compared with an average of all rows. That is `WHERE` with a subquery.
- **Example:** “salary above 50000”: one row, `WHERE`. “Average above 50000”: `HAVING`.
:::

:::trick{#trick-distinct title="Say aloud what one row is" depth="quick"}
Before you write `count(*)`, say what a row of the group is: a booking, an offer, a payment. If the question counts something else, write `count(DISTINCT …)`.

- **Works when:** the question counts people or things that can stand there twice.
- **Fails when:** you sum money. Equal amounts are not copies.
- **Example:** “more than five students were offered jobs”: a row is an offer, so `count(DISTINCT srollno) > 5`.
:::

::::example{#ex-twice view="row" level="easy" title="Find the repeated names" adds="HAVING count(*) > 1 finds duplicates" depth="quick"}
Which passenger names occur more than once?

:::step{why="Equal names fall into one group. A repeated name has a group of two or more."}
`GROUP BY name HAVING count(*) > 1`
:::

:::answer
**Ravi Kumar, 2.** Remember these two lines: “find the duplicates” is an interview classic.
:::

:::machine{#fig-ex-twice spec="sql-05-ex-twice" depth="quick"}
:::
::::

::::example{#ex-people view="row" level="medium" title="More than five people" adds="a row of the group is a booking, not a person" depth="quick"}
On which days do **more than five passengers** have a booking?

:::step{why="On the 16th there are six bookings, but Divya has two of them."}
`count(*)` is 6, `count(DISTINCT pid)` is 5.
:::

:::answer
**On no day.** With `count(*)` the 16th would be listed, and nobody would notice.
:::

:::machine{#fig-ex-people spec="sql-05-ex-people" depth="quick"}
:::
::::

::::example{#ex-every view="row" level="gate" title="Every train from Delhi" adds="“all” becomes a count of different values" depth="quick"}
Which passengers have booked **every** train that starts in Delhi? There are three.

:::step{why="Keep only bookings of these trains. Then “every” means: three different ones."}
`HAVING count(DISTINCT b.train_no) = 3`
:::

:::step{why="Do not type the 3. Tomorrow there may be four such trains."}
`= (SELECT count(*) FROM train WHERE from_code = 'NDLS')`
:::

:::answer
**Passengers 1 and 5.** In relational algebra this question is a division.
:::

:::machine{#fig-ex-every spec="sql-05-ex-every" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-63-b" view="row" title="Degrees with more than five offers" tests="trick-distinct,ex-people,fig-weigh" depth="quick"}
:::
:::practice{id="nx-sql-05-03-q01" view="row" title="Two tests on each group" depth="quick"}
:::
:::practice{id="nx-sql-05-03-q02" view="row" title="On at least three days" depth="quick"}
:::
:::solve{id="nx-sql-05-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-03-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-03-s03" view="row" depth="quick"}
:::

## Before the groups, or after?

**Picture it:** a teacher wants the average of the class. First case: absent students are left out, then the average is taken. Second case: the average is taken of all, then low classes are left out. The first changes every average. The second changes none.

:::machine{#fig-order spec="sql-05-order" depth="quick"}
:::

**Rule:** the order of work is `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`. What `WHERE` removes is in **no** count and no average. What `HAVING` removes was in the average of its own group only.

:::machine{#fig-place spec="sql-05-place" depth="quick"}
:::

::::example{#ex-words level="medium" title="Read a query in words" depth="quick"}
`SELECT city, avg(price) FROM hotel WHERE stars = 5 GROUP BY city HAVING avg(price) > 9000`. What does it list?

:::step{why="WHERE says which rows the averages are made of."}
Only hotels with five stars are left.
:::

:::step{why="HAVING tests exactly this average, not that of all hotels in the city."}
The average of the five-star hotels.
:::

:::answer
**Cities where the five-star hotels cost more than 9000 on average**, with this average. A city with cheap five-star hotels is missing, however dear its others are.
:::
::::

**Spot it:** four options in words that differ only in **whose** average is compared with **whose**.

:::trick{#trick-brackets title="Every pair of brackets has its own WHERE" depth="quick"}
For each `avg` ask two things. Which `FROM` does it belong to? Which `WHERE` stands beside that `FROM`? Say the group aloud, then match the option.

- **Works when:** the inner query names nothing from outside.
- **Fails when:** it does, as in `WHERE e2.dept = e1.dept`. Then it runs anew for each outer row.
- **Example:** outside `WHERE sex = 'M'`, inside no `WHERE`: men are compared with everybody.
:::

::::example{#ex-either view="row" level="easy" title="A condition that fits in both places" adds="a test on the key may stand in WHERE or HAVING" depth="quick"}
“All ways to pay except cash.” `WHERE method <> 'Cash'` or `HAVING method <> 'Cash'`?

:::step{why="All rows of one group have the same method. The test takes the group whole, before or after."}
The same rows come out.
:::

:::answer
**Both are right; write `WHERE`.** Rows that go early need not be sorted into groups.
:::

:::machine{#fig-ex-either spec="sql-05-ex-either" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="medium" title="Swap the two conditions" adds="a test on another column changes its meaning when it moves" depth="quick"}
Compare `WHERE amount > 1000` with `HAVING min(amount) > 1000`. Is the second only a slower way to write the first?

:::step{why="WHERE takes single payments away and keeps the rest of the group."}
Card keeps 2150 and 1180. UPI keeps three payments.
:::

:::step{why="HAVING asks whether even the smallest payment passes."}
Each way to pay has a payment below 1000.
:::

:::answer
**No.** The first lists Card and UPI, the second nothing.
:::
::::

::::example{#ex-inner view="row" level="gate" title="Does WHERE reach into the brackets?" adds="the inner average keeps the rows the outer query has lost" depth="quick"}
The outer query leaves the refund out with `WHERE amount > 0`. The brackets hold `SELECT avg(amount) FROM payment`. Does this average contain the refund?

:::step{why="The brackets have their own FROM, and no WHERE of their own."}
Yes: $10190 / 13 = 783.85$. Without the refund it would be $10500 / 12 = 875$.
:::

:::answer
**Yes, and it matters.** UPI has 825.71, so it is listed against 783.85, but not against 875.
:::

:::machine{#fig-ex-inner spec="sql-05-ex-inner" depth="quick"}
:::
::::

:::pyq{id="cse-2004-cs-53" view="row" title="Men against the whole company" tests="trick-brackets,ex-inner,ex-words" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-31" view="row" title="Women above which average?" tests="trick-brackets,ex-inner" depth="quick"}
:::
:::practice{id="nx-sql-05-03-q03" view="row" title="Filter, average, filter" depth="quick"}
:::
:::practice{id="nx-sql-05-03-q04" view="row" title="Food shops, in words" depth="quick"}
:::
:::practice{id="nx-sql-05-03-q05" view="row" title="Which conditions may move?" depth="quick"}
:::
:::solve{id="nx-sql-05-03-s04" view="row" depth="quick"}
:::

## What may stand where

**Picture it:** you ask for the total of all tickets, without sorting them. There is still one pile: everything. So you can still say “tell me the total, but only if there are more than ten”.

:::machine{#fig-alone spec="sql-05-alone" depth="quick"}
:::

**Rule:** four sentences cover it.

- `HAVING` works **without** `GROUP BY`: the whole table is one group.
- A column of the key **need not** be selected.
- A selected column **must** be in the key or inside an aggregate. The same holds for `HAVING`.
- An aggregate **cannot** stand in the `WHERE` of the same query.

::::example{#ex-judge level="medium" title="Allowed or not?" depth="quick"}
Judge these three on `emp(name, dept, pay)`:

1. `SELECT max(pay) FROM emp GROUP BY dept`
2. `SELECT dept FROM emp HAVING count(*) > 5`
3. `SELECT dept FROM emp GROUP BY dept HAVING pay > 100`

:::step{why="The key is dept. It is not shown, and nobody says it must be."}
Query 1 is allowed.
:::

:::step{why="No key is written, so all employees are one group. Which dept should be printed?"}
Query 2 is refused.
:::

:::step{why="A group has many values of pay. HAVING needs one."}
Query 3 is refused. `max(pay) > 100` would work.
:::

:::answer
**Only the first.**
:::
::::

**Spot it:** statements P, Q, R, S with “must”, “only if” and “need not”.

:::trick{#trick-counter title="Break “must” with one short query" depth="quick"}
A sentence with “must” or “only if” is false as soon as one legal query does without it. Try the shortest one you know.

- **Works when:** the question asks about standard SQL.
- **Fails when:** an official key says otherwise. The key of GATE 2012 does; its solution tells you more.
- **Example:** “HAVING only with GROUP BY”: `SELECT count(*) FROM emp HAVING count(*) > 5` runs, so it is false.
:::

::::example{#ex-hidden view="row" level="easy" title="Numbers without names" adds="the key is used, but not selected" depth="quick"}
Run `SELECT count(*) … GROUP BY train_no HAVING count(*) > 1` on the confirmed bookings.

:::step{why="The groups are made by the train. SELECT only leaves the number of the train out."}
Rows 3, 2 and 2.
:::

:::answer
**Allowed.** It is hard to read, but not wrong. Equal rows stay, because nobody wrote `DISTINCT`.
:::

:::machine{#fig-ex-hidden spec="sql-05-ex-hidden" depth="quick"}
:::
::::

::::example{#ex-none view="row" level="medium" title="A total that is not printed" adds="HAVING can remove the only group" depth="quick"}
How many rows does `SELECT count(*) FROM payment HAVING count(*) > 20` give? There are 13 payments.

:::step{why="One group is made, and its test fails."}
It is thrown away like any other group.
:::

:::answer
**No row.** Without `HAVING`, a total always gives exactly one.
:::

:::machine{#fig-ex-none spec="sql-05-ex-none" depth="quick"}
:::
::::

::::example{#ex-alias view="row" level="gate" title="A name from SELECT in HAVING" adds="SELECT runs after HAVING, so its names do not exist yet" depth="quick"}
`SELECT method, sum(amount) AS total FROM payment GROUP BY method HAVING total > 1000`. Does it run?

:::step{why="HAVING is asked before SELECT gives the name total."}
PostgreSQL says: column "total" does not exist.
:::

:::answer
**Not in PostgreSQL, nor in standard SQL.** MySQL and SQLite accept it. Write `HAVING sum(amount) > 1000`; that runs everywhere.
:::
::::

:::pyq{id="cse-2012-cs-15" view="row" title="HAVING: four statements, and a disputed key" tests="fig-alone,trick-counter,ex-hidden" depth="quick"}
:::

:::practice{id="nx-sql-05-03-q06" view="row" title="Which of them run?" depth="quick"}
:::

Two where the two filters and a subquery meet:

:::solve{id="nx-sql-05-03-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-03-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `WHERE` tests rows before the groups, `HAVING` tests groups after them.
- Can one row answer the condition? `WHERE`. Do you need the others? `HAVING`.
- What `WHERE` removes is in no total. `HAVING` changes no total.
- Each pair of brackets has its own `FROM` and its own `WHERE`.
- “More than five students”: `count(DISTINCT …)` when a student can stand there twice.
- `HAVING` works without `GROUP BY`; the key need not be selected.
- Duplicates: `GROUP BY x HAVING count(*) > 1`.
:::
