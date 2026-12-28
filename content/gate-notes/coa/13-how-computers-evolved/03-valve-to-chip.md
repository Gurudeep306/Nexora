---
id: valve-to-chip
subject: coa
chapter: how-computers-evolved
title: From the valve to the chip
order: 3
prerequisites: [stored-program]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch13_steps.py."
  - "ENIAC's faults: Computer History Museum, computerhistory.org/revolution/birth-of-the-computer/4/78/325."
  - "Transistor, integrated circuit, Moore: Computer History Museum, The Silicon Engine. 4004: Intel. Transistor counts: Wikipedia, Transistor count."
updated: "2026-12-28"
---

ENIAC had almost 18,000 valves. About every day or two one of them burned out, and somebody had to find **which one**.

Today the chip in your phone has billions of switches, and it runs for years. This lesson shows the two ideas that made that possible.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A better computer needs more switches. More valves mean more heat, more room and more faults.
- **The obvious way:** Make better valves, and keep people ready to change them.
- **Where it hurts:** However good one part is, with enough of them something is always broken. And ENIAC used 150 kW, all of which became heat.
- **The idea:** First a switch in solid matter, with nothing to heat and nothing to burn out: the **transistor**. Then all switches **and their wires** in one piece: the **chip**.
:::

:::terms{#terms}
- **Transistor:** A switch made of a solid. A small voltage opens or closes the way for a current.
- **Semiconductor:** A material such as silicon that conducts only when it is told to.
- **Integrated circuit, chip:** Many transistors and their wires, made together in one piece of silicon.
- **Doubling time:** How long it takes until there are twice as many.
- **Nanometre (nm):** A millionth of a millimetre.
:::

## A thousand good parts make a bad machine

Suppose one part lasts 100,000 hours. That is more than eleven years, so it is an excellent part. Now build a machine out of many:

:::machine{#fig-faults spec="coa-13-faults" depth="quick"}
:::

- The parts did not get worse. There are just more chances for one to fail.
- With 18,000 parts a fault comes every few hours, although each part lasts for years.
- So a computer cannot grow while each switch is a separate thing that can burn out.

## A switch with nothing to burn out

Build the way out yourself:

1. **Make the valve smaller.** *Fails:* it still needs a hot wire inside, and hot wires burn out.
2. **Use a solid.** In December 1947 a team at Bell Labs made a small voltage control a current inside a solid. No heater, no glass, no vacuum: the **transistor**.
3. **Put thousands of them on boards.** *Fails:* each has three legs, and each leg must be joined by hand. Now the **joints** fail.
4. **Make the transistors and their wires in one go, in one piece.** Jack Kilby showed it in 1958, and Robert Noyce found in 1959 how to do it so that it could be made in masses. That is the **chip**.

Here they are side by side:

:::lab{lab="three-switches"}
:::

And their sizes on one line, from the valve down to a transistor of today:

:::machine{#fig-size spec="coa-13-size" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
You can write a page by gluing single letters onto paper. Or you can **print** the page.

Gluing takes longer for every letter you add. Printing takes the same time for ten letters or ten thousand. A chip is a printed circuit, and so more transistors cost almost nothing extra.
:::

:::world{#world}
- **Your phone's charger:** It holds a few transistors large enough to see, each in its own black case.
- **A memory card:** The size of a fingernail, and it holds many billions of tiny transistors.
- **An old radio:** “Transistor radio” was printed on it with pride, because it needed no valves and fitted in a pocket.
- **Where it is not so:** X-ray machines and some strong transmitters still use tubes. For great power they are hard to beat.
:::

## Twice as many, again and again

**Picture it:** you fold a sheet of paper. Two layers, four, eight. After ten folds there are 1,024 layers, and after twenty more than a million. Doubling starts slowly and then runs away.

- In 1965 Gordon Moore saw that the number of parts on a chip doubled steadily, and said that it would go on. This became **Moore's law**.
- It is no law of nature. It was a goal that a whole industry worked to reach.

:::machine{#fig-growth spec="coa-13-growth" depth="quick"}
:::

**Rule:** if a number grows from $a$ to $b$ in $t$ years, then
$$\text{doubling time} = \frac{t}{\log_2(b/a)}$$

The logarithm only counts how many doublings lie between $a$ and $b$. Then the years are shared among them.

::::example{#ex-doubling level="medium" title="From the 4004 to the M1" depth="quick"}
The 4004 of 1971 has 2,300 transistors. Apple's M1 of 2020 has 16 billion. How long did one doubling take?

:::step{why="How many times as many?"}
$16{,}000{,}000{,}000 / 2{,}300 \approx 7$ million.
:::

:::step{why="Count the doublings. Twenty of them make about a million, and nearly three more make seven million."}
$\log_2(7{,}000{,}000) \approx 22.7$.
:::

:::step{why="Share 49 years among them."}
$49 / 22.7 \approx 2.2$ years.
:::

:::answer
**A little more than two years**, for half a century.
:::
::::

::::example{#ex-room level="medium" title="How much room has one transistor?" depth="quick"}
The M1 has 16 billion transistors on about 120 mm². How wide is the square for one?

:::step{why="Share the area."}
$120 \text{ mm}^2 / 16 \times 10^9 = 7.5 \times 10^{-9} \text{ mm}^2$.
:::

:::step{why="The side of a square is the root of its area."}
$\sqrt{7.5 \times 10^{-9}} \approx 8.7 \times 10^{-5}$ mm.
:::

:::answer
**About 87 nm.** Over a thousand of them side by side reach across a grain of fine salt a tenth of a millimetre wide.
:::
::::

## The next wall

Now switches are small, cool and nearly free. A processor can be fast. But it needs its numbers just as fast, and the memories of the 1940s forgot or crawled. How do you remember a million bits? That is the next lesson.

:::practice{id="nx-coa-13-03-q01" view="row" title="Why did large valve machines fail so often?" depth="quick"}
:::
:::practice{id="nx-coa-13-03-q02" view="row" title="What the chip solved" depth="quick"}
:::
:::practice{id="nx-coa-13-03-q03" view="row" title="A fault every how many hours?" depth="quick"}
:::
:::practice{id="nx-coa-13-03-q04" view="row" title="How many doublings?" depth="quick"}
:::
:::practice{id="nx-coa-13-03-q05" view="row" title="Reading Moore's law" depth="quick"}
:::

:::summary{title="On one screen"}
- Time between faults = life of one part ÷ number of parts. Many good parts make a bad machine.
- The transistor (1947) switches inside a solid: no heater, no glass.
- The chip (1958, 1959) makes the transistors and their wires together, like printing.
- Moore's law: the number of transistors on a chip doubles about every two years.
- Doubling time = years ÷ log₂(how many times as many).
:::
