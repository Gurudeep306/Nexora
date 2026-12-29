---
id: memory-hierarchy
subject: coa
chapter: main-memory
title: Small and fast, large and slow
order: 5
prerequisites: [memory-cells]
pyq_topics: [coa/memory, coa/cache]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 5, and Patterson and Hennessy, Computer Organization and Design, chapter 5."
updated: "2026-12-28"
---

A processor can add two numbers in a third of a nanosecond. Main memory needs a hundred nanoseconds to bring one of them. It would wait nearly all the time.
Yet your computer is fast. How can that be?

You know fast and dear memories, and slow and cheap ones. In this lesson they work **together**, and you work out what comes out of it.

Scope: **GATE 2027**. This is the ground under the whole cache chapter.

:::why{#why}
- **The problem:** You want a memory that is as fast as SRAM and as large as a disk.
- **The obvious way:** Build all of it from the fastest cells.
- **Where it hurts:** It would cost a fortune. And a very large memory is slow anyway, because its wires are long.
- **The idea:** Programs use a few things **again and again**. Keep these few in a small fast memory, and everything else in a large slow one.
:::

:::terms{#terms}
- **Level:** One memory in the row from fast to slow.
- **Hit:** What you look for is in this level.
- **Miss:** It is not, and the next level is asked.
- **Hit ratio, h:** The share of the requests that hit. 0.9 means 9 out of 10.
- **Average access time:** What a request costs on average, hits and misses together.
- **Locality:** Programs stay close to where they have just been.
- **Block:** Neighbouring words that move from level to level together.
:::

## Three places for a book

You need a book. It lies on the desk, stands on the shelf, or is in the library.

:::machine{#fig-books spec="coa-08-books" depth="quick"}
:::

- You always look in the **nearest** place first.
- What you fetch stays on the desk for a while. The chance is good that you need it again.
- The desk is small. But most of the time it seems as if the whole library stood on it.

## The levels at their true size

These are the real parts. Go through them, and then let one nanosecond last a whole second.

:::machine{#fig-scale spec="coa-08-scale" depth="quick"}
:::

From left to right, each level is **larger, cheaper and slower** than the one before. In front of all of them stand the registers, inside the processor.

:::world{#world}
- **Your phone:** Registers, three caches, main memory, flash. Each level is ten to a thousand times larger than the one before.
- **A browser:** It keeps pictures of a page on your disk, so the second visit is faster. The same idea, one level further out.
- **A game that loads:** The long bar is the way from the slowest level to the faster ones, before you need the data.
- **When it is not this simple:** Real processors do not stand still during a miss. They go on with other instructions as far as possible.
:::

## Why does it work?

**Picture it:** in the kitchen you use salt and one pan every day. The waffle iron stands at the back of the cupboard. Nobody planned it; it happens because you put back in front what you have just used.

:::machine{#fig-locality spec="coa-08-locality" depth="quick"}
:::

**Rule:** programs have two habits.

1. **Temporal locality:** what was used just now will soon be used **again**. Loops do this with their instructions.
2. **Spatial locality:** what stands **beside** it will be used soon. Arrays do this, and instructions without jumps.

The first habit is the reason to **keep** things in a fast level. The second one is the reason to bring a whole **block** instead of one word.

::::example{#ex-loop level="easy" title="Find both habits" depth="quick"}
`for (i = 0; i < 1000; i++) s = s + a[i];` Which addresses show which kind of locality?

:::step{why="The same address again and again."}
The instructions of the loop, `i` and `s`: temporal.
:::

:::step{why="Every element is used once, but the next one stands beside it."}
`a[0]`, `a[1]`, `a[2]`, …: spatial.
:::

:::answer
Loop, `i` and `s`: **temporal**. The array: **spatial**. The instructions also stand in a row, so they have both.
:::
::::

**Spot it:** “principle of locality”, “which justifies the use of”, “why does a larger block help?”.

:::trick{#trick-again title="Again or beside?" depth="quick"}
Take one address and ask what happens next. **The same** once more: temporal. **A neighbour**: spatial. A jump to anywhere: neither.

- **Works when:** you look at one variable or one array at a time.
- **Fails when:** a step is larger than a block. Then neighbours do not help, although the pattern is regular.
- **Example:** walking through a linked list with scattered nodes has no spatial locality.
:::

::::example{#ex-walk view="row" level="easy" title="Row by row" adds="a number for spatial locality" depth="quick"}
A matrix is stored row after row. A block holds 4 numbers. The loop reads it row by row. Which share of the reads are hits?

:::step{why="The first number of each block is a miss and brings three neighbours."}
1 miss, then 3 hits.
:::

:::answer
$1 - \frac{1}{4} = $ **75%**. With blocks of 8 it would be 87.5%.
:::

:::machine{#fig-ex-walk spec="coa-08-ex-walk" depth="quick"}
:::
::::

::::example{#ex-column view="row" level="medium" title="The same matrix by columns" adds="the same numbers, another order" depth="quick"}
Now the loop goes down the columns. A row has 8 numbers, a block 4, and only the last block is kept. How many hits are there?

:::step{why="The next number stands 8 places further, so in another block."}
Every read is a miss.
:::

:::answer
**None.** The program reads the same 32 numbers and gets the same sum. Only the order of two loops decides whether memory is fast.
:::

:::machine{#fig-ex-column spec="coa-08-ex-column" depth="quick"}
:::
::::

::::example{#ex-choose view="row" level="gate" title="Which design helps whom?" adds="match the habit to the remedy" depth="quick"}
Program P runs a short loop over 10 numbers a million times. Program Q reads a file of a million numbers once, from front to back. Who gains from larger blocks, and who from a fast level that keeps things longer?

:::step{why="P comes back to the same addresses: temporal."}
Its few words only have to stay.
:::

:::step{why="Q never comes back, but always goes to the neighbour: spatial."}
Larger blocks bring more of what is needed next.
:::

:::answer
**Q** gains from larger blocks, **P** from keeping. For Q, even a huge fast level would not help without blocks.
:::
::::

:::pyq{id="cse-1995-a-6" view="row" title="What does locality justify?" tests="fig-locality,trick-again" depth="quick"}
:::
:::practice{id="nx-coa-08-05-q01" view="row" title="Two habits" depth="quick"}
:::

## Average time over the levels

**Picture it:** a thousand letters fall through a row of sieves. The first catches most of them, the next one most of the rest. What reaches the bottom has come a long way.

:::machine{#fig-falls spec="coa-08-falls" depth="quick"}
:::

**Rule:** first find out **how** the levels are asked.

One after another: a miss has already paid for the first level.

$$T = t_1 + (1 - h_1)\, t_2$$

All at once: a miss pays only for the level that has it.

$$T = h_1 t_1 + (1 - h_1)\, t_2$$

With three levels in turn, the second part grows in the same way:

$$T = t_1 + (1-h_1)\bigl(t_2 + (1-h_2)\, t_3\bigr)$$

::::example{#ex-two level="medium" title="Both ways for the same numbers" depth="quick"}
A cache takes 10 ns, main memory 100 ns, the hit ratio is 0.9. What is the average, asked in turn and asked at once?

:::step{why="In turn, all requests pay 10, and one in ten pays 100 more."}
$10 + 0.1 \times 100 = 20$ ns.
:::

:::step{why="At once, a miss pays only 100."}
$0.9 \times 10 + 0.1 \times 100 = 19$ ns.
:::

:::answer
**20 ns** in turn, **19 ns** at once. The difference is $0.1 \times 10$: what the misses pay for looking in the cache.
:::
::::

**Spot it:** “hit ratio”, “average access time”, “simultaneously” or “only after a miss”, “memory access time including the cache”.

:::trick{#trick-thousand title="Send a thousand requests" depth="quick"}
Write how many each level catches, and what each of them has cost. Add up, divide by 1000. Nothing can be forgotten this way.

- **Works when:** you know who is asked when.
- **Fails when:** a “miss penalty” is given. It already holds everything after the miss, so do not add the lower level again.
- **Example:** 950 × 2 + 50 × (2 + 80) = 6000, so 6 ns.
:::

::::example{#ex-once view="row" level="easy" title="Asked at the same time" adds="the other formula" depth="quick"}
Cache 20 ns, memory 120 ns, hit ratio 0.8. Both are asked at the same moment. What is the average?

:::step{why="80 of 100 take 20 ns, the other 20 take 120 ns."}
$80 \times 20 + 20 \times 120 = 4000$.
:::

:::answer
$4000 / 100 = $ **40 ns**. Asked in turn it would be $20 + 0.2 \times 120 = 44$ ns.
:::

:::machine{#fig-ex-once spec="coa-08-ex-once" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="medium" title="Three levels" adds="what is left goes on" depth="quick"}
L1: 1 ns, hits 90%. L2: 10 ns, hits 80% of what arrives. Memory: 100 ns. They are asked in turn. What is the average?

:::step{why="Work from the bottom up. This is what a miss in L1 costs."}
$10 + 0.2 \times 100 = 30$ ns.
:::

:::answer
$1 + 0.1 \times 30 = $ **4 ns**. Of 1000 requests, 900 end in L1, 80 in L2 and only 20 in memory.
:::

:::machine{#fig-ex-three spec="coa-08-ex-three" depth="quick"}
:::
::::

::::example{#ex-needed view="row" level="gate" title="Which hit ratio is enough?" adds="solve for h" depth="quick"}
A cache takes 10 ns, memory 100 ns, asked in turn. The average must not be above 15 ns. Which hit ratio does the cache need?

:::step{why="Put the numbers into the rule, and leave the miss ratio alone."}
$10 + (1-h) \times 100 \le 15$, so $1 - h \le 0.05$.
:::

:::answer
$h \ge $ **0.95**. From 0.9 to 0.95 the misses are halved. That is hard work for a cache.
:::

:::machine{#fig-ex-needed spec="coa-08-ex-needed" depth="quick"}
:::
::::

:::pyq{id="cse-1992-b-5-a" view="row" title="Reads and writes together" tests="fig-ex-once" depth="quick"}
:::
:::pyq{id="cse-1993-ii-b-11" view="row" title="Three levels with page transfers" tests="fig-falls,trick-thousand" depth="quick"}
:::
:::pyq{id="cse-1996-b-75" view="row" title="Smallest sizes under 100 ns" tests="fig-ex-three" depth="quick"}
:::
:::practice{id="nx-coa-08-05-q02" view="row" title="Average, asked in turn" depth="quick"}
:::
:::practice{id="nx-coa-08-05-q03" view="row" title="Asked at once" depth="quick"}
:::
:::practice{id="nx-coa-08-05-q04" view="row" title="Three levels in turn" depth="quick"}
:::
:::practice{id="nx-coa-08-05-q05" view="row" title="From the average to h" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-turn title="In turn or at once?" depth="quick"}
Look for “simultaneously”, “in parallel” or “after a miss”. If nothing is said, most questions about levels mean in turn. Write down which one you take.
:::

:::trap{#trap-local title="80% of what?" depth="quick"}
A hit ratio of L2 usually counts only the requests that **reach** L2. If it is a share of all requests, do not multiply it by the misses of L1 again.
:::

:::trap{#trap-writes title="Writes may cost more" depth="quick"}
When every write goes to memory at once, a write takes the time of memory, hit or not. Work out reads and writes apart, then mix them.
:::

:::summary{#summary}
- Going down the levels: larger, cheaper, slower.
- Temporal locality: the same again. Spatial locality: the neighbour.
- Keep what was used, and bring whole blocks.
- In turn: $t_1 + (1-h_1)\,t_2$. At once: $h_1 t_1 + (1-h_1)\,t_2$.
- More levels: work from the bottom up.
- When unsure, send 1000 requests and count.
:::
