---
id: the-whole-story
subject: coa
chapter: todays-computer
title: The whole story
order: 6
prerequisites: [phone-to-supercomputer, chiplets]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, models and pictures; every number is worked out and checked by _checks/coa/ch18_whole_story.py."
  - "The speed of each machine, with its source: docs/gate/coa/BEYOND.md, Facts and their sources."
  - "Addition on the Intel 4004: MCS-4 data sheet, 1971. Vector units of the M1: Dougall Johnson."
updated: "2026-12-28"
---

A wheel with ten teeth, turned by hand. And a hall in which a million million million sums happen while you say “one”.

Between them lie not even four hundred years, and **not one miracle**. Only a chain of people who each stood before a wall and found a way round.

Scope: **extra, not asked in GATE**. It looks back at chapters 13 to 18, and shows what they have in common.

:::why{#why}
- **The problem:** You have met thirty inventions one by one. It is easy to remember them as a list, and to forget why each came.
- **The obvious way:** Learn the years.
- **Where it hurts:** Years explain nothing. Why did cores become many just then, and not before?
- **The idea:** Give **one job** to all the machines, and watch what holds each of them up. The next act is always the answer to that.
:::

:::terms{#terms}
- **The job:** Add a million pairs of numbers.
- **Throughput:** How much gets done in a second.
- **Latency:** How long one single thing takes.
- **Lane:** One of many adders that work in step.
- **Exaflop:** $10^{18}$ sums of numbers with a point in a second.
:::

## The film

**Picture it:** fourteen people get the same pile of a million sums. The first has a wheel, the last a hall of machines.

Let it run. The bar shows how far each machine would really be **since its act began**. Then open any act, or give them a larger job:

:::lab{lab="whole-story"}
:::

Three things to look for:

1. Two times the story goes **backwards**. The Baby and the first chip are slower than ENIAC. Both won all the same. Why?
2. From act 7 on the clock no longer helps. See what takes its place.
3. In act 11 the adding is done, and the machine still waits.

About act 1: ten seconds for a sum by hand is our own guess. All other times come from published figures. From act 7 on they say what the adders can do at best, when the numbers are already there.

## Quicker, or more at once?

:::machine{#fig-factor spec="coa-18-factor" depth="quick"}
:::

::::example{#ex-beats level="easy" title="A million in how many beats?" depth="quick"}
A graphics chip has 21,760 lanes and 2.407 billion beats a second. How long does it add at a million sums?

:::step{why="One sum for each lane in a beat, rounded up."}
$1{,}000{,}000 / 21{,}760 = 45.96$, so $46$ beats.
:::

:::step{why="Divide by the beats in a second."}
$46 / (2.407 \times 10^9) \approx 19 \times 10^{-9}$ s
:::

:::answer
**46 beats, about 19 ns.** ENIAC would need 3 minutes and 20 seconds.
:::
::::

## Then distance became the wall

:::machine{#fig-reach spec="coa-18-closer" depth="quick"}
:::

::::example{#ex-bring level="medium" title="Adding against bringing" depth="quick"}
Each sum needs two numbers of 4 bytes. The card's memory brings 1.792 million million bytes a second. How long does it take to bring the numbers for a million sums?

:::step{why="Count the bytes."}
$1{,}000{,}000 \times 2 \times 4 = 8 \times 10^6$ bytes
:::

:::step{why="Divide by what arrives in a second."}
$8 \times 10^6 / (1.792 \times 10^{12}) \approx 4.5 \times 10^{-6}$ s
:::

:::answer
**About 4.5 µs. Adding takes 0.019 µs**, more than two hundred times less. That is why caches, memory stacks and chips on chips came: they do not add faster, they stand **closer**.
:::
::::

## Five ideas that keep coming back

1. **Make the switch smaller.** Wheel, relay, valve, transistor, sheet. The switch changes, what it does stays.
2. **Keep what you will need close by.** Registers, cache, stacked memory.
3. **Do several things at once.** Pipeline, wide cores, lanes, many cores.
4. **Guess, and check later.** Branches, the next line of a cache.
5. **Build what the job needs.** Graphics, neural networks, video each got their own circuit.

You have met all five in the GATE part already. Chapters 13 to 18 only did them again, larger.

:::intuition{#picture title="Keep this picture" depth="quick"}
A river does not break through the mountain. It goes round, where the rock is softest at that moment. Computers did the same: smaller, then quicker, then wider, then closer.
:::

## And what comes next?

Nobody knows, and whoever is quite sure should be asked for their list of ten years ago. But the walls of today are known, and people work at each of them:

- **Heat:** Fewer steps for each sum, and circuits for one kind of work only.
- **Distance:** Chips on top of chips, and light in place of copper between them.
- **Size:** Sheets of a few atoms' thickness, stacked instead of laid side by side.
- **Quantum computers:** Good for a few special questions. They will not add your million numbers any faster.

:::world{#world}
- **Reading the news:** A new chip has “twice the cores”? Ask: does my job split into parts that need not wait?
- **Choosing a laptop:** The clock says little. The memory, its speed, and what is built in for your work say more.
- **Writing a program:** Go through your numbers in order, keep them together, and do the same to many at once. All fourteen acts work for you then.
:::

## You are at the end, and at the beginning

You began with a switch that a voltage closes. You built a gate from it, an adder, a memory, a processor of your own, and followed it into a hall in Shenzhen.

There is **no magic** anywhere on the way. If somebody asks you now what happens when they press a key, you can tell them, all the way down.

:::practice{id="nx-coa-18-06-q01" view="row" title="What was new in the Baby?" depth="quick"}
:::
:::practice{id="nx-coa-18-06-q02" view="row" title="The job on ENIAC" depth="quick"}
:::
:::practice{id="nx-coa-18-06-q03" view="row" title="Beats on a graphics chip" depth="quick"}
:::
:::practice{id="nx-coa-18-06-q04" view="row" title="Bringing the numbers" depth="quick"}
:::
:::practice{id="nx-coa-18-06-q05" view="row" title="Faster without a quicker clock" depth="quick"}
:::

:::summary{title="On one screen"}
- One job, a million sums: 9 days on relays, 3 minutes on valves, about 19 ns in the adders of a graphics chip.
- Until about 2004 the speed came from smaller switches and a quicker clock. Since then it comes from doing more at once.
- Today bringing the numbers takes longer than adding them. So everything moves closer together.
- Five ideas return in every age: smaller, closer, at once, guess, and build for the job.
- A slower machine can win, if it can do more: the Baby with its program, the first chip with its size.
:::
