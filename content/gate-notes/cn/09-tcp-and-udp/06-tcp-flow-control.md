---
id: tcp-flow-control
subject: cn
chapter: tcp-and-udp
title: Flow control
order: 6
prerequisites: [tcp-segment, tcp-loss-and-timer]
pyq_topics: [cn/transport]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/flow.ts and rules/tcp.ts, and worked out again by _checks/cn/_ch09_flow.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 9293 sections 3.7 and 3.8, RFC 7323 section 2 (window scale) and RFC 1122 section 4.2.3."
updated: "2026-12-24"
---

A server sends 100 MB in a second. Your old phone writes them to its memory card at 10 MB a second. The network is fine, nothing gets damaged. Where do the other 90 MB go?

**In the GATE 2027 syllabus.** The other limit, for the network in between, is the next chapter.

:::why{#why}
- **The problem:** The receiver puts arriving bytes into a buffer until the program reads them. The program may be slow, and the buffer is not endless.
- **The obvious way:** Send as fast as the line allows. What does not fit is thrown away and sent again later.
- **Where it hurts:** Good data travels round half the world only to be thrown away at the door. Then it travels again, and meets a full buffer again.
- **The idea:** The receiver knows its free room exactly. It writes the number into every ACK, and the sender never has more than that on the way.
:::

:::terms{#terms}
- **Buffer:** Memory in which bytes wait until the program takes them.
- **rwnd (receive window):** The free room in the receiver's buffer, sent with every ACK.
- **cwnd:** A second limit that protects the network. The [next chapter](lesson:congestion-control) builds it.
- **In flight:** Sent, but not yet acknowledged.
- **RTT:** The time from sending until the ACK is back.
- **Probe:** A tiny segment that only asks: “any room by now?”
:::

## A plate that is full

Before any formula, watch the same trouble at a table.

:::machine{#fig-roti spec="cn-09-story-roti" depth="quick"}
:::

- Only the eater knows the plate. So the eater must speak, and the cook must obey.
- “Room for 0” is a perfectly good answer.
- A lost word can stop everything. So the silent side must ask.

## From the plate to TCP

1. **Send without looking.** *Fails:* good data is thrown away.
2. **Stop after every segment and wait**, as in [Stop-and-Wait](lesson:stop-and-wait). *Fails:* safe, but on a long way almost nothing gets through.
3. **Let the receiver name its free room.** Many segments may be on the way, but never more than fit. That is the window **rwnd**.
4. **Say 0 when it is full.** *Fails:* if the next answer is lost, both sides wait. So the sender sends **probes**.
5. **Say every tiny bit of room at once.** *Fails:* then tiny segments travel with large headers. So both sides wait until it is worth it.

:::intuition{#picture title="Keep this picture" depth="quick"}
A tank with a tap. The sender fills it, the program empties it, and the receiver calls out how much space is left. The sender may never have more water in the pipe than this space.
:::

:::world{#world}
- **Pausing a video:** The player stops reading when it has stored enough. Its buffer fills, rwnd goes to 0, and the server stops, without any message “pause”.
- **In Wireshark:** The marks “TCP ZeroWindow” and “TCP Window Full” show that a receiver is too slow. The network is not to blame then.
- **Long fast links:** With a window of 64 KB and an RTT of 200 ms, one connection reaches only 2.6 Mbps, however fast the line is.
- **Typing in SSH:** Each key should arrive at once. Such programs switch off the collecting of small pieces (`TCP_NODELAY`).
:::

## How much may I send now?

**Picture it:** you are the sender and ask yourself before each segment: may I? There is a number from the network and a number from the receiver. You have to respect both, so the smaller one decides.

Two limits lie over the same bytes: cwnd for the network, rwnd for the receiver. Bytes already on the way have used up a part.

:::machine{#fig-usable spec="cn-09-usable" depth="quick"}
:::

**Rule:** $\text{usable} = \min(\text{cwnd}, \text{rwnd}) - (\text{LastByteSent} - \text{LastByteAcked})$, and never less than 0.

In words: what is allowed, minus what is already out there. If the result is 0, you wait for the next ACK. It frees bytes, and it may bring a new rwnd.

::::example{#ex-usable level="medium" title="The receiver is the limit" depth="quick"}
cwnd is 8 KB and rwnd is 5 KB. LastByteSent = 20480, LastByteAcked = 17408. How many bytes may leave now?

:::step{why="The smaller window decides."}
5 KB = 5120 bytes.
:::

:::step{why="These bytes are already on the way."}
20480 − 17408 = 3072.
:::

:::answer
5120 − 3072 = **2048 bytes**. Check: the last byte allowed is 17408 + 5120 = 22528.
:::
::::

**Spot it:** “congestion window”, “advertised window”, “LastByteSent”, “LastByteAcked”.

:::trick{#trick-flight title="Two subtractions" depth="quick"}
Smaller window, minus bytes in flight. If the answer is among the options twice, once with and once without the flight, read “may send **now**” or “current window” as **with** it.

- **Works when:** LastByteSent and LastByteAcked are given.
- **Fails when:** the question asks for the most that may be **unacknowledged**. Then it is min(cwnd, rwnd) alone.
- **Example:** min(4 KB, 6 KB) − 2 KB = 2 KB.
:::

::::example{#ex-usable-rwnd view="row" level="easy" title="cwnd does not matter here" adds="only the smaller window counts" depth="quick"}
Acknowledged up to 4096, sent up to 6144. cwnd is 8 KB, rwnd is 3 KB. What may leave?

:::step{why="3072 is smaller than 8192."}
3072 − 2048 = 1024.
:::

:::answer
**1024 bytes**. A larger cwnd would change nothing.
:::

:::machine{#mv-usable-rwnd spec="cn-09-ex-usable-rwnd" depth="quick"}
:::
::::

::::example{#ex-usable-ack view="row" level="medium" title="An ACK that opens nothing" adds="an ACK and its window belong together" depth="quick"}
4000 bytes are in flight, and rwnd is 4000. An ACK for 1000 of them arrives, with window 3000. cwnd is large. What may leave?

:::step{why="1000 bytes fewer are in flight."}
3000 in flight.
:::

:::step{why="The new window counts from the new ACK number."}
3000 − 3000 = 0.
:::

:::answer
**Nothing**. The 1000 bytes arrived but lie in the buffer unread, so the right edge stays.
:::
::::

::::example{#ex-usable-shrunk view="row" level="gate" title="Less than nothing" adds="the window can fall below the flight" depth="quick"}
Acknowledged up to 2048, sent up to 7168. After a loss cwnd falls to 4 KB; rwnd is 8 KB. How many bytes must be acknowledged before new ones may leave?

:::step{why="5120 bytes are in flight, 4096 are allowed."}
5120 − 4096 = 1024 too many.
:::

:::answer
**1024** bring it back to the limit. Only what is acknowledged beyond that lets new bytes go.
:::

:::machine{#mv-usable-shrunk spec="cn-09-ex-usable-shrunk" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-73" view="row" title="Two windows and two byte numbers" tests="trick-flight" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q01" view="row" title="After an ACK" depth="quick"}
:::

## What if the program reads slowly?

**Picture it:** now sit at the other end. Bytes come in from the network at one side, and your program takes some out at the other. Which number do you write into the next ACK?

The receive buffer is a tank. Segments fill it, the program empties it, and rwnd is the free part.

:::machine{#fig-reader spec="cn-09-reader" depth="quick"}
:::

**Rule:** $\text{rwnd} = \text{buffer} - (\text{LastByteRcvd} - \text{LastByteRead})$.

The difference in the bracket is what lies in the buffer: received, but not yet read. All the rest is room.

At window 0 the sender stops. A small **probe** now and then asks for the window. Otherwise one lost ACK would leave both sides waiting for ever.

::::example{#ex-rwnd level="medium" title="What does the ACK offer?" depth="quick"}
A buffer has 4096 bytes. LastByteRcvd = 5000, LastByteRead = 3000. Which window goes into the ACK?

:::step{why="Received but not read."}
5000 − 3000 = 2000 bytes lie in the buffer.
:::

:::answer
4096 − 2000 = **2096 bytes**.
:::
::::

**Spot it:** “receive buffer”, “the application reads”, “zero window”, “window probe”.

:::trick{#trick-tank title="In minus out" depth="quick"}
The tank fills with the difference of the two speeds. Time until window 0 = free room in bits ÷ (speed in − speed out). After that the sender is as slow as the program.

- **Works when:** both speeds are steady, and in is larger than out.
- **Fails when:** the program is faster: the buffer never fills.
- **Example:** 8 Mbps too much and 1 000 000 bits of room: 125 ms.
:::

::::example{#ex-reader-stop view="row" level="easy" title="The program does not read" adds="how much gets through in all" depth="quick"}
The buffer holds 4000 bytes, the sender sends 2000 per round trip, and the program sleeps. How many bytes arrive before the sender must stop?

:::step{why="Two rounds fill the tank."}
2000 + 2000 = 4000.
:::

:::answer
**4000 bytes**: the buffer size, whatever the speed.
:::

:::machine{#mv-reader-stop spec="cn-09-ex-reader-stop" depth="quick"}
:::
::::

::::example{#ex-reader-wake view="row" level="medium" title="It wakes up later" adds="the probe restarts the transfer" depth="quick"}
The same buffer. The program sleeps for three rounds and then reads 2000 bytes per round. In which round do data bytes flow again?

:::step{why="Rounds 1 and 2 fill the buffer. In round 3 only a probe is sent."}
Window 0.
:::

:::step{why="The program reads in round 4, and the answer to the probe says 2000."}
The sender uses it in the round after.
:::

:::answer
In round **5**.
:::

:::machine{#mv-reader-wake spec="cn-09-ex-reader-wake" depth="quick"}
:::
::::

::::example{#ex-reader-speed view="row" level="gate" title="When is the tank full?" adds="speeds instead of rounds" depth="quick"}
Data arrives at 10 Mbps, the program reads 2 Mbps, and the empty buffer has 64 KB. After which time does the window reach 0?

:::step{why="The level rises by the difference."}
8 Mbps.
:::

:::step{why="64 KB = 65536 bytes = 524288 bits."}
524288 / 8 000 000 = 0.0655 s.
:::

:::answer
After about **65.5 ms**. From then on the average speed is 2 Mbps.
:::
::::

:::practice{id="nx-cn-09-06-q02" view="row" title="Time until window 0" depth="quick"}
:::

## When is 64 KB too small?

**Picture it:** you pay for 100 Mbps, and one download from another continent still crawls. The line is not full, and nothing is lost. The sender has simply sent its whole window and is waiting for the ACK.

In one round trip only one window can leave. Compare the time it takes to send it with the RTT.

:::machine{#fig-pipe spec="cn-09-pipe" depth="quick"}
:::

**Rule:** $\text{throughput} = \min\left(R,\ \dfrac{W}{\text{RTT}}\right)$, with W in bits.

**Rule:** $W = \dfrac{R \cdot \text{RTT}}{8}$ bytes keep the link busy.

Think of the path as a pipe: R is how thick it is, the RTT how long. W is what fits into it. A smaller window leaves gaps in the pipe.

The window field has 16 bits: 65535 at most. The scale option shifts it to the left, by a number that each side names in its SYN.

:::machine{#fig-scale spec="cn-09-scale" depth="quick"}
:::

**Rule:** $W_{\max} = 65535 \times 2^{s}$, with a shift s of at most 14.

::::example{#ex-scale level="medium" title="1 Gbps, RTT 40 ms" depth="quick"}
What does TCP reach without scaling, and which shift fills the link?

:::step{why="One window per round trip."}
65535 × 8 / 0.04 = 13.1 Mbps.
:::

:::step{why="The window that is needed."}
10⁹ × 0.04 / 8 = 5 000 000 bytes.
:::

:::step{why="Double 65535 until it is enough."}
65535 × 2⁶ = 4 194 240 is too small, 65535 × 2⁷ = 8 388 480 is enough.
:::

:::answer
Only **13.1 Mbps** without it; **shift 7** fills the link.
:::
::::

**Spot it:** “window scale option”, “bandwidth–delay product”, “maximum throughput with a window of”.

:::trick{#trick-half-second title="65535 bytes are 524 280 bits" depth="quick"}
Learn: 64 KB ≈ 0.52 Mbit. Divide by the speed in Mbps: that RTT in seconds is the limit without scaling.

- **Works when:** the window is the full 16-bit field.
- **Fails when:** the question gives another window, or a shift. Then use 8W / R.
- **Example:** 1.05 Mbps: 0.52 / 1.05 = 0.5 s.
:::

::::example{#ex-pipe-near view="row" level="easy" title="A short way" adds="when the window does not limit" depth="quick"}
10 Mbps, RTT 40 ms, window 65535 bytes. What is the throughput?

:::step{why="One window needs 52.4 ms to leave."}
The first ACK is back earlier, after 40 ms.
:::

:::answer
The full **10 Mbps**.
:::

:::machine{#mv-pipe-near spec="cn-09-ex-pipe-near" depth="quick"}
:::
::::

::::example{#ex-pipe-sat view="row" level="medium" title="By satellite" adds="how much of the link is used" depth="quick"}
2 Mbps, RTT 500 ms, window 16000 bytes. Which part of the link is used?

:::step{why="128 000 bits in each half second."}
256 kbps.
:::

:::answer
256 / 2000 = **12.8 %**.
:::

:::machine{#mv-pipe-sat spec="cn-09-ex-pipe-sat" depth="quick"}
:::
::::

::::example{#ex-scale-dc view="row" level="medium" title="100 Mbps, RTT 40 ms" adds="a close decision between two shifts" depth="quick"}
Which is the smallest shift that fills the link?

:::step{why="The window needed."}
500 000 bytes.
:::

:::step{why="Four times 65535 is 262 140, eight times is 524 280."}
Two is not enough.
:::

:::answer
**Shift 3**.
:::

:::machine{#mv-scale-dc spec="cn-09-ex-scale-dc" depth="quick"}
:::
::::

::::example{#ex-scale-limit view="row" level="gate" title="The end of the scale" adds="the largest window that TCP can name" depth="quick"}
Which speed can one connection reach at most, with an RTT of 100 ms and the largest shift?

:::step{why="Shift 14."}
65535 × 16384 = 1 073 725 440 bytes, almost 1 GB.
:::

:::step{why="One window per round trip."}
8 589 803 520 bits / 0.1 s.
:::

:::answer
About **85.9 Gbps**. More than 14 is not allowed, so that old and new sequence numbers can still be told apart.
:::
::::

:::pyq{id="cse-2015-2-cs-34" view="row" title="From which RTT on is scaling needed?" tests="trick-half-second" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q03" view="row" title="Throughput of one window" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q04" view="row" title="The smallest shift" depth="quick"}
:::

## Who prevents tiny segments?

**Picture it:** you type one letter, and a packet of 41 bytes leaves: 40 for the address, 1 for you. It is like sending each word of a letter in its own envelope.

One byte of data travels with 40 bytes of headers. A slow writer makes such packets at the sender:

:::machine{#fig-tiny spec="cn-09-tiny" depth="quick"}
:::

A slow reader causes them too:

:::machine{#fig-silly spec="cn-09-silly" depth="quick"}
:::

**Rule (Nagle, sender):** while something is in flight, collect small writes. Send at the next ACK, or when a full segment is ready.

**Rule (Clark, receiver):** say window 0 until a full segment or half of the buffer is free.

::::example{#ex-tiny level="medium" title="Ten keystrokes" depth="quick"}
A key is pressed every 20 ms, ten times. RTT is 100 ms, MSS 1000. How many packets carry them with Nagle's rule, and how many bytes travel?

:::step{why="The first leaves at once. Its ACK comes at 100 ms, when five more bytes wait."}
1, then 5 bytes.
:::

:::step{why="At 200 ms the last four leave."}
3 packets.
:::

:::answer
**3 packets**, 10 + 3 × 40 = **130 bytes**. Without the rule: 10 packets, 410 bytes.
:::
::::

**Spot it:** “silly window syndrome”, “Nagle”, “Clark”, a program that writes byte by byte.

:::trick{#trick-who-waits title="Who waits for what?" depth="quick"}
Nagle: the **sender** waits for an **ACK**. Clark: the **receiver** waits for **room**. Delayed ACK: the receiver waits for data of its own that can carry the ACK.

- **Works when:** you match names with rules.
- **Fails when:** all three act together: then the waits add up.
- **Example:** “the receiver announces no window below one MSS”: Clark.
:::

::::example{#ex-silly-clark view="row" level="easy" title="Wait for a whole segment" adds="the window says 0 although there is room" depth="quick"}
The buffer of 4000 bytes is full. The program reads 500 bytes at a time, MSS is 1000. After how many reads does the window open, with Clark's rule?

:::step{why="500 bytes are less than a segment and less than half of the buffer."}
Window 0.
:::

:::answer
After **2** reads, with a window of 1000.
:::

:::machine{#mv-silly-clark spec="cn-09-ex-silly-clark" depth="quick"}
:::
::::

::::example{#ex-tiny-mix view="row" level="medium" title="Small and large writes" adds="a full segment never waits" depth="quick"}
Writes of 100, 300, 900 and 200 bytes come every 10 ms. RTT is 100 ms, MSS 1000, Nagle's rule is on. Which segments leave, and when?

:::step{why="Nothing is in flight at time 0."}
100 bytes at 0 ms.
:::

:::step{why="300 wait. With 900 more there are 1200, enough for a full segment."}
1000 bytes at 20 ms, 200 stay.
:::

:::step{why="The last write joins them. Everything is acknowledged at 120 ms."}
400 bytes at 120 ms.
:::

:::answer
**100, 1000, 400** bytes at 0, 20 and 120 ms.
:::

:::machine{#mv-tiny-mix spec="cn-09-ex-tiny-mix" depth="quick"}
:::
::::

::::example{#ex-tiny-delay view="row" level="gate" title="Two rules that wait for each other" adds="Nagle together with delayed ACK" depth="quick"}
A program sends a request in two small writes, one right after the other. The one-way delay is 25 ms. The receiver has nothing to answer yet, and delays its ACK by 200 ms.
When does the second write leave?

:::step{why="The first part arrives, and the receiver waits."}
ACK sent at 25 + 200 = 225 ms.
:::

:::step{why="Nagle's rule holds the second part until this ACK."}
225 + 25 = 250 ms.
:::

:::answer
After **250 ms** instead of at once. Write both parts together, or switch Nagle's rule off.
:::
::::

:::practice{id="nx-cn-09-06-q05" view="row" title="Which rule is it?" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q06" view="row" title="Count the packets" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Usable window = min(cwnd, rwnd) − bytes in flight, never below 0.
- rwnd = buffer − received but not read. It travels in every ACK and counts from the ACK number.
- Window 0 stops the sender; probes find out when it opens.
- Throughput = min(R, W / RTT). To fill the link: W = R × RTT.
- Window field 65535, shift at most 14, agreed in the SYNs.
- Nagle: the sender collects until an ACK or a full segment. Clark: the receiver offers a full segment or half the buffer, or 0.
:::

Next: [Sequence numbers that come round](lesson:sequence-wraparound).
