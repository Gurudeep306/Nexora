---
id: replacement
subject: coa
chapter: cache
title: Who has to leave?
order: 4
prerequisites: [set-associative]
pyq_topics: [coa/cache]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every list is run by a cache simulator, and checked by a second program."
  - "Facts checked against Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix B; L. A. Belady, A study of replacement algorithms (1966); and the Redis documentation on key eviction."
updated: "2026-12-28"
---

The set is full, and a new block comes in. One of the old ones must go. Throw out the wrong one, and you will fetch it again a moment later.

The best choice would be the block that is needed last. But nobody tells the cache what the program will do next. All it can look at is **the past**.

Scope: **GATE 2027**. The same rules come back for pages in the operating system.

:::why{#why}
- **The problem:** A set has a few places, and more blocks want them.
- **The obvious way:** Throw out any block, or always the one in the first place.
- **Where it hurts:** The block you throw out may be the counter of the loop, used in every round. Each round then misses.
- **The idea:** What was used just now is likely to be used again. So let the block go that has **not been used for the longest time**.
:::

:::terms{#terms}
- **Replacement policy:** The rule that chooses which block leaves a full set.
- **LRU, least recently used:** The one whose last use is the longest ago leaves.
- **FIFO, first in, first out:** The one that came in first leaves. Later uses do not count.
- **Optimal:** The one whose next use is furthest away leaves. It needs the future, so it only serves as a yardstick.
- **First miss:** The first time a block is used at all. Books say compulsory or cold miss.
- **Capacity miss:** The whole cache is too small for all that is in use.
- **Conflict miss:** The cache had room, but not in this set.
:::

## Room for three jars

A cook has room for three jars on the table. The others stand in the cupboard. Each time a fourth is needed, one goes back.

:::machine{#fig-jars spec="coa-09-jars" depth="quick"}
:::

- The jar at the front of the queue leaves next.
- With **LRU**, every use sends a jar to the end of the queue.
- With **FIFO**, only its arrival counts. The salt may leave although it was used a second ago.

Direct mapped caches need no rule at all. There is one place, so its block has to go.

## Three rules in the cache

Now three lines and a list of blocks. Change the rule and see which block pays for it.

:::machine{#fig-replace spec="coa-09-replace" depth="quick"}
:::

And the same list under all three rules at once:

:::machine{#fig-compare spec="coa-09-compare" depth="quick"}
:::

- **Optimal** is never beaten. The other two can only get close to it.
- LRU is mostly better than FIFO, but **not on every list**. Try to find one where FIFO wins.

:::world{#world}
- **Your processor:** Real LRU for 8 ways would have to remember one of 40320 orders. So chips use a cheap tree of a few bits that comes close.
- **Redis, a store many websites use:** Its setting `allkeys-lru` looks at a few random keys and drops the oldest of them. Again: nearly LRU, but cheap.
- **Recent apps on a phone:** The app you opened last stands in front, and old ones are closed first.
- **When LRU is a bad choice:** A loop over a table that is slightly too large. LRU throws out each block just before it is needed.
:::

## Count hits and misses

**Picture it:** a short guest list at the door of a room with three seats. Each new guest who is not in the room takes the seat of the one who has been silent longest.

For this kind of question you write a small table. Do it once by hand:

:::machine{#fig-leaves spec="coa-09-leaves" depth="quick"}
:::

**Rule:**

1. Turn each block into its set: block mod sets.
2. Treat every set **alone**, with its own list.
3. Keep the blocks in order of last use. A hit moves to the end, a miss pushes out the front.

::::example{#ex-replace level="easy" title="Eight reads with three lines" depth="quick"}
A fully associative cache has 3 lines and uses LRU. How many of the reads 7, 0, 1, 7, 2, 7, 0, 3 miss?

:::step{why="The first three find free places."}
7, 0, 1: three misses. Then 7 hits and moves to the end: 0, 1, 7.
:::

:::step{why="The front of the queue leaves."}
2 pushes out 0. Then 7 hits: 1, 2, 7.
:::

:::step{why="0 was thrown out, so it has to come back."}
0 pushes out 1, and 3 pushes out 2. Two more misses.
:::

:::answer
**6 misses**, 2 hits. With FIFO 7 would leave when 2 comes, and there would be 7 misses.
:::
::::

**Spot it:** a list of block numbers with “LRU”, and “how many misses” or “which block is **not** in the cache at the end”.

:::trick{#trick-from-back title="Read the list from the end" depth="quick"}
Which blocks are in the cache at the end? Go through the list **backwards**. In each set, the first $k$ different blocks you meet are there, for $k$ ways.

- **Works when:** the rule is LRU, or the cache is direct mapped.
- **Fails when:** the rule is FIFO, or misses are counted. Then go forwards.
- **Example:** 3 lines, list 7, 0, 1, 7, 2, 7, 0, 3: backwards 3, 0, 7. These three are there.
:::

::::example{#ex-lru view="row" level="easy" title="Two lines, six reads" adds="a block can come back twice" depth="quick"}
Two lines, LRU, reads 4, 9, 4, 6, 9, 4. How many misses?

:::step{why="Follow the queue."}
4 miss, 9 miss, 4 hit. Then 6 pushes out 9, 9 pushes out 4, and 4 pushes out 6.
:::

:::answer
**5 misses.** Three different blocks take turns in two places.
:::

:::machine{#fig-ex-lru spec="coa-09-ex-lru" depth="quick"}
:::
::::

::::example{#ex-in-sets view="row" level="medium" title="Each set for itself" adds="split the list by sets first" depth="quick"}
A 2-way cache has 4 lines and uses LRU. How many of the reads 0, 2, 4, 0, 1, 6, 0 miss?

:::step{why="Two sets: even blocks go to set 0, odd ones to set 1."}
Set 0 sees 0, 2, 4, 0, 6, 0. Set 1 sees only 1.
:::

:::step{why="Run set 0 with two places."}
0, 2, 4, 0 and 6 miss. The last 0 hits.
:::

:::answer
$5 + 1 =$ **6 misses**. Set 1 has a free place all the time, but nobody else may use it.
:::

:::machine{#fig-ex-in-sets spec="coa-09-ex-in-sets" depth="quick"}
:::
::::

::::example{#ex-more-lines view="row" level="gate" title="More lines, more misses" adds="FIFO can get worse with more room" depth="quick"}
FIFO, fully associative, reads 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5. Count the misses with 3 and with 4 lines.

:::step{why="Run the list twice. Only arrivals count."}
3 lines: 9 misses. 4 lines: 10 misses.
:::

:::answer
**9 and 10.** This is Belady's anomaly. It cannot happen with LRU, because a larger LRU cache always holds everything the smaller one holds.
:::

:::machine{#fig-ex-more-lines spec="coa-09-ex-more-lines" depth="quick"}
:::
::::

:::pyq{id="cse-2004-cs-65" view="row" title="Five reads, two ways" tests="ex-in-sets" depth="quick"}
:::
:::pyq{id="it-2004-it-48" view="row" title="Which line gets block 7?" tests="trick-from-back,ex-replace" depth="quick"}
:::
:::pyq{id="it-2005-cs-61" view="row" title="What is there at the end?" tests="trick-from-back" depth="quick"}
:::
:::pyq{id="it-2007-cs-37" view="row" title="Direct mapped: who is not there?" tests="trick-from-back" depth="quick"}
:::
:::pyq{id="cse-2009-cs-29" view="row" title="Four ways: who is not there?" tests="trick-from-back,ex-in-sets" depth="quick"}
:::
:::practice{id="nx-coa-09-04-q01" view="row" title="Misses of a 2-way cache" depth="quick"}
:::
:::practice{id="nx-coa-09-04-q02" view="row" title="FIFO against LRU" depth="quick"}
:::

## When does LRU miss?

You can say it without running the whole list. Look at one block, and at what happened **since its last use**.

**Picture it:** you put a letter on a pile on your desk. Each other letter you touch goes on top. If only the top three letters stay on the desk, yours is gone once three **different** ones lie above it.

:::machine{#fig-distance spec="coa-09-distance" depth="quick"}
:::

**Rule:** with $k$ ways and LRU, a block that comes back

- **hits** if fewer than $k$ different other blocks of its set were used in between,
- **misses** if there were $k$ or more.

So if there is always room, only first uses miss: miss ratio $= n/N$, with $n$ different blocks in $N$ accesses.

::::example{#ex-distance level="medium" title="Will block 2 be there?" depth="quick"}
A cache with 3 lines in one set sees 1, 2, 3, 2, 1, 4, 5, 2. Is the last 2 a hit?

:::step{why="Only blocks after the last use of 2 count."}
In between came 1, 4, 5.
:::

:::step{why="All three are different, and there are three places."}
$3 \ge 3$: 2 was pushed out.
:::

:::answer
**A miss.** With 4 lines it would be a hit.
:::
::::

**Spot it:** “the number of unique block addresses between two accesses to the same block”, or a loop over more blocks than there are lines.

:::trick{#trick-between title="Count different ones in between" depth="quick"}
Fewer different blocks in between than ways: hit. Else miss. Repeats count once, and blocks of other sets not at all.

- **Works when:** the rule is LRU.
- **Fails when:** the rule is FIFO. A hit does not keep a block there.
- **Example:** 9, 4, 4, 5, 4, 9 with 3 lines: in between are only 4 and 5, so 9 hits.
:::

::::example{#ex-gap view="row" level="easy" title="Repeats count once" adds="many accesses, few blocks" depth="quick"}
Three lines, LRU, reads 9, 4, 4, 5, 4, 9. Is the last read a hit?

:::step{why="Four accesses lie in between, but only two blocks."}
4 and 5: $2 < 3$.
:::

:::answer
**A hit.**
:::

:::machine{#fig-ex-gap spec="coa-09-ex-gap" depth="quick"}
:::
::::

::::example{#ex-round view="row" level="medium" title="One block too many" adds="a loop that never hits" depth="quick"}
A loop reads the blocks 1, 2, 3, 4 again and again. The cache has 3 lines and uses LRU. What is the hit rate?

:::step{why="Before a block comes back, all three others were used."}
$3 \ge 3$: always a miss.
:::

:::answer
**0%.** With a fourth line, only the first round would miss. One line makes all the difference.
:::

:::machine{#fig-ex-round spec="coa-09-ex-round" depth="quick"}
:::
::::

::::example{#ex-ratio view="row" level="gate" title="A miss ratio without a list" adds="only the counts are given" depth="quick"}
A program makes 5000 accesses to 40 different blocks. Between two uses of a block, never more than 6 other blocks are used. The cache is fully associative with 8 lines and LRU. What is the miss ratio?

:::step{why="6 others are fewer than 8 lines."}
A block that comes back always hits.
:::

:::step{why="So only first uses miss."}
40 misses.
:::

:::answer
$40/5000 =$ **0.8%**.
:::
::::

:::pyq{id="cse-2014-1-cs-44" view="row" title="The miss ratio in letters" tests="trick-between,ex-ratio" depth="quick"}
:::
:::practice{id="nx-coa-09-04-q03" view="row" title="How many lines are enough?" depth="quick"}
:::

## First, capacity or conflict?

A miss has a reason, and each reason has its own cure.

**Picture it:** you do not get a table in a restaurant. Either it has just opened and you are the first. Or it is full. Or it is half empty, but **your** table is taken.

:::machine{#fig-kinds spec="coa-09-kinds" depth="quick"}
:::

**Rule:** compare with a cache of the **same size where every line may be used**, with LRU:

| Kind | Test | Cure |
|---|---|---|
| **First** | never used before | larger blocks |
| **Capacity** | it would miss there too | a larger cache |
| **Conflict** | it would hit there | more ways |

::::example{#ex-kinds level="medium" title="Three blocks in one set" depth="quick"}
A 2-way cache with 8 lines uses LRU. The reads 0, 4, 8, 4 are repeated 5 times. How many conflict misses?

:::step{why="4 sets: 0, 4 and 8 all go to set 0."}
First round: 0, 4 and 8 miss, 4 hits.
:::

:::step{why="Then 0 and 8 push each other out. 4 is used in between and stays."}
2 misses in each of the 4 other rounds, together 8.
:::

:::step{why="Three blocks would fit into 8 lines, so nothing is due to capacity."}
$3 + 8 = 11$ misses, 3 of them first.
:::

:::answer
**8 conflict misses.**
:::
::::

**Spot it:** “conflict misses”, “compulsory misses”, or “is repeated 10 times”.

:::trick{#trick-minus-first title="All misses minus the first ones" depth="quick"}
Count the different blocks. If they all fit into the cache, there are no capacity misses. Then conflict = misses − different blocks.

- **Works when:** different blocks ≤ lines of the whole cache.
- **Fails when:** there are more. Then compare with the free cache, read by read.
- **Example:** 11 misses, 3 blocks, 8 lines: $11 - 3 = 8$.
:::

::::example{#ex-only-conflict view="row" level="easy" title="Two blocks, eight lines" adds="almost empty and still missing" depth="quick"}
A direct mapped cache has 8 lines. Reads: 2, 10, 2, 10, 2. Which kinds of misses?

:::step{why="Both want line 2."}
5 misses.
:::

:::step{why="Two blocks fit easily into 8 lines."}
2 first misses, and the others are conflicts.
:::

:::answer
**2 first, 3 conflict.** A second way would cure all three.
:::

:::machine{#fig-ex-only-conflict spec="coa-09-ex-only-conflict" depth="quick"}
:::
::::

::::example{#ex-only-capacity view="row" level="medium" title="Five blocks, four lines" adds="more ways do not help" depth="quick"}
A fully associative cache has 4 lines and LRU. The blocks 0 to 4 are read twice. Which kinds?

:::step{why="Four others come in between, and there are four lines."}
10 misses.
:::

:::step{why="It is the free cache itself, so there can be no conflicts."}
5 first, 5 capacity.
:::

:::answer
**5 first, 5 capacity.** Only more lines would help.
:::

:::machine{#fig-ex-only-capacity spec="coa-09-ex-only-capacity" depth="quick"}
:::
::::

::::example{#ex-cure view="row" level="gate" title="Which change helps?" adds="from the kind of miss to the cure" depth="quick"}
A program has 100 first misses, 20 capacity misses and 400 conflict misses. You may double the block, the ways, or the size of the cache. What do you try first?

:::step{why="Find the largest part."}
400 of 520 are conflicts.
:::

:::answer
**The ways.** It cannot touch the 100 first misses, though. No change of size or ways ever does. A size twice as large would also ease some conflicts, but it costs far more.
:::
::::

:::pyq{id="cse-2017-1-cs-51" view="row" title="Conflict misses in ten rounds" tests="trick-minus-first,ex-kinds" depth="quick"}
:::
:::practice{id="nx-coa-09-04-q04" view="row" title="Conflict misses of a direct mapped cache" depth="quick"}
:::
:::practice{id="nx-coa-09-04-q05" view="row" title="Which statements are true?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-hit-moves title="A hit changes the order" depth="quick"}
With LRU, a hit moves the block to the end of the queue. If you forget it, you have calculated FIFO.
:::

:::trap{#trap-repeat title="The second round is different" depth="quick"}
In “repeated 10 times”, the first round starts empty, the others do not. Run **two** rounds, then multiply the second one by 9.
:::

:::summary{#summary}
- LRU: longest unused leaves. FIFO: first arrival leaves. Optimal: needed last leaves.
- Split the list by sets, and run each set alone.
- At the end, LRU holds the last $k$ different blocks of each set.
- LRU hits if fewer than $k$ different blocks of the set came in between.
- First, capacity, conflict: compare with a free cache of the same size.
- FIFO can miss more with more lines. LRU cannot.
:::
