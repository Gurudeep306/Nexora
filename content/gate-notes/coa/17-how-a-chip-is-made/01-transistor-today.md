---
id: transistor-today
subject: coa
chapter: how-a-chip-is-made
title: The transistor today
order: 1
prerequisites: [vectors]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch17_fab.py."
  - "FinFET history and Intel's 22 nm Tri-Gate transistor: Wikipedia, FinFET, and Intel's presentation of 2011."
  - "Gate all around: Wikipedia, GAAFET. First production of TSMC N2: Tom's Hardware."
updated: "2026-12-28"
---

Your phone lies on the table and does nothing. In the morning its battery is lower. Billions of switches in it were **off** all night. Where did the power go?

A tap that is shut still drips. And these taps became so small that they could hardly be shut at all.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** For decades each new transistor was simply a smaller copy of the old one. Around 2005 that stopped working well.
- **The obvious way:** Shrink it once more, and close the gate with a lower voltage.
- **Where it hurts:** The gate became so short that current crept past it, even when it was closed. And below a certain voltage no switch works.
- **The idea:** Do not only make it smaller. Give it another **shape**, so that the gate can hold the channel from more sides.
:::

:::terms{#terms}
- **Gate:** The part that opens and closes the way. It touches nothing: a thin insulator lies between.
- **Channel:** The silicon under the gate, where the current runs.
- **Source and drain:** Where the current comes from and where it goes.
- **Leakage:** What still flows when the gate is closed.
- **Fin:** A channel that stands up like the fin of a fish.
- **Nanosheet:** A channel that lies as a thin sheet, with the gate all round. Also called **gate all around**.
:::

## Hold the hose

**Picture it:** a garden hose. Press it with one finger from above, and water still runs along the bottom. Close your **hand** round it, and it is shut.

Here are the three shapes. Play it once, then drag to turn it, make the gate shorter, and cut it open:

:::lab{lab="gate-shapes"}
:::

- **Flat:** the gate lies on top. It holds one side.
- **Fin:** the gate reaches over it. It holds three sides.
- **Sheets:** the gate goes all the way round each one. It holds four.

The colours only help you see the parts. Real ones are smaller than the wavelength of light, so they have no colour at all.

## How tight is tight?

:::machine{#fig-tight spec="coa-17-tight" depth="quick"}
:::

Below a certain voltage a transistor does not stop at once. Each step down in gate voltage makes the current **ten times smaller**. At room temperature that step is **60 mV** at best. A gate that holds badly needs 80, 100 or more.

::::example{#ex-swing level="medium" title="What a bad grip costs" depth="quick"}
The closed gate stands 300 mV below the opening point. Transistor A needs 60 mV for ten times less current, transistor B needs 100 mV. How much more does B leak?

:::step{why="Count the steps of ten in A."}
$300 / 60 = 5$ steps, so $10^5$ times less than open.
:::

:::step{why="And in B."}
$300 / 100 = 3$ steps, so $10^3$ times less.
:::

:::answer
B leaks $10^5 / 10^3 = $ **100 times more**. With billions of transistors this decides whether the phone lasts through the night.
:::
::::

## More way on the same ground

The new shapes have a second gift. Current runs along every side that the gate touches, and a side that stands up needs no ground:

:::machine{#fig-width spec="coa-17-width" depth="quick"}
:::

::::example{#ex-fin level="easy" title="A fin on its feet" depth="quick"}
A fin is 6 nm thick and 50 nm high. How wide is the way along it, and how much ground does the fin itself cover?

:::step{why="Left side, right side and top."}
$2 \times 50 + 6 = 106$ nm.
:::

:::answer
**106 nm of way on 6 nm of ground.** Between two fins there must be a gap, so the gain is smaller in truth, but it is large.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A city that has no more ground builds upwards. First came the tower (the fin), then the tower with several floors (the sheets).
:::

## Who was first?

- **1989:** Hitachi shows a transistor with a standing channel. Around 1998 a group in Berkeley builds the fin as we know it.
- **2011:** Intel announces fins for its 22 nm process. In 2012 one can buy them. By Intel's own account they do the same work with **less than half the power**.
- **Since the end of 2025:** TSMC makes chips with nanosheets in large numbers, in the process it calls N2.

Between the idea and the shop lie more than twenty years. And beware of the name: **“2 nm” is a name, not a length.** Nothing on such a chip is 2 nm long between one transistor and the next.

:::world{#world}
- **Your phone at night:** What leaks through closed gates is a large part of what it uses while it sleeps.
- **A cool laptop:** Cores that do nothing are cut off from power by a larger transistor in front of them, because closed is not quite closed.
- **Old chips in a car:** Many parts there still use flat transistors. They are cheap, and good enough for a window lifter.
:::

## The next wall

Now we know what we want: billions of sheets, thinner than a virus. No tool can hold such a thing. No hand can place it. So how do you build something that you cannot touch?

:::practice{id="nx-coa-17-01-q01" view="row" title="Why does the fin leak less?" depth="quick"}
:::
:::practice{id="nx-coa-17-01-q02" view="row" title="Along the sheets" depth="quick"}
:::
:::practice{id="nx-coa-17-01-q03" view="row" title="Only whole fins" depth="quick"}
:::
:::practice{id="nx-coa-17-01-q04" view="row" title="Steps of ten" depth="quick"}
:::
:::practice{id="nx-coa-17-01-q05" view="row" title="What the name says" depth="quick"}
:::

:::summary{title="On one screen"}
- A short gate loses its grip: current leaks through a closed transistor.
- More sides give a better grip: flat 1, fin 3, nanosheets all round.
- Ten times less current costs at least 60 mV at room temperature. A bad grip needs more.
- Way along a fin: $2 \times$ height $+$ thickness. Fins come as whole ones, sheets can have any width.
- “2 nm” names a process. It is not a length on the chip.
:::
