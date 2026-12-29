---
id: the-cost-of-moving
subject: coa
chapter: memory-today
title: Adding is cheap, fetching is not
order: 2
prerequisites: [dram-today, ai-and-matrices]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch16_memory.py."
  - "Energy of an addition and of a read, at 45 nm: Mark Horowitz, ISSCC 2014, as given in MIT 6.5930."
updated: "2026-12-28"
---

Your laptop gets warm. You would think it is from all the calculating.

In many programs that is the small part. Most of the energy goes into **carrying numbers about**.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A battery holds a fixed amount of energy, and a chip may only get so warm.
- **The obvious way:** Build adders that need less.
- **Where it hurts:** The adders are not the problem. Fetching their numbers from the main memory costs **thousands** of times more.
- **The idea:** Move each number as rarely as possible. Once it is here, do everything with it.
:::

:::terms{#terms}
- **Picojoule (pJ):** A millionth of a millionth of a joule. One lamp in the picture below is a tenth of it.
- **Cache line:** 64 bytes that always travel together. Here that is eight numbers.
- **Locality:** The next number needed lies near the last one, or was used a moment ago.
- **Tiling:** Cutting a large job into squares that fit into the cache.
:::

## What one number costs

**Picture it:** you need one egg. Breaking it takes a second. Driving to the shop for it takes half an hour. Nobody drives for each egg.

Each lamp stands for 0.1 pJ. That is one addition. Now fetch a number:

:::lab{lab="one-read"}
:::

| | Energy | Additions for the same |
|---|---|---|
| Add two 32-bit numbers | 0.1 pJ | 1 |
| Read one from a small cache | 5 pJ | 50 |
| Read one from the main memory | 640 pJ | 6,400 |

These were measured on chips with 45 nm. Today all of them are smaller. But adders gained more than wires did, so the gap is still there.

## The same sum, eight times the energy

A matrix lies in memory **row after row**. Add up all its numbers in three orders and watch what must be fetched:

:::lab{lab="line-walk"}
:::

- **Row by row:** each line brings eight numbers, and all eight are used at once.
- **Column by column:** each line brings eight, one is used. When the walk comes back for the next one, the line has been thrown out.
- **In tiles:** the walk goes down as well, but turns round while its eight lines are still there.

**Rule:** the number of additions says little about the cost. Count the **lines** that travel.

::::example{#ex-walk level="medium" title="Count the lines" depth="quick"}
A matrix of 32 × 32 numbers, 8 numbers in a line, 8 lines in the cache. How many lines are fetched row by row, and how many column by column?

:::step{why="Row by row, each line comes once."}
$32 \times 32 / 8 = 128$ lines.
:::

:::step{why="Down a column, 32 other lines are needed before the first one is wanted again. Only 8 fit."}
Each number brings a line: $32 \times 32 = 1{,}024$.
:::

:::answer
**128 against 1,024.** Eight times as much travels for the same sum. In tiles of 8 × 8 it is 128 again.
:::
::::

Why would anybody go down a column? A product of matrices needs rows of the one and columns of the other. There you cannot have both, and tiles are the way out.

::::example{#ex-share level="medium" title="Where does the energy go?" depth="quick"}
A program does 1,000 additions. For each, one number comes from the cache at 5 pJ. In addition, 20 numbers come from the main memory. Which share does the main memory have?

:::step{why="Three heaps."}
Adding: $100$ pJ. Cache: $5{,}000$ pJ. Main memory: $20 \times 640 = 12{,}800$ pJ.
:::

:::step{why="Divide."}
$12{,}800 / 17{,}900 \approx 72\%$.
:::

:::answer
**72%, for 20 numbers of 1,000.** The additions themselves are not even 1%.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
Do not count how often you break an egg. Count how often you drive to the shop.
:::

:::world{#world}
- **Graphics chips and AI:** The grid of chapter 15 uses a number in many cells once it is there. That is where it saves.
- **Libraries:** Those that multiply matrices work in tiles, often three sizes inside each other: one for each cache.
- **Memory beside the chip:** Shorter wires need less energy for each bit. That is the second gain of the towers.
- **Your own program:** Swapping two loops can make it several times faster, with the same result.
:::

## The next wall

All of this forgets everything when you switch off. Your photos do not. They lie in cells that hold a charge for years. How, and what is the price for it?

:::practice{id="nx-coa-16-02-q01" view="row" title="What costs most?" depth="quick"}
:::
:::practice{id="nx-coa-16-02-q02" view="row" title="Additions for one read" depth="quick"}
:::
:::practice{id="nx-coa-16-02-q03" view="row" title="Lines, row by row" depth="quick"}
:::
:::practice{id="nx-coa-16-02-q04" view="row" title="Lines, column by column" depth="quick"}
:::
:::practice{id="nx-coa-16-02-q05" view="row" title="Which change helps?" depth="quick"}
:::

:::summary{title="On one screen"}
- One read from the main memory costs as much as thousands of additions.
- Memory sends whole lines. Use all of a line while it is there.
- Walk a matrix in the order in which it lies in memory.
- When that is not possible, work in tiles that fit into the cache.
- Count journeys, not additions.
:::
