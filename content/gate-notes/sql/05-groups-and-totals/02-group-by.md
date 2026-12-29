---
id: group-by
subject: sql
chapter: groups-and-totals
title: "GROUP BY: one row for each value"
order: 2
prerequisites: [aggregates]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.2.3 (The GROUP BY and HAVING Clauses) and 2.7."
updated: "2026-12-28"
---

Friday morning, 15 January 2027. The station manager wants one list for the weekend: **how many bookings does each train have?** Extra coaches must be ordered before noon.

One number for the whole table is easy: `count(*)`. But the manager wants one number **for each train**, and nobody has told you which trains there are.

Scope: **GATE 2027**. Reports, dashboards and most interview questions are a `GROUP BY`.

:::why{#why}
- **The problem:** 13 bookings lie in one table, mixed. One number is wanted for each train.
- **The obvious way:** One query for each train: `WHERE train_no = 29101`, then 29205, then the next.
- **Where it hurts:** A railway has 13,000 trains. That is 13,000 queries, each reads the whole table, and a new train is forgotten until somebody complains.
- **The idea:** Read the table once. Keep one pile for each value you meet, and count inside the piles. This is **GROUP BY**.
:::

:::terms{#terms}
- **Key of the group:** The column after `GROUP BY`. Its values decide which rows belong together.
- **Group:** All rows that have the same key.
- **Aggregate:** A function that makes one value from many rows: `count`, `sum`, `avg`, `min`, `max`.
- **PNR:** The number of a booking. Every booking has its own.
- **Status:** `CNF` is confirmed, `WL` is waiting for a seat, `CAN` is cancelled.
:::

## By hand: a pile for each train

You need no list of trains. Take the bookings one after the other. Is there a pile for this train already? Then add 1 to it. If not, open a new pile.

:::machine{#fig-tally spec="sql-05-tally" depth="quick"}
:::

- Nine rows went in, and three came out: one for each **different** train number.
- The table was read once, not once for each train.
- Choose `day` or `status` above: only the piles change, not the work.

You say by which column the piles are made. The database finds the values:

:::sql{#sql-first db="railway" title="Bookings of each train"}
```sql
SELECT train_no, count(*)
FROM booking
GROUP BY train_no
ORDER BY train_no;
```
:::

`ORDER BY` is there for a reason. Groups come out in any order the database likes.

:::world{#world}
- **A bank statement:** “Food 8,400, Travel 3,100”: one sum for each kind of payment.
- **A results page:** Pass percentage for each branch.
- **Every dashboard:** Orders per day, users per city. The column of the chart is the key.
- **When not to use it:** When you still need the single rows. After grouping, no PNR can be seen any more.
:::

## One row for each value

**Picture it:** the manager hands you all tickets and a table with empty trays. You throw out the tickets that are not confirmed. Then you sort the rest into trays. Only then do you count each tray and write one line for it.

- The query is written with `SELECT` first, but it runs in the order of your hands: `FROM`, `WHERE`, `GROUP BY`, then the counting.
- Change a clause below and look at the table after every step.

:::machine{#fig-bench spec="sql-05-bench" depth="quick"}
:::

**Rule:** the answer has one row for each different key. `SELECT` may name only two kinds of things: **columns of the key**, and **aggregates**.

Why not `pnr`? The group 29101 has four of them, and there is one place. PostgreSQL does not guess:

:::sql{#sql-refused db="railway" title="Which of the four PNRs?" expect="error"}
```sql
SELECT train_no, pnr, count(*)
FROM booking
GROUP BY train_no;
```
:::

::::example{#ex-income level="easy" title="From the question to the query" depth="quick"}
“For each train, how many passengers have a confirmed seat?”

:::step{why="The words after “for each” are the key."}
`GROUP BY train_no`
:::

:::step{why="“Confirmed” can be answered by looking at one booking, so it is asked before the groups."}
`WHERE status = 'CNF'`
:::

:::step{why="“How many” names the aggregate. The key stands beside it, or nobody knows whose number it is."}
`SELECT train_no, count(*)`
:::

:::answer
**Six rows**; 29101 has 3. Check: the counts together give $3 + 1 + 2 + 1 + 1 + 2 = 10$, the number of confirmed bookings.
:::
::::

**Spot it:** “each”, “every”, “per”, “by city”. The word after it is the key.

:::trick{#trick-each title="“For each X” is GROUP BY X" depth="quick"}
Underline the word after “each”. Write it twice: after `GROUP BY` and first in `SELECT`. Then add the aggregate.

- **Works when:** the answer has one line for each X, with numbers about X.
- **Fails when:** the single row is wanted too, as in “each booking beside the average of its train”. That is a window function.
- **Example:** “youngest student in each year”: `SELECT year, min(age) … GROUP BY year`.
:::

:::machine{#fig-which spec="sql-05-which" depth="quick"}
:::

::::example{#ex-pay view="row" level="easy" title="Money for each way to pay" adds="several aggregates over the same groups" depth="quick"}
How many payments, and how much money, came by UPI, by card and in cash?

:::step{why="One key, two questions about each group."}
`SELECT method, count(*), sum(amount) … GROUP BY method`
:::

:::answer
**Card 3870, Cash 850, UPI 5470.** The refund of −310 is one of the 8 UPI payments and lowers the sum.
:::

:::machine{#fig-ex-pay spec="sql-05-ex-pay" depth="quick"}
:::
::::

::::example{#ex-first view="row" level="medium" title="The first train out of each city" adds="the key may come from a second table" depth="quick"}
When does the first train leave each city? `train` knows only station codes.

:::step{why="The city stands in station, so join first. Groups are made of the joined rows."}
`JOIN station s ON s.code = t.from_code`, then `GROUP BY s.city`
:::

:::answer
**Four rows; Delhi at 06:10.** Bhopal has no train, so it has no row and no group.
:::

:::machine{#fig-ex-first spec="sql-05-ex-first" depth="quick"}
:::
::::

::::example{#ex-lost view="row" level="gate" title="Where are the zeros?" adds="a group without rows does not exist" depth="quick"}
“For each train, the number of waiting passengers.” Somebody filters with `WHERE status = 'WL'`. How many trains are listed?

:::step{why="WHERE removes rows before any group is made."}
Only 29101 and 29205 have a waiting passenger.
:::

:::answer
**2 of 6 trains.** To print the 0 as well, keep all rows and put the condition inside the count.
:::

:::machine{#fig-ex-lost spec="sql-05-ex-lost" depth="quick"}
:::
::::

:::pyq{id="cse-1994-b-36-b" view="row" title="The youngest student in each year" tests="fig-bench,trick-each" depth="quick"}
:::
:::pyq{id="cse-1999-b-70-b" view="row" title="High salaries in each department" tests="fig-bench,ex-income,ex-lost" depth="quick"}
:::
:::practice{id="nx-sql-05-02-q01" view="row" title="Which query is refused?" depth="quick"}
:::
:::practice{id="nx-sql-05-02-q02" view="row" title="Filter, then add" depth="quick"}
:::
:::solve{id="nx-sql-05-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-02-s03" view="row" depth="quick"}
:::

## How many rows come out?

**Picture it:** two people called Ravi Kumar travel this week, one from Jaipur and one from Delhi. The clerk sorts the tickets by the printed name. Both men end up in one tray.

- GATE asks for this number again and again, and the sums in the query are only there to keep you busy.
- The group sees the key and nothing else.

:::machine{#fig-names spec="sql-05-names" depth="quick"}
:::

**Rule:** number of rows = number of **different keys** among the rows that `WHERE` lets through. When you mean people, group by their number: `GROUP BY p.pid, p.name`.

::::example{#ex-count level="medium" title="Only the number is asked" depth="quick"}
How many rows does this give?

`SELECT p.name, sum(y.amount) FROM passenger p, booking b, payment y WHERE p.pid = b.pid AND b.pnr = y.pnr GROUP BY p.name`

:::step{why="First the conditions. Each table is tied to the next, so nobody is paired with a stranger."}
The joined rows are the 13 payments, each with its passenger.
:::

:::step{why="Now only the key counts. Do not add any money."}
Asha, Ravi Kumar, Meera, Imran, Divya, John.
:::

:::answer
**6 rows.** Seven people have paid, but two share a name. Zoya has paid nothing and is not there.
:::
::::

**Spot it:** a small table, a query with `sum` or `count`, and the question “how many rows are returned?”.

:::trick{#trick-rows title="Bridge, filter, different keys" depth="quick"}
Three looks, no arithmetic. Is there a condition between the tables? Which rows pass the filter? How many different keys do they have?

- **Works when:** there is no `HAVING`. It could still remove groups.
- **Fails when:** the bridge is missing and you do not notice. Then every key of the first table comes out.
- **Example:** names Raj, Rohit, Raj: 2 rows, whatever the marks are.
:::

::::example{#ex-comma view="row" level="easy" title="The forgotten bridge" adds="a cross product brings in every key" depth="quick"}
`person` has Asha, Imran, Zoya. Only two tickets cost more than 500, and both are Asha’s. How many rows?

:::step{why="Nothing compares the ids, so each person meets both tickets."}
$3 \times 2 = 6$ rows go into the groups.
:::

:::answer
**3 rows**, each with the same sum 1720. With `p.id = t.id` it would be 1 row.
:::

:::machine{#fig-ex-comma spec="sql-05-ex-comma" depth="quick"}
:::
::::

::::example{#ex-zoya view="row" level="medium" title="Zoya must be listed with 0" adds="after a left join, count(*) counts the empty partner" depth="quick"}
A `LEFT JOIN` keeps passengers without a booking. Is `count(*)` right for them?

:::step{why="Zoya has one row in the join. Its booking columns are NULL."}
`count(*)` sees a row and says 1. `count(b.pnr)` sees no value and says 0.
:::

:::answer
**No.** Count a column of the right table.
:::

:::machine{#fig-ex-zoya spec="sql-05-ex-zoya" depth="quick"}
:::
::::

::::example{#ex-nothing view="row" level="gate" title="No row passes" adds="with GROUP BY an empty input gives an empty answer" depth="quick"}
Nobody books for March. How many rows do these two print, both with `WHERE day >= '2027-03-01'`: `SELECT count(*) …` and `SELECT train_no, count(*) … GROUP BY train_no`?

:::step{why="Without GROUP BY the whole input is one group, even when it is empty."}
One row: 0.
:::

:::step{why="With GROUP BY a pile is opened only when a row arrives."}
No row, no pile.
:::

:::answer
**1 row and 0 rows.**
:::
::::

:::pyq{id="cse-2015-1-cs-27" view="row" title="Two students called Raj" tests="fig-names,trick-rows" depth="quick"}
:::
:::pyq{id="cse-2019-cs-51" view="row" title="Marks above 84, by name" tests="ex-comma,trick-rows" depth="quick"}
:::
:::practice{id="nx-sql-05-02-q03" view="row" title="Sales by name" depth="quick"}
:::
:::practice{id="nx-sql-05-02-q04" view="row" title="The same tables, no bridge" depth="quick"}
:::
:::solve{id="nx-sql-05-02-s04" view="row" depth="quick"}
:::

## Two columns in the key

**Picture it:** sort the tickets by train. Then sort each pile again by status. Now each small pile has one train **and** one status.

:::machine{#fig-pairs spec="sql-05-pairs" depth="quick"}
:::

**Rule:** two rows are in one group only if **all** columns of the key agree. The order of the columns makes no difference to the groups.

With $a$ different values in one column and $b$ in the other, the number of groups lies between the larger of $a$ and $b$, and the smaller of $a \cdot b$ and the number of rows.

::::example{#ex-bounds level="medium" title="At least, and at most" depth="quick"}
There are 13 bookings, 6 trains and 3 kinds of status. How many groups can `GROUP BY train_no, status` have?

:::step{why="Each train needs a group of its own, so there are never fewer than the trains."}
At least 6.
:::

:::step{why="Not more than all pairs, and not more than the rows."}
At most $\min(6 \cdot 3, 13) = 13$.
:::

:::answer
**6 to 13.** The table above gives 9. A pair that no booking has, such as 29206 with `CAN`, gets no row.
:::
::::

**Spot it:** “for each train **and** day”, “per city per month”.

:::trick{#trick-depends title="A column that depends on the key is free" depth="quick"}
You need the name beside the number? Add it to the key. If one number has only one name, no new group appears.

- **Works when:** the added column is fixed by the key, as a name is by `pid`.
- **Fails when:** it has several values for one key. `GROUP BY train_no, day` splits the trains.
- **Example:** `GROUP BY p.pid, p.name` has as many rows as `GROUP BY p.pid`.
:::

::::example{#ex-extra view="row" level="easy" title="Does the name split a group?" adds="a dependent column adds no groups" depth="quick"}
Compare `GROUP BY pid` with `GROUP BY pid, name`.

:::step{why="One passenger number stands for one person with one name."}
Rows with the same `pid` agree in `name` too.
:::

:::answer
**The same 7 groups.** PostgreSQL even lets you leave `p.name` out of the key when `p.pid` is the primary key and in the key.
:::

:::machine{#fig-ex-extra spec="sql-05-ex-extra" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="medium" title="a, b or b, a?" adds="the order changes the look, not the groups" depth="quick"}
Do `GROUP BY train_no, status` and `GROUP BY status, train_no` give different rows?

:::step{why="“Both agree” means the same in either order."}
The groups are the same 9.
:::

:::answer
**The same rows.** Only `SELECT` decides the order of the columns, and only `ORDER BY` the order of the rows.
:::
::::

::::example{#ex-dates view="row" level="gate" title="Group by something you work out" adds="the key can be an expression" depth="quick"}
Confirmed bookings for each date of the month. There is no column with the date alone.

:::step{why="Work it out from the day, and write the same expression in both places."}
`extract(day FROM day)`
:::

:::answer
**5 rows: 15, 16, 17, 18, 20.** On the 21st a train runs, but nobody has booked it.
:::

:::machine{#fig-ex-dates spec="sql-05-ex-months" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-02-q05" view="row" title="How many groups are possible?" depth="quick"}
:::
:::solve{id="nx-sql-05-02-s05" view="row" depth="quick"}
:::

## NULL gets one group

**Picture it:** some tickets have an empty seat field. You do not open a new tray for each of them. One tray, “no seat yet”, takes them all.

:::machine{#fig-no-seat spec="sql-05-no-seat" depth="quick"}
:::

**Rule:** for `GROUP BY` all `NULL`s are one key. In that group `count(*)` counts the rows, and `count(seat_no)` is 0.

This looks odd, because `NULL = NULL` is not true. `GROUP BY` does not ask “equal?”. It asks “can you tell them apart?”, and two unknown values you cannot.

::::example{#ex-seatless level="easy" title="How many keys?" depth="quick"}
The nine bookings have the seats C1-12, B2-17, C1-13, B2-18, S3-41, C1-12, and three times NULL. How many rows does `GROUP BY seat_no` give?

:::step{why="Strike out what you had before."}
Five different seats.
:::

:::step{why="The NULLs add exactly one more."}
$5 + 1 = 6$.
:::

:::answer
**6 rows.** But `count(DISTINCT seat_no)` is 5: it passes over `NULL`.
:::
::::

**Spot it:** a `NULL` in the column after `GROUP BY`.

:::trick{#trick-null-key title="Different values, plus one if there is a NULL" depth="quick"}
Count the different known keys. Add 1 if at least one key is `NULL`.

- **Works when:** one column is the key.
- **Fails when:** the key has two columns. Then (1, NULL) and (2, NULL) are two groups.
- **Example:** 5, NULL, 5, NULL, 8 gives 3 groups.
:::

::::example{#ex-return view="row" level="easy" title="Trains without a way back" adds="IS NULL makes a key with two values" depth="quick"}
How many trains have a return train, and how many do not?

:::step{why="Group by the answer to a question, not by the number itself."}
`GROUP BY return_no IS NULL`
:::

:::answer
**4 with, 2 without.** Grouping by `return_no` itself would give 5 rows.
:::

:::machine{#fig-ex-return spec="sql-05-ex-return" depth="quick"}
:::
::::

::::example{#ex-null-join view="row" level="medium" title="Together here, apart there" adds="a join compares with =, a group does not" depth="quick"}
`t` holds 1, NULL, NULL. Does joining `t` with itself keep the group of the NULLs?

:::step{why="ON keeps only what is true, and NULL = NULL is unknown."}
The two rows are gone before any group is made.
:::

:::answer
**No.** `GROUP BY` alone gives 2 rows, after the join it gives 1.
:::

:::machine{#fig-ex-null-join spec="sql-05-ex-null-join" depth="quick"}
:::
::::

::::example{#ex-two-nulls view="row" level="gate" title="NULL in one of two columns" adds="each column is compared by itself" depth="quick"}
The key is `(a, b)`, the rows are (1, NULL), (2, NULL), (1, NULL), (NULL, NULL). How many groups?

:::step{why="Compare column by column. NULL agrees with NULL, 1 does not agree with 2."}
(1, NULL) twice, (2, NULL), (NULL, NULL).
:::

:::answer
**3 groups.**
:::
::::

:::practice{id="nx-sql-05-02-q06" view="row" title="Pairs with a NULL" depth="quick"}
:::
:::practice{id="nx-sql-05-02-q07" view="row" title="The row of the NULLs" depth="quick"}
:::

The last one needs everything: a left join, a key of two columns, and the zeros.

:::solve{id="nx-sql-05-02-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `GROUP BY` reads the table once and makes one row for each different key.
- Order of work: `FROM`, `WHERE`, `GROUP BY`, aggregates, `SELECT`, `ORDER BY`.
- `SELECT` may hold columns of the key and aggregates, nothing else.
- Number of rows = different keys after `WHERE`. A value without rows has no group.
- Two columns in the key: both must agree. Their order does not matter.
- All `NULL`s form one group.
- Group people by their number, not by their name.
:::
