---
id: fixed-to-programmable
subject: coa
chapter: inside-a-gpu
title: From fixed circuits to small programs
order: 2
prerequisites: [triangle-to-pixels]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch15_gpu.py."
  - "GeForce 256, 3 and 8800: Wikipedia, GeForce 256, and Lindholm and others, NVIDIA Tesla: A Unified Graphics and Computing Architecture, 2008."
  - "GeForce 7800 GTX, 24 pixel pipelines and 8 vertex units: HotHardware, 22 June 2005."
updated: "2026-12-28"
---

A kitchen has four cooks who can only make soup, and twelve who can only make salad. Tonight everybody orders soup.

Twelve cooks watch.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A picture needs two kinds of work: placing corners and colouring pixels.
- **The obvious way:** Build a circuit for each, about one for corners to three for pixels.
- **Where it hurts:** A tree has thousands of tiny leaves: corners without end. A wall fills the screen: nothing but pixels. One half always waits.
- **The idea:** Build **one kind** of small processor that can do both, and run a small **program** on it.
:::

:::terms{#terms}
- **Fixed function:** A circuit that can do one job, fast, and nothing else.
- **Shader:** A small program that runs once for each corner or each pixel.
- **Unified:** All places can run every kind of shader.
- **Idle:** Has power, but no work.
:::

## Look at a card

This is what you would see with the cooler taken off:

:::lab{lab="card-parts"}
:::

The chip in the middle is what this chapter is about. Sixteen green fields: sixteen groups of small processors.

## Sixteen places, two ways to use them

**Picture it:** the kitchen again. Sixteen cooks who can cook everything are never all in the wrong place.

Choose a picture, then change the chip:

:::lab{lab="gpu-pool"}
:::

Look at the tree with leaves. With two kinds of places, most of the chip is dark. With one kind, all of it shines until the end.

:::machine{#fig-split spec="coa-15-split" depth="quick"}
:::

**Rule:** with fixed places, the time is set by the **fuller queue**. With equal places, only the total counts.

::::example{#ex-queues level="medium" title="Two queues" depth="quick"}
A chip has 4 places for corners and 12 for pixels. A picture has 48 corner jobs and 48 pixel jobs, one step each. How many steps does it take at least, and how many with 16 equal places?

:::step{why="Each queue by itself."}
Corners: $48 / 4 = 12$ steps. Pixels: $48 / 12 = 4$ steps.
:::

:::step{why="Both must be done, so the longer one counts."}
12 steps.
:::

:::step{why="Equal places share all jobs."}
$96 / 16 = 6$ steps.
:::

:::answer
**12 and 6.** The same silicon, half the time.
:::
::::

## How it happened

- **1999**, GeForce 256: placing corners and lighting them moves from the CPU into fixed circuits on the card.
- **2001**, GeForce 3: some stages can run small programs.
- **2005**, GeForce 7800 GTX: 8 programmable places for corners, 24 for pixels. That is one to three.
- **2006**, GeForce 8800: **128 equal processors**. Any of them does any work.

The last step was meant for games. But whoever can run any small program on 128 processors need not draw at all. Scientists noticed quickly.

::::example{#ex-usual level="easy" title="Why one to three?" depth="quick"}
In 2005 a chip had 8 places for corners and 24 for pixels. For which share of corner work was nobody idle?

:::step{why="Every place must have the same to do."}
$8 / (8 + 24) = 1/4$.
:::

:::answer
**One job in four.** For any other mixture somebody waited.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A tool that does one thing is the best tool for that thing. But a drawer full of them is mostly tools that lie there. A GPU became useful to the world on the day its parts became equal.
:::

:::world{#world}
- **Still fixed today:** Cutting triangles into pixels, packing video, following rays of light. These jobs never change, so a circuit pays.
- **Shaders in games:** The first start of a game often says “compiling shaders”. These are the small programs.
- **Weather and proteins:** They run on the same processors that colour pixels.
:::

## The next wall

Now there are many equal processors. But a processor of its own wants to be told what to do: it fetches, decodes, guesses. In a CPU core that is most of the area. If each of a **thousand** small processors had all this, there would be no room left for the sums.

:::practice{id="nx-coa-15-02-q01" view="row" title="Why did parts stand idle?" depth="quick"}
:::
:::practice{id="nx-coa-15-02-q02" view="row" title="The longer queue" depth="quick"}
:::
:::practice{id="nx-coa-15-02-q03" view="row" title="Equal places" depth="quick"}
:::
:::practice{id="nx-coa-15-02-q04" view="row" title="What is a shader?" depth="quick"}
:::
:::practice{id="nx-coa-15-02-q05" view="row" title="What stayed fixed?" depth="quick"}
:::

:::summary{title="On one screen"}
- Early graphics chips had a circuit for each stage: fast, but often half idle.
- With fixed places the fuller queue sets the time. With equal places only the total counts.
- A shader is a small program that runs once for each corner or pixel.
- In 2006 all places became equal. From then on a GPU could do more than draw.
:::
