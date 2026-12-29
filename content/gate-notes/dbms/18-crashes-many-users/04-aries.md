---
id: aries
subject: dbms
chapter: crashes-many-users
title: ARIES in three passes
order: 4
prerequisites: []
pyq_topics: []
est_minutes: 36
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every pass is worked out by rules/aries.ts and compared on random runs with the changes that the disk really lacks (_checks/dbms/_lib_aries.py)."
  - "The method checked against C. Mohan and others, ARIES: A Transaction Recovery Method Supporting Fine-Granularity Locking and Partial Rollbacks Using Write-Ahead Logging (ACM TODS, 1992), and Ramakrishnan and Gehrke, Database Management Systems (crash recovery)."
updated: "2026-12-29"
---

**Extra: GATE does not ask this.** It is the base of the recovery in many real systems.

A checkpoint that writes all dirty pages stops the whole shop. With 64 GB of memory that is a lot of pages, and nobody can pay while they are written. Can the
database mark its place **without** writing the pages, and still know after a crash what is missing?

:::why{#why}
- **The problem:** Checkpoints should cost almost nothing, and a restart should repeat only what the disk really lacks.
- **The obvious way:** Redo every change after the checkpoint, on every page, whether it is there or not.
- **Where it hurts:** Each page must be read from the disk for that, thousands of them, only to write a value that it has already. And without writing pages, a checkpoint no longer says what is on the disk.
- **The idea:** Number the log records, and stamp each page with the number of its last change. Then a page itself says what it has seen.
:::

:::terms{#terms}
- **LSN:** Log sequence number, the number of a log record. Later records have larger ones. We count 10, 20, 30.
- **Stamp (pageLSN):** The LSN of the last change that a page holds. It is written on the page itself.
- **At work:** The transaction table. Each unfinished transaction with its last LSN.
- **Page table:** The dirty page table. Each page that may be old on the disk, with its **first LSN** (recLSN): the first change that the disk may lack.
- **Loser:** A transaction that the crash caught before its commit.
- **CLR:** Compensation log record. It says “this change was taken back”, and where the undo goes on.
:::

## The page says what it has seen

Before ARIES the restart could not tell whether a page had a change. Now it compares two numbers: the stamp of the page and the LSN of the record.

:::machine{#fig-stamp spec="dbms-14-stamp" depth="quick"}
:::

- Stamp **at least** the LSN: the page has this change. Skip it.
- Stamp **smaller**: the change is missing. Write it, and set the stamp.

A value cannot tell you that. $P = 8$ may be the first 8 or the third one, but an LSN is never used twice.

## A checkpoint without stopping

1. **Write no page, only a mark.** *Fails:* after a crash nobody knows which pages are old.
2. **Write the names of the dirty pages into the mark.** *Fails:* a page may have been dirty for an hour. From which record on may it miss changes?
3. **Write the first LSN beside each name.** Everything older than that is on the disk. Such a checkpoint is one small record, and nobody waits. It is called **fuzzy**.
4. **After a crash bring both tables up to date** by reading from the mark to the end of the log. This is the first pass.

:::machine{#fig-pass1 spec="dbms-14-pass1" depth="quick"}
:::

The tables may name a page that was written shortly before the crash. That is no harm: the stamp will show it. They never miss one that is old.

Simplified here: real systems write two records for a checkpoint, begin and end, and an end record after each commit. The passes work in the same way.

:::intuition{#picture title="Keep this picture" depth="quick"}
Three walks along the log. Forward, to find out who and what is concerned. Forward again, to bring the pages to the moment of the crash. Backwards, to take the losers out.
:::

:::world{#world}
- **IBM Db2 and Microsoft SQL Server** recover in the ARIES way: analysis, redo, undo. The method was published by researchers of IBM in 1992.
- **PostgreSQL** stamps every page with an LSN as well, and skips a redo when the stamp is new enough. It has no undo pass.
- **SQL Server’s log** shows you the numbers: every record there has its LSN and the one before it.
:::

## Is this change repeated?

**Picture it:** you go forward through the log and hold a record in your hand. Reading a page from the disk costs time. So you first ask two questions that need no page, and only then the
one that does.

- Redo repeats **history**: changes of losers too. After it, memory is exactly as it was at the crash.
- It starts at the **smallest first LSN** in the page table, which can lie before the checkpoint.

:::machine{#fig-pass2 spec="dbms-14-pass2" depth="quick"}
:::

:::note{#rule-redo title="Rule: when a record is skipped" depth="quick"}
Start at the smallest first LSN. Skip the record when one of these is true, and test them in this order:

1. Its page is **not** in the page table.
2. The page stands there with a first LSN **larger** than the record’s LSN.
3. The stamp of the page is **at least** the record’s LSN.

Otherwise write the change and set the stamp to this LSN. Only test 3 has to read the page.
:::

::::example{#ex-tests level="medium" title="Four records, three tests" depth="quick"}
The page table holds $P_1$ with 40 and $P_2$ with 70. The stamps on the disk are $P_1$: 40, $P_2$: 50, $P_3$: 60. The changes are 40 on $P_1$, 50 on $P_2$, 60 on $P_3$, 70 on $P_2$. Which ones are repeated?

:::step{why="40: $P_1$ is in the table with 40. Read it: its stamp is 40."}
skip, by test 3
:::

:::step{why="50: the table says 70 for $P_2$, and that is larger."}
skip, by test 2
:::

:::step{why="60: $P_3$ is not in the table."}
skip, by test 1
:::

:::step{why="70: the stamp of $P_2$ is 50."}
repeat
:::

:::answer
Only **70**. Two pages were read, not four.
:::
::::

Do the first pass by hand:

:::machine{#fig-losers spec="dbms-14-losers" depth="quick"}
:::

**Spot it:** “pageLSN”, “recLSN”, “dirty page table”, “repeating history”, “at which LSN does redo begin”.

:::trick{#trick-smallest-rec title="Redo starts at the smallest first LSN" depth="quick"}
Look only at the page table **after** the analysis and take its smallest number.

- **Works when:** you ask where the redo begins.
- **Fails when:** you take the checkpoint’s LSN. A page that was dirty before it pulls the start back.
- **Example:** checkpoint 50, table $P_2$: 40, $P_3$: 60. Redo starts at 40.
:::

::::example{#ex-all-out view="row" level="easy" title="Every page was written" adds="a page may stand in the table and still need nothing" depth="quick"}
$P_1$ and $P_2$ were written to the disk just before the crash. There is no checkpoint, so the analysis reads the whole log. What is repeated?

:::step{why="The log does not know that the pages were written."}
both are in the table
:::

:::step{why="Their stamps are as large as the records."}
skip both, by test 3
:::

:::answer
**Nothing.** The table is careful, the stamp is exact.
:::

:::machine{#fig-x-all-out spec="dbms-14-ex-all-out" depth="quick"}
:::
::::

::::example{#ex-loser-too view="row" level="medium" title="A loser is repeated" adds="redo does not ask who committed" depth="quick"}
$T_1$ changed $P_1$ and committed. $T_2$ changed $P_2$ and did not. No page was written. What does redo do?

:::step{why="Both changes are missing on the disk."}
repeat both
:::

:::step{why="The third pass will take $T_2$ back."}
undo $P_2$
:::

:::answer
It writes **both** changes, the one of the loser too.
:::

:::machine{#fig-x-loser-too spec="dbms-14-ex-loser-too" depth="quick"}
:::
::::

::::example{#ex-why-history view="row" level="gate" title="Why repeat the losers?" adds="undo can rely on a page that is as it was" depth="quick"}
$T_1$ and $T_2$ changed **different rows** of one page: $T_2$ with LSN 60, then $T_1$ with LSN 70. Only $T_1$ committed. The page on the disk has the stamp 50. Redo writes only 70. What does the stamp say then?

:::step{why="The redo of 70 sets the stamp."}
stamp 70
:::

:::step{why="A stamp of 70 says “60 is in here too”."}
false: 60 was left out
:::

:::answer
It would **lie** about 60, and the undo would take back a change that is not there. Repeating everything keeps the stamps true.
:::
::::

:::practice{id="nx-dbms-18-04-q01" view="row" title="Where does redo begin?" depth="quick"}
:::
:::practice{id="nx-dbms-18-04-q02" view="row" title="How many changes are repeated?" depth="quick"}
:::
:::practice{id="nx-dbms-18-04-q03" view="row" title="Skipped without reading the page" depth="quick"}
:::

## What does the undo write?

**Picture it:** taking back is work, and the power can fail during it. With the simple log everything would be undone again from the front. ARIES writes a note for each step instead, so
that nothing is ever taken back twice.

- All losers are undone **together**, always the largest LSN next.
- Every step writes a **CLR**: the old value, and the LSN where this transaction goes on.

:::machine{#fig-pass3 spec="dbms-14-pass3" depth="quick"}
:::

:::note{#rule-clr title="Rule: the undo and its notes" depth="quick"}
- Take the largest LSN that is still to be undone, whoever it belongs to.
- Write a CLR, set the page to the old value and its stamp to the LSN of the CLR.
- The CLR points to the **next older change** of the same transaction. “None” means that it is finished.
- A CLR is repeated by redo, and never undone.
:::

::::example{#ex-undo-two level="medium" title="Undo with a pointer" depth="quick"}
$T_1$ is the only loser. Its changes are 20 on $P_1$ (5 to 8) and 40 on $P_2$ (6 to 9). The log ends at 40. What does the undo write?

:::step{why="The largest LSN first."}
CLR 50: $P_2$ gets 6, next 20
:::

:::step{why="Go to where the CLR points."}
CLR 60: $P_1$ gets 5, next none
:::

:::step{why="$T_1$ has nothing left."}
70: end of $T_1$
:::

:::answer
Two CLRs, **50 and 60**, and the end record 70.
:::
::::

**Spot it:** “CLR”, “undoNextLSN”, “crash during the undo phase”, “the log after the recovery”.

:::trick{#trick-count-clr title="Count the changes of the losers" depth="quick"}
Every change of a loser gets exactly one CLR, however often the power fails. Count the changes, subtract the CLRs that are there.

- **Works when:** you ask how many CLRs are still written.
- **Fails when:** a transaction was rolled back completely before the crash. It has its end record and is no loser.
- **Example:** a loser made 5 changes and has 2 CLRs: 3 more.
:::

::::example{#ex-one view="row" level="easy" title="One loser, one change" adds="one CLR and an end record close a transaction" depth="quick"}
The log is 10 start $T_1$, 20 $T_1$ changes $P_1$ from 5 to 8, crash. Which records does the restart add?

:::step{why="The change is undone."}
CLR 30: $P_1$ gets 5, next none
:::

:::step{why="Nothing is left."}
40: end of $T_1$
:::

:::answer
**30 and 40.**
:::
::::

::::example{#ex-two-losers view="row" level="medium" title="Two losers" adds="losers are undone in one common order" depth="quick"}
$T_1$ changed $P_1$ (LSN 30) and $P_3$ (50), $T_2$ changed $P_2$ (40). Neither committed. In which order are they undone?

:::step{why="Always the largest LSN."}
50, then 40, then 30
:::

:::answer
**50, 40, 30**: $T_1$, $T_2$, $T_1$. One walk back through the log is enough.
:::

:::machine{#fig-x-two-losers spec="dbms-14-ex-two-losers" depth="quick"}
:::
::::

::::example{#ex-half-undone view="row" level="gate" title="A crash during the undo" adds="the CLR tells the second restart where to go on" depth="quick"}
$T_1$ has made three changes. The undo is stopped after one CLR. What does the second restart do?

:::step{why="Redo repeats the three changes and the CLR."}
one change is taken back again
:::

:::step{why="The CLR points to the next change."}
the undo goes on there
:::

:::answer
It writes **2** more CLRs. Altogether 3, one for each change.
:::

:::machine{#fig-x-half-undone spec="dbms-14-ex-half-undone" depth="quick"}
:::
::::

:::practice{id="nx-dbms-18-04-q04" view="row" title="How many CLRs are still written?" depth="quick"}
:::
:::practice{id="nx-dbms-18-04-q05" view="row" title="In which order is it undone?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The stamp of a page is the LSN of its last change: it says what the page has seen.
- Analysis: from the checkpoint on, find the losers and the pages that may be old.
- Redo: from the smallest first LSN, everything that is missing, losers too.
- Undo: the losers’ changes, largest LSN first, one CLR each.
- A CLR is redone, never undone. So a crash during the undo costs nothing twice.
:::

**Read the originals:** [Mohan and others, ARIES, 1992](https://research.ibm.com/publications/aries-a-transaction-recovery-method-supporting-fine-granularity-locking-and-partial-rollbacks-using-write-ahead-logging); [PostgreSQL, Write-Ahead Logging](https://www.postgresql.org/docs/current/wal-intro.html).

Next: what to do when the disk itself is gone.
