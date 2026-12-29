---
id: gate-sql
subject: sql
chapter: mastery
title: "GATE SQL: every kind of question"
order: 1
prerequisites: [algebra-to-sql]
pyq_topics: [db/sql]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "The kinds of questions are those of the 53 past GATE questions that this course places in its chapters."
updated: "2026-12-29"
---

A query of nine lines, two small tables, two marks. Asha reads from the top, stops at the second `NOT`, and starts again. Four minutes are gone.

Ravi does not read yet. Ravi looks at the **question under the query**. It asks “how many rows?”, so no word of the query has to be put into English. One minute.

:::why{#why}
- **The problem:** You know every clause. In the exam a query still costs too much time.
- **The obvious way:** Read each query from top to bottom and understand all of it.
- **Where it hurts:** Three kinds of questions need three kinds of reading. The wrong one costs minutes.
- **The idea:** First find out what is asked. Rows? Meaning? Same or not? Each has its own method.
:::

:::terms{#terms}
- **Instance:** The rows that a table holds at this moment. GATE often gives a small one.
- **Clause order:** `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `DISTINCT`, `ORDER BY`.
- **Equivalent:** Two queries that give the same rows for **every** instance.
- **Counterexample:** One instance on which they differ. It decides the question.
:::

## Three questions, three methods

:::machine{#fig-rows spec="sql-15-g-rows" depth="quick"}
:::

Four bookings went in. The count says 4 for a train with **two** bookings, because this train has two classes. Who counts first and joins later in the head gets 2.

## By hand: which kind is it?

1. Tables with rows are given, and a **number** is asked: *How many rows?* Go clause by clause.
2. No rows, and the options are **sentences**: *What does it find?* Go from the inside out.
3. Several queries, “same”, “always”, “equivalent”: *Are they the same?* Hunt for a table.
4. One query with a **gap**: put each option in, and use method 1.

Check the count of the figure in one line: only train 29417 has more than one row, and it has 2 bookings times 2 classes.

:::sql{#sql-pairs db="railway" title="The same on the real tables" guess="How many rows does train 29417 get?"}
```sql
SELECT b.pnr, f.class
FROM booking b
JOIN fare f ON f.train_no = b.train_no
WHERE b.train_no = 29417
ORDER BY b.pnr, f.class;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A doctor does not examine everything. “Where does it hurt?” comes first, and then only one part is looked at closely.
:::

:::world{#world}
- **Interviews:** “What does this query do?” is the second kind, “can you write it shorter?” is the third.
- **Code review:** Somebody replaces `NOT IN` by a join. Is it still the same? You need one table that says no.
- **A wrong report:** The total is twice as high as it should be. A join has multiplied rows.
- **When not to use it:** At work you need not guess. Run the query on a small copy of the tables.
:::

## How many rows?

**Picture it:** water runs through a row of sieves. You do not follow the drops. You write down how much is left behind each sieve.

**Rule:** write one number behind each clause. In a join, multiply **for each value**: how often on the left, times how often on the right. Then add.

:::machine{#fig-left spec="sql-15-g-ex-left" depth="quick"}
:::

::::example{#ex-count level="medium" title="One number for each clause" depth="quick"}
$r(a)$: 1, 1, 2. $s(a)$: 1, 2, 2, 3. How many rows has `SELECT r.a, count(*) FROM r JOIN s ON r.a = s.a GROUP BY r.a HAVING count(*) > 1`?

:::step{why="The join, value by value."}
1: $2 \cdot 1 = 2$. 2: $1 \cdot 2 = 2$. Together 4 rows.
:::

:::step{why="GROUP BY r.a makes one row for each value."}
2 groups, each with a count of 2.
:::

:::step{why="HAVING keeps counts above 1."}
Both stay.
:::

:::answer
**2 rows.**
:::
::::

**Spot it:** an instance is printed, and the answer is a number.

:::trick{#trick-multiply title="Multiply per value" depth="quick"}
Make a list of the join values. Behind each: left count times right count. Add them up. For `LEFT JOIN` a 0 on the right counts as 1.

- **Works when:** the join condition is an equality.
- **Fails when:** the value is `NULL`. It meets nobody, not even another `NULL`. And with `<` you have to count pairs.
- **Example:** left 1, 1, 2 and right 1, 1: $2 \cdot 2 + 0 = 4$. `LEFT JOIN`: 5.
:::

::::example{#ex-groups view="row" level="easy" title="Two times three" adds="equal values multiply" depth="quick"}
The value 7 stands 2 times in r and 3 times in s. How many rows does the join make from it? And the natural join of r with itself?

:::step{why="Each of the 2 meets each of the 3."}
$2 \cdot 3 = 6$
:::

:::answer
**6, and $2 \cdot 2 = 4$.** In algebra $r \bowtie r = r$, in SQL only without repeats and `NULL`.
:::

:::machine{#fig-ex-groups spec="sql-15-g-ex-groups" depth="quick"}
:::
::::

::::example{#ex-left view="row" level="medium" title="LEFT JOIN with a WHERE" adds="WHERE runs after the join" depth="quick"}
$r(a)$: 1, 2, 3. $s(a, c)$: (1, 4), (1, 9), (2, 7). `FROM r LEFT JOIN s ON s.a = r.a WHERE s.c > 5`: how many rows?

:::step{why="The LEFT JOIN: two rows for 1, one for 2, and 3 with NULL."}
4 rows.
:::

:::step{why="WHERE: 4 is too small, and NULL > 5 is unknown."}
9 and 7 are left.
:::

:::answer
**2 rows.** The row that `LEFT` had saved is lost again.
:::
::::

::::example{#ex-null view="row" level="gate" title="Groups with NULL" adds="one group of NULLs, and count that skips them" depth="quick"}
$t(a, b)$: (1, 5), (1, –), (–, 6), (–, –), (2, 8), where – is `NULL`. What does `SELECT a, count(b) FROM t GROUP BY a` give?

:::step{why="GROUP BY puts all NULLs into one group."}
3 groups: 1, 2 and `NULL`.
:::

:::step{why="count(b) leaves NULL out."}
1, 1 and 1.
:::

:::answer
**3 rows, each with 1.** With `count(*)` it would be 2, 1 and 2.
:::

:::machine{#fig-ex-null spec="sql-15-g-ex-null" depth="quick"}
:::
::::

:::practice{id="nx-sql-15-01-q01" view="row" title="Rows of a join" depth="quick"}
:::
:::practice{id="nx-sql-15-01-q02" view="row" title="Rows of a FULL JOIN" depth="quick"}
:::
:::practice{id="nx-sql-15-01-q03" view="row" title="Groups that pass" depth="quick"}
:::
:::solve{id="nx-sql-15-01-s01" view="row" depth="quick"}
:::

## What does the query find?

**Picture it:** a nest of boxes. You start with the smallest one, write a label on it, and close it. Then you read only the label.

:::machine{#fig-words spec="sql-15-g-words" depth="quick"}
:::

**Rule:** take **one** outer row in your hand. Say the inside for this row. Then say the word in front of the bracket:

- `EXISTS`: there is one. `NOT EXISTS`: there is none.
- `>= ALL`: the largest. `> ANY`: not the smallest.
- `NOT EXISTS (… NOT EXISTS …)`: every.

::::example{#ex-inside level="medium" title="From the inside out" depth="quick"}
What does this find?

```sql
SELECT t.name FROM train t
WHERE NOT EXISTS (
  SELECT * FROM booking b
  WHERE b.train_no = t.train_no AND b.status = 'WL');
```

:::step{why="Hold one train t. The inside is a list for this train."}
Its bookings on the waiting list.
:::

:::step{why="NOT EXISTS: this list is empty."}
Nobody waits.
:::

:::answer
**Trains on which nobody is on the waiting list**, also trains without any booking.
:::
::::

**Spot it:** four sentences as options, and at least one bracket with an alias from outside.

:::trick{#trick-borrowed title="Look for the borrowed name" depth="quick"}
Underline the alias inside that comes from outside. It says **for whom** the inside is asked: “for this train”.

- **Works when:** there is one. Then the options differ in this part.
- **Fails when:** both tables have a column of that name and no alias stands before it. `dept = dept` borrows nothing: it is the inner one twice.
- **Example:** `x.dept = e.dept`: “in the own department”. Without it: “in the whole company”.
:::

::::example{#ex-all view="row" level="easy" title="As high as all of them" adds=">= ALL is the largest" depth="quick"}
What does `WHERE amount >= ALL (SELECT amount FROM fare)` find? And with `>` in place of `>=`?

:::step{why="The list holds the row's own amount too."}
Nothing is larger than itself.
:::

:::answer
**The train with the highest fare. With `>`, nobody.**
:::

:::machine{#fig-ex-all spec="sql-15-g-ex-all" depth="quick"}
:::
::::

::::example{#ex-fewer view="row" level="medium" title="Fewer than two above it" adds="counting the better ones" depth="quick"}
What does `WHERE 2 > (SELECT count(*) FROM fare y WHERE y.amount > x.amount)` find?

:::step{why="Hold one x. The inside counts the fares above it."}
0 for the highest, 1 for the next.
:::

:::answer
**The two highest fares**, and more rows when there are ties.
:::

:::machine{#fig-ex-fewer spec="sql-15-g-ex-fewer" depth="quick"}
:::
::::

::::example{#ex-every view="row" level="gate" title="NOT, and once more NOT" adds="every" depth="quick"}
Passengers p with `NOT EXISTS` (a train t from NDLS with `NOT EXISTS` (a booking of p on t)). In words?

:::step{why="The smallest box: p has no booking on t."}
“t is missing for p.”
:::

:::step{why="The next box: there is no such train."}
Nothing is missing.
:::

:::answer
**Passengers with a booking on every train from NDLS.** A tempting option says “on no train”: two `NOT`s are not one.
:::
::::

:::practice{id="nx-sql-15-01-q04" view="row" title="Above ANY" depth="quick"}
:::
:::solve{id="nx-sql-15-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-01-s03" view="row" depth="quick"}
:::

## Are these queries the same?

**Picture it:** two keys look alike. You do not measure them. You try them in a lock that is a little unusual.

:::machine{#fig-hunt spec="sql-15-g-hunt" depth="quick"}
:::

**Rule:** try three unusual tables: a **repeated** row, a **`NULL`**, an **empty** table. One difference, and they are not equivalent. If the question gives a key or `NOT NULL`, cross out the tables that this forbids.

::::example{#ex-hunt-walk level="medium" title="A hunt with a key" depth="quick"}
`s.a` is the primary key of s. Are `SELECT a FROM r WHERE a IN (SELECT a FROM s)` and `SELECT r.a FROM r JOIN s ON s.a = r.a` the same?

:::step{why="A repeat in s would make the join longer. The key forbids it."}
Crossed out.
:::

:::step{why="A NULL in s is forbidden by the key too. A NULL in r passes neither."}
No difference.
:::

:::step{why="An empty s: both are empty."}
No difference.
:::

:::answer
**The same.** Without the key they are not.
:::
::::

**Spot it:** “for all instances”, “always”, “which of these are equivalent”.

:::trick{#trick-first-suspect title="Each word has its weak spot" depth="quick"}
`NOT IN`: a `NULL` inside. `JOIN` in place of `IN`: a repeat. `ALL` or `max`: an empty table. `count(*)` in place of `count(x)`: a `NULL`. Try this table first.

- **Works when:** you see one of these words in only one of the two queries.
- **Fails when:** a key or `NOT NULL` rules the table out. Read the schema line.
- **Example:** `> ALL` against `> max`, s empty: everybody against nobody.
:::

::::example{#ex-or view="row" level="easy" title="OR and UNION" adds="set operators drop repeats" depth="quick"}
Is `WHERE a = 1 OR b = 5` the same as two queries with `UNION`? $r(a, b)$: (1, 5), (1, 7), (2, 5), (3, 8), and only `b` is shown.

:::step{why="Two rows with b = 5 pass."}
`OR` shows 5 twice, `UNION` once.
:::

:::answer
**No.** With a key in the `SELECT` they would be the same.
:::

:::machine{#fig-ex-or spec="sql-15-g-ex-or" depth="quick"}
:::
::::

::::example{#ex-on view="row" level="medium" title="In ON or in WHERE" adds="outer joins care about the place" depth="quick"}
Does it matter for a `LEFT JOIN` whether `s.c > 5` stands in `ON` or in `WHERE`? And for an ordinary `JOIN`?

:::step{why="In ON it decides who is a partner. In WHERE it throws rows away."}
Rows without a partner survive only the first.
:::

:::answer
**For `LEFT JOIN` yes, for `JOIN` no.**
:::

:::machine{#fig-ex-on spec="sql-15-g-ex-on" depth="quick"}
:::
::::

::::example{#ex-having view="row" level="gate" title="WHERE or HAVING" adds="when the place does not matter" depth="quick"}
Are `SELECT a, count(*) FROM r WHERE a > 1 GROUP BY a` and `SELECT a, count(*) FROM r GROUP BY a HAVING a > 1` always the same?

:::step{why="All rows of a group share the same a, so a group passes as a whole or not at all."}
No repeat, no `NULL` and no empty table tells them apart.
:::

:::step{why="Now test b > 1, a column that is not grouped."}
In `HAVING` it is an error.
:::

:::answer
**Always the same**, because the test uses only the grouped column.
:::
::::

:::practice{id="nx-sql-15-01-q05" view="row" title="IN, ANY and ALL" depth="quick"}
:::
:::practice{id="nx-sql-15-01-q06" view="row" title="The one that is always equal" depth="quick"}
:::
:::solve{id="nx-sql-15-01-s04" view="row" depth="quick"}
:::

:::summary{#summary}
- Read the question before the query: rows, meaning, or same?
- Rows: one number behind each clause. In a join, multiply per value.
- `LEFT JOIN` adds the lonely rows. A `WHERE` on the right table removes them again.
- Meaning: hold one outer row, name the inside, then add the word in front.
- Two `NOT EXISTS` mean “every”. `>= ALL` is the largest, `> ANY` is not the smallest.
- Same: try a repeat, a `NULL` and an empty table. One difference decides.
- A key or `NOT NULL` in the schema line forbids some of these tables.
:::
