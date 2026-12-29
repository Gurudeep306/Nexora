---
id: memory-cells
subject: coa
chapter: main-memory
title: Cells that keep a bit
order: 1
prerequisites: []
pyq_topics: [coa/memory]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 5, and Patterson and Hennessy, Computer Organization and Design, chapter 5."
updated: "2026-12-28"
---

Your phone holds billions of bits in its main memory. Leave them alone for a few seconds, and one after another they would be gone.
Who takes care of them, and what does it cost?

You know that two gates can hold a bit. This lesson shows a much smaller way to do it, which forgets, and what must be done about that.

Scope: **GATE 2027**. The cost of refreshing is a favourite question, also in recent papers.

:::why{#why}
- **The problem:** A program needs billions of bits within reach. Each of them must be written, kept and read.
- **The obvious way:** Two gates that hold each other. They are fast, and they never forget while the power is on.
- **Where it hurts:** Such a cell takes **six transistors**. For 16 GB that is more than 800 thousand million of them, only for memory.
- **The idea:** One transistor and a tiny **store of charge**. Charge leaks away, so somebody has to fill it up again in time.
:::

:::terms{#terms}
- **Cell:** The piece of a chip that keeps one bit.
- **SRAM, static RAM:** Cells made of gates. They hold their bit while the power is on.
- **DRAM, dynamic RAM:** Cells made of a capacitor. They have to be refreshed.
- **Capacitor:** A part that holds electric charge, as a glass holds water.
- **Word line:** The wire that opens a whole row of cells.
- **Bit line:** The wire on which a bit leaves its cell, or enters it.
- **Refresh:** To read a row and write it back at once, so that its charge is full again.
- **ROM:** Memory that keeps its bits without power.
:::

## Six bits on a table

Put six glasses on a table. A full glass is a 1, an empty one is a 0. Now go away and come back later.

:::machine{#fig-water spec="coa-08-water" depth="quick"}
:::

Three things happened here, and all three come back in the chip:

1. The full glasses **lose** something all the time. The empty ones cannot lose anything.
2. As long as a glass is more than half full, you still know what it was.
3. Whoever looks in time can **fill it up again**. Whoever comes too late makes the mistake permanent.

## The same with charge

Here are both kinds of cell. Run the SRAM cell first, then switch to DRAM. Compare what happens at the **reading**.

:::machine{#fig-cell spec="coa-08-cell" depth="quick"}
:::

- **SRAM** pushes its bit onto the wires. The bit stays where it is.
- **DRAM** pours its charge out. So every read has to be followed by a write of the same bit.

And this is how DRAM is built, with the parts far apart so that you can look between them. Turn it, come nearer, and tap a cell.

:::lab{lab="dram-cells"}
:::

1. Open a row. **All** of its cells pour out, not only the one you want.
2. Tap one of the bits that were read. The new bit is written, and with it the whole row.
3. Stop the refresh and wait. Which cells go wrong first: those with a 1, or those with a 0?

:::intuition{#picture title="Keep this picture" depth="quick"}
A DRAM chip is a **table of glasses**. You cannot look into one glass alone. The word line always opens a whole row, and every glass in it is read and filled up again. That is why refreshing is counted in **rows**.
:::

:::world{#world}
- **Your laptop:** The memory modules hold DRAM. The cache inside the processor is SRAM.
- **Sleep mode:** The laptop is nearly off, but the DRAM still gets its refresh. That is why a sleeping battery slowly runs down.
- **Start-up:** The first program a computer runs comes from flash, because DRAM is empty at that moment.
- **When it is not this simple:** The leak depends on heat. Usual DRAM chips refresh every row within 64 ms, and hot ones within 32 ms.
:::

## Which memory for which job?

**Picture it:** on your desk you keep a few things you use every minute. The cupboard holds a hundred times more, but you have to get up. And a photo album still has its pictures when you come back after a year.

:::machine{#fig-kinds spec="coa-08-kinds" depth="quick"}
:::

**Rule:** ask two questions, in this order.

1. **Does it keep its bits without power?** ROM and flash do. SRAM and DRAM do not.
2. **Does it have to be refreshed?** Only DRAM.

| | SRAM | DRAM |
|---|---|---|
| Cell | 6 transistors | 1 transistor and a capacitor |
| Speed | faster | slower |
| Bits on the same area | few | many |
| Price of a bit | high | low |
| Read | bit stays | bit is written back |
| Used for | cache, registers | main memory |

And what counts as memory at all? Everything that **stores** bits: registers, caches, the TLB, main memory, disks. What is written in it, an instruction or a number, is no memory.

::::example{#ex-choose level="easy" title="Choose for three jobs" depth="quick"}
A small machine needs 32 KB beside the processor for the inner loop, 512 MB for programs and data, and 1 MB with the program that starts it. Choose SRAM, DRAM or flash for each.

:::step{why="Who must survive a power cut?"}
The program that starts the machine: **flash**.
:::

:::step{why="Large, and it only has to last while the machine runs."}
512 MB: **DRAM**. As SRAM it would need six times as many transistors.
:::

:::step{why="Small, and asked all the time."}
32 KB: **SRAM**.
:::

:::answer
SRAM, DRAM, flash. Large and cheap, small and fast, or permanent: no kind of memory is all three.
:::
::::

**Spot it:** “which of these is not a memory”, “volatile”, “needs refreshing”, “which is used for the cache”.

:::trick{#trick-stores title="Does it hold bits, or is it bits?" depth="quick"}
For each option ask: could I **write something into it** and read it later? A place passes. A part of the contents does not.

- **Works when:** the options mix places (register, cache, TLB) with contents (operation code, operand, address).
- **Fails when:** all options are places. Then ask for power and refreshing instead.
- **Example:** program counter, status register, immediate operand: the operand is contents.
:::

::::example{#ex-cost view="row" level="easy" title="What 256 KB of cache cost" adds="count the transistors" depth="quick"}
A cache holds 256 KB of data in SRAM cells of six transistors. How many transistors is that, and how many would DRAM cells need?

:::step{why="Every bit is one cell."}
$256 \times 1024 \times 8 = 2{,}097{,}152$ bits.
:::

:::answer
SRAM: $6 \times 2{,}097{,}152 = 12{,}582{,}912$ transistors. DRAM: 2,097,152, one for each bit.
:::

:::machine{#fig-ex-cost spec="coa-08-ex-cost" depth="quick"}
:::
::::

::::example{#ex-power view="row" level="medium" title="The power fails" adds="what is lost, and what is not" depth="quick"}
A machine works on a file. Parts of it stand in the cache, in main memory and on an SSD. Then the power fails for a second. What is left?

:::step{why="Gates hold a bit only while they have power."}
The cache is empty.
:::

:::step{why="DRAM would live for a moment, but nobody refreshes it."}
Main memory is lost as well.
:::

:::answer
Only what had reached the **SSD**. That is why programs ask you to save.
:::

:::machine{#fig-ex-power spec="coa-08-ex-power" depth="quick"}
:::
::::

::::example{#ex-statements view="row" level="gate" title="Check four statements" adds="read gives and takes apart" depth="quick"}
Which are true? (a) DRAM must be refreshed even if nobody reads it. (b) Reading a DRAM cell destroys its bit. (c) SRAM keeps its bits without power. (d) For the same area, SRAM holds more bits.

:::step{why="Leaking goes on all the time, and a read empties the capacitor."}
(a) and (b) are true.
:::

:::step{why="“Static” means no refresh. It does not mean permanent."}
(c) is false. (d) is false too: six transistors take more room than one.
:::

:::answer
**(a) and (b)**. The word “static” in (c) is the trap.
:::
::::

:::pyq{id="cse-2002-a-13" view="row" title="Which one is no memory?" tests="trick-stores" depth="quick"}
:::
:::practice{id="nx-coa-08-01-q01" view="row" title="True or false about RAM" depth="quick"}
:::
:::practice{id="nx-coa-08-01-q02" view="row" title="Transistors of a small memory" depth="quick"}
:::

## What does refreshing cost?

First see why it has to happen again and again. Pull the time between two refreshes, and find the point where the bit is lost. This cell is an example: it loses half of its charge in 100 ms.

:::machine{#fig-leak spec="coa-08-leak" depth="quick"}
:::

**Picture it:** a long corridor with many doors, and one cleaner. While a room is being cleaned, nobody can use the corridor. All rooms must have their turn before the first one is dirty again.

:::machine{#fig-refresh spec="coa-08-refresh" depth="quick"}
:::

**Rule:** all rows once in every period.

$$\text{share lost} = \frac{\text{rows} \times \text{time for one row}}{\text{refresh period}}$$

- What is left for reading and writing is $1 - \text{share}$.
- Rows are counted in **one chip**. All chips are refreshed at the same time.
- Sometimes the question gives refreshes per second instead of rows and period. Then multiply them by the time of one.

::::example{#ex-refresh level="medium" title="How much time is lost?" depth="quick"}
A DRAM chip has 8192 rows. Refreshing one row takes 100 ns, and every row must be refreshed within 8 ms. Which share of the time is lost?

:::step{why="Every row once."}
$8192 \times 100\ \text{ns} = 819{,}200\ \text{ns} = 0.8192\ \text{ms}$.
:::

:::step{why="This work comes back in every period of 8 ms."}
$0.8192 / 8 = 0.1024$.
:::

:::answer
**10.24%** of the time. Check: a tenth of 8 ms is 0.8 ms, so it fits.
:::
::::

**Spot it:** “refresh period”, “number of rows”, “time for a single refresh operation”, “percentage of time available for read and write”.

:::trick{#trick-rows title="Cross out everything but the rows" depth="quick"}
Capacity, width and number of chips are there to mislead you. Keep three numbers: **rows of one chip, time of a refresh, period**.

- **Works when:** a refresh operation renews one row, in all chips together.
- **Fails when:** the rows are not given. Then work them out from the chip: cells divided by cells in a row.
- **Example:** 32 chips, 1024 rows, 50 ns: $1024 \times 50$ ns, not 32 times that.
:::

::::example{#ex-chips view="row" level="easy" title="Eight chips on a module" adds="all chips at the same time" depth="quick"}
A module has 8 chips with 2048 rows each. One refresh takes 60 ns. How long does it take to refresh the whole module once?

:::step{why="The chips share their address lines, so row 0 opens in all eight."}
2048 refreshes, not $8 \times 2048$.
:::

:::answer
$2048 \times 60 = 122{,}880$ ns, about **123 µs**.
:::

:::machine{#fig-ex-chips spec="coa-08-ex-chips" depth="quick"}
:::
::::

::::example{#ex-spread view="row" level="medium" title="One row, then a pause" adds="spread evenly, nobody waits long" depth="quick"}
8192 rows must be refreshed within 64 ms, one row in 50 ns. The controller spreads them evenly. How often does it refresh a row, and which share is lost?

:::step{why="All rows share the period."}
$64\ \text{ms} / 8192 = 7.8125\ \mu\text{s}$.
:::

:::step{why="In each of these stretches, 50 ns are lost."}
$50\ \text{ns} / 7812.5\ \text{ns} = 0.0064$.
:::

:::answer
One row every **7.8 µs**, and **0.64%** lost. All rows at once would cost the same, but the processor might have to wait 0.4 ms.
:::

:::machine{#fig-ex-spread spec="coa-08-ex-spread" depth="quick"}
:::
::::

::::example{#ex-left view="row" level="gate" title="Time left for the program" adds="rows from the chip, and the other share" depth="quick"}
A 16M × 4 DRAM chip has 4096 cells of 4 bits in each row. One refresh takes 200 ns, the period is 4 ms. Which percentage of the time is left for reading and writing?

:::step{why="16M places, 4096 in a row."}
$2^{24} / 2^{12} = 2^{12} = 4096$ rows.
:::

:::step{why="All rows, once in each period."}
$4096 \times 200\ \text{ns} = 0.8192$ ms, and $0.8192 / 4 = 20.48\%$.
:::

:::answer
$100 - 20.48 = $ **79.52%**. The question asked for what is **left**.
:::

:::machine{#fig-ex-left spec="coa-08-ex-share" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-9" view="row" title="Refreshes per millisecond" tests="fig-refresh" depth="quick"}
:::
:::pyq{id="cse-2010-cs-7" view="row" title="Refresh a memory of 32 chips" tests="fig-ex-chips,trick-rows" depth="quick"}
:::
:::pyq{id="cse-2018-cs-23" view="row" title="Time available for read and write" tests="fig-refresh,trick-rows" depth="quick"}
:::
:::practice{id="nx-coa-08-01-q03" view="row" title="Share of the time" depth="quick"}
:::
:::practice{id="nx-coa-08-01-q04" view="row" title="How far apart?" depth="quick"}
:::
:::practice{id="nx-coa-08-01-q05" view="row" title="A larger module" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-cells title="Rows, not cells" depth="quick"}
One refresh renews a whole row. Whoever multiplies by the number of cells is wrong by a factor of a thousand or more.
:::

:::trap{#trap-left title="Lost or left?" depth="quick"}
“Available for read and write” is $100\%$ minus the share. The other number is nearly always among the options.
:::

:::trap{#trap-static title="Static is not permanent" depth="quick"}
SRAM needs no **refresh**, but it needs **power**. Both kinds of RAM are empty after a power cut.
:::

:::summary{#summary}
- SRAM: six transistors, fast, no refresh. Used for caches.
- DRAM: one transistor and a capacitor, small and cheap. Used for main memory.
- Charge leaks, and a read empties the cell. So DRAM is written back and refreshed.
- A refresh renews one **row**, in all chips at the same time.
- Share lost = rows × time of a refresh ÷ period.
- ROM and flash keep their bits without power; SRAM and DRAM do not.
:::
