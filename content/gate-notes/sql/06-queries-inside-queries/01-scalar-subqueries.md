---
id: scalar-subqueries
subject: sql
chapter: queries-inside-queries
title: A query as one value or as a table
order: 1
prerequisites: []
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 4.2.11 (Scalar Subqueries) and 7.2.1.3 (Subqueries)."
updated: "2026-12-28"
---

A scholarship goes to every student **above the average**. The office opens the student table. Asha has 9.1, Kiran has 7.5. Who gets it?

No row can say. The average is not written in any row: it must be worked out first. So one question hides another inside it.

You can already filter, join and group. This chapter is about questions that need **the answer of another question**. We begin with the smallest kind of answer: one value. Then the answer becomes a table, a list, a test for each row, a set, and at last a chain of named steps.

Scope: **GATE 2027**, and part of nearly every SQL interview.

:::why{#why}
- **The problem:** 2,000 students, and the list must hold everybody above the average. `WHERE` looks at one row at a time, and no row knows the average.
- **The obvious way:** Ask for the average, read 8.15 on the screen, and type 8.15 into a second query.
- **Where it hurts:** Tomorrow one mark is corrected. The average moves, the typed 8.15 does not. The list is wrong, and nothing warns you.
- **The idea:** Do not type the number. Put the **question** in its place, in brackets. The database answers it first and goes on with what it found.
:::

:::terms{#terms}
- **Subquery:** A `SELECT` in round brackets inside another statement. Also called an inner or nested query.
- **Outer query:** The statement around it.
- **Single value:** An answer with one row and one column. It may stand wherever a number or a text may stand. The books say **scalar** subquery.
- **Table in FROM:** A subquery after `FROM`. Its whole answer is used as a table. The books say **derived table**.
- **To borrow:** A subquery borrows when it uses a column of the outer row. It then has a new answer for each row.
:::

## The number on paper gets old

:::machine{#fig-two-trips spec="sql-06-two-trips" depth="quick"}
:::

- The two trips gave a right list on the first day only.
- Nobody made a mistake. The number was copied, and copies do not change by themselves.
- With the question inside, the list is right at every moment.

## By hand, from the inside out

You want the names above the average. Do it as the database does:

1. Read the brackets first: `SELECT avg(cgpa) FROM student`. Add the eight values and divide by 8: 8.15.
2. Write 8.15 where the brackets stood: `WHERE cgpa > 8.15`.
3. Go down the table. Asha 9.1 stays, Omar 6.9 goes, and so on.

:::sql{#sql-first db="college" title="Everybody above the average" guess="How many of the eight students stay?"}
```sql
SELECT name, cgpa
FROM student
WHERE cgpa > (SELECT avg(cgpa) FROM student);
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A subquery is a note that says “ask this first and write the answer here”. Read any nested query from the innermost brackets outwards, and **write the answer over the brackets**.
:::

:::world{#world}
- **A shop:** “Products that cost more than the average of the shop”, on a page that must be right after each change of a price.
- **A bank:** The newest balance of an account is the amount in the row with the latest date. The latest date is a subquery.
- **Reports:** “Average number of orders for each customer” is an average of counts, so the counts must first stand in a table.
- **When not to use it:** If a plain join gives the columns, write the join. It is easier to read, and one step less.
:::

## Compare with one value

**Picture it:** at the fair you must be “taller than the bar” to ride. First somebody sets the bar. Then each child stands beside it, one after the other. The bar is set **once**, not again for every child.

:::machine{#fig-above spec="sql-06-above" depth="quick"}
:::

**Rule:** a subquery with **one row and one column** may stand where a value may stand. **No row** counts as `NULL`. **More than one row** is an error.

Why not simply `WHERE cgpa > avg(cgpa)`? `WHERE` runs row by row, before anything is added up. An aggregate has no place there, and PostgreSQL refuses it.

::::example{#ex-second level="medium" title="From the question to the query" depth="quick"}
What is the **second highest** salary of the teachers?

:::step{why="“Second” is hard to say. Look for words that a condition can say."}
It is the highest salary among those below the highest.
:::

:::step{why="“The highest” is one value that no single row knows."}
`(SELECT max(salary) FROM teacher)` gives 90000.
:::

:::step{why="Now the outer query: keep what is below, and take the highest of it."}
`SELECT max(salary) FROM teacher WHERE salary < (…)`.
:::

:::answer
**80000.** Leela earns it. If two people shared 90000, the answer would still be 80000.
:::
::::

**Spot it:** “more than the average”, “the highest”, “as much as Asha”, “the latest”. The question compares each row with one value that must be worked out first.

:::trick{#trick-one-row title="Will it give one row, always?" depth="quick"}
Before you write `=` or `>` in front of a subquery, say why it cannot give two rows.

- **Works when:** it has an aggregate and no `GROUP BY`, or compares a whole key with one value.
- **Fails when:** it gives one row only today, like “the salary in EE”. A second teacher there stops the query.
- **Example:** `(SELECT max(salary) FROM teacher WHERE dept_id = 'CS')` is safe. Without `max` it is not.
:::

::::example{#ex-top view="row" level="easy" title="Who gets the lowest pay in CS?" adds="the row that holds the smallest value, with ties" depth="quick"}
`min` gives the amount, but the question wants names. How do you get them?

:::step{why="An aggregate loses the names. So use its value as a condition on the rows."}
Keep the teachers whose salary is equal to the minimum.
:::

:::step{why="Somebody in another department may earn the same amount."}
`dept_id = 'CS'` is needed twice: inside, and outside.
:::

:::answer
**Arun and Kabir.** Both earn 70000. `ORDER BY salary LIMIT 1` would have printed only one of them.
:::

:::machine{#fig-ex-top spec="sql-06-ex-top" depth="quick"}
:::
::::

::::example{#ex-many view="row" level="medium" title="It worked until yesterday" adds="the error comes from the data, not from the text" depth="quick"}
“Who earns the same as the teacher of EE?” runs well. The same query with CS in place of EE stops. Why?

:::step{why="Work out the brackets alone, as always."}
EE has one teacher, so one value. CS has three teachers, so three values.
:::

:::step{why="= compares one value with one value."}
PostgreSQL stops with an error as soon as the second row arrives.
:::

:::answer
**The text is the same kind of text, the data differ.** When a list is meant, write `IN`: that is the next lesson.
:::

:::machine{#fig-ex-many spec="sql-06-ex-many" depth="quick"}
:::
::::

::::example{#ex-none view="row" level="gate" title="The department without a teacher" adds="no row turns into NULL, and NULL lets nobody pass" depth="quick"}
Who earns more than the teacher of Chemistry? Nobody teaches there. Are **all** teachers printed, **none**, or is there an error?

:::step{why="The brackets give no row. A value is needed, so NULL stands in."}
The condition is `salary > NULL`.
:::

:::step{why="Not known is not true."}
Every row gets unknown, and `WHERE` drops it.
:::

:::answer
**None**, without any message. Compare `> ALL` with an empty list in the next lesson: there everybody passes.
:::

:::machine{#fig-ex-none spec="sql-06-ex-none" depth="quick"}
:::
::::

::::example{#ex-having view="row" level="gate" title="A group against the whole table" adds="the value may stand in HAVING too" depth="quick"}
Which departments have an average cgpa above the average of **all** students?

:::step{why="The left side is one number for each group, so the test belongs in HAVING."}
`GROUP BY dept_id HAVING avg(cgpa) > …`
:::

:::step{why="The right side must not depend on the group."}
`(SELECT avg(cgpa) FROM student)`: its own `FROM`, all eight rows, 8.15.
:::

:::answer
**CS with 8.9, and the group `NULL` with 8.8**, which is Zoya alone.
:::

:::machine{#fig-ex-having spec="sql-06-ex-having" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-13" view="row" title="Costlier than the average of P4" tests="fig-above,ex-second" depth="quick"}
:::
:::pyq{id="cse-2001-b-69-b" view="row" title="Score above the average score" tests="fig-above" depth="quick"}
:::
:::practice{id="nx-sql-06-01-q01" view="row" title="At least the average, with a NULL" depth="quick"}
:::
:::practice{id="nx-sql-06-01-q02" view="row" title="More than a salary that is not there" depth="quick"}
:::
:::practice{id="nx-sql-06-01-q03" view="row" title="Which comparison can never stop?" depth="quick"}
:::
:::solve{id="nx-sql-06-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-01-s02" view="row" depth="quick"}
:::

## A query in FROM

**Picture it:** to find the average size of a class, you first count each class and write the counts on a new sheet. Then you put the register away and work only with **the new sheet**.

- `avg(count(*))` would say both at once. PostgreSQL refuses it: aggregates cannot stand inside each other.
- So the counts become a table first, and the second query reads that table.

:::machine{#fig-from spec="sql-06-from" depth="quick"}
:::

**Rule:** a subquery in `FROM` is finished first. The outer query sees only its columns, under the names given inside, and nothing of the tables behind it.

Give it a name: `(…) t`. MySQL and SQL Server demand one. PostgreSQL has let you leave it out since version 16.

::::example{#ex-levels level="medium" title="Two levels, two steps" depth="quick"}
What is the **highest average** cgpa that any department has?

:::step{why="“Highest” of what? Of averages. So the averages must exist first."}
Inside: `SELECT dept_id, avg(cgpa) AS mean FROM student GROUP BY dept_id`.
:::

:::step{why="The new table has one row for each department. Now one value is wanted from it."}
Outside: `SELECT max(mean) FROM (…) t`.
:::

:::answer
**8.9**, the average of CS. Each level of “of the” in the sentence became one query.
:::
::::

**Spot it:** two totals in one sentence: “the **average** of the **number** of …”, “the **highest** of the **sums** …”. Or you need a name in `WHERE` that `SELECT` has only just made.

:::trick{#trick-one-table title="Say what one row stands for" depth="quick"}
Write beside every bracket: “one row = one …”. The outer query then works on these things.

- **Works when:** the inner query has `GROUP BY`: one row for each value of its columns.
- **Fails when:** you then ask for something the inner query did not hand on. A column that is not in its `SELECT` is gone.
- **Example:** “one row = one department”, so `count(*)` outside counts departments, not students.
:::

::::example{#ex-alias view="row" level="easy" title="Filter by a worked-out column" adds="the inner SELECT makes the name, the outer WHERE uses it" depth="quick"}
`SELECT name, salary * 100 / 370000 AS pct FROM teacher WHERE pct > 20` fails. How do you save it?

:::step{why="WHERE runs before SELECT, so the name pct does not exist yet."}
Put the query without `WHERE` into `FROM`.
:::

:::answer
Outside, `pct` is a column like any other. **Meera with 24 and Leela with 21** stay.
:::

:::machine{#fig-ex-alias spec="sql-06-ex-alias" depth="quick"}
:::
::::

::::example{#ex-join view="row" level="medium" title="Better than the own department" adds="joining rows to a table of totals" depth="quick"}
Which students are above the average of **their own** department?

:::step{why="There is one average for each department. That is a small table."}
`t(dept_id, mean)`, made with `GROUP BY dept_id`.
:::

:::step{why="Each student needs the average of one department: a bridge."}
Join `t` to `student` on `dept_id`, then keep `s.cgpa > t.mean`.
:::

:::answer
**Asha, Nisha, Divya and Ravi of ME.** 7.1 is not much, but the average of ME is only 7.0.
:::

:::machine{#fig-ex-join spec="sql-06-ex-join" depth="quick"}
:::
::::

::::example{#ex-zeros view="row" level="gate" title="The average that forgets the zeros" adds="a group that does not exist cannot count as 0" depth="quick"}
The figure gave 7 / 3 = 2.33 students for each department. But the college has **four** departments. What is the average over all four, and why did the query not say so?

:::step{why="GROUP BY makes groups out of rows. Chemistry has no row in student."}
Chemistry was not counted as 0. It was not there at all.
:::

:::step{why="Start from the table that knows all departments."}
`FROM department d LEFT JOIN student s …`, then `count(s.roll)`: 3, 2, 2, 0.
:::

:::answer
**7 / 4 = 1.75.** Ask each time: may something have none, and must it count?
:::
::::

:::practice{id="nx-sql-06-01-q04" view="row" title="The largest total minus the smallest" depth="quick"}
:::
:::solve{id="nx-sql-06-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-01-s04" view="row" depth="quick"}
:::

## A value beside every row

**Picture it:** a teacher goes through the list of departments with a phone. For each one the teacher calls the office: “How many students has **this** one?” and writes the number beside it. Four departments, four calls, four numbers.

:::machine{#fig-select spec="sql-06-select" depth="quick"}
:::

**Rule:** a subquery in `SELECT` must give **at most one row and one column** for each outer row. It fills a column. The number of rows stays what `FROM` and `WHERE` have made it.

This subquery **borrows** `d.dept_id`, so it is asked again for every row. The lesson after the next is about nothing else.

::::example{#ex-count-or-join level="medium" title="The same answer with a join" depth="quick"}
Print each department with its number of students. Write it without a subquery.

:::step{why="Chemistry must stay, so an inner join is not enough."}
`FROM department d LEFT JOIN student s ON s.dept_id = d.dept_id`
:::

:::step{why="Many rows for each department, one is wanted."}
`GROUP BY d.dept_id`, then `count(s.roll)`.
:::

:::answer
**CS 3, EE 2, ME 2, CH 0**, as before. `count(*)` would give Chemistry a 1, because it also counts the row that `LEFT JOIN` filled with `NULL`.
:::
::::

**Spot it:** “for **each** department its name **and** the number of …”, or a percentage of the total beside every row.

:::trick{#trick-rows-stay title="Count the rows without the subquery" depth="quick"}
Asked for the number of rows? Cover every subquery in the `SELECT` list and count what is left.

- **Works when:** the subqueries stand in `SELECT`, whatever they give.
- **Fails when:** one of them gives two rows for some outer row. Then there is no answer, only an error.
- **Example:** 4 departments with 8 students, a count beside each: 4 rows.
:::

::::example{#ex-share view="row" level="easy" title="Which part of all salaries?" adds="one total beside every single row" depth="quick"}
Print each teacher with the share of all salaries, in whole per cent.

:::step{why="An aggregate in the outer SELECT would melt all rows into one."}
Put the total into its own query: `(SELECT sum(salary) FROM teacher)`.
:::

:::answer
**Meera 24, Leela 21, Arun 18, Kabir 18, John 16.** They do not add up to 100, because whole numbers are divided without the rest.
:::

:::machine{#fig-ex-share spec="sql-06-ex-share" depth="quick"}
:::
::::

::::example{#ex-null view="row" level="medium" title="0 or NULL?" adds="what an empty group gives, by aggregate" depth="quick"}
Beside each department stand the number of students and the best cgpa. What stands beside Chemistry?

:::step{why="count of nothing is a fact: there are none."}
`count(*)` gives 0.
:::

:::step{why="The largest of no values does not exist."}
`max` gives `NULL`. So do `sum`, `avg` and `min`.
:::

:::answer
**0 and `NULL`.** For a 0 in place of `NULL`, write `coalesce((SELECT …), 0)`.
:::

:::machine{#fig-ex-null spec="sql-06-ex-null" depth="quick"}
:::
::::

::::example{#ex-two-cols view="row" level="gate" title="Two columns in one place" adds="one place in SELECT holds one column" depth="quick"}
Is `SELECT s.name, (SELECT d.name, d.building FROM department d WHERE d.dept_id = s.dept_id) FROM student s` allowed? What would you write?

:::step{why="The place in SELECT is one cell of the answer."}
Two columns do not fit: “subquery must return only one column”.
:::

:::step{why="Two subqueries would work, and ask the same question twice."}
A `LEFT JOIN` brings both columns at once and keeps Zoya.
:::

:::answer
**Not allowed.** As soon as you need two columns from the same place, take the join.
:::
::::

:::practice{id="nx-sql-06-01-q05" view="row" title="Rows with a subquery in SELECT" depth="quick"}
:::
:::solve{id="nx-sql-06-01-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-01-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- Read from the innermost brackets outwards, and write each answer over its brackets.
- One row and one column: it may stand where a value stands. No row is `NULL`, two rows are an error.
- An aggregate cannot stand in `WHERE`. Its own query in brackets can.
- In `FROM` the answer is a table. Say what one row of it stands for.
- An average of counts needs two levels, and things without rows are not counted as 0.
- In `SELECT` a subquery adds a column and never changes the number of rows.
:::
