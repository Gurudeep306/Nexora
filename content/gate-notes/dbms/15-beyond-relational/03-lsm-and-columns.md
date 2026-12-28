---
id: lsm-and-columns
subject: dbms
chapter: beyond-relational
title: LSM trees and column stores
order: 3
prerequisites: [nosql]
pyq_topics: []
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number of files, entries and blocks is counted by running the stores in _checks/dbms/_lib_beyond.py."
  - "The structures checked against O'Neil and others, The Log-Structured Merge-Tree (1996), and Kleppmann, Designing Data-Intensive Applications (storage and retrieval)."
updated: "2026-12-26"
---

You keep a diary of your spending. Do you turn back to the page “food” for each apple? No. You write everything on the last page, one line after the other, and sort it on Sunday.

This lesson goes **beyond the GATE syllabus**. It explains what stands under many of the large stores of today.

:::why{#why}
- **The problem:** A B+ tree writes each change at its own place on the disk. Changes at random places touch a block each.
- **The obvious way:** Keep more blocks in memory and write them later. That helps until the table is much larger than memory.
- **Where it hurts:** A million sensors send a value every second. And in the evening somebody wants the sum of **one** column of a table with a hundred.
- **The idea:** Lay the bytes down for the work that is done: for writes one behind the other, for sums one column beside the other.
:::

:::terms{#terms}
- **LSM tree:** Log-structured merge tree: entries gather in memory, go to the disk as sorted files, and are merged later.
- **Flush:** The full memory is written as one new file.
- **Compaction:** Several files are merged into one.
- **Tombstone:** An entry that says: this key is deleted.
- **Column store:** All values of one column stand together, then those of the next.
:::

## At its place, or at the end?

Eight rows change. They stand far from each other.

:::machine{#fig-updates spec="dbms-15-updates" depth="quick"}
:::

- At their places: 8 blocks, each with 3 rows that did not change.
- At the end: 2 blocks, one behind the other.
- The price comes later: now a row can stand in **two** places, and a reader must know which one is newer.

## Gather, write, merge

How do we keep order, if we only ever write at the end? Entries are sorted **before** they go to the disk, and files are merged like the sorted runs of an external sort.

:::machine{#fig-lsm spec="dbms-15-lsm" depth="quick"}
:::

1. A write goes into memory, to its sorted place. A line in a log on the disk makes it safe against a power cut.
2. When memory is full, it becomes a file. A file is never changed.
3. When there are too many files, they are merged, and old values fall away.

:::intuition{#picture title="Keep this picture" depth="quick"}
Letters come in all day. You sort the small pile in your hand and lay it down. In the evening you merge the piles. Nobody runs to the archive for each letter.
:::

:::world{#world}
- **RocksDB, LevelDB, Cassandra:** all are built on LSM trees.
- **DuckDB, ClickHouse, BigQuery:** all keep their tables by column.
- **Parquet:** a file format with columns, used for nearly all large data sets.
- **Sums in a report:** a column store can be a hundred times faster, on the same machine.
:::

## Where does a write go?

**Picture it:** a notice board with papers pinned over each other. To find the valid rule for “parking”, you read from the **top** paper down, and stop at the first one that mentions parking.

- A write always goes to the same place: into memory.
- So the work is on the side of the **reader**: memory, then the files from the newest to the oldest.

:::machine{#fig-lookup spec="dbms-15-lookup" depth="quick"}
:::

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

:::machine{#fig-x-lsm spec="dbms-15-ex-lsm" depth="quick"}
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

:::machine{#fig-x-tomb spec="dbms-15-ex-tomb" depth="quick"}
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

:::practice{id="nx-dbms-15-03-q01" view="row" title="Files opened for one key" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q02" view="row" title="Entries for eight changes" depth="quick"}
:::

## Rows or columns?

**Picture it:** a class photo, or one sheet for each question of a test. For “everything about Asha” you want her row. For “the average of question 3” you want one sheet, and not thirty booklets.

:::machine{#fig-layout spec="dbms-15-layout" depth="quick"}
:::

:::note{#rule-columns title="Rule: blocks for c columns of all rows" depth="quick"}
$$\text{row store: } \left\lceil \frac{n}{\lfloor B / R \rfloor} \right\rceil$$

$$\text{column store: } c \cdot \left\lceil \frac{n}{\lfloor B / w \rfloor} \right\rceil$$

$n$ rows, $B$ bytes in a block, $R$ bytes in a row, $w$ bytes in a value. The row store reads the same for one column as for all.
:::

:::machine{#fig-scan spec="dbms-15-scan" depth="quick"}
:::

And there is a second gain: equal values stand side by side.

:::machine{#fig-runs spec="dbms-15-runs" depth="quick"}
:::

::::example{#ex-three-columns level="medium" title="Three columns of twenty" depth="quick"}
A table has 100,000 rows with 20 columns of 8 bytes. A block has 8192 bytes. A report reads 3 columns. How many blocks are read in each store?


:::step{why="A row has 160 bytes, and 51 of them fit."}
Rows: $\lceil 100{,}000 / 51 \rceil = 1961$
:::

:::step{why="1024 values fit into a block."}
Columns: $3 \cdot \lceil 100{,}000 / 1024 \rceil = 3 \cdot 98 = 294$
:::

:::answer
**1961 against 294**, before anything is compressed.
:::
::::

**Spot it:** “OLAP”, “analytic queries”, “aggregates over a few columns”, “run-length encoding”.

:::trick{#trick-share title="Columns read, out of all columns" depth="quick"}
The column store reads about that share of what the row store reads. 3 of 20: about 15%.


- **Works when:** all rows are needed, and the columns are about equally wide.
- **Fails when:** only a few rows are wanted. With an index the row store then reads one block for each, the other one a block for each **column**.
- **Example:** 294 of 1961 blocks is 15%.
:::

:::trick{#trick-sort title="Sort by the column with few values" depth="quick"}
After sorting there is one run for each value. Count the different values: that is the number of pairs.


- **Works when:** it is the **first** column of the sort order.
- **Fails when:** it is a later one. Its runs start again for every value of the first.
- **Example:** 12 cities in 7 runs become 2 runs.
:::

::::example{#ex-runs view="row" level="easy" title="Grades in a row" adds="each change of value begins a new pair" depth="quick"}
A column holds A, A, A, B, B, A, A, C. How many pairs of value and number are stored? How many after sorting?


:::step{why="Three A, two B, two A, one C."}
4 pairs
:::

:::step{why="One run for A, one for B, one for C."}
3 pairs
:::

:::answer
**4, and 3 after sorting.**
:::

:::machine{#fig-x-runs spec="dbms-15-ex-runs" depth="quick"}
:::
::::

::::example{#ex-scan view="row" level="medium" title="Eight columns of ten" adds="with most columns the gain is small" depth="quick"}
40,000 rows, 10 columns of 16 bytes, blocks of 4096 bytes. A question reads 8 columns. Compare.


:::step{why="25 rows fit into a block."}
Rows: 1600
:::

:::step{why="256 values fit: 157 blocks for a column."}
Columns: $8 \cdot 157 = 1256$
:::

:::answer
**1600 against 1256.** Hardly worth a second system.
:::

:::machine{#fig-x-scan spec="dbms-15-ex-scan" depth="quick"}
:::
::::

::::example{#ex-point view="row" level="gate" title="Fifty complete rows" adds="for single rows the column store loses" depth="quick"}
An index finds 50 rows that lie far apart. The table has 20 columns, and every column is wanted. How many blocks are read at most in each store?


:::step{why="Each row stands in one block."}
Rows: 50
:::

:::step{why="Each row has a value in 20 places."}
Columns: $50 \cdot 20 = 1000$
:::

:::answer
**50 against 1000.** That is why shops sell from rows and count in columns.
:::
::::

:::practice{id="nx-dbms-15-03-q03" view="row" title="Two columns of twelve" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q04" view="row" title="Pairs for ten values" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q05" view="row" title="True about the new layouts" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- LSM tree: gather in memory, write sorted files, merge later.
- Writes are cheap and in one go. Reads look from the newest place to the oldest.
- Deleting writes a tombstone. A merge clears it away.
- A Bloom filter spares files that surely do not have the key.
- Column store: a sum reads only its own columns.
- Equal neighbours shrink to pairs, most of all after sorting.
- Whole single rows belong into a row store.
:::

Next: a whole system that is built only for questions over years.
