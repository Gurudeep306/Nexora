---
id: stop-and-wait
subject: cn
chapter: flow-control
title: Stop-and-Wait
order: 1
prerequisites: [delay]
pyq_topics: [cn/datalink]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch04_lessons.py, ch04_practice.py and ch04_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch04_pyqs.py."
  - "The protocol and its efficiency checked against Tanenbaum and Wetherall, Computer Networks, sections 3.3 and 3.4, and Peterson and Davie, Computer Networks: A Systems Approach, section 2.5."
updated: "2026-12-23"
---

Your phone shows a message as “delivered”. How can it know? It never saw the other phone. You can find a damaged frame with a
[CRC](lesson:crc) by now. But finding it does not bring it back, and the sender is far away and has seen nothing.

:::why{#why}
- **The problem:** A photo of 2 MB leaves in about 1,400 frames. Noise on a cable or a radio link destroys one of them now and then. The photo is useless
  if a single one is missing.
- **The obvious way:** Send all 1,400 one after another and hope.
- **Where it hurts:** The receiver throws a damaged frame away, and the sender never hears of it. A slow receiver has a second trouble: frames come faster than
  it can store them, and good ones are lost too.
- **The idea:** Send one frame, stop, and wait until the other side says “I have it”. Silence means: send it again.
:::

:::terms{#terms}
- **Frame:** The piece of data that crosses one link in one go.
- **ACK (acknowledgement):** A very short frame that comes back and says “arrived whole”.
- **Transmission delay $T_t$:** The time to push the whole frame onto the link. For $L$ bits at $R$ bits per second it is $T_t = L/R$.
- **Propagation delay $T_p$:** The time one bit is on the way. For a distance $d$ at speed $v$ it is $T_p = d/v$.
- **Flow control:** The receiver decides how fast the sender may go on.
:::

## A phone call over a bad line

You dictate a phone number to a friend. The line crackles.

:::machine{#fig-call spec="cn-04-story-call" depth="quick"}
:::

- If you read everything at once, a part can get lost and **neither of you notices**.
- If you stop after each part and wait for “OK”, a loss shows itself: the OK does not come.
- The price is time. You stand still while your words travel there and the OK travels back.

## From “just send it” to a protocol

Build it yourself. Each idea fails, and its failure gives the next one.

1. **Just send.** All frames go out one after another. *Fails:* a lost frame is never noticed.
2. **Let the receiver answer.** It sends an ACK for each good frame, and the sender waits for it. *Fails:* if the frame is lost, no ACK ever comes, and the
   sender waits for ever.
3. **Add a timer.** No ACK in time? Send the same frame again. *Fails:* if only the ACK was lost, the receiver now has the same frame twice and hands its data on twice.
4. **Number the frames.** The same number again means a copy: throw it away, but send the ACK again. Now every single loss is repaired.

That is **Stop-and-Wait**. The answers do a second job: a slow receiver holds its ACK back, and the sender cannot flood it. That is the **flow control** in
the title of this chapter.

:::intuition{#picture title="Keep this picture" depth="quick"}
One truck carries goods over a mountain. The next one may leave only when the driver of the first is back with a signed receipt. Nothing gets lost
unseen, and most of the time the loading ramp stands empty.
:::

:::world{#world}
- **Wi-Fi:** A station sends a frame and waits for the ACK of the access point. If none comes, it sends the frame again.
- **DNS:** Your laptop asks one question, starts a timer, and asks again when no answer comes. The answer itself is the ACK.
- **TFTP:** A computer that starts over the network loads its first program in blocks of 512 bytes: a block, an ACK, the next block.
- **Not on long fast links:** There the waiting is a disaster. The rest of this lesson measures it, and [the next one](lesson:sliding-window) repairs it.
:::

## Efficiency and throughput

**Picture it:** you rent a link and pay for every second, whether bits flow or not. So the first question is: **which share of the time is the sender really sending?** That
share is the **efficiency** $\eta$ (also called utilization).

- Useful time: the sender pushes out a frame, $T_t$.
- Lost time: the last bit travels there, and the ACK travels back.

Then everything repeats. So one cycle tells the whole story:

:::machine{#fig-one spec="cn-04-one" depth="quick"}
:::

:::note{#rule-cycle title="Rule: useful time over the whole cycle" depth="quick"}
$$\eta = \dfrac{T_t}{T_t + 2T_p} = \dfrac{1}{1 + 2a}, \quad a = \dfrac{T_p}{T_t} \qquad\qquad \text{throughput} = \dfrac{L}{\text{cycle}} = \eta R$$

The bits cross, then the ACK crosses: **two** $T_p$, not one. If the question gives a time for the ACK or for handling, add it to the cycle.
:::

Read $a$ as “how many frames would fit on the way”. With $a = 0.01$ the link is short and you hardly wait. With $a = 10$ ten frames would
fit, but only one is allowed, so the link is empty almost all the time.

::::example{#ex-with-ack level="medium" title="A cycle with an ACK that takes time" depth="quick"}
Frames of 8000 bits, ACKs of 1000 bits, both at 1 Mbps. One way takes 3 ms. Efficiency and throughput?


:::step{why="Turn both sizes into times."}
frame 8 ms, ACK 1 ms
:::

:::step{why="Add up the cycle. The delay comes twice."}
$8 + 3 + 1 + 3 = 15$ ms
:::

:::step{why="Only the frame is useful."}
$\eta = 8/15$
:::

:::answer
$\eta = $ **53.3%**, and 8000 bits in 15 ms are **533 kbps**.
:::
::::

:::machine{#fig-parts spec="cn-04-parts" depth="quick"}
:::

**Spot it:** “Stop-and-Wait”, a frame size, a rate and a delay. Asked for: efficiency, utilization or throughput.

:::trick{#trick-length-over-cycle title="One frame for each cycle" depth="quick"}
For the throughput skip the efficiency: bits (or bytes) of one frame ÷ time of one cycle.


- **Works when:** the sender has one frame out at a time and nothing is lost.
- **Fails when:** the sender has a window of $W > 1$. Then up to $W$ frames go in each cycle.
- **Example:** 600 bytes, cycle 0.3 s: 2000 bytes per second.
:::

:::trick{#trick-fraction title="Write a as 1/k" depth="quick"}
If $a = 1/k$, then $\eta = k/(k+2)$. No decimals until the end.


- **Works when:** ACK and handling take no time.
- **Fails when:** the ACK takes time too. For $T_t = 8$, $T_p = 1$ and an ACK of 1 ms it is $8/11$, not $8/10$.
- **Example:** $T_t = 8$ ms, $T_p = 1$ ms: $k = 8$, so $\eta = 8/10 = 80\%$.
:::

::::example{#ex-short-link view="row" level="easy" title="A short link" adds="with a = 1/2 half of the time is lost" depth="quick"}
4000 bits, 2 Mbps, 1 ms one way. The ACK takes no time. Efficiency?


:::step{why="Time to send."}
$4000 / 2000 = 2$ ms (2 Mbps are 2000 bits in a millisecond)
:::

:::step{why="Cycle: once the frame, twice the way."}
$2 + 2 \times 1 = 4$ ms
:::

:::answer
$2/4 = $ **50%**.
:::

:::machine{#fig-x-short-link spec="cn-04-ex-short-link" depth="quick"}
:::
::::

::::example{#ex-header view="row" level="medium" title="Header, handling and an ACK" adds="only data bits count as useful" depth="quick"}
A frame has 7680 data bits and 320 header bits, the ACK 1000 bits. The rate is 1 Mbps, one way takes 1 ms, and each side needs 0.5 ms to
handle what it gets. Efficiency for the data?


:::step{why="The whole frame uses the line."}
$8000$ bits, 8 ms
:::

:::step{why="Cycle: frame, way, handling, ACK, way, handling."}
$8 + 1 + 0.5 + 1 + 1 + 0.5 = 12$ ms
:::

:::step{why="Useful is only the data."}
7.68 ms
:::

:::answer
$7.68/12 = $ **64%**.
:::

:::machine{#fig-x-header spec="cn-04-ex-header" depth="quick"}
:::
::::

::::example{#ex-slow-back view="row" level="gate" title="The way back is slower" adds="the ACK has its own rate" depth="quick"}
500-byte frames go out at 40 kbps. The receiver sends 50-byte ACKs at 8 kbps. One way takes 25 ms. How many bytes per second?


:::step{why="Each side uses its own rate."}
frame $4000/40 = 100$ ms, ACK $400/8 = 50$ ms
:::

:::step{why="Cycle."}
$100 + 25 + 50 + 25 = 200$ ms
:::

:::step{why="One frame for each cycle."}
$500 / 0.2$
:::

:::answer
**2500 bytes per second**.
:::
::::

:::pyq{id="cse-2016-1-cs-55" view="row" title="An ACK at a slower rate" tests="trick-length-over-cycle" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-45" view="row" title="Every part of the cycle is given" tests="ex-header" depth="quick"}
:::
:::pyq{id="cse-2025-2-cs-26" view="row" title="Efficiency from size, rate and delay" tests="trick-fraction" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q01" view="row" title="Efficiency with an ACK" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q02" view="row" title="Data bytes per second" depth="quick"}
:::

## Find the frame size or the delay

**Picture it:** now turn the question round. You build the link and may choose the frame. How large must it be, so that the line is not empty half of the time?

- The wait of $2T_p$ is fixed by the distance. It costs the same after a small frame and after a large one.
- So send more in each turn: a longer frame fills more of the cycle. One big truck in place of a small one.
- It cannot grow for ever. A long frame is hit by an error more often, and then all of it goes again.

:::machine{#fig-size spec="cn-04-size" depth="quick"}
:::

:::note{#rule-least-frame title="Rule: the smallest frame for an efficiency" depth="quick"}
$$T_t \ge \dfrac{\eta}{1 - \eta} \cdot 2T_p \qquad\qquad L \ge T_t \cdot R$$

For $\eta = 50\%$ the work must be as long as the wait: $L \ge 2T_p R$. It comes from $T_t \ge \eta\,(T_t + 2T_p)$.
:::

::::example{#ex-three-quarters level="medium" title="Three quarters" depth="quick"}
At 1 Mbps with 5 ms one way, which frame gives 75%?


:::step{why="The wait is one quarter of the cycle, so the work is three times the wait."}
$T_t = 3 \times 10 = 30$ ms
:::

:::step{why="Bits in this time."}
$30 \times 1000$
:::

:::answer
**30,000 bits**, or 3750 bytes.
:::
::::

**Spot it:** an efficiency is given, “at least 50%”, and the frame or the delay is missing.

:::trick{#trick-wait-in-frames title="Count the wait in frames" depth="quick"}
For $\eta = 1/n$ the wait is $n - 1$ frames long: $2T_p = (n-1)\,T_t$.


- **Works when:** ACK and handling take no time.
- **Fails when:** they do. Then the $n-1$ frame times are $2T_p$ plus those parts.
- **Example:** 20% is $1/5$, so $2T_p = 4T_t$. With $T_t = 4$ ms, $T_p = 8$ ms.
:::

::::example{#ex-half view="row" level="easy" title="One half on a slow line" adds="the frame fills one round trip" depth="quick"}
8 kbps, 30 ms one way. The smallest frame for 50%, in bytes?


:::step{why="Work as long as the wait."}
$T_t = 60$ ms
:::

:::step{why="8 kbps are 8 bits in a millisecond."}
$60 \times 8 = 480$ bits
:::

:::answer
**60 bytes**. Look at the options: 480 bits may stand there too.
:::

:::machine{#fig-x-half spec="cn-04-ex-half" depth="quick"}
:::
::::

::::example{#ex-find-delay view="row" level="medium" title="Which delay gives 20%?" adds="the same equation, read for the delay" depth="quick"}
Frames of 8000 bits at 2 Mbps reach exactly 20%. How long is one way?


:::step{why="Time to send."}
$T_t = 4$ ms
:::

:::step{why="20% means that the cycle is five times that."}
$4 + 2T_p = 20$
:::

:::answer
$T_p = $ **8 ms**.
:::

:::machine{#fig-x-find-delay spec="cn-04-ex-find-delay" depth="quick"}
:::
::::

::::example{#ex-eighty view="row" level="gate" title="Eighty percent" adds="a higher target needs a much longer frame" depth="quick"}
100 kbps, 5 ms one way. The smallest frame for 80%, in bytes?


:::step{why="The wait may be one fifth, so the work is four times the wait."}
$T_t = 4 \times 10 = 40$ ms
:::

:::step{why="100 bits in a millisecond."}
$4000$ bits
:::

:::answer
**500 bytes**. For 50% it would be 125.
:::

:::machine{#fig-x-eighty spec="cn-04-ex-eighty" depth="quick"}
:::
::::

::::example{#ex-longest-link view="row" level="gate" title="How long may the link be?" adds="from the efficiency to a distance" depth="quick"}
Frames of 2000 bits at 1 Mbps. The signal runs at $2 \times 10^8$ m/s. For which length is the efficiency still 40%?


:::step{why="Time to send."}
$T_t = 2$ ms
:::

:::step{why="The cycle may be $2/0.4$."}
5 ms
:::

:::step{why="What is left is two ways."}
$T_p = 1.5$ ms
:::

:::answer
$2 \times 10^8 \times 0.0015 = $ **300 km**.
:::
::::

:::pyq{id="it-2005-cs-72" view="row" title="Smallest frame for one half" tests="rule-least-frame" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-53" view="row" title="Smallest frame, in bytes" tests="ex-half" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-8" view="row" title="The delay behind 25%" tests="trick-wait-in-frames" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q03" view="row" title="The smallest frame" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q04" view="row" title="The longest link" depth="quick"}
:::

## What makes it better or worse?

**Picture it:** a company replaces its 1 Mbps line by a 10 Mbps line and pays ten times as much. The files hardly come faster. Why?

- A faster line shortens only the **sending**. The bits still need the same time for the way.
- So the sender is done sooner and then waits just as long as before.
- A longer way makes the wait longer. A longer frame gives it more to do in each turn.

All of this is in one number, $a$: the length of the link, measured in frames.

$$a = \dfrac{T_p}{T_t} = \dfrac{d \cdot R}{v \cdot L}$$

:::machine{#fig-curve spec="cn-04-curve" depth="quick"}
:::

::::example{#ex-faster-and-larger level="medium" title="Faster line, larger frame" depth="quick"}
A link has $a = 0.5$. The rate becomes four times as high and the frame twice as long. Efficiency before and after?


:::step{why="Before."}
$1/(1 + 1) = 50\%$
:::

:::step{why="$R$ stands above, $L$ below."}
$a = 0.5 \times 4 / 2 = 1$
:::

:::answer
After: $1/3 = $ **33.3%**.
:::
::::

**Spot it:** no numbers, or one of them changes: longer, faster, larger.

:::trick{#trick-product title="Compare d × R ÷ L" depth="quick"}
The link with the smaller $d \times R \div L$ is used better. Do not work out any time.


- **Works when:** Stop-and-Wait, and the signal runs equally fast on both links.
- **Fails when:** the throughput is asked. A faster line has a lower efficiency and still a higher throughput.
- **Example:** 100 km at 1 Mbps and 10 km at 10 Mbps are equal.
:::

::::example{#ex-double-frame view="row" level="easy" title="Twice the frame" adds="half the a, but not twice the efficiency" depth="quick"}
A link has $a = 1$. What do frames of twice the size bring?


:::step{why="$L$ stands below, so $a$ halves."}
$a = 0.5$
:::

:::step{why="Put both into the formula."}
$1/3$ and $1/2$
:::

:::answer
From **33.3%** to **50%**.
:::

:::machine{#fig-x-double-frame spec="cn-04-ex-double-frame" depth="quick"}
:::
::::

::::example{#ex-most-harm view="row" level="medium" title="Which change does the most harm?" adds="the factors of a, one by one" depth="quick"}
Start from $a = 1$. Which is worst: twice the distance, half the frame, or a signal that runs half as fast?


:::step{why="Each of them doubles $a$."}
$a = 2$ in all three
:::

:::answer
All the **same**: $1/5 = 20\%$.
:::
::::

::::example{#ex-ten-times view="row" level="gate" title="Ten times the rate" adds="the throughput hardly moves when the wait rules" depth="quick"}
Frames of 1000 bits, 5 ms one way. The rate goes from 1 to 10 Mbps. What happens to efficiency and throughput?


:::step{why="Cycle before and after."}
$1 + 10 = 11$ ms, then $0.1 + 10 = 10.1$ ms
:::

:::step{why="Efficiency."}
$1/11 = 9.1\%$, then $0.1/10.1 = 0.99\%$
:::

:::step{why="Throughput: 1000 bits for each cycle."}
90.9 kbps, then 99.0 kbps
:::

:::answer
The efficiency falls to about a **ninth**, and the throughput grows by only **9%**.
:::

:::machine{#fig-x-ten-times spec="cn-04-ex-ten-times" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-7" view="row" title="Which link is used least?" tests="trick-product" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q05" view="row" title="Three changes at once" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q06" view="row" title="True or false about a" depth="quick"}
:::

## Lost frames and lost ACKs

**Picture it:** you pay online, the page hangs, and you press the button again. Did you pay twice? On a link two things can go wrong, and the sender sees the same in both cases: **no ACK**.

- **The frame is lost.** The receiver knows nothing about it. The sender's **timer** runs out, and it sends the frame again.

:::machine{#fig-lose-frame spec="cn-04-lose-frame" depth="quick"}
:::

- **Only the ACK is lost.** The receiver has the frame, and now gets it a second time. The
**number** on each frame shows that it is a copy:

:::machine{#fig-lose-ack spec="cn-04-lose-ack" depth="quick"}
:::

One frame is out at a time, so the numbers 0 and 1 are enough: **1 bit**. The timer runs at least until an ACK can be back.

:::note{#rule-sendings title="Rule: sendings for each frame" depth="quick"}
$$\text{average} = \dfrac{1}{1 - p} \qquad\qquad \eta = \dfrac{1 - p}{1 + 2a}$$

Of $n$ sendings $n(1-p)$ arrive. So $N$ frames need $N/(1-p)$ sendings, not $N(1+p)$. The efficiency holds if the timer is $2T_p$ long.
:::

::::example{#ex-ninety level="medium" title="Ninety frames" depth="quick"}
Every tenth frame is lost on average, ACKs never. How many sendings do 90 frames need?


:::step{why="The share that arrives."}
$1 - 0.1 = 0.9$
:::

:::step{why="$n \times 0.9$ must be 90."}
$n = 90/0.9$
:::

:::answer
**100**. The usual mistake, $90 \times 1.1 = 99$, forgets that repeats get lost too.
:::
::::

**Spot it:** a loss probability and “average number of transmissions”, or a question on why frames carry a number.

:::trick{#trick-arrivals title="Frames ÷ share that arrives" depth="quick"}
Average sendings = frames ÷ $(1 - p)$.


- **Works when:** every sending is lost with the same chance, whatever happened before, and is repeated until it arrives.
- **Fails when:** the sender gives up after some tries, or sends other frames again too, as Go-Back-N does.
- **Example:** 60 frames, $p = 0.25$: $60/0.75 = 80$.
:::

::::example{#ex-both-lost view="row" level="easy" title="Frames and ACKs get lost" adds="both must get through" depth="quick"}
A frame is lost with probability 0.2 and an ACK with 0.1. How many sendings do 72 frames need on average?


:::step{why="A sending counts only if its frame **and** its ACK arrive."}
$0.8 \times 0.9 = 0.72$
:::

:::step{why="Frames ÷ share."}
$72 / 0.72$
:::

:::answer
**100**.
:::
::::

::::example{#ex-no-number view="row" level="medium" title="Frames without a number" adds="a copy looks like new data" depth="quick"}
Frames carry no number, and the first ACK is lost. What does the receiver hand up?


:::step{why="The timer runs out and the same frame goes again."}
It arrives a second time.
:::

:::step{why="Nothing on it says “copy”."}
The receiver takes it for the next one.
:::

:::answer
The first frame **twice**. The sender never learns of it.
:::

:::machine{#fig-x-no-number spec="cn-04-ex-no-number" depth="quick"}
:::
::::

::::example{#ex-early view="row" level="gate" title="A timer that is too short" adds="why ACKs need a number too" depth="quick"}
ACKs carry no number, and the timer runs out before the ACK is back. Then the second frame is lost. What goes wrong?


:::step{why="The first frame went twice, so two ACKs come."}
The first one releases frame 1.
:::

:::step{why="Frame 1 is lost. Then the second ACK for frame 0 arrives."}
The sender takes it for the ACK of frame 1.
:::

:::answer
Frame 1 is **missing** for ever. An ACK that names its frame prevents it.
:::

:::machine{#fig-x-early spec="cn-04-ex-early" depth="quick"}
:::
::::

::::example{#ex-lossy-link view="row" level="gate" title="Efficiency with losses" adds="the average number of sendings stretches the cycle" depth="quick"}
$T_t = 5$ ms, $T_p = 10$ ms, 2 Mbps, $p = 0.2$ and a timer of $2T_p$. Throughput?


:::step{why="Without losses."}
$\eta = 5/25 = 20\%$
:::

:::step{why="A lost frame costs a full cycle too. Only 80% of the cycles count."}
$0.8 \times 20\% = 16\%$
:::

:::answer
$0.16 \times 2$ Mbps $ = $ **320 kbps**.
:::
::::

:::pyq{id="it-2006-cs-68" view="row" title="Average sendings for 100 packets" tests="trick-arrivals" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q07" view="row" title="Average sendings" depth="quick"}
:::
:::practice{id="nx-cn-04-01-q08" view="row" title="What the number is for" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Cycle $= T_t + 2T_p$, plus ACK and handling when they are given.
- $\eta = 1/(1+2a)$ with $a = T_p/T_t = dR/(vL)$. Throughput $= L/\text{cycle}$.
- One half: work as long as the wait, $L = 2T_pR$.
- Longer or faster link: worse. Longer frame: better.
- Lost frame: timer. Lost ACK: the number shows the copy. One bit is enough.
- Average sendings: $1/(1-p)$.
:::

Next: [The sliding window](lesson:sliding-window).
