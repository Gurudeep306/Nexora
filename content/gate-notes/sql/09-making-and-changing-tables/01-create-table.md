---
id: create-table
subject: sql
chapter: making-and-changing-tables
title: "CREATE TABLE: from a form to a table"
order: 1
prerequisites: []
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table, message and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, chapters 5 (Data Definition) and 8 (Data Types) and the pages ALTER TABLE and TRUNCATE, and the MySQL 8.4, SQL Server and Oracle manuals for TRUNCATE."
updated: "2026-12-29"
---

An umbrella is found on the train to Jaipur. The clerk fills in a paper form: what, when, which train, what it is worth. There are 4,000 such papers now, and a passenger asks on the phone: “Did anybody find a blue umbrella last week?”

The papers must become a table. So far the tables were always there. Now **you** say which columns they have, and what may stand in them.

:::why{#why}
- **The problem:** 4,000 forms must be searched, sorted and added up.
- **The obvious way:** One big list in which every column takes any text. It is ready in a minute.
- **Where it hurts:** One clerk writes “15 Jan”, another “16.1.2027”, a third “30 Feb”. Sorting is wrong, adding is impossible, and nobody was warned.
- **The idea:** Tell the database for each column **which kind of value** it holds. Then it refuses the wrong ones when they come in, not when you need them.
:::

:::terms{#terms}
- **Type:** The kind of value a column holds, as `date` or `integer`.
- **NOT NULL:** The value may not be missing.
- **Default:** The value that is written when the column is left out.
- **Identity:** A column whose numbers the database counts itself.
- **Generated column:** A column that is worked out from others in the same row.
- **DDL:** The statements that make and change tables: `CREATE`, `ALTER`, `DROP`.
:::

## A list where everything is text

:::machine{#fig-text-dates spec="sql-09-text-dates" depth="quick"}
:::

- Text is compared letter by letter. So “9 Jan” stands after “30 Feb”.
- A text does not know what it means. It cannot say that a day does not exist.

## By hand, field by field

Take the paper and ask two questions about each field:

1. **Which kind of value?** Words, a whole number, money, a day, yes or no.
2. **May it be missing?** If not, write `NOT NULL`.
3. Then ask: can the database fill it in itself?

Run it, then add a row of your own.

:::sql{#sql-first db="railway" title="Two fields, two rules"}
```sql
CREATE TABLE lost_item (
  what  text NOT NULL,
  found date NOT NULL
);
INSERT INTO lost_item
VALUES ('Blue umbrella', '2027-01-15');

SELECT * FROM lost_item;
```
:::

:::world{#world}
- **Every app:** Behind each screen where you type something stands a `CREATE TABLE` that somebody wrote.
- **Changes at work:** Nobody types `ALTER TABLE` into the live database. The statements are kept in files with numbers and run in order: these are called migrations.
- **When not to:** Do not make a new table for each year or each train. One table with a column `year` can be asked as a whole.
:::

## From a form to a table

**Picture it:** a printed form has boxes. The box for the date has room for a date only. A table is a form with such boxes, and it can also say no.

:::machine{#fig-form spec="sql-09-form"}
:::

**Rule:** `CREATE TABLE name (column type rules, …);` One line for each column, a comma between them, none after the last.

| You store | Type |
|---|---|
| whole numbers | `integer`, or `bigint` above 2,147,483,647 |
| money, exact numbers | `numeric(p, s)` |
| measurements | `double precision` |
| words | `text`, or `varchar(n)` with a limit |
| a day, a moment | `date`, `timestamptz` |
| yes or no | `boolean` |

A type does not only say no. It may also **change** the value. Try it:

:::machine{#fig-types spec="sql-09-types"}
:::

::::example{#ex-choose level="easy" title="Phone number, seat, fare" depth="quick"}
Which types do you give to a phone number, a seat like B2-17 and a fare?

:::step{why="Do we ever add phone numbers? No. And a number would lose the 0 at the front."}
The phone number is `text`.
:::

:::step{why="The seat has letters."}
`text` as well.
:::

:::step{why="Fares are added up, and every paisa must be right."}
`numeric(8,2)`: up to 999999.99.
:::

:::answer
**text, text, numeric(8,2).** Something is a number only if you calculate with it.
:::
::::

**Spot it:** “which type would you choose?”, or a value that comes out different from what was written.

:::trick{#trick-digits title="p in all, s behind, the rest in front" depth="quick"}
For `numeric(p, s)`: round to $s$ places first. Then at most $p - s$ digits may stand in front of the point.

- **Works when:** the column is `numeric` or `decimal`.
- **Fails when:** you read `numeric(5,2)` as 5 digits in front and 2 behind.
- **Example:** `numeric(5,2)`: 999.994 is kept as 999.99, but 999.995 is refused.
:::

::::example{#ex-varchar view="row" level="easy" title="varchar(3) and four letters" adds="a limit refuses, it does not cut" depth="quick"}
A coach code is `varchar(3)`. What happens to `GEN1`?

:::step{why="The limit counts letters."}
Four letters do not fit into three.
:::

:::answer
**The row is refused.** `varchar(n)` is a limit, not a saving of space: in PostgreSQL a short word needs as much room in `text`.
:::

:::machine{#fig-ex-varchar spec="sql-09-ex-varchar" depth="quick"}
:::
::::

::::example{#ex-float view="row" level="medium" title="Ten times ten paise" adds="which number type counts exactly" depth="quick"}
Ten payments of 0.10 are added, once as `numeric`, once as `double precision`. Is the sum 1?

:::step{why="double precision keeps numbers in base 2, where 0.10 never ends."}
Each value is a tiny bit wrong, and the mistakes add up.
:::

:::answer
**Only with `numeric`.** Never keep money in `double precision`, `real` or `float`.
:::

:::machine{#fig-ex-float spec="sql-09-ex-float" depth="quick"}
:::
::::

::::example{#ex-quotes view="row" level="gate" title="12.5 and '12.5'" adds="a number is rounded, a text must be right already" depth="quick"}
`seats` is an `integer` column. One `INSERT` gives it 12.5, another gives it `'12.5'`. What happens?

:::step{why="12.5 is a number, and a number may become a whole number."}
It is rounded, away from zero at one half: 13.
:::

:::step{why="In quotes it is a text that must be read as an integer. A point is no part of one."}
`invalid input syntax for type integer: "12.5"`.
:::

:::answer
**The first is stored as 13, the second is refused.**
:::
::::

:::practice{id="nx-sql-09-01-q01" view="row" title="The sum of rounded values" depth="quick"}
:::
:::practice{id="nx-sql-09-01-q02" view="row" title="What fits into numeric(4,2)?" depth="quick"}
:::
:::solve{id="nx-sql-09-01-s01" view="row" depth="quick"}
:::

## Defaults, identity and generated columns

**Picture it:** a form with a printed number in the corner, and “1 plate” already filled in. You only write what is different.

:::machine{#fig-fill-in spec="sql-09-fill-in" depth="quick"}
:::

**Rule:** a column that the `INSERT` leaves out gets its default. If it has none, it gets `NULL`.

- `DEFAULT 1`: this value, once, when the row comes in.
- `GENERATED ALWAYS AS IDENTITY`: the next number of a counter.
- `GENERATED ALWAYS AS (plates * price)`: always worked out from the row, now and after each change.

::::example{#ex-left-out level="medium" title="Left out, or NULL?" depth="quick"}
`plates integer DEFAULT 1`. What is stored by `('Thali', DEFAULT)`, by `('Tea', NULL)` and by a row that does not name `plates`?

:::step{why="The word DEFAULT asks for the default."}
1.
:::

:::step{why="NULL is written on purpose. The database does as it is told."}
`NULL`.
:::

:::step{why="The column is left out."}
1.
:::

:::answer
**1, NULL, 1.** To forbid the second, the column needs `NOT NULL` too.
:::
::::

**Spot it:** an `INSERT` that names fewer columns than the table has.

:::trick{#trick-left-out title="Tick the columns that are named" depth="quick"}
Write the columns of the table in a line and tick those that the `INSERT` names. A ticked column takes the value that is written, even `NULL`. The others take default, counter or `NULL`.

- **Works when:** the `INSERT` names its columns.
- **Fails when:** it names none. Then values go in from left to right, and only the last columns are left out.
- **Example:** `INSERT INTO meal (dish)`: number, plates and total are filled in.
:::

::::example{#ex-gaps view="row" level="easy" title="A gap in the numbers" adds="a refused row uses up its number" depth="quick"}
Report 1 is there. The next `INSERT` is refused, the one after goes in. Which number does it get?

:::step{why="The counter gives its number out before the rules are asked."}
The refused row had taken 2.
:::

:::answer
**3.** Do not use identity numbers where no gap is allowed, as in invoice numbers.
:::

:::machine{#fig-ex-gaps spec="sql-09-ex-gaps" depth="quick"}
:::
::::

::::example{#ex-clash view="row" level="medium" title="ALWAYS or BY DEFAULT?" adds="what happens when you write the number yourself" depth="quick"}
The column is `GENERATED BY DEFAULT AS IDENTITY`, and somebody inserts the number 2 by hand. What happens next?

:::step{why="The counter does not look at the table."}
It gives out 2 as well, and the key refuses it.
:::

:::answer
**The next normal `INSERT` fails.** `GENERATED ALWAYS` refuses the number written by hand, so this cannot happen.
:::

:::machine{#fig-ex-clash spec="sql-09-ex-clash" depth="quick"}
:::
::::

::::example{#ex-serial view="row" level="gate" title="serial, AUTO_INCREMENT, IDENTITY" adds="the same idea in other databases" depth="quick"}
Old PostgreSQL code says `serial`, MySQL says `AUTO_INCREMENT`, SQL Server says `IDENTITY(1,1)`. Do they promise that a number stands there only once?

:::step{why="All of them only count. A counter does not check the table."}
In PostgreSQL a `serial` column takes a repeated number that is written by hand.
:::

:::answer
**Counting is no promise.** Only `PRIMARY KEY` or `UNIQUE` promises it. Write both. (MySQL demands an index on such a column.)
:::
::::

:::practice{id="nx-sql-09-01-q03" view="row" title="The number after an error" depth="quick"}
:::
:::practice{id="nx-sql-09-01-q04" view="row" title="DEFAULT and NULL" depth="quick"}
:::
:::solve{id="nx-sql-09-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-01-s04" view="row" depth="quick"}
:::

## Change a table that is in use: ALTER, DROP, TRUNCATE

**Picture it:** a new box is printed on the form. What stands in this box on the 4,000 old papers?

:::machine{#fig-alter spec="sql-09-alter" depth="quick"}
:::

**Rule:** `ALTER TABLE name` and then the change. The new shape must be true for **every row that is already there**. Otherwise nothing is changed.

- `ADD COLUMN`, `DROP COLUMN`, `RENAME COLUMN a TO b`
- `ALTER COLUMN c TYPE …`, `SET NOT NULL`, `SET DEFAULT …`, `DROP DEFAULT`
- `DROP TABLE` removes the table. `TRUNCATE` removes all rows and keeps the table.

::::example{#ex-required level="medium" title="A required column, in three steps" depth="quick"}
Each passenger must have an e-mail address from today on. 4,000 passengers are in the table. How do you do it?

:::step{why="Now nobody has one, so NOT NULL cannot be true yet."}
`ADD COLUMN email text`. The old rows hold `NULL`.
:::

:::step{why="A default like 'x' would be a lie."}
Collect the addresses and `UPDATE` the rows.
:::

:::step{why="When no NULL is left, the rule is true."}
`ALTER COLUMN email SET NOT NULL`.
:::

:::answer
**Add, fill, forbid.** If one address is missing, the last step is refused, and tells you so.
:::
::::

**Spot it:** a statement that works on the empty test table and fails on the real one.

:::trick{#trick-three title="Rows, all rows, the table" depth="quick"}
`DELETE`: the rows I choose. `TRUNCATE`: all rows. `DROP`: the table too.

- **Works when:** the question is what is left afterwards.
- **Fails when:** it asks about undoing. PostgreSQL and SQL Server can roll a `TRUNCATE` back, MySQL and Oracle cannot.
- **Example:** after `TRUNCATE t`, `SELECT count(*) FROM t` prints 0. After `DROP TABLE t` it is an error.
:::

::::example{#ex-empty view="row" level="easy" title="What does the counter do?" adds="emptying a table does not set its counter back" depth="quick"}
A table with three reports is emptied with `TRUNCATE`. Which number does the next report get?

:::step{why="The counter is not a row of the table."}
In PostgreSQL it goes on where it was.
:::

:::answer
**4.** With `TRUNCATE … RESTART IDENTITY` it is 1. MySQL and SQL Server always start again.
:::

:::machine{#fig-ex-empty spec="sql-09-ex-empty" depth="quick"}
:::
::::

::::example{#ex-using view="row" level="medium" title="A text becomes a number" adds="USING gives the way from old to new" depth="quick"}
`amount` holds texts like “Rs 250”. How does it become an `integer`?

:::step{why="PostgreSQL does not guess how to read a text."}
`USING` and an expression that gives the new value.
:::

:::step{why="Rs 250 is not a number."}
First take the letters away with `replace`, then `::integer`.
:::

:::answer
**`TYPE integer USING replace(amount, 'Rs ', '')::integer`.** One value that cannot be read stops everything, and the table stays as it was.
:::

:::machine{#fig-ex-using spec="sql-09-ex-using" depth="quick"}
:::
::::

::::example{#ex-drop view="row" level="gate" title="DROP TABLE train" adds="other tables may hold on to this one" depth="quick"}
`run`, `fare` and `seat` point at `train`. What does `DROP TABLE train` do? And with `CASCADE`?

:::step{why="The foreign keys would point at nothing."}
PostgreSQL refuses, and lists who depends on the table.
:::

:::step{why="CASCADE removes what depends. That is the rule, not the other table."}
The three foreign keys go. The rows of `run`, `fare` and `seat` stay.
:::

:::answer
**Refused; with CASCADE the table and the foreign keys go.** `TRUNCATE train CASCADE` is far worse: it empties the other tables too.
:::
::::

:::practice{id="nx-sql-09-01-q05" view="row" title="When can a required column be added?" depth="quick"}
:::
:::practice{id="nx-sql-09-01-q06" view="row" title="DELETE, TRUNCATE, DROP" depth="quick"}
:::
:::solve{id="nx-sql-09-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-01-s05" view="row" depth="quick"}
:::

:::summary{#summary}
- For each field: which kind of value, may it be missing, can the database fill it in?
- Money is `numeric`, days are `date`, and something is a number only if you calculate with it.
- `numeric(p, s)`: round to s places, then at most p − s digits in front.
- A default is for a column that is left out. `NULL` written on purpose stays `NULL`.
- A counter never goes back, and it is no promise. The key is the promise.
- A new rule must be true for the rows that are already there: add, fill, forbid.
- `DELETE`: the rows I choose. `TRUNCATE`: all rows. `DROP`: the table too.
:::
