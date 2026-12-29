---
id: undo-redo
subject: dbms
chapter: recovery
title: Undo and redo
order: 2
prerequisites: []
pyq_topics: [db/transactions]
est_minutes: 38
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every restart is worked out by rules/log.ts and compared with every disk that the crash can leave by _checks/dbms/ch14_tricks.py and tests/database-recovery.test.js."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch14_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (recovery techniques)."
updated: "2026-12-29"
---

The power is back, and the database starts again. On the disk lie pages and a log. Some pages are too old: they miss work that was promised. Others are too new: they hold
work that nobody finished. What do you write first, and what do you leave alone?

:::why{#why}
- **The problem:** After a crash every page may hold its newest value, an old one, or anything between. The program cannot see which.
- **The obvious way:** Compare each page with the log and repair only what is wrong.
- **Where it hurts:** The page says that 1 seat is left, and two records of the log speak of 1. Which of them has the page seen? The number alone does not say it.
- **The idea:** Do not ask what the page has. Write the right value in any case. For finished transactions that is the new value, for all others the old one.
:::

:::terms{#terms}
- **Redo:** Write the **new** value of a log record again.
- **Undo:** Write the **old** value of a log record back.
- **Undo list, redo list:** The transactions whose changes are taken back, and those whose changes are written again.
- **Idempotent:** Doing it twice gives the same as doing it once. “Set $X$ to 8” is idempotent, “add 3 to $X$” is not.
- **Steal:** A page may go to the disk while its transaction is still working.
- **Force:** At a commit all changed pages go to the disk at once.
:::

## Two bookings, one crash

Two seats of train 29101 were free. Asha booked one and was told “done”. Ravi’s booking was still running when the power failed.

- $S$ is the number of seats left. $P$ is what Asha has paid, $Q$ what Ravi has paid.
- $T_1$ is Asha’s booking. Its commit record is on the disk.
- $T_2$ is Ravi’s. It has changed $S$ and $Q$ and has no commit record.

Follow the restart. Then switch to “No page went out”: the disk begins quite differently.

:::machine{#fig-restart spec="dbms-14-restart" depth="quick"}
:::

The last line is the same in both cases. That is the whole point: the restart does not need to know what had reached the disk.

## From the log to the repairs

1. **Write every new value in the log again.** *Fails:* Ravi’s unfinished work comes back too.
2. **Write again only what is committed.** *Fails:* a page of Ravi’s may have gone out before the crash, and nobody takes it back.
3. **So take back what is not committed as well.** In which order? Say a transaction takes two seats: $S$ goes from 2 to 1, then from 1 to 0. Going **forward**, the last old value written is 1. That is wrong.
4. **Take back from the end.** Then 1 comes first and 2 last, and 2 is what stood there before.
5. **Write again from the front.** The newest committed value has to be the last one written.

:::proof{#why-right of="undo back, then redo forward, gives the committed values" depth="deep"}
Assume that nobody overwrites the value of an unfinished transaction (a strict schedule). Take one item $X$.

**Some committed transaction changed $X$.** The redo runs last and forward, so the last thing written to $X$ is the new value of its last committed change. No later change of $X$ counts.

**None did.** Then the redo never touches $X$. All changes of $X$ in the log are undone, the oldest one last. Its old value is what stood there before the log began.

What the page held at the crash plays no part in either case.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Rewind and play. Rewinding, you give every unfinished change its old value back. Playing forward, you write the finished changes once more. It does not matter where the film
stopped.
:::

:::world{#world}
- **PostgreSQL:** It only plays forward. It never overwrites an old row version, so an unfinished change stays unseen and needs no undo.
- **MySQL with InnoDB:** It has both: a redo log, and undo records with the old values. After a crash it plays forward and then rolls back.
- **An editor’s undo key** goes backwards for the same reason: the last change has to go first.
:::

## Pull the plug yourself

The same two bookings, and now both commit. You choose when the power fails, and when page $S$ goes to the disk. Then the restart replays the log that is left.

- Records that were only in memory are gone. The restart never hears of them.
- After each crash compare the number of seats left with the payments: they fit every time.

:::machine{#fig-crash-lab spec="dbms-14-crash-lab" depth="quick"}
:::

## Undo or redo?

**Picture it:** you get a printed log with a line across it: the crash. For each transaction you want one word, undo or redo, and for each item the value at the end. The pages are
not shown, because they are not needed.

- One look for commit records makes the two lists.
- After that every change in the log has exactly one repair.

Make the lists yourself:

:::machine{#fig-lists spec="dbms-14-lists" depth="quick"}
:::

:::note{#rule-lists title="Rule: the commit record makes the lists" depth="quick"}
| In the log | List | Written | Direction |
|---|---|---|---|
| start and commit | **redo** | new values | forward |
| start, no commit | **undo** | old values | from the end back |

First all undo, then all redo. A transaction with an abort record and nothing more goes into the undo list as well.
:::

::::example{#ex-values level="medium" title="The values after the restart" depth="quick"}
$\langle T_1, X, 5, 8\rangle$, $\langle T_2, Y, 6, 9\rangle$, $\langle T_1, commit\rangle$, $\langle T_2, X, 8, 3\rangle$, crash. Which values do $X$ and $Y$ get?

:::step{why="Only $T_1$ has a commit record."}
Undo $T_2$, redo $T_1$.
:::

:::step{why="Undo from the end back."}
$X$ gets 8, then $Y$ gets 6.
:::

:::step{why="Redo forward."}
$X$ gets 8.
:::

:::answer
$X = 8$, $Y = 6$.
:::
::::

**Spot it:** “which transactions are undone or redone”, “the recovery procedure”, or a numbered log with a crash.

:::trick{#trick-last-commit title="Read the end value straight from the log" depth="quick"}
For one item, look for its **last committed** change and take the new value. If there is none, take the old value of its **first** change.

- **Works when:** you want the values after the restart.
- **Fails when:** you are asked what the recovery **does**. Undo and redo still write every value on the way.
- **Example:** $X$: 5 to 8 by $T_1$ (committed), 8 to 3 by $T_2$ (not). $X$ ends at 8.
:::

:::trick{#trick-strike-losers title="Strike the losers out" depth="quick"}
Cross out every line of a transaction without a commit. What is left, played from the front, is the database after the restart.

- **Works when:** no one has overwritten or read a value of an unfinished transaction.
- **Fails when:** someone has: if $T_2$ read the 8 of an unfinished $T_1$ and committed, striking $T_1$ leaves work built on a value that never was.
- **Example:** start, change, crash: nothing is left, so the first values stay.
:::

::::example{#ex-none view="row" level="easy" title="No commit at all" adds="undo goes from the end back" depth="quick"}
$X$ was 5. The log is $\langle T_1, start\rangle$, $\langle T_1, X, 5, 8\rangle$, $\langle T_1, X, 8, 2\rangle$, crash. What does the restart write?

:::step{why="There is no commit record."}
undo list $T_1$, redo list empty
:::

:::step{why="The last change goes first."}
$X$ gets 8, then 5
:::

:::answer
$X = $ **5**. In the other order it would end at 8, which is wrong.
:::

:::machine{#fig-x-none spec="dbms-14-ex-none" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="medium" title="One item, two writers" adds="an item may be undone and redone in one restart" depth="quick"}
$T_1$ sets $X$ from 5 to 8 and commits. $T_2$ sets it to 3 and then to 4, crash. How often is $X$ written during the restart, and what is it in the end?

:::step{why="Undo $T_2$, from the end back."}
3, then 8
:::

:::step{why="Redo $T_1$."}
8
:::

:::answer
**3 times**, and $X = $ **8**.
:::

:::machine{#fig-x-twice spec="dbms-14-ex-twice" depth="quick"}
:::
::::

::::example{#ex-abort view="row" level="gate" title="Undo first, or redo first?" adds="with a simple log the undo has to come first" depth="quick"}
$T_1$ sets $X$ from 5 to 8 and is aborted, so 5 is written back. The log only says “abort”. Then $T_2$ sets $X$ from 5 to 9 and commits. What does each order give?

:::step{why="$T_1$ has no commit record, so it is undone; $T_2$ is redone."}
undo writes 5, redo writes 9
:::

:::step{why="Undo first."}
5, then 9
:::

:::step{why="Redo first."}
9, then 5: the committed 9 is lost
:::

:::answer
Undo first gives **9**, redo first gives a wrong **5**.
:::

:::machine{#fig-x-abort spec="dbms-14-ex-abort" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-20" view="row" title="Two transactions on a bank account" tests="trick-last-commit" depth="quick"}
:::

:::note{#note-2006 title="Two notes on this question" depth="quick"}
Record 2 prints 1200 as the old value. With a start value of 12000 it should be 12000; the answer does not depend on it. Option D mixes up two things: idempotent means that a repair may be
**repeated**, not that the repairs may be done in any **order**.
:::

:::practice{id="nx-dbms-14-02-q01" view="row" title="The value after undo and redo" depth="quick"}
:::
:::practice{id="nx-dbms-14-02-q02" view="row" title="Which transactions are undone?" depth="quick"}
:::
:::practice{id="nx-dbms-14-02-q03" view="row" title="How many values are written?" depth="quick"}
:::

## What if it crashes again?

**Picture it:** the restart is half done, and the power fails once more. Some pages are repaired, others are not. Nobody wrote down how far the repair had come. Is the database lost
now?

- The log has not changed: a restart only reads it. So the second restart finds the **same lists**.
- It starts from the beginning and writes values that are partly there already. Setting $X$ to 8 when it is 8 changes nothing.

:::machine{#fig-again spec="dbms-14-again" depth="quick"}
:::

:::note{#rule-again title="Rule: a restart may be repeated at any point" depth="quick"}
$$redo(redo(r)) = redo(r) \qquad undo(undo(r)) = undo(r)$$

A record names a **value**, not a difference. So every further restart ends with the same pages, however often the power fails.
:::

::::example{#ex-difference level="medium" title="Why the log holds values" depth="quick"}
A log says “add 540 to $P$” in place of “set $P$ from 0 to 540”. The page already holds 540. What does a redo give?

:::step{why="The redo cannot see that the page has the change."}
$540 + 540 = 1080$
:::

:::step{why="With a value there is nothing to add."}
set $P$ to 540
:::

:::answer
**1080** with the difference, **540** with the value. Only the second may be repeated.
:::
::::

**Spot it:** “crashes again while recovering”, “idempotent”, “the recovery is interrupted”.

:::trick{#trick-what-changed title="Ask what the second crash has changed" depth="quick"}
The lists come from the log. If no checkpoint and no other record was written since, the log is the same, so the lists and all repairs are the same.

- **Works when:** the recovery writes nothing into the log.
- **Fails when:** a checkpoint is taken after the repair. Then the finished work is not repeated.
- **Example:** three repairs were done, then a crash: all of them are done again.
:::

::::example{#ex-at-once view="row" level="easy" title="Stopped before the first repair" adds="a crash before any repair costs nothing" depth="quick"}
$X = 5$ on the disk, $\langle T_1, X, 5, 8\rangle$ and the commit are in the log. The restart is stopped before it writes anything. What does the second one do?

:::step{why="The log is the same."}
redo $T_1$
:::

:::step{why="Redo writes the new value."}
$X = 8$
:::

:::answer
The same as the first would have done: $X = $ **8**.
:::

:::machine{#fig-x-at-once spec="dbms-14-ex-at-once" depth="quick"}
:::
::::

::::example{#ex-all-done view="row" level="medium" title="Stopped after the last repair" adds="finished repairs are repeated too" depth="quick"}
The restart makes both repairs, and the power fails before anything else happens. Are they made again?

:::step{why="The log does not say that they were made."}
same lists
:::

:::step{why="The values are there already."}
they are written once more
:::

:::answer
**Yes, both.** It costs time and changes nothing.
:::

:::machine{#fig-x-all-done spec="dbms-14-ex-all-done" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="gate" title="Counting all writes" adds="a crash can only repeat work, never add new work" depth="quick"}
A restart has 4 undo and 6 redo writes. The first run stops after 7 of them, the second after 3, the third finishes. How many writes were made?

:::step{why="Each run begins from the front."}
7, then 3, then all 10
:::

:::step{why="Add them."}
$7 + 3 + 10 = 20$
:::

:::answer
**20** writes. The third run alone would have been enough.
:::
::::

:::pyq{id="cse-2021-1-cs-13" view="row" title="A crash during the recovery" tests="trick-what-changed" depth="quick"}
:::
:::practice{id="nx-dbms-14-02-q04" view="row" title="Repeating a redo" depth="quick"}
:::
:::practice{id="nx-dbms-14-02-q05" view="row" title="True statements about a second crash" depth="quick"}
:::

## Which policy needs which repair?

**Picture it:** two decisions are made while the database is running. May a page go out **before** its transaction ends? Must it go out **when** it commits? Each “no trouble now” is
paid for at the restart.

- If unfinished work may reach the disk (**steal**), somebody has to take it back: undo.
- If finished work may be missing on the disk (**no-force**), somebody has to write it again: redo.

:::machine{#fig-policy spec="dbms-14-policy" depth="quick"}
:::

:::note{#rule-policy title="Rule: steal needs undo, no-force needs redo" depth="quick"}
| | force | no-force |
|---|---|---|
| **no-steal** | no undo, no redo | redo only |
| **steal** | undo only | undo and redo |

Most systems choose the last box, steal and no-force. Memory is used freely, a commit is one short write, and the log does the rest.
:::

::::example{#ex-which-box level="medium" title="Find the box" depth="quick"}
A system keeps all changes in memory until the commit. At the commit it writes the log, and the pages some time later. Which repairs does it need?

:::step{why="Nothing unfinished reaches the disk."}
no-steal: no undo
:::

:::step{why="A page may still be missing after the commit."}
no-force: redo
:::

:::answer
**Redo only.** Books call this deferred update.
:::
::::

**Spot it:** “deferred update”, “immediate update”, “no-undo/redo”, “the buffer manager may write uncommitted pages”.

:::trick{#trick-two-questions title="Two questions, two answers" depth="quick"}
Can the disk be too **new**? Then undo. Can it be too **old**? Then redo.

- **Works when:** the text says when pages may be written.
- **Fails when:** “immediate update” is read as “always both”. If all pages are written before the commit record, nothing can be too old, and undo is enough.
- **Example:** pages are written only after the commit: never too new, so no undo.
:::

::::example{#ex-late-pages view="row" level="easy" title="Pages after the commit" adds="deferred update needs no undo" depth="quick"}
No page went out before the crash. $T_1$ committed with $X = 8$, $T_2$ was still working on $Y$. Which pages are wrong?

:::step{why="$X$ is still 5 on the disk, and $T_1$ is committed."}
redo $X$
:::

:::step{why="$Y$ is still 6, and $T_2$ is not committed."}
right as it is
:::

:::answer
Only $X$, so **redo** is enough.
:::

:::machine{#fig-x-late-pages spec="dbms-14-ex-late-pages" depth="quick"}
:::
::::

::::example{#ex-early-page view="row" level="medium" title="All pages before the commit" adds="force needs no redo" depth="quick"}
The page of $T_1$ was written before its commit record. The page of $T_2$ was stolen. Crash. Which pages are wrong?

:::step{why="$X = 8$ is there, and $T_1$ is committed."}
right as it is
:::

:::step{why="$Y = 9$ is there, and $T_2$ is not committed."}
undo $Y$
:::

:::answer
Only $Y$, so **undo** is enough.
:::

:::machine{#fig-x-early-page spec="dbms-14-ex-early-page" depth="quick"}
:::
::::

::::example{#ex-no-repair view="row" level="gate" title="Why not the box without repairs?" adds="no-steal with force must write many pages in one step" depth="quick"}
No-steal and force needs neither undo nor redo. A transaction changes 3 pages. At which moments can a crash still do harm?

:::step{why="No page may go out before the commit, all of them at the commit."}
3 writes, one after the other
:::

:::step{why="After the first and after the second, part of the work is on the disk."}
half a transaction
:::

:::answer
Between the writes: **2 moments**. The box works only if several pages can be switched in **one** step. Shadow paging, in the extra chapter on crashes, does that.
:::
::::

:::practice{id="nx-dbms-14-02-q06" view="row" title="Name the repairs" depth="quick"}
:::

## Try your own log

:::machine{#fig-lab spec="dbms-14-lab" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Commit record in the log: redo. No commit record: undo.
- Undo writes old values from the end back. Redo writes new values forward. With this simple log: undo first.
- End value: the last committed new value, or the first old value.
- Repairs set values, so a restart may be repeated at any point.
- Steal needs undo, no-force needs redo.
:::

Next: how a checkpoint saves the restart from reading the whole log.
