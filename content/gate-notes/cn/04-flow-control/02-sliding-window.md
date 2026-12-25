---
id: sliding-window
subject: cn
chapter: flow-control
title: The sliding window
order: 2
prerequisites: [stop-and-wait]
pyq_topics: [cn/datalink]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch04_lessons.py, ch04_practice.py and ch04_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch04_pyqs.py."
  - "Windows, sequence numbers and piggybacking checked against Tanenbaum and Wetherall, Computer Networks, section 3.4, and Peterson and Davie, Computer Networks: A Systems Approach, section 2.5."
updated: "2026-12-23"
---

You download a film of 1.5 GB from a server on another continent. Your line can carry 100 Mbps, so it should take two minutes. With the
[Stop-and-Wait](lesson:stop-and-wait) you just learned it would take more than a day. Where does all that time go?

:::why{#why}
- **The problem:** Frames of 1500 bytes cross a long link. A frame and its ACK need 100 ms for the way there and back.
- **The obvious way:** Send one frame, wait for its ACK, send the next. It is safe, and it worked well on a short cable.
- **Where it hurts:** One frame in 100 ms is 10 frames, or 15 kB, in a second. The film takes 100,000 seconds, about 28 hours. The link is empty almost all
  the time.
- **The idea:** Do not wait after every frame. Let a fixed number of frames be on their way at once, and let each ACK allow one more.
:::

:::terms{#terms}
- **Window $W$:** How many frames the sender may have out without an ACK.
- **Cycle:** The time from the first bit of a frame until its ACK is back. Without a time for the ACK it is $T_t + 2T_p$.
- **$a$:** The way in frame times, $a = T_p/T_t$. It says how many frames fit on the link in one direction.
- **Efficiency $\eta$:** The share of the time in which the sender is really sending.
- **Sequence number:** The number in the header of a frame. It tells the frames apart.
:::

## The film, frame by frame

:::machine{#fig-film spec="cn-04-story-film" depth="quick"}
:::

- One frame at a time: the link carries one small frame and is empty for the rest of its length.
- No limit at all: the link is full, but the receiver is **flooded**.
- A limit in between: the link stays filled, and never more is out than the receiver can take.

## From “one at a time” to a window

1. **Send one, wait.** *Fails:* on a long link the sender stands still nearly always.
2. **Never wait.** *Fails:* the receiver may be too slow. And if a frame is lost, the sender no longer has it.
3. **Allow $W$ frames out, and keep a copy of each until its ACK comes.** *Fails:* several frames are out now. Which one does an ACK mean?
4. **Number frames and ACKs.** When the ACK of the oldest frame comes, its copy is dropped and one new frame may go.

The allowed numbers are a range: 2, 3, 4, then 3, 4, 5, then 4, 5, 6. The range slides over the row of frames. That is the **sliding window**, and
Stop-and-Wait is the case $W = 1$.

:::intuition{#picture title="Keep this picture" depth="quick"}
Many trucks on the mountain road now, but only $W$ of them. Each driver who comes back with a receipt sends one more truck off. With enough trucks the
loading ramp never stands empty.
:::

:::world{#world}
- **TCP:** Every web page comes through a sliding window. A packet viewer such as Wireshark shows it as “Win” in each segment.
- **Far servers:** Type `ping` and the name of a server abroad. The time it prints is the wait that a window has to fill.
- **HDLC links:** Three bits for the number, so at most 7 frames are out. On long links seven bits are used, for up to 127.
- **Not needed on a short cable:** If the ACK is back almost at once, a window of 1 is enough.
:::

Three questions remain, and they are the rest of this lesson: how fast is a given $W$, which $W$ is enough, and how many different numbers do the frames need?

## Throughput with a given window

**Picture it:** the window is given, perhaps by the memory of the receiver. What does it bring?

- The clock runs as in Stop-and-Wait: the first ACK is back after one cycle.
- But in this cycle the sender may send $W$ frames, not one. So it does $W$ times as much in the same time.
- When the window is used up before the ACK is back, the sender stands still for the rest.

:::machine{#fig-fill spec="cn-04-fill" depth="quick"}
:::

:::note{#rule-window title="Rule: W frames in each cycle" depth="quick"}
$$\eta = \min\left(1,\ \dfrac{W}{1 + 2a}\right) \qquad\qquad \text{throughput} = \eta R$$

The 1 matters: a link cannot be more than busy. If an ACK takes time $T_{ack}$, the cycle is $T_t + 2T_p + T_{ack}$.
:::

In words: the frames you may send, divided by the frames that would fit in a cycle. A window of 1 gives back $1/(1+2a)$. Doubling the window
doubles the rate, until the link is full. After that it changes nothing.

::::example{#ex-four-frames level="medium" title="A window of four" depth="quick"}
A frame takes 2 ms at 1 Mbps, one way takes 9 ms. The window is 4. Throughput?


:::step{why="One cycle."}
$2 + 18 = 20$ ms
:::

:::step{why="What is sent in it."}
4 frames, 8 ms
:::

:::step{why="Below 1, so the window limits the rate."}
$\eta = 8/20 = 40\%$
:::

:::answer
**400 kbps**. After 8 ms the sender stands still for 12.
:::
::::

**Spot it:** a window size is given, and the efficiency, the throughput or the idle time is asked.

:::trick{#trick-window-over-cycle title="Bits of a window ÷ cycle" depth="quick"}
Throughput = $W \times L \div (T_t + 2T_p)$. No $a$, no efficiency.


- **Works when:** the $W$ frames take less time than the cycle.
- **Fails when:** they take longer. Then the answer is the rate of the link, however large the window.
- **Example:** 8 frames of 1000 bits, cycle 20 ms: 400 kbps.
:::

:::trick{#trick-share-of-cycle title="From a wanted efficiency to W" depth="quick"}
$W \ge \eta \times \text{cycle} \div T_t$. Round **up**, at the very end.


- **Works when:** $\eta$ is given and $W$ is asked.
- **Fails when:** the question says “at most” or gives the largest window. Then round down.
- **Example:** Cycle 42 ms, $T_t = 2$ ms, 60%: $12.6$, so $W = 13$.
:::

::::example{#ex-two-out view="row" level="easy" title="Two frames out" adds="the window multiplies the efficiency" depth="quick"}
On a link with $a = 2$ Stop-and-Wait reaches 20%. What does a window of 2 bring?


:::step{why="The cycle holds $1 + 2a$ frames."}
5
:::

:::step{why="Two of them are sent."}
$2/5$
:::

:::answer
**40%**, twice as much.
:::

:::machine{#fig-x-two-out spec="cn-04-ex-two-out" depth="quick"}
:::
::::

::::example{#ex-too-wide view="row" level="easy" title="A window of eight" adds="more than full is not possible" depth="quick"}
The same link, $1 + 2a = 5$, with a window of 8. Efficiency?


:::step{why="The formula alone."}
$8/5 = 1.6$
:::

:::step{why="The first ACK is back before the window is used up."}
The sender never stops.
:::

:::answer
**100%**, not 160%.
:::

:::machine{#fig-x-too-wide spec="cn-04-ex-too-wide" depth="quick"}
:::
::::

::::example{#ex-idle view="row" level="medium" title="How long does the sender wait?" adds="from the window to the idle time" depth="quick"}
A frame takes 1 ms, one way 12 ms, the window is 10. How long does the sender stand still in each cycle? And if the ACK rides on a data frame
of 1 ms?


:::step{why="The window is used up."}
after 10 ms
:::

:::step{why="The first ACK is back."}
at $1 + 24 = 25$ ms, so the wait is 15 ms
:::

:::step{why="With a ride the ACK needs one more frame time."}
at 26 ms
:::

:::answer
**15 ms**, and **16 ms** with piggybacking.
:::
::::

::::example{#ex-sixty view="row" level="gate" title="Sixty percent" adds="the ACK has a size, and W is rounded up" depth="quick"}
2000-bit frames and 1000-bit ACKs at 1 Mbps, 9 ms one way. The smallest window for 60%?


:::step{why="Cycle."}
$2 + 9 + 1 + 9 = 21$ ms
:::

:::step{why="Fill 60% of it."}
12.6 ms
:::

:::step{why="Frames of 2 ms."}
$6.3$, rounded up
:::

:::answer
**7** frames. With 6 the efficiency is only 57.1%.
:::
::::

::::example{#ex-start-up view="row" level="gate" title="Only just started" adds="frames on the way are not yet acknowledged" depth="quick"}
A frame takes 1 unit, and its ACK is back 20 units after its last bit left. The window is 20. After 50 units, which share of the time has brought an acknowledged frame?


:::step{why="The sender never stops."}
50 frames sent
:::

:::step{why="Those of the last 20 units have no ACK yet."}
30 acknowledged
:::

:::answer
$30/50 = $ **60%**. As time goes on it approaches 100%.
:::
::::

:::pyq{id="cse-2003-cs-84" view="row" title="Five packets, then a wait" tests="trick-window-over-cycle" depth="quick"}
:::
:::pyq{id="it-2006-cs-64" view="row" title="Goodput at time i" tests="ex-start-up" depth="quick"}
:::
:::pyq{id="cse-2009-cs-58" view="row" title="The wait after a full window" tests="ex-idle" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-49" view="row" title="The window for one half" tests="trick-share-of-cycle" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q01" view="row" title="Efficiency of a window" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q02" view="row" title="A window for one half" depth="quick"}
:::

## The window that fills the pipe

**Picture it:** a garden hose. Water leaves the far end only when the whole hose is full. You must pour in as much as the hose holds before the first
drop comes out. For a link:

- The sender must still be sending when the first ACK lands.
- So the window must hold all that can be sent in one cycle: the way there, the way back, and the first frame itself.

:::machine{#fig-pipe spec="cn-04-pipe" depth="quick"}
:::

:::note{#rule-full title="Rule: the smallest window for a busy link" depth="quick"}
$$W \ge 1 + 2a = \dfrac{T_t + 2T_p}{T_t}$$

The 1 is the first frame itself. Forgetting it is the usual mistake. In bits: $W \cdot L \ge R \cdot (T_t + 2T_p)$, the bits that fit in the cycle.
:::

In words: $2a$ frames fill the way there and back, and one more is the frame you begin with. A faster or longer link needs a larger window. A larger frame needs a smaller one.

::::example{#ex-sixteen level="medium" title="Fill the link" depth="quick"}
A frame takes 4 ms, one way takes 30 ms. The smallest window for 100%?


:::step{why="$a$."}
$30/4 = 7.5$
:::

:::step{why="Two ways and the frame itself."}
$1 + 15$
:::

:::answer
**16** frames.
:::
::::

**Spot it:** “maximum utilization”, “100%”, “optimal window”.

:::trick{#trick-round-trip title="Is the round trip measured from the first bit?" depth="quick"}
“Round trip delay 80 ms” may already hold $T_t$. Then $W = R \times \text{RTT} \div L$, with no 2 and no $+1$.


- **Works when:** the options show it: one of them is exactly $R \times \text{RTT} \div L$.
- **Fails when:** the **propagation** delay is given. Then double it and add 1.
- **Example:** 64 kbps, 100 ms, 800-bit packets: $W = 8$.
:::

::::example{#ex-frame-units view="row" level="easy" title="Measure in frames" adds="with a the answer needs one line" depth="quick"}
A link has $a = 1.5$. Which window keeps it busy?


:::step{why="There and back."}
$2a = 3$ frames
:::

:::step{why="And the frame itself."}
$1 + 3$
:::

:::answer
**4**.
:::

:::machine{#fig-x-frame-units spec="cn-04-ex-frame-units" depth="quick"}
:::
::::

::::example{#ex-round-up view="row" level="medium" title="A window is a whole number" adds="rounding down leaves a gap" depth="quick"}
Frames of 12,000 bits at 2 Mbps, 10 ms one way. Is a window of 4 enough?


:::step{why="$T_t = 6$ ms, cycle 26 ms."}
$26/6 = 4.33$ frames
:::

:::step{why="Four frames fill 24 ms."}
$24/26 = 92.3\%$
:::

:::answer
No. **5** frames are needed.
:::

:::machine{#fig-x-round-up spec="cn-04-ex-round-up" depth="quick"}
:::
::::

::::example{#ex-double-rate view="row" level="medium" title="The rate is doubled" adds="the window grows with the rate" depth="quick"}
A window of 21 just fills a link. The rate is doubled, the frames stay as they are. Which window now?


:::step{why="From $1 + 2a = 21$."}
$a = 10$
:::

:::step{why="Half the $T_t$, so twice the $a$."}
$a = 20$
:::

:::answer
$1 + 40 = $ **41**, not 42.
:::
::::

::::example{#ex-on-the-way view="row" level="gate" title="On the link, or without an ACK?" adds="the link holds a frames, the window 1 + 2a" depth="quick"}
$T_t = 1$ ms and $T_p = 25$ ms. How many frames are on the link at once, and how many are out without an ACK?


:::step{why="One way holds what is sent in $T_p$."}
$25/1 = 25$ frames
:::

:::step{why="An ACK comes after the frame, the way there and the way back."}
$1 + 50 = 51$
:::

:::answer
**25** on the link, **51** without an ACK. Read which one is asked.
:::
::::

:::pyq{id="cse-2006-cs-44" view="row" title="The optimal window from a round trip" tests="trick-round-trip" depth="quick"}
:::
:::pyq{id="cse-2026-1-cs-35" view="row" title="Smallest window for 100%" tests="rule-full" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q03" view="row" title="The smallest window" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q04" view="row" title="Which change needs the largest window?" depth="quick"}
:::

## Bits for the sequence number

**Picture it:** a cloakroom with 100 tags. Guest 101 gets the tag of guest 1 again. That is fine if guest 1 has gone home, and a disaster if both
coats hang there. Frames have the same trouble:

- The field for the number has a fixed size. $k$ bits give $2^k$ numbers, then it starts again at 0.
- A number may come back only when nobody can mistake the new frame for the old one.

:::machine{#fig-ring spec="cn-04-ring" depth="quick"}
:::

:::note{#rule-numbers title="Rule: how many different numbers?" depth="quick"}
$$k \ge \lceil \log_2 N \rceil$$

- Only “different numbers for the frames of a window”: $N = W$.
- [Go-Back-N](lesson:go-back-n): $N = W + 1$. [Selective Repeat](lesson:selective-repeat): $N = 2W$.
- “No number comes back within $T$ seconds”: $N = $ what is numbered in $T$ seconds.
:::

In words: first count how many frames must be told apart, then find the power of two that holds them. One more bit doubles the numbers.

::::example{#ex-twenty-one level="medium" title="Numbers for a window" depth="quick"}
The window must be $1 + 2a = 20.2$. How many bits give all its frames different numbers?


:::step{why="First the window, rounded up."}
21
:::

:::step{why="Then the power of two."}
$16 < 21 \le 32$
:::

:::answer
**5** bits.
:::
::::

**Spot it:** “minimum number of bits for the sequence number field”.

:::trick{#trick-between title="Between two powers" depth="quick"}
Write the powers of two on both sides of $N$. The upper one gives $k$.


- **Works when:** always, and an exact power needs no more: $N = 32$ gives 5.
- **Fails when:** you took the wrong $N$. For Go-Back-N with $W = 32$ it is 33, so 6 bits.
- **Example:** $N = 100$: $64 < 100 \le 128$, so 7 bits.
:::

:::trick{#trick-count-then-double title="Numbers for a time" depth="quick"}
Units sent in the time, then remember $2^{10} \approx 10^3$, $2^{20} \approx 10^6$, $2^{30} \approx 10^9$.


- **Works when:** the count is well away from a power of two.
- **Fails when:** it is close. $1.05 \times 10^9$ still fits into 30 bits, because $2^{30} = 1.074 \times 10^9$.
- **Example:** $6 \times 10^6$ units: more than $4 \times 2^{20}$, less than $8 \times 2^{20}$, so 23 bits.
:::

::::example{#ex-one-bit view="row" level="easy" title="Stop-and-Wait again" adds="one bit is the smallest field" depth="quick"}
Why does Stop-and-Wait need just one bit?


:::step{why="One frame is out, and the receiver waits for one."}
$1 + 1 = 2$ numbers
:::

:::answer
$2^1 = 2$, so **1** bit.
:::

:::machine{#fig-x-one-bit spec="cn-04-ex-one-bit" depth="quick"}
:::
::::

::::example{#ex-all-used view="row" level="medium" title="A window as large as the ring" adds="different numbers alone are not enough" depth="quick"}
2 bits and a window of 4. All frames have different numbers. The four arrive, and their ACKs are lost. What does the receiver think?


:::step{why="It has 0 to 3 and waits for the next one."}
That is number 0 again.
:::

:::step{why="The sender repeats the old 0."}
The number fits.
:::

:::answer
It takes **old data for new**. The next lessons say how many numbers must stay free.
:::

:::machine{#fig-x-all-used spec="cn-04-ex-all-used" depth="quick"}
:::
::::

::::example{#ex-wrap view="row" level="medium" title="When does the field start again?" adds="from bits to time" depth="quick"}
Every byte has a number of 16 bits. The link runs at 8 Mbps. After which time does a number come back?


:::step{why="Numbers."}
$2^{16} = 65\,536$ bytes
:::

:::step{why="8 Mbps are $10^6$ bytes per second."}
$65\,536 / 10^6$
:::

:::answer
**65.5 ms**.
:::
::::

::::example{#ex-thirty-seconds view="row" level="gate" title="Two demands at once" adds="the larger demand decides" depth="quick"}
Every byte has its own number, at 1 Gbps with a round trip of 40 ms. Numbers must not repeat within 30 s, and the link must stay busy. Bits?


:::step{why="Bytes in 30 s."}
$3.75 \times 10^9$, so 32 bits ($2^{32} = 4.29 \times 10^9$)
:::

:::step{why="Bytes in a round trip."}
$5 \times 10^6$, so 23 bits
:::

:::answer
The larger one: **32**.
:::
::::

:::pyq{id="cse-2007-cs-69" view="row" title="A formula with K, L, t and R" tests="rule-numbers" depth="quick"}
:::
:::pyq{id="cse-2009-cs-57" view="row" title="Numbers for the frames on the link" tests="ex-on-the-way" depth="quick"}
:::
:::pyq{id="cse-2026-2-cs-55" view="row" title="No repeat within 60 seconds" tests="ex-thirty-seconds" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q05" view="row" title="Numbers for 100 seconds" depth="quick"}
:::
:::practice{id="nx-cn-04-02-q06" view="row" title="Bits for one window" depth="quick"}
:::

## Data both ways: piggybacking

**Picture it:** in a chat both sides write. A lone ACK costs a whole frame, with header and check bits, to carry one small number. Meanwhile a data
frame leaves in the same direction, half a moment later.

- So the receiver writes the number into the header of its own next data frame. The ACK rides along for free.
- The price: the ACK arrives later, because the whole data frame must arrive first.

:::machine{#fig-piggy spec="cn-04-piggy" depth="quick"}
:::

:::note{#rule-both-ways title="Rule: the cycle when the ACK rides" depth="quick"}
$$\text{cycle} = 2T_t + 2T_p \qquad\qquad W \ge 2 + 2a$$

The ACK arrives with the last bit of the data frame that carries it, so a second $T_t$ joins the cycle. Any wait for data is added too.
:::

In words: two frames and two ways. On a short link this doubles the cycle. On a long one, with a large $a$, you hardly notice it.

::::example{#ex-both-busy level="medium" title="Both sides send" depth="quick"}
Frames take 2 ms, one way 9 ms. ACKs ride on data frames that start at once. Which window keeps the link busy?


:::step{why="Frame, way, frame with the ACK, way."}
$2 + 9 + 2 + 9 = 22$ ms
:::

:::step{why="In frames."}
$22/2$
:::

:::answer
**11**. With a separate short ACK it would be 10.
:::
::::

**Spot it:** “piggybacked”, or both sides send data.

:::trick{#trick-ack-as-frame title="Treat the ACK as a frame" depth="quick"}
Put $T_{ack} = T_t$ into the formula for the cycle.


- **Works when:** the ACK rides on a data frame of the same size, and that frame starts at once.
- **Fails when:** no data is ready. The ACK waits, or its timer sends it alone.
- **Example:** $T_t = 1$, $T_p = 7$: cycle 16 instead of 15.
:::

::::example{#ex-goes-alone view="row" level="easy" title="Nothing to ride on" adds="a timer sends the ACK alone" depth="quick"}
A frame has arrived after 15 ms. The receiver has data only at 40 ms, and lets an ACK wait at most 10 ms. When is the ACK back over a link of 10 ms?


:::step{why="The timer runs out."}
$15 + 10 = 25$ ms
:::

:::step{why="It crosses alone."}
$25 + 10$
:::

:::answer
At **35 ms**.
:::

:::machine{#fig-x-goes-alone spec="cn-04-ex-goes-alone" depth="quick"}
:::
::::

::::example{#ex-rides-at-once view="row" level="medium" title="Data is ready" adds="the ride costs one frame time" depth="quick"}
Now the receiver has a data frame of 5 ms ready when the frame arrives. When is the ACK back?


:::step{why="It starts at once."}
15 ms
:::

:::step{why="The whole frame must arrive before it can be checked."}
$15 + 5 + 10$
:::

:::answer
At **30 ms**, instead of 25 ms for a lone ACK.
:::

:::machine{#fig-x-rides-at-once spec="cn-04-ex-rides-at-once" depth="quick"}
:::
::::

::::example{#ex-sw-both view="row" level="gate" title="Stop-and-Wait in both directions" adds="each direction uses its own half of the cable" depth="quick"}
Both sides use Stop-and-Wait with piggybacked ACKs on a full-duplex link, $a = 2$. How busy is each direction?


:::step{why="The cycle."}
$2T_t + 2T_p$
:::

:::step{why="Divide by $T_t$."}
$1/(2 + 2a) = 1/6$
:::

:::answer
**16.7%**, compared with 20% for ACKs that take no time.
:::
::::

:::practice{id="nx-cn-04-02-q07" view="row" title="A window for piggybacked ACKs" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Cycle $= T_t + 2T_p$ (+ ACK). $W$ frames go out in it.
- $\eta = \min(1, W/(1 + 2a))$.
- Always busy: $W \ge 1 + 2a$. Round up.
- A given round trip is not doubled.
- Bits: $\lceil \log_2 N \rceil$. $N$ is $W$, $W + 1$ or $2W$: read which one.
- No repeat in $T$ seconds: count what gets a number.
- Piggybacked ACK: a second $T_t$ in the cycle.
:::

Next: [Go-Back-N](lesson:go-back-n).
