---
id: cn-tricks
subject: cn
chapter: revision
title: "Every trick on one page"
order: 3
prerequisites: [cn-revision]
pyq_topics: []
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "The tricks are collected from the lessons by scripts/build-gate-notes.js. Each is proved in its own chapter's checks."
updated: "2026-12-24"
---

A trick is a short cut through a field. It is quick because you know that no fence stands in the way. On the day somebody puts up a fence, the same path costs more time
than the road.

So learn each trick with its fence:

- Read a title and say the **move** aloud.
- Then say **when it fails**. If you cannot, open it.
- A trick that you know only by half is worth less than the rule it came from.

Mark each one as known or to repeat. This device remembers it, and the next round holds only the ones to repeat.

## All tricks

:::tricks{#all}
:::

## When a trick fails

**Picture it:** you know a question. You have solved ten like it. Your hand is already writing the formula, and this time there is **one other word**: “the ACK takes 1 ms”.

The formula is still beautiful, and the answer is wrong. Questions for two marks are often built like this.

:::machine{#fig-fails spec="cn-15-fails" depth="quick"}
:::

**Rule:** say the condition of the trick before you use it. If one word of the question breaks it, go back to the picture that the trick came from.

::::example{#ex-condition level="medium" title="A window with a buffer" depth="quick"}
A sender has a window of 10 frames. One cycle is 8 frames long. “So it is busy 10/8 = 125% of the time.” What is wrong?

:::step{why="Where does W/c come from? In one cycle the sender sends W frames and then waits."}
The condition: it **waits**, so $W < c$.
:::

:::step{why="Here the first ACK is back before the window is used up."}
$10 > 8$: the sender never waits.
:::

:::answer
The condition does not hold. The link is busy **100%** of the time.
:::
::::

**Spot it:** a question you know, with one more number or one other word.

:::trick{#trick-condition title="One word more, one look more" depth="quick"}
Mark the word that your last question of this kind did not have. Ask whether the trick allows it.

- **Works when:** you know where the trick comes from.
- **Fails when:** the new word is only decoration, like a rate in a question about addresses. Then nothing changes.
- **Example:** “the ACK takes as long as a frame”: the cycle is $2 + 2a$ frames, not $1 + 2a$.
:::

::::example{#ex-ack view="row" level="easy" title="The ACK has a size" adds="one more length in the cycle" depth="quick"}
A frame takes 8 ms, one way 1 ms, the ACK 1 ms. The trick says $k/(k+2)$ with $k = T_t/T_p = 8$. Is it 80%?

:::step{why="The trick takes the cycle as Tt + 2Tp."}
$8 + 2 = 10$ ms, without the ACK.
:::

:::step{why="The ACK adds its own time."}
$8 + 2 + 1 = 11$ ms
:::

:::answer
**No: 72.7%**, which is 8/11.
:::

:::machine{#fig-ex-ack spec="cn-15-ex-ack" depth="quick"}
:::
::::

::::example{#ex-hole view="row" level="medium" title="A block with a hole" adds="another route takes a part away" depth="quick"}
10.0.0.0/24 goes to P, 10.0.0.64/26 to Q. For how many addresses does a packet go to P?

:::step{why="A /24 has 256 addresses, if nobody else claims a part of it."}
The /26 lies inside and is longer.
:::

:::step{why="The longest prefix wins, so its 64 addresses go to Q."}
$256 - 64$
:::

:::answer
**192**.
:::

:::machine{#fig-ex-hole spec="cn-15-ex-hole" depth="quick"}
:::
::::

::::example{#ex-bridge view="row" level="gate" title="Six boxes on the way" adds="the word on the box decides, not the drawing" depth="quick"}
Two hosts are joined by switch, router, bridge, router, switch, hub. How many frames carry one packet, and how many pairs of MAC addresses does it show?

:::step{why="Who opens the frame? Only a machine that works with IP."}
Two routers. A bridge is a switch, and a hub only repeats bits.
:::

:::step{why="One frame from the host, one from each router."}
$2 + 1 = 3$
:::

:::answer
**3** frames, **3** pairs.
:::
::::

Test 3 has ten such questions. In each one, a habit of yours gives a wrong answer.

::::mock{#test-3 title="Test 3" minutes="27" depth="quick"}
:::practice{id="nx-cn-15-03-q01" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q02" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q03" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q04" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q05" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q06" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q07" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q08" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q09" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-cn-15-03-q10" view="row" title="Question 10" depth="quick"}
:::
::::

:::summary{#summary title="Before you use a trick" depth="quick"}
- **Works when** is a condition. Check it on the question first.
- **Fails when** names the look-alike that the exam likes to ask.
- Two tricks give two answers? Then one condition was not met.
- No trick in sight? Draw the picture and count.
:::
