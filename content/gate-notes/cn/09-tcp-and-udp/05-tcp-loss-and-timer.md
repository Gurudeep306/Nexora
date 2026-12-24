---
id: tcp-loss-and-timer
subject: cn
chapter: tcp-and-udp
title: Loss, ACKs and the timer
order: 5
prerequisites: [tcp-segment]
pyq_topics: [cn/transport]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/loss.ts and rules/tcp.ts, and worked out again by _checks/cn/_ch09_loss.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 6298 (the retransmission timer), RFC 5681 section 3.2 (fast retransmit), RFC 2018 (selective acknowledgment) and RFC 9293."
updated: "2026-12-24"
---

On a train the picture of a page stops halfway for a second, and then goes on as if nothing had happened. One segment was lost. Who noticed, and how, if nobody ever sends a message “I am lost”?

**In the GATE 2027 syllabus.** Congestion control is built on the same two signs.

:::why{#why}
- **The problem:** A router drops a segment and tells nobody. The sender must find out by itself that byte 5000 never arrived.
- **The obvious way:** Wait a fixed time, say one second, and send again.
- **Where it hurts:** In your home network an answer takes 2 ms, so one second is 500 times too long. Over a satellite it takes more than half a second, and a little delay is enough to send everything twice.
- **The idea:** Measure how long answers usually take, and wait a bit more than that. And watch for a quicker sign: the answers to later segments.
:::

:::terms{#terms}
- **RTT:** The time from sending a segment until its ACK comes back.
- **RTO (retransmission timeout):** How long the sender waits before it sends again.
- **SRTT:** The smoothed RTT, an average in which new samples count a little.
- **RTTVAR:** How much the samples usually differ from this average.
- **Duplicate ACK:** The same ACK number again, although nothing new has arrived in order.
- **SACK:** An option in which the receiver also lists what it has behind a hole.
:::

## Waiting for dinner

You know this question from everyday life: how long do you wait before you ask again?

:::machine{#fig-dinner spec="cn-09-story-dinner" depth="quick"}
:::

- Too early costs a second dinner, too late costs the evening.
- The right moment comes from **experience**: the usual time, and how much it varies.
- The neighbour's dinner is better than any clock.

## From a fixed clock to two good signs

1. **A fixed time.** *Fails:* no single number fits both your home network and a satellite.
2. **The average of the measured times.** *Fails:* about half of all good answers come later than the average. They would all be sent twice.
3. **The average plus some room.** The more the times jump, the more room. That is the **RTO**. *Still slow:* the sender stands idle until it is over.
4. **Look at the later segments.** Each one that arrives behind the hole brings the same ACK once more. After three of these the sender repeats at once. That is **fast retransmit**.

Why three and not one? Segments can overtake each other on the way. One duplicate is often nothing.

:::intuition{#picture title="Keep this picture" depth="quick"}
The timer is the alarm clock for the worst case. The duplicates are the neighbour who already eats. When the last order of the evening is lost, there is no neighbour behind you, and only the clock can help.
:::

:::world{#world}
- **Count your own losses:** `netstat -s` prints statistics for TCP, among them how many segments were sent again.
- **In Wireshark:** The marks “TCP Dup ACK” and “TCP Fast Retransmission” show both signs of this lesson in real traffic.
- **A frozen page that suddenly goes on:** Often the last segment was lost. There was nothing behind it, so only the timer was left.
- **SACK:** Common systems offer it in their SYN today. A capture shows it as “SACK permitted”.
:::

## Timer or three duplicates?

**Picture it:** ten segments are on the way and one is lost. Which of the two signs comes first depends on one thing: how many segments travel **behind** the lost one? Each of them can send you a hint.

Every segment that arrives behind a hole brings the same ACK again. Choose what is lost and watch the right column.

:::machine{#fig-repair spec="cn-09-repair" depth="quick"}
:::

**Rule:** the **third duplicate**, that is the fourth equal ACK, makes the sender repeat the missing segment at once. With fewer duplicates only the
timer is left. Either way it repeats **one** segment.

::::example{#ex-repair level="medium" title="How many duplicates come back?" depth="quick"}
Ten segments of 500 bytes leave together, from SEQ 1. Only the fourth is lost. How many duplicate ACKs arrive, with which number, and what is sent again?

:::step{why="Segments 1 to 3 are in order: the last of their ACKs asks for the fourth."}
3 × 500 + 1 = 1501.
:::

:::step{why="Each segment behind the hole repeats this ACK."}
Segments 5 to 10: 6 duplicates.
:::

:::answer
**6 duplicates** of ACK **1501**. At the third one, segment 4 leaves again. Its ACK is 5001.
:::
::::

**Spot it:** “duplicate ACK”, “fast retransmit”, “which segment is sent again, and when”.

:::trick{#trick-behind title="Count what arrives behind the hole" depth="quick"}
Duplicates = segments that arrive **after** the lost one. Three or more: fast retransmit. Fewer: the timer. A lost **ACK**: usually nothing happens.

- **Works when:** each segment is answered by its own ACK, and no ACK is lost.
- **Fails when:** new segments still leave during the wait. They bring duplicates too, so count them as well.
- **Example:** six sent, the fourth lost: only two are behind it, so the timer.
:::

::::example{#ex-repair-ack view="row" level="easy" title="Only an ACK is lost" adds="the next ACK repairs it" depth="quick"}
Six segments of 1000 bytes arrive safely, but the ACK for the second one is lost. What does the sender repeat?

:::step{why="The ACK for segment 3 comes soon after. It is cumulative."}
ACK 3001 covers segment 2 as well.
:::

:::answer
**Nothing**. Only when the very last ACK is lost can the timer run out.
:::

:::machine{#mv-repair-ack spec="cn-09-ex-repair-ack" depth="quick"}
:::
::::

::::example{#ex-repair-last view="row" level="medium" title="The last segment is lost" adds="no segment behind it, no duplicate" depth="quick"}
A sender has six segments, and the sixth is lost. Nothing more is to be sent. Which sign does the sender get?

:::step{why="Nothing arrives behind the hole."}
No duplicate at all.
:::

:::answer
**The timer**. That is why the end of a transfer is slow to repair.
:::

:::machine{#mv-repair-last spec="cn-09-ex-repair-last" depth="quick"}
:::
::::

::::example{#ex-repair-two view="row" level="gate" title="The smallest window" adds="how large a window must be for fast retransmit" depth="quick"}
Segments leave only as one full window, and one of them is lost. How large must the window be so that even the loss of its **first** segment is repaired
without the timer? And if its fourth is lost?

:::step{why="Three segments must arrive behind the lost one."}
1 + 3 = 4 segments.
:::

:::step{why="Now three lie before it as well."}
4 + 3 = 7 segments.
:::

:::answer
**4** and **7**. With six, the loss of the fourth waits for the timer.
:::

:::machine{#mv-repair-two spec="cn-09-ex-repair-two" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-05-q01" view="row" title="Count the duplicates" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q02" view="row" title="A window of three" depth="quick"}
:::

## Which statement about TCP is false?

**Picture it:** the exam gives you four sentences about TCP, and one of them is false. It often contains “always”, “never” or “fixed”.

Such a word is a claim about every moment of every connection. One number against it is enough.

:::machine{#fig-claims spec="cn-09-claims" depth="quick"}
:::

**Rule:** TCP changes its numbers all the time: the timeout, the windows, the size of segments. What stays is the promise: bytes in order, none missing.

::::example{#ex-claims level="medium" title="Three statements" depth="quick"}
Which are true? (P) A segment with SEQ m is always followed by m + 1. (Q) The timeout can shrink during a connection. (R) The receiver may name a window of 0.

:::step{why="Take a segment with 1000 bytes."}
The next one has m + 1000. P is false.
:::

:::step{why="Steady samples make the margin smaller."}
Q is true.
:::

:::step{why="The window is free room, and the room can be used up."}
R is true.
:::

:::answer
**Q and R**.
:::
::::

**Spot it:** a list of statements with “always”, “never” or “entire duration”.

:::trick{#trick-always title="Attack the word “always”" depth="quick"}
Try to break the statement with one small case: 1000 bytes of data, a full buffer, a slow round trip. If nothing breaks it, look for the rule that forbids it.

- **Works when:** the statement speaks of all cases.
- **Fails when:** it says “can” or “may”. Then one case that fits makes it **true**.
- **Example:** “the window never changes”: a program that stops reading breaks it.
:::

::::example{#ex-claim-one view="row" level="easy" title="When m + 1 is right" adds="a statement can be true sometimes" depth="quick"}
For which segments is the next sequence number really m + 1?

:::step{why="The number grows by the count of numbers used."}
One byte of data, or a SYN or FIN without data.
:::

:::answer
For segments that use up **exactly one** number. “Always” is still false.
:::
::::

::::example{#ex-claim-flight view="row" level="medium" title="In flight and the window" adds="a rule that no run breaks" depth="quick"}
“The bytes without an ACK are never more than the advertised window.” True or false?

:::step{why="The sender obeys the smaller one of two windows."}
In flight ≤ min(cwnd, rwnd) ≤ rwnd.
:::

:::answer
**True**, for a receiver that does not take back room it has offered. GATE assumes that.
:::

:::machine{#mv-claim-flight spec="cn-09-ex-claim-flight" depth="quick"}
:::
::::

::::example{#ex-claim-gbn view="row" level="gate" title="Go-Back-N or Selective Repeat?" adds="TCP is a mixture" depth="quick"}
Five segments are sent, the second is lost. How many segments does Go-Back-N repeat, and how many does TCP, if the receiver keeps what comes early?

:::step{why="Go-Back-N throws away 3, 4 and 5."}
It repeats 2, 3, 4, 5.
:::

:::step{why="TCP kept them. One segment closes the hole."}
It repeats 2 only.
:::

:::answer
**4** against **1**. The ACK is cumulative as in Go-Back-N, the buffer works as in Selective Repeat.
:::

:::machine{#mv-claim-gbn spec="cn-09-ex-claim-gbn" depth="quick"}
:::
::::

:::pyq{id="cse-2015-1-cs-19" view="row" title="Four statements, find the false ones" tests="trick-always" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q03" view="row" title="What stays true?" depth="quick"}
:::

## How long is the timeout?

**Picture it:** the last answers took 30, 34, 29 and 60 ms. How long would you wait for the next one? You would take the usual time, and add more if the values jump.

Too short, and good segments are sent twice. Too long, and every loss costs seconds. So TCP measures, and keeps two numbers: the average and the spread.

:::machine{#fig-timer spec="cn-09-timer" depth="quick"}
:::

R is the new sample. The first one gives SRTT = R and RTTVAR = R/2. After that, in this order:

**Rule:** $\text{RTTVAR} = \tfrac34\,\text{RTTVAR} + \tfrac14\,|\text{SRTT} - R|$, with the old SRTT.

**Rule:** $\text{SRTT} = \tfrac78\,\text{SRTT} + \tfrac18\,R$.

**Rule:** $\text{RTO} = \text{SRTT} + 4 \cdot \text{RTTVAR}$. Real systems also keep a smallest value, often 1 s or less.

In words: a new sample moves the average by one eighth of the difference, so one strange value does little harm. The spread is counted four times, so the timer is long exactly when the network is restless.

::::example{#ex-timer level="medium" title="Two samples: 100 and 120 ms" depth="quick"}
The first two samples of a connection are 100 ms and 120 ms. Find RTO after each.

:::step{why="First sample."}
SRTT = 100, RTTVAR = 50, RTO = 100 + 200 = 300 ms.
:::

:::step{why="Deviation first: the old average is 20 away."}
RTTVAR = 37.5 + 5 = 42.5 ms.
:::

:::step{why="Then the average."}
SRTT = 87.5 + 15 = 102.5 ms.
:::

:::answer
**300 ms**, then 102.5 + 4 × 42.5 = **272.5 ms**.
:::
::::

After a repeat, an ACK could belong to either copy.

:::machine{#fig-karn spec="cn-09-karn" depth="quick"}
:::

**Rule:** no sample from a segment that was sent twice (Karn's rule). Each time the timer runs out, the timeout doubles.

:::proof{#proof-fading depth="deep"}
Put the rule for SRTT into itself. The newest sample has the weight 1/8. The one before it was multiplied once by 7/8, so it has 1/8 × 7/8. The one before that
has 1/8 × 7/8 × 7/8, and so on.

Each older sample counts 7/8 of the next one. After 5 more samples a value has lost about half of its weight, because 0.875⁵ = 0.51. So TCP needs to store one
number only, and still old samples fade away.
:::

**Spot it:** “SRTT”, “estimated RTT”, “α = 0.125”, “retransmission timeout”.

:::trick{#trick-move title="Move a part of the way" depth="quick"}
Do not multiply by 7/8. New SRTT = old SRTT + (R − old SRTT) / 8. For RTTVAR: go a quarter of the way to the new deviation.

- **Works when:** the weight of the new sample is 1/8 and 1/4.
- **Fails when:** the question gives its own α, and puts it on the **old** value. Read which side it stands on.
- **Example:** SRTT 100, R 120: 100 + 20/8 = 102.5.
:::

::::example{#ex-timer-two view="row" level="easy" title="200 and 240 ms" adds="the three lines once more" depth="quick"}
The first samples are 200 ms and 240 ms. What is the timeout now?

:::step{why="After the first: 200 and 100. The deviation is now 40."}
RTTVAR = 75 + 10 = 85.
:::

:::step{why="An eighth of the way from 200 to 240."}
SRTT = 205.
:::

:::answer
205 + 4 × 85 = **545 ms**.
:::

:::machine{#mv-timer-two spec="cn-09-ex-timer-two" depth="quick"}
:::
::::

::::example{#ex-timer-old view="row" level="medium" title="A question with its own rule" adds="α on the old value" depth="quick"}
Estimate = α × estimate + (1 − α) × sample, with α = 0.9. Timeout = 2 × estimate. The estimate is 40 ms, then samples of 30 ms and 50 ms arrive. Find the timeout.

:::step{why="One tenth of the way from 40 to 30."}
39 ms.
:::

:::step{why="One tenth of the way from 39 to 50."}
39 + 1.1 = 40.1 ms.
:::

:::answer
2 × 40.1 = **80.2 ms**. The rule in the question wins over the one in the RFC.
:::
::::

::::example{#ex-karn-lost view="row" level="gate" title="The sample that lies" adds="what goes wrong without Karn's rule" depth="quick"}
A segment is lost. After 150 ms it is sent again, and the ACK comes 270 ms after the first copy. A careless sender counts from the first copy. What does it measure,
and what is true?

:::step{why="It includes the whole timeout."}
270 ms.
:::

:::step{why="The second copy left at 150 ms."}
270 − 150 = 120 ms.
:::

:::answer
**270** instead of **120 ms**. Each loss would make the timeout longer, and the next loss even more so.
:::

:::machine{#mv-karn-lost spec="cn-09-ex-karn-lost" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-13" view="row" title="Where does the timeout come from?" tests="trick-always" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q04" view="row" title="One more sample" depth="quick"}
:::
:::practice{id="nx-cn-09-05-q05" view="row" title="The timer runs out three times" depth="quick"}
:::

## What does SACK add?

**Picture it:** three segments out of ten are lost. The ACK stops at the first hole. The sender repeats that one, waits a round trip, learns of the second hole, waits again. Three holes, three round trips.

A plain ACK names the first hole and is silent about the rest. The SACK option lists the blocks that are already here.

:::machine{#fig-sack spec="cn-09-sack" depth="quick"}
:::

With this list the sender knows **all** holes at once.

:::machine{#fig-holes spec="cn-09-holes" depth="quick"}
:::

**Rule:** the ACK number stays cumulative. SACK blocks lie above it, each written as first byte and next byte. Holes are the gaps between.

::::example{#ex-sack level="medium" title="Find the holes" depth="quick"}
An ACK says 2001, with SACK blocks 3001–5001 and 6001–7001. All segments have 1000 bytes. Which are missing below 7001?

:::step{why="From the ACK to the first block."}
2001 to 3000.
:::

:::step{why="Between the two blocks."}
5001 to 6000.
:::

:::answer
**Two segments**: those with SEQ 2001 and 5001.
:::
::::

**Spot it:** “selective acknowledgment”, “SACK blocks”, several losses in one window.

:::trick{#trick-gaps title="Write the borders in one row" depth="quick"}
Write the ACK, then all block borders in order: a, b, c, d, e. Holes are a–b, c–d. Blocks are b–c, d–e. Each hole is repeated once.

- **Works when:** the blocks are sorted. In the option the newest block comes first, so sort them.
- **Fails when:** you look for a hole **after** the last block. Those bytes may still be on the way.
- **Example:** 2001 | 3001, 5001 | 6001, 7001: holes at 2001 and 5001.
:::

::::example{#ex-sack-one view="row" level="easy" title="One block" adds="the block grows with each arrival" depth="quick"}
Four segments of 500 bytes start at 5001. The second is lost. What do the ACKs for segments 3 and 4 say?

:::step{why="Byte 5501 is missing. Segment 3 begins at 6001."}
ACK 5501, block 6001–6501.
:::

:::step{why="Segment 4 joins it."}
ACK 5501, block 6001–7001.
:::

:::answer
The **same ACK**, with a **longer block**.
:::

:::machine{#mv-sack-one spec="cn-09-ex-sack-one" depth="quick"}
:::
::::

::::example{#ex-sack-room view="row" level="medium" title="How many blocks fit?" adds="the options have only 40 bytes" depth="quick"}
A block needs two numbers of 4 bytes. The option has 2 more bytes, for kind and length. How many blocks fit, and how many if timestamps take 12 bytes?

:::step{why="At most 40 bytes of options: 2 + 8n ≤ 40."}
n = 4, exactly 34 bytes used.
:::

:::step{why="28 bytes are left: 2 + 8n ≤ 28."}
n = 3.
:::

:::answer
**4**, or **3** with timestamps.
:::
::::

::::example{#ex-holes-four view="row" level="gate" title="Four losses, RTT 100 ms" adds="one hole per round trip without SACK" depth="quick"}
Four segments of one window are lost, not next to each other. A sender without SACK finds one hole per round trip. RTT is 100 ms. How much longer does it take
than with SACK?

:::step{why="Each ACK after a repair shows the next hole."}
4 round trips: 400 ms.
:::

:::step{why="SACK shows all holes at once, if the window lets them all leave."}
1 round trip: 100 ms.
:::

:::answer
**300 ms** longer.
:::

:::machine{#mv-holes-four spec="cn-09-ex-holes-four" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-05-q06" view="row" title="Missing bytes from a SACK" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Segments behind a hole bring duplicates. The third duplicate repeats the segment at once; otherwise the timer does.
- A lost ACK is repaired by the next ACK, because ACKs are cumulative.
- RTTVAR first, with the old SRTT: a quarter of the way to |SRTT − R|. Then SRTT: an eighth of the way to R.
- RTO = SRTT + 4 · RTTVAR. First sample: SRTT = R, RTTVAR = R/2.
- Sent twice: no sample. Timer ran out: RTO × 2.
- TCP is neither Go-Back-N nor Selective Repeat, but a mixture.
- SACK lists the blocks above the ACK, so all holes can be closed in one round trip.
:::

Next: [Flow control](lesson:tcp-flow-control).
