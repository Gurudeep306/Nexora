---
id: lanes-and-warps
subject: coa
chapter: inside-a-gpu
title: Thousands of lanes, one voice
order: 3
prerequisites: [fixed-to-programmable, vectors]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch15_gpu.py."
  - "Warps, 12,288 threads and 128 processors of the GeForce 8800 Ultra: Lindholm and others, NVIDIA Tesla, 2008."
  - "GeForce RTX 5090, 170 groups of 128 lanes: NVIDIA RTX Blackwell GPU Architecture."
updated: "2026-12-28"
---

A data sheet of 2025 says: “21,760 cores”. Your CPU has eight.

Are the cores of a GPU so small, or is something else meant?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** Thousands of threads run the same small program, each on its own number.
- **The obvious way:** Give each a core of its own, with fetch, decode and everything.
- **Where it hurts:** They would all fetch the **same** instruction at the same time. A thousand decoders say the same word.
- **The idea:** One decoder for **32 lanes**. And when the lanes wait for memory, let another 32 threads use them.
:::

:::terms{#terms}
- **Thread:** One run of the small program, for one pixel or one number.
- **Lane:** An adder and a multiplier with their registers. Data sheets call it a “core”.
- **Warp:** 32 threads that go through the program together.
- **Scheduler:** Chooses which warp gets the lanes in this cycle.
:::

## One voice, 32 lanes, many warps

**Picture it:** a dentist with four chairs. While the injection works on one patient, the next one is treated. The dentist never waits, though every patient does.

This is **one** of the sixteen green fields, seen closer. The round pieces are warps, each stands for 32 threads. Begin with one warp, then give it more:

:::lab{lab="warp-turns"}
:::

- With one warp the lanes stand dark most of the time: it waits for memory.
- With eight warps somebody is nearly always ready.
- No warp became faster. But the **lanes** are busy, and all threads together are done sooner.

:::machine{#fig-turns spec="coa-15-turns" depth="quick"}
:::

**Rule:** a CPU makes the wait **short**, with large caches and good guesses. A GPU makes the wait **not matter**, with enough other work.

::::example{#ex-hide level="medium" title="How many warps hide the wait?" depth="quick"}
Each warp does 4 instructions and then waits 36 cycles for memory, again and again. In each cycle one warp gives one instruction. How many warps keep the lanes always busy?

:::step{why="One round of one warp."}
$4 + 36 = 40$ cycles, and the lanes work in 4 of them.
:::

:::step{why="The others must fill the rest."}
$40 / 4 = 10$ warps.
:::

:::answer
**10 warps, that is 320 threads** for 32 lanes. This is why a GPU wants thousands of threads: not to be fast, but never to run out of work.
:::
::::

## Count again

A GeForce RTX 5090 of 2025 has 170 groups with 128 lanes each: $170 \times 128 = 21{,}760$. That is the number on the data sheet.

::::example{#ex-count level="easy" title="Compare like with like" depth="quick"}
A CPU has 8 cores. Each has 2 vector units with 8 lanes. How many lanes is that, and how many times more has the GPU above?

:::step{why="Count lanes on both sides."}
$8 \times 2 \times 8 = 128$ lanes.
:::

:::step{why="Divide."}
$21{,}760 / 128 = 170$.
:::

:::answer
**128 lanes, and 170 times more.** Still a lot, but not 2,720 times as “8 cores against 21,760 cores” sounds. And each CPU lane has about twice the clock.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A CPU is a sports car: one passenger, as soon as possible. A GPU is a railway: each journey takes longer, but thousands arrive in every hour.
:::

:::world{#world}
- **Registers:** Every waiting warp keeps its numbers on the chip. So a GPU has more room for registers than for the first cache.
- **2006 already:** The GeForce 8800 Ultra kept 12,288 threads for its 128 lanes.
- **Other names:** AMD says “wavefront”, Apple “SIMD group”. The idea is the same.
- **In your CPU:** Hyper-threading is the same trick with two threads.
:::

## The next wall

32 threads hear one instruction. That is fine as long as all want the same. But programs contain **if**. What does the one voice say when half of the lanes want to go left and the other half right?

:::practice{id="nx-coa-15-03-q01" view="row" title="What is a “core” here?" depth="quick"}
:::
:::practice{id="nx-coa-15-03-q02" view="row" title="Lanes on a chip" depth="quick"}
:::
:::practice{id="nx-coa-15-03-q03" view="row" title="Hide the wait" depth="quick"}
:::
:::practice{id="nx-coa-15-03-q04" view="row" title="Fewer warps" depth="quick"}
:::
:::practice{id="nx-coa-15-03-q05" view="row" title="CPU or GPU?" depth="quick"}
:::

:::summary{title="On one screen"}
- One instruction drives 32 lanes. The 32 threads on them are a warp.
- A warp that waits for memory makes room for another one.
- Warps needed = (work + wait) / work.
- A “core” in a GPU data sheet is a lane, not a core like in a CPU.
- A CPU shortens the wait, a GPU fills it.
:::
