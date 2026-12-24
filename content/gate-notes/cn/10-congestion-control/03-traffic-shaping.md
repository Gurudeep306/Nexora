---
id: traffic-shaping
subject: cn
chapter: congestion-control
title: Leaky and token buckets
order: 3
prerequisites: [congestion-control]
pyq_topics: [cn/transport]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/congestion.ts and rules/tcp.ts, and worked out again by _checks/cn/_ch10_buckets.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 2697 and RFC 4115 (token bucket meters), the Linux tc-tbf manual and the nginx limit_req documentation."
updated: "2026-12-24"
---

You pay for a line of 2 Mbps, and a photo leaves your phone at 10 Mbps for a second. Then it gets slow. Nobody cheated you: a small counter in a router did exactly what it should.
What does it count?

**GATE support.** The topic is not named in the GATE 2027 syllabus, but two past questions asked for it, and it is quickly learned.

:::why{#why}
- **The problem:** Real traffic comes in bursts: a page, then nothing for ten seconds, then a photo. A provider has promised a certain rate to each customer, and must make sure
  that nobody takes more for long.
- **The obvious way:** Never let anyone send faster than the promised 2 Mbps.
- **Where it hurts:** You were silent for ten seconds, the line was free, and still your photo crawls. The time you did not use is lost.
- **The idea:** Let the silent time count. Permission to send is saved up at the promised rate, but only up to a limit. Who has saved, may be fast for a moment.
:::

:::terms{#terms}
- **Burst:** Much data in a short time, faster than the average.
- **Traffic shaping:** Delaying packets on purpose, so that the stream keeps to an agreed rate.
- **Token:** Permission to send one unit of data, for example one byte.
- **Capacity $C$:** How many tokens the bucket can hold.
- **Fill rate $\rho$ (rho):** How many tokens drip in each second. It is the promised average rate.
- **Peak rate $M$:** The fastest the line can go at all.
:::

## A thin pipe and a tank on the roof

You know this problem from water. The town's pipe is thin, and a shower needs much at once.

:::machine{#fig-tank spec="cn-10-story-tank" depth="quick"}
:::

- The tank does not make the pipe wider. On average you still get 2 litres a minute.
- But it **saves what you did not use**, and gives it back quickly.
- It has a size. After a long night there are 80 litres in it, not more.

## Build the bucket

1. **Send at once whatever comes.** *Fails:* one customer can fill the line for everybody.
2. **Put the data into a bucket with a small hole.** It drips out at the promised rate, whatever is poured in. That is the **leaky bucket**. *Fails:* a photo after a long silence is as slow as ever.
3. **Save permission, not data.** Tokens drip in all the time. A byte may leave when it takes a token with it. *Fails:* after a silent night you could flood the line for minutes.
4. **Let the bucket overflow.** More than $C$ tokens are never kept. That is the **token bucket**.

:::intuition{#picture title="Keep this picture" depth="quick"}
Leaky bucket: the *data* is the water, and the hole is small. Token bucket: the *permission* is the water, and the tap is wide. In the first a full bucket loses data, in the second only
tokens.
:::

:::world{#world}
- **Linux:** The command `tc` can limit a network card with `tbf`, the token bucket filter. You give it a rate and a bucket size.
- **Web servers:** nginx limits the requests of each visitor with the leaky bucket method. What is too much waits or gets an error.
- **Internet providers:** Routers measure each customer with token buckets and drop or mark what goes beyond the agreed rate.
- **Not TCP itself:** cwnd reacts to losses. A bucket does not react to anything. It keeps a rate agreed before.
:::

## How long at full speed?

**Picture it:** the bucket is full, and you begin to send as fast as the line can. How long does the luck last? Not just $C/M$, because while you empty the bucket,
new tokens keep dripping in. So count both.

:::machine{#fig-burst spec="cn-10-burst" depth="quick"}
:::

**Rule:** $S = \dfrac{C}{M - \rho}$ is the longest time at the peak rate, starting with a full bucket.

In words: what is in the bucket, divided by how fast its level falls. If ρ is almost as large as M, the level hardly falls and the burst is long. If ρ = 0, it is just C/M.

::::example{#ex-burst level="medium" title="Half a second" depth="quick"}
A token bucket holds 10 Mbit and is filled at 5 Mbps. The line has 25 Mbps. For how long can a full bucket feed the line, and how much is sent in this time?

:::step{why="The level falls by what goes out minus what comes in."}
25 − 5 = 20 Mbit per second
:::

:::step{why="10 Mbit are in it."}
10 / 20 = 0.5 s
:::

:::answer
**0.5 s**, and 25 × 0.5 = **12.5 Mbit**. Check: 10 lay ready, and 5 × 0.5 = 2.5 dripped in.
:::
::::

**Spot it:** “token bucket”, “initially full”, a capacity and two rates. Asked for: the longest time at the full rate, or the largest burst.

:::trick{#trick-minus title="Divide by the difference" depth="quick"}
Bucket ÷ (peak − fill). First bring bits and bytes together: one side of the question often speaks of MB, the other of Mbps.

- **Works when:** the bucket is full at the start and the peak is above the fill rate.
- **Fails when:** the bucket holds less at the start. Then put in that amount instead of C.
- **Example:** 6 MB, 4 MB/s against 1 MB/s: 6/3 = 2 s.
:::

::::example{#ex-burst-small view="row" level="easy" title="A small bucket" adds="only the rule" depth="quick"}
C = 6 MB, ρ = 4 MB/s, M = 8 MB/s. How long at the peak?

:::step{why="Divide by the difference."}
6 / (8 − 4)
:::

:::answer
**1.5 s**. With C/M you would get 0.75 s, only half of it.
:::

:::machine{#mv-burst-small spec="cn-10-ex-burst-small" depth="quick"}
:::
::::

::::example{#ex-burst-units view="row" level="medium" title="Bits and bytes" adds="the units do not fit at first" depth="quick"}
The bucket holds 1 MB (10⁶ bytes). Tokens come at 6 Mbps, the line has 10 Mbps. How long at full speed?

:::step{why="Rates are in bits, so turn the bucket into bits."}
1 MB = 8 Mbit
:::

:::step{why="Now the rule."}
8 / (10 − 6) = 2
:::

:::answer
**2 s**.
:::

:::machine{#mv-burst-units spec="cn-10-ex-burst-units" depth="quick"}
:::
::::

::::example{#ex-burst-size view="row" level="gate" title="How large must it be?" adds="the rule solved for C" depth="quick"}
A line has 30 Mbps, a customer has bought 10 Mbps. He may send at full speed for 0.4 s after a silence. How large is the bucket in bytes?

:::step{why="C = S · (M − ρ)."}
0.4 × 20 = 8 Mbit
:::

:::answer
**1 MB** (10⁶ bytes).
:::
::::

:::pyq{id="cse-2008-cs-58" view="row" title="A bucket of 16 Mbit" tests="trick-minus" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q01" view="row" title="2 MB of tokens" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q02" view="row" title="Choose the size" depth="quick"}
:::

## How long for all the data?

**Picture it:** now you have a certain amount, say a film of 11 MB, and want to know when it is through. There are two parts:

- a short one at the peak, until the bucket is empty,
- a long one at the fill rate, because then only fresh tokens let something out.

:::machine{#fig-output spec="cn-10-output" depth="quick"}
:::

**Rule:** $T = \dfrac{D - C}{\rho}$, if the data $D$ is more than the burst $M \cdot S$. Otherwise $T = D/M$.

In words: the full bucket pays for C, and the drip has to pay for the rest. The peak does not appear at all.

The same thought gives the most that can leave in any interval of length t. Neither the line nor the tokens can be cheated:

:::machine{#fig-most spec="cn-10-most" depth="quick"}
:::

**Rule:** $\text{most in time } t = \min(M t,\; C + \rho t)$.

::::example{#ex-output level="medium" title="13 MB through a small bucket" depth="quick"}
The full bucket holds 2 MB, tokens come at 4 MB/s, the line has 12 MB/s. How long do 13 MB take?

:::step{why="The burst: is it longer than the data?"}
S = 2/8 = 0.25 s, that is 3 MB. No.
:::

:::step{why="The drip pays for all but 2 MB."}
(13 − 2) / 4
:::

:::answer
**2.75 s**. Check: 0.25 s for 3 MB, then 10 MB at 4 MB/s are 2.5 s.
:::
::::

**Spot it:** a token bucket and an amount of data; “minimum time to transmit”, or “at most in t seconds”.

:::trick{#trick-pays title="The bucket pays for C" depth="quick"}
Take C off the data and divide the rest by the fill rate. One line instead of two phases.

- **Works when:** the bucket is full at the start and the data outlasts the burst.
- **Fails when:** the data fits into the burst, D ≤ M · S. Then it is D/M.
- **Example:** 9 MB, C = 1 MB, 2 MB/s: 4 s.
:::

::::example{#ex-output-inside view="row" level="easy" title="All in the burst" adds="the case in which the short way fails" depth="quick"}
C = 4 MB, ρ = 1 MB/s, M = 5 MB/s. How long do 4 MB take?

:::step{why="The burst could last 4/4 = 1 s, that is 5 MB."}
4 MB fit into it.
:::

:::answer
4/5 = **0.8 s**. (D − C)/ρ would say 0, which is impossible.
:::

:::machine{#mv-output-inside spec="cn-10-ex-output-inside" depth="quick"}
:::
::::

::::example{#ex-most-one view="row" level="medium" title="In a single second" adds="which of the two limits counts" depth="quick"}
C = 6 MB, ρ = 2 MB/s, M = 5 MB/s. How much can leave in 1 s at most, and in 4 s?

:::step{why="1 s: line 5, tokens 6 + 2 = 8."}
the line is the limit
:::

:::step{why="4 s: line 20, tokens 6 + 8 = 14."}
the tokens are the limit
:::

:::answer
**5 MB** and **14 MB**.
:::

:::machine{#mv-most-one spec="cn-10-ex-most-one" depth="quick"}
:::
::::

::::example{#ex-output-long view="row" level="medium" title="Mostly drip" adds="a long second part" depth="quick"}
C = 2 MB, ρ = 1 MB/s, M = 5 MB/s. How long do 6 MB take?

:::step{why="The burst is 2/4 = 0.5 s, 2.5 MB."}
6 MB outlast it.
:::

:::answer
(6 − 2)/1 = **4 s**. For 3.5 of the 4 seconds a five times faster line is of no use.
:::

:::machine{#mv-output-long spec="cn-10-ex-output-long" depth="quick"}
:::
::::

::::example{#ex-output-half view="row" level="gate" title="The bucket is not full" adds="another amount at the start" depth="quick"}
The bucket can hold 4 MB, but only 1 MB of tokens is in it. ρ = 2 MB/s, M = 6 MB/s. How long do 9 MB take?

:::step{why="Use what is really there: 1 MB."}
burst 1/4 s = 1.5 MB, less than 9
:::

:::step{why="The drip pays for the rest."}
(9 − 1) / 2
:::

:::answer
**4 s**. A full bucket would have needed 2.5 s.
:::
::::

:::pyq{id="cse-2016-1-cs-54" view="row" title="12 MB, a full bucket of 1 MB" tests="trick-pays" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q03" view="row" title="20 MB to send" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q04" view="row" title="The most in one second" depth="quick"}
:::

## Leaky or token?

**Picture it:** give both the same traffic. Someone is silent, then sends a lot, then a little again. The leaky bucket wants an even stream and does not care what was before.
The token bucket remembers the silence. Where do the two curves differ?

:::machine{#fig-compare spec="cn-10-compare" depth="quick"}
:::

**Rule:** a leaky bucket sends at most ρ at any time; too much data is lost. A token bucket keeps to ρ on average and allows bursts of up to C; only tokens are lost.

::::example{#ex-compare level="medium" title="Five packets after a silence" depth="quick"}
Both buckets have size 4 and rate 1 per second. After a long silence 5 packets arrive at once. When do they leave?

:::step{why="Leaky: 4 fit in, one is lost. One leaves per second."}
seconds 1, 2, 3, 4
:::

:::step{why="Token: 4 tokens are saved. The fifth packet waits for the next token."}
4 at once, 1 a second later
:::

:::answer
Leaky: **4 packets in 4 seconds, 1 lost**. Token: **4 at once, the fifth in second 2**, nothing lost.
:::
::::

**Spot it:** statements with “constant output rate”, “bursty traffic”, “idle host saves up”.

:::trick{#trick-inside title="What is inside the bucket?" depth="quick"}
Data inside: leaky. Tokens inside: token bucket. All the rest follows: what overflows, what is saved, and whether bursts pass.

- **Works when:** the statement speaks of one of the two alone.
- **Fails when:** both are put one behind the other. Then the leaky one limits the peak of the token bucket.
- **Example:** “discards packets when full”: leaky.
:::

::::example{#ex-compare-even view="row" level="easy" title="Even data" adds="no burst, no difference" depth="quick"}
2 units arrive every second. Both buckets have size 4 and rate 2. Who sends how much?

:::step{why="Never more than the rate arrives."}
Nothing has to wait.
:::

:::answer
Both send **2 per second**. The difference shows only in bursts.
:::

:::machine{#mv-compare-even spec="cn-10-ex-compare-even" depth="quick"}
:::
::::

::::example{#ex-compare-pause view="row" level="medium" title="A long pause first" adds="saved tokens and lost data in one run" depth="quick"}
Size 5, rate 1. Nothing for two seconds, then 7 units at once. How many leave in the third second, and how many are lost?

:::step{why="Leaky: 5 fit in, 1 leaves."}
2 lost
:::

:::step{why="Token: 5 tokens are ready."}
5 leave, 2 wait
:::

:::answer
Leaky: **1**, and 2 are lost. Token: **5**, none lost.
:::

:::machine{#mv-compare-pause spec="cn-10-ex-compare-pause" depth="quick"}
:::
::::

::::example{#ex-compare-row view="row" level="gate" title="One behind the other" adds="both in a chain" depth="quick"}
A token bucket (C = 8 Mbit, ρ = 2 Mbps) is followed by a leaky bucket with rate 6 Mbps, large enough to lose nothing. How long can 6 Mbps leave after a silence?

:::step{why="The leaky bucket is now the peak: M = 6."}
S = 8 / (6 − 2)
:::

:::answer
**2 s**, then 2 Mbps. Bursts pass, but never faster than 6 Mbps.
:::
::::

:::practice{id="nx-cn-10-03-q05" view="row" title="Four statements" depth="quick"}
:::
:::practice{id="nx-cn-10-03-q06" view="row" title="When has the last one left?" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- A bucket keeps an agreed rate before anything goes wrong. cwnd reacts afterwards.
- Leaky: data inside, even output, overflow loses data.
- Token: permission inside, bursts up to C, overflow loses tokens.
- Peak lasts S = C / (M − ρ), because tokens drip in meanwhile.
- All the data: T = (D − C) / ρ, or D/M if it fits into the burst.
- In time t at most min(Mt, C + ρt).
:::

Next: what all these segments carry, beginning with who speaks which language, in [Who speaks which protocol?](lesson:application-protocols).
