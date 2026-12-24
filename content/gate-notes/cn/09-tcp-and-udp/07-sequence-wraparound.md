---
id: sequence-wraparound
subject: cn
chapter: tcp-and-udp
title: Sequence numbers that come round
order: 7
prerequisites: [tcp-segment, tcp-connection]
pyq_topics: [cn/transport]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/flow.ts and rules/tcp.ts, and worked out again by _checks/cn/_ch09_wrap.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 9293 section 3.4 and RFC 7323 section 5 (protection against wrapped sequence numbers)."
updated: "2026-12-24"
---

TCP has about 4.3 billion byte numbers. On a fast link they are used up in seconds, and then they begin again.
By the end you can compute how long one lap takes, how many bits a protocol needs, and where a new connection should begin to count.

**In the GATE 2027 syllabus.** One division answers three of the four past questions.

## When does a number come again?

**Spot it:** “wrap around”, “the next segment with the same sequence number”, a speed and a 32-bit field.

A copy of a segment can get stuck in the network and arrive late. That is dangerous if its number is in use again.

:::machine{#fig-lap spec="cn-09-lap" depth="quick"}
:::

**Rule:** $T_{\text{wrap}} = \dfrac{8 \cdot 2^{n}}{R}$ for numbers with n bits that count bytes. It must be longer than a segment can live.

Fast links break this rule with 32 bits. There each segment also carries a **timestamp**: an old copy shows an old time and is thrown away.

::::example{#ex-lap level="medium" title="200 Mbps" depth="quick"}
A sender uses a 200 Mbps link without a break. After how many seconds does TCP use a sequence number again?

:::step{why="Every byte takes a number, and there are 2³² of them."}
2³² = 4 294 967 296 bytes.
:::

:::step{why="Bytes to bits."}
× 8 = 34 359 738 368 bits.
:::

:::answer
34 359 738 368 / 200 000 000 = **171.8 s**.
:::
::::

:::trick{#trick-34 title="34 seconds at 1 Gbps" depth="quick"}
Remember one number: 32 bits last **34.4 s at 1 Gbps**. Divide by the speed in Gbps. The first number of the connection does not matter.

- **Works when:** the field has 32 bits and counts bytes.
- **Fails when:** it counts packets: multiply by the packet size. Another n: double or halve for each bit.
- **Example:** 0.2 Gbps: 34.4 / 0.2 = 172 s.
:::

::::example{#ex-lap-slow view="row" level="easy" title="100 Mbps" adds="a lap longer than a lifetime" depth="quick"}
The speed is 100 Mbps, and a segment lives for at most 120 s. Are 32 bits safe?

:::step{why="Ten times slower than 1 Gbps."}
One lap takes 343.6 s.
:::

:::answer
**Yes**: 343.6 s is more than 120 s.
:::

:::machine{#mv-lap-slow spec="cn-09-ex-lap-slow" depth="quick"}
:::
::::

::::example{#ex-lap-fast view="row" level="medium" title="10 Gbps" adds="many laps in one lifetime" depth="quick"}
How often does the same number appear while one old copy lives for 60 s?

:::step{why="One lap takes 34.36 / 10 s."}
3.436 s.
:::

:::step{why="Whole laps in 60 s."}
60 / 3.436 = 17.5.
:::

:::answer
**17 times**. Only timestamps can tell the copies apart.
:::

:::machine{#mv-lap-fast spec="cn-09-ex-lap-fast" depth="quick"}
:::
::::

::::example{#ex-lap-packets view="row" level="gate" title="Numbers that count packets" adds="what one number stands for" depth="quick"}
A protocol numbers its **packets** with 16 bits. Each packet has 1000 bytes, the link 100 Mbps. After which time does a number come again?

:::step{why="One lap is 65536 packets of 8000 bits."}
524 288 000 bits.
:::

:::step{why="Divide by the speed."}
5.24 s.
:::

:::answer
**5.24 s**. With one number per byte it would be 1000 times less.
:::
::::

:::pyq{id="cse-2018-cs-25" view="row" title="The same number at 1 Gbps" tests="trick-34" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q01" view="row" title="A lap at 500 Mbps" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q02" view="row" title="Half the bits" depth="quick"}
:::

## How many bits are needed?

**Spot it:** “minimum number of bits for the sequence number field”, with a speed and a lifetime (MSL).

Turn the question round. All bytes that leave during one lifetime need different numbers.

:::machine{#fig-bits spec="cn-09-bits-for" depth="quick"}
:::

**Rule:** $2^{n} \ge \dfrac{R \cdot T}{8}$, with the smallest whole n. T is the lifetime, not the RTT.

::::example{#ex-bits level="medium" title="400 Mbps, lifetime 100 s" depth="quick"}
A protocol numbers bytes. The link has 400 Mbps, and a segment lives for at most 100 s. How many bits must the number have?

:::step{why="Bytes sent in one lifetime."}
400 × 10⁶ × 100 / 8 = 5 × 10⁹.
:::

:::step{why="2³² = 4.29 × 10⁹ is too small."}
2³³ = 8.59 × 10⁹ is enough.
:::

:::answer
**33 bits**. Check: with 33 bits a lap takes 171.8 s, with 32 only 85.9 s.
:::
::::

:::trick{#trick-billion title="A billion is 30 bits" depth="quick"}
Write the count as x × 10⁹. Then n = 30 + the bits for x: 2 → 1, 4 → 2, 8 → 3, 16 → 4.

- **Works when:** x is not just above a power of two.
- **Fails when:** it is: 2³⁰ is 7 % more than 10⁹, so 8.2 × 10⁹ still fits into 33 bits. Compute those exactly.
- **Example:** 1.5 × 10⁹: x is below 2, so 31 bits.
:::

::::example{#ex-bits-slow view="row" level="easy" title="100 Mbps, 30 s" adds="below a billion" depth="quick"}
How many bits are needed?

:::step{why="Bytes in one lifetime."}
100 × 10⁶ × 30 / 8 = 375 × 10⁶.
:::

:::step{why="2²⁸ = 268 × 10⁶, 2²⁹ = 537 × 10⁶."}
28 are too few.
:::

:::answer
**29 bits**.
:::

:::machine{#mv-bits-slow spec="cn-09-ex-bits-slow" depth="quick"}
:::
::::

::::example{#ex-bits-fast view="row" level="medium" title="10 Gbps, 120 s" adds="how far TCP's field is from enough" depth="quick"}
How many bits would a new TCP need here, and how many are missing?

:::step{why="Bytes in one lifetime."}
10¹⁰ × 120 / 8 = 150 × 10⁹.
:::

:::step{why="2³⁷ = 137 × 10⁹, 2³⁸ = 275 × 10⁹."}
38 bits.
:::

:::answer
**38 bits**, 6 more than TCP has.
:::

:::machine{#mv-bits-fast spec="cn-09-ex-bits-fast" depth="quick"}
:::
::::

::::example{#ex-bits-speed view="row" level="gate" title="The fastest safe link" adds="the same rule, solved for the speed" depth="quick"}
A segment lives for at most 120 s. Up to which speed are 32 bits enough?

:::step{why="Solve 2ⁿ = R T / 8 for R."}
R = 8 × 2³² / 120.
:::

:::answer
**286.3 Mbps**.
:::
::::

:::pyq{id="cse-2023-cs-40" view="row" title="Which field lengths are safe?" tests="trick-billion" depth="quick"}
:::
:::pyq{id="cse-2022-cs-50" view="row" title="Bits for 1 Gbps and 60 s" tests="trick-billion" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q03" view="row" title="Bits for a faster link" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q04" view="row" title="Which statements hold?" depth="quick"}
:::

## Where does a connection begin to count?

**Spot it:** “initial sequence number”, “time-of-day clock”, “after a crash”.

A host that crashes forgets its numbers, but its old segments still travel. If it always began at 0, old and new would mix.

:::machine{#fig-first spec="cn-09-first-number" depth="quick"}
:::

**Rule:** take the first number from a clock that also runs while the host is down. Then new numbers lie above the old ones, unless a connection was
faster than the clock.

::::example{#ex-first level="medium" title="The slowest allowed rate" depth="quick"}
A segment lives for at most 120 s. Two different segments of a connection may not carry the same number while both can be alive. At which rate must the numbers grow at least?

:::step{why="In 120 s the number must move on, by 1 or more."}
1 / 120 per second.
:::

:::answer
**0.0083 per second**. GATE 2009 asks this with 64 s.
:::
::::

:::trick{#trick-one-per-life title="One number per lifetime" depth="quick"}
The slowest rate is 1 / T. The speed of the clock is not needed: it limits how **fast** the numbers may grow, not how slowly.

- **Works when:** the question asks for the **minimum** rate.
- **Fails when:** it asks for the maximum. Then the clock's speed is the limit.
- **Example:** T = 64 s: 1/64 ≈ 0.0156 per second.
:::

::::example{#ex-first-clock view="row" level="easy" title="The clock keeps them apart" adds="a start above all old numbers" depth="quick"}
The clock counts 1000 per second. A connection starts at 0, uses 500 numbers per second and crashes after 30 s. At 40 s it starts again. With which number, and which was the last old one?

:::step{why="The clock went on running."}
New: 40 × 1000 = 40 000.
:::

:::step{why="500 per second for 30 s."}
Old: up to 15 000.
:::

:::answer
**40 000**, far above **15 000**.
:::

:::machine{#mv-first-clock spec="cn-09-ex-first-clock" depth="quick"}
:::
::::

::::example{#ex-first-lap view="row" level="medium" title="When does the clock come round?" adds="the clock is a number with a lap too" depth="quick"}
The clock counts once per millisecond, and its low 32 bits are used. After how many days does it begin again?

:::step{why="One lap in seconds."}
2³² / 1000 = 4 294 967 s.
:::

:::step{why="A day has 86400 s."}
49.7 days.
:::

:::answer
After about **49.7 days**, much longer than any segment lives.
:::
::::

::::example{#ex-first-fast view="row" level="gate" title="Faster than the clock" adds="why there is a highest rate too" depth="quick"}
As before, but the connection uses 2000 numbers per second. A segment lives for 64 s. Is the new start at 40 s safe?

:::step{why="Old numbers reach 30 × 2000."}
60 000 is above the new start, 40 000.
:::

:::step{why="Number 40 000 was used at 20 s and may live until 84 s."}
It is still alive at 40 s.
:::

:::answer
**No**. Either the connection stays slower than the clock, or the host waits for one lifetime.
:::

:::machine{#mv-first-fast spec="cn-09-ex-first-fast" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-47" view="row" title="The slowest rate for 64 s" tests="trick-one-per-life" depth="quick"}
:::
:::practice{id="nx-cn-09-07-q05" view="row" title="A clock with 4 µs" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- One lap of the numbers: 8 · 2ⁿ / R, when they count bytes.
- 32 bits: 34.4 s at 1 Gbps, 344 s at 100 Mbps, 3.4 s at 10 Gbps.
- Enough bits: 2ⁿ ≥ R · T / 8, with the lifetime T, not the RTT.
- 10⁹ is about 2³⁰. Near a power of two, compute exactly.
- Fast links use timestamps to tell old copies from new ones.
- The first number comes from a clock that never stops. Slowest rate: one number per lifetime.
:::

Next: [Congestion control](lesson:congestion-control).
