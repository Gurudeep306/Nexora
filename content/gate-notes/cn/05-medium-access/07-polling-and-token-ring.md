---
id: polling-and-token-ring
subject: cn
chapter: medium-access
title: Taking turns
order: 7
prerequisites: [delay, sharing-a-channel]
pyq_topics: [cn/datalink]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every round of the token is walked station by station by _checks/cn/_ch05_07.py."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch05_07.py, one with a note in content/gate-notes/_errata/cn-05.md."
  - "Facts checked against IEEE 802.5, and Tanenbaum and Wetherall, Computer Networks, sections 4.2.3 and 4.3."
updated: "2026-12-24"
---

In a meeting one microphone goes round the table. Only the one who holds it speaks. Nobody is ever interrupted, and everybody knows that their turn will come. But when only one person has something to say, the
microphone still has to travel past all the others.

**GATE support:** not named in the 2027 syllabus, but asked in 2004, 2007 and 2014. The method, one turn at a time, is useful everywhere.

:::why{#why}
- **The problem:** In a factory a robot must get its “stop!” within a few milliseconds, always.
- **The obvious way:** Use [Ethernet with backoff](lesson:backoff-and-efficiency), as in the office.
- **Where it hurts:** With bad luck, a frame collides again and again. The average is good, but nobody can promise a longest time.
- **The idea:** No competition at all. Somebody hands out the turns: a master who asks, or a token that goes round.
:::

:::terms{#terms}
- **Polling:** A master asks one station after the other: “do you have something?”
- **Token:** A very short frame that means “you may send now”. There is only one.
- **Ring:** Each station is joined to the next one, and the last to the first.
- **Ring latency $T_p$:** The time a bit needs once round the ring.
- **Hold:** How long a station keeps the token.
- **Monitor:** A station that watches whether the token is still alive.
:::

## One microphone goes round

:::machine{#fig-mic spec="cn-05-real-mic" depth="quick"}
:::

- There are no collisions, because there is only one microphone.
- Passing it on takes time in which nobody speaks.
- You can tell in advance how long you wait at most.

## Who hands out the turns?

1. **A master asks everybody in a row.** *Weak points:* asking takes time, and if the master fails, all is silent.
2. **No master: the turn itself travels.** Whoever has the token may send, then passes it to the next one. *Weak point:* the token can get lost, for example by noise. Then nobody may ever send again.
3. **One station watches.** If no token comes for too long, it makes a new one. *Open question:* how long is too long?

The first is **polling**, the second the **token ring**, the third its **monitor**. In each case the question is the same: how much of one round is really used for data?

:::intuition{#picture title="Keep this picture" depth="quick"}
Competing is like a crowd at a door: fast when few come, bad when many come. Taking turns is like a ticket machine: a little slow when you are alone, and still in good order when the hall is full.
:::

:::world{#world}
- **USB:** Your keyboard never speaks first. The computer asks it again and again whether a key was pressed. That is polling.
- **Bluetooth headsets:** In classic Bluetooth one device is the master and tells the other when it may send.
- **Factories:** PROFIBUS, a network for machines, passes a token between its controllers.
- **Offices:** IBM's token ring stood in many offices in the 1980s and 1990s. Cheap switches with Ethernet have replaced it.
:::

## Polling

**Picture it:** a master asks one station after the other. Whoever is asked may send one frame. Then the master asks the next one.

- The **question** takes time: it travels there, the station thinks, the answer starts.
- The **frame** is the only part you want.

Look at one turn, and how much of it is useful.

:::machine{#fig-poll spec="cn-05-poll" depth="quick"}
:::

**Rule:** $\eta = \frac{T_t}{T_t + T_{\text{poll}}}$, and the throughput is $\eta \cdot R$. The number of stations plays no part.

If a question costs as long as a frame, half of the channel is lost. The number of stations changes only how long each one waits.

::::example{#ex-poll level="easy" title="One turn is enough" depth="quick"}
20 stations share 10 Mbps. A polled station may send 1250 bytes, and each poll costs 250 µs. What is the largest throughput?

:::step{why="1250 bytes are 10000 bits."}
$T_t = 1000$ µs, so one turn lasts 1250 µs.
:::

:::answer
$\frac{1000}{1250} \cdot 10 =$ **8 Mbps** for all stations together, 0.4 Mbps for each.
:::
::::

**Spot it:** “uses polling”, “a polling delay of”, “maximum throughput of the channel”.

:::trick{#trick-turn title="Bits over the time of one turn" depth="quick"}
Skip the efficiency. Divide the bits of one turn by the time of that turn: bits per µs are Mbps.

- **Works when:** every station has something to send.
- **Fails when:** some are silent. Then take a whole round, with all its polls.
- **Example:** 10000 bits in 1250 µs are 8 Mbps.
:::

::::example{#ex-poll-long view="row" level="easy" title="Longer turns" adds="longer turns make polling cheaper, and the others wait longer" depth="quick"}
The stations may now send 2500 bytes per turn. What is the throughput?

:::step{why="The poll still costs 250 µs."}
20000 bits in $2000 + 250$ µs
:::

:::answer
**8.89 Mbps.** But a station now waits longer until it is asked again.
:::

:::machine{#fig-ex-poll-long spec="cn-05-ex-poll-long" depth="quick"}
:::
::::

::::example{#ex-poll-silent view="row" level="medium" title="Most stations are silent" adds="silent stations are asked as well" depth="quick"}
Three stations are polled, at 250 µs each. Only the first has frames, of 1000 µs. What is the efficiency?

:::step{why="One whole round: three questions, one frame."}
$3 \cdot 250 + 1000 = 1750$ µs
:::

:::answer
$\frac{1000}{1750} \approx$ **0.571**. With little traffic, polling wastes time that CSMA would use.
:::

:::machine{#fig-ex-poll-silent spec="cn-05-ex-poll-silent" depth="quick"}
:::
::::

::::example{#ex-poll-bound view="row" level="gate" title="How fast must the poll be?" adds="the polling delay is the unknown" depth="quick"}
Frames last 900 µs, and the efficiency must reach 90%. How long may one poll take?

:::step{why="The frame has to be 90% of the turn."}
A turn of $\frac{900}{0.9} = 1000$ µs
:::

:::answer
At most **100 µs**.
:::
::::

:::pyq{id="it-2007-cs-64" view="row" title="Ten nodes and a poll of 80 µs" tests="fig-poll,trick-turn" depth="quick"}
:::
:::practice{id="nx-cn-05-07-q01" view="row" title="Two busy stations of five" depth="quick"}
:::

## Bits on the ring

**Picture it:** for the token ring you must know how long a bit travels once round. And here is a surprise: a bit on a cable has a **length**.

At 10 Mbps a new bit leaves every 0.1 µs. By then the one before has moved on by 20 m. So the bits hang on the cable like wagons of a train, 20 m each. On a ring of 1 km there are only 50 of them.

:::machine{#fig-bits spec="cn-05-ring-bits" depth="quick"}
:::

**Rule:** one bit is $\frac{v}{R}$ metres long. The latency of a ring is $\frac{d}{v} + \frac{N \, b}{R}$, with $b$ bits of delay in each of $N$ stations.

First the time in the cable, then the time in the stations: each one reads a few bits before it passes them on.

::::example{#ex-latency level="medium" title="A ring with 20 stations" depth="quick"}
A ring of 1 km runs at 4 Mbps, with 20 stations of 1 bit delay each, and $v = 2 \times 10^8$ m/s. What is its latency, and how many bits are on it?

:::step{why="Cable first, then the stations."}
$\frac{1000}{200} + \frac{20}{4} = 5 + 5 = 10$ µs
:::

:::answer
**10 µs**, or $10 \cdot 4 =$ **40 bits**.
:::
::::

**Spot it:** “1-bit delay at each station”, “equivalent to how many metres”, “ring latency”.

:::trick{#trick-bit-length title="200 over the Mbps" depth="quick"}
With $v = 2 \times 10^8$ m/s, one bit is $\frac{200}{R}$ metres long, with $R$ in Mbps.

- **Works when:** the signal covers 200 m in each µs.
- **Fails when:** another speed is given. Then put that many metres per µs on top.
- **Example:** at 4 Mbps a bit is 50 m long.
:::

::::example{#ex-bits-fast view="row" level="easy" title="Four times faster" adds="a faster ring has shorter bits, so more of them fit" depth="quick"}
The ring of 1 km runs at 16 Mbps instead of 4. How long is a bit, and how many are on the ring now?

:::step{why="200 / 16 = 12.5 m for one bit."}
80 bits on the cable, 20 in the stations
:::

:::answer
**12.5 m, 100 bits.** The delay in the stations is still 20 bits, because it is counted in bits.
:::

:::machine{#fig-ex-fast-ring spec="cn-05-ex-fast-ring" depth="quick"}
:::
::::

::::example{#ex-bits-token view="row" level="medium" title="Does the token fit?" adds="a ring has to hold the whole token" depth="quick"}
A token has 24 bits. A ring of 1 km at 4 Mbps has only 2 stations of 1 bit delay. Does the token fit, and what helps?

:::step{why="20 bits on the cable, 2 in the stations."}
22 bits are fewer than 24.
:::

:::answer
**No.** 2 bits are missing: 100 m more of cable, or a station that delays by 2 bits more.
:::

:::machine{#fig-ex-token-fits spec="cn-05-ex-token-fits" depth="quick"}
:::
::::

::::example{#ex-bits-stations view="row" level="gate" title="How many stations double the latency?" adds="stations and cable compared in metres" depth="quick"}
A ring of 2 km runs at 10 Mbps, and each station delays by 2 bits. With how many stations is the latency twice that of the cable alone?

:::step{why="A bit is 20 m long, so each station counts like 40 m of cable."}
The stations must add up to 2000 m.
:::

:::answer
$\frac{2000}{40} =$ **50 stations**.
:::
::::

:::pyq{id="cse-2007-cs-66" view="row" title="One bit in metres of cable" tests="trick-bit-length" depth="quick"}
:::
:::practice{id="nx-cn-05-07-q02" view="row" title="The latency of a ring" depth="quick"}
:::

## Efficiency of a token ring

**Picture it:** whoever has the token sends one frame. The frame goes once round the whole ring, and the sender takes it off again. But when should it pass the token on?

- At once, when the last bit is out?
- Only when its frame has come back, so that it knows that all is well?

**When** the token goes on decides the formula.

:::machine{#fig-token spec="cn-05-token" depth="quick"}
:::

**Rule:** one turn = hold + $\frac{T_p}{N}$, and $\eta = \frac{T_t}{\text{one turn}}$.

The hop to the next station is always the same small part. All the difference is in the hold: the longer the station keeps the token, the less is left.

| The token goes on | Hold |
|---|---|
| after the last bit is sent (early) | $T_t$ |
| when also the first bit is back (one token) | $\max(T_t, T_p)$ |
| after the whole frame is back (delayed) | $T_t + T_p$ |

::::example{#ex-token level="medium" title="The same ring, three rules" depth="quick"}
$N = 10$, $T_t = 4$ ms, $T_p = 6$ ms. What is the efficiency under each rule?

:::step{why="The way to the next station is 6 / 10 = 0.6 ms."}
Turns of $4 + 0.6$, $6 + 0.6$ and $10 + 0.6$ ms
:::

:::answer
$\frac{4}{4.6} =$ **0.870**, $\frac{4}{6.6} =$ **0.606**, $\frac{4}{10.6} =$ **0.377**.
:::
::::

**Spot it:** “token ring with N stations, equally spaced”, “maximum utilization”, “releases the token after”.

:::trick{#trick-hold title="Hold, plus one hop" depth="quick"}
Do not learn three formulas. Write the hold for the rule in the question, add $\frac{T_p}{N}$, and divide $T_t$ by it.

- **Works when:** all stations send, and they are equally spaced.
- **Fails when:** only one station sends. Then the token travels the whole ring: add $T_p$.
- **Example:** early release, 4 ms, 6 ms, $N = 10$: $\frac{4}{4 + 0.6}$.
:::

::::example{#ex-token-early view="row" level="easy" title="Early release" adds="with early release a long ring hardly matters" depth="quick"}
8 stations, $T_t = 2$ ms, $T_p = 4$ ms. The token is released right after the last bit. What is the efficiency?

:::step{why="Hold 2, hop 4 / 8 = 0.5."}
One turn takes 2.5 ms.
:::

:::answer
$\frac{2}{2.5} =$ **0.8**.
:::

:::machine{#fig-ex-early-token spec="cn-05-ex-early-token" depth="quick"}
:::
::::

::::example{#ex-token-one view="row" level="medium" title="Only one token at a time" adds="the holder waits for its first bit when the ring is longer than the frame" depth="quick"}
The same ring, but the holder also waits until the first bit of its frame is back. What is the efficiency now?

:::step{why="The first bit is back after 4 ms, later than the last bit has left."}
Hold 4, hop 0.5
:::

:::answer
$\frac{2}{4.5} \approx$ **0.444**. If $T_t \ge T_p$, both rules give the same.
:::

:::machine{#fig-ex-one-token spec="cn-05-ex-one-token" depth="quick"}
:::
::::

::::example{#ex-token-alone view="row" level="gate" title="Only one station sends" adds="a lone sender waits for the token's whole trip" depth="quick"}
10 Mbps, frames of 5000 bits, latency 100 µs. One station alone sends, and releases the token after its whole frame is back. What is its data rate?

:::step{why="Send, wait for the last bit, then for the token."}
$500 + 100 + 100 = 700$ µs for 5000 bits
:::

:::answer
$\frac{5000}{700} \approx$ **7.14 Mbps**.
:::
::::

:::trap{#trap-release title="The rule is not always stated" depth="quick"}
For $T_t \ge T_p$, early release and one token agree. For $T_t < T_p$ they differ, and the text must say which. GATE's key for the 2007 question used early release.
:::

:::pyq{id="it-2007-cs-74" view="row" title="A ring longer than the frame" tests="fig-token,trap-release" depth="quick"}
:::
:::pyq{id="it-2007-cs-75" view="row" title="A frame longer than the ring" tests="trick-hold" depth="quick"}
:::
:::pyq{id="it-2004-it-82" view="row" title="A single host on the ring" tests="ex-token-alone" depth="quick"}
:::
:::practice{id="nx-cn-05-07-q03" view="row" title="Delayed release" depth="quick"}
:::
:::practice{id="nx-cn-05-07-q04" view="row" title="Which change helps?" depth="quick"}
:::

## When is the token lost?

**Picture it:** the token has been destroyed, and nobody may send. The **monitor** has to make a new one. But if it is too impatient, there are suddenly **two** tokens, and frames collide on the ring.

So it must be sure. How long can a healthy round last, if everybody uses all the time that is allowed?

:::machine{#fig-lost spec="cn-05-lost" depth="quick"}
:::

**Rule:** wait for the slowest healthy round: $N \cdot T_{\text{hold}} + T_p$.

Every station holds the token as long as it may, and the token travels once round. Longer than this, a healthy round cannot last.

::::example{#ex-lost level="easy" title="Patience of a monitor" depth="quick"}
3 km of ring, $2 \times 10^8$ m/s, 20 stations that may each hold the token for 5 µs. How long must the monitor wait at least?

:::step{why="Everyone holds it as long as allowed, and it travels once round."}
$20 \cdot 5 + \frac{3000}{200}$
:::

:::answer
$100 + 15 =$ **115 µs**.
:::
::::

**Spot it:** “the monitoring station should wait before assuming that the token is lost”.

:::trick{#trick-slowest title="Everybody takes the longest time" depth="quick"}
Imagine the slowest round in which nothing is wrong. All holds, then one trip round the ring.

- **Works when:** the monitor may hold the token as well, as the other stations do.
- **Fails when:** the question says that the monitor never sends. Then one hold less.
- **Example:** 5 stations, 4 ms each, 2 ms of ring: 22 ms.
:::

::::example{#ex-lost-monitor view="row" level="easy" title="A monitor that never sends" adds="count only the stations that hold the token" depth="quick"}
5 stations may hold the token for 4 ms. The sixth is a monitor that never sends. The ring takes 2 ms. How long must it wait?

:::step{why="Five holds and one trip."}
$5 \cdot 4 + 2$
:::

:::answer
**22 ms.** Counting the monitor as well would give 26 ms.
:::

:::machine{#fig-ex-monitor spec="cn-05-ex-monitor" depth="quick"}
:::
::::

::::example{#ex-lost-hold view="row" level="medium" title="How long may a station hold it?" adds="the longest hold is the unknown" depth="quick"}
A ring of 8 stations has a latency of 20 µs. The token must be back at each station within 100 µs. How long may a station hold it?

:::step{why="Take away the trip, and share the rest."}
$\frac{100 - 20}{8}$
:::

:::answer
**10 µs.**
:::

:::machine{#fig-ex-hold spec="cn-05-ex-hold" depth="quick"}
:::
::::

::::example{#ex-lost-frame view="row" level="gate" title="The hold comes from a frame" adds="hold and latency have to be worked out first" depth="quick"}
12 stations on 2 km at 4 Mbps, 1 bit of delay each. Each may send one frame of 500 bytes. How long must the monitor wait?

:::step{why="4000 bits at 4 Mbps, then cable and stations."}
Hold $1000$ µs, latency $10 + \frac{12}{4} = 13$ µs
:::

:::answer
$12 \cdot 1000 + 13 =$ **12013 µs**.
:::
::::

:::pyq{id="cse-2014-1-cs-26" view="row" title="Ten stations, one of them the monitor" tests="fig-lost,trick-slowest" depth="quick"}
:::
:::practice{id="nx-cn-05-07-q05" view="row" title="Fifteen stations" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Polling: bits of one turn over the time of one turn, question included.
- One bit is $v / R$ metres long, at $2 \times 10^8$ m/s that is $200 / R$ with $R$ in Mbps.
- Latency = cable + bits of delay in the stations.
- One turn of the token = hold + $T_p / N$. Hold: $T_t$, $\max(T_t, T_p)$ or $T_t + T_p$.
- A lone sender waits for a whole trip: $T_p$ instead of $T_p / N$.
- Lost after $N \cdot T_{\text{hold}} + T_p$.
:::

Next: [what travels on the wire](lesson:ethernet-frame).
