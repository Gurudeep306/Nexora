---
id: rewriting-slow-queries
subject: sql
chapter: fast-queries
title: Making slow queries fast
order: 3
prerequisites: [sql/indexes]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. All plans and page counts were measured in PostgreSQL on 24,000 bookings made for this chapter."
  - "Facts checked against the PostgreSQL 19 manual: 7.8 (WITH Queries), 9.25 (Row and Array Comparisons), PREPARE and LIMIT."
updated: "2026-12-29"
---

The indexes are there, the server is new, and one page still takes three seconds. A colleague changes four lines of SQL, and it is there at once. The rows are the same.
**What did they see that you did not?**

:::why{#why}
- **The problem:** One question can be written in many ways. Some of them make the database work for nothing.
- **The obvious way:** A bigger server.
- **Where it hurts:** The work for nothing grows with the data. Next year you need a bigger one again.
- **The idea:** Find the rows that are read and thrown away, or read again and again. Write the query so that this step is gone.
:::

:::terms{#terms}
- **Rewrite:** The same question in other words. The rows must stay the same.
- **Trip:** One message to the database and back.
- **N+1:** One query for a list, then one more for each of its N rows.
- **Keyset:** The values of the last row you have seen. The next page begins after them.
:::

:::machine{#fig-before spec="sql-12-before" depth="quick"}
:::

## A condition an index can use

**Picture it:** a shelf is sorted by year. You ask for “all books whose year ends in 7”, and the librarian walks along the whole shelf. Ask for “2010 to 2015”, and it is one grip.

:::machine{#fig-year spec="sql-12-year" depth="quick"}
:::

**Rule:** Put the bare column on one side and a value of **the same type** on the other. Then compare with `=`, `<`, `>=`. A year, a month or a day is a **range**: from the first moment, up to but without the first moment after it.

::::example{#ex-month level="medium" title="Turn the condition round" depth="quick"}
```sql
WHERE to_char(day,
  'MM/YYYY') = '02/2028'
```

:::step{why="When does this month begin?"}
`day >= '2028-02-01'`
:::

:::step{why="Do not think about 28, 29 or 31. Take the first day after it."}
`day < '2028-03-01'`
:::

:::answer
`WHERE day >= '2028-02-01' AND day < '2028-03-01'`. Correct in a leap year too, and also if the column holds a time.
:::
::::

**Spot it:** look into the plan at the line `Filter:`. If there is a function, a sum or a `::` at your column, the index is out.

:::trick{#trick-turn title="Do it to the value, not to the column" depth="quick"}
What stands at the column goes to the other side, turned round.

- **Works when:** it can be undone: `x + 7 > a` becomes `x > a - 7`.
- **Fails when:** you multiply by a negative number and forget to turn `>` into `<`. Or whole numbers are divided: `x / 10 = 5` is `x` from 50 to 59.
- **Example:** `amount * 100 > 50000` becomes `amount > 500`.
:::

::::example{#ex-text view="row" level="easy" title="Dates are not texts" adds="A cast to text throws the order of the dates away" depth="quick"}
`WHERE day::text LIKE '2026-03-0%'` finds the first nine days of March. Write it so that the index on `day` helps.

:::step{why="Which days are meant?"}
From the 1st to the 9th, so before the 10th.
:::

:::answer
`day >= '2026-03-01' AND day < '2026-03-10'`: **76 pages against 177.**
:::

:::machine{#fig-ex-text spec="sql-12-ex-text" depth="quick"}
:::
::::

::::example{#ex-optional view="row" level="medium" title="The clever search form" adds="One query for all cases gets one plan for all cases" depth="quick"}
`WHERE $1 IS NULL OR pid = $1` serves an empty field and a filled one. Why can it be slow?

:::step{why="A prepared query may get one plan for all values of $1. This plan must also be right for NULL."}
For `NULL` all rows are wanted, so it reads all.
:::

:::answer
Send **two different queries** from the program. PostgreSQL sometimes makes a new plan for each value and saves you, but do not count on it.
:::

:::machine{#fig-ex-optional spec="sql-12-ex-optional" depth="quick"}
:::
::::

::::example{#ex-type view="row" level="gate" title="The column stands alone, and still …" adds="A value of another type casts the column" depth="quick"}
`amount` is an integer with an index. `amount * 1.18 > 2570` was turned into `amount > 2570 / 1.18`. The index is still not used. Why?

:::step{why="What is the type of 2570 / 1.18?"}
`numeric`. An integer and a numeric are compared as numerics.
:::

:::step{why="So PostgreSQL casts the column, in each row."}
`Filter: ((amount)::numeric > 2177.97)`
:::

:::answer
Give it an integer: **`amount > 2177`**.
:::

:::machine{#fig-ex-type spec="sql-12-ex-type" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-03-q01" view="row" title="All of May" depth="quick"}
:::
:::practice{id="nx-sql-12-03-q02" view="row" title="Whole numbers" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s02" view="row" depth="quick"}
:::

## A question for each row

**Picture it:** you need five things from the cellar. You go down, bring one, go up, and go down again for the next.

:::machine{#fig-nplus spec="sql-12-nplus" depth="quick"}
:::

**Rule:** Never send a query inside a loop over the rows of another query. Take a **join**, or send the **whole list** in one parameter. Libraries that turn tables into objects often do the loop behind your back: there it is called *lazy loading*.

::::example{#ex-loop level="medium" title="Find the loop" depth="quick"}
```text
list = query("
  SELECT pnr, train_no
  FROM booking")
for b in list:
  t = query("
    SELECT name FROM train
    WHERE train_no = $1",
    b.train_no)
  print(b.pnr, t.name)
```

:::step{why="How many statements for 500 bookings?"}
1 + 500.
:::

:::step{why="What does the inner query add?"}
One name, found by `train_no`. That is a join.
:::

:::answer
`SELECT b.pnr, t.name FROM booking b JOIN train t USING (train_no)`: **one** statement.
:::
::::

**Spot it:** the page is slow, but no query in the log is. The log shows the same statement hundreds of times, each time with another number.

:::trick{#trick-count title="Count the statements of a page" depth="quick"}
Write down how many statements one page sends. Then add ten rows and count again. The number must not change.

- **Works when:** you do it on your own computer, where nothing feels slow yet.
- **Fails when:** a cache hides the queries the second time.
- **Example:** 21 statements for 20 rows, 31 for 30: N+1.
:::

::::example{#ex-trips view="row" level="easy" title="Why did nobody notice?" adds="The time is lost on the way, not in the database" depth="quick"}
A trip takes 2 milliseconds. How long does the loop need for 4 rows, and how long for 1000?

:::step{why="One trip for the list, and one for each row."}
5 × 2 = 10 ms and 1001 × 2 = 2002 ms.
:::

:::answer
**10 ms with test data, 2 seconds with real data.** The join needs one trip both times.
:::

:::machine{#fig-ex-trips spec="sql-12-ex-trips" depth="quick"}
:::
::::

::::example{#ex-any view="row" level="medium" title="You already have the list" adds="= ANY takes a whole list as one parameter" depth="quick"}
The numbers of the passengers come from another system, so there is nothing to join with. Must it be a loop?

:::step{why="A parameter can hold an array."}
`WHERE pid = ANY ($1)`
:::

:::answer
**No.** One trip, and the index is used for each number. The rows come in any order, so keep `pid` in the answer.
:::

:::machine{#fig-ex-any spec="sql-12-ex-any" depth="quick"}
:::
::::

::::example{#ex-insert view="row" level="gate" title="1000 rows to write" adds="Writing in a loop pays the trip and the COMMIT for each row" depth="quick"}
A program sends 1000 `INSERT`s, each committed by itself. A trip takes 2 ms, a commit waits 5 ms for the disk. What does one `INSERT` with 1000 rows save?

:::step{why="Each statement pays both."}
1000 × (2 + 5) = 7000 ms.
:::

:::step{why="One statement pays both once."}
7 ms, and the work for the rows.
:::

:::answer
About **7 seconds**. Many rows in one `VALUES`, or `COPY` for a file.
:::
::::

:::practice{id="nx-sql-12-03-q03" view="row" title="Three milliseconds" depth="quick"}
:::
:::practice{id="nx-sql-12-03-q04" view="row" title="Which repair is right?" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s04" view="row" depth="quick"}
:::

## Stop as early as you can

**Picture it:** you want to go on reading at page 300. You can count pages from the front, or open the book at the bookmark.

:::machine{#fig-offset spec="sql-12-offset" depth="quick"}
:::

**Rule:** The database should not touch a row that nobody will see. For the next page, begin **after the last row** (`WHERE pnr > … ORDER BY pnr LIMIT 10`) instead of `OFFSET`. For yes or no, ask `EXISTS` instead of `count(*) > 0`.

::::example{#ex-next level="medium" title="Write the next page" depth="quick"}
A list is sorted by `pnr DESC`, ten a page. The last row on the page is number 4711. Which query gives the next ten?

:::step{why="Downwards, the next ones are smaller."}
`WHERE pnr < 4711`
:::

:::step{why="Same order, same size."}
`ORDER BY pnr DESC LIMIT 10`
:::

:::answer
`SELECT … WHERE pnr < 4711 ORDER BY pnr DESC LIMIT 10`. If a new booking arrives meanwhile, nothing shifts. With `OFFSET` the reader would see one row twice.
:::
::::

**Spot it:** `OFFSET` with a number that grows. `count(*)` that is only compared with 0. A `Limit` in the plan above a step with thousands of rows.

:::trick{#trick-last title="Remember the last row" depth="quick"}
Turn the last row of the page into the condition of the next one.

- **Works when:** the order is unique. If not, add the key: `ORDER BY day, pnr`.
- **Fails when:** the reader wants to jump to page 57. Then only `OFFSET` can do it.
- **Example:** `(day, pnr) > ('2026-08-30', 20100)`.
:::

::::example{#ex-exists view="row" level="easy" title="Is anybody waiting?" adds="EXISTS ends at the first row" depth="quick"}
The page shows a sign if there is at least one waiting booking. The program asks `SELECT count(*) > 0`. What is better?

:::step{why="After the first one the answer is known."}
`EXISTS` stops there, `count` goes on to the end.
:::

:::answer
**`EXISTS`: 2 pages against 177.** If nobody waits, both read everything, unless there is an index.
:::

:::machine{#fig-ex-exists spec="sql-12-ex-exists" depth="quick"}
:::
::::

::::example{#ex-cte view="row" level="medium" title="What a WITH can cost" adds="MATERIALIZED keeps conditions out" depth="quick"}
A colleague writes `WITH x AS MATERIALIZED (…)` everywhere, “so that it runs only once”. What is lost?

:::step{why="The word orders: work it out completely, then go on."}
The condition `pid = 1234` comes too late for the index.
:::

:::answer
**177 pages in place of 8.** Leave the word out. It helps when a costly part is used several times; then PostgreSQL does it by itself.
:::

:::machine{#fig-ex-cte spec="sql-12-ex-cte" depth="quick"}
:::
::::

::::example{#ex-pair view="row" level="gate" title="Two columns, one bookmark" adds="A pair is compared in the order of the index" depth="quick"}
Sorted by `day, pnr`. The last row was (30 August, 20100). Two ways to go on: with `OR`, or `(day, pnr) > (…, …)`. Same rows. Same work?

:::step{why="For an index a pair is one place. An OR is two conditions to test."}
Only the pair tells where to begin.
:::

:::answer
**3 pages with the pair, 57 with `OR`.** For `DESC, DESC` take `<`. If one goes up and the other down, a pair cannot say it.
:::

:::machine{#fig-ex-pair spec="sql-12-ex-pair" depth="quick"}
:::
::::

:::practice{id="nx-sql-12-03-q05" view="row" title="How many rows for twenty?" depth="quick"}
:::
:::practice{id="nx-sql-12-03-q06" view="row" title="The best scores" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s06" view="row" depth="quick"}
:::

## The same work once, not a hundred times

**Picture it:** a hundred letters need a stamp, and the price depends on the country. You look it up once for each country, not once for each letter.

:::machine{#fig-corr spec="sql-12-corr" depth="quick"}
:::

**Rule:** A subquery that names a column from outside runs **for each row**. If many rows share the answer, work out all answers first with `GROUP BY` and join them, or use a window function. Then **measure again**, and compare the rows.

::::example{#ex-same level="medium" title="Is it still the same question?" depth="quick"}
You have written a query again. How do you check the rows?

:::step{why="EXCEPT ALL takes the rows of the second away from the first, and counts doubles."}
`(old) EXCEPT ALL (new)`
:::

:::step{why="The new one could have too many. So also the other way."}
`(new) EXCEPT ALL (old)`
:::

:::answer
Both must be **empty**. Try it on data with `NULL`, with doubles, and with rows that have no partner. There the mistakes are.
:::
::::

**Spot it:** in the plan, `SubPlan` with big `loops` and a scan below it. In the SQL, an alias from outside inside a subquery.

:::trick{#trick-few title="How many different answers?" depth="quick"}
Count the different values of the outer column. Few values and many rows: work them out once.

- **Works when:** 24,000 bookings belong to 12 trains.
- **Fails when:** only a few rows are asked for and an index leads to each answer. Then the subquery is the fast one.
- **Example:** 100 rows, 12 trains: 17,703 pages before, 180 after.
:::

::::example{#ex-double view="row" level="easy" title="First too many, then DISTINCT" adds="DISTINCT after a join often hides an EXISTS" depth="quick"}
Who has ever booked? `SELECT DISTINCT … FROM passenger JOIN booking …`. What is done for nothing?

:::step{why="Each passenger appears once for each booking."}
24,000 rows are made to show 4000.
:::

:::answer
`WHERE EXISTS (…)` makes no doubles. If you type `DISTINCT` to repair a join, ask yourself why there were doubles.
:::

:::machine{#fig-ex-double spec="sql-12-ex-double" depth="quick"}
:::
::::

::::example{#ex-latest view="row" level="medium" title="The latest of each" adds="DISTINCT ON or a window reads each row once" depth="quick"}
The last journey of 20 passengers. `day = (SELECT max(day) … WHERE x.pid = b.pid)` runs once for each of their 120 bookings. Write it better.

:::step{why="Sort by passenger, newest first. Then only the first row of each counts."}
`SELECT DISTINCT ON (pid) … ORDER BY pid, day DESC`
:::

:::answer
**121 pages against 1081.** In other databases: `row_number()` and keep number 1. Careful: with two journeys on the last day the old query gives both, the new one gives one.
:::

:::machine{#fig-ex-latest spec="sql-12-ex-latest" depth="quick"}
:::
::::

::::example{#ex-zero view="row" level="gate" title="The rewrite that lost rows" adds="An inner join drops rows for which a subquery gave 0" depth="quick"}
`SELECT name, (SELECT count(*) FROM booking b WHERE b.pid = p.pid)` became `… JOIN booking b USING (pid) GROUP BY p.pid`. It is fast. What is wrong?

:::step{why="What did the subquery say about a passenger without bookings?"}
0, and the passenger was in the list.
:::

:::step{why="An inner join keeps only rows with a partner."}
Now the passenger is gone.
:::

:::answer
Take **`LEFT JOIN`** and **`count(b.pnr)`**. With `count(*)` the empty partner would be counted as 1.
:::
::::

:::practice{id="nx-sql-12-03-q07" view="row" title="Two of these are equal" depth="quick"}
:::
:::practice{id="nx-sql-12-03-q08" view="row" title="What does it save?" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-12-03-s08" view="row" depth="quick"}
:::

Elsewhere: MySQL and SQLite also compare pairs `(a, b) > (…)`, SQL Server and Oracle do not. SQL Server finds the first row of each group with `CROSS APPLY … TOP 1`. `DISTINCT ON` exists only in PostgreSQL and a few relatives.

:::world{#world}
- **Endless lists:** Feeds and chat histories use the bookmark, never `OFFSET`.
- **Code review:** A query inside a loop is the first thing experienced people look for.
- **Interviews:** “Make this query faster” wants four words from you: index, range, join, `EXISTS`. And then: “I would measure it.”
- **When not to use it:** Do not rewrite a query that is fast enough. The clearest one is the best one.
:::

:::summary{#summary}
- Same rows, less work: look for what is read for nothing.
- Bare column, value of the same type, range in place of a function.
- No query in a loop: a join, or `= ANY` with the whole list.
- Next page: after the last row, not `OFFSET`.
- Yes or no: `EXISTS`, not `count(*) > 0`.
- Few different answers: work them out once and join.
- Measure before and after, and compare the rows with `EXCEPT ALL`.
:::
