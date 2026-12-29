---
id: functions-and-procedures
subject: sql
chapter: programs-in-the-database
title: Functions and procedures
order: 1
prerequisites: [sql/commit-and-rollback]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every value in a program figure is noted by PostgreSQL while the program runs."
  - "Facts checked against the PostgreSQL 19 manual: CREATE FUNCTION, CREATE PROCEDURE, and chapter 41 (PL/pgSQL)."
updated: "2026-12-29"
---

Imran cancels his ticket at the counter and gets ₹232 back. Then he looks into the app. It says ₹233.
**Both programs follow the same rule. Why do they not agree?**

:::why{#why}
- **The problem:** One rule is needed in many places: the counter, the app, the monthly report.
- **The obvious way:** Every program contains the rule. Copy and paste.
- **Where it hurts:** The copies differ in small things. When the rule changes, somebody forgets the fourth copy.
- **The idea:** Write the rule **once**, in the database, and give it a name. Every program calls the name.
:::

:::terms{#terms}
- **Function:** A piece of SQL with a name. It takes values and gives an answer.
- **Parameter:** The name of a value that comes in.
- **Procedure:** Like a function, but called with `CALL`, and it may end transactions.
- **PL/pgSQL:** PostgreSQL's language for programs: variables, `IF`, loops, errors.
- **Cursor:** A finger on one row of an answer.
:::

:::machine{#fig-rule spec="sql-11-rule" depth="quick"}
:::

## A query with a name

**Picture it:** a rubber stamp for a form you write every day. The text is fixed. One field is empty, and you fill it in each time.

:::machine{#fig-inline spec="sql-11-inline" depth="quick"}
:::

The same as a statement. The text between `$$` and `$$` is the body:

:::sql{#sql-function db="railway" title="What was paid for a booking?"}
```sql
CREATE FUNCTION paid_for(p integer)
RETURNS integer
LANGUAGE sql
AS $$
  SELECT sum(amount) FROM payment WHERE pnr = p
$$;

SELECT paid_for(4101), paid_for(4113);
```
:::

**Rule:** `CREATE FUNCTION name(parameters) RETURNS type LANGUAGE sql AS $$ … $$`. A call stands wherever a value may stand. With `RETURNS TABLE (…)` it stands after `FROM`.

::::example{#ex-write level="medium" title="From the question to the function" depth="quick"}
How many confirmed bookings does a passenger have? Write it as a function.

:::step{why="Begin with an ordinary query for one passenger, and run it."}
`SELECT count(*) FROM booking WHERE pid = 5 AND status = 'CNF'`
:::

:::step{why="What changes from call to call becomes a parameter."}
The 5 becomes `p`. `count` gives a `bigint`, so that is the type of the answer.
:::

:::answer
`CREATE FUNCTION trips(p integer) RETURNS bigint LANGUAGE sql AS $$ SELECT count(*) FROM booking WHERE pid = p AND status = 'CNF' $$`
:::
::::

**Spot it:** “write a function that returns …”, or the same expression in three queries.

:::trick{#trick-hole title="First the query, then the hole" depth="quick"}
Write the query with a real value and test it. Then replace the value by a parameter.

- **Works when:** the answer is one query.
- **Fails when:** a parameter has the name of a column. In `WHERE pnr = pnr` both are the column, and every row passes.
- **Example:** 4113 becomes `p`, not `pnr`.
:::

::::example{#ex-table view="row" level="easy" title="A function that returns rows" adds="RETURNS TABLE and a call after FROM" depth="quick"}
`trips_of(3)` shall give the trains and days of passenger 3. Where does the call stand?

:::step{why="It gives a table, so it stands where tables stand."}
`SELECT * FROM trips_of(3)`
:::

:::answer
After `FROM`. With `LATERAL` it is asked once for each row of another table.
:::

:::machine{#fig-ex-table spec="sql-11-ex-table" depth="quick"}
:::
::::

::::example{#ex-caller view="row" level="medium" title="Whose transaction is it?" adds="a function runs inside the caller's transaction" depth="quick"}
A program sends `BEGIN`, calls `cancel(4107)`, and then `ROLLBACK`. Is the booking cancelled?

:::step{why="A function has no transaction of its own."}
Its `UPDATE` belongs to the transaction that called it.
:::

:::answer
**No.** The change goes with everything else.
:::

:::machine{#fig-ex-caller spec="sql-11-ex-caller" depth="quick"}
:::
::::

::::example{#ex-procedure view="row" level="gate" title="Function or procedure?" adds="only a procedure may COMMIT" depth="quick"}
A program writes 1, commits, writes 2, and fails. What is left if it is a procedure? What if it is a function?

:::step{why="CALL may end the transaction and begin a new one."}
Procedure: the 1 was committed. Only the 2 is lost.
:::

:::answer
Procedure: **1**. Function: `COMMIT` itself is the error, so **nothing**. Take a procedure for long work that commits in pieces.
:::

:::machine{#fig-ex-procedure spec="sql-11-ex-procedure" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-01-q01" view="row" title="Which are true?" depth="quick"}
:::
:::practice{id="nx-sql-11-01-q02" view="row" title="A parameter with a bad name" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s02" view="row" depth="quick"}
:::

## Decisions and loops

A single query cannot say “if this, then that, and again until”. PL/pgSQL can.

**Picture it:** you follow a recipe with your finger on the line. Beside you lies a sheet with the numbers you must remember.

:::machine{#fig-refund spec="sql-11-refund" depth="quick"}
:::

**Rule:** `DECLARE` names the variables, `:=` gives them a value, and between `BEGIN` and `END` the lines run from top to bottom. `RETURN` ends the function. This `BEGIN` opens a block, not a transaction.

- Decide: `IF … THEN … ELSIF … ELSE … END IF;`
- Repeat: `FOR i IN 1..n LOOP`, `WHILE condition LOOP`, `LOOP … EXIT WHEN …`
- Read: `SELECT … INTO variable FROM …`

The whole statement, to change and run:

:::sql{#sql-plpgsql db="empty" title="The refund as a function"}
```sql
CREATE FUNCTION refund(paid integer, hours integer)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  fee integer;
BEGIN
  IF hours >= 48 THEN fee := 60;
  ELSIF hours >= 12 THEN fee := paid / 4;
  ELSE fee := paid;
  END IF;
  RETURN paid - fee;
END;
$$;

SELECT refund(1180, 72), refund(1180, 20), refund(1180, 2);
```
:::

::::example{#ex-trace level="medium" title="Trace it on paper" depth="quick"}
`x := 100; n := 0; WHILE x > 10 LOOP x := x / 2; n := n + 1; END LOOP; RETURN n;` What comes back?

:::step{why="Write one line for each round: the variables after it."}
x = 50, 25, 12, 6. Whole numbers: 25 / 2 is 12.
:::

:::step{why="The condition is asked before every round."}
12 > 10: one more round. 6 > 10: stop.
:::

:::answer
**4**
:::
::::

**Spot it:** a program text and “what does it return?”, or a rule with steps: “up to 12 hours …, after that …”.

:::trick{#trick-sheet title="One column for each variable" depth="quick"}
Draw a table: a column for each variable, a line for each round. Write only what changes.

- **Works when:** you do every line in order, also the boring ones.
- **Fails when:** a value is `NULL`. The condition is then unknown, and `IF` takes the `ELSE`.
- **Example:** `n + 1` with `n` not set stays `NULL` for ever. Write `n integer := 0`.
:::

::::example{#ex-loop view="row" level="easy" title="Count with FOR" adds="the loop variable counts by itself" depth="quick"}
On day i the counter pays back i times ₹100. How much after 3 days?

:::step{why="FOR i IN 1..3 runs with i = 1, 2 and 3, both ends included."}
100, then 300, then 600.
:::

:::answer
**600**
:::

:::machine{#fig-ex-loop spec="sql-11-ex-loop" depth="quick"}
:::
::::

::::example{#ex-query view="row" level="medium" title="RETURN QUERY goes on" adds="RETURN QUERY and RETURN NEXT collect rows and do not end the function" depth="quick"}
A function has `RETURN QUERY` with two trains, then `RETURN NEXT 'Bus from Delhi'`. How many rows come back?

:::step{why="Both only lay rows into the result."}
The next line runs all the same.
:::

:::answer
**3.** Only a plain `RETURN;` or the last line ends it.
:::

:::machine{#fig-ex-query spec="sql-11-ex-query" depth="quick"}
:::
::::

::::example{#ex-null view="row" level="gate" title="The hours are not known" adds="IF treats unknown like false" depth="quick"}
`refund(1180, NULL)`: nobody filled in the hours. What is paid back?

:::step{why="NULL >= 48 is not true, NULL >= 12 is not true."}
Both branches are left out.
:::

:::answer
**0.** `ELSE` keeps the whole fare, without a warning. Add `STRICT` to the function: then a `NULL` going in gives `NULL` at once.
:::

:::machine{#fig-ex-null spec="sql-11-ex-null" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-01-q03" view="row" title="How often does it go round?" depth="quick"}
:::
:::practice{id="nx-sql-11-01-q04" view="row" title="Two loops, one inside the other" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s04" view="row" depth="quick"}
:::

## Errors: raise them, catch them

**Picture it:** the emergency brake of a train. Whoever pulls it stops everything. But a guard may stand ready, look at the reason, and let the train go on.

:::machine{#fig-raise spec="sql-11-raise" depth="quick"}
:::

**Rule:** `RAISE EXCEPTION 'text %', value` stops the function, and the caller's statement fails. A block with `EXCEPTION WHEN name THEN …` catches errors of that name. All that this block changed in tables is taken back first.

::::example{#ex-back level="medium" title="What does the brake undo?" depth="quick"}
A function first writes a booking. Then it finds that there is no seat and raises an exception. Nobody catches it. Is the booking there?

:::step{why="The statement that called the function has failed."}
A statement counts completely or not at all.
:::

:::answer
**No.** So you may check late: an exception takes back everything the statement has done.
:::
::::

**Spot it:** “refuse it with a message”, “return 0 instead of an error”, or `EXCEPTION WHEN` in a program text.

:::trick{#trick-jump title="Jump to the nearest guard" depth="quick"}
At the error, cross out the table changes of this block and jump to its `EXCEPTION`. No fitting `WHEN`? Do the same with the block around it.

- **Works when:** you know which block the line stands in.
- **Fails when:** you cross out the variables too. They keep their values.
- **Example:** `WHEN unique_violation` does not catch `division_by_zero`.
:::

::::example{#ex-notice view="row" level="easy" title="NOTICE is not an exception" adds="only the level EXCEPTION stops the program" depth="quick"}
A function has `RAISE NOTICE 'hello';` and then `RETURN 5;`. What happens?

:::step{why="NOTICE only prints a message."}
The next line runs.
:::

:::answer
It returns **5**. `RAISE NOTICE 'x is %', x` is the simplest way to look into a running program.
:::
::::

::::example{#ex-caught view="row" level="medium" title="An answer instead of an error" adds="catching one named error" depth="quick"}
Two people book one seat. A `UNIQUE` constraint refuses the second. The function shall answer “seat is taken”.

:::step{why="Do not check before: another session may be faster."}
Try the `INSERT`, and catch `unique_violation`.
:::

:::answer
The text comes back, and the transaction of the caller stays healthy.
:::

:::machine{#fig-ex-caught spec="sql-11-ex-caught" depth="quick"}
:::
::::

::::example{#ex-undone view="row" level="gate" title="What does the inner block leave behind?" adds="tables go back, variables do not" depth="quick"}
An inner block sets n to 1, writes a row and divides by zero. Its guard adds 10 to n. What is left?

:::step{why="The block works like a savepoint: its table changes are undone."}
The row is gone.
:::

:::answer
n is **11**, and the row of the inner block is missing. The rows before and after it are there.
:::

:::machine{#fig-ex-undone spec="sql-11-ex-undone" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-01-q05" view="row" title="Which guard catches it?" depth="quick"}
:::
:::practice{id="nx-sql-11-01-q06" view="row" title="The value after the error" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s06" view="row" depth="quick"}
:::

## Cursors, and why you rarely need one

**Picture it:** you read a list with your finger, one line at a time.

:::machine{#fig-cursor spec="sql-11-cursor" depth="quick"}
:::

**Rule:** `OPEN` starts the query, `FETCH` moves to the next row, `CLOSE` ends it. After the last row `FETCH` gives `NULL` and `FOUND` is false. `FOR row IN SELECT … LOOP` does all of this by itself.

::::example{#ex-need level="medium" title="Do I need a loop at all?" depth="quick"}
“Raise every fare above ₹1000 by 5 percent.” A program with a cursor, or one statement?

:::step{why="Does the decision for one row need the result of the row before it?"}
No. Each fare looks only at itself.
:::

:::answer
One `UPDATE fare SET amount = amount * 105 / 100 WHERE amount > 1000`. It is shorter, and faster by far.
:::
::::

**Spot it:** “row by row”, `FETCH`, or a loop whose body is one `UPDATE … WHERE id = r.id`.

:::trick{#trick-set title="Ask: does the order matter?" depth="quick"}
If each row can be done without knowing the others, write one statement. If it needs a total of the rows before it, try a window. Only what is left needs a loop.

- **Works when:** the work stays inside the database.
- **Fails when:** a decision changes the next one (“pay while the money lasts, skip what does not fit”).
- **Example:** a running total is `sum(x) OVER (ORDER BY day)`.
:::

::::example{#ex-exit view="row" level="easy" title="The EXIT is missing" adds="why the test stands right after FETCH" depth="quick"}
A loop does `FETCH`, then `total := total + a`, and only then `EXIT WHEN NOT FOUND`. What is the total?

:::step{why="After the last row, a is NULL."}
A number plus `NULL` is `NULL`.
:::

:::answer
**NULL.** Test directly after `FETCH`.
:::
::::

::::example{#ex-set view="row" level="medium" title="A running total without a loop" adds="a window in the place of a cursor" depth="quick"}
Show each payment by card with the total so far.

:::step{why="Each row needs the sum of the rows up to it. That is what a frame does."}
`sum(amount) OVER (ORDER BY pnr)`
:::

:::answer
One query. The rows come back in one pass.
:::

:::machine{#fig-ex-set spec="sql-11-ex-set" depth="quick"}
:::
::::

::::example{#ex-for view="row" level="gate" title="A loop that has a reason" adds="each decision depends on the one before" depth="quick"}
Refunds of 1180, 540 and 310 wait, in this order. ₹1000 is in the box. What does not fit is skipped. How much is left?

:::step{why="A running total does not work: a skipped row must not be counted."}
1180: no. 540: yes, 460 left. 310: yes.
:::

:::answer
**150.**
:::

:::machine{#fig-ex-for spec="sql-11-ex-for" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-01-q07" view="row" title="Count the FETCHes" depth="quick"}
:::
:::practice{id="nx-sql-11-01-q08" view="row" title="What can one statement replace?" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-01-s08" view="row" depth="quick"}
:::

Other databases have languages of their own: Oracle PL/SQL (very close to this one), SQL Server T-SQL, MySQL its own small one. The words differ, the ideas do not.

:::world{#world}
- **Rules about money:** Refunds, taxes, interest. One function, and every program agrees.
- **Work close to the data:** One call instead of twenty trips over the network.
- **Large answers:** A program fetches 1000 rows at a time from a cursor, not ten million at once.
- **When not to use it:** Programs in the database are harder to test and to bring up to date. Screens, emails and most of the logic stay outside.
:::

:::summary{#summary}
- A function is a query with a name and holes. It runs in the caller's transaction.
- A procedure is called with `CALL` and may `COMMIT`.
- Trace a program with one column for each variable.
- `NULL` in a condition leads to `ELSE`.
- `RAISE EXCEPTION` stops, `EXCEPTION WHEN` catches. Table changes of the block go back, variables stay.
- Before you write a loop, look for one statement.
:::
