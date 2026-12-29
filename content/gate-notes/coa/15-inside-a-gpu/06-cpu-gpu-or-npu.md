---
id: cpu-gpu-or-npu
subject: coa
chapter: inside-a-gpu
title: CPU, GPU or NPU?
order: 6
prerequisites: [ai-and-matrices]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch15_gpu.py."
  - "PCI Express 5, 16 lanes: Wikipedia, PCI Express."
  - "Memory of the GeForce RTX 5090: NVIDIA RTX Blackwell GPU Architecture."
  - "The speeds in the lab are round numbers for a model, not measurements."
updated: "2026-12-28"
---

A lorry carries a thousand times more than you do. Do you order one to bring you a glass of water?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** One laptop, three or four processors. Each is the best at something.
- **The obvious way:** Take the one with the most sums per second.
- **Where it hurts:** It has to be woken, told what to do, and perhaps given a copy of the data. That can take longer than the job.
- **The idea:** Count the **whole** time: start, way there, work, way back.
:::

:::terms{#terms}
- **CPU:** Few fast cores. Starts at once, can do everything.
- **GPU:** Many lanes. Wants thousands of equal threads.
- **NPU:** Grids for matrices. Can do little else, and needs little power.
- **PCI Express:** The way from the main board to a card.
- **Shared memory:** CPU and GPU read the same chips. Nothing is copied.
:::

## Give the job to somebody

Choose the size of the job and see who should do it. The numbers are round ones for a computer of 2026:

:::lab{lab="who-computes"}
:::

- **Few numbers:** the CPU is done before the others are awake.
- **Many numbers, one sum each:** the way from memory is the limit. A thousand lanes do not help.
- **Many numbers, many sums each:** the card wins, although all numbers have to travel there and back.
- Now let **energy** count instead of time. The NPU, never the first, suddenly wins.

**Rule:** a job is worth sending when the time saved is more than start **plus** way.

::::example{#ex-send level="medium" title="Is it worth the way?" depth="quick"}
A job takes 40 ms on the CPU. The card does it in 1 ms, but 0.6 GB must go there and 0.6 GB back. The way carries 60 GB/s. Who is first?

:::step{why="The way, both directions."}
$1.2 / 60 = 0.02$ s = 20 ms
:::

:::step{why="Everything on the card."}
$20 + 1 = 21$ ms
:::

:::answer
**The card, with 21 ms against 40.** Forty times faster at the work, but not even twice as fast for you.
:::
::::

## Stay where you are

:::machine{#fig-way spec="coa-15-way" depth="quick"}
:::

The way into a card is about 63 GB a second in each direction (PCI Express 5, 16 lanes). The memory **on** a large card gives 1,792 GB a second. That is about 28 times as much. So whoever is there should stay there.

::::example{#ex-share level="medium" title="Only a part can be sent" depth="quick"}
A program takes 10 s. 9 s of it can go to a GPU, which is 30 times faster at it. How long does the program take now?

:::step{why="One second stays on the CPU."}
$1 + 9 / 30 = 1.3$ s
:::

:::answer
**1.3 s, 7.7 times faster**, not 30 times. The part that stays decides. This is Amdahl's law, which you know from the GATE part.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
Three ways to move house. Your hands: at once, but little. A van: you must fetch it first. A goods train: unbeatable, if you have enough and live at the station.
:::

:::world{#world}
- **Laptop chips:** CPU, GPU and NPU lie on one piece of silicon and share the memory. Nothing travels.
- **Video calls:** The NPU blurs the background for an hour, and the fan stays silent.
- **Training a large network:** Thousands of cards, and the weights never leave them. The cards talk to each other over ways of their own.
- **A spreadsheet:** Nobody wakes the GPU for a hundred cells.
:::

## The next wall

Look at the lab once more: with one sum for each number, all processors were nearly equally slow. None of them was short of adders. They were waiting for **memory**. The next chapter is about that.

:::practice{id="nx-coa-15-06-q01" view="row" title="Who does which job?" depth="quick"}
:::
:::practice{id="nx-coa-15-06-q02" view="row" title="There and back" depth="quick"}
:::
:::practice{id="nx-coa-15-06-q03" view="row" title="When does it pay?" depth="quick"}
:::
:::practice{id="nx-coa-15-06-q04" view="row" title="Only a part" depth="quick"}
:::
:::practice{id="nx-coa-15-06-q05" view="row" title="Shared memory" depth="quick"}
:::

:::summary{title="On one screen"}
- CPU: at once and anything. GPU: large and equal. NPU: matrices with little energy.
- Total time = start + way there + work + way back.
- Small jobs stay on the CPU. Few sums for each number: memory is the limit, not the adders.
- Data that is on the card should stay there.
- In a laptop chip all of them share one memory.
:::
