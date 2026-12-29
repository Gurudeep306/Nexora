---
id: mvcc
subject: dbms
chapter: crashes-many-users
title: "Many versions: MVCC and snapshot isolation"
order: 1
prerequisites: []
pyq_topics: []
est_minutes: 42
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is worked out by rules/versions.ts and compared with a second program, _checks/dbms/_lib_versions.py, in tests/database-concurrency.test.js."
  - "The statements about PostgreSQL were run on PostgreSQL 16 by _checks/dbms/_pg13.py; its documentation, chapter Concurrency Control (https://www.postgresql.org/docs/current/mvcc.html)."
  - "Snapshot isolation and write skew after H. Berenson et al., A Critique of ANSI SQL Isolation Levels, SIGMOD 1995 (https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/)."
  - "Validation after H. T. Kung and J. T. Robinson, On Optimistic Methods for Concurrency Control, ACM TODS 1981."
updated: "2026-12-29"
---

**Extra: GATE does not ask this.** It is how PostgreSQL, Oracle and MySQL let readers and writers work side by side.

At midnight the railway adds up all bookings of the day. The report reads millions of rows and runs for ten minutes. With read locks nobody could book a seat in this time. Yet bookings go on, and the
report is still right. How?

:::why{#why}
- **The problem:** With locks, a reader blocks the writers and a writer blocks the readers. One long report stops a busy system.
- **The obvious way:** Let the report read without locks.
- **Where it hurts:** Then it adds up some rows before a booking and others after it. The total belongs to no moment at all.
- **The idea:** Do not write over a value. Put the new one **beside** it. A reader goes on seeing the old values, all from the same moment.
:::

:::terms{#terms}
- **Version:** One value of an item, with the time from which it holds and the time at which the next one replaced it.
- **MVCC:** Multiversion concurrency control. The database keeps several versions of each item.
- **Snapshot:** All versions that were committed at one moment.
- **Snapshot isolation, SI:** Each transaction reads from the snapshot of its own start.
- **Write skew:** Two transactions read the same data, change **different** items, and together break a rule.
:::

## A reader keeps its own moment

$S$ is `seats_left` of train 29101 on 15 January, and it is 2. $T_1$ is the long report. $T_2$ books a seat for Asha while it runs.

- $T_2$ does not wait for the reader. It adds the version 1.
- $T_3$ begins after that commit and sees 1.
- $T_1$ began before it and sees 2, also the second time.

:::machine{#fig-versions spec="dbms-13-versions" depth="quick"}
:::

**Readers do not block writers, and writers do not block readers.** That is the whole gain.

## What the database stores

Each version of a row carries two numbers:

1. The number of the transaction that **made** it. PostgreSQL calls it `xmin`.
2. The number of the transaction that **ended** it, or 0. This is `xmax`.

You can look at both. While an older snapshot is open, another session has changed 2 to 1:

```sql
SELECT xmin, xmax, seats_left
FROM run WHERE train_no = 29101 AND day = '2027-01-15';
```

| Asked by | `xmin` | `xmax` | `seats_left` |
|---|---|---|---|
| the old snapshot | 740 | 741 | 2 |
| everybody else | 741 | 0 | 1 |

The numbers will be others on your machine. What stays: the `xmax` of the old version is the `xmin` of the new one.

- **The price:** old versions take room. When no snapshot needs them any more they are removed. PostgreSQL calls this **vacuum**.
- **A snapshot left open for hours** keeps them all alive, and the table grows.

:::intuition{#picture title="Keep this picture" depth="quick"}
A printed timetable. The railway may print a new one at any time, but nobody takes the old one out of your hand. You plan your whole trip with one edition.
:::

:::world{#world}
- **PostgreSQL** keeps old versions in the table itself.
- **Oracle and MySQL’s InnoDB** change the row in place and rebuild the old version from undo records when somebody needs it.
- **A backup of a running database** is one long snapshot: all tables as they were at one moment.
:::

## Which version is read?

**Picture it:** draw the versions of one item as bars on a time line. Each bar begins at a commit. A transaction puts an upright line where it began, and reads the bar under that line.

Writing needs one more rule: two that began together may both want to change the same item.

:::machine{#fig-wins spec="dbms-13-wins" depth="quick"}
:::

:::note{#rule-snapshot title="Rule: snapshot isolation" depth="quick"}
1. **Read:** your own write if you have one. Otherwise the last version **committed before you began**.
2. **Commit:** if an item that you wrote has a version committed after you began, you are rolled back. **The first to commit wins.**
:::

::::example{#ex-by-hand level="medium" title="Follow the start, not the clock" depth="quick"}
$w_1(A)$: 10, $r_2(A)$, $c_1$, $r_2(A)$, $r_3(A)$. At the start $A = 12$. What do the three reads see?

:::step{why="$T_2$ begins at its first read. $T_1$ has not committed yet."}
$r_2$ sees 12
:::

:::step{why="The snapshot of $T_2$ does not move."}
the second $r_2$ sees 12
:::

:::step{why="$T_3$ begins after $c_1$."}
$r_3$ sees 10
:::

:::answer
**12, 12, 10**.
:::
::::

:::machine{#fig-seen spec="dbms-13-seen" depth="quick"}
:::

**Spot it:** “multiversion”, “snapshot”, “readers never block writers”, “first committer wins”.

:::trick{#trick-start-line title="Draw one line at the start" depth="quick"}
Mark where the reader began. Only commits **above** this line count, and of those the last one.

- **Works when:** the question says snapshot isolation.
- **Fails when:** the reader has written the item itself, or the level is read committed. There each statement takes a new snapshot.
- **Example:** $r_2(B)\ w_1(A)\ c_1\ r_2(A)$: $T_2$ gets the old $A$.
:::

::::example{#ex-between view="row" level="easy" title="Written, but not committed" adds="the commit counts, not the write" depth="quick"}
$T_1$ writes 10 over 12. $T_2$ begins and reads, then $T_1$ commits, then $T_3$ begins and reads. What do they see?

:::step{why="At the start of $T_2$ the write exists, but is not committed."}
12
:::

:::step{why="$T_3$ begins after the commit."}
10
:::

:::answer
$T_2$ sees **12**, $T_3$ sees **10**.
:::

:::machine{#fig-x-between spec="dbms-13-ex-between" depth="quick"}
:::
::::

::::example{#ex-own view="row" level="medium" title="Its own write" adds="own writes come before the snapshot" depth="quick"}
$T_1$ writes $A = 10$ and reads $A$ again before it commits. $T_2$ begins now and reads $A$. What do both see?

:::step{why="$T_1$ looks at its own writes first."}
10
:::

:::step{why="$T_2$ sees what is committed."}
12
:::

:::answer
$T_1$ sees **10**, $T_2$ sees **12**, at the same moment.
:::

:::machine{#fig-x-own spec="dbms-13-ex-own" depth="quick"}
:::
::::

::::example{#ex-no-loss view="row" level="gate" title="Can a booking get lost?" adds="first committer wins stops the lost update" depth="quick"}
$T_1$ and $T_2$ both read 12 free seats. $T_1$ sells 2 and writes 10, $T_2$ sells 3 and writes 9. $T_1$ commits first. What is $A$ in the end, when $T_2$ is started again after its rollback?

:::step{why="$T_2$ wants to commit, but $A$ has a newer version."}
$T_2$ is rolled back
:::

:::step{why="Started again, it reads 10 and sells 3."}
$10 - 3 = 7$
:::

:::answer
$A = 7$. No booking is lost.
:::
::::

:::practice{id="nx-dbms-18-01-q01" view="row" title="What do the reads see?" depth="quick"}
:::
:::practice{id="nx-dbms-18-01-q02" view="row" title="How many may commit?" depth="quick"}
:::

## Write skew

**Picture it:** a station has two ticket counters, and at least one must stay open. Both clerks want to close early. Each one looks at the other counter, sees that it is open, and closes their own.
Each of them was careful.

:::machine{#fig-skew spec="dbms-13-skew" depth="quick"}
:::

:::note{#rule-skew title="Rule: when snapshot isolation is not serializable" depth="quick"}
**Write skew** needs all three:

- both transactions overlap,
- each one **reads** an item that the other one **writes**,
- they write **different** items.

No item is written twice, so “first to commit wins” finds nothing. The precedence graph has the circle $T_1 \to T_2 \to T_1$.
:::

::::example{#ex-why-circle level="medium" title="Find the circle" depth="quick"}
$r_1(A)\ r_2(M)\ w_1(M)\ w_2(A)$, both with a snapshot from the start. Which serial order fits?

:::step{why="$T_1$ read the old $A$, so it comes before the write of $T_2$."}
$T_1$ before $T_2$
:::

:::step{why="$T_2$ read the old $M$, so it comes before the write of $T_1$."}
$T_2$ before $T_1$
:::

:::answer
**None.** Both orders are needed at once.
:::
::::

**Spot it:** “snapshot isolation is not serializable”, a rule over **two** rows, “at least one must stay”.

:::trick{#trick-crossed title="Reads crossed, writes apart" depth="quick"}
Write under each transaction what it reads and what it writes. Do the reads of each meet the writes of the other, and do the writes not meet? That is write skew.

- **Works when:** two transactions run under snapshot isolation at the same time.
- **Fails when:** both also write one common row. Then one of them is stopped.
- **Example:** $T_1$ reads $A$, writes $M$; $T_2$ reads $M$, writes $A$.
:::

::::example{#ex-one-by-one view="row" level="easy" title="The second one begins later" adds="skew needs an overlap" depth="quick"}
$T_1$ looks at counter 2, closes counter 1 and commits. Now $T_2$ begins and looks at counter 1. Does it close counter 2?

:::step{why="The snapshot of $T_2$ is taken after the commit."}
counter 1 is closed
:::

:::answer
**No.** Counter 2 stays open.
:::

:::machine{#fig-x-one-by-one spec="dbms-13-ex-one-by-one" depth="quick"}
:::
::::

::::example{#ex-touch view="row" level="medium" title="Both write the same row" adds="one common write is enough to stop it" depth="quick"}
$T_1$ closes counter 1, and writes the row of counter 2 once more with its old value 1. $T_2$ closes counter 2. Is the rule still broken?

:::step{why="Now both write the row of counter 2."}
$T_1$ commits first
:::

:::step{why="$T_2$ finds a newer version of this row."}
rolled back
:::

:::answer
**No.** This is why people lock or touch the rows that a rule depends on. In SQL: `SELECT … FOR UPDATE`.
:::

:::machine{#fig-x-touch spec="dbms-13-ex-touch" depth="quick"}
:::
::::

::::example{#ex-which-pair view="row" level="gate" title="Skew or not?" adds="compare reads and writes crosswise" depth="quick"}
All run at the same time under snapshot isolation. $T_1$ reads $A, B$ and writes $A$. $T_2$ reads $A, B$ and writes $B$. $T_3$ reads $C$ and writes $B$. Which pairs can give write skew?

:::step{why="$T_1, T_2$: each one reads what the other writes, and they write different items."}
yes
:::

:::step{why="$T_1, T_3$: $T_3$ reads nothing that $T_1$ writes."}
no circle
:::

:::step{why="$T_2, T_3$: both write $B$."}
one is rolled back
:::

:::answer
Only $T_1$ and $T_2$.
:::
::::

:::practice{id="nx-dbms-18-01-q03" view="row" title="Which pair gives write skew?" depth="quick"}
:::
:::practice{id="nx-dbms-18-01-q04" view="row" title="True statements about snapshots" depth="quick"}
:::

## Work first, check at the end

**Picture it:** there is another way without read locks. Each transaction works on private copies and notes what it has read. Before it writes for real, it is checked against those that passed before.

Has one of them changed something that it had read? Then its work was built on old values.

:::machine{#fig-check spec="dbms-13-check" depth="quick"}
:::

:::note{#rule-validate title="Rule: validation of T" depth="quick"}
Compare $T$ with every $U$ that passed before it. $T$ passes if for each of them **one** of these holds:

- $U$ had **finished writing before $T$ began**, or
- $U$ has finished writing before $T$ is checked, **and** $U$ wrote nothing that $T$ read.

This is **optimistic** concurrency control: read phase, validation, write phase. The serial order is the order of the checks.
:::

::::example{#ex-sets level="medium" title="Lay the sets over each other" depth="quick"}
$U$ overlaps $T$ and wrote $\{A, C\}$. $T$ read $\{B, C\}$ and wrote $\{A\}$. Does $T$ pass?

:::step{why="Written by $U$ and read by $T$."}
$\{A, C\} \cap \{B, C\} = \{C\}$
:::

:::answer
**No.** $T$ may have read the old $C$.
:::
::::

:::machine{#fig-passes spec="dbms-13-passes" depth="quick"}
:::

**Spot it:** “read phase, validation phase, write phase”, “optimistic”, “read set, write set”.

:::trick{#trick-writes-reads title="Their writes, my reads" depth="quick"}
Only one overlap counts: **what the earlier one wrote** with **what I read**. My own write set can be ignored.

- **Works when:** the earlier one has finished its writes before my check.
- **Fails when:** it is still writing at my check. Then two write phases can mix.
- **Example:** both wrote $C$, nobody read it: both pass.
:::

::::example{#ex-before view="row" level="easy" title="One after the other" adds="no overlap, no check of the sets" depth="quick"}
$T_1$ ends at time 4. $T_2$ begins at 4, reads $A$ and writes $A$, which $T_1$ also wrote. Does it pass?

:::step{why="$T_1$ had finished before $T_2$ began."}
$T_2$ saw its values
:::

:::answer
**Yes**, whatever the sets are.
:::

:::machine{#fig-x-before spec="dbms-13-ex-before" depth="quick"}
:::
::::

::::example{#ex-writes-only view="row" level="medium" title="Both write the same item" adds="write against write is harmless here" depth="quick"}
They overlap. $T_1$ reads $A$ and writes $C$, $T_2$ reads $B$ and writes $C$. The write phases do not overlap. Do both pass?

:::step{why="Written by $T_1$ and read by $T_2$."}
$\{C\} \cap \{B\} = \varnothing$
:::

:::answer
**Yes.** $C$ keeps the value of $T_2$, as in $T_1, T_2$.
:::

:::machine{#fig-x-writes-only spec="dbms-13-ex-writes-only" depth="quick"}
:::
::::

::::example{#ex-failed-one view="row" level="gate" title="A failed one does not count" adds="compare only with those that passed" depth="quick"}
All overlap. $T_1$ reads and writes $A$. $T_2$ reads $A$, writes $B$. $T_3$ reads $B$, writes $C$. They are checked in this order. Who passes?

:::step{why="$T_1$ is the first."}
passes
:::

:::step{why="$T_1$ wrote $A$, and $T_2$ read it."}
$T_2$ fails and writes nothing
:::

:::step{why="$T_3$ is compared with $T_1$ only: $A$ against $B$."}
passes
:::

:::answer
$T_1$ and $T_3$. The $B$ of $T_2$ was never written.
:::

:::machine{#fig-x-failed-one spec="dbms-13-ex-failed-one" depth="quick"}
:::
::::

:::practice{id="nx-dbms-18-01-q05" view="row" title="Who passes validation?" depth="quick"}
:::
:::practice{id="nx-dbms-18-01-q06" view="row" title="The price of being optimistic" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A write adds a version. Readers and writers do not block each other.
- Snapshot isolation: read what was committed before your start; of two writers of one item the first to commit wins.
- That stops dirty reads, unrepeatable reads and lost updates.
- Write skew stays possible: reads crossed, writes apart. So SI is not serializable.
- Validation: what others wrote must not meet what I read.
- Optimistic methods are good when conflicts are rare. With many conflicts the work is thrown away.
:::

**Read the originals:** [PostgreSQL, Concurrency Control](https://www.postgresql.org/docs/current/mvcc.html); [Berenson and others, A Critique of ANSI SQL Isolation Levels, 1995](https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/); [Kung and Robinson, On Optimistic Methods for Concurrency Control, 1981](https://www.eecs.harvard.edu/~htk/publication/1981-tods-kung-robinson.pdf).

Next: SQL lets you choose how much of all this you want, with four levels.
