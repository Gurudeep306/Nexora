---
id: trick-sheet
subject: os
chapter: whole-system
title: "Every trick, and when it fails"
order: 2
prerequisites: [whole-system]
pyq_topics: []
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "The tricks are collected from the lessons when the notes are built. Each is checked with its own chapter."
  - "The numbers of the examples and answers are worked out again in content/gate-notes/_checks/os/ch8_whole-system.py."
updated: "2026-12-29"
---

You see a question that you have solved ten times. Your hand is writing already. In the third line stands “process P3 arrives **at 1**”, and your answer is wrong.

A trick is a short cut through a field: quick, as long as no fence stands there. So learn each one together with its fence.

:::why{#why-tricks}
- **The problem:** the exam gives you about three minutes for a question. Working out everything from the start takes longer.
- **The obvious way:** learn short cuts by heart.
- **Where it hurts:** the exam knows these short cuts too. It changes one word, and the short cut leads to a wrong option.
- **The idea:** learn each trick with the **one word** that breaks it.
:::

:::terms{#terms-tricks}
- **Works when:** the condition. Check it on the question first.
- **Fails when:** the look-alike that the exam likes to ask.
:::

:::world{#world-tricks}
- **Driving home without thinking** works every day, until one new sign stands there.
- **Autocorrect** is right most of the time. You still look at a name before you send it.
:::

## All tricks

**Try it:** read a title, say the move aloud, then say when it fails. If you cannot, open it. Mark each one as known or to repeat; the next round holds only the ones to repeat.

:::tricks{#all}
:::

## When a trick fails

Three questions that you know, each with **one** changed word.

::::example{#ex-later level="medium" title="One process comes later" depth="quick"}
“SJF and SRTF give the same chart.” P1 needs 8 ms and arrives at 0. P2 needs 2 ms and arrives **at 1**. How long does P2 wait with each?

:::step{why="SJF never takes the processor away."}
P2 begins at 8 and has waited $8 - 1 = 7$ ms.
:::

:::step{why="SRTF compares again when somebody arrives: 2 is less than the 7 that P1 still needs."}
P2 begins at 1.
:::

:::answer
**7 ms and 0 ms.** The trick holds only when all arrive together.
:::
::::

::::example{#ex-fifo view="row" level="medium" title="More frames, more faults" adds="another rule for the pages" depth="quick"}
“With more frames there are never more faults.” The pages are 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, and the rule is **FIFO**. How many faults with 3 frames, and with 4?

:::step{why="FIFO throws out the oldest page, even one that is used all the time."}
3 frames: 9 faults. 4 frames: 10 faults.
:::

:::answer
**9 and 10.** The trick holds for LRU and OPT, not for FIFO.
:::

:::machine{#fig-frames spec="os-06-frames" depth="quick"}
:::
::::

::::example{#ex-and view="row" level="gate" title="Two forks, not four processes" adds="the second one is not always reached" depth="quick"}
“Two calls of `fork()` make four processes.” How many are there after `fork() && fork();`?

:::step{why="In the parent the first call gives a number that is not 0, so the second one is made as well."}
The parent makes two children.
:::

:::step{why="In the first child it gives 0. C stops at once: 0 && anything is 0."}
This child makes none.
:::

:::answer
**3 processes.** The trick holds when every process reaches every call.
:::

:::machine{#fig-and spec="os-08-and" depth="quick"}
:::
::::

:::practice{id="nx-os-08-02-q01" view="row" title="fork with “or”" depth="quick"}
:::
:::practice{id="nx-os-08-02-q02" view="row" title="Turns with a price" depth="quick"}
:::
:::practice{id="nx-os-08-02-q03" view="row" title="One process is modest" depth="quick"}
:::

:::summary{#summary title="Before you use a trick" depth="quick"}
- **Works when** is a condition. Check it first.
- **Fails when** names the look-alike.
- Two tricks give two answers? Then one condition was not met.
- No trick in sight? Draw the clock, the frames or the tree, and count.
:::
