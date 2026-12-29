---
id: groups-after-joins
subject: sql
chapter: groups-and-totals
title: "Totals after a join"
order: 5
prerequisites: [having, inner-join]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.2.1 (The FROM Clause), 7.2.3 (GROUP BY and HAVING) and 7.8 (WITH Queries)."
updated: "2026-12-28"
---

The manager looks at the Western Night. “It earned 7280 rupees? We sold **two** tickets.”

Nobody made a typing mistake. The query ran without an error, and the other five trains are right. A join has put every payment into the table twice.

:::why{#why}
- **The problem:** A report needs totals from tables that hang together: bookings, payments, seats.
- **The obvious way:** Join everything, then write `GROUP BY` and `sum`.
- **Where it hurts:** A join makes one row for each **pair**. A payment that meets two rows is in the sum twice, and PostgreSQL finds nothing wrong with that.
- **The idea:** Bring each side to one row for each key **before** they meet. Then nothing can repeat.
:::

:::terms{#terms}
- **Fan-out:** One row becomes several, because it finds several partners in a join.
- **Fan trap:** Two lists hang on the same row, and a join pairs each entry of one with each entry of the other.
- **Grain:** What one row stands for: one payment, one booking, one train.
- **CTE:** A query with a name in front of the main query: `WITH t AS (…)`. You can use `t` like a table.
:::

## Where does the money come from?

The report shows the money each train earned. Somebody joined `fare` as well, to add the prices later. Compare the two sums for 29417.

:::machine{#fig-earned spec="sql-05-earned" depth="quick"}
:::

- Train 29417 has **two** fares, for the classes 2A and 3A. Each of its payments meets both.
- The other trains have one fare. There the same mistake does no harm, today.

Before any `sum` ask one question: **what does one row stand for now?** After the join with `fare` it is no longer one payment. It is one payment with one class.

:::sql{#sql-first db="railway" title="Look at the rows before you add"}
```sql
SELECT y.pay_id, y.amount, f.class
FROM booking b
JOIN payment y USING (pnr)
JOIN fare f USING (train_no)
WHERE train_no = 29417
ORDER BY y.pay_id, f.class;
```
:::

:::world{#world}
- **A shop:** One order has several items and several payments.
- **A hospital:** One patient has visits and prescriptions.
- **A course:** One student has marks and days of absence.
- **When not to worry:** Each join goes to a key, as from a payment to its booking. Then no row is repeated.
:::

## The fan trap

**Picture it:** two families meet, and everybody shakes hands with everybody of the other family. Two people and three people make six handshakes. If you count hands in place of people, you get six guests.

Our own bookings hold one seat each. So here is a group booking with several seats and several payments.

:::machine{#fig-fan spec="sql-05-fan" depth="quick"}
:::

**Rule:** if a row has $m$ partners in one list and $n$ in the other, the join gives $m \times n$ rows. Every value of the first list is then in the sum $n$ times, and every value of the second $m$ times.

::::example{#ex-check level="easy" title="Is this join dangerous?" depth="quick"}
You want `sum(y.amount)` from `payment`, joined with `booking` and `seat` on `train_no`. Is each payment still there once?

:::step{why="Follow the payment. It has one pnr, and this is the key of booking."}
One booking for each payment. Safe.
:::

:::step{why="The key of seat is (train_no, seat_no). train_no alone is not a key there."}
A train has two seats, so each payment is there twice.
:::

:::answer
**Dangerous.** The sum is doubled. A join is safe when its column is a key of the **other** table.
:::
::::

**Spot it:** a sum or a count, and two tables that both have many rows for the same thing.

:::trick{#trick-grain title="Is it a key over there?" depth="quick"}
For each `JOIN` ask: are the joined columns a key of the new table?

- **Works when:** yes. At most one partner is found, so no row is repeated.
- **Fails when:** two or more joins say no. Then fold first.
- **Example:** `booking` to `passenger` by `pid`: yes. `booking` to `seat` by `train_no`: no.
:::

::::example{#ex-seats view="row" level="easy" title="How many seats has train 29101?" adds="count of a key can be repaired with DISTINCT" depth="quick"}
Seats and bookings of one train are joined, and `count(s.seat_no)` says 8. The train has two seats. Repair it.

:::step{why="Two seats and four bookings make 8 pairs."}
Every seat is counted four times.
:::

:::answer
**`count(DISTINCT s.seat_no)`** gives 2, `count(DISTINCT b.pnr)` gives 4.
:::

:::machine{#fig-ex-seats spec="sql-05-ex-seats" depth="quick"}
:::
::::

::::example{#ex-distinct view="row" level="medium" title="Why not sum(DISTINCT amount)?" adds="DISTINCT compares amounts, not payments" depth="quick"}
It worked for the count. Does `sum(DISTINCT y.amount)` repair the money of train 29101?

:::step{why="Four people paid the same fare, 540."}
DISTINCT leaves one 540.
:::

:::answer
**No: 540 in place of 2160.** It is right only while all amounts differ. That makes it the worst kind of repair.
:::

:::machine{#fig-ex-distinct spec="sql-05-ex-distinct" depth="quick"}
:::
::::

::::example{#ex-extremes view="row" level="gate" title="Which totals stay right?" adds="max and min do not mind repeated rows" depth="quick"}
Payments are joined with fares. Which are still right: `max`, `sum`, `avg`, `count(DISTINCT pay_id)`?

:::step{why="A repeated row adds no new value."}
`max` and the count of the key stay.
:::

:::step{why="Only 29417 is doubled. So its high amounts weigh more than before."}
`sum` and `avg` change.
:::

:::answer
**`max` and `count(DISTINCT pay_id)`.** `avg` survives only if every row is repeated equally often.
:::

:::machine{#fig-ex-extremes spec="sql-05-ex-extremes" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-05-q01" view="row" title="What does the wrong sum print?" depth="quick"}
:::
:::practice{id="nx-sql-05-05-q02" view="row" title="Every row exactly twice" depth="quick"}
:::
:::solve{id="nx-sql-05-05-s01" view="row" depth="quick"}
:::

## Total first, then join

**Picture it:** two shops want to compare their sales of each month. They do not lay all receipts beside each other. Each shop adds up its own month, and then two numbers are compared.

:::machine{#fig-fold-first spec="sql-05-fold-first" depth="quick"}
:::

**Rule:** one CTE for each list, each with `GROUP BY` on the shared key. After that the key is unique on both sides, and the join puts one row beside one row.

::::example{#ex-repair level="medium" title="Repair the report of the manager" depth="quick"}
For each train: the cheapest fare and the money earned.

:::step{why="List one is fare. Fold it to one row for each train."}
`f AS (SELECT train_no, min(amount) AS cheapest FROM fare GROUP BY train_no)`
:::

:::step{why="List two is the payments of each train. The join with booking is safe, since pnr is a key there."}
`m AS (SELECT train_no, sum(y.amount) AS earned FROM booking JOIN payment y USING (pnr) GROUP BY train_no)`
:::

:::answer
`SELECT train_no, cheapest, earned FROM f JOIN m USING (train_no)`. Now 29417 shows **1490 and 3640**.
:::
::::

**Spot it:** one line for each thing, with totals from **two different** lists.

:::trick{#trick-two-lists title="One WITH for each list" depth="quick"}
Underline the totals. Each list a total comes from gets its own `WITH … GROUP BY key`. The main query only joins.

- **Works when:** all lists share the key.
- **Fails when:** a key is missing in one list. `JOIN` loses it; use `LEFT JOIN` and `coalesce(…, 0)`.
- **Example:** seats from `seat`, money from `payment`: two CTEs.
:::

::::example{#ex-one-side view="row" level="easy" title="When no folding is needed" adds="a join to a key adds columns, never rows" depth="quick"}
Payments joined with bookings and passengers: is `sum(y.amount)` still right?

:::step{why="Both joins look for a key: pnr in booking, pid in passenger."}
13 rows before, 13 rows after.
:::

:::answer
**Yes.** Group it by city, by name or by train, just as you like.
:::

:::machine{#fig-ex-one-side spec="sql-05-ex-one-side" depth="quick"}
:::
::::

::::example{#ex-nobody view="row" level="medium" title="Who is missing in the list?" adds="a folded list has no row for an empty group" depth="quick"}
Print what each passenger paid. Zoya has no booking, and she is not in the answer. Why?

:::step{why="She is in no group of the CTE, so JOIN finds no partner for her."}
There is no row with a 0. There is no row at all.
:::

:::answer
**`LEFT JOIN` from passenger, and `coalesce(paid, 0)`.**
:::

:::machine{#fig-ex-nobody spec="sql-05-ex-nobody" depth="quick"}
:::
::::

::::example{#ex-beside view="row" level="gate" title="One payment and its train" adds="join the total back to the single rows" depth="quick"}
For each payment: how many percent of the money of its train is it?

:::step{why="Two grains in one line: a payment, and the total of its train."}
Fold a copy to totals, then join it to the payments by `train_no`.
:::

:::answer
**59.1 and 40.9 percent on train 29417.** Each payment meets one total, so nothing repeats.
:::

:::machine{#fig-ex-beside spec="sql-05-ex-beside" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-05-q03" view="row" title="Rows after folding" depth="quick"}
:::
:::solve{id="nx-sql-05-05-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-05-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-05-s04" view="row" depth="quick"}
:::

## Totals of totals

**Picture it:** a building with floors. On the ground floor stand the single rows. On the first floor there is one number for each group. On the second floor there is one number for all groups. You cannot jump over a floor.

:::machine{#fig-two-floors spec="sql-05-two-floors" depth="quick"}
:::

**Rule:** each `GROUP BY` with its aggregate is one floor and needs one `SELECT`. The inner answer goes into `FROM` with a name, and its total gets a name too.

::::example{#ex-largest level="medium" title="How full is the fullest train?" depth="quick"}
What is the largest number of bookings on one train?

:::step{why="First floor: the number for each train."}
`SELECT count(*) AS n FROM booking GROUP BY train_no` gives 4, 1, 3, 1, 2, 2.
:::

:::step{why="Second floor: the largest of these."}
`SELECT max(n) FROM ( … ) AS t`
:::

:::answer
**4.** Check: the six numbers add up to 13, all bookings.
:::
::::

**Spot it:** two measuring words in a row: “the **average number** of”, “the **largest total**”.

:::trick{#trick-rows-groups title="Average size = rows ÷ groups" depth="quick"}
For the average **count** you need no count at all: divide the rows by the groups.

- **Works when:** every row is in exactly one group and is counted.
- **Fails when:** groups of size 0 matter. They are in no `GROUP BY`; start from the other table with a `LEFT JOIN`.
- **Example:** 13 bookings on 6 trains: $13 / 6 = 2.17$.
:::

::::example{#ex-nested view="row" level="easy" title="avg(count(*))" adds="an aggregate cannot stand inside another" depth="quick"}
Why does `SELECT avg(count(*)) … GROUP BY train_no` fail?

:::step{why="Two totals mean two floors, but there is one SELECT."}
“aggregate function calls cannot be nested”
:::

:::answer
**Put the count into a query in `FROM`.**
:::

:::machine{#fig-ex-nested spec="sql-05-ex-nested" depth="quick"}
:::
::::

::::example{#ex-two-avgs view="row" level="medium" title="The average of averages" adds="small groups weigh as much as large ones" depth="quick"}
UPI has 8 payments, Card 3, Cash 2. Is the average of the three averages the average payment?

:::step{why="Each method gets the weight 1/3, whether it has 8 payments or 2."}
799.58 against 783.85.
:::

:::answer
**No.** They agree only if all groups have the same size, or by chance.
:::

:::machine{#fig-ex-two-avgs spec="sql-05-ex-two-avgs" depth="quick"}
:::
::::

::::example{#ex-most view="row" level="gate" title="Which train earned the most?" adds="the owner of the largest total, with ties" depth="quick"}
`max(earned)` gives 3640. Which train is it?

:::step{why="The largest total is one value. Compare every total with it."}
`WHERE earned = (SELECT max(earned) FROM t)`
:::

:::answer
**29417.** If two trains are equal, both are printed. `LIMIT 1` would hide one.
:::

:::machine{#fig-ex-most spec="sql-05-ex-most" depth="quick"}
:::
::::

:::pyq{id="cse-2017-1-cs-23" view="row" title="The average size of a department" tests="fig-two-floors,trick-rows-groups" depth="quick"}
:::
:::practice{id="nx-sql-05-05-q04" view="row" title="The average of three totals" depth="quick"}
:::
:::practice{id="nx-sql-05-05-q05" view="row" title="A department with nobody" depth="quick"}
:::
:::practice{id="nx-sql-05-05-q06" view="row" title="The size of the largest group" depth="quick"}
:::
:::solve{id="nx-sql-05-05-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-05-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- A join makes one row for each pair. What stands there twice is added twice.
- A join is safe when its column is a key of the other table.
- `count(DISTINCT key)` repairs a count. `sum(DISTINCT amount)` repairs nothing.
- Totals from two lists: one `WITH … GROUP BY` for each, then join.
- `LEFT JOIN` and `coalesce` bring back those who are in no group.
- A total of totals needs a query in `FROM`. Average size = rows ÷ groups.
:::
