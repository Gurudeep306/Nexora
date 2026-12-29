---
id: conflict-serializability
subject: dbms
chapter: transactions
title: The precedence graph
order: 4
prerequisites: [conflicts]
pyq_topics: [db/transactions]
est_minutes: 38
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every schedule, order and count is worked out by _checks/dbms/ch12_lessons.py, ch12_tricks.py and ch12_practice.py from the definitions, not from the rule that the lesson teaches."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (conflict operations, conflict equivalence, serializability)."
updated: "2026-12-29"
---

Three programs work for train 29101 tonight. Selling comes before the seat chart, which prints what was sold. The chart comes before the refunds, which read it. And the
refunds come before the selling, because they free the seats. Each wish alone is fine. Together they run in a circle. No order fits. A mixed schedule breaks the same way.

:::why{#why}
- **The problem:** You have a mixed schedule and want to know whether **some** serial order is conflict equivalent to it.
- **The obvious way:** Swap neighbours until the transactions stand one after the other.
- **Where it hurts:** A real schedule has hundreds of steps. And if you get stuck, you do not know whether another way would have worked. With 5 transactions there are already $5! = 120$ orders to aim at.
- **The idea:** Every conflict says who must come first. Draw it as an arrow. The question becomes: can all arrows point forward?
:::

:::terms{#terms}
- **Conflict serializable:** Conflict equivalent to at least one serial schedule.
- **Precedence graph:** One node for each transaction, and an arrow $T_i \to T_j$ when a step of $T_i$ stands before a conflicting step of $T_j$. Also called conflict graph.
- **Circle:** A way along the arrows that comes back to its start. Books say **cycle**.
- **Topological order:** A line of all nodes in which every arrow points forward.
:::

## Undo the mix by hand

The two changes of fare again: $T_1$ takes 100 rupees off, $T_2$ adds 10%. In the last lesson, swaps of neighbours without a conflict brought all of $T_1$ to the front:

$$r_1(A)\; w_1(A)\; r_2(A)\; w_2(A)\; r_1(B)\; w_1(B)\; r_2(B)\; w_2(B)$$
$$\downarrow \text{ 4 swaps}$$
$$r_1(A)\; w_1(A)\; r_1(B)\; w_1(B)\; r_2(A)\; w_2(A)\; r_2(B)\; w_2(B)$$

- $r_1(B)$ passes two steps of $T_2$ on $A$, and so does $w_1(B)$. The mix is as good as $T_1$ then $T_2$, for every fare.
- But why did we aim at $T_1$ first? Because $r_1(A)$ stands before $w_2(A)$, and no swap can ever change that.

## Every conflict is a sentence

Read each conflict as a sentence: “$T_1$ must come before $T_2$”. Then there is nothing left to swap.

:::machine{#fig-arrow spec="dbms-12-arrow" depth="quick"}
:::

1. In the first mix all sentences say the same. One arrow, one order.
2. In the second mix one sentence says $T_1$ before $T_2$, another one $T_2$ before $T_1$. **No order can obey both.**
3. The number of conflicts does not matter. Five equal sentences are one arrow.

With three transactions, two sentences may never contradict each other directly. The trouble can still run round through all three, as with the three programs of tonight.

:::intuition{#picture title="Keep this picture" depth="quick"}
Each arrow is a wish “me before you”. Put the people in a line. If all wishes point to the right, the line is your serial order. If the wishes run in a circle, no line in the world will do.
:::

:::world{#world}
- **PostgreSQL:** Its strictest setting watches for a dangerous pattern of such arrows while programs run, and aborts one of them.
- **Building software:** A build tool compiles file $A$ before file $B$ when $B$ needs it. A circle there gives the message “circular dependency”.
- **Course plans:** “Algorithms before Databases” is an arrow. A plan for your semesters is a topological order.
- **Deadlocks:** The same test, on another graph, finds transactions that wait for each other. That is a later chapter.
:::

## Serializable or not?

**Picture it:** you go through the schedule once with a pencil. For each step you look down its item: does a later step of somebody else conflict with it? Then you draw an arrow.

At the end you look at the picture, not at the schedule.

- The second schedule has the same steps. One of them has moved, and the circle opens.

:::machine{#fig-graph spec="dbms-12-graph" depth="quick"}
:::

:::note{#rule-graph title="Rule: no circle, and it is right" depth="quick"}
$$S \text{ is conflict serializable} \iff \text{its precedence graph}\; \text{has no circle}$$

Read it in both directions. A circle is a certain no. No circle is a certain yes, and the graph even tells you the order. Draw an arrow for **every** conflict, not only between neighbours.
:::

:::proof{#why-graph of="both directions" depth="deep"}
**A circle means no.** Swaps never turn a conflict round. So in an equivalent serial schedule every arrow $T_i \to T_j$ still has $T_i$ before $T_j$. Along a circle, $T_1$ would have to stand before itself.

**No circle means yes.** In a graph without a circle some node has no arrow coming in: walk backwards along arrows, and since you never come back to a node, you must stop. Call it $T$. Nothing that stands before
a step of $T$ conflicts with that step. So all steps of $T$ can be swapped to the front. Take $T$ away. The rest has no circle either, so go on in the same way. In the end the schedule is serial.
:::

::::example{#ex-draw level="medium" title="From the steps to the graph" depth="quick"}
Is $r_1(A)\; w_2(A)\; r_2(B)\; w_3(B)\; r_1(C)\; w_3(C)$ conflict serializable?

:::step{why="Item $A$: $r_1$ before $w_2$."}
$T_1 \to T_2$
:::

:::step{why="Item $B$: $r_2$ before $w_3$."}
$T_2 \to T_3$
:::

:::step{why="Item $C$: $r_1$ before $w_3$."}
$T_1 \to T_3$
:::

:::answer
All arrows point forward in the line $T_1, T_2, T_3$. No circle: **yes**.
:::
::::

**Spot it:** “Which of the following schedules is conflict serializable?”. In GATE, “serializable” alone nearly always means this test.

:::trick{#trick-two-first title="Two transactions: who is first on each item?" depth="quick"}
For each shared item, note who comes first. All items must give the same name. Two names mean a circle.

- **Works when:** only two transactions meet at these items.
- **Fails when:** three or more take part. Each two can agree, and the circle still runs through all three.
- **Example:** $r_1(Y)$ before $w_2(Y)$, but $r_2(X)$ before $w_1(X)$: circle.
:::

:::trick{#trick-sandwich title="A foreign write in between" depth="quick"}
Look at one item. If a write of $T_2$ stands between two steps of $T_1$, there is a circle at once. The same holds for a foreign read between two writes.

- **Works when:** you find such a place: the answer is no.
- **Fails when:** you find none. The circle may use two items, so then draw the graph.
- **Example:** $r_1(X)\; w_2(X)\; r_1(X)$: $T_1 \to T_2$ and $T_2 \to T_1$.
:::

::::example{#ex-one-item view="row" level="easy" title="One item, two writers" adds="a circle needs only one single item" depth="quick"}
Is $r_1(X)\; r_2(X)\; w_1(X)\; w_2(X)$ conflict serializable?

:::step{why="$w_1$ stands between $r_2$ and $w_2$."}
$T_2 \to T_1$ and $T_1 \to T_2$
:::

:::answer
**No.** It is the lost update of the lesson before the last.
:::
::::

::::example{#ex-same-way view="row" level="medium" title="Mixed, and still right" adds="much mixing is no sign of a circle" depth="quick"}
Is $r_2(X)\; r_1(Y)\; w_2(X)\; r_1(X)\; w_1(Y)\; w_1(X)$ conflict serializable?

:::step{why="$Y$ is used by $T_1$ alone."}
Strike $Y$.
:::

:::step{why="On $X$, both steps of $T_2$ stand before both steps of $T_1$."}
Only $T_2 \to T_1$
:::

:::answer
**Yes**, as $T_2$ then $T_1$, although $T_1$ was in the middle all the time.
:::

:::machine{#fig-x-same-way spec="dbms-12-ex-same-way" depth="quick"}
:::
::::

::::example{#ex-triangle view="row" level="gate" title="A circle of three" adds="no two transactions contradict each other, and still it is wrong" depth="quick"}
Is $r_1(X)\; r_2(Y)\; w_2(X)\; r_3(Z)\; w_3(Y)\; w_1(Z)$ conflict serializable?

:::step{why="$X$, then $Y$."}
$T_1 \to T_2$ and $T_2 \to T_3$
:::

:::step{why="$Z$: $r_3$ before $w_1$."}
$T_3 \to T_1$ closes the circle.
:::

:::answer
**No.**
:::

:::machine{#fig-x-triangle spec="dbms-12-ex-triangle" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-43" view="row" title="One of four, with commits" tests="trick-sandwich" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-32" view="row" title="Two schedules, one circle" tests="trick-two-first" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-29" view="row" title="Three transactions, one item" tests="trick-sandwich" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-29" view="row" title="Three programs, two mixes" tests="trick-sandwich" depth="quick"}
:::
:::pyq{id="cse-2009-cs-43" view="row" title="Four schedules of two programs" tests="trick-two-first" depth="quick"}
:::
:::pyq{id="cse-2007-cs-64" view="row" title="The older twin of 2021" tests="trick-two-first" depth="quick"}
:::
:::pyq{id="it-2004-it-77" view="row" title="With calculations in between" tests="trick-sandwich" depth="quick"}
:::
:::pyq{id="cse-2003-cs-87" view="row" title="Thirteen steps on three items" tests="trick-two-first" depth="quick"}
:::
:::pyq{id="cse-1999-a-31" view="row" title="Serializable, and allowed by locks?" tests="trick-two-first" depth="quick"}
:::

:::note{#note-1999 title="GATE CSE 1999: what 2PL has to do with it" depth="quick"}
2PL is a way of locking that you meet in the next chapter. Here you need one fact only: it lets nothing through that is not conflict serializable.
:::

:::practice{id="nx-dbms-12-04-q01" view="row" title="Find the right one" depth="quick"}
:::
:::practice{id="nx-dbms-12-04-q02" view="row" title="Count the arrows" depth="quick"}
:::

## Which serial order?

**Picture it:** the graph has no circle, and now you want the line itself.

Think of people who leave a room. Only somebody for whom nobody else has to go first may leave. When they are gone, their wishes are gone with
them, and the next one is free.

- In the second schedule two are free at the same time. Then more than one order is right.

:::machine{#fig-order spec="dbms-12-order" depth="quick"}
:::

:::note{#rule-order title="Rule: each line in which all arrows point forward" depth="quick"}
$$\text{equivalent serial orders} = \text{topological orders of the graph}$$

Read it as: take a node without an arrow coming in, write it down, take it away with its arrows, and go on. Where you had a choice, each choice gives a right order.
:::

::::example{#ex-line level="medium" title="Who may go first?" depth="quick"}
$S = w_1(X)\; r_3(X)\; w_2(Y)\; r_3(Y)$. Which serial orders are equivalent to $S$?

:::step{why="On $X$ $T_1$ is before $T_3$, on $Y$ $T_2$ is before $T_3$."}
$T_1 \to T_3$ and $T_2 \to T_3$
:::

:::step{why="$T_1$ and $T_2$ are both free at the start. No arrow joins them."}
Either one may go first, and $T_3$ goes last.
:::

:::answer
**$T_1, T_2, T_3$ and $T_2, T_1, T_3$.**
:::
::::

Now you:

:::machine{#fig-try spec="dbms-12-try" depth="quick"}
:::

**Spot it:** serial orders as options, such as $T_1 \to T_3 \to T_2$. Here the arrows of the option are only the order in time.

:::trick{#trick-strike title="Find one arrow, strike the options" depth="quick"}
You do not need the whole graph. Take one conflict, and strike each option that has the two in the wrong order. Repeat until one is left.

- **Works when:** exactly one option is right.
- **Fails when:** several may be right, or “not serializable” is an option. Then you need all arrows.
- **Example:** $w_3(y)$ before $r_4(y)$ strikes every order with $T_4$ before $T_3$.
:::

:::trick{#trick-start title="Who has no arrow coming in?" depth="quick"}
Only such a transaction can stand first. If there is just one, every option with another start is out.

- **Works when:** exactly one node is free at the start.
- **Fails when:** two are free. Then different starts are right.
- **Example:** in $T_1 \to T_3 \to T_2$ only $T_1$ can start.
:::

::::example{#ex-chain view="row" level="easy" title="A chain of three" adds="a chain leaves no choice" depth="quick"}
Which serial orders are equivalent to $w_3(X)\; r_1(X)\; w_1(Y)\; r_2(Y)$?

:::step{why="$X$, then $Y$."}
$T_3 \to T_1 \to T_2$
:::

:::answer
**Only $T_3, T_1, T_2$.**
:::
::::

::::example{#ex-free view="row" level="medium" title="One stands alone" adds="without arrows it may stand anywhere" depth="quick"}
How many serial orders are equivalent to $r_1(X)\; r_3(Z)\; w_2(X)\; w_3(Z)$?

:::step{why="Only $X$ is shared."}
$T_1 \to T_2$, and $T_3$ has no arrow.
:::

:::step{why="$T_3$ can go to the front, the middle or the end."}
3 places
:::

:::answer
**3**
:::

:::machine{#fig-x-free spec="dbms-12-ex-free" depth="quick"}
:::
::::

::::example{#ex-four view="row" level="gate" title="Four transactions" adds="two free nodes in the middle of the line" depth="quick"}
How many serial orders are equivalent to $w_1(X)\; r_2(X)\; r_4(X)\; w_2(Y)\; w_4(Z)\; r_3(Y)\; r_3(Z)$?

:::step{why="$X$: $T_1$ before both readers. $Y$ and $Z$: $T_3$ reads what $T_2$ and $T_4$ wrote."}
$T_1 \to T_2 \to T_3$ and $T_1 \to T_4 \to T_3$
:::

:::step{why="$T_1$ is first and $T_3$ last. $T_2$ and $T_4$ share no arrow."}
$T_1, T_2, T_4, T_3$ or $T_1, T_4, T_2, T_3$
:::

:::answer
**2**
:::

:::machine{#fig-x-four spec="dbms-12-ex-four" depth="quick"}
:::
::::

:::pyq{id="cse-2022-cs-29" view="row" title="Four transactions, two items" tests="trick-strike" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-22" view="row" title="Which walk gives the serial order?" tests="rule-order" depth="quick"}
:::
:::pyq{id="cse-2010-cs-42" view="row" title="The correct serialization" tests="trick-start" depth="quick"}
:::
:::practice{id="nx-dbms-12-04-q03" view="row" title="Which orders fit?" depth="quick"}
:::
:::practice{id="nx-dbms-12-04-q04" view="row" title="How many orders fit?" depth="quick"}
:::

## Is any mixed run right?

**Picture it:** now you do not get a schedule. You get two programs, and the question is what happens in **every** way to mix them. Trying all of them is possible for tiny programs. For bigger ones, look where the conflicts
sit inside the programs.

:::machine{#fig-mixes spec="dbms-12-mixes" depth="quick"}
:::

- $T_1$ begins with the read of $P$ that $T_2$ destroys with its **last** step, and the other way round.
- As soon as both have begun before either has ended, both arrows are there.

:::note{#rule-mixed title="Rule: first step against last step" depth="quick"}
If the first step of each program conflicts with the last step of the other one, then **only the serial runs** are conflict serializable. In every other run both first steps stand before both last steps, and that makes
a circle.
:::

::::example{#ex-every level="medium" title="Six mixes, two of them right" depth="quick"}
$T_1$: $r_1(P)\; w_1(Q)$ and $T_2$: $r_2(Q)\; w_2(P)$. How many of the 6 mixes are conflict serializable?

:::step{why="$r_1(P)$ is first in $T_1$, $w_2(P)$ last in $T_2$."}
Mixed, $T_1 \to T_2$ is always there.
:::

:::step{why="$r_2(Q)$ is first in $T_2$, $w_1(Q)$ last in $T_1$."}
Mixed, $T_2 \to T_1$ is always there too.
:::

:::answer
Only the two serial runs: **2**.
:::
::::

**Spot it:** “any non-serial interleaving of $T_1$ and $T_2$ leads to …”, with two short programs.

:::trick{#trick-ends title="Compare the ends of the programs" depth="quick"}
Write down the first and the last step of both programs. First of one against last of the other: do both pairs conflict? Then every mixed run has a circle.

- **Works when:** both pairs conflict.
- **Fails when:** one of them does not. Some mixes may be right then: $w_1(X)\, w_1(Y)$ with $w_2(X)\, w_2(Y)$ has 4 right ones of 6.
- **Example:** $r_1(P) \dots w_1(Q)$ and $r_2(Q) \dots w_2(P)$.
:::

::::example{#ex-apart view="row" level="easy" title="Nothing in common" adds="without a conflict every mix is right" depth="quick"}
$T_1$: $r_1(X)\; w_1(X)$ and $T_2$: $r_2(Y)\; w_2(Y)$. How many of the 6 mixes are conflict serializable?

:::step{why="They share no item."}
There is never an arrow.
:::

:::answer
**All 6**
:::

:::machine{#fig-x-apart spec="dbms-12-ex-apart" depth="quick"}
:::
::::

::::example{#ex-writers view="row" level="medium" title="The same two items" adds="some mixed runs are right" depth="quick"}
$T_1$: $w_1(X)\; w_1(Y)$ and $T_2$: $w_2(X)\; w_2(Y)$. How many of the 6 mixes are conflict serializable?

:::step{why="$T_1$ must be first on both items: $w_1(X)$ before $w_2(X)$, and $w_1(Y)$ before $w_2(Y)$."}
2 mixes
:::

:::step{why="The same with $T_2$ first."}
2 more
:::

:::answer
**4**
:::

:::machine{#fig-x-writers spec="dbms-12-ex-writers" depth="quick"}
:::
::::

::::example{#ex-ends view="row" level="gate" title="Only the ends matter" adds="the rule for programs of different length" depth="quick"}
$T_1$: $r_1(A)\; r_1(B)\; w_1(B)$ and $T_2$: $r_2(B)\; w_2(A)$. How many of the 10 mixes are conflict serializable?

:::step{why="First of $T_1$ and last of $T_2$: $r_1(A)$ and $w_2(A)$."}
They conflict.
:::

:::step{why="First of $T_2$ and last of $T_1$: $r_2(B)$ and $w_1(B)$."}
They conflict.
:::

:::answer
Only the serial runs: **2**.
:::
::::

:::pyq{id="cse-2012-cs-27" view="row" title="Any non-serial interleaving" tests="trick-ends" depth="quick"}
:::
:::practice{id="nx-dbms-12-04-q05" view="row" title="Two readers of X" depth="quick"}
:::

## Move a step, move an arrow

The discount and the meal again, now with their graph. Solve the three tasks. The last one is the surprise.

:::machine{#fig-move spec="dbms-12-move-graph" depth="quick"}
:::

- An arrow turns round only when two **conflicting** steps change places.
- The graph never lets a wrong mix pass. The price: it also refuses some mixes that happen to end right.

## Try your own schedule

Type any schedule that you meet, and compare the graph with yours.

:::machine{#fig-lab spec="dbms-12-lab" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Each conflict is an arrow from the earlier to the later transaction.
- No circle: conflict serializable. A circle: not.
- A foreign write between two steps on one item is a circle at once.
- Two transactions: the same one must be first on every shared item.
- The serial orders are all lines in which every arrow points forward.
- If both first steps conflict with the other last step, only serial runs are right.
:::

Next: how many schedules are there at all, and how many of them are right?
