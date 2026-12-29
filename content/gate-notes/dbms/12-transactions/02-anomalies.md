---
id: anomalies
subject: dbms
chapter: transactions
title: What goes wrong when transactions mix
order: 2
prerequisites: [acid]
pyq_topics: [db/transactions]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every value in every run is worked out by _checks/dbms/ch12_lessons.py, ch12_tricks.py and ch12_practice.py."
  - "The session figures were run statement by statement on PostgreSQL 16 (_checks/dbms/_pg12.py). It never shows the dirty read; the figure shows what a system without that protection does."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (concurrent execution and its problems)."
updated: "2026-12-29"
---

Train 29417 has 2 free seats. Zoya and Imran open the booking page at the same moment. Both see 2, both programs work correctly, both save. In the
evening two tickets are sold, and the database says that 1 seat is still free. Tomorrow somebody will buy a seat that does not exist. Which of the two programs made the mistake?

:::why{#why}
- **The problem:** Thousands of people use one database, and their transactions touch the same rows.
- **The obvious way:** Let one transaction run, and let all others wait until it is finished.
- **Where it hurts:** A transaction spends most of its time waiting for the disk. The processor would stand still, and the queue would never end.
- **The idea:** Let them run mixed, and learn to see which mixes do harm. Only four kinds of trouble have names, and each has its own pattern.
:::

:::terms{#terms}
- **Serial:** One transaction runs completely, then the next one.
- **Concurrent:** The steps of several transactions are mixed in time.
- **Schedule:** The list of all steps in the order in which they really happened.
- **Anomaly:** A trouble that no serial run can have.
- **$r_1(A)$, $w_1(A)$:** $T_1$ reads $A$, $T_1$ writes $A$. Here $A$ is any single value, such as the `seats_left` of one run. The small number says who does it.
:::

## Why not one after the other?

Give each transaction 2 ms of computing and 6 ms of waiting for the disk. Then add more of them.

:::machine{#fig-overlap spec="dbms-12-overlap" depth="quick"}
:::

- Nobody computes faster in the mixed run. Only the **waiting** overlaps.
- With three transactions, 24 ms shrink to 12 ms. So every real database mixes, and it needs a test for “this mix is still right”.

## One row, three troubles

Zoya and Imran sit in front of the same row. Watch the number in the table, and what each program believes.

- Choose one of the three stories, and go on until a step turns red.

:::machine{#fig-which spec="dbms-12-which" depth="quick"}
:::

- **Lost update:** two seats sold, one counted. Imran's program wrote over a number that it had never seen.
- **Dirty read:** Zoya wanted both seats, and her card was refused. Imran saw 0 and went away, though two seats were free all the time.
- **Unrepeatable read:** one program asked twice and got two answers.

## Right means: like some serial run

$T_1$ takes 100 rupees off both fares of train 29417. $T_2$ raises both by 10%. $A$ is the 2A fare of 2150, $B$ the 3A fare of 1490. Which end is the right one?

:::machine{#fig-right spec="dbms-12-right" depth="quick"}
:::

1. The two serial runs already end differently: $2255$ and $1529$, or $2265$ and $1539$.
2. Both are right. Nobody has told the database who should go first.
3. The third run is mixed, and ends like the first one. So it is right as well.
4. The fourth ends with $2255$ and $1539$. One fare had the discount first, the other one the raise. No serial run gives this.

So we never ask “is this the number I expected?”. We ask: **could it have come from one after the other?**

:::intuition{#picture title="Keep this picture" depth="quick"}
Two cooks share one recipe card. Each reads it, goes away, and comes back with a corrected card. Whoever comes back last lays their card on top, and the other correction is
gone. Nobody cooked badly. They only looked too early and wrote too late.
:::

:::world{#world}
- **PostgreSQL:** It never shows a dirty value. Its normal setting still lets the same question get two answers inside one transaction.
- **MySQL (InnoDB):** Its normal setting is one step stricter and is called “repeatable read”.
- **Shared documents:** Two people save the same old file one after the other. The first one's work is lost: a lost update without any database.
- **The names in SQL:** The isolation levels of SQL are defined by which of these troubles they allow.
:::

## Which anomaly is it?

**Picture it:** in every one of these stories one transaction comes **between** two steps of another one. What it does there gives the trouble its name.

So do not read the whole schedule at once. Take one item, look at who touches it, and stop at the step that would have seen something else in a serial run.

The fourth trouble has no wrong value in any row. Here $T_1$ counts the bookings of one train twice:

:::machine{#fig-phantom spec="dbms-12-phantom" depth="quick"}
:::

:::note{#rule-anomalies title="Rule: four troubles, four patterns" depth="quick"}
- **Lost update:** $r_1(A) \dots w_2(A) \dots w_1(A)$. $T_1$ writes over a change that it never saw.
- **Dirty read:** $w_1(A) \dots r_2(A)$ before $T_1$ has ended. The value may still be taken back.
- **Unrepeatable read:** $r_1(A) \dots w_2(A) \dots r_1(A)$. One question, two answers.
- **Phantom:** $T_1$ asks twice for **all rows with a property**, and a row has come or gone.
:::

::::example{#ex-name level="medium" title="Three short schedules" depth="quick"}
Name the trouble in each:

- (a) $w_1(X)\; r_2(X)\; a_1\; c_2$
- (b) $r_1(X)\; w_2(X)\; c_2\; r_1(X)$
- (c) $r_1(X)\; r_2(X)\; w_2(X)\; w_1(X)$

:::step{why="$T_1$ writes, and $T_2$ reads before $T_1$ has ended. $a_1$ means that $T_1$ aborts."}
(a) is a dirty read.
:::

:::step{why="Between two reads of $T_1$, somebody writes."}
(b) is an unrepeatable read.
:::

:::step{why="Between the read and the write of $T_1$, somebody writes."}
(c) is a lost update.
:::

:::answer
**Dirty read, unrepeatable read, lost update.**
:::
::::

Now you: choose the name, then check.

:::machine{#fig-spot spec="dbms-12-spot" depth="quick"}
:::

**Spot it:** a schedule with values, or a short story, and the question “which problem occurs here?”.

:::trick{#trick-middle title="Look at the step in the middle" depth="quick"}
Take one item. A foreign write between read and read: unrepeatable. Between read and write: lost update. A foreign read between a write and its commit: dirty.

- **Works when:** one single item shows the whole trouble.
- **Fails when:** the trouble spreads over two items. A sum of an old $A$ and a new $B$ shows no pattern.
- **Example:** on $X$: $r_1\; w_2\; w_1$. The middle is a write, the last a write: lost update.
:::

:::trick{#trick-value-or-rows title="Has a value changed, or the set of rows?" depth="quick"}
The same row with another value is an unrepeatable read. The same condition with other rows is a phantom.

- **Works when:** one transaction asks the same question twice.
- **Fails when:** it asks only once. Then look for a dirty read or a lost update.
- **Example:** “How many bookings has train 29205?” first gives 3, then 4: phantom.
:::

::::example{#ex-mark view="row" level="easy" title="A seat that was never free" adds="the database is right at the end, and still harm was done" depth="quick"}
Train 29101 is full. $T_1$ cancels a ticket and writes `seats_left = 1`. $T_2$ reads 1 and tells Zoya “one seat is free”. Then $T_1$ aborts. What is wrong?

:::step{why="$T_1$ had not ended when $T_2$ read."}
$T_2$ saw 1: a dirty read.
:::

:::step{why="After the abort the old value is back."}
The database holds 0.
:::

:::answer
**A dirty read.** The table is right, but Zoya was promised a seat that was never free.
:::
::::

::::example{#ex-one view="row" level="medium" title="One statement instead of two" adds="a lost update can be avoided by letting the database subtract" depth="quick"}
Zoya and Imran book again, with 2 free seats. This time each program sends only `UPDATE run SET seats_left = seats_left - 1`, and reads nothing before. Both statements arrive together. What is the end?

:::step{why="An `UPDATE` locks its row until the commit."}
$T_1$ writes $2 - 1 = 1$. $T_2$ has to wait.
:::

:::step{why="$T_2$ goes on with the number that stands there now."}
$1 - 1 = 0$
:::

:::answer
**0, which is right.** There is no old copy any more that could be wrong.
:::

:::machine{#fig-x-one spec="dbms-12-ex-one" depth="quick"}
:::
::::

::::example{#ex-skew view="row" level="gate" title="A count that never existed" adds="a trouble across two items has none of the four names" depth="quick"}
Train 29101 has 0 free seats and 2 tickets. $T_2$ reads `seats_left`. Then $T_1$ cancels one ticket, raises `seats_left` and commits. Then $T_2$ looks at the tickets and adds up. Which sum? Is one of the four patterns there?

:::step{why="An old number of free seats meets a new number of tickets."}
$0 + 1 = 1$, but every serial run gives 2.
:::

:::step{why="$T_2$ reads each value once, and only values that are committed."}
No dirty, no unrepeatable read, no lost update, no phantom.
:::

:::answer
**1, and none of the four.** So a list of names is not enough. The next lessons build a test that finds every wrong mix.
:::

:::machine{#fig-x-skew spec="dbms-12-ex-skew" depth="quick"}
:::
::::

:::practice{id="nx-dbms-12-02-q01" view="row" title="Name the problem" depth="quick"}
:::
:::practice{id="nx-dbms-12-02-q02" view="row" title="How many different ends?" depth="quick"}
:::
:::practice{id="nx-dbms-12-02-q03" view="row" title="Counting the second years" depth="quick"}
:::

## Does the order of the transactions matter?

**Picture it:** the railway raises its fares. Up to 1200 rupees, a fare goes up by 20%. Above that, by 10%. Two scripts do the work, one for each group. They run one after the other, without any
mixing. And still two fares go up twice.

- Isolation is perfect here. The database did what it promised.
- But a row can leave the first group and walk into the second one. Try both orders.

:::machine{#fig-raise spec="dbms-12-raise" depth="quick"}
:::

:::note{#rule-order title="Rule: the database promises some order, not yours" depth="quick"}
$$T_1 \text{ then } T_2 \;\ne\; T_2 \text{ then } T_1 \quad\text{is allowed}$$

Read it as: both serial results count as right for the database. If only one of them is right for **you**, you must fix the order yourself, or write one transaction that does both.
:::

::::example{#ex-john level="medium" title="Two raises for one fare" depth="quick"}
The 3A fare of train 29205 is 1180. $T_1$ raises fares up to 1200 by 20%, $T_2$ those above 1200 by 10%. What is the fare after each order?

:::step{why="$T_1$ first lifts it over the limit, and $T_2$ finds it there."}
$1180 \to 1416 \to 1557.6$, stored as 1558
:::

:::step{why="$T_2$ first passes it over. Then $T_1$ raises it once."}
$1180 \to 1416$
:::

:::answer
**1558 or 1416.** Only $T_2$ then $T_1$ raises each fare once.
:::
::::

**Spot it:** several updates with ranges, such as “up to 50000” and “above 50000”, and the question which order treats every row once.

:::trick{#trick-top-down title="Values go up: start with the highest range" depth="quick"}
A row that is raised moves into a higher range. Let that range run first, and it is already closed when the row arrives.

- **Works when:** every update makes the value **larger**.
- **Fails when:** values are cut, as in a sale. Rows then fall into a lower range, so start with the lowest one.
- **Example:** three ranges with raises: third, second, first.
:::

:::trick{#trick-edge title="Test one row just below each limit" depth="quick"}
Choose a value that the update carries over the limit, and send it through each option. A row that is changed twice strikes the option.

- **Works when:** the ranges and percentages are given as numbers.
- **Fails when:** your value is too far from the limit. $40000 \cdot 1.02 = 40800$ stays where it is and strikes nothing.
- **Example:** limit 50000 and 2%: take 49500, which becomes 50490.
:::

::::example{#ex-double view="row" level="easy" title="Add, then double" adds="two serial runs may end differently" depth="quick"}
$X = 100$. $T_1$ adds 50, $T_2$ doubles. Which ends are right?

:::step{why="$T_1$ first."}
$(100 + 50) \cdot 2 = 300$
:::

:::step{why="$T_2$ first."}
$100 \cdot 2 + 50 = 250$
:::

:::answer
**300 and 250**, and nothing else.
:::

:::machine{#fig-x-double spec="dbms-12-ex-double" depth="quick"}
:::
::::

::::example{#ex-adds view="row" level="medium" title="Two that only add" adds="sometimes the order cannot be seen" depth="quick"}
$X = 100$. $T_1$ adds 50 and $T_2$ adds 20. How many different right ends are there?

:::step{why="Adding can be done in any order."}
$100 + 50 + 20 = 100 + 20 + 50 = 170$
:::

:::answer
**One.** The order does not matter. Mixing them badly still does: if both read 100, the end is 120 or 150.
:::

:::machine{#fig-x-adds spec="dbms-12-ex-adds" depth="quick"}
:::
::::

::::example{#ex-sale view="row" level="gate" title="A sale" adds="when values fall, the order turns round" depth="quick"}
$T_1$ cuts prices up to 500 by 10%. $T_2$ cuts prices above 500 by 20%. Which order cuts every price once?

:::step{why="A cut price can fall into the lower range."}
$600 \to 480$, which is below 500.
:::

:::step{why="So the lower range must be finished before."}
$T_1$ first. What it cuts stays low, and $T_2$ never sees it.
:::

:::answer
**$T_1$, then $T_2$.** The other order turns 600 into 480 and then into 432.
:::
::::

:::pyq{id="it-2005-cs-67" view="row" title="Three slabs of commission" tests="trick-top-down" depth="quick"}
:::
:::practice{id="nx-dbms-12-02-q04" view="row" title="How many fees go up twice?" depth="quick"}
:::
:::practice{id="nx-dbms-12-02-q05" view="row" title="Three cuts" depth="quick"}
:::

## Make the trouble yourself

The two fares of train 29417 once more. $T_1$ takes 100 rupees off both, $T_2$ adds 40 rupees for a meal to both.

- Move the steps, and solve the three tasks. Each program keeps its own order.
- After every move, the last table compares your end with the two serial runs. Press play to see each step.

:::machine{#fig-move spec="dbms-12-move" depth="quick"}
:::

You moved nothing but the **time** of the steps. The programs are the same in the right runs and in the wrong ones.

:::summary{#summary title="On one screen" depth="quick"}
- Databases mix transactions because the waiting for the disk overlaps.
- A mixed run is right when **some** serial run gives the same.
- Read, foreign write, write: lost update. Read, foreign write, read: unrepeatable read.
- Reading what is not committed: dirty read. Other rows for the same condition: phantom.
- Not every wrong mix has one of these names.
- Ranges and raises: highest range first. Ranges and cuts: lowest first.
:::

Next: which two steps may change places without anybody noticing.
