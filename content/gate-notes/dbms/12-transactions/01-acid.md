---
id: acid
subject: dbms
chapter: transactions
title: Transactions and ACID
order: 1
prerequisites: []
pyq_topics: [db/transactions]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every value in every run is worked out by _checks/dbms/ch12_lessons.py, ch12_tricks.py and ch12_practice.py."
  - "The session figures were run statement by statement on PostgreSQL 16 (_checks/dbms/_pg12.py). It never shows the dirty read; the figure shows what a system without that protection does."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (transactions, ACID properties, transaction states)."
updated: "2026-12-29"
---

Asha cancels her train ticket on her phone. The screen turns for three seconds, and then the power fails in the computer centre. Next morning
her ticket is cancelled, and the 540 rupees have not come back. Every single program did what it was told. So where is the money?

:::why{#why}
- **The problem:** One cancellation changes three rows: the ticket, the free seats of the train, and the refund. A computer can only change one after the other.
- **The obvious way:** Send the three changes to the database, one by one, and hope that nothing happens in between.
- **Where it hurts:** A power cut, a refused card or a second program can come in at any moment. Then one change stands there without the others.
- **The idea:** Put all changes into one parcel with a clear end. Until the end is reached, everything can be taken back. After it, nothing is ever lost.
:::

:::terms{#terms}
- **Transaction:** A group of reads and writes that belongs together. We call them $T_1$, $T_2$ and so on.
- **Commit:** The transaction says “I am done”, and the database says “yes, kept”.
- **Abort:** The transaction is given up, and all its writes are taken back. **Rollback** is another word for it.
- **Log:** A file in which the database first notes every change: the old value and the new one.
- **Constraint:** A rule about the data that must always hold, such as “`seats_left` is never below zero”.
:::

## A cancellation is three writes

Watch the rows of Asha's ticket, and what is left when the lights come back.

:::machine{#fig-fee spec="dbms-12-fee" depth="quick"}
:::

- No statement was wrong. The program was stopped **between** two right ones.
- Nobody can promise that the power never fails. So the promise must be another one: a half-done cancellation is never left behind.

In SQL this is one word before and one word after. `BEGIN` opens the parcel, `COMMIT` closes it, and `ROLLBACK` throws it away.

## Even a good transaction is wrong for a moment

Look at two of the changes more closely. A program often **reads** a value, works with its own copy, and **writes** the result back.

:::machine{#fig-alone spec="dbms-12-alone" depth="quick"}
:::

The train has two seats, so free seats and tickets always make 2. In the middle they make 1. This cannot be avoided, and four promises keep it harmless:

1. If we stop in the middle, the start comes back. This is **atomicity**.
2. If the start obeyed all rules, the end does too. This is **consistency**.
3. Nobody else sees the middle. This is **isolation**.
4. Once we have said “done”, the end stays. This is **durability**.

The first letters give the name **ACID**.

:::intuition{#picture title="Keep this picture" depth="quick"}
A parcel at the post office. Either the whole parcel goes or it comes back whole. What is inside must be right when you close it. Nobody opens it on the way. And with the
receipt in your hand, it can no longer be lost.
:::

:::world{#world}
- **Every bank and shop:** An order takes the stock down and writes a bill. Both happen, or neither does.
- **PostgreSQL and MySQL (InnoDB):** Both write the log to the disk before they answer “committed”. After a crash they read it and repair the tables.
- **SQLite:** The small database inside most phones gives the same four promises for one single file.
- **Not everything needs it:** A counter of views on a video may lose a few. Such systems give up a promise and become faster.
:::

## Which property is it?

**Picture it:** three things go wrong at the railway on one day. A cancellation stops half-way. Two cancellations at the same moment spoil each other. A finished one is gone
after a crash.

For each one, your boss asks: which promise was broken, and who should have kept it?

- Each letter guards against its own kind of trouble, and each has its own guard in the system.
- Take one letter away and see which trouble comes back.

:::machine{#fig-acid spec="dbms-12-acid" depth="quick"}
:::

:::note{#rule-acid title="Rule: four letters, four dangers" depth="quick"}
- **Atomicity:** all or nothing. Danger: a stop **before** the commit. Guard: the log takes the half back (undo).
- **Consistency:** from one correct state to another. Danger: a wrong program. Guard: the programmer, and the constraints of the table.
- **Isolation:** the same result as one after the other. Danger: others at the same time. Guard: concurrency control, such as locks.
- **Durability:** what is committed stays. Danger: a crash **after** the commit. Guard: the log writes it again (redo).
:::

::::example{#ex-four level="medium" title="Four sentences from the railway" depth="quick"}
Which property does each sentence speak of?

(a) After the crash, unfinished cancellations were taken back. (b) A ticket that you hold will still be in the database tomorrow. (c) While I count the seats, no half cancellation
shows up. (d) No cancellation may change the number of seats of a train.

:::step{why="Unfinished means before the commit."}
(a) is atomicity.
:::

:::step{why="A ticket in your hand means after the commit."}
(b) is durability.
:::

:::step{why="Two things run at the same time in (c). A rule about the data stands in (d)."}
(c) is isolation, (d) is consistency.
:::

:::answer
**A, D, I, C** in this order.
:::
::::

**Spot it:** a one-mark question with the four words as options, or a fifth word that sounds just as good, such as deadlock-freedom or concurrency.

:::trick{#trick-key-word title="Look for the word that names the danger" depth="quick"}
“Half”, “all” or “partial” is atomicity. “Rule”, “constraint” or “sum” is consistency. “At the same time” is isolation. “Survives” or “persists” is durability.

- **Works when:** the sentence defines one property.
- **Fails when:** a story is told. One accident can break two promises: a half transfer breaks the rule about the sum as well.
- **Example:** “The sum of $x$ and $y$ stays constant” names a rule: consistency.
:::

:::trick{#trick-told-done title="A crash: was “done” said before it?" depth="quick"}
Not yet said: the changes must go, and atomicity is meant. Already said: they must stay, and durability is meant.

- **Works when:** the story has a crash or a power cut.
- **Fails when:** the wrong value came from another program that ran at the same time. That is isolation, crash or not.
- **Example:** “The user was told that it is complete, then the system crashed.” It was said, so: durability.
:::

::::example{#ex-order view="row" level="easy" title="A card is refused" adds="an abort needs no crash" depth="quick"}
Train 29417 has 2 free seats. $T_1$ takes one seat for Zoya and adds her booking. Then her card is refused, and $T_1$ aborts. What stands in the database, and which property
is at work?

:::step{why="All writes of an aborted transaction are taken back."}
`seats_left` goes from 1 back to 2, and the new booking is gone.
:::

:::answer
**2 free seats and no booking: atomicity.** Nothing crashed. A transaction may also give up by itself.
:::

:::machine{#fig-x-order spec="dbms-12-ex-order" depth="quick"}
:::
::::

::::example{#ex-report view="row" level="medium" title="A report in the middle" adds="a wrong result without any crash or wrong program" depth="quick"}
Train 29101 is full: 0 free seats, 2 tickets. $T_1$ cancels one ticket, and then raises `seats_left`. Between its two writes, $T_2$ counts free seats and tickets. What does the
report say?

:::step{why="The ticket is cancelled already, the seat is not free yet."}
$0 + 1 = 1$
:::

:::step{why="One after the other, the report would say this."}
$0 + 2 = 1 + 1 = 2$
:::

:::answer
**1 seat**, and one is missing. Both programs are right. The middle was seen: **isolation** is broken.
:::

:::machine{#fig-x-report spec="dbms-12-ex-report" depth="quick"}
:::
::::

::::example{#ex-guards view="row" level="gate" title="Match the guards" adds="which part of the system stands behind each letter" depth="quick"}
Match: (1) undo with the log, (2) redo with the log, (3) locks, (4) `CHECK (seats_left >= 0)`.

:::step{why="Undo is for what did not finish, redo for what did."}
1 is atomicity, 2 is durability.
:::

:::step{why="Locks keep others away while a transaction works."}
3 is isolation.
:::

:::step{why="A rule about the data."}
4 is consistency.
:::

:::answer
**1-A, 2-D, 3-I, 4-C.** One log serves two letters.
:::
::::

:::pyq{id="cse-2024-2-cs-9" view="row" title="It persists even if the system crashes" tests="trick-told-done" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-22" view="row" title="Which is not a part of ACID?" tests="rule-acid" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-1" view="row" title="The sum stays constant" tests="trick-key-word" depth="quick"}
:::
:::pyq{id="it-2005-cs-24" view="row" title="What durability asks for" tests="trick-told-done" depth="quick"}
:::
:::practice{id="nx-dbms-12-01-q01" view="row" title="The ticket that was not written" depth="quick"}
:::
:::practice{id="nx-dbms-12-01-q02" view="row" title="Four statements about ACID" depth="quick"}
:::

## What went wrong in this story?

**Picture it:** Asha and Ravi hold the two tickets of a full train, and both cancel at the same moment. Both phones say “done”. In the evening `seats_left` is 1, not 2. A seat stays empty
on 15 January, and nobody can buy it. What was broken?

- No crash is in the story, so the question is what two programs did to each other.
- Two tests answer it: compare the result with one run after the other, and check the rule about the data.

:::machine{#fig-joint spec="dbms-12-joint" depth="quick"}
:::

:::note{#rule-story title="Rule: two tests for a story" depth="quick"}
$$\text{result} \notin \{\,T_1 \text{ then } T_2,\;\; T_2 \text{ then } T_1\,\} \;\Longrightarrow\; \text{isolation is broken}$$

Read it as: if no run “one after the other” gives this result, isolation is broken. If a rule about the data does not hold at the end, **consistency** is broken as well.
“Certain to be violated” asks only for what the facts force.
:::

::::example{#ex-shared level="medium" title="Two cancel at once" depth="quick"}
`seats_left` is 0, and there are 2 tickets. Two cancellations both read 0. Both tickets become `CAN`. Which properties are broken for certain?

:::step{why="Each works with its own copy of `seats_left`."}
Both write $0 + 1 = 1$. The end is 1 free seat and 0 tickets.
:::

:::step{why="Either order of the two gives the same end."}
One after the other: 2 free seats and 0 tickets. So isolation is broken.
:::

:::step{why="The rule: free seats and tickets make 2."}
Before $0 + 2 = 2$, after $1 + 0 = 1$. So consistency is broken.
:::

:::answer
**Isolation and consistency.** Both cancellations finished, and their changes stayed: nothing shows a broken atomicity or durability.
:::
::::

**Spot it:** a story with two people, two programs or a crash, some numbers, and the question which properties “must have been violated”.

:::trick{#trick-add-up title="Add up before and after" depth="quick"}
Transfers move money and never make any. Add up all accounts before and after. A different sum means that consistency is broken.

- **Works when:** the transactions only move amounts between the accounts that you add.
- **Fails when:** the sum is right. Two transfers can lose each other in $A$ **and** in $B$: the sum fits, and one payment is missing.
- **Example:** $6000$ before and $4000 + 3000 = 7000$ after: broken.
:::

:::trick{#trick-alone title="Could it have run one after the other?" depth="quick"}
Work out both orders. If the story ends like neither of them, the two have disturbed each other: isolation.

- **Works when:** two or more transactions have all finished.
- **Fails when:** only one ran. Then a wrong end comes from its program, or from a crash.
- **Example:** two bookings of the last seat. One after the other, the second one must hear “full”.
:::

::::example{#ex-seat view="row" level="easy" title="The last seat" adds="two may both be told yes" depth="quick"}
Train 29101 has one free seat on 16 January. Two bookings both read `seats_left = 1`, both write 0, and both passengers are told “booked”. Which property failed?

:::step{why="One after the other, the second one reads 0."}
Then it gets no ticket.
:::

:::answer
**Isolation.** The number 0 looks right. That two people were told yes for one seat is what no serial run can do.
:::

:::machine{#fig-x-seat spec="dbms-12-ex-seat" depth="quick"}
:::
::::

::::example{#ex-lonely view="row" level="medium" title="A wrong program, alone" adds="isolation cannot repair a wrong program" depth="quick"}
A cancellation should give 1 seat back. Its programmer typed `seats_left + 2`. It runs alone and commits. Which property is broken?

:::step{why="Nobody else is there, and no crash happened."}
Atomicity, isolation and durability hold.
:::

:::step{why="Free seats and tickets must make 2."}
$0 + 2 = 2$ before, $2 + 1 = 3$ after.
:::

:::answer
**Consistency.** The database can only check the rules that it knows. The rest is the duty of the program.
:::

:::machine{#fig-x-lonely spec="dbms-12-ex-lonely" depth="quick"}
:::
::::

::::example{#ex-crashes view="row" level="gate" title="Two crashes" adds="the same accident can break different promises" depth="quick"}
A cancellation runs alone. After a crash and a restart, a clerk finds: (a) The ticket is cancelled, `seats_left` is as before, and the transaction had not committed. (b) Both are as before, and the
passenger had been told “done”.

:::step{why="(a): a half is left of something that never committed."}
Atomicity is broken. Free seats and tickets make 1, so consistency as well.
:::

:::step{why="(b): the rule holds, but a finished cancellation is gone."}
Durability is broken, and only that.
:::

:::answer
**(a) atomicity and consistency, (b) durability.**
:::
::::

:::pyq{id="cse-2025-2-cs-17" view="row" title="Two joint holders" tests="trick-add-up" depth="quick"}
:::
:::practice{id="nx-dbms-12-01-q03" view="row" title="How much too high?" depth="quick"}
:::
:::practice{id="nx-dbms-12-01-q04" view="row" title="The raise that stopped" depth="quick"}
:::

## The states of a transaction

**Picture it:** you phone the railway and ask: “Is my ticket cancelled?” There are five honest answers: it is working, it has done its last step but is not safe yet, it is
safe, it has a problem, or it has been taken back.

- These five answers are the **states** of a transaction. Arrows show which one may follow which.
- Send the marker through the picture in three ways.

:::machine{#fig-states spec="dbms-12-states" depth="quick"}
:::

:::note{#rule-states title="Rule: the point of no return is the commit" depth="quick"}
- Active leads to partially committed (last step done) or to failed.
- Partially committed leads to committed, or still to failed.
- Failed leads only to aborted.
- **Committed and aborted are ends.** No arrow leaves them.
:::

::::example{#ex-marker level="medium" title="Where can it still go?" depth="quick"}
A transaction has run its last write, but the log is not on the disk yet. Which ends are possible?

:::step{why="The last step is done, and the commit is not safe."}
It is partially committed.
:::

:::step{why="The log reaches the disk, or something stops it."}
Committed, or failed and then aborted.
:::

:::answer
**Both ends.** The last step is not the commit.
:::
::::

**Spot it:** “which sequence of states is possible?”, or a statement that a committed transaction is aborted or rolled back.

:::trick{#trick-two-ends title="Look at what comes after the two ends" depth="quick"}
Strike every sequence in which something follows “committed” or “aborted”. Then strike each one that leaves “failed” for anything but “aborted”.

- **Works when:** the states of **one** transaction are asked.
- **Fails when:** a program is started again after an abort. That is a new transaction, and it begins at active.
- **Example:** active, committed, aborted: struck at once.
:::

::::example{#ex-refused view="row" level="easy" title="No seat is left" adds="failing is a normal way to end" depth="quick"}
A booking reads `seats_left`, sees 0, and needs 1. Which states does it pass?

:::step{why="It cannot go on. It has not run its last step."}
From active to failed.
:::

:::step{why="Its changes are taken back, even if there are none."}
From failed to aborted.
:::

:::answer
**Active, failed, aborted.** Starting it again at once would not help: the train is still full.
:::

:::machine{#fig-x-refused spec="dbms-12-ex-refused" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="medium" title="A crash after the last step" adds="the last step is not yet the commit" depth="quick"}
All writes of a transaction are done, but only in memory. Then the power fails. What does the database hold after the restart?

:::step{why="No commit stands on the disk."}
From partially committed it goes to failed.
:::

:::step{why="What is not committed must leave no trace."}
Then to aborted, with all old values.
:::

:::answer
**The old values.** The user has not been told “done”, so no promise is broken.
:::

:::machine{#fig-x-late spec="dbms-12-ex-late" depth="quick"}
:::
::::

::::example{#ex-statements view="row" level="gate" title="Which are possible?" adds="undoing a committed change needs a new transaction" depth="quick"}
Which are possible for one transaction? (a) partially committed, then failed. (b) failed, then active. (c) committed, then aborted because the passenger wants the ticket back.

:::step{why="The commit record may never reach the disk."}
(a) is possible.
:::

:::step{why="Failed only leads to aborted."}
(b) is not.
:::

:::step{why="No arrow leaves committed. The railway must sell the ticket again with a new booking."}
(c) is not.
:::

:::answer
**Only (a).**
:::
::::

:::practice{id="nx-dbms-12-01-q05" view="row" title="Which way is possible?" depth="quick"}
:::
:::practice{id="nx-dbms-12-01-q06" view="row" title="How many ways to an end?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A transaction is a parcel of reads and writes with one end: commit or abort.
- **A:** all or nothing. **C:** the rules hold. **I:** as if one after the other. **D:** committed stays.
- A crash before the commit is a matter of atomicity, after it of durability.
- Consistency also depends on the program being right.
- A story: compare with both serial runs, and check the rule before and after.
- Committed and aborted are ends. Nothing follows them.
:::

Next: what exactly can go wrong when two transactions run at the same time.
