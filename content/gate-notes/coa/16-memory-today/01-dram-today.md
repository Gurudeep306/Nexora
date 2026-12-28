---
id: dram-today
subject: coa
chapter: memory-today
title: Inside a memory chip
order: 1
prerequisites: [memory-hierarchy, memory-from-chips]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch16_memory.py."
  - "Opening, reading and closing a row: about 20 ns each, University of Utah, CS 6810."
  - "DDR5 and HBM4: Wikipedia, DDR5 SDRAM and High Bandwidth Memory; the full list is in docs/gate/coa/BEYOND.md."
updated: "2026-12-28"
---

Two programs read the same 64 megabytes from the same memory chip. One needs more than twice as long.

Both read every byte exactly once. The only difference is the **order**.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** Billions of bits must fit on a chip the size of a fingernail, and each must be found.
- **The obvious way:** Lead a wire from every bit to the outside.
- **Where it hurts:** Billions of wires do not fit, and a cell is far too weak to drive a long wire.
- **The idea:** Copy a **whole row** of cells into strong latches first. Then pick from there as often as you like.
:::

:::terms{#terms}
- **Cell:** One tiny charge and one transistor that closes it in. Charged is 1, empty is 0.
- **Row:** Thousands of cells that are opened together.
- **Row buffer:** Latches as long as a row. All reading and writing goes through them.
- **Bank:** Many rows with one row buffer. A chip has several banks that work at the same time.
:::

## One row lies open

**Picture it:** an archive with one desk. The clerk fetches a whole folder, and then every page in it is quick. For another folder, the first one has to go back.

This is one bank from above. It has eight broad rows here, a real one has tens of thousands. Let it run, then tap rows in an order of your own:

:::lab{lab="open-rows"}
:::

- **Row already open:** only read, 20 ns.
- **Nothing open:** open and read, 40 ns.
- **Another row open:** close, open and read, 60 ns.

Why must a row be closed at all? Opening it lets the charges run out into the buffer. Closing writes them back.

**Rule:** what lies side by side comes quickly. Jumping about costs up to three times as much.

::::example{#ex-rows level="easy" title="Four reads" depth="quick"}
No row is open. The reads want rows 3, 3, 7 and 3, one after the other, with 20 ns for each command. How long does it take?

:::step{why="Row 3 is opened once for the first two."}
Open, read, read: $60$ ns.
:::

:::step{why="Row 7 needs the place, then row 3 again."}
Close, open, read: $60$ ns, and the same once more: $60$ ns.
:::

:::answer
**180 ns.** In the order 3, 3, 3, 7 it would be 140 ns. A memory controller really does change the order of waiting reads for this reason.
:::
::::

## Many banks

While one bank opens a row, the wires to the processor have nothing to do. So another bank can use the time:

:::machine{#fig-banks spec="coa-16-banks" depth="quick"}
:::

- One bank: 460 ns for eight reads. Four banks: 115 ns.
- No single read became faster. They **overlap**, like instructions in a pipeline.
- A DDR5 chip has up to 32 banks.

## It forgets

The charge in a cell leaks away. So each row must be opened and written back in time, even if nobody reads it:

:::machine{#fig-refresh spec="coa-16-refresh" depth="quick"}
:::

DDR5 does this for every row within 32 ms, and within 16 ms when the chip is hot. The figure uses a cell that loses half its charge in 96 ms. Most real cells hold longer, but the weakest one decides.

## Build upwards

A graphics chip wants thousands of gigabytes a second. More speed on each wire costs energy, and a board has no room for more wires.

So the memory chips are stacked and put **right beside** the processor. This is called HBM, high bandwidth memory. Tap the parts:

:::lab{lab="tower-parts"}
:::

:::machine{#fig-wide spec="coa-16-wide" depth="quick"}
:::

**Rule:** what comes out in a second = wires × bits a second on each wire.

::::example{#ex-wide level="easy" title="Eight towers" depth="quick"}
A tower has 2,048 data wires with 8 billion bits a second on each. A chip has 8 towers. How much comes out in a second?

:::step{why="One tower, in bytes."}
$2{,}048 \times 8 / 8 = 2{,}048$ GB/s, about 2 TB/s.
:::

:::step{why="All of them."}
$8 \times 2 = 16$ TB/s.
:::

:::answer
**About 16 TB/s.** The film of a whole evening, 5 GB, would pass in a third of a thousandth of a second.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
Memory is no shelf with a place for each byte in reach. It is an archive with one desk for each bank: folders are slow, pages are quick.
:::

:::world{#world}
- **In your laptop:** The memory gives always 64 bytes at a time, one cache line.
- **HBM is dear:** Towers are hard to build, and one bad layer spoils all. So laptops do without.
- **Rowhammer:** Open one row very often, and charge leaks out of its **neighbours**. Attackers have used this to change bits they were not allowed to touch.
:::

## The next wall

The bytes come fast enough now, if you ask in the right order. But each of them has a price that no speed can hide: **energy**. How much does it cost to bring a number to the place where it is added?

:::practice{id="nx-coa-16-01-q01" view="row" title="Why a row buffer?" depth="quick"}
:::
:::practice{id="nx-coa-16-01-q02" view="row" title="Count the commands" depth="quick"}
:::
:::practice{id="nx-coa-16-01-q03" view="row" title="Two orders" depth="quick"}
:::
:::practice{id="nx-coa-16-01-q04" view="row" title="What refresh is for" depth="quick"}
:::
:::practice{id="nx-coa-16-01-q05" view="row" title="Wires and speed" depth="quick"}
:::

:::summary{title="On one screen"}
- A whole row is copied into the row buffer, then read from there.
- Row open: 20 ns. Nothing open: 40. Another row open: 60.
- Banks open rows at the same time and share the wires.
- Charge leaks, so every row is refreshed within 32 ms.
- Bytes a second = wires × speed of each. Towers beside the processor win with wires.
:::
