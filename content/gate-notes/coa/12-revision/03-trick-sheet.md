---
id: trick-sheet
subject: coa
chapter: revision
title: "Every trick, and when it fails"
order: 3
prerequisites: [whole-machine]
pyq_topics: []
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "The tricks are collected from the lessons when the notes are built. Each is proved in its own chapter's checks."
updated: "2026-12-28"
---

You see a question that you have solved ten times. Your hand is writing already. In the third line stands “memory is **word** addressable”, and your answer is wrong by 2 bits.

A trick is a short cut through a field: quick, as long as no fence stands there. So learn each one with its fence:

- Read a title and say the **move** aloud.
- Then say **when it fails**. If you cannot, open it.
- A trick that you know only by half is worth less than the rule it came from.

Mark each one as known or to repeat. This device remembers it, and the next round holds only the ones to repeat.

Scope: **GATE 2027**, all of Computer Organisation and Architecture.

## All tricks

:::tricks{#all}
:::

## When a trick fails

**Picture it:** you drive home the usual way without thinking. Today there is one new sign. Who drives by habit does not see it.

Three questions that you know, each with **one** changed word:

:::machine{#fig-fails spec="coa-12-fails" depth="quick"}
:::

**Rule:** say the condition of the trick before you use it. If one word of the question breaks it, go back to the picture that it came from.

::::example{#ex-condition level="medium" title="Half a turn, or none?" depth="quick"}
“The head stands at the first sector of the file.” A turn takes 10 ms, and the file fills a quarter of the track. The habit says $5 + 2.5 = 7.5$ ms. What is wrong?

:::step{why="Where does half a turn come from? From a head that arrives at any moment."}
The condition: the place is not known.
:::

:::step{why="Here the first sector is already under the head."}
Nothing is waited for.
:::

:::answer
**2.5 ms.** The changed words were “stands at the first sector”.
:::
::::

**Spot it:** a question you know, with one more number or one other word.

:::trick{#trick-condition title="One word more, one look more" depth="quick"}
Mark the word that your last question of this kind did not have. Ask whether the trick allows it.

- **Works when:** you know where the trick comes from.
- **Fails when:** the new word is only decoration, like a clock rate in a question about tag bits. Then nothing changes.
- **Example:** “word addressable”: 16 bytes in a block are 4 addresses, so 2 bits of offset and not 4.
:::

::::example{#ex-load view="row" level="easy" title="Forwarding, and a LOAD before it" adds="the value comes later" depth="quick"}
“With forwarding nobody waits.” `LOAD R1, 0(R5)` is followed by `ADD R2, R1, R3`. How many cycles are lost in a pipeline with five stages?

:::step{why="Forwarding hands over a value that exists. A loaded value exists only after M."}
ADD needs it one cycle earlier.
:::

:::answer
**1 cycle.**
:::

:::machine{#fig-ex-load spec="coa-12-ex-load" depth="quick"}
:::
::::

::::example{#ex-slow view="row" level="medium" title="One stage takes three cycles" adds="the slowest stage sets the pace" depth="quick"}
Three stages take 1, 3 and 1 cycles. Two instructions run. The trick says $k + n - 1 = 4$ cycles. Is it so?

:::step{why="The trick counts one cycle for each stage."}
Here the first instruction alone needs $1 + 3 + 1 = 5$.
:::

:::step{why="The second one follows 3 cycles behind."}
$5 + 3$
:::

:::answer
**No: 8 cycles.**
:::

:::machine{#fig-ex-slow spec="coa-12-ex-slow" depth="quick"}
:::
::::

::::example{#ex-after view="row" level="gate" title="Share of which time?" adds="before or after the change" depth="quick"}
“After the change, the improved part takes 40% of the time. It has become 4 times as fast.” How many times as fast is the whole? Amdahl's formula with $p = 0.4$ gives 1.43.

:::step{why="Amdahl's share is measured before the change. This one is measured after it."}
Take the new time as 1: 0.4 improved, 0.6 as before.
:::

:::step{why="Turn the improvement back."}
$0.4 \times 4 + 0.6 = 2.2$
:::

:::answer
**2.2 times.** The changed word was “after”.
:::
::::

:::practice{id="nx-coa-12-03-q01" view="row" title="A familiar cache" depth="quick"}
:::
:::practice{id="nx-coa-12-03-q02" view="row" title="Which word matters?" depth="quick"}
:::
:::practice{id="nx-coa-12-03-q03" view="row" title="Forwarding once more" depth="quick"}
:::
:::practice{id="nx-coa-12-03-q04" view="row" title="A gain with a price" depth="quick"}
:::
:::practice{id="nx-coa-12-03-q05" view="row" title="When does k + n − 1 fail?" depth="quick"}
:::

:::summary{#summary title="Before you use a trick" depth="quick"}
- **Works when** is a condition. Check it on the question first.
- **Fails when** names the look-alike that the exam likes to ask.
- Two tricks give two answers? Then one condition was not met.
- No trick in sight? Draw the picture and count.
:::

Next: [Three timed tests](lesson:mock-tests).
