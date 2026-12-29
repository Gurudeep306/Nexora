---
id: how-to-attack
subject: sql
chapter: interview-patterns
title: From the sentence to the query
order: 1
prerequisites: []
pyq_topics: [db/sql]
est_minutes: 60
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.2 (Table Expressions) and 9.21 (Aggregate Functions)."
updated: "2026-12-28"
---

The interviewer says one sentence: “For each department, how many people earn more than one lakh?” Then it is quiet. You know `JOIN`, `GROUP BY` and `HAVING`. **Which one do you write first?**

Up to now each chapter told you its own tool. In an interview nobody tells you the tool. This chapter is about that moment.

:::why{#why}
- **The problem:** A question comes in plain words, about tables you see for the first time. You have about 15 minutes, and somebody is watching.
- **The obvious way:** Type `SELECT`, then the first words of the question, and repair the query until it runs.
- **Where it hurts:** A query that runs is not a query that is right. A department with nobody is missing, a person is counted twice, and no error tells you.
- **The idea:** First say what **one row of the answer** is. Then build the query in small steps, look at the rows after each, and at the end try to break it yourself.
:::

:::terms{#terms}
- **Grain:** What one row of a table or an answer stands for: “one row is one department”.
- **Bridge:** The condition that joins two tables.
- **Edge case:** An unusual but allowed table: no rows, one row, equal values, a missing value.
- **Tie:** Two rows with the same value where the question speaks of “the highest” or “the first”.
:::

## The query that runs, and is wrong

Here is the first idea of most people. It runs without an error, and it looks good.

:::machine{#fig-first-try spec="sql-13-attack-first" depth="quick"}
:::

- The question said **each** department. There are four, and only two are in the first answer.
- `WHERE` threw away the people of Support before any group was made. A group without rows does not exist.
- No error, no warning. Only somebody who knew what to expect could see it.

So the work is not typing. It is knowing what the answer must look like **before** you type.

:::world{#world}
- **Interviews:** You are judged on the questions you ask, the steps you take and the cases you test, not only on the last query.
- **Reports at work:** “Sales by shop” without the shops that sold nothing has misled many meetings.
- **Reading a query of somebody else:** Ask the same question: what is one row here? Most bugs show at once.
- **When not to work this way:** For a quick look at one table, just write `SELECT * FROM t LIMIT 10`.
:::

## What is one row of the answer?

**Picture it:** somebody asks you to print name badges. Before the design, you ask: one badge for each person, or one for each ticket? A person with two tickets makes the difference. A query needs the same answer first.

- “For **each** department” means one row for each department. That is the **grain**.
- The grain decides where the query starts and what stands in `GROUP BY`.

:::machine{#fig-plan spec="sql-13-attack-plan" depth="quick"}
:::

**Rule:** say aloud “one row is one …”. Start `FROM` at the table that has **all** of these things, also those with nothing to count.

The four questions, always in this order: One row is one what? Where do the facts stand, and what is the bridge? Which rows count? Which numbers, and what if there is nothing?

::::example{#ex-grain level="easy" title="Take a sentence apart" depth="quick"}
“Show the total hours spent on each project, with the project's name.”

:::step{why="The word after “each” names the grain."}
One row is one project. All projects stand in `project`, so `FROM project p`.
:::

:::step{why="The hours are in another table, and a project may have none."}
Hours stand in `works_on`. Bridge: `project_id`. Keep projects without hours: `LEFT JOIN`.
:::

:::step{why="One row for each project, so the many rows of hours must become one."}
`GROUP BY p.project_id, p.name` and `sum(w.hours)`. For nobody, the sum is `NULL`, so write `coalesce(sum(w.hours), 0)`.
:::

:::answer
**4 rows**, one for each project. “Archive” is there with 0 hours.
:::
::::

**Spot it:** the words “each”, “every”, “per” and “by” name the grain. No such word, and a single number asked: the answer is one row. “List the …” names the grain as well: list the **customers** means one row for each customer.

:::trick{#trick-each title="Underline the word after “each”" depth="quick"}
Underline it, write “one row = one …” above your query, and count how many rows you expect.

- **Works when:** the thing after “each” has a table of its own.
- **Fails when:** it is a value or a day that may be missing: “sales for each day” has no table of days. Then you must make one.
- **Example:** “orders per customer”, 5 customers: expect 5 rows. Fewer means that somebody was lost.
:::

::::example{#ex-list view="row" level="easy" title="“List the customers who …”" adds="a list of people is one row for each person, however often they match" depth="quick"}
“List the customers who have bought a mug.” Bina bought mugs in two orders. What is one row?

:::step{why="The question lists customers, not orders."}
One row is one customer, so Bina may stand there only once.
:::

:::step{why="A join would print a customer once for each order. EXISTS only asks yes or no."}
`FROM customer c WHERE EXISTS (…)` keeps the grain.
:::

:::answer
**2 rows:** Bina and Charu. A plain join gives 3.
:::

:::machine{#fig-ex-list spec="sql-13-attack-list" depth="quick"}
:::
::::

::::example{#ex-two-facts view="row" level="medium" title="Two numbers from two tables" adds="two one-to-many joins multiply each other" depth="quick"}
“For each department: the number of people and the number of projects.” Somebody joins `dept`, `emp` and `project`, then counts. What goes wrong?

:::step{why="One department has many people and many projects. Every person meets every project."}
Engineering has 4 people and 2 projects: 8 rows, not 4.
:::

:::step{why="The grain must be right before two results are put together."}
Count each table alone, one row for each department. Then join the two small tables.
:::

:::answer
**Count first, join later.** `count(DISTINCT …)` repairs a count, but it cannot repair a sum.
:::

:::machine{#fig-ex-two spec="sql-13-attack-two" depth="quick"}
:::
::::

::::example{#ex-pair view="row" level="gate" title="When the grain is a pair" adds="two words can name the grain together" depth="quick"}
“For each customer **and** each category: how much was spent? Show 0 where nothing was bought.” There are 5 customers and 3 categories. How many rows?

:::step{why="Both words together name one row."}
One row is one pair (customer, category).
:::

:::step{why="Pairs that never happened stand in no table, so they must be made."}
`customer CROSS JOIN (SELECT DISTINCT category FROM product)` gives them all. Then the sales come in with a `LEFT JOIN`.
:::

:::answer
**15 rows.** Without the cross join only the pairs with a sale appear.
:::
::::

:::practice{id="nx-sql-13-01-q01" view="row" title="How many rows should come out?" depth="quick"}
:::
:::practice{id="nx-sql-13-01-q02" view="row" title="Which table comes first?" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s03" view="row" depth="quick"}
:::

## Build it in checked steps

**Picture it:** a cook tastes the soup after each spice, not after the tenth. If it is wrong, the last spice did it. A query is built in the same way: add one clause, run, look.

- Ask “who are the people above their department's average?”. That is three small questions.
- Each step gives a table you can **check by eye**. When a number is wrong, you know which step made it.

:::machine{#fig-build spec="sql-13-attack-build" depth="quick"}
:::

**Rule:** one step, one `WITH` name. After each step run `SELECT * FROM` that name, count its rows, and compare with what you expected.

Say the step aloud while you write it. The interviewer can then follow you, and can help before you go wrong.

::::example{#ex-build level="medium" title="Three small questions instead of one" depth="quick"}
“Which customers spent more than 1000 in delivered orders?”

:::step{why="Money stands nowhere. It must be worked out from pieces and price, one line of an order at a time."}
Step 1: join `orders`, `item` and `product`; keep only delivered orders. One row is one line of an order.
:::

:::step{why="Now go from lines to customers."}
Step 2: `GROUP BY customer_id`, `sum(qty * price)`. One row is one customer.
:::

:::step{why="The filter needs the finished sum, so it comes last."}
Step 3: keep the sums above 1000, and bring in the name.
:::

:::answer
**Aman (2750) and Bina (2200).** Three steps, and each was small enough to check.
:::
::::

**Spot it:** the sentence compares something with a number that does not stand in any table: “above the average”, “more than half of all”, “the month with the most”. First make that number, in a step of its own.

:::trick{#trick-with title="Name the steps like nouns" depth="quick"}
Call each `WITH` step by what one row of it is: `dept_avg`, `daily_sales`, `first_order`. Then the last `SELECT` reads like the question.

- **Works when:** each step has one clear grain.
- **Fails when:** you need a name such as `temp2`. Then you do not know yet what a row of it is.
- **Example:** `SELECT … FROM emp JOIN dept_avg USING (dept_id) WHERE salary > average`.
:::

::::example{#ex-expect view="row" level="easy" title="Say the number of rows first" adds="a wrong number of rows shows the bug before you read a value" depth="quick"}
You join `emp` (10 rows) with `dept` to add the city. Before you run it: how many rows do you expect?

:::step{why="dept_id is the key of dept, so nobody can meet two departments."}
At most 10.
:::

:::step{why="Jai has no department, so the join finds no partner."}
Exactly 9.
:::

:::answer
**9 rows.** If you need all 10 people, this is the moment to write `LEFT JOIN`. If you see 40, the bridge is missing.
:::
::::

::::example{#ex-share view="row" level="medium" title="A share of the whole" adds="a step may give one single row that every row uses" depth="quick"}
“What percentage of all salaries does each department pay?” Which steps?

:::step{why="Two different grains are needed: one row for each department, and one for the company."}
Step 1: the sum for each department. Step 2: the sum of all.
:::

:::step{why="The second step has one row, so CROSS JOIN repeats nothing."}
Divide, times 100.0. The decimal point keeps the digits after the comma.
:::

:::answer
**Engineering pays about 55 percent**, from two steps you can check alone.
:::

:::machine{#fig-ex-share spec="sql-13-attack-share" depth="quick"}
:::
::::

::::example{#ex-month view="row" level="gate" title="The month with the most orders" adds="the extreme of a count needs the counts first, and may be shared" depth="quick"}
“In which month were the most orders placed?” January has 3 orders, February 3, March 2.

:::step{why="Step 1: one row is one month."}
`GROUP BY` month, `count(*)`.
:::

:::step{why="Step 2: the largest of these counts. LIMIT 1 would hide the second month."}
Keep the months whose count equals the maximum.
:::

:::answer
**Two months: January and February.** Ask what to do with a tie before you write `LIMIT 1`.
:::

:::machine{#fig-ex-month spec="sql-13-attack-month" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-01-q03" view="row" title="Which step is wrong?" depth="quick"}
:::
:::practice{id="nx-sql-13-01-q04" view="row" title="A sum after two joins" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s06" view="row" depth="quick"}
:::

## Test it like the interviewer

**Picture it:** you hand over a chair. The buyer does not only look at it, but sits down, leans back and rocks. The interviewer does this with your query: an empty table, two equal salaries, a missing value.

- Do it first yourself, aloud. This is what separates a good answer from a finished one.
- You do not need many rows. One awkward row is enough for each test.

:::machine{#fig-tests spec="sql-13-attack-tests" depth="quick"}
:::

**Rule:** four tests for every query: **no rows, one row, a tie, a NULL.** For each, say what should come out, then look.

| Test | What often breaks | The repair |
|---|---|---|
| No rows | `sum` gives `NULL`, a group is missing | `coalesce`, `LEFT JOIN` |
| One row | “second highest” has no answer | decide: no row, or `NULL` |
| A tie | `LIMIT 1` picks one of two | `rank`, or a second key |
| A `NULL` | `<>` and `NOT IN` lose rows | `IS DISTINCT FROM`, `NOT EXISTS` |

::::example{#ex-test level="medium" title="Break your own query" depth="quick"}
“Employees who are not in department 20”: `SELECT name FROM emp WHERE dept_id <> 20`.

:::step{why="Ten people, three of them in Sales. Seven should be left."}
Expected: 7 rows. The query gives 6.
:::

:::step{why="Look for the missing one: whose value is unusual?"}
Jai has `dept_id` `NULL`. `NULL <> 20` is unknown, and unknown is not true.
:::

:::answer
Write `WHERE dept_id IS DISTINCT FROM 20`: **7 rows**. Or ask: “Shall people without a department count?”
:::
::::

**Spot it:** “highest”, “first” and “latest” call for the tie test. “Not”, “never” and “except” call for the `NULL` test. “Total” and “average” call for the empty test.

:::trick{#trick-values title="A tiny table in the query itself" depth="quick"}
Write the awkward rows with `VALUES` and test on them, without touching a real table: `WITH emp(name, salary) AS (VALUES ('A', 10), ('B', 10)) SELECT …`.

- **Works when:** the query reads few columns.
- **Fails when:** a column has only `NULL`. Then its type is text, so write `NULL::integer`.
- **Example:** two equal salaries show at once whether `LIMIT 1` loses a person.
:::

::::example{#ex-avg view="row" level="easy" title="The average of nobody" adds="an aggregate without rows gives NULL, but a count gives 0" depth="quick"}
What do `count(*)`, `sum(salary)` and `avg(salary)` give for a department without people?

:::step{why="Counting nothing is a number. Adding up nothing has no value in SQL."}
`count` gives 0. `sum` and `avg` give `NULL`.
:::

:::answer
**0, NULL, NULL**, in one row. A report usually wants `coalesce(sum(salary), 0)`. An average of nobody should stay empty.
:::

:::machine{#fig-ex-avg spec="sql-13-attack-avg" depth="quick"}
:::
::::

::::example{#ex-not-in view="row" level="medium" title="Nobody without a team?" adds="one NULL inside NOT IN empties the whole answer" depth="quick"}
“Who manages nobody?” `WHERE emp_id NOT IN (SELECT manager_id FROM emp)` gives no row at all. Why?

:::step{why="Anita has no manager, so the list contains a NULL."}
For Dev it asks: is 4 different from 1, 2, 3, 8 **and from NULL**? The last answer is unknown.
:::

:::answer
**Nobody passes.** `NOT EXISTS` only looks for a row that fits, so it gives the 6 right people.
:::

:::machine{#fig-ex-not-in spec="sql-13-attack-not-in" depth="quick"}
:::
::::

::::example{#ex-clarify view="row" level="gate" title="One sentence, two right queries" adds="some edge cases are a question to the interviewer, not a bug" depth="quick"}
“The average number of orders for each customer.” There are 8 orders. 5 customers are registered, 4 have ordered. 1.6 or 2?

:::step{why="Which customers belong to the average? The sentence does not say."}
All registered: $8 / 5 = 1.6$. Only buyers: $8 / 4 = 2$.
:::

:::answer
**Both can be right.** Say it: “I count customers without an order as zero. Is that what you want?” This one question often counts more than the query.
:::
::::

:::practice{id="nx-sql-13-01-q05" view="row" title="Which tests does it fail?" depth="quick"}
:::
:::practice{id="nx-sql-13-01-q06" view="row" title="What does an empty table print?" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-01-s08" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- First sentence, always: “one row of the answer is one …”.
- Start at the table that has all of these things. The rest comes in with `LEFT JOIN`.
- Two lists that hang on one thing: count each alone, then join.
- One step, one `WITH` name, one look. Say how many rows you expect before you run.
- Four tests: no rows, one row, a tie, a `NULL`.
- What the sentence leaves open, ask. Then write down the answer you got.
:::
