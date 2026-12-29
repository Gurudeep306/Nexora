---
id: null-logic
subject: sql
chapter: choosing-rows
title: "NULL, three answers and duplicates"
order: 3
prerequisites: [how-a-query-runs]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.1, 9.2, 9.21 (aggregates), 5.5 (constraints) and 7.8; MySQL 8.4 manual, sections 5.3.4.6 and 14.4.2."
updated: "2026-12-28"
---

A new phone company gives everybody a new number, except the owner of 90000 11003. The office prints the list “all others”: `phone <> '90000 11003'`.
**Eight passengers, one exception, and only six names on the list.** One person has vanished without any error.

It is Imran, whose phone number is not known. Today you learn what a database answers when it cannot know.

Scope: **GATE 2027**. This small word is behind many past questions and even more bugs.

:::why{#why}
- **The problem:** Imran has a phone, but nobody wrote the number down. What should stand in the cell?
- **The obvious way:** Write 0, or an empty text, or “none”.
- **Where it hurts:** 0 is a number like any other. It would be added up, compared and printed on tickets.
- **The idea:** A mark that is no value at all: `NULL`, “not known”.
- **The price:** A question about an unknown value has an unknown answer. So a condition has three possible answers.
:::

:::terms{#terms}
- **NULL:** The mark for a value that is missing or not known.
- **Unknown:** The third answer of a condition, beside true and false.
- **IS NULL:** The test “is there no value?”. Its answer is always true or false.
- **IS DISTINCT FROM:** “Different”, with `NULL` counted as a value.
- **COALESCE:** `coalesce(x, 0)` gives `x`, or 0 when `x` is `NULL`.
- **Duplicate:** A row that is the same as another one.
:::

## Ask Imran’s row

Somebody asks you: “Is Imran’s number different from 90000 11003?”

1. If the number is 90000 11008, the answer is yes.
2. If the number is 90000 11003, the answer is no.
3. You do not know the number. So the honest answer is: **I do not know.**

`WHERE` lets only those rows through for which the answer is a clear yes. “I do not know” is not a yes.

:::sql{#sql-first db="railway" title="All others?" guess="8 passengers, one of them has this number. How many rows?"}
```sql
SELECT pid, name, phone
FROM passenger
WHERE phone <> '90000 11003';
```
:::

:::world{#world}
- **A health form:** “Allergies” is empty. That means nobody asked, not that there are none.
- **A sale without a customer:** Paid in cash. `customer <> 17` will not show it.
- **Survey averages:** People who gave no answer are left out of `avg`. Counting them as 0 gives another result.
- **A list for a letter:** The rows with `NULL` are the ones nobody notices, because nothing reports an error.
:::

## What a comparison with NULL gives

**Picture it:** a closed envelope holds a number. Someone asks: is it 7? Is it more than 7? Is it the same as in that other closed envelope? To each question you can only say: I do not know.

- `=`, `<>`, `<`, `>` with a `NULL` on one side give **unknown**.
- Calculations with `NULL` give `NULL`: `NULL + 50`, `'Seat ' || NULL`.

:::machine{#fig-null-test spec="sql-02-null-test" depth="quick"}
:::

**Rule:** a comparison with `NULL` is unknown, also `NULL = NULL`. `WHERE` keeps a row only when its condition is **true**.

::::example{#ex-first level="easy" title="Imran, judged" depth="quick"}
Imran’s phone is `NULL`. The condition is `phone <> '90000 11003'`.

:::step{why="Put the cell into the condition."}
`NULL <> '90000 11003'`
:::

:::step{why="One side is NULL."}
The answer is unknown.
:::

:::answer
Unknown is not true, so the row goes. 7 rows have a number, one of them is the exception: **6 rows** stay.
:::
::::

**Spot it:** a table with `NULL` in the question, and a condition on this column. The examiner put it there for a reason.

:::trick{#trick-null-first title="Cross out the NULL rows first" depth="quick"}
Before you test a comparison, cross out every row with `NULL` in this column. Then test the others as usual.

- **Works when:** the condition is one comparison, or several joined with `AND`.
- **Fails when:** an `OR` is there, or `IS NULL`. Then the row may be saved by another part.
- **Example:** `x < 10` on 3, 12, `NULL`: cross out `NULL`, only 3 stays.
:::

::::example{#ex-self view="row" level="easy" title="Equal to itself?" adds="a column compared with itself" depth="quick"}
`train` has 6 rows. How many has `SELECT * FROM train WHERE return_no = return_no`?

:::step{why="For the two trains without a return train the question is NULL = NULL."}
Unknown.
:::

:::answer
**4 rows.** The test `x = x` is a slow way to write `x IS NOT NULL`.
:::

:::machine{#fig-ex-self spec="sql-02-ex-self" depth="quick"}
:::
::::

::::example{#ex-label view="row" level="medium" title="A label without a seat" adds="NULL goes through a calculation" depth="quick"}
`'Seat ' || seat_no` for a booking on the waiting list. What is printed?

:::step{why="The text is known only when all of its pieces are known."}
`'Seat ' || NULL` is `NULL`.
:::

:::answer
**Nothing at all,** not even “Seat”. `coalesce('Seat ' || seat_no, 'waiting')` prints a word instead.
:::

:::machine{#fig-ex-label spec="sql-02-ex-label" depth="quick"}
:::
::::

::::example{#ex-pairs view="row" level="gate" title="Which pairs are equal?" adds="comparing two columns that both have NULL" depth="quick"}
`t(a, b)` holds (1, 1), (1, 2), (1, `NULL`), (`NULL`, `NULL`). How many rows have `a = b`, and how many `a <> b`?

:::step{why="Only the first two rows have two known values."}
(1, 1) is equal, (1, 2) is different.
:::

:::step{why="In the other two at least one side is NULL."}
Unknown for both conditions.
:::

:::answer
**1 and 1.** Two rows are in neither answer.
:::
::::

:::pyq{id="cse-2000-a-2-26" view="row" title="Which pair is not equivalent?" tests="fig-null-test,ex-not" depth="quick"}
:::
:::practice{id="nx-sql-02-03-q01" view="row" title="Different from 2" depth="quick"}
:::

## AND, OR, NOT with unknown

**Picture it:** two locks on a door. `AND` needs both open. One is shut: the door stays shut, and nobody cares about the other lock. One is open and the other hidden from you: now you cannot say.

- Unknown means: true or false, and nobody knows which.
- So try both. If both give the same answer, that is the answer. If not, it is unknown.

:::machine{#fig-truth spec="sql-02-truth" depth="quick"}
:::

**Rule:** false decides `AND`, true decides `OR`. If nothing decides, one unknown makes the result unknown. `NOT` unknown is unknown.

::::example{#ex-try level="easy" title="Half known" depth="quick"}
A passenger from Delhi has no phone number in the table. Is `city = 'Delhi' OR phone = '90000 11003'` true?

:::step{why="Work out the parts."}
true `OR` unknown.
:::

:::step{why="Try both for the unknown part."}
true `OR` true is true. true `OR` false is true.
:::

:::answer
**True.** The row stays, although one half is unknown. With `AND` it would go.
:::
::::

**Spot it:** a condition with two or more parts, and a `NULL` in one of them.

:::trick{#trick-half title="Give them numbers" depth="quick"}
Write true as 1, unknown as ½, false as 0. `AND` takes the smaller number, `OR` the larger one, `NOT x` is 1 − x.

- **Works when:** you want the answer of any mix of `AND`, `OR` and `NOT`.
- **Fails when:** a part is `IS NULL`. That is never ½.
- **Example:** (½ `AND` 0) `OR` 1 = 0 `OR` 1 = 1, so true.
:::

::::example{#ex-not view="row" level="easy" title="Does NOT bring Imran back?" adds="NOT in front of an unknown" depth="quick"}
Is Imran in the answer of `WHERE NOT (phone = '90000 11003')`?

:::step{why="Inside the brackets: unknown."}
`NOT` unknown: try both. `NOT` true is false, `NOT` false is true.
:::

:::answer
**No.** It is still unknown. `NOT (a = b)` and `a <> b` always agree.
:::

:::machine{#fig-ex-not spec="sql-02-ex-not" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="medium" title="Always true, or not?" adds="a condition that logic calls always true" depth="quick"}
`WHERE return_no > 29200 OR return_no <= 29200`. Does every train stay?

:::step{why="With a number, one half is true."}
4 trains stay.
:::

:::step{why="With NULL both halves are unknown. SQL judges each half alone and does not see that they belong together."}
unknown `OR` unknown is unknown.
:::

:::answer
**No, 4 of 6.** In SQL “p or not p” is not always true.
:::

:::machine{#fig-ex-both spec="sql-02-ex-both" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="gate" title="Three parts" adds="working from the inside to the outside" depth="quick"}
`a` is `NULL`, `b` is 2. Work out `(a > 5 AND b = 1) OR NOT (a > 5)`.

:::step{why="Replace each comparison."}
(unknown `AND` false) `OR` `NOT` unknown
:::

:::step{why="False decides AND. NOT leaves unknown as it is."}
false `OR` unknown
:::

:::answer
**Unknown,** so the row goes. With numbers: the larger of 0 and ½ is ½.
:::
::::

:::practice{id="nx-sql-02-03-q02" view="row" title="Which conditions are unknown?" depth="quick"}
:::

## IS NULL and IS DISTINCT FROM

**Picture it:** you may not open the envelope, but you can see **that** it is closed. “Is it closed?” has a clear answer: yes or no.

- `IS NULL` looks at the cell, not at the value.
- `IS DISTINCT FROM` compares two cells, and “closed” is one of the things it can see.

:::machine{#fig-is-null spec="sql-02-is-null" depth="quick"}
:::

**Rule:** to find missing values, write `x IS NULL`, never `x = NULL`. To compare columns that may be empty, write `a IS DISTINCT FROM b`. Both are always true or false.

::::example{#ex-find level="easy" title="Who has no seat?" depth="quick"}
Print the bookings that have no seat number.

:::step{why="Missing is not a value that you could compare with."}
`seat_no = NULL` is out.
:::

:::answer
`SELECT pnr FROM booking WHERE seat_no IS NULL` gives 4109, 4111 and 4113.
:::
::::

**Spot it:** “has no …”, “not known”, “not yet”, “is missing”.

:::trick{#trick-equal-null title="“= NULL” gives no row" depth="quick"}
You see `= NULL` or `<> NULL` in a query? The answer is empty. Do not even look at the table.

- **Works when:** it is the whole condition, or a part joined with `AND`.
- **Fails when:** another part stands beside it with `OR`. Or in `UPDATE … SET x = NULL`, which stores a value and compares nothing.
- **Example:** `SELECT * FROM t WHERE x <> NULL`: 0 rows, for every table.
:::

::::example{#ex-is view="row" level="easy" title="One word apart" adds="a wrong query that gives no error" depth="quick"}
Which trains have no return train? Compare `return_no = NULL` with `return_no IS NULL`.

:::step{why="= NULL is unknown for every row, also for those with NULL."}
No row, and no error.
:::

:::answer
`IS NULL` finds **29311 and 29417**, `= NULL` finds nothing.
:::

:::machine{#fig-ex-is spec="sql-02-ex-is" depth="quick"}
:::
::::

::::example{#ex-distinct-from view="row" level="medium" title="The list for the phone company" adds="different, with NULL as a value" depth="quick"}
Print all passengers except the owner of 90000 11003, and do not lose Imran.

:::step{why="Imran’s empty cell and the number look different."}
`phone IS DISTINCT FROM '90000 11003'`
:::

:::answer
**7 rows.** The long form is `phone <> '90000 11003' OR phone IS NULL`. MySQL has no `IS DISTINCT FROM`; there `NOT (phone <=> '…')` does it.
:::

:::machine{#fig-ex-distinct-from spec="sql-02-ex-distinct-from" depth="quick"}
:::
::::

::::example{#ex-table view="row" level="gate" title="Four pairs, two operators" adds="both operators on every case" depth="quick"}
Work out `a = b` and `a IS NOT DISTINCT FROM b` for (1, 1), (1, 2), (1, `NULL`), (`NULL`, `NULL`).

:::step{why="= cannot answer when a NULL is there."}
true, false, unknown, unknown.
:::

:::step{why="The other sees NULL as one more value."}
true, false, false, true.
:::

:::answer
In a `WHERE` they differ only for **two NULLs**: there `=` loses the row.
:::
::::

:::practice{id="nx-sql-02-03-q05" view="row" title="Write it in another way" depth="quick"}
:::
:::solve{id="nx-sql-02-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-02-03-s05" view="row" depth="quick"}
:::

## Rows lost by accident

**Picture it:** you sort letters into two boxes, “for Delhi” and “not for Delhi”. A letter without an address fits into neither. If you look only into the boxes, you never learn that it exists.

:::machine{#fig-lost spec="sql-02-lost" depth="quick"}
:::

**Rule:** `x = 5` and `x <> 5` together do not give the whole table. The rows with `NULL` are missing in both. Whenever a column may be empty, decide on purpose where these rows belong.

::::example{#ex-count-lost level="easy" title="How many got lost?" depth="quick"}
13 bookings. 3 have the seat C1-12, 7 have another seat. What does `seat_no <> 'C1-12'` give?

:::step{why="Count the rows of the two halves."}
3 + 7 = 10. The table has 13.
:::

:::answer
**7 rows,** and 3 bookings are in neither half. They are those without a seat.
:::
::::

**Spot it:** “all who are not …”, “everyone except …”, `NOT IN` with a query in brackets.

:::trick{#trick-not-in title="NOT IN: look for a NULL in the list" depth="quick"}
One `NULL` in the list, and `NOT IN` gives no row at all. `NOT IN` means `x <> 1 AND x <> 2 AND x <> NULL`, and the last part is never true.

- **Works when:** the word is `NOT IN`.
- **Fails when:** it is `IN` without `NOT`. One hit is enough there, and `NULL` does no harm.
- **Example:** `5 NOT IN (1, NULL)` is unknown, `1 IN (1, NULL)` is true.
:::

::::example{#ex-halves view="row" level="easy" title="Do the halves make a whole?" adds="counting both halves to find the gap" depth="quick"}
How many of the 6 trains are in `return_no = 29101`, and how many in `return_no <> 29101`?

:::step{why="Four trains have a value there."}
One is 29101, three are something else.
:::

:::answer
**1 and 3.** Two trains are in neither. Adding the halves is a quick test for lost rows.
:::

:::machine{#fig-ex-halves spec="sql-02-ex-halves" depth="quick"}
:::
::::

::::example{#ex-not-in view="row" level="medium" title="An empty answer out of nowhere" adds="a NULL inside the list of NOT IN" depth="quick"}
Which trains are the return of no other train? `train_no NOT IN (SELECT return_no FROM train)` gives nothing. Why?

:::step{why="Look at the list."}
29102, 29101, 29206, 29205, and twice `NULL`.
:::

:::step{why="For 29311: different from the four numbers, but from NULL?"}
true `AND` … `AND` unknown is unknown.
:::

:::answer
Add `WHERE return_no IS NOT NULL` inside. Then **29311 and 29417** appear.
:::

:::machine{#fig-ex-not-in spec="sql-02-ex-not-in" depth="quick"}
:::
::::

::::example{#ex-check view="row" level="gate" title="A rule that lets it pass" adds="CHECK treats unknown the other way round" depth="quick"}
A column has `CHECK (price > 0)`. May a row with `price` `NULL` come in?

:::step{why="The rule is unknown for this row."}
`WHERE` keeps only true. `CHECK` refuses only false.
:::

:::answer
**Yes.** Unknown is enough for `CHECK` and not enough for `WHERE`. Write `NOT NULL` as well when a price must be there.
:::

:::machine{#fig-ex-check spec="sql-02-ex-check" depth="quick"}
:::
::::

:::practice{id="nx-sql-02-03-q03" view="row" title="NOT IN with NULL on both sides" depth="quick"}
:::
:::solve{id="nx-sql-02-03-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-02-03-s03" view="row" depth="quick"}
:::

## Duplicates, and NULL among them

**Picture it:** you tidy a pile of cards and put equal ones together. Cards without any text go on one pile too. For **tidying**, empty is like empty. For the question “are these two the same?”, it is not.

- `DISTINCT`, `GROUP BY` and `UNION` tidy: all `NULL`s go together.
- `=` and `UNIQUE` compare: two `NULL`s are not equal.
- `count(x)`, `sum(x)` and `avg(x)` pass over `NULL`. Only `count(*)` counts every row.

:::machine{#fig-same spec="sql-02-same" depth="quick"}
:::

**Rule:** `count(*)` ≥ `count(x)` ≥ `count(DISTINCT x)`. The first gap is the number of `NULL`s, the second the number of repeats.

::::example{#ex-gaps level="easy" title="Read the gaps" depth="quick"}
For `seat_no` the three counts are 13, 10 and 7. What do they tell?

:::step{why="13 rows, 10 values."}
3 bookings have no seat.
:::

:::step{why="10 values, 7 different ones."}
3 values are repeats of a seat number that was there before.
:::

:::answer
`SELECT DISTINCT seat_no` prints **8 rows**: 7 seats and one `NULL`. `count(DISTINCT seat_no)` says 7.
:::
::::

**Spot it:** “how many different …”, an average over a column with gaps, or two counts that should be equal and are not.

:::trick{#trick-three-counts title="Print the three counts first" depth="quick"}
You meet a new column? Ask for `count(*)`, `count(x)` and `count(DISTINCT x)` in one query. You see at once whether it has gaps, and whether it repeats.

- **Works when:** you ask about one column.
- **Fails when:** two columns together should be different. Then use `SELECT DISTINCT a, b` or `GROUP BY a, b`.
- **Example:** 100, 100, 100: no gap, no repeat. The column could be a key.
:::

::::example{#ex-group view="row" level="easy" title="A group of the unknown" adds="GROUP BY puts all NULLs together" depth="quick"}
`SELECT return_no, count(*) FROM train GROUP BY return_no`. How many rows?

:::step{why="Four different numbers, and NULL twice."}
All `NULL`s go into one group.
:::

:::answer
**5 rows.** The one with `NULL` has the count 2.
:::

:::machine{#fig-ex-group spec="sql-02-ex-group" depth="quick"}
:::
::::

::::example{#ex-unique view="row" level="medium" title="UNIQUE and two missing phones" adds="a rule against repeats that lets NULL repeat" depth="quick"}
`phone` is `UNIQUE`. Imran has no phone. May a second passenger without a phone come in?

:::step{why="UNIQUE refuses equal values, and two NULLs are not equal."}
The row comes in.
:::

:::answer
**Yes, any number of them.** From PostgreSQL 15 on, `UNIQUE NULLS NOT DISTINCT` allows only one.
:::

:::machine{#fig-ex-unique spec="sql-02-ex-unique" depth="quick"}
:::
::::

::::example{#ex-avg view="row" level="gate" title="Two averages" adds="what avg divides by" depth="quick"}
`x` holds 10, `NULL`, 20, 30. What are `avg(x)`, `sum(x) / count(*)` and `avg(coalesce(x, 0))`?

:::step{why="avg divides by the number of values."}
60 / 3 = 20
:::

:::step{why="The other two divide by the number of rows."}
60 / 4 = 15, both times.
:::

:::answer
**20, 15 and 15.** With no value at all, `sum` and `avg` are `NULL`, `count` is 0.
:::
::::

:::practice{id="nx-sql-02-03-q04" view="row" title="Three counts together" depth="quick"}
:::
:::practice{id="nx-sql-02-03-q06" view="row" title="Where are two NULLs the same?" depth="quick"}
:::
:::practice{id="nx-sql-02-03-q07" view="row" title="The gap between two averages" depth="quick"}
:::
:::solve{id="nx-sql-02-03-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-02-03-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `NULL` means “not known”. A comparison with it is unknown, a calculation with it is `NULL`.
- `WHERE` and `HAVING` keep only true. `CHECK` refuses only false.
- False decides `AND`, true decides `OR`, `NOT` unknown stays unknown.
- `x IS NULL` finds missing values, `IS DISTINCT FROM` compares with `NULL` as a value.
- `x <> 5` loses the rows with `NULL`. One `NULL` in the list empties `NOT IN`.
- `DISTINCT`, `GROUP BY` and `UNION` put `NULL`s together, `=` and `UNIQUE` do not.
- `count(*)` counts rows, `count(x)`, `sum(x)` and `avg(x)` pass over `NULL`.
:::
