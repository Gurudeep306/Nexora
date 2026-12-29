---
id: sort-and-limit
subject: sql
chapter: choosing-rows
title: "ORDER BY, LIMIT and pages"
order: 4
prerequisites: [how-a-query-runs]
pyq_topics: [db/sql]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.5, 7.6 and 9.25.5 (Row-wise Comparison), and SELECT (LIMIT Clause); MySQL 8.4 manual, section 5.3.4.4."
updated: "2026-12-28"
---

A report shows “the three largest payments”. On Monday it lists payment 2, on Tuesday payment 5.
**Nobody has changed a row, and nobody has changed the query.**

Three payments of 1180 compete for one last place, and the query does not say who wins. This lesson is about orders that you can rely on.

Scope: **GATE 2027**. The second highest value is the most asked SQL question in interviews.

:::why{#why}
- **The problem:** People want the best three, the newest ten, the next page.
- **The obvious way:** Take the first rows of the answer.
- **Where it hurts:** A table has no order. “The first rows” are whatever the machine happens to read first.
- **The idea:** Say the order, all of it, and then cut. `ORDER BY` first, `LIMIT` after it.
:::

:::terms{#terms}
- **Sort key:** A column, or a calculation, that decides the order.
- **DESC:** Downwards, the largest first. `ASC`, upwards, is what you get without a word.
- **Tie:** Two rows that are equal in all sort keys.
- **LIMIT n:** Keeps the first n rows.
- **OFFSET n:** Passes over n rows before that.
- **Keyset:** Paging by the last row seen, not by counting.
:::

## A pile of tickets, sorted by hand

Seven tickets lie on the table. The boss wants them by class, and inside a class by price.

1. Make one pile for each class: 2A, 3A, CC, SL.
2. Sort inside each pile by price.
3. Put the piles on top of each other, in the order of the classes.

A ticket never leaves its pile in step 2. That is all there is to a second key.

:::sql{#sql-first db="railway" title="By class, then by price"}
```sql
SELECT train_no, class, amount
FROM fare
ORDER BY class, amount;
```
:::

:::world{#world}
- **A league table:** Points, then goal difference, then goals. Three keys, and the next one speaks only at a tie.
- **A feed on your phone:** Newest first, twenty at a time. Scrolling asks for the rows behind the last one you saw.
- **Search results in a shop:** Page 500 is slow in many shops. Now you know what `OFFSET` does there.
- **Bank statements:** Two bookings in the same second need a second key, or they change places each time you look.
:::

## Sort by two keys

**Picture it:** a phone book. Family names first. Only where the family name is equal, somebody looks at the first name.

:::machine{#fig-sort spec="sql-02-sort" depth="quick"}
:::

**Rule:** the first key decides. The second key only breaks ties of the first, and so on. `DESC` belongs to the one key before it. Without `ORDER BY`, no order is promised.

::::example{#ex-first level="easy" title="Who stands third?" depth="quick"}
(3A, 1490), (2A, 2150), (3A, 1180), sorted by `class, amount DESC`.

:::step{why="First key: class, upwards."}
2A comes first, then the two of 3A.
:::

:::step{why="Second key, only inside 3A: the larger amount first."}
1490, then 1180.
:::

:::answer
Third is **(3A, 1180)**.
:::
::::

**Spot it:** “sorted by … and then by …”, “newest first”, “alphabetically”.

:::trick{#trick-frames title="Draw frames round the ties" depth="quick"}
Sort by the first key only. Draw a frame round each group of equal rows. The second key may move rows only inside a frame.

- **Works when:** you sort by hand, with any number of keys: make smaller frames for each key.
- **Fails when:** the first key has no equal values, such as a primary key. Then the second key does nothing.
- **Example:** `ORDER BY pnr, day`: `day` is useless, because `pnr` never repeats.
:::

::::example{#ex-desc view="row" level="easy" title="One DESC or two?" adds="DESC does not carry over" depth="quick"}
Does `ORDER BY class, amount DESC` turn both keys round?

:::step{why="A comma ends a key. DESC stands behind the second one only."}
`class` goes up, `amount` goes down.
:::

:::answer
**No.** For both, write `class DESC, amount DESC`.
:::

:::machine{#fig-ex-desc spec="sql-02-ex-desc" depth="quick"}
:::
::::

::::example{#ex-nulls view="row" level="medium" title="NULL first or last?" adds="where missing values stand" depth="quick"}
Sort the trains by `return_no`. Two of them have `NULL`. Where do these stand?

:::step{why="PostgreSQL sorts NULL as if it were larger than everything."}
Upwards they are last, with `DESC` first.
:::

:::answer
**At the end.** `NULLS FIRST` or `NULLS LAST` says it yourself. In MySQL `NULL` counts as the smallest.
:::

:::machine{#fig-ex-nulls spec="sql-02-ex-nulls" depth="quick"}
:::
::::

::::example{#ex-hidden view="row" level="gate" title="Sort by a column that is not printed" adds="when ORDER BY may leave the SELECT list" depth="quick"}
Which one stops: (a) `SELECT name FROM passenger ORDER BY city`, (b) `SELECT DISTINCT name FROM passenger ORDER BY city`?

:::step{why="In (a) each printed row still knows its passenger, and so the city."}
It runs.
:::

:::step{why="In (b) one printed name may stand for two passengers in two cities."}
Ravi Kumar lives in Jaipur and in Delhi. Which one should count?
:::

:::answer
**(b) stops.** After `DISTINCT`, you may sort only by what is printed.
:::
::::

:::practice{id="nx-sql-02-04-q01" view="row" title="No ORDER BY at all" depth="quick"}
:::
:::practice{id="nx-sql-02-04-q02" view="row" title="The fourth value" depth="quick"}
:::
:::solve{id="nx-sql-02-04-s01" view="row" depth="quick"}
:::

## The top N, and a tie at the edge

**Picture it:** three medals, and two runners cross the line together for the third one. Somebody must say what happens: a second race, or two bronze medals. If nobody says it, the judge tosses a coin.

:::machine{#fig-top spec="sql-02-top" depth="quick"}
:::

**Rule:** `LIMIT n` cuts after n rows, also through the middle of a tie. Add a key that never repeats and the answer is always the same. `FETCH FIRST n ROWS WITH TIES` keeps the whole tie.

::::example{#ex-monday level="easy" title="Monday and Tuesday" depth="quick"}
`SELECT pay_id FROM payment ORDER BY amount DESC LIMIT 3`. Amounts: 2150, 1490, 1180, 1180, 1180, … Which answers are possible?

:::step{why="Places 1 and 2 are clear."}
2150 and 1490.
:::

:::step{why="Three rows are equal for place 3."}
Each of them may come.
:::

:::answer
**Three different answers,** and all of them are correct. With `ORDER BY amount DESC, pay_id` only one is left.
:::
::::

**Spot it:** “top 3”, “the newest”, “second highest”, “at most ten”.

:::trick{#trick-edge title="Look at row n and row n + 1" depth="quick"}
Sort, then compare the last row that gets in with the first that does not. Are they equal in all keys? Then the answer is not fixed.

- **Works when:** a question asks whether a result is unique, or how many rows `WITH TIES` adds.
- **Fails when:** the table has at most n rows. Then nothing is cut.
- **Example:** 9, 7, 7, 7 with `LIMIT 2`: row 2 and row 3 are both 7. Not fixed.
:::

::::example{#ex-second view="row" level="easy" title="The second highest fare" adds="DISTINCT and OFFSET together" depth="quick"}
Print the second highest amount of `fare`.

:::step{why="Two fares may share the first place. Each amount should count once."}
`SELECT DISTINCT amount`
:::

:::step{why="Highest first, pass over one, take one."}
`ORDER BY amount DESC LIMIT 1 OFFSET 1`
:::

:::answer
**1490.** For the n-th value, write `OFFSET n − 1`.
:::

:::machine{#fig-ex-second spec="sql-02-ex-second" depth="quick"}
:::
::::

::::example{#ex-inside view="row" level="medium" title="Choose by price, show by train" adds="one order to cut, another to print" depth="quick"}
Take the three dearest fares, but print them sorted by `train_no`.

:::step{why="LIMIT belongs to the order that decides who gets in."}
An inner query: `ORDER BY amount DESC, train_no LIMIT 3`
:::

:::step{why="The outer query puts the finished three in another order."}
`ORDER BY train_no, class`
:::

:::answer
One `ORDER BY` for choosing, one for showing. A single one cannot do both.
:::

:::machine{#fig-ex-inside spec="sql-02-ex-inside" depth="quick"}
:::
::::

::::example{#ex-ties view="row" level="gate" title="Counting with ties" adds="the number of rows under WITH TIES" depth="quick"}
Marks: 9, 9, 8, 8, 8, 7. How many rows give `LIMIT 3` and `FETCH FIRST 3 ROWS WITH TIES`? And with 2 in place of 3?

:::step{why="Row 3 is an 8. All 8s come along."}
2 + 3 = 5
:::

:::step{why="Row 2 is a 9, and row 3 is not."}
Nothing is added.
:::

:::answer
**3 and 5; with 2 it is 2 and 2.** Only a tie across the edge adds rows.
:::
::::

:::practice{id="nx-sql-02-04-q03" view="row" title="First four, with ties" depth="quick"}
:::
:::practice{id="nx-sql-02-04-q04" view="row" title="The third highest value" depth="quick"}
:::
:::solve{id="nx-sql-02-04-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-02-04-s03" view="row" depth="quick"}
:::

## Pages: OFFSET and keyset

**Picture it:** you read a long book without page numbers. To find your place you may count pages from the start each evening. Or you leave a bookmark and open the book there.

:::machine{#fig-pages spec="sql-02-pages" depth="quick"}
:::

**Rule:** `OFFSET (p − 1) × n` shows page p, but reads all pages before it. A bookmark, `WHERE key > last_key ORDER BY key LIMIT n`, starts right behind the last row seen.

| | `OFFSET` | bookmark (keyset) |
|---|---|---|
| Jump to page 7 | yes | no, only “next” |
| Page 1000 | slow | as fast as page 1 |
| A new row meanwhile | rows may come twice | no row twice |

::::example{#ex-offset level="easy" title="Which OFFSET?" depth="quick"}
10 rows on a page. Which numbers belong to page 4?

:::step{why="Three pages stand before it."}
3 × 10 = 30 rows to pass over.
:::

:::answer
`LIMIT 10 OFFSET 30`: rows 31 to 40.
:::
::::

**Spot it:** “rows 21 to 40”, “page 3”, “load more”.

:::trick{#trick-bookmark title="The bookmark needs a key without ties" depth="quick"}
Write `WHERE sort key > last value`, with the same key as in `ORDER BY`. If the key can repeat, add the primary key as a second one.

- **Works when:** the reader goes forward, page after page.
- **Fails when:** the key has ties and you use only it: rows equal to the last one are lost.
- **Example:** sorted by `day`, last seen 16 January: `day > …` jumps over the rest of that day.
:::

::::example{#ex-shift view="row" level="easy" title="The same row twice" adds="what a new row does to OFFSET" depth="quick"}
You read page 1. Before you press “next”, a new row lands at the top. What happens?

:::step{why="OFFSET counts from the top, and everything has moved down by one."}
The last row of page 1 is the first of page 2 now.
:::

:::answer
You see it **twice**. If a row were deleted, you would miss one.
:::

:::machine{#fig-ex-shift spec="sql-02-ex-shift" depth="quick"}
:::
::::

::::example{#ex-row view="row" level="medium" title="A bookmark with two keys" adds="comparing pairs" depth="quick"}
Sorted by `day, pnr`. The last row seen is (2027-01-16, 4105). Which condition finds what comes behind it?

:::step{why="Pairs are compared like words: the first part decides, the second only at a tie."}
`(day, pnr) > ('2027-01-16', 4105)`
:::

:::answer
Later days, and on the same day a larger `pnr`. That is `day > d OR (day = d AND pnr > p)` in short.
:::

:::machine{#fig-ex-row spec="sql-02-ex-row" depth="quick"}
:::
::::

::::example{#ex-cost view="row" level="gate" title="How many rows are read?" adds="the cost of all pages together" depth="quick"}
1000 rows, 10 on a page. Somebody clicks through all 100 pages. How many rows does the database read with `OFFSET`, and how many with a bookmark?

:::step{why="Page p reads 10p rows."}
10 × (1 + 2 + … + 100) = 10 × 5050
:::

:::step{why="With a bookmark each page reads its own 10."}
100 × 10
:::

:::answer
**50,500 against 1000.** The bookmark needs an index on the sort key for that.
:::
::::

:::practice{id="nx-sql-02-04-q05" view="row" title="The OFFSET of page 7" depth="quick"}
:::
:::solve{id="nx-sql-02-04-s04" view="row" depth="quick"}
:::

:::summary{#summary}
- Without `ORDER BY` no order is promised, even if it looks sorted.
- The second key only breaks ties of the first. Each key has its own `DESC`.
- PostgreSQL puts `NULL` last, with `DESC` first.
- `LIMIT` may cut through a tie. A key without repeats makes the answer fixed, `WITH TIES` keeps the whole tie.
- The n-th highest different value: `DISTINCT`, `DESC`, `OFFSET n − 1`, `LIMIT 1`.
- `OFFSET` reads all pages before. A bookmark on the last row seen does not.
:::
