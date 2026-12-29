---
id: constraints
subject: sql
chapter: making-and-changing-tables
title: "Constraints: rules the table keeps"
order: 2
prerequisites: [tables-and-keys, null-logic]
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table, message and refusal comes from PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, section 5.5 (Constraints) and the pages CREATE TABLE and ALTER TABLE."
updated: "2026-12-29"
---

15 January, 06:00. The Aravalli Express stands at the platform, and two people stand at seat C1-12. Both hold a printed ticket for it.

Nobody was careless. Counter 2 sold the seat while counter 1 was selling it, and neither saw the other. But both sales went into **one table**, and the table had seen both. It took the second row without a word.

:::why{#why}
- **The problem:** Wrong rows get into a table: a seat sold twice, a ticket without a name, an amount below zero.
- **The obvious way:** Let every program check before it writes.
- **Where it hurts:** There is the counter, the app, the web page, and somebody with a query window. One of them forgets the check, and one wrong row is enough.
- **The idea:** Write the rule once, **into the table**. Then nobody gets past it.
:::

:::terms{#terms}
- **Constraint:** A rule that belongs to a table. The database asks it at every `INSERT` and `UPDATE`.
- **NOT NULL:** A value must be there.
- **UNIQUE:** No value may stand there twice.
- **CHECK:** A test of your own, such as `amount > 0`.
- **PRIMARY KEY:** The value that names the row: `UNIQUE` and `NOT NULL` together.
- **Refused:** The statement ends with an error, and the table stays as it was.
:::

## A table without rules

:::machine{#fig-none spec="sql-09-c-none" depth="quick"}
:::

- A type alone stops little: `integer` refuses `abc`, but not −540.
- The wrong rows are found weeks later, when nobody can say what was right.
- So the time to say no is **before** the row is in.

## By hand, rule by rule

A row wants to enter a table. Go through it like a guard with a list:

1. Write each value of the new row under its column.
2. `NOT NULL`: is there a value?
3. `CHECK`: put the values into the test. Is the answer **false**? Only then stop.
4. `UNIQUE` and `PRIMARY KEY`: look down the column. Does the value stand there already?
5. One “no” is enough. Then the row stays outside.

In the train bookings, seat C1-12 is sold for 15 January. Try to sell it again. Then change the seat to `NULL` and the status to `'WL'`.

:::sql{#sql-twice db="railway" title="The seat of the hook, sold again" expect="error"}
```sql
INSERT INTO booking
  (pnr, pid, train_no, day, seat_no, status)
VALUES
  (4120, 4, 29101, '2027-01-15', 'C1-12', 'CNF');
```
:::

The message names the rule that said no. This is the sentence that a program shows as “This seat is taken”.

The real table `booking` has more rules than these five steps. Put a booking together, and find a way to break each of them:

:::machine{#fig-try spec="sql-09-try" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A guard at the only door of the table. The programs come and go, and some are badly written. The guard has the list of rules, and everybody has to pass this one door.
:::

:::world{#world}
- **Sign-up:** `UNIQUE` on the email. Two people click at the same moment, and still only one account is made.
- **Money:** `CHECK (balance >= 0)`. No program can overdraw the account.
- **Tickets:** `UNIQUE (train_no, day, seat_no)`. The seat is sold once.
- **When not to use it:** For rules that change every week, or that need many rows, such as “at most three bookings a day for one person”. They belong into the program or a trigger.
:::

## Four rules for one column

**Picture it:** four guards in a row. Each asks one question. Your row has to get past all of them.

:::machine{#fig-enter spec="sql-09-c-enter" depth="quick"}
:::

**Rule:** what each rule does with a value, and with `NULL`:

| Rule | Refuses | `NULL` |
|---|---|---|
| `NOT NULL` | a missing value | refused |
| `CHECK (test)` | a row whose test is **false** | goes in |
| `UNIQUE` | a value that is there already | goes in, any number of times |
| `PRIMARY KEY` | both: missing, or there already | refused |

A table has at most one primary key, but any number of `UNIQUE` rules.

::::example{#ex-walk level="medium" title="Three rows at the gate" depth="quick"}
`t(a integer PRIMARY KEY, b integer UNIQUE CHECK (b <> 7))` holds `(1, 5)`. Now come `(2, 7)`, `(5, NULL)` and `(3, 5)`. Which go in?

:::step{why="Row (2, 7): put b into the test."}
`7 <> 7` is false. Refused.
:::

:::step{why="Row (5, NULL): the 5 stands in another column, so it repeats nothing."}
`NULL <> 7` is unknown and passes. `UNIQUE` does not stop a `NULL`. In.
:::

:::step{why="Row (3, 5): look down column b."}
5 is there. Refused.
:::

:::answer
**Only (5, NULL).**
:::
::::

**Spot it:** a `CREATE TABLE` followed by some rows, and the question “how many rows are in the table?”, or “which statement gives an error?”.

:::trick{#trick-unknown title="CHECK stops false, WHERE keeps true" depth="quick"}
Put the row into the test. For `CHECK` ask: is it false? For `WHERE` ask: is it true? They differ only at unknown.

- **Works when:** a value in the test is `NULL`.
- **Fails when:** the column also says `NOT NULL`, or the test uses `IS NULL`. Then unknown cannot happen.
- **Example:** `marks <= 100` with `NULL`: `CHECK` lets the row in, but `WHERE marks <= 100` does not find it.
:::

:::trick{#trick-nulls title="Circle the NULLs first" depth="quick"}
Look at every `NULL` before anything else. Under `PRIMARY KEY` or `NOT NULL` the row is out. Under `UNIQUE` or `CHECK` the `NULL` can be passed over.

- **Works when:** the rules stand alone on their columns.
- **Fails when:** the table says `UNIQUE NULLS NOT DISTINCT` (PostgreSQL 15 and later), or runs on SQL Server. There, one `NULL` is the limit.
- **Example:** Three rows without a phone all go into `phone text UNIQUE`.
:::

::::example{#ex-phones view="row" level="easy" title="Two people without a phone" adds="several NULLs under UNIQUE" depth="quick"}
`person(id, phone)` has `phone text UNIQUE`. The phones `'111'`, `NULL`, `NULL` and `'111'` arrive. How many rows go in?

:::step{why="NULL is “not known”. Two unknown phones are not two equal ones."}
Both rows without a phone go in.
:::

:::answer
**3 rows.** Only the second `'111'` is refused.
:::

:::machine{#fig-ex-phones spec="sql-09-c-ex-phones" depth="quick"}
:::
::::

::::example{#ex-marks view="row" level="medium" title="Marks up to 100" adds="unknown passes a CHECK" depth="quick"}
`marks integer CHECK (marks <= 100)`. The office is surprised to find a student without marks. Which rule is missing?

:::step{why="NULL <= 100 is unknown."}
`CHECK` stops only what is false.
:::

:::answer
**`NOT NULL`.** Write `marks integer NOT NULL CHECK (marks <= 100)`.
:::

:::machine{#fig-ex-marks spec="sql-09-c-ex-marks" depth="quick"}
:::
::::

::::example{#ex-or view="row" level="gate" title="A test with OR" adds="three-valued logic inside the test" depth="quick"}
`CHECK (amount > 0 OR kind = 'back')`. Which of these go in: `(-310, 'back')`, `(0, 'in')`, `(NULL, 'in')`, `(0, NULL)`?

:::step{why="Work out both sides, then OR."}
false or true: true. false or false: false.
:::

:::step{why="With a NULL, one side is unknown."}
unknown or false: unknown. false or unknown: unknown.
:::

:::answer
**All but `(0, 'in')`.** It is the only row for which the test is false.
:::

:::machine{#fig-ex-or spec="sql-09-c-ex-or" depth="quick"}
:::
::::

:::practice{id="nx-sql-09-02-q01" view="row" title="Five rows, three rules" depth="quick"}
:::
:::practice{id="nx-sql-09-02-q02" view="row" title="PRIMARY KEY and UNIQUE" depth="quick"}
:::
:::solve{id="nx-sql-09-02-s01" view="row" depth="quick"}
:::

## Several columns together

**Picture it:** a cinema ticket. Row 5 is sold many times tonight, and so is seat 8. Only “row 5, seat 8” is sold once.

:::machine{#fig-pair spec="sql-09-c-pair" depth="quick"}
:::

**Rule:** `UNIQUE (day, seat_no)` looks at the **pair**. It refuses a row only when **both** values agree with one and the same old row.

- Such a rule stands on a line of its own, after the columns. `PRIMARY KEY (train_no, seat_no)` works the same way, and then no part may be `NULL`.
- `CHECK (from_code <> to_code)` may use all columns **of its row**. It cannot look at other rows: PostgreSQL allows no subquery in it.

::::example{#ex-pair-walk level="medium" title="Which pairs are new?" depth="quick"}
`works(emp, project, hours)` has `PRIMARY KEY (emp, project)` and holds `(1, 'A', 5)` and `(2, 'B', 8)`. Which go in: `(1, 'B', 5)`, `(2, 'B', 3)`, `(3, NULL, 2)`?

:::step{why="Cover the columns that are not in the key."}
The pairs there are (1, A) and (2, B).
:::

:::step{why="Compare whole pairs."}
(1, B) is new. (2, B) is there, and other hours do not help.
:::

:::step{why="A part of a primary key is never NULL."}
(3, NULL) is refused.
:::

:::answer
**Only (1, 'B', 5).**
:::
::::

**Spot it:** a bracket with two or more columns behind `UNIQUE` or `PRIMARY KEY`. In words: “once **for each** …”, “not twice **on the same** …”.

:::trick{#trick-word title="Read the bracket as one word" depth="quick"}
Write the values of the bracket together: `15 Jan · C1-12`. Now it is a rule for one column. The largest number of rows is the product of the possible values.

- **Works when:** the columns stand in one bracket.
- **Fails when:** each column has its own `UNIQUE`. Then the column with the **fewest** values sets the limit.
- **Example:** 3 days and 4 seats: 12 rows for the pair, 3 rows for two single rules.
:::

::::example{#ex-each view="row" level="easy" title="Two rules in place of one" adds="UNIQUE (a, b) against UNIQUE on a and on b" depth="quick"}
Somebody writes `day text UNIQUE, seat_no text UNIQUE` in place of `UNIQUE (day, seat_no)`. What can this table still sell?

:::step{why="Now each column is asked alone."}
A second ticket for 15 January is refused, whatever its seat.
:::

:::answer
**One ticket a day, and each seat once for ever.**
:::

:::machine{#fig-ex-each spec="sql-09-c-ex-each" depth="quick"}
:::
::::

::::example{#ex-cross view="row" level="medium" title="A seat exactly when confirmed" adds="a CHECK that compares two answers" depth="quick"}
A confirmed booking has a seat, every other booking has none. Write this as one test.

:::step{why="Two questions, and their answers must be the same."}
Is `status = 'CNF'`? Is `seat_no IS NOT NULL`?
:::

:::answer
**`CHECK ((status = 'CNF') = (seat_no IS NOT NULL))`.** The train bookings have this rule.
:::

:::machine{#fig-ex-cross spec="sql-09-c-ex-cross" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="gate" title="The fullest table" adds="counting rows from several keys" depth="quick"}
`plan(day, room, teacher)` has `PRIMARY KEY (day, room)` and `UNIQUE (day, teacher)`. There are 5 days, 6 rooms and 4 teachers, and no value is missing. What is the largest number of rows?

:::step{why="The first rule allows each room once a day."}
At most $5 \times 6 = 30$ rows.
:::

:::step{why="The second one allows each teacher once a day."}
At most $5 \times 4 = 20$ rows.
:::

:::answer
**20.** Both rules hold together, so the smaller limit counts. Four rooms a day with four teachers reach it.
:::
::::

:::practice{id="nx-sql-09-02-q03" view="row" title="A plan for the week" depth="quick"}
:::
:::practice{id="nx-sql-09-02-q04" view="row" title="No more than 72" depth="quick"}
:::
:::solve{id="nx-sql-09-02-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-02-s04" view="row" depth="quick"}
:::

## Which statement is refused?

**Picture it:** a family at the airport. One passport has run out. The family flies together, or it does not fly.

:::machine{#fig-script spec="sql-09-c-script" depth="quick"}
:::

**Rule:** a statement works **completely or not at all**. If one row breaks a rule, none of its rows is written. The statements before it stay.

- `UPDATE` is asked by the same rules as `INSERT`. `DELETE` is stopped only by a foreign key.
- `ALTER TABLE … ADD CHECK (…)` asks all **old** rows first. If one of them says false, the rule is not added.

::::example{#ex-script-walk level="medium" title="Three statements, one table" depth="quick"}
`t(id integer PRIMARY KEY, x integer NOT NULL)` is empty. How many rows are there after these?

```sql
INSERT INTO t VALUES (1, 10), (2, 20);
INSERT INTO t VALUES (3, 30), (4, NULL);
UPDATE t SET id = 3 WHERE id = 1;
```

:::step{why="Take each statement alone, and look for one bad row."}
The first is fine: 2 rows.
:::

:::step{why="Row 4 has no x, so row 3 stays outside as well."}
Still 2 rows.
:::

:::step{why="Is key 3 taken? No: row 3 never came in."}
The `UPDATE` works: keys 3 and 2.
:::

:::answer
**2 rows.**
:::
::::

**Spot it:** a script of several statements, and one of them breaks a rule. Look for a list of rows behind one `VALUES`.

:::trick{#trick-one title="One bad row: strike out the statement" depth="quick"}
Go through the rows of one statement. At the first bad one, strike out the whole statement and go on with the old table.

- **Works when:** the rows come in one `INSERT`, `UPDATE` or `INSERT … SELECT`.
- **Fails when:** every row has its own `INSERT`. Then only the bad one is missing. Inside `BEGIN … COMMIT` it is different again: PostgreSQL gives up everything since `BEGIN`.
- **Example:** `VALUES (3), (4), (1)` with key 1 taken: nothing goes in.
:::

::::example{#ex-task view="row" level="easy" title="Which ones go through?" adds="you say it, PostgreSQL answers" depth="quick"}
Four statements, three rules. Decide for each one before you check.

:::step{why="Ask which columns the statement writes. A column that is not named gets its default, mostly NULL."}
The third statement names no key.
:::

:::answer
**The first and the last look alike and end differently.** `NULL` may repeat, `'C1-12'` may not. Press the button and watch all four.
:::

:::machine{#fig-ex-task spec="sql-09-c-ex-task" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="medium" title="A rule for a table that is full" adds="ALTER TABLE asks the old rows" depth="quick"}
`ALTER TABLE ticket ADD CHECK (amount > 0)` is refused. The amounts are 540, 0 and `NULL`. Which rows are in the way?

:::step{why="0 > 0 is false, NULL > 0 is unknown."}
Only the row with 0.
:::

:::answer
**One row.** Repair it, then add the rule again.
:::

:::machine{#fig-ex-late spec="sql-09-c-ex-late" depth="quick"}
:::
::::

::::example{#ex-shift view="row" level="gate" title="Every number one higher" adds="when the rule is asked" depth="quick"}
`n` is `UNIQUE` and holds 1, 2, 3. `UPDATE a SET n = n + 1` would leave 2, 3, 4. Does it work?

:::step{why="Standard SQL asks UNIQUE at the end of the statement."}
2, 3, 4 has no repeat, so on paper it works.
:::

:::step{why="PostgreSQL asks after each row, unless the rule says DEFERRABLE."}
1 becomes 2 while the old 2 is still there.
:::

:::answer
**By the standard yes, in PostgreSQL only with `UNIQUE DEFERRABLE`.**
:::

:::machine{#fig-ex-shift spec="sql-09-c-ex-shift" depth="quick"}
:::
::::

:::practice{id="nx-sql-09-02-q05" view="row" title="Three statements, one sum" depth="quick"}
:::
:::practice{id="nx-sql-09-02-q06" view="row" title="A new rule for old rows" depth="quick"}
:::
:::solve{id="nx-sql-09-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-02-s05" view="row" depth="quick"}
:::

:::summary{#summary}
- A constraint is a rule in the table. No program gets past it.
- `NOT NULL` wants a value. `PRIMARY KEY` = `UNIQUE` + `NOT NULL`, one for each table.
- `CHECK` stops only **false**. Unknown passes.
- `UNIQUE` lets any number of `NULL`s in.
- `UNIQUE (a, b)` compares pairs. Two single `UNIQUE`s are much stricter.
- `CHECK` sees one row, never the others.
- One bad row, and the whole statement changes nothing.
:::
