---
id: vectors
subject: coa
chapter: inside-todays-cpu
title: One instruction, many numbers
order: 4
prerequisites: [guessing-ahead]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch14_todays_cpu.py."
  - "Widths and years of MMX, SSE and AVX: TechSpot, MMX, SSE and AVX explained."
  - "The pixels in the first figure are read from one of our own pictures."
updated: "2026-12-28"
---

A photo from your phone has 12 million pixels. You pull the slider “brighter”. For each pixel the processor does the same sum: old value + 70.

Twelve million times it is told: **add**. Would once not be enough?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** Pictures, sound, video, games and neural networks do the same small sum on millions of numbers.
- **The obvious way:** A loop. One number in each round.
- **Where it hurts:** Each round fetches, decodes and guesses again, only to say the same word.
- **The idea:** One instruction for a whole **row** of numbers. The word “add” is said once, and eight adders listen.
:::

:::terms{#terms}
- **Vector:** A row of numbers that are handled together.
- **Lane:** The place of one number in the row.
- **SIMD:** Single instruction, multiple data. One order for many numbers.
- **Vector register:** A wide register: 128, 256 or 512 bits.
- **Mask:** One bit for each lane: count it or leave it out.
:::

## The same photo, twice

**Picture it:** a stamp with one digit, and a stamp as wide as the page. Both come down once in a second.

Both photos below run on **one clock**. The left one gets a pixel with each instruction, the right one a row:

:::lab{lab="photo-lanes"}
:::

Look at the row of numbers: the eight sums have nothing to do with each other. No carry goes from lane to lane. That is why they can all be done in the same moment.

::::example{#ex-lanes level="easy" title="How many fit?" depth="quick"}
A vector register has 256 bits. How many pixels of 8 bits fit into it, and how many numbers of 32 bits?

:::step{why="Divide the width by the size of one number."}
$256 / 8 = 32$ pixels.
:::

:::step{why="Four times as large, so a quarter as many."}
$256 / 32 = 8$ numbers.
:::

:::answer
**32 pixels or 8 numbers.** The smaller the numbers, the more lanes. That is a reason why neural networks like small numbers.
:::
::::

## When it does not come out even

:::machine{#fig-leftover spec="coa-14-leftover" depth="quick"}
:::

**Rule:** $n$ numbers in rows of $w$ need $\lceil n / w \rceil$ instructions. The last row may be half empty and costs as much as a full one.

::::example{#ex-photo level="medium" title="A photo of 12 million pixels" depth="quick"}
12,000,000 pixels of 8 bits are made brighter. A core does 3 billion such instructions a second. How long does the adding take, with one pixel at a time and with 256 bits?

:::step{why="One instruction for each pixel."}
$12 \times 10^6 / (3 \times 10^9) = 0.004$ s = 4 ms.
:::

:::step{why="32 pixels in one instruction."}
$12 \times 10^6 / 32 = 375{,}000$ instructions, $0.125$ ms.
:::

:::answer
**4 ms and 0.125 ms** for the adding. In truth the photo must also come from memory, and that soon takes longer than the sums.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
On the parade ground one voice shouts “left turn”, and a hundred people turn. Nobody tells each soldier. But if every second one should do something **else**, the one voice is no help any more.
:::

## Wider and wider

- **MMX**, late 1990s: 64 bits, eight pixels.
- **SSE**, 1999: 128 bits.
- **AVX**, 2011: 256 bits, and later **AVX-512** with 512.

Why not 100,000 bits? The cache must deliver the row, and most programs have an “if” somewhere. A **mask** can switch lanes off, but a lane that is off does nothing useful. Keep this in mind: a GPU takes the same idea much further, and meets the same trouble.

:::world{#world}
- **Video calls:** Your picture is packed and unpacked with vector instructions, or with a fixed circuit that works in the same way.
- **Reading text:** Programs look for the end of a line in 32 letters at once.
- **NumPy:** `a + b` on two arrays is fast because the loop runs inside, in vector instructions, not in Python.
- **Where it does not help:** A running total, where each sum needs the one before. It must first be rewritten.
:::

## The next wall

One core has done what it can: wide, out of order, guessing, with rows of numbers. Each step gives less and needs more silicon. The chip has room for more than one. But what if two cores have the **same number** in their caches, and one of them changes it?

:::practice{id="nx-coa-14-04-q01" view="row" title="What does SIMD save?" depth="quick"}
:::
:::practice{id="nx-coa-14-04-q02" view="row" title="Lanes in a register" depth="quick"}
:::
:::practice{id="nx-coa-14-04-q03" view="row" title="Which loop fits?" depth="quick"}
:::
:::practice{id="nx-coa-14-04-q04" view="row" title="The last row" depth="quick"}
:::
:::practice{id="nx-coa-14-04-q05" view="row" title="Only part of the work" depth="quick"}
:::

:::summary{title="On one screen"}
- SIMD: one instruction works on a whole row of numbers, each in its own lane.
- Lanes = width of the register / size of a number. Smaller numbers give more lanes.
- $n$ numbers need $\lceil n / w \rceil$ instructions.
- It fits when the same is done to all numbers, and none needs the result of its neighbour.
- Registers grew from 64 to 512 bits. The way from memory becomes the limit.
:::
