---
id: key-value
subject: dbms
chapter: sql-or-nosql
title: Key-value stores and LSM trees
order: 1
prerequisites: [write-ahead-log, b-trees]
pyq_topics: []
est_minutes: 34
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The answers of the store were given by a real Redis 7.0, those of the table by PostgreSQL 19 (scripts/gate-notes/postgres.mjs). Every number of files and entries is counted in _checks/dbms/_lib_beyond.py."
  - "Redis documentation, SET https://redis.io/docs/latest/commands/set/"
  - "O'Neil and others, The Log-Structured Merge-Tree, 1996 https://doi.org/10.1007/s002360050048"
  - "DeCandia and others, Dynamo: Amazon's Highly Available Key-value Store, 2007 https://doi.org/10.1145/1294261.1294281"
updated: "2026-12-29"
---

You choose a seat and go to the payment page. For ten minutes nobody else may take it. If you do not pay, it must be free again. That is one key, one value and a time limit. Do you need a table for that?

This chapter is **beyond the GATE syllabus**. “Which database would you take, and why?” is a favourite question in interviews.

:::why{#why}
- **The problem:** Some data is asked for in one way only: by its key. But a table is ready for every kind of question, and that costs work at each write.
- **The obvious way:** Use a table all the same. For most sites this is quite fast enough.
- **Where it hurts:** Millions of short-lived entries come and go every minute. Each one is planned, logged, indexed and cleaned up.
- **The idea:** Let the store do **one** thing: give the value for a key. Then it can be simple, fast, and easy to spread over machines.
:::

:::terms{#terms}
- **NoSQL:** A loose name for stores whose main shape is not the table.
- **Key-value store:** One key, one value. The store does not look inside the value.
- **Time limit (TTL):** After it, the store throws the key away by itself.
- **LSM tree:** Entries gather in memory, go to the disk as sorted files, and are merged later.
- **Tombstone:** An entry that says: this key is deleted.
:::

## One ticket, four shapes

The same three tickets, and the same three questions. Go through all four shapes:

:::machine{#fig-shapes spec="dbms-20-shapes" depth="quick"}
:::

- Each shape answers **one** kind of question in a single step.
- Only the tables answer all three without any plan made before.
- The less a store knows about its data, the easier it is to spread.

## At its place, or at the end?

How can a store take very many writes? Eight rows change, and they stand far from each other:

:::machine{#fig-updates spec="dbms-20-updates" depth="quick"}
:::

- At their places: 8 blocks, each with 3 rows that did not change. A B+ tree works like this.
- At the end: 2 blocks, one behind the other.
- The price comes later: now a row can stand in **two** places, and a reader must know which one is newer.

:::intuition{#picture title="Keep this picture" depth="quick"}
A cloakroom. You give a number and get your coat. Nobody there can tell you how many blue coats there are. That is why it is so quick.
:::

:::world{#world}
- **Redis:** Keys and values in memory, often in front of a table database. The command below is [real](https://redis.io/docs/latest/commands/set/).
- **RocksDB, LevelDB, Cassandra:** They write by the method of the [LSM paper](https://doi.org/10.1007/s002360050048).
- **DynamoDB:** Key-value over many machines. Its ideas come from the [Dynamo paper](https://doi.org/10.1145/1294261.1294281).
- **PostgreSQL:** A table with a primary key does the same job. Begin with that, and measure.
:::

## When is a key enough?

**Picture it:** a sticky note on a seat: “taken until 10:10”. Whoever comes reads the note and looks for another seat. At 10:10 it falls off by itself, and nobody has to walk through the train and collect old notes.

:::machine{#fig-hold spec="dbms-20-hold" depth="quick"}
:::

:::note{#rule-key title="Rule: when to take a key-value store" depth="quick"}
Take it when all three are true:

1. Every question names the **whole key**.
2. Each entry stands alone. No rule ties it to another one.
3. Losing the last second in a crash would be bearable.

If one is false, use a table. The third point depends on the settings of the store.
:::

::::example{#ex-what level="medium" title="Three kinds of data" depth="quick"}
Which of these fit: (a) who is logged in, by a code, (b) payments, (c) the result of a slow search, kept for a minute?


:::step{why="One code, one entry. If it is lost, the person signs in again."}
(a) fits
:::

:::step{why="A payment belongs to a booking, and none may ever be lost."}
(b) does not fit
:::

:::step{why="The words of the search are the key. If it is lost, search again."}
(c) fits, and this is the most common use: a **cache**
:::

:::answer
**(a) and (c).** The booking itself stays in a table.
:::
::::

**Spot it:** “session”, “cache”, “expires after”, “rate limit”, “lookup by id only”.

:::trick{#trick-main title="Say the main question aloud" depth="quick"}
Finish the sentence “A thousand times a second, somebody asks for …”. One key, one thing, or one path? The noun is the shape.


- **Works when:** one question makes up most of the work.
- **Fails when:** many different questions are asked, or nobody knows them yet. Then take tables.
- **Example:** “… the holder of this seat”: a key.
:::

::::example{#ex-free view="row" level="easy" title="The time is over" adds="the store forgets by itself" depth="quick"}
Asha holds B1-9 for 5 minutes and does not pay. Ravi tries after 6 minutes. What does the store answer?


:::step{why="After 300 seconds the key is thrown away."}
For the store there is no such key.
:::

:::answer
**OK: Ravi has the seat.** No program had to tidy up.
:::

:::machine{#fig-x-free spec="dbms-20-ex-free" depth="quick"}
:::
::::

::::example{#ex-row view="row" level="medium" title="The same rule in a table" adds="a table can do it, with more words" depth="quick"}
A table has one row for each held seat, with a column `until`. Ravi tries after 3 minutes, and the limit is 10. Which condition stops him?


:::step{why="The seat is the primary key, so a second row is impossible."}
The insert becomes an update.
:::

:::step{why="The update is only allowed when the time is over."}
`WHERE hold.until <= now()`
:::

:::answer
**The WHERE of the update.** It is false, so 0 rows change.
:::

:::machine{#fig-x-row spec="dbms-20-ex-row" depth="quick"}
:::
::::

::::example{#ex-cache view="row" level="gate" title="What a cache is worth" adds="the average time with a share of hits" depth="quick"}
A search takes 80 ms in the database. The key-value store answers in 1 ms and has the result in 90% of the cases. How long does a search take on average?


:::step{why="The store is asked first, every time."}
1 ms always
:::

:::step{why="In 10% of the cases the database must work as well."}
$0.1 \cdot 80 = 8$ ms
:::

:::answer
$1 + 8 = 9$ ms. With 99% it would be 1.8 ms, five times better again.
:::
::::

:::practice{id="nx-dbms-20-01-q01" view="row" title="A code and a visitor" depth="quick"}
:::
:::practice{id="nx-dbms-20-01-q02" view="row" title="With and without a cache" depth="quick"}
:::

## Where does a write go?

**Picture it:** letters come in all day. You sort the small pile in your hand and lay it down. In the evening you merge the piles. Nobody runs to the archive for each single letter.

:::machine{#fig-lsm spec="dbms-20-lsm" depth="quick"}
:::

1. A write goes into memory, to its sorted place. A line in a log makes it safe.
2. When memory is full, it becomes a file. A file is never changed.
3. When there are too many files, they are merged, and old values fall away.

:::note{#rule-lsm title="Rule: newest first" depth="quick"}
The first entry that is found for a key counts, also when it is a tombstone. A key that does not exist is looked for in **every** file.

Therefore each file has a small **Bloom filter** in memory. It says “surely not here” or “perhaps here”. Most files need not be opened.
:::

::::example{#ex-files level="medium" title="How many files are opened?" depth="quick"}
Memory holds 3 entries. Written are, in this order: 4, 1, 6, then 2, 4, 8, then 9, 5. Nothing has been merged. How many files are opened to find 4, 6 and 7?


:::step{why="Two times memory was full. 5 and 9 still wait there."}
Newest file: 2, 4, 8. Oldest file: 1, 4, 6.
:::

:::step{why="It stands in the newest file. The older 4 is not looked at."}
4: 1 file
:::

:::step{why="Not in the newest one."}
6: 2 files
:::

:::step{why="Nowhere, and only the end tells."}
7: 2 files
:::

:::answer
**1, 2 and 2.** With good filters, 7 would open none.
:::
::::

**Spot it:** “write-heavy”, “memtable”, “SSTable”, “compaction”, “append-only”, “write amplification”.

:::trick{#trick-newest title="Stop at the first one" depth="quick"}
Write the places in one line: memory, newest file, …, oldest file. Go from the left, and stop at the first hit.


- **Works when:** **one** key is asked for.
- **Fails when:** a range is asked for. Then all places must be read and merged, because each may have a part.
- **Example:** 9 is a tombstone in a new file and a value in an old one: it is deleted.
:::

:::trick{#trick-rewrites title="Count each entry once for each file" depth="quick"}
An entry is written when memory is flushed, and again in each merge that it goes through. Add this up and divide by the changes.


- **Works when:** you are asked for the write amplification.
- **Fails when:** a key is written twice, or deleted. Then old entries fall away, and the merge writes fewer.
- **Example:** 4 keys in 2 files, then one merge: $4 + 4 = 8$ entries for 4 changes.
:::

::::example{#ex-lsm view="row" level="easy" title="Six changes, counted" adds="old values fall away in the merge" depth="quick"}
Memory holds 2 entries, and 2 files are merged at once. Written are 2, 6, 2, 4, then 6 is deleted, then 1. How many entries go to the disk in all?


:::step{why="Three times memory was full."}
$3 \cdot 2 = 6$ entries
:::

:::step{why="2 and 6, 2 and 4: the older 2 falls away."}
the merge writes 3
:::

:::answer
**9 entries** for 6 changes: 1.5 for each.
:::

:::machine{#fig-x-lsm spec="dbms-20-ex-lsm" depth="quick"}
:::
::::

::::example{#ex-tomb view="row" level="medium" title="A deleted key" adds="deleting writes something" depth="quick"}
5 and 2 are written, and a file is made. Then 5 is deleted and 8 is written, and there is a second file. What does a search for 5 find?


:::step{why="The newest file is opened first."}
It finds the tombstone and stops.
:::

:::answer
**“Deleted”**, after 1 file. The old value still lies in the other file until the next merge.
:::

:::machine{#fig-x-tomb spec="dbms-20-ex-tomb" depth="quick"}
:::
::::

::::example{#ex-bloom view="row" level="gate" title="What a filter saves" adds="the expected number of files with a filter" depth="quick"}
A key does not exist. There are 20 files, and each filter says “perhaps here” wrongly in 1 of 100 cases. How many files are opened, without and with filters?


:::step{why="Every file could have it."}
Without: 20
:::

:::step{why="Only the wrong alarms are opened."}
With: $20 \cdot \tfrac{1}{100} = 0.2$ on average
:::

:::answer
**20 against 0.2.** A filter never says “surely not” wrongly, so nothing is lost.
:::
::::

:::practice{id="nx-dbms-20-01-q03" view="row" title="Files opened for one key" depth="quick"}
:::
:::practice{id="nx-dbms-20-01-q04" view="row" title="Entries for eight changes" depth="quick"}
:::
:::practice{id="nx-dbms-20-01-q05" view="row" title="True about such stores" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Key-value: one key, one closed value, often with a time limit.
- Good for sessions, holds and caches. Not for payments.
- An LSM tree gathers writes in memory and lays down sorted files.
- A read looks into memory, then into the files from the newest on.
- Deleting writes a tombstone, and a merge removes it.
:::

Next: a value that the store can look into.
