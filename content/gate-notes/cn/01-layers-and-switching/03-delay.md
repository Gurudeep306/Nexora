---
id: delay
subject: cn
chapter: layers-and-switching
title: The four delays
order: 3
prerequisites: [layer-jobs]
pyq_topics: [cn/layering, cn/datalink]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch01_lessons.py, ch01_tricks.py and ch01_practice.py, with a simulator of the links in _lib_delay.py."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/ch01_pyqs.py."
  - "Facts checked against Kurose and Ross, Computer Networking, section 1.4, and Peterson and Davie, Computer Networks: A Systems Approach, section 1.5."
updated: "2026-12-23"
---

A packet can be late for four reasons, and each has its own cause and its own cure. This lesson builds the two formulas on
which half of all network numericals stand, and shows the two delays that depend on other people.

Scope: **GATE 2027** (performance metrics of switching).

## Four reasons to be late

Think of cars at a toll gate. One car passes at a time: **transmission**. The road behind the gate has a length:
**propagation**. Cars in front of you: **queuing**. The clerk reads your ticket: **processing**.

:::machine{#fig-one spec="cn-01-delay" depth="quick"}
:::

A faster gate does not shorten the road. That one sentence answers many questions.

## Transmission or propagation?

**Spot it:** a size, a rate, a distance and a speed, and the question asks for one or both delays.

:::machine{#fig-link spec="cn-01-link" depth="quick"}
:::

**Rule:** $T_t = L / R$ (bits over bits per second) and $T_p = d / v$ (metres over metres per second).

Size and rate make $T_t$. Distance and material make $T_p$. Neither changes the other.

::::example{#ex-link level="easy" title="Both delays of one packet" depth="quick"}
1500 bytes, 10 Mbps, 2000 km, signal speed $2 \times 10^8$ m/s.

:::step{why="The rate counts bits, so multiply bytes by 8."}
$T_t$ = 12,000 / 10⁷ s = 1.2 ms.
:::

:::step{why="Distance in metres, because the speed is in metres."}
$T_p$ = 2 × 10⁶ / (2 × 10⁸) s = 10 ms.
:::

:::answer
**1.2 ms and 10 ms.** Here the wire costs more than the sending.
:::
::::

:::trick{#trick-five-us title="5 µs for each kilometre" depth="quick"}
In cable and fibre the signal makes $2 \times 10^8$ m/s. That is 200 km in a millisecond, or 5 µs for each km. Multiply, and no powers of ten are needed.

- **Works when:** the speed is $2 \times 10^8$ m/s.
- **Fails when:** the speed is $3 \times 10^8$ (radio, satellite). Then 300 km take one millisecond.
- **Example:** 10,000 km at $2 \times 10^8$ m/s: 50 ms.
:::

:::trick{#trick-mbps title="Mbps are bits per microsecond" depth="quick"}
A rate of 10 Mbps is 10 bits in each µs, and 1 Gbps is 1 bit in each ns. Divide bits by that number.

- **Works when:** M means $10^6$, as in all rates.
- **Fails when:** the size is in bytes and you forget the 8. Then the answer is 8 times too small.
- **Example:** 8000 bits at 100 Mbps: 80 µs.
:::

::::example{#ex-link-double view="row" level="easy" title="The rate is doubled" adds="a faster link leaves propagation alone" depth="quick"}
The link of 1000 km has 1 Mbps and a packet has 1000 bytes. What happens to both delays when the rate becomes 2 Mbps?

:::step{why="Bits enter twice as fast."}
$T_t$ falls from 8 ms to 4 ms.
:::

:::step{why="The road has the same length."}
$T_p$ stays 5 ms.
:::

:::answer
From 13 ms to 9 ms: **not** half.
:::

:::machine{#fig-ex-link-double spec="cn-01-ex-double" depth="quick"}
:::
::::

::::example{#ex-link-equal view="row" level="medium" title="When are they equal?" adds="setting the two delays equal gives a distance" depth="quick"}
How long is a link of 100 Mbps if a packet of 1250 bytes takes as long to send as to cross it? Speed $2 \times 10^8$ m/s.

:::step{why="10,000 bits at 100 bits per µs."}
$T_t$ = 100 µs.
:::

:::step{why="5 µs for each km."}
100 / 5 = 20.
:::

:::answer
**20 km.**
:::

:::machine{#fig-ex-link-equal spec="cn-01-ex-equal" depth="quick"}
:::
::::

::::example{#ex-link-half view="row" level="gate" title="Where is the first bit?" adds="the two delays also tell where the packet lies" depth="quick"}
At the moment the last bit leaves the sender, where is the first bit: (i) if $T_t < T_p$, (ii) if $T_t > T_p$?

:::step{why="The first bit has travelled for exactly Tt."}
(i) It has not reached the end. It is $v T_t$ metres away from the sender.
:::

:::step{why="It needed only Tp."}
(ii) It has already arrived, while the sender is still sending.
:::

:::answer
(i) On the wire, at $v T_t$. (ii) At the receiver.
:::
::::

:::pyq{id="cse-2017-2-cs-35" view="row" title="One large message, both delays" tests="fig-link,trick-five-us" depth="quick"}
:::
:::practice{id="nx-cn-01-03-q01" view="row" title="Which change helps more?" depth="quick"}
:::
:::practice{id="nx-cn-01-03-q02" view="row" title="From the delays to the rate" depth="quick"}
:::

## When has the whole packet arrived?

**Spot it:** “completely receive”, “reception of the last bit”, “time to deliver”.

A packet has arrived when its **last** bit has. That bit first waits for all the others to leave, then it travels.

:::machine{#fig-space spec="cn-01-space" depth="quick"}
:::

**Rule:** $T = T_t + T_p$ for one packet on one link.

::::example{#ex-arrive level="medium" title="Packet and answer" depth="quick"}
A sends 1000 bytes at 1 Mbps over 1000 km. B answers at once with 100 bytes. When does A have the answer?

:::step{why="Tt = 8 ms and Tp = 5 ms."}
B has the packet after 13 ms.
:::

:::step{why="The answer has its own transmission, 0.8 ms, and the same wire."}
5.8 ms more.
:::

:::answer
**18.8 ms.**
:::
::::

:::trick{#trick-last-bit title="Follow only the last bit" depth="quick"}
Forget the packet. Ask when the last bit leaves, and add one propagation.

- **Works when:** you want the time of complete arrival, over one link or a circuit.
- **Fails when:** the question asks for the **first** bit. That arrives after $T_p$ alone.
- **Example:** last bit leaves at 8 ms, wire 5 ms: 13 ms.
:::

::::example{#ex-arrive-sat view="row" level="easy" title="Down from a satellite" adds="with a very long wire the packet size hardly counts" depth="quick"}
A satellite at 36,000 km sends 1250 bytes at 10 Mbps. When does the ground station have them? Speed $3 \times 10^8$ m/s.

:::step{why="10,000 bits at 10 bits per µs."}
$T_t$ = 1 ms.
:::

:::step{why="Radio travels at the speed of light."}
$T_p$ = 36,000 / 300 = 120 ms.
:::

:::answer
**121 ms**, of which 1 ms is sending.
:::

:::machine{#fig-ex-arrive-sat spec="cn-01-ex-sat" depth="quick"}
:::
::::

::::example{#ex-arrive-lan view="row" level="medium" title="Across a building" adds="on a short wire propagation can be left out" depth="quick"}
The same 1250 bytes at 10 Mbps cross 200 m of cable at $2 \times 10^8$ m/s.

:::step{why="200 m at 5 µs per km."}
$T_p$ = 1 µs, against $T_t$ = 1000 µs.
:::

:::answer
**1001 µs.** Propagation is a thousandth.
:::

:::machine{#fig-ex-arrive-lan spec="cn-01-ex-lan" depth="quick"}
:::
::::

::::example{#ex-arrive-crate view="row" level="gate" title="A box of disks" adds="a slow road can carry more than a fast wire" depth="quick"}
A van brings 9 TB ($9 \times 10^{12}$ bytes) in 10 hours. Which steady rate has a link that needs the same time?

:::step{why="All the data arrive within 36,000 seconds."}
$8 \times 9 \times 10^{12}$ / 36,000.
:::

:::answer
**2 Gbps.** The van has high throughput and a terrible delay: the two are different things.
:::
::::

:::pyq{id="cse-2022-cs-49" view="row" title="From the earth to a satellite" tests="fig-space,trick-last-bit" depth="quick"}
:::
:::practice{id="nx-cn-01-03-q03" view="row" title="Round trip with a small answer" depth="quick"}
:::
:::practice{id="nx-cn-01-03-q04" view="row" title="How far is the satellite?" depth="quick"}
:::

## How many bits are on the wire?

**Spot it:** “bandwidth-delay product”, “bits in transit”, “length of a bit”.

A long wire holds many bits at once, like a pipe holds water.

:::machine{#fig-wire spec="cn-01-wire" depth="quick"}
:::

**Rule:** a full wire holds $R \times T_p$ bits, and one bit is $v / R$ metres long.

This number decides how much a sender must send before the first answer can come. Flow control begins with it.

::::example{#ex-wire level="easy" title="A full wire" depth="quick"}
How many bits fit on 1000 km at 1 Gbps, speed $2 \times 10^8$ m/s?

:::step{why="1000 km at 5 µs each."}
$T_p$ = 5 ms.
:::

:::step{why="The first bit lands after Tp. Until then bits enter at R."}
$10^9 \times 5 \times 10^{-3}$.
:::

:::answer
**5,000,000 bits**, about 625 kB.
:::
::::

:::trick{#trick-bit-length title="Length of a bit, then divide" depth="quick"}
At $2 \times 10^8$ m/s a bit is 200 m long at 1 Mbps, 20 m at 10 Mbps and 2 m at 100 Mbps. The wire's length over the bit's length is the number of bits.

- **Works when:** you want bits on a wire, or the length of a delay of k bits.
- **Fails when:** the wire is not full. A packet of 1000 bits puts at most 1000 bits on it.
- **Example:** 2 km at 10 Mbps: 2000 / 20 = 100 bits.
:::

::::example{#ex-wire-bit view="row" level="easy" title="The length of one bit" adds="faster links have shorter bits" depth="quick"}
How long is a bit on a cable with 10 Mbps and $2 \times 10^8$ m/s?

:::step{why="The signal moves on while one bit is being sent, for 0.1 µs."}
$2 \times 10^8 \times 10^{-7}$.
:::

:::answer
**20 m.**
:::

:::machine{#fig-ex-wire-bit spec="cn-01-ex-bit" depth="quick"}
:::
::::

::::example{#ex-wire-rtt view="row" level="medium" title="Until the first answer comes" adds="there and back holds twice as much" depth="quick"}
A sender wants to keep a link of 10 Mbps and 10 ms (one way) busy until the first answer is back. How many bits does it send
meanwhile, if packets and answers are tiny?

:::step{why="The first bit goes there and its answer comes back."}
2 × 10 ms = 20 ms.
:::

:::answer
$10^7 \times 0.02$ = **200,000 bits**: twice the wire.
:::

:::machine{#fig-ex-wire-rtt spec="cn-01-ex-pipe" depth="quick"}
:::
::::

::::example{#ex-wire-packet view="row" level="gate" title="Is the whole packet on the wire?" adds="compare the packet with the wire, not only the times" depth="quick"}
Packets of 10,000 bits go over 300 km at 1 Mbps, speed $2 \times 10^8$ m/s. Is there a moment when a packet is completely on the wire?

:::step{why="300 km at 5 µs each."}
$T_p$ = 1.5 ms, so the wire holds 1500 bits.
:::

:::answer
**No.** Its first bit lands long before its last bit leaves.
:::
::::

:::practice{id="nx-cn-01-03-q05" view="row" title="Bits on a sea cable" depth="quick"}
:::

## Which delay grows with the traffic?

**Spot it:** “traffic intensity”, “average queuing delay”, packets that arrive at the same time.

Transmission, propagation and processing are the same for you at night and at noon. **Queuing** is not.

:::machine{#fig-load spec="cn-01-load" depth="quick"}
:::

**Rule:** the load is $I = L a / R$ for a packets each second. At $I > 1$ the queue grows without end.

::::example{#ex-load level="medium" title="Too much for the link?" depth="quick"}
900 packets of 1000 bytes reach a link of 8 Mbps every second. What is the load?

:::step{why="Bits that want to leave in one second."}
$900 \times 8000$ = 7.2 Mbit.
:::

:::answer
$I$ = 7.2 / 8 = **0.9**. It holds, but with long queues.
:::
::::

:::trick{#trick-half-of-rest title="All at once: half of the others" depth="quick"}
When N equal packets arrive together, the average wait is $(N - 1) / 2$ transmissions, because the first waits 0 and the last $N - 1$.

- **Works when:** they are equal, arrive together and the link was free.
- **Fails when:** the question asks for the average **delay**. Then add each packet's own transmission: $(N + 1) / 2$.
- **Example:** 5 packets of 2 ms: average wait 4 ms, average delay 6 ms.
:::

::::example{#ex-load-five view="row" level="easy" title="Five packets together" adds="waits of packets that arrive together count up from zero" depth="quick"}
Five packets of 1000 bits reach an idle link of 1 Mbps at the same moment. What is the average wait?

:::step{why="The k-th packet waits for the k − 1 before it."}
0, 1, 2, 3 and 4 ms.
:::

:::answer
10 / 5 = **2 ms**.
:::

:::machine{#fig-ex-load-five spec="cn-01-ex-burst" depth="quick"}
:::
::::

::::example{#ex-load-random view="row" level="medium" title="From half to nearly full" adds="near full load a little more traffic waits much longer" depth="quick"}
For random arrivals the average wait is $\frac{I}{1 - I}$ transmissions. Compare loads of 50%, 80% and 90%.

:::step{why="Put the load into the formula."}
0.5 / 0.5 = 1, then 0.8 / 0.2 = 4, then 0.9 / 0.1 = 9.
:::

:::answer
**1, 4 and 9 transmissions.** (Random here means Poisson arrivals and exponential sizes.)
:::

:::machine{#fig-ex-load-random spec="cn-01-ex-load80" depth="quick"}
:::
::::

::::example{#ex-load-period view="row" level="gate" title="Bursts that never meet" adds="a burst waits only for itself when the queue empties in between" depth="quick"}
Every 10 ms, 4 packets of 2000 bits reach a link of 1 Mbps together. What are the load and the average wait?

:::step{why="8000 bits come in each 10 ms, and 10,000 could leave."}
$I$ = 0.8. The queue is empty after 8 ms, before the next burst.
:::

:::step{why="Each burst then behaves like the first one."}
Waits: 0, 2, 4 and 6 ms.
:::

:::answer
Load **0.8**, average wait **3 ms**.
:::
::::

:::practice{id="nx-cn-01-03-q06" view="row" title="Will the queue ever empty?" depth="quick"}
:::

:::summary{title="On one screen"}
- $T_t = L / R$: size and rate. $T_p = d / v$: distance and material.
- Arrived means the **last** bit has: $T_t + T_p$.
- 5 µs per km in cable, 10 Mbps is 10 bits per µs, a byte has 8 bits.
- A full wire holds $R \times T_p$ bits, and one bit is $v / R$ metres long.
- Only queuing depends on others. Load $L a / R$ above 1 never ends well.
- N packets at once wait $(N - 1)/2$ transmissions on average.
:::

Next: [Many packets over many links](lesson:store-and-forward).
