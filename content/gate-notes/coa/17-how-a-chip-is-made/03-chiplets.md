---
id: chiplets
subject: coa
chapter: how-a-chip-is-made
title: One processor, several chips
order: 3
prerequisites: [sand-to-chip]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch17_fab.py."
  - "Rules for the share of good chips: University of Rochester course notes, Yield models."
  - "The areas of AMD's first EPYC, and what AMD says it saved: Tom's Hardware, 2017."
  - "Copper on copper in 3D V-Cache, and the distance of contacts: WikiChip Fuse."
updated: "2026-12-28"
---

You bake one huge biscuit that covers the whole tray. A fly lands on it. All is lost.

Next time you bake a hundred small ones. A fly lands again. You throw **one** away.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** We want ever larger processors. But a large chip is seldom whole, and it can never be larger than one print.
- **The obvious way:** Make the factory cleaner. 
- **Where it hurts:** That is done already, and each small gain takes years.
- **The idea:** Cut the processor into **small chips**, test each one, and join the good ones so closely that they work as one.
:::

:::terms{#terms}
- **Die:** The bare piece of silicon, cut out of the wafer.
- **Yield:** The share of dies that work.
- **Fault density:** Faults for each square centimetre.
- **Chiplet:** A small die that is one part of a processor.
- **Interposer:** A plate of silicon that only carries wires between chiplets.
- **Known good die:** One that was tested before it was built in.
:::

## The same dust, other biscuits

**Picture it:** rain falls on tiles. The larger a tile, the harder it is to find one that stayed dry.

Each white point is a fault. They stay in the same places while you change the size of the chips:

:::lab{lab="wafer-yield"}
:::

:::machine{#fig-yield spec="coa-17-yield" depth="quick"}
:::

**Rule:** yield $\approx e^{-A \cdot D}$, with $A$ the area in cm² and $D$ the faults per cm².

::::example{#ex-yield level="medium" title="Large and small" depth="quick"}
A chip of 6 cm² has a yield of 50%. What is the yield of a chip of 2 cm² from the same factory?

:::step{why="The large chip is three small ones side by side. It is good only if all three are."}
$y^3 = 0.5$
:::

:::step{why="Take the third root."}
$y = 0.5^{1/3} \approx 0.79$
:::

:::answer
**About 79%.** No fault went away. The small chips only lose less with each one.
:::
::::

## Does it pay?

In 2017 AMD sold a server processor made of four equal chips. AMD said that one large chip would have had 777 mm², and that the four have 213 mm² each. Let us work it out:

:::machine{#fig-split spec="coa-17-split" depth="quick"}
:::

AMD itself spoke of **41% lower cost**. Our small sum comes close to it.

There is more to win. Each part can be made where it fits best: the cores in the newest process, the wires to the outside in an old and cheap one. And the same small chip serves in a cheap processor (one of them) and in a dear one (eight of them).

## Lift the lid

:::lab{lab="chiplet-parts"}
:::

## The price: they must talk

On one chip, a wire to the neighbour costs almost nothing. Between two chips it is longer, needs more energy, and there are fewer of them. Everything depends on how **close** the contacts can stand:

:::machine{#fig-contacts spec="coa-17-contacts" depth="quick"}
:::

**Rule:** contacts $p$ µm apart give $(1000 / p)^2$ on a square millimetre. Half the distance gives four times as many.

::::example{#ex-cache level="medium" title="A chip on a chip" depth="quick"}
A cache chip of 36 mm² lies on a processor, copper on copper, with contacts 12.5 µm apart. How many are there?

:::step{why="On one square millimetre."}
$(1000 / 12.5)^2 = 80^2 = 6400$
:::

:::step{why="On all of it."}
$36 \times 6400 = 230{,}400$
:::

:::answer
**About 230,000 contacts.** AMD has sold such a cache chip of 64 MB since 2022. No main board could ever have so many wires between two parts.
:::
::::

## Test before you join

:::machine{#fig-tested spec="coa-17-tested" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A mosaic instead of one large painted tile. A broken stone is replaced before it goes into the wall. But the joints must be so fine that nobody sees them.
:::

:::world{#world}
- **Desktop and server processors:** Many of today's are several chips under one lid.
- **AI accelerators:** Two very large chips and a ring of memory stacks on one plate of silicon.
- **The 6-core and the 8-core:** Sometimes the same chip. If a core was hit, it is switched off, and the chip is sold as the smaller model. So a fault is not always the end.
:::

## The next wall

Now the processor is built: many cores, on many chips, in one package. They can compute faster than ever. But the numbers they need lie in the main memory, and that is far away. Who feeds them?

:::practice{id="nx-coa-17-03-q01" view="row" title="Why cut it up?" depth="quick"}
:::
:::practice{id="nx-coa-17-03-q02" view="row" title="From the large to the small" depth="quick"}
:::
:::practice{id="nx-coa-17-03-q03" view="row" title="Four at once, untested" depth="quick"}
:::
:::practice{id="nx-coa-17-03-q04" view="row" title="How many contacts?" depth="quick"}
:::
:::practice{id="nx-coa-17-03-q05" view="row" title="What is true of chiplets?" depth="quick"}
:::

:::summary{title="On one screen"}
- Yield $\approx e^{-A \cdot D}$: the larger the chip, the fewer are whole.
- Four small chips need a little more silicon than one large one, but far less is thrown away.
- Each part can be made in the process that suits it, and be used in several products.
- The price is the way between them. Contacts for each mm²: $(1000 / p)^2$ for a distance of $p$ µm.
- Test first, then join. Untested, the shares of all chips multiply.
:::
