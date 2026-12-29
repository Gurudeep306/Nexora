---
id: in-any-all
subject: sql
chapter: queries-inside-queries
title: "IN, ANY and ALL"
order: 2
prerequisites: [scalar-subqueries]
pyq_topics: [db/sql]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.24 (Subquery Expressions) and 9.25 (Row and Array Comparisons)."
updated: "2026-12-29"
---

Train 29205 is cancelled. Everybody who has a booking on it must get a phone call. The phone numbers stand in `passenger`. The train number stands in `booking`.

So you ask `booking` first: who is on this train? The answer is not one value. It is **1, 3 and 5**. And `pid = (1, 3, 5)` makes no sense: a number cannot be equal to three numbers.

You know how to put **one value** in place of a subquery. This lesson is about a **list**.

GATE asks four things about a list. Is the value on it? Is it more than one of them, or more than all? What if the list is empty? And what if it holds a `NULL`?

:::why{#why}
- **The problem:** The condition for a row of `passenger` depends on many rows of `booking`.
- **The obvious way:** Write `=` in front of the brackets, as with one value.
- **Where it hurts:** With one passenger on the train it works. With three the query stops: “more than one row returned by a subquery”.
- **The idea:** Say in words how the value is to be compared with **many** values: with some of them, or with all of them.
:::

:::terms{#terms}
- **List:** The answer of a subquery with one column and any number of rows, also none.
- **x IN (list):** True when x is equal to some value of the list.
- **x > ANY (list):** True when at least one comparison is true. `SOME` is another word for `ANY`.
- **x > ALL (list):** True when no comparison fails.
- **x NOT IN (list):** True when x is different from every value of the list.
:::

## Three phone calls

:::machine{#fig-list spec="sql-06-list" depth="quick"}
:::

- The list was made **once**, before the first passenger was looked at.
- Each passenger asked one question: is my number there?
- The answer is yes or no. That is why nobody is printed twice.

## By hand, with the list beside you

1. Read the brackets alone: which `pid` have a booking on 29205? Write the list: 1, 3, 5.
2. Go down `passenger`. Tick every row whose `pid` is on your list.
3. Print the columns of the ticked rows.

First see it fail with `=`, then see it work with `IN`. Change the train number and press **How it runs**.

:::sql{#sql-equal db="railway" title="One number is not three numbers" expect="error"}
```sql
SELECT name, phone
FROM passenger
WHERE pid = (SELECT pid
             FROM booking
             WHERE train_no = 29205);
```
:::

:::sql{#sql-in db="railway" title="On the list, or not" guess="Who gets a call?"}
```sql
SELECT name, phone
FROM passenger
WHERE pid IN (SELECT pid
              FROM booking
              WHERE train_no = 29205)
ORDER BY pid;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Every test against a list is a row of small tests, one for each value. `ANY` joins them with **OR**: one true is enough. `ALL` joins them with **AND**: one false is enough to fail.
:::

:::world{#world}
- **A bank:** “Accounts on the list of blocked cards”, looked up at each payment.
- **A web shop:** “Customers who bought a lamp and are not on the list of those who already wrote a review”.
- **A school board:** “Schools whose lowest mark is above every mark of last year”.
- **When not to use it:** When you want to **print** something from the other table. A list only answers yes or no, so take a join.
:::

## IN: is it on the list?

**Picture it:** a guard at the gate with a sheet of numbers. You say your number, the guard looks down the sheet and says yes or no. Your number may stand there five times: you still go in once.

:::machine{#fig-in spec="sql-06-in" depth="quick"}
:::

**Rule:** `x IN (list)` means `x = a OR x = b OR …`, over all values of the list. Repeated values change nothing. A row of the outer table is kept once or not at all.

Two columns can be looked up together: `(pid, day) IN (SELECT pid, max(day) …)`. The pair must stand in **one** row of the list.

::::example{#ex-inside-out level="medium" title="From the inside out" depth="quick"}
Names of the passengers who paid something by card. The method of payment is in `payment`, the `pid` in `booking`, the name in `passenger`.

:::step{why="Begin with the table that knows the word “card”."}
`SELECT pnr FROM payment WHERE method = 'Card'` gives 4103, 4105 and 4112.
:::

:::step{why="The next table turns a pnr into a passenger."}
`SELECT pid FROM booking WHERE pnr IN (…)` gives 1, 3 and 7.
:::

:::step{why="The last one has the names."}
`SELECT name FROM passenger WHERE pid IN (…)`.
:::

:::answer
**Asha Verma, Meera Nair, John Mathew.** Each pair of brackets is one trip to one table.
:::
::::

**Spot it:** “who has a …”, “that belong to a … which …”. You print columns of one table, and the condition lives in another one.

:::trick{#trick-lists title="Write each list on the margin" depth="quick"}
Work out the innermost brackets, write the values beside the query, cross the brackets out, and go one level further out.

- **Works when:** the inner query uses only its own tables. Then its list is the same for every outer row.
- **Fails when:** a column of the outer table stands inside the brackets. Then each row has a list of its own.
- **Example:** Mark is coach 102, 102 trains team 10, team 10 has players 1 and 3. Three short lists.
:::

::::example{#ex-typed view="row" level="easy" title="A list you type yourself" adds="IN with typed values, and a NULL on the left" depth="quick"}
Print the students of CS and ME without writing `OR`. What happens to Zoya, who has no department?

:::step{why="A short list with known values needs no subquery."}
`WHERE dept_id IN ('CS', 'ME')`
:::

:::step{why="NULL = 'CS' is unknown, NULL = 'ME' is unknown."}
Unknown OR unknown is unknown. Zoya is not printed.
:::

:::answer
**Five students.** With `NOT IN ('CS', 'ME')` Zoya would be missing as well.
:::

:::machine{#fig-ex-typed spec="sql-06-ex-typed" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="medium" title="Who goes to Mumbai?" adds="a list inside a list" depth="quick"}
Print the names of all passengers with a booking on a train **to** Mumbai Central (`MMCT`).

:::step{why="Only train knows where a train goes."}
Innermost: trains with `to_code = 'MMCT'`. That is 29417.
:::

:::step{why="booking connects trains with passengers."}
Middle: `pid` of the bookings on 29417: 1 and 5.
:::

:::answer
**Asha Verma and Divya Rao.** Three tables, no join, no repeated name.
:::

:::machine{#fig-ex-three spec="sql-06-ex-three" depth="quick"}
:::
::::

::::example{#ex-pairs view="row" level="gate" title="The last booking of each passenger" adds="a pair is looked up as a pair" depth="quick"}
Print for passengers 1 to 3 the booking with the latest day. Why is `day IN (SELECT max(day) … GROUP BY pid)` wrong?

:::step{why="The latest day of one passenger is an ordinary day of another one."}
The list of days has forgotten whose day it is.
:::

:::step{why="Keep the owner beside the maximum."}
`(pid, day) IN (SELECT pid, max(day) FROM booking GROUP BY pid)`
:::

:::answer
**Pairs give 3 rows, days alone give 7.** Comparing pairs is correct SQL, not an error.
:::

:::machine{#fig-ex-pairs spec="sql-06-ex-pairs" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-45" view="row" title="The youngest player of Mark's team" tests="fig-in,ex-inside-out" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-54" view="row" title="The latest hire of each department" tests="ex-pairs" depth="quick"}
:::
:::pyq{id="it-2008-it-74" view="row" title="Schools with more than 200 students" tests="fig-in" depth="quick"}
:::
:::practice{id="nx-sql-06-02-q01" view="row" title="Repeated values on both sides" depth="quick"}
:::
:::practice{id="nx-sql-06-02-q02" view="row" title="Pairs, a tie and a NULL" depth="quick"}
:::
:::solve{id="nx-sql-06-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-02-s02" view="row" depth="quick"}
:::

## ANY and ALL

**Picture it:** bids at an auction: 1180 and 1490. You want to be above **one** of them: beat the smallest. You want to be above **all** of them: beat the largest.

:::machine{#fig-line spec="sql-06-line" depth="quick"}
:::

**Rule:** compare x with each value. `ANY` needs one true, `ALL` allows no false. So:

| Test | Same as | Because |
|---|---|---|
| `x > ANY (list)` | above the **smallest** | one that is smaller is enough |
| `x > ALL (list)` | above the **largest** | the hardest one decides |
| `x < ANY (list)` | below the **largest** | one that is larger is enough |
| `x < ALL (list)` | below the **smallest** | the hardest one decides |
| `x = ANY (list)` | `x IN (list)` | equal to some |
| `x <> ALL (list)` | `x NOT IN (list)` | different from every one |

The first four lines hold for a list that has values and no `NULL`.

::::example{#ex-dearest level="medium" title="The most without max" depth="quick"}
Print the train and class with the **highest** fare, using `ALL`.

:::step{why="The highest is at least as much as each of them."}
`amount >= ALL (SELECT amount FROM fare)`
:::

:::step{why="Would > do as well? The highest fare stands on the list too."}
2150 > 2150 is false. With `> ALL` nobody is printed.
:::

:::answer
**29417 in 2A.** With a tie, `>= ALL` prints all of the first ones.
:::
::::

**Spot it:** “more than **some**”, “more than at least one”: `ANY`. “More than **every**”, “no one has more”: `ALL`.

:::trick{#trick-minmax title="Swap the list for one number" depth="quick"}
`> ANY` is above the minimum, `> ALL` above the maximum. For `<` it is the other way round. Then count rows against one number.

- **Works when:** the list has at least one value and no `NULL`.
- **Fails when:** the list is empty: `ALL` is then true and `ANY` false, whatever x is.
- **Example:** German goals 16, 14, 11, 10, 10. `> ANY` means more than 10.
:::

::::example{#ex-top-all view="row" level="easy" title="With >= the winner stays" adds="the row is compared with itself" depth="quick"}
Go through `amount >= ALL (SELECT amount FROM fare)` for the row 2150 and for the row 1490.

:::step{why="All seven tests must be true."}
2150 is at least 540, 540, 1180, 1180, 310, 2150 and 1490. True.
:::

:::answer
1490 fails at one value, 2150. **One false is enough**, and the row goes.
:::

:::machine{#fig-ex-top-all spec="sql-06-ex-top-all" depth="quick"}
:::
::::

::::example{#ex-not-any view="row" level="medium" title="The trap <> ANY" adds="different from some is nearly always true" depth="quick"}
The list is 1180 and 1490, and x is 1180. Is `x <> ANY (list)` true?

:::step{why="One value that differs is enough for ANY."}
1180 <> 1490 is true. The whole test is true.
:::

:::step{why="NOT IN wants: different from every one."}
That is `<> ALL`.
:::

:::answer
**True, although 1180 is on the list.** As soon as the list holds two different values, `<> ANY` lets every number pass.
:::

:::machine{#fig-ex-not-any spec="sql-06-ex-not-any" depth="quick"}
:::
::::

::::example{#ex-some view="row" level="gate" title="More than some teacher of CS" adds="why the own group is taken out by hand" depth="quick"}
Which teachers of **other** departments earn more than **at least one** teacher of CS?

:::step{why="At least one: ANY. The smallest salary in CS is 70000."}
`salary > ANY (…)` keeps everybody above 70000: Meera and Leela.
:::

:::step{why="Meera is in CS and beats two colleagues."}
Only `dept_id <> 'CS'` takes Meera out.
:::

:::answer
**Leela**, with 80000. With `ALL` nobody would be left, because Meera earns 90000.
:::

:::machine{#fig-ex-some spec="sql-06-ex-some" depth="quick"}
:::
::::

:::pyq{id="cse-2015-3-cs-3" view="row" title="Theatres with the largest capacity" tests="fig-line,ex-dearest" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-46" view="row" title="Top scorers: ALL of Spain, ANY of Germany" tests="fig-line,fig-empty" depth="quick"}
:::
:::practice{id="nx-sql-06-02-q03" view="row" title="Above one, but not above all" depth="quick"}
:::
:::practice{id="nx-sql-06-02-q04" view="row" title="Which one is the same as IN?" depth="quick"}
:::
:::solve{id="nx-sql-06-02-s03" view="row" depth="quick"}
:::

## ALL of an empty list

**Picture it:** “All my cars are red”, says somebody without a car. You cannot show one that is not red, so the sentence is not false. SQL calls it **true**.

:::machine{#fig-empty spec="sql-06-empty" depth="quick"}
:::

**Rule:** over an empty list every `ALL` is **true** and every `ANY` is **false**. So `NOT IN` of nothing is true, and `IN` of nothing is false. `max` of nothing is `NULL`, and a comparison with it is unknown.

::::example{#ex-spain level="medium" title="Which half of the condition works?" depth="quick"}
How many fares fit `amount > ALL (fares in 1A) AND amount > ANY (fares in 3A)`?

:::step{why="Nobody sells 1A. The list is empty."}
The first half is true for all seven rows. Cross it out.
:::

:::step{why="3A costs 1180, 1180 and 1490. ANY needs only the smallest."}
The second half means `amount > 1180`.
:::

:::answer
**2**: the fares 2150 and 1490. The two fares of 1180 are not above 1180.
:::
::::

**Spot it:** the inner `WHERE` names a value that is not in the table: “country = 'Spain'”, “name = 'Arun'”. Look for it before you compare anything.

:::trick{#trick-breaker title="Look for the one that breaks it" depth="quick"}
Do not try to prove `ALL`. Look for one value on the list that makes the test false.

- **Works when:** the list has no `NULL`. If you find no breaker, `ALL` is true, also when there is no value at all.
- **Fails when:** a `NULL` is on the list. One test is unknown, and so is the whole.
- **Example:** `60 > ALL (ages of people called Arun in B)`. Nobody there is called Arun: true.
:::

::::example{#ex-empty-any view="row" level="easy" title="More than some, when there is none" adds="ANY of nothing is false" depth="quick"}
Is `1300 > ANY (no row)` true?

:::step{why="ANY needs one value for which the test is true."}
There is no value, so there is no such one.
:::

:::answer
**False.** Change `ANY` to `ALL` in the figure: the same empty list makes it true.
:::

:::machine{#fig-ex-empty-any spec="sql-06-ex-empty-any" depth="quick"}
:::
::::

::::example{#ex-null-all view="row" level="medium" title="A fare that is not known yet" adds="NULL on the list: unknown, unless a breaker decides" depth="quick"}
The list is 1180 and `NULL`. What is `2150 > ALL (list)`, and what is `1150 > ALL (list)`?

:::step{why="true AND unknown"}
For 2150 nothing breaks the test, but the `NULL` could. Unknown.
:::

:::step{why="false AND unknown"}
For 1150 the value 1180 breaks it already. False.
:::

:::answer
**Unknown, and false.** `WHERE` drops the row both times. `> (SELECT max(…))` would leave the `NULL` out and let 2150 pass.
:::

:::machine{#fig-ex-null-all spec="sql-06-ex-null-all" depth="quick"}
:::
::::

::::example{#ex-four view="row" level="gate" title="Four tests, one empty list" adds="all four words against nothing" depth="quick"}
`E` has no row. Which are true: `5 IN (E)`, `5 NOT IN (E)`, `5 = ALL (E)`, `5 <> ANY (E)`?

:::step{why="Turn each into ANY or ALL."}
`IN` is `= ANY`: false. `NOT IN` is `<> ALL`: true.
:::

:::step{why="The sign plays no part when nothing is compared."}
`= ALL`: true. `<> ANY`: false.
:::

:::answer
**The two with ALL: `NOT IN` and `= ALL`.** Even `NULL NOT IN (E)` is true, because no comparison is made.
:::
::::

:::pyq{id="cse-2012-cs-51" view="row" title="Older than every Arun of table B" tests="fig-empty,ex-null-all" depth="quick"}
:::
:::practice{id="nx-sql-06-02-q05" view="row" title="True statements about an empty list" depth="quick"}
:::
:::solve{id="nx-sql-06-02-s04" view="row" depth="quick"}
:::

## NOT IN, and the one NULL

**Picture it:** a list of taken seats, and one line is smudged. Is S3-42 free? It is not S3-41. It may be the smudged one. You cannot say yes for **any** seat.

:::machine{#fig-not-in spec="sql-06-not-in" depth="quick"}
:::

**Rule:** `x NOT IN (a, b)` means `x <> a AND x <> b`. One `NULL` makes one part unknown, so the whole can be false or unknown, but not true. **The answer is empty, and no message tells you.**

Two `NOT IN`, one inside the other, are read like any nested query: from the inside out. Give each list a name in words.

::::example{#ex-only level="medium" title="Turn two NOTs into words" depth="quick"}
What does this ask? Passengers `NOT IN` (those with a booking on a train `NOT IN` (trains from Delhi)).

:::step{why="The innermost list needs a name."}
“The trains from Delhi”.
:::

:::step{why="NOT IN this list: the other trains. The query collects who booked one of them."}
“Passengers with a booking that does **not** start in Delhi”.
:::

:::step{why="Take these away from everybody."}
“Passengers with **no** booking that starts elsewhere”.
:::

:::answer
**All their bookings start in Delhi**, or they have no booking at all. The last half of the sentence is the trap.
:::
::::

**Spot it:** “never”, “no one who”, “not a single”. And two `NOT IN` in a row usually mean “**only** …”, with the empty case thrown in.

:::trick{#trick-null-list title="May the list hold a NULL?" depth="quick"}
Before you trust `NOT IN`, look at the inner column. Is it a key, or `NOT NULL`?

- **Works when:** the column cannot be `NULL`, or the inner query says `IS NOT NULL`.
- **Fails when:** one row has no value there, like `seat_no` of a waiting booking. Then no row comes back.
- **Example:** `pid NOT IN (SELECT pid FROM booking)` is safe. The same with `seat_no` is not.
:::

:::trick{#trick-two-nots title="Test with somebody who has nothing" depth="quick"}
For two `NOT IN`, try three people: one with only good rows, one with a bad row, one without rows.

- **Works when:** you choose between sentences: each wrong one fails for one of the three.
- **Fails when:** no option fits all three. Then the printed options are not exact, and you take the nearest.
- **Example:** A supplier without parts is printed by “no blue part”, and not by “some part that is not blue”.
:::

::::example{#ex-never view="row" level="easy" title="Who has booked nothing?" adds="NOT IN on a safe column" depth="quick"}
Print the passengers without any booking.

:::step{why="Is the list safe? pid in booking is NOT NULL."}
`pid NOT IN (SELECT pid FROM booking)`
:::

:::answer
**Zoya Sheikh**, number 8. The list has thirteen values, and 8 is not among them.
:::

:::machine{#fig-ex-never spec="sql-06-ex-never" depth="quick"}
:::
::::

::::example{#ex-return view="row" level="medium" title="The query that always says nobody" adds="a column of the same table that is NULL for some rows" depth="quick"}
Which trains are **not** the return of another train? `train_no NOT IN (SELECT return_no FROM train)` prints nothing. Why?

:::step{why="Look at the list, not at the query."}
29311 and 29417 have no return train. The list holds two `NULL`s.
:::

:::answer
With `WHERE return_no IS NOT NULL` inside, **29311 and 29417** appear. Interviewers ask the same with managers: “who manages nobody?”
:::

:::machine{#fig-ex-return spec="sql-06-ex-return" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="gate" title="Two NOT IN on the trains" adds="the whole path, and the passenger without a booking" depth="quick"}
Work out who is printed by the query of the example above.

:::step{why="Trains from Delhi: 29101, 29205, 29417."}
Bookings on the others belong to passengers 2, 3, 4 and 7.
:::

:::step{why="Everybody else is printed, also somebody without a row in booking."}
1, 5, 6 and 8.
:::

:::answer
**Asha, Divya, the Ravi Kumar from Delhi, and Zoya**, who has never booked.
:::

:::machine{#fig-ex-twice spec="sql-06-ex-twice" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-55" view="row" title="Suppliers, and two NOT IN about blue" tests="ex-only,ex-twice" depth="quick"}
:::

:::note{#note-2009}
The options of this 2009 question are not exact. The query prints the suppliers of **no blue part**, also those who supply nothing. Option A, the accepted key, is the nearest one.
:::

:::practice{id="nx-sql-06-02-q06" view="row" title="NOT IN a list with a NULL" depth="quick"}
:::
:::practice{id="nx-sql-06-02-q07" view="row" title="Say it in words: two NOT IN" depth="quick"}
:::
:::solve{id="nx-sql-06-02-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-02-s06" view="row" depth="quick"}
:::

## IN or JOIN: the same rows?

**Picture it:** a class list and a pile of library cards. “Who has a card?” gives each name once. “Lay each card beside its owner” gives a name for **every card**.

:::machine{#fig-join spec="sql-06-join" depth="quick"}
:::

**Rule:** `IN` keeps an outer row once or not at all. A join gives it **once for each partner**. Both agree when no row has two partners: the other column is a key, or `DISTINCT` cleaned it **before** the join.

::::example{#ex-multiply level="medium" title="Count with a small table" depth="quick"}
R holds 1, 1, 2. S holds 1, 1, 3. How many rows give `SELECT * FROM R WHERE a IN (SELECT a FROM S)` and the join on `a`?

:::step{why="IN asks each row of R once."}
1 yes, 1 yes, 2 no: 2 rows.
:::

:::step{why="In the join each 1 of R meets both 1s of S."}
2 × 2 = 4 rows.
:::

:::answer
**2 and 4.** `SELECT DISTINCT` on the join gives 1: it also removes the repeat that was in R from the start.
:::
::::

**Spot it:** “which queries always give the same rows?”, or a sum that is too large after a join.

:::trick{#trick-partners title="Count partners, not matches" depth="quick"}
For each outer row ask: how many partners? `IN` turns that number into 0 or 1. A join keeps it.

- **Works when:** you compare the **number** of rows. For the join add up the partners, for `IN` count the rows with one or more.
- **Fails when:** the query prints only some columns with `DISTINCT`. Then you count values.
- **Example:** A student with 3 courses who has paid: 3 rows from the join, 1 from `paid … IN (enrolled)`.
:::

::::example{#ex-key view="row" level="easy" title="When a join repeats nothing" adds="from the many side to the key, both are equal" depth="quick"}
Print the bookings on trains that start in Mumbai, once with `IN` and once with a join.

:::step{why="How many trains can one booking have?"}
`train_no` is the key of `train`: exactly one.
:::

:::answer
**The same two rows.** From a foreign key to a key a join is as safe as `IN`.
:::

:::machine{#fig-ex-key spec="sql-06-ex-key" depth="quick"}
:::
::::

::::example{#ex-distinct view="row" level="medium" title="DISTINCT is no safe repair" adds="two people with one name" depth="quick"}
Names of the passengers of train 29101 on 15 January. Somebody writes a join with `SELECT DISTINCT p.name`.

:::step{why="Who is on the train?"}
Passengers 1, 2 and 6. Numbers 2 and 6 are both called Ravi Kumar.
:::

:::answer
`IN` prints **three** names, the join with `DISTINCT` only **two**. A real passenger has vanished.
:::

:::machine{#fig-ex-distinct spec="sql-06-ex-distinct" depth="quick"}
:::
::::

::::example{#ex-derived view="row" level="gate" title="The join that is always equal to IN" adds="DISTINCT in the right place" depth="quick"}
Which join always gives the same rows as `SELECT * FROM R WHERE a IN (SELECT a FROM S)`?

:::step{why="The repeats of S do the harm. Remove them, and only them."}
`(SELECT DISTINCT a FROM S) t` has each value once.
:::

:::step{why="Now each row of R has at most one partner."}
`SELECT R.* FROM R JOIN (SELECT DISTINCT a FROM S) t ON R.a = t.a`
:::

:::answer
**`DISTINCT` inside, before the join.** Outside it would also delete repeats that belong to R.
:::
::::

:::pyq{id="cse-2014-2-cs-54" view="row" title="Which join is always equal to IN?" tests="ex-derived,ex-multiply" depth="quick"}
:::
:::pyq{id="cse-2006-cs-68" view="row" title="Four queries on enrolled and paid" tests="fig-join,ex-multiply" depth="quick"}
:::
:::pyq{id="it-2005-cs-68" view="row" title="Rows of SQL against rows of algebra" tests="ex-multiply" depth="quick"}
:::
:::practice{id="nx-sql-06-02-q08" view="row" title="How many rows more has the join?" depth="quick"}
:::

:::summary{#summary}
- `IN` asks: on the list? Each outer row stays once or not at all.
- Look up a pair as a pair: `(a, b) IN (SELECT a, max(b) … GROUP BY a)`.
- `> ANY` is above the smallest, `> ALL` above the largest.
- An empty list: `ALL` and `NOT IN` are true, `ANY` and `IN` are false.
- One `NULL` on the list, and `NOT IN` prints no row.
- Read two `NOT IN` from the inside out, and test with somebody who has no rows.
- A join repeats a row for each partner. `DISTINCT` helps before the join, not after it.
:::
