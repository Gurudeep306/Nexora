---
id: cache-writes
subject: coa
chapter: cache
title: "Writing: when does memory hear of it?"
order: 5
prerequisites: [replacement]
pyq_topics: [coa/cache]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every block and word on the bus is counted by a cache simulator, and checked by a second program."
  - "Facts checked against Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix B, and U. Drepper, What Every Programmer Should Know About Memory (2007)."
updated: "2026-12-28"
---

Up to now the cache held **copies**. As long as a program only reads, a copy and its original are the same. Then the program writes `x = 5`. The copy in the cache says 5, and memory still says 3.

Now two places give two different answers. Which one is right, and when does the other one learn of it?

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** A write changes the copy in the cache. Memory is out of date from that moment on.
- **The obvious way:** Write every number to both places at once.
- **Where it hurts:** A counter in a loop is written a million times. That makes a million slow trips, and only the last one matters.
- **The idea:** Write only to the cache, and put a **mark** on the line: “newer than memory”. Copy it back once, when it has to leave.
:::

:::terms{#terms}
- **Write through:** Every write goes to memory as well.
- **Write back:** A write changes only the cache. Memory gets the block when it leaves.
- **Dirty bit:** The mark on a line that is newer than memory. Some books say modified bit. Only write back needs it.
- **Clean:** The line and memory hold the same.
- **Write allocate:** On a write miss, the block is fetched first and then written in the cache.
- **No write allocate:** On a write miss, only memory is written. The cache stays as it is.
:::

## A notebook and the ledger

A shop keeps a big ledger in the back room. On the counter lies a notebook with one page in use. A star on the page means: here is something that the ledger does not know yet.

:::machine{#fig-notebook spec="coa-09-notebook" depth="quick"}
:::

- Three changes on the page cost no walk at all.
- The walk came when the page was needed for something **else**. Even that was only a **read**.
- Without a star, the page could simply be wiped.

## Two rules, counted

Run the list with write back. Then switch to write through and compare what went over the bus.

:::machine{#fig-writes spec="coa-09-writes" depth="quick"}
:::

| | Write through | Write back |
|---|---|---|
| A write that hits | cache **and** memory | cache only, the line gets dirty |
| Memory is | always up to date | behind, for dirty lines |
| When a block leaves | nothing to do | copy it back, **if dirty** |
| Dirty bit | not needed | needed |
| Usual on a write miss | no write allocate | write allocate |

The last row is a habit and not a law. Both rules can go with both ways to treat a miss.

:::world{#world}
- **Your laptop:** Its caches use write back. The bus to memory would be too slow for every single write.
- **Saving a file:** The system keeps your changes in memory and writes them to the disk a little later. “Remove safely” means: write back all dirty blocks now.
- **A write buffer:** With write through, the processor drops the word into a short queue and goes on. It waits only when the queue is full.
- **When write back is not wanted:** If a network card reads memory by itself, it must not find an old value there. Such pieces are written through, or written back first.
:::

## True or false about writing?

**Picture it:** you borrow a book. If you only read it, nobody cares when you stop. If you wrote corrections into it, they must be copied before the book is thrown away. So the question at the end is always: **was anything changed?**

:::machine{#fig-evict spec="coa-09-evict" depth="quick"}
:::

**Rule:** test each statement with two questions.

1. **Can a line be newer than memory?** With write back yes, with write through never.
2. **What is thrown out?** Any miss that brings a block may push one out. If that one is dirty, it is written back first. It does not matter whether the miss was a read or a write.

::::example{#ex-statement level="easy" title="Test one statement" depth="quick"}
“In a write back cache, a read miss can cause a write to memory.” True or false?

:::step{why="A read miss brings a block, so another may have to leave."}
The set may be full.
:::

:::step{why="The one that leaves may have been written before."}
Then it is dirty, and it goes home first.
:::

:::answer
**True.** Check with the figure: W 3, then R 7. Both use line 3, so reading 7 writes back 3.
:::
::::

**Spot it:** “WB and WT”, “dirty block”, “which statements are TRUE” or “… are **FALSE**”. Underline that last word first.

:::trick{#trick-dirty title="Dirty means write back" depth="quick"}
“Dirty”, “modified” and “written back” exist only in a write back cache. In a write through cache nothing ever waits to go home.

- **Works when:** the two rules are compared.
- **Fails when:** a statement says **every** or **never**. Then look for one line that is clean, or one that is dirty.
- **Example:** “A miss in WT never writes back a block”: true. “A miss in WB never does”: false.
:::

::::example{#ex-clean view="row" level="easy" title="A clean block just goes" adds="nothing written, nothing sent home" depth="quick"}
A direct mapped write back cache has 4 lines. Reads: R 0, R 4, R 0. How many blocks go back to memory?

:::step{why="0 and 4 push each other out."}
3 blocks are fetched.
:::

:::step{why="Nobody has written, so no line is dirty."}
Memory has the same content already.
:::

:::answer
**None.**
:::

:::machine{#fig-ex-clean spec="coa-09-ex-clean" depth="quick"}
:::
::::

::::example{#ex-write-miss view="row" level="medium" title="A write that misses" adds="fetch first, or pass it on" depth="quick"}
The cache is empty. The program does W 6, then R 6. What is fetched under each rule?

:::step{why="Write back with write allocate: the block comes first, then the word is changed."}
W 6 fetches block 6. R 6 hits.
:::

:::step{why="Write through without allocate: the word goes to memory only."}
W 6 fetches nothing. R 6 misses and fetches the block.
:::

:::answer
**One block in both cases**, but at different times. A block is larger than the word written, so with write allocate the rest must come from memory.
:::

:::machine{#fig-ex-write-miss spec="coa-09-ex-write-miss" depth="quick"}
:::
::::

::::example{#ex-count-bus view="row" level="gate" title="Ten writes to two blocks" adds="blocks against words on the bus" depth="quick"}
A program writes ten words, all in blocks 1 and 2. Both stay in the cache until the end, then every dirty line is written back. A block has 8 words. How many **words** cross the bus?

:::step{why="Write back: two blocks come, and two go home."}
$4 \times 8 = 32$ words.
:::

:::step{why="Write through without allocate: each write is one word."}
10 words.
:::

:::answer
**32 against 10.** Write back wins only when a block is written often: from 17 writes to each block on.
:::

:::machine{#fig-ex-count-bus spec="coa-09-ex-count-bus" depth="quick"}
:::
::::

:::pyq{id="cse-2022-cs-14" view="row" title="WB and WT: what is false?" tests="trick-dirty,fig-evict" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-43" view="row" title="WBC and WTC: what is true?" tests="trick-dirty,ex-statement" depth="quick"}
:::
:::practice{id="nx-coa-09-05-q01" view="row" title="Four statements" depth="quick"}
:::
:::practice{id="nx-coa-09-05-q02" view="row" title="How many blocks go home?" depth="quick"}
:::
:::practice{id="nx-coa-09-05-q03" view="row" title="Which bits does a line need?" depth="quick"}
:::

## Average time with writes

Reads and writes may take different times. Then there are four kinds of access and no longer two.

**Picture it:** a class of 70 girls and 30 boys writes a test, and each group has its own average. Nobody adds the two averages and halves them. The larger group counts more.

:::machine{#fig-mix spec="coa-09-mix" depth="quick"}
:::

**Rule:** four kinds, each with its share and its time.

$$T = \sum \text{share} \times \text{time}, \qquad \text{share of read hits} = r \cdot h, \ \text{of read misses} = r\,(1-h), \ \dots$$

with $r$ the share of reads and $h$ the hit rate. **An instruction fetch is a read.** The four shares add up to 1.

::::example{#ex-average level="easy" title="70% reads, 80% hits" depth="quick"}
A read takes 2 ns on a hit and 20 ns on a miss. A write takes 3 ns and 30 ns. What is the average?

:::step{why="First the average of the reads alone."}
$0.8 \times 2 + 0.2 \times 20 = 5.6$ ns.
:::

:::step{why="Then the writes alone."}
$0.8 \times 3 + 0.2 \times 30 = 8.4$ ns.
:::

:::step{why="Weigh the two by their shares."}
$0.7 \times 5.6 + 0.3 \times 8.4 = 6.44$ ns.
:::

:::answer
**6.44 ns.** It lies between 5.6 and 8.4, closer to the reads.
:::
::::

**Spot it:** four times are given, or counts of “instruction fetch”, “operand read” and “operand write”.

:::trick{#trick-two-averages title="First reads, then writes" depth="quick"}
Work out one average for reads and one for writes. Then weigh the two. Three short sums are safer than one long one.

- **Works when:** both have the same hit rate, or each has its own.
- **Fails when:** the time of a write is given as extra traffic, for example “plus the time to write back”. Add that first.
- **Example:** 160 reads of 1.4 ns and 40 writes of 2.8 ns: $(224 + 112)/200 = 1.68$ ns.
:::

::::example{#ex-mix view="row" level="easy" title="Half reads, half writes" adds="a miss of a write costs more" depth="quick"}
Hits take 1 ns. A read miss takes 11 ns and a write miss 21 ns. Half of the accesses are reads, and 90% hit. What is the average?

:::step{why="Reads: 0.9 of them are quick."}
$0.9 + 1.1 = 2$ ns.
:::

:::step{why="Writes in the same way."}
$0.9 + 2.1 = 3$ ns.
:::

:::answer
**2.5 ns**, the middle of the two, because both are equally many.
:::

:::machine{#fig-ex-mix spec="coa-09-ex-mix" depth="quick"}
:::
::::

::::example{#ex-through view="row" level="medium" title="Every write waits for memory" adds="with write through a write hit is slow too" depth="quick"}
A write through cache without a write buffer: every write takes 20 ns, hit or miss. A read takes 1 ns on a hit and 21 ns on a miss. 80% are reads, and 95% hit. What is the average?

:::step{why="Reads first."}
$0.95 \times 1 + 0.05 \times 21 = 2$ ns.
:::

:::step{why="Writes always take 20 ns."}
$0.8 \times 2 + 0.2 \times 20 = 5.6$ ns.
:::

:::answer
**5.6 ns.** The few writes cost more than all the reads together. That is why write buffers exist.
:::

:::machine{#fig-ex-through spec="coa-09-ex-through" depth="quick"}
:::
::::

::::example{#ex-dirty-share view="row" level="gate" title="Some misses pay twice" adds="the cost of dirty blocks" depth="quick"}
In a write back cache a hit takes 2 ns. A miss fetches a block in 50 ns more. In 30% of the misses the block that leaves is dirty, and writing it back takes another 50 ns. 4% of the accesses miss. What is the average?

:::step{why="Every miss fetches, and 30% of them write as well."}
$50 + 0.3 \times 50 = 65$ ns.
:::

:::step{why="Only misses pay it."}
$2 + 0.04 \times 65 = 4.6$ ns.
:::

:::answer
**4.6 ns.**
:::
::::

:::pyq{id="cse-2014-3-cs-44" view="row" title="100 fetches, 60 reads, 40 writes" tests="trick-two-averages,ex-average" depth="quick"}
:::
:::practice{id="nx-coa-09-05-q04" view="row" title="Three kinds of operations" depth="quick"}
:::
:::practice{id="nx-coa-09-05-q05" view="row" title="Dirty blocks in the average" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-read-evicts title="A read can cause a write" depth="quick"}
“It is only a read miss, so nothing is written.” Wrong for write back: the block that must leave may be dirty.
:::

:::trap{#trap-fetch-read title="Fetches are reads" depth="quick"}
“60 operand reads” are not all reads. Add the instruction fetches to them.
:::

:::summary{#summary}
- Write through: memory is always up to date, and every write costs a trip.
- Write back: only the cache is written, and the line becomes dirty.
- A dirty block goes home when it leaves, whatever caused the miss.
- Only write back needs a dirty bit.
- Usual pairs: write back with write allocate, write through without. Neither is a must.
- Average: one for reads, one for writes, then weigh by their shares.
:::
