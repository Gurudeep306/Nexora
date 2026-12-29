---
id: many-at-once
subject: coa
chapter: inside-todays-cpu
title: Several instructions in one cycle
order: 1
prerequisites: [the-power-wall]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch14_todays_cpu.py."
  - "Decoder width of Golden Cove (2021): Wikipedia. Width of the large M1 core: Dougall Johnson, measured."
  - "CDC 6600 and the first superscalar microprocessors: Wikipedia, Superscalar processor."
  - "The rules of the figures are in client/src/motion/computer/beyond/rules/schedule.ts."
updated: "2026-12-28"
---

A processor of 2004 made 3.8 billion ticks a second. One of today makes about the same number. Yet on one core, the same program runs several times faster now.

If the ticks did not get faster, what did?

Scope: **extra, not asked in GATE**. It continues where the pipeline of the GATE part ends.

:::why{#why}
- **The problem:** The clock stands still, because more ticks mean more heat.
- **The obvious way:** A pipeline. It starts one instruction in every tick.
- **Where it hurts:** One is also the most it can do. Even a perfect pipeline never does **two** instructions in a tick.
- **The idea:** Build everything several times: fetch two, decode two, add two. Side by side, in the same tick.
:::

:::terms{#terms}
- **Cycle:** One tick of the clock.
- **Pipeline:** Instructions follow each other closely, each in another stage.
- **Superscalar:** A core that starts several instructions in one cycle.
- **Width:** How many, at most.
- **IPC:** Instructions per cycle, counted over a whole program.
- **Dependence:** An instruction needs the result of an earlier one.
:::

## Look into a core

**Picture it:** a kitchen with one cook makes one dish after the other. With a second cook, two dishes can be made at once. But only if the second one is not the sauce for the first.

This is one core of a modern chip. Ten instructions go through it. Yellow ones wait, blue ones are being worked on, green ones are finished:

:::lab{lab="core-wide"}
:::

Try this:

1. **Little depends**, then 1, 2 and 4 instructions in a cycle. The time falls.
2. **Each needs the last**, then the same three. Nothing changes at all.

So the width is an offer. The **program** decides whether it can be taken.

## Why twice as wide is not twice as fast

Two sums that have nothing to do with each other can be done at once. But look at these two:

`r5 = r1 + r2` and `r9 = r5 + r6`

The second needs `r5`. No amount of hardware can add a number that does not exist yet.

:::machine{#fig-widths spec="coa-14-widths" depth="quick"}
:::

**Rule:** the longest chain of instructions that need each other gives a time that no core can beat, however wide it is.

::::example{#ex-chain level="medium" title="The longest chain" depth="quick"}
Four loads of 4 cycles each fetch A, B, C and D. Then: `r5 = A + B`, `r6 = C + D`, `r7 = r5 + r6`. An addition takes 1 cycle. What is the least number of cycles for the work alone?

:::step{why="The loads need nothing from each other, so they can run at once."}
All four loads: 4 cycles.
:::

:::step{why="r5 and r6 need only loads."}
Both sums side by side: 1 cycle more.
:::

:::step{why="r7 needs both of them."}
Again 1 cycle: $4 + 1 + 1 = 6$.
:::

:::answer
**6 cycles**, instead of $4 \times 4 + 3 = 19$ one after the other.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
Nine people peel nine potatoes in the time of one. But nine people cannot boil one egg in a ninth of the time. Work that **waits for itself** cannot be shared.
:::

## How wide are the cores of today?

- In 1964 the CDC 6600 already had several units that worked at the same time, but it started one instruction at a time.
- Around 1990 the first microprocessors started two or more in one cycle.
- A large Intel core of 2021 decodes **6** in a cycle. The large core of Apple's M1 (2020) takes **8**.

Why not 50? For each pair of instructions in a group, the core must check whether one needs the other. With 2 that is 1 pair, with 8 it is 28, with 50 it is 1,225, all within one tick.

::::example{#ex-ipc level="medium" title="Same clock, other core" depth="quick"}
Two processors run at 4 GHz. On your program one reaches an IPC of 1, the other of 3.2. The program has 8 billion instructions. How long does each take?

:::step{why="Instructions in a second = clock × IPC."}
First: $4 \times 10^9 \times 1$, so $8 / 4 = 2$ s.
:::

:::step{why="The same with 3.2."}
Second: $4 \times 10^9 \times 3.2 = 12.8 \times 10^9$, so $8 / 12.8 = 0.625$ s.
:::

:::answer
**2 s and 0.625 s**, with exactly the same number of ticks a second. The GHz on the box tell only half.
:::
::::

:::world{#world}
- **“Same GHz, but faster”:** A new laptop with the clock of the old one can still be much quicker. It does more in each tick.
- **Compilers:** They move instructions apart that need each other, so that the core finds more to do at once.
- **Where it does not help:** Following a chain of links, where each address stands in the number just loaded.
:::

## The next wall

Even in a good program there is a load now and then that finds its number far away. Then the next instruction waits, and with it everything behind it, needed or not. Must it?

:::practice{id="nx-coa-14-01-q01" view="row" title="What does wide mean?" depth="quick"}
:::
:::practice{id="nx-coa-14-01-q02" view="row" title="Which pair can start together?" depth="quick"}
:::
:::practice{id="nx-coa-14-01-q03" view="row" title="The shortest possible time" depth="quick"}
:::
:::practice{id="nx-coa-14-01-q04" view="row" title="From IPC to seconds" depth="quick"}
:::
:::practice{id="nx-coa-14-01-q05" view="row" title="Pairs to check" depth="quick"}
:::

:::summary{title="On one screen"}
- A pipeline starts one instruction in a cycle at most. A superscalar core starts several.
- Speed = clock × IPC. The clock stands still, so the IPC had to grow.
- Instructions that need each other cannot run together. The longest chain sets the limit.
- The large cores of today take 6 to 8 instructions in a cycle. Checking all pairs makes more than that hard.
:::
