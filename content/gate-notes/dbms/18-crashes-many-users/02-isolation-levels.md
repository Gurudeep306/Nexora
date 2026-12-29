---
id: isolation-levels
subject: dbms
chapter: crashes-many-users
title: Isolation levels, phantoms and index locks
order: 2
prerequisites: []
pyq_topics: []
est_minutes: 40
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is worked out by rules/versions.ts and compared with a second program, _checks/dbms/_lib_versions.py, in tests/database-concurrency.test.js."
  - "What PostgreSQL does was run on PostgreSQL 16 by _checks/dbms/_pg13.py; its documentation, Transaction Isolation (https://www.postgresql.org/docs/current/transaction-iso.html)."
  - "H. Berenson et al., A Critique of ANSI SQL Isolation Levels, SIGMOD 1995 (https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/)."
  - "MySQL Reference Manual, InnoDB Locking (https://dev.mysql.com/doc/refman/8.4/en/innodb-locking.html)."
updated: "2026-12-29"
---

**Extra: GATE does not ask this.** It is what you choose in every real program, and interviewers like to ask it.

A board in the station hall shows how many seats are free. Must it be exact to the second? No. The payment for a seat must be exact. Both read the same row. Should both pay the same price for it?

:::why{#why}
- **The problem:** Full isolation costs waiting or restarts. Many transactions do not need it.
- **The obvious way:** Switch the protection off for the unimportant ones.
- **Where it hurts:** Off is too rough. Then they may read values that were never committed.
- **The idea:** Name the things that can go wrong, and let each transaction choose how many of them it accepts. SQL has four such **levels**.
:::

:::terms{#terms}
- **Dirty read:** Reading a value that is not committed. If its writer is rolled back, the value never existed.
- **Non-repeatable read:** Reading the same row twice and getting two values, because somebody committed a change in between.
- **Phantom:** Asking the same question twice and getting **another set of rows**.
- **Isolation level:** How much of this a transaction accepts.
- **Range:** All rows that fit a condition, also those that do not exist yet.
:::

## Three things that go wrong

$S$ is `seats_left` of train 29101 on 15 January, and it is 2. In the figure $T_1$ writes 1 and is then rolled back, but $T_2$ has read the 1.

- Look at the column of $T_2$: it knows a number that the database never had.
- Then raise the level by one and run it again. $T_2$ has to wait, and reads 2.

:::machine{#fig-read-dirty spec="dbms-13-read-dirty" depth="quick"}
:::

## A level is a rule for read locks

Write locks are always kept to the commit. Only the locks for **reading** differ:

| Level | A read takes | So this can still happen |
|---|---|---|
| Read uncommitted | no lock | all three |
| Read committed | a lock for the moment of the read | non-repeatable read, phantom |
| Repeatable read | a lock on each row, kept to the commit | phantom |
| Serializable | a lock on the whole range, kept to the commit | nothing |

Each line keeps a little more, so each line stops one thing more. In the next figure, switch to repeatable read and see who has to wait:

:::machine{#fig-read-twice spec="dbms-13-read-twice" depth="quick"}
:::

You set the level at the beginning of a transaction:

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT seats_left
FROM run WHERE train_no = 29101 AND day = '2027-01-15';
COMMIT;
```

:::intuition{#picture title="Keep this picture" depth="quick"}
Reading a notice board. **Uncommitted:** you read while somebody is still writing. **Committed:** you wait until the hand is gone. **Repeatable:** you hold your hand over the lines that you
have read. **Serializable:** you also keep the empty space between them covered.
:::

:::world{#world}
- **PostgreSQL, Oracle and SQL Server** start with read committed. **MySQL’s InnoDB** starts with repeatable read.
- **PostgreSQL has no dirty reads at all.** If you ask for read uncommitted, you get read committed.
- **Banks and booking systems** often keep read committed and lock the few rows that matter with `SELECT … FOR UPDATE`.
:::

## Which anomaly is still possible?

**Picture it:** a question shows a short schedule and asks for the lowest level that is enough. You do not need the whole table for it. Look at what the second transaction did between two steps of the
first one, and name the trouble.

:::machine{#fig-level spec="dbms-13-level" depth="quick"}
:::

:::note{#rule-levels title="Rule: the levels of SQL" depth="quick"}
| Level | Dirty read | Non-repeatable read | Phantom |
|---|---|---|---|
| Read uncommitted | possible | possible | possible |
| Read committed | **no** | possible | possible |
| Repeatable read | **no** | **no** | possible |
| Serializable | **no** | **no** | **no** |

This is the least that the standard asks for. A system may give more.
:::

::::example{#ex-name-it level="medium" title="Name it first" depth="quick"}
$T_1$ reads the fare 500. $T_2$ sets it to 550 and commits. $T_1$ reads the fare again. Which level is enough to stop this?

:::step{why="The value was committed."}
not a dirty read
:::

:::step{why="One row, two values."}
a non-repeatable read
:::

:::step{why="First level without it."}
repeatable read
:::

:::answer
**Repeatable read.**
:::
::::

**Spot it:** “isolation level”, “lowest level that prevents”, “read committed allows”, “dirty read, phantom”.

:::trick{#trick-three-questions title="Committed? Same row? New row?" depth="quick"}
Ask in this order. Was the value not committed: **dirty read**. Committed, and the same row changed: **non-repeatable**. A row came or went: **phantom**. The level that stops it is one, two or three
steps above the lowest.

- **Works when:** the question uses the levels of the SQL standard.
- **Fails when:** it asks about one real system. PostgreSQL shows no phantom at repeatable read.
- **Example:** a deleted row is missing in the second answer: phantom.
:::

::::example{#ex-short-lock view="row" level="easy" title="The reader waits a moment" adds="read committed waits for the writer only" depth="quick"}
$T_1$ has written $A$ and is still running. $T_2$ wants to read $A$ at the level read committed. What happens?

:::step{why="$T_1$ holds an X lock to its commit."}
the read has to wait
:::

:::step{why="After the commit $T_2$ reads and lets go at once."}
no dirty value
:::

:::answer
It **waits**, and then reads a committed value. With versions it would not wait: it would read the old one.
:::

:::machine{#fig-x-short-lock spec="dbms-13-ex-short-lock" depth="quick"}
:::
::::

::::example{#ex-update-lost view="row" level="medium" title="Read, then write" adds="none of the three names, and still wrong" depth="quick"}
Both read 12 free seats. $T_1$ sells 2 and writes 10, $T_2$ sells 3 and writes 9. What is left with short read locks? What happens with long ones?

:::step{why="Short: both have let go of $A$ before they write."}
9, and the 2 seats of $T_1$ are forgotten
:::

:::step{why="Long: each one holds S and wants X."}
a deadlock, and one starts again
:::

:::answer
Read committed ends with **9**: a **lost update**. Repeatable read ends with **7**.
:::

:::machine{#fig-x-update-lost spec="dbms-13-ex-update-lost" depth="quick"}
:::
::::

::::example{#ex-in-one-step view="row" level="gate" title="The same in one statement" adds="let the database do the reading" depth="quick"}
Two seats are left. Both send `UPDATE run SET seats_left = seats_left - 1` for the same train and day to PostgreSQL at read committed. Is an update lost now?

:::step{why="$T_2$ waits for the row lock of $T_1$."}
waits
:::

:::step{why="After the commit it reads the row again: 1."}
$1 - 1 = 0$
:::

:::answer
**No**: 0 seats are left, as it should be. The danger is the pause between reading in the program and writing.
:::
::::

:::practice{id="nx-dbms-18-02-q01" view="row" title="The lowest level that is enough" depth="quick"}
:::
:::practice{id="nx-dbms-18-02-q02" view="row" title="How many troubles can happen?" depth="quick"}
:::
:::practice{id="nx-dbms-18-02-q03" view="row" title="True statements about the levels" depth="quick"}
:::

## Phantoms

**Picture it:** $T_1$ lists the booked berths from 12 to 20 and finds 14 and 18. It locks both rows. Now $T_2$ books berth 16. No lock stops it: the row did not exist, so nobody could lock it.
$T_1$ asks again and finds three.

:::machine{#fig-gap spec="dbms-13-gap" depth="quick"}
:::

:::note{#rule-gaps title="Rule: lock the gaps too" depth="quick"}
In an index the keys stand in order. For a range, lock

- every key that was found **and the gap in front of it**, and
- the gap up to the **next key after the range**.

This is **next-key locking**. A new key has to go into one of these gaps, and there it waits.
:::

::::example{#ex-which-gaps level="medium" title="Which gaps are locked?" depth="quick"}
The index has 10, 14, 18, 26. $T_1$ reads the range 12 to 20 with next-key locks. Which new keys have to wait?

:::step{why="Found: 14 and 18. The gaps in front of them."}
(10, 14) and (14, 18)
:::

:::step{why="The next key after the range is 26."}
(18, 26)
:::

:::answer
Every new key **between 10 and 26**.
:::
::::

:::machine{#fig-read-range spec="dbms-13-read-range" depth="quick"}
:::

**Spot it:** “phantom”, “range query”, “a row is inserted by another transaction”, “next-key lock”, “index locking”.

:::trick{#trick-neighbours title="From neighbour to neighbour" depth="quick"}
Go from the ends of the range outwards to the next keys that exist. Everything between these two is closed for new rows.

- **Works when:** the range is read with an index and next-key locks.
- **Fails when:** there is no index on this column. Then the whole table has to be locked.
- **Example:** keys 10, 14, 18, 26 and range 12 to 20: from 10 to 26.
:::

::::example{#ex-outside view="row" level="easy" title="Outside the range, and still blocked" adds="a gap is locked as a whole" depth="quick"}
Same index, same range 12 to 20. $T_2$ wants to insert 23. Must it wait?

:::step{why="23 is not in the range."}
it would be no phantom
:::

:::step{why="But it lies in the gap (18, 26)."}
locked
:::

:::answer
**Yes**, it waits, although it would do no harm. That is the price of this simple lock.
:::

:::machine{#fig-x-outside spec="dbms-13-ex-outside" depth="quick"}
:::
::::

::::example{#ex-empty view="row" level="medium" title="Nothing found, a gap locked" adds="an empty answer needs a lock too" depth="quick"}
$T_1$ asks for 19 to 24 and finds nothing. $T_2$ wants to insert 22. What does next-key locking do?

:::step{why="No row in the range."}
no row to lock
:::

:::step{why="The next key is 26."}
the gap (18, 26) is locked
:::

:::answer
$T_2$ **waits**. “Still free” stays true until $T_1$ commits.
:::

:::machine{#fig-x-empty spec="dbms-13-ex-empty" depth="quick"}
:::
::::

::::example{#ex-snapshot-phantom view="row" level="gate" title="Phantom with a snapshot" adds="a snapshot has no phantoms, but it is not serializable" depth="quick"}
PostgreSQL at repeatable read: $T_1$ counts the berths from 12 to 20, $T_2$ inserts 16 and commits, $T_1$ counts again. What does it get? Is this level serializable?

:::step{why="Repeatable read is a snapshot here."}
2 both times, no phantom
:::

:::step{why="Write skew is still possible."}
not serializable
:::

:::answer
**2** and again **2**. All three troubles are gone, and still the level is **not serializable**.
:::
::::

:::practice{id="nx-dbms-18-02-q04" view="row" title="Which keys are blocked?" depth="quick"}
:::
:::practice{id="nx-dbms-18-02-q05" view="row" title="Dirty read, changed row or phantom?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Dirty read: not committed. Non-repeatable read: same row, new value. Phantom: another set of rows.
- Read uncommitted allows all three, read committed two, repeatable read one, serializable none.
- With locks: no read lock, a short one, a long one, one for the range.
- The lost update is none of the three. Read locks kept to the commit stop it.
- Next-key locks close the gaps from neighbour to neighbour.
- Real systems differ: PostgreSQL has no dirty read at all, and no phantom at repeatable read.
:::

**Read the originals:** [PostgreSQL, Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html); [Berenson and others, A Critique of ANSI SQL Isolation Levels, 1995](https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/); [MySQL, InnoDB Locking](https://dev.mysql.com/doc/refman/8.4/en/innodb-locking.html).

Next: how a lock on one row is noticed by somebody who wants the whole table.
