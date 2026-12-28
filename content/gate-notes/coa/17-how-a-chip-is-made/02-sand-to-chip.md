---
id: sand-to-chip
subject: coa
chapter: how-a-chip-is-made
title: From sand to chip
order: 2
prerequisites: [transistor-today]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch17_fab.py."
  - "Steps, layers and time: ASML, How microchips are made, and The semiconductor manufacturing process in six steps."
  - "The light source with tin drops: ASML, Light and lasers. Mirrors, field and opening: Wikipedia, EUV lithography."
  - "Purity of silicon: SemiconductorX, Wafer production."
updated: "2026-12-28"
---

A chip has billions of transistors and kilometres of wire. If somebody placed one part every second, day and night, sixteen billion would take **500 years**.

A factory makes the whole wafer in some months, with hundreds of chips on it. How?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** Far too many parts, and far too small for any tool.
- **The obvious way:** Draw them one after the other with a very fine beam.
- **Where it hurts:** Even a billion points a second would take days for one wafer, with many layers.
- **The idea:** **Print** it, like a newspaper. All parts of one layer at once, with light. Then the next layer on top.
:::

:::terms{#terms}
- **Wafer:** The round disc of silicon on which the chips are made. Usually 300 mm across.
- **Lithography:** Printing with light.
- **Mask:** The picture of one layer, which the light carries to the wafer.
- **Resist:** A lacquer that light changes.
- **Etching:** Taking away what is not protected.
- **EUV:** Extreme ultraviolet light, 13.5 nm.
- **Fab:** The factory.
:::

## It begins with sand

:::lab{lab="sand-parts"}
:::

Why so clean? One wrong atom in the wrong place changes how silicon conducts. So the silicon is cleaned until only about one atom in a **billion** is a stranger. Written as a share, that is 99.9999999%, nine nines.

## Eight small steps

**Picture it:** you want to paint stripes on a wall. You put tape on it, cut the stripes out of the tape, paint over everything, and pull the tape off. A chip is made in the same way, only that light cuts the tape.

Below is a corner of a wafer, a few wires wide. Let it run. Then put the **second mask beside its place** and see what becomes of the connections:

:::lab{lab="print-layers"}
:::

These eight steps come again for each layer. A chip can have **up to a hundred layers**. At the bottom lie the transistors, where a further step shoots foreign atoms into the silicon on purpose. Above them come only wires. From sand to a tested chip it takes months.

## Why light?

:::machine{#fig-print spec="coa-17-print" depth="quick"}
:::

**Rule:** the time of a print does not depend on how much is in the picture.

::::example{#ex-field level="easy" title="How many in one print?" depth="quick"}
The machine lights a field of 26 × 33 mm at a time, then moves on. A phone chip has 13 × 8 mm. How many chips does one print make?

:::step{why="Along the short side."}
$26 / 13 = 2$
:::

:::step{why="Along the long side, only whole ones."}
$33 / 8 = 4.1$, so $4$.
:::

:::answer
**8 chips with one print.** And no single chip can be larger than the field: $26 \times 33 = 858$ mm².
:::
::::

## Finer light

With a thick brush you cannot draw a fine line. The brush here is the **wavelength** of the light.

:::machine{#fig-finest spec="coa-17-finest" depth="quick"}
:::

Light of 193 nm printed chips for many years. For the finest layers it had to be done two or four times for one layer, each time a little beside. Then came light of **13.5 nm**. It does not exist on Earth in any usable amount, so a machine must make it:

:::lab{lab="euv-parts"}
:::

::::example{#ex-mirrors level="medium" title="What the mirrors swallow" depth="quick"}
Each mirror gives back 70% of the light. The light meets 6 of them. How much arrives?

:::step{why="Each mirror takes its share of what the one before has left."}
$0.7^6 \approx 0.118$
:::

:::answer
**About 12%.** With glass lenses it would be nothing at all: every material swallows this light, even air.
:::
::::

## A thousand steps without a slip

:::machine{#fig-chain spec="coa-17-chain" depth="quick"}
:::

That is why people in a fab wear suits that cover all but their eyes. The suit does not protect them from the chips. It protects the chips from **them**: one flake of skin is as large as thousands of transistors.

:::intuition{#picture title="Keep this picture" depth="quick"}
A chip is a book in which each page is printed on top of the one before, and all pages must fit to a few atoms. Nobody writes the letters. Somebody makes the printing plates, once.
:::

:::world{#world}
- **Why designs are expensive:** A set of masks costs a fortune, however many chips are printed. So a chip pays only if very many people buy it.
- **Why old chips are cheap:** Their fabs are paid for, and their layers are fewer and coarser.
- **Few can do it:** One company, ASML in the Netherlands, builds the machines for EUV. A few companies in the world run them for the finest chips.
:::

## The next wall

The wafer is finished. But somewhere a grain of dust fell on it, and somewhere a line broke. The larger a chip, the more likely it was **hit**. And the processors we want are larger every year.

:::practice{id="nx-coa-17-02-q01" view="row" title="In the right order" depth="quick"}
:::
:::practice{id="nx-coa-17-02-q02" view="row" title="The finest line" depth="quick"}
:::
:::practice{id="nx-coa-17-02-q03" view="row" title="Only mirrors" depth="quick"}
:::
:::practice{id="nx-coa-17-02-q04" view="row" title="Three mirrors" depth="quick"}
:::
:::practice{id="nx-coa-17-02-q05" view="row" title="Chips in a field" depth="quick"}
:::

:::summary{title="On one screen"}
- Sand becomes silicon, silicon one large crystal, the crystal is sawn into wafers.
- One layer: glass, resist, light, develop, etch, clean, copper, polish. Then again, up to a hundred times.
- Light prints all parts of a field at once. That is why billions of transistors can be cheap.
- Finest line $R = k \cdot$ wavelength $/$ opening. EUV has 13.5 nm and needs mirrors in a vacuum.
- Each layer must stand exactly on the one below. The shares of all steps multiply.
:::
