---
id: open-a-laptop
subject: coa
chapter: todays-computer
title: From a laptop to one transistor
order: 1
prerequisites: [the-power-wall]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, models and pictures; every number is worked out and checked by _checks/coa/ch18_open_a_laptop.py."
  - "Transistors and area of the chip: Apple M1, as in docs/gate/coa/BEYOND.md (`m1`). Sizes below the core are worked out from its average density."
  - "The models are in scripts/coa/parts/, the live scene in client/src/motion/computer/live/."
updated: "2026-12-29"
---

You type `25 + 17` and the screen says `42`. Somewhere below the keys, something added.

Where exactly? Not "in the processor". Which **thing** moved, and how large is it?

Scope: **extra, not asked in GATE**. It uses the adder and the NAND gate of the GATE part, and shows where they are in a real machine.

:::why{#why}
- **The problem:** A computer is drawn as five boxes in every book. The machine on your table shows none of them.
- **The obvious way:** Unscrew it and look.
- **Where it hurts:** You find black squares. Behind each one is a world a thousand times smaller, and no eye and no light microscope gets to the end of it.
- **The idea:** Go in one step at a time. At each stop, take the **one part** that brings you closer to the addition, and leave the rest.
:::

:::terms{#terms}
- **Main board:** The plate that carries the chips and joins them with copper.
- **Package:** The housing of a chip: it feeds it and leads its wires out.
- **Chip (die):** The bare piece of silicon with the circuits.
- **Core:** One complete processor. A chip has several.
- **Gate:** A few transistors that answer one tiny question, such as "not both?".
- **Transistor:** A switch that is closed by a voltage.
- **Micrometre (µm), nanometre (nm):** A thousandth of a millimetre, and a thousandth of that.
:::

## The way in

**Picture it:** you fly over a country at night. First you see its shape, then a city, a street, a house, a window, and a hand on a light switch.

Travel in yourself. Write a small program, press **Run**, and go inside while it works. Tap a part to read what it does:

:::lab{lab="inside-the-computer"}
:::

Try this:

1. Run the program and stay at the **core**. Each instruction is fetched, decoded and calculated there, one step after the other.
2. Go down to the **adder** and change the two numbers in the program. The columns that light up are the ones that give a 1.
3. At the **transistor**, step through the program. The gate gets a 1 or a 0, and the switch closes or opens. That is the hand on the light switch.

**Rule:** a computer is the same trick, stacked. Switches make gates, gates make an adder, an adder and its helpers make a core, and cores with memory make a computer.

The four lowest stops are one true calculation: the numbers of your program, their bits, the gates of one bit, the switches of one gate. The core is simplified: a real one works on many instructions at once, and here you see one at a time.

:::intuition{#build-up}
Nobody at any stop needs to know the whole. The transistor does not know that it adds. The adder does not know about the keyboard.

Each level only trusts the one **below** it to do its small job. That is how a few people at a time can build something with sixteen billion parts.
:::

## What the black squares do

You saw them on the board. They are the five parts of every computer again:

| Part of every computer | Where it is in a laptop |
|---|---|
| Input | keyboard, touchpad, Wi-Fi, USB |
| Output | screen, sound chip, Wi-Fi, USB |
| Memory | registers and caches in the chip, main memory beside it, flash storage on the board |
| Control | the parts of a core that fetch, guess and sort |
| Arithmetic | adders and multipliers in CPU, GPU and neural engine |

Two things surprise most people:

- **Most of the laptop is battery.** The computer itself is the narrow board.
- **Most of a core does not calculate.** It finds work, guesses and remembers, so that the adders never wait.

## How small is the last stop?

The chip in the pictures is built like Apple's M1 of 2020: 16 billion transistors on about 120 mm².

::::example{#ex-density level="medium" title="How much room does one transistor have?" depth="quick"}
16 billion transistors share 120 mm². How wide is the square that one of them gets?

:::step{why="Area for all, divided by their number."}
$\frac{120 \text{ mm}^2}{16 \times 10^9} = 7.5 \times 10^{-9} \text{ mm}^2$.
:::

:::step{why="A millimetre is a million nanometres, so a square millimetre is 10¹² square nanometres."}
$7.5 \times 10^{-9} \times 10^{12} = 7500 \text{ nm}^2$.
:::

:::step{why="The side of a square is the root of its area."}
$\sqrt{7500} \approx 87 \text{ nm}$.
:::

:::answer
**About 87 nm** on each side, with its share of the wires. The switch itself is smaller.
:::
::::

::::example{#ex-map level="easy" title="The laptop as large as a city" depth="quick"}
Blow the laptop up from 30 cm until one transistor, 87 nm, is 1 cm wide. How long is the laptop?

:::step{why="By how much is everything enlarged?"}
$\frac{1 \text{ cm}}{87 \text{ nm}} = \frac{10^{-2}}{87 \times 10^{-9}} \approx 115{,}000$.
:::

:::step{why="The laptop grows by the same factor."}
$0.3 \text{ m} \times 115{,}000 \approx 34{,}500 \text{ m}$.
:::

:::answer
**About 34 km**: a large city from end to end, tiled with switches the size of a fingernail.
:::
::::

:::world{#where}
- **"Unified memory":** Main memory sits in the same package as the chip, as at the third stop. The wires are short, and CPU and GPU share it.
- **"SoC" (system on a chip):** The fourth stop. CPU, GPU, neural engine and video are blocks on one piece of silicon.
- **"2 nm" and "3 nm":** Names of a way to make chips. Nothing on the chip has to be that long.
- **Repair:** A dead battery is a new battery. A dead memory chip in the package usually means a new board.
:::

## Where to go from here

You have seen where the addition happens. The next lessons ask how the parts work together: who starts them when you press the power button, and what a key press meets on its way to the screen.

:::practice{id="nx-coa-18-01-q01" view="row" title="What is inside what?" depth="quick"}
:::
:::practice{id="nx-coa-18-01-q02" view="row" title="Which part is the largest?" depth="quick"}
:::
:::practice{id="nx-coa-18-01-q03" view="row" title="Which column lights up?" depth="quick"}
:::
:::practice{id="nx-coa-18-01-q04" view="row" title="A gate and its switches" depth="quick"}
:::
:::practice{id="nx-coa-18-01-q05" view="row" title="Room for four cores" depth="quick"}
:::

:::summary{title="On one screen"}
- The way in: laptop, board, package, chip, core, adder, one bit, gate, transistor.
- Each level is built only from the one below it.
- The laptop is mostly battery, and a core is mostly control and memory.
- On a chip like the M1, one transistor has a square of about **87 nm** on each side.
- Laptop to transistor: more than **three million** times narrower.
:::
