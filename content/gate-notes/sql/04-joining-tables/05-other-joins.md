---
id: other-joins
subject: sql
chapter: joining-tables
title: Natural, USING, and joins without equality
order: 5
prerequisites: [self-joins]
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built. The refund rule is made up for this lesson."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.2.1 (The FROM Clause) and 9.9 (Date/Time Functions, OVERLAPS), the MySQL 8.4 manual (JOIN Clause), and Microsoft's open specification of SQL Server's support for the standard (feature F401)."
updated: "2026-12-29"
---

You cancel a ticket 30 hours before the train leaves. How much do you get back? Suppose the rule says: under 12 hours nothing, 12 to 24 hours 50 percent, 24 to 48 hours 75 percent, more than that everything. **The number 30 stands in no table.** Which row is yours?

Scope: **GATE 2027**, where natural joins and pairs with `<=` are asked, and interviews, which love “do these two bookings overlap?”

:::why{#why}
- **The problem:** So far a partner had the **same** value. Here no value is the same.
- **The obvious way:** Write the rule into the query, as a long `CASE`.
- **Where it hurts:** When the rule changes, somebody must find and change every query.
- **The idea:** `ON` may hold any condition. Keep the rule in a table, and join with `>=` and `<`.
:::

:::terms{#terms}
- **Equi join:** A join whose condition is an equality.
- **Theta join:** A join with any comparison, such as `<` or `>=`.
- **Natural join:** An equi join on all columns that have the same name in both tables.
- **Half-open:** From 12 up to 24, with 12 inside and 24 outside.
:::

## Look it up by hand

:::machine{#fig-hand spec="sql-04-j-hand" depth="quick"}
:::

1. Take one number, here 30.
2. Go through the rule: is it at least the lower end, and below the upper end?
3. Write the percent of that row beside it.

:::sql{#sql-first db="empty" title="Three cancelled tickets and the rule"}
```setup
CREATE TABLE cancelled (pnr integer, hours numeric);
CREATE TABLE refund (from_h integer, to_h integer, percent integer);
INSERT INTO cancelled VALUES (4107, 18), (4110, 60), (4113, 30);
INSERT INTO refund VALUES (0, 12, 0), (12, 24, 50), (24, 48, 75), (48, 1000, 100);
```

```sql
SELECT c.pnr, c.hours, r.percent
FROM cancelled c
JOIN refund r
  ON c.hours >= r.from_h
  AND c.hours < r.to_h
ORDER BY c.pnr;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A join asks one question for every pair of rows: “do you two belong together?” The question may be “are you equal?”, but also “do you lie between?”, “are you not later?” or “do you touch?”
:::

:::world{#world}
- **Tax and tariffs:** An amount finds the band it falls into.
- **Shops:** A sale finds the price that was valid on that day.
- **Hotels and platforms:** A request finds the bookings that are in its way.
- **When not to:** If a key fits, use it. The database finds equal values much faster than values in between.
:::

## NATURAL JOIN and USING

**Picture it:** a helper joins your two lists while you are away. The helper cannot read what the lists mean, and matches **every heading that is spelled the same**.

- `USING (pnr)`: you name the shared column.
- `NATURAL JOIN`: the names decide.

:::machine{#fig-shared spec="sql-04-n-shared" depth="quick"}
:::

**Rule:** all shared columns must be equal. Each is printed once. No shared name: every pair.

::::example{#ex-cols level="medium" title="How many columns?" depth="quick"}
`seat(train_no, seat_no, class)` and `fare(train_no, class, amount)`. What does `seat NATURAL JOIN fare` compare, and how many columns does it have?

:::step{why="Only the names count, so write down those that stand in both."}
`train_no` and `class`.
:::

:::step{why="Both must be equal, exactly the key of fare."}
Each seat finds one fare: the one of its train and its class.
:::

:::step{why="A shared column is printed once."}
$3 + 3 - 2 = 4$ columns.
:::

:::answer
**4 columns**, and one row per seat. `USING (train_no, class)` says the same, and stays right when somebody adds a column.
:::
::::

**Spot it:** the words `NATURAL` or `USING`, or the sign $\bowtie$ without a condition.

:::trick{#trick-names title="Underline the shared names" depth="quick"}
Before you count rows, underline each name that stands in both tables. That is the whole `ON`.

- **Works when:** the names of the tables are given in the question.
- **Fails when:** a column was renamed with `AS` in a subquery. Then the new name counts.
- **Example:** `emp(id, name)` and `dept(id, name)`: both `id` and `name` must be equal. Almost surely nothing is left.
:::

::::example{#ex-one view="row" level="easy" title="One shared name too many" adds="a second shared column empties the answer" depth="quick"}
In which building is each student's department? `student` and `department` share `dept_id`, and also `name`.

:::step{why="NATURAL JOIN takes both."}
A student would have to be called “Computer Science”.
:::

:::answer
**0 rows, and no error.** With `USING (dept_id)` it is right.
:::

:::machine{#fig-ex-one spec="sql-04-n-ex-one" depth="quick"}
:::
::::

::::example{#ex-none view="row" level="medium" title="No shared name at all" adds="without a common column nothing is compared" depth="quick"}
How many rows has `station NATURAL JOIN payment`, with 5 stations and 13 payments?

:::step{why="Look for a shared name: code, name, city, and pay_id, pnr, amount, method."}
There is none. So there is no condition.
:::

:::answer
**65 rows**: $5 \times 13$, a cross product. Again without any error.
:::
::::

::::example{#ex-split view="row" level="gate" title="Cut in two and joined again" adds="a natural join can give back more rows than there were" depth="quick"}
`trip(who, train, day)` has three rows. It is stored as `(who, train)` and `(train, day)`. Does the natural join give the table back?

:::step{why="The shared column is train. Count each value on both sides."}
29101: $2 \times 2 = 4$. 29311: $1 \times 1 = 1$.
:::

:::answer
**No: 5 rows instead of 3.** Two trips never took place. This is a **lossy** split. It is lossless when the shared column is a key of one part.
:::

:::machine{#fig-ex-split spec="sql-04-n-ex-split" depth="quick"}
:::
::::

:::pyq{id="cse-2011-cs-46" view="row" title="Loans and managers" tests="fig-shared,ex-split" depth="quick"}
:::
:::practice{id="nx-sql-04-05-q01" view="row" title="Columns of a natural join" depth="quick"}
:::
:::practice{id="nx-sql-04-05-q02" view="row" title="Rows of a natural join" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s02" view="row" depth="quick"}
:::

## Between two values

**Picture it:** a shelf with marked sections. Each book goes into the section whose marks lie around its number.

- The table of the rule has a lower and an upper end.
- Two comparisons together make the partner.

:::machine{#fig-bands spec="sql-04-b-bands" depth="quick"}
:::

**Rule:** take the lower end in, leave the upper end out: `x >= low AND x < high`. Let the next row begin where this one ends.

::::example{#ex-price level="medium" title="The price on that day" depth="quick"}
A lamp cost 700 until 1 March 2026, and 750 from then on. `price(item, amount, from_day, to_day)` keeps both. A lamp was sold on 1 March. At what price?

:::step{why="The price belongs to an item, so one part is still an equality."}
`p.item = s.item`
:::

:::step{why="The day of the sale lies in the time of the price. The first day is in, the last end is out."}
`AND s.day >= p.from_day AND s.day < p.to_day`
:::

:::step{why="The first price ends on the day on which the second begins. Test that day."}
700: 1 March < 1 March is false. 750: 1 March >= 1 March is true.
:::

:::answer
**750, once.** With `BETWEEN` the sale would be printed twice, with both prices.
:::
::::

**Spot it:** “slab”, “band”, “grade”, “valid from … to”, “the price at that time”.

:::trick{#trick-ends title="Test the ends" depth="quick"}
Try a value that lies exactly on an end, and one just before it. Each must find **one** row, not none and not two.

- **Works when:** every value should fall into exactly one row.
- **Fails when:** the last row has no upper end, stored as `NULL`. Then add `OR high IS NULL`.
- **Example:** rows 0–12 and 12–24 with `BETWEEN`: 12 finds two rows.
:::

::::example{#ex-lens view="row" level="easy" title="Step by step" adds="the same machinery as every inner join" depth="quick"}
Follow the three tickets through the query. How many pairs are tested?

:::step{why="Each ticket is held against each row of the rule."}
$3 \times 4 = 12$ pairs.
:::

:::answer
**12 tests, 3 matches.** The order of the rows plays no part.
:::

:::machine{#fig-ex-lens spec="sql-04-b-ex-lens" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="medium" title="Exactly on the end" adds="BETWEEN takes both ends, so touching rows both match" depth="quick"}
Ticket 4107 is cancelled exactly 12 hours before. What do the two conditions give?

:::step{why="Put 12 into both rows of the rule."}
0 to 12 and 12 to 24 both hold it with `BETWEEN`.
:::

:::answer
**Two rows with `BETWEEN`, one with `>=` and `<`.** A sum over the first list would pay twice.
:::

:::machine{#fig-ex-twice spec="sql-04-b-ex-twice" depth="quick"}
:::
::::

::::example{#ex-gap view="row" level="gate" title="Who falls through the rule?" adds="LEFT JOIN shows values for which there is no row" depth="quick"}
The rule is stored as 0–11, 12–23, 24–47, 48–1000, with `BETWEEN`. Which tickets get no answer?

:::step{why="Between 23 and 24 there is nothing, and hours need not be whole."}
23.5 is in no row. An inner join drops the ticket silently.
:::

:::step{why="Keep every ticket, and look for the empty partner."}
`cancelled c LEFT JOIN refund r ON … WHERE r.percent IS NULL`
:::

:::answer
**All that lie between two rows**, such as 23.5. Run this check whenever a rule has bands.
:::
::::

:::practice{id="nx-sql-04-05-q03" view="row" title="Count with BETWEEN" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s04" view="row" depth="quick"}
:::

## Everything up to this row

**Picture it:** a cash book. Beside each payment stands the total so far. To get it by hand, you add this line and all lines above it.

- `a` is the line you stand on, `b` runs over the lines up to it.
- Join, then add up each group of `a`.

:::machine{#fig-run spec="sql-04-c-run" depth="quick"}
:::

**Rule:** `JOIN t b ON b.k <= a.k GROUP BY a.k`. For $n$ different values the join has $\frac{n(n+1)}{2}$ rows.

::::example{#ex-third level="medium" title="The total after the third payment" depth="quick"}
Payments 1 to 4 are 540, 1180, 2150 and 540. Which rows make the total beside payment 3?

:::step{why="a is payment 3. b must not be later."}
`b.pay_id <= 3`: payments 1, 2 and 3.
:::

:::step{why="They have the same a, so GROUP BY puts them together."}
$540 + 1180 + 2150$
:::

:::answer
**3870.** The join has $1 + 2 + 3 + 4 = 10$ rows for four payments, and for a million payments half a billion. [A window function](lesson:over-and-partition) does it in one pass.
:::
::::

**Spot it:** “so far”, “running total”, “up to that date”, “rank” without a window function.

:::trick{#trick-triangle title="The triangle" depth="quick"}
The first row finds 1 partner, the second 2, the last $n$. So `<=` gives $\frac{n(n+1)}{2}$ rows, and `<` gives $\frac{n(n-1)}{2}$.

- **Works when:** all values are different.
- **Fails when:** values repeat. Equal rows find each other, in both directions.
- **Example:** 5 different dates: 15 rows with `<=`, 10 with `<`.
:::

::::example{#ex-place view="row" level="easy" title="Which place?" adds="count the partners instead of adding them" depth="quick"}
Asha has 91 points, Ravi 64, Divya 95. Find the place of each.

:::step{why="My place is the number of people who have at least as many points, with me."}
`ON b.points >= a.points`, then `count(*)`.
:::

:::answer
**Divya 1, Asha 2, Ravi 3.**
:::

:::machine{#fig-ex-place spec="sql-04-c-ex-place" depth="quick"}
:::
::::

::::example{#ex-account view="row" level="medium" title="For each account alone" adds="an equality keeps the accounts apart" depth="quick"}
`move` holds deposits and withdrawals of several accounts. Print the balance after each one.

:::step{why="Money of B must not come into the balance of A."}
`ON b.acct = a.acct AND b.day <= a.day`
:::

:::answer
**A: 500, 300, 400. B: 900.**
:::

:::machine{#fig-ex-account spec="sql-04-c-ex-account" depth="quick"}
:::
::::

::::example{#ex-ties view="row" level="gate" title="Two on the same day" adds="equal values make extra pairs and equal totals" depth="quick"}
Three payments: 10 on day 1, then 20 and 30, both on day 2. How many rows has the join with `b.day <= a.day`, and what is the total beside the 20?

:::step{why="Each payment of day 2 finds all three, also the other one of its day."}
$1 + 3 + 3 = 7$ rows, not 6.
:::

:::answer
**7 rows, and 60 beside both.** For a total after each single payment, compare a key as well, such as `pay_id`.
:::
::::

:::pyq{id="cse-2000-b-22-a" view="row" title="The bank view" tests="fig-run,ex-account" depth="quick"}
:::
:::practice{id="nx-sql-04-05-q04" view="row" title="Rows, with equal values" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s06" view="row" depth="quick"}
:::

## Do two periods overlap?

**Picture it:** two trains and one platform. The second may come in as soon as the first has left. They are in each other's way only if **each comes before the other has gone**.

- Two periods can meet in many ways, but there are only two ways to miss: one ends before the other begins, or the reverse.

:::machine{#fig-overlap spec="sql-04-d-overlap" depth="quick"}
:::

**Rule:** `a.arr < b.dep AND b.arr < a.dep`. Each begins before the other ends.

::::example{#ex-derive level="medium" title="Where the rule comes from" depth="quick"}
List the cases in which two stays do **not** meet, and turn the sentence round.

:::step{why="This is easier than listing all the ways to meet."}
`a` has left before `b` comes: `a.dep <= b.arr`. Or `b` has left before `a` comes: `b.dep <= a.arr`.
:::

:::step{why="They overlap when neither is true. NOT turns OR into AND, and <= into >."}
`a.dep > b.arr AND b.dep > a.arr`
:::

:::answer
**`a.arr < b.dep AND b.arr < a.dep`.** The same two comparisons, read from the other side. It also covers one stay inside the other.
:::
::::

**Spot it:** “double booked”, “free between”, “at the same time”, “clash”.

:::trick{#trick-cross title="Crosswise" depth="quick"}
Compare **crosswise**: my begin with your end, your begin with my end. Never begin with begin.

- **Works when:** both periods have a begin and an end.
- **Fails when:** an end is still open, `NULL`. Write `coalesce(dep, 'infinity')` for a date.
- **Example:** 1 to 3 and 3 to 6: $1 < 6$ is true, $3 < 3$ is false. They only touch.
:::

::::example{#ex-touch view="row" level="easy" title="One leaves, one comes" adds="touching ends are not an overlap" depth="quick"}
Train A stands from 9 to 11, train B from 11 to 12, train C from 10 to 12. Which pairs are in each other's way?

:::step{why="Test crosswise, pair by pair."}
A and B: $9 < 12$, but $11 < 11$ is false. A and C: $9 < 12$ and $10 < 11$. B and C: $11 < 12$ and $10 < 12$.
:::

:::answer
**A with C, and B with C.** If a platform needs time between two trains, add it to the end.
:::
::::

::::example{#ex-free view="row" level="medium" title="Which platform is free?" adds="search what is in the way, and keep who has nothing" depth="quick"}
A train wants a platform from 3 to 6. Which can it have?

:::step{why="A stay is in the way if it overlaps 3 to 6."}
`s.arr < 6 AND 3 < s.dep`, in `ON`.
:::

:::step{why="Free is a platform without such a stay."}
`LEFT JOIN … WHERE s.train IS NULL`
:::

:::answer
**2 and 3.** Platform 2 has a stay, but only from 7. Platform 3 has none at all.
:::

:::machine{#fig-ex-free spec="sql-04-d-ex-free" depth="quick"}
:::
::::

::::example{#ex-double view="row" level="gate" title="Find the double bookings" adds="overlap, self join and pairs in one query" depth="quick"}
Which trains stand on the same platform at the same time? Each pair once.

:::step{why="Two rows of one table, so a self join. The place must be equal."}
`b.plat = a.plat AND a.train < b.train`
:::

:::step{why="And the times cross."}
`a.arr < b.dep AND b.arr < a.dep`
:::

:::answer
**29206 and 29417**, on platform 1 from 7 to 8. 29101 comes at 7 too, but on platform 2.
:::

:::machine{#fig-ex-double spec="sql-04-d-ex-double" depth="quick"}
:::
::::

:::practice{id="nx-sql-04-05-q05" view="row" title="The right test" depth="quick"}
:::
:::practice{id="nx-sql-04-05-q06" view="row" title="Count the clashes" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-05-s08" view="row" depth="quick"}
:::

:::summary{#summary}
- `ON` may hold any condition, not only an equality.
- `NATURAL JOIN` compares every shared name. No shared name: a cross product.
- `USING (x)` names the column yourself. Prefer it. SQL Server has no `NATURAL JOIN`.
- Bands: `x >= low AND x < high`. Test the ends.
- So far: join with `b.k <= a.k` and group by `a`. That is $\frac{n(n+1)}{2}$ rows.
- Overlap: compare crosswise, `a.arr < b.dep AND b.arr < a.dep`.
- Free means: nothing overlaps. `LEFT JOIN` and `IS NULL`.
:::
