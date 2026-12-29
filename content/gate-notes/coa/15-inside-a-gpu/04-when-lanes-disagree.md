---
id: when-lanes-disagree
subject: coa
chapter: inside-a-gpu
title: When the lanes disagree
order: 4
prerequisites: [lanes-and-warps]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch15_gpu.py."
updated: "2026-12-28"
---

“All those with blue eyes, turn left. All others, turn right.” One trainer, 32 people. Only one thing can be called out at a time.

How does the trainer do it?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** 32 lanes hear one instruction, and the program says `if`.
- **The obvious way:** Each lane goes its own way.
- **Where it hurts:** It cannot. There is only one voice.
- **The idea:** Walk **both** ways, one after the other. A **mask** says which lanes are meant.
:::

:::terms{#terms}
- **Mask:** One bit for each lane. 1: do it. 0: hold still.
- **Divergence:** The lanes of one warp want different ways.
- **Utilisation:** The share of lanes that do useful work.
:::

## Both ways are walked

**Picture it:** the trainer calls out all steps for the blue-eyed ones while the others stand. Then the other way round.

Each lane holds one pixel. Bright ones are to be dimmed, dark ones lifted. Tap a lane to change its pixel:

:::lab{lab="lanes-if"}
:::

- All alike: the other way is **skipped**. 7 instructions.
- Every other one: both ways. 11 instructions.
- **Only one differs:** also 11. One lane works, 31 watch.

**Rule:** time of an `if` in a warp = time of all ways that **at least one** lane takes.

::::example{#ex-ways level="easy" title="What does it cost?" depth="quick"}
In an `if`, the first way has 20 instructions, the second 5. How many does a warp need when 31 lanes take the second way and one the first? And when all take the second?

:::step{why="Both ways are taken by somebody."}
$20 + 5 = 25$.
:::

:::step{why="Nobody takes the first."}
$5$.
:::

:::answer
**25 and 5.** One lane made the whole warp five times slower.
:::
::::

## Put friends together

The number of bright and dark pixels is given. But who sits **with whom** in a warp is not:

:::machine{#fig-sorted spec="coa-15-sorted" depth="quick"}
:::

Nothing was taken away and no lane was added. The values were only put in another order.

## The last one decides

With a loop it is the same. A lane that has finished cannot leave:

:::machine{#fig-loops spec="coa-15-loops" depth="quick"}
:::

::::example{#ex-loop level="medium" title="A loop in a warp" depth="quick"}
In a warp of 32 lanes, 31 lanes need 10 rounds and one needs 100. What share of the lanes does useful work?

:::step{why="The warp goes on until the last one is done."}
100 rounds × 32 lanes = 3,200 places.
:::

:::step{why="Count the useful ones."}
$31 \times 10 + 100 = 410$.
:::

:::answer
$410 / 3{,}200 \approx$ **13%.** On a CPU each thread would just end.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A tour bus stops at every sight that one passenger wants to see. It is quick only when all of them want to see the same.
:::

:::world{#world}
- **Game programmers** replace `if` by arithmetic: work out both and choose.
- **Ray tracing:** Rays that fly the same way are put together first, for exactly this reason.
- **Sorting and searching in trees** is hard for a GPU: every thread goes another way.
- **Neural networks** have hardly any `if`. That is part of the next lesson.
:::

## The next wall

So a GPU wants work that is large, equal and without questions. For years this meant pictures. Then it turned out that a neural network is precisely this: the same two sums, multiply and add, billions of times. Could one build a circuit that does **only** that?

:::practice{id="nx-coa-15-04-q01" view="row" title="What does the mask do?" depth="quick"}
:::
:::practice{id="nx-coa-15-04-q02" view="row" title="Both ways" depth="quick"}
:::
:::practice{id="nx-coa-15-04-q03" view="row" title="One stranger" depth="quick"}
:::
:::practice{id="nx-coa-15-04-q04" view="row" title="Useful work" depth="quick"}
:::
:::practice{id="nx-coa-15-04-q05" view="row" title="Which program fits?" depth="quick"}
:::

:::summary{title="On one screen"}
- All lanes of a warp hear the same instruction. A mask says who acts.
- If the lanes disagree, both ways are walked, one after the other.
- One stranger in a warp costs as much as sixteen.
- A loop lasts as long as its slowest lane.
- Sorting equal threads into the same warp brings the time back.
:::
