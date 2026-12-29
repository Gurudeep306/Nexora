---
id: set-operations
subject: sql
chapter: queries-inside-queries
title: UNION, INTERSECT and EXCEPT
order: 5
prerequisites: [for-all]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.4 (Combining Queries), 7.5 (Sorting Rows) and 10.5 (UNION, CASE, and Related Constructs)."
updated: "2026-12-29"
---

Two trains are late: 29101 and 29205. Everybody with a booking on one of them must get a message. The office prints both lists, 4 lines and 3 lines, and sends 7 messages. Asha gets two of them, and so does Divya.

Then the office asks: who has **both** late trains? And who has **only** the first?

The two lists are finished. A join would put columns side by side. Here one list must be laid **on** the other.

:::why{#why}
- **The problem:** Two queries give lists of the same shape. We want one list from them.
- **The obvious way:** Print both, and compare them by eye.
- **Where it hurts:** Names come twice, and with a thousand lines nobody finds the common ones.
- **The idea:** Three words between two queries: `UNION`, `INTERSECT`, `EXCEPT`.
:::

:::terms{#terms}
- **UNION:** On the first list, on the second, or on both.
- **INTERSECT:** On both lists.
- **EXCEPT:** On the first list and not on the second. Oracle also calls it `MINUS`.
- **Set:** Every row at most once. The three words alone work with sets.
- **ALL:** Written behind the word: repeats count. A list with repeats is a **multiset** or bag.
- **Same shape:** The same number of columns, and types that fit, place by place.
:::

## One message, two lists

:::machine{#fig-message spec="sql-06-message" depth="quick"}
:::

- 4 lines and 3 lines, but 5 people.
- Two lists give four useful answers: either, both, only the first, only the second.
- For “only the second” put the second list first.

## By hand, value by value

1. Work out each query alone, and write its rows as a list.
2. For each different row ask: is it on the left? Is it on the right?
3. `UNION`: one yes is enough. `INTERSECT`: two yes. `EXCEPT`: yes on the left, no on the right.
4. Write each row that passes **once**.

Run it. Then change `UNION` to `INTERSECT`, to `EXCEPT`, and to `UNION ALL`, and look at the difference with **How it runs**.

:::sql{#sql-union db="railway" title="Everybody with a late train" guess="4 bookings and 3 bookings. How many rows?"}
```sql
SELECT pid FROM booking
WHERE train_no = 29101
UNION
SELECT pid FROM booking
WHERE train_no = 29205;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Two sheets of glass with names written on them, one laid over the other. `UNION`: any name you can see. `INTERSECT`: names that are written twice. `EXCEPT`: names on the first sheet with nothing behind them.
:::

:::world{#world}
- **A newsletter:** Customers from the shop and from the web page, everybody once: `UNION`.
- **Two copies of a table:** Which rows are in the old one and not in the new? `EXCEPT` finds every difference.
- **Attendance:** On the list of the course and at the exam: `INTERSECT`.
- **When not to use it:** When both lists come from one table and differ in one condition only. `WHERE … OR …` is shorter.
:::

## Both, either, only the first

**Picture it:** two guest lists for one party. The one at the door asks: is this name on the first list? Is it on the second?

:::machine{#fig-either spec="sql-06-either" depth="quick"}
:::

**Rule:** the two queries run on their own. Then **whole rows** are compared. The answer has no repeats, not even repeats that stood in one list only. Two `NULL`s count as the same value here.

`INTERSECT` is worked out **before** `UNION` and `EXCEPT`. Those two have the same rank and run from top to bottom. Brackets change that.

::::example{#ex-walk level="medium" title="Three words, by hand" depth="quick"}
`R` holds 1, 1, 2, 3 and `S` holds 2, 2, 4. What do `UNION`, `INTERSECT` and `EXCEPT` give, `R` first?

:::step{why="First take the repeats out: a set asks only whether a value is there."}
R: {1, 2, 3}. S: {2, 4}.
:::

:::step{why="Then compare."}
On either: 1, 2, 3, 4. On both: 2. Only in R: 1, 3.
:::

:::answer
**4 rows, 1 row and 2 rows.** The second 1 of `R` is gone in all three.
:::
::::

**Spot it:** “both … and …” about **different** rows, “either … or”, “but not”. In a query: two `SELECT`s of the same shape with one word between them.

:::trick{#trick-ids title="Mark ids, look up names last" depth="quick"}
Write the ids of each side as a small set. Do the operation on them. Only then read the names.

- **Works when:** the inner queries print a key, such as `did`.
- **Fails when:** they print names. Two people with one name fall together.
- **Example:** Red {22, 31, 64}, green {22, 31, 74}: both have 22 and 31.
:::

:::trick{#trick-place title="Linear search: the place is the price" depth="quick"}
To find a key from the top, the number of comparisons is the place of the hit. With no hit it is the whole list.

- **Works when:** the key comes once and the search stops at it.
- **Fails when:** every row that fits is wanted, by a column that can repeat. Then all rows are read.
- **Example:** Key 31 stands third in Drivers: 3 comparisons.
:::

::::example{#ex-and view="row" level="easy" title="AND is not “both”" adds="both conditions, but on two different rows" depth="quick"}
Who has booked 29101 **and** 29205? Why does `WHERE train_no = 29101 AND train_no = 29205` print nothing?

:::step{why="WHERE looks at one row at a time."}
One booking has one train number.
:::

:::answer
**Passengers 1 and 5**, with `INTERSECT`. The two conditions hold for two different bookings.
:::

:::machine{#fig-ex-and spec="sql-06-ex-and" depth="quick"}
:::
::::

::::example{#ex-null view="row" level="medium" title="EXCEPT is not afraid of NULL" adds="two NULLs are the same for set operations" depth="quick"}
Which trains are nobody's return train? `return_no` is `NULL` for two trains. Compare `NOT IN` and `EXCEPT`.

:::step{why="NOT IN with a NULL in the list is never true."}
No row at all.
:::

:::step{why="EXCEPT looks for an equal row, and does not use the = of WHERE."}
A `NULL` on the right removes only a `NULL` on the left.
:::

:::answer
**29311 and 29417**, with `EXCEPT`.
:::

:::machine{#fig-ex-null spec="sql-06-ex-null" depth="quick"}
:::
::::

::::example{#ex-first view="row" level="gate" title="Which word is first?" adds="INTERSECT binds more tightly" depth="quick"}
A = {1, 2, 5, 6}, B = {1, 3, 5}, C = {1, 5}. What is `A UNION B INTERSECT C`?

:::step{why="INTERSECT is worked out first, like a multiplication."}
B and C have {1, 5}.
:::

:::step{why="Then the union."}
{1, 2, 5, 6} with {1, 5} is {1, 2, 5, 6}.
:::

:::answer
**4 rows.** With brackets, `(A UNION B) INTERSECT C`, only 1 and 5 stay.
:::

:::machine{#fig-ex-first spec="sql-06-ex-first" depth="quick"}
:::
::::

:::pyq{id="it-2006-cs-84" view="row" title="A red car and a green car" tests="fig-either,ex-and" depth="quick"}
:::
:::pyq{id="it-2006-cs-85" view="row" title="How many comparisons?" tests="fig-either" depth="quick"}
:::
:::practice{id="nx-sql-06-05-q01" view="row" title="Three lists, two words" depth="quick"}
:::
:::practice{id="nx-sql-06-05-q02" view="row" title="Another way to write INTERSECT" depth="quick"}
:::
:::practice{id="nx-sql-06-05-q03" view="row" title="Count the comparisons" depth="quick"}
:::
:::solve{id="nx-sql-06-05-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-05-s06" view="row" depth="quick"}
:::

## With ALL: counting copies

**Picture it:** a tray with cups and a tray with saucers. Put them together one by one. What finds no partner stays over. Now it matters **how many** there are.

:::machine{#fig-copies spec="sql-06-copies" depth="quick"}
:::

**Rule:** if a row comes **m** times in the first list and **n** times in the second, the answer has it

- `UNION ALL`: m + n times;
- `INTERSECT ALL`: the smaller of m and n times;
- `EXCEPT ALL`: m − n times, but never below 0.

Without `ALL` it is 0 or 1. `UNION ALL` compares nothing, so it is also the fastest.

::::example{#ex-count-walk level="medium" title="A small table does it" depth="quick"}
`R` holds a, a, a, b and `S` holds a, b, b, c. How many rows does `R EXCEPT ALL S` have? And `R INTERSECT ALL S`?

:::step{why="Count m and n for each value."}
a: 3 and 1. b: 1 and 2. c: 0 and 1.
:::

:::step{why="m − n for EXCEPT ALL, never below 0."}
a: 2, b: 0, c: 0.
:::

:::step{why="The smaller number for INTERSECT ALL."}
a: 1, b: 1, c: 0.
:::

:::answer
**2 rows** (a, a) and **2 rows** (a, b). Without `ALL`, `R EXCEPT S` would be empty.
:::
::::

**Spot it:** the word `ALL` behind the operation, lists with repeats, or a sum or count over a `UNION`.

:::trick{#trick-mn title="Three columns: value, m, n" depth="quick"}
Write each different value once, with m and n beside it. Fill in the last column by the rule and add it up.

- **Works when:** the rows are compared as a whole. With two columns, the pair is the value.
- **Fails when:** the word is written without `ALL`. Then each value gives 0 or 1.
- **Example:** m = 3, n = 2: together 5, pairs 2, left over 1.
:::

::::example{#ex-sum view="row" level="easy" title="The lost money" adds="UNION in front of a sum loses equal amounts" depth="quick"}
Payments by UPI and by card are put together with `UNION` and added up: 5360. The bank has 9340. What went wrong?

:::step{why="Equal amounts are equal rows."}
540 came four times and 1180 three times. `UNION` kept one of each.
:::

:::answer
**Take `UNION ALL`: 9340.** For lists that are counted or added, equal rows are not repeats.
:::

:::machine{#fig-ex-sum spec="sql-06-ex-sum" depth="quick"}
:::
::::

::::example{#ex-six view="row" level="medium" title="Six answers from two lists" adds="all six operations side by side" depth="quick"}
`r` holds 1, 1, 1, 2, 2, 3 and `s` holds 1, 2, 2, 2, 4. How many rows does each of the six give?

:::step{why="m and n: 1 → 3, 1. 2 → 2, 3. 3 → 1, 0. 4 → 0, 1."}
With `ALL`: 6 + 5 = 11, then 1 + 2 = 3, then 2 + 0 + 1 = 3.
:::

:::step{why="Without ALL every value counts once."}
4, 2 and 1.
:::

:::answer
**11, 3, 3 with `ALL`, and 4, 2, 1 without.** Choose each word in the figure and check.
:::

:::machine{#fig-ex-six spec="sql-06-ex-six" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="gate" title="Adding and taking away" adds="a chain runs from top to bottom" depth="quick"}
Is `R UNION ALL S EXCEPT S` the same as `R`? And with `EXCEPT ALL`?

:::step{why="Without ALL one copy in S removes every copy."}
All values of `S` go, also the ones that `R` had. And repeats of the rest go too.
:::

:::step{why="With ALL: m + n − n = m."}
Every row of `R` is back, as often as before.
:::

:::answer
**Only with `EXCEPT ALL`.** In the figure `S` is the list of cities with a station.
:::

:::machine{#fig-ex-chain spec="sql-06-ex-chain" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-05-q04" view="row" title="Take away copy by copy" depth="quick"}
:::
:::practice{id="nx-sql-06-05-q05" view="row" title="Which counts are right?" depth="quick"}
:::
:::solve{id="nx-sql-06-05-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-05-s04" view="row" depth="quick"}
:::

## Columns, names and order

**Picture it:** two sheets of a form are laid on each other. What stands in the first box goes under the first box, whatever is printed above it.

:::machine{#fig-columns spec="sql-06-columns" depth="quick"}
:::

**Rule:** both queries need the **same number** of columns, and the types must fit place by place. Names do not matter: the answer takes the names of the **first** query. One `ORDER BY` stands after the last query and sorts the whole answer.

To sort or limit one part only, put it in brackets: `(SELECT … ORDER BY … LIMIT 3) UNION ALL (…)`.

::::example{#ex-shape-walk level="medium" title="Allowed or not?" depth="quick"}
`pid` is a number, `name` and `city` are texts. Which of these run: `pid UNION name`, `name UNION city`, `pid, name UNION pid`?

:::step{why="The first pair: a number under a text."}
The types do not fit. PostgreSQL stops with an error.
:::

:::step{why="The second pair: text under text."}
Allowed, even if names and cities in one column make little sense.
:::

:::step{why="The third pair: two columns and one."}
An error: the number of columns differs.
:::

:::answer
**Only the second.** Is something missing on one side, write `NULL` in its place.
:::
::::

**Spot it:** other column names on the two sides, a fixed text such as `'dept'` as a column, columns in changed order.

:::trick{#trick-whole-row title="The whole row is the value" depth="quick"}
Before you count, write the rows as pairs. Two of them fall together when **every** place is equal.

- **Works when:** both sides list the columns in the order you think.
- **Fails when:** the columns are swapped on one side. With equal types there is no error, only other pairs.
- **Example:** (1, 2) and (2, 1) are two different rows.
:::

::::example{#ex-label view="row" level="easy" title="One more column" adds="more columns, fewer equal rows" depth="quick"}
The late list with `pid` had 5 rows. Somebody adds `train_no` on both sides. How many now?

:::step{why="Asha's rows are (1, 29101) and (1, 29205)."}
They are not equal any more.
:::

:::answer
**7 rows.** The `UNION` now finds nothing to put together.
:::

:::machine{#fig-ex-label spec="sql-06-ex-label" depth="quick"}
:::
::::

::::example{#ex-names view="row" level="medium" title="One Ravi Kumar, or two?" adds="compare keys, not names" depth="quick"}
Passengers from Jaipur `INTERSECT` passengers from Delhi, by `name`: Ravi Kumar. Does this person live in both cities?

:::step{why="Only what the SELECT prints is compared."}
The names are equal. The numbers are 2 and 6.
:::

:::answer
**No, these are two people.** With `pid` the answer is empty.
:::

:::machine{#fig-ex-names spec="sql-06-ex-names-ids" depth="quick"}
:::
::::

::::example{#ex-ways view="row" level="gate" title="There and back" adds="the same table with its columns swapped" depth="quick"}
`SELECT from_code, to_code FROM train UNION SELECT to_code, from_code FROM train`. There are 6 trains, and four of them have a partner in the other direction. How many rows?

:::step{why="Which swapped pairs are there already?"}
NDLS and JP, NDLS and ADI, each in both directions: 4.
:::

:::step{why="New are only the two without a partner."}
ADI, MMCT and MMCT, NDLS.
:::

:::answer
**6 + 2 = 8.** `INTERSECT` in place of `UNION` gives the 4 that go both ways.
:::

:::machine{#fig-ex-ways spec="sql-06-ex-ways" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-05-q06" view="row" title="A name for ORDER BY" depth="quick"}
:::
:::practice{id="nx-sql-06-05-q07" view="row" title="Pairs and swapped pairs" depth="quick"}
:::
:::solve{id="nx-sql-06-05-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-05-s02" view="row" depth="quick"}
:::

:::summary{#summary}
- `UNION`: either. `INTERSECT`: both. `EXCEPT`: only the first.
- Without `ALL` no row comes twice. With `ALL`: m + n, the smaller one, m − n.
- `INTERSECT` comes before `UNION` and `EXCEPT`. Brackets decide otherwise.
- Two `NULL`s are the same here, so `EXCEPT` is safe where `NOT IN` is not.
- Columns meet by place. The first query gives the names, one `ORDER BY` ends it all.
- Compare keys, not names. For sums and counts take `UNION ALL`.
:::
