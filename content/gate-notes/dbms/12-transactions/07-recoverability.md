---
id: recoverability
subject: dbms
chapter: transactions
title: Recoverable, cascadeless, strict
order: 7
prerequisites: [conflict-serializability]
pyq_topics: [db/transactions]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every schedule, order and count is worked out by _checks/dbms/ch12_lessons.py, ch12_tricks.py and ch12_practice.py from the definitions, not from the rule that the lesson teaches."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (recoverable, cascadeless and strict schedules, cascading rollback)."
updated: "2026-12-29"
---

Asha cancels her ticket for the full train 29101. For a moment one seat is free. Zoya's program sees it, sells it, commits, and prints her ticket. Then Asha's cancellation fails, and everything it did is taken
back. Now the train has two seats and three people with a ticket.

The order of the steps was fine. The trouble is that somebody acted for good on a number that was not final.

:::why{#why}
- **The problem:** So far every transaction has finished well. In real life some of them fail, and all their writes are taken back.
- **The obvious way:** Check that the schedule is serializable, and be content.
- **Where it hurts:** Another transaction may have used a value that is now taken back. If it has committed, the promise “committed stays” forbids to repair it.
- **The idea:** Look at a second thing beside the order of the steps: the place of the **commits**.
:::

:::terms{#terms}
- **Dirty read:** Reading a value whose writer has not ended yet.
- **Dirty write:** Writing over a value whose writer has not ended yet.
- **Cascading rollback:** One abort forces others to abort as well.
- **Recoverable:** Nobody commits before those whose values they have read.
- **Cascadeless:** No dirty reads at all.
- **Strict:** No dirty reads and no dirty writes.
:::

## A value that never counted

$T_1$ cancels a ticket, gives the seat back, and then fails. In between, $T_2$ sells this seat and commits.

:::machine{#fig-ghost spec="dbms-12-ghost" depth="quick"}
:::

- The steps look like $T_1$ then $T_2$, so the graph has no circle. And still the train has sold one ticket too many.
- $T_2$ cannot be taken back: it is committed. $T_1$ must be taken back: it failed. **Both promises cannot be kept.**

## Undo can destroy a good write

Now nobody reads at all. $A$ is the 2A fare of train 29417, and $T_1$ and $T_2$ only set it to a new value.

:::machine{#fig-before spec="dbms-12-before" depth="quick"}
:::

An abort puts the old value back. If somebody has written in between, that write is gone too. So there are three dangers, and each one asks for a bit more care:

1. The reader **commits** too early. Then nothing can be repaired.
2. The reader **reads** too early. Then it can be repaired, but it costs the reader's work.
3. The writer **writes over** too early. Then undo is no longer simple.

:::intuition{#picture title="Keep this picture" depth="quick"}
Building on a neighbour's wall that is not dry yet. Moving into your house before it is dry is fatal. Building on it at all is risky. The careful builder does not even touch the wall until the neighbour says “finished”.
:::

:::world{#world}
- **Real databases** lock every written row until the commit. So nobody writes over a value that is not final.
- **PostgreSQL** never shows a value before its commit. A cascading rollback cannot happen there.
- **Undo with the log** relies on this: put the old value back, and nobody else has touched the row in the meantime.
- **Outside the database** nothing can be taken back: a sent mail, a printed ticket, money from the machine. Programs do such things only after the commit.
:::

## Who has to roll back?

**Picture it:** $T_1$ is red, because it fails. Whoever has read something that $T_1$ wrote becomes red as well. Then look at what those have written, and who has read that. The colour spreads along the reads, and
only along them.

- Choose who fails, and watch how far the red gets.

:::machine{#fig-fall spec="dbms-12-fall" depth="quick"}
:::

:::note{#rule-fall title="Rule: follow the reads" depth="quick"}
$$T_i \text{ aborts and }\; T_j \text{ read a value of } T_i \;\Longrightarrow\; T_j \text{ aborts too}$$

Read it again and again, until nobody new falls. A read of an item that $T_i$ **only read** is harmless. So is writing over it.
:::

::::example{#ex-branches level="medium" title="Two readers and a third" depth="quick"}
$w_1(X)\; r_2(X)\; r_3(X)\; w_3(Y)\; r_4(Y)\; r_5(Z)$. All are still running when $T_1$ aborts. Who has to roll back?

:::step{why="Who has read the $X$ of $T_1$?"}
$T_2$ and $T_3$
:::

:::step{why="$T_2$ has written nothing. $T_3$ has written $Y$."}
$T_4$ has read it.
:::

:::step{why="$T_5$ has read $Z$, which nobody wrote."}
It may go on.
:::

:::answer
**$T_2$, $T_3$ and $T_4$.**
:::
::::

**Spot it:** a schedule that ends with an abort, and “which other transactions must be rolled back?”.

:::trick{#trick-who-read title="Mark the writes of the failed one" depth="quick"}
Mark each write of $T_1$. From each mark go forward to the reads of that item, up to the next write of it. Those readers fall. Everything else that $T_1$ did can be ignored.

- **Works when:** you do the same again for every new one that falls.
- **Fails when:** another write stands between the mark and the read. Then the reader has the value of somebody else.
- **Example:** $r_1(X)\; w_1(Y)\; r_2(X)\; r_3(Y)$: only $T_3$ falls.
:::

::::example{#ex-only-read view="row" level="easy" title="It only read" adds="writing over an item does not make you depend on its reader" depth="quick"}
$r_1(X)\; r_2(X)\; w_2(X)\; w_1(Y)\; r_3(X)$. $T_1$ aborts. Who has to roll back too?

:::step{why="$T_1$ has written only $Y$."}
Nobody has read $Y$.
:::

:::answer
**Nobody.** $T_3$ read the $X$ of $T_2$.
:::

:::machine{#fig-x-only-read spec="dbms-12-ex-only-read" depth="quick"}
:::
::::

::::example{#ex-overwritten view="row" level="medium" title="Written over in time" adds="a write in between protects the reader" depth="quick"}
$w_1(X)\; w_2(X)\; r_3(X)$. Who falls with $T_1$? Who falls with $T_2$?

:::step{why="$T_3$ gets the value of the nearest write before it."}
That is $w_2(X)$.
:::

:::answer
With $T_1$ **nobody**, with $T_2$ **$T_3$**.
:::

:::machine{#fig-x-overwritten spec="dbms-12-ex-overwritten" depth="quick"}
:::
::::

::::example{#ex-long-chain view="row" level="gate" title="A long chain" adds="the red passes from reader to reader" depth="quick"}
$w_1(A)\; r_2(A)\; w_2(B)\; r_3(B)\; w_3(C)\; w_4(D)\; r_4(C)$. How many others fall with $T_1$, and how many with $T_3$?

:::step{why="$A$, then $B$, then $C$."}
$T_1 \to T_2 \to T_3 \to T_4$
:::

:::step{why="From $T_3$ only $C$ goes on."}
$T_3 \to T_4$
:::

:::answer
**3 with $T_1$, 1 with $T_3$.** $T_4$ falls although it wrote $D$ before it read $C$.
:::

:::machine{#fig-x-long-chain spec="dbms-12-ex-long-chain" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-5" view="row" title="Who falls with the first one?" tests="trick-who-read" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-29" view="row" title="One fails, the other has committed" tests="trick-too-late" depth="quick"}
:::
:::practice{id="nx-dbms-12-07-q01" view="row" title="How many fall?" depth="quick"}
:::
:::practice{id="nx-dbms-12-07-q02" view="row" title="The middle one fails" depth="quick"}
:::

## Which class is it?

**Picture it:** three gates stand one behind the other. At the first one a guard looks at the commits. At the second, at the reads. At the third, at the writes.

Each guard is stricter than the one before, and whoever passes the last gate has passed them all.

:::machine{#fig-gates spec="dbms-12-gates" depth="quick"}
:::

:::note{#rule-classes title="Rule: one inside the other" depth="quick"}
$$\text{strict} \subset \text{cascadeless} \subset \text{recoverable}$$

If $T_j$ reads a value of $T_i$: **recoverable** asks for $c_i$ before $c_j$, **cascadeless** for $c_i$ before the read. **Strict** asks that $T_i$ has ended before anybody reads **or writes** over its value. Serializable is
another question: neither gives the other.
:::

::::example{#ex-places level="medium" title="Move one commit" depth="quick"}
$T_1$ does $w_1(X)$, and $T_2$ reads this $X$. Which class is it, with $c_1$ in each place? (a) $w_1\, r_2\, c_2\, c_1$, (b) $w_1\, r_2\, c_1\, c_2$, (c) $w_1\, c_1\, r_2\, c_2$.

:::step{why="The reader commits first."}
(a) is not recoverable.
:::

:::step{why="The writer commits first, but only after the read."}
(b) is recoverable, not cascadeless.
:::

:::step{why="The writer has ended before the read, and nobody writes over it."}
(c) is strict.
:::

:::answer
**Not recoverable, recoverable only, strict.**
:::
::::

Now you:

:::machine{#fig-class spec="dbms-12-class" depth="quick"}
:::

**Spot it:** a schedule with $c_i$ or $a_i$ in it, and options with “recoverable”, “cascading abort” or “strict”.

:::trick{#trick-strict-first title="Try the strictest class first" depth="quick"}
After each write, is its transaction finished before anybody else touches the item? If always yes, the schedule is strict, and so also cascadeless and recoverable.

- **Works when:** the answer is yes. One look settles three classes.
- **Fails when:** the answer is no. That says nothing about the two weaker classes, so test them one by one.
- **Example:** $w_3(X)\; c_3\; w_1(X)\; c_1\; r_4(X)$: strict.
:::

:::trick{#trick-three-places title="Write, read, commit: who is where?" depth="quick"}
For each read of a foreign value, find the commit of the **writer**. Before the read: cascadeless. Between the read and the reader's commit: only recoverable. After that: not recoverable.

- **Works when:** you do it for every such read. The worst one decides.
- **Fails when:** nobody reads a foreign value. Then it is cascadeless, and only a dirty write can break strict.
- **Example:** $w_1\; r_2\; c_1\; c_2$: in between, so recoverable.
:::

::::example{#ex-no-reader view="row" level="easy" title="Nobody reads from anybody" adds="without a foreign value the order of the commits does not matter" depth="quick"}
Which class is $r_1(X)\; w_2(Y)\; w_1(X)\; c_2\; c_1$?

:::step{why="$X$ is used by $T_1$ alone, $Y$ by $T_2$ alone."}
No foreign read and no foreign write.
:::

:::answer
**Strict.**
:::
::::

::::example{#ex-circle-strict view="row" level="medium" title="Strict with a circle" adds="strict does not mean serializable" depth="quick"}
$r_1(X)\; r_2(Y)\; w_2(X)\; c_2\; w_1(Y)\; c_1$. Is it strict? Is it conflict serializable?

:::step{why="Nobody touches a written item before its writer has ended."}
Strict.
:::

:::step{why="$X$: $r_1$ before $w_2$. $Y$: $r_2$ before $w_1$."}
$T_1 \to T_2$ and $T_2 \to T_1$
:::

:::answer
**Strict, but not conflict serializable.**
:::

:::machine{#fig-x-circle-strict spec="dbms-12-ex-circle-strict" depth="quick"}
:::
::::

::::example{#ex-order-only view="row" level="gate" title="Serializable, not recoverable" adds="the opposite case: a good order, and a commit too early" depth="quick"}
$w_1(X)\; r_2(X)\; c_2\; w_1(Y)\; c_1$. Is it conflict serializable? Is it recoverable?

:::step{why="The only conflict is on $X$."}
$T_1 \to T_2$, no circle: serializable.
:::

:::step{why="$T_2$ reads from $T_1$, and $c_2$ stands before $c_1$."}
Not recoverable.
:::

:::answer
**Serializable, but not recoverable.**
:::

:::machine{#fig-x-order-only spec="dbms-12-ex-order-only" depth="quick"}
:::
::::

:::pyq{id="cse-2021-2-cs-32" view="row" title="If the third one commits first" tests="trick-three-places" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-51" view="row" title="Both abort at the end" tests="trick-three-places" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-29" view="row" title="Four transactions with commits" tests="trick-strict-first" depth="quick"}
:::
:::practice{id="nx-dbms-12-07-q03" view="row" title="Name the class" depth="quick"}
:::
:::practice{id="nx-dbms-12-07-q04" view="row" title="Which statements hold?" depth="quick"}
:::

## When is it too late?

**Picture it:** a value is read before it is final. At this moment nothing is lost yet: the reader can still be taken back. It becomes final when the reader commits. After that, the failure of the writer hits a
transaction that must stay.

:::machine{#fig-late spec="dbms-12-late" depth="quick"}
:::

:::note{#rule-late title="Rule: wait with your commit" depth="quick"}
$$T_j \text{ read a value of } T_i \;\Longrightarrow\; c_i \text{ stands before } c_j$$

Read it as: you may commit only after everybody whose values you have read. If one of them aborts, you abort too.
:::

::::example{#ex-wait level="medium" title="How long must it wait?" depth="quick"}
$w_1(X)\; r_2(X)\; w_2(Y)$. $T_2$ is ready. May it commit now?

:::step{why="$T_2$ has read the $X$ of $T_1$, and $T_1$ is still running."}
Not yet.
:::

:::step{why="$T_1$ ends in one of two ways."}
After $c_1$, $T_2$ may commit. After $a_1$, it must abort.
:::

:::answer
**No.** It waits for the end of $T_1$.
:::
::::

**Spot it:** “irrecoverable”, “cannot be undone”, or a commit that stands between a dirty read and the end of the writer.

:::trick{#trick-too-late title="Three signs in this order" depth="quick"}
Look for: a write, a foreign read of it, the **reader's** commit, all before the writer has committed. If you find them, it is not recoverable, and no abort can repair it.

- **Works when:** all three signs are there.
- **Fails when:** the reader has not committed. Then the abort only cascades, and the schedule may still turn out recoverable.
- **Example:** $w_1(A)\; r_2(A)\; c_2$, then $T_1$ fails: too late.
:::

::::example{#ex-in-time view="row" level="easy" title="Still in time" adds="without a commit everything can be taken back" depth="quick"}
$w_1(X)\; r_2(X)\; w_2(Y)$, and now $T_1$ fails. Can the database be repaired?

:::step{why="$T_2$ has not committed."}
Both are taken back.
:::

:::answer
**Yes.** It costs the work of $T_2$, but nothing is wrong afterwards.
:::

:::machine{#fig-x-in-time spec="dbms-12-ex-in-time" depth="quick"}
:::
::::

::::example{#ex-second-hand view="row" level="medium" title="Second hand" adds="the early commit may stand far from the failure" depth="quick"}
$w_1(X)\; r_2(X)\; w_2(Y)\; r_3(Y)\; c_3$, and now $T_1$ fails. Can the database be repaired?

:::step{why="$T_2$ has read from $T_1$."}
It must go.
:::

:::step{why="$T_3$ has read from $T_2$, and it has committed."}
It must go, and it cannot.
:::

:::answer
**No**, although $T_3$ never touched anything of $T_1$.
:::

:::machine{#fig-x-second-hand spec="dbms-12-ex-second-hand" depth="quick"}
:::
::::

::::example{#ex-commit-orders view="row" level="gate" title="Orders of the commits" adds="count the commit orders that are allowed" depth="quick"}
$w_1(X)\; w_3(Y)\; r_2(X)\; r_2(Y)$, and then three commits. In how many orders can they stand, so that the schedule is recoverable?

:::step{why="$T_2$ has read from $T_1$ and from $T_3$."}
$c_1$ and $c_3$ stand before $c_2$.
:::

:::step{why="$T_1$ and $T_3$ do not depend on each other."}
$c_1\, c_3\, c_2$ or $c_3\, c_1\, c_2$
:::

:::answer
**2** of 6
:::
::::

:::pyq{id="cse-2003-cs-29" view="row" title="What may end irrecoverably?" tests="trick-too-late" depth="quick"}
:::
:::practice{id="nx-dbms-12-07-q05" view="row" title="Four commits" depth="quick"}
:::

## When may they commit?

Now the commits can be moved as well. Go through the classes from the weakest to the strictest.

:::machine{#fig-move spec="dbms-12-move-commit" depth="quick"}
:::

Look at the values in the last task. **Strict** makes the undo easy. It does not make the values right, for that you need the graph as well.

## The whole chapter in one scene

Type your own schedule first. Then watch one cancelled ticket and two changes of fare go through everything that you have learned: the crash, the bad mix, the graph, the good mix, the failure, and the gates.

:::machine{#fig-check spec="dbms-12-check" depth="quick"}
:::

:::machine{#fig-whole spec="dbms-12-whole" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- An abort spreads along the reads: whoever has read a value of a fallen one falls too.
- Recoverable: the writer commits before the reader commits.
- Cascadeless: the writer commits before the reader **reads**.
- Strict: nobody reads or writes over a value before its writer has ended.
- Strict lies in cascadeless, and cascadeless in recoverable.
- Serializable and recoverable are two questions. Neither answers the other.
:::

Next: how a database makes sure that only good schedules happen, with locks.
