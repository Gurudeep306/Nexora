---
id: conflicts
subject: dbms
chapter: transactions
title: Schedules and conflicts
order: 3
prerequisites: [anomalies]
pyq_topics: [db/transactions]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every schedule, order and count is worked out by _checks/dbms/ch12_lessons.py, ch12_tricks.py and ch12_practice.py from the definitions, not from the rule that the lesson teaches."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (conflict operations, conflict equivalence, serializability)."
updated: "2026-12-26"
---

You test a new banking program. You try two mixed transactions, and the balance is right. You ship it. A week later a customer calls: with their balance, the same mix loses
money. Nothing in the program has changed. How can one and the same mix be right for you and wrong for them?

:::why{#why}
- **The problem:** You want to know if a mixed schedule is safe, for every balance that any customer may have.
- **The obvious way:** Run it with some numbers and compare the end with a serial run.
- **Where it hurts:** The numbers may fit by luck, and there are endlessly many other ones. Besides, the database does not know what your program calculates.
- **The idea:** Forget the numbers. Look only at the **order** of the reads and writes, and ask which steps may change places without anybody noticing.
:::

:::terms{#terms}
- **Step:** One read or one write of one item by one transaction.
- **Item:** What is read or written, such as an account $A$. In exam questions also $X$, $Y$, $Z$.
- **Conflict:** Two steps whose order can be noticed.
- **Swap:** Two neighbours in the schedule change places.
- **Conflict equivalent:** Swaps lead from one schedule to the other, and no conflict is ever turned round.
:::

## Right by luck

$T_1$ doubles $X$ and $T_2$ adds 100. Both read before the other one writes. Run the same schedule from two different starts.

:::machine{#fig-luck spec="dbms-12-luck" depth="quick"}
:::

- From $X = 0$ the end is 100, as in a serial run. From $X = 50$ it is 150, and the serial runs give 200 or 300.
- So one good run proves nothing. We need a test that holds for **all** values and all calculations.

## Write down only what can matter

What does the database see of a program? It sees who reads or writes which item, and when. The calculation in between stays hidden. So a schedule is written like this:

:::machine{#fig-notation spec="dbms-12-notation" depth="quick"}
:::

1. $r_1(A)$ means that $T_1$ reads $A$. $w_2(B)$ means that $T_2$ writes $B$.
2. $c_1$ is the commit of $T_1$, and $a_1$ its abort.
3. The steps of **one** transaction always keep their own order. The program wants it so.
4. Steps of different transactions can stand in any order. Some of these orders make a difference, and some do not.

Point 4 is the whole lesson. If a swap makes no difference, we may do it on paper. If enough of them turn the mix into a serial run, the mix is right.

:::intuition{#picture title="Keep this picture" depth="quick"}
People in a queue. Two neighbours may change places if it does not matter to them. Two who both want the last cake will never swap. Wherever the queue ends up, those two
stand in the same order as at the start.
:::

:::world{#world}
- **Locks:** A database lets two readers share a row, and lets a writer in alone. This is exactly the table of conflicts below.
- **Processors:** Your computer's chip runs two instructions in another order when they share no value, for the same reason.
- **Git:** Two changes in different files merge by themselves. Two changes of the same line are called a conflict there too.
- **Caution by design:** The test does not know the calculation. It may reject a mix that happens to be right.
:::

## Do these two conflict?

**Picture it:** two people come to the notice board. If both only read, nobody cares who was first. If one of them changes the notice, the reader sees the old or the new text. If both change it,
the last one's text stays.

- Try all pairs. Compare what is read, and what is left behind, for both orders.

:::machine{#fig-pair spec="dbms-12-pair" depth="quick"}
:::

:::note{#rule-conflict title="Rule: three things make a conflict" depth="quick"}
$$p,\, q \text{ conflict} \iff \text{different transactions,}\; \text{the same item,}\; \text{at least one write}$$

Read it as: all three must hold. Two reads never conflict. Different items never conflict. Commits conflict with nothing.
:::

::::example{#ex-table level="medium" title="All conflicts of a schedule" depth="quick"}
Find all conflicts in $r_1(X)\; w_2(X)\; r_2(Y)\; w_1(X)\; w_1(Y)$.

:::step{why="Take one item after the other. On $X$ stand $r_1$, $w_2$, $w_1$."}
$r_1(X)$ with $w_2(X)$, and $w_2(X)$ with $w_1(X)$. The pair $r_1$, $w_1$ belongs to one transaction.
:::

:::step{why="On $Y$ stand $r_2$, $w_1$."}
$r_2(Y)$ with $w_1(Y)$
:::

:::answer
**3 conflicts.** Compare each step with **all** later ones on its item, not only with its neighbour.
:::
::::

Now you: count them.

:::machine{#fig-count spec="dbms-12-count" depth="quick"}
:::

**Spot it:** “do not conflict”, “how many conflicting pairs”, or a statement about two operations on the same data item.

:::trick{#trick-no-write title="No write, no conflict" depth="quick"}
Strike every item that is only read, and every item that only one transaction uses. No conflict can sit there.

- **Works when:** you look for conflicts between transactions.
- **Fails when:** a single write remains. One writer is enough for a conflict with every other transaction that reads the item.
- **Example:** $r_1(X)\; r_2(X)\; w_2(Y)\; w_2(Z)$: nothing is left, so there is no conflict at all.
:::

:::trick{#trick-minus-reads title="All pairs, minus the pairs of reads" depth="quick"}
For one item and two transactions with $a$ and $b$ steps on it, there are $a \cdot b$ pairs. Take away the pairs of two reads.

- **Works when:** two transactions meet at an item. For three, do it for each two of them.
- **Fails when:** you count pairs of **all** steps on the item. Those of one and the same transaction never count.
- **Example:** on $X$: $r_1\, w_1$ and $r_2\, w_2$. That is $2 \cdot 2 - 1 = 3$.
:::

::::example{#ex-reads view="row" level="easy" title="Two readers" adds="equal items alone make no conflict" depth="quick"}
$T_1$ and $T_2$ both read $X$, one directly after the other. Does the order matter?

:::step{why="Nobody changes $X$."}
Both see the same value in either order.
:::

:::answer
**No conflict.** A write is missing.
:::

:::machine{#fig-x-reads spec="dbms-12-ex-reads" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="medium" title="Both read, both write" adds="the full count for the most common case" depth="quick"}
How many conflicts are in $r_1(X)\; r_2(X)\; w_1(X)\; w_2(X)$?

:::step{why="Two steps of each on the same item."}
$2 \cdot 2 = 4$ pairs of different transactions
:::

:::step{why="$r_1$ and $r_2$ only read."}
$4 - 1 = 3$
:::

:::answer
**3**
:::

:::machine{#fig-x-count spec="dbms-12-ex-count" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="gate" title="Three transactions" adds="items that only one transaction uses drop out" depth="quick"}
How many conflicts are in $w_1(X)\; r_2(X)\; r_3(X)\; w_3(Y)\; r_1(Y)\; w_2(Z)$?

:::step{why="$Z$ is used by $T_2$ alone."}
Strike it.
:::

:::step{why="On $X$, one writer meets two readers. The readers do not conflict with each other."}
2 conflicts
:::

:::step{why="On $Y$, $w_3$ meets $r_1$."}
1 conflict
:::

:::answer
**3**
:::

:::machine{#fig-x-three spec="dbms-12-ex-three" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-10" view="row" title="When do they not conflict?" tests="trick-no-write" depth="quick"}
:::
:::practice{id="nx-dbms-12-03-q01" view="row" title="Count the conflicts" depth="quick"}
:::
:::practice{id="nx-dbms-12-03-q02" view="row" title="Which pairs conflict?" depth="quick"}
:::

## Are these schedules conflict equivalent?

**Picture it:** somebody shows you two lists with the same steps in different orders. Would anybody ever see a difference?

You could swap neighbours, one pair after the other, until the first list looks like the second. If a conflict stands in the way, no detour helps.

- Choose the goal, and watch which swaps are allowed.

:::machine{#fig-walk spec="dbms-12-walk" depth="quick"}
:::

You need not really do the swaps. A swap never turns a conflict round. So it is enough to compare the conflicts:

:::note{#rule-equivalent title="Rule: the same steps, and every conflict the same way round" depth="quick"}
$$S \equiv S' \iff \text{for every conflict } (p, q):\; p \text{ before } q \text{ in } S \text{ and in } S'$$

Read it as: write down the conflicts of $S$ with their order. $S'$ is conflict equivalent to $S$ exactly when it keeps every one of them.
:::

:::proof{#why-enough of="that comparing the conflicts is enough" depth="deep"}
**Swaps keep conflicts.** A swap changes the order of two neighbours only, and these two do not conflict.

**Kept conflicts allow the swaps.** Let $p$ be the first step of $S'$. Which steps stand before $p$ in $S$? None of the same transaction, because both schedules keep the program's order. And none that
conflicts with $p$, because in $S'$ it stands after $p$, and all conflicts agree. So $p$ can be swapped to the front of $S$, one place at a time. Leave $p$ aside and do the same with the rest.
:::

::::example{#ex-same level="medium" title="Compare the conflicts" depth="quick"}
Is $S' = r_2(X)\; w_1(Y)\; r_1(X)\; w_2(Y)$ conflict equivalent to $S = w_1(Y)\; r_2(X)\; w_2(Y)\; r_1(X)$?

:::step{why="$X$ is only read. On $Y$ both write."}
The only conflict of $S$: $w_1(Y)$ before $w_2(Y)$.
:::

:::step{why="Look for it in $S'$."}
$w_1(Y)$ stands before $w_2(Y)$ as well.
:::

:::answer
**Yes.**
:::
::::

**Spot it:** one schedule on top, four below, and “which is conflict equivalent to $S$?”. Or serial orders such as $T_1\, T_3\, T_2$ as options.

:::trick{#trick-one-turned title="Strike with one single conflict" depth="quick"}
Take one conflict of the given schedule, and look only at these two steps in every option. An option that turns it round is out.

- **Works when:** you strike options. Then take the next conflict.
- **Fails when:** you stop after one conflict that fits. For a “yes”, **all** of them must be kept.
- **Example:** $w_3(Y)$ stands before $r_2(Y)$. Every option with $T_2$ before $T_3$ is out.
:::

:::trick{#trick-item-lines title="One line for each item" depth="quick"}
Write for each item only its own steps, in their order: $A\colon r_2\, w_2\, w_3$. Two schedules are equivalent when all lines agree, up to neighbouring reads.

- **Works when:** both schedules hold the same steps and keep each program's order.
- **Fails when:** you treat $r_1\, r_2$ and $r_2\, r_1$ as different. Neighbouring reads may stand either way.
- **Example:** $A\colon r_2\, w_2\, w_3$ and $A\colon r_2\, w_3\, w_2$ differ in a conflict.
:::

::::example{#ex-far view="row" level="easy" title="Three swaps to a serial run" adds="without conflicts every order can be reached" depth="quick"}
Can $r_1(X)\; r_2(Y)\; w_1(X)\; w_2(Y)$ be turned into $T_2$ then $T_1$?

:::step{why="$T_1$ uses only $X$, $T_2$ only $Y$."}
There is no conflict at all.
:::

:::answer
**Yes**, and into $T_1$ then $T_2$ too.
:::

:::machine{#fig-x-far spec="dbms-12-ex-far" depth="quick"}
:::
::::

::::example{#ex-blocked view="row" level="medium" title="One write in the way" adds="one conflict is enough for a no" depth="quick"}
Is $w_2(X)\; r_1(X)\; r_1(Y)$ conflict equivalent to $r_1(X)\; w_2(X)\; r_1(Y)$?

:::step{why="In the second one, $T_1$ reads $X$ before $T_2$ writes it. In the first one, after."}
The conflict is turned round.
:::

:::answer
**No.** $T_1$ would read another value.
:::

:::machine{#fig-x-blocked spec="dbms-12-ex-blocked" depth="quick"}
:::
::::

::::example{#ex-items view="row" level="gate" title="Two long schedules" adds="compare item by item instead of swapping" depth="quick"}
$S = r_2(A)\; w_1(B)\; w_2(A)\; r_3(B)\; r_1(A)$. Which are equivalent to $S$?
(a) $w_1(B)\; r_3(B)\; r_2(A)\; w_2(A)\; r_1(A)$, (b) $r_2(A)\; w_2(A)\; r_3(B)\; w_1(B)\; r_1(A)$

:::step{why="The lines of $S$."}
$A\colon r_2\, w_2\, r_1$ and $B\colon w_1\, r_3$
:::

:::step{why="The lines of (a) are the same. In (b), $B$ reads $r_3\, w_1$."}
(a) agrees, (b) does not.
:::

:::answer
**Only (a).**
:::

:::machine{#fig-x-items spec="dbms-12-ex-items" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-36" view="row" title="Which serial orders fit?" tests="trick-one-turned" depth="quick"}
:::
:::pyq{id="cse-2020-cs-37" view="row" title="Four tables of steps" tests="trick-one-turned" depth="quick"}
:::
:::pyq{id="it-2008-it-63" view="row" title="Three schedules, two by two" tests="trick-item-lines" depth="quick"}
:::

:::note{#note-2008 title="GATE IT 2008, Q63: a scan that cannot be read" depth="quick"}
The schedules of this question are not readable in the paper that we have. They are taken from a copy on the web. With them, the published answer D is right.
:::

:::practice{id="nx-dbms-12-03-q03" view="row" title="Find the equivalent one" depth="quick"}
:::
:::practice{id="nx-dbms-12-03-q04" view="row" title="The fewest swaps" depth="quick"}
:::
:::practice{id="nx-dbms-12-03-q05" view="row" title="Four statements about swaps" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A good result from one start proves nothing. Look at the order of the steps.
- Conflict: different transactions, the same item, at least one write.
- Compare each step with **all** later steps on its item.
- Neighbours without a conflict may change places.
- Conflict equivalent: the same steps, and every conflict the same way round.
- One turned conflict is a no. For a yes, check all of them.
:::

Next: draw every conflict as an arrow, and read from the picture if the schedule is right.
