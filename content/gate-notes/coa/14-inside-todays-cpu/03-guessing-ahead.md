---
id: guessing-ahead
subject: coa
chapter: inside-todays-cpu
title: Guessing the way
order: 3
prerequisites: [out-of-order]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch14_todays_cpu.py."
  - "Two-level prediction: Yeh and Patt, 1992. Spectre: spectreattack.com and Kocher and others, 2018."
  - "The rules of the figures are in client/src/motion/computer/beyond/rules/schedule.ts."
updated: "2026-12-28"
---

You drive to a crossing at night. The sign is still far away, but the road behind you is full. Do you stop, or do you choose a way and turn round if it was wrong?

A core meets such a crossing in about every fifth instruction. It never stops.

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** After “if” or at the end of a loop there are two ways on. Which one is right is known only when the comparison is done.
- **The obvious way:** Wait for the answer.
- **Where it hurts:** With 4 instructions a cycle and a wait of 15 cycles, each question costs room for 60 instructions.
- **The idea:** **Guess**, go on at full speed, and throw the work away if the guess was wrong. Then make the guesses very, very good.
:::

:::terms{#terms}
- **Branch:** An instruction that may go on at another place: if, loop, call.
- **Taken:** The branch jumps. In a loop: go round again.
- **Predictor:** The part of the core that guesses.
- **Speculation:** Work done on trial, before it is known whether it is needed.
- **Flush:** Throwing the wrong work away.
- **History:** What the last branches did.
:::

## Beat it

**Picture it:** you play “guess my hand” with somebody who remembers everything you did. The more regular you are, the more you lose.

The predictor guesses your next answer **before** you give it. Press yes and no as you like. Then try to be unpredictable:

:::lab{lab="beat-the-predictor"}
:::

- Let it watch **a loop of four**: yes, yes, yes, no. One counter is wrong every fourth time, for ever. The history needs two rounds and is then always right.
- Most people cannot be random. After some time the history finds your habits.

## A counter with some patience

Why count to 3, when one bit could remember the last answer? Think of a loop that ends and is started again soon after:

:::machine{#fig-counter spec="coa-14-counter" depth="quick"}
:::

One bit is wrong **twice** in each round: at the end, and again at the next beginning. The counter is wrong **once**.

A single counter can never learn “every fourth time no”. For that the core must know **where in the pattern** it is. The last few outcomes tell it. So it keeps one counter for each such past. Tse-Yu Yeh and Yale Patt published this in the early 1990s, and today's predictors have grown from it.

**Rule:** a program that does the same as before is nearly free. A program that surprises pays.

## What a wrong guess costs

:::machine{#fig-cost spec="coa-14-cost" depth="quick"}
:::

::::example{#ex-cost level="medium" title="From 95% to 99%" depth="quick"}
A core does 4 instructions a cycle. Every fifth instruction is a branch, and a wrong guess costs 15 cycles. How many cycles do 1,000 instructions take with 95% right, and with 99%?

:::step{why="Without mistakes."}
$1000 / 4 = 250$ cycles.
:::

:::step{why="200 branches, 5% wrong."}
$10 \times 15 = 150$, together 400 cycles.
:::

:::step{why="200 branches, 1% wrong."}
$2 \times 15 = 30$, together 280 cycles.
:::

:::answer
**400 and 280 cycles.** Four percent better guesses make the program 1.43 times as fast.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A good waiter brings you the usual before you order. If you want something else today, he takes it back, and you lose a minute. On the other 99 days you did not wait at all.
:::

## The work that never happened

Cores were built on a simple belief: work that is thrown away leaves no trace. In January 2018 researchers showed the world that this is wrong. They called it **Spectre**.

:::machine{#fig-spectre spec="coa-14-spectre" depth="quick"}
:::

The numbers are thrown away. But the **cache** remembers which line was loaded, and time tells. Almost all fast processors of that time were affected, in computers, phones and servers. Since then programs, compilers and new cores have been changed to close the ways that are known.

:::world{#world}
- **Sorted data:** A loop with an “if” can run several times faster when the data are sorted. Then the answers come as yes, yes, yes, no, no, no.
- **Your browser:** After Spectre, browsers made their clocks less exact on purpose, so that a page cannot measure a cache.
- **Banking programs:** Code that handles keys avoids questions about them, so that no time tells anything.
:::

## The next wall

Now the core is wide, overtakes and guesses. And still, to make a photo brighter, it needs one instruction for every single pixel. Millions of times the same word: add, add, add.

:::practice{id="nx-coa-14-03-q01" view="row" title="Why guess at all?" depth="quick"}
:::
:::practice{id="nx-coa-14-03-q02" view="row" title="One counter in a loop" depth="quick"}
:::
:::practice{id="nx-coa-14-03-q03" view="row" title="What can a history learn?" depth="quick"}
:::
:::practice{id="nx-coa-14-03-q04" view="row" title="The price of wrong guesses" depth="quick"}
:::
:::practice{id="nx-coa-14-03-q05" view="row" title="What does Spectre read?" depth="quick"}
:::

:::summary{title="On one screen"}
- At a branch the core guesses and goes on. A wrong guess costs the work that was started since.
- A two-bit counter needs two surprises to change its mind: one mistake for each round of a loop.
- A history learns patterns, because each past has its own counter.
- Few wrong guesses still cost much: 95% instead of 99% means 1.43 times the cycles in our example.
- Thrown-away work leaves traces in the cache. Spectre reads them with a clock.
:::
