---
id: flash-and-ssd
subject: coa
chapter: memory-today
title: The memory that stays, and wears out
order: 3
prerequisites: [the-cost-of-moving]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch16_memory.py."
  - "Pages, blocks, layers and lifetimes: Wikipedia, Flash memory; times of 3D TLC flash: AERO, 2024."
updated: "2026-12-28"
---

You delete a photo and save another. On a flash drive, the new one never goes to the place of the old one.

The drive does not tell you. It even gives you the old address.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A charge that stays for years must be locked in behind an insulator.
- **The obvious way:** Push it in and pull it out through the insulator whenever a bit changes.
- **Where it hurts:** Erasing needs a high voltage on a large piece of the chip, takes **milliseconds**, and damages the insulator a little each time.
- **The idea:** Never change in place. Write to a fresh page, note where it is, and clean up later.
:::

:::terms{#terms}
- **Page:** The smallest piece that can be written, often 16 KB.
- **Block:** Hundreds or thousands of pages. Only a whole block can be erased.
- **Controller:** A small computer inside the drive that knows where everything really is.
- **Wear levelling:** Seeing to it that all blocks are erased about equally often.
:::

## A cell that keeps its charge

**Picture it:** a room without a door. You can only get in by pushing through the wall. Once you are in, you stay, even when the lights go out.

The cells stand on top of each other. Tap the parts:

:::lab{lab="nand-parts"}
:::

- A high voltage pushes electrons through the thin wall into the trap. They stay when the power is off.
- To read, a lower voltage is tried: with electrons in the trap, the cell does not open yet.
- The first of these chips, in 2013, had 24 layers. In 2023 it was 232.

How much is in the trap can be told quite exactly. So one cell can hold more than one bit:

:::machine{#fig-cell spec="coa-16-cell" depth="quick"}
:::

**Rule:** $b$ bits in a cell need $2^b$ amounts of charge. Each further bit adds less room and costs more life.

| | Amounts | Can be erased about |
|---|---|---|
| 1 bit, SLC | 2 | 50,000 to 100,000 times |
| 3 bits, TLC | 8 | 1,500 to 5,000 times |
| 4 bits, QLC | 16 | 100 to 1,500 times |

::::example{#ex-bits level="easy" title="From three bits to four" depth="quick"}
A chip with 3 bits in each cell holds 1,200 GB. The same cells are now used with 4 bits. How much does it hold, and how many amounts must be told apart?

:::step{why="Room grows with the bits."}
$1{,}200 \times 4 / 3 = 1{,}600$ GB.
:::

:::step{why="Amounts double with each bit."}
$2^4 = 16$ in place of 8.
:::

:::answer
**A third more room, for twice as many amounts.** That is why nobody hurries to five bits.
:::
::::

## The drive that hides all this

A flash chip from above: 12 blocks of 8 pages. A computer saves the same 8 pages again and again. Compare the two ways of the controller:

:::lab{lab="wear-out"}
:::

- Old versions pile up until a block is emptied and erased.
- **Any free block:** the same few blocks do all the work, and soon they are dead. The others are like new.
- **The least worn block:** the wear is spread. The price: quiet pages must be moved now and then.

::::example{#ex-extra level="medium" title="Written more than you wrote" depth="quick"}
In the lab the computer writes 160 pages. With spreading, the controller moves 64 more. How many pages are written for each one that was asked for?

:::step{why="All that was really written."}
$160 + 64 = 224$ pages.
:::

:::step{why="Divide by what was asked for."}
$224 / 160 = 1.4$.
:::

:::answer
**1.4 pages.** This number is called **write amplification**. The fuller a drive is, the larger it gets, because there are fewer old pages to win.
:::
::::

::::example{#ex-life level="easy" title="How long will it last?" depth="quick"}
A drive of 1,000 GB can be erased 2,000 times. You write 50 GB a day, and the controller writes twice as much. How many years is that?

:::step{why="All it can take, over all it gets in a day."}
$1{,}000 \times 2{,}000 / (50 \times 2) = 20{,}000$ days.
:::

:::answer
**About 55 years.** You will not wear it out. A server that writes all day can.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
Writing on flash is like writing in ink in a notebook: strike out, write it again on the next free line. And a page is only torn out when all on it is struck out or copied.
:::

:::world{#world}
- **Deleted is not gone:** The old charge stays until the block is erased. That is why drives encrypt everything: throw away the key, and all is unreadable at once.
- **Keep some room free:** A drive that is nearly full gets slow, because it must move many pages to win one block.
- **Times of a chip with three bits:** Read 0.04 ms, write 0.4 ms, erase 3.5 ms. Many chips work side by side to hide it.
- **Where it began:** Fujio Masuoka worked on flash at Toshiba from 1980. It has been sold since 1987.
:::

## The next wall

The controller sees worn cells coming. But some faults come without warning: a bit in the main memory falls over, or a whole drive is dead one morning. How can numbers survive that?

:::practice{id="nx-coa-16-03-q01" view="row" title="Why not write in place?" depth="quick"}
:::
:::practice{id="nx-coa-16-03-q02" view="row" title="Amounts of charge" depth="quick"}
:::
:::practice{id="nx-coa-16-03-q03" view="row" title="Write amplification" depth="quick"}
:::
:::practice{id="nx-coa-16-03-q04" view="row" title="Years of life" depth="quick"}
:::
:::practice{id="nx-coa-16-03-q05" view="row" title="Which are true?" depth="quick"}
:::

:::summary{title="On one screen"}
- A charge behind an insulator stays without power.
- Pages are written, only whole blocks are erased, and each erasure wears.
- $b$ bits in a cell need $2^b$ amounts of charge.
- The controller writes to fresh pages, cleans up and spreads the wear.
- Write amplification = pages really written / pages asked for.
:::
