---
id: selective-repeat
subject: cn
chapter: flow-control
title: Selective Repeat
order: 4
prerequisites: [go-back-n]
pyq_topics: [cn/datalink]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch03_lessons.py, ch03_practice.py and ch03_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch03_pyqs.py."
  - "Selective Repeat and its window rule checked against Tanenbaum and Wetherall, Computer Networks, section 3.4.3, and Kurose and Ross, Computer Networking: A Top-Down Approach, section 3.4.4."
updated: "2026-12-23"
---

Go-Back-N throws good frames away. **Selective Repeat** keeps them. The receiver has a window too: a frame that comes early goes into a
buffer, and only the missing one is sent again. The price is a buffer and more sequence numbers. GATE asks about the numbers.

## Why half the numbers?

**Spot it:** “selective repeat” or “selective reject”, with bits or windows.

Each frame has its own timer and its own ACK. Here the 3rd sending is lost:

:::machine{#fig-sr spec="cn-03-sr" depth="quick"}
:::

Now the danger. All frames arrive, all ACKs are lost, and the sender repeats the old ones. The receiver has moved on:

:::machine{#fig-half spec="cn-03-half" depth="quick"}
:::

:::note{#rule-half title="Rule: both windows in one round of numbers" depth="quick"}
$$W_S + W_R \le 2^k \qquad\qquad W_S = W_R:\ \ W \le 2^{k-1}$$

The old numbers of the sender and the new ones the receiver waits for must not touch. Go-Back-N is the case $W_R = 1$.
:::

::::example{#ex-six-numbers level="medium" title="Room for both" depth="quick"}
Windows of 10 at the sender and 10 at the receiver. How many numbers, and how many bits?


:::step{why="Side by side."}
$10 + 10 = 20$ numbers
:::

:::step{why="Next power of two."}
$32 = 2^5$
:::

:::answer
**20** numbers, **5** bits.
:::
::::

:::trick{#trick-add-windows title="Add the two windows" depth="quick"}
Numbers needed = sender's window + receiver's window. It holds for every protocol.


- **Works when:** the windows are named, equal or not. Stop-and-Wait: $1 + 1$. Go-Back-N: $W + 1$.
- **Fails when:** only “window size” is given for Selective Repeat. Then the receiver has the same one: $2W$.
- **Example:** Sender 6, receiver 3: 9 numbers, 4 bits.
:::

::::example{#ex-three-bits view="row" level="easy" title="Three bits" adds="half of eight" depth="quick"}
Selective Repeat with 3-bit numbers. The largest window?


:::step{why="8 numbers for two equal windows."}
$8/2$
:::

:::answer
**4**. Go-Back-N could use 7.
:::

:::machine{#fig-x-three-bits spec="cn-03-ex-three-bits" depth="quick"}
:::
::::

::::example{#ex-unequal view="row" level="medium" title="Windows of different size" adds="a smaller buffer allows a larger window" depth="quick"}
3 bits, but the receiver has room for only 3 frames. The largest window of the sender?


:::step{why="Both must fit into 8."}
$8 - 3$
:::

:::answer
**5**.
:::

:::machine{#fig-x-unequal spec="cn-03-ex-unequal" depth="quick"}
:::
::::

::::example{#ex-old-for-new view="row" level="gate" title="One frame too many" adds="the failure, frame by frame" depth="quick"}
2 bits and windows of 3. Frames 0, 1, 2 arrive, and their ACKs are lost. What happens?


:::step{why="The receiver now waits for three numbers."}
3, 0, 1
:::

:::step{why="The sender repeats frame 0."}
Number 0 is one of them.
:::

:::answer
The old frame 0 is **stored as the fifth frame**. The CRC is right and nobody notices. A window of 2 is safe.
:::

:::machine{#fig-x-old-for-new spec="cn-03-ex-old-for-new" depth="quick"}
:::
::::

:::pyq{id="it-2004-it-81" view="row" title="Numbers for windows N and M" tests="trick-add-windows" depth="quick"}
:::
:::pyq{id="cse-2005-cs-25" view="row" title="Largest window for n bits" tests="rule-half" depth="quick"}
:::
:::practice{id="nx-cn-03-04-q01" view="row" title="A smaller receiver's window" depth="quick"}
:::
:::practice{id="nx-cn-03-04-q02" view="row" title="Which old frames are taken?" depth="quick"}
:::

## Bits for a given use of the link

**Spot it:** rate, delay, frame size and a utilization, with “selective repeat” and “bits”.

:::machine{#fig-bits spec="cn-03-bits" depth="quick"}
:::

:::note{#rule-sr-bits title="Rule: from the use to the bits" depth="quick"}
$$W = \lceil \eta\,(1 + 2a) \rceil \qquad\qquad k = \lceil \log_2 2W \rceil = 1 + \lceil \log_2 W \rceil$$

Round $W$ up **before** you double it.
:::

::::example{#ex-sixty-percent level="medium" title="Sixty percent" depth="quick"}
$1 + 2a = 10$, and 60% is wanted. Bits for Selective Repeat?


:::step{why="Share of the cycle."}
$W = 6$
:::

:::step{why="Double."}
$12 \le 16 = 2^4$
:::

:::answer
**4** bits.
:::
::::

:::trick{#trick-bits-plus-one title="Bits of the window, plus one" depth="quick"}
Find the bits that count to $W$, then add 1.


- **Works when:** Selective Repeat with equal windows. Doubling a number costs exactly one bit.
- **Fails when:** Go-Back-N. For $W = 41$ it needs 6 bits, not 7.
- **Example:** $W = 12$: 4 bits count to 16, so 5.
:::

::::example{#ex-from-use view="row" level="easy" title="Half of a long link" adds="the wanted share comes first" depth="quick"}
1000-bit frames at 1 Mbps, 20 ms one way, 50% wanted. Bits?


:::step{why="Cycle in frames."}
$1 + 40 = 41$
:::

:::step{why="Half of it, rounded up."}
$20.5$, so 21
:::

:::step{why="Double."}
$42 \le 64$
:::

:::answer
**6** bits.
:::

:::machine{#fig-x-from-use spec="cn-03-ex-from-use" depth="quick"}
:::
::::

::::example{#ex-kilobyte view="row" level="medium" title="One kilobyte" adds="a KB of data has 1024 bytes, a kbps 1000 bits" depth="quick"}
Frames of 1 KB at 256 kbps, 80 ms one way, a busy link. Bits?


:::step{why="Time to send."}
$8192 / 256 = 32$ ms
:::

:::step{why="Window."}
$1 + 160/32 = 6$
:::

:::step{why="Double."}
$12 \le 16$
:::

:::answer
**4** bits.
:::

:::machine{#fig-x-kilobyte spec="cn-03-ex-kilobyte" depth="quick"}
:::
::::

::::example{#ex-back-from-bits view="row" level="gate" title="From the bits back to the use" adds="the field sets a limit on the rate" depth="quick"}
4 bits, Selective Repeat, $a = 12$. The best efficiency? And with Go-Back-N?


:::step{why="Largest windows."}
8 and 15
:::

:::step{why="The cycle."}
$1 + 24 = 25$ frames
:::

:::answer
**32%** and **60%**. Without losses Go-Back-N makes more of a short field.
:::
::::

:::pyq{id="cse-2014-1-cs-28" view="row" title="Bits for 60%" tests="trick-bits-plus-one" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-55" view="row" title="Bits for a busy satellite link" tests="ex-kilobyte" depth="quick"}
:::
:::practice{id="nx-cn-03-04-q03" view="row" title="Bits for 70%" depth="quick"}
:::
:::practice{id="nx-cn-03-04-q04" view="row" title="The use that 4 bits allow" depth="quick"}
:::

## Three protocols on the same losses

**Spot it:** “which protocol”, or a comparison of sendings, buffers or numbers.

The same sending is lost in all three:

:::machine{#fig-three spec="cn-03-three" depth="quick"}
:::

| | Stop-and-Wait | Go-Back-N | Selective Repeat |
|---|---|---|---|
| Sender's window | 1 | at most $2^k - 1$ | at most $2^{k-1}$ |
| Receiver's window, buffer | 1 | 1 | the same as the sender's |
| ACK | for the frame | cumulative | for one frame |
| Sent again after a loss | 1 frame | up to $W$ frames | 1 frame |

:::note{#rule-three title="Rule: efficiency when a share p of the frames is lost" depth="quick"}
$$\dfrac{1-p}{1+2a} \qquad\qquad \dfrac{1-p}{1+2ap} \qquad\qquad 1-p$$

Stop-and-Wait, Go-Back-N, Selective Repeat, with a timer of $2T_p$. Go-Back-N needs $W \ge 1 + 2a$. The $1 - p$ holds for a window so large that
the sender never has to stop for a missing ACK. Then a loss costs one frame time.
:::

::::example{#ex-three-shares level="medium" title="One in ten, three times" depth="quick"}
$a = 4.5$, $p = 0.1$, and windows as large as the rule asks. The three efficiencies?


:::step{why="Above always $0.9$. Below for Stop-and-Wait."}
$1 + 9 = 10$: 9%
:::

:::step{why="Below for Go-Back-N."}
$1 + 0.9 = 1.9$: 47.4%
:::

:::step{why="Selective Repeat."}
90%
:::

:::answer
**9%, 47.4%, 90%**.
:::
::::

:::trick{#trick-same-speed title="No losses, same speed" depth="quick"}
Without losses Go-Back-N and Selective Repeat with the same window are equally fast.


- **Works when:** nothing is lost, and both really have the same $W$.
- **Fails when:** the same **bits** are given. Then the windows differ: $2^k - 1$ and $2^{k-1}$.
- **Example:** $W = 5$, $a = 2$: both 100%.
:::

::::example{#ex-no-loss view="row" level="easy" title="Nothing is lost" adds="only the window counts" depth="quick"}
Six frames, $T_t = 5$ ms, $T_p = 10$ ms, window 4 or 1. When is the last ACK back?


:::step{why="Stop-and-Wait: six cycles."}
$6 \times 25 = 150$ ms
:::

:::step{why="With a window of 4 the ACK at 25 ms lets frame 5 go, the next one frame 6."}
last ACK at $30 + 25 = 55$ ms
:::

:::answer
**150 ms** against **55 ms**, for both protocols with a window.
:::

:::machine{#fig-x-no-loss spec="cn-03-ex-no-loss" depth="quick"}
:::
::::

::::example{#ex-buffer view="row" level="medium" title="How much is stored?" adds="the buffer holds what comes early" depth="quick"}
Selective Repeat, window 4. The very first sending is lost. How many frames does the receiver store before it can hand one up?


:::step{why="Frame 0 is missing, so 1, 2 and 3 come early."}
They wait.
:::

:::step{why="The sender's window is used up."}
No more can come.
:::

:::answer
**3**, one less than the window.
:::

:::machine{#fig-x-buffer spec="cn-03-ex-buffer" depth="quick"}
:::
::::

::::example{#ex-same-loss view="row" level="gate" title="The same loss, counted twice" adds="sendings after one loss" depth="quick"}
A long run with window 7. One frame is lost once. How many more sendings than frames, for each protocol?


:::step{why="Go-Back-N goes back a whole window."}
7
:::

:::step{why="Selective Repeat repeats what is missing."}
1
:::

:::answer
**7** and **1**. Stop-and-Wait also needs only 1, but it is slow all the time.
:::
::::

:::practice{id="nx-cn-03-04-q05" view="row" title="The difference in sendings" depth="quick"}
:::
:::practice{id="nx-cn-03-04-q06" view="row" title="Three efficiencies" depth="quick"}
:::

## The whole story in one animation

One letter on its way over one link: packed, protected, damaged, sent again. Then the link is filled, and one frame of many is lost. Play it
once, then open any act.

:::machine{#fig-scene spec="cn-03-scene" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Early frames are stored. Only the lost frame goes again.
- $W_S + W_R \le 2^k$. Equal windows: $W \le 2^{k-1}$.
- The danger: all ACKs lost, and an old number fits into the new window.
- $W = \lceil \eta(1+2a) \rceil$, then double, then the power of two.
- No losses: same speed as Go-Back-N with the same window.
- With losses: $\frac{1-p}{1+2a}$, $\frac{1-p}{1+2ap}$, $1-p$.
:::

Next: the link is safe now. When several stations share one cable, they must first agree who may speak.
