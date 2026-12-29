---
id: two-phase-locking
subject: dbms
chapter: concurrency-control
title: Two-phase locking
order: 2
prerequisites: []
pyq_topics: [db/transactions]
est_minutes: 38
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is worked out by rules/locks.ts and compared with a program that works from the definitions, _checks/dbms/_lib_locks.py, in tests/database-concurrency.test.js."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch13_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts (two-phase locking), and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-28"
---

Asha moves her trip to the next day: one seat is given back, another one is taken. In the middle of it a report counts the free seats of both days, and finds one too many. Every single read and
write had its lock. One small change in the order of two lines repairs it. Which one?

:::why{#why}
- **The problem:** With a lock around each access, somebody can slip in between two steps that belong together.
- **The obvious way:** Lock everything at the start and give it back at the end.
- **Where it hurts:** Often a transaction learns only on its way what it will need. And it blocks items long before it uses them.
- **The idea:** Locks may be taken one by one and given back one by one, as long as **no lock is taken after the first one was given back**.
:::

:::terms{#terms}
- **Growing phase:** The transaction takes locks and gives none back.
- **Shrinking phase:** It gives locks back and takes no new one.
- **Lock point:** The moment at which it gets its last lock.
- **2PL:** Two-phase locking, the rule that every transaction has these two phases. Also called basic 2PL.
- **Strict 2PL:** 2PL, and all **X** locks stay until the end of the transaction.
- **Rigorous 2PL:** 2PL, and **all** locks stay until the end.
- **Conservative 2PL:** 2PL, and all locks are there before the first read or write.
:::

## One line earlier

$T_1$ gives a seat back in $A$ (20 January) and takes one in $B$ (21 January). $T_2$ adds the two up. The right sum is 2.

- With a lock around each access, $T_1$ gives $A$ back and asks for $B$ later. $T_2$ slips in.
- With two phases, $T_1$ asks for $B$ **before** it gives $A$ back.

Play both, and look at the arrows of the conflicts:

:::machine{#fig-keep spec="dbms-13-keep" depth="quick"}
:::

With two phases $T_2$ finds $B$ locked when it comes to it. It waits, and it reads both new values: $1 + 1 = 2$. All arrows go one way.

## Up, then down

Count the locks that a transaction holds after each step. Under 2PL this number makes **one hill**.

:::machine{#fig-phases spec="dbms-13-phases" depth="quick"}
:::

- A second top means: a lock was taken after one was given back.
- The hill may be flat for a while. Only “up again after down” is forbidden.

:::proof{#why-serial of="every 2PL schedule is conflict serializable" depth="deep"}
Suppose $T_1$ comes before $T_2$ in some conflict on an item $A$. They cannot hold $A$ at the same moment. So $T_1$ gave $A$ back before $T_2$ got it.

$T_1$ gives nothing back before its lock point. $T_2$ gets nothing after its own. So the lock point of $T_1$ is **earlier** than that of $T_2$.

Now let the conflicts run in a circle $T_1 \to T_2 \to \dots \to T_1$. Then the lock point of $T_1$ would be earlier than itself. That is impossible, so there is no circle.

The order of the lock points is a serial order that fits.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Climb one hill and come down. Whoever has started to come down may not climb again. The transactions line up in the order of their tops.
:::

:::world{#world}
- **Databases with locks** use the rigorous form: a program only says commit, and all locks go at that moment. Nobody has to know which lock was the last.
- **SQL Server and MySQL** keep write locks until the commit at every isolation level. How long read locks stay depends on the level.
- **A kitchen:** You take all pans that you need from the shelf, one by one. Once you have begun to wash up, you do not start a new dish.
:::

## Now you set the order

Asha ($T_1$) and Divya ($T_2$) both move their trip from 20 January ($A$) to 21 January ($B$). Asha’s program begins with $A$, Divya’s with $B$. Move the steps and solve the three tasks.

- **Strict 2PL** keeps all X locks until the commit.
- **No locks** shows what the same order would do without protection.

:::machine{#fig-lab spec="dbms-13-lab" depth="quick"}
:::

An order that loses a seat without locks makes somebody **wait** with locks. The number stays right, and the price is time.

## Does it follow the protocol?

**Picture it:** in front of you is the program of one transaction, with all its lock and unlock lines. You do not run it.

Each rule asks one question about the place of a line:

- 2PL: is a lock below an unlock?
- Strict: is an unlock of an **X** lock above the commit?
- Rigorous: is **any** unlock above it?

:::machine{#fig-rule spec="dbms-13-rule" depth="quick"}
:::

:::note{#rule-phases title="Rule: the family of 2PL" depth="quick"}
| Protocol | Asks for |
|---|---|
| **Basic** | no lock after the first unlock |
| **Strict** | basic, and X locks stay until the commit |
| **Rigorous** | basic, and all locks stay until the commit |
| **Conservative** | basic, and all locks before the first access |

Each read needs at least S, each write needs X. Rigorous is always strict too.
:::

::::example{#ex-check level="medium" title="Check one program" depth="quick"}
lock-S($A$), read($A$), lock-X($B$), unlock($A$), write($B$), commit, unlock($B$). Which rules does it keep?

:::step{why="The last lock is on $B$, the first unlock comes after it."}
2PL: yes
:::

:::step{why="The only X lock is on $B$, given back after the commit."}
strict: yes
:::

:::step{why="$A$ is given back before the commit."}
rigorous: no
:::

:::step{why="$A$ is read before $B$ is locked."}
conservative: no
:::

:::answer
**Strict 2PL**, not rigorous, not conservative.
:::
::::

**Spot it:** “which of the following satisfies strict two-phase locking”, a list with lock and unlock lines.

:::trick{#trick-two-marks title="Mark two lines" depth="quick"}
Mark the **last lock** and the **first unlock**. Last lock above first unlock: 2PL. Then look at the unlocks above the commit. One of an X lock: not strict. Only of S locks: strict, not rigorous.

- **Works when:** you see all lines.
- **Fails when:** an access has no lock at all, or a write has only S. Check that first.
- **Example:** lock $A$, unlock $A$, lock $B$: the last lock is below, not 2PL.
:::

::::example{#ex-twice view="row" level="easy" title="Two short visits" adds="the second lock may be on the same item" depth="quick"}
lock-S($A$), read, unlock($A$), lock-X($A$), write, unlock($A$), commit. Is this 2PL? It is the same item both times.

:::step{why="The first unlock is in line 3."}
shrinking begins
:::

:::step{why="A lock follows in line 4."}
the rule is broken
:::

:::answer
**No.** Between the two visits somebody else can change $A$.
:::

:::machine{#fig-x-twice spec="dbms-13-ex-twice" depth="quick"}
:::
::::

::::example{#ex-reader view="row" level="medium" title="A transaction that only reads" adds="strict looks at X locks only" depth="quick"}
lock-S($A$), read, lock-S($B$), unlock($A$), read, unlock($B$), commit. It is 2PL. Is it strict, and is it rigorous?

:::step{why="There is no X lock at all."}
nothing breaks “strict”
:::

:::step{why="Two unlocks stand above the commit."}
not rigorous
:::

:::answer
**Strict: yes. Rigorous: no.** For one that only reads, basic and strict are the same.
:::

:::machine{#fig-x-reader spec="dbms-13-ex-reader" depth="quick"}
:::
::::

::::example{#ex-all-first view="row" level="gate" title="All locks first" adds="conservative does not mean strict" depth="quick"}
lock-X($A$), lock-X($B$), write($A$), unlock($A$), write($B$), unlock($B$), commit. Which of the four rules does it keep?

:::step{why="All locks stand before the first write."}
conservative
:::

:::step{why="$A$ has an X lock and goes before the commit."}
not strict
:::

:::answer
**Basic and conservative**, not strict, not rigorous.
:::

:::machine{#fig-x-all-first spec="dbms-13-ex-all-first" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-66" view="row" title="Which program is strict?" tests="trick-two-marks" depth="quick"}
:::

:::note{#note-2007 title="A note on this question" depth="quick"}
As printed, S2 of option C gives back $A$ before its commit, although it holds an **X** lock on it. That is not strict. C is still the intended answer: S1 is strict, and so is S2 once its last two
unlocks change places.
:::

:::practice{id="nx-dbms-13-02-q01" view="row" title="Find the rule that is broken" depth="quick"}
:::
:::practice{id="nx-dbms-13-02-q02" view="row" title="Where is the lock point?" depth="quick"}
:::
:::practice{id="nx-dbms-13-02-q03" view="row" title="Four programs" depth="quick"}
:::

## What does it guarantee?

**Picture it:** one schedule is handed to five lock managers, each with its own rule. Then compare the results. Is the schedule serializable? Did anybody read a value that was not final, because its writer had not committed yet?

:::machine{#fig-family spec="dbms-13-family" depth="quick"}
:::

Basic 2PL repairs the order, but $T_2$ reads $A$ before $T_1$ has committed. What if $T_1$ is rolled back?

:::machine{#fig-dirty spec="dbms-13-dirty" depth="quick"}
:::

:::note{#rule-promise title="Rule: what each protocol promises" depth="quick"}
| | Serializable | No dirty read | No deadlock |
|---|---|---|---|
| **Basic** | yes | no | no |
| **Strict, rigorous** | yes | **yes** | no |
| **Conservative** | yes | no | **yes** |

Strict and rigorous 2PL give strict schedules: recoverable, no cascading rollback.
:::

::::example{#ex-order level="medium" title="Which serial order?" depth="quick"}
Under 2PL $T_1$ gets its last lock at time 5, $T_2$ at time 3, $T_3$ at time 9. To which serial order is the schedule equivalent?

:::step{why="The conflicts follow the lock points."}
sort them
:::

:::answer
$T_2, T_1, T_3$. Who began first or committed first does not matter.
:::
::::

**Spot it:** “which statements about 2PL are true”, “ensures serializability”, “free from deadlock”, “cascading rollback”.

:::trick{#trick-three-words title="Phases, end, start" depth="quick"}
**Two phases** give serializability. **Holding to the end** gives recoverability. **Locking all at the start** gives freedom from deadlock. Ask which of the three the protocol has.

- **Works when:** a question asks what a protocol of the 2PL family promises.
- **Fails when:** you turn it round. A schedule may be serializable although no 2PL would let it through.
- **Example:** strict 2PL: phases and end, so serializable and recoverable, and a deadlock is possible.
:::

::::example{#ex-standstill view="row" level="easy" title="Two phases, and nobody moves" adds="2PL does not prevent a deadlock" depth="quick"}
$T_1$ writes $A$ and then $B$, $T_2$ writes $B$ and then $A$. Both keep their locks until the commit. $T_1$ and $T_2$ have done one write each. What happens next?

:::step{why="$T_1$ wants $B$, held by $T_2$."}
waits
:::

:::step{why="$T_2$ wants $A$, held by $T_1$."}
waits
:::

:::answer
A **deadlock**. Both are still in their growing phase, and both keep the rule.
:::

:::machine{#fig-x-standstill spec="dbms-13-ex-standstill" depth="quick"}
:::
::::

::::example{#ex-both-upgrade view="row" level="medium" title="Both have read, both want to write" adds="one item is enough for a deadlock" depth="quick"}
$T_1$ and $T_2$ each hold S on $A$. Now both want to write $A$. Can this go wrong with a single item?

:::step{why="$T_1$ needs X and waits for the S lock of $T_2$."}
waits
:::

:::step{why="$T_2$ waits for the S lock of $T_1$ in the same way."}
waits
:::

:::answer
**Yes**, a deadlock on **one** item. Taking X at the first read avoids it.
:::

:::machine{#fig-x-both-upgrade spec="dbms-13-ex-both-upgrade" depth="quick"}
:::
::::

::::example{#ex-not-all view="row" level="gate" title="Serializable, but not possible under 2PL" adds="2PL refuses some good schedules" depth="quick"}
$r_1(A)\ w_2(A)\ c_2\ r_3(B)\ c_3\ w_1(B)\ c_1$. Is it conflict serializable? Can basic 2PL produce it?

:::step{why="$T_1$ before $T_2$ over $A$, $T_3$ before $T_1$ over $B$."}
order $T_3, T_1, T_2$: yes
:::

:::step{why="For $w_2(A)$ $T_1$ must have given back $A$, so it must hold X on $B$ already."}
then $T_3$ cannot read $B$
:::

:::answer
Serializable **yes**, under 2PL **no**. 2PL is enough for serializability, not necessary.
:::
::::

:::pyq{id="cse-2024-2-cs-17" view="row" title="Four statements about 2PL" tests="trick-three-words" depth="quick"}
:::

:::practice{id="nx-dbms-13-02-q04" view="row" title="What strict adds" depth="quick"}
:::
:::practice{id="nx-dbms-13-02-q05" view="row" title="True for every 2PL schedule" depth="quick"}
:::
:::practice{id="nx-dbms-13-02-q06" view="row" title="In the order of the lock points" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- 2PL: no lock after the first unlock. One hill, one lock point.
- Every 2PL schedule is conflict serializable, in the order of the lock points.
- Strict: X locks until the commit. Rigorous: all locks until the commit.
- Strict and rigorous: recoverable, no cascading rollback.
- Conservative: all locks first, so no deadlock.
- Basic, strict and rigorous 2PL can end in a deadlock.
:::

Next: what to do when transactions wait for each other in a circle.
