---
id: locks
subject: dbms
chapter: concurrency-control
title: Shared and exclusive locks
order: 1
prerequisites: []
pyq_topics: [db/transactions]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is worked out by rules/locks.ts and compared with a program that works from the definitions, _checks/dbms/_lib_locks.py, in tests/database-concurrency.test.js."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch13_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts (concurrency control), and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-28"
---

Two seats are left on the Aravalli Express of 15 January. Asha and Ravi book at the same second, and both get a seat. A minute later the database still says that one seat is left. Nobody made a
wrong step, and no machine broke. Who will sit there?

:::why{#why}
- **The problem:** Two transactions work on the same number at the same time. Each is right alone, and together they leave a wrong number.
- **The obvious way:** Run one after the other, always. Then nothing can go wrong.
- **Where it hurts:** One slow report would stop every booking of the day, although most of them are for other trains.
- **The idea:** Stop only those who really meet. Whoever uses an item puts a **lock** on it first. The others wait for this item and for nothing else.
:::

:::terms{#terms}
- **Item:** The thing that is locked: here a number like $A$, later a row, a page or a table.
- **Shared lock, S:** Allows reading. Written lock-S($A$).
- **Exclusive lock, X:** Allows reading and writing. Written lock-X($A$).
- **Unlock:** Gives the lock back.
- **Lock manager:** The part of the database that hands out locks and keeps the list of them, the **lock table**.
- **Granted:** The lock manager says yes. If it does not, the transaction **waits** in a queue.
:::

## Two bookings at once

Both programs do the same: read `seats_left`, take away 1 in their own memory, write the result.

- $T_1$ books for Asha, $T_2$ for Ravi. $S$ is `seats_left` of train 29101 on 15 January.
- Right would be $2 - 1 - 1 = 0$.

Each column is one transaction, and time runs down. Watch what each one knows:

:::machine{#fig-lost spec="dbms-13-lost" depth="quick"}
:::

Both read 2 before anybody wrote. The second write covers the first one. This is called a **lost update**, and the seat that seems free will be sold a third time. With “Rigorous 2PL” $T_2$ has to wait, and it reads 1.

## Which locks go together?

1. **One kind of lock for everything.** Safe. *But* two reports that only read would wait for each other for no reason.
2. **So two kinds.** Readers take S and may be many. A writer takes X and is alone.

Go through the four cases:

:::machine{#fig-matrix spec="dbms-13-matrix" depth="quick"}
:::

Reading beside reading changes nothing. As soon as one of the two writes, somebody could see a value that is not final, or see two different values.

## Locks alone are not enough

A tempting rule: lock an item just before each access and unlock it right after. Nobody can then disturb a single read or write.

- $T_1$ moves Asha’s trip on train 29417 from 20 to 21 January. It gives the old seat back in $A$ and later takes a new one in $B$.
- $T_2$ is a report. It adds up the free seats of both days between the two writes. There are 2, before and after.

:::machine{#fig-early spec="dbms-13-early" depth="quick"}
:::

$T_2$ saw the new $A$ and the old $B$ and reports 3 free seats. Every access was locked, and the sum is wrong all the same. It matters how long a lock is kept. The next lesson is about **when**.

:::intuition{#picture title="Keep this picture" depth="quick"}
S is a glass door with a sign “please look, do not touch”. Many can stand before it. X is a closed door with one person inside.
:::

:::world{#world}
- **SQL:** `SELECT … FOR SHARE` takes a shared lock on rows, `SELECT … FOR UPDATE` an exclusive one. `UPDATE` and `DELETE` take theirs without being asked.
- **Files:** Programs that share a file use the same two kinds. Many may read it, one may write it.
- **Program code:** A read-write lock in Java or C++ is the same idea with threads in place of transactions.
:::

## Granted or waiting?

**Picture it:** you are the lock manager. Requests arrive one by one, and for each item you keep two lists: who holds it, and who waits for it.

For every request you say yes or “wait”. You never look at the values, only at the lists.

- Say yes if the new lock goes with **all** locks that others hold on this item, and nobody waits before it.
- When a lock is given back, look at the front of the queue again.

:::machine{#fig-requests spec="dbms-13-requests" depth="quick"}
:::

:::note{#rule-grant title="Rule: when a lock is granted" depth="quick"}
| Others hold | asks S | asks X |
|---|---|---|
| nothing | yes | yes |
| S (one or many) | **yes** | wait |
| X | wait | wait |

A transaction that waits does nothing else meanwhile: all its later steps wait too. One that holds S may ask for X on the same item, an **upgrade**. It gets it when it is the only holder.
:::

::::example{#ex-grant level="medium" title="Read the lock table" depth="quick"}
$A$ is held by $T_1$ (S) and $T_2$ (S). Then $T_3$ asks for X on $A$, and $T_1$ commits. Does $T_3$ get its lock now?

:::step{why="$T_1$ gives back its S lock."}
held by $T_2$ (S)
:::

:::step{why="S of $T_2$ does not go with X."}
$T_3$ goes on waiting
:::

:::answer
**No.** It needs $T_2$ to finish as well.
:::
::::

Now you are the lock manager:

:::machine{#fig-who spec="dbms-13-who" depth="quick"}
:::

**Spot it:** “which requests are granted”, “lock compatibility matrix”, “which transactions are blocked”.

:::trick{#trick-one-writer title="Look for a writer" depth="quick"}
Two locks on one item go together only if **neither** is X. Without an X, everybody gets in.

- **Works when:** there are only S and X, and the queue is empty.
- **Fails when:** somebody waits already. A new S that goes with the holders still stands behind a waiting X, or the writer might wait forever.
- **Example:** S, S, S on one item: all granted. S, X: the second waits.
:::

::::example{#ex-readers view="row" level="easy" title="Two readers and a writer" adds="a writer waits for all readers" depth="quick"}
$T_1$ and $T_2$ read $A$, then $T_3$ wants to write it. All keep their locks until they commit. After whose commit does $T_3$ go on?

:::step{why="S goes with S."}
$T_1$, $T_2$ hold $A$
:::

:::step{why="X goes with neither."}
$T_3$ waits for both
:::

:::answer
After the **last** of the two commits.
:::

:::machine{#fig-x-readers spec="dbms-13-ex-readers" depth="quick"}
:::
::::

::::example{#ex-queue view="row" level="medium" title="A reader behind a writer" adds="the queue counts, not only the holders" depth="quick"}
$T_1$ holds S on $A$. $T_2$ asks for X and waits. Now $T_3$ asks for S. It would go with $T_1$. Does it get in?

:::step{why="$T_2$ came first and is still waiting."}
$T_3$ goes behind it
:::

:::step{why="If readers could pass, new ones might come for ever."}
$T_2$ would **starve**
:::

:::answer
**No**, not with a fair queue. It reads after $T_2$ has written.
:::

:::machine{#fig-x-queue spec="dbms-13-ex-queue" depth="quick"}
:::
::::

::::example{#ex-stronger view="row" level="gate" title="From S to X" adds="an upgrade waits for the other readers" depth="quick"}
$T_1$ and $T_2$ hold S on $A$. $T_2$ commits, then $T_1$ wants to write $A$. Which lock does it need, and does it wait?

:::step{why="Its S lock allows no writing."}
it asks for X
:::

:::step{why="$T_2$ is gone, so $T_1$ is the only holder."}
the upgrade is granted
:::

:::answer
It turns **S into X** at once. Had $T_2$ still held its S lock, $T_1$ would wait.
:::

:::machine{#fig-x-stronger spec="dbms-13-ex-stronger" depth="quick"}
:::
::::

:::practice{id="nx-dbms-13-01-q01" view="row" title="Who gets a lock?" depth="quick"}
:::
:::practice{id="nx-dbms-13-01-q02" view="row" title="How many are waiting?" depth="quick"}
:::
:::practice{id="nx-dbms-13-01-q03" view="row" title="Every access is locked" depth="quick"}
:::

## How large should a lock be?

**Picture it:** the table of bookings lies in two pages of four rows. One clerk corrects Asha’s booking, another one corrects Kiran’s. Whether they have to wait for each other depends on one
decision: how much does a single lock cover?

:::machine{#fig-grain spec="dbms-13-grain" depth="quick"}
:::

:::note{#rule-grain title="Rule: the size of a lock" depth="quick"}
The object that one lock covers is its **granularity**, from coarse to fine: database, table, page, row.

- **Finer:** more work side by side.
- **Coarser:** fewer locks to keep.
:::

::::example{#ex-cost level="medium" title="Count the locks" depth="quick"}
A table has 1,000 pages with 50 rows each. A report reads all of it. How many locks does it ask for with table, page and row locks?

:::step{why="One table."}
1
:::

:::step{why="One lock for each page."}
1,000
:::

:::step{why="One for each row: $1000 \times 50$."}
50,000
:::

:::answer
**1, 1,000 or 50,000.** For this report the table lock is best; for two clerks the row lock is.
:::
::::

**Spot it:** “highest degree of concurrency”, “locking overhead”, “lock granularity”.

:::trick{#trick-finest title="Finest for many, coarsest for few locks" depth="quick"}
Asked for the most work side by side: take the **smallest** object in the list. Asked for the least overhead: take the **largest**.

- **Works when:** the question compares sizes in general.
- **Fails when:** a transaction reads nearly everything. Then small locks bring no more work side by side and only cost time.
- **Example:** of table, page and row: row for concurrency, table for overhead.
:::

::::example{#ex-same-page view="row" level="easy" title="Two rows of one page" adds="a page lock covers its neighbours too" depth="quick"}
Locks are on pages. $T_1$ changes row 1, $T_2$ wants to change row 2. Both rows are in page 1. Does $T_2$ wait?

:::step{why="One lock covers rows 1 to 4."}
the same lock
:::

:::step{why="X does not go with X."}
$T_2$ waits
:::

:::answer
**Yes**, although the rows are different.
:::

:::machine{#fig-x-same-page spec="dbms-13-ex-same-page" depth="quick"}
:::
::::

::::example{#ex-other-page view="row" level="medium" title="Two rows of two pages" adds="different objects never disturb each other" depth="quick"}
Again locks on pages. $T_1$ changes row 2, $T_2$ row 7. Does $T_2$ wait?

:::step{why="Row 2 is in page 1, row 7 in page 2."}
two locks
:::

:::answer
**No.** With a table lock it would wait.
:::

:::machine{#fig-x-other-page spec="dbms-13-ex-other-page" depth="quick"}
:::
::::

::::example{#ex-chance view="row" level="gate" title="How likely is a meeting?" adds="the size sets the chance to meet" depth="quick"}
A table has 100 pages with 50 rows each. Two transactions change one row each, chosen at random. How likely is it that one waits, with page locks and with row locks?

:::step{why="The second page is the same as the first in 1 of 100 cases."}
$1/100$
:::

:::step{why="With rows it is 1 of $100 \times 50$."}
$1/5000$
:::

:::answer
**1 %** with pages, **0.02 %** with rows. With a table lock it is 100 %.
:::
::::

:::pyq{id="it-2004-it-21" view="row" title="Which level gives the most concurrency?" tests="trick-finest" depth="quick"}
:::

:::practice{id="nx-dbms-13-01-q04" view="row" title="Choose the size" depth="quick"}
:::
:::practice{id="nx-dbms-13-01-q05" view="row" title="True statements about locks" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- S is for reading, X for writing. S goes with S; X goes with nothing.
- A request waits for all holders that do not go with it, and for those who came first.
- Who waits does nothing else. An upgrade from S to X needs to be the only holder.
- A lock around each single access does not make a schedule serializable.
- Fine locks: more side by side. Coarse locks: less to keep.
:::

Next: the rule that says when a lock may be given back.
