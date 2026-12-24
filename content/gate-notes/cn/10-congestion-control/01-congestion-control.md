---
id: congestion-control
subject: cn
chapter: congestion-control
title: Congestion control, round by round
order: 1
prerequisites: [tcp-flow-control]
pyq_topics: [cn/transport]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/congestion.ts and rules/tcp.ts, and worked out again by _checks/cn/_ch10_window.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against V. Jacobson, Congestion Avoidance and Control (1988), RFC 5681 and RFC 6928."
updated: "2026-12-24"
---

In the evening the whole hostel streams, plays and downloads over one line. Nobody tells your laptop how much of it is free. Still your download runs, and does not push
everybody else off. How does it know how fast to send?

**In the GATE 2027 syllabus.** So far TCP repairs losses and respects a slow receiver. This chapter adds the last part: respect for the network in between.

:::why{#why}
- **The problem:** 50 laptops share one line. Together they could send ten times as much as it carries, and none of them can see the others.
- **The obvious way:** Everyone sends as fast as it can and repeats what gets lost.
- **Where it hurts:** The router in front of the line can store only so much. It throws the rest away, the senders repeat it, and the line fills up with copies. Everybody works
  harder, and less and less arrives.
- **The idea:** Each sender begins small and sends a little more as long as ACKs come back. When something is lost, it takes that as “too much” and goes back.
:::

:::terms{#terms}
- **Congestion:** More packets reach a router than its outgoing line can carry. They queue, and when the queue is full, they are dropped.
- **RTT (round trip time):** The time from sending a segment until its ACK is back.
- **Round:** One window of segments leaves, and its ACKs come back. It takes one RTT.
- **MSS:** The largest amount of data in one segment. Windows are counted in it: 4 MSS are four full segments.
- **rwnd:** The receiver's free room, written into each ACK. You know it from [Flow control](lesson:tcp-flow-control).
:::

## A road where everybody hurries

Think of a road that ends in a bridge with one lane. Ten cars a minute fit over it. If twelve arrive, a queue grows. Nobody at the far end of the road can see it.

In a network it is worse, because a lost packet is **sent again**. Watch three laptops share one narrow link:

:::machine{#fig-jam spec="cn-10-jam" depth="quick"}
:::

What happened there, step by step:

- The link was always busy: 10 packets in every round.
- But more and more of them were **copies** of packets that had already arrived or were still waiting.
- The more the laptops tried, the less new data came through.

This is **congestion collapse**. It really happened: in October 1986 the speed between two sites in Berkeley, 400 yards apart, fell from 32 000 to 40 bits per second.
Every machine did what seemed right for itself: something is missing, so send it again.

## How would you find the right speed?

You are the sender. Somewhere on the way there is a narrow place. You do not know where, and it changes every second. Try:

1. **Send as fast as you can.** *Fails:* that is the jam above.
2. **Send what the receiver allows** (rwnd). *Fails:* the receiver knows its own buffer. It knows nothing about a router in the middle.
3. **Let the routers tell you.** A router serves millions of connections and forgets each packet at once. In the classic Internet it says nothing.
4. **Look at the ACKs.** An ACK says: one packet has got through. A missing ACK says: probably one was thrown away. This is all you have, and it is enough.

So the sender **probes**. It begins small. While ACKs come back, it sends a little more. When something is lost, it goes back. Its present guess is a
number that only the sender knows: the **congestion window**, **cwnd**.

:::intuition{#picture title="Keep this picture" depth="quick"}
You cross a dark, unknown room: first carefully, then quicker while nothing is in the way. A lost packet is the bump that makes you step back.
One thing is different: here the furniture moves, so TCP never stops feeling its way.
:::

It has a quick phase, **slow start**, and a careful one, **congestion avoidance**. The window at which it changes from the first to the second is **ssthresh**, the slow start threshold.

:::world{#world}
- **A large download:** Its speed climbs in the first moment, although your line is the same all the time. That is slow start.
- **Your own computer:** On Linux, `ss -ti` lists the open connections, each with its `cwnd`, and often its `ssthresh`.
- **A small web page:** It is often finished before slow start ends. So a shorter way to the server helps it more than a faster line.
- **Not in UDP:** It has no window at all. A program that uses it, such as a video call, must slow down by itself.
:::

## Flow control or congestion control?

**Picture it:** two things can be too slow: the program at the end, or the network in the middle. They need two different brakes, because one of them talks and the other is silent.

- The **receiver** writes its free room into every ACK. The sender only has to obey. That is **flow control**, with rwnd.
- The **network** says nothing. The sender has to guess. That is **congestion control**, with cwnd.

:::machine{#fig-narrow spec="cn-10-narrow" depth="quick"}
:::

**Rule:** the sender keeps at most the smaller of the two windows on the way, min(cwnd, rwnd). The narrowest place on the path sets the speed, and making the other one wider changes nothing.

::::example{#ex-narrow level="easy" title="Which brake is working?" depth="quick"}
A phone reads a video slowly. rwnd stands at 6 segments, cwnd has grown to 20. How many segments are on the way, and which control holds the sender back?

:::step{why="Both limits must be kept."}
min(20, 6) = 6.
:::

:::step{why="The 6 comes from the receiver's buffer."}
The network could carry more.
:::

:::answer
**6 segments**; **flow control** is the brake. A faster network would not help.
:::
::::

**Spot it:** a list of statements about TCP and UDP, with “flow control” and “congestion control” in them.

:::trick{#trick-protects title="Whom does it protect?" depth="quick"}
Ask who would suffer without it. The receiver's buffer: flow control. The routers in between: congestion control. UDP has neither.

- **Works when:** the statement names one mechanism.
- **Fails when:** it says TCP as a whole. TCP does both.
- **Example:** slow start protects routers, so it is congestion control only.
:::

::::example{#ex-narrow-app view="row" level="easy" title="A slow reader" adds="the receiver is the limit" depth="quick"}
The network carries 10 segments per RTT, the receiving program reads 3. How many can be sent per RTT over a longer time?

:::step{why="The buffer fills up, and rwnd falls."}
In the end only what is read makes room.
:::

:::answer
**3 per RTT**.
:::

:::machine{#mv-narrow-app spec="cn-10-ex-narrow-app" depth="quick"}
:::
::::

::::example{#ex-narrow-net view="row" level="medium" title="A larger buffer" adds="what a wider window at the wrong place changes" depth="quick"}
The network carries 4 segments per RTT, rwnd is 12. The receiver doubles its buffer. How does the speed change?

:::step{why="min(4, 12) = 4 and min(4, 24) = 4."}
rwnd was not the limit.
:::

:::answer
**Not at all**: 4 per RTT.
:::

:::machine{#mv-narrow-net spec="cn-10-ex-narrow-net" depth="quick"}
:::
::::

::::example{#ex-narrow-names view="row" level="gate" title="Sort four mechanisms" adds="names from two lessons side by side" depth="quick"}
Flow or congestion control: (P) zero window probe, (Q) slow start, (R) Clark's rule, (S) halving the window after a loss?

:::step{why="P and R speak about room in the receive buffer."}
Flow control.
:::

:::step{why="Q and S change cwnd."}
Congestion control.
:::

:::answer
**P, R** flow; **Q, S** congestion.
:::
::::

:::pyq{id="it-2008-it-68" view="row" title="Four statements on TCP and UDP" tests="trick-protects" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q01" view="row" title="Name the brake" depth="quick"}
:::

## How does the window grow?

**Picture it:** the sender knows nothing at first, so it starts with one segment. If it only crept up from there, a fast line would stay empty for long. So it grows quickly
at first, and slowly near the danger.

It has no clock for this: **the ACKs drive it**.

- **Slow start:** every ACK adds one whole segment to cwnd.
- **Congestion avoidance:** every ACK adds only a slice, so that a whole round adds one segment.

Play both phases:

:::machine{#fig-grow spec="cn-10-grow" depth="quick"}
:::

**Rule:** slow start: $\text{cwnd} = \text{cwnd} + \text{MSS}$ for each ACK. Congestion avoidance: $\text{cwnd} = \text{cwnd} + \dfrac{\text{MSS}^2}{\text{cwnd}}$ for each ACK.

In words: a window of w segments brings w ACKs. Each adds 1, so the round ends with 2w: **doubling**. Or each adds 1/w, and w slices make 1: **plus one**. “Slow” start
is the fast phase. Slow is only the beginning.

::::example{#ex-grow level="medium" title="Three ACKs in each phase" depth="quick"}
cwnd is 3 MSS, and three segments are acknowledged one by one. What is cwnd then in slow start, and what in congestion avoidance?

:::step{why="Slow start: one more for each ACK."}
3 + 1 + 1 + 1 = 6.
:::

:::step{why="Congestion avoidance: a third for each ACK, counted as exams do."}
3 + 3 × 1/3 = 4.
:::

:::answer
**6 MSS** or **4 MSS**.
:::
::::

**Spot it:** “for each acknowledgement”, “exponentially”, “linearly”, “current window after two ACKs”.

:::trick{#trick-per title="Per ACK or per RTT?" depth="quick"}
Underline the unit of time in the statement. Slow start: +1 per **ACK**, ×2 per **RTT**. Congestion avoidance: +1/w per ACK, +1 per RTT.

- **Works when:** every segment gets its own ACK.
- **Fails when:** ACKs are delayed or bundled. Then count the ACKs, not the segments.
- **Example:** “doubles on every ACK” mixes the two: false.
:::

::::example{#ex-grow-two view="row" level="easy" title="From two segments" adds="a start with more than one" depth="quick"}
Slow start begins with cwnd = 2. How large is it after one and after two round trips?

:::step{why="Two ACKs, then four."}
2 + 2 = 4, 4 + 4 = 8.
:::

:::answer
**4**, then **8**. Real systems often begin with 10 today; the doubling is the same.
:::

:::machine{#mv-grow-two spec="cn-10-ex-grow-two" depth="quick"}
:::
::::

::::example{#ex-grow-avoid view="row" level="medium" title="Five slices" adds="a slice depends on the window" depth="quick"}
cwnd is 5 in congestion avoidance. What is it after two ACKs, and after five?

:::step{why="Each ACK adds 1/5."}
5 + 2/5 = 5.4.
:::

:::answer
**5.4**, then **6**. After two ACKs still only 5 whole segments may be on the way.
:::

:::machine{#mv-grow-avoid spec="cn-10-ex-grow-avoid" depth="quick"}
:::
::::

::::example{#ex-grow-delayed view="row" level="gate" title="One ACK for two segments" adds="growth counts ACKs, not segments" depth="quick"}
In slow start with cwnd = 4, the receiver sends one ACK for every two segments. Each ACK adds one MSS. How large is cwnd after one and two rounds?

:::step{why="Four segments bring two ACKs."}
4 + 2 = 6.
:::

:::step{why="Six segments bring three."}
6 + 3 = 9.
:::

:::answer
**6**, then **9**: × 1.5 instead of × 2.
:::
::::

:::pyq{id="cse-2018-cs-14" view="row" title="Which statement on slow start holds?" tests="trick-per" depth="quick"}
:::
:::pyq{id="cse-2008-cs-56" view="row" title="The kind of growth" tests="trick-per" depth="quick"}
:::
:::pyq{id="it-2004-it-88" view="row" title="After two ACKs" tests="trick-per" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q02" view="row" title="Six ACKs" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q03" view="row" title="True for which phase?" depth="quick"}
:::

## The window after n rounds

**Picture it:** you come home late and walk quickly up to the place where you stumbled yesterday, then slowly.

When does the sender change from quick to careful? At **ssthresh**. Think of it as a note: “about here it went wrong the last time”. Below it, double. From it on, one more per round.

At the very start there was no last time, so ssthresh is set high, or given in the question. Change it here and watch the bend move:

:::machine{#fig-climb spec="cn-10-climb" depth="quick"}
:::

**Rule:** next window = min(2 · cwnd, ssthresh) below ssthresh, and cwnd + 1 MSS from ssthresh on. The advertised window caps it all.

**Rule:** from 1 MSS, slow start needs $\left\lceil \log_2 \dfrac{\text{ssthresh}}{\text{MSS}} \right\rceil$ round trips to reach ssthresh.

In words: how often must you double 1 until you are there? For 8 three times, for 12 four times, because the last doubling is cut off at 12.

::::example{#ex-climb level="medium" title="The window after 60 ms" depth="quick"}
MSS is 2 KB, ssthresh is 20 KB, RTT is 10 ms, rwnd is large. Sending begins at time 0. How large is cwnd at 60 ms, when the ACKs of six rounds are in?

:::step{why="Double, but stop at 20."}
0 ms: 2, then 4, 8, 16, **20** KB at 40 ms.
:::

:::step{why="Now one MSS, that is 2 KB, per RTT."}
50 ms: 22, 60 ms: 24.
:::

:::answer
**24 KB**. Check with the rule: ssthresh is 10 MSS, log₂ 10 = 3.3, so 4 round trips to 20 KB.
:::
::::

**Spot it:** RTT, MSS, ssthresh and rwnd are given, all in KB or ms; asked is a window or a time.

:::trick{#trick-turning title="Write the turning points only" depth="quick"}
Turn everything into MSS. Then write: start, ssthresh, target. Doublings up to ssthresh, plain differences after it.

- **Works when:** nothing is lost and rwnd is larger than the target.
- **Fails when:** the question counts **rounds** (windows sent). That is one more than the RTTs between the first and the last one.
- **Example:** 1 → 16 → 22: 4 + 6 = 10 RTTs, or the 11th round.
:::

::::example{#ex-climb-exact view="row" level="easy" title="A threshold of 12" adds="the doubling stops exactly at ssthresh" depth="quick"}
ssthresh is 12 MSS. Write the windows of the first seven rounds.

:::step{why="After 8 the double would be 16."}
1, 2, 4, 8, then 12.
:::

:::answer
**1, 2, 4, 8, 12, 13, 14**.
:::

:::machine{#mv-climb-exact spec="cn-10-ex-climb-exact" depth="quick"}
:::
::::

::::example{#ex-climb-cap view="row" level="medium" title="The receiver is the limit" adds="rwnd cuts off the climb" depth="quick"}
ssthresh is 16 MSS, but rwnd is 10. How many segments leave in round 5 and in round 8?

:::step{why="1, 2, 4, 8, and 16 would come next."}
Only 10 are allowed.
:::

:::answer
**10** and **10**. ssthresh is never reached.
:::

:::machine{#mv-climb-cap spec="cn-10-ex-climb-cap" depth="quick"}
:::
::::

::::example{#ex-climb-kb view="row" level="medium" title="In kilobytes" adds="+1 MSS is not +1 KB" depth="quick"}
MSS is 4 KB, ssthresh is 32 KB. What are the windows of rounds 4, 5 and 6?

:::step{why="ssthresh is 8 MSS."}
Round 4: 8 MSS.
:::

:::step{why="Then one MSS more each time."}
9 and 10 MSS.
:::

:::answer
**32, 36, 40 KB**.
:::

:::machine{#mv-climb-kb spec="cn-10-ex-climb-kb" depth="quick"}
:::
::::

::::example{#ex-climb-time view="row" level="gate" title="How long until 30 MSS?" adds="a time instead of a window" depth="quick"}
cwnd starts at 1 MSS, ssthresh is 16 MSS, RTT 50 ms. After which time does cwnd reach 30 MSS?

:::step{why="1 to 16 is four doublings."}
4 RTTs.
:::

:::step{why="16 to 30 goes by ones."}
14 RTTs.
:::

:::answer
18 × 50 = **900 ms**. Slow start did half of the way in a fifth of the time.
:::
::::

:::pyq{id="cse-2026-2-cs-48" view="row" title="Rounds until congestion avoidance" tests="trick-turning" depth="quick"}
:::
:::pyq{id="cse-2020-cs-55" view="row" title="The window at 60 ms" tests="trick-turning" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q04" view="row" title="The window after ten RTTs" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q05" view="row" title="Time to a target" depth="quick"}
:::

## When does segment k leave?

**Picture it:** you open a small web page. It is often finished before slow start ends, so its loading time is a number of rounds and not size ÷ speed. That is why this question is asked:
in which round does a certain segment leave?

Write the segments in rows, one row per round, and look at the last number of each row.

:::machine{#fig-ladder spec="cn-10-ladder" depth="quick"}
:::

**Rule:** after r rounds of slow start, $1 + 2 + \dots + 2^{r-1} = 2^{r} - 1$ segments have left.

In words: all rounds before this one together are one less than this one. So round r begins with segment 2ʳ⁻¹, a power of two, and it begins r − 1 round trips after the start.

::::example{#ex-ladder level="medium" title="Segment 20" depth="quick"}
Slow start begins with one segment, RTT is 40 ms, sending a segment takes almost no time. When does segment 20 leave?

:::step{why="16 ≤ 20 < 32."}
It is in the row that begins with 16 = 2⁴, round 5.
:::

:::step{why="Before round 5 four round trips have passed."}
4 × 40 = 160 ms.
:::

:::answer
**Round 5**, 160 ms after the first segment.
:::
::::

**Spot it:** “segments are numbered from 1”, “transmission of segment number”, a file with so many segments.

:::trick{#trick-power title="The power of two below k" depth="quick"}
Find the largest power of two that is not above k. Its exponent is the number of RTTs that have passed.

- **Works when:** slow start from one segment, no loss, and ssthresh is not reached before.
- **Fails when:** the start is another window w: rows then begin at w · (2ʳ⁻¹ − 1) + 1.
- **Example:** k = 700: 512 = 2⁹, so 9 RTTs.
:::

::::example{#ex-ladder-100 view="row" level="easy" title="Segment 100" adds="a number with many rounds before it" depth="quick"}
How many RTTs after the first segment does segment 100 leave?

:::step{why="64 ≤ 100 < 128, and 64 = 2⁶."}
Six round trips.
:::

:::answer
**6 RTTs**, in round 7.
:::

:::machine{#mv-ladder-100 spec="cn-10-ex-ladder-100" depth="quick"}
:::
::::

::::example{#ex-ladder-file view="row" level="medium" title="A page of 30 segments" adds="until the last ACK, not until the last segment leaves" depth="quick"}
A page has 30 segments, RTT is 100 ms. The connection is open. After which time is the last segment acknowledged?

:::step{why="2⁴ − 1 = 15 is too few, 2⁵ − 1 = 31 is enough."}
5 rounds.
:::

:::step{why="The ACK of the last round counts too."}
5 full round trips.
:::

:::answer
**500 ms**, on any fast line. More speed would not make this page faster.
:::
::::

::::example{#ex-ladder-5000 view="row" level="gate" title="Segment 5000" adds="check that ssthresh is not in the way" depth="quick"}
ssthresh is 6000 segments, RTT is 2 ms. When does segment 5000 leave?

:::step{why="4096 ≤ 5000 < 8192, and 4096 = 2¹²."}
Round 13, after 12 round trips.
:::

:::step{why="The window of round 13 is 4096."}
Below 6000, so it was doubling all the time.
:::

:::answer
**24 ms** after the start.
:::

:::machine{#mv-ladder-5000 spec="cn-10-ex-ladder-5000" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-34" view="row" title="When does segment 2000 leave?" tests="trick-power" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q06" view="row" title="Segment 300" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q07" view="row" title="A file in rounds" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Without congestion control, repeats fill the link and less and less new data gets through.
- The network says nothing. The sender guesses with cwnd, and ACKs and losses correct the guess.
- On the way at most min(cwnd, rwnd): rwnd protects the receiver, cwnd the network.
- Slow start: +1 MSS per ACK, × 2 per RTT. Congestion avoidance: +1 MSS per RTT.
- The doubling stops exactly at ssthresh.
- After r rounds from one segment: 2ʳ − 1 sent. Segment k leaves ⌊log₂ k⌋ RTTs after the first.
:::

Next: what happens at a loss, in [Fast recovery, the sawtooth and fairness](lesson:fast-recovery).
