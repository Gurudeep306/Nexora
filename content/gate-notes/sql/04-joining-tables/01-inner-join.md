---
id: inner-join
subject: sql
chapter: joining-tables
title: Joining two tables
order: 1
prerequisites: []
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 2.6 (Joins Between Tables) and 7.2.1 (The FROM Clause)."
updated: "2026-12-25"
---

The Aravalli Express leaves at 06:10. The chart at the coach door must say who sits where: “C1-12, Asha Verma”. One table knows the seats. Another knows the names.
**No table knows both.** Who puts them together?

So far every answer came out of a single table. From here on, one question may need two.

Scope: **GATE 2027**, and the most asked topic in SQL interviews.

:::why{#why}
- **The problem:** The chart needs seats with names. The seat stands in `booking`, the name in `passenger`.
- **The obvious way:** Write name and phone of the passenger into every booking. Then one table is enough.
- **Where it hurts:** Somebody with 40 bookings gets a new phone number. 39 rows are changed, one is forgotten. From that day the database says two different things.
- **The idea:** Keep each fact in one place only. Put the tables together when a question is asked, just for that question. This is a **join**.
:::

:::terms{#terms}
- **Join:** Making one table out of two, by putting rows of the first beside rows of the second.
- **Pair:** One row of the first table beside one row of the second.
- **Condition:** The test that says which pairs belong together. It stands after the word `ON`.
- **Partner:** A row of the other table with which the condition is true.
- **Foreign key:** A column whose value names a row of another table, as `booking.pid` names a passenger.
- **Alias:** A short name for a table inside one query: `booking b`.
:::

## One wide table, and the day it goes wrong

Take the obvious way for a moment. Each booking carries the name **and** the phone of the passenger. Then Asha gets a new number.

:::machine{#fig-wide spec="sql-04-wide" depth="quick"}
:::

- The clerk changed one booking. Nothing in the table stopped this.
- Now nobody can say which number is right. Both stand in the database.
- The cure is to write the phone **once**, in the row of the passenger.

But then the booking holds only a number, `pid`. How do we get back to “Asha Verma”?

## Follow the value, by hand

Do it on paper first. You want the name for booking 4101, and you have two lists.

:::machine{#fig-by-hand spec="sql-04-by-hand" depth="quick"}
:::

1. Read the value in the booking that points away: `pid` is 1.
2. Look in the other table for the row that has this value.
3. Put the two rows beside each other. Now seat and name stand in one line.
4. Do the same for the next booking.

That is the whole join. In SQL you say only **what** belongs together, and the database finds the rows:

:::sql{#sql-first db="railway" title="Each booking with the name"}
```sql
SELECT b.pnr, p.name, b.train_no, b.seat_no
FROM booking b
JOIN passenger p ON p.pid = b.pid;
```
:::

13 bookings, 13 rows. Asha stands in three of them. But of the 8 passengers one is missing: Zoya has never booked, so Zoya has no partner here. Keep this in mind: it is the most common surprise of a join.

:::intuition{#picture title="Keep this picture" depth="quick"}
Think of all possible pairs, then cross out the wrong ones. A database is cleverer than that and does not write them all down. But **the answer is always the same as if it had**.
:::

:::world{#world}
- **An order page:** The order keeps only a customer number and product numbers. Name, address and prices are joined in when the page is opened.
- **A bank statement:** Each payment holds an account number. The name of the shop comes from another table.
- **Reports at work:** Sales are kept by shop number and day. A join adds the city, and then sales can be added up by city.
- **When not to join:** If all columns you need stand in one table, a join only costs time, and may repeat rows.
:::

## Every pair: the cross product

**Picture it:** a shop sells a shirt in three colours and two sizes. How many different shirts must be on the shelf? Each colour is needed in each size. Nobody asks which colour belongs to which size: **all** pairs are wanted.

- This is what two tables give when no condition is written.
- SQL calls it `CROSS JOIN`. A comma between two tables means the same.

:::machine{#fig-cross spec="sql-04-cross" depth="quick"}
:::

**Rule:** $m$ rows and $n$ rows make $m \times n$ rows. The columns are **added**: $p$ columns and $q$ columns make $p + q$.

Read it aloud: every row on the left meets every row on the right, once. A row gets longer, because both rows stand in it side by side. If one table is empty, there is nobody to meet, and the answer is empty.

::::example{#ex-cross level="easy" title="Rows and columns" depth="quick"}
`r` has 4 rows and 3 columns, `s` has 5 rows and 2 columns. What does `SELECT * FROM r, s` give?

:::step{why="No condition is written, so every pair stays."}
$4 \times 5 = 20$ rows.
:::

:::step{why="The star keeps the columns of both tables, also when two have the same name."}
$3 + 2 = 5$ columns.
:::

:::answer
**20 rows and 5 columns.** Check: with 1 row in each table there is 1 pair, and $1 \times 1 = 1$.
:::
::::

**Spot it:** two tables in `FROM` with a comma or `CROSS JOIN`, and no condition that names both of them.

:::trick{#trick-multiply title="Multiply rows, add columns" depth="quick"}
Before you read any value, write down (rows × rows) and (columns + columns). In an exam this alone often leaves one option.

- **Works when:** no condition connects the two tables.
- **Fails when:** the join is `NATURAL` or uses `USING`. Then rows are filtered, and a common column is shown once.
- **Example:** 3 rows with 3 columns and 2 rows with 2 columns: 6 rows, 5 columns.
:::

::::example{#ex-empty view="row" level="easy" title="One table is empty" adds="nothing times something is nothing" depth="quick"}
Nobody has entered the sizes yet: `size` has 0 rows, `colour` has 3. What does `SELECT colour.name FROM colour, size` give?

:::step{why="Only a column of colour is asked, but the pairs are made first."}
$3 \times 0 = 0$ pairs.
:::

:::answer
**No rows.** The empty table removes everything, although not one of its columns is asked for.
:::

:::machine{#fig-ex-empty spec="sql-04-ex-empty" depth="quick"}
:::
::::

::::example{#ex-three-tables view="row" level="medium" title="A third table without a condition" adds="each further table multiplies again" depth="quick"}
A query joins 100 orders to their 100 customers correctly, giving 100 rows. Then somebody adds `, product` (500 rows) to `FROM` and forgets the condition. How many rows now?

:::step{why="The first join is one table of 100 rows. The new table meets all of it."}
$100 \times 500 = 50{,}000$.
:::

:::answer
**50,000 rows.** An answer that is far too long usually means a forgotten condition.
:::
::::

::::example{#ex-distinct view="row" level="gate" title="DISTINCT after a cross product" adds="DISTINCT takes away copies of both kinds" depth="quick"}
`r(w)` holds 1, 1, 2 and `s(y)` holds 7, 8. How many rows has `SELECT DISTINCT w FROM r, s`? Is the answer the same as `r`?

:::step{why="Each row of r is written once for every row of s."}
The pairs give w = 1, 1, 1, 1, 2, 2.
:::

:::step{why="DISTINCT compares the finished rows."}
Left are 1 and 2.
:::

:::answer
**2 rows**, but `r` has 3. DISTINCT has removed the copies that `s` made, and also the one that was in `r` from the start.
:::

:::machine{#fig-ex-distinct spec="sql-04-ex-distinct" depth="quick"}
:::
::::

:::pyq{id="cse-2000-a-2-25" view="row" title="When does r come back unchanged?" tests="fig-cross,ex-distinct,ex-empty" depth="quick"}
:::
:::pyq{id="it-2004-it-74" view="row" title="Rows and columns of a comma" tests="fig-cross,trick-multiply" depth="quick"}
:::
:::practice{id="nx-sql-04-01-q01" view="row" title="Rows and columns of a cross product" depth="quick"}
:::
:::practice{id="nx-sql-04-01-q02" view="row" title="Which change empties the answer?" depth="quick"}
:::

## Keep the pairs that fit: ON

**Picture it:** a cloakroom has 8 coats and 8 guests. Giving every coat to every guest makes 64 pairs, and 56 of them are nonsense. The number on the ticket says which pair is right.

- The ticket number is the value that both tables share.
- The condition after `ON` compares it. Only pairs for which it is **true** stay.

:::machine{#fig-on spec="sql-04-on" depth="quick"}
:::

**Rule:** `A JOIN B ON condition` gives the pairs for which the condition is true. A row without a partner is in no pair, so it is not in the answer.

What stands after `ON` is nearly always *foreign key = key*. A `NULL` in the foreign key is equal to nothing, so that row never finds a partner.

::::example{#ex-on level="easy" title="From the question to the query" depth="quick"}
Print the number of each train with the city where it arrives.

:::step{why="First find the tables. Each fact of the answer stands in exactly one."}
The number is in `train`, the city in `station`.
:::

:::step{why="Then the bridge: which column of one names a row of the other? Here two columns could."}
`from_code` and `to_code` both name a station. The question says **arrives**, so it is `to_code`.
:::

:::step{why="Now write it: tables, bridge, columns. SELECT is written first, but thought of last."}
`FROM train t JOIN station s ON s.code = t.to_code`, then `SELECT t.train_no, s.city`.
:::

:::answer
**6 rows**, one for each train: `to_code` is never `NULL`, so every train has a partner. Check: no train ends in Bhopal, and Bhopal is not in the answer.
:::
::::

**Spot it:** the answer needs columns, or a filter, from two tables. “Employees who work in **Calcutta**”: the name is here, the city is there.

:::trick{#trick-bridge title="Tables, bridge, filter, columns" depth="quick"}
Underline the facts in the question and write the table beside each. Then write the bridge between the tables, then the filters, then `SELECT`.

- **Works when:** each fact stands in one table and a foreign key connects them.
- **Fails when:** the tables do not touch. Then a third table lies between them, and its two bridges are needed.
- **Example:** “names on train 29311”: `passenger` and `booking`, bridge `pid`, filter `train_no`.
:::

::::example{#ex-no-seat view="row" level="easy" title="A booking without a seat" adds="a NULL finds no partner" depth="quick"}
Four bookings of one train are joined to its seats: `ON s.seat_no = b.seat_no`. Which booking is missing, and why?

:::step{why="The join looks for a seat whose number equals the value in the booking."}
4111 is on the waiting list and has `NULL` there. `NULL = 'C1-12'` is not true, and neither is any other comparison.
:::

:::answer
**4111.** An inner join drops it without any message.
:::

:::machine{#fig-ex-no-seat spec="sql-04-ex-no-seat" depth="quick"}
:::
::::

::::example{#ex-comma view="row" level="medium" title="The old way: a comma and WHERE" adds="ON and WHERE give the same rows in an inner join" depth="quick"}
Books and exams often write `FROM train t, station s WHERE s.code = t.to_code`. Is this another query?

:::step{why="The comma makes all pairs, and WHERE throws the wrong ones away."}
What stays are the pairs for which the condition is true, exactly as with `ON`.
:::

:::answer
**The same rows**, and for the database the same work. `JOIN … ON` is better to read, and you cannot forget the condition: PostgreSQL refuses a `JOIN` without it.
:::

:::machine{#fig-ex-comma spec="sql-04-ex-comma" depth="quick"}
:::
::::

::::example{#ex-forgotten view="row" level="gate" title="The bridge is forgotten" adds="a wrong query whose answer looks right" depth="quick"}
“Passengers from Mumbai with a confirmed seat on train 29311.” Somebody writes all the filters, but not `b.pid = p.pid`. What comes out?

:::step{why="Without the bridge every passenger from Mumbai meets every confirmed booking of the train."}
There is only one such booking, so nobody is repeated. The answer looks clean.
:::

:::step{why="But nobody asked whether the booking belongs to the passenger."}
Meera has no booking on this train, and is on the list.
:::

:::answer
**Imran and Meera.** Meera is wrong. In an exam, look for the bridge before you look at the filters.
:::

:::machine{#fig-ex-forgotten spec="sql-04-ex-forgotten" depth="quick"}
:::
::::

:::pyq{id="cse-1999-b-70-a" view="row" title="Employees who work in Calcutta" tests="fig-on,trick-bridge,ex-forgotten" depth="quick"}
:::
:::practice{id="nx-sql-04-01-q03" view="row" title="Who is not in the answer?" depth="quick"}
:::
:::practice{id="nx-sql-04-01-q04" view="row" title="Two filters and no bridge" depth="quick"}
:::

Now write them yourself. Your query is run on these tables, and on harder ones that you do not see at first.

:::solve{id="nx-sql-04-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-01-s04" view="row" depth="quick"}
:::

## How many rows come out?

This is the favourite question of interviewers and of GATE: two small tables, one join, and only a number as the answer.

**Picture it:** at a school party, everybody shakes hands with everyone in the other class who has the same first name. Two girls called Asha here and three there make 6 handshakes. The only Omar makes none.

- Each value is counted by itself.
- Nobody with another name matters.

:::machine{#fig-count spec="sql-04-count" depth="quick"}
:::

**Rule:** for each value, multiply how often it stands on the left by how often it stands on the right. Add these products: $\sum_v m_v \cdot n_v$. Leave out `NULL`.

A value that is missing on one side gives $m_v \cdot 0 = 0$. If the column on the right is a **key**, every $n_v$ is at most 1, so no row on the left can be repeated.

::::example{#ex-count level="medium" title="The classic interview question" depth="quick"}
Table `a` holds 1, 1, 2, NULL. Table `b` holds 1, 1, 1, 3, NULL. How many rows has `a JOIN b ON a.x = b.x`?

:::step{why="Take one value after the other. First 1: twice here, three times there."}
$2 \times 3 = 6$.
:::

:::step{why="2 and 3 stand on one side only."}
$1 \times 0 + 0 \times 1 = 0$.
:::

:::step{why="NULL = NULL is not true."}
0 pairs.
:::

:::answer
**6 rows**, more than either table has. Check: with one 1 on each side it would be 1.
:::
::::

**Spot it:** “the number of rows returned”, or two tables with repeated values.

:::trick{#trick-tally title="Make a tally of the values" depth="quick"}
Write the different values in a column. Beside each: how often left, how often right, the product. Add the last column.

- **Works when:** the condition is one equality, or several joined by AND: then take the values together.
- **Fails when:** the condition is `<`, `<>` or an OR. Then count the partners of each row.
- **Example:** left 5, 5, 6 and right 5, 6, 6: $2 \cdot 1 + 1 \cdot 2 = 4$.
:::

::::example{#ex-key view="row" level="easy" title="A foreign key meets its key" adds="against a key, no row can be repeated" depth="quick"}
13 bookings, 8 passengers. One passenger has never booked, and Asha has three bookings. How many rows has the join on `pid`?

:::step{why="pid is the key of passenger, so a booking has at most one partner. It is never NULL, so it has exactly one."}
Each of the 13 bookings gives one row.
:::

:::answer
**13 rows.** The number of passengers does not matter.
:::

:::machine{#fig-ex-key spec="sql-04-ex-key" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="medium" title="Repeated on both sides" adds="joining on a column that is a key on neither side" depth="quick"}
Somebody wants the price beside each booking and joins `booking` to `fare` on `train_no` alone. Train 29417 has 2 bookings and 2 fares, one for each class. The other 11 bookings are on trains with a single fare. How many rows?

:::step{why="train_no is repeated in both tables, so multiply train by train."}
$2 \cdot 2 = 4$ for 29417, and $11 \cdot 1 = 11$ for the others.
:::

:::answer
**15 rows** for 13 bookings. Two of them now stand there with a second, wrong price, and a sum of money would be too high. The key of `fare` is (`train_no`, `class`), so the class must be in the condition as well.
:::

:::machine{#fig-ex-both spec="sql-04-ex-both" depth="quick"}
:::
::::

::::example{#ex-bounds view="row" level="gate" title="The fewest and the most" adds="what keys promise, without seeing any row" depth="quick"}
`r(a, b)` has 200 rows, `s(b, c)` has 50. How many rows can `r JOIN s USING (b)` have? And if `b` is the key of `s`, and `r.b` is a foreign key to it that is never `NULL`?

:::step{why="Without keys everything is possible."}
No common value: 0. One single value everywhere: $200 \times 50 = 10{,}000$.
:::

:::step{why="With the key: at most one partner. With the foreign key: at least one."}
Each row of `r` has exactly one partner.
:::

:::answer
**0 to 10,000** without keys, and **exactly 200** with them.
:::
::::

:::practice{id="nx-sql-04-01-q05" view="row" title="Count the rows" depth="quick"}
:::
:::practice{id="nx-sql-04-01-q06" view="row" title="What the keys promise" depth="quick"}
:::
:::solve{id="nx-sql-04-01-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-01-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- A join puts rows of two tables beside each other. The answer is all pairs for which the condition is true.
- Without a condition: rows multiply, columns add. An empty table makes the answer empty.
- Tables, bridge, filter, columns: think in this order.
- A row without a partner disappears, and `NULL` never has a partner.
- Rows of the answer: for each value, left times right, then add.
- Against a key no row is repeated. Between two columns that are not keys, rows are multiplied.
:::
