---
id: out-of-order
subject: coa
chapter: inside-todays-cpu
title: Overtaking inside the core
order: 2
prerequisites: [many-at-once]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch14_todays_cpu.py."
  - "Reorder buffer of Golden Cove, 512 entries: Wikipedia. Over 600 operations under way in the large M1 core: Dougall Johnson, measured."
  - "IBM 360/91 and Tomasulo's algorithm: Patterson and Hennessy, historical perspective."
  - "The rules of the figures are in client/src/motion/computer/beyond/rules/schedule.ts."
updated: "2026-12-28"
---

You stand at the ticket counter. The man in front has lost his purse and searches all his pockets. Behind you are twelve people with their money ready.

In a simple core, everybody waits for the man.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A load that finds its number in the nearest cache takes a few cycles. One that must go to main memory takes **hundreds**.
- **The obvious way:** Wait. The program is a list, and lists are done from top to bottom.
- **Where it hurts:** A core that could do eight instructions a cycle does none, again and again.
- **The idea:** Let ready instructions **overtake**. But put the results in order at the end, so that nobody can tell.
:::

:::terms{#terms}
- **In order:** An instruction starts only after all earlier ones have started.
- **Out of order:** Whoever has all inputs may start.
- **Window:** The instructions that are in the core at once and may overtake each other. Its size is the size of the **reorder buffer**.
- **Retire:** To leave the core for good. Only then does a result count.
- **Renaming:** Each new result gets a box of its own, even if the program uses the same name again.
:::

## Let them pass

**Picture it:** a waiting room with numbered tickets. The doctor for eyes calls number 9 while 4 still waits for the doctor for bones. But all go home in the order of their tickets.

The first load here finds its number far away. Run it once with overtaking forbidden, then among 16:

:::lab{lab="core-window"}
:::

- Forbidden: 33 cycles. Instruction 2 needs the slow number, and all the others stand behind it.
- Allowed among 16: 24 cycles. Loads and products of the later jobs are done while instruction 1 is still on its way.
- Among 4 it helps less: those who could work are not in the room yet.

## In order in, in order out

If results counted at once, the program could stop in the middle with things done that should come **later**. An error in line 1 must look as if line 5 had never run.

So the core keeps the finished results back, and lets them go in the order of the program:

:::machine{#fig-order spec="coa-14-order" depth="quick"}
:::

**Rule:** start in any order, finish in the order of the program. Inside there is a crowd, from outside there is a list.

::::example{#ex-window level="medium" title="How long can it keep busy?" depth="quick"}
A load takes 300 cycles. The core takes in 6 instructions a cycle, and its window holds 512. After how many cycles is the window full, and how long does the core then stand still?

:::step{why="The load at the front cannot leave, so nothing behind it can."}
$512 / 6 \approx 85$ cycles until the window is full.
:::

:::step{why="Then nobody can come in until the load is back."}
$300 - 85 = 215$ cycles.
:::

:::answer
Full after **about 85 cycles**, then it stands for **about 215**. Overtaking hides short waits well and long ones only in part. That is why the caches still matter.
:::
::::

## Two things with one name

A program has few names for numbers: 16 or 32 registers. So it uses them again and again, for things that have nothing to do with each other.

:::machine{#fig-rename spec="coa-14-rename" depth="quick"}
:::

**Rule:** only a **true need** has to wait: an instruction that reads what another one makes. A name that is used twice is no need. Renaming removes it.

::::example{#ex-needs level="medium" title="Who really has to wait?" depth="quick"}
1. `r1 = load A`
2. `r2 = r1 + 1`
3. `r1 = load B`
4. `r4 = r1 + r2`

Which instructions does each one truly need?

:::step{why="Ask for each input: who made it last?"}
2 reads r1, made by 1.
:::

:::step{why="3 reads nothing that the program made. That it writes r1 again does not matter."}
3 needs nobody.
:::

:::step{why="The last r1 before line 4 is that of line 3."}
4 reads r1 from 3 and r2 from 2.
:::

:::answer
2 needs 1. **3 needs nobody**, so it may overtake. 4 needs 2 and 3.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A good cook reads the whole recipe first. While the oven heats up, the onions get cut, although they stand further down. But the guests get their courses in the right order.
:::

:::world{#world}
- **1966:** The idea is old. IBM's 360/91 did it with the method of Robert Tomasulo, for a few calculations at a time.
- **Your laptop:** The large core of an Intel processor of 2021 keeps **512** instructions in its window, that of Apple's M1 over 600.
- **Small cores:** They have a far smaller window, or none at all. That is much of the reason why they need so little energy.
:::

## The next wall

A window of 512 instructions wants to be full. But about every fifth instruction asks a question, such as “go round again?”. The answer comes many cycles later. Which way should the core fetch until then?

:::practice{id="nx-coa-14-02-q01" view="row" title="What may overtake?" depth="quick"}
:::
:::practice{id="nx-coa-14-02-q02" view="row" title="Why finish in order?" depth="quick"}
:::
:::practice{id="nx-coa-14-02-q03" view="row" title="Which are true needs?" depth="quick"}
:::
:::practice{id="nx-coa-14-02-q04" view="row" title="The window runs full" depth="quick"}
:::
:::practice{id="nx-coa-14-02-q05" view="row" title="Boxes for one name" depth="quick"}
:::

:::summary{title="On one screen"}
- One slow load need not stop everybody. Whoever has all inputs may start.
- The results are let go in the order of the program, so an error looks as in a simple machine.
- The size of the window decides how long a wait can be hidden: hundreds of instructions today.
- Renaming gives each result its own box. Only true needs are left.
:::
