---
id: the-power-wall
subject: coa
chapter: how-computers-evolved
title: Why clocks stopped rising
order: 6
prerequisites: [cpu-on-a-chip]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch13_steps.py."
  - "Scaling: Wikipedia, Dennard scaling. The end of the 4 GHz Pentium 4: Computerworld, November 2004."
  - "The rules of the figures are in client/src/motion/computer/beyond/rules/scaling.ts."
updated: "2026-12-28"
---

In 1978 a processor ran at 5 million ticks a second. In 2004 one ran at 3.8 **billion**. If that had gone on, your laptop would run at hundreds of billions today.

It runs at three to five. What happened in 2004?

Scope: **extra, not asked in GATE**. It explains why your processor has several cores.

:::why{#why}
- **The problem:** Everybody wants programs to run faster, every year.
- **The obvious way:** Shrink the transistors and raise the clock. This had worked for thirty years.
- **Where it hurts:** Each tick costs energy, and all of it becomes heat. In November 2004 Intel gave up its plan for a Pentium 4 with 4 GHz. The 3.8 GHz chip was hot enough.
- **The idea:** Do not make one core faster. Put **several** cores on the chip, each a little slower and much cooler.
:::

:::terms{#terms}
- **Clock rate:** Ticks in one second. 1 GHz is a billion.
- **Voltage:** How hard the electrons are pushed. The supply of a chip is about 1 volt today.
- **Capacitance:** How much charge a wire or a gate takes to fill.
- **Power:** Energy in each second, in watts. In a chip it all becomes heat.
- **Leakage:** Current that slips through a switch although it is open.
- **Core:** One complete processor on a chip that may hold several.
:::

## Where the heat comes from

A bit changes from 0 to 1 when a wire is filled with charge, and back when it is emptied. Think of a bucket that is filled and poured out at every tick:

- a larger bucket costs more: the **capacitance** $C$,
- a higher push costs more, and twice: the **voltage** $V$, squared,
- more ticks cost more: the **clock rate** $f$.

$$P = C \cdot V^2 \cdot f$$

Read it aloud: half the clock gives half the heat. But half the **voltage** gives a quarter. Voltage is the strongest screw.

## Thirty years for free

**Picture it:** you shrink a drawing of a chip to 70%. Every side is shorter, so twice as many transistors fit on the same area. The ways are shorter too, so the clock may rise by 1.4. Surely it gets hotter?

- Robert Dennard showed in 1974 that it need not, if the voltage falls to 70% as well.
- Then each transistor needs half the power. Twice as many of them make **the same heat**.

Now choose when the voltage stops falling:

:::machine{#fig-wall spec="coa-13-wall" depth="quick"}
:::

Why should it stop? A transistor is a tap. With less voltage it opens at a lower push, and then it does not quite **close** any more. Below some point, billions of taps drip all day. That is **leakage**, and it stopped the voltage near one volt.

**Rule:** with a step of 0.7 the count doubles. If the voltage falls too, the heat stays. If it does not, the heat **doubles** when the clock keeps rising, and still grows by 1.4 when the clock stands still.

::::example{#ex-step level="medium" title="One step with the voltage stuck" depth="quick"}
Sides shrink to 0.7, the clock rises by 1/0.7, and the voltage stays. What happens to the heat of a chip of the same size?

:::step{why="A smaller transistor is a smaller bucket."}
$C$ goes to 0.7.
:::

:::step{why="The clock rises, the voltage stays."}
One transistor: $0.7 \times 1^2 \times \frac{1}{0.7} = 1$. It needs as much as before.
:::

:::step{why="Twice as many fit: 1 / 0.49."}
The chip: $\frac{1}{0.49} \approx 2.04$.
:::

:::answer
**Twice the heat** on the same area, at every step. After three steps it would be over 8 times.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
One runner carries water at full speed and is soon red in the face. Two people who walk quickly carry more together, and neither of them sweats.

But it only helps if the water can be **shared out**. If there is a single bucket to carry, the second person just watches.
:::

:::world{#world}
- **Your laptop's fan:** It gets loud when the clock is high. The chip is turning electric power into heat, nothing else.
- **“Up to 5 GHz”:** That is a sprint of one core, for a short time. When the chip is hot, it slows down by itself.
- **Battery saver:** It lowers clock and voltage together. A little less speed gives much more time.
- **Task manager:** Open it and look at the processor. You see a row of cores, and seldom are all of them busy.
:::

## Two slow ones beat a fast one

**Picture it:** you have a budget of heat, not of transistors. Transistors are nearly free now. What is the most work you can buy with it?

:::machine{#fig-pair spec="coa-13-pair" depth="quick"}
:::

**Rule:** if clock and voltage go down together to a share $s$, then the work of a core falls to $s$, but its heat falls to $s^3$.

This works because the voltage counts twice and the clock once. So more, slower cores do more work for the same heat.

::::example{#ex-pair level="medium" title="Two cores at 80%" depth="quick"}
One core at full speed is replaced by two at 80% of the clock and 80% of the voltage. How much work, and how much heat?

:::step{why="Each core does 0.8 of the work."}
$2 \times 0.8 = 1.6$.
:::

:::step{why="Heat goes with the cube."}
$2 \times 0.8^3 = 2 \times 0.512 = 1.024$.
:::

:::answer
**60% more work for about the same heat**, if the job can be shared.
:::
::::

## Where we stand now

The way from one gear to a chip is done. The next part goes inside: if the clock stands still, how can one core of today still be many times faster than one of 2004? And what if the job **cannot** be shared?

:::practice{id="nx-coa-13-06-q01" view="row" title="What stopped the clock?" depth="quick"}
:::
:::practice{id="nx-coa-13-06-q02" view="row" title="Which screw is strongest?" depth="quick"}
:::
:::practice{id="nx-coa-13-06-q03" view="row" title="Heat at half the speed" depth="quick"}
:::
:::practice{id="nx-coa-13-06-q04" view="row" title="One step of shrinking" depth="quick"}
:::
:::practice{id="nx-coa-13-06-q05" view="row" title="Four slower cores" depth="quick"}
:::

:::summary{title="On one screen"}
- Heat of a chip: $P = C V^2 f$. The voltage counts twice.
- For thirty years size and voltage fell together: twice the transistors, a higher clock, the same heat.
- Around 2004 the voltage could not fall further, because the switches leaked. From then on, more clock meant more heat.
- The answer was several cores. At a share $s$ of clock and voltage: work $s$, heat $s^3$.
- It helps only if the work can be shared.
:::
