---
id: fast-recovery
subject: cn
chapter: congestion-control
title: Losses, Tahoe and Reno, fairness
order: 2
prerequisites: [congestion-control, tcp-loss-and-timer]
pyq_topics: [cn/transport]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/congestion.ts and rules/tcp.ts, and worked out again by _checks/cn/_ch10_recovery.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 5681, RFC 6675, RFC 3168 (ECN) and RFC 9438 (CUBIC)."
updated: "2026-12-24"
---

Your download runs well, the window grows from round to round, and then a segment is lost. It had to happen: the loss is how the sender finds the limit. But what now?
Go on, slow down, or start all over?

**In the GATE 2027 syllabus.** You can write down the window while all goes well. Now comes the other half.

:::why{#why}
- **The problem:** A window of 16 segments was too much, and one of them was dropped. The next window must be smaller. How much smaller?
- **The obvious way:** Start again with 1 segment. That is safe for the network.
- **Where it hurts:** After each single loss the line stands almost empty for several rounds. On a long download that happens again and again.
- **The idea:** Listen to *how* you learned of the loss. If later segments still arrive, the network works: halve the window. If nothing arrives at all, start again at 1.
:::

:::terms{#terms}
- **Duplicate ACK:** An ACK that asks once more for the same byte. It is sent because a later segment has arrived.
- **Three duplicates:** Taken as a loss. One or two may only mean that segments overtook each other.
- **Timeout:** The timer ran out and no ACK came.
- **Fast retransmit:** After three duplicates, send the missing segment at once, without waiting for the timer.
- **Fast recovery:** Go on at half the window, without a new slow start.
- **Tahoe and Reno:** Two versions of TCP from Berkeley Unix. Tahoe has fast retransmit, Reno added fast recovery.
:::

## Cards from a friend, or silence

You send numbered parcels to a friend. For each parcel that arrives you get a card with the number needed next. One day something goes wrong. What do you do?

:::machine{#fig-cards spec="cn-10-story-cards" depth="quick"}
:::

There were two kinds of bad news:

- **Cards that repeat themselves.** One parcel is gone, but later ones came through. The road is open.
- **Silence.** Nothing comes back. The road may be blocked altogether.

A TCP sender is in the same place. It sees neither the routers nor their queues. All its news about the network is the ACKs that come back, and the ACKs that do not.

## How far should you step back?

Your window was 16, and a segment is lost. Which window now?

1. **Stay at 16.** *Fails:* the queue on the way is full. The next segments are lost as well.
2. **Go down by one, to 15.** *Fails:* too little. If ten senders share the jam and each takes away one, it hardly shrinks.
3. **Always start again at 1.** Safe. *Fails:* after a single loss the line is almost empty for many rounds, although it was still working.
4. **Let the news decide.** After silence start at 1. After repeated cards go back to half, and carry on from there.

And in every case **remember where it happened**: half of the window at the loss becomes the new ssthresh. Up to there it is quick, from there on careful.

:::intuition{#picture title="Keep this picture" depth="quick"}
You drive in fog. If you touch the kerb, you slow down to half and drive on. If you see nothing at all any more, you stop and start again at walking pace. TCP has no speedometer
for the road ahead, only these two signs.
:::

They are not equally good, so TCP answers them differently.

:::world{#world}
- **A large download:** Its speed wobbles up and down around one value. That is the climbing and halving.
- **A second download:** Start it while the first one runs. The first gets slower, and after a while both have about the same. Nobody told them to share.
- **Weak Wi-Fi:** Wi-Fi repeats lost frames itself, but not for ever. A segment that is still lost looks to TCP like a full router, so it slows down although the line is free.
:::

## The timeout: back to one

**Picture it:** the worse news first. The timer runs out and nothing has come back. The sender must believe that the network is blocked.

So it is as careful as at the very first segment. Only one thing is better than then: it knows roughly where the limit was.

:::machine{#fig-timeout spec="cn-10-timeout" depth="quick"}
:::

**Rule:** at a timeout with window W: ssthresh = W/2, then cwnd = 1 MSS and slow start.

**Rule:** back at the old window after $\left(\left\lceil \log_2 \dfrac{W}{2} \right\rceil + \dfrac{W}{2}\right) \cdot \text{RTT}$, with W in MSS.

In words: first double from 1 to the half, then one step for each segment of the other half. For a large W the second part is nearly everything: from 1000 it takes 9 round trips to the half, and 500 more to the top.

::::example{#ex-timeout level="medium" title="A timeout at 24" depth="quick"}
cwnd is 24 MSS when the timer runs out. Write the next windows. After how many round trips is it 24 again?

:::step{why="Half of 24 is the new threshold."}
ssthresh = 12
:::

:::step{why="From 1, double, but stop at 12."}
1, 2, 4, 8, 12: four round trips
:::

:::step{why="Then one more each time."}
13, 14, … 24: twelve round trips
:::

:::answer
**16 round trips**. The rule says the same: ⌈log₂ 12⌉ + 12 = 4 + 12.
:::
::::

**Spot it:** “timeout occurs”, “retransmission timer expires”, a window at that moment, and a later round.

:::trick{#trick-half-one title="Half goes up, one goes down" depth="quick"}
Write two numbers at once: above the line W/2 (the new ssthresh), below it 1 (the new cwnd). Then double up to the upper number and add ones.

- **Works when:** the loss is a timeout, or the sender is Tahoe.
- **Fails when:** slow start begins with another window, as a question may say. Then begin with that one.
- **Example:** timeout at 18: threshold 9, windows 1, 2, 4, 8, 9, 10.
:::

::::example{#ex-timeout-20 view="row" level="easy" title="A timeout at 20" adds="straight from the rule" depth="quick"}
The timer runs out at cwnd = 20 MSS. What are the next eight windows?

:::step{why="ssthresh = 10."}
1, 2, 4, 8, then 10, not 16.
:::

:::answer
**1, 2, 4, 8, 10, 11, 12, 13**.
:::

:::machine{#mv-timeout-20 spec="cn-10-ex-timeout-20" depth="quick"}
:::
::::

::::example{#ex-timeout-twice view="row" level="medium" title="Two timeouts" adds="the threshold comes from the last loss" depth="quick"}
ssthresh is 16 at the start. The timer runs out in rounds 5 and 9. What is the window in round 11?

:::step{why="Rounds 1 to 5: 1, 2, 4, 8, 16. Timeout at 16."}
ssthresh = 8
:::

:::step{why="Rounds 6 to 9: 1, 2, 4, 8. Timeout at 8."}
ssthresh = 4
:::

:::answer
Round 10: 1, round 11: **2 MSS**. The first threshold plays no role any more.
:::

:::machine{#mv-timeout-twice spec="cn-10-ex-timeout-twice" depth="quick"}
:::
::::

::::example{#ex-timeout-ms view="row" level="gate" title="In KB and milliseconds" adds="units, and a target below the old window" depth="quick"}
MSS 1 KB, RTT 20 ms. A timeout occurs at 32 KB. How long until cwnd is 20 KB?

:::step{why="ssthresh = 16 KB = 16 MSS."}
1 → 16: 4 round trips
:::

:::step{why="Ones from here."}
16 → 20: 4 round trips
:::

:::answer
8 × 20 = **160 ms**.
:::
::::

:::pyq{id="cse-2024-2-cs-44" view="row" title="The third RTT after a timeout" tests="trick-half-one" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-27" view="row" title="Back to 32 KB" tests="trick-half-one" depth="quick"}
:::
:::pyq{id="cse-2012-cs-45" view="row" title="Slow start from two" tests="trick-half-one" depth="quick"}
:::
:::practice{id="nx-cn-10-02-q01" view="row" title="From 40 to 25" depth="quick"}
:::
:::practice{id="nx-cn-10-02-q02" view="row" title="The window in round 13" depth="quick"}
:::

## Tahoe or Reno?

**Picture it:** now the milder news, three duplicates. Old TCP, Tahoe, treated both signs alike and went back to 1.

That wastes the line, because the duplicates prove that segments still arrive.
Reno makes use of this proof. Watch both with the same loss:

:::machine{#fig-two spec="cn-10-two" depth="quick"}
:::

**Rule:** three duplicates at window W: ssthresh = W/2 in both. Tahoe sets cwnd = 1, Reno sets cwnd = W/2 and goes on by ones. At a timeout both set cwnd = 1.

So there are three facts to keep apart: *what* was the sign, *which* version is it, and the threshold, which is halved in every case.

::::example{#ex-two level="medium" title="Three duplicates at 20" depth="quick"}
cwnd is 20 MSS when the third duplicate comes. What are the next five windows in Tahoe and in Reno?

:::step{why="ssthresh = 10 in both."}
Tahoe: 1, 2, 4, 8, 10
:::

:::step{why="Reno begins at ssthresh, so it is already in congestion avoidance."}
Reno: 10, 11, 12, 13, 14
:::

:::answer
In five rounds Tahoe sends **25** segments, Reno **60**.
:::
::::

**Spot it:** “triple duplicate ACK”, “fast recovery”, or a drawing of cwnd that drops, and you must name the version or the event.

:::trick{#trick-bottom title="Look where the drop ends" depth="quick"}
In a drawing of cwnd look at the lowest point after the drop. At 1: a timeout, or Tahoe. At half: Reno with three duplicates.

- **Works when:** the points are windows per round.
- **Fails when:** the question counts the 3 segments of fast recovery: some books draw Reno at W/2 + 3 until the new ACK comes.
- **Example:** 16 → 8 → 9 is Reno; 16 → 1 → 2 cannot tell you which one.
:::

::::example{#ex-dup-24 view="row" level="easy" title="Reno at 24" adds="no slow start at all" depth="quick"}
Three duplicates at cwnd = 24 MSS. Reno. The next five windows?

:::step{why="Half of 24, then ones."}
12, 13, 14, 15, 16
:::

:::answer
**12, 13, 14, 15, 16**.
:::

:::machine{#mv-dup-24 spec="cn-10-ex-dup-24" depth="quick"}
:::
::::

::::example{#ex-two-timeout view="row" level="medium" title="Now a timeout" adds="the case in which both agree" depth="quick"}
ssthresh is 8, start at 1. In round 6 the timer runs out. How large is the window in round 12 in Tahoe and in Reno?

:::step{why="1, 2, 4, 8, 9, 10: the loss is at 10."}
ssthresh = 5
:::

:::step{why="Rounds 7 to 12."}
1, 2, 4, 5, 6, 7
:::

:::answer
**7 MSS** in both.
:::

:::machine{#mv-two-timeout spec="cn-10-ex-two-timeout" depth="quick"}
:::
::::

::::example{#ex-two-back view="row" level="gate" title="How many rounds behind?" adds="the distance between the two curves" depth="quick"}
ssthresh is 8, start at 1. Three duplicates come in round 8. In which rounds do Reno and Tahoe reach 8 again?

:::step{why="Round 8 has the window 12."}
ssthresh = 6
:::

:::step{why="Reno from round 9: 6, 7, 8."}
round 11
:::

:::step{why="Tahoe from round 9: 1, 2, 4, 6, 7, 8."}
round 14
:::

:::answer
Rounds **11** and **14**. The lag is the slow start: ⌈log₂ 6⌉ = 3 rounds.
:::

:::machine{#mv-two-back spec="cn-10-ex-two-back" depth="quick"}
:::
::::

:::practice{id="nx-cn-10-02-q03" view="row" title="True for which version?" depth="quick"}
:::
:::practice{id="nx-cn-10-02-q04" view="row" title="How much earlier is Reno?" depth="quick"}
:::

## The average speed of a long transfer

**Picture it:** a long download with Reno repeats one pattern: climb by ones, lose a segment, halve, climb again. Drawn over time it looks like a saw.

A saw has a simple average, and from it follows something useful:
how fast TCP can be on a line that loses some packets.

:::machine{#fig-tooth spec="cn-10-tooth" depth="quick"}
:::

**Rule:** $\text{throughput} = \dfrac{3}{4} \cdot \dfrac{W}{\text{RTT}}$, where W is the window at the moment of the loss.

**Rule:** $\text{throughput} \approx \dfrac{1.22 \cdot \text{MSS}}{\text{RTT} \sqrt{p}}$, where p is the share of lost segments.

In words: the first says “three quarters of the top”. The second says what hurts. Double the RTT and you have half the speed. Four times the loss is also half the speed.

The rate of the line does not appear, as long as it is not the limit.

::::example{#ex-tooth level="medium" title="Loss at 20 segments" depth="quick"}
MSS is 1000 bytes, RTT is 100 ms, each loss comes at W = 20 MSS. Average speed? Which share of the segments is lost?

:::step{why="Average window: three quarters of 20."}
15 MSS = 15 000 bytes = 120 000 bits
:::

:::step{why="One such window per RTT."}
120 000 / 0.1 s = 1.2 Mbps
:::

:::step{why="Segments in one tooth: 15 per round, 10 rounds."}
150, and one of them is lost
:::

:::answer
**1.2 Mbps**, p = **1/150**. With the second rule: 1.22 × 8000 / (0.1 × √(1/150)) ≈ 1.2 Mbps.
:::
::::

**Spot it:** “long-lived connection”, “average throughput”, a window that varies between W/2 and W, or a loss rate.

:::trick{#trick-three-quarters title="Three quarters of the top" depth="quick"}
Average window = ¾ W, rounds in a tooth = ½ W, segments in a tooth = the product, ⅜ W².

- **Works when:** each loss is found by three duplicates, and slow start is over.
- **Fails when:** timeouts occur, or rwnd cuts the top off. Then the window stands still at rwnd.
- **Example:** W = 8: average 6, 4 rounds, 24 segments.
:::

::::example{#ex-tooth-12 view="row" level="easy" title="A small tooth" adds="only the three numbers" depth="quick"}
The loss always comes at 12 MSS. Average window, rounds and segments per tooth?

:::step{why="¾, ½, and their product."}
9, 6, 54
:::

:::answer
**9 MSS**, **6 RTTs**, **54 segments**.
:::

:::machine{#mv-tooth-12 spec="cn-10-ex-tooth-12" depth="quick"}
:::
::::

::::example{#ex-tooth-40 view="row" level="medium" title="A tooth of 40" adds="a speed in Mbps" depth="quick"}
W = 40 MSS, MSS = 1250 bytes, RTT = 50 ms. Average throughput?

:::step{why="30 segments of 10 000 bits per round."}
300 000 bits in 50 ms
:::

:::answer
**6 Mbps**. One segment in 600 is lost.
:::

:::machine{#mv-tooth-40 spec="cn-10-ex-tooth-40" depth="quick"}
:::
::::

::::example{#ex-tooth-loss view="row" level="gate" title="From the loss rate" adds="no window is given" depth="quick"}
One segment in 10 000 is lost. MSS is 1500 bytes, RTT is 100 ms, the line has 1 Gbps. About how fast is one connection?

:::step{why="√p = 1/100."}
1.22 × 100 = 122 segments per RTT
:::

:::step{why="122 × 12 000 bits in 0.1 s."}
14.64 Mbps
:::

:::answer
About **14.6 Mbps**, 1.5% of the line. The loss sets the speed, not the cable.
:::
::::

:::practice{id="nx-cn-10-02-q05" view="row" title="Between 10 and 20" depth="quick"}
:::
:::practice{id="nx-cn-10-02-q06" view="row" title="A quarter of the losses" depth="quick"}
:::

## Who gets how much of the line?

**Picture it:** two downloads share one line. One started early and is fast, the other has just begun. Neither knows of the other. Will the fast one stay ahead?

- While nothing is lost, both add the same: the gap stays.
- When the line is full, both lose and both halve. A half of much is more than a half of little, so the gap shrinks.

:::machine{#fig-fair spec="cn-10-fair" depth="quick"}
:::

**Rule:** $\text{gap after } k \text{ common losses} = \dfrac{\text{gap at the start}}{2^k}$.

In words: adding keeps the gap, halving halves it. After three losses an eighth is left, after ten a thousandth. This pattern is called **AIMD**: additive increase, multiplicative decrease.

::::example{#ex-fair level="medium" title="8 against 40" depth="quick"}
The line carries 64 segments per RTT. A sends 8, B sends 40. Both lose whenever the line is full. What do they send after the first loss, and how large is the gap after the third?

:::step{why="16 are free. Each takes 8 of them."}
A 16, B 48: full
:::

:::step{why="Both halve."}
A 8, B 24: the gap went from 32 to 16
:::

:::answer
**8 and 24**. After the third loss the gap is 32/2³ = **4**.
:::
::::

**Spot it:** “share a bottleneck link”, “fair share”, “AIMD”, “converge”.

:::trick{#trick-gap title="Follow the gap, not the speeds" depth="quick"}
Subtract the two rates once, then halve the difference for each common loss.

- **Works when:** both have the same RTT and lose at the same time.
- **Fails when:** one RTT is shorter. That connection adds more often and ends with more than half.
- **Example:** 10 and 74: gap 64, after four losses 4.
:::

::::example{#ex-fair-same view="row" level="easy" title="Already equal" adds="a gap of zero" depth="quick"}
The line carries 60. Both send 10. What do they send when the line is full, and right after the loss?

:::step{why="40 are free, 20 for each."}
30 and 30, then 15 and 15
:::

:::answer
**30 each**, then **15 each**. Equal stays equal.
:::

:::machine{#mv-fair-same spec="cn-10-ex-fair-same" depth="quick"}
:::
::::

::::example{#ex-fair-late view="row" level="medium" title="A newcomer" adds="one of them starts from nothing" depth="quick"}
The line carries 80. B sends 64, A has just started with 0. What do they send after the first and how large is the gap after the third loss?

:::step{why="16 free: 8 and 72. Halve."}
4 and 36: gap 32
:::

:::step{why="Two more halvings."}
32, 16, 8
:::

:::answer
**4 and 36**; then a gap of **8**.
:::

:::machine{#mv-fair-late spec="cn-10-ex-fair-late" depth="quick"}
:::
::::

::::example{#ex-fair-many view="row" level="gate" title="Nine connections against one" adds="fair to connections, not to people" depth="quick"}
On a line of 50 Mbps you have one download. Your neighbour's program opens nine connections at the same time. All have the same RTT. Who gets how much?

:::step{why="Ten connections share equally."}
5 Mbps for each
:::

:::answer
You **5 Mbps**, the neighbour **45 Mbps**. This is why some download programs open several connections.
:::
::::

:::practice{id="nx-cn-10-02-q07" view="row" title="Until the gap is small" depth="quick"}
:::

## One download from the first segment to the last

You have now met every part of TCP. Here they work together in a single download: the port, the handshake, slow start, a hole and its repair, the halving, a full receiver, the timer, and the
goodbye. Play it once without stopping. Then stop at each act and say what comes next.

:::machine{#fig-download spec="cn-10-download" depth="quick"}
:::

:::note{#today title="What your computer does today" depth="quick"}
The question papers use Tahoe and Reno. Two newer ideas are worth knowing by name:

- **CUBIC**, the standard choice in Linux, Windows and Apple systems. Its window follows a cubic curve of the time since the last loss: quickly back towards the old top, careful near it, then quicker again.
- **ECN**: a router with a growing queue sets a mark in the IP header instead of dropping the packet. The receiver reports the mark, and the sender slows down before anything is lost.
:::

:::summary{#summary title="On one screen"}
- Three duplicates: one is missing, the network still works. Timeout: maybe nothing works.
- Every loss: ssthresh = W/2.
- Timeout: cwnd = 1, in Tahoe and Reno. Three duplicates: Tahoe 1, Reno W/2.
- Long transfer: average ¾ W per RTT, one loss in ⅜ W² segments.
- Speed ≈ 1.22 · MSS / (RTT · √p).
- Adding keeps the gap between two flows, halving halves it: they become equal.
:::

Next: instead of waiting for losses, shape the traffic before it enters, in [Leaky and token buckets](lesson:traffic-shaping).
