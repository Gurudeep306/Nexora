---
id: nested-loop-joins
subject: dbms
chapter: query-processing
title: Nested loop joins
order: 2
prerequisites: [estimating-sizes]
pyq_topics: [db/ra, db/indexing]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number of blocks is counted by running the loops in _checks/dbms/_lib_cost.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch11_tricks.py."
  - "The algorithms and their costs checked against Silberschatz, Korth and Sudarshan, Database System Concepts (nested-loop join, block nested-loop join, indexed nested-loop join)."
updated: "2026-12-29"
---

Two lists on paper: 200 pages of passengers and 400 pages of bookings. You shall write each passenger next to their bookings. You take the first passenger and look through all 400
pages. Then the second one, and all 400 pages again. After ten passengers you start to think.

:::why{#why}
- **The problem:** A join must find all pairs of rows that belong together. The tables lie on the disk, in blocks, and only a few blocks fit into memory.
- **The obvious way:** For each row of the first table, read the whole second table. Two loops, one inside the other.
- **Where it hurts:** 6000 passengers, each with 400 blocks to read: 2,400,000 blocks. At a tenth of a millisecond for each, that is four minutes.
- **The idea:** A block brings many rows at once. Compare **all of them** while the second table runs past. Then it runs past 200 times and not 6000 times.
:::

:::terms{#terms}
- **Outer table:** The table of the outer loop. It is read once.
- **Inner table:** The table of the inner loop. It is read again and again.
- **$n_r$, $b_r$:** The rows and the blocks of table $r$.
- **$M$:** The number of frames in memory, one block each.
- **Block access:** Here, one block read from the disk. Writing the result is not counted, unless a question asks for it.
:::

## Two loops and one bad habit

The simplest program needs three frames: a block of $r$, a block of $s$ and the result.

:::machine{#fig-rows spec="dbms-11-rows" depth="quick"}
:::

- Count the cells: one block of $s$ in each. The first table hardly matters.
- Now put $s$ outside. The number changes although the result is the same.
- The bad habit: two rows of $r$ stand in the same block, and $s$ runs past for each of them separately.

## The same loops, block by block

What if all rows in memory look at $s$ together?

1. **For each row of $r$:** $s$ is read $n_r$ times. *Fails:* rows of one block do the same work twice.
2. **For each block of $r$:** $s$ is read $b_r$ times. Every pair of rows is still compared, only in another order.
3. **For each load of several blocks:** with more frames, several blocks of $r$ wait together, and $s$ runs past even less often.

:::machine{#fig-blocks spec="dbms-11-blocks" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A long train passes a platform. The train is the inner table, and the platform is memory. The whole train must pass once for each new group of people on the platform. A longer platform means fewer passes.
:::

:::world{#world}
- **PostgreSQL:** A plan may say “Nested Loop”. With an index on the inner table this is often the fastest plan for a few rows.
- **A loop in your own program:** Fetching a list and then sending one query for each entry is a nested loop over the network, known as the “N + 1 problem”.
- **The only choice at times:** For a condition such as $r.x < s.y$, sorting helps little and hashing not at all. Nested loops work for **every** condition.
:::

## How many block accesses?

**Picture it:** you have to say in advance how often you will walk to the shelf. Nothing has been read, and only four numbers are known: the rows and the blocks of both tables. Then somebody
asks: and if you had 22 frames in place of 3?

- The outer table costs its blocks, once.
- The inner table costs its blocks, as often as it runs past. The three programs differ only here.

:::machine{#fig-loads spec="dbms-11-loads" depth="quick"}
:::

:::note{#rule-loops title="Rule: r outside, s inside" depth="quick"}
$$\text{for each row:}\quad b_r + n_r \cdot b_s$$

$$\text{for each block:}\quad b_r + b_r \cdot b_s$$

$$\text{with } M \text{ frames:}\quad b_r + \left\lceil \frac{b_r}{M - 2} \right\rceil \cdot b_s$$

Two frames are taken: one for $s$ and one for the result. With $M = 3$ the third line is the second one. If $r$ fits into $M - 2$ frames, both tables are read once: $b_r + b_s$.
:::

Put in your own numbers, and see all three ways with both orders:

:::machine{#fig-costs spec="dbms-11-costs" depth="quick"}
:::

::::example{#ex-loops level="medium" title="Passengers and bookings" depth="quick"}
`passenger`: 6000 rows in 200 blocks. `booking`: 24,000 rows in 400 blocks. `passenger` is outside. How many blocks are read (a) for each row, (b) for each block, (c) with 22 frames?


:::step{why="booking runs past for each of 6000 rows."}
(a) $200 + 6000 \cdot 400 = 2{,}400{,}200$
:::

:::step{why="It runs past for each of 200 blocks."}
(b) $200 + 200 \cdot 400 = 80{,}200$
:::

:::step{why="20 blocks at a time make 10 loads."}
(c) $200 + 10 \cdot 400 = 4200$
:::

:::answer
From four minutes to **half a second**, with the same two loops (0.1 ms for a block).
:::
::::

**Spot it:** two tables with numbers of records **and** blocks, “nested-loop join”, “no index is available”, “most appropriate choice of table in the outer loop”.

:::trick{#trick-dense title="Row by row: compare rows per block" depth="quick"}
Divide rows by blocks for each table. The table with **fewer rows in a block** goes outside. If they are equal, take the one with fewer blocks.


- **Works when:** the inner table is read once for each **row**.
- **Fails when:** it is read once for each block. Then rows play no part: fewer blocks go outside.
- **Example:** 4 rows in 4 blocks against 12 rows in 2 blocks: the first one goes outside, though it has more blocks.
:::

:::trick{#trick-product title="Block by block: only the first term differs" depth="quick"}
$b_r \cdot b_s$ is the same both ways. So the two orders differ by exactly $b_s - b_r$ blocks: the smaller table goes outside.


- **Works when:** there is one frame for each table.
- **Fails when:** $M - 2$ blocks are loaded at once. Rounding up can turn it round, so work out both.
- **Example:** 80 and 20 blocks: 1620 with the small one outside, 1680 with the large one.
:::

::::example{#ex-swap view="row" level="easy" title="More blocks, and still outside" adds="row by row, a table with more blocks can belong outside" depth="quick"}
$r$: 4 rows in 4 blocks. $s$: 12 rows in 2 blocks. The inner table is read for each row. Which one goes outside?


:::step{why="4 rows, so s is read 4 times."}
$r$ outside: $4 + 4 \cdot 2 = 12$
:::

:::step{why="12 rows, so r is read 12 times."}
$s$ outside: $2 + 12 \cdot 4 = 50$
:::

:::answer
**$r$ goes outside**, although $s$ has fewer blocks. $r$ has 1 row in a block, $s$ has 6.
:::

:::machine{#fig-x-swap spec="dbms-11-ex-swap" depth="quick"}
:::
::::

::::example{#ex-uneven view="row" level="medium" title="A load that is not full" adds="a half-empty load still costs a whole scan" depth="quick"}
$r$ has 7 blocks, $s$ has 4, and there are 4 frames. How many blocks are read with $r$ outside?


:::step{why="Two frames hold r."}
$\lceil 7 / 2 \rceil = 4$ loads, the last one with a single block
:::

:::step{why="s runs past for every load."}
$7 + 4 \cdot 4$
:::

:::answer
**23 blocks**. With $s$ outside: $4 + 2 \cdot 7 = 18$.
:::

:::machine{#fig-x-uneven spec="dbms-11-ex-uneven" depth="quick"}
:::
::::

::::example{#ex-rounding view="row" level="gate" title="The larger table outside" adds="rounding can make the larger table the better outer one" depth="quick"}
$r$ has 7 blocks, $s$ has 8, and there are 6 frames. Which order reads fewer blocks?


:::step{why="Loads of 4 blocks: 4 and 3."}
$r$ outside: $7 + 2 \cdot 8 = 23$
:::

:::step{why="Two full loads."}
$s$ outside: $8 + 2 \cdot 7 = 22$
:::

:::answer
**$s$ outside, 22 blocks.** Both need two loads, and then the shorter inner table wins.
:::
::::

:::pyq{id="cse-2014-2-cs-30" view="row" title="Three buffers: which one outside?" tests="trick-product" depth="quick"}
:::
:::pyq{id="it-2005-cs-82-1" view="row" title="Row by row, best order" tests="trick-dense" depth="quick"}
:::
:::pyq{id="it-2005-cs-82-2" view="row" title="How much does the block form save?" tests="trick-product" depth="quick"}
:::

:::practice{id="nx-dbms-11-02-q01" view="row" title="Bookings and passengers, by blocks" depth="quick"}
:::
:::practice{id="nx-dbms-11-02-q02" view="row" title="Which table outside, row by row?" depth="quick"}
:::
:::practice{id="nx-dbms-11-02-q03" view="row" title="How many frames to read s 5 times?" depth="quick"}
:::

## With an index on the inner table

**Picture it:** the bookings have a register at the back, sorted by passenger. For one passenger you no longer turn all 400 pages. You open the register, and it sends you to the right page. The
inner loop is now a **dive** into a tree.

- One dive costs a few blocks: one for each level of the index, and the blocks with the rows.
- It must be paid for **every** outer row, also when nothing is found.

:::machine{#fig-probe spec="dbms-11-probe" depth="quick"}
:::

:::note{#rule-index title="Rule: an index on the inner table" depth="quick"}
$$b_r + n_r \cdot c$$

$c$ is the cost of one dive: the levels of the index, and the blocks of the rows that it finds. Matching rows that are stored together need one block or a few. Rows that are scattered can need a block **each**.
:::

::::example{#ex-index level="medium" title="6000 dives" depth="quick"}
`passenger` has 6000 rows in 200 blocks. `booking` is stored in the order of `pid`, with an index of 3 levels on it. The rows of one passenger stand in one block. How many blocks does the join read?


:::step{why="Three levels, and the block with the rows."}
$c = 3 + 1 = 4$
:::

:::step{why="Each of 6000 passengers is looked up."}
$200 + 6000 \cdot 4$
:::

:::answer
**24,200 blocks**: better than 80,200 without the index, worse than 4200 with 22 frames. An index is not always the best way.
:::
::::

When is it worth it? When only a **few** outer rows are left, after a filter for example. The line of the index climbs with each row. The scan costs the same for all.

:::machine{#fig-cross spec="dbms-11-cross" depth="quick"}
:::

**Spot it:** “indexed nested loop join”, “probe index”, the height of a B+ tree beside a number of outer tuples, or two plans that filter before and after the join.

:::trick{#trick-turn title="Find the turning point" depth="quick"}
Set $b_r + n \cdot c$ equal to the cost of the other plan: $n = (\text{other} - b_r) / c$. With fewer rows than that, take the index.


- **Works when:** you compare two plans, or ask how many rows a filter may leave.
- **Fails when:** the matching rows are scattered. Then $c$ grows with the number of matches, and the turn comes much earlier.
- **Example:** other plan 1800, $b_r = 200$, $c = 4$: up to 400 rows.
:::

::::example{#ex-dive view="row" level="easy" title="Two bookings, two dives" adds="a dive that finds nothing is paid as well" depth="quick"}
The bookings 4109 and 4113 stand in one block. 4109 has not been paid. 4113 was paid and paid back: two rows in one block of `payment`. An index with 2 levels finds the payments of a booking. How many blocks are read?


:::step{why="Both bookings are in it."}
1 block of `booking`
:::

:::step{why="Root, leaf, data block."}
4113: 3 blocks
:::

:::step{why="Root and leaf. There the search ends."}
4109: 2 blocks
:::

:::answer
**6 blocks.**
:::

:::machine{#fig-x-dive spec="dbms-11-ex-dive" depth="quick"}
:::
::::

::::example{#ex-turn view="row" level="medium" title="Where the index loses" adds="the turning point as a number of rows" depth="quick"}
$r$ has 100 blocks. A dive into $s$ costs 5 blocks. A hash join would read and write 1200 blocks. Up to how many rows of $r$ is the index cheaper?


:::step{why="Set both costs equal."}
$100 + 5n = 1200$
:::

:::answer
$n = 220$. **Below 220 rows** the index wins, at 220 both cost the same.
:::

:::machine{#fig-x-turn spec="dbms-11-ex-turn" depth="quick"}
:::
::::

::::example{#ex-scattered view="row" level="gate" title="Rows that lie scattered" adds="without clustering every match costs a block of its own" depth="quick"}
$r$: 500 rows in 20 blocks. $s$ has 10,000 rows with 500 values of the join column, and an index of 3 levels. The rows of $s$ lie in no order. How many blocks does the index join read at worst?


:::step{why="Evenly spread."}
$\tfrac{10{,}000}{500} = 20$ matches for each row of $r$
:::

:::step{why="Each match can lie in another block."}
$c = 3 + 20 = 23$
:::

:::answer
$20 + 500 \cdot 23 = $ **11,520 blocks**. Stored in order, with the 20 matches in one block, it would be $20 + 500 \cdot 4 = 2020$.
:::
::::

:::pyq{id="cse-2006-cs-69" view="row" title="Filter before or after the index join" tests="rule-index" depth="quick"}
:::

:::practice{id="nx-dbms-11-02-q04" view="row" title="Which outer table with an index?" depth="quick"}
:::
:::practice{id="nx-dbms-11-02-q05" view="row" title="Up to how many rows?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The outer table is read once, the inner one again and again.
- Row by row: $b_r + n_r b_s$. Outside goes the table with fewer rows in a block.
- Block by block: $b_r + b_r b_s$. Outside goes the table with fewer blocks.
- With $M$ frames: $M - 2$ blocks of the outer table at once, rounded up.
- With an index: $b_r + n_r \cdot c$. Good for few outer rows.
- How many rows match does not change what the loops read.
:::

Next: how to turn a query into a cheaper one with the same answer. (Two faster joins, by sorting and by hashing, wait in the extra chapter on slow queries.)
