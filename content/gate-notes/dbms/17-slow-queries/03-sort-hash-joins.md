---
id: sort-hash-joins
subject: dbms
chapter: slow-queries
title: Sort-merge and hash join
order: 3
prerequisites: [nested-loop-joins, external-sorting]
pyq_topics: []
est_minutes: 35
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number of blocks is counted by running the joins in _checks/dbms/_lib_cost.py. The three plans of one join were run by a real PostgreSQL 19 (scripts/gate-notes/postgres.mjs)."
  - "The algorithms and their costs checked against Silberschatz, Korth and Sudarshan, Database System Concepts (merge join, hash join, recursive partitioning), and the PostgreSQL documentation, Planner/Optimizer: https://www.postgresql.org/docs/current/planner-optimizer.html"
updated: "2026-12-29"
---

Every one of 24,000 bookings must find its passenger. With an index, PostgreSQL would touch 72,153 pages. It takes another way and touches 203. What does it do?

This lesson is **beyond the GATE syllabus**, but GATE has asked about these joins before.

:::why{#why}
- **The problem:** Nested loops compare every row with every row. Nearly all of these pairs do not match, and the work is thrown away.
- **The obvious way:** Give the loops more memory. That helps, but the inner table still runs past again and again.
- **Where it hurts:** 200 and 400 blocks with 22 frames cost 4200 blocks. The tables together have only 600.
- **The idea:** Bring rows with equal values **near each other** first. Sorting does it, and so does a hash function. After that each row meets only its possible partners.
:::

:::terms{#terms}
- **Join column:** The column that must be equal on both sides, such as `pid`.
- **Bucket:** All rows for which a hash function gives the same number. Also called a partition.
- **Build:** To put the rows of one bucket into a table in memory where a value is found at once.
- **Probe:** To look up one row of the other side in that table.
- **$b_r$, $b_s$, $M$:** Blocks of $r$, blocks of $s$, and frames in memory, as before.
:::

## Way 1: sort, then move two fingers

Put both tables in order of the join column. Then lay a finger on the first row of each.

1. **The values are equal:** the rows belong together. Write the pair.
2. **One value is smaller:** its partner cannot come later, because the other list only gets larger. Move that finger on.
3. **A value stands on both sides several times:** each row of the one group meets each row of the other.

:::machine{#fig-fingers spec="dbms-17-fingers" depth="quick"}
:::

- No finger goes back to the start. So each sorted table is read **once**: $b_r + b_s$.
- Sorting comes before, and it is what costs. A table that is already in order saves it.

## Way 2: split, then build and probe

Sorting puts rows into a full order. The join does not need that much. It needs only that equal values land in the same place.

- **Split:** send every row through the same hash function, on both sides. Each side falls into buckets.
- **Join bucket by bucket:** bucket 0 of $r$ can only match bucket 0 of $s$. All other pairs of buckets are never looked at.

:::machine{#fig-buckets spec="dbms-17-buckets" depth="quick"}
:::

## Three real plans

PostgreSQL can be told to leave out a method. So the same join was run in three ways:

:::machine{#fig-three-ways spec="dbms-17-three-ways" depth="quick"}
:::

The planner chooses the hash join by itself. The merge join touches few pages too, but it must sort 24,000 rows.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two piles of socks must be paired. Either you lay both piles in order of colour and walk along. Or you throw red into the red box and blue into the blue box, from **both** piles, and then
pair up one box at a time.
:::

:::world{#world}
- **PostgreSQL:** The [documentation](https://www.postgresql.org/docs/current/planner-optimizer.html) names the same three joins. When the hash table does not fit, the plan shows more than one “batch”.
- **Data in many machines:** Rows are sent to machines by the hash of the join column. Every machine then joins its own bucket.
- **Your own program:** To match two lists, put one into a dictionary and look up the other. That is a hash join with one bucket.
:::

## Which join is cheapest here?

**Picture it:** three workers offer to join the same two tables. Each names a price before the start. The price depends on the sizes, on memory, and on whether something is already sorted. You choose one.

- **Loops** pay for repeated scans. Memory helps them at every step.
- **Sort-merge** pays for sorting, then once for each table.
- **Hash** pays for writing the buckets and reading them again, then it is done.

Where does the price of a hash join come from?

:::machine{#fig-parts spec="dbms-17-parts" depth="quick"}
:::

:::note{#rule-merge title="Rule: sort-merge join" depth="quick"}
$$2\,b_r P_r + 2\,b_s P_s + b_r + b_s$$

$P$ is the number of passes needed to sort that table. A table that is already sorted has $P = 0$. The sorted files are written to the disk, and the result is not counted.
:::

:::note{#rule-hash title="Rule: hash join" depth="quick"}
$$3\,(b_r + b_s)$$

$$\text{if}\quad \left\lceil \frac{b}{M-1} \right\rceil \le M - 2$$

$b$ is the **smaller** table: only its bucket must fit into memory. Each block is read, written into a bucket and read again.

- The bucket is too large: split once more, for $2(b_r + b_s)$ more.
- The smaller table fits into $M - 2$ frames as a whole: nothing is split, only $b_r + b_s$.
:::

Move the frames and watch who is the lowest:

:::machine{#fig-race spec="dbms-17-race" depth="quick"}
:::

::::example{#ex-three level="medium" title="Three prices for one join" depth="quick"}
`passenger` has 200 blocks and `booking` has 400. There are 22 frames, and nothing is sorted. What do the three joins cost?


:::step{why="20 blocks of passenger at a time: 10 loads."}
Loops: $200 + 10 \cdot 400 = 4200$
:::

:::step{why="10 and 19 runs. 21 of them can be merged at once, so 2 passes for each."}
Sort-merge: $2 \cdot 2 \cdot 200 + 2 \cdot 2 \cdot 400 + 600 = 3000$
:::

:::step{why="200 / 21 is 10 blocks in a bucket, and 20 fit."}
Hash: $3 \cdot 600 = 1800$
:::

:::answer
**The hash join, 1800 blocks.** If both tables were sorted already, the merge would need only 600.
:::
::::

**Spot it:** “sort-merge join”, “hash join”, “partition”, “build and probe”, a number of buffers beside **two** numbers of blocks, or the question which method fits a condition.

:::trick{#trick-three title="Hash join: three times everything" depth="quick"}
Add the blocks of both tables and multiply by 3. Then check one thing: does a bucket of the smaller table fit?


- **Works when:** the smaller table has at most $(M-1)(M-2)$ blocks.
- **Fails when:** it is larger (a second split), or it fits into $M - 2$ frames as a whole. Then it is 1 times everything.
- **Example:** 200 and 400 blocks, 22 frames: $200 \le 21 \cdot 20$, so 1800.
:::

:::trick{#trick-sorted title="Ask what is sorted already" depth="quick"}
Strike the sorting term of each table that comes in order. If both do, the join costs $b_r + b_s$, and no method reads less.


- **Works when:** the table is stored in the order of the **join column**.
- **Fails when:** it is sorted by another column. That order is worth nothing here.
- **Example:** `booking` sorted by `pid`: 3000 falls to 1400.
:::

::::example{#ex-equal view="row" level="easy" title="Equal values on both sides" adds="a group on each side: multiply" depth="quick"}
Sorted, the join columns are $r$: 2, 5, 5 and $s$: 5, 5, 5, 6. How many rows does the merge join write?


:::step{why="2 and 6 have no partner."}
Only the fives count.
:::

:::step{why="Each five of r meets each five of s."}
$2 \cdot 3$
:::

:::answer
**6 rows.** Here the finger on $s$ must go back to the first five of the group, for the second five of $r$.
:::

:::machine{#fig-x-equal spec="dbms-17-ex-equal" depth="quick"}
:::
::::

::::example{#ex-tiny view="row" level="easy" title="A small table" adds="when one table fits into memory, nothing is split" depth="quick"}
$r$ has 10 blocks, $s$ has 300, and there are 14 frames. What does the cheapest join read?


:::step{why="12 frames are free for r."}
All 10 blocks of $r$ stay in memory.
:::

:::step{why="Each table is read once."}
$10 + 300$
:::

:::answer
**310 blocks**, with loops and with hashing. Sorting $s$ would be a waste.
:::

:::machine{#fig-x-tiny spec="dbms-17-ex-tiny" depth="quick"}
:::
::::

::::example{#ex-one-sorted view="row" level="medium" title="One side is in order" adds="only one of the two tables has to be sorted" depth="quick"}
200 blocks of `passenger`, unsorted, and 400 blocks of `booking`, stored in the order of `pid`. There are 22 frames. Merge or hash?


:::step{why="Only passenger is sorted, in 2 passes."}
Merge: $2 \cdot 2 \cdot 200 + 600 = 1400$
:::

:::step{why="Hashing gains nothing from an order."}
Hash: $3 \cdot 600 = 1800$
:::

:::answer
**Merge, 1400 blocks.** An order on one side turned the result round.
:::
::::

::::example{#ex-twice view="row" level="gate" title="Too few frames" adds="a bucket that does not fit is split again" depth="quick"}
$r$ has 100 blocks, $s$ has 300, and there are 8 frames. What does the hash join cost?


:::step{why="7 buckets at a time."}
$\lceil 100 / 7 \rceil = 15$ blocks in a bucket of $r$. Only 6 fit.
:::

:::step{why="Split every bucket again."}
$\lceil 15 / 7 \rceil = 3$ blocks: these fit.
:::

:::step{why="Two splits, each reads and writes 400 blocks. Then all is read once."}
$2 \cdot 2 \cdot 400 + 400$
:::

:::answer
**2000 blocks.**
:::

:::machine{#fig-x-twice spec="dbms-17-ex-twice" depth="quick"}
:::
::::

::::example{#ex-frames view="row" level="gate" title="How much memory is enough?" adds="the question turned round: M is asked" depth="quick"}
The smaller table has 200 blocks. What is the smallest number of frames for which one split is enough?


:::step{why="Buckets of the smaller table must fit."}
$\lceil 200 / (M-1) \rceil \le M - 2$
:::

:::step{why="Near the square root of 200, which is about 14."}
$M = 15$: $\lceil 200/14 \rceil = 15 > 13$. $M = 16$: $\lceil 200/15 \rceil = 14 \le 14$.
:::

:::answer
**16 frames**, for a table of 200 blocks. The size of the larger table plays no part.
:::
::::

:::practice{id="nx-dbms-17-03-q01" view="row" title="The price of a hash join" depth="quick"}
:::
:::practice{id="nx-dbms-17-03-q02" view="row" title="Merge join, one side sorted" depth="quick"}
:::
:::practice{id="nx-dbms-17-03-q03" view="row" title="True about the two joins" depth="quick"}
:::
:::practice{id="nx-dbms-17-03-q04" view="row" title="A condition with less than" depth="quick"}
:::
:::practice{id="nx-dbms-17-03-q05" view="row" title="Smallest memory for one split" depth="quick"}
:::

## When hashing is the wrong choice

Three things decide against the hash join, even when it is cheap:

- The condition is not an equality. For $r.x < s.y$ the partners do **not** stand in the same bucket.
- One value is very common. All its rows fall into one bucket, and no second split can part them.
- The answer is wanted in order. A merge join delivers its rows sorted, a hash join does not.

:::summary{#summary title="On one screen" depth="quick"}
- Merge join: sort both tables, then move two fingers. Sorted tables cost $b_r + b_s$.
- Equal values on both sides give the product of the two group sizes.
- Hash join: the same function on both sides, then bucket by bucket.
- It costs $3(b_r + b_s)$ while a bucket of the smaller table fits.
- A hash join answers equality only.
- Look first for a table that is sorted already, or fits into memory.
:::

Next: which index makes a slow query fast, and which one nobody needs.
