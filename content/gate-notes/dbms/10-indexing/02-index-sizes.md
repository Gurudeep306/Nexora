---
id: index-sizes
subject: dbms
chapter: indexing
title: Index size and multilevel indexes
order: 2
prerequisites: [index-kinds]
pyq_topics: [db/indexing]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Single-level and multilevel ordered indexes checked against Elmasri and Navathe, Fundamentals of Database Systems, and Silberschatz, Korth and Sudarshan, Database System Concepts."
updated: "2026-12-26"
---


The index of a large file is a large file itself. So who finds the right place **in the index**? The answer is short and a little funny: another index. Three small divisions tell you how often you have to say this.

:::why{#why}
- **The problem:** 40,00,000 bookings, 20 in a block: 2,00,000 blocks. An index with one entry for each block makes the search shorter. But by how much?
- **The obvious way:** Put the entries into a sorted file and halve it again and again, as we did with the sorted file itself.
- **Where it hurts:** Halving wastes what the disk gives us. One access brings 256 entries, and halving uses them only to say “left” or “right”.
- **The idea:** Let the block that was read say **exactly** which block comes next. Then each access divides the work by 256, not by 2.
:::

:::terms{#terms}
- **Fan-out:** How many entries fit in one index block. Each entry leads to another block.
- **First level:** The index of the file itself, dense or sparse.
- **Second level:** The index of the first level. Always sparse, because the first level is sorted.
- **Multilevel index:** Levels on top of each other, until one block is left.
- **Worst case:** The most accesses that one search may need.
:::

## One index on top of the other

A small file first: 18 records, two in a block, three entries in an index block.

:::machine{#fig-levels spec="dbms-10-levels" depth="quick"}
:::

- Each entry of level 1 stands for one block of the file.
- Each entry of level 2 stands for one block of level 1.
- A search reads **one block on each level**, and then one block of the file.

## The numbers of the booking file

Now the real file. A PNR takes 8 bytes and a pointer 8, so an entry has 16 bytes.

:::machine{#fig-pour spec="dbms-10-pour" depth="quick"}
:::

1. **How many entries?** One for each record (dense), or one for each block of the level below (sparse).
2. **How many fit in a block?** Block size divided by entry size, rounded down.
3. **How many blocks?** Entries divided by the fan-out, rounded up. Repeat with this number until it is 1.

:::intuition{#picture title="Keep this picture" depth="quick"}
Signs on the way to a shop. The motorway has one sign for each city, the city one for each district, the district one for each street. Three signs lead you to one shop among millions, and nobody reads a list of all shops.
:::

:::world{#world}
- **MySQL:** The primary key of a table with a few million rows usually needs three levels. The top ones nearly always stay in memory.
- **ISAM:** An old and famous multilevel index. Its levels were built once. New records went to overflow blocks, and the file slowly got worse.
- **PostgreSQL:** The extension `pageinspect` shows the levels of an index block by block.
:::

## How many blocks has the index?

**Picture it:** you print cards for a card box. What gets a card: every record, or every drawer? How many cards fit in a box? One division gives the boxes, and if there are many, they need a card box of their own.

:::machine{#fig-ask-blocks spec="dbms-10-ask-blocks" depth="quick"}
:::

:::note{#rule-index-blocks title="Rule: divide until one block is left" depth="quick"}
$$b_1 = \left\lceil \frac{\text{entries}}{f} \right\rceil, \quad b_2 = \left\lceil \frac{b_1}{f} \right\rceil, \; \dots \qquad f = \left\lfloor \frac{B}{K + P} \right\rfloor$$

Entries: the number of **records** for a dense index, the number of **file blocks** for a sparse one. $f$ is the fan-out.
:::

::::example{#ex-index-blocks level="medium" title="From the file to the top" depth="quick"}
60,000 records of 100 bytes, blocks of 1024 bytes, no record is cut. A sparse index has keys of 9 bytes and pointers of 7. How many blocks has the whole multilevel index?


:::step{why="The file: 10 records in a block."}
$60{,}000/10 = 6000$ blocks, so 6000 entries
:::

:::step{why="Fan-out."}
$\lfloor 1024/16 \rfloor = 64$
:::

:::step{why="Divide until 1 is left."}
$\lceil 6000/64 \rceil = 94$, $\lceil 94/64 \rceil = 2$, $1$
:::

:::answer
$94 + 2 + 1 = $ **97 blocks** on 3 levels.
:::
::::

**Spot it:** “first-level and second-level blocks”, “size of the index file”, “sorted on the primary key, the index is on another field”.

:::trick{#trick-who-gets-entry title="Who gets an entry?" depth="quick"}
Ask this before any division. File in the order of the index: one entry for each **block**. Any other order: one for each **record**.


- **Works when:** the first level of any ordered index is counted.
- **Fails when:** a question calls an index on the ordering field dense. Then count records.
- **Example:** bookings sorted by PNR, index on the payment number: 1,50,000 records are 1,50,000 entries.
:::

:::trick{#trick-no-record-size title="The record size may be a decoy" depth="quick"}
For a dense index the size of a **record** does not matter. Only the number of records and the size of an entry count.


- **Works when:** the index is dense.
- **Fails when:** the index is sparse. Then the record size gives the blocks of the file, and those are the entries.
- **Example:** 698 blocks are the same answer for records of 50 or of 500 bytes.
:::

::::example{#ex-dense view="row" level="easy" title="A dense index" adds="the entries are the records" depth="quick"}
5000 records of 64 bytes, blocks of 512 bytes, entries of 16 bytes. How many blocks on each level of a dense index?


:::step{why="$\lfloor 512/16 \rfloor = 32$ entries in a block."}
5000 entries
:::

:::step{why="Divide."}
$\lceil 5000/32 \rceil = 157$, $\lceil 157/32 \rceil = 5$, $1$
:::

:::answer
**157, 5 and 1.**
:::


:::machine{#fig-ex-dense spec="dbms-10-ex-dense" depth="quick"}
:::
::::

::::example{#ex-million view="row" level="medium" title="A million records" adds="with fan-out 100 three levels reach very far" depth="quick"}
10,00,000 records of 100 bytes in blocks of 1000 bytes, a sparse index with entries of 10 bytes. How many levels?


:::step{why="The file has 1,00,000 blocks."}
1,00,000 entries
:::

:::step{why="Fan-out 100."}
1000, then 10, then 1
:::

:::answer
**3 levels** with 1011 blocks in all.
:::


:::machine{#fig-ex-million spec="dbms-10-ex-million" depth="quick"}
:::
::::

::::example{#ex-backwards view="row" level="gate" title="How large may the file be?" adds="work from the top down" depth="quick"}
An index block holds 128 entries, a file block 10 records. The sparse index has two levels. What is the largest number of records?


:::step{why="The top block has 128 entries."}
128 blocks on level 1
:::

:::step{why="Each of them has 128 entries."}
$128^2 = 16{,}384$ blocks of the file
:::

:::answer
$16{,}384 \times 10 = $ **1,63,840 records**.
:::
::::

:::pyq{id="cse-2021-2-cs-21" view="row" title="An index on the second key" tests="trick-who-gets-entry" depth="quick"}
:::
:::pyq{id="cse-2008-cs-70" view="row" title="First and second level" tests="rule-index-blocks" depth="quick"}
:::
:::pyq{id="cse-1993-ii-b-14" view="row" title="An ISAM file" tests="rule-index-blocks" depth="quick"}
:::
:::practice{id="nx-dbms-10-02-q01" view="row" title="Blocks of a dense index" depth="quick"}
:::
:::practice{id="nx-dbms-10-02-q02" view="row" title="All levels together" depth="quick"}
:::
:::practice{id="nx-dbms-10-02-q03" view="row" title="Which change makes it smaller?" depth="quick"}
:::

## How many accesses to find a record?

**Picture it:** two ways to find a street in a thick book of maps. You may open it in the middle and halve again and again. Or you read the overview on the first page, which names the right page, and turn to it.

:::machine{#fig-ways spec="dbms-10-ways" depth="quick"}
:::

:::note{#rule-accesses title="Rule: halving against levels" depth="quick"}
$$\text{halving one level: } \lceil \log_2 b_1 \rceil + 1 \qquad \text{all levels: } t + 1$$

$b_1$ is the number of blocks of the first level, $t$ the number of levels. The $+1$ is the block of the file with the record itself.
:::

::::example{#ex-accesses level="medium" title="With and without the index" depth="quick"}
30,000 records of 128 bytes, blocks of 1024 bytes, sorted by the key. A sparse index has entries of 16 bytes. Compare binary search on the file with binary search on the index.


:::step{why="The file: 8 in a block, 3750 blocks."}
$\lceil \log_2 3750 \rceil = 12$ accesses
:::

:::step{why="The index: 64 in a block."}
$\lceil 3750/64 \rceil = 59$ blocks
:::

:::step{why="Halve the index, then read the record."}
$\lceil \log_2 59 \rceil + 1 = 6 + 1$
:::

:::answer
**12 against 7 accesses.**
:::
::::

**Spot it:** “uses binary search on the index file”, “number of block accesses in the worst case”, “to retrieve the record”.

:::trick{#trick-last-access title="Read the last words" depth="quick"}
“To identify the block” ends in the index. “To retrieve the record” needs one access more.


- **Works when:** every question that counts accesses.
- **Fails when:** the index itself holds the records, as in a clustered file inside the index. Then nothing comes on top.
- **Example:** 50 index blocks: 6 accesses to know the block, 7 to have the record.
:::

::::example{#ex-one-search view="row" level="easy" title="One search, block by block" adds="the number of accesses does not depend on the key" depth="quick"}
18 records, two in a block, fan-out 3. How many accesses to find 27, and how many to see that 28 is missing?


:::step{why="Level 2, level 1, then the file."}
$2 + 1 = 3$ for key 27
:::

:::step{why="The way for 28 ends in the same block."}
$3$ as well
:::

:::answer
**3 and 3.**
:::


:::machine{#fig-ex-one-search spec="dbms-10-ex-one-search" depth="quick"}
:::
::::

::::example{#ex-same view="row" level="medium" title="Dense or sparse, the same way" adds="one more factor of 10 may fit in the same levels" depth="quick"}
10,00,000 records of 100 bytes, blocks of 1000 bytes, entries of 10 bytes. Compare all ways for a dense and a sparse index.


:::step{why="Halving: dense 10,000 blocks, sparse 1000."}
$14 + 1$ and $10 + 1$
:::

:::step{why="Levels: 10,000, 100, 1 and 1000, 10, 1."}
$3 + 1$ for both
:::

:::answer
**15 and 11 with halving, 4 and 4 with levels.**
:::


:::machine{#fig-ex-same spec="dbms-10-ex-same" depth="quick"}
:::
::::

::::example{#ex-top-in-memory view="row" level="gate" title="The top stays in memory" adds="blocks in memory cost nothing" depth="quick"}
An index has levels of 5000, 40 and 1 blocks. The two upper levels are always in memory. How many disk accesses does one record need?


:::step{why="Two levels cost nothing."}
0 accesses
:::

:::step{why="The first level and the file."}
$1 + 1$
:::

:::answer
**2 accesses**, and only 41 blocks of memory are used for it.
:::
::::

:::pyq{id="cse-2023-cs-52" view="row" title="Binary search on the index" tests="trick-last-access" depth="quick"}
:::
:::practice{id="nx-dbms-10-02-q04" view="row" title="Accesses with halving" depth="quick"}
:::
:::practice{id="nx-dbms-10-02-q05" view="row" title="Accesses with all levels" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- First ask who gets an entry: each record (dense) or each block (sparse).
- Fan-out $f = \lfloor B/(K+P) \rfloor$, round down. Blocks: divide by $f$, round up.
- Every level above the first one is sparse. Go on until one block is left.
- Halving the first level: $\lceil \log_2 b_1 \rceil$, and one more for the record.
- With $t$ levels: $t + 1$ accesses.
- Watch the last words: “the block” or “the record”.
:::

Next: these levels are perfect until somebody inserts a record. The B-tree repairs itself.
