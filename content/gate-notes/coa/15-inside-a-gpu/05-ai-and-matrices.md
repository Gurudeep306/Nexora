---
id: ai-and-matrices
subject: coa
chapter: inside-a-gpu
title: Matrices, and a grid that eats them
order: 5
prerequisites: [when-lanes-disagree]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch15_gpu.py."
  - "First TPU: Jouppi and others, In-Datacenter Performance Analysis of a Tensor Processing Unit, 2017."
  - "Network of 2012 with two graphics cards: Wikipedia, AlexNet."
updated: "2026-12-28"
---

You show a phone a leaf, and it says “neem”. Nobody has written down what a neem leaf looks like.

What does the chip do in that moment?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A neural network asks thousands of small units: how well does this picture fit what you know?
- **The obvious way:** Work out each unit one after the other.
- **Where it hurts:** One look at one picture takes hundreds of millions of multiplications. A chatbot needs far more for a single word.
- **The idea:** All of it is **multiply, then add**. So build a grid that does nothing else, and let the numbers flow through it.
:::

:::terms{#terms}
- **Weight:** A number that says how much an input counts, and in which direction.
- **Neuron:** Multiplies its inputs by its weights and adds up.
- **Matrix:** A table of numbers. The weights of many neurons, side by side.
- **Systolic:** Numbers move one cell further in each tick, like blood with each heartbeat.
- **Training:** Changing the weights a little, again and again, until the answers are right.
:::

## One neuron

**Picture it:** a stencil laid over a drawing. Points that show through count for, points under the card count against.

:::machine{#fig-neuron spec="coa-15-neuron" depth="quick"}
:::

Show it the other shapes. The sum is a **degree of fit**, no more.

::::example{#ex-neuron level="easy" title="A small neuron" depth="quick"}
Inputs $1, 0, 1, 1$. Weights $2, 5, -1, 3$. What is the sum?

:::step{why="Multiply the pairs."}
$2, 0, -1, 3$
:::

:::step{why="Add."}
$2 + 0 - 1 + 3 = 4$
:::

:::answer
**4.** The weight 5 had no say, because its input was 0.
:::
::::

## Three neurons in silicon

Now three neurons as a piece of a chip: three rows, nine cells each. Every cell keeps one weight. Set the points and let them run in:

:::lab{lab="shape-grid"}
:::

- A point goes **down** through all three rows. It is fetched from memory once and used three times.
- A sum goes to the **right** and collects one product in each cell.
- Nobody fetches an instruction, nobody decodes, nobody writes a result in between.

Set a shape that is none of the three. The grid still answers: it says what fits **best**, not what is true.

## Why a grid pays

:::machine{#fig-grow spec="coa-15-grow" depth="quick"}
:::

**Rule:** two $n \times n$ matrices need $n^3$ multiplications. A grid of $n \times n$ cells is done after $3n - 2$ ticks.

::::example{#ex-tpu level="medium" title="The first TPU" depth="quick"}
Google's first TPU had a grid of 256 × 256 multipliers at 700 MHz. Each cell multiplies and adds in every tick. How many operations a second is that?

:::step{why="Count the cells."}
$256 \times 256 = 65{,}536$
:::

:::step{why="Two operations in each cell and tick."}
$65{,}536 \times 2 \times 700 \times 10^6 \approx 92 \times 10^{12}$
:::

:::answer
**About 92 trillion a second.** That is the number Google published in 2017.
:::
::::

## How the GPU came to it

In 2012 three researchers in Toronto trained a network with 60 million weights to name what is on a photo. They used **two graphics cards for gamers** and let them run for five to six days. It won a large competition by a wide margin. The cards were not made for this. But the work was large, equal and without questions.

Since then GPUs have grids for matrices inside their groups of lanes, and phones and laptops have a block of their own for it, the **NPU**.

:::intuition{#picture title="Keep this picture" depth="quick"}
People in a chain pass buckets to a fire. Nobody runs, each bucket goes one step at a time. And yet water arrives at the end in every second.
:::

:::world{#world}
- **Small numbers:** 8 bits for a weight are often enough. More multipliers fit, and less has to be moved.
- **Chatbots:** For every word nearly all weights go through such grids. The weights must come from memory, and that is often the limit.
- **Photos:** Blurring the background and reading text in pictures run on the NPU.
- **Games:** Some work out only a part of the pixels, and a small network fills in the rest.
:::

## The next wall

Now one laptop has three kinds of processors: a CPU, a GPU and an NPU. Perhaps a graphics card as well. Your program has a job. Who should do it?

:::practice{id="nx-coa-15-05-q01" view="row" title="What a neuron does" depth="quick"}
:::
:::practice{id="nx-coa-15-05-q02" view="row" title="A sum by hand" depth="quick"}
:::
:::practice{id="nx-coa-15-05-q03" view="row" title="How many products?" depth="quick"}
:::
:::practice{id="nx-coa-15-05-q04" view="row" title="Ticks of a grid" depth="quick"}
:::
:::practice{id="nx-coa-15-05-q05" view="row" title="Why is a grid fast?" depth="quick"}
:::

:::summary{title="On one screen"}
- A neuron multiplies inputs by weights and adds up. The sum says how well they fit.
- A layer of neurons is a matrix. $n \times n$ matrices need $n^3$ products.
- In a systolic grid numbers move one cell a tick. Each is fetched once and used many times.
- The grid needs $3n - 2$ ticks instead of $n^3$.
- It is fast because it leaves out everything else: no fetching, no deciding.
:::
