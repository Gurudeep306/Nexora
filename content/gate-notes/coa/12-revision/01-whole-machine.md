---
id: whole-machine
subject: coa
chapter: revision
title: The whole machine in one picture
order: 1
prerequisites: [instruction-cycle]
pyq_topics: []
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The run is simulated, and a second program checks its clock."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapters 4 and 5, and Hamacher, Vranesic and Zaky, Computer Organization."
updated: "2026-12-28"
---

A shop adds 5 for delivery to a price of 30, and 35 appears on the screen. It took 8 milliseconds. For **13 of 8 million** nanoseconds the pipeline moved on.
Where did all the other time go?

You know every part by now: pipeline, cache, page table, disk, DMA, interrupt. Here they work **together**, on one board, for one small program.

Scope: **GATE 2027**, all of Computer Organisation and Architecture.

:::why{#why}
- **The problem:** You have learnt each part alone, in a chapter of its own. A real program never uses one part alone.
- **The obvious way:** Add up what every part costs.
- **Where it hurts:** The parts wait for each other. While the disk turns, the pipeline is empty; while the pipeline is full, the bus may be idle.
- **The idea:** Follow **one instruction** and always ask the same question: who is waiting now, and for whom?
:::

:::terms{#terms}
- **Pipeline:** Five stages that work on five instructions at once.
- **TLB:** Remembers in which frame the last pages lie.
- **Page table:** Knows the frame of every page, but lies in memory.
- **Cache:** Keeps copies of the blocks used last.
- **Page fault:** The page is not in memory. The operating system has to bring it from the disk.
- **DMA:** Moves the page while the processor does something else.
- **Interrupt:** The controller calls when the page is there.
:::

## Four instructions, from the first to the last

The program takes a price, adds 5, stores the sum and shows it. Nothing has run before, so everything is missing once.

:::machine{#fig-whole spec="coa-12-whole" depth="quick"}
:::

Three things are worth a second look:

- **The first instruction** needed 201 ns, the ones behind it 1 ns each. One block brought them all.
- **The LOAD ran twice.** After a page fault an instruction starts again from its fetch.
- **The interrupt came last.** For 8 ms the processor worked for somebody else.

:::world{#world}
- **Opening an app for the second time:** It is much quicker. Its pages are still in memory, and no disk is asked.
- **A solid-state disk:** It has no arm that has to move. The 8 ms become less than 0.1 ms, and that is why an old laptop feels new with one.
- **Your system monitor:** It counts page faults for each program. Most are cured without the disk, for the page was in memory for someone else.
- **When it is not this simple:** Real processors look into the page table through the cache, have two or three caches, and let later instructions overtake a waiting one.
:::

## What can go wrong with one address?

**Picture it:** you want a book. First you look at your own note, “shelf 5”. Without a note you walk to the catalogue. Then you look on your desk, and only if the book is not there do you walk to the shelf.

Two questions, two possible walks. Set the answers yourself:

:::machine{#fig-access spec="coa-12-access" depth="quick"}
:::

**Rule:** each miss is one trip to memory. A page fault adds the disk, and the table is read **once more**.

$$t = 1 + 100 \times (\text{TLB miss} + \text{cache miss}) \ \text{ns}$$

This holds for a page that is in memory, when the table itself is not kept in the cache.

::::example{#ex-walk level="medium" title="Known place, or known word?" depth="quick"}
Program A misses in the TLB and hits in the cache. Program B hits in the TLB and misses in the cache. A trip to memory takes 100 ns, the rest 1 ns. Who is faster?

:::step{why="A walks to the page table, and then finds the word in the cache."}
$1 + 100 = 101$ ns.
:::

:::step{why="B knows the frame, and fetches the block."}
$1 + 100 = 101$ ns.
:::

:::answer
**Both take 101 ns.** Each has missed once, and each miss is one trip.
:::
::::

**Spot it:** “TLB hit ratio”, “page table in main memory”, “which combination is possible”.

:::trick{#trick-trips title="Count the trips first" depth="quick"}
Do not write a long formula. Count the trips to memory of each case, then multiply once.

- **Works when:** table and data both come from the same memory.
- **Fails when:** the table has several levels. Then a TLB miss is one trip for **each** level.
- **Example:** two levels, TLB miss, cache miss: $2 + 1 = 3$ trips.
:::

::::example{#ex-hit view="row" level="easy" title="TLB hit, cache miss" adds="one trip is left" depth="quick"}
The TLB knows page 3, the block is not in the cache. How often is memory read, and how long does it take?

:::step{why="The frame is known, so the table is not asked."}
One trip, for the block.
:::

:::answer
**Once, 101 ns.**
:::

:::machine{#fig-ex-hit spec="coa-12-ex-hit" depth="quick"}
:::
::::

::::example{#ex-never view="row" level="medium" title="Which cases can never happen?" adds="on the disk means in neither" depth="quick"}
TLB hit or miss, page in memory or not, cache hit or miss: 8 combinations. How many are possible?

:::step{why="With the page in memory, TLB and cache may each say yes or no."}
4 are possible.
:::

:::step{why="A page that is not in memory has no entry in the TLB and no block in the cache. Both were cleared when it left."}
1 is possible: miss, miss.
:::

:::answer
**5 of 8.**
:::

:::machine{#fig-ex-never spec="coa-12-ex-never" depth="quick"}
:::
::::

::::example{#ex-average view="row" level="gate" title="How rare must a page fault be?" adds="averages over all three" depth="quick"}
2% of all accesses miss in the TLB, 5% miss in the cache. A page fault costs 8 ms more. For which share of page faults does the average access become **twice** as slow as without any?

:::step{why="Without page faults: count the trips on average."}
$1 + 100 \times (0.02 + 0.05) = 8$ ns.
:::

:::step{why="Twice as slow means 8 ns more, and all of it comes from page faults."}
$p \times 8{,}000{,}000 = 8$
:::

:::answer
**$p = 10^{-6}$**, one access in a million.
:::
::::

:::practice{id="nx-coa-12-01-q01" view="row" title="Trips to memory" depth="quick"}
:::
:::practice{id="nx-coa-12-01-q02" view="row" title="What can be true together?" depth="quick"}
:::

## What does one instruction cost?

**Picture it:** a baker needs one minute for a loaf, but the flour is delivered late again and again. A faster oven does not help. The minutes of waiting stay the same.

Every bar is a reason to wait. Make one thing better, and guess first which change wins most:

:::machine{#fig-cost spec="coa-12-cost" depth="quick"}
:::

**Rule:** start with 1, and add for every reason **how often** times **how many cycles**.

$$\text{CPI} = 1 + \sum \text{share of instructions} \times \text{cycles lost}$$

Every instruction is fetched, so instruction misses count for **all** of them. Data misses count only for loads and stores.

::::example{#ex-cpi level="medium" title="All reasons in one sum" depth="quick"}
1 GHz, a trip to memory takes 100 ns. 20% are branches, 25% of them go wrong and lose 2 cycles. 12% of the instructions wait one cycle for a load. 30% touch data. 1% of the fetches and 2% of the data accesses miss. What is the CPI?

:::step{why="Branches and loads, straight from the text."}
$0.2 \times 0.25 \times 2 = 0.1$, and $0.12 \times 1 = 0.12$.
:::

:::step{why="At 1 GHz a cycle takes 1 ns, so a trip is 100 cycles."}
$0.01 \times 100 = 1$, and $0.3 \times 0.02 \times 100 = 0.6$.
:::

:::answer
$1 + 0.1 + 0.12 + 1 + 0.6 = $ **2.82**. More than half of it is waiting for memory.
:::
::::

**Spot it:** “average CPI including memory stalls”, “base CPI”, “the clock rate is doubled”.

:::trick{#trick-clock title="Memory keeps its nanoseconds" depth="quick"}
When only the clock changes, write everything in ns. The work shrinks, the trips to memory stay.

- **Works when:** the miss penalty is given in ns.
- **Fails when:** the question gives it in **cycles** and says it stays so. Then the trips shrink with the clock.
- **Example:** 1 ns of work and 2.6 ns of waiting: with twice the clock $0.5 + 2.6 = 3.1$ ns.
:::

::::example{#ex-misses view="row" level="easy" title="Only the misses" adds="fetches count for everybody" depth="quick"}
CPI is 1 without misses. 30% of the instructions touch data, 2% of **all** accesses miss, a miss costs 100 cycles. What is the CPI?

:::step{why="Each instruction makes one fetch, and 0.3 data accesses."}
1.3 accesses for each instruction.
:::

:::answer
$1 + 1.3 \times 0.02 \times 100 = $ **3.6**.
:::

:::machine{#fig-ex-misses spec="coa-12-ex-misses" depth="quick"}
:::
::::

::::example{#ex-clock view="row" level="medium" title="Twice the clock" adds="the trip costs more cycles" depth="quick"}
The machine of the last example ran at 1 GHz. Now it runs at 2 GHz, with the same memory. How many times as fast is it?

:::step{why="A trip takes 100 ns as before. A cycle is now half as long."}
200 cycles: $1 + 1.3 \times 0.02 \times 200 = 6.2$.
:::

:::step{why="Compare times, not CPI."}
$3.6 \times 1$ ns against $6.2 \times 0.5 = 3.1$ ns.
:::

:::answer
**1.16 times**, not twice.
:::

:::machine{#fig-ex-clock spec="coa-12-ex-clock" depth="quick"}
:::
::::

::::example{#ex-goal view="row" level="gate" title="How good must the cache be?" adds="the sum read backwards" depth="quick"}
CPI is 1 without misses, 25% of the instructions touch data, a miss costs 80 cycles. Which miss rate may the cache have so that the CPI stays at 1.5?

:::step{why="Half a cycle may be lost on average."}
$1.25 \times m \times 80 = 0.5$
:::

:::answer
$m = 0.5 / 100 = $ **0.5%**.
:::
::::

:::practice{id="nx-coa-12-01-q03" view="row" title="CPI with misses" depth="quick"}
:::
:::practice{id="nx-coa-12-01-q04" view="row" title="A faster clock" depth="quick"}
:::

## Which part is asked?

**Picture it:** a doctor does not begin with the whole body. One word, “it hurts when I swallow”, and the lamp goes to the throat.

A question names its part as well. Read the words, point to the part, then press next:

:::machine{#fig-signs spec="coa-12-signs" depth="quick"}
:::

**Rule:** name the part before you calculate. Then only the rules of **one** chapter are left.

::::example{#ex-part level="medium" title="Bits of what?" depth="quick"}
“Memory is word addressable, a word has 4 bytes. A block has 16 words, and there are 64 sets.” Which part is it, and what comes first?

:::step{why="Block and set are words of the cache."}
The cache, chapter 9.
:::

:::step{why="Cut the address from the right, in the unit of an address. Here that is a word."}
16 words need 4 bits, 64 sets need 6.
:::

:::answer
**The cache.** The 4 bytes in a word are not needed at all: no address points to a byte.
:::
::::

**Spot it:** the unit gives it away. ms is the disk, ns is memory, bits are an address or an instruction, cycles are the pipeline or the bus.

:::trick{#trick-unit title="Underline the unit of the answer" depth="quick"}
Underline what is asked, with its unit, before you read the numbers.

- **Works when:** the question is about one part.
- **Fails when:** “cycles” may mean the pipeline, a data path or a stolen bus. Then look at the nouns.
- **Example:** “in microseconds”, with sectors and turns: the time of a disk transfer.
:::

::::example{#ex-built view="row" level="easy" title="Chips, or cache?" adds="the verb decides" depth="quick"}
“A 64 KB memory is built from 16 KB chips. How many address lines choose the chip?” Which part, and what is the answer?

:::step{why="Built from chips: main memory."}
$64/16 = 4$ chips.
:::

:::answer
**Main memory; 2 lines**, for $2^2 = 4$.
:::

:::machine{#fig-ex-built spec="coa-12-ex-signs" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="medium" title="Two parts in one question" adds="go the way of the address" depth="quick"}
Virtual addresses have 32 bits, pages 4 KB. The cache is asked with the real address of 28 bits, and has 16 KB, direct mapped, blocks of 64 bytes. How many bits have the page number and the tag?

:::step{why="First the TLB: a page of 4 KB needs 12 bits inside."}
$32 - 12 = 20$ bits of page number.
:::

:::step{why="Then the cache: 16 KB need 14 bits for index and offset."}
$28 - 14 = 14$ bits of tag.
:::

:::answer
**20 and 14.** The first is cut from the virtual address, the second from the real one.
:::

:::machine{#fig-ex-both spec="coa-12-ex-signs2" depth="quick"}
:::
::::

::::example{#ex-spare view="row" level="gate" title="The number nobody needs" adds="name the part, then drop the rest" depth="quick"}
“A 2 GHz processor reads a file from a disk with 6000 turns a minute and 100 sectors of 512 bytes in a track. How long does one sector take to pass under the head, in µs?”

:::step{why="Sectors and turns: the disk. The clock of the processor does not matter."}
One turn: $60/6000 = 0.01$ s, which is 10,000 µs.
:::

:::step{why="A track has 100 sectors, whatever their size."}
$10{,}000/100$
:::

:::answer
**100 µs.** The 2 GHz and the 512 bytes are not needed.
:::
::::

:::practice{id="nx-coa-12-01-q05" view="row" title="Name the part" depth="quick"}
:::
:::practice{id="nx-coa-12-01-q06" view="row" title="Two cuts of an address" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-again title="The table is read twice" depth="quick"}
After a page fault the instruction runs **again**. The TLB still does not know the page, so the table is read a second time.
:::

:::trap{#trap-fetch title="Forgotten fetches" depth="quick"}
“30% of the instructions touch data” means **1.3** accesses for each instruction, not 0.3. The fetch is an access too.
:::

:::summary{#summary}
- Always ask: **who waits now, and for whom?**
- TLB miss and cache miss: one trip to memory each.
- Page fault: the disk, an interrupt, and the instruction once more.
- A page on the disk is in neither TLB nor cache.
- CPI is 1 plus every reason to wait: how often times how long.
- A faster clock does not make memory faster.
- Name the part first; the unit of the answer often gives it away.
:::

Next: [Every formula, with its picture](lesson:formula-sheet).
