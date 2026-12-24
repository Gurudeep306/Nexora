---
id: cn-formulas
subject: cn
chapter: revision
title: "Every formula, and where it comes from"
order: 2
prerequisites: [cn-revision]
pyq_topics: []
est_minutes: 60
difficulty: core
status: draft
needs_review: true
sources:
  - "Written from the formula ledger, docs/gate/cn/formulas. _checks/cn/formulas.py proves that each entry has its derivation and its worked example."
updated: "2026-12-24"
---

You cannot keep two hundred formulas in your head, and you do not have to. Each one is a picture written short: a frame on its way, a block of addresses, a
window that slides. Who remembers the picture can write the formula down again.

Here they all stand together, chapter by chapter. For each one:

- **when** it holds, under its name,
- the **wrong one** that lies nearest, and what it forgets,
- **how it is derived**: the figure plays right here,
- its **worked example**, with every step.

First look something up. Then press **Test me**: the formulas are covered, and you say them before you uncover them.

## All formulas

:::formulas{#sheet}
:::

## When you are not sure of a formula

**Picture it:** the clock runs, and you remember two versions: $1 + 2a$ or $1 + a$? A second look at the sheet is not allowed. But you can still **ask the thing
itself**. Take a case so small that you see the truth without any formula, and look which version agrees.

1. **Units.** Bits must come out where bits are asked. This throws out many mistakes at once.
2. **The end of the scale.** Set a length, a delay or a loss to 0. What must happen then?
3. **The smallest real case.** One frame, two bits, four addresses. Draw it and count.

:::machine{#fig-doubt spec="cn-14-doubt" depth="quick"}
:::

**Rule:** a case in which both versions agree decides nothing. Look for one in which they differ.

::::example{#ex-offset level="medium" title="Divide by 8, or not?" depth="quick"}
The offset field of a fragment has 13 bits, and a packet may have 65,535 bytes. Does the field count bytes or groups of 8 bytes?

:::step{why="Take the end of the scale: the largest number the field can hold."}
$2^{13} - 1 = 8191$
:::

:::step{why="If it counted bytes, no fragment could start behind byte 8191. A packet of 65,535 bytes could not be cut."}
It must reach about 65,535, and $8191 \times 8 = 65{,}528$.
:::

:::answer
It counts **groups of 8 bytes**. The field is 3 bits shorter than the total length, and $2^3 = 8$.
:::
::::

**Spot it:** two options of a question differ by a factor of 2 or by 1.

:::trick{#trick-differ title="Test where they differ" depth="quick"}
Put one easy number into both versions. Keep it only if the results differ. Then draw that case.

- **Works when:** the case is small enough to count by hand.
- **Fails when:** you test a case at the edge only. With $k = 1$ both $2^{k-1}$ and $2^k - 1$ give 1.
- **Example:** blocks with $h = 2$: $2^h$ says 4 hosts, $2^h - 2$ says 2. Write out .0 to .3: two of them are taken.
:::

::::example{#ex-doubt-baud view="row" level="easy" title="Bits from symbols" adds="the case in which nothing is gained" depth="quick"}
A signal has $M$ levels. Is the bit rate $S \times M$ or $S \log_2 M$?

:::step{why="Take the smallest M that carries anything: two levels, high and low."}
One symbol is then one bit.
:::

:::step{why="Put M = 2 into both."}
$S \times 2$ gives two bits for each symbol, $S \log_2 2$ gives one.
:::

:::answer
**$S \log_2 M$**.
:::

:::machine{#fig-ex-baud spec="cn-14-ex-baud" depth="quick"}
:::
::::

::::example{#ex-doubt-pipe view="row" level="medium" title="The first frame of a pipeline" adds="with one packet the pipeline must give the plain sum" depth="quick"}
$N$ packets over $h$ equal links, no delay on the way. Is the time $(N + h)\,T_t$ or $(N + h - 1)\,T_t$?

:::step{why="Take one packet and one link."}
It is sent once: $T_t$.
:::

:::step{why="Put N = 1 and h = 1 into both."}
$2\,T_t$ and $1\,T_t$
:::

:::answer
**$(N + h - 1)\,T_t$**.
:::

:::machine{#fig-ex-pipe spec="cn-14-ex-pipe" depth="quick"}
:::
::::

::::example{#ex-doubt-loss view="row" level="gate" title="Two ways to count repeats" adds="the far end of the scale decides" depth="quick"}
A share $p$ of all frames is lost. Is the average number of sendings $1 + p$ or $1/(1-p)$? Both give about 1 for a small $p$.

:::step{why="Go to the other end: almost everything is lost."}
$p \to 1$: you send again and again.
:::

:::step{why="Look at both versions there."}
$1 + p$ gives 2. $1/(1-p)$ grows without end.
:::

:::answer
**$1/(1-p)$**: a repeat can be lost as well.
:::
::::

Eight questions, one formula each:

:::practice{id="nx-cn-14-02-q01" view="row" title="Which two formulas are bits?" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q02" view="row" title="The rate that a window allows" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q03" view="row" title="Halves or doubles?" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q04" view="row" title="A delay, read backwards" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q05" view="row" title="Which version fits the smallest case?" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q06" view="row" title="From a picture to its formula" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q07" view="row" title="A formula at the edge" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q08" view="row" title="Units decide" depth="quick"}
:::
:::summary{#summary title="On one screen" depth="quick"}
- Remember the picture. The formula is the picture written short.
- Read the condition under the name before you put numbers in.
- Two versions in your head? Units, the end of the scale, the smallest real case.
- A case in which both versions agree decides nothing.
- Learn the wrong neighbour too: GATE offers it as an option.
:::

Next: [Every trick on one page](lesson:cn-tricks).
