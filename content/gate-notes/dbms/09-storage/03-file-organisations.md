---
id: file-organisations
subject: dbms
chapter: storage
title: Heap, sorted and hashed files
order: 3
prerequisites: [records-in-blocks]
pyq_topics: [db/indexing]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch09_lessons.py, ch09_tricks.py and ch09_practice.py."
  - "The costs of heap, sorted and hashed files checked against Ramakrishnan and Gehrke, Database Management Systems (comparison of file organisations), and Elmasri and Navathe, Fundamentals of Database Systems. GATE past questions with their official keys, checked by _checks/dbms/ch09_tricks.py."
updated: "2026-12-26"
---


Three friends keep the same phone numbers. One writes each new number under the last one. One keeps the list in alphabetical order. One has a drawer for each first
letter. Who finds a number first, and who writes a new one first? There is no winner for both, and that is the topic of this lesson.

:::why{#why}
- **The problem:** The booking table fills 2,00,000 blocks. We must decide in which order the 40,00,000 rows stand in them.
- **The obvious way:** Put each new row at the end, where there is room.
- **Where it hurts:** To find one PNR, half of the blocks are read on average. That is 1,00,000 accesses. One by one, a hard disk needs more than 20 minutes.
- **The idea:** Let the **place** of a row depend on its key: in sorted order, or in a block that is worked out from the key. Then the key tells you where to look.
:::

:::terms{#terms}
- **File organisation:** The rule that says in which block a record stands.
- **Heap file:** No rule. A record goes where there is room.
- **Sorted file:** The records are in the order of one field, also called ordered or sequential.
- **Hashed file:** A function of the key names the block.
- **Scan:** Read all records.
- **Range:** Read all records whose key lies between two values.
:::

## No order at all

A new row goes to the end. Nothing could be simpler. Count the accesses.

:::machine{#fig-heap spec="dbms-09-heap" depth="quick"}
:::

- Two accesses, however large the file is: read the last block, write it back.
- The price comes later. The rows stand as they came, so nothing says where a key is.

## Paying for order

Now keep the rows sorted. The same new key must go to its right place.

:::machine{#fig-order spec="dbms-09-order" depth="quick"}
:::

1. The search is short, because the order leads to the place.
2. Then every row behind the new one moves along by one place, block after block.
3. Real systems avoid this. They leave free places in the blocks, or put new rows into an **overflow** area and sort again at night.

The third way is to **compute** the place. With 4 blocks, a key goes to the block with the number *key mod 4*. No search is needed, but keys that follow each other now lie in different blocks.

:::intuition{#picture title="Keep this picture" depth="quick"}
A heap is a pile of papers on your desk, a sorted file is a dictionary, a hashed file is a cloakroom with numbered hooks. You would not look for “all words from *cat* to *dog*” in a cloakroom.
:::

:::world{#world}
- **PostgreSQL:** Every table is a heap. Order comes from separate index files, the topic of the next chapter.
- **MySQL:** InnoDB keeps each table sorted by its primary key, inside a tree.
- **Log files:** They are heaps. New lines come all the time, and reading usually means reading everything.
:::

## Which organisation for which operation?

**Picture it:** you open a shop for used books. If people bring books all day long, a pile is best. If they ask for one title, you want a system. If they ask for “everything from 1990 to 1999”, shelves by year.

So first ask what is done with the file, then choose. Try all twelve cases:

:::machine{#fig-files spec="dbms-09-files" depth="quick"}
:::

The same in numbers, for the 2,00,000 blocks of the booking table:

:::machine{#fig-costs spec="dbms-09-costs" depth="quick"}
:::

:::note{#rule-costs title="Rule: what each file does in b blocks" depth="quick"}
$$\text{find one:}\quad \tfrac{b}{2} \;\text{(heap)}, \quad \lceil \log_2 b \rceil \;\text{(sorted)}, \quad 1 \;\text{(hashed)}$$

A scan costs $b$ in all three. Only the sorted file is good at a range. Heap and hashed files are good at inserting: 2 accesses.

A heap reads all $b$ blocks when the key is not there. The hashed file is assumed to have no overflow blocks.
:::

::::example{#ex-mix level="medium" title="A day of work" depth="quick"}
A heap has 1000 blocks. In one day there are 400 inserts and 10 searches for one existing key. How many block accesses on average, and how many would a sorted file need?


:::step{why="Heap: 2 for an insert, 500 for a search."}
$400 \times 2 + 10 \times 500 = 5800$
:::

:::step{why="Sorted: 10 for a search. An insert finds its place and moves half of the file, reading and writing."}
$10 \times 10 + 400 \times (10 + 1000) = 404{,}100$
:::

:::answer
**5800** against about **404,100**. The searches are slow in the heap, but the inserts decide.
:::
::::

Now you.

:::machine{#fig-ask-files spec="dbms-09-ask-files" depth="quick"}
:::

**Spot it:** “which file organisation is efficient for”, “scan”, “equality”, “range”, “insertion”, or a table of operations.

:::trick{#trick-all-records title="All records wanted: order does not matter" depth="quick"}
For a scan, ask only if the records stand **densely** in their blocks. A heap and a sorted file do.


- **Works when:** every record is read once.
- **Fails when:** records are reached through pointers that jump. Then nearly every record costs its own access.
- **Example:** 20,000 records in 1000 blocks: 1000 accesses, but up to 20,000 through an unordered list of pointers.
:::

:::trick{#trick-hash-equal title="A hash can only do “equals”" depth="quick"}
If the question says between, less than, largest, or sorted output, strike hashing.


- **Works when:** the hash function scatters the keys, as good ones do.
- **Fails when:** the range holds a few whole numbers only. Then each of them can be hashed by itself.
- **Example:** `pnr = 4107`: one block. `day > '2027-01-15'`: all blocks.
:::

::::example{#ex-heap-range view="row" level="easy" title="A range in a heap" adds="a heap gives no reason to stop early" depth="quick"}
How many blocks of the small heap are read for all keys from 14 to 30?


:::step{why="A wanted key may stand anywhere."}
No block can be left out.
:::

:::step{why="Finding some of them does not help."}
There may be one more behind.
:::

:::answer
All **4 blocks**.
:::


:::machine{#fig-ex-heap-range spec="dbms-09-ex-heap-range" depth="quick"}
:::
::::

::::example{#ex-hash-find view="row" level="medium" title="One key in a hashed file" adds="the key itself says which block" depth="quick"}
Where is key 35 in the file with 4 blocks and *key mod 4*?


:::step{why="Compute the rest."}
$35 \bmod 4 = 3$
:::

:::step{why="Read only that block."}
1 access
:::

:::answer
**1 access**, the same for a file of a million blocks, as long as no block has overflowed.
:::


:::machine{#fig-ex-hash-find spec="dbms-09-ex-hash-find" depth="quick"}
:::
::::

::::example{#ex-hash-range view="row" level="medium" title="A range in a hashed file" adds="neighbours in the range lie in different blocks" depth="quick"}
The same file, all keys from 14 to 30. How many blocks?


:::step{why="14, 17, 23 and 29 leave the rests 2, 1, 3 and 1."}
Three different blocks
:::

:::step{why="The file does not know which keys exist. 16 or 20 could be there too, in the block for rest 0."}
That block must be read as well
:::

:::answer
All **4 blocks**.
:::


:::machine{#fig-ex-hash-range spec="dbms-09-ex-hash-range" depth="quick"}
:::
::::

::::example{#ex-loose-hash view="row" level="gate" title="A scan of a hashed file" adds="hashed files keep free room, so they have more blocks" depth="quick"}
Records fill 1200 blocks completely in a heap. A hashed file is kept 80% full so that it seldom overflows. How many blocks does a scan read in each?


:::step{why="The heap is dense."}
1200
:::

:::step{why="The hashed file has the same records in blocks that are 80% full."}
$1200/0.8 = 1500$
:::

:::answer
**1200 and 1500**. For a scan the heap wins.
:::
::::

:::pyq{id="cse-2024-2-cs-16" view="row" title="Which are efficient for a scan?" tests="trick-all-records" depth="quick"}
:::
:::practice{id="nx-dbms-09-03-q01" view="row" title="Match the files to the jobs" depth="quick"}
:::
:::practice{id="nx-dbms-09-03-q02" view="row" title="Accesses of a mixed day" depth="quick"}
:::
:::practice{id="nx-dbms-09-03-q03" view="row" title="Which operation gains from sorting?" depth="quick"}
:::

## Searching a sorted file

**Picture it:** you guess a number between 1 and 100, and hear only “higher” or “lower”. Nobody starts at 1. You say 50, and half of the numbers are gone.

With a file it is the same, but one look brings a whole **block**. You compare with its first and its last key, and then you know the side.

:::machine{#fig-binary spec="dbms-09-binary" depth="quick"}
:::

:::note{#rule-binary title="Rule: halve the blocks, not the records" depth="quick"}
$$\text{accesses} \approx \lceil \log_2 b \rceil$$

$b$ is the number of **blocks**. Twice as many blocks cost one access more. This is the formula exams use for the worst case. When $b$ is a power of 2, being sure that a key is missing can take one more.
:::

::::example{#ex-binary level="medium" title="From records to accesses" depth="quick"}
The booking table is sorted by PNR: 40,00,000 records, 20 in a block. How many accesses does a binary search take in the worst case?


:::step{why="Blocks first."}
$40{,}00{,}000/20 = 2{,}00{,}000$
:::

:::step{why="How often can 2,00,000 be halved?"}
$2^{17} = 1{,}31{,}072$ is too small, $2^{18} = 2{,}62{,}144$ is enough
:::

:::answer
**18 accesses**, against 1,00,000 on average in a heap.
:::
::::

**Spot it:** “ordered file”, “binary search on the data file”, “worst case number of block accesses”.

:::trick{#trick-power-of-two title="Look for the next power of 2" depth="quick"}
Do not compute a logarithm. Go through 512, 1024, 2048, … until the number of blocks fits. The exponent is the answer.


- **Works when:** $\lceil \log_2 b \rceil$ is asked.
- **Fails when:** the question gives records. Turn them into blocks first.
- **Example:** 3000 blocks: $2^{12} = 4096$ is the first that is enough, so 12.
:::

:::trick{#trick-range-tail title="One search, then straight on" depth="quick"}
For a range, search for its first key only. Then read block after block, without halving again.


- **Works when:** the file is sorted on the field of the range.
- **Fails when:** it is sorted on another field. Then read the whole file.
- **Example:** 1000 blocks, 100 wanted records, 20 in a block, beginning at the start of a block: about $10 + 4$ accesses.
:::

::::example{#ex-fifteen view="row" level="easy" title="Fifteen blocks" adds="with 15 blocks four looks are always enough" depth="quick"}
Find key 60 in 15 blocks with two keys each, the multiples of 5. Which blocks are read?


:::step{why="The middle one is block 8, with 75 and 80."}
Go to the front half
:::

:::step{why="Then block 4, with 35 and 40."}
Go to the back
:::

:::step{why="Then block 6, with 55 and 60."}
Found
:::

:::answer
**3 accesses**. At most 4 are needed, as $2^4 > 15$.
:::


:::machine{#fig-ex-fifteen spec="dbms-09-ex-fifteen" depth="quick"}
:::
::::

::::example{#ex-missing view="row" level="medium" title="A key that is not there" adds="a missing key costs the worst case too" depth="quick"}
12 blocks hold the multiples of 4, three in a block. Is 50 in the file?


:::step{why="The middle block has 64, 68, 72."}
Front half
:::

:::step{why="28 to 36, then 40 to 48."}
Behind
:::

:::step{why="52 to 60."}
Before, and nothing is left between 48 and 52
:::

:::answer
**No**, and we know it after 4 accesses.
:::


:::machine{#fig-ex-missing spec="dbms-09-ex-missing" depth="quick"}
:::
::::

::::example{#ex-same-block view="row" level="gate" title="Fifteen halvings, ten accesses" adds="the last halvings happen inside one block" depth="quick"}
A program halves the 20,000 **records**, not the blocks, and needs up to 15 looks. Why are far fewer than 15 blocks read?


:::step{why="When few records are left, they stand in the same block."}
It is in memory already
:::

:::step{why="20 records in a block: about the last 4 looks."}
$2^4 < 20 < 2^5$
:::

:::answer
Only the first **10 or 11** looks touch a new block. That is why exams count blocks.
:::
::::

::::example{#ex-range-sorted view="row" level="gate" title="A range in a sorted file" adds="the rows of the range are read block by block" depth="quick"}
1000 blocks, 20 records in each, sorted by PNR. 300 bookings lie in the range. The first one stands at the beginning of a block. How many accesses, with a binary search first?


:::step{why="Find the first block of the range."}
10
:::

:::step{why="300 records fill whole blocks."}
$300/20 = 15$, and one of them was read already
:::

:::answer
$10 + 14 = $ **24 accesses**.
:::
::::

:::practice{id="nx-dbms-09-03-q04" view="row" title="A binary search in the worst case" depth="quick"}
:::
:::practice{id="nx-dbms-09-03-q05" view="row" title="A range after a search" depth="quick"}
:::
:::practice{id="nx-dbms-09-03-q06" view="row" title="How large may the file be?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Heap: insert with 2 accesses, search half the file, a missing key all of it.
- Sorted: search with $\lceil \log_2 b \rceil$, good for ranges, expensive to insert into.
- Hashed: 1 access for “equals”, useless for a range.
- A scan reads every block in all three. It wants dense blocks, not order.
- Halve the **blocks**. Turn records into blocks first.
:::

Next: a small second file, the index. It finds one booking among 2,00,000 blocks with only 4 accesses.
