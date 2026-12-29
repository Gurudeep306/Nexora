---
id: backups
subject: dbms
chapter: crashes-many-users
title: Shadow paging, backups and disk loss
order: 5
prerequisites: []
pyq_topics: []
est_minutes: 30
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every restore is worked out by rules/backup.ts and compared with a search over all sets of copies by _checks/dbms/ch14_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, Elmasri and Navathe, Fundamentals of Database Systems (shadow paging), and the PostgreSQL documentation (continuous archiving and point-in-time recovery)."
updated: "2026-12-29"
---

**Extra: GATE does not ask this.** It is the part of a database that you need on your worst day.

A clerk wants to delete one cancelled booking. The condition is forgotten, and all rows of `booking` are gone. The change is committed, correctly logged, and copied to the second
server within a second. No crash has happened. Which part of the database can help now?

:::why{#why}
- **The problem:** The log repairs what a **crash** breaks. It does not help when the disk with the log is broken, or when a committed command was wrong.
- **The obvious way:** Keep a second server that repeats every change at once.
- **Where it hurts:** It helps against a broken disk. A wrong command it repeats as well, so after one second both servers are empty.
- **The idea:** Keep **old** copies in another place, and all log records since. Load a copy, play the log forward, and stop just before the mistake.
:::

:::terms{#terms}
- **Backup:** A copy of the database at one moment, kept in another place.
- **Full, differential, incremental:** Everything; everything new since the last **full** one; everything new since the last copy of **any** kind.
- **Log archive:** Finished pieces of the log, copied away and kept.
- **Point-in-time recovery:** Load a copy and play the log forward up to a chosen moment.
- **Replica:** A second server that follows every change.
- **Shadow paging:** A way to survive crashes without a log: new pages beside the old ones, and one pointer.
:::

## A replica is not a backup

:::machine{#fig-replica spec="dbms-14-replica" depth="quick"}
:::

- A **replica** answers “the machine is broken”. It has the newest state, also when the newest state is wrong.
- A **backup** answers “the data is wrong”. It has an old state, so it alone loses the work since then.
- The **log archive** closes the gap between the two.

## From a copy to any minute

1. **Copy everything every night.** *Fails:* the copy is large, and the work of a day is lost.
2. **Copy every night only what is new.** Small copies, but a restore needs the full one and **all** the small ones. *Fails:* one unreadable copy breaks the chain.
3. **Copy what is new since the last full copy.** These grow day by day, but a restore needs only two: the full one and the last of them.
4. **Keep the log too.** Each copy says from which record on it is complete. From there the log brings it to **any** moment.

Two numbers describe a plan. How much work may be lost at most? Books call it the recovery point objective, **RPO**. How long may the restore take? That is the recovery time objective, **RTO**.

:::intuition{#picture title="Keep this picture" depth="quick"}
A backup is a photo, the log archive is the film since then. Put the photo on the table, run the film, and stop it one picture before the accident.
:::

:::world{#world}
- **PostgreSQL:** A base backup and the archived log files, with a target time at which the replay stops. That is all that point-in-time recovery needs.
- **The 3-2-1 rule:** Three copies, on two kinds of storage, one of them in another building.
- **A backup that was never restored is a hope.** Teams load one regularly to see that it works, and how long it takes.
- **LMDB and the file systems ZFS and Btrfs** never overwrite a page in use. That is the idea of shadow paging.
:::

## From which copy do we restore?

**Picture it:** it is Wednesday evening, the disk is gone, and you have a shelf with copies. You want the state of one certain hour. Which copies do you carry to the new machine, and in which
order do you load them?

- Start with the youngest **full** copy from before that hour.
- Then what belongs to it: the last differential one, or all incremental ones since.
- Then the log, from the last loaded copy up to the wanted moment.

:::machine{#fig-moment spec="dbms-14-moment" depth="quick"}
:::

:::note{#rule-restore title="Rule: full copy, chain, log" depth="quick"}
$$\text{lost work} = \text{wanted moment} - \text{last moment that a copy or the log reaches}$$

With **incremental** copies load the full one and every copy since. With **differential** ones load the full one and only the last. Never load a copy that is younger than the wanted moment.
:::

::::example{#ex-wed level="medium" title="Wednesday evening" depth="quick"}
Full copy on Sunday at 0:00, incremental ones on Monday, Tuesday and Wednesday at 0:00. The log archive is complete up to Wednesday 18:00. The disk dies at Wednesday 20:00. What do you load, and what is lost?

:::step{why="The youngest full copy, then the whole chain."}
Sunday, Monday, Tuesday, Wednesday
:::

:::step{why="The log from the last copy on."}
Wednesday 0:00 to 18:00
:::

:::step{why="Compare with the moment of the loss."}
$20 - 18 = 2$ hours
:::

:::answer
**4 copies and 18 hours of log.** 2 hours of work are lost.
:::
::::

**Spot it:** “which backups are needed”, “differential or incremental”, “RPO”, “point-in-time”, “someone dropped a table at 14:05”.

:::trick{#trick-two-or-all title="Differential: two. Incremental: all" depth="quick"}
Differential copies start again from the **full** one each time, so the last one has everything. Incremental copies each hold one night.

- **Works when:** a plan uses one of the two kinds.
- **Fails when:** both are mixed. Then load the full one, the last differential, and the incremental ones after it.
- **Example:** full on Sunday, three nights, restore on Wednesday: 2 copies or 4 copies.
:::

::::example{#ex-inc view="row" level="easy" title="A copy every night" adds="incremental copies need the whole chain" depth="quick"}
Full copy at hour 0, incremental ones at hours 24, 48 and 72, no log archive. The disk dies at hour 80. What is loaded and lost?

:::step{why="All copies are needed."}
0, 24, 48, 72
:::

:::step{why="Nothing knows the work after hour 72."}
$80 - 72 = 8$
:::

:::answer
**4 copies**, and **8 hours** are lost.
:::

:::machine{#fig-x-inc spec="dbms-14-ex-inc" depth="quick"}
:::
::::

::::example{#ex-diff view="row" level="medium" title="Differential copies" adds="the last differential copy replaces the ones before it" depth="quick"}
The same nights, but each copy holds everything since hour 0. What is loaded now?

:::step{why="The full one and the last differential one."}
0 and 72
:::

:::answer
**2 copies**, and again 8 hours are lost. The restore is shorter, the nightly copies are larger.
:::

:::machine{#fig-x-diff spec="dbms-14-ex-diff" depth="quick"}
:::
::::

::::example{#ex-log view="row" level="gate" title="One hour before the mistake" adds="a wrong command is left out by stopping early" depth="quick"}
Full copies at hours 0 and 48. At hour 61 a table is dropped. The log archive reaches to hour 70. How do you get the state of hour 60?

:::step{why="The youngest full copy before hour 60."}
hour 48
:::

:::step{why="Replay the log and stop in time."}
hours 48 to 60
:::

:::answer
Load **one copy**, replay **12 hours**, lose nothing up to hour 60. A replay to the end would drop the table again.
:::

:::machine{#fig-x-log spec="dbms-14-ex-log" depth="quick"}
:::
::::

:::practice{id="nx-dbms-18-05-q01" view="row" title="Which copies are loaded?" depth="quick"}
:::
:::practice{id="nx-dbms-18-05-q02" view="row" title="How much work is lost?" depth="quick"}
:::
:::practice{id="nx-dbms-18-05-q03" view="row" title="A replica or a backup?" depth="quick"}
:::

## What does one pointer change?

**Picture it:** you rewrite three pages of a printed book. You leave the old pages alone, print new ones, and write a new table of contents. At last you change one line on the
first page: “see the new contents”.

Until that moment every reader sees the old book, whole. After it, the new one.

- The **page table** says in which block each page stands. The **root** says which page table is in use.
- Changes go to free blocks and into a copy of the table. The old table is the **shadow**.
- Writing the root is one block, and that is the commit.

:::machine{#fig-shadow spec="dbms-14-shadow" depth="quick"}
:::

:::note{#rule-shadow title="Rule: shadow paging needs no undo and no redo" depth="quick"}
A crash **before** the root is written leaves the old state, one **after** it the new state. Both are whole.

The order: first all new pages, then the new page table, then the root.
:::

::::example{#ex-shadow-count level="medium" title="What does a commit write?" depth="quick"}
A transaction changes 3 pages. The page table fits in one block. How many blocks are written until it is committed?

:::step{why="Each changed page goes to a free block."}
3
:::

:::step{why="The new page table"}
1
:::

:::step{why="The root"}
1
:::

:::answer
$3 + 1 + 1 = $ **5** blocks.
:::
::::

**Spot it:** “shadow page table”, “current page table”, “no undo and no redo”, “copy on write”.

:::trick{#trick-follow-root title="Follow the root" depth="quick"}
Ask only: which table does the root on the disk name? All pages of that table are the database. All other blocks are free.

- **Works when:** a crash comes at any moment of one transaction.
- **Fails when:** many transactions run at once. They share one table and one root, so they cannot commit one by one.
- **Example:** the new pages are there, the root is not written: the old state holds.
:::

::::example{#ex-one-page view="row" level="easy" title="One page changes" adds="the unchanged pages are shared by both tables" depth="quick"}
Two pages, one is changed. How many blocks are in use while the transaction runs, without the tables and the root?

:::step{why="Both old blocks stay."}
2
:::

:::step{why="The new version of one page"}
1
:::

:::answer
**3.** The unchanged page is not copied: both tables name the same block.
:::

:::machine{#fig-x-one-page spec="dbms-14-ex-one-page" depth="quick"}
:::
::::

::::example{#ex-both-pages view="row" level="medium" title="Every page changes" adds="old blocks become garbage after the commit" depth="quick"}
Two pages, both are changed, then the root is switched. Which blocks are free now?

:::step{why="The root names the new table: b3 and b4."}
in use
:::

:::step{why="Nobody names the old blocks any more."}
b1 and b2
:::

:::answer
**b1 and b2.** Somebody has to collect them, and neighbours on the disk are no longer neighbours.
:::

:::machine{#fig-x-both-pages spec="dbms-14-ex-both-pages" depth="quick"}
:::
::::

::::example{#ex-tree view="row" level="gate" title="A page table with two levels" adds="only the path to a changed page is copied" depth="quick"}
The page table is a tree: the root names 4 blocks of 256 entries each. One page changes. Which blocks are written?

:::step{why="The new version of the page"}
1
:::

:::step{why="The block of the table with its entry"}
1 of 4
:::

:::step{why="The root, with one new entry"}
1
:::

:::answer
**3** blocks. The other three blocks of the table are shared. Trees that never overwrite work like this.
:::
::::

:::practice{id="nx-dbms-18-05-q04" view="row" title="The state after the crash" depth="quick"}
:::
:::practice{id="nx-dbms-18-05-q05" view="row" title="True statements about shadow paging" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Crash: the log. Broken disk: a replica or a backup. Wrong command: an old copy and the log up to the minute before.
- Full copy, then the last differential one or all incremental ones, then the log.
- Lost work: from the last moment that a copy or the log reaches.
- Shadow paging: new pages, new table, one root. No undo, no redo.
- Test a backup by restoring it.
:::

**Read the originals:** [PostgreSQL, Continuous Archiving and Point-in-Time Recovery](https://www.postgresql.org/docs/current/continuous-archiving.html); [Lorie, Physical Integrity in a Large Segmented Database, 1977 (shadow paging)](https://researchr.org/publication/Lorie77).

This is the end of the chapter. Next: databases that are larger than one machine.
