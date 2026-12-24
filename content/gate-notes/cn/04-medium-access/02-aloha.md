---
id: aloha
subject: cn
chapter: medium-access
title: ALOHA
order: 2
prerequisites: [sharing-a-channel]
pyq_topics: [cn/datalink]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every chance and throughput is worked out by _checks/cn/_ch04_02.py, and the two curves are checked against simulated traffic."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch04_02.py."
  - "Facts checked against N. Abramson, The ALOHA System (1970), and Tanenbaum and Wetherall, Computer Networks, section 4.2.1."
updated: "2026-12-24"
---

In ALOHA a host with a frame simply sends it. If the frame is lost, it waits a random time and sends again. That sounds hopeless, but it can be computed. By the end
you can write the chance of success from the words of the question, and derive both throughput curves.

**GATE 2027:** medium access control.

## Exactly one sender in a slot

**Spot it:** “each station transmits with probability p in each slot”, “only one station transmits”.

A slot is useful only if **one** host sends **and all the others stay silent**. Watch every pattern that can happen.

:::machine{#fig-one spec="cn-04-one-sender" depth="quick"}
:::

**Rule:** add one product for each host: it sends, the others do not. With $n$ equal hosts, $P = n \, p \, (1 - p)^{n - 1}$.

::::example{#ex-one level="easy" title="Three different hosts" depth="quick"}
A, B and C send in a slot with chances 0.1, 0.2 and 0.3. What is the chance that the slot carries a frame without a collision?

:::step{why="Only A, only B, only C. Each time the other two are silent."}
$0.1 \cdot 0.8 \cdot 0.7 = 0.056$, $\; 0.9 \cdot 0.2 \cdot 0.7 = 0.126$, $\; 0.9 \cdot 0.8 \cdot 0.3 = 0.216$
:::

:::answer
The cases exclude each other, so add them: **0.398**. Check: it must be below $0.1 + 0.2 + 0.3$.
:::
::::

:::trick{#trick-odds title="All silent, times the odds" depth="quick"}
Multiply all the silent chances once: $Q$. Then $P = Q \cdot \sum \frac{p_i}{1 - p_i}$. You write one product, not $n$.

- **Works when:** the hosts have different chances, all below 1.
- **Fails when:** a host sends for certain. Then only the others' silence counts: $P$ is their product.
- **Example:** $Q = 0.9 \cdot 0.8 \cdot 0.7 = 0.504$, and $0.504 \cdot (\frac19 + \frac14 + \frac37) = 0.398$.
:::

:::trick{#trick-one-host title="One host, or the channel?" depth="quick"}
“A given station succeeds” has no factor $n$: it is $p(1 - p)^{n - 1}$. “Some station succeeds” has it.

- **Works when:** all hosts use the same $p$.
- **Fails when:** you divide the channel's chance by $n$ although the hosts differ.
- **Example:** 3 hosts with $p = 0.2$: one host 0.128, the channel 0.384.
:::

::::example{#ex-one-two view="row" level="easy" title="Two equal hosts" adds="the short formula with n = 2" depth="quick"}
Two hosts each send with $p = 0.3$. How often is a slot useful?

:::step{why="A sends and B is silent, or the other way round."}
$2 \cdot 0.3 \cdot 0.7$
:::

:::answer
**0.42.** The slot is empty with 0.49 and holds a collision with 0.09.
:::

:::machine{#fig-ex-one-two spec="cn-04-ex-one-two" depth="quick"}
:::
::::

::::example{#ex-one-given view="row" level="medium" title="The share of one host" adds="one given host against the whole channel" depth="quick"}
Three hosts each send with $p = 0.2$. How many frames for each slot does A get through, and how many does the channel carry?

:::step{why="A sends, B and C are silent. This is one row of the table."}
$0.2 \cdot 0.8 \cdot 0.8 = 0.128$
:::

:::answer
**A: 0.128. The channel: $3 \cdot 0.128 = 0.384$.**
:::

:::machine{#fig-ex-one-given spec="cn-04-ex-one-given" depth="quick"}
:::
::::

::::example{#ex-one-idle view="row" level="gate" title="Only the empty slots are known" adds="p has to be found first, from the silence" depth="quick"}
Two equal hosts share a slotted channel. 36% of all slots are empty. What share of the slots carries a frame?

:::step{why="Empty means that both are silent."}
$(1 - p)^2 = 0.36$, so $1 - p = 0.6$ and $p = 0.4$.
:::

:::answer
$2 \cdot 0.4 \cdot 0.6 =$ **0.48**. The other 16% are collisions, and $36 + 48 + 16 = 100$.
:::
::::

:::pyq{id="cse-2015-1-cs-29" view="row" title="Four nodes with different chances" tests="fig-one,ex-one" depth="quick"}
:::
:::pyq{id="cse-2007-cs-65" view="row" title="Only one of n stations" tests="fig-one" depth="quick"}
:::
:::pyq{id="it-2004-it-85" view="row" title="0.16 frames for each host" tests="trick-one-host" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q01" view="row" title="Three hosts, one of them eager" depth="quick"}
:::

## The best p

**Spot it:** “what value of p maximises”, “maximum efficiency”, “for a large number of stations”.

If all are shy, slots stay empty. If all are eager, they collide. Drag the point to find the top between the two.

:::machine{#fig-best spec="cn-04-best-p" depth="quick"}
:::

**Rule:** the best chance is $p = \frac{1}{n}$. Then $P = \left(1 - \frac{1}{n}\right)^{n - 1}$, which sinks towards $\frac{1}{e} = 0.368$ as $n$ grows.

::::example{#ex-best level="easy" title="Four hosts at their best" depth="quick"}
Four hosts share a slotted channel. Which $p$ is best, and how many slots are then useful?

:::step{why="One sender on average: 4p = 1."}
$p = 0.25$
:::

:::answer
$P = 4 \cdot 0.25 \cdot 0.75^3 = 0.75^3 =$ **0.422**. Check: it lies between 0.5 for two hosts and 0.368 for very many.
:::
::::

:::trick{#trick-one-average title="One sender on average" depth="quick"}
Do not differentiate. The top is where the average number of senders $n \cdot p$ is 1.

- **Works when:** all hosts use the same $p$, and you may choose it.
- **Fails when:** $p$ is fixed by the question. Then compute with that $p$.
- **Example:** 20 hosts: $p = 0.05$, and $0.95^{19} = 0.377$.
:::

::::example{#ex-best-two view="row" level="easy" title="Two hosts" adds="the smallest case has the highest top" depth="quick"}
What is the best $p$ for two hosts, and what is the chance then?

:::step{why="2p = 1."}
$p = 0.5$, and $P = 2 \cdot 0.5 \cdot 0.5$.
:::

:::answer
**0.5.** No larger group reaches this.
:::

:::machine{#fig-ex-best-two spec="cn-04-ex-best-two" depth="quick"}
:::
::::

::::example{#ex-best-fixed view="row" level="medium" title="p is fixed, n is free" adds="now the number of hosts is chosen" depth="quick"}
Every host sends with $p = 0.1$. For how many hosts does the channel carry the most?

:::step{why="Compare n with n − 1: one more host helps while its share outweighs the new collisions."}
$\frac{P(n)}{P(n - 1)} = \frac{n}{n - 1} \cdot 0.9 \ge 1$ exactly when $n \le 10$.
:::

:::answer
**10 hosts**, and 9 are just as good: both give $0.9^9 = 0.387$.
:::

:::machine{#fig-ex-best-fixed spec="cn-04-ex-best-fixed" depth="quick"}
:::
::::

::::example{#ex-best-eager view="row" level="gate" title="Twice too eager" adds="what a wrong p costs a large group" depth="quick"}
100 hosts use $p = 0.02$, twice the best value. How much of the best throughput is lost?

:::step{why="Two senders on average."}
$100 \cdot 0.02 \cdot 0.98^{99} = 0.271$, and the best is $0.99^{99} = 0.370$.
:::

:::answer
About **27%** is lost. Half the best $p$ would cost only 18%, so too few senders are better than too many.
:::
::::

:::practice{id="nx-cn-04-02-q02" view="row" title="Five hosts at the top" depth="quick"}
:::

## Pure ALOHA

**Spot it:** “pure ALOHA”, “Poisson”, “frames per second in total, including retransmissions”.

Without slots a host starts at any moment. All frames last one **frame time** $T = \frac{L}{R}$. When is one frame safe?

:::machine{#fig-zone spec="cn-04-zone" depth="quick"}
:::

The danger zone is $2T$ long. Let $G$ be the number of starts in one $T$, **new frames and repeated ones**. For Poisson traffic, the chance of no other start in $2T$ is $e^{-2G}$.

:::machine{#fig-curve spec="cn-04-curve" depth="quick"}
:::

**Rule:** $S = G \, e^{-2G}$ frames arrive in one $T$. The most is $\frac{1}{2e} = 0.184$, at $G = \frac12$.

::::example{#ex-pure level="medium" title="From starts to arrivals" depth="quick"}
Pure ALOHA at 1 Mbps with frames of 2000 bits. All hosts together start 250 frames a second. How many arrive?

:::step{why="G counts starts in one frame time, so find T first."}
$T = 2$ ms, and $G = 250 \cdot 0.002 = 0.5$
:::

:::step{why="This is the share of the time that carries good frames."}
$S = 0.5 \cdot e^{-1} = 0.184$
:::

:::answer
$\frac{0.184}{0.002 \text{ s}} =$ **92 frames a second**. Check: fewer than the 250 that started.
:::
::::

:::trick{#trick-survive title="Starts a second, times survival" depth="quick"}
Skip $S$. Each start survives with $e^{-2G}$, so $x$ starts a second give $x \cdot e^{-2G}$ frames a second.

- **Works when:** $x$ counts all starts, the repeated ones too.
- **Fails when:** the question gives only the new frames. In a steady state those are already the ones that arrive.
- **Example:** 1000 starts and $G = 1$: $1000 \cdot e^{-2} = 135$.
:::

::::example{#ex-pure-safe view="row" level="easy" title="Which frames survive?" adds="the danger zone read from a drawing" depth="quick"}
Four frames of length $T$ start at 0, 0.8, 2.0 and 3.2 (in units of $T$). Which ones arrive in pure ALOHA?

:::step{why="Two frames collide when their starts are less than T apart."}
The gaps are 0.8, 1.2 and 1.2.
:::

:::answer
**The third and the fourth.** Only the first two are too close.
:::

:::machine{#fig-ex-pure-safe spec="cn-04-ex-pure-safe" depth="quick"}
:::
::::

::::example{#ex-pure-double view="row" level="medium" title="More traffic, less throughput" adds="beyond the top the curve falls" depth="quick"}
In the example above the hosts start 500 frames a second in place of 250. How many arrive now?

:::step{why="Twice the starts: G = 1, right of the top."}
$500 \cdot e^{-2} = 67.7$
:::

:::answer
**About 68 a second**, fewer than the 92 of before.
:::

:::machine{#fig-ex-pure-double spec="cn-04-ex-pure-double" depth="quick"}
:::
::::

::::example{#ex-pure-most view="row" level="gate" title="The most it can carry" adds="the peak, turned into frames a second" depth="quick"}
Pure ALOHA at 10 Mbps with frames of 1000 bits. Every host creates 2 new frames a second. How many hosts can there be at most?

:::step{why="New frames that keep coming must also keep arriving, so they are S, not G."}
$T = 0.1$ ms. At most $\frac{0.1839}{0.0001} = 1839$ frames arrive in a second.
:::

:::answer
$\frac{1839}{2} = 919.7$, so **919 hosts**.
:::
::::

:::pyq{id="cse-2021-2-cs-54" view="row" title="1,000 transmissions a second" tests="fig-curve,ex-pure" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q03" view="row" title="Successful frames a second" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q04" view="row" title="Four claims about G and S" depth="quick"}
:::

## Slotted ALOHA

**Spot it:** “slotted ALOHA”, “a frame can start only at the beginning of a slot”.

Take the same traffic, but let every frame wait for the next tick of a clock.

:::machine{#fig-snap spec="cn-04-snap" depth="quick"}
:::

Two frames now overlap fully or not at all. Only a frame that became ready in the **same** slot is dangerous, so the zone is $T$ long and not $2T$.

**Rule:** $S = G \, e^{-G}$. The most is $\frac{1}{e} = 0.368$, at $G = 1$: twice as much as without slots.

::::example{#ex-slotted level="easy" title="The same traffic on ticks" depth="quick"}
1 Mbps, frames of 2000 bits, 250 starts a second in all. How many frames arrive in slotted ALOHA?

:::step{why="G is 0.5, as before. Only the exponent has changed."}
$250 \cdot e^{-0.5} = 250 \cdot 0.607$
:::

:::answer
**152 frames a second**, against 92 without slots.
:::
::::

:::trick{#trick-empty title="Empty, good, broken" depth="quick"}
A slot is empty with $e^{-G}$ and good with $G \, e^{-G}$. The rest is broken. So the empty slots give you $G$.

- **Works when:** slotted ALOHA with Poisson traffic.
- **Fails when:** $n$ hosts send with a given $p$. Then empty is $(1 - p)^n$.
- **Example:** at $G = 1$: 36.8% empty, 36.8% good, 26.4% broken.
:::

::::example{#ex-slotted-saved view="row" level="easy" title="Ticks save two frames" adds="frames that touch can end up in different slots" depth="quick"}
Three frames are ready at 0.8, 1.2 and 3.3 (in units of $T$). Which ones arrive in pure ALOHA, and which in slotted ALOHA?

:::step{why="Without slots the first two overlap. With slots they start at 1 and at 2."}
0.8 waits for tick 1, 1.2 for tick 2, and 3.3 for tick 4.
:::

:::answer
**Pure: only the third. Slotted: all three.**
:::

:::machine{#fig-ex-saved spec="cn-04-ex-saved" depth="quick"}
:::
::::

::::example{#ex-slotted-same view="row" level="medium" title="Ready in the same slot" adds="ticks cannot save frames of one slot" depth="quick"}
Now the frames are ready at 1.1, 1.9 and 2.5. Which ones arrive in slotted ALOHA?

:::step{why="1.1 and 1.9 both wait for tick 2. 2.5 waits for tick 3."}
The first two start together.
:::

:::answer
**Only the third.** In pure ALOHA all three would be lost.
:::

:::machine{#fig-ex-same spec="cn-04-ex-same" depth="quick"}
:::
::::

::::example{#ex-slotted-idle view="row" level="gate" title="One slot in ten is empty" adds="reading the load from the empty slots" depth="quick"}
In a slotted ALOHA channel 10% of the slots are empty. Is the channel overloaded, and what is the throughput?

:::step{why="Empty slots give G."}
$e^{-G} = 0.1$, so $G = \ln 10 = 2.30$.
:::

:::answer
$S = 2.30 \cdot 0.1 =$ **0.23**. Yes, overloaded: $G$ is above 1, and fewer starts would carry more.
:::
::::

:::practice{id="nx-cn-04-02-q05" view="row" title="Load from the empty slots" depth="quick"}
:::

## How many tries does it take?

**Spot it:** “average number of transmissions of a frame”, “expected number of attempts”.

Let every try succeed with the same chance $q$. How often must a frame be sent?

:::machine{#fig-tries spec="cn-04-tries" depth="quick"}
:::

**Rule:** a frame needs $\frac{1}{q}$ tries on average.

::::example{#ex-tries level="easy" title="Tries at the top of the curve" depth="quick"}
Slotted ALOHA runs at its best load, $G = 1$. How often is a frame sent on average?

:::step{why="A try succeeds when nobody else uses the slot."}
$q = e^{-1} = 0.368$
:::

:::answer
$\frac{1}{q} = e =$ **2.72 tries**. Check: 1 start in a slot and 0.368 arrivals, so $\frac{1}{0.368}$ starts for each arrival.
:::
::::

:::trick{#trick-ratio title="Tries are G over S" depth="quick"}
Every arrival costs $\frac{G}{S}$ starts. So the average is $e^{2G}$ in pure and $e^{G}$ in slotted ALOHA.

- **Works when:** every frame is repeated until it arrives.
- **Fails when:** hosts give up after some tries. Then some starts belong to frames that never arrive.
- **Example:** pure ALOHA at $G = 0.5$: $e = 2.72$ tries.
:::

::::example{#ex-tries-slots view="row" level="easy" title="How many slots does A need?" adds="silent slots count as failed ones too" depth="quick"}
Two hosts always have a frame and send with $p = 0.5$ in each slot. After how many slots, on average, is A's frame out?

:::step{why="In one slot A must send and B must be silent."}
$q = 0.5 \cdot 0.5 = 0.25$
:::

:::answer
**4 slots.** In half of them A does not even try.
:::

:::machine{#fig-ex-quarter spec="cn-04-ex-quarter" depth="quick"}
:::
::::

::::example{#ex-tries-within view="row" level="medium" title="Out within three tries" adds="a chance is asked, not an average" depth="quick"}
Every try succeeds with $q = 0.5$. What is the chance that a frame is out after at most three tries?

:::step{why="Look at the opposite: three failures in a row."}
$1 - 0.5^3$
:::

:::answer
**0.875**, although the average is only 2 tries.
:::

:::machine{#fig-ex-half spec="cn-04-ex-half" depth="quick"}
:::
::::

::::example{#ex-tries-delay view="row" level="gate" title="From tries to time" adds="only failed tries are followed by a wait" depth="quick"}
Pure ALOHA at $G = 0.5$ with $T = 2$ ms. After a failed try a host waits 8 ms on average. How long does a frame take on average?

:::step{why="Each try takes T. Each failure adds a wait, and there is one try more than failures."}
2.72 tries and 1.72 waits: $2.72 \cdot 2 + 1.72 \cdot 8$
:::

:::answer
**19.2 ms.** With a wait after the last try too, you would find 27.2 ms.
:::
::::

:::practice{id="nx-cn-04-02-q06" view="row" title="Tries at a small load" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Exactly one sender: $n \, p \, (1 - p)^{n - 1}$, or a sum of products when the chances differ.
- One given host has no factor $n$.
- Best $p = \frac{1}{n}$: one sender on average. Many hosts reach $\frac{1}{e}$.
- $G$ counts all starts in one frame time, $S$ the arrivals.
- Pure: $S = G e^{-2G}$, at most 18.4% at $G = \frac12$. Slotted: $S = G e^{-G}$, at most 36.8% at $G = 1$.
- Frames a second: divide $S$ by the frame time.
- With success chance $q$, a frame needs $\frac{1}{q}$ tries.
:::

Next: [listen before you talk](lesson:csma), the step from ALOHA towards Ethernet.
