---
id: commit-and-rollback
subject: sql
chapter: transactions-in-sql
title: BEGIN, COMMIT and ROLLBACK
order: 1
prerequisites: []
pyq_topics: [db/sql]
scope: beyond
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Results are printed by PostgreSQL 19 when the page is built; the crash is run on NexoraDB, our own model of it."
  - "Facts checked against the PostgreSQL 19 manual, section 3.4 (Transactions), and the pages BEGIN, COMMIT, ROLLBACK and SAVEPOINT."
updated: "2026-12-28"
---

Asha sends Ravi ₹100. The database has to do two things: take 100 from her row, add 100 to his. Between the two, the power fails.
**Where is the money now?**

This chapter is about changes that must not be cut in half. This lesson keeps your own statements together. The next two bring in a second person.

:::why{#why}
- **The problem:** A bank moves money 50 times a second. Each transfer is two `UPDATE` statements, and a computer can stop at any moment.
- **The obvious way:** Send the first statement, then the second. Nearly always both arrive.
- **Where it hurts:** One stop in a year, at the wrong moment, and ₹100 has left one account without reaching the other. No row says that something is missing.
- **The idea:** Tell the database where the work begins and where it ends. It then promises: **all of it counts, or none of it**. This is a transaction.
:::

:::terms{#terms}
- **Transaction:** Several statements that count as one step.
- **Commit:** To end a transaction so that its changes count, for everybody and for good.
- **Roll back:** To end a transaction so that its changes never happened.
- **Autocommit:** Without `BEGIN`, each statement is a transaction of its own and is committed at once.
- **Savepoint:** A named bookmark inside a transaction. You can go back to it.
:::

## Two statements, and the moment between them

Both statements of the transfer are correct. Watch what happens when the second one is never sent.

:::machine{#fig-half spec="sql-10-half" depth="quick"}
:::

- The first change counted at once, because nobody said that more would follow.
- No check can find the mistake later: 400 and 300 are perfectly good balances.
- The database needs to know **which statements belong together**. Only the person who writes them knows that.

## All or nothing

**Picture it:** you fill in a form with a pencil. You may write, rub out and change as you like, and nobody has seen it. The moment you hand it in, all of it counts. If you tear it up, none of it ever happened.

- `BEGIN` takes a new form.
- `COMMIT` hands it in. `ROLLBACK` tears it up.

:::machine{#fig-crash spec="sql-10-crash" depth="quick"}
:::

Written down, the transfer is four lines:

:::sql{#sql-transfer db="empty" title="The transfer as one step"}
```setup
CREATE TABLE account (id integer PRIMARY KEY, owner text, balance integer CHECK (balance >= 0));
INSERT INTO account VALUES (1, 'Asha', 500), (2, 'Ravi', 300);
```
```sql
BEGIN;
UPDATE account SET balance = balance - 100 WHERE id = 1;
UPDATE account SET balance = balance + 100 WHERE id = 2;
COMMIT;
SELECT * FROM account ORDER BY id;
```
:::

**Rule:** what stands between `BEGIN` and `COMMIT` counts completely or not at all. An error, a crash or a lost connection before `COMMIT` means: not at all.

::::example{#ex-bracket level="medium" title="Where do the brackets go?" depth="quick"}
A shop sells one lamp. Its program lowers the stock, writes the order, and sends an email. Which of these belong in one transaction?

:::step{why="Ask of each pair: is the state wrong if only one of them happened?"}
Stock lowered without an order: a lamp is missing. An order without a lower stock: a lamp is sold twice. These two belong together.
:::

:::step{why="ROLLBACK can only undo what the database did."}
The email leaves the database. If it were sent inside and the transaction failed, nobody could call it back.
:::

:::answer
`BEGIN`, stock, order, `COMMIT`. **Then** the email, once `COMMIT` has answered.
:::
::::

**Spot it:** “both or neither”, “must not be left half done”, or a script with `BEGIN` and the question what the table holds at the end.

:::trick{#trick-pencil title="Pencil until COMMIT" depth="quick"}
Read the script from the top and write each change in pencil. At `COMMIT` go over it in ink, at `ROLLBACK` rub out everything that is still pencil.

- **Works when:** one session runs, and you mark where each transaction begins.
- **Fails when:** a statement stands outside `BEGIN … COMMIT`. It is ink at once, and a later `ROLLBACK` cannot reach it.
- **Example:** `INSERT 1; BEGIN; INSERT 2; ROLLBACK` leaves 1.
:::

::::example{#ex-where view="row" level="easy" title="A DELETE without WHERE" adds="BEGIN as a safety net for work by hand" depth="quick"}
You want to delete Ravi's account by hand, and you forget the `WHERE`. What helps?

:::step{why="The database says how many rows a statement changed."}
`DELETE 2` where you expected `DELETE 1`: stop here.
:::

:::answer
**`ROLLBACK`**, if you typed `BEGIN` first. Without `BEGIN` the rows were gone the moment you pressed Enter.
:::

:::machine{#fig-ex-where spec="sql-10-ex-where" depth="quick"}
:::
::::

::::example{#ex-aborted view="row" level="medium" title="An error in the middle" adds="a broken transaction refuses everything, and COMMIT undoes it" depth="quick"}
Asha has 500 and sends 600. Ravi's row is changed first. Then the rule `balance >= 0` stops the second statement, and the program sends `COMMIT` anyway. How much does Ravi have?

:::step{why="After an error PostgreSQL refuses every statement until the transaction ends."}
“current transaction is aborted, commands ignored until end of transaction block”.
:::

:::step{why="A broken transaction cannot be committed."}
`COMMIT` answers `ROLLBACK`.
:::

:::answer
**300**, as before. A program must read the answer of `COMMIT`, not only send it.
:::

:::machine{#fig-ex-aborted spec="sql-10-ex-aborted" depth="quick"}
:::
::::

::::example{#ex-ddl view="row" level="gate" title="Can a new column be taken back?" adds="changes of the tables themselves are part of a transaction, but not everywhere" depth="quick"}
Inside a transaction a column is added and filled. Then comes `ROLLBACK`. What does the table look like?

:::step{why="In PostgreSQL, CREATE, ALTER and DROP are undone like any other change."}
Values and column are gone.
:::

:::answer
**As before `BEGIN`.** In MySQL and Oracle the answer is different: there `ALTER TABLE` commits the open transaction by itself, and nothing can be taken back.
:::

:::machine{#fig-ex-ddl spec="sql-10-ex-ddl" depth="quick"}
:::
::::

:::practice{id="nx-sql-10-01-q01" view="row" title="What is in the table at the end?" depth="quick"}
:::
:::practice{id="nx-sql-10-01-q02" view="row" title="COMMIT after an error" depth="quick"}
:::
:::practice{id="nx-sql-10-01-q03" view="row" title="What can ROLLBACK not take back?" depth="quick"}
:::
:::solve{id="nx-sql-10-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-01-s03" view="row" depth="quick"}
:::

:::world{#world}
- **A shop:** The order, its lines and the lower stock are written in one transaction. An order without lines cannot appear.
- **An import of a file:** 10,000 rows go in as one transaction. If row 9,999 is bad, the table is as clean as before.
- **A change by hand:** `BEGIN`, the `UPDATE`, a look at the rows, then `COMMIT` or `ROLLBACK`.
- **When not to use it:** Do not keep a transaction open while a person thinks or a web page loads. It holds locks, and others wait.
:::

## Undo a part: SAVEPOINT

So far an error costs everything since `BEGIN`. With 10,000 rows in one transaction, one bad row throws 9,999 good ones away.

**Picture it:** you climb a wall with a rope. Every few metres you put a hook into the rock. If you slip, you fall to the last hook, not to the ground.

- `SAVEPOINT name` puts in a hook.
- `ROLLBACK TO name` falls back to it. The climb goes on from there.

:::machine{#fig-savepoint spec="sql-10-savepoint" depth="quick"}
:::

**Rule:** `ROLLBACK TO s` undoes everything after `SAVEPOINT s`, also savepoints that were set later. The transaction stays open, and `s` itself stays usable. Nothing counts for others before `COMMIT`.

`RELEASE s` forgets the bookmark and **keeps** the changes. It is not a small commit: a later `ROLLBACK` still takes them back.

::::example{#ex-savepoint level="medium" title="Which rows are left?" depth="quick"}
`BEGIN`, insert A, `SAVEPOINT s`, insert B, `ROLLBACK TO s`, insert C, `COMMIT`.

:::step{why="Going back removes only what stands behind the bookmark."}
B stands behind `s`, A before it. B goes.
:::

:::step{why="The transaction is still open after ROLLBACK TO."}
C is written normally, and `COMMIT` makes A and C count.
:::

:::answer
**A and C.** With a plain `ROLLBACK` in the middle, A would be gone too, and C would have been committed alone.
:::
::::

**Spot it:** the words `SAVEPOINT` or `ROLLBACK TO` in a script, or “skip the bad row but keep the others”.

:::trick{#trick-stack title="Draw the bookmarks as lines" depth="quick"}
Write the changes in a column. Draw a line with its name for each `SAVEPOINT`. `ROLLBACK TO x` crosses out everything under the line `x`, other lines included.

- **Works when:** each name is used once.
- **Fails when:** a name is set twice. Then the **latest** line of that name counts.
- **Example:** 1, line a, 2, line b, 3, back to a: only 1 is left.
:::

::::example{#ex-release view="row" level="easy" title="RELEASE, then ROLLBACK" adds="RELEASE keeps the changes but does not commit them" depth="quick"}
`BEGIN; INSERT 1; SAVEPOINT s; INSERT 2; RELEASE s; ROLLBACK`. What is left?

:::step{why="RELEASE only forgets the name."}
2 now belongs to the transaction like 1.
:::

:::answer
**Nothing.** The last `ROLLBACK` goes back to `BEGIN`.
:::
::::

::::example{#ex-rescue view="row" level="medium" title="Skip the line that fails" adds="going back to a savepoint heals a broken transaction" depth="quick"}
An error breaks the transaction. Must everything be thrown away?

:::step{why="ROLLBACK TO is the one statement, besides ROLLBACK and COMMIT, that is accepted now."}
The state at the bookmark was healthy, so the transaction is healthy again.
:::

:::answer
**No.** Set a bookmark before each risky statement. This is also how a program catches an error inside the database.
:::

:::machine{#fig-ex-rescue spec="sql-10-ex-rescue" depth="quick"}
:::
::::

::::example{#ex-nested view="row" level="gate" title="Back to the same bookmark twice" adds="a savepoint survives ROLLBACK TO, later ones do not" depth="quick"}
Insert 1, savepoint a, insert 2, savepoint b, insert 3, back to a, insert 4, back to a, insert 5, commit. Which numbers are left?

:::step{why="Back to a removes 2 and 3, and the bookmark b with them."}
Left: 1. A `ROLLBACK TO b` would now be an error.
:::

:::step{why="Bookmark a was not used up."}
4 is written and removed again. Then 5 is written.
:::

:::answer
**1 and 5.**
:::

:::machine{#fig-ex-nested spec="sql-10-ex-nested" depth="quick"}
:::
::::

:::practice{id="nx-sql-10-01-q04" view="row" title="Two savepoints" depth="quick"}
:::
:::practice{id="nx-sql-10-01-q05" view="row" title="How many rows count?" depth="quick"}
:::
:::practice{id="nx-sql-10-01-q06" view="row" title="True about savepoints" depth="quick"}
:::
:::solve{id="nx-sql-10-01-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-01-s05" view="row" depth="quick"}
:::

How the database keeps this promise after a crash (the log, undo and redo) is taught in the DBMS course.

:::summary{#summary}
- A transaction is several statements that count as one: all of them or none.
- `BEGIN` opens it, `COMMIT` makes it count, `ROLLBACK` makes it never have happened.
- Without `BEGIN` every statement commits itself at once.
- After an error PostgreSQL refuses everything until `ROLLBACK`, and `COMMIT` answers `ROLLBACK`.
- `ROLLBACK TO s` undoes what came after the bookmark. The transaction goes on.
- Keep transactions short, and do things outside the database (emails) after `COMMIT`.
:::
