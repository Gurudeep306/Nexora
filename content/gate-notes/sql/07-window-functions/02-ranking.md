---
id: ranking
subject: sql
chapter: window-functions
title: "Ranking: row_number, rank, dense_rank, ntile"
order: 2
prerequisites: [over-and-partition]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.22 (Window Functions), 4.2.8 and 7.5 (Sorting Rows)."
updated: "2026-12-29"
---

Two runners cross the line in the same moment. Both are second. Who gets the bronze medal: the next one, or nobody? At the Olympic Games the answer is nobody: after two silver medals there is no bronze.
Another club decides otherwise. **Both are right**, but the list must say which rule it follows.

You can already write a total beside every row. Now each row gets its **place**.

Scope: beyond the GATE syllabus. “The second highest salary” and “the best three of each group” are the two best known SQL interview questions, and both are solved here.

:::why{#why}
- **The problem:** A railway has seven fares. Beside each one should stand its place, from the dearest to the cheapest.
- **The obvious way:** Sort with `ORDER BY` and count the lines with a finger.
- **Where it hurts:** The place stands on the paper, not in the answer, so you cannot filter by it. And two fares are equal: your finger gives them different places without a reason.
- **The idea:** Let the window sort the rows and write the place beside each one. Three functions do it, and they differ only at a **tie**.
:::

:::terms{#terms}
- **Tie:** Two or more rows with the same value in the order.
- **Place, rank:** How far from the top a row stands.
- **Gap:** A place that nobody has, after a tie: 1, 2, 2, **4**.
- **Full order:** An order in which no tie is left, because its last key is unique.
- **Bucket:** One of several parts of nearly equal size, such as the best quarter.
:::

## Where the finger stops

Write the places by hand first. The trouble comes at the third line.

:::machine{#fig-hand spec="sql-07-rank-hand" depth="quick"}
:::

1. Sort from dear to cheap.
2. The place of a row is 1 more than the number of rows before it.
3. Equal rows have the same number of dearer rows, so they share a place.

The database sorts once and writes the places on the way. The order now stands **inside** the brackets of `OVER`:

:::sql{#sql-first db="railway" title="Each fare with its place"}
```sql
SELECT train_no, class, amount,
  rank() OVER (ORDER BY amount DESC) AS place
FROM fare
ORDER BY place, train_no;
```
:::

There are two orders here. The one in `OVER` decides who is first. The one at the end only says in which order the lines are printed.

:::world{#world}
- **An exam result:** Two students with 95 marks both have place 1, and the next one has place 3.
- **Pages of a list:** A shop numbers its products, and page 2 shows the numbers 21 to 40. Here no number may come twice.
- **The latest entry:** Each parcel has many scans. Number them from new to old, and keep number 1.
- **When not to use it:** For the one largest value of a table, `max` is shorter. For the first ten lines, `LIMIT 10` is enough.
:::

## Three ways at a tie

**Picture it:** a queue, a race and a price list. In the queue everybody has an own number. In the race equal times share a place, and the next place is lost. In the price list you count prices, not products.

:::machine{#fig-three spec="sql-07-rank-three" depth="quick"}
:::

**Rule:**

| Function | Counts | Lines 3, 4, 5 |
|---|---|---|
| `row_number()` | lines | 3, 4, 5 |
| `rank()` | rows before, plus 1 | 3, 3, 5 |
| `dense_rank()` | different values up to here | 3, 3, 4 |

All three need `ORDER BY` inside `OVER`, and their own brackets stay empty.

::::example{#ex-which level="easy" title="Which one does the question want?" depth="quick"}
“Print the third highest fare. If several trains have it, print all of them.”

:::step{why="Ask what is counted: lines, rows before, or different values?"}
“Third highest **fare**” counts prices. That is `dense_rank`.
:::

:::step{why="Check with the ties. All rows with this price must stay."}
2150 is 1, 1490 is 2, and 1180 is 3, twice.
:::

:::answer
`dense_rank()`, then keep 3: **the trains 29205 and 29206**. With `row_number` one of them would be lost.
:::
::::

**Spot it:** “place”, “position”, “second highest”, “top three”, “number the rows”.

:::trick{#trick-tally title="Write the values as a staircase" depth="quick"}
Write each different value once, with the number of its rows: 2150×1, 1490×1, 1180×2, 540×2. The dense rank is the step. The rank is 1 plus all rows on the steps before.

- **Works when:** you must give a rank for one value, or the largest rank.
- **Fails when:** `row_number` is asked at a tie. Then the question must name a second key, or there is no certain answer.
- **Example:** 540: step 4, and $1 + (1 + 1 + 2) = 5$.
:::

::::example{#ex-fixed view="row" level="easy" title="Numbers that never change" adds="a unique last key makes row_number certain" depth="quick"}
Trains 29101 and 29102 both cost 540. Which of them gets number 1 with `row_number() OVER (ORDER BY amount DESC)`?

:::step{why="The order does not say anything about two equal fares."}
Either one. It may be another one tomorrow.
:::

:::answer
**Nobody can know.** Add a unique key at the end: `ORDER BY amount DESC, train_no`. Now it is 29101 on every run.
:::

:::machine{#fig-ex-fixed spec="sql-07-rank-ex-fixed" depth="quick"}
:::
::::

::::example{#ex-null view="row" level="medium" title="The best paper is not marked yet" adds="NULL comes first in a falling order" depth="quick"}
In Algorithms the marks are 91, `NULL`, 90. Who has place 1 with `ORDER BY marks DESC`?

:::step{why="PostgreSQL and Oracle sort NULL as if it were the largest value. DESC turns the order round."}
`NULL`, 91, 90.
:::

:::answer
**The paper without marks.** Write `ORDER BY marks DESC NULLS LAST`, or filter with `IS NOT NULL`. In MySQL and SQL Server `NULL` counts as the smallest, so there it is last.
:::

:::machine{#fig-ex-null spec="sql-07-rank-ex-null" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="gate" title="RANK without a window" adds="a rank is a count of the rows that are better" depth="quick"}
An exam forbids window functions. How do you write the rank of each fare?

:::step{why="The place is 1 plus the number of rows that are dearer."}
`1 + (SELECT count(*) FROM fare g WHERE g.amount > f.amount)`
:::

:::step{why="For the dense rank, equal prices may be counted only once."}
`count(DISTINCT g.amount)` in place of `count(*)`.
:::

:::answer
**The same numbers as `rank()`.** But every row reads the whole table: with 100,000 rows that is up to 10,000,000,000 comparisons, where one sort was enough.
:::

:::machine{#fig-ex-count spec="sql-07-rank-ex-count" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-02-q01" view="row" title="The place after three equals" depth="quick"}
:::
:::practice{id="nx-sql-07-02-q02" view="row" title="The largest number of each function" depth="quick"}
:::
:::solve{id="nx-sql-07-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-02-s02" view="row" depth="quick"}
:::

## The best of each group

**Picture it:** a sports day with many races. Every race has its own winner. Nobody compares a runner with a swimmer.

- `PARTITION BY` makes the races, `ORDER BY` runs them.
- The number starts again at 1 in each part.
- Then you keep the ones. As with every window, the filter stands in the query around it.

:::machine{#fig-best spec="sql-07-rank-best" depth="quick"}
:::

**Rule:** number inside, filter outside. `rank() = 1` keeps **all** the best, `row_number() = 1` keeps **exactly one**, `dense_rank() <= n` keeps the rows with the n best values.

::::example{#ex-plan level="medium" title="From the question to the query" depth="quick"}
For each train, which passenger booked last?

:::step{why="“For each train” names the part."}
`PARTITION BY train_no`
:::

:::step{why="“Last” is an order. A larger pnr was given later, and it is unique."}
`ORDER BY pnr DESC`
:::

:::step{why="One passenger is wanted, and there can be no tie."}
`row_number()`, and outside `WHERE n = 1`.
:::

:::answer
One row for each train that has a booking. Check: `booking` holds 6 different trains, so **6 rows** must come out.
:::
::::

**Spot it:** “for each … the highest”, “the latest … of every …”, “top 3 per …”, “remove duplicates but keep one”.

:::trick{#trick-three title="Three words, three pieces" depth="quick"}
Look for “for each”, for the superlative, and for what happens at a tie. They give `PARTITION BY`, `ORDER BY` and the function.

- **Works when:** whole rows are wanted, with name, day and all.
- **Fails when:** only the value is asked: “the highest salary of each department”. Then `max` with `GROUP BY` is enough.
- **Example:** “for each class, the cheapest train, all of them”: `PARTITION BY class`, `ORDER BY amount`, `rank`.
:::

::::example{#ex-latest view="row" level="easy" title="The last booking of each passenger" adds="one row for each group, also when days are equal" depth="quick"}
Asha has bookings on the 15th, 16th and 20th. Which row stays with `row_number() OVER (PARTITION BY pid ORDER BY day DESC, pnr DESC) = 1`?

:::step{why="DESC puts the newest day at the top of her part."}
20, 16, 15 get 1, 2, 3.
:::

:::answer
**The one of the 20th.** PostgreSQL has a short form for this: `SELECT DISTINCT ON (pid) … ORDER BY pid, day DESC, pnr DESC`.
:::

:::machine{#fig-ex-latest spec="sql-07-rank-ex-latest" depth="quick"}
:::
::::

::::example{#ex-two view="row" level="medium" title="The two best salaries" adds="a tie at place 3 shows where each function would cut" depth="quick"}
Engineering pays 250000, 180000, 120000, 120000. Who is kept by `dense_rank() <= 2`, and who by `<= 3`?

:::step{why="The numbers are 1, 2, 3, 3."}
Up to 2: Anita and Bala. Up to 3: Dev and Esha as well.
:::

:::answer
**2 people, then 4.** `row_number() <= 3` would keep three, and leave out either Dev or Esha by chance.
:::

:::machine{#fig-ex-two spec="sql-07-rank-ex-two" depth="quick"}
:::
::::

::::example{#ex-one view="row" level="gate" title="One winner, or all of them?" adds="the choice of the function changes the number of rows" depth="quick"}
Four classes. In CC two trains cost the same, and that is the highest fare of CC. How many rows give `row_number() = 1` and `rank() = 1`?

:::step{why="row_number gives the 1 once in every part."}
As many rows as parts: 4.
:::

:::step{why="rank gives the 1 to every row that is equal to the best."}
CC gives two.
:::

:::answer
**4 and 5.**
:::

:::machine{#fig-ex-one spec="sql-07-rank-ex-one" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-02-q03" view="row" title="Two best sales of each shop" depth="quick"}
:::
:::practice{id="nx-sql-07-02-q04" view="row" title="Exactly one order for each customer" depth="quick"}
:::
:::solve{id="nx-sql-07-02-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-02-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-02-s05" view="row" depth="quick"}
:::

## Equal buckets, and shares

**Picture it:** a teacher has 10 pupils and 4 tables. The pupils sit down in the order of their marks: 3, 3, 2, 2. The first tables take those who are left over.

:::machine{#fig-ntile spec="sql-07-rank-ntile" depth="quick"}
:::

**Rule:** `ntile(k)` deals $n$ rows into $k$ buckets. Each gets $\lfloor n / k \rfloor$ rows, and the first $n \bmod k$ buckets get one more.

Two functions give a share between 0 and 1 in place of a bucket:

- `percent_rank()` is (rank − 1) ÷ (rows − 1): which part of the **others** stands before me?
- `cume_dist()` is (rows up to my last equal) ÷ (rows): which part of all is not beyond me?

::::example{#ex-quarter level="easy" title="The best quarter" depth="quick"}
Print the best paid quarter of the ten employees.

:::step{why="A quarter means four buckets, and the best must be in the first."}
`ntile(4) OVER (ORDER BY salary DESC, emp_id)`
:::

:::step{why="10 = 4 · 2 + 2, so two buckets get a third row."}
Sizes 3, 3, 2, 2.
:::

:::answer
Bucket 1: **Anita, Bala and Gita.** Three people, because a quarter of 10 is no whole number.
:::
::::

**Spot it:** “quartile”, “top 10 percent”, “divide into equal groups”, “better than what share of the others”.

:::trick{#trick-deal title="Divide, then give the rest from the front" depth="quick"}
Divide $n$ by $k$. The quotient is the size, the remainder is the number of buckets with one more, counted from bucket 1.

- **Works when:** the size of a bucket is asked, or the bucket of the row with number $i$.
- **Fails when:** the question says “the top 10 percent **of the money**”. `ntile` counts rows, not money.
- **Example:** 14 rows in 4 buckets: $14 = 4 \cdot 3 + 2$, so 4, 4, 3, 3.
:::

::::example{#ex-more-buckets view="row" level="easy" title="More buckets than rows" adds="with few rows the last buckets stay empty" depth="quick"}
`ntile(4)` over 3 rows. Which numbers are written?

:::step{why="3 = 4 · 0 + 3: every bucket gets 0, and the first three get one more."}
1, 2, 3.
:::

:::answer
**1, 2 and 3.** No row has the 4. So do not call bucket 4 “the lowest quarter” before you know that there are enough rows.
:::
::::

::::example{#ex-split view="row" level="medium" title="Equal pay in two halves" adds="ntile cuts between equal rows" depth="quick"}
Bala 180000, Chitra 160000, Dev 120000, Esha 120000, Farhan 90000, Hari 80000. The upper half gets a prize. Is `ntile(2)` fair?

:::step{why="Six rows make 3 and 3, and the cut falls after Dev."}
Dev is in half 1, Esha in half 2.
:::

:::answer
**No.** They earn the same. Use `rank() <= 3`: both have place 3, and both get the prize.
:::

:::machine{#fig-ex-split spec="sql-07-rank-ex-split" depth="quick"}
:::
::::

::::example{#ex-percent view="row" level="gate" title="Dearer than which share?" adds="percent_rank leaves the row itself out, cume_dist counts it" depth="quick"}
The fares 540, 540, 1180, 1180, 1490, 2150 are sorted upwards. What are `percent_rank` and `cume_dist` of 1180?

:::step{why="Its rank is 3. There are 5 other rows."}
$(3 - 1) / 5 = 0.4$
:::

:::step{why="Up to the last 1180 there are 4 rows of 6."}
$4 / 6 \approx 0.67$
:::

:::answer
**0.4 and 0.67.** Only `percent_rank` begins at 0. `cume_dist` is never 0, because a row always counts itself.
:::

:::machine{#fig-ex-percent spec="sql-07-rank-ex-percent" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-02-q05" view="row" title="Fourteen rows in four buckets" depth="quick"}
:::
:::practice{id="nx-sql-07-02-q06" view="row" title="Five runners" depth="quick"}
:::
:::solve{id="nx-sql-07-02-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `row_number` counts lines, `rank` counts the rows before, `dense_rank` counts different values. They differ only at a tie.
- “Second highest value”: `dense_rank`. “One row for each”: `row_number`. “All the best”: `rank`.
- Number inside, filter outside.
- Give `row_number` a unique last key, or its answer may change.
- With `DESC`, PostgreSQL puts `NULL` first. Write `NULLS LAST`.
- `ntile(k)`: the first $n \bmod k$ buckets get one row more, and equal rows may be cut apart.
:::
