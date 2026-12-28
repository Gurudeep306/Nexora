---
id: aggregates
subject: sql
chapter: groups-and-totals
title: count, sum, avg, min, max
order: 1
prerequisites: []
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 9.21 (Aggregate Functions) and 2.7."
updated: "2026-12-28"
---

The marks of the course Databases are in: 88, 64, 71, 95. The head of department has one minute and one question: **how did the class do?**

Nobody wants to hear four marks, or four hundred. One or two numbers are wanted. So far every row of an answer came from a row of a table. Now many rows must become one.

Scope: **GATE 2027**. Every report, every dashboard and most interview questions begin here.

:::why{#why}
- **The problem:** 400 students wrote the exam. One number must say how it went.
- **The obvious way:** Print all marks and add them up in a spreadsheet.
- **Where it hurts:** 400 rows leave the database to make one number. For a national exam it is a million rows, again for every question and for everybody who asks.
- **The idea:** Let the database add while it reads. It keeps one small counter, forgets each row after using it, and sends one row. This is an **aggregate**.
:::

:::terms{#terms}
- **Aggregate:** A function that reads many rows and gives one value: `count`, `sum`, `avg`, `min`, `max`.
- **Counter:** What the database remembers while it reads: the sum so far, the number of values so far.
- **Known value:** A value that is not `NULL`.
- **Counting:** `count(*)` gives the number of rows, `count(x)` the number of known values in column `x`.
:::

## Who does the adding?

Take the obvious way and look at what travels.

:::machine{#fig-all spec="sql-05-all-or-one" depth="quick"}
:::

How would you do it yourself, without writing the marks down again? Read the first mark and remember two things: the sum so far, and how many marks you have seen.

1. 88: sum 88, seen 1.
2. 64: sum 152, seen 2.
3. 71: sum 223, seen 3.
4. 95: sum 318, seen 4. Now divide: 318 ÷ 4 = **79.5**.

You never needed an old mark again. In SQL you name the number you want, and this happens while the table is read:

:::sql{#sql-first db="college" title="How did the class do?"}
```sql
SELECT count(*), min(marks), max(marks), avg(marks)
FROM enrolled
WHERE course_id = 'C1';
```
:::

PostgreSQL prints the average with many places after the point. `round(avg(marks), 2)` keeps two.

:::world{#world}
- **A fuel pump:** It shows litres and money, not each drop. Two counters run while the fuel does.
- **An online shop:** “4.3 stars from 1,208 ratings” is `avg` and `count` over the ratings.
- **A result notice:** Highest, lowest and average mark of a class.
- **When not to use it:** When you need the rows themselves. `max(marks)` tells you 95, but not **who** has 95.
:::

## One number from many rows

**Picture it:** the conductor of a bus has a clicker. One click for each passenger. At the end he can say how many came, but not who they were.

- Each aggregate has its own counter.
- All of them run at the same time, over the same rows.

:::machine{#fig-run spec="sql-05-run" depth="quick"}
:::

**Rule:** an aggregate without `GROUP BY` makes exactly **one row** out of all rows that `WHERE` lets through.

`min` and `max` also work on texts and dates: the first name in the alphabet, the latest order.

::::example{#ex-gap level="easy" title="How far is the best above the average?" depth="quick"}
For course C1, by how much does the best mark beat the average?

:::step{why="The words name the numbers: best is max, average is avg."}
`max(marks)` and `avg(marks)`.
:::

:::step{why="Both numbers belong to the same rows, so one WHERE serves both."}
`FROM enrolled WHERE course_id = 'C1'`
:::

:::step{why="After the reading each aggregate is a plain number. You may calculate with it."}
`SELECT max(marks) - avg(marks)`: $95 - 79.5$.
:::

:::answer
**15.5**, in one row. Check: the largest value can never be below the average, so the answer is never negative.
:::
::::

**Spot it:** “how many”, “total”, “on average”, “the highest”, and only one line is expected.

:::trick{#trick-sum title="Turn an average back into a sum" depth="quick"}
Averages cannot be added, but sums can. Replace each average by average × count, add or subtract, and divide at the end.

- **Works when:** you know how many values stand behind each average.
- **Fails when:** you take the average of averages of groups with different sizes.
- **Example:** 4 marks with average 79.5 give 318. A fifth mark of 92 makes 410 ÷ 5 = 82.
:::

::::example{#ex-where view="row" level="easy" title="How many in CS?" adds="WHERE chooses the rows before anything is counted" depth="quick"}
How many students has CS, and what is the best cgpa among them?

:::step{why="The condition speaks about one student, so it is a WHERE."}
Three rows stay: 9.1, 8.2, 9.4.
:::

:::answer
**3 and 9.4.** The counters never see the other five students.
:::

:::machine{#fig-ex-where spec="sql-05-ex-where" depth="quick"}
:::
::::

::::example{#ex-int view="row" level="medium" title="sum ÷ count is not always avg" adds="integers divide without a remainder" depth="quick"}
`x` is an integer column with 10, 11, 14. Are `avg(x)` and `sum(x) / count(x)` the same?

:::step{why="35 and 3 are both integers, and PostgreSQL then gives an integer."}
$35 / 3$ prints 11.
:::

:::answer
**No: 11.67 against 11.** In SQL Server even `avg` of an integer column gives an integer. There you write `avg(1.0 * x)`.
:::

:::machine{#fig-ex-int spec="sql-05-ex-int" depth="quick"}
:::
::::

::::example{#ex-who view="row" level="gate" title="Who has the highest cgpa?" adds="an aggregate and a plain column cannot stand side by side" depth="quick"}
Somebody writes `SELECT name, max(cgpa) FROM student`. What happens, and what is right?

:::step{why="There is one row for 8 students. Whose name should stand in it?"}
PostgreSQL refuses: `name` must appear in GROUP BY or be used in an aggregate.
:::

:::step{why="Find the number first. Then look for the rows that have it."}
`WHERE cgpa = (SELECT max(cgpa) FROM student)`
:::

:::answer
**Divya, 9.4.** If two students shared the best cgpa, both would be printed.
:::

:::machine{#fig-ex-who spec="sql-05-ex-who" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-01-q01" view="row" title="The tenth mark" depth="quick"}
:::
:::solve{id="nx-sql-05-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-01-s02" view="row" depth="quick"}
:::

## What NULL does to a total

**Picture it:** a teacher has three answer sheets of the course Algorithms. Two are marked, 91 and 90. The third is still in the bag. How many sheets are there? Three. What is the average mark? You would add two marks and divide by two.

- The sheet in the bag is a **row**, so `count(*)` counts it.
- Its mark is **not known**, so nothing can be done with it.

:::machine{#fig-nulls spec="sql-05-nulls" depth="quick"}
:::

**Rule:** `count(*)` counts rows. `count(x)`, `sum(x)`, `avg(x)`, `min(x)`, `max(x)` pass over `NULL`. So `avg(x)` is `sum(x)` divided by `count(x)`, never by `count(*)`.

Arithmetic inside one row is another matter: `NULL + 5` is `NULL`. That happens **before** the aggregate sees the value.

::::example{#ex-heads level="easy" title="How many teachers have a head?" depth="quick"}
`teacher.head_id` names the head of a teacher. The heads themselves have `NULL` there. Count the teachers with a head and those without.

:::step{why="A teacher with a head has a known value in the column."}
`count(head_id)`: Arun and Kabir, so 2.
:::

:::step{why="All teachers, whatever stands in the column."}
`count(*)`: 5.
:::

:::answer
**2 with a head and 5 − 2 = 3 without.** No `WHERE` was needed, so both numbers come out of one query.
:::
::::

**Spot it:** a `NULL` in the printed table, and an aggregate in the query.

:::trick{#trick-nks title="Write down three numbers: n, k, s" depth="quick"}
Count the rows (n), count the known values (k), add them (s). Every question is answered from these: `count(*)` is n, `count(x)` is k, `sum` is s, `avg` is s ÷ k.

- **Works when:** the aggregate works on a plain column.
- **Fails when:** a function changes the NULLs first, as `coalesce(x, 0)` does. Then k is n.
- **Example:** 4, NULL, 6: n = 3, k = 2, s = 10, so the average is 5.
:::

::::example{#ex-zero view="row" level="easy" title="Not known, or zero?" adds="coalesce puts the row back into the average" depth="quick"}
The marks of C3 are 91, NULL, 90. What do `avg(marks)` and `avg(coalesce(marks, 0))` give?

:::step{why="The first passes over the NULL. The second meets a 0 in its place."}
$181 / 2$ and $181 / 3$.
:::

:::answer
**90.5 and 60.33.** Which one is right depends on what the `NULL` means, so ask.
:::

:::machine{#fig-ex-zero spec="sql-05-ex-zero" depth="quick"}
:::
::::

::::example{#ex-two-sums view="row" level="medium" title="sum(a) + sum(b), or sum(a + b)?" adds="one NULL can take its neighbour out of the sum" depth="quick"}
`pay(wage, bonus)` holds (10, 1), (20, NULL), (30, 3). Do both ways give the same total?

:::step{why="Each sum passes over its own NULLs only."}
$60 + 4 = 64$.
:::

:::step{why="20 + NULL is NULL, so this row gives nothing at all."}
$11 + 33 = 44$.
:::

:::answer
**No: 64 and 44.** The wage of 20 has disappeared without an error.
:::

:::machine{#fig-ex-two-sums spec="sql-05-ex-two-sums" depth="quick"}
:::
::::

::::example{#ex-where-null view="row" level="gate" title="Everything except 10" adds="WHERE can throw the NULL away first" depth="quick"}
`t(x)` holds 10, 20, NULL, 30. What does `SELECT count(*), count(x) FROM t WHERE x <> 10` print?

:::step{why="NULL <> 10 is unknown, and WHERE keeps only what is true."}
The rows 20 and 30 stay.
:::

:::answer
**2 and 2**, not 3 and 2. After this `WHERE` there is no `NULL` left to make a difference.
:::

:::machine{#fig-ex-where-null spec="sql-05-ex-where-null" depth="quick"}
:::
::::

:::pyq{id="it-2004-it-76" view="row" title="Five more marks for everybody" tests="fig-nulls,trick-nks" depth="quick"}
:::
:::practice{id="nx-sql-05-01-q02" view="row" title="Three aggregates on one column" depth="quick"}
:::
:::practice{id="nx-sql-05-01-q03" view="row" title="Which of them equal avg(x)?" depth="quick"}
:::
:::practice{id="nx-sql-05-01-q06" view="row" title="Ten people, six bonuses" depth="quick"}
:::
:::solve{id="nx-sql-05-01-s03" view="row" depth="quick"}
:::

## Repeats, and no rows at all

**Picture it:** a library counts at the door. 300 visits today, but only 180 people, because many came twice. Both numbers are true. They answer different questions.

- `count(x)` counts visits.
- `count(DISTINCT x)` counts people: each different value once.

:::machine{#fig-distinct spec="sql-05-distinct" depth="quick"}
:::

**Rule:** `DISTINCT` inside the brackets lets each known value in only once. If there is **no row**, `count` gives 0 and all others give `NULL`, and still one row is printed.

Why is a sum of nothing not 0? SQL says: nobody told me any value, so I do not know the sum. A report wants 0, and you write it yourself: `coalesce(sum(x), 0)`.

::::example{#ex-depts level="easy" title="In how many departments do we have students?" depth="quick"}
The column `student.dept_id` holds CS, CS, EE, ME, CS, EE, ME, NULL.

:::step{why="The question is about departments, not about students. A repeated value must count once."}
`count(DISTINCT dept_id)`
:::

:::step{why="Take the values one after the other and strike out what you had."}
CS, EE, ME. The `NULL` is no department.
:::

:::answer
**3.** Without `DISTINCT` it would be 7, the students who have a department.
:::
::::

**Spot it:** “how many **different**”, “in how many cities”, or a table that may be empty.

:::trick{#trick-coalesce title="A total that may be empty needs coalesce" depth="quick"}
Before you hand in a `sum`, imagine that no row passes the `WHERE`. If 0 is wanted, wrap it: `coalesce(sum(x), 0)`.

- **Works when:** there is no `GROUP BY`, so one row always comes.
- **Fails when:** there is a `GROUP BY`. Then no row comes at all, and there is nothing to wrap.
- **Example:** money returned in a month without returns: 0, not an empty field.
:::

::::example{#ex-empty view="row" level="easy" title="Nobody is in year 4" adds="an empty input still gives a row" depth="quick"}
How many rows does `SELECT count(*), sum(cgpa) FROM student WHERE year = 4` print?

:::step{why="Without GROUP BY all rows together are one group, even if there are none."}
One row comes out.
:::

:::answer
**One row: 0 and NULL.** “No students” is an answer as well.
:::

:::machine{#fig-ex-empty spec="sql-05-ex-empty" depth="quick"}
:::
::::

::::example{#ex-sumdist view="row" level="medium" title="DISTINCT in a sum of money" adds="equal amounts are not copies of each other" depth="quick"}
What do the teachers of CS earn together: 90000, 70000, 70000? Somebody writes `sum(DISTINCT salary)` “to be safe”.

:::step{why="DISTINCT looks at the number only. It cannot know that two people stand behind it."}
$90000 + 70000 = 160000$.
:::

:::answer
**Wrong: it is 230000.** Use `DISTINCT` for counting different things, not for money.
:::

:::machine{#fig-ex-sumdist spec="sql-05-ex-sumdist" depth="quick"}
:::
::::

::::example{#ex-outside view="row" level="gate" title="DISTINCT on the wrong side" adds="outside the brackets DISTINCT works on finished rows" depth="quick"}
What do `SELECT DISTINCT count(dept_id)` and `SELECT count(DISTINCT dept_id)` give on `student`?

:::step{why="Outside: count first, then remove repeated rows from the answer."}
7, and a single row has no copy.
:::

:::step{why="Inside: remove repeated values, then count."}
3.
:::

:::answer
**7 and 3.** No error warns you.
:::

:::machine{#fig-ex-outside spec="sql-05-ex-outside" depth="quick"}
:::
::::

:::practice{id="nx-sql-05-01-q04" view="row" title="How many are repeats?" depth="quick"}
:::
:::practice{id="nx-sql-05-01-q05" view="row" title="Three aggregates on nothing" depth="quick"}
:::

Now three where you have to think of the empty table and the repeats yourself. They are run on such tables.

:::solve{id="nx-sql-05-01-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-01-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-05-01-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- An aggregate reads many rows and gives one value. Without `GROUP BY` one row always comes out.
- `WHERE` runs first: what it drops is in no total.
- `count(*)` counts rows. Everything else passes over `NULL`.
- `avg(x)` is `sum(x) / count(x)`, with an exact division.
- No rows: `count` is 0, the others are `NULL`. `coalesce(sum(x), 0)` makes it 0.
- `count(DISTINCT x)` counts different values. In a sum of money `DISTINCT` is a mistake.
- `max` gives the value, not the row it stands in.
:::
