---
id: phone-to-supercomputer
subject: coa
chapter: todays-computer
title: From your wrist to a hall of computers
order: 5
prerequisites: [key-to-pixel, chiplets]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch18_in_use.py."
  - "Watch, phone and laptop: the makers' own data and teardown listings, as linked in docs/gate/coa/BEYOND.md."
  - "Server: AMD's data for the EPYC 9965. Supercomputer: the TOP500 list of November 2026 and reports on LineShine."
updated: "2026-12-28"
---

The watch on a wrist has two cores. The fastest computer in the world, in November 2026, has **13,789,440**.

Would you expect a different kind of machine? Open both, and you find the same parts.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** One wants to measure a pulse for a whole day. Another wants to compute the weather of the whole earth before it arrives.
- **The obvious way:** Build one good computer and make it smaller or larger.
- **Where it hurts:** In each place something else runs out first: energy on the wrist, heat in the pocket, memory in the server, and **distance** in the hall.
- **The idea:** Take the same parts, cores, caches, memory and storage, and mix them for what runs out first.
:::

:::terms{#terms}
- **Watt (W):** Energy each second. **Watt-hour (Wh):** what 1 W uses in an hour.
- **Server:** A computer without screen and keyboard that answers others over the network.
- **Node:** One computer in a supercomputer.
- **HBM:** Towers of memory chips beside the processor, from chapter 16.
- **GB, TB, PB:** Each a thousand times the one before.
:::

## Open them

**Picture it:** a bicycle, a car, a lorry and a goods train. All have wheels, brakes and a drive. What differs is what they carry and how far.

Tap the parts of each machine. Look for the same four each time: processor, memory, storage, and a way out:

:::lab{lab="machine-parts"}
:::

- In the **watch** and the **phone**, the battery takes the most room.
- In the **server**, it is memory, fans and drives.
- In the **hall**, every cabinet is full of such boards, and as much thought goes into cooling and cables.

## Two at a time

Choose any two. The last row is worth a second look:

:::lab{lab="machine-race"}
:::

From the phone to the hall the number of cores grows about two million times. **Memory for each core** stays at about one to four gigabytes in all five. A core can only work with what it can reach, so nobody adds cores without adding memory.

## What runs out first

**Energy.** The watch's battery holds about 1.3 Wh and lasts 18 hours.

**Rule:** the hours are $E / P$, the energy in the battery over the power that is used. So the watch may use $1.27 / 18 = 0.07$ W on average. That is why its processor sleeps whenever it can.

For a phone the same rule gives these lines. The powers of the call and the game are examples:

:::machine{#fig-drain spec="coa-18-drain" depth="quick"}
:::

::::example{#ex-battery level="medium" title="How much may a phone use?" depth="quick"}
A phone has a battery of 14.3 Wh and plays films for 30 hours. How many watts does it use? How long would it last at 5 W, in a heavy game?

:::step{why="Power is energy over time."}
$14.3 / 30 \approx 0.48$ W, screen included.
:::

:::step{why="Turn it round."}
$14.3 / 5 = 2.9$ hours.
:::

:::answer
**About half a watt for a film, and not three hours at 5 W.** Before that the phone gets hot and slows itself down.
:::
::::

**Distance.** In a hall, the other end may be 30 metres away:

:::machine{#fig-reach spec="coa-18-reach" depth="quick"}
:::

No engineer can shorten this: it is the speed of light in glass. So programs for such machines are cut into pieces that **seldom** have to talk to each other.

::::example{#ex-share level="medium" title="What talking costs" depth="quick"}
A job has 1,000 s of work. On $n$ computers the work is shared equally, but in each run they also talk for 0.1 s for every computer. How long does it take on 10, on 100, and on 1,000?

:::step{why="Work over n, and talking times n."}
10: $1000/10 + 0.1 \times 10 = 101$ s.
:::

:::step{why="The same for the others."}
100: $10 + 10 = 20$ s. 1,000: $1 + 100 = 101$ s.
:::

:::answer
**101 s, 20 s, and 101 s again.** With 1,000 computers it is no faster than with 10. They only talk.
:::
::::

**Heat.** The supercomputer needs 42.2 million watts. All of it becomes heat, and water carries it away. That is as much as 21,000 kettles of 2,000 W, boiling day and night.

:::intuition{#picture title="Keep this picture" depth="quick"}
There are not five kinds of computers. There is one, and five things that can run out.
:::

:::world{#world}
- **A search:** Your phone asks a server, which asks hundreds of others. The answer is back before you have put your finger down.
- **An AI answer:** It is worked out in halls like this one, on boards with towers of memory. Your phone shows the letters.
- **Weather and medicine:** These are jobs that can be cut into pieces: each piece of air mostly needs its neighbours.
- **Your watch:** The computer that steered Apollo to the Moon had about 4 KB of memory it could write to. A watch has 2 GB, half a million times as much.
:::

## The next wall

Five machines, one plan: fetch, decode, compute, store. And in chapter 13 it began with something you could turn by hand: a wheel with ten teeth.

How did one become the other? Not by one great idea. By a wall, an answer, and the next wall. It is time to see all of them in one go.

:::practice{id="nx-coa-18-05-q01" view="row" title="What stays the same?" depth="quick"}
:::
:::practice{id="nx-coa-18-05-q02" view="row" title="A day on the wrist" depth="quick"}
:::
:::practice{id="nx-coa-18-05-q03" view="row" title="Across the hall" depth="quick"}
:::
:::practice{id="nx-coa-18-05-q04" view="row" title="The best number of computers" depth="quick"}
:::
:::practice{id="nx-coa-18-05-q05" view="row" title="Which are true?" depth="quick"}
:::

:::summary{title="On one screen"}
- Watch, phone, laptop, server, supercomputer: the same parts in other amounts.
- Memory for each core stays at one to four gigabytes in all of them.
- What runs out first decides: energy, heat, memory, or distance.
- Hours of battery = watt-hours / watts.
- Light needs 5 ns for each metre of glass. Work must be cut so that its pieces seldom talk.
:::
