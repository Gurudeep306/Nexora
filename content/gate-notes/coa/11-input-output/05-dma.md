---
id: dma
subject: coa
chapter: input-output
title: The transfer without the processor
order: 5
prerequisites: [cost-of-io]
pyq_topics: [coa/io]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 4, and Mano, Computer System Architecture, chapter 11."
  - "Examples from practice: the Intel 8237A DMA controller data sheet, the NVM Express base specification."
updated: "2026-12-28"
---

You open a film. Gigabytes run from the disk into memory. Yet you can still type, scroll and listen to music.
If the processor carried every byte itself, it would have no hand free for anything else. So who carries them?

This is the last way to move data, and the strongest: a second, small worker beside the processor.

Scope: **GATE 2027**, “I/O interface (DMA mode)”.

:::why{#why}
- **The problem:** A block of 4 KB is 4096 bytes. In a loop each byte costs a load, a store and some counting.
- **The obvious way:** An interrupt for each byte. That is even worse, as the last lesson showed.
- **Where it hurts:** The processor is used as a carrier. The work is so simple that it needs no processor: next address, next word, count down.
- **The idea:** Build exactly this in hardware: **an address that counts up and a count that runs down**. The processor only writes the order and hears “done”.
:::

:::terms{#terms}
- **DMA (direct memory access):** A device and memory exchange words without the processor.
- **DMA controller:** The hardware that does it. It has an address register, a count register and a direction.
- **Bus master:** Whoever puts addresses on the bus at the moment. There is only one at a time.
- **Burst mode (block transfer):** The controller keeps the bus until the block is done.
- **Cycle stealing:** It takes the bus for one word and gives it back.
- **Transparent mode:** It takes the bus only when the processor does not need it.
:::

## First at a loading ramp

:::machine{#fig-story spec="coa-11-story5" depth="quick"}
:::

The boss did three things: **write the slip**, **wait now and then in the door**, **hear “finished”**. That is all a processor has to do with a DMA transfer.

:::world{#world}
- **The first PC (1981):** Its DMA chip, the Intel 8237A, had count registers of 16 bits. So one order moved at most 64 KB.
- **SSDs today:** The processor writes orders into a queue in memory. The SSD fetches them, and moves the data into memory by itself.
- **Graphics cards:** Textures are copied to the card by DMA, while the game goes on.
- **When it is not this simple:** The cache may still hold an old copy of what DMA has changed in memory. Hardware or system has to clear it away.
:::

## Which way for which device?

**Picture it:** for one letter you walk to the post box yourself. For the furniture of a whole house you order a truck. Ordering takes ten minutes, but the letter alone would never be worth it.

Four words are to be moved. Choose the mode, and watch how the bus changes hands:

:::machine{#fig-bus spec="coa-11-bus" depth="quick"}
:::

**Rule:** much data asks for DMA, rare events ask for interrupts.

| Way | Who moves the word? | The processor meanwhile | Good for |
|---|---|---|---|
| Programmed | processor | waits in a loop | very simple, or very fast devices |
| Interrupt | processor, in the handler | works, and is called for each item | keyboard, mouse |
| DMA, burst | controller | works from its cache only | disk, highest throughput |
| DMA, cycle stealing | controller | is slowed down a little | steady streams |
| DMA, transparent | controller | loses nothing | when time does not matter |

::::example{#ex-choose level="easy" title="Choose the way" depth="quick"}
A sound card needs 4 bytes every 23 µs, for hours. A mouse moves now and then. A backup copies 2 GB. Which way for each?

:::step{why="How much, and how often?"}
Sound: a steady stream. Mouse: few, rare events. Backup: one huge block.
:::

:::answer
**Cycle stealing, interrupt, burst.** All three use an interrupt at the end, to say “ready”.
:::
::::

**Spot it:** “bulk data”, “highest throughput”, “best utilisation”, “bus master”.

:::trick{#trick-throughput title="Throughput or free processor?" depth="quick"}
Asked for the most **data**: burst. Asked for the least **disturbance**: transparent. Cycle stealing stands between them.

- **Works when:** the modes of DMA are compared with each other.
- **Fails when:** single letters are moved. Then writing the order costs more than the letter, and an interrupt wins.
- **Example:** “highest bandwidth” means block transfer, with vectored interrupts.
:::

::::example{#ex-registers view="row" level="easy" title="What is on the slip?" adds="the three registers of the controller" depth="quick"}
3 words are to go from a device to memory, from address 4000 on. What does the processor write into the controller, and what do the registers hold at the end?

:::step{why="Where, how many, which way."}
Address 4000, count 3, direction “into memory”.
:::

:::answer
At the end **address 4003, count 0**. The zero causes the interrupt.
:::

:::machine{#fig-ex-registers spec="coa-11-ex-registers" depth="quick"}
:::
::::

::::example{#ex-modes view="row" level="medium" title="One word at a time" adds="the loss is spread over time" depth="quick"}
Look at the figure in cycle stealing mode and then in burst mode. How many cycles does the processor lose in each? What is the difference then?

:::step{why="Every word needs the bus once, in any mode."}
Four words, and in one of the four cycles the processor did not need the bus anyway.
:::

:::answer
**3 cycles in both.** In burst mode they come in one piece, and the processor stands still. When stolen, they are spread out.
:::

:::machine{#fig-ex-modes spec="coa-11-ex-steal-mode" depth="quick"}
:::
::::

::::example{#ex-false view="row" level="gate" title="Which are false?" adds="test statements against the bus" depth="quick"}
(i) During DMA the processor and the controller are both bus masters. (ii) During a burst the processor may go on with what is in its cache. (iii) With DMA no interrupt is needed at all.

:::step{why="Two on one bus would mix up their addresses."}
(i) is false. (ii) is true, because the cache does not need the bus.
:::

:::step{why="Somebody has to tell the processor that the block is there."}
(iii) is false.
:::

:::answer
**(i) and (iii).**
:::
::::

:::pyq{id="cse-2022-cs-7" view="row" title="Bulk data from the disk" tests="trick-throughput" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-5" view="row" title="Which statement is false?" tests="fig-bus" depth="quick"}
:::
:::pyq{id="it-2006-cs-8" view="row" title="The highest I/O bandwidth" tests="fig-bus,trick-throughput" depth="quick"}
:::
:::pyq{id="cse-1997-a-14" view="row" title="Match the pairs" tests="trick-throughput" depth="quick"}
:::
:::practice{id="nx-coa-11-05-q01" view="row" title="True of DMA" depth="quick"}
:::
:::practice{id="nx-coa-11-05-q02" view="row" title="Right order of a transfer" depth="quick"}
:::

## Share of processor time

**Picture it:** a pizza order. Calling takes one minute, paying at the door one minute. In between you have an hour for yourself. The hour is decided by the kitchen, not by you.

:::machine{#fig-dma-share spec="coa-11-dma-share" depth="quick"}
:::

**Rule 1, start and end:** the processor pays twice for each block, and the device needs the time in between.

$$\text{share} = \frac{(\text{cycles at start} + \text{cycles at end}) / f}{\text{block} / \text{rate of the device}}$$

**Rule 2, stolen cycles:** each stolen cycle carries a fixed number of bytes.

$$\text{rate} = f \times \text{stolen share} \times \text{bytes in a cycle}$$

:::machine{#fig-steal spec="coa-11-steal" depth="quick"}
:::

::::example{#ex-dma level="medium" title="A disk that never stops" depth="quick"}
A 200 MHz processor needs 700 cycles to start a transfer and 300 at its end. The disk gives 10 MB a second (1 M = $10^6$), in blocks of 5 KB (1 K = 1000). It is always busy. Which share of the processor is used?

:::step{why="What the processor pays for one block."}
$1000 / 200$ MHz $= 5$ µs.
:::

:::step{why="How long the disk takes for it."}
$5000 / 10^7$ s $= 500$ µs.
:::

:::answer
$5/500 = $ **1%**.
:::
::::

**Spot it:** “initiate and complete”, “actively transferring 100% of the time”, “x% of the processor cycles are used for DMA”, “blocked”.

:::trick{#trick-block title="One block against one block" depth="quick"}
Above the line: cycles for a block, as a time. Below: block divided by the rate. No need to count blocks in a second.

- **Works when:** the device is always busy.
- **Fails when:** the processor waits for the block, or stolen cycles are counted too. Then they come on top.
- **Example:** 1000 cycles at 100 MHz are 10 µs, a block takes 1 ms: 1%.
:::

::::example{#ex-steal view="row" level="easy" title="From cycles to bits" adds="bytes in one stolen cycle" depth="quick"}
A processor has 8 MHz, 0.5% of its cycles are stolen, and each carries 4 bytes. How many bits a second?

:::step{why="Stolen cycles in a second."}
$8 \times 10^6 \times 0.005 = 40\,000$.
:::

:::answer
$40\,000 \times 4 \times 8 = $ **1,280,000 bits a second**.
:::

:::machine{#fig-ex-steal spec="coa-11-ex-steal" depth="quick"}
:::
::::

::::example{#ex-blocked view="row" level="medium" title="How long is it blocked?" adds="the memory cycle against the time of a word" depth="quick"}
A disk gives 20 MB a second (1 M = $10^6$) and hands over words of 4 bytes. A memory cycle takes 50 ns. For which share of the time is the processor blocked at most?

:::step{why="How often does a word come?"}
$4 / (20 \times 10^6)$ s $= 200$ ns.
:::

:::answer
$50/200 = $ **25%**. “At most”, because it does not always want the memory just then.
:::

:::machine{#fig-ex-blocked spec="coa-11-ex-blocked" depth="quick"}
:::
::::

::::example{#ex-blocksize view="row" level="gate" title="How large must a block be?" adds="from the share back to the block" depth="quick"}
Start and end together cost 2000 cycles at 500 MHz. The disk gives 8 MB a second (1 M = $10^6$) and is always busy. The processor may lose at most 0.1%. How large must a block be at least?

:::step{why="Price of one block."}
$2000/500$ MHz $= 4$ µs.
:::

:::step{why="This may be 0.1% of the time of the block."}
The block must take at least $4 / 0.001 = 4000$ µs.
:::

:::answer
$8 \times 10^6 \times 0.004 = $ **32,000 bytes**. Larger blocks make DMA cheaper.
:::
::::

:::pyq{id="cse-2024-2-cs-1" view="row" title="8 bytes in a stolen cycle" tests="fig-steal" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-20" view="row" title="One character in a stolen cycle" tests="fig-steal" depth="quick"}
:::
:::pyq{id="cse-2004-cs-68" view="row" title="A disk that transfers constantly" tests="fig-dma-share,trick-block" depth="quick"}
:::
:::pyq{id="cse-1996-b-74" view="row" title="Fraction used by the disk" tests="fig-dma-share,trick-block" depth="quick"}
:::
:::pyq{id="cse-2005-cs-70" view="row" title="Blocked by a disk" tests="fig-ex-blocked" depth="quick"}
:::
:::practice{id="nx-coa-11-05-q03" view="row" title="Share for start and end" depth="quick"}
:::
:::practice{id="nx-coa-11-05-q04" view="row" title="Rate from stolen cycles" depth="quick"}
:::

## How many transfers?

**Picture it:** the helper's counter shows only two digits. More than 99 boxes do not fit on one slip. For 250 boxes the boss has to write three.

:::machine{#fig-count spec="coa-11-count" depth="quick"}
:::

**Rule:** with $b$ bits the largest count is $2^b - 1$, not $2^b$.

$$\text{times} = \left\lceil \frac{\text{units to move}}{2^b - 1} \right\rceil$$

The unit is what one count stands for: a byte, or a word.

::::example{#ex-times level="medium" title="An 8-bit counter" depth="quick"}
A controller has a count register of 8 bits and counts bytes. How often must it be started for 1000 bytes?

:::step{why="Eight ones are the largest number."}
$2^8 - 1 = 255$.
:::

:::step{why="Round up: the rest needs a start too."}
$1000/255 = 3.9$.
:::

:::answer
**4 times.** Three full pieces make 765, and 235 are left.
:::
::::

**Spot it:** “data count register of … bits”, “minimum number of times”, “get control of the bus”.

:::trick{#trick-ceil title="All ones, then round up" depth="quick"}
Divide by $2^b$ in your head. If the result is far from a whole number, round it up.

- **Works when:** the quotient is not close to a whole number.
- **Fails when:** the file is an exact multiple of $2^b$. Then the missing unit of each start costs one start more.
- **Example:** 128 KB with 16 bits: not 2 but 3 starts.
:::

::::example{#ex-count view="row" level="easy" title="100 KB and 15 bits" adds="a smaller register" depth="quick"}
The count register has 15 bits and counts bytes. How often is it filled for a file of 100 KB (1 K = 1024)?

:::step{why="The largest count."}
$2^{15} - 1 = 32767$.
:::

:::answer
$102400 / 32767 = 3.1$, so **4 times**.
:::

:::machine{#fig-ex-count spec="coa-11-ex-count" depth="quick"}
:::
::::

::::example{#ex-words view="row" level="medium" title="It counts words" adds="one count stands for two bytes" depth="quick"}
The count register has 16 bits, and each count moves a word of 2 bytes. How often for 300 KB (1 K = 1024)?

:::step{why="Bytes that one start can move."}
$65535 \times 2 = 131070$.
:::

:::answer
$307200/131070 = 2.3$, so **3 times**.
:::

:::machine{#fig-ex-words spec="coa-11-ex-words" depth="quick"}
:::
::::

::::example{#ex-exact view="row" level="gate" title="Just one byte too many" adds="an exact multiple" depth="quick"}
Count register 16 bits, memory byte addressable, file 1 MB $= 2^{20}$ bytes. How often?

:::step{why="Dividing by 65536 would give exactly 16."}
But 16 starts move only $16 \times 65535 = 1048560$ bytes.
:::

:::step{why="Compare with the file."}
$2^{20} = 1048576$, so 16 bytes are left over.
:::

:::answer
**17 times.** Exactly here the $-1$ decides.
:::
::::

:::pyq{id="cse-2016-1-cs-31" view="row" title="A file of 29,154 KB" tests="fig-count,trick-ceil" depth="quick"}
:::
:::practice{id="nx-coa-11-05-q05" view="row" title="Fill the count register" depth="quick"}
:::
:::practice{id="nx-coa-11-05-q06" view="row" title="How many bits must it have?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-touch title="Not every byte" depth="quick"}
With DMA the processor pays for the **block**, not for each byte. A cost for each byte belongs to loops and interrupts.
:::

:::trap{#trap-bits title="Bytes or bits?" depth="quick"}
Stolen cycles bring bytes, but the question often asks for **bits** a second. The factor 8 is what separates two of the options.
:::

:::summary{#summary}
- DMA: address counts up, count runs down, the processor writes the order and hears “done”.
- **Burst:** most data. **Cycle stealing:** one word at a time. **Transparent:** only free cycles.
- One bus master at a time.
- Start and end: $(\text{cycles}/f)$ divided by $(\text{block}/\text{rate})$.
- Stolen cycles: $f$ × share × bytes in a cycle, times 8 for bits.
- Blocked: memory cycle divided by the time until the next word.
- Count register: at most $2^b - 1$ units for each start, then round up.
:::
