---
id: sharing-a-link
subject: cn
chapter: layers-and-switching
title: Multiplexing, queues and throughput
order: 6
prerequisites: [delay]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/ch01_pyqs.py."
  - "Facts checked against Kurose and Ross, Computer Networking, sections 1.3 and 1.4."
updated: "2026-12-23"
---

One link, many users. This lesson counts how many of them fit, follows the queue when they all talk at once, and shows why
the Internet shares its links and does not reserve them.

Scope: **GATE 2027** (performance metrics of switching).

## What other people cost you

Once more our three packets, and this time two strangers reach R1 first.

:::machine{#fig-shared spec="cn-01-shared" depth="quick"}
:::

The fixed ways to share are **FDM** (a band of frequencies for each user) and **TDM** (a time slot for each). A silent user's
place stays empty. **Statistical multiplexing** gives the link to whoever has a packet.

The whole chapter, from the first header to this queue, is one journey. Play it from the start, or open any act:

:::machine{#fig-scene spec="cn-01-scene" depth="quick"}
:::

## Peak or average: how many users?

**Spot it:** sources that are on and off, a link capacity, and the words “no buffer” or “large buffer”.

:::machine{#fig-peak spec="cn-01-peak" depth="quick"}
:::

**Rule:** no buffer: link / **peak** rate. Large buffer: link / **average** rate, with average = peak × on / (on + off).

::::example{#ex-peak level="medium" title="On for a quarter of the time" depth="quick"}
Link 60 Mbps. A source sends 6 Mbps for 1 s and is silent for 3 s. All are on at the same moments. How many fit?

:::step{why="Without a buffer everything must fit at the worst moment."}
60 / 6 = 10.
:::

:::step{why="With a buffer only the long run counts."}
Average 6 × 1/4 = 1.5 Mbps, and 60 / 1.5 = 40.
:::

:::answer
**10 without, 40 with** a large buffer.
:::
::::

:::trap{#trap-ratio title="1:2 is a third, not a half"}
On **to** off is 1:2. The whole cycle has 3 parts, so the source is on for 1/3 of the time.
:::

:::trick{#trick-cycle-factor title="Multiply by the whole cycle over on" depth="quick"}
Count the sources by their peak. A large buffer multiplies that number by (on + off) / on.

- **Works when:** the buffer is large and the division leaves no rest.
- **Fails when:** link / peak is not a whole number. Then divide the link by the average, and round only at the end.
- **Example:** 10 sources by peak, on to off 1:2: 10 × 3 = 30.
:::

::::example{#ex-peak-always view="row" level="easy" title="Sources that never rest" adds="a buffer cannot help steady sources" depth="quick"}
Sources send 5 Mbps all the time into a link of 40 Mbps. How many fit without a buffer, and with one?

:::step{why="Peak and average are the same."}
40 / 5 both times.
:::

:::answer
**8 and 8.** A buffer needs a valley to empty itself.
:::

:::machine{#fig-ex-peak-always spec="cn-01-ex-steady" depth="quick"}
:::
::::

::::example{#ex-peak-round view="row" level="medium" title="It does not divide" adds="round at the end, not in the middle" depth="quick"}
Link 50 Mbps, peak 8 Mbps, on to off 1:1. How many with a large buffer?

:::step{why="Average 4 Mbps."}
50 / 4 = 12.5.
:::

:::answer
**12.** By peak it is 6 (6.25), and 6 × 2 = 12 is right only by luck.
:::

:::machine{#fig-ex-peak-round spec="cn-01-ex-half" depth="quick"}
:::
::::

::::example{#ex-peak-buffer view="row" level="gate" title="How large must the buffer be?" adds="the buffer must hold what one hill brings too much" depth="quick"}
30 sources of 10 Mbps are on together for 1 ms, then off for 2 ms. The link has 100 Mbps. How much must the buffer hold?

:::step{why="While all talk, 300 Mbps come in and 100 go out."}
200 Mbps too much, for 1 ms: 200,000 bits.
:::

:::step{why="Can the valley empty it?"}
In 2 ms the link sends 200,000 bits.
:::

:::answer
**200,000 bits** (25,000 bytes). It is empty exactly when the next hill comes.
:::
::::

:::pyq{id="it-2006-cs-67" view="row" title="Sources with and without a buffer" tests="fig-peak,trap-ratio" depth="quick"}
:::
:::practice{id="nx-cn-01-06-q01" view="row" title="Voices with pauses" depth="quick"}
:::

## How long does the queue get?

**Spot it:** a list of arrivals per time unit, a fixed number that leaves, and “backlog”.

Go tick by tick. What waits now is what waited before, plus what came, minus what the link can send.

:::machine{#fig-queue spec="cn-01-queue" depth="quick"}
:::

**Rule:** $q \leftarrow \max(0,\; q + \text{in} - \text{out})$. Average backlog = sum of all q / number of ticks.

::::example{#ex-queue level="medium" title="Five ticks" depth="quick"}
Arrivals 4, 6, 1, 0, 3, and 3 leave in each tick. What is the average backlog?

:::step{why="Add, take away 3, and never go below zero."}
1, 4, 2, 0, 0.
:::

:::step{why="Every tick counts, also those with an empty queue."}
7 / 5.
:::

:::answer
**1.4 packets.**
:::
::::

:::trap{#trap-below-zero title="No credit for a quiet tick"}
In the fourth tick one more packet could have left. That chance is lost. A negative queue would wrongly help the next tick.
:::

:::trick{#trick-differences title="Write in − out first" depth="quick"}
Subtract the capacity from each arrival. Then run through these small numbers with a sum that is not allowed below zero.

- **Works when:** the capacity is the same in every tick.
- **Fails when:** you add up all differences at once. Then the zeros are missed: 4, 6, 1, 0, 3 would end at −1.
- **Example:** +1, +3, −2, −3, 0 gives 1, 4, 2, 0, 0.
:::

::::example{#ex-queue-calm view="row" level="easy" title="Never too much" adds="without a tick above capacity there is no queue" depth="quick"}
Arrivals 2, 3, 1, 3 and capacity 3. What is the backlog?

:::step{why="No tick brings more than can leave."}
0, 0, 0, 0.
:::

:::answer
**0.**
:::

:::machine{#fig-ex-queue-calm spec="cn-01-ex-calm" depth="quick"}
:::
::::

::::example{#ex-queue-order view="row" level="medium" title="The same packets, another order" adds="the order of arrivals changes the backlog" depth="quick"}
12 packets in 4 ticks, capacity 3: once as 6, 0, 6, 0 and once as 0, 0, 6, 6. Average backlogs?

:::step{why="Each burst has a quiet tick behind it."}
3, 0, 3, 0: average 1.5.
:::

:::step{why="Early quiet ticks are lost."}
0, 0, 3, 6: average 2.25.
:::

:::answer
**1.5 and 2.25**, with the same average load.
:::

:::machine{#fig-ex-queue-order spec="cn-01-ex-order" depth="quick"}
:::
::::

::::example{#ex-queue-lost view="row" level="gate" title="A buffer with an end" adds="a finite buffer turns waiting into loss" depth="quick"}
Arrivals 4, 6, 1, 0, 3 with capacity 3, but only 2 packets can wait after a tick. How many are lost?

:::step{why="Tick 1: 1 waits. Tick 2: 1 + 6 − 3 = 4, and two of them do not fit."}
2 are lost, 2 wait.
:::

:::step{why="Tick 3: 2 + 1 − 3 = 0. The rest fits."}
No further loss.
:::

:::answer
**2 packets.**
:::
::::

:::pyq{id="it-2007-cs-62" view="row" title="Twenty ticks of ten sources" tests="fig-queue,trick-differences" depth="quick"}
:::
:::practice{id="nx-cn-01-06-q02" view="row" title="The smallest capacity without a queue" depth="quick"}
:::
:::practice{id="nx-cn-01-06-q03" view="row" title="The longest wait" depth="quick"}
:::

## Reserve or share?

**Spot it:** each user is active with a probability p, and the question asks how many are supported.

Reserved places must be enough for all. Shared places must be enough for those who talk **now**.

:::machine{#fig-places spec="cn-01-places" depth="quick"}
:::

**Rule:** P(more than k of n talk) = $\sum_{i > k} \binom{n}{i} p^i (1 - p)^{n - i}$, when users are independent.

::::example{#ex-places level="medium" title="Three users, room for two" depth="quick"}
A link serves 2 users at a time. 3 users each talk half of the time, independently. How often is it too small?

:::step{why="Too small means all three talk."}
0.5 × 0.5 × 0.5.
:::

:::answer
**12.5%** of the time. Reserved, the third user would never get in.
:::
::::

:::trick{#trick-complement title="Count the smaller side" depth="quick"}
“More than k” or “at most k”: add up the side with fewer terms, and subtract from 1 if it was the other one.

- **Works when:** k is close to 0 or close to n.
- **Fails when:** you forget the term k itself. “More than 2 of 4” is 3 and 4, and “at most 2” holds the 2.
- **Example:** at least one of 10 talks: 1 − (1 − p)¹⁰, one term in place of ten.
:::

::::example{#ex-places-tdm view="row" level="easy" title="Reserved places" adds="reserved places are counted by division alone" depth="quick"}
A link of 1 Mbps is reserved in shares of 200 kbps. How many users, if each talks only 10% of the time?

:::step{why="A reserved share is taken, also in silence."}
1000 / 200.
:::

:::answer
**5 users.** On average only half a share is in use.
:::

:::machine{#fig-ex-places-tdm spec="cn-01-ex-tdm" depth="quick"}
:::
::::

::::example{#ex-places-ten view="row" level="medium" title="The same link, shared by 10" adds="twice the users for a tiny risk" depth="quick"}
Now 10 such users share the 5 places. How often do more than 5 talk?

:::step{why="Add the terms for 6, 7, 8, 9 and 10. The first is by far the largest."}
210 × 0.1⁶ × 0.9⁴ = 0.000138, and the others add 0.000009.
:::

:::answer
About **0.015%** of the time.
:::

:::machine{#fig-ex-places-ten spec="cn-01-ex-ten" depth="quick"}
:::
::::

::::example{#ex-places-none view="row" level="gate" title="Can one user take it all?" adds="a lone user gets the whole link only when it is shared" depth="quick"}
Ten users, a link of 1 Mbps. Only one of them is active and sends 1,000,000 bits. How long does it take with TDM of 10 equal slots,
and with packet switching?

:::step{why="One slot in ten is 100 kbps. The other nine pass empty."}
TDM: 10 s.
:::

:::step{why="Nobody else has a packet."}
Shared: 1 s.
:::

:::answer
**10 s against 1 s.**
:::
::::

:::practice{id="nx-cn-01-06-q04" view="row" title="Four users, room for two" depth="quick"}
:::
:::practice{id="nx-cn-01-06-q05" view="row" title="Alone in a TDM frame" depth="quick"}
:::

:::summary{title="On one screen"}
- FDM and TDM reserve. Statistical multiplexing lends the link to whoever has a packet.
- No buffer: link / peak. Large buffer: link / average.
- On to off a:b means on for a / (a + b) of the time.
- Queue: old + in − out, never below zero.
- The order of arrivals matters, not only their average.
- Sharing serves more users because they rarely all talk at once.
:::

Next chapter: framing, errors and what one link does to keep data safe.
