---
id: why-a-cache
subject: coa
chapter: cache
title: Why a cache works
order: 1
prerequisites: [instruction-cycle]
pyq_topics: [coa/cache]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every hit and miss is computed by a small cache simulator, and checked by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 5, and U. Drepper, What Every Programmer Should Know About Memory (2007)."
updated: "2026-12-28"
---

An addition takes a processor less than a nanosecond. A number from main memory takes about a **hundred** times as long. If every number came from there, a fast processor would stand still almost all the time.

It does not. Most of what a program asks for next is waiting in a small memory right beside it. How can that memory know what you will need?

Scope: **GATE 2027**. The eight lessons after this one build on it.

:::why{#why}
- **The problem:** The processor is fast, and memory is slow. Every load and every fetch has to wait.
- **The obvious way:** Build all of memory from the fast kind.
- **Where it hurts:** Fast memory needs more transistors for every bit, more power and more room. And a large memory is slow just because it is large: the wires get long.
- **The idea:** Keep a **small** fast memory in front of the large one, with a copy of what is in use right now. Programs return to the same few places again and again, so a small copy is enough.
:::

:::terms{#terms}
- **Cache:** The small fast memory between the processor and main memory.
- **Block:** A piece of memory with neighbours in it, for example 64 bytes. It always moves as a whole.
- **Line:** The place in the cache where one block can stand.
- **Hit:** The word we ask for is in the cache.
- **Miss:** It is not, so its block is fetched from memory.
- **Hit rate:** Hits divided by all accesses. The miss rate is the rest.
- **Miss penalty:** The extra time that a miss costs.
:::

## Books on a desk

You study at home. The library is across the road, and your desk has room for three books. You carry a book over once, and then it stays beside you.

:::machine{#fig-desk spec="coa-09-desk" depth="quick"}
:::

- The desk is tiny next to the library. Still, half of the wishes were already on it.
- You did not guess the future. You kept **what you had just used**.
- When the desk was full, one book had to go back. Which one? A later lesson is about that.

## The same in the machine

The desk is the **cache**, the library is **main memory**, and a book is a **block**. One thing is new: a block holds several words that stand side by side. Ask for one of them, and the neighbours come along.

:::machine{#fig-neighbours spec="coa-09-neighbours" depth="quick"}
:::

Two habits of programs make this work:

| Habit | What it means | Where it comes from |
|---|---|---|
| **Temporal locality** (time) | What was used now is used again soon | Loops, counters, sums |
| **Spatial locality** (space) | What stands next to it is used soon | Arrays, instructions in a row |

- **Keeping** a block after its first use serves the first habit.
- **Fetching neighbours** serves the second one.

:::world{#world}
- **Your laptop:** Its first cache holds a few dozen kilobytes for each core. Main memory holds some hundred thousand times more.
- **A web browser:** It keeps pictures of pages you have seen on your own disk. That is temporal locality, made by software.
- **A video player:** It loads the next seconds before you see them. That is spatial locality.
- **When it does not work:** A program that jumps to random places in a huge table finds nearly nothing in the cache. Then every step waits for memory.
:::

## Hit or miss?

**Picture it:** a shop hands out eggs only in boxes of four. For egg 9 you get the box with eggs 8 to 11. Now eggs 8, 10 and 11 are free, but egg 12 needs a new trip.

Say for yourself what happens, one access after the other. Then check.

:::machine{#fig-guess spec="coa-09-guess" depth="quick"}
:::

**Rule:** turn each address into the number of its block, and look only at blocks from then on.

$$\text{block} = \left\lfloor \frac{\text{address}}{\text{size of a block}} \right\rfloor$$

- The block is in the cache: a hit. It is not: a miss, and the **whole** block is fetched.
- Address and size of a block must be in the same unit, both in words or both in bytes.

::::example{#ex-blocks level="easy" title="Words 8, 9, 20, 10, 12" depth="quick"}
A block holds 4 words, the cache is empty and large enough. How many of the reads 8, 9, 20, 10, 12 miss?

:::step{why="Divide by 4 and forget the remainder: only the block counts."}
Blocks 2, 2, 5, 2, 3.
:::

:::step{why="A block misses when it comes up for the first time."}
New are 2, 5 and 3.
:::

:::answer
**3 misses**, 2 hits. Check: 3 different blocks were used, and nothing had to leave.
:::
::::

**Spot it:** “Which locality does … use?”, “why does a block hold more than one word?”, or a list of addresses with the size of a block.

:::trick{#trick-locality title="Same word or its neighbour?" depth="quick"}
Ask what is used the second time. The **same** address: temporal. One **beside** it: spatial. A block of several words can only help with neighbours.

- **Works when:** the question names a habit of a program or a feature of a cache.
- **Fails when:** both happen. A loop that runs over an array ten times shows both.
- **Example:** the counter `i` of a loop: temporal. `a[i]`, then `a[i+1]`: spatial.
:::

::::example{#ex-same view="row" level="easy" title="One word, five times" adds="temporal locality alone" depth="quick"}
A loop reads word 6 five times. How many misses?

:::step{why="The first read brings block 1, with the words 4 to 7."}
1 miss.
:::

:::answer
**1 miss and 4 hits.** The neighbours came along, but nobody asked for them. Blocks of one word would do just as well here.
:::

:::machine{#fig-ex-same spec="coa-09-ex-same" depth="quick"}
:::
::::

::::example{#ex-stride view="row" level="medium" title="Every fourth word" adds="a step as long as a block kills spatial locality" depth="quick"}
A block holds 4 words. A program reads the words 0, 4, 8, 12, 16, 20. What is the hit rate? And for 0, 2, 4, 6, 8, 10?

:::step{why="Divide by 4."}
Blocks 0, 1, 2, 3, 4, 5: all new.
:::

:::step{why="With steps of 2, two reads share a block."}
Blocks 0, 0, 1, 1, 2, 2: every second read hits.
:::

:::answer
**0%** with steps of 4, and **50%** with steps of 2.
:::

:::machine{#fig-ex-stride spec="coa-09-ex-stride" depth="quick"}
:::
::::

::::example{#ex-two-runs view="row" level="gate" title="Two tables in turn" adds="two blocks can be in use at once" depth="quick"}
A program reads the words 0, 32, 1, 33, 2, 34, 3, 35, 4, 36. A block holds 4 words, and the cache has room for 4 blocks. How many misses?

:::step{why="Write the blocks."}
0, 8, 0, 8, 0, 8, 0, 8, 1, 9.
:::

:::step{why="Both tables have their block in the cache at the same time."}
New are only 0, 8, 1 and 9.
:::

:::answer
**4 misses**, 6 hits. Jumping between two tables does no harm, as long as there is room for a block of each.
:::

:::machine{#fig-ex-two-runs spec="coa-09-ex-two-runs" depth="quick"}
:::
::::

:::pyq{id="cse-2001-a-7" view="row" title="Why more than one word in a block?" tests="fig-neighbours,trick-locality" depth="quick"}
:::
:::practice{id="nx-coa-09-01-q01" view="row" title="Bytes, blocks and misses" depth="quick"}
:::
:::practice{id="nx-coa-09-01-q02" view="row" title="Which locality is it?" depth="quick"}
:::
:::practice{id="nx-coa-09-01-q03" view="row" title="Three tables, one step at a time" depth="quick"}
:::

## How large should a block be?

If neighbours are useful, why not fetch a thousand of them? Because the cache stays as large as it is.

**Picture it:** your bag has room for 12 kg. With packs of 1 kg you carry twelve different things. With packs of 6 kg only two, and you carry a lot that nobody asked for.

:::machine{#fig-blocks spec="coa-09-blocks" depth="quick"}
:::

**Rule:** let the block grow, and keep the size of the cache:

| What | Larger blocks | Why |
|---|---|---|
| Misses in a run of neighbours | **fall** | one trip serves more words |
| Number of lines | **falls** | size of the cache ÷ size of a block |
| Misses because others needed the place | **rise** | fewer lines to share |
| Miss penalty | **rises** | more bytes per trip |

So the miss rate first falls and then rises. The best size lies in the middle. 64 bytes are common today.

::::example{#ex-penalty level="medium" title="Time for all the misses" depth="quick"}
A program reads 64 words in a row. A trip takes 40 ns, plus 5 ns for each word. Compare blocks of 4 and of 8 words.

:::step{why="Misses are words divided by words in a block."}
$64/4 = 16$ and $64/8 = 8$.
:::

:::step{why="Each miss pays the start once and then every word."}
$16 \times (40 + 20) = 960$ ns, and $8 \times (40 + 40) = 640$ ns.
:::

:::answer
Blocks of 8 are faster here, **640 ns** against 960 ns. The penalty rose from 60 to 80 ns, but half of the misses are gone.
:::
::::

**Spot it:** statements that begin with “a smaller block size implies …” or “a larger block size …”.

:::trick{#trick-block-size title="Follow one trip" depth="quick"}
Imagine one single miss. A smaller block means fewer bytes to carry, so the **penalty** is smaller. That is the one effect that holds for every program.

- **Works when:** the size of the cache stays, and one statement is about the penalty.
- **Fails when:** the statement is about the miss **rate**. It can go either way, because the program decides.
- **Example:** 4 instead of 8 words above: 60 ns instead of 80 ns.
:::

::::example{#ex-walk view="row" level="easy" title="Sixteen words, two block sizes" adds="twice the block, half the misses" depth="quick"}
A program reads 16 words in a row. What is the miss rate with 4 and with 8 words in a block?

:::step{why="One miss opens each block."}
$16/4 = 4$ misses, $16/8 = 2$ misses.
:::

:::answer
**25%** and **12.5%**. For a single pass the miss rate is 1 ÷ words in a block.
:::

:::machine{#fig-ex-walk spec="coa-09-ex-walk" depth="quick"}
:::
::::

::::example{#ex-big-blocks view="row" level="medium" title="Too few lines left" adds="large blocks can turn every access into a miss" depth="quick"}
A cache of 32 words uses blocks of 16. A program reads three tables in turn: 0, 40, 80, 1, 41, 81, 2, 42. The block unused for longest leaves. How many misses?

:::step{why="Lines are size divided by block."}
$32/16 = 2$ lines.
:::

:::step{why="Blocks 0, 2 and 5 take turns, three blocks for two lines."}
Each one has just been thrown out when its turn comes.
:::

:::answer
**8 misses in 8 reads.** Blocks of 8 words would leave 4 lines, and only the first three reads would miss.
:::

:::machine{#fig-ex-big-blocks spec="coa-09-ex-big-blocks" depth="quick"}
:::
::::

::::example{#ex-tag-words view="row" level="gate" title="Does a smaller block shorten the tag?" adds="the tag depends on the cache, not on the block" depth="quick"}
Each line also stores a **tag**, the name of its block. In a cache of 1024 bytes with one place per block, the block becomes 16 instead of 32 bytes. What happens to all tags together?

:::step{why="The tag says which 1024-byte piece of memory a block comes from. That does not depend on the block."}
One tag stays as long as it was.
:::

:::step{why="There are more lines now."}
64 lines instead of 32, so twice as many tags.
:::

:::answer
One tag stays the same, and **all tags together double**. The next lesson shows why.
:::
::::

:::pyq{id="cse-2014-2-cs-43" view="row" title="What does a smaller block bring?" tests="fig-blocks,trick-block-size,ex-tag-words" depth="quick"}
:::
:::practice{id="nx-coa-09-01-q04" view="row" title="True for every program?" depth="quick"}
:::
:::practice{id="nx-coa-09-01-q05" view="row" title="The best of three block sizes" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-both title="Several words in a block: spatial only" depth="quick"}
A cache uses both habits. The question is often about one **feature**. More words in a block serve the neighbours, so the answer is spatial. Keeping a block after its use is the temporal part.
:::

:::trap{#trap-units title="Bytes or words?" depth="quick"}
If addresses count bytes and a block has 4 words of 4 bytes, divide by 16, not by 4.
:::

:::summary{#summary}
- A cache is a small copy of what is in use, close to the processor.
- It works because programs come back (temporal) and move to neighbours (spatial).
- Memory moves in blocks. A block stands in a line.
- Hit or miss: turn the address into its block, then ask whether the block is there.
- Larger blocks: fewer misses in a run, fewer lines, a larger penalty.
- The miss rate falls and then rises with the size of a block.
:::
