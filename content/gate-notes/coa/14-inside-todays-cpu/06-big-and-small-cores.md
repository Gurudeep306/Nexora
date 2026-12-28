---
id: big-and-small-cores
subject: coa
chapter: inside-todays-cpu
title: Large cores and small ones
order: 6
prerequisites: [many-cores]
pyq_topics: []
scope: beyond
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch14_todays_cpu.py."
  - "Power of large and small M1 cores: The Eclectic Light Company, Power, frequency, management: how M1 E cores win (2022), measured, approximate."
  - "Hyper-threading, 2002: Wikipedia. Cores of Panther Lake and M5: see docs/gate/coa/BEYOND.md."
  - "The rules of the figures are in client/src/motion/computer/beyond/rules/cores.ts."
updated: "2026-12-28"
---

Your phone lies on the table with a black screen. Inside it fetches mail, counts your steps and listens for its name. All day long.

Would you send a racing car to fetch the newspaper?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A fast core needs much energy for each instruction, also for work that nobody waits for.
- **The obvious way:** Lower the clock of the fast core.
- **Where it hurts:** Its wide decoder, large window and big predictor still have to be fed. A large machine that goes slowly is still a large machine.
- **The idea:** Put **two kinds** of cores on one chip, and give each task to the right one.
:::

:::terms{#terms}
- **Large core (P core):** Wide, with a large window. As fast as possible.
- **Small core (E core):** Narrow and simple. As little energy as possible.
- **Watt:** Energy in each second. $1$ W for $1$ s is one **joule** (J).
- **Scheduler:** The part of the operating system that gives tasks to cores.
- **Thread:** One line of work in a program.
- **SMT, hyper-threading:** Two threads in one core at the same time.
:::

## Who does what?

**Picture it:** a hospital. The surgeon operates, the nurse measures the temperature. Both could do the second job. Only one of them should.

You have opened a photo and wait for it (yellow). Three other tasks run in the background (blue):

:::lab{lab="who-works"}
:::

- **All large:** you wait 4 s, and it takes 17 J.
- **All small:** only 3.4 J, but you wait 8 s.
- **Mixed:** you wait 4 s, for 8.2 J. The backup takes longer, and nobody notices.

The model uses round numbers that fit measurements of Apple's M1 family: two small cores do about the work of one large core, for about a fifth of its power.

**Rule:** energy = power × time. A small core takes longer, but its power is so much lower that the task costs less.

::::example{#ex-energy level="medium" title="Slower and cheaper" depth="quick"}
A task takes 3 s on a large core with 1 W. A small core has half the speed and needs 0.1 W. How much energy does each use?

:::step{why="Power × time."}
Large: $1 \times 3 = 3$ J.
:::

:::step{why="Half the speed means twice the time."}
Small: $0.1 \times 6 = 0.6$ J.
:::

:::answer
**3 J and 0.6 J.** Twice the time, a fifth of the energy.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
Pull a heavy cart up the hill with a horse, and carry the letter on foot. A horse that carries letters eats just as much.
:::

## Two programs in one core

There is a second way to waste less. A wide core seldom fills all its places, because the program waits. So let **another program** use the gaps:

:::machine{#fig-threads spec="coa-14-threads" depth="quick"}
:::

Each program needs its own registers, but adders and caches are shared. That is cheap: Intel said that its first version of 2002 needed only about 5% more area, and gave up to 30% more speed.

**Rule:** two threads are worth less than two cores. They share everything that is scarce.

::::example{#ex-smt level="medium" title="Was it worth it?" depth="quick"}
Program A needs 18 cycles alone, B needs 15. Together in one core both are done after 20. How much shorter is the whole, and what does A pay at most?

:::step{why="One after the other."}
$18 + 15 = 33$ cycles.
:::

:::step{why="Together."}
20 cycles: $33 / 20 = 1.65$ times as fast.
:::

:::step{why="A alone was done after 18."}
At most 2 cycles more.
:::

:::answer
**1.65 times as much work in the time**, and A waits up to **2 cycles** longer.
:::
::::

:::world{#world}
- **Laptops of 2026:** Apple's M5 has up to 4 large and 6 small cores. Intel's Panther Lake has up to 4 large, 8 small and 4 more for the lowest power.
- **Task manager:** “8 cores, 16 threads” means: each core shows itself as two.
- **Battery saver:** The system gives nearly everything to the small cores.
- **Shared rooms are not private:** Two threads in one core share its caches, so one can learn something about the other from the time. Some systems switch the second thread off.
:::

## Where we stand now

One chip now has wide cores that overtake and guess, rows of adders, several of each kind, and small ones for the night. A CPU is built to finish **one line of work** as soon as possible.

But a screen has two million pixels, and they want to be drawn 60 times a second. None of them is in a hurry. They only want to be done **all together**. For this you would build something quite different.

:::practice{id="nx-coa-14-06-q01" view="row" title="Why two kinds?" depth="quick"}
:::
:::practice{id="nx-coa-14-06-q02" view="row" title="Energy of one task" depth="quick"}
:::
:::practice{id="nx-coa-14-06-q03" view="row" title="Which core for which task?" depth="quick"}
:::
:::practice{id="nx-coa-14-06-q04" view="row" title="Two threads in one core" depth="quick"}
:::
:::practice{id="nx-coa-14-06-q05" view="row" title="8 cores, 16 threads" depth="quick"}
:::

:::summary{title="On one screen"}
- Large cores finish soon, small ones finish cheaply. Energy = power × time.
- Work that somebody waits for goes to the large cores, the rest to the small ones.
- With hyper-threading two threads share one core and fill each other's gaps. That gives more, but not twice as much.
- A CPU hurries through a few lines of work. The next chapter is about a processor that does the opposite.
:::
