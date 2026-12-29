---
id: write-ahead-log
subject: dbms
chapter: recovery
title: Failures and the write-ahead log
order: 1
prerequisites: []
pyq_topics: []
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every value after a crash is worked out by rules/log.ts and proved against the definition by _checks/dbms/ch14_lessons.py, ch14_tricks.py and ch14_practice.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts (recovery system), Ramakrishnan and Gehrke, Database Management Systems (crash recovery), and the PostgreSQL documentation (reliability and the write-ahead log)."
updated: "2026-12-29"
---

Asha books a seat on the Aravalli Express and pays 540 rupees. The screen says **Paid**. One second later the power in the server room fails. The new
numbers stood only in the memory of the server, and memory forgets everything without power. Has she paid, and does she have a seat?

:::why{#why}
- **The problem:** A database works in memory and writes to the disk later, because the disk is much slower. A crash wipes the memory in the middle of the work.
- **The obvious way:** Write every changed page to the disk as soon as the transaction is over.
- **Where it hurts:** A booking changes two pages, and a disk writes one after the other. If the power fails between them, a seat is taken and nobody has paid for it.
- **The idea:** Before anything is changed on the disk, write down **what** will be changed, with the old and the new value, in one file that only grows at its end.
:::

:::terms{#terms}
- **Crash:** Memory is lost, the disk is whole. A power cut and a crash of the operating system are both of this kind.
- **Buffer:** The part of memory where pages of the disk are kept and changed.
- **Log:** A file with one record for each step. New records are only ever added at the end.
- **Log record $\langle T_1, X, old, new\rangle$:** Transaction $T_1$ changes $X$ from the old value to the new one. There are records for start, commit and abort too.
- **Tail of the log:** The youngest records. They are still in memory and go to the disk together.
- **Commit:** The promise “this is done and will stay”.
:::

## The power fails between two pages

$S$ is `seats_left` of train 29101 on 15 January. $P$ is what is paid for Asha’s booking, PNR 4101. Watch what is left on the disk.

:::machine{#fig-half spec="dbms-14-half" depth="quick"}
:::

- The disk is not broken. Every number on it can be read.
- It is a state that never should have existed, and nothing on the disk says how it came about.

Not every failure is a crash, and each kind needs its own help:

| What fails | What is lost | What helps |
|---|---|---|
| One transaction: a rule is broken, or a deadlock | nothing | take back its changes |
| The system: power, operating system | memory | the log, in this chapter |
| The disk | the disk | copies on another machine |

## Four tries until the log

Build the method yourself. Each try fails at one place, and the repair is the next try.

1. **Write all pages at the commit.** *Fails:* two pages are two writes. The crash comes between them.
2. **Change the page on the disk, then write a note about it.** *Fails:* the crash comes after the page and before the note. The old value is gone for good.
3. **Write the note first, then the page.** Now the note always knows more than the page. Whatever the crash leaves, the note tells what was going on.
4. **When is the booking done?** When one more note is on the disk: *commit*. It is a single small write, so there is no half of it.

Play the second try, then the third:

:::machine{#fig-rule spec="dbms-14-rule" depth="quick"}
:::

The rule of the third try is called **write-ahead logging**: the log goes ahead, the page follows.

:::intuition{#picture title="Keep this picture" depth="quick"}
A shopkeeper writes every sale into a notebook before touching the shelves. If the lights go out, the shelves may be in any state. The notebook tells what was sold,
and the last line that can be read decides which sale counts.
:::

:::world{#world}
- **PostgreSQL:** Its log is the folder `pg_wal`. A commit waits for the log on the disk, not for the tables.
- **SQLite:** In WAL mode a second file with the ending `-wal` lies beside the database. Phones and browsers keep many of their data this way.
- **File systems:** ext4 on Linux and NTFS on Windows keep a journal of changes to folders and file sizes for the same reason.
- **One write is cheaper too:** The log is written in one place, one record after the other. The pages of many transactions lie all over the disk.
:::

## What survives the crash?

**Picture it:** the server is on again. Its memory is empty. Two things are left: the pages, some old and some new, and the log up to some line. From these two you
have to say who has a seat.

- The pages do not decide. A new value may come from a transaction that never finished, and an old value from one that did.
- The log decides: a transaction is committed when its **commit record is on the disk**.

Move the crash through one booking and look at the last step each time:

:::machine{#fig-crash spec="dbms-14-crash" depth="quick"}
:::

:::note{#rule-commit title="Rule: the commit record decides" depth="quick"}
$$T \text{ is committed} \;\Longleftrightarrow\; \langle T, commit\rangle \text{ is on the disk}$$

Log records that were only in memory never happened. Pages that are old or too new are repaired from the log.
:::

::::example{#ex-paid level="medium" title="Told, but not written" depth="quick"}
$X = 5$. The log on the disk is $\langle T_1, start\rangle$, $\langle T_1, X, 5, 8\rangle$, $\langle T_1, commit\rangle$. Page $X$ on the disk still holds 5. What is $X$ after the restart?

:::step{why="Look for the commit record, not at the page."}
It is on the disk: $T_1$ is committed.
:::

:::step{why="The page misses the change. The record has the new value."}
$X$ is written again: 8
:::

:::answer
$X = $ **8**. Nothing is lost, although page $X$ was never written before the crash.
:::
::::

Now you: the mark shows how far the log had reached the disk.

:::machine{#fig-told spec="dbms-14-told" depth="quick"}
:::

**Spot it:** “just before the commit record is written”, “is flushed to stable storage”, or a log together with a line that says where the crash came.

:::trick{#trick-last-line title="Draw a line under the last record on the disk" depth="quick"}
Everything below the line did not happen. Then look for commit records above it, and nothing else.

- **Works when:** you ask who is committed.
- **Fails when:** you ask what the pages hold. A page can go out before the commit, so it may show work of a transaction that does not count.
- **Example:** $\langle T_1, X, 5, 8\rangle$ is on the disk, $\langle T_1, commit\rangle$ is not. $T_1$ does not count, even if page $X$ holds 8.
:::

::::example{#ex-told-too-late view="row" level="easy" title="One line too short" adds="a commit record in memory is no commit" depth="quick"}
$T_1$ changes $X$ from 5 to 8, and its records are on the disk. It wants to commit. The power fails before the commit record is written. What is $X$ after the restart?

:::step{why="The log ends before a commit record."}
$T_1$ is not committed.
:::

:::step{why="The log has the old value."}
$X$ is 5, or it is set back to 5.
:::

:::answer
**5**. The user was never told “done”, so no promise is broken.
:::

:::machine{#fig-x-told-too-late spec="dbms-14-ex-told-too-late" depth="quick"}
:::
::::

::::example{#ex-page-out view="row" level="medium" title="The page was out already" adds="a new value on the disk can be wrong" depth="quick"}
$X = 5$. $T_1$ changes it to 8, and page $X$ goes to the disk because memory is full. Then the power fails. What does the disk hold, and what will it hold after the restart?

:::step{why="The page was written before the crash."}
On the disk $X = 8$.
:::

:::step{why="The log went out before the page. It has the change and no commit."}
The old value 5 is written back.
:::

:::answer
First **8**, then **5**.
:::

:::machine{#fig-x-page-out spec="dbms-14-ex-page-out" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="gate" title="Three transactions" adds="a commit carries the records of others to the disk" depth="quick"}
$X = 5$, $Y = 6$, $Z = 7$. In this order: $T_1$ sets $X = 8$, $T_2$ sets $Y = 9$, $T_1$ commits, $T_3$ sets $Z = 1$, page $Y$ goes to the disk, crash. What are $X, Y, Z$ after the restart?

:::step{why="The commit of $T_1$ writes the log up to its own record, with the record of $T_2$ in it."}
$T_1$ is committed: $X = 8$.
:::

:::step{why="$T_2$ has no commit record. Page $Y$ holds 9."}
$Y$ goes back to 6.
:::

:::step{why="The record of $T_3$ was only in memory, and so was its page."}
$Z = 7$
:::

:::answer
$X = 8$, $Y = 6$, $Z = 7$.
:::

:::machine{#fig-x-three spec="dbms-14-ex-three" depth="quick"}
:::
::::

::::example{#ex-group view="row" level="gate" title="Fewer writes than commits" adds="one write of the log can hold many commits" depth="quick"}
One write of the log takes 5 ms. 1000 transactions want to commit in one second. How many commits must share a write at least?

:::step{why="In one second the disk can do this many writes."}
$1000 / 5 = 200$
:::

:::step{why="All commits have to fit into them."}
$1000 / 200 = 5$
:::

:::answer
At least **5** commits in each write. This is called group commit: each one waits a little, and the disk keeps up.
:::
::::

:::practice{id="nx-dbms-14-01-q01" view="row" title="Which one is committed?" depth="quick"}
:::
:::practice{id="nx-dbms-14-01-q02" view="row" title="The value after the restart" depth="quick"}
:::
:::practice{id="nx-dbms-14-01-q03" view="row" title="True statements after a crash" depth="quick"}
:::

## May this page go to the disk now?

**Picture it:** memory is full, and page $X$ has to make room for another one. A transaction that is still working has changed it. May you write it out? Only if somebody could
repair it afterwards.

- The disk must already know the old value, in case the transaction is taken back.
- So the log goes first, **up to the last change of this page**. Records of other pages may wait.

:::machine{#fig-order spec="dbms-14-order" depth="quick"}
:::

:::note{#rule-ahead title="Rule: write-ahead logging" depth="quick"}
$$\text{log on the disk} \;\ge\; \text{last change of the page} \quad\text{before the page is written}$$

$$\text{log on the disk} \;\ge\; \text{commit record} \quad\text{before “done” is said}$$

Read $\ge$ as “reaches at least up to”. The first line makes taking back possible, the second makes the promise true.
:::

::::example{#ex-how-far level="medium" title="How far must the log go?" depth="quick"}
Records: 1 $\langle T_1, start\rangle$, 2 $\langle T_1, X, 5, 8\rangle$, 3 $\langle T_1, Y, 6, 9\rangle$, 4 $\langle T_1, X, 8, 2\rangle$, 5 $\langle T_1, Z, 7, 1\rangle$. All are in memory. Page $X$ shall go out. How many records must go first?

:::step{why="Find the last change of page $X$."}
record 4
:::

:::step{why="A log is written from the front, without gaps."}
records 1 to 4
:::

:::answer
**4 records.** Record 5 belongs to another page and may wait.
:::
::::

**Spot it:** “WAL”, “before the data page is written”, “which of these orders is safe”, or numbered actions of a buffer manager.

:::trick{#trick-last-change title="Look for the last change of this page only" depth="quick"}
The page may go when the record of its **last** change is on the disk. The log is written in order, so the older ones are there too.

- **Works when:** one page wants to go out.
- **Fails when:** a commit is asked. Then every record up to the commit must be there.
- **Example:** the log is on the disk up to record 3, and $X$ was changed in record 4. Page $X$ has to wait.
:::

::::example{#ex-other-page view="row" level="easy" title="A record of another page" adds="records of other pages do not hold a page back" depth="quick"}
The record of $X$ is on the disk, the one of $Y$ only in memory. May page $X$ go out?

:::step{why="Its last change is on the disk."}
It can be taken back.
:::

:::step{why="The missing record is about $Y$."}
It holds back page $Y$ only.
:::

:::answer
**Yes.** Page $Y$ may not.
:::

:::machine{#fig-x-other-page spec="dbms-14-ex-other-page" depth="quick"}
:::
::::

::::example{#ex-commit-last view="row" level="medium" title="Pages first, commit last" adds="pages may go out before the commit" depth="quick"}
$T_1$ changes $X$ and $Y$. Both pages are written, and only then does it commit. Is this allowed?

:::step{why="Each page takes its log records along, before it."}
The rule is kept.
:::

:::step{why="A crash before the commit finds old values in the log."}
Both can be taken back.
:::

:::answer
**Yes.** The rule says nothing about pages and commits, only about pages and their records.
:::

:::machine{#fig-x-commit-last spec="dbms-14-ex-commit-last" depth="quick"}
:::
::::

::::example{#ex-one-write view="row" level="gate" title="The fewest writes" adds="one write of the log serves several transactions" depth="quick"}
$T_1$ changed $X$, $T_2$ changed $Y$. All records are in memory. What is the smallest number of writes to the disk after which **both** pages may go out?

:::step{why="One write takes the whole tail of the log."}
Both records go out together.
:::

:::answer
**1.** After that both pages may follow, in any order.
:::

:::machine{#fig-x-one-write spec="dbms-14-ex-one-write" depth="quick"}
:::
::::

:::practice{id="nx-dbms-14-01-q04" view="row" title="How many records must go first?" depth="quick"}
:::
:::practice{id="nx-dbms-14-01-q05" view="row" title="Which order is safe?" depth="quick"}
:::
:::practice{id="nx-dbms-14-01-q06" view="row" title="Which order loses the old value?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A crash empties memory. The pages and the log on the disk stay.
- Committed means: the commit record is on the disk. The pages may follow later.
- What stood only in the tail of the log never happened.
- Write-ahead: a page goes out only after the record of its last change.
- A page on the disk may be too old **or** too new. The log can repair both.
:::

Next: how the restart repairs the pages, record by record.
