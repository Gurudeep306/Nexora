---
id: triggers
subject: sql
chapter: programs-in-the-database
title: Triggers
order: 2
prerequisites: [sql/functions-and-procedures]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. In the figures the triggers note OLD, NEW and their order themselves, in PostgreSQL."
  - "Facts checked against the PostgreSQL 19 manual: CREATE TRIGGER, chapter 37 (Triggers) and 41.10 (Trigger Functions)."
updated: "2026-12-29"
---

Monday morning: the fare of the Aravalli Express is ₹54 instead of ₹540. Four programs can change fares, and so can five people.
**Who did it, when, and what was there before?** Nobody can say.

:::why{#why}
- **The problem:** Something has to happen with **every** change: a line in a log, a number that follows.
- **The obvious way:** Each program writes the line itself.
- **Where it hurts:** One program forgets it. Somebody changes the table by hand.
- **The idea:** Tell the table: “when a row changes, run this function”. Nobody can go around it by mistake.
:::

:::terms{#terms}
- **Trigger:** A rule that calls a function when a table changes.
- **OLD:** The row as it was.
- **NEW:** The row as it shall be.
- **BEFORE, AFTER:** Before the row is written, or when it stands in the table.
- **Audit log:** A table with one line for each change.
:::

:::machine{#fig-audit spec="sql-11-audit" depth="quick"}
:::

## Before and after

**Picture it:** a parcel on its way into a store. At the door somebody may still repack it. When it lies on the shelf, somebody writes it into the book.

:::machine{#fig-fire spec="sql-11-fire" depth="quick"}
:::

A trigger needs two statements: the function, and the rule that calls it.

:::sql{#sql-trigger db="railway" title="A city always begins with a capital"}
```sql
CREATE FUNCTION tidy_city() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.city := initcap(NEW.city);
  RETURN NEW;
END $$;

CREATE TRIGGER tidy
BEFORE INSERT OR UPDATE ON passenger
FOR EACH ROW EXECUTE FUNCTION tidy_city();

INSERT INTO passenger VALUES (9, 'Kabir Das', NULL, 'new delhi');
SELECT * FROM passenger WHERE pid = 9;
```
:::

**Rule:** To check or change the row itself, take `BEFORE` and `RETURN NEW`. To write into other tables, take `AFTER`: the row is certain then. `INSERT` has only `NEW`, `DELETE` has only `OLD`, `UPDATE` has both.

::::example{#ex-choose level="medium" title="BEFORE or AFTER?" depth="quick"}
Three wishes: store emails in small letters; add one to a counter in another table; refuse a fare that more than doubles.

:::step{why="Does it change the row? Then it must come before the row is written."}
Emails: `BEFORE`, `NEW.email := lower(NEW.email)`.
:::

:::step{why="Another table should follow only what has really happened."}
Counter: `AFTER`.
:::

:::answer
Emails and the refusal `BEFORE`, the counter `AFTER`. A refusal is a `RAISE EXCEPTION`. It works in both, but early is cheaper.
:::
::::

**Spot it:** “whenever a row is …, also …”, “automatically”, or `NEW.` in a program text.

:::trick{#trick-new title="Whose row is it?" depth="quick"}
The row itself: `BEFORE`. Another table: `AFTER`.

- **Works when:** you ask it for each action of the function, not for the whole.
- **Fails when:** the function forgets its `RETURN NEW`. In a `BEFORE` row trigger a missing return is an error, and `RETURN NULL` drops the row.
- **Example:** `NEW.city := …` in an `AFTER` trigger does nothing, without an error.
:::

::::example{#ex-before view="row" level="easy" title="Fill in what is missing" adds="BEFORE runs earlier than NOT NULL is tested" depth="quick"}
`payment.amount` is `NOT NULL`. An `INSERT` leaves it out, and a `BEFORE` trigger fills it in. Error or not?

:::step{why="The constraints are tested on the row the trigger hands back."}
At that time the amount is there.
:::

:::answer
**No error.**
:::

:::machine{#fig-ex-before spec="sql-11-ex-before" depth="quick"}
:::
::::

::::example{#ex-after view="row" level="medium" title="Changed too late" adds="AFTER cannot change NEW" depth="quick"}
The same function, `NEW.city := upper(NEW.city)`, once as `BEFORE` and once as `AFTER`. What is stored for 'delhi'?

:::step{why="AFTER runs when the row is already written."}
There, `NEW` is only a copy.
:::

:::answer
`DELHI` with `BEFORE`, **`delhi`** with `AFTER`.
:::

:::machine{#fig-ex-after spec="sql-11-ex-after" depth="quick"}
:::
::::

::::example{#ex-skip view="row" level="gate" title="The row that does not go away" adds="RETURN NULL leaves the row out" depth="quick"}
`DELETE FROM booking WHERE pnr = 4108` prints `DELETE 0`. The booking exists, and there is no error. How can that be?

:::step{why="What does a BEFORE row trigger return if it does not want the change?"}
`NULL`. The row is then left out quietly.
:::

:::answer
A trigger turned the deletion into `status = 'CAN'` and returned `NULL`. If your statement does “nothing”, look for a trigger.
:::

:::machine{#fig-ex-skip spec="sql-11-ex-skip" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-02-q01" view="row" title="OLD, NEW, or both" depth="quick"}
:::
:::practice{id="nx-sql-11-02-q02" view="row" title="What stands in the table?" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s02" view="row" depth="quick"}
:::

## Once per row, or once per statement

**Picture it:** a school trip arrives at the museum. The guide greets the group once. The ticket man looks at every child.

:::machine{#fig-rows spec="sql-11-rows" depth="quick"}
:::

**Rule:** `FOR EACH ROW` runs once for every changed row. `FOR EACH STATEMENT` runs once, even if no row was changed. Order: `BEFORE` statement, `BEFORE` rows, `AFTER` rows, `AFTER` statement.

::::example{#ex-count level="medium" title="Count the calls" depth="quick"}
A table has 100 rows. One `AFTER` row trigger, one `AFTER` statement trigger. An `UPDATE` changes 40 rows, a second one changes none. How many calls?

:::step{why="First statement."}
40 row calls and 1 statement call.
:::

:::step{why="Second statement: no row, but it is a statement."}
0 and 1.
:::

:::answer
**42**
:::
::::

**Spot it:** “how often does it fire?”, or a large `UPDATE` that has become slow since somebody added a trigger.

:::trick{#trick-count title="Rows for the rows, one for the rest" depth="quick"}
Calls = (row triggers × changed rows) + (statement triggers × statements).

- **Works when:** you count the rows that pass `WHERE`, also those that get the same value again.
- **Fails when:** the trigger has a `WHEN`. Then count only the rows for which it is true.
- **Example:** `SET amount = amount` on 7 rows fires 7 times.
:::

::::example{#ex-when view="row" level="easy" title="Only when it matters" adds="WHEN and UPDATE OF column" depth="quick"}
A line shall be written only when a fare goes **down**. Where does the condition go?

:::step{why="Before the function is called at all."}
`FOR EACH ROW WHEN (NEW.amount < OLD.amount)`
:::

:::answer
Into the trigger, not into the function. That also saves the call.
:::

:::machine{#fig-ex-when spec="sql-11-ex-when" depth="quick"}
:::
::::

::::example{#ex-transition view="row" level="medium" title="All changed rows in one table" adds="transition tables in a statement trigger" depth="quick"}
A fare change of a thousand rows shall write **one** line: how many, and how much more in all.

:::step{why="A statement trigger has no OLD and NEW. But it can name two tables."}
`REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows`
:::

:::answer
The function runs once and asks these tables with an ordinary query.
:::

:::machine{#fig-ex-transition spec="sql-11-ex-transition" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="gate" title="Two triggers, two results" adds="several triggers run in the order of their names" depth="quick"}
Two `BEFORE` triggers change a price of 200. `half` divides by 2, `minus` takes 50 off. What is stored?

:::step{why="It depends on who comes first. PostgreSQL goes by name."}
`half` comes before `minus`: 100, then 50.
:::

:::answer
**50.** Named `z_half`, it would be 75. If the order matters, put both into one function.
:::

:::machine{#fig-ex-order spec="sql-11-ex-order" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-02-q03" view="row" title="How many lines in the log?" depth="quick"}
:::
:::practice{id="nx-sql-11-02-q04" view="row" title="Which are true of statement triggers?" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s04" view="row" depth="quick"}
:::

## Keep a total that is always right

**Picture it:** a counter at the door of a hall. Each person who enters adds one, each who leaves takes one off. It is right only if **every** door has it.

:::machine{#fig-seats spec="sql-11-ex-seats" depth="quick"}
:::

**Rule:** For a total, add what `NEW` brings and take off what `OLD` took. An `UPDATE` does both. The trigger works in the same transaction: if it fails, the change fails too.

::::example{#ex-three level="medium" title="Three doors" depth="quick"}
`city_count` holds the number of passengers of each city. What must the trigger do for each kind of change?

:::step{why="Go through the three kinds."}
`INSERT`: +1 for `NEW.city`. `DELETE`: −1 for `OLD.city`.
:::

:::answer
`UPDATE`: −1 for `OLD.city` **and** +1 for `NEW.city`. If the city stays the same, that adds up to nothing.
:::
::::

**Spot it:** a column that could also be worked out: `seats_left`, `order_total`, `number_of_likes`.

:::trick{#trick-doors title="OLD leaves, NEW arrives" depth="quick"}
Write two blocks: “if there is an `OLD`, take it off” and “if there is a `NEW`, add it”. All three kinds are covered.

- **Works when:** the total is a sum or a count.
- **Fails when:** it is a `max`. If the largest row leaves, only a new query finds the next one.
- **Example:** a cancelled booking changes from `CNF` to `CAN`: `OLD` counts, `NEW` does not.
:::

::::example{#ex-rollback view="row" level="easy" title="Is the log honest?" adds="the trigger's work is undone with the change" depth="quick"}
A fare is changed inside a transaction, the audit trigger writes its line, and then comes `ROLLBACK`. Is the line there?

:::step{why="The trigger ran inside the same transaction."}
Its `INSERT` goes back too.
:::

:::answer
**No.** The log shows only what was committed.
:::

:::machine{#fig-ex-rollback spec="sql-11-ex-rollback" depth="quick"}
:::
::::

::::example{#ex-round view="row" level="medium" title="A trigger that calls itself" adds="recursion of triggers and how to stop it" depth="quick"}
An `AFTER UPDATE` trigger on `fare` runs `UPDATE fare SET changed = now()` for the same row. What happens?

:::step{why="Its own UPDATE is a change as well."}
The trigger fires again, and again.
:::

:::answer
The error `stack depth limit exceeded`. Take `BEFORE` and set `NEW.changed := now()`: no second statement, no circle.
:::
::::

::::example{#ex-drift view="row" level="gate" title="Which door has no counter?" adds="a forgotten UPDATE makes the total drift" depth="quick"}
`seats_left` has been wrong for weeks. The trigger is `AFTER INSERT OR DELETE ON booking`. What was forgotten?

:::step{why="Which change moves a booking without INSERT or DELETE?"}
An `UPDATE` of the train, the day or the status.
:::

:::answer
`UPDATE`. And even with it, compare the total with a fresh `count(*)` once a night.
:::

:::machine{#fig-ex-drift spec="sql-11-ex-drift" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-02-q05" view="row" title="The counter after four changes" depth="quick"}
:::
:::practice{id="nx-sql-11-02-q06" view="row" title="Where does the circle begin?" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s06" view="row" depth="quick"}
:::

## INSTEAD OF, and simpler tools

**Picture it:** a clerk who understands what you mean. You say “cross out this ticket”, and the clerk fills in the right form.

:::machine{#fig-instead spec="sql-11-instead" depth="quick"}
:::

**Rule:** A view over several tables cannot be changed directly. `INSTEAD OF INSERT, UPDATE or DELETE` on the view runs your function in the place of the change. Which views need no trigger: [Views](lesson:views).

::::example{#ex-simple level="medium" title="Do I need a trigger at all?" depth="quick"}
Four wishes: amount above 0; no seat sold twice; the time of booking filled in; the old fare kept.

:::step{why="Try the simplest tool first."}
`CHECK`, `UNIQUE`, `DEFAULT now()`.
:::

:::answer
Only the **old fare** needs a trigger. The others are one word in `CREATE TABLE`.
:::
::::

**Spot it:** “make the view writable”, or a trigger that only compares or fills in one column.

:::trick{#trick-ladder title="Go down the ladder" depth="quick"}
`NOT NULL`, `DEFAULT`, `CHECK`, `UNIQUE`, `FOREIGN KEY`, generated column. Only then a trigger.

- **Works when:** the rule is about one row, or about equal values.
- **Fails when:** the rule needs the row from before, or writes into another table.
- **Example:** “a fare may only go up” needs `OLD`: a trigger.
:::

::::example{#ex-generated view="row" level="easy" title="A column that works itself out" adds="GENERATED ALWAYS AS instead of a trigger" depth="quick"}
`tax` is always 5 percent of `amount`. Trigger?

:::step{why="It depends only on the same row."}
`tax integer GENERATED ALWAYS AS (amount * 5 / 100) STORED`
:::

:::answer
**No.** And nobody can write a wrong value into it.
:::

:::machine{#fig-ex-generated spec="sql-11-ex-generated" depth="quick"}
:::
::::

::::example{#ex-view-insert view="row" level="medium" title="What does DELETE mean here?" adds="the function decides what a change of the view means" depth="quick"}
`DELETE FROM ticket` on a view of `booking` and `passenger`. Which row shall go?

:::step{why="The view cannot decide it. You can."}
Deleting the passenger is certainly wrong. The booking shall stay for the accounts.
:::

:::answer
The function sets `status = 'CAN'`. The last step of the figure above shows it.
:::
::::

::::example{#ex-race view="row" level="gate" title="The check that two people pass" adds="a trigger cannot see changes that are not committed" depth="quick"}
“At most 2 bookings per passenger”: a trigger counts and raises an exception at the third. Two sessions insert at the same moment. Is the rule safe?

:::step{why="Neither session sees the row of the other one before COMMIT."}
Both count 1, and both insert.
:::

:::answer
**No:** there can be 3. First lock the row of the passenger with `SELECT … FOR UPDATE`. [Locks](lesson:locks) shows the same trap.
:::

:::machine{#fig-ex-race spec="sql-11-ex-race" depth="quick"}
:::
::::

:::practice{id="nx-sql-11-02-q07" view="row" title="The simplest tool" depth="quick"}
:::
:::practice{id="nx-sql-11-02-q08" view="row" title="Safe with two sessions?" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-11-02-s08" view="row" depth="quick"}
:::

Elsewhere: MySQL has only row triggers, SQL Server only statement triggers with the tables `inserted` and `deleted`. In standard SQL the rows get names with `REFERENCING`, and the action stands in the trigger itself.

:::world{#world}
- **Audit:** Banks must show who changed what, and when.
- **Search:** An index for full text follows each change of an article.
- **Moving house:** While data moves to a new table, a trigger keeps old and new the same.
- **When not to use it:** For emails, payments or anything outside the database. A `ROLLBACK` cannot call an email back. And hidden work surprises the next programmer: write it down.
:::

:::summary{#summary}
- `BEFORE` may change `NEW`. `AFTER` sees the finished row and writes elsewhere.
- `RETURN NULL` in a `BEFORE` row trigger leaves the row out.
- A row trigger runs once per row, a statement trigger once per statement, also for no rows.
- For a total: `OLD` leaves, `NEW` arrives.
- All of it belongs to the transaction of the change.
- `CHECK`, `UNIQUE`, `DEFAULT` first. A trigger last.
:::
