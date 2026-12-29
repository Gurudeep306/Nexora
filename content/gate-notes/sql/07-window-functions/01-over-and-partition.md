---
id: over-and-partition
subject: sql
chapter: window-functions
title: "OVER: a total beside every row"
order: 1
prerequisites: []
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 3.5 (Window Functions), 4.2.8 (Window Function Calls) and 7.2.5 (Window Function Processing)."
updated: "2026-12-29"
---

It is the day of the salary talks. On the list stands “Farhan, Sales, 90000”. Is that much or little? The manager needs one more number **beside the name**: the average of Sales.
You can already make averages with `GROUP BY`. But `GROUP BY` gives one line for Sales, and Farhan is not in it.

This chapter is about answers that need both: the single row, and the group around it. Four lessons: totals beside rows, ranks, the row before, and running totals.

Scope: beyond the GATE syllabus, and asked in nearly every SQL interview for data work.

:::why{#why}
- **The problem:** 10 employees need the average of their own department beside their own salary.
- **The obvious way:** `GROUP BY dept_id` and `avg(salary)`. The averages are right.
- **Where it hurts:** Four groups give four rows. The ten names are gone, and SQL refuses to print them. You need a second query, and a join back to the table you started from.
- **The idea:** Work out the average over a group, but **write it beside each row** and fold nothing. That is a **window function**.
:::

:::terms{#terms}
- **Window function:** A function that looks at several rows and gives a value to each one. You know it by the word `OVER`.
- **Window:** The rows it may look at, seen from one row.
- **Partition:** A part of the rows, made of equal values. A window never looks out of its own partition.
- **`OVER ( … )`:** The brackets that describe the window. Empty brackets mean all rows.
- **To fold:** What `GROUP BY` does: many rows become one.
:::

## The names, or the averages

First ask for both in the way you know:

:::sql{#sql-refused db="company" title="A name beside an average" expect="error"}
```sql
SELECT name, dept_id, avg(salary)
FROM emp
GROUP BY dept_id;
```
:::

PostgreSQL is right to refuse. The line for Sales stands for three people. Whose name should it print?

:::machine{#fig-old spec="sql-07-over-old" depth="quick"}
:::

The way out is long: make the averages, then join them back to the same employees. It works, and for many years there was no other way.

## Fold nothing, write beside

Now do the same without folding. The rows are put together in parts, the total is made for each part, and then **every row gets a copy of it**.

:::machine{#fig-beside spec="sql-07-over-beside" depth="quick"}
:::

1. Put rows with the same department together. `PARTITION BY dept_id` says so.
2. Add up the salaries of one part.
3. Write that sum beside each row of the part.
4. Do the same for the next part. No row has disappeared.

:::sql{#sql-first db="company" title="Everybody, with the average of the department"}
```sql
SELECT name, dept_id, salary,
  round(avg(salary) OVER (PARTITION BY dept_id)) AS average
FROM emp;
```
:::

Read it aloud: “the average of the salary, over the rows with the same department”. Farhan has 90000, and beside it stands 140000.

:::intuition{#picture title="Keep this picture" depth="quick"}
`GROUP BY` puts the papers of a department into one envelope and writes the total on it. `OVER` leaves all papers on the table and writes the total **on each paper**.
:::

:::world{#world}
- **A report card:** Your marks stand beside the average of the class. Every pupil keeps a line.
- **Shares of a budget:** Each bill is shown with its percentage of the month.
- **Unusual values:** A bank compares a payment with the average payment of the same account.
- **When not to use it:** If you want one line for each group, use `GROUP BY`. A window would print that line again and again.
:::

## One total for all rows: OVER ()

**Picture it:** four friends share a bill. Each writes the own amount, and beside it the whole bill, to see the own share. The whole bill is one number, written four times.

:::machine{#fig-share spec="sql-07-over-share" depth="quick"}
:::

**Rule:** `sum(x) OVER ()` is the sum over **all rows that are left after `WHERE`**. It is the same in every row. Every aggregate you know can be used in this way: `count`, `sum`, `avg`, `min`, `max`.

::::example{#ex-share level="easy" title="From the question to the query" depth="quick"}
For each employee in Sales: how many percent of the money for Sales does this person get?

:::step{why="One line for each employee is wanted, so nothing may be folded."}
Not `GROUP BY`. `SELECT name, salary … FROM emp`.
:::

:::step{why="The question is about Sales alone, so the filter comes first and the total sees only Sales."}
`WHERE dept_id = 20`.
:::

:::step{why="A share is the part divided by the whole. The whole must stand in every row."}
`salary / sum(salary) OVER ()`.
:::

:::step{why="Two whole numbers would give a whole number, and here that is 0."}
`round(100.0 * salary / sum(salary) OVER (), 1)`.
:::

:::answer
Chitra **38.1**, Farhan **21.4**, Gita **40.5**. Check: together they are 100.
:::
::::

**Spot it:** “share of the total”, “percent of all”, “compared with the overall average”, and still one line for each row.

:::trick{#trick-count title="Count the rows before you count anything" depth="quick"}
A window never changes the number of rows. So the answer has as many rows as `FROM`, `WHERE` and `GROUP BY` leave.

- **Works when:** you are asked how many rows come out.
- **Fails when:** `DISTINCT` or `LIMIT` stands in the query. They run after the window and take rows away.
- **Example:** 10 rows, 3 left by `WHERE`, and `sum(x) OVER ()`: 3 rows.
:::

::::example{#ex-where view="row" level="easy" title="The filter comes first" adds="WHERE decides what the window can see" depth="quick"}
`SELECT name, count(*) OVER () FROM emp WHERE dept_id = 30`. The company has 10 employees, Support has 2. Which number stands beside the names?

:::step{why="WHERE runs before every window."}
Only Hari and Isha are left.
:::

:::answer
**2**, twice. The window cannot see the other eight.
:::
::::

::::example{#ex-divide view="row" level="medium" title="The percentages do not add up to 100" adds="a whole number divided by a whole number loses the rest" depth="quick"}
Somebody writes `100 * salary / (sum(salary) OVER ())` for Engineering. The four shares add up to 97, not to 100. Why?

:::step{why="salary is an integer, and PostgreSQL gives the sum of integers as a whole number."}
So `/` is the division without a rest: 37.3 becomes 37.
:::

:::answer
Write **`100.0`**. One decimal number makes the whole calculation decimal. MySQL divides with decimals by itself, SQL Server behaves like PostgreSQL.
:::

:::machine{#fig-ex-divide spec="sql-07-over-ex-divide" depth="quick"}
:::
::::

::::example{#ex-groups view="row" level="gate" title="The sum of a sum" adds="after GROUP BY the groups are the rows of the window" depth="quick"}
What is `sum(sum(salary)) OVER ()` in a query with `GROUP BY dept_id`? It looks like a mistake.

:::step{why="The groups are made before the windows. The inner sum belongs to GROUP BY."}
Inner `sum(salary)`: one total for each department.
:::

:::step{why="The window comes later. Its rows are the finished groups."}
Outer `sum( … ) OVER ()`: all these totals together.
:::

:::answer
**The total of all departments**, beside each department. So one query gives “each department and its share of the company”.
:::

:::machine{#fig-ex-groups spec="sql-07-over-ex-groups" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-01-q01" view="row" title="How many rows with OVER?" depth="quick"}
:::
:::practice{id="nx-sql-07-01-q02" view="row" title="Four numbers and their shares" depth="quick"}
:::
:::solve{id="nx-sql-07-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-01-s02" view="row" depth="quick"}
:::

## A total for each part: PARTITION BY

**Picture it:** every class of a school writes its own average on its own board. A pupil looks at the board of the own class and never at the one next door.

:::machine{#fig-parts spec="sql-07-over-parts" depth="quick"}
:::

**Rule:** `PARTITION BY a` cuts the rows into parts with an equal `a`. Each row gets the value of **its own** part. With `PARTITION BY a, b` two rows must agree in both.

- It is like `GROUP BY`, but only for this one function. The next column may use another partition, or none.
- `NULL` values stand together in one part, just as in `GROUP BY`.

::::example{#ex-diff level="easy" title="Above or below the average?" depth="quick"}
Print how far each employee is from the average of the own department.

:::step{why="Find the words that say which rows belong together."}
“of the **own department**”: `PARTITION BY dept_id`.
:::

:::step{why="A window function is a value like any other, so you can calculate with it."}
`salary - avg(salary) OVER (PARTITION BY dept_id)`.
:::

:::answer
Farhan: 90000 − 140000 = **−50000**. Gita: 170000 − 140000 = **30000**. Check: inside one department the differences add up to 0.
:::
::::

**Spot it:** “of **their** department”, “of the **same** city”, “within each class”, “compared with their group”.

:::trick{#trick-own title="Find the word “own”" depth="quick"}
Say the question again with “own”: “the average of the **own** department”. What follows “own” goes behind `PARTITION BY`.

- **Works when:** each row is compared with rows that share a value with it.
- **Fails when:** the answer has one line for each department. Then nothing is compared, and `GROUP BY` is right.
- **Example:** “each student and the best marks of the own course”: `max(marks) OVER (PARTITION BY course_id)`.
:::

::::example{#ex-null view="row" level="easy" title="People without a department" adds="all NULLs form one partition" depth="quick"}
Jai and Kala have no department. Which number does `count(*) OVER (PARTITION BY dept_id)` write beside them?

:::step{why="NULL = NULL is not true, but making parts does not ask that question. It puts NULLs together."}
Both are in one part.
:::

:::answer
**2**. If “no department” should not count as a department, filter it out with `WHERE dept_id IS NOT NULL`.
:::

:::machine{#fig-ex-null spec="sql-07-over-ex-null" depth="quick"}
:::
::::

::::example{#ex-two view="row" level="medium" title="Two windows in one query" adds="each function has a window of its own" depth="quick"}
Beside each name: how many people work in the department, and how many have the same manager. Does this need two queries?

:::step{why="GROUP BY is one for the whole query. OVER belongs to one function."}
Two functions, two brackets: `PARTITION BY dept_id` and `PARTITION BY manager_id`.
:::

:::answer
**One query.** Choose a window under the picture and see how the rows are put together in another way.
:::

:::machine{#fig-ex-two spec="sql-07-over-ex-two" depth="quick"}
:::
::::

::::example{#ex-pair view="row" level="gate" title="Partition by two columns" adds="more columns make smaller parts" depth="quick"}
CS and EE have five students, in years 2, 2, 3 and 3, 2. How many parts does `PARTITION BY dept_id, year` make, and how large is the largest?

:::step{why="A part is one pair of values that really occurs."}
(CS, 2), (CS, 3), (EE, 2), (EE, 3).
:::

:::step{why="Only Asha and Ravi agree in both columns."}
Sizes 2, 1, 1, 1.
:::

:::answer
**4 parts**, the largest has **2** rows. Partitioning by the whole key would make every part one row, and every average the value itself.
:::

:::machine{#fig-ex-pair spec="sql-07-over-ex-pair" depth="quick"}
:::
::::

:::practice{id="nx-sql-07-01-q03" view="row" title="Add up a column of maxima" depth="quick"}
:::
:::practice{id="nx-sql-07-01-q04" view="row" title="What can differ in one department?" depth="quick"}
:::
:::solve{id="nx-sql-07-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-01-s04" view="row" depth="quick"}
:::

## Filter on a window

“Who earns more than the average of the department?” The average is there now, so write it into `WHERE`:

:::sql{#sql-early db="company" title="Too early" expect="error"}
```sql
SELECT name, salary
FROM emp
WHERE salary > avg(salary) OVER (PARTITION BY dept_id);
```
:::

**Picture it:** you cannot send home everybody below the average while people are still coming in. First all must be there, then you can choose.

`WHERE` decides **which rows the window sees**. So it must be finished before the window begins. The order is:

`FROM` → `WHERE` → `GROUP BY` → `HAVING` → **windows** → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`

:::machine{#fig-filter spec="sql-07-over-filter" depth="quick"}
:::

**Rule:** to filter on a window, put it into an inner query, give it a name, and filter **in the query around it**.

::::example{#ex-above level="medium" title="Above the own average" depth="quick"}
Write the question from above so that it runs.

:::step{why="The average must exist as a column before it can be compared."}
Inner query: `name`, `salary` and `avg(salary) OVER (PARTITION BY dept_id) AS average`.
:::

:::step{why="For the outer query this is a normal table, and average is a normal column."}
`WITH w AS ( … ) SELECT name, salary FROM w WHERE salary > average`.
:::

:::answer
**5 people:** Anita, Bala, Chitra, Gita and Hari. Jai is alone in his part and equal to its average, so he is not in the list.
:::
::::

**Spot it:** the question **chooses** rows by something that compares them with their group: “who earns more than the average of …”, “the best three of each …”.

:::trick{#trick-later title="One level later" depth="quick"}
Write the window as a column first and look at it. Then wrap the whole query and filter by the name of that column.

- **Works when:** the condition contains `OVER`, or a name given to such a column.
- **Fails when:** the condition is about a plain column. If the total should be made of the chosen rows only, it belongs inside.
- **Example:** `SELECT * FROM (SELECT …, count(*) OVER () AS n FROM t) w WHERE n > 5`.
:::

::::example{#ex-inside view="row" level="easy" title="The same filter in two places" adds="inside, the filter changes the numbers; outside, only the rows" depth="quick"}
“Employees above 150000, and beside them the number of people in the company.” Should the filter stand inside or outside?

:::step{why="The number is about the whole company, so the window must see everybody."}
The filter has to wait: outside.
:::

:::answer
**Outside.** Inside, the number would be 4: the well-paid ones only.
:::

:::machine{#fig-ex-inside spec="sql-07-over-ex-inside" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="medium" title="Sort by a window" adds="ORDER BY comes late enough to use a window" depth="quick"}
May `ORDER BY count(*) OVER (PARTITION BY dept_id) DESC, name` stand at the end of a query, without an inner query?

:::step{why="Look at the order of the clauses: windows, SELECT, then ORDER BY."}
When the rows are sorted, the windows are ready.
:::

:::answer
**Yes.** It lists the people of the largest department first. `SELECT` and `ORDER BY` are the only two places.
:::
::::

::::example{#ex-distinct view="row" level="gate" title="DISTINCT together with OVER" adds="DISTINCT runs after the window and does not change its numbers" depth="quick"}
Sales has 3 people, Support 2. What does `SELECT DISTINCT dept_id, count(*) OVER (PARTITION BY dept_id)` print for them?

:::step{why="The window is worked out first, on all five rows."}
3, 3, 3 and 2, 2.
:::

:::step{why="Then equal rows are thrown away."}
(20, 3) and (30, 2) are left.
:::

:::answer
**2 rows**, with the numbers **3 and 2**. The same as `GROUP BY`, only by a longer way.
:::

:::machine{#fig-ex-distinct spec="sql-07-over-ex-distinct" depth="quick"}
:::
::::

**Other databases:** Snowflake, BigQuery, DuckDB and Oracle 26ai have a clause `QUALIFY` for this. PostgreSQL 19 and SQL Server 2025 do not, so know the wrapped query.

:::practice{id="nx-sql-07-01-q05" view="row" title="Where may a window stand?" depth="quick"}
:::
:::practice{id="nx-sql-07-01-q06" view="row" title="DISTINCT counts" depth="quick"}
:::
:::solve{id="nx-sql-07-01-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-07-01-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `GROUP BY` folds rows into one. `OVER` writes the value beside each row and folds nothing.
- `OVER ()` looks at all rows that are left after `WHERE`.
- `PARTITION BY` gives each part its own value. All `NULL`s are one part.
- Every function has its own window, so one query can hold several.
- Windows run after `WHERE`, `GROUP BY` and `HAVING`, and before `DISTINCT`, `ORDER BY` and `LIMIT`.
- To filter on a window, wrap the query and filter outside.
- For shares write `100.0`, or the decimals are lost.
:::
