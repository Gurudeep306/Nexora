---
id: checkpoints
subject: dbms
chapter: recovery
title: Checkpoints
order: 3
prerequisites: []
pyq_topics: [db/transactions]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every list is worked out by rules/log.ts and compared with every disk that the crash can leave by _checks/dbms/ch14_tricks.py and tests/database-recovery.test.js."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch14_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts (checkpoints), and the PostgreSQL documentation (WAL configuration)."
updated: "2026-12-26"
---

The booking server has been running for three months, and its log has 40 million records. Then the power fails for a second. Must the restart really repeat every payment since
October before the first ticket can be sold?

:::why{#why}
- **The problem:** The log only grows. A page changed in October has surely reached the disk since then, but nothing says so.
- **The obvious way:** Read the whole log and repeat everything, to be safe.
- **Where it hurts:** At 100,000 records in a second, 40 million records take almost 7 minutes. In all that time nobody can work, for changes that are nearly all on the disk already.
- **The idea:** From time to time write every changed page to the disk, and then put a mark into the log: “everything up to here is on the disk”.
:::

:::terms{#terms}
- **Dirty page:** A page in memory that is newer than its copy on the disk.
- **Checkpoint:** The moment when all dirty pages are written, and the record $\langle checkpoint\rangle$ that says so.
- **At work:** A transaction that has started and has neither committed nor aborted. The checkpoint record lists these.
- **Bar:** Our picture of a transaction: a line in time from its start to its end.
:::

## A log that is too long

Set the checkpoint of this small log to 0. That means there is none, and everything is read. Then move it towards the end.

:::machine{#fig-long-log spec="dbms-14-long-log" depth="quick"}
:::

With a checkpoint the restart skips the front of the log. But what about a transaction that was **still working** at that moment?

## What the mark may promise

1. **Write the mark alone.** *Fails:* it promises that the pages are on the disk, and they are not.
2. **Write all dirty pages, then the mark.** Now every change before the mark is on the disk. *Fails:* among them are changes of transactions that are not finished yet.
3. **So keep a list of those at work in the mark.** If one of them never commits, its old changes can still be taken back: their records stay in the log.
4. **The order of the simple checkpoint:** stop new changes for a moment, write the log’s tail, write all dirty pages, write the mark.

A checkpoint **writes** everything. It does not **finish** anything.

:::intuition{#picture title="Keep this picture" depth="quick"}
A photo of a running race. Whoever has crossed the line in the photo is done with. Whoever is still running may win or give up later, so you have to watch them until the end, and
remember where they came from.
:::

:::world{#world}
- **PostgreSQL:** It takes a checkpoint every 5 minutes, or earlier when the log has grown a lot (`checkpoint_timeout`, `max_wal_size`).
- **The price:** Writing all dirty pages at once makes the disk busy. So the writes are spread over the time until the next checkpoint.
- **Games:** A save point is the same idea: after a mistake you repeat only what came after it.
:::

## Which list does it go in?

**Picture it:** draw time from left to right and each transaction as a bar. Two lines go across: the checkpoint and, at the right end, the crash. Every bar has one of five shapes, and
its shape decides.

- Did it **end** before the checkpoint? Then all it wrote is on the disk.
- If not, only one thing counts: did it commit before the crash?

Move the checkpoint and watch the bars change their lists:

:::machine{#fig-bars spec="dbms-14-bars" depth="quick"}
:::

:::note{#rule-bars title="Rule: five bars, three lists" depth="quick"}
| Start | End | List |
|---|---|---|
| before the checkpoint | commit before it | **nothing** |
| before | commit after it | **redo** |
| before | no commit | **undo** |
| after | commit | **redo** |
| after | no commit | **undo** |

Where a transaction **starts** does not matter for its list.
:::

::::example{#ex-lists level="medium" title="Read the lists from a log" depth="quick"}
start $T_1$, start $T_2$, commit $T_1$, **checkpoint**, start $T_3$, commit $T_2$, start $T_4$, commit $T_4$, crash. Which lists?

:::step{why="Who ended before the checkpoint?"}
$T_1$: nothing to do
:::

:::step{why="Who committed after it?"}
$T_2$ and $T_4$: redo
:::

:::step{why="Who is left?"}
$T_3$: undo
:::

:::answer
Undo $T_3$, redo $T_2$ and $T_4$.
:::
::::

Now you, with a checkpoint in the log:

:::machine{#fig-cp-lists spec="dbms-14-cp-lists" depth="quick"}
:::

**Spot it:** a log with (checkpoint), “the undo list and the redo list”, or bars across two lines.

:::trick{#trick-commits-only title="Look only at commit records and the line" depth="quick"}
Commits **after** the line: redo. Commits **before** it: nothing. Whoever started and has no commit: undo.

- **Works when:** the checkpoint wrote all dirty pages.
- **Fails when:** there is no checkpoint, or only a mark without writing the pages (a fuzzy one). Then a commit before the line may need a redo too.
- **Example:** commit $T_4$, checkpoint, commit $T_2$: redo $T_2$ only.
:::

::::example{#ex-before view="row" level="easy" title="Finished before the line" adds="committed work before the line needs no redo" depth="quick"}
$T_1$ changes $X$ and commits. Checkpoint. $T_2$ changes $Y$. Crash. What is done?

:::step{why="$T_1$ ended before the checkpoint."}
nothing
:::

:::step{why="$T_2$ has no commit record."}
undo $T_2$
:::

:::answer
**Undo $T_2$**, nothing else.
:::

:::machine{#fig-x-before spec="dbms-14-ex-before" depth="quick"}
:::
::::

::::example{#ex-across view="row" level="medium" title="Two bars across the line" adds="a commit after the line makes a redo" depth="quick"}
$T_1$ and $T_2$ change $X$ and $Y$. Checkpoint. $T_1$ commits. $T_2$ changes $Y$ again. Crash. Which lists?

:::step{why="$T_1$ committed after the line."}
redo
:::

:::step{why="$T_2$ never committed."}
undo, both changes of $Y$
:::

:::answer
Undo $T_2$, redo $T_1$. All changes of $T_1$ lie before the line, so its redo has nothing left to write.
:::

:::machine{#fig-x-across spec="dbms-14-ex-across" depth="quick"}
:::
::::

::::example{#ex-four view="row" level="gate" title="All kinds at once" adds="one log with four of the five bars" depth="quick"}
start $T_1$, start $T_2$, $T_1$ writes, commit $T_1$, start $T_3$, checkpoint, $T_2$ writes, $T_3$ writes, commit $T_3$, start $T_4$, $T_4$ writes, crash. Which lists?

:::step{why="Ended before the line."}
$T_1$: nothing
:::

:::step{why="Committed after it."}
$T_3$: redo
:::

:::step{why="No commit."}
$T_2$ and $T_4$: undo, first $T_4$, then $T_2$
:::

:::answer
Undo $T_4, T_2$; redo $T_3$.
:::

:::machine{#fig-x-four spec="dbms-14-ex-four" depth="quick"}
:::
::::

::::example{#ex-backwards view="row" level="gate" title="Why the undo list goes back" adds="two undone transactions can share an item" depth="quick"}
$z = 5$. $T_1$ sets it to 7, $T_3$ sets it from 7 to 2, and neither commits. In which order must they be undone?

:::step{why="$T_3$ first writes 7, then $T_1$ writes 5."}
$z = 5$: right
:::

:::step{why="The other way round 5 comes first, then 7."}
$z = 7$: wrong
:::

:::answer
**$T_3$, then $T_1$**: always from the end of the log. The next question writes its undo list in this order.
:::
::::

:::pyq{id="cse-2015-2-cs-46" view="row" title="The undo and the redo list" tests="trick-commits-only" depth="quick"}
:::
:::practice{id="nx-dbms-14-03-q01" view="row" title="Undo, redo or nothing?" depth="quick"}
:::
:::practice{id="nx-dbms-14-03-q02" view="row" title="How many transactions are redone?" depth="quick"}
:::
:::practice{id="nx-dbms-14-03-q03" view="row" title="What a checkpoint promises" depth="quick"}
:::

## How far back must it read?

**Picture it:** the log is a long roll of paper, and you hold its end. You roll it back as far as you need, and no further. How far is that? Lists, undo and redo each give an answer
of their own.

- **Lists:** back to the last checkpoint. Its record names those who were at work.
- **Redo:** from the checkpoint forward. Older changes are on the disk.
- **Undo:** back to the first change of any undone transaction. That can be **far before** the checkpoint.

:::machine{#fig-range spec="dbms-14-range" depth="quick"}
:::

:::note{#rule-range title="Rule: the oldest record that is needed" depth="quick"}
$$\text{first record read} = \min(\text{checkpoint},\; \text{first change of an undone transaction})$$

Everything older can be thrown away. A transaction that runs for hours keeps the log long, however often checkpoints are taken.
:::

::::example{#ex-oldest level="medium" title="The oldest record" depth="quick"}
1 start $T_1$, 2 $T_1$ writes, 3 start $T_2$, 4 $T_2$ writes, 5 commit $T_1$, 6 checkpoint, 7 start $T_3$, 8 $T_3$ writes, 9 commit $T_3$, crash. Which is the oldest record that is needed?

:::step{why="The last checkpoint"}
record 6
:::

:::step{why="$T_2$ is undone. Its first change is older."}
record 4
:::

:::step{why="Take the smaller one."}
$\min(6, 4) = 4$
:::

:::answer
**Record 4.** Records 1 to 3 are not needed any more.
:::
::::

**Spot it:** “how many log records are scanned”, “from where does the redo start”, “which part of the log can be deleted”.

:::trick{#trick-oldest-open title="Find the oldest unfinished transaction" depth="quick"}
Only undone transactions can pull you back over the checkpoint. Take the one with the oldest change.

- **Works when:** pages were written at the checkpoint.
- **Fails when:** you count it for the redo as well. Redo never starts before a checkpoint of this kind.
- **Example:** checkpoint at record 50, $T_9$ is undone and first wrote at record 12: undo reads back to 12, redo starts at 51.
:::

::::example{#ex-short view="row" level="easy" title="Nobody at work at the checkpoint" adds="without open transactions the checkpoint is the end of the way back" depth="quick"}
$T_1$ commits, checkpoint, $T_2$ starts and writes, crash. How far back does the restart read?

:::step{why="Undone: $T_2$, which began after the checkpoint."}
not before it
:::

:::answer
**To the checkpoint.** Everything older can go.
:::

:::machine{#fig-x-short spec="dbms-14-ex-short" depth="quick"}
:::
::::

::::example{#ex-far view="row" level="medium" title="An old transaction" adds="one long transaction pulls the undo back" depth="quick"}
$T_1$ writes $X$ in record 2 and $Z$ in record 6. The checkpoint is record 7. $T_1$ never commits. From which record on is the log needed?

:::step{why="Undone: $T_1$."}
first change in record 2
:::

:::step{why="Compare with the checkpoint."}
$\min(7, 2) = 2$
:::

:::answer
**Record 2.**
:::

:::machine{#fig-x-far spec="dbms-14-ex-far" depth="quick"}
:::
::::

::::example{#ex-time view="row" level="gate" title="How often?" adds="the time between checkpoints bounds the redo" depth="quick"}
A server writes 2,000 log records in a second, and a restart redoes 20,000 in a second. A restart may spend at most 30 seconds on redo. How far apart may checkpoints be?

:::step{why="So many records may lie after the checkpoint."}
$30 \times 20000 = 600000$
:::

:::step{why="The server writes them in this time."}
$600000 / 2000 = 300$ seconds
:::

:::answer
At most **300 s**, five minutes. More checkpoints mean a shorter restart and more writing in between.
:::
::::

:::practice{id="nx-dbms-14-03-q04" view="row" title="The oldest record needed" depth="quick"}
:::
:::practice{id="nx-dbms-14-03-q05" view="row" title="Redo time and the distance" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Checkpoint: write the log’s tail and all dirty pages, then the mark with those at work.
- Ended before the mark: nothing to do. Committed after it: redo. No commit: undo.
- Where a transaction started does not change its list.
- Redo starts at the checkpoint. Undo may have to go further back.
- One long transaction keeps the log long.
:::

:::machine{#fig-whole spec="dbms-14-whole" depth="quick"}
:::

This is the end of the chapter. Beyond GATE, the extra chapter on crashes and many users goes on with ARIES, which takes checkpoints without stopping anybody.
