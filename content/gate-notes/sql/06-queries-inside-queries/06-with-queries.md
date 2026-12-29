---
id: with-queries
subject: sql
chapter: queries-inside-queries
title: "WITH: a query in steps"
order: 6
prerequisites: [set-operations]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.2.1.5 (LATERAL Subqueries), 7.8 (WITH Queries), and the page CREATE VIEW."
updated: "2026-12-29"
---

Which trains bring in more money than the average train? One sentence, but three questions: how much does each train bring in? What is the average of these sums? Which sums are higher?

You can put one into the other: a subquery in a subquery. It runs, but you must read it from the middle to the outside. And the sums are needed twice, so the same ten lines stand there twice.

On paper you would write the sums down first, and then go on with your own notes.

:::why{#why}
- **The problem:** A question needs the answer of an answer of an answer.
- **The obvious way:** Brackets in brackets.
- **Where it hurts:** The first step stands in the deepest place. What is used twice must be written twice, and one day only one of them is corrected.
- **The idea:** Give each step a **name**, and write the steps from top to bottom: `WITH`.
:::

:::terms{#terms}
- **WITH:** Names for the answers of queries, valid inside one statement.
- **CTE:** Common table expression: one named part of a `WITH`.
- **View:** A query that is stored under a name. Every later statement can use it.
- **Materialized view:** A view whose rows **are** stored. It must be refreshed.
- **LATERAL:** A subquery in `FROM` that may use the tables on its left.
:::

## A slip of paper for each question

:::machine{#fig-notes spec="sql-06-notes" depth="quick"}
:::

- Each slip answers one small question.
- The second slip needs only the first, not the payments.
- You can check every slip before you go on.

## By hand, one name at a time

1. Take the first name after `WITH`. Work out its query and write the table down, with its column names.
2. Take the next name. It may read the tables that you have already written.
3. Go on until the last `SELECT`. It reads your tables as if they were ordinary ones.
4. Do not go back to the first tables unless their name stands there.

Run it and open **How it runs**. Then change the last `FROM` to `FROM middle` and `SELECT *`, to look at one step alone.

:::sql{#sql-steps db="railway" title="Trains above the average income" guess="How many of the six trains?"}
```sql
WITH income AS (
  SELECT b.train_no,
         sum(y.amount) AS total
  FROM booking b
  JOIN payment y ON y.pnr = b.pnr
  GROUP BY b.train_no
), middle AS (
  SELECT avg(total) AS mean
  FROM income
)

SELECT i.train_no, i.total
FROM income i, middle m
WHERE i.total > m.mean;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A recipe. First the dough, then the filling, then the pie. Each bowl has a label, and a later step says “take the dough”, not how dough is made.
:::

:::world{#world}
- **Reports:** Sales for each month, then the change from month to month: two named steps.
- **Finding a mistake:** Print one step alone, and look whether it is right.
- **Rights:** A view shows a clerk the names, but not the salaries.
- **When not to use it:** For one small subquery. A name for everything makes a query longer, not clearer.
:::

## Name each step

**Picture it:** a line of people. Each one takes the sheet of the person before, works on it, and hands on a new sheet.

:::machine{#fig-chain spec="sql-06-chain" depth="quick"}
:::

**Rule:** `WITH a AS (…), b AS (…) SELECT …`

- `WITH` stands once, a comma stands between the parts, and none before the last `SELECT`.
- A part may read the parts **before** it.
- A name can be used as often as you like. At the end of the statement all names are gone.
- Columns get new names in brackets: `WITH income(train_no, total) AS (…)`.

::::example{#ex-walk level="medium" title="Two small tables" depth="quick"}
`sale(shop, amount)` holds (P, 10), (P, 20), (Q, 40), (R, 20). `t` is the sum for each shop, `m` the average of these sums. Which shops are at `m` or above?

:::step{why="First t: one row for each shop."}
P 30, Q 40, R 20.
:::

:::step{why="Then m. It reads t, so it divides by 3."}
90 / 3 = 30. The average of the four sales would be 22.5.
:::

:::answer
**P and Q.**
:::
::::

**Spot it:** the word `WITH`, or a question with “… of the average of the total of …”.

:::trick{#trick-of title="Read the “of” from the back" depth="quick"}
“The **average** of the **totals** of each train”: the last “of” is the first step. Each “of” is one named table.

- **Works when:** each step reads only the one before.
- **Fails when:** you divide by the rows of the first table. The average belongs to the rows of the step before.
- **Example:** Totals 20, 40, 30, 10: 100 / 4 = 25, even if they came from seven rows.
:::

::::example{#ex-nested view="row" level="easy" title="The same without WITH" adds="WITH changes the order of reading, not the answer" depth="quick"}
Write the average income of a train with a subquery in `FROM`, and with `WITH`. What differs?

:::step{why="In FROM, the name stands after the bracket."}
You read the inside first and learn its name last.
:::

:::answer
**Only the order of writing.** Both give 1698.
:::

:::machine{#fig-ex-nested spec="sql-06-ex-nested" depth="quick"}
:::
::::

::::example{#ex-twice-used view="row" level="medium" title="The best train" adds="one name is read twice" depth="quick"}
Which train brings in the most? The totals are needed to find the maximum, and again to print the train.

:::step{why="max(total) reads income."}
The maximum is 3640.
:::

:::step{why="The outer query reads income too."}
Only one total is 3640.
:::

:::answer
**Train 29417.** With brackets only, the sums would stand in the query twice.
:::

:::machine{#fig-ex-twice-used spec="sql-06-ex-twice-used" depth="quick"}
:::
::::

::::example{#ex-average view="row" level="gate" title="Average of what?" adds="which table the average reads" depth="quick"}
The 13 payments add up to 10190. One query compares with `avg(total)` over `income`, the other with `avg(amount)` over `payment`. Do they print the same trains?

:::step{why="The sum is the same, the number of rows is not."}
10190 / 6 is about 1698, 10190 / 13 about 784.
:::

:::answer
**No.** Train 29206 with 1180 is above the second average, but not above the first.
:::

:::machine{#fig-ex-average spec="sql-06-ex-average" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-52" view="row" title="Districts above the average" tests="fig-chain,ex-average" depth="quick"}
:::
:::practice{id="nx-sql-06-06-q01" view="row" title="Shops at the average or above" depth="quick"}
:::
:::practice{id="nx-sql-06-06-q02" view="row" title="How long does a name live?" depth="quick"}
:::
:::solve{id="nx-sql-06-06-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-06-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-06-s03" view="row" depth="quick"}
:::

## Views as saved steps

**Picture it:** a window in a wall. The window holds no room. Look through it tomorrow, and you see the room as it is tomorrow.

:::machine{#fig-view spec="sql-06-view" depth="quick"}
:::

**Rule:** `CREATE VIEW name AS query` stores the **query**. Wherever the name stands, the database puts the query in its place, and works it out from the tables as they are now.

A **materialized** view stores the rows. It is fast to read, but old until `REFRESH MATERIALIZED VIEW`.

::::example{#ex-view-walk level="medium" title="When is it worked out?" depth="quick"}
`t(a)` holds 1, 5, 9. `CREATE VIEW big AS SELECT a FROM t WHERE a > 4`. Then 5 is deleted and 7 is put in. What does `SELECT * FROM big` print?

:::step{why="The view kept no rows, only the query."}
Now `t` holds 1, 9, 7.
:::

:::step{why="The query runs at this moment."}
Above 4: 9 and 7.
:::

:::answer
**9 and 7.** A materialized view would still print 5 and 9.
:::
::::

**Spot it:** `CREATE VIEW`, “define a view”, “using only the view …”, “break the query into steps”.

:::trick{#trick-replace title="Put the brackets back" depth="quick"}
Replace the name of the view by its query in brackets. Then the whole question is one query on tables you know.

- **Works when:** the view is an ordinary one. It means the same as its query.
- **Fails when:** it is materialized and the tables have changed since. Then it shows old rows.
- **Example:** `min(balance)` over V: first the sum for each day, then the smallest sum.
:::

::::example{#ex-live view="row" level="easy" title="A view is not a copy" adds="the view follows its table" depth="quick"}
`cheap` is a view of the fares below 600. `copy` is a table filled from it once. The fare of 29102 goes up to 640. What do the two show?

:::step{why="The view runs its query again."}
640 is not below 600, so 29102 is gone.
:::

:::answer
**The view has two rows, the copy still three.**
:::

:::machine{#fig-ex-live spec="sql-06-ex-live" depth="quick"}
:::
::::

::::example{#ex-through view="row" level="medium" title="Changing a table through a view" adds="which views can be written to" depth="quick"}
`UPDATE cheap SET amount = amount + 100`. And `UPDATE income SET total = 0`. Which one works?

:::step{why="One row of cheap is one row of fare."}
The change goes to `fare`. 640 is no longer below 600, so two rows leave the view.
:::

:::step{why="One row of income is a sum of many payments."}
The database cannot know which of them to change.
:::

:::answer
**Only the first.** A view over one table without groups, `DISTINCT` or sums can be written to. `WITH CHECK OPTION` would forbid rows to leave it.
:::

:::machine{#fig-ex-through spec="sql-06-ex-through" depth="quick"}
:::
::::

::::example{#ex-lowest view="row" level="gate" title="The lowest balance" adds="a running sum, then its minimum" depth="quick"}
`ledger(acct, day, amount)` holds what is paid in and out. Find the lowest balance that each account ever had.

:::step{why="A balance is the sum of everything up to this day."}
Join `ledger` with itself on the same account and `u.day <= t.day`, then add up for each day.
:::

:::step{why="Now the question is easy."}
`min(total)` for each account.
:::

:::answer
**A: 50, B: 100.** `min(amount)` would give −350: the largest payment out.
:::

:::machine{#fig-ex-lowest spec="sql-06-ex-lowest" depth="quick"}
:::
::::

:::pyq{id="cse-2000-b-22-b" view="row" title="The minimum balance, in two steps" tests="ex-lowest,fig-view" depth="quick"}
:::
:::practice{id="nx-sql-06-06-q03" view="row" title="A view after changes" depth="quick"}
:::
:::practice{id="nx-sql-06-06-q04" view="row" title="The smallest of the sums" depth="quick"}
:::
:::solve{id="nx-sql-06-06-s04" view="row" depth="quick"}
:::

## LATERAL: a subquery that may look left

**Picture it:** a post office counter. For each person in the line the clerk goes to the shelf and brings the last two parcels of **this** person. Then comes the next one.

:::machine{#fig-lateral spec="sql-06-lateral" depth="quick"}
:::

**Rule:** a subquery in `FROM` cannot see the other tables of the same `FROM`. With `LATERAL` in front it may use every table on its **left**, and is worked out once for each of their rows.

It may give many rows and many columns, unlike a subquery in `SELECT`. `CROSS JOIN LATERAL` drops a row that gets nothing back, `LEFT JOIN LATERAL (…) ON true` keeps it.

::::example{#ex-lateral-walk level="medium" title="Two for each" depth="quick"}
`g(k)` holds a, b, c. `v(k, n)` holds (a, 5), (a, 9), (a, 7), (b, 4). What does `g CROSS JOIN LATERAL (SELECT n FROM v WHERE v.k = g.k ORDER BY n DESC LIMIT 2) t` give?

:::step{why="Take a: its rows, sorted, and only the first two."}
(a, 9) and (a, 7).
:::

:::step{why="LIMIT starts again for the next row."}
(b, 4). For c nothing comes back.
:::

:::answer
**3 rows.** With `LEFT JOIN … ON true` there would be a fourth: (c, `NULL`).
:::
::::

**Spot it:** “the last three … of **each**”, “the best two in **every** group”, with more than one column wanted.

:::trick{#trick-limit title="Add up min(n, size)" depth="quick"}
For “the best n of each group”, each group gives n rows, or all it has when it is smaller. Add these up.

- **Works when:** `LIMIT` stands inside a `LATERAL` query with its own condition.
- **Fails when:** the join is a `LEFT JOIN`. Then an empty group still gives one row, with `NULL`.
- **Example:** Bookings 3, 2, 2, 1, 3, 1, 1, 0 and n = 2: 11 rows.
:::

::::example{#ex-cheapest view="row" level="easy" title="The cheapest class of each train" adds="two columns from the best row" depth="quick"}
Print each train with its cheapest class **and** the amount. Why is a subquery in `SELECT` not enough?

:::step{why="A subquery in SELECT gives one value."}
You would need two: one for the class, one for the amount.
:::

:::answer
**`LATERAL` with `ORDER BY amount LIMIT 1`** brings the whole row. For 29417 it is 3A with 1490.
:::

:::machine{#fig-ex-cheapest spec="sql-06-ex-cheapest" depth="quick"}
:::
::::

::::example{#ex-left view="row" level="medium" title="Also those with nothing" adds="LEFT JOIN LATERAL and ON true" depth="quick"}
Print every passenger with the last booking. Passenger 8, Zoya, has none.

:::step{why="CROSS JOIN needs a partner, and an empty table has none."}
7 rows, without Zoya.
:::

:::answer
**`LEFT JOIN LATERAL (…) ON true`: 8 rows.** Beside Zoya stands `NULL`.
:::

:::machine{#fig-ex-left spec="sql-06-ex-left" depth="quick"}
:::
::::

::::example{#ex-limit view="row" level="gate" title="The condition outside" adds="LIMIT cuts before the join" depth="quick"}
Somebody takes `LATERAL` away and moves `pid = p.pid` behind the bracket, into `ON`. `LIMIT 2` stays inside. How many rows are left of 11?

:::step{why="The inner query now runs once, for all bookings together."}
The two latest of all are 4110 and 4103.
:::

:::step{why="Only then comes the join."}
Each of them finds its passenger.
:::

:::answer
**2.** What must be cut for each passenger needs its condition **inside**, before `LIMIT`.
:::

:::machine{#fig-ex-limit spec="sql-06-ex-limit" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-06-q05" view="row" title="Three of each department" depth="quick"}
:::
:::practice{id="nx-sql-06-06-q06" view="row" title="Which FROM is right?" depth="quick"}
:::
:::solve{id="nx-sql-06-06-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-06-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `WITH name AS (…)` gives a step a name. Read and write from top to bottom.
- A later part reads the earlier ones. After the statement the names are gone.
- An average is taken over the rows of the table that it reads. Look at its `FROM`.
- A view stores a query, not rows. It always shows the tables as they are now.
- A view with groups or sums cannot be written to.
- `LATERAL` runs a subquery for each row on its left: the best n of each group.
- `LIMIT` cuts where it stands. Put the condition inside, before it.
:::
