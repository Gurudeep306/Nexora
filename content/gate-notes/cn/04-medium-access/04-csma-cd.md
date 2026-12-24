---
id: csma-cd
subject: cn
chapter: medium-access
title: Listen while you talk
order: 4
prerequisites: [csma]
pyq_topics: [cn/datalink]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every time, frame size and collision is worked out by _checks/cn/_ch04_04.py, on a cable walked tick by tick."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch04_04.py."
  - "Facts checked against IEEE 802.3, clause 4, and Tanenbaum and Wetherall, Computer Networks, sections 4.2.2 and 4.3."
updated: "2026-12-24"
---

A CSMA host that has caused a collision goes on sending a destroyed frame to its end. **Collision detection** (CSMA/CD) adds: keep listening while you send, and
stop at once. This works only if the frame is long enough. By the end you can derive how long, and turn that rule in every direction.

**GATE 2027:** medium access control, Ethernet.

## Minimum frame size

A host listens only **while it sends**. So the news of a collision must be back before its frame ends. Look for the latest moment at which it can come.

:::machine{#fig-least spec="cn-04-least" depth="quick"}
:::

**Rule:** $T_t \ge 2 \, T_p$, so $L \ge 2 \, T_p \, R = \frac{2 \, d \, R}{v}$.

One $T_p$ carries the first bit to the far end. The other brings the bad news back.

::::example{#ex-least level="easy" title="Straight from the rule" depth="quick"}
A CSMA/CD network runs at 100 Mbps on 800 m of cable, and signals travel at $2 \times 10^8$ m/s. What is the smallest frame, in bytes?

:::step{why="One way: 800 m at 200 m in each microsecond."}
$T_p = \frac{800}{200} = 4$ µs, so the round trip is 8 µs.
:::

:::step{why="The host sends 100 bits in each microsecond."}
$8 \cdot 100 = 800$ bits
:::

:::answer
**100 bytes.** Check: 800 bits take 8 µs to send, exactly one round trip.
:::
::::

**Spot it:** “minimum frame size”, “CSMA/CD”, “required for collision detection”.

:::trick{#trick-per-hundred title="Rate times length, over 100" depth="quick"}
With $v = 2 \times 10^8$ m/s, the smallest frame in bits is $\frac{R \cdot d}{100}$, with $R$ in Mbps and $d$ in metres.

- **Works when:** the signal speed is $2 \times 10^8$ m/s and there are no repeaters.
- **Fails when:** another speed is given. At $2.5 \times 10^8$ m/s you divide by 125.
- **Example:** 100 Mbps and 500 m: $\frac{100 \cdot 500}{100} = 500$ bits.
:::

:::trick{#trick-which-delay title="One way or round trip?" depth="quick"}
Underline the words. “Propagation time from one node to another” is one way: double it. “Round trip” is doubled already.

- **Works when:** the delay is given and not the length.
- **Fails when:** a length is given. A cable length is always one way.
- **Example:** 20 Mbps and 40 µs one way: $80 \cdot 20 = 1600$ bits.
:::

::::example{#ex-least-slow view="row" level="easy" title="The same cable at 10 Mbps" adds="the smallest frame grows with the rate" depth="quick"}
The 800 m network runs at 10 Mbps instead of 100. What is the smallest frame now?

:::step{why="The round trip is still 8 µs. In that time fewer bits go out."}
$8 \cdot 10 = 80$ bits
:::

:::answer
**10 bytes.** Ten times faster always means ten times longer frames, or a tenth of the cable.
:::

:::machine{#fig-ex-slow spec="cn-04-ex-slow" depth="quick"}
:::
::::

::::example{#ex-least-fooled view="row" level="medium" title="A frame that is too short" adds="what the sender believes when its frame is too short" depth="quick"}
On the 800 m cable at 100 Mbps, A sends a frame of 480 bits. B starts 3.5 µs after A. What does A believe?

:::step{why="B's signal leaves at 3.5 µs and needs 4 µs."}
It reaches A at 7.5 µs. A's frame ended at 4.8 µs.
:::

:::answer
**A believes that the frame arrived.** B has destroyed it, and nobody on this layer sends it again.
:::

:::machine{#fig-ex-fooled spec="cn-04-ex-fooled" depth="quick"}
:::
::::

::::example{#ex-least-ethernet view="row" level="gate" title="Where do 64 bytes come from?" adds="the rule explains Ethernet's own number" depth="quick"}
10 Mbps Ethernet allows a round trip of 51.2 µs, repeaters included. 100 Mbps Ethernet kept the same smallest frame. What round trip can it allow?

:::step{why="At 10 Mbps: ten bits in each microsecond."}
$51.2 \cdot 10 = 512$ bits, which are 64 bytes.
:::

:::answer
$\frac{512}{100} =$ **5.12 µs**, a tenth. So networks at 100 Mbps had to be about ten times shorter.
:::
::::

:::proof{#proof-least of="a frame of one round trip is enough" depth="deep"}
Let A start at 0, and let another host at distance $x$ (in time) start at $s$. It starts only if it has heard nothing, so $s < x$. Its signal reaches A at $s + x$, which is below $2x$. Since $x \le T_p$, the news is
always back before $2 \, T_p$. So $T_t \ge 2 \, T_p$ is enough.

It is also needed. Take the farthest host, $x = T_p$, and let it start just before $T_p$. The news comes back as close to $2 \, T_p$ as you like.
:::

:::pyq{id="cse-2024-2-cs-45" view="row" title="A 500 m segment at 100 Mbps" tests="fig-least,trick-per-hundred" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-53" view="row" title="40 µs from node to node" tests="trick-which-delay" depth="quick"}
:::
:::pyq{id="it-2008-it-65" view="row" title="1 Gbps on 200 m" tests="trick-per-hundred" depth="quick"}
:::
:::pyq{id="it-2005-cs-71" view="row" title="1 Gbps on 1 km" tests="trick-per-hundred" depth="quick"}
:::
:::pyq{id="cse-2003-cs-83" view="row" title="A 2 km broadcast LAN" tests="fig-least,ex-least" depth="quick"}
:::
:::practice{id="nx-cn-04-04-q01" view="row" title="Another signal speed" depth="quick"}
:::
:::practice{id="nx-cn-04-04-q02" view="row" title="Which networks are safe?" depth="quick"}
:::

## Solve for the other unknown

It is the same rule with another letter alone on its side. Choose what is missing.

:::machine{#fig-unknown spec="cn-04-unknown" depth="quick"}
:::

**Rule:** at the limit $\frac{L}{R} = \frac{2d}{v}$. So $d \le \frac{L \, v}{2R}$, $\; R \le \frac{L \, v}{2d}$ and $v \ge \frac{2 R d}{L}$.

::::example{#ex-unknown level="easy" title="How long may the cable be?" depth="quick"}
Frames have at least 64 bytes, the rate is 100 Mbps, and signals travel at $2 \times 10^8$ m/s. How long may the cable be?

:::step{why="The smallest frame is the one that ends first."}
$\frac{512}{100} = 5.12$ µs for the round trip, so 2.56 µs for one way.
:::

:::answer
$2.56 \cdot 200 =$ **512 m**. Check with the rule above: $\frac{100 \cdot 512}{100} = 512$ bits.
:::
::::

**Spot it:** the frame size is **given**, and the length, the rate or the signal speed is asked.

:::trick{#trick-scale title="Change without computing" depth="quick"}
The four numbers are tied by $L \cdot v = 2 \cdot R \cdot d$. If one side grows by a factor, the other must grow by the same.

- **Works when:** the network was at its limit before the change.
- **Fails when:** it had room to spare. Then compute the limit itself.
- **Example:** 10 times the rate with the same frames: a tenth of the cable.
:::

::::example{#ex-unknown-rate view="row" level="easy" title="How fast may it run?" adds="the rate is the unknown" depth="quick"}
A 2 km cable carries frames of at least 512 bits. What is the highest rate with CSMA/CD?

:::step{why="The round trip is 20 µs, and the frame must last that long."}
$R = \frac{512 \cdot 200}{2 \cdot 2000}$
:::

:::answer
**25.6 Mbps.**
:::

:::machine{#fig-ex-rate spec="cn-04-ex-rate" depth="quick"}
:::
::::

::::example{#ex-unknown-speed view="row" level="medium" title="How fast must the signal be?" adds="the signal speed is the unknown, and it has a lower limit" depth="quick"}
A 100 Mbps network of 1200 m uses frames of at least 1500 bits. How fast must the signal travel at least?

:::step{why="1500 bits last 15 µs. In that time the signal must go there and back."}
$\frac{2 \cdot 1200}{15} = 160$ m in each microsecond
:::

:::answer
**$1.6 \times 10^8$ m/s.** A slower signal would bring the news too late.
:::

:::machine{#fig-ex-speed spec="cn-04-ex-speed" depth="quick"}
:::
::::

::::example{#ex-unknown-scale view="row" level="gate" title="Everything changes at once" adds="two changes, compared by factors only" depth="quick"}
A CSMA/CD network is at its limit. It gets 10 times the rate and frames of twice the size. What happens to the longest cable?

:::step{why="Length grows with the frame and falls with the rate."}
$d = \frac{L \, v}{2R}$ changes by $\frac{2}{10}$.
:::

:::answer
It shrinks to **one fifth**.
:::
::::

:::pyq{id="cse-2015-3-cs-6" view="row" title="The signal speed is asked" tests="fig-unknown,ex-unknown-speed" depth="quick"}
:::
:::pyq{id="cse-2013-cs-36" view="row" title="The longest cable at 500 Mbps" tests="fig-unknown,ex-unknown" depth="quick"}
:::
:::practice{id="nx-cn-04-04-q03" view="row" title="Halve the frame, keep the cable" depth="quick"}
:::

## With repeaters and a jam

A repeater reads the signal and sends it on fresh. That costs time, and the news of a collision must pass it again.

:::machine{#fig-relay spec="cn-04-relay" depth="quick"}
:::

**Rule:** with $k$ repeaters of delay $r$, $\; T_p = \frac{d}{v} + k \, r$. The rest stays: $L \ge 2 \, T_p \, R$.

::::example{#ex-relay level="medium" title="Two repeaters on the way" depth="quick"}
800 m of cable at 100 Mbps and $2 \times 10^8$ m/s, with two repeaters of 1 µs each. What is the smallest frame?

:::step{why="Cable, then two waits."}
$T_p = 4 + 2 \cdot 1 = 6$ µs
:::

:::answer
$2 \cdot 6 \cdot 100 = 1200$ bits = **150 bytes**. Without the repeaters it was 100.
:::
::::

**Spot it:** “repeaters, each with a delay of”, “48-bit jamming signal”.

:::trick{#trick-jam title="A jam with a length counts once" depth="quick"}
If the question states how many bits the jam has, add them once to $2 \, T_p \, R$.

- **Works when:** a jam length is given, as in GATE 2005.
- **Fails when:** the jam is only named. Then nothing is added.
- **Example:** 10 Mbps, 46.4 µs round trip, 48-bit jam: $464 + 48 = 512$ bits.
:::

::::example{#ex-relay-one view="row" level="easy" title="One repeater" adds="a repeater counts in both directions" depth="quick"}
Two cables of 400 m each are joined by a repeater of 0.5 µs. The rate is 10 Mbps. How large must a frame be?

:::step{why="Two pieces of 2 µs and one wait."}
$T_p = 2 + 0.5 + 2 = 4.5$ µs
:::

:::answer
$9 \cdot 10 =$ **90 bits**.
:::

:::machine{#fig-ex-relay-one spec="cn-04-ex-relay-one" depth="quick"}
:::
::::

::::example{#ex-relay-room view="row" level="medium" title="How many repeaters fit?" adds="the number of repeaters is the unknown" depth="quick"}
A 10 Mbps network has 2500 m of cable and frames of at least 512 bits. Each repeater needs 3 µs. How many may stand on the way?

:::step{why="The frame lasts 51.2 µs, so one way may take 25.6 µs."}
The cable alone takes 12.5 µs, and $\frac{25.6 - 12.5}{3} = 4.4$.
:::

:::answer
**4 repeaters.** They need a frame of 490 bits, and a fifth would need 550.
:::

:::machine{#fig-ex-relay-room spec="cn-04-ex-relay-room" depth="quick"}
:::
::::

::::example{#ex-relay-jam view="row" level="gate" title="With a jam of 32 bits" adds="the jam is added after the round trip, not doubled" depth="quick"}
The round trip in a 10 Mbps network takes 40 µs, and a host sends 32 bits of jam. How large must a frame be so that the jam still goes out within the frame time?

:::step{why="The news is back after 40 µs at the latest. Then the jam goes out."}
$40 \cdot 10 = 400$ bits, and 32 more.
:::

:::answer
**432 bits.** Doubling the jam gives 464, a common mistake.
:::
::::

:::pyq{id="cse-2005-cs-74" view="row" title="A 48-bit jamming signal" tests="trick-jam,ex-relay-jam" depth="quick"}
:::
:::practice{id="nx-cn-04-04-q04" view="row" title="Three repeaters" depth="quick"}
:::

## What a station does


:::machine{#fig-station spec="cn-04-station" depth="quick"}
:::

1. **Listen.** Silent? Then send.
2. **Send and listen.** Nothing strange until the end: done.
3. **Collision:** stop, and send a short **jam**, so that all notice.
4. Wait a random number of slots, then go to 1. After 16 collisions, give up.

**Rule:** a host notices one $T_p$ after the **other** host has started.

::::example{#ex-station level="medium" title="When does each one notice?" depth="quick"}
One way takes 4 µs. A starts at 0 and B at 3 µs. The rate is 10 Mbps. When does each host notice, and how many bits has A sent by then?

:::step{why="Each signal travels 4 µs to the other host."}
B notices at $0 + 4 = 4$ µs, and A at $3 + 4 = 7$ µs.
:::

:::answer
**4 µs and 7 µs.** A has sent 70 bits. Check: 7 is below $2 \, T_p = 8$.
:::
::::

**Spot it:** “which statement about CSMA/CD is true”, or two start times and the question when a host notices.

:::trick{#trick-notice title="The other start, plus one way" depth="quick"}
A hears B's first bit at B's start plus $T_p$.

- **Works when:** A is still sending at that moment.
- **Fails when:** A's frame has ended before. Then A never notices.
- **Example:** B starts at 1 µs and one way is 4 µs: A notices at 5 µs.
:::

::::example{#ex-station-same view="row" level="easy" title="Both start together" adds="equal starts are noticed after one propagation delay" depth="quick"}
A and B start at the same moment. One way takes 4 µs. When does each host notice?

:::step{why="Both first bits are on the way for 4 µs."}
The signals meet in the middle after 2 µs, but nobody listens there.
:::

:::answer
**Both at 4 µs.**
:::

:::machine{#fig-ex-same-start spec="cn-04-ex-same-start" depth="quick"}
:::
::::

::::example{#ex-station-early view="row" level="medium" title="B starts sooner" adds="an earlier second start is noticed earlier" depth="quick"}
One way takes 4 µs. B starts only 1 µs after A. Is this collision harder to notice than one at 3 µs?

:::step{why="B's start plus 4 µs."}
A notices at 5 µs instead of 7.
:::

:::answer
**No, easier.** The later B starts, the longer A must keep sending. That is why the rule looks at the latest start.
:::

:::machine{#fig-ex-early spec="cn-04-ex-early" depth="quick"}
:::
::::

::::example{#ex-station-quiet view="row" level="gate" title="When is the cable silent again?" adds="the cable still holds bits after both hosts have stopped" depth="quick"}
One way takes 4 µs. A starts at 0, B at 3 µs. Both stop at the moment they notice, without a jam. When is the whole cable silent?

:::step{why="B stops at 4, A at 7. The last bits still have to travel."}
B's last bit passes A at 8 µs. A's last bit passes B at 11 µs.
:::

:::answer
**11 µs.**
:::
::::

:::trap{#trap-jam title="The jam is not padding" depth="quick"}
The jam spreads the news. Short frames are filled up by **padding**, before they are sent.
:::

:::pyq{id="cse-2016-2-cs-24" view="row" title="One true statement on Ethernet" tests="fig-station,trap-jam" depth="quick"}
:::
:::pyq{id="it-2005-cs-27" view="row" title="CSMA/CD over a satellite" tests="fig-least" depth="quick"}
:::
:::practice{id="nx-cn-04-04-q05" view="row" title="Bits sent before A notices" depth="quick"}
:::
:::practice{id="nx-cn-04-04-q06" view="row" title="Four claims about a station" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A host notices only while it sends, so $T_t \ge 2 \, T_p$ and $L \ge 2 \, T_p \, R$.
- At $2 \times 10^8$ m/s: bits = Mbps · metres / 100.
- “Round trip” is doubled already. A length is one way.
- Repeaters add their delay in both directions. A jam with a given length is added once.
- A notices at B's start plus $T_p$.
- The jam tells everybody. Padding fills short frames.
:::

Next: [try again, and what it costs](lesson:backoff-and-efficiency).
