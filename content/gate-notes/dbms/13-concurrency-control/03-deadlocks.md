---
id: deadlocks
subject: dbms
chapter: concurrency-control
title: "Deadlocks: detect, prevent, time out"
order: 3
prerequisites: []
pyq_topics: [db/transactions]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is worked out by rules/locks.ts and compared with a program that tries every way to go on, _checks/dbms/_lib_locks.py, in tests/database-concurrency.test.js."
  - "GATE past questions with their official keys, checked by _checks/dbms/ch13_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts (deadlock handling), and Rosenkrantz, Stearns and Lewis, System Level Concurrency Control for Distributed Database Systems, ACM TODS 1978 (wait-die and wound-wait)."
updated: "2026-12-26"
---

Asha sends money to Ravi. At the same second Ravi sends money to Asha. Each payment locks the account that it takes from, and then asks for the other one. Both are polite and wait. They
will wait until somebody pulls the plug.

:::why{#why}
- **The problem:** With locks, one transaction can hold what another one needs, and need what that one holds. Nobody makes a mistake, and nothing moves.
- **The obvious way:** Wait a little and hope.
- **Where it hurts:** No lock is ever given back in such a circle. Everybody who needs one of these items joins the queue, and soon the whole system stands.
- **The idea:** Either **find** the circle and roll one back, or make a rule for waiting under which **no circle can close**.
:::

:::terms{#terms}
- **Deadlock:** Transactions that wait for each other in a circle.
- **Wait-for graph:** One node for each transaction. An arrow $T_1 \to T_2$ means: $T_1$ waits for $T_2$.
- **Victim:** The one that is rolled back so that the others can go on.
- **Timestamp:** A number that a transaction gets when it begins. Smaller means **older**.
- **Starvation:** One transaction is made to wait or start again for ever, while others get through.
- **Timeout:** Whoever waits longer than a fixed time is rolled back.
:::

## Two payments, two directions

$T_1$ writes $A$ and then $B$. $T_2$ writes $B$ and then $A$. Both use rigorous 2PL.

- Watch the lock table and the graph of who waits for whom.
- Then let the database help: it finds the circle and rolls one back.

:::machine{#fig-circle spec="dbms-13-circle" depth="quick"}
:::

$T_2$ is the victim: its work is undone, its locks are free, and it starts again from the beginning.

## Three ways to deal with it

1. **Time out.** Whoever waits for, say, five seconds is rolled back. Easy. *But* it also hits those who only wait in a long queue.
2. **Detect.** Keep the wait-for graph and look for a circle, at each wait or every second. Exact. *But* the work of the victim is lost.
3. **Prevent.** Allow waiting in **one direction** only. No circle can close. *But* some are rolled back although no deadlock was near.

The victim is chosen so that little is lost: the youngest, or the one with the fewest locks. If it is always the same one, it starves. So count how often it was the victim.

:::intuition{#picture title="Keep this picture" depth="quick"}
A circle needs somebody who closes it. If all arrows point from old to young, the last arrow back to the start would have to point from young to old. That one is not allowed.
:::

:::world{#world}
- **PostgreSQL** looks for a circle when somebody has waited for a second, and reports “deadlock detected”. The program has to try again.
- **MySQL with InnoDB** looks at every wait, and rolls back the one that has changed the fewest rows.
- **A crossing with four cars,** each waiting for the one on its right: one of them has to back up.
:::

## Now you set the order

Two bookings move passengers from coach S1 to coach S2. $A$ and $B$ are the free seats there. $T_1$ moves 2 people, $T_2$ moves 3, so $A$ must end 5 lower and $B$ 5 higher.

Pick a step, move it, and solve the three tasks:

1. Without locks: lose an update.
2. Without locks: let both overlap, and keep the result right.
3. With strict 2PL: make a deadlock.

:::machine{#fig-lab spec="dbms-13-lab" depth="quick"}
:::

**What to take with you:** let both read $A$ before either writes it. Without locks an update is lost, with locks there is a deadlock. The locks turn a wrong number into a wait, and a wait can be repaired.

## Is there a deadlock?

**Picture it:** you see a list of who waits for whom. Draw a dot for each transaction and an arrow for each wait. Then forget the items and the locks. Can you walk along the arrows and
come back?

- An arrow goes **from the one who waits to the one who holds**.
- One item may give several arrows: a writer waits for every reader.

:::machine{#fig-graph spec="dbms-13-graph" depth="quick"}
:::

:::note{#rule-circle title="Rule: deadlock and the wait-for graph" depth="quick"}
$$\text{deadlock} \iff \text{the wait-for graph has a cycle}$$

Members of the deadlock are those **on** the cycle. Others may wait behind it: they are stuck too, but rolling them back does not help.
:::

::::example{#ex-draw level="medium" title="From the schedule to the graph" depth="quick"}
All keep their locks until the end: $r_1(A)$, $w_2(B)$, $r_3(C)$, then $T_1$ asks to write $B$, $T_2$ to write $C$, $T_3$ to write $A$. Is there a deadlock?

:::step{why="$T_1$ wants $B$, held by $T_2$."}
$T_1 \to T_2$
:::

:::step{why="$T_2$ wants $C$, held by $T_3$."}
$T_2 \to T_3$
:::

:::step{why="$T_3$ wants $A$, held by $T_1$."}
$T_3 \to T_1$
:::

:::answer
**Yes:** $T_1, T_2, T_3$. Rolling back any one of them opens the circle.
:::
::::

**Spot it:** “wait-for graph”, “is the system in deadlock”, “which transaction is the victim”.

:::trick{#trick-strike-free title="Strike out who does not wait" depth="quick"}
A transaction without an arrow going out will finish. Strike it out with all arrows to it, and repeat. What is left at the end contains a deadlock. If nothing is left, there is none.

- **Works when:** every item exists once, as rows and tables do.
- **Fails when:** a resource has several copies, as in an operating system. Then a circle need not be a deadlock.
- **Example:** $T_1 \to T_2 \to T_3$: strike $T_3$, then $T_2$, then $T_1$.
:::

::::example{#ex-three view="row" level="easy" title="A circle of three" adds="a circle can be longer than two" depth="quick"}
$T_1, T_2, T_3$ hold $A, B, C$ and ask for $B, C, A$. No two of them wait for each other. Is this a deadlock?

:::step{why="Follow the arrows from $T_1$."}
$T_1 \to T_2 \to T_3 \to T_1$
:::

:::answer
**Yes.** It is not enough to look at pairs.
:::

:::machine{#fig-x-three spec="dbms-13-ex-three" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="medium" title="A long queue is no circle" adds="waiting is not yet a deadlock" depth="quick"}
$T_2$ waits for $T_1$, and $T_3$ waits for $T_2$. Two of three transactions stand still. Who has to be rolled back?

:::step{why="$T_1$ waits for nobody."}
it will finish
:::

:::step{why="Then $T_2$ goes on, then $T_3$."}
all finish
:::

:::answer
**Nobody.** There is no circle.
:::

:::machine{#fig-x-chain spec="dbms-13-ex-chain" depth="quick"}
:::
::::

::::example{#ex-readers-circle view="row" level="gate" title="One writer, two arrows" adds="a writer waits for each reader" depth="quick"}
$T_1$ and $T_2$ hold S on $A$. $T_3$ asks for X on $A$, and $T_1$ asks for a lock on $B$, which $T_3$ holds. Which transactions are in the deadlock?

:::step{why="$T_3$ waits for both readers."}
$T_3 \to T_1$, $T_3 \to T_2$
:::

:::step{why="$T_1$ waits for $T_3$."}
$T_1 \to T_3$
:::

:::answer
$T_1$ and $T_3$. $T_2$ waits for nobody; its end alone does not help.
:::
::::

:::practice{id="nx-dbms-13-03-q01" view="row" title="Find the members" depth="quick"}
:::
:::practice{id="nx-dbms-13-03-q02" view="row" title="How many arrows?" depth="quick"}
:::

## Who waits and who dies?

**Picture it:** a transaction asks for a lock that another one holds. The lock manager only compares two numbers: which of the two is **older**? That decides at once whether the asking one may
wait, or whether one of the two is rolled back.

:::machine{#fig-old spec="dbms-13-old" depth="quick"}
:::

- **Wait-die:** the old one waits, the young one dies.
- **Wound-wait:** the old one wounds (rolls back the other one), the young one waits.

The names are read from the side of the **older** one first: *wait* or *wound*. Now against the circle of the beginning:

:::machine{#fig-cures spec="dbms-13-cures" depth="quick"}
:::

:::note{#rule-ages title="Rule: wait-die and wound-wait" depth="quick"}
$T_i$ asks for a lock that $T_j$ holds.

| | $T_i$ is older | $T_i$ is younger |
|---|---|---|
| **Wait-die** | $T_i$ waits | $T_i$ is rolled back |
| **Wound-wait** | $T_j$ is rolled back | $T_i$ waits |

Whoever is rolled back is the younger one. It starts again with its **old** timestamp.
:::

::::example{#ex-decide level="medium" title="Three requests" depth="quick"}
Timestamps: $T_1 = 5$, $T_2 = 10$, $T_3 = 15$. $T_2$ holds the lock. First $T_1$ asks for it, then $T_3$. What happens under each rule?

:::step{why="Wait-die: 5 is older than 10."}
$T_1$ waits; $T_3$ dies
:::

:::step{why="Wound-wait: 5 is older than 10."}
$T_2$ is rolled back
:::

:::step{why="Wound-wait, if only $T_3$ asks."}
$T_3$ waits
:::

:::answer
Wait-die: $T_3$ goes. Wound-wait: $T_2$ goes.
:::
::::

**Spot it:** “timestamps are used to prevent deadlock”, “killed”, “restarted with the same timestamp”, “if $TS(T_i) < TS(T_j)$”.

:::trick{#trick-name-older title="The name says what the older one does" depth="quick"}
The first word is the older one asking, the second word is the younger one asking. **Wait**-die: older waits, younger dies. **Wound**-wait: older wounds, younger waits.

- **Works when:** a smaller timestamp means older, as usual.
- **Fails when:** the code in the question is read by its name only. Check who is killed: the asker or the holder.
- **Example:** “if the asker is older, kill the holder, else wait” is wound-wait.
:::

:::trick{#trick-same-stamp title="Same timestamp, no starvation" depth="quick"}
A restarted transaction with its **old** timestamp grows older than all new ones. One day it is the oldest, and the oldest is never rolled back.

- **Works when:** the timestamp is kept and every running transaction ends.
- **Fails when:** a new timestamp is given at each restart. Then it is always the youngest and may starve.
- **Example:** restarted with 7 while new ones get 20, 21: soon nobody is older.
:::

::::example{#ex-die view="row" level="easy" title="The younger one asks: wait-die" adds="the asker itself is rolled back" depth="quick"}
$T_1$ holds $A$. $T_2$, which is younger, asks for it. The rule is wait-die. Who is rolled back?

:::step{why="$T_2$ is younger and may not wait."}
$T_2$ dies
:::

:::answer
$T_2$. It starts again when $T_1$ is through, and keeps its number 2.
:::

:::machine{#fig-x-die spec="dbms-13-ex-die" depth="quick"}
:::
::::

::::example{#ex-wound view="row" level="medium" title="The older one asks: wound-wait" adds="the holder can lose a lock" depth="quick"}
$T_2$ holds $A$ and has written it. $T_1$, which is older, asks for it. The rule is wound-wait. Does $T_1$ wait for the end of $T_2$?

:::step{why="The older one does not wait."}
$T_2$ is rolled back
:::

:::step{why="Its write is undone, then $T_1$ gets the lock."}
$T_1$ goes on
:::

:::answer
**No.** The holder has to go, although it was there first.
:::

:::machine{#fig-x-wound spec="dbms-13-ex-wound" depth="quick"}
:::
::::

::::example{#ex-needless view="row" level="gate" title="Rolled back without a deadlock" adds="prevention also hits the innocent" depth="quick"}
$T_1$ holds $A$ and needs nothing more. $T_2$ asks for $A$, wait-die. Would there ever have been a deadlock? What happens?

:::step{why="$T_1$ waits for nobody, so no circle can close."}
no deadlock
:::

:::step{why="The rule compares two numbers only."}
$T_2$ dies all the same
:::

:::answer
No deadlock, and still a **rollback**. That is the price for never looking at the graph.
:::
::::

:::pyq{id="cse-2017-1-cs-42" view="row" title="An algorithm with two timestamps" tests="trick-same-stamp" depth="quick"}
:::

:::practice{id="nx-dbms-13-03-q03" view="row" title="Wait-die with four transactions" depth="quick"}
:::
:::practice{id="nx-dbms-13-03-q04" view="row" title="Which statements are true?" depth="quick"}
:::

## Locks in a fixed order

**Picture it:** all items have a number, their address for example. Everybody asks for them in rising order, like people on one ladder. You may wait for somebody above you, but never for
somebody below you.

:::machine{#fig-ladder spec="dbms-13-ladder" depth="quick"}
:::

:::note{#rule-ladder title="Rule: one order for all" depth="quick"}
If every transaction asks for its locks in the **same order of the items**, no deadlock is possible.

Take the largest item that somebody waits for. Its holder waits for nobody, so it goes on.
:::

::::example{#ex-ladder-two level="medium" title="Which program breaks the order?" depth="quick"}
The order is $A < B < C$. $T_1$ locks $A, C$. $T_2$ locks $B, C$. $T_3$ locks $C, A$. Which of them can take part in a deadlock?

:::step{why="$T_1$ and $T_2$ go upwards."}
allowed
:::

:::step{why="$T_3$ takes $C$ and then goes down to $A$."}
breaks the order
:::

:::answer
$T_3$, together with $T_1$: $T_1$ holds $A$ and wants $C$, $T_3$ the other way round.
:::
::::

**Spot it:** “in increasing order of their addresses”, “acquires all locks in a fixed order”, “resource ordering”.

:::trick{#trick-any-order title="Any common order will do" depth="quick"}
Look for **one** order that all programs follow. Which one, plays no part.

- **Works when:** each transaction knows its items in advance.
- **Fails when:** one program goes the other way, or S is raised to X later.
- **Example:** always the smaller account number first, whoever pays whom.
:::

::::example{#ex-ladder view="row" level="easy" title="Three on one ladder" adds="waiting is allowed, a circle is not" depth="quick"}
$T_1$ locks $A, B$; $T_2$ locks $B, C$; $T_3$ locks $C, D$. All take their first lock at the same time. Do all of them finish?

:::step{why="$T_3$ gets $D$ and finishes."}
$C$ is free
:::

:::step{why="Then $T_2$, then $T_1$."}
from the top down
:::

:::answer
**Yes.** Two of them wait, nobody for ever.
:::

:::machine{#fig-x-ladder spec="dbms-13-ex-ladder" depth="quick"}
:::
::::

::::example{#ex-off-order view="row" level="medium" title="One of them does not keep the order" adds="one program can spoil it for all" depth="quick"}
$T_1$ locks $A, B, C$. $T_2$ locks $C$ and then $A$. Can this end in a deadlock?

:::step{why="$T_1$ holds $A$ and $B$ and wants $C$."}
waits for $T_2$
:::

:::step{why="$T_2$ holds $C$ and wants $A$."}
waits for $T_1$
:::

:::answer
**Yes.**
:::

:::machine{#fig-x-off-order spec="dbms-13-ex-off-order" depth="quick"}
:::
::::

::::example{#ex-need-phases view="row" level="gate" title="Does the order make it serializable?" adds="order and two phases are two things" depth="quick"}
Every program takes its locks in rising order, but gives each one back at once after use. Is a deadlock possible? Is every schedule serializable?

:::step{why="Nobody asks for an item while holding a larger one."}
no deadlock
:::

:::step{why="A lock follows an unlock: not two-phase."}
conflicts may run in a circle
:::

:::answer
No deadlock, but **not** always serializable. Serializability comes from the two phases.
:::
::::

:::pyq{id="cse-2016-1-cs-51" view="row" title="Exclusive locks by address" tests="trick-any-order" depth="quick"}
:::

:::practice{id="nx-dbms-13-03-q05" view="row" title="Is a deadlock possible?" depth="quick"}
:::
:::practice{id="nx-dbms-13-03-q06" view="row" title="Orders that are safe" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Deadlock: a circle in the wait-for graph. Arrows go from the waiting one to the holder.
- Detect, then roll back a victim; or time out; or prevent.
- Wait-die: the old one waits, the young one dies.
- Wound-wait: the old one wounds, the young one waits.
- The younger one is always rolled back. It keeps its timestamp, so nobody starves.
- One order of items for all: no deadlock. Serializability still needs two phases.
:::

Next: one lock for a whole table and locks on single rows, side by side.
