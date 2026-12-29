---
id: view-serializability
subject: dbms
chapter: transactions
title: View serializability
order: 6
prerequisites: [conflict-serializability]
pyq_topics: []
est_minutes: 26
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every schedule, order and count is worked out by _checks/dbms/ch12_lessons.py, ch12_tricks.py and ch12_practice.py from the definitions, not from the rule that the lesson teaches."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (view equivalence, view serializability, blind writes)."
updated: "2026-12-29"
---

Two clerks change the same fare. One sets it to 1500, the other to 1550, and they argue who was first. Then the head office sets it to 1600. Does it still matter who was first? For every passenger who looks at
the fare, it does not. But the precedence graph would go on arguing.

:::why{#why}
- **The problem:** The precedence graph refuses some schedules that nobody could ever tell from a serial run.
- **The obvious way:** Trust the graph, and call these schedules wrong.
- **Where it hurts:** A “no” of the graph is then not the whole truth. Exam questions ask exactly for this gap.
- **The idea:** Do not ask who was first at every step. Ask only what can be **seen**: which value each read gets, and which value stays at the end.
:::

:::terms{#terms}
- **Reads from:** $T_2$ reads $X$ from $T_1$ when the value it gets was written by $T_1$.
- **First read:** A read that gets the value from before the schedule, because nobody has written yet.
- **Final write:** The last write of an item. Its value stays.
- **Blind write:** A write of $X$ by a transaction that has not read $X$ before.
- **View equivalent:** All reads see the same, and the same writes stay.
:::

## The last one covers all

$X$ is the 3A fare of train 29417. $T_1$ adds 40 rupees for a meal. $T_2$ and $T_3$ set a new fare without looking at the old one.

:::machine{#fig-blind spec="dbms-12-blind-run" depth="quick"}
:::

- The write of $T_2$ stands between the read and the write of $T_1$. The graph has a circle, so it says no.
- But $T_1$ read the first value, as if it had run first. And at the end stands the 1600 of $T_3$, as if it had run last. Nobody has ever read the 1500 of $T_2$.

## What can be seen?

What would you have to write down, so that nobody could find a difference to a serial run?

:::machine{#fig-sight spec="dbms-12-sight" depth="quick"}
:::

1. For each read: who wrote the value that it gets? If every read gets the same value, every program calculates the same.
2. For each item: who writes last? If the same writes stay, the database is the same.
3. Everything else is hidden. A value that nobody reads and that is written over leaves no trace.

:::intuition{#picture title="Keep this picture" depth="quick"}
Wet paint. You can only see the coat that somebody looked at, and the last one. Coats in between may have come in any order.
:::

:::world{#world}
- **Real databases** do not use this test. To find out if a schedule is view serializable is an NP-complete problem: for many transactions no quick way is known.
- **They use the stricter one:** Locks give conflict serializable schedules only. Some harmless mixes are refused, and that is the price for a quick test.
- **Caches:** Storage systems use the same idea. A block that is written twice before anybody reads it goes to the disk only once.
:::

## Is the view the same?

**Picture it:** two people tell you the story of the same evening. You do not compare every minute. You ask three things: who saw the first state, who heard what from whom, and who had the last word.

If all three agree, it is the same story for you.

- Go through the table line by line. One line that differs is enough for a no.

:::machine{#fig-same spec="dbms-12-same-view" depth="quick"}
:::

:::note{#rule-view title="Rule: three things must agree" depth="quick"}
Two schedules with the same steps are **view equivalent** when, for every item $X$,

1. the same reads get the **first** value of $X$,
2. every other read of $X$ gets its value from the **same write**,
3. the **final write** of $X$ is the same.

A schedule is **view serializable** when it is view equivalent to some serial one.
:::

::::example{#ex-table level="medium" title="Which serial order looks the same?" depth="quick"}
$S = r_2(X)\; w_1(X)\; r_3(X)\; w_3(Y)\; w_2(Y)$. To which serial order is $S$ view equivalent?

:::step{why="Rule 1: $T_2$ gets the first value of $X$."}
$T_2$ stands before $T_1$.
:::

:::step{why="Rule 2: $T_3$ reads the $X$ of $T_1$."}
$T_1$ stands before $T_3$.
:::

:::step{why="Rule 3: the final write of $Y$ belongs to $T_2$."}
$T_2$ must stand after $T_3$. But $T_2$ must be before $T_1$, and $T_1$ before $T_3$.
:::

:::answer
**To none.** $S$ is not view serializable.
:::
::::

**Spot it:** “view equivalent”, “reads the initial value”, or a table of reads and writes with the question which serial schedule gives the same result.

:::trick{#trick-look-back title="From each read, look back to the nearest write" depth="quick"}
Stand on a read of $X$ and go back. The first write of $X$ that you meet is the one it reads from. If you meet none, it is a first read.

- **Works when:** the transactions before it have not aborted.
- **Fails when:** that writer aborted in between. Its value is gone, so go back further.
- **Example:** $w_1(X)\; w_2(X)\; r_3(X)$: $T_3$ reads from $T_2$, never from $T_1$.
:::

:::trick{#trick-fix-ends title="Fix the first and the last place first" depth="quick"}
A first read of $X$ stands before all other writers of $X$. The final writer of $X$ stands after all other writers of $X$. This strikes most serial orders at once.

- **Works when:** you strike orders.
- **Fails when:** you stop there. An order can pass both and still give a middle read the wrong value.
- **Example:** $r_1(X)$ is a first read and $w_3(X)$ the final write: only $T_1, T_2, T_3$ is left.
:::

::::example{#ex-initial view="row" level="easy" title="Who reads the old value?" adds="a first read already fixes the order" depth="quick"}
To which serial order is $r_1(X)\; w_2(X)$ view equivalent?

:::step{why="$T_1$ gets the first value."}
$T_1$ must stand before $T_2$, who writes $X$.
:::

:::answer
**$T_1$, then $T_2$.** In the other order, $T_1$ would read the value of $T_2$.
:::

:::machine{#fig-x-initial spec="dbms-12-ex-initial" depth="quick"}
:::
::::

::::example{#ex-last view="row" level="medium" title="Two last writers" adds="without a single read it can still go wrong" depth="quick"}
Is $w_1(X)\; w_2(X)\; w_2(Y)\; w_1(Y)$ view serializable?

:::step{why="Nobody reads. So only the final writes count."}
$T_2$ is last on $X$, $T_1$ is last on $Y$.
:::

:::step{why="In a serial run, one of them is last on both."}
Neither order fits.
:::

:::answer
**No.**
:::

:::machine{#fig-x-last spec="dbms-12-ex-last" depth="quick"}
:::
::::

::::example{#ex-two-mixes view="row" level="gate" title="Compare two mixes" adds="neither of the two has to be serial" depth="quick"}
$S = w_1(X)\; r_2(X)\; w_2(Y)\; w_1(Y)\; w_3(Y)$. Is $S' = w_1(X)\; r_2(X)\; w_1(Y)\; w_2(Y)\; w_3(Y)$ view equivalent to $S$?

:::step{why="Look back from the only read."}
In both, $T_2$ reads $X$ from $T_1$.
:::

:::step{why="Final writes: $X$ by $T_1$, $Y$ by $T_3$."}
The same in both.
:::

:::answer
**Yes**, although $w_1(Y)$ and $w_2(Y)$ have changed places. They are not conflict equivalent.
:::
::::

:::practice{id="nx-dbms-12-06-q01" view="row" title="Which one looks the same?" depth="quick"}
:::
:::practice{id="nx-dbms-12-06-q02" view="row" title="How many orders look the same?" depth="quick"}
:::

## View serializable though there is a cycle?

**Picture it:** your graph has a circle, and the option says “not serializable”. Is that the last word? It depends on one kind of step.

Search for a write without a read before it. If there is one, the circle may be harmless. If there is none, it is not.

- With $T_3$, the last coat covers the quarrel. Take $T_3$ away, and the circle hurts.

:::machine{#fig-circle spec="dbms-12-circle" depth="quick"}
:::

:::note{#rule-inside title="Rule: conflict inside view" depth="quick"}
$$\text{conflict serializable} \;\Longrightarrow\; \text{view serializable}$$

Read it one way only. The other way fails, and whenever it fails there is a **blind write**. If nobody writes blindly, both words mean the same.
:::

:::proof{#why-inside of="both statements of the rule" depth="deep"}
**Conflict gives view.** A swap of two neighbours that do not conflict changes no read and no final write. So all swaps together keep the view.

**Without blind writes, view gives conflict.** Let $S$ look like the serial schedule $S'$. In $S'$ each writer of $X$ first reads $X$, and gets it from the writer just before it. $S$ has the same “reads from”. So in $S$ too, each writer's
value is written before the next writer reads it and writes. All writes of $X$ stand in the same order. A read that gets its value from $T$ stands after the write of $T$ and before the next write, in both. So every conflict has the
same order.
:::

::::example{#ex-circle level="medium" title="A harmless circle" depth="quick"}
Is $S = r_1(X)\; w_2(X)\; w_1(X)\; w_3(X)$ conflict serializable? Is it view serializable?

:::step{why="$w_2$ stands between two steps of $T_1$."}
Circle: not conflict serializable.
:::

:::step{why="$T_1$ gets the first value, $T_3$ writes last."}
The order $T_1, T_2, T_3$ gives the same.
:::

:::answer
**Only view serializable.** The blind writes are $w_2(X)$ and $w_3(X)$.
:::
::::

Now you:

:::machine{#fig-kind spec="dbms-12-kind" depth="quick"}
:::

**Spot it:** a schedule in which some transaction only writes, and options such as “view serializable but not conflict serializable”.

:::trick{#trick-blind title="No blind write: the graph decides" depth="quick"}
Look at each write. Has its transaction read the item before? If this is so for all of them, a circle means “not view serializable” too, and you are done.

- **Works when:** there is no blind write at all.
- **Fails when:** there is one. Then a circle may be harmless or not: $r_1\, w_2\, w_1$ on $X$ has a blind write and is wrong all the same.
- **Example:** $r_1(X)\; r_2(X)\; w_2(X)\; w_1(X)$: a circle, no blind write: neither.
:::

:::trick{#trick-covered title="Swap two coats that a third one covers" depth="quick"}
Two neighbouring writes of $X$ may change places if $X$ is written again before anybody reads it. Swap them, and look for a serial run as before.

- **Works when:** a later write comes, and no read of $X$ before it.
- **Fails when:** one of the two is the final write, or somebody reads in between.
- **Example:** $r_1\; w_2\; w_1\; w_3$ becomes $r_1\; w_1\; w_2\; w_3$ on $X$: serial.
:::

::::example{#ex-no-blind view="row" level="easy" title="Everybody reads first" adds="without blind writes the graph is the last word" depth="quick"}
Is $r_1(X)\; r_2(X)\; w_2(X)\; w_1(X)$ view serializable?

:::step{why="Both read before they write. The graph has a circle."}
So the answer for conflict is the answer for view.
:::

:::answer
**No.** Both read the first value, and in a serial run only one can.
:::

:::machine{#fig-x-no-blind spec="dbms-12-ex-no-blind" depth="quick"}
:::
::::

::::example{#ex-covered view="row" level="medium" title="Two items, one cover" adds="the cover must reach every item of the circle" depth="quick"}
Is $r_2(X)\; w_1(X)\; w_1(Y)\; w_2(Y)\; w_3(X)\; w_3(Y)$ view serializable?

:::step{why="$X$ asks for $T_2$ before $T_1$, $Y$ for $T_1$ before $T_2$."}
A circle.
:::

:::step{why="The writes $w_1(Y)$ and $w_2(Y)$ stand side by side, and $w_3(Y)$ covers both."}
They may change places. Then only $T_2 \to T_1$ is left.
:::

:::answer
**Yes**, as $T_2, T_1, T_3$.
:::

:::machine{#fig-x-covered spec="dbms-12-ex-covered" depth="quick"}
:::
::::

::::example{#ex-late-read view="row" level="gate" title="A reader in between" adds="sometimes only the table of the view helps" depth="quick"}
Is $r_1(X)\; w_2(X)\; r_3(X)\; w_1(X)\; w_3(X)$ view serializable?

:::step{why="$w_2$ and $w_1$ are no neighbours. $T_3$ reads in between."}
The swap does not help. Write down the view.
:::

:::step{why="$T_1$ gets the first value, $T_3$ reads from $T_2$, and $T_3$ writes last."}
$T_1$ before $T_2$, and $T_2$ directly before $T_3$
:::

:::answer
**Yes**, as $T_1, T_2, T_3$. It is not conflict serializable.
:::

:::machine{#fig-x-late-read spec="dbms-12-ex-late-read" depth="quick"}
:::
::::

:::practice{id="nx-dbms-12-06-q03" view="row" title="Which kind is it?" depth="quick"}
:::
:::practice{id="nx-dbms-12-06-q04" view="row" title="Four statements" depth="quick"}
:::
:::practice{id="nx-dbms-12-06-q05" view="row" title="The third one always comes last" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Only two things can be seen: the value each read gets, and the last write of each item.
- View equivalent: the same first reads, the same “reads from”, the same final writes.
- Conflict serializable is always view serializable. The other way needs a blind write to fail.
- No blind write: the graph decides both.
- Neighbouring writes may be swapped if a third one covers them before a read.
:::

Next: a schedule can be perfectly serializable and still end in disaster, when one transaction fails.
