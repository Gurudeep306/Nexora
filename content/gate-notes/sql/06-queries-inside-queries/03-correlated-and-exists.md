---
id: correlated-and-exists
subject: sql
chapter: queries-inside-queries
title: Correlated subqueries and EXISTS
order: 3
prerequisites: [scalar-subqueries, in-any-all]
pyq_topics: [db/sql]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 4.2.11 (Scalar Subqueries) and 9.24 (Subquery Expressions)."
updated: "2026-12-29"
---

You want to know which fares are **dear**. You compare each one with the average of all fares, 1056. Now every fare in 3A is on the list. That tells nobody anything: 3A is dearer than a chair car on every train.

A fair question is: dear **for its class**? The fare of 1490 in 3A must be compared with the average of 3A, the fare of 540 in CC with the average of CC.

So one inner query is not enough. The average is a different one for each row. The row itself must say which average it needs.

:::why{#why}
- **The problem:** The value to compare with changes from row to row.
- **The obvious way:** One query for each class, with the class typed in: 2A, 3A, CC, SL.
- **Where it hurts:** Four queries today, seven when new classes come. And you must know all classes beforehand.
- **The idea:** Let the outer row **lend** its class to the inner query. Then one query asks the right question for each row.
:::

:::terms{#terms}
- **Correlated subquery:** An inner query that uses a column of the outer row. It cannot run alone.
- **Alias:** A short name for a table: `fare f`. With `f` and `x` the same table can stand twice in one query.
- **EXISTS (query):** True when the inner query gives at least one row.
- **NOT EXISTS (query):** True when the inner query gives no row.
- **UNIQUE (query):** True when the inner answer has no two equal rows. It is in the SQL standard and in GATE, but not in PostgreSQL.
:::

## Dear for its class

:::machine{#fig-own spec="sql-06-own" depth="quick"}
:::

- With one average for all, four fares were “dear”.
- With the own class, only one is.
- No fare had to know the classes of the others.

## By hand, one outer row at a time

1. Take one row of the outer table: train 29417, class 3A, 1490.
2. Write its values into the inner query: `WHERE x.class = '3A'`. Now it is an ordinary query.
3. Work it out: (1180 + 1180 + 1490) / 3, about 1283.
4. Decide: 1490 > 1283, the row stays. **Then forget everything** and take the next row.

Run it, then remove the line with `x.class = f.class` and look at the difference with **How it runs**.

:::sql{#sql-own db="railway" title="Above the average of the own class" guess="How many of the seven fares stay?"}
```sql
SELECT f.train_no, f.class, f.amount
FROM fare f
WHERE f.amount > (SELECT avg(x.amount)
                  FROM fare x
                  WHERE x.class = f.class);
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A correlated subquery is a form with one empty box. Each outer row fills the box with its own value, hands the form in, and gets its own answer back.
:::

:::world{#world}
- **A shop:** “The last order of **each** customer”: is there no later order of the same customer?
- **A bank:** “Accounts without a movement this year”: no row may exist for this account.
- **Your phone:** “Chats with an unread message”: one unread message is enough, the search may stop there.
- **When not to use it:** For one number for each group in a long report, a join with a `GROUP BY` table is often easier to read.
:::

## The inner query runs again for each row

**Picture it:** a race is over, and nobody wrote down the places. Every runner asks: how many were faster than **me**? The one who hears 0 has won. The one who hears 2 is third.

:::machine{#fig-top spec="sql-06-top" depth="quick"}
:::

**Rule:** if an inner query uses a column of the outer row, think of it as run **once for every outer row**, with that value filled in.

The number of higher rows, plus 1, is the **rank**. “Fewer than n are higher” means: among the first n places.

The database may find a faster way to the same rows. The meaning stays: one answer for each row.

::::example{#ex-walk level="medium" title="Fill in the box" depth="quick"}
`t(x)` holds 7, 9, 4. What does `SELECT a.x FROM t a WHERE (SELECT count(*) FROM t b WHERE b.x < a.x) = 1` print?

:::step{why="Take the row 7 and fill it in."}
How many are below 7? Only 4. The count is 1, so 7 stays.
:::

:::step{why="The next row starts from the beginning."}
Below 9 are 7 and 4: 2. Below 4 is nobody: 0.
:::

:::answer
**7**, the second smallest value. `count` with `<` ranks from below, with `>` from above.
:::
::::

**Spot it:** “of the **own** department”, “for **its** class”, “of the **same** customer”. In the query: an alias of the outer table stands inside the brackets.

:::trick{#trick-count-higher title="Count of higher ones = place minus 1" depth="quick"}
Read `(SELECT count(*) … WHERE b.x > a.x) < n` as “a is among the first n places”.

- **Works when:** the comparison is strict, `>`. The best one then gets 0.
- **Fails when:** it says `>=`. Then a row counts itself and all its equals, and two who share the top both get 2.
- **Example:** Fewer than 5 books are dearer: the five dearest books, if no two prices are equal.
:::

::::example{#ex-names view="row" level="easy" title="Whose class is meant?" adds="a column belongs to the nearest table that has it" depth="quick"}
Somebody leaves out the aliases: `WHERE class = class` inside the brackets. What is compared?

:::step{why="A name is looked up inside the brackets first."}
Both words mean the inner `fare`. The condition is true for every row.
:::

:::answer
It is the average of **all** fares again: 4 rows in place of 1, and no error.
:::

:::machine{#fig-ex-names spec="sql-06-ex-names" depth="quick"}
:::
::::

::::example{#ex-best view="row" level="medium" title="The best student of each department" adds="= max of the own group, and a row without a group" depth="quick"}
Print the student with the highest cgpa of each department. What happens to Zoya, who has none?

:::step{why="The value to compare with is the maximum of the own group."}
`s.cgpa = (SELECT max(x.cgpa) FROM student x WHERE x.dept_id = s.dept_id)`
:::

:::step{why="NULL = NULL is unknown, so Zoya does not even find Zoya."}
`max` of no row is `NULL`, and the test is unknown.
:::

:::answer
**Nisha, Divya and Ravi of ME.** Compare the last lesson: `(dept_id, cgpa) IN (…)` gives the same.
:::

:::machine{#fig-ex-best spec="sql-06-ex-best" depth="quick"}
:::
::::

::::example{#ex-rank view="row" level="gate" title="Two ranks, both wrong" adds="a self-join cannot count to 0" depth="quick"}
Balances 900, 900, 500. The ranks should be 1, 1, 3. Test a join with `a.balance <= b.balance` and `count`, and a join with `<` and `1 + count`.

:::step{why="<= counts the row itself and its equals."}
The two on top both count 2. Rank 2, wrong.
:::

:::step{why="With < the first ones have no partner."}
An inner join drops them. They have no rank at all.
:::

:::answer
**Both are wrong.** `1 + (SELECT count(*) FROM account b WHERE b.balance > a.balance)` in `SELECT` gives 1, 1, 3.
:::

:::machine{#fig-ex-rank spec="sql-06-ex-rank" depth="quick"}
:::
::::

:::pyq{id="cse-2005-cs-77" view="row" title="Fewer than five books are dearer" tests="fig-top" depth="quick"}
:::
:::pyq{id="cse-2006-cs-67" view="row" title="Ranks from two self-joins" tests="ex-rank" depth="quick"}
:::
:::practice{id="nx-sql-06-03-q01" view="row" title="Fewer than three are larger, with ties" depth="quick"}
:::
:::practice{id="nx-sql-06-03-q02" view="row" title="A missing alias" depth="quick"}
:::
:::solve{id="nx-sql-06-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-03-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-03-s03" view="row" depth="quick"}
:::

## EXISTS: is there any?

**Picture it:** you look for one open shop in a street. At the first open door you stop. What it sells, and whether there are more, does not matter: the answer is yes.

:::machine{#fig-exists spec="sql-06-exists" depth="quick"}
:::

**Rule:** `EXISTS (query)` is **true** when the query gives at least one row, and **false** when it gives none. It is never unknown. What stands after the inner `SELECT` plays no part: `*`, `1` or `NULL`, all the same.

So these ask the same: `EXISTS (…)`, `(SELECT count(*) …) > 0`, and, when the bridge is one column, `IN`.

::::example{#ex-walk-exists level="medium" title="Row by row" depth="quick"}
`R(a)` holds 1, 2, 2, 3 and `S(a, ok)` holds (2, no), (2, yes), (3, no). What prints `SELECT a FROM R WHERE EXISTS (SELECT * FROM S WHERE S.a = R.a AND ok = 'yes')`?

:::step{why="Take the first row of R: is there a yes with a = 1?"}
No row for 1. False.
:::

:::step{why="Both rows with 2 ask, each for itself."}
(2, yes) is there. True, twice.
:::

:::step{why="Both conditions must hold in one row of S."}
3 is there, but with “no”. False.
:::

:::answer
**2, 2.** The repeats of `R` stay, the repeats of `S` play no part.
:::
::::

**Spot it:** “has at least one”, “with any”, “for whom there is a …”.

:::trick{#trick-first-hit title="Tick at the first hit" depth="quick"}
Go down the **outer** table. For each row look for one partner that fits, and tick at the first one.

- **Works when:** a column of the outer row stands inside. The number of rows is then at most the number of outer rows.
- **Fails when:** the two queries are not tied. Then every outer row gets the same answer.
- **Example:** Reservations in class AC: 0, 1, 5, 3. Older than 65 and known: 1 and 3.
:::

::::example{#ex-any view="row" level="easy" title="SELECT 1, SELECT *, SELECT NULL" adds="the inner SELECT list is not looked at" depth="quick"}
Which departments have at least one student? Does it matter what the inner `SELECT` prints?

:::step{why="EXISTS looks at the number of rows only."}
Even `SELECT NULL` gives a row, and a row is a yes.
:::

:::answer
**CS, EE and ME**, whatever you write after the inner `SELECT`.
:::

:::machine{#fig-ex-any spec="sql-06-ex-any" depth="quick"}
:::
::::

::::example{#ex-untied view="row" level="medium" title="Everybody has cancelled?" adds="a forgotten bridge makes the test all or nothing" depth="quick"}
A query should print the passengers who cancelled a booking. It prints all eight. What is missing?

:::step{why="Can the inner query run alone? Yes. That is suspicious."}
It asks “has **anybody** cancelled?”, and the answer is yes for every row.
:::

:::answer
**The bridge `b.pid = p.pid`.** With it only passenger 2, Ravi Kumar, is left.
:::

:::machine{#fig-ex-untied spec="sql-06-ex-untied" depth="quick"}
:::
::::

::::example{#ex-aggregate view="row" level="gate" title="EXISTS over a count" adds="an aggregate always gives a row" depth="quick"}
`S` has no row that fits. Is `EXISTS (SELECT count(*) FROM S WHERE S.a = R.a)` true or false?

:::step{why="Without GROUP BY an aggregate gives one row, also over nothing."}
The inner answer is one row with the value 0.
:::

:::step{why="EXISTS counts rows and does not read them."}
There is a row. True.
:::

:::answer
**True for every row of `R`.** Write `EXISTS (SELECT * …)` or `(SELECT count(*) …) > 0`, not both at once.
:::
::::

:::pyq{id="cse-2010-cs-19" view="row" title="Reservations of passengers over 65" tests="fig-exists,ex-walk-exists" depth="quick"}
:::
:::pyq{id="cse-2025-2-cs-44" view="row" title="Four ways to find who takes course 1470" tests="fig-exists,ex-untied" depth="quick"}
:::
:::practice{id="nx-sql-06-03-q03" view="row" title="Which ones ask the same?" depth="quick"}
:::
:::practice{id="nx-sql-06-03-q04" view="row" title="EXISTS and an aggregate" depth="quick"}
:::
:::solve{id="nx-sql-06-03-s04" view="row" depth="quick"}
:::

## NOT EXISTS: none at all

**Picture it:** a customs officer looks for forbidden things in your bag. One of them, and you are stopped. If nothing is found you pass, also with an **empty** bag.

:::machine{#fig-none spec="sql-06-none" depth="quick"}
:::

**Rule:** `NOT EXISTS (…)` is true when the inner query finds **no** row. If the inner query looks for the **bad** rows, `NOT EXISTS` means: **all are good, or there are none**.

A row whose test is unknown is no hit. So a `NULL` in the inner table does no harm here, unlike with `NOT IN`.

::::example{#ex-all-good level="medium" title="Turn “all” into “no bad one”" depth="quick"}
Which trains have on **every** day a free seat (`seats_left > 0`) ?

:::step{why="SQL has no word for “every row”. Say what would spoil it."}
Bad is a day with `seats_left = 0`.
:::

:::step{why="Look for a bad row of this train."}
`NOT EXISTS (SELECT * FROM run r WHERE r.train_no = t.train_no AND r.seats_left = 0)`
:::

:::answer
**29102, 29206 and 29311.** 29101, 29205 and 29417 each have a day with 0. A train without any run would be printed too.
:::
::::

**Spot it:** “none of”, “never”, “no … who”, and “**all** of their …”. A `NOT EXISTS` with `<>` inside is nearly always an “all”.

:::trick{#trick-bad-row title="Read the inner query as “a bad one”" depth="quick"}
Turn the inner condition into a short noun: “a customer who is not GOOD”. Then: there is **no** such customer.

- **Works when:** the inner condition is the opposite of what is wanted: `<>` for `=`, `>=` for `<`.
- **Fails when:** somebody has no rows. This person passes as well, so look for “at least one” in the question.
- **Example:** No one in department 5 earns as much or more: higher than **all** of them.
:::

::::example{#ex-nobody view="row" level="easy" title="The department without a student" adds="the plain “there is none”, with a NULL about" depth="quick"}
Print the departments without a student. Zoya's `dept_id` is `NULL`. Does that matter?

:::step{why="NULL = 'CH' is unknown, so Zoya is no hit for Chemistry."}
The search for Chemistry finds nobody.
:::

:::answer
**Chemistry.** `dept_id NOT IN (SELECT dept_id FROM student)` would print nothing, because of Zoya.
:::

:::machine{#fig-ex-nobody spec="sql-06-ex-nobody" depth="quick"}
:::
::::

::::example{#ex-safe view="row" level="medium" title="The free seat, found" adds="NOT IN and NOT EXISTS differ on NULL" depth="quick"}
In [the lesson on `IN`](lesson:in-any-all) `NOT IN` lost the free seat S3-42. Write the question with `NOT EXISTS`.

:::step{why="Which row would spoil a seat? A booking with this seat number."}
`b.seat_no = s.seat_no`. For the booking without a seat this is unknown: no hit.
:::

:::answer
**S3-42 is printed.** For “there is none”, take `NOT EXISTS`.
:::

:::machine{#fig-ex-safe spec="sql-06-ex-safe" depth="quick"}
:::
::::

::::example{#ex-anyone view="row" level="gate" title="More than anyone" adds="English any is often SQL ALL" depth="quick"}
“Who earns more than **anyone** in Sales?” One query uses `NOT EXISTS (… s.salary >= e.salary)`, the other `> ANY`. Which is right?

:::step{why="In this sentence “anyone” means whoever you pick: all of them."}
Nobody in Sales may have as much. That is the first query.
:::

:::step{why="> ANY is content with one."}
90000 is the smallest pay in Sales, so 6 people pass.
:::

:::answer
**`NOT EXISTS`: Anita and Bala.** The same as `> ALL`.
:::

:::machine{#fig-ex-anyone spec="sql-06-ex-anyone" depth="quick"}
:::
::::

:::pyq{id="cse-2014-3-cs-54" view="row" title="No customer who is not GOOD" tests="fig-none,ex-all-good" depth="quick"}
:::
:::pyq{id="cse-2007-cs-61" view="row" title="Higher than anyone in department 5" tests="ex-anyone" depth="quick"}
:::
:::practice{id="nx-sql-06-03-q05" view="row" title="Say it in words" depth="quick"}
:::
:::practice{id="nx-sql-06-03-q06" view="row" title="Four ways to say more than all" depth="quick"}
:::
:::solve{id="nx-sql-06-03-s05" view="row" depth="quick"}
:::

## UNIQUE: at most once

**Picture it:** you write a name on a card for every parcel somebody gets. If two cards have the same name, this person got at least two parcels.

:::machine{#fig-unique spec="sql-06-unique" depth="quick"}
:::

**Rule:** `UNIQUE (query)` is true when no two rows of the inner answer are equal: also for one row, and for none. So for a query that prints the same value for every hit, `UNIQUE` means **at most one**, and `NOT UNIQUE` **at least two**.

In PostgreSQL, MySQL and most others you count: `(SELECT count(*) …) <= 1`, or `> 1`.

::::example{#ex-three-counts level="medium" title="None, one, two" depth="quick"}
A passenger has 0, 1 or 2 bookings. What do `EXISTS`, `UNIQUE` and `NOT UNIQUE` say?

:::step{why="EXISTS wants one or more."}
False, true, true.
:::

:::step{why="UNIQUE wants no repeat. With 0 or 1 rows there can be none."}
True, true, false. `NOT UNIQUE` is the opposite: false, false, true.
:::

:::answer
**Exactly one** needs both: `EXISTS (…) AND UNIQUE (…)`. Or count, and write `= 1`.
:::
::::

**Spot it:** “at most one”, “more than one”, “at least two”, “exactly one”. Or the word `UNIQUE` in front of brackets.

:::trick{#trick-unique-count title="Turn UNIQUE into a count" depth="quick"}
Replace `NOT UNIQUE (…)` by “2 or more rows”, `UNIQUE (…)` by “0 or 1 row”.

- **Works when:** the inner query prints the same value for each hit, like the id of the outer row.
- **Fails when:** it prints something that differs, like an item code. Then many rows can still be unique.
- **Example:** The inner query prints the supplier's own id for each item in Nagpur. Not unique: two items or more.
:::

::::example{#ex-once view="row" level="easy" title="A class that only one train has" adds="exactly once, by counting a group" depth="quick"}
Which classes are offered by exactly one train?

:::step{why="(train_no, class) is the key of fare, so one row is one train."}
`GROUP BY class HAVING count(*) = 1`
:::

:::answer
**SL and 2A.** A group cannot have 0 rows, so “at most one” and “exactly one” are the same here.
:::

:::machine{#fig-ex-once spec="sql-06-ex-once" depth="quick"}
:::
::::

::::example{#ex-most-one view="row" level="medium" title="At most one, and none" adds="GROUP BY forgets who has nothing" depth="quick"}
Who has **at most one** confirmed booking? A group for each `pid` in `booking` gives Ravi, Imran and John. Who is missing?

:::step{why="Two passengers have no confirmed booking at all."}
They form no group, so `HAVING count(*) <= 1` does not see them.
:::

:::step{why="Start from the passengers, and count for each."}
`WHERE (SELECT count(*) FROM booking b WHERE b.pid = p.pid AND b.status = 'CNF') <= 1`
:::

:::answer
**The Ravi Kumar with number 6, and Zoya.** For them the count is 0.
:::
::::

::::example{#ex-supply view="row" level="gate" title="Two items, one of them in Nagpur" adds="a join inside UNIQUE" depth="quick"}
S1 supplies i1 and i2, S2 supplies i1 and i3. Only i1 and i2 are kept in Nagpur. Which supplier does `NOT UNIQUE` find?

:::step{why="The inner query joins supply with stock and keeps Nagpur."}
For S1 it prints S1, S1. For S2 it prints S2 once: i3 is in Pune.
:::

:::answer
**S1.** “Supplies two or more items” is short for: two or more items **that are kept in Nagpur**.
:::

:::machine{#fig-ex-supply spec="sql-06-ex-supply" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-69" view="row" title="Suppliers for the warehouse in Nagpur" tests="fig-unique,ex-supply" depth="quick"}
:::
:::practice{id="nx-sql-06-03-q07" view="row" title="Count the suppliers" depth="quick"}
:::
:::solve{id="nx-sql-06-03-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- A correlated subquery borrows a value of the outer row. Fill it in, and answer it row by row.
- “Fewer than n are higher” means the first n places. Equal values share a place.
- Write an alias before every column: a bare name means the inner table.
- `EXISTS` is true or false, and does not look at the inner `SELECT` list.
- `NOT EXISTS` (a bad one) means all are good, or there are none.
- For “there is none”, `NOT EXISTS` is safe with `NULL`; `NOT IN` is not.
- `NOT UNIQUE` means at least two. In PostgreSQL, count.
:::
