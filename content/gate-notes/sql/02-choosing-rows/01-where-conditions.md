---
id: where-conditions
subject: sql
chapter: choosing-rows
title: "WHERE: a test for every row"
order: 1
prerequisites: [first-select]
pyq_topics: [db/sql]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.2.2, 9.1, 9.2 and 4.1.6 (Operator Precedence)."
updated: "2026-12-28"
---

A passenger asks for a seat in 2A or 3A, for less than 1200 rupees. You type both classes and the limit, and the computer proposes a ticket for 2150.
**Nothing is misspelt. Two brackets are missing.**

`WHERE` does exactly what you write, not what you mean. In this lesson you learn to turn a sentence into a test without a gap.

Scope: **GATE 2027**. Almost every query has a `WHERE`, and past questions count its rows.

:::why{#why}
- **The problem:** A table has a million rows. You need twelve of them.
- **The obvious way:** Print everything and search with your eyes, or in a program.
- **Where it hurts:** A million rows travel through the network, and somebody has to throw nearly all of them away.
- **The idea:** Send the test to the data. The database asks it of every row and sends only those that pass.
:::

:::terms{#terms}
- **Condition:** Something that is true or false for a row, such as `amount > 500`.
- **Comparison:** `=`, `<>` (not equal), `<`, `<=`, `>`, `>=`.
- **AND:** True when both sides are true.
- **OR:** True when at least one side is true.
- **BETWEEN:** `x BETWEEN 3 AND 7` means `x >= 3 AND x <= 7`.
- **IN:** `x IN (3, 7)` means `x = 3 OR x = 7`.
:::

## The ticket for 2150

Seven fares lie on the table. The wish: 2A or 3A, and under 1200. You go through them by hand.

1. 29417, 2A, 2150. The class is right, the price is not. Away.
2. 29417, 3A, 1490. Too dear as well. Away.
3. 29205 and 29206, 3A, 1180. Both parts are right. They stay.

Now see what the computer does with the same words:

:::sql{#sql-first db="railway" title="2A or 3A, under 1200" guess="You found 2 fares by hand. How many does this query find?"}
```sql
SELECT train_no, class, amount
FROM fare
WHERE class = '2A' OR class = '3A' AND amount < 1200;
```
:::

Put `class = '2A' OR class = '3A'` in brackets and run it again. You will soon see why.

:::world{#world}
- **Filters in a shop:** Each box that you tick on the left of the page becomes one more part of a `WHERE`.
- **A bank’s alarm:** Amount over 50,000 **and** a new device. With `OR`, everybody would get a call.
- **Deleting rows:** `DELETE` has a `WHERE` too. A missing bracket there removes the wrong rows for good.
- **Speed:** With an index on the tested column, the database need not look at every row.
:::

## One test on each row

**Picture it:** a guard stands at a door with one question on a card. The rows come one after the other. Yes: go through. No: stay out. The guard never looks at two rows together and remembers nobody.

:::machine{#fig-one-test spec="sql-02-one-test" depth="quick"}
:::

**Rule:** `WHERE` keeps the rows for which its condition is true. Numbers are written plainly, texts and dates in single quotes. A text must match letter for letter.

::::example{#ex-first level="easy" title="More than, or from?" depth="quick"}
Fares: 540, 540, 1180, 1180, 310, 2150, 1490. How many rows have `amount > 1180`, and how many `amount >= 1180`?

:::step{why="Only numbers larger than 1180."}
1490 and 2150: 2 rows.
:::

:::step{why="Now 1180 itself counts too, and it stands there twice."}
4 rows.
:::

:::answer
**2 and 4.** A single `=` sign is worth two rows here.
:::
::::

**Spot it:** “list all … whose …”, “with more than …”, “from the city …”.

:::trick{#trick-ends title="Test the end value first" depth="quick"}
Look for rows that stand exactly on the limit, and decide about them first. That is where examiners and bugs hide.

- **Works when:** the condition has a limit: “at least”, “over”, “until”.
- **Fails when:** it tests only for equality. Then there is no limit to stand on.
- **Example:** marks > 65 with marks 65, 70, 80: the 65 goes, two rows stay.
:::

::::example{#ex-case view="row" level="easy" title="3a is not 3A" adds="texts are compared letter by letter" depth="quick"}
`SELECT train_no FROM fare WHERE class = '3a'`. The table holds `3A`. What comes out?

:::step{why="Key words may be small or capital. A text in quotes is data."}
`'3a'` and `'3A'` differ in one letter.
:::

:::answer
**No row, and no error.** MySQL would find them: there, capital and small letters usually count as equal.
:::

:::machine{#fig-ex-case spec="sql-02-ex-case" depth="quick"}
:::
::::

::::example{#ex-alphabet view="row" level="medium" title="Names before M" adds="less than, for texts" depth="quick"}
`SELECT name FROM passenger WHERE name < 'M'`. Is Meera Nair in the list?

:::step{why="Texts are ordered as in a dictionary. A word comes before every longer word that begins with it."}
`'M'` comes before `'Meera Nair'`.
:::

:::answer
**No.** Asha, Imran, Divya and John are in it. Meera comes after the single letter M.
:::

:::machine{#fig-ex-alphabet spec="sql-02-ex-alphabet" depth="quick"}
:::
::::

::::example{#ex-digits view="row" level="gate" title="Numbers stored as text" adds="the type decides what less than means" depth="quick"}
`t(x)` has a **text** column with '9', '10', '100', '25'. How many rows does `WHERE x < '25'` keep?

:::step{why="Texts are compared from the left, sign by sign."}
'10' and '100' begin with 1, and 1 comes before 2.
:::

:::step{why="9 comes after 2, so '9' is after '25'."}
'9' goes, '25' is not less than itself.
:::

:::answer
**2 rows.** With an integer column it would be 9 and 10, also two rows, but others.
:::
::::

:::pyq{id="cse-2023-cs-51" view="row" title="Women with more than 65 marks" tests="fig-one-test,trick-ends" depth="quick"}
:::
:::practice{id="nx-sql-02-01-q01" view="row" title="From 5, but under 9" depth="quick"}
:::
:::practice{id="nx-sql-02-01-q02" view="row" title="The wrong kind of quotes" depth="quick"}
:::
:::solve{id="nx-sql-02-01-s01" view="row" depth="quick"}
:::

## AND, OR, NOT and brackets

**Picture it:** in `2 + 3 * 4` you multiply first, although the plus comes first on the paper. `AND` is the multiplication of logic, `OR` is the plus.

:::machine{#fig-and-or spec="sql-02-and-or" depth="quick"}
:::

**Rule:** first `NOT`, then `AND`, then `OR`. As soon as `AND` and `OR` stand in one condition, write brackets.

| Sentence | Condition |
|---|---|
| both p and q | `p AND q` |
| p or q, or both | `p OR q` |
| neither p nor q | `NOT (p OR q)`, the same as `NOT p AND NOT q` |
| not both | `NOT (p AND q)`, the same as `NOT p OR NOT q` |

::::example{#ex-ticket level="easy" title="Why 2150 came through" depth="quick"}
`class = '2A' OR class = '3A' AND amount < 1200` for the fare 2A, 2150.

:::step{why="AND first."}
`class = '3A' AND amount < 1200` is false.
:::

:::step{why="Then OR."}
`class = '2A'` is true. True `OR` false is true.
:::

:::answer
The row stays: the price was tested only for 3A. With brackets around the two classes it goes.
:::
::::

**Spot it:** a sentence with “or” and one more wish that holds for both.

:::trick{#trick-and-first title="Draw a ring round each AND" depth="quick"}
Draw a ring around everything that is joined by `AND`. The rings are finished parts, and `OR` stands between them. Then test ring by ring.

- **Works when:** the condition has no brackets, or you work inside one bracket.
- **Fails when:** the word `AND` belongs to `BETWEEN 3 AND 7`. That one joins nothing.
- **Example:** `a OR b AND c OR d`: the rings are `a`, `b AND c`, `d`.
:::

::::example{#ex-neither view="row" level="easy" title="Neither 2A nor 3A" adds="NOT moves into a bracket" depth="quick"}
Which fares are neither in 2A nor in 3A? Write it with and without `NOT`.

:::step{why="Say it with the bracket first."}
`NOT (class = '2A' OR class = '3A')`
:::

:::step{why="Going inside, NOT reverses each test, and OR becomes AND."}
`class <> '2A' AND class <> '3A'`
:::

:::answer
Both give the **3** fares of CC and SL.
:::

:::machine{#fig-ex-neither spec="sql-02-ex-neither" depth="quick"}
:::
::::

::::example{#ex-or-value view="row" level="medium" title="class = '2A' OR '3A'" adds="a sentence that SQL does not understand" depth="quick"}
Why does `WHERE class = '2A' OR '3A'` stop?

:::step{why="Each side of OR must be a whole condition."}
The right side is only a text. It is neither true nor false.
:::

:::answer
Write `class = '2A' OR class = '3A'`, or `class IN ('2A', '3A')`. MySQL gives no error here: it treats the text as a number and prints wrong rows.
:::

:::machine{#fig-ex-or-value spec="sql-02-ex-or-value" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="gate" title="Counting without the rows" adds="only the numbers are given" depth="quick"}
100 rows, no `NULL`. `a = 1` holds for 40, `b = 1` for 30, both for 10. How many rows does `NOT (a = 1 OR b = 1)` keep?

:::step{why="Adding 40 and 30 counts the 10 common rows twice."}
`a = 1 OR b = 1`: 40 + 30 − 10 = 60.
:::

:::step{why="NOT takes the rest."}
100 − 60
:::

:::answer
**40.** The same as `a <> 1 AND b <> 1`.
:::
::::

:::practice{id="nx-sql-02-01-q03" view="row" title="NOT over an OR" depth="quick"}
:::
:::practice{id="nx-sql-02-01-q04" view="row" title="OR and AND without brackets" depth="quick"}
:::
:::practice{id="nx-sql-02-01-q06" view="row" title="Two cities and a limit" depth="quick"}
:::
:::solve{id="nx-sql-02-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-02-01-s04" view="row" depth="quick"}
:::

## Ranges and lists: BETWEEN, IN

**Picture it:** a ruler lies on the table. `BETWEEN` puts a strip on it from one mark to another, and the two marks are covered as well. `IN` puts a dot on each number of a list.

:::machine{#fig-range spec="sql-02-range" depth="quick"}
:::

**Rule:** `x BETWEEN a AND b` is `x >= a AND x <= b`: both ends belong to it, and the smaller one stands first. `x IN (a, b, c)` is true when `x` equals one of them.

::::example{#ex-how-many level="easy" title="Count the ends" depth="quick"}
A column holds each whole number from 1 to 100 once. How many rows has `x BETWEEN 20 AND 30`?

:::step{why="30 − 20 counts the steps, not the numbers."}
10 steps.
:::

:::answer
**11 rows:** 20, 21, …, 30. Both ends count, so add 1.
:::
::::

**Spot it:** “from … to …”, “one of these”, “in the classes …”.

:::trick{#trick-plus-one title="Last minus first, plus one" depth="quick"}
`BETWEEN a AND b` on whole numbers without gaps keeps b − a + 1 rows. With `>` and `<` instead, it keeps b − a − 1.

- **Works when:** each whole number stands there exactly once.
- **Fails when:** numbers are missing, repeated, or have a part after the point.
- **Example:** ids 1 to 50, `BETWEEN 10 AND 19`: 10 rows.
:::

::::example{#ex-in view="row" level="easy" title="Three cities in one word" adds="a list replaces several ORs" depth="quick"}
`city = 'Delhi' OR city = 'Jaipur' OR city = 'Pune'`. Write it shorter. Does it matter that no station is in Pune?

:::step{why="The same column is compared each time."}
`city IN ('Delhi', 'Jaipur', 'Pune')`
:::

:::answer
**No.** A value that no row has finds nothing and does no harm. Two stations come out.
:::

:::machine{#fig-ex-in spec="sql-02-ex-in" depth="quick"}
:::
::::

::::example{#ex-text-range view="row" level="medium" title="From A to J, and John?" adds="BETWEEN on texts" depth="quick"}
`WHERE name BETWEEN 'A' AND 'J'` should find all names from A to J. John Mathew is missing. Why?

:::step{why="The upper end is the text J, one letter long."}
`'John Mathew' <= 'J'` is false: the longer word comes later.
:::

:::answer
Write `name >= 'A' AND name < 'K'`. An open upper end needs no trick.
:::

:::machine{#fig-ex-text-range spec="sql-02-ex-text-range" depth="quick"}
:::
::::

::::example{#ex-not-between view="row" level="gate" title="NOT BETWEEN, spelt out" adds="the opposite of a range" depth="quick"}
Which is the same as `x NOT BETWEEN 5 AND 9`: (a) `x < 5 AND x > 9`, (b) `x < 5 OR x > 9`, (c) `x <= 5 OR x >= 9`?

:::step{why="NOT (x >= 5 AND x <= 9): AND becomes OR, each part is reversed."}
`x < 5 OR x > 9`
:::

:::answer
**(b).** (a) is never true, and (c) keeps 5 and 9 although they lie inside.
:::
::::

:::practice{id="nx-sql-02-01-q05" view="row" title="Outside a range, or in a list" depth="quick"}
:::
:::solve{id="nx-sql-02-01-s03" view="row" depth="quick"}
:::

:::summary{#summary}
- `WHERE` asks one question of each row and keeps the rows with the answer true.
- Texts stand in single quotes and must match letter for letter.
- Test the rows that stand exactly on a limit first.
- `NOT` binds before `AND`, `AND` before `OR`. With both `AND` and `OR`, write brackets.
- `NOT (p OR q)` is `NOT p AND NOT q`.
- `BETWEEN` includes both ends, `IN` is a short row of `OR`s.
:::
