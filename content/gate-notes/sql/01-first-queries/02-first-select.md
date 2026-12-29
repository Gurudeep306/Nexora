---
id: first-select
subject: sql
chapter: first-queries
title: "SELECT and FROM"
order: 2
prerequisites: [tables-and-keys]
pyq_topics: [db/sql]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.3 (Select Lists) and 4.1 (Lexical Structure); MySQL 8.4 manual, section 14.4.3 (||)."
updated: "2026-12-28"
---

The canteen asks the office for a list: who works in which department? Somebody types `SELECT * FROM emp` and sends the result.
**An hour later the whole company knows what the boss earns.**

You can already show a whole table. Now you take out exactly the columns you want, and build new ones that the table does not have.

Scope: **GATE 2027**. Every query you will ever write starts with these two words.

:::why{#why}
- **The problem:** `emp` has 6 columns. The canteen needs 2 of them.
- **The obvious way:** Print everything, then cut out the two columns by hand.
- **Where it hurts:** With 10,000 rows of 6 values, 40,000 values are sent for nothing, and four of the columns were not for the canteen’s eyes.
- **The idea:** Name the columns in the question. The database hands out these and nothing else. That is the word `SELECT`.
:::

:::terms{#terms}
- **Query:** A question written in SQL. Its answer is a table again.
- **Clause:** One part of a query with its own key word, such as `FROM emp`.
- **SELECT list:** What stands after `SELECT`: the columns of the answer.
- **Expression:** Something to be worked out for each row, such as `salary * 12`.
- **Alias:** A name that you give with `AS`.
- **Duplicate:** A row of the answer that is equal to another one.
:::

## The list for the canteen

:::machine{#fig-leak spec="sql-01-leak" depth="quick"}
:::

By hand you would do the same: lay a sheet of paper with two slits on the table, one over `name`, one over `dept_id`.

1. `FROM emp`: which table lies under the paper?
2. `SELECT name, dept_id`: where are the slits?
3. Read off what you see, row by row.

:::sql{#sql-first db="company" title="Two columns of the employees"}
```sql
SELECT name, dept_id
FROM emp;
```
:::

Put the two columns in the other order and run it again. The answer follows your order, not that of the table.

:::world{#world}
- **An app’s contact list:** It asks for name and picture only. The other fields come when you open a contact.
- **A bill:** `qty * price` is worked out in the query. The product is not stored, so it can never disagree with its two parts.
- **A drop-down menu of cities:** `SELECT DISTINCT city`, so that each city stands there once.
- **When to use the star:** While you look around. In a program, name the columns: the table may get a new one tomorrow.
:::

## Choose and compute columns

**Picture it:** a machine stands beside the table. The rows go through it one by one, and for each it prints one line. What the line holds, you decide. The machine never prints two lines for one row, and never none.

- After `SELECT` may stand a column, a fixed value, or something to work out.
- For each row, only the values of **this** row are used.

:::machine{#fig-compute spec="sql-01-compute" depth="quick"}
:::

**Rule:** `SELECT` decides the columns. The number of rows is the one that `FROM` hands over, and equal rows stay.

In relational algebra, choosing columns is called *projection* ($\pi$), and there equal rows fall together, because algebra works with sets. SQL keeps them. The word *selection* ($\sigma$) means choosing **rows**: in SQL that is `WHERE`.

::::example{#ex-compute level="easy" title="A price with tax" depth="quick"}
`product(product_id, name, category, price)`. Print each name with the price plus 18 percent tax.

:::step{why="Which columns shall the answer have?"}
Two: the name, and a number that the table does not hold.
:::

:::step{why="Write the number as a calculation with the columns of one row."}
`price * 1.18`
:::

:::answer
`SELECT name, price * 1.18 FROM product`. 5 products, so 5 rows. The price in the table has not changed.
:::
::::

**Spot it:** “list the … and the … of all …”, or a value that can be worked out from one row.

:::trick{#trick-wide title="Wide by SELECT, long by FROM" depth="quick"}
Count the items after `SELECT`: so many columns. Count the rows of the table: so many rows. You know the shape before you read a value.

- **Works when:** the query has only `SELECT` and `FROM`.
- **Fails when:** `DISTINCT`, `WHERE` or a function over many rows, such as `count(*)`, is there. They change the number of rows.
- **Example:** `SELECT a, a + 1 FROM t` with 7 rows: 7 rows, 2 columns.
:::

::::example{#ex-dept view="row" level="easy" title="The same department three times" adds="SELECT keeps equal rows" depth="quick"}
`student` has 8 rows. How many rows has `SELECT dept_id FROM student`?

:::step{why="One line for each row, whatever is printed."}
8 rows go in, 8 come out.
:::

:::answer
**8 rows.** CS stands there three times, and Zoya’s `NULL` is a row as well.
:::

:::machine{#fig-ex-dept spec="sql-01-ex-dept" depth="quick"}
:::
::::

::::example{#ex-const view="row" level="medium" title="No column at all" adds="the number of rows does not depend on what is printed" depth="quick"}
`SELECT 1, 'hello' FROM teacher`. No column of `teacher` is named. What comes out?

:::step{why="FROM still hands over 5 rows."}
For each of them the machine prints one line.
:::

:::answer
**5 equal rows** with 1 and hello. Without `FROM` there is exactly one row: `SELECT 2 + 3` is a pocket calculator.
:::

:::machine{#fig-ex-const spec="sql-01-ex-const" depth="quick"}
:::
::::

::::example{#ex-algebra view="row" level="gate" title="SQL against algebra" adds="where the set of algebra and the rows of SQL part ways" depth="quick"}
`r(a, b)` holds (1, 5), (1, 6), (2, 5). How many rows have $\pi_a(r)$ and `SELECT a FROM r`?

:::step{why="Algebra works with sets. A set holds each element once."}
$\pi_a(r) = \{1, 2\}$: 2 rows.
:::

:::step{why="SQL prints one line for each row."}
1, 1, 2: 3 rows.
:::

:::answer
**2 and 3.** They are the same when `a` is a key, or when you write `SELECT DISTINCT a`.
:::
::::

:::pyq{id="cse-2015-1-cs-7" view="row" title="What is SELECT in relational algebra?" tests="fig-compute,ex-algebra" depth="quick"}
:::
:::practice{id="nx-sql-01-02-q01" view="row" title="How many values are printed?" depth="quick"}
:::
:::practice{id="nx-sql-01-02-q05" view="row" title="A fixed text for every row" depth="quick"}
:::
:::solve{id="nx-sql-01-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-02-s05" view="row" depth="quick"}
:::

## Name a result: AS

**Picture it:** you put jam into a glass and write “plum 2026” on the lid. The label changes nothing in the glass. Without it, nobody knows next week what is inside.

- A worked-out column has no name of its own.
- `AS` writes the label. It holds for this one answer.

:::machine{#fig-as spec="sql-01-as" depth="quick"}
:::

**Rule:** `expression AS name` sets the heading. Values, rows and the stored table stay as they are.

Small and capital letters are the same in a plain name: `AS PerYear` becomes `peryear`. In double quotes the name is kept as written, also with spaces.

::::example{#ex-as level="easy" title="A report for a person" depth="quick"}
The head wants `cgpa` as percent (times 9.5), with a readable heading.

:::step{why="First the calculation, without any label."}
`cgpa * 9.5`
:::

:::step{why="A heading with a space must stand in double quotes. Single quotes are for texts."}
`AS "in percent"`
:::

:::answer
`SELECT name, cgpa * 9.5 AS "in percent" FROM student`.
:::
::::

**Spot it:** “with the heading …”, “call it …”, or a word after a column **without a comma**: that is an alias too.

:::trick{#trick-commas title="Count the commas" depth="quick"}
The commas of the `SELECT` list plus one is the number of columns. Compare it with what you wanted.

- **Works when:** you count only the commas outside brackets.
- **Fails when:** a star is in the list. It stands for all columns of the table.
- **Example:** `SELECT round(x, 2), y z` has one such comma: two columns, the second called `z`.
:::

::::example{#ex-quotes view="row" level="easy" title="Which quotes?" adds="double quotes for names, single quotes for texts" depth="quick"}
What do `SELECT name`, `SELECT 'name'` and `SELECT "name"` print for each student?

:::step{why="Single quotes make a text. The database does not look inside."}
`'name'` prints the word name, 8 times.
:::

:::step{why="Double quotes make a name of a column or table."}
`"name"` is the column, just as `name`.
:::

:::answer
**The name, the word “name”, the name.** In MySQL, double quotes make a text unless the server is set otherwise.
:::
::::

::::example{#ex-comma view="row" level="medium" title="A comma is missing" adds="a wrong query that runs without an error" depth="quick"}
Somebody wants name and salary and types `SELECT name salary FROM teacher`. What appears?

:::step{why="The word AS may be left out, so two words side by side are a column and its label."}
It means `name AS salary`.
:::

:::answer
**One column**, called salary, with the names in it. The database cannot know that you meant a comma.
:::

:::machine{#fig-ex-comma spec="sql-01-ex-comma" depth="quick"}
:::
::::

::::example{#ex-same view="row" level="gate" title="The same heading twice" adds="an answer may do what a table may not" depth="quick"}
May two columns have the same name? Decide for a table and for the answer of a query.

:::step{why="A column of a table is found by its name, so the name must be clear."}
`CREATE TABLE t (x integer, x integer)` is an error.
:::

:::step{why="An answer is only printed."}
`SELECT name, dept_id AS name` runs and shows two columns called name.
:::

:::answer
**In a table never, in an answer yes.** As soon as the answer is used as a table, the double name makes trouble.
:::

:::machine{#fig-ex-same spec="sql-01-ex-same" depth="quick"}
:::
::::

:::pyq{id="cse-1999-a-50" view="row" title="Three claims about SQL" tests="ex-same,ex-dept" depth="quick"}
:::
:::practice{id="nx-sql-01-02-q02" view="row" title="Two words without a comma" depth="quick"}
:::
:::practice{id="nx-sql-01-02-q06" view="row" title="Which queries run?" depth="quick"}
:::

## Remove repeated rows: DISTINCT

**Picture it:** eight students write the name of their department on cards. You want to know **which** departments there are. You put equal cards on one pile and look only at the top card of each pile.

- `SELECT` alone answers “what does each row say?”.
- `SELECT DISTINCT` answers “which different answers are there?”.

:::machine{#fig-distinct spec="sql-01-distinct" depth="quick"}
:::

**Rule:** `DISTINCT` compares whole rows of the **answer**, after `SELECT` has built them. Of equal rows, one stays. Two `NULL`s count as equal here.

It costs work, because all rows must be compared. If the answer holds a key of the table, nothing can be equal, and the word is useless.

::::example{#ex-distinct level="easy" title="In which years do we have students?" depth="quick"}
`student` has 8 rows with the years 2, 2, 3, 1, 3, 2, 3, 1.

:::step{why="“Which years” asks for different values, not for one line per student."}
`SELECT DISTINCT year FROM student`
:::

:::answer
**3 rows:** 1, 2 and 3. Their order is not promised.
:::
::::

**Spot it:** “which different …”, “list all cities in which …”, “without repetition”.

:::trick{#trick-key title="Is a key in the list?" depth="quick"}
Look for the key among the columns after `SELECT DISTINCT`. If it is there, cross `DISTINCT` out: the rows are different already.

- **Works when:** the query reads one table.
- **Fails when:** a second table is joined. Then a row can be repeated together with its key.
- **Example:** `SELECT DISTINCT roll, name FROM student` has 8 rows, with or without the word.
:::

::::example{#ex-two view="row" level="easy" title="Two columns together" adds="more columns can only give more rows" depth="quick"}
`SELECT DISTINCT dept_id FROM student` has 4 rows. How many has `SELECT DISTINCT dept_id, year FROM student`?

:::step{why="Now the pairs are compared."}
(CS, 2) twice, (CS, 3), (EE, 3), (EE, 2), (ME, 1), (ME, 3), (NULL, 1).
:::

:::answer
**7 rows.** Only Asha and Ravi have the same pair.
:::

:::machine{#fig-ex-two spec="sql-01-ex-two" depth="quick"}
:::
::::

::::example{#ex-bracket view="row" level="medium" title="DISTINCT with brackets" adds="DISTINCT is not a function" depth="quick"}
Somebody wants one line for each department and writes `SELECT DISTINCT (dept_id), name FROM student`. Does it work?

:::step{why="The brackets only surround dept_id. DISTINCT belongs to SELECT."}
The pairs (dept_id, name) are compared, and all 8 are different.
:::

:::answer
**No, 8 rows come out.** One line for each department needs a decision: which name? That is [GROUP BY](lesson:group-by), or `DISTINCT ON` in PostgreSQL.
:::

:::machine{#fig-ex-bracket spec="sql-01-ex-bracket" depth="quick"}
:::
::::

::::example{#ex-count-distinct view="row" level="gate" title="Between which numbers?" adds="bounds for the size of a DISTINCT answer" depth="quick"}
`r(a, b)` has 100 rows. `a` has 10 different values, `b` has 4. No value is `NULL`. How many rows can `SELECT DISTINCT a, b FROM r` have?

:::step{why="Each value of a stands in at least one pair."}
At least 10.
:::

:::step{why="Only so many pairs exist, and 100 rows are enough for all of them."}
At most $10 \times 4 = 40$.
:::

:::answer
**From 10 to 40.** With only 30 rows in `r`, the upper end would be 30.
:::
::::

:::practice{id="nx-sql-01-02-q03" view="row" title="True about DISTINCT x, y" depth="quick"}
:::
:::practice{id="nx-sql-01-02-q04" view="row" title="DISTINCT with NULL" depth="quick"}
:::
:::solve{id="nx-sql-01-02-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-02-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-02-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- `FROM` says which rows are read, `SELECT` says what is printed of each.
- One row in, one row out: equal rows stay, unlike the projection of algebra.
- After `SELECT` may stand columns, fixed values and calculations.
- `AS` sets a heading and changes nothing else. A forgotten comma becomes an `AS`.
- Single quotes make a text, double quotes a name.
- `DISTINCT` compares whole rows of the answer, and two `NULL`s are equal for it.
:::
