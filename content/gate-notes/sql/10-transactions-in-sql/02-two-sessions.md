---
id: two-sessions
subject: sql
chapter: transactions-in-sql
title: Two sessions at once
order: 2
prerequisites: [sql/commit-and-rollback]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The two-session figures run on NexoraDB, our own model; every step was compared with a real PostgreSQL server."
  - "Facts checked against the PostgreSQL 19 manual, chapter 13 (Concurrency Control), section 13.2 (Transaction Isolation)."
updated: "2026-12-28"
---

10 tickets are left. Asha sells 1 at her desk. At the same moment, Ravi sells 2 at his. Afterwards the table says 8.
**Three tickets were sold. Where did one of them go?**

In the last lesson the computer stopped in the middle. Now nothing stops and nothing fails. There are only two people instead of one.

:::why{#why}
- **The problem:** A shop has hundreds of sessions open at once. They read and change the same rows.
- **The obvious way:** One after the other. The second waits until the first has finished everything.
- **Where it hurts:** One long report, and nobody can sell a ticket for ten minutes.
- **The idea:** Let them run together, and let each transaction choose how much of the others it may notice. This choice is the **isolation level**.
:::

:::terms{#terms}
- **Session:** One connection to the database. Two open programs are two sessions.
- **Snapshot:** The picture of the committed rows at one moment. A query reads from such a picture.
- **Isolation level:** The rule that says when a transaction takes a new picture.
- **Lost update:** A change that is overwritten by somebody who had read the old value.
- **Serializable:** The result is the same as if the transactions had run one after the other.
:::

## Where the ticket went

:::machine{#fig-lost spec="sql-10-ex-lost" depth="quick"}
:::

- Both programs read 10. Both did the sum right.
- Ravi's program wrote 8 because it still believed in the 10.
- The database saw two correct `UPDATE` statements and no error.

To find such mistakes you must be able to say **what each session sees, and when**.

## What does the other session see?

**Picture it:** a notice board in a hall. People write their changes at their own desk. Only the finished sheet is pinned up. Whoever looks at the board sees finished sheets and never a half-written one.

:::machine{#fig-see spec="sql-10-see" depth="quick"}
:::

The usual level is called **Read Committed**. You get it when you write only `BEGIN`.

**Rule:** at Read Committed every **statement** takes a new picture when it starts. It holds what was committed by then, plus your own changes.

::::example{#ex-clock level="medium" title="Three reads, one change" depth="quick"}
Asha's balance is 500. Session A: `BEGIN`, set it to 900. B reads. A reads. A sends `COMMIT`. B reads. What are the three answers?

:::step{why="A has not committed, so the picture of B does not hold the change."}
B reads **500**.
:::

:::step{why="Your own changes are always in your picture."}
A reads **900**.
:::

:::step{why="B's second statement starts after COMMIT and takes a new picture."}
B reads **900**.
:::

:::answer
500, 900, 900. B did not wait at any moment.
:::
::::

**Spot it:** a table of statements in two columns with a clock, and the question what a `SELECT` prints.

:::trick{#trick-commits title="Look up for the last COMMIT" depth="quick"}
Put your finger on the `SELECT`. Go up in the timeline. Every `COMMIT` above your finger counts, and so do your own changes. Nothing else does.

- **Works when:** the level is Read Committed.
- **Fails when:** the reader began at a higher level. Then put your finger on its **first** query instead.
- **Example:** `UPDATE` at 2, `SELECT` at 3, `COMMIT` at 4: the `SELECT` reads the old value.
:::

::::example{#ex-own view="row" level="easy" title="Your own pencil marks" adds="you see your own changes before COMMIT, the others never do" depth="quick"}
The clerk sets a balance to 0, reads it, and then rolls back. Did the boss ever see 0?

:::step{why="Only committed rows are in the picture of another session."}
The clerk reads 0, the boss 500.
:::

:::answer
**No.** Seeing a change that is later taken back is called a **dirty read**. PostgreSQL never allows it.
:::

:::machine{#fig-ex-own spec="sql-10-ex-own" depth="quick"}
:::
::::

::::example{#ex-between view="row" level="medium" title="A sum that was never true" adds="two statements have two pictures, one statement has one" depth="quick"}
A report reads Asha with one `SELECT` and Ravi with the next. In between 100 moves from Ravi to Asha. Both accounts always hold 800 together. What does the report add up to?

:::step{why="Each statement has a picture of its own."}
Asha before the move: 500. Ravi after it: 200.
:::

:::answer
**700.** Read both in **one** statement, or use the next level.
:::

:::machine{#fig-ex-between spec="sql-10-ex-between" depth="quick"}
:::
::::

::::example{#ex-uncommitted view="row" level="gate" title="READ UNCOMMITTED in PostgreSQL" adds="the lowest level exists only as a name" depth="quick"}
The SQL standard has a level below Read Committed that allows dirty reads. A session in PostgreSQL asks for `READ UNCOMMITTED`. Can it read another session's 900 before `COMMIT`?

:::step{why="The standard says what a level must prevent. It may prevent more."}
PostgreSQL treats this level exactly like Read Committed.
:::

:::answer
**No.** In MySQL and SQL Server the level is real, and dirty reads happen.
:::
::::

:::practice{id="nx-sql-10-02-q01" view="row" title="Three numbers from two sessions" depth="quick"}
:::
:::practice{id="nx-sql-10-02-q02" view="row" title="What may a report see?" depth="quick"}
:::
:::solve{id="nx-sql-10-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-02-s02" view="row" depth="quick"}
:::

## One picture for the whole transaction

A report has twenty queries. All of them should speak about the same moment.

**Picture it:** instead of walking to the notice board twenty times, you take one photo and work from it. The board may change behind you. Your photo does not.

:::machine{#fig-levels spec="sql-10-levels" depth="quick"}
:::

```sql
BEGIN
  ISOLATION LEVEL REPEATABLE READ;
```

**Rule:** at Repeatable Read the **first query** takes the picture, and every later query uses the same one. If you change a row that somebody else has changed and committed since your picture, PostgreSQL stops you with error 40001.

That second half protects the tickets. An old photo is fine for reading. Writing from an old photo is how a sale gets lost.

::::example{#ex-three-ways level="medium" title="Three ways to save the ticket" depth="quick"}
Both programs read 10 and wrote their own result. How can the lost sale be prevented?

:::step{why="Without a number in the program's memory, nothing can be out of date."}
Let the database count: `SET left_over = left_over - 2`. This is the first choice.
:::

:::step{why="Sometimes the program must read first, for example to ask a person."}
Read and write in one Repeatable Read transaction, and repeat it on error 40001.
:::

:::step{why="The third way makes the second reader wait."}
Lock the row while reading it: `SELECT … FOR UPDATE`. That is [the lesson on locks](lesson:locks).
:::

:::answer
Count in the `UPDATE`, repeat on an error, or lock first.
:::
::::

**Spot it:** “the same query twice gives two answers”, “a sale disappeared”, or `SET x = 9` where 9 was worked out by a program.

:::trick{#trick-old-number title="Where does the number come from?" depth="quick"}
Look at the right side of `SET`. Is it worked out from the column itself, or was it read earlier by a program?

- **Works when:** you look for a lost update at Read Committed. `SET n = n - 1` is safe, `SET n = 9` is not.
- **Fails when:** the danger is in a condition on **other** rows. See the doctors below.
- **Example:** `SET likes = likes + 1` never loses a like.
:::

::::example{#ex-photo-time view="row" level="easy" title="When is the photo taken?" adds="the first query takes the picture, not BEGIN" depth="quick"}
A sends `BEGIN ISOLATION LEVEL REPEATABLE READ` and goes for tea. B changes 500 to 900 and commits. Now A reads for the first time. What does A get?

:::step{why="BEGIN alone reads nothing, so no picture is needed yet."}
The picture is taken at A's first query, after B's `COMMIT`.
:::

:::answer
**900.** From here on A sees 900, whatever others do.
:::
::::

::::example{#ex-atomic view="row" level="medium" title="Subtract inside the UPDATE" adds="a waiting UPDATE reads the row again at one level and is refused at the other" depth="quick"}
Asha has taken 1 ticket and not yet committed. Ravi's `UPDATE` takes 2 from the same row. What happens at each level?

:::step{why="Two sessions cannot change one row at the same time."}
Ravi waits for Asha at both levels.
:::

:::answer
Read Committed: he reads the row again and writes **7**. Repeatable Read: his photo is too old, and he gets error 40001.
:::

:::machine{#fig-ex-atomic spec="sql-10-ex-atomic" depth="quick"}
:::
::::

::::example{#ex-phantom view="row" level="gate" title="Rows that were not there before" adds="a phantom is a new row, not a changed one" depth="quick"}
A report counts the taken seats: 2. A clerk adds a third and commits. The report counts again in the same transaction.

:::step{why="At Read Committed the second query takes a new picture."}
It counts 3. The new row is a **phantom**.
:::

:::answer
At Repeatable Read PostgreSQL still counts **2**. The standard would allow 3 there, so a question must say which of the two it means.
:::

:::machine{#fig-ex-phantom spec="sql-10-ex-phantom" depth="quick"}
:::
::::

:::practice{id="nx-sql-10-02-q03" view="row" title="The same reads, a higher level" depth="quick"}
:::
:::practice{id="nx-sql-10-02-q04" view="row" title="Three programs, one number" depth="quick"}
:::
:::solve{id="nx-sql-10-02-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-02-s04" view="row" depth="quick"}
:::

## As if one went after the other

One photo is not always enough. Here two transactions change **different** rows, and the rule breaks anyway.

**Picture it:** a referee watches both. The referee does not make anybody wait. At the end one question is asked: could this have happened if one had gone after the other? If not, one of them has to play again.

:::machine{#fig-doctors spec="sql-10-doctors" depth="quick"}
:::

**Rule:** at `SERIALIZABLE` the result always fits some order of the transactions, one after the other. When it would not, one of them gets error 40001 and must be **repeated from the beginning**.

This mistake is called **write skew**: each writes a row of its own, after reading the row that the other one changes.

::::example{#ex-orders level="medium" title="Try both orders" depth="quick"}
Is “both doctors are off duty” possible if the two run one after the other?

:::step{why="Let Asha go first."}
Asha counts 2 and goes. Ravi counts 1 and stays.
:::

:::step{why="Now let Ravi go first."}
Ravi counts 2 and goes. Asha counts 1 and stays.
:::

:::answer
**No.** In every order one doctor stays, so `SERIALIZABLE` may not let both commit.
:::
::::

**Spot it:** a check over several rows (“at least one”, “at most five”, a sum) followed by a change of only one of them.

:::trick{#trick-orders title="Two transactions, two orders" depth="quick"}
Work out the final table for A then B, and for B then A. If the real result is neither of them, it is not serializable.

- **Works when:** there are two transactions. With three there are 6 orders.
- **Fails when:** you compare only the final table although a report also printed something. What was read counts too.
- **Example:** x = 5. A adds 1, B doubles. Allowed at the end: 12 or 11. A result of 10 has lost A's change.
:::

::::example{#ex-choose view="row" level="easy" title="Which level is enough?" adds="pick the lowest level that stops the mistake" depth="quick"}
Choose a level: (1) add 1 to a counter, (2) print a report with ten queries, (3) check that a room is free, then book it.

:::step{why="Ask what could go wrong between two statements."}
(1) One statement counts by itself. (2) Ten pictures instead of one. (3) A check on rows that others may add.
:::

:::answer
(1) Read Committed, (2) Repeatable Read, (3) Serializable, or a constraint that forbids two bookings.
:::
::::

::::example{#ex-retry view="row" level="medium" title="What the program does with 40001" adds="the whole transaction is repeated, with its first SELECT" depth="quick"}
Ravi's transaction was refused. Is it enough to send the last `UPDATE` again?

:::step{why="The decision was made with an old picture."}
He counted 2. That is no longer true, so the count must be repeated as well.
:::

:::answer
**No.** Begin again with the first statement. This time he counts 1 and stays.
:::

:::machine{#fig-ex-retry spec="sql-10-ex-retry" depth="quick"}
:::
::::

::::example{#ex-sums view="row" level="gate" title="Two sums that fit no order" adds="new rows, not only changed ones, can break the order" depth="quick"}
Class 1 holds 10 and 20, class 2 holds 100 and 200. A writes the sum of class 1 into class 2. B writes the sum of class 2 into class 1. The table shows 30 and 300. Serializable?

:::step{why="A first: B would add up 100, 200 and 30."}
30 and 330.
:::

:::step{why="B first: A would add up 10, 20 and 300."}
330 and 300.
:::

:::answer
**No.** 30 with 300 is neither. Repeatable Read lets it pass.
:::

:::machine{#fig-ex-sums spec="sql-10-ex-sums" depth="quick"}
:::
::::

:::practice{id="nx-sql-10-02-q05" view="row" title="The last places in a course" depth="quick"}
:::
:::practice{id="nx-sql-10-02-q06" view="row" title="True about the levels" depth="quick"}
:::
:::solve{id="nx-sql-10-02-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-02-s06" view="row" depth="quick"}
:::

## The three levels side by side

| Can it happen in PostgreSQL? | Read Committed | Repeatable Read | Serializable |
|---|---|---|---|
| Read a change before its `COMMIT` | no | no | no |
| The same row, two answers | yes | no | no |
| A phantom row | yes | no | no |
| A lost update | yes | error 40001 | error 40001 |
| Write skew | yes | yes | error 40001 |

Other databases use the same names with other details:

- **MySQL** starts at Repeatable Read, and an old number can still overwrite a new one there.
- **Oracle** offers Read Committed and Serializable. Its Serializable works from one photo, so write skew is possible.
- **SQL Server** lets readers wait for writers at Read Committed, unless a setting turns snapshots on.

Which schedules are serializable, and how to test it with a graph, is taught in the DBMS course.

:::world{#world}
- **Counters and stock:** Read Committed with `SET n = n - 1`. Fast, and nothing is lost.
- **Month-end report, backup:** Repeatable Read. `pg_dump` uses it, so a backup shows one single moment.
- **Bookings, shifts, limits:** Serializable with a loop that repeats, or a constraint.
- **When not to use it:** Do not turn on Serializable for everything without that loop. The errors are normal there, and a program that is not ready for them loses work.
:::

:::summary{#summary}
- Nobody sees your changes before `COMMIT`. You see them at once.
- **Read Committed:** a new picture for every statement. The usual level.
- **Repeatable Read:** one picture, taken by the first query.
- **Serializable:** the result fits some order, one after the other.
- Error 40001 means: repeat the **whole** transaction.
- `SET n = n - 1` is safe. A number from the program's memory is not.
:::
