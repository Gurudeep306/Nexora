---
id: counting-schedules
subject: dbms
chapter: transactions
title: Counting schedules
order: 5
prerequisites: [conflict-serializability]
pyq_topics: [db/transactions]
est_minutes: 26
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every schedule, order and count is worked out by _checks/dbms/ch12_lessons.py, ch12_tricks.py and ch12_practice.py from the definitions, not from the rule that the lesson teaches."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (schedules, serial and conflict serializable schedules)."
updated: "2026-12-26"
---

You shuffle two small packs of cards into each other. The red cards keep their order, and so do the black ones. How many different results can come out? With two packs of ten cards there are
already $184756$. Two transactions with ten steps each can be mixed in exactly as many ways, and only some of these are right.

:::why{#why}
- **The problem:** Two programs are given. How many schedules do they have, and how many of these are conflict serializable?
- **The obvious way:** Write all of them down and draw a graph for each one.
- **Where it hurts:** Two programs with only 4 steps each have 70 schedules. In an exam you have three minutes.
- **The idea:** Draw one grid. Every schedule is a way through it, and every conflict is a wall. Then count ways, not schedules.
:::

:::terms{#terms}
- **Mix of two programs:** A schedule that holds all their steps, each program in its own order.
- **Way:** A path through a grid that only goes across or down.
- **$\binom{n}{k}$:** The number of ways to choose $k$ places out of $n$. For example $\binom{4}{2} = 6$.
- **$n!$:** $1 \cdot 2 \cdot 3 \cdots n$, the number of orders of $n$ things.
:::

## One step has three places

Start small. $T_1$ has two steps, $T_2$ has one. Where can the single step go?

:::machine{#fig-riffle spec="dbms-12-riffle" depth="quick"}
:::

- Before, between, or after: 3 mixes. One of them is mixed, and it has a circle.
- With more steps, a list like this grows too fast. We need a picture that holds all mixes at once.

## A mix is a way through a grid

Each step of $T_1$ goes one field across. Each step of $T_2$ goes one field down. Watch how one schedule becomes one way.

:::machine{#fig-small spec="dbms-12-ways-small" depth="quick"}
:::

1. The way along the upper edge and then down is the serial run $T_1$, $T_2$.
2. You can come to a corner from the left or from above. So its number is the **sum of these two neighbours**.
3. The last corner holds the number of all schedules.

A second look at the same thing: the schedule has 4 places. Choose the 2 places for the steps of $T_1$, and the rest is fixed. That is $\binom{4}{2} = 6$.

:::intuition{#picture title="Keep this picture" depth="quick"}
A city with straight streets. $T_1$ wants to go east, $T_2$ wants to go south. Every route from corner to corner is one schedule. A conflict is a building between the streets: pass it on the north side, and $T_1$ was
first there.
:::

:::world{#world}
- **Testing:** Nobody can test all mixes of two real programs. This is why errors of this kind show up only once a month, and never while you look.
- **Databases:** For the same reason a database does not search for good schedules. It uses a rule, such as locks, that lets only good ones happen.
- **Elsewhere:** Shuffled packs, routes in a city and strings with $m$ zeros and $n$ ones are counted by the same number.
:::

## How many schedules are there?

**Picture it:** one row of empty seats, as many as there are steps. $T_1$ picks its seats. Its steps sit down there in their own order, and $T_2$ takes what is left.

So a schedule is fixed as soon as you know which seats belong to $T_1$.

:::machine{#fig-all spec="dbms-12-ways-all" depth="quick"}
:::

:::note{#rule-all title="Rule: choose the places" depth="quick"}
$$\text{all} = \frac{(m + n)!}{m!\; n!} = \binom{m+n}{m} \qquad\qquad \text{serial} = k!$$

Read it as: $m$ and $n$ are the numbers of steps. For more than two transactions, divide by one more factorial for each. With $k$ transactions, $k!$ schedules are serial, however long they are.
:::

::::example{#ex-three-three level="medium" title="Three and three steps" depth="quick"}
$T_1$ and $T_2$ have 3 steps each. How many schedules are there, and how many are not serial?

:::step{why="6 places, and 3 of them belong to $T_1$."}
$\binom{6}{3} = 20$
:::

:::step{why="Two transactions have $2! = 2$ serial orders."}
$20 - 2 = 18$
:::

:::answer
**20 schedules, 18 of them not serial.**
:::
::::

**Spot it:** “How many schedules are possible?”, “how many non-serial schedules?”, with the lengths of the transactions.

:::trick{#trick-places title="Choose the places of the shorter one" depth="quick"}
Take the shorter transaction and choose its places. Few places are quick to work out: $\binom{n}{2} = \frac{n(n-1)}{2}$.

- **Works when:** there are two transactions.
- **Fails when:** you forget a step. If commits are written in the schedule, each one is a step and needs a place too.
- **Example:** 6 and 2 steps: $\binom{8}{2} = 28$.
:::

:::trick{#trick-minus-serial title="Not serial: take away k!" depth="quick"}
Count all, then subtract the serial ones. There are $k!$ of them for $k$ transactions.

- **Works when:** “non-serial” is asked.
- **Fails when:** “not serializable” is asked. Many mixed schedules are serializable.
- **Example:** 3 transactions: subtract 6.
:::

::::example{#ex-two-two view="row" level="easy" title="Four and two steps" adds="the plain use of the rule" depth="quick"}
$T_1$ has 4 steps, $T_2$ has 2. How many schedules are there?

:::step{why="6 places, 2 for $T_2$."}
$\binom{6}{2} = \frac{6 \cdot 5}{2} = 15$
:::

:::answer
**15**
:::

:::machine{#fig-x-two-two spec="dbms-12-ex-two-two" depth="quick"}
:::
::::

::::example{#ex-not-serial view="row" level="medium" title="Four and three, not serial" adds="subtract the two serial ones" depth="quick"}
$T_1$ has 4 steps, $T_2$ has 3. How many schedules are **not** serial?

:::step{why="7 places, 3 for $T_2$."}
$\binom{7}{3} = 35$
:::

:::step{why="$T_1, T_2$ and $T_2, T_1$."}
$35 - 2 = 33$
:::

:::answer
**33**
:::

:::machine{#fig-x-not-serial spec="dbms-12-ex-not-serial" depth="quick"}
:::
::::

::::example{#ex-three-of-two view="row" level="gate" title="Three transactions" adds="divide by one factorial for each transaction" depth="quick"}
Three transactions have 2 steps each. How many schedules are not serial?

:::step{why="All orders of 6 steps, but each transaction keeps its own."}
$\frac{6!}{2!\;2!\;2!} = \frac{720}{8} = 90$
:::

:::step{why="The serial ones."}
$3! = 6$
:::

:::answer
$90 - 6 = $ **84**
:::
::::

:::practice{id="nx-dbms-12-05-q01" view="row" title="Two and five steps" depth="quick"}
:::
:::practice{id="nx-dbms-12-05-q02" view="row" title="Not serial, with three" depth="quick"}
:::

## How many are serializable?

**Picture it:** back to the city. Every pair of steps that conflicts is a building. Pass it on the north side, and $T_1$ comes first there.

A schedule is right when **all** buildings lie on the same side of your way. If you
pass between two of them, you have made a circle.

- So count twice: the ways above all marked fields, and the ways below all of them.

:::machine{#fig-walls spec="dbms-12-walls" depth="quick"}
:::

:::note{#rule-count title="Rule: all conflicts one way, plus all the other way" depth="quick"}
$$\text{serializable} = \#(T_1 \text{ first in every conflict}) + \#(T_2 \text{ first in every conflict})$$

Read it for two transactions with **at least one** conflict: then no schedule is in both groups. Without any conflict every schedule is right, and you count each only once.
:::

::::example{#ex-wall level="medium" title="Eight of twenty" depth="quick"}
$T_1$: $r_1(X)\; w_1(X)\; r_1(Y)$ and $T_2$: $r_2(X)\; w_2(X)\; r_2(Z)$. How many schedules are conflict serializable?

:::step{why="$T_1$ first: its last step on $X$ stands before the first one of $T_2$ on $X$."}
$w_1(X)$ before $r_2(X)$. As $r_2(X)$ starts $T_2$, only $r_1(Y)$ is free: it has 4 places.
:::

:::step{why="$T_2$ first: the same with the names changed."}
Only $r_2(Z)$ is free: 4 places.
:::

:::answer
$4 + 4 = $ **8** of 20
:::
::::

**Spot it:** two programs without a schedule, and “the number of conflict serializable schedules formed by $T_1$ and $T_2$ is …”.

:::trick{#trick-last-first title="Last step on the item against the first" depth="quick"}
“$T_1$ first on $Y$” means: the last conflicting step of $T_1$ stands before the first one of $T_2$. If they are the very last and the very first step of their programs, there is only **one** such schedule.

- **Works when:** both steps stand at the ends of their programs.
- **Fails when:** free steps come after or before them. Those can still be mixed.
- **Example:** $\dots w_1(Y)$ and $r_2(Y) \dots$: 1 schedule with $T_1$ first.
:::

:::trick{#trick-sort title="Sort by what stands before the wall" depth="quick"}
Say $w_2(Y)$ must stand before $r_1(Y)$. Ask how many steps of $T_1$ stand before $w_2(Y)$. For each number, multiply the mixes in front of it by the mixes behind it, and add up.

- **Works when:** there is one shared item, so one single condition.
- **Fails when:** several conditions hold at once. Then fill the grid.
- **Example:** 0, 1 or 2 steps before: $15 + 20 + 18 = 53$ in the GATE question below.
:::

::::example{#ex-late-item view="row" level="easy" title="One conflict only" adds="one wall can always be passed" depth="quick"}
$T_1$: $r_1(Y)\; w_1(X)$ and $T_2$: $r_2(Z)\; w_2(X)$. How many of the 6 schedules are conflict serializable?

:::step{why="Only $w_1(X)$ and $w_2(X)$ conflict."}
One conflict gives one arrow, never a circle.
:::

:::answer
**All 6**: 3 with $T_1$ first and 3 with $T_2$ first.
:::

:::machine{#fig-x-late-item spec="dbms-12-ex-late-item" depth="quick"}
:::
::::

::::example{#ex-corner view="row" level="medium" title="Last against first" adds="one group can be tiny and the other one large" depth="quick"}
$T_1$: $r_1(X)\; r_1(Y)\; w_1(Y)$ and $T_2$: $r_2(Y)\; w_2(Y)\; r_2(Z)$. How many of the 20 are conflict serializable?

:::step{why="$T_1$ first: $w_1(Y)$ ends $T_1$, $r_2(Y)$ starts $T_2$."}
1 schedule
:::

:::step{why="$T_2$ first: $w_2(Y)$ before $r_1(Y)$, with 0 or 1 step of $T_1$ in front."}
$1 \cdot \binom{4}{1} + 2 \cdot \binom{3}{1} = 4 + 6 = 10$
:::

:::answer
$1 + 10 = $ **11**
:::

:::machine{#fig-x-corner spec="dbms-12-ex-corner" depth="quick"}
:::
::::

::::example{#ex-two-items view="row" level="gate" title="Two shared items" adds="two conditions hold at the same time" depth="quick"}
$T_1$: $r_1(X)\; w_1(X)\; r_1(Y)\; w_1(Y)$, and $T_2$ does the same steps. How many of the 70 are conflict serializable?

:::step{why="$T_1$ first on $X$ and on $Y$: $w_1(X)$ before $r_2(X)$, $w_1(Y)$ before $r_2(Y)$."}
$T_1$'s first two steps come first, $T_2$'s last two come last.
:::

:::step{why="In the middle, $r_1(Y)\, w_1(Y)$ and $r_2(X)\, w_2(X)$ can be mixed freely."}
$\binom{4}{2} = 6$
:::

:::step{why="$T_2$ first gives the same number."}
$6 + 6$
:::

:::answer
**12**
:::

:::machine{#fig-x-two-items spec="dbms-12-ex-two-items" depth="quick"}
:::
::::

:::pyq{id="cse-2017-2-cs-44" view="row" title="One shared item, two times four steps" tests="trick-last-first" depth="quick"}
:::
:::practice{id="nx-dbms-12-05-q03" view="row" title="Three and two steps" depth="quick"}
:::
:::practice{id="nx-dbms-12-05-q04" view="row" title="They share only B" depth="quick"}
:::
:::practice{id="nx-dbms-12-05-q05" view="row" title="True for every two programs" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A schedule of two programs is a way through a grid: across for $T_1$, down for $T_2$.
- All: $\binom{m+n}{m}$. Serial: $k!$. Not serial: the difference.
- More transactions: divide $(\text{all steps})!$ by the factorial of each length.
- Conflicts are walls. Right ways have all walls on one side.
- Add “$T_1$ first everywhere” and “$T_2$ first everywhere”.
- No conflict at all: every schedule is right, counted once.
:::

Next: schedules that the graph refuses, and that are right all the same.
