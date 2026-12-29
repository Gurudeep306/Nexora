---
id: locks
subject: sql
chapter: transactions-in-sql
title: Locks, FOR UPDATE and deadlock
order: 3
prerequisites: [sql/two-sessions]
pyq_topics: [db/sql]
scope: beyond
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The two-session figures run on NexoraDB, our own model; every step was compared with a real PostgreSQL server."
  - "Facts checked against the PostgreSQL 19 manual, section 13.3 (Explicit Locking), and the page SELECT (The Locking Clause)."
updated: "2026-12-28"
---

Zoya and Omar stand in front of seat 7. Both have a ticket for it, both paid, and both tickets are real.
**The program checked that the seat was free. How could it sell it twice?**

:::why{#why}
- **The problem:** A program looks first and acts after. In between, somebody else can act.
- **The obvious way:** Look quickly. A thousandth of a second is short.
- **Where it hurts:** On the day when tickets go on sale, a thousand people look in the same thousandth of a second.
- **The idea:** Put your hand on the row while you look. Others who want to change it must wait until you have finished. This hand is a **lock**.
:::

:::terms{#terms}
- **Row lock:** The right to change one row. Only one transaction can hold it.
- **To wait:** A statement stands still because it needs a lock that somebody else holds.
- **`FOR UPDATE`:** Added to a `SELECT`: lock the rows that it returns.
- **Deadlock:** Transactions that wait for each other in a circle.
- **Queue:** A table of jobs, from which workers take one after the other.
:::

## Checked, and sold twice

:::machine{#fig-twice spec="sql-10-twice" depth="quick"}
:::

- Both checks were true when they were made.
- A plain `SELECT` holds nothing. The row can change the moment after.
- Which statements do hold a row, and for how long?

## Who has to wait?

**Picture it:** a meeting room with a key. Whoever wants to change something in the room takes the key and gives it back on leaving. Through the window everybody can look inside at any time.

:::machine{#fig-wait spec="sql-10-wait" depth="quick"}
:::

**Rule:** `UPDATE`, `DELETE` and `SELECT … FOR UPDATE` lock each row they touch, **until the transaction ends**. A second one of these on the same row waits. A plain `SELECT` never waits for a row and never makes anybody wait.

::::example{#ex-table level="medium" title="Four statements, one locked row" depth="quick"}
Asha has changed row 1 and not yet committed. Which of these wait: (1) `SELECT` row 1, (2) `DELETE` row 1, (3) `UPDATE` row 2, (4) `UPDATE` all rows?

:::step{why="Reading needs no key."}
(1) goes through and sees the old value.
:::

:::step{why="Changing needs the key of each row that is changed."}
(2) needs row 1: it waits. (3) needs only row 2: it goes through. (4) needs row 1 as well: it waits.
:::

:::answer
**(2) and (4).**
:::
::::

**Spot it:** “the program hangs and shows no error”, or a check (“is it free?”) followed by a change of the same row.

:::trick{#trick-key title="Two questions for each pair" depth="quick"}
Ask: do both want to **write**? Do they want the **same row**? Twice yes means: the second one waits.

- **Works when:** both statements touch rows that exist.
- **Fails when:** the table itself is being changed. `ALTER TABLE` and `DROP TABLE` make readers wait too.
- **Example:** `UPDATE … WHERE id = 1` and `UPDATE … WHERE id = 2`: nobody waits.
:::

::::example{#ex-held view="row" level="easy" title="How long does a lock last?" adds="the lock ends with the transaction, not with the statement" depth="quick"}
Asha's `UPDATE` took a thousandth of a second. Then the program waits for a web page, with the transaction open. When can Ravi change the row?

:::step{why="A lock is given back by COMMIT or ROLLBACK."}
The end of the `UPDATE` changes nothing.
:::

:::answer
**When Asha's transaction ends.** This is why a forgotten `COMMIT` can stop a whole shop.
:::

:::machine{#fig-ex-held spec="sql-10-ex-held" depth="quick"}
:::
::::

::::example{#ex-for-update view="row" level="medium" title="The seat, sold once" adds="FOR UPDATE makes the second reader wait and then see the new row" depth="quick"}
Repair the sale of seat 7. The program has to read first, because it shows the seat to the customer.

:::step{why="The look and the sale must stand under one lock."}
`BEGIN`, `SELECT … FOR UPDATE`, look at the answer, `UPDATE`, `COMMIT`.
:::

:::answer
Ravi's `SELECT` waits. When Asha commits, it returns the **new** row with Zoya's name, and he does not sell.
:::

:::machine{#fig-ex-for-update spec="sql-10-ex-for-update" depth="quick"}
:::
::::

::::example{#ex-no-row view="row" level="gate" title="Lock a row that is not there" adds="FOR UPDATE can lock only rows that exist" depth="quick"}
A program runs `SELECT * FROM booking WHERE room = 5 FOR UPDATE`, gets no row, and inserts a booking. Can two programs both do this?

:::step{why="A row lock needs a row."}
Nothing was returned, so nothing was locked. Both go on.
:::

:::answer
**Yes, both book room 5.** Lock the row of the **room** instead, or let a `UNIQUE` constraint refuse the second booking.
:::
::::

:::practice{id="nx-sql-10-03-q01" view="row" title="Who waits for whom?" depth="quick"}
:::
:::practice{id="nx-sql-10-03-q02" view="row" title="The value after the wait" depth="quick"}
:::
:::solve{id="nx-sql-10-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-03-s02" view="row" depth="quick"}
:::

## Deadlock: waiting in a circle

**Picture it:** two people meet on a narrow bridge, each from one side. Each waits politely for the other to go back. Without somebody from outside they will stand there tomorrow.

:::machine{#fig-deadlock spec="sql-10-deadlock" depth="quick"}
:::

**Rule:** when waits form a circle, PostgreSQL ends one of the transactions with error 40P01, “deadlock detected”. Its changes are undone, and the others go on. The program must **repeat** the transaction that was ended.

PostgreSQL looks for a circle only after a statement has waited for one second. Usually the wait ends earlier by itself.

::::example{#ex-draw level="medium" title="Draw the arrows" depth="quick"}
A holds row 1. B holds row 2 and waits for row 1. C holds row 3 and waits for row 2. Is this a deadlock? What if A now asks for row 3?

:::step{why="Draw an arrow from each one who waits to the one who holds."}
B → A, C → B. The line ends at A, who works on. When A commits, B goes on, then C.
:::

:::step{why="A new wait is a new arrow."}
A asks for row 3: A → C. Now A → C → B → A is a circle.
:::

:::answer
First **no**, then **yes**: a deadlock of three.
:::
::::

**Spot it:** two transactions that lock the same rows in a different order. The error text “deadlock detected” is the sure sign.

:::trick{#trick-same-order title="Everybody in the same order" depth="quick"}
Let every program lock its rows in one agreed order, for example by the smallest `id` first. Then no circle can close.

- **Works when:** you know the rows before you start. `SELECT … ORDER BY id FOR UPDATE` takes them all in order.
- **Fails when:** a later statement needs one more row with a smaller `id`. So keep a loop that repeats.
- **Example:** a transfer from 9 to 4 locks 4 first.
:::

::::example{#ex-same-order view="row" level="easy" title="The same transfers, no circle" adds="one agreed order leaves a wait but no circle" depth="quick"}
Asha sends from 1 to 2, Ravi from 2 to 1. Both programs now change the smaller `id` first. What happens to the second one?

:::step{why="He stops at the first row, with empty hands."}
Ravi waits for row 1. He does not hold row 2, so Asha can take it.
:::

:::answer
**He waits a moment, then both succeed.**
:::

:::machine{#fig-ex-order spec="sql-10-ex-order" depth="quick"}
:::
::::

::::example{#ex-victim view="row" level="medium" title="What is left of the loser?" adds="the ended transaction loses its earlier changes too" depth="quick"}
Balances 500 and 300. Asha sends 100 from 1 to 2, Ravi sends 50 from 2 to 1. They meet in a deadlock, and Ravi is ended. Which balances count?

:::step{why="The error breaks his whole transaction."}
His first `UPDATE`, minus 50 on row 2, is undone as well.
:::

:::answer
**400 and 400**: only Asha's transfer. Ravi's program has to run its own again.
:::

:::machine{#fig-ex-victim spec="sql-10-ex-victim" depth="quick"}
:::
::::

::::example{#ex-one-statement view="row" level="gate" title="One statement each" adds="a single UPDATE of many rows can deadlock as well" depth="quick"}
Two sessions each send **one** `UPDATE` that changes rows 1 to 1000. There is no `BEGIN`. Can this be a deadlock?

:::step{why="One statement locks its rows one after another."}
The order depends on how the database finds the rows. One may begin at 1, the other at 1000.
:::

:::answer
**Yes.** Lock them in order first: `SELECT id … ORDER BY id FOR UPDATE`, in the same transaction.
:::
::::

:::practice{id="nx-sql-10-03-q03" view="row" title="Find the circle" depth="quick"}
:::
:::practice{id="nx-sql-10-03-q04" view="row" title="After the deadlock" depth="quick"}
:::
:::solve{id="nx-sql-10-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-03-s04" view="row" depth="quick"}
:::

## A queue for many workers

Sometimes a wait makes no sense. Ten workers want **a** job, and it does not matter which.

**Picture it:** a counter with several clerks. A clerk who is free does not stand behind a busy colleague. The clerk calls the next customer who is not being served.

:::machine{#fig-queue spec="sql-10-queue" depth="quick"}
:::

**Rule:** `FOR UPDATE SKIP LOCKED` leaves out rows that somebody else holds. `FOR UPDATE NOWAIT` gives an error at once instead of waiting.

::::example{#ex-write-queue level="medium" title="Take a job in one statement" depth="quick"}
Write a statement that takes the oldest open job, marks it, and returns its number.

:::step{why="The inner query chooses and locks one row."}
`SELECT id FROM job WHERE state = 'open' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED`
:::

:::step{why="The outer statement changes exactly this row and hands the number back."}
`UPDATE job SET state = 'running' WHERE id = ( … ) RETURNING id`
:::

:::answer
One statement, one job, and no two workers with the same one.
:::
::::

**Spot it:** “several workers”, “each job exactly once”, “do not wait”, “send each email once”.

:::trick{#trick-words title="Three endings, three behaviours" depth="quick"}
The row is locked by somebody else. Nothing added: **wait**. `NOWAIT`: **error**. `SKIP LOCKED`: **pretend it is not there**.

- **Works when:** any row will do. That is a queue.
- **Fails when:** you need a true result. A sum or a count with `SKIP LOCKED` leaves rows out.
- **Example:** seat 7 and no other: `NOWAIT`. Any seat: `SKIP LOCKED`.
:::

::::example{#ex-queue-wait view="row" level="easy" title="Without the two words" adds="a plain FOR UPDATE makes all workers stand behind one job" depth="quick"}
Ten workers use `FOR UPDATE` without `SKIP LOCKED`. The jobs are done correctly. What is wrong?

:::step{why="All of them look for the first open job, and that is the same row."}
Nine wait for one.
:::

:::answer
**The speed.** They work one after the other, like a single worker.
:::

:::machine{#fig-ex-queue-wait spec="sql-10-ex-queue-wait" depth="quick"}
:::
::::

::::example{#ex-queue-lost view="row" level="medium" title="A worker disappears" adds="a lock vanishes with its worker, a mark in a column does not" depth="quick"}
Design 1 holds the lock while the job runs. Design 2 writes `running`, commits, and then works. The worker crashes. What happens to the job?

:::step{why="A broken connection is a ROLLBACK."}
Design 1: the lock is gone and the job is open again.
:::

:::answer
Design 2: it says `running` for ever, unless somebody checks how old it is. Design 1 is simple, but it keeps a transaction open, so use it for short jobs.
:::

:::machine{#fig-ex-queue-lost spec="sql-10-ex-queue-lost" depth="quick"}
:::
::::

::::example{#ex-nowait view="row" level="gate" title="Which ending for which wish?" adds="NOWAIT answers with an error, SKIP LOCKED with another row" depth="quick"}
Seat 7 is locked by Asha. Ravi first asks for seat 7 with `NOWAIT`, then for any free seat with `SKIP LOCKED`. What does he get?

:::step{why="NOWAIT gives up instead of waiting."}
Error 55P03, at once.
:::

:::answer
First an **error**, then **seat 8**. With `SKIP LOCKED` on seat 7 alone he would get **no row**, and could think that the seat does not exist.
:::

:::machine{#fig-ex-nowait spec="sql-10-ex-nowait" depth="quick"}
:::
::::

:::practice{id="nx-sql-10-03-q05" view="row" title="Five jobs, three workers" depth="quick"}
:::
:::practice{id="nx-sql-10-03-q06" view="row" title="True about locks" depth="quick"}
:::
:::solve{id="nx-sql-10-03-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-10-03-s06" view="row" depth="quick"}
:::

MySQL 8 and Oracle know `NOWAIT` and `SKIP LOCKED` too. SQL Server writes them as hints: `WITH (UPDLOCK, READPAST)`. The theory (shared and exclusive locks, two-phase locking) is taught in the DBMS course.

:::world{#world}
- **Tickets, rooms, stock:** Look with `FOR UPDATE`, decide, change, `COMMIT`.
- **Sending emails, making pictures:** A table of jobs and `SKIP LOCKED`. Many companies run their queues like this, without another program.
- **Night work on many rows:** Small groups in `id` order, with a `COMMIT` after each. Nobody waits long.
- **When not to use it:** If one `UPDATE` can do the work (`SET n = n - 1`), do not read first. It is shorter and holds the lock for less time.
:::

:::summary{#summary}
- Writers lock rows until their transaction **ends**. Plain readers never wait for them.
- Look first, act after: add `FOR UPDATE` to the look.
- A deadlock is a circle of waits. One transaction is ended with 40P01 and must be repeated.
- The same order for everybody prevents circles.
- `SKIP LOCKED` for queues, `NOWAIT` for an answer at once.
- Keep transactions short.
:::
