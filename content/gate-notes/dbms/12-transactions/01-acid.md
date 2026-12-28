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
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch12_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (transactions, ACID properties, transaction states)."
updated: "2026-12-25"
---

Asha pays her college fee by phone. The screen turns for three seconds, and then the power fails at the bank. Next morning 1000 rupees are
missing from her account, and the college says that nothing has arrived. Every single program did what it was told. So where is the money?

:::why{#why}
- **The problem:** One payment changes two rows: hers goes down, the college's goes up. A computer can only change one after the other.
- **The obvious way:** Send the two changes to the database, one by one, and hope that nothing happens in between.
- **Where it hurts:** A power cut, a refused card or a second program can come in at any moment. Then one change stands there without the other.
- **The idea:** Put both changes into one parcel with a clear end. Until the end is reached, everything can be taken back. After it, nothing is ever lost.
:::

:::terms{#terms}
- **Transaction:** A group of reads and writes that belongs together. We call them $T_1$, $T_2$ and so on.
- **Commit:** The transaction says “I am done”, and the database says “yes, kept”.
- **Abort:** The transaction is given up, and all its writes are taken back. **Rollback** is another word for it.
- **Log:** A file in which the database first notes every change: the old value and the new one.
- **Constraint:** A rule about the data that must always hold, such as “no balance below zero”.
:::

## A payment is two writes

Watch what the bank does for Asha, and what is left when the lights come back.

:::machine{#fig-fee spec="dbms-12-fee" depth="quick"}
:::

- The bank did not make a wrong calculation. It was stopped **between** two right ones.
- Nobody can promise that the power never fails. So the promise must be another one: a half-done payment is never left behind.

## Even a good transaction is wrong for a moment

Look at the same payment more closely. A transaction does not work in the database itself. It **reads** a value, works with its own copy, and
**writes** the result back.

:::machine{#fig-alone spec="dbms-12-alone" depth="quick"}
:::

The sum is 6000 at the start and at the end, but 5000 in the middle. This cannot be avoided, and four promises keep it harmless:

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

**Picture it:** three things go wrong at the bank on one day. A transfer stops half-way. Two transfers at the same moment spoil each other. A finished transfer is gone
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

::::example{#ex-four level="medium" title="Four sentences from a bank" depth="quick"}
Which property does each sentence speak of?

(a) After the crash, the unfinished transfers were taken back. (b) The balance on your receipt will still be there tomorrow. (c) While I count the accounts, no half transfer
shows up. (d) No transfer may change the sum of all accounts.

:::step{why="Unfinished means before the commit."}
(a) is atomicity.
:::

:::step{why="A receipt means after the commit."}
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

::::example{#ex-order view="row" level="easy" title="An order is cancelled" adds="an abort needs no crash" depth="quick"}
A shop has 8 books in stock and 40 orders. $T_1$ takes one book out and adds one order. Then the payment is refused, and $T_1$ aborts. What stands in the database, and which property
is at work?

:::step{why="All writes of an aborted transaction are taken back."}
Stock goes from 7 back to 8, and orders from 41 back to 40.
:::

:::answer
**8 and 40: atomicity.** Nothing crashed. A transaction may also give up by itself.
:::

:::machine{#fig-x-order spec="dbms-12-ex-order" depth="quick"}
:::
::::

::::example{#ex-report view="row" level="medium" title="A report in the middle" adds="a wrong result without any crash or wrong program" depth="quick"}
$T_1$ moves 1000 from $A$ to $B$. Between its two writes, $T_2$ adds up both accounts. They held 5000 and 1000. What does the report say?

:::step{why="$A$ has been changed already, $B$ not yet."}
$4000 + 1000 = 5000$
:::

:::step{why="One after the other, the report would say this."}
$5000 + 1000 = 4000 + 2000 = 6000$
:::

:::answer
**5000**, and 1000 is missing. Both programs are right. The middle was seen: **isolation** is broken.
:::

:::machine{#fig-x-report spec="dbms-12-ex-report" depth="quick"}
:::
::::

::::example{#ex-guards view="row" level="gate" title="Match the guards" adds="which part of the system stands behind each letter" depth="quick"}
Match: (1) undo with the log, (2) redo with the log, (3) locks, (4) a check that no balance is below zero.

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

**Picture it:** two people share one account with 5000 rupees. At the same moment, each sends 1000 from it. Both phones say “done”. In the evening the account holds 4000, not 3000, and the
bank has to find out which promises it has broken.

- No crash is in the story, so the question is what two programs did to each other.
- Two tests answer it: compare the result with one run after the other, and check the rule about the data.

:::machine{#fig-joint spec="dbms-12-joint" depth="quick"}
:::

:::note{#rule-story title="Rule: two tests for a story" depth="quick"}
$$\text{result} \notin \{\,T_1 \text{ then } T_2,\;\; T_2 \text{ then } T_1\,\} \;\Longrightarrow\; \text{isolation is broken}$$

Read it as: if no run “one after the other” gives this result, isolation is broken. If a rule about the data does not hold at the end, **consistency** is broken as well.
“Certain to be violated” asks only for what the facts force.
:::

::::example{#ex-shared level="medium" title="The shared account" depth="quick"}
$A = 5000$ and $B = 1000$. Two transfers of 1000 from $A$ to $B$ both read $A = 5000$. $B$ gets 1000 twice. Which properties are broken for certain?

:::step{why="Each works with its own copy of $A$."}
Both write $5000 - 1000 = 4000$. The end is $A = 4000$, $B = 3000$.
:::

:::step{why="Either order of the two gives the same end."}
One after the other: $A = 3000$, $B = 3000$. So isolation is broken.
:::

:::step{why="The rule: a transfer keeps the sum."}
Before 6000, after 7000. So consistency is broken.
:::

:::answer
**Isolation and consistency.** Both transfers finished, and their changes stayed: nothing shows a broken atomicity or durability.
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
One seat is left. Two bookings both read `Seats = 1`, both write 0, and both students get a ticket. Which property failed?

:::step{why="One after the other, the second one reads 0."}
Then it gets no ticket.
:::

:::answer
**Isolation.** The number 0 looks right. That two tickets were given for one seat is what no serial run can do.
:::

:::machine{#fig-x-seat spec="dbms-12-ex-seat" depth="quick"}
:::
::::

::::example{#ex-lonely view="row" level="medium" title="A wrong program, alone" adds="isolation cannot repair a wrong program" depth="quick"}
$T_1$ should move 1000 from $A$ to $B$. Its programmer typed `B + 100`. It runs alone and commits. Which property is broken?

:::step{why="Nobody else is there, and no crash happened."}
Atomicity, isolation and durability hold.
:::

:::step{why="Add up."}
$5000 + 1000 = 6000$ before, $4000 + 1100 = 5100$ after.
:::

:::answer
**Consistency.** The database can only check the rules that it knows. The rest is the duty of the program.
:::

:::machine{#fig-x-lonely spec="dbms-12-ex-lonely" depth="quick"}
:::
::::

::::example{#ex-crashes view="row" level="gate" title="Two crashes" adds="the same wrong balance can have two causes" depth="quick"}
A transfer of 1000 from $A$ to $B$ runs alone. After a crash and a restart, a clerk finds: (a) $A$ is 1000 lower, $B$ is as before, and the transfer had not committed. (b) Both are as before, and the
customer had been told “done”.

:::step{why="(a): a half is left of something that never committed."}
Atomicity is broken. The sum is wrong too, so consistency as well.
:::

:::step{why="(b): the sum is right, but a finished transfer is gone."}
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

**Picture it:** you phone the bank and ask: “Is my transfer through?” There are five honest answers: it is working, it has done its last step but is not safe yet, it is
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

::::example{#ex-refused view="row" level="easy" title="The balance is too small" adds="failing is a normal way to end" depth="quick"}
A transfer reads the balance, sees 300, and needs 1000. Which states does it pass?

:::step{why="It cannot go on. It has not run its last step."}
From active to failed.
:::

:::step{why="Its changes are taken back, even if there are none."}
From failed to aborted.
:::

:::answer
**Active, failed, aborted.** Starting it again would not help: the balance is still too small.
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
Which are possible for one transaction? (a) partially committed, then failed. (b) failed, then active. (c) committed, then aborted because the customer changed their mind.

:::step{why="The commit record may never reach the disk."}
(a) is possible.
:::

:::step{why="Failed only leads to aborted."}
(b) is not.
:::

:::step{why="No arrow leaves committed. The bank must send the money back with a second transfer."}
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
- A story: compare with both serial runs, and add up before and after.
- Committed and aborted are ends. Nothing follows them.
:::

Next: what exactly can go wrong when two transactions run at the same time.
