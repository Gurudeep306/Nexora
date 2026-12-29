---
id: timestamp-ordering
subject: dbms
chapter: concurrency-control
title: Timestamp ordering and Thomas’ rule
order: 4
prerequisites: []
pyq_topics: [db/transactions]
est_minutes: 36
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is worked out by rules/stamps.ts and compared with a program that keeps no stamps and looks at every pair in conflict, _checks/dbms/_lib_stamps.py, in tests/database-concurrency.test.js."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch13_tricks.py."
  - "Thomas’ rule checked against R. H. Thomas, A Majority Consensus Approach to Concurrency Control for Multiple Copy Databases, ACM TODS 1979; the definitions against Silberschatz, Korth and Sudarshan, Database System Concepts (timestamp-based protocols)."
updated: "2026-12-26"
---

A train has 40 free seats. Somebody opens the booking page at 10:00 and goes to make tea. At 10:01 somebody else books two seats. At 10:20 the first one comes back and presses the button. Must the
second one have waited 20 minutes? With locks: yes.

:::why{#why}
- **The problem:** With locks, a slow transaction makes the fast ones wait. And waiting can end in a deadlock.
- **The obvious way:** Do not wait. Let everybody read and write at once.
- **Where it hurts:** Then the conflicts can run in a circle, and an update is lost.
- **The idea:** Fix the order **before** anything happens. Each transaction gets a number when it begins. Whoever comes too late for this order is sent back. Nobody waits.
:::

:::terms{#terms}
- **Timestamp TS($T$):** The number that $T$ gets at its start. Smaller means older.
- **R-timestamp($X$):** The largest timestamp of all that have read $X$.
- **W-timestamp($X$):** The largest timestamp of all that have written $X$.
- **Too late:** A younger one has already done something with $X$ that does not fit any more.
- **Timestamp ordering, TO:** The rule that lets a step through only if it is not too late.
:::

## The order is fixed first

The result has to be the one of $T_1$, then $T_2$, then $T_3$. In between, all three work at the same time.

- $A$ is the number of free seats, $B$ the length of the waiting list.
- For each item the database keeps two numbers: who was the youngest reader, who the youngest writer.

Follow the two numbers. One step comes too late:

:::machine{#fig-stamps spec="dbms-13-stamps" depth="quick"}
:::

$T_2$ has read $B$, and in the order it comes after $T_1$. So it should have seen the write of $T_1$. That can no longer be repaired, and $T_1$ starts again.

## Why two numbers are enough

1. **Remember every step of everybody** and compare. Right, *but* the list grows for ever.
2. **Remember only the last reader and writer.** *Fails:* the last one need not be the youngest. After readers 9 and 4, a write by 7 has to be refused because of 9.
3. **So remember the largest number** of each kind. If a step is not too late for the youngest, it is not too late for anybody.

:::proof{#why-to of="timestamp ordering gives conflict serializable schedules without deadlock" depth="deep"}
Take two steps in conflict that both got through, first one of $T_i$, then one of $T_j$. If $T_j$ were older, its step would have met a larger timestamp on this item and been refused.
So $T_i$ is older.

Every arrow of the precedence graph goes from a smaller timestamp to a larger one. Such arrows cannot run in a circle.

Nobody ever waits, so there is no circle of waiting either.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A counter with numbered tickets. Everybody may come when they like, but ticket 7 cannot be served any more once ticket 9 has changed the page that 7 wanted to read. Number 7 takes a new
ticket.
:::

:::world{#world}
- **CockroachDB** gives every transaction a timestamp and keeps, for each range of keys, the latest time at which it was read. A write that comes below it is moved to a later time.
- **Spreadsheets edited by several people** often use “last write wins”: of two values for one cell, the one with the larger time stays. That is Thomas’ rule for single writes.
- **A library** that sends you back to the end of the queue because your number has been passed.
:::

## Accepted, ignored or rolled back?

**Picture it:** two people change a fare. $T_1$ is older and has read 500. $T_2$, the younger one, has already set 550. Now $T_1$ wants to set 520. In the right order its 520 would have
stood there only for a moment.

:::machine{#fig-thomas spec="dbms-13-thomas" depth="quick"}
:::

- **Basic TO** sends $T_1$ back.
- **Thomas’ write rule** leaves the write out and lets $T_1$ go on.

:::note{#rule-stamps title="Rule: timestamp ordering" depth="quick"}
| $T$ wants to | Too late if | Then |
|---|---|---|
| read $X$ | TS($T$) < W-timestamp($X$) | roll back |
| write $X$ | TS($T$) < R-timestamp($X$) | roll back |
| write $X$ | TS($T$) < W-timestamp($X$) | roll back; **Thomas: leave the write out** |

Otherwise do the step and raise the number of the item. A transaction that was rolled back starts again with a **new**, larger timestamp.
:::

::::example{#ex-by-hand level="medium" title="Four steps by hand" depth="quick"}
$r_1(A)$, $r_3(A)$, $w_2(A)$, $w_4(A)$, and the number is the timestamp. At the start both numbers of $A$ are 0.

:::step{why="$r_1$, then $r_3$: no younger writer."}
R becomes 1, then 3
:::

:::step{why="$w_2$: 2 is smaller than R = 3."}
$T_2$ is rolled back
:::

:::step{why="$w_4$: 4 is not smaller than 3 or 0."}
W becomes 4
:::

:::answer
Only $T_2$ is rolled back. Thomas’ rule does not help: it is about a late **write after a write**.
:::
::::

:::machine{#fig-late spec="dbms-13-late" depth="quick"}
:::

**Spot it:** “timestamp ordering protocol”, “R-timestamp, W-timestamp”, “Thomas write rule”, “which operation is rejected”.

:::trick{#trick-two-largest title="Look only at the larger numbers" depth="quick"}
For a **read**, look for an earlier **write** by a larger number. For a **write**, look for any earlier step by a larger number. Found one: too late.

- **Works when:** you see the schedule and no numbers for the items.
- **Fails when:** the earlier step belongs to a write that was itself refused or left out. It never happened.
- **Example:** $r_2(A)\ w_1(A)$: late. $r_2(A)\ r_1(A)$: fine.
:::

::::example{#ex-read-late view="row" level="easy" title="A read that comes too late" adds="a late read cannot be saved by any rule" depth="quick"}
$T_2$ has written $A$: 39 seats. Now the older $T_1$ wants to read $A$. What happens under basic TO and with Thomas’ rule?

:::step{why="W-timestamp is 2, and $1 < 2$."}
too late
:::

:::step{why="Thomas’ rule is about writes only."}
no difference
:::

:::answer
$T_1$ is **rolled back** under both. It should have seen 40, and this value is gone.
:::

:::machine{#fig-x-read-late spec="dbms-13-ex-read-late" depth="quick"}
:::
::::

::::example{#ex-other-stamps view="row" level="medium" title="The number is not the stamp" adds="the stamp counts, not the name" depth="quick"}
TS($T_1$) = 30, TS($T_2$) = 20, TS($T_3$) = 10. The schedule is $r_1(A)$, $w_2(A)$, $r_3(A)$. Who is rolled back?

:::step{why="$r_1$: R becomes 30."}
done
:::

:::step{why="$w_2$: $20 < 30$."}
$T_2$ is rolled back
:::

:::step{why="$r_3$: nobody has written $A$."}
done
:::

:::answer
Only $T_2$. $T_3$ is the oldest, and a read beside a read is never late.
:::

:::machine{#fig-x-other-stamps spec="dbms-13-ex-other-stamps" depth="quick"}
:::
::::

::::example{#ex-left-out view="row" level="gate" title="Two late writes" adds="several writes can be left out" depth="quick"}
$w_3(A)$: 530, $w_1(A)$: 510, $w_2(A)$: 520, all of them blind. What is $A$ at the end with Thomas’ rule, and how many are rolled back under basic TO?

:::step{why="With Thomas: 1 and 2 are smaller than W = 3."}
both writes are left out
:::

:::step{why="Basic: both come too late."}
two rollbacks
:::

:::answer
$A$ is **530**, as after $T_1, T_2, T_3$ in a row. Basic TO rolls back **2**.
:::

:::machine{#fig-x-left-out spec="dbms-13-ex-left-out" depth="quick"}
:::
::::

:::practice{id="nx-dbms-13-04-q01" view="row" title="Which steps are refused?" depth="quick"}
:::
:::practice{id="nx-dbms-13-04-q02" view="row" title="The two numbers of an item" depth="quick"}
:::
:::practice{id="nx-dbms-13-04-q03" view="row" title="With Thomas’ rule" depth="quick"}
:::

## Which protocol gives what?

**Picture it:** an exam question names a protocol and asks what it promises: serializable, recoverable, free from deadlock. You do not have to learn the answers. Each promise has one cause, and
each missing promise has a short schedule that shows it.

:::machine{#fig-compare spec="dbms-13-compare" depth="quick"}
:::

:::note{#rule-compare title="Rule: what each protocol promises" depth="quick"}
| Protocol | Conflict serializable | No deadlock | Recoverable |
|---|---|---|---|
| Basic 2PL | yes | no | no |
| Strict, rigorous 2PL | yes | no | **yes** |
| Basic TO | yes | **yes** | no |
| TO with Thomas’ rule | **no**, view serializable | yes | no |

TO can **starve** a transaction: a long one is sent back again and again.
:::

::::example{#ex-cause level="medium" title="Find the cause" depth="quick"}
Why does TO have no deadlock, and why is it not recoverable?

:::step{why="A deadlock needs waiting."}
TO never waits
:::

:::step{why="Recoverable needs an order of commits."}
TO looks at reads and writes only
:::

:::answer
Both answers follow from what the protocol **looks at**.
:::
::::

**Spot it:** “ensures both conflict serializability and freedom from deadlock”, “view serializable but not conflict serializable”.

:::trick{#trick-wait-or-restart title="Waits or sends back?" depth="quick"}
A protocol that makes others **wait** can have a deadlock. One that **sends back** cannot, but it can starve somebody.

- **Works when:** you compare locks with timestamps.
- **Fails when:** a lock protocol takes all locks first or in one fixed order. Then it waits and still has no deadlock.
- **Example:** 2PL waits, TO sends back.
:::

::::example{#ex-too-soon view="row" level="easy" title="Committed too soon" adds="TO does not watch the commits" depth="quick"}
$T_1$ writes $A$, $T_2$ reads it and commits. Then $T_1$ comes too late with a write on $B$. Is this schedule recoverable?

:::step{why="$T_1$ is rolled back, so its $A$ never was."}
40, not 39
:::

:::step{why="$T_2$ has read 39 and has committed."}
cannot be undone
:::

:::answer
**No.** Holding back each read until the writer has committed would repair it.
:::

:::machine{#fig-x-too-soon spec="dbms-13-ex-too-soon" depth="quick"}
:::
::::

::::example{#ex-no-order view="row" level="medium" title="Right, but not conflict serializable" adds="Thomas gives view serializable schedules" depth="quick"}
$r_1(A)\ w_2(A)\ w_1(A)\ r_3(A)$, with Thomas’ rule. Is the schedule, with all its writes, conflict serializable? Is it view serializable?

:::step{why="$r_1$ before $w_2$, and $w_2$ before $w_1$."}
$T_1 \to T_2 \to T_1$: a circle
:::

:::step{why="$w_1$ is left out, so $T_3$ reads the value of $T_2$."}
as in $T_1, T_2, T_3$
:::

:::answer
Not conflict serializable. What is really done is **equal to the serial order** $T_1, T_2, T_3$.
:::

:::machine{#fig-x-no-order spec="dbms-13-ex-no-order" depth="quick"}
:::
::::

::::example{#ex-starve view="row" level="gate" title="Always too late" adds="no deadlock does not mean that all finish" depth="quick"}
A long report reads $A$ at its end. Every second a new booking writes $A$. The report takes a minute. What happens under TO?

:::step{why="At its end W-timestamp($A$) is larger than its own."}
rolled back
:::

:::step{why="It starts again with a new number, and a minute later it is the same."}
rolled back again
:::

:::answer
It **starves**, although there is no deadlock.
:::
::::

:::pyq{id="cse-2019-cs-11" view="row" title="Strict 2PL and Thomas’ rule" tests="trick-wait-or-restart" depth="quick"}
:::
:::pyq{id="cse-2010-cs-20" view="row" title="Serializable and free from deadlock" tests="trick-wait-or-restart" depth="quick"}
:::

:::practice{id="nx-dbms-13-04-q04" view="row" title="Match the promises" depth="quick"}
:::
:::practice{id="nx-dbms-13-04-q05" view="row" title="True statements about timestamps" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The timestamp fixes the serial order at the start. Nobody waits.
- A read is late after a younger write. A write is late after a younger read or write.
- Late: roll back and start again with a new timestamp.
- Thomas: a write that is late only because of a younger write is left out.
- TO: conflict serializable, no deadlock, but starvation and not recoverable.
- With Thomas’ rule: view serializable, not always conflict serializable.
:::

:::machine{#fig-whole spec="dbms-13-whole" depth="quick"}
:::

Next: the power fails. What of all this work is still there?
