---
id: external-sorting
subject: dbms
chapter: slow-queries
title: External merge sort
order: 2
prerequisites: [life-of-a-query]
pyq_topics: []
est_minutes: 28
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number of runs, passes and blocks is counted by really sorting a file with few frames, in _checks/dbms/_lib_cost.py. The three sorts with different memory were run by a real PostgreSQL 19 (scripts/gate-notes/postgres.mjs)."
  - "The method and its cost checked against Silberschatz, Korth and Sudarshan, Database System Concepts (external sort-merge), and Ramakrishnan and Gehrke, Database Management Systems (external sorting)."
  - "PostgreSQL documentation, work_mem: https://www.postgresql.org/docs/current/runtime-config-resource.html"
updated: "2026-12-29"
---

The railway wants all 24,000 bookings in order of the day. For one sort, the database may use a small piece of memory, and the bookings do not fit into it. How do you sort more than you can look at?

This lesson is **beyond the GATE syllabus**, but the counting is of the same kind.

:::why{#why}
- **The problem:** A file has 100 blocks. Memory has room for 5. The rows are wanted in order.
- **The obvious way:** Use quicksort or heapsort, as in every programming course, and fetch a block whenever a record is needed.
- **Where it hurts:** These methods jump between records. Each jump can be another block on the disk, so a block is read again and again, perhaps once for every record in it.
- **The idea:** Never jump. Sort pieces that fit into memory, write them down, and then **merge** the pieces. A merge reads every piece from its front to its end.
:::

:::terms{#terms}
- **Frame:** Room for one block in memory. We have $M$ frames.
- **Run:** A piece of the file that is sorted in itself, as long as it may be.
- **Pass:** Every block of the file is read once and written once.
- **Merge:** Several sorted runs become one longer run.
- **Block transfer:** One block read or written. This is what we count.
:::

## Memory that is too small

Take a small file: 8 blocks with 2 records each, and 3 frames.

:::machine{#fig-sort spec="dbms-17-sort" depth="quick"}
:::

- **First** nothing is in order. We load 3 blocks, sort them in memory and write them back. That gives 3 runs.
- **Then** two runs are merged into one longer run, and again, until one run is left.
- No step ever needed more than 3 blocks in memory.

## Why can so little memory be enough?

Look into one merge. Two runs are sorted, and we want one.

:::machine{#fig-merge spec="dbms-17-merge" depth="quick"}
:::

1. The smallest record of a run is always at its **front**. So one block of each run is enough to see the smallest of all.
2. It goes to the output. When an input frame is empty, the next block of that run is read.
3. The output needs a frame of its own. When it is full, it is written, and it is empty again.

With $M$ frames, one is for the output. So at most $M - 1$ runs can be merged at once.

:::intuition{#picture title="Keep this picture" depth="quick"}
Sorted piles with their smallest sheet on top. You look only at the tops, take the smallest one and put it on the new pile. The piles may be as high as they like: your desk only holds the tops.
:::

Here is the real sort of the 24,000 bookings:

:::machine{#fig-memory spec="dbms-17-memory" depth="quick"}
:::

:::world{#world}
- **PostgreSQL:** The setting [`work_mem`](https://www.postgresql.org/docs/current/runtime-config-resource.html) says how much memory one sort may use. `EXPLAIN ANALYZE` prints the method.
- **The `sort` command of Linux:** It sorts files larger than memory in this way, with temporary files for the runs.
- **More than sorting:** Removing duplicates, grouping, and building an index from many rows use the same runs.
:::

## How many passes?

**Picture it:** a knock-out tournament. 20 runs start. If 4 of them become 1 in every round, then 5 are left, then 2, then 1. What counts is how often you can divide, not how large the file is.

- Pass 0 makes the runs. They are as long as memory: $M$ blocks.
- Every further pass divides the number of runs by $M - 1$.

:::machine{#fig-passes spec="dbms-17-passes" depth="quick"}
:::

:::note{#rule-passes title="Rule: passes and block transfers" depth="quick"}
$$P = 1 + \left\lceil \log_{M-1} \left\lceil \frac{b}{M} \right\rceil \right\rceil$$

$$\text{transfers} = 2 \cdot b \cdot P$$

The 1 is pass 0. The logarithm says how often the runs can be divided by $M - 1$. Each pass reads and writes every block.

If the sorted rows go straight to the next operator, the last writing is not done: $2bP - b$. The question says which one it wants.
:::

::::example{#ex-passes level="medium" title="100 blocks, 5 frames" depth="quick"}
A file has 100 blocks, and memory has 5 frames. How many passes are needed, and how many block transfers with the result written to the disk?


:::step{why="A run is as long as memory."}
$\lceil 100 / 5 \rceil = 20$ runs after pass 0
:::

:::step{why="One frame is for the output, so 4 runs become one."}
$20 \to 5 \to 2 \to 1$: three merging passes
:::

:::step{why="Every pass moves each block twice."}
$2 \cdot 100 \cdot 4$
:::

:::answer
**4 passes, 800 transfers.** With 5 in place of 4 you would get $20 \to 4 \to 1$, one pass too few.
:::
::::

**Spot it:** “external merge sort”, “buffer pages available”, “how many passes”, “initial runs”, or a sort inside the cost of another operator.

:::trick{#trick-divide title="Divide, and forget the logarithm" depth="quick"}
Write $\lceil b / M \rceil$. Divide by $M - 1$, round up, until 1 is left. The numbers that you wrote are the passes.


- **Works when:** you round up after **every** division.
- **Fails when:** you use $M$ in all divisions. Only the first one is by $M$.
- **Example:** 90 blocks, 4 frames: $23, 8, 3, 1$: four numbers, four passes.
:::

:::trick{#trick-two-passes title="Two passes: M times M − 1" depth="quick"}
Two passes are enough exactly when $b \le M(M - 1)$: at most $M - 1$ runs of $M$ blocks.


- **Works when:** the question asks for the smallest memory, or if two passes will do.
- **Fails when:** three passes are allowed. Then the limit is $M(M-1)^2$.
- **Example:** with 31 frames up to 930 blocks. Memory grows a little, the file a lot.
:::

::::example{#ex-fits view="row" level="easy" title="It fits" adds="with enough memory only pass 0 is left" depth="quick"}
A file of 3 blocks is sorted with 3 frames. How many transfers are there, with the result written?


:::step{why="All blocks are in memory at once."}
one run after pass 0
:::

:::answer
One pass: $2 \cdot 3 = $ **6 transfers**.
:::

:::machine{#fig-x-fits spec="dbms-17-ex-fits" depth="quick"}
:::
::::

::::example{#ex-three-way view="row" level="medium" title="Three runs in one merge" adds="each run that is merged needs a frame of its own" depth="quick"}
Three sorted runs shall become one in a single merge. How many frames are needed at least?


:::step{why="Any run could hold the next smallest record."}
one frame for the front of each run: 3
:::

:::step{why="The new run must be collected somewhere."}
one frame for the output
:::

:::answer
**4 frames.**
:::

:::machine{#fig-x-three-way spec="dbms-17-ex-three-way" depth="quick"}
:::
::::

::::example{#ex-one-more view="row" level="medium" title="A little more memory" adds="one more frame saves a whole pass, or nothing at all" depth="quick"}
A file has 240 blocks. Compare 16 frames with 17, and then with 60.


:::step{why="240 / 16 = 15, and 15 runs can be merged by 16 − 1 = 15."}
16 frames: $15 \to 1$, 2 passes
:::

:::step{why="Both still need one merge."}
17 frames: $15 \to 1$. 60 frames: $4 \to 1$. Both 2 passes
:::

:::answer
All need $2 \cdot 240 \cdot 2 = $ **960 transfers**. With 15 frames it would be $16 \to 2 \to 1$: 3 passes and 1440.
:::

:::machine{#fig-x-one-more spec="dbms-17-ex-one-more" depth="quick"}
:::
::::

::::example{#ex-backwards view="row" level="gate" title="The smallest memory for two passes" adds="the question is turned round: the passes are given" depth="quick"}
A file of 900 blocks shall be sorted in two passes. How many frames are needed at least?


:::step{why="Runs of M blocks, and at most M − 1 of them."}
$M(M - 1) \ge 900$
:::

:::step{why="Try the numbers near the root of 900."}
$30 \cdot 29 = 870$ is too small, and $31 \cdot 30 = 930$ is enough
:::

:::answer
**31 frames.**
:::
::::

::::example{#ex-no-write view="row" level="gate" title="Sorted rows go on at once" adds="the last writing is saved when the next operator takes the rows" depth="quick"}
500 blocks are sorted with 11 frames, and the result goes straight to the next operator. How many block transfers are there?


:::step{why="500 / 11 rounded up is 46. Then divide by 10."}
$46 \to 5 \to 1$: 3 passes
:::

:::step{why="The last pass reads but does not write."}
$2 \cdot 500 \cdot 3 - 500$
:::

:::answer
**2500 transfers.**
:::
::::

:::practice{id="nx-dbms-17-02-q01" view="row" title="Runs after pass 0" depth="quick"}
:::
:::practice{id="nx-dbms-17-02-q02" view="row" title="Transfers with 7 frames" depth="quick"}
:::
:::practice{id="nx-dbms-17-02-q03" view="row" title="The largest file for two passes" depth="quick"}
:::
:::practice{id="nx-dbms-17-02-q04" view="row" title="True about external sorting" depth="quick"}
:::
:::practice{id="nx-dbms-17-02-q05" view="row" title="How much memory saves a pass?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Pass 0: sort pieces of $M$ blocks. They are the runs.
- Each further pass merges $M - 1$ runs into one: one frame is for the output.
- Passes: divide by $M$ once, then by $M - 1$ until 1 is left, always rounding up.
- Transfers: $2 \cdot b$ for each pass. Without writing the result: $b$ less.
- Two passes are enough up to $M(M-1)$ blocks.
:::

Next: two joins that read each table only a few times. One of them begins with a sort.
