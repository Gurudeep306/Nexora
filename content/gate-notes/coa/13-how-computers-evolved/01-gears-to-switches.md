---
id: gears-to-switches
subject: coa
chapter: how-computers-evolved
title: From gears to switches
order: 1
prerequisites: []
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch13_steps.py."
  - "Pascal's machine: Computer History Museum, computerhistory.org/revolution/calculators/1/47. Analytical Engine: computerhistory.org/babbage/engines."
  - "Z3: zuse.zib.de/z3. Mark I: Carnegie Mellon 15-292, Computers in WWII. ENIAC: Penn Engineering, engineering.upenn.edu/about/history-heritage/eniac."
updated: "2026-12-28"
---

Add 25 and 17 in your head. You kept a 2, carried a 1, and remembered both. Now do it a million times without a mistake.

Nobody can. For three hundred years people looked for something that could stand in for that small act: **hold a digit, and carry**.

Scope: **extra, not asked in GATE**. This chapter tells how the machine of this course came to be, one wall at a time.

:::why{#why}
- **The problem:** Tables for ships, taxes and guns need millions of additions, and every one of them must be right.
- **The obvious way:** Fill a room with people who calculate. That was a job, and its name was **computer**.
- **Where it hurts:** People are slow and get tired. At ten seconds an addition, a million of them take one person 115 days without sleep.
- **The idea:** Find a thing that can stand in a few clearly different positions. Let the position be the digit, and let the thing itself push the next one.
:::

:::terms{#terms}
- **Digit wheel:** A wheel with ten positions, 0 to 9.
- **Carry:** What moves on to the next place when a place is full.
- **Relay:** A switch closed by a small magnet that pulls on a piece of iron.
- **Valve (vacuum tube):** A switch in a glass bulb. Electrons cross it, or are held back.
- **Mill and store:** Babbage's words for the part that calculates and the part that remembers.
:::

## A digit you can touch

In 1642 a young man named Blaise Pascal began to build a machine for his father, who worked with taxes all day. Its heart is this. Turn the ones past 9:

:::lab{lab="carry-wheels"}
:::

- One wheel holds one digit. Its **position** is the memory.
- Turning is adding. Seven places on means plus 7.
- When a wheel goes from 9 to 0, a finger under it pushes a small star, and the star turns the next wheel one place on. The machine carries **by itself**. Tap **Look inside** to watch it.

Try **199 + 1**. One push at the right moves all three wheels. Each carry waits for the one before it, and that is still a problem in the adders of today.

## The first plan of a whole computer

A calculator adds what you give it. In 1834 Charles Babbage wanted more: a machine that does a whole list of steps alone. He called it the **Analytical Engine**.

- A **store** for numbers and a **mill** that calculates, kept apart.
- **Punched cards** that say what to do next.
- It could repeat steps, and choose between two ways by a result.

That is memory, arithmetic, control and input, a hundred years early. It was never finished. The plan was right, but it was made of thousands of gears.

:::intuition{#picture title="Keep this picture" depth="quick"}
A computer needs only one kind of thing in great numbers: something that stands in **one of a few states** and can **change another one like it**.

A gear can do it, a relay can do it, a valve can do it. The whole history of computers is the search for a faster, smaller and cheaper one.
:::

:::world{#world}
- **An old car:** The counter of kilometres is a row of digit wheels. Watch it go from 099999 to 100000.
- **A clock tower:** 60 minutes push the hour on by one. That is a carry too.
- **The click under the dashboard:** The indicator of many cars still clicks because of a relay, or copies its sound.
- **A guitar amplifier:** Some still use valves. You can see them glow at the back.
:::

## A switch that moves another switch

**Picture it:** a wheel has weight. To add faster you must turn it faster, and one day the teeth break. An electric current has almost no weight. So let a current hold the digit: on or off. All you need is a switch that is moved by a current instead of a finger.

- On and off are only **two** states, so numbers are written in base 2. Two states are easy to tell apart.
- The output of one switch can be the input of the next. That is all it takes to build an adder.

First the thing itself. This is a relay of a telephone exchange, the kind of part the first automatic computers were made of:

:::lab{lab="relay-parts"}
:::

And this is what it does in a circuit, beside a valve:

:::machine{#fig-switch spec="coa-13-switch" depth="quick"}
:::

**Rule:** the speed of a machine is the speed of its slowest moving part. Gears move brass, relays move a bit of iron, valves move only electrons.

::::example{#ex-z3 level="easy" title="How long is a million?" depth="quick"}
The Z3 of 1941 needed 0.8 seconds for one addition. How long does it take for a million?

:::step{why="One after the other, so multiply."}
$1{,}000{,}000 \times 0.8 = 800{,}000$ seconds.
:::

:::step{why="A day has 86,400 seconds."}
$800{,}000 / 86{,}400 \approx 9.3$ days.
:::

:::answer
**9 days and 6 hours**, day and night. A person at 10 seconds each needs over 115 days.
:::
::::

## The same job for every machine

**Picture it:** line them all up and give them one job: a million additions. The person starts, then the relays, then the wheels and shafts, then the valves. How far apart are they at the end?

:::machine{#fig-race spec="coa-13-race" depth="quick"}
:::

- From the person to the relays: about 13 times faster.
- From relays to valves, only four years later: **4,000 times**.
- “First computer” has no single answer. The Z3 was programmable and worked with relays. ENIAC was electronic and general. The next lesson has another first.

::::example{#ex-eniac level="medium" title="From 9 days to 3 minutes" depth="quick"}
ENIAC adds in 200 µs. How many times faster than the Z3 is that, and how long does the million take?

:::step{why="Divide the two times. Use the same unit."}
$0.8 / 0.0002 = 4{,}000$ times faster.
:::

:::step{why="Multiply by the number of additions."}
$1{,}000{,}000 \times 0.0002 = 200$ seconds.
:::

:::answer
**4,000 times faster: 3 minutes 20 seconds** instead of 9 days.
:::
::::

## The next wall

ENIAC finished in minutes. Then somebody came with a different problem, and the fast machine stood still for days. Why? That is the [next lesson](lesson:stored-program).

:::practice{id="nx-coa-13-01-q01" view="row" title="What makes a carry?" depth="quick"}
:::
:::practice{id="nx-coa-13-01-q02" view="row" title="Why two states?" depth="quick"}
:::
:::practice{id="nx-coa-13-01-q03" view="row" title="A thousand additions on the Mark I" depth="quick"}
:::
:::practice{id="nx-coa-13-01-q04" view="row" title="Which is faster, and by how much?" depth="quick"}
:::
:::practice{id="nx-coa-13-01-q05" view="row" title="What did Babbage plan?" depth="quick"}
:::

:::summary{title="On one screen"}
- A digit needs a thing with a few clear states. A carry needs one such thing to move the next.
- Pascal's wheels carry by themselves. Babbage planned store, mill and punched cards in 1834.
- Relays move iron, valves move only electrons: 4,000 times faster in four years.
- On and off are two states, so the numbers became binary.
- A machine is as fast as its slowest moving part.
:::
