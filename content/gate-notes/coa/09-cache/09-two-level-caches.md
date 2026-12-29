---
id: two-level-caches
subject: coa
chapter: cache
title: A cache behind the cache
order: 9
prerequisites: [average-access-time, cache-writes]
pyq_topics: [coa/cache]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every time and every block in both levels is computed, and checked by a second program."
  - "Facts checked against Hennessy and Patterson, Computer Architecture: A Quantitative Approach, chapter 2 and appendix B, and the software optimization guides of Intel and AMD."
updated: "2026-12-28"
---

The first cache must be tiny, or it cannot answer in a few cycles. But a tiny cache misses often, and each miss costs hundreds of cycles.

Small and quick, or large and slow? Processors take **both**, one behind the other. A miss in the first cache is no longer a trip to memory. It is a short walk to the next one.

Scope: **GATE 2027**. The last lesson of this chapter uses all the others.

:::why{#why}
- **The problem:** The first cache should be quick, and it should also hit nearly always.
- **The obvious way:** Make it larger.
- **Where it hurts:** A larger cache answers more slowly, and **every** access pays for that, also the 95% that hit already.
- **The idea:** Leave the first cache small. Put a second, larger one behind it, which only sees the misses of the first. It may be slower, because it is asked so rarely.
:::

:::terms{#terms}
- **L1, L2:** The first and the second level of cache. L1 is next to the processor.
- **Local miss rate:** Misses of a level ÷ accesses **that reach this level**.
- **Global miss rate:** Misses of a level ÷ **all** accesses of the processor.
- **MPKI:** Misses per 1000 instructions.
- **Inclusive:** Every block in L1 is also in L2.
- **Exclusive:** A block is in L1 or in L2, never in both.
:::

## Drawer, cellar, shop

You want a snack. First you look into the drawer. If there is nothing, you go down to the cellar. Only if the cellar is empty too, you go to the shop.

:::machine{#fig-places spec="coa-09-places" depth="quick"}
:::

- 1000 wishes, but only 50 walks to the shop.
- The cellar gets 200 visits. That it has nothing in 25% of **those** sounds bad. Of all wishes it is only 5%.

## The same with two caches

The bars show how many accesses reach each level. Change a miss rate and watch the last bar, the one that costs most.

:::machine{#fig-levels spec="coa-09-levels" depth="quick"}
:::

L1 often comes in two halves: an **I-cache** for instructions and a **D-cache** for data. Both send their misses to one L2.

:::world{#world}
- **Your phone and laptop:** Mostly three levels. L1 has some dozen KB for each core, L2 about a megabyte, and L3 many megabytes for all cores.
- **AMD Zen:** Its L3 mainly takes the blocks that L2 throws out. So the two hold mostly different blocks.
- **Older Intel desktop chips:** Their L3 held every block of L1 and L2. One look there told whether any core had a block.
- **When a second level does not help:** If a program jumps through far more data than L2 holds, it only adds one more look on the way.
:::

## Average time with two levels

**Picture it:** a doctor, a specialist, a hospital. Everyone sees the doctor. The doctor sends on a few, and of those the specialist sends on some.

**Rule:** the penalty of L1 is the average time of L2. So put one formula into the other.

$$T = t_1 + m_1 \,(\, t_2 + m_2 \cdot t_3 \,)$$

Here $m_1$, $m_2$ are **local** miss rates, and $t_2$, $t_3$ are times that are **added** when the level is asked.

:::machine{#fig-ex-levels spec="coa-09-ex-levels" depth="quick"}
:::

::::example{#ex-inside-out level="easy" title="1, 10 and 100 cycles" depth="quick"}
L1 takes 1 cycle and misses 10%. L2 takes 10 cycles more and misses 20% of what it sees. Memory takes 100 more. What is the average?

:::step{why="Begin inside, with L2."}
$10 + 0.2 \times 100 = 30$ cycles. This is what a miss in L1 costs.
:::

:::step{why="Then L1 around it."}
$1 + 0.1 \times 30 = 4$ cycles.
:::

:::answer
**4 cycles.** Check with 1000 accesses: $1000 + 100 \times 10 + 20 \times 100 = 4000$.
:::
::::

**Spot it:** two hit rates and three times. Look twice at the words: “access time”, “penalty”, or “including the L1 miss penalty”?

:::trick{#trick-inside-out title="From the inside out" depth="quick"}
Work out the L2 bracket first. It is the penalty of L1. If there are an I-cache and a D-cache, use the same bracket for both.

- **Works when:** each time is added on the way.
- **Fails when:** the times are whole times of an access that ends there. Then weigh them: $h_1 t_1 + (1-h_1) h_2 t_2 + (1-h_1)(1-h_2) t_3$.
- **Example:** 8 and 90 ns, hit rate 0.9: bracket 17 ns.
:::

::::example{#ex-levels view="row" level="easy" title="A weak L2" adds="a second level that misses 40%" depth="quick"}
L1 takes 2 ns and misses 5%. L2 adds 12 ns and misses 40%. Memory adds 150 ns. What is the average?

:::step{why="The bracket first."}
$12 + 0.4 \times 150 = 72$ ns.
:::

:::answer
$2 + 0.05 \times 72 =$ **5.6 ns**. The first figure of this section shows it.
:::
::::

::::example{#ex-one-gone view="row" level="medium" title="What did L2 bring?" adds="the same machine without L2" depth="quick"}
Take the L2 of the last example out. What is the average now?

:::step{why="Every miss of L1 goes straight to memory."}
$2 + 0.05 \times 150 = 9.5$ ns.
:::

:::answer
**9.5 ns** instead of 5.6. Even an L2 that misses 40% saves a lot, because it catches 60% of the long trips.
:::

:::machine{#fig-ex-one-gone spec="coa-09-ex-one-gone" depth="quick"}
:::
::::

::::example{#ex-served view="row" level="gate" title="Whole times instead" adds="times that already contain the way" depth="quick"}
An access that ends in L1 takes 2 ns, one that ends in L2 takes 12 ns in all, one that ends in memory 112 ns in all. Hit rates: 0.9 and 0.8. What is the average?

:::step{why="Which share ends where?"}
0.9 in L1, $0.1 \times 0.8 = 0.08$ in L2, $0.1 \times 0.2 = 0.02$ in memory.
:::

:::step{why="Weigh the whole times."}
$1.8 + 0.96 + 2.24 = 5$ ns.
:::

:::answer
**5 ns.** With the added times: $2 + 0.1 \times (10 + 0.2 \times 100) = 5$. The same.
:::

:::machine{#fig-ex-served spec="coa-09-ex-served" depth="quick"}
:::
::::

:::pyq{id="it-2004-it-12" view="row" title="1, 10 and 500 ns" tests="ex-served" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-29" view="row" title="Miss rates from the average" tests="trick-inside-out" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-45" view="row" title="I-cache, D-cache and L2" tests="trick-inside-out,ex-levels" depth="quick"}
:::
:::pyq{id="cse-2025-1-cs-43" view="row" title="Times that include the penalties" tests="ex-served,trick-inside-out" depth="quick"}
:::
:::pyq{id="cse-2025-2-cs-45" view="row" title="1 ns, 10 ns and 100 ns" tests="ex-inside-out" depth="quick"}
:::
:::practice{id="nx-coa-09-09-q01" view="row" title="Two levels, one average" depth="quick"}
:::
:::practice{id="nx-coa-09-09-q02" view="row" title="Instructions and data apart" depth="quick"}
:::

## Misses per instruction

**Picture it:** a school with 1000 pupils, each borrowing one and a half books. “20 books are lost” can be counted per book or per pupil. Both are right, but the numbers differ.

:::machine{#fig-mpki spec="coa-09-mpki" depth="quick"}
:::

**Rule:** begin with 1000 instructions and go down.

1. Accesses = $1000 \times$ accesses per instruction.
2. Misses of L1 = accesses $\times\ m_1$. **So many reach L2.**
3. Misses of L2 ÷ this number = the **local** miss rate of L2.

::::example{#ex-local level="medium" title="From misses to the local rate" depth="quick"}
There are 1.5 accesses per instruction. L1 misses 10%. L2 has 30 misses per 1000 instructions. What is the miss rate of L2?

:::step{why="Count accesses for 1000 instructions."}
1500.
:::

:::step{why="Only the misses of L1 reach L2."}
150.
:::

:::answer
$30/150 =$ **0.2**. The global rate would be $30/1500 = 0.02$.
:::
::::

**Spot it:** “memory accesses per instruction”, “misses per 1000 instructions”.

:::trick{#trick-thousand title="Use 1000 instructions" depth="quick"}
Turn all rates into counts for 1000 instructions. Then the last step is one division.

- **Works when:** you know the accesses per instruction, fetches included.
- **Fails when:** “miss rate of L2” means the global one. Without a hint, it is the local one.
- **Example:** 1.4 accesses, 10% misses: 140 reach L2. With 7 misses: $7/140 = 0.05$.
:::

::::example{#ex-mpki view="row" level="easy" title="How many trips to memory?" adds="from the rates to a count" depth="quick"}
1.25 accesses per instruction, L1 misses 8%, L2 misses 15% of what it sees. How many trips to memory for 1000 instructions?

:::step{why="Go down level by level."}
$1250 \to 100 \to 15$.
:::

:::answer
**15** trips.
:::

:::machine{#fig-ex-mpki spec="coa-09-ex-mpki" depth="quick"}
:::
::::

::::example{#ex-global view="row" level="medium" title="Two rates for one cache" adds="local and global side by side" depth="quick"}
1.2 accesses per instruction. L1 misses 25%, and L2 has 30 misses per 1000 instructions. Give both miss rates of L2.

:::step{why="Local: divide by what reaches L2."}
$1200 \times 0.25 = 300$, so $30/300 = 10\%$.
:::

:::step{why="Global: divide by all accesses."}
$30/1200 = 2.5\%$.
:::

:::answer
**10% local, 2.5% global.** The global rate is the product of the two local ones.
:::

:::machine{#fig-ex-global spec="coa-09-ex-global" depth="quick"}
:::
::::

::::example{#ex-stall view="row" level="gate" title="From misses to cycles" adds="cost of both levels for one instruction" depth="quick"}
For 1000 instructions, L1 misses 40 times and L2 misses 5 times. L2 costs 10 cycles, memory 200 more. How many cycles does an instruction lose on average?

:::step{why="Each L1 miss asks L2, and each L2 miss goes on."}
$40 \times 10 + 5 \times 200 = 1400$ cycles.
:::

:::answer
**1.4 cycles** for each instruction. The 5 long trips cost more than the 40 short ones.
:::
::::

:::pyq{id="cse-2017-1-cs-25" view="row" title="7 misses per 1000 instructions" tests="trick-thousand,ex-local" depth="quick"}
:::
:::practice{id="nx-coa-09-09-q03" view="row" title="Local miss rate of L2" depth="quick"}
:::
:::practice{id="nx-coa-09-09-q04" view="row" title="Lost cycles" depth="quick"}
:::

## Moving blocks between levels

The bus is often narrower than a block. Then the block travels in pieces.

**Picture it:** you move 16 boxes with a cart that holds 4. Four times you load, push and unload.

:::machine{#fig-pieces spec="coa-09-pieces" depth="quick"}
:::

**Rule:**

$$\text{time} = \frac{\text{words of the block}}{\text{words on the bus}} \times (\text{read there} + \text{write here})$$

A miss in both levels needs two moves: first memory to L2 with a block **of L2**, then L2 to L1 with a block **of L1**.

::::example{#ex-pieces level="medium" title="A miss in both levels" depth="quick"}
Blocks: L1 4 words, L2 8 words. Buses: 4 words from L2 to L1, 2 words from memory to L2. Times: 1, 10 and 80 ns. How long do both moves take?

:::step{why="Memory to L2: a block of L2 in pieces of 2 words."}
$8/2 = 4$ pieces, $4 \times (80 + 10) = 360$ ns.
:::

:::step{why="L2 to L1: a block of L1 fits on the bus."}
$1 \times (10 + 1) = 11$ ns.
:::

:::answer
**371 ns.**
:::
::::

**Spot it:** a picture with two buses, “the block size in L1 is 4 words, in L2 16 words”, “time taken for this transfer”.

:::trick{#trick-pieces title="Pieces times (there + here)" depth="quick"}
Take the block of the level that **receives**, divide by the bus, and multiply by the sum of the two access times.

- **Works when:** each piece needs its own read and its own write.
- **Fails when:** reading a piece and writing the last one overlap, or “the first word takes … , the others …” is given.
- **Example:** 16 words, bus 4, 200 and 20 ns: $4 \times 220 = 880$ ns.
:::

::::example{#ex-up view="row" level="easy" title="From L2 to L1 only" adds="one move, two pieces" depth="quick"}
Blocks of L1 have 8 words, the bus carries 4. L1 takes 2 ns, L2 15 ns. How long does a block take from L2 to L1?

:::step{why="Two pieces, each is read once and written once."}
$2 \times (15 + 2)$
:::

:::answer
**34 ns.** The size of an L2 block does not matter here.
:::

:::machine{#fig-ex-up spec="coa-09-ex-up" depth="quick"}
:::
::::

::::example{#ex-both-ways view="row" level="medium" title="From memory to L1" adds="two moves with two block sizes" depth="quick"}
Blocks: L1 4 words, L2 16 words. Buses: 4 words to L1, 8 words from memory. Times: 1, 12, 120 ns. How long after a miss in both?

:::step{why="Memory to L2."}
$16/8 = 2$ pieces, $2 \times 132 = 264$ ns.
:::

:::step{why="L2 to L1."}
$1 \times 13$ ns.
:::

:::answer
**277 ns.**
:::

:::machine{#fig-ex-both-ways spec="coa-09-ex-both-ways" depth="quick"}
:::
::::

::::example{#ex-three-tags view="row" level="gate" title="Tags of three caches" adds="each cache cuts the address for itself" depth="quick"}
A word has a 26 bit address. I-cache: 2 K words, direct mapped. L2: 32 K words, 4-way, blocks of 8 words. Which tag memory has each? Blocks of the I-cache have 4 words.

:::step{why="I-cache: 512 lines, one way is 2 K words."}
Tag $26 - 11 = 15$ bits.
:::

:::step{why="L2: 4 K lines, one way is 8 K words."}
Tag $26 - 13 = 13$ bits.
:::

:::answer
**512 × 15 bits** and **4 K × 13 bits**. The larger cache has the shorter tags.
:::
::::

:::pyq{id="it-2006-cs-43" view="row" title="Tag memories of three caches" tests="ex-three-tags" depth="quick"}
:::
:::pyq{id="cse-2010-cs-48" view="row" title="From L2 to L1" tests="trick-pieces,ex-up" depth="quick"}
:::
:::pyq{id="cse-2010-cs-49" view="row" title="From memory to L2 to L1" tests="trick-pieces,ex-both-ways" depth="quick"}
:::
:::practice{id="nx-coa-09-09-q05" view="row" title="A block in four pieces" depth="quick"}
:::

## Which statements about inclusion hold?

**Picture it:** a small notebook and a large one. The rule is that everything in the small one also stands in the large one. Tear a page out of the large one, and you must strike it out in the small one too.

:::machine{#fig-two spec="coa-09-two" depth="quick"}
:::

**Rule:** inclusion is only about **which blocks** are there.

- **Necessary:** L2 is at least as large as L1.
- **Not enough by itself:** if L2 throws out a block, L1 must drop it as well.
- **Not needed:** write through, more ways, or the same block size.

::::example{#ex-necessary level="easy" title="Is write through necessary?" depth="quick"}
“For inclusion, L1 must be a write through cache.” True?

:::step{why="Take a write back L1 that has just changed block 5."}
L2 has an old copy of block 5.
:::

:::step{why="Inclusion asks whether the block is there, not whether it is new."}
It is there.
:::

:::answer
**False.** Write back works as well.
:::
::::

**Spot it:** “which of the following are **necessary**”, “two-level inclusive cache hierarchy”, statements $S_1$ and $S_2$.

:::trick{#trick-there-or-new title="There, or up to date?" depth="quick"}
Sort each statement. Inclusion is about blocks being **there**. Write policy is about copies being **up to date**. The one never decides the other.

- **Works when:** statements mix sizes, ways and write rules.
- **Fails when:** the word is “sufficient”. L2 as large as L1 is necessary, but not sufficient.
- **Example:** “L2 must have more ways than L1”: about neither, so false.
:::

::::example{#ex-same-size view="row" level="easy" title="Equally large, and still broken" adds="the size alone does not keep inclusion" depth="quick"}
L1 and L2 have two lines each, LRU, any place. Nobody tells L1 what L2 throws out. The program reads 1, 2, 1, 3. Does inclusion still hold?

:::step{why="The second 1 hits in L1, so L2 never sees it."}
For L2, block 1 is the oldest.
:::

:::step{why="3 misses in both. L2 throws out 1, L1 throws out 2."}
L1: 1, 3. L2: 2, 3.
:::

:::answer
**No.** Block 1 is in L1 only.
:::

:::machine{#fig-ex-same-size spec="coa-09-ex-same-size" depth="quick"}
:::
::::

::::example{#ex-fewer-ways view="row" level="medium" title="A large L2 with one way" adds="fewer ways work, but cost hits" depth="quick"}
L1 has 2 lines, any place. L2 is direct mapped with 4 lines and inclusive. The program reads 0, 4, 0, 4. How many reads go to memory?

:::step{why="In L2, 0 and 4 share a line."}
4 pushes out 0, and L1 must drop 0 too.
:::

:::answer
**All 4.** Inclusion holds, but L1 loses blocks that it had room for.
:::

:::machine{#fig-ex-fewer-ways spec="coa-09-ex-fewer-ways" depth="quick"}
:::
::::

::::example{#ex-exclusive view="row" level="gate" title="How much fits in both together?" adds="inclusive against exclusive" depth="quick"}
L1 has 64 KB, L2 has 512 KB. How much **different** data can they hold together, if L2 is inclusive, and if the two are exclusive?

:::step{why="Inclusive: L1 only repeats what is in L2."}
512 KB.
:::

:::step{why="Exclusive: no block is there twice."}
$64 + 512 = 576$ KB.
:::

:::answer
**512 KB and 576 KB.** Exclusive holds more. Inclusive makes it easy to say that a block is nowhere above.
:::
::::

:::pyq{id="cse-2008-cs-35" view="row" title="What is necessary for inclusion?" tests="trick-there-or-new,ex-necessary" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-27" view="row" title="Two statements on L1 and L2" tests="trick-there-or-new" depth="quick"}
:::
:::practice{id="nx-coa-09-09-q06" view="row" title="Inclusive caches" depth="quick"}
:::
:::practice{id="nx-coa-09-09-q07" view="row" title="After a block leaves L2" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-global title="Local rate in the formula" depth="quick"}
$m_2$ stands inside the bracket, so it counts only what reaches L2. If the global rate is given, use $t_1 + m_1 t_2 + m_{\text{global}}\, t_3$.
:::

:::trap{#trap-block-l2 title="Whose block?" depth="quick"}
From memory to L2 a whole block **of L2** moves, also if L1 needs only 4 words of it.
:::

:::summary{#summary}
- $T = t_1 + m_1 (t_2 + m_2 t_3)$, from the inside out.
- Whole times: weigh them by the share that ends at each level.
- Local rate: by what reaches the level. Global: by all accesses.
- Take 1000 instructions and go down level by level.
- Moving a block: pieces × (read there + write here).
- Inclusion needs an L2 at least as large as L1, and L1 must drop what L2 drops.
:::
