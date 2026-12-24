---
id: go-back-n
subject: cn
chapter: flow-control
title: Go-Back-N
order: 3
prerequisites: [sliding-window]
pyq_topics: [cn/datalink]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch03_lessons.py, ch03_practice.py and ch03_tricks.py."
  - "GATE past questions with their official or proved keys, checked by _checks/cn/ch03_pyqs.py."
  - "Go-Back-N checked against Tanenbaum and Wetherall, Computer Networks, section 3.4.2, and Kurose and Ross, Computer Networking: A Top-Down Approach, section 3.4.3."
updated: "2026-12-23"
---

Your film now comes with seven frames on the way at once, thanks to the [sliding window](lesson:sliding-window). Then noise destroys frame 3. Before the sender can know it,
frames 4, 5 and 6 arrive, whole and too early. What should the receiver do with them?

:::why{#why}
- **The problem:** With many frames on the way, a loss leaves a gap. The frames behind the gap are good, but the data must be handed on in order.
- **The obvious way:** Keep the early frames, and fill the gap later.
- **Where it hurts:** The receiver needs memory for a whole window on every link, and a list of what is there and what is missing. That was too much for simple devices.
- **The idea:** Let the receiver stay simple. It takes only the next frame in order and throws all others away. The sender, who still has its copies, goes back to the gap and sends from there again.
:::

:::terms{#terms}
- **In order:** Frame 3 after 2, frame 4 after 3, without a gap.
- **Timer:** A clock the sender starts for a frame. If it runs out before the ACK is there, the frame counts as lost.
- **Cumulative ACK:** One ACK for all frames up to a point. Here ACK 5 says “everything before 5 is here, I wait for 5”.
- **$N$:** In the name Go-Back-N it is the size of the sender's window, our $W$.
:::

## One frame is missing

:::machine{#fig-gap spec="cn-03-story-gap" depth="quick"}
:::

- Handing on early frames puts a hole into the file.
- Throwing them away costs sendings, but needs **no memory** at the receiver.
- The sender needs no new knowledge either. Silence about 3 is enough.

## Build the protocol

1. **Take every frame as it comes.** *Fails:* the order breaks at the first loss.
2. **Take only the next frame, and answer for it.** *Fails:* the sender hears nothing about 4 and 5. Were they lost, or thrown away?
3. **Say in each ACK which frame you wait for.** Now one ACK speaks for all before it. If an ACK is lost, the next one makes up for it. *Fails:* if frame 3 itself is lost, the sender would wait for ever.
4. **A timer for the oldest frame out.** When it runs out, everything from that frame on goes again, because the receiver has kept none of it.

That is **Go-Back-N**. The receiver's window is 1. All the memory and all the work are at the sender.

:::intuition{#picture title="Keep this picture" depth="quick"}
A teacher dictates, and you miss a sentence. You put your pen down until you hear that sentence. The teacher notices, goes back to it, and reads on from there. What was
read in between is read again.
:::

:::world{#world}
- **TCP's ACK number:** It is cumulative as well. It names the next byte the receiver waits for.
- **HDLC:** Its “reject” frame says: send everything again, from this number on.
- **Inside your computer:** On PCI Express, the link to the graphics card, a damaged packet makes the sender play back all packets since the last good one.
- **Not for links with many errors:** Each loss costs a whole window. For those, [Selective Repeat](lesson:selective-repeat) was made.
:::

Now count three things: what a loss costs, how fast the link runs, and how many numbers the frames need.

## What is sent again?

**Picture it:** you are the sender. Frames 3, 4, 5 and 6 are out when the timer of 3 runs out.

- You do not know what became of 4, 5 and 6. But you know the rule of the receiver: without 3 it keeps nothing.
- So all four go again, even those that arrived whole.
- After that you go on with 7 as if nothing had happened.

:::machine{#fig-gbn spec="cn-03-gbn" depth="quick"}
:::

:::note{#rule-go-back title="Rule: one loss costs one window" depth="quick"}
When the timer of the oldest frame runs out, the sender sends that frame **and all it has sent after it** again. On a steady run these are
$W$ frames. A sending counts even if the receiver throws it away.
:::

In words: the price of a loss grows with the window. That is the weak side of Go-Back-N. The large window that fills a long link also makes each loss dear.

::::example{#ex-ten-frames level="medium" title="Ten frames, one loss" depth="quick"}
Ten frames go out with a window of 4. Only the 3rd sending is lost. How many sendings in all?


:::step{why="ACKs for 1 and 2 let the window move on to 3, 4, 5, 6."}
6 sendings so far
:::

:::step{why="The timer of 3 runs out: back to 3."}
3 4 5 6 again
:::

:::step{why="Then 7, 8, 9, 10."}
$6 + 4 + 4$
:::

:::answer
**14**, which is 10 + one window.
:::
::::

**Spot it:** “go-back-n”, some sendings are lost, and the total number of transmissions is asked.

:::trick{#trick-new-row title="Write a new row after each loss" depth="quick"}
Write the sendings in a row and count along. At a lost one, finish the window that starts with it. Begin a new row at the lost frame.


- **Works when:** losses are given by the number of the **sending**: “every 5th one”.
- **Fails when:** the frame itself is always lost. Every row would start with it and there is no end.
- **Example:** Window 2, frames 1 to 4, sending 3 lost: `1 2 3 4`, then `3 4`: 6.
:::

:::trick{#trick-window-per-loss title="Add W for each loss" depth="quick"}
Total = frames + $W \times$ losses.


- **Works when:** after each lost frame at least $W - 1$ others follow, and the repeats are not lost.
- **Fails when:** the loss is near the end. Then only the frames that are left go again.
- **Example:** 20 frames, $W = 5$, 2 losses far apart: 30.
:::

::::example{#ex-cumulative view="row" level="easy" title="An ACK is lost" adds="the next ACK says it too" depth="quick"}
Window 4. All frames arrive, but the 2nd ACK is lost. The timer is long enough. What is sent again?


:::step{why="The 3rd ACK says that everything before frame 3 has arrived."}
That covers the lost one.
:::

:::answer
**Nothing**. Only if the ACKs after it get lost too does the timer run out.
:::

:::machine{#fig-x-cumulative spec="cn-03-ex-cumulative" depth="quick"}
:::
::::

::::example{#ex-near-end view="row" level="medium" title="A loss near the end" adds="only what is left goes again" depth="quick"}
Six frames, window 4. The 5th sending is lost. How many sendings?


:::step{why="Frames 1 to 4 arrive, 5 is lost, 6 is thrown away."}
6 sendings
:::

:::step{why="Back to 5."}
5 and 6 again
:::

:::answer
**8**, not $6 + 4$.
:::

:::machine{#fig-x-near-end spec="cn-03-ex-near-end" depth="quick"}
:::
::::

::::example{#ex-every-fourth view="row" level="gate" title="Every fourth sending is lost" adds="repeats count along and get lost too" depth="quick"}
Six frames, window 3. Every 4th sending is lost. How many sendings?


:::step{why="Row 1."}
1 2 3 **4** 5 6: six sendings, the 4th is lost
:::

:::step{why="Row 2 starts at frame 4."}
4 **5** 6: the 8th sending is lost
:::

:::step{why="Row 3 starts at frame 5."}
5 6: sendings 10 and 11
:::

:::answer
$6 + 3 + 2 = $ **11**.
:::

:::machine{#fig-x-every-fourth spec="cn-03-ex-every-fourth" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-46" view="row" title="Every fifth packet is lost" tests="trick-new-row" depth="quick"}
:::
:::practice{id="nx-cn-03-03-q01" view="row" title="Every fourth sending" depth="quick"}
:::
:::practice{id="nx-cn-03-03-q02" view="row" title="One loss in a long run" depth="quick"}
:::

## Rate with Go-Back-N

**Picture it:** a link over a satellite. The way up and down is very long, so a lot fits on it. A window of 7 is soon used up, and then the sender looks at the clock.

- Without losses, Go-Back-N is any sliding window. The receiver's strict rule never comes into play.
- So compare two times: how long the window lasts, and how long the cycle is.

:::machine{#fig-rate spec="cn-03-rate" depth="quick"}
:::

:::note{#rule-gbn-rate title="Rule: window over cycle, never above the rate" depth="quick"}
$$\text{rate} = \min\left(R,\ \dfrac{W \cdot L}{T_t + 2T_p}\right) \qquad\qquad T_t = \dfrac{2T_p\,\eta}{W - \eta}$$

The second form gives the frame for a wanted $\eta$. Over a satellite one way is up **and** down.
:::

In words: a window's worth of bits in each cycle. If the window lasts longer than the cycle, the link itself sets the rate.

::::example{#ex-satellite level="medium" title="A window over a satellite" depth="quick"}
100 kbps, 1000-bit frames, 250 ms from ground to ground, window 7. Which rate?


:::step{why="Time to send."}
10 ms
:::

:::step{why="Cycle."}
$10 + 500 = 510$ ms
:::

:::step{why="Seven frames in it."}
$7000 / 0.51$
:::

:::answer
**13.7 kbps** of 100.
:::
::::

**Spot it:** a link, often over a satellite, with a window or “go-back-127”.

:::trick{#trick-hops title="Count the ways to the satellite" depth="quick"}
The signal goes up, down, and the ACK up, down: $2T_p$ is **four** heights divided by $v$.


- **Works when:** the height is given and both stations are on the ground.
- **Fails when:** the question gives the propagation delay itself. Then double it only once.
- **Example:** 30,000 km at $3 \times 10^8$ m/s: 100 ms for one height, 400 ms for $2T_p$.
:::

::::example{#ex-full-rate view="row" level="easy" title="Is the window large enough?" adds="first compare W with 1 + 2a" depth="quick"}
2 Mbps, frames of 5 ms, 10 ms one way, window 7. Which rate?


:::step{why="What a full link needs."}
$1 + 2 \times 2 = 5$
:::

:::step{why="The window has more than that."}
$\eta = 1$
:::

:::answer
The full **2 Mbps**.
:::

:::machine{#fig-x-full-rate spec="cn-03-ex-full-rate" depth="quick"}
:::
::::

::::example{#ex-frame-for-half view="row" level="medium" title="Which frame gives one half?" adds="solve for the time to send" depth="quick"}
Window 7, $2T_p = 520$ ms, 10 kbps. Which frame gives 50%?


:::step{why="The formula, turned round."}
$T_t = 520 \times 0.5 / (7 - 0.5) = 40$ ms
:::

:::step{why="Bits."}
$40 \times 10$
:::

:::answer
**400 bits**. Check: $7 \times 40 = 280$ of 560 ms.
:::
::::

::::example{#ex-loss-cost view="row" level="gate" title="What one loss costs in time" adds="a loss costs a whole cycle" depth="quick"}
$a = 2$, the window fills the link, and the timer is $2T_p$. How much time does one lost frame cost?


:::step{why="From its first bit to the end of the timer."}
$T_t + 2T_p$
:::

:::step{why="Then the frame goes again, and that sending counts as good."}
$1 + 2a = 5$ frame times are lost
:::

:::answer
**5** frame times, though only one frame was damaged.
:::

:::machine{#fig-x-loss-cost spec="cn-03-ex-loss-cost" depth="quick"}
:::
::::

:::note{#rule-gbn-loss title="Rule: efficiency with losses, for a full window" depth="quick"}
$$\eta = \dfrac{1 - p}{1 + 2ap}$$

A good frame takes 1 frame time. Before it come on average $p/(1-p)$ losses, each of $1 + 2a$. So $\eta = 1 \div \left(1 + \frac{p\,(1+2a)}{1-p}\right)$.
:::

Try the ends. With $p = 0$ it is 1. With $a = 0$ it is $1 - p$, because then a repeat costs just one frame.

::::example{#ex-one-in-ten view="row" level="gate" title="One frame in ten is lost" adds="few losses cost much on a long link" depth="quick"}
$a = 2$, $W \ge 5$, $p = 0.1$, timer $2T_p$. Efficiency?


:::step{why="Above: what arrives."}
$0.9$
:::

:::step{why="Below."}
$1 + 4 \times 0.1 = 1.4$
:::

:::answer
**64.3%**. For $a = 20$ it would be $0.9/5 = 18\%$.
:::
::::

:::pyq{id="it-2004-it-83" view="row" title="Ten frames over a satellite link" tests="trick-hops" depth="quick"}
:::
:::pyq{id="it-2008-it-64" view="row" title="Packet size for 25%" tests="ex-frame-for-half" depth="quick"}
:::
:::practice{id="nx-cn-03-03-q03" view="row" title="Throughput over a satellite" depth="quick"}
:::
:::practice{id="nx-cn-03-03-q04" view="row" title="Go-Back-N with losses" depth="quick"}
:::

## Design the field

**Picture it:** you design the header and want to waste no bit. With 2 bits you have the numbers 0, 1, 2, 3. So why not let four frames out?

- Four frames arrive whole, and all their ACKs are lost.
- The sender repeats frame 0. The receiver waits for the **next** frame, which also has the number 0.
- It takes the old frame for a new one. The film shows a scene twice, and nobody notices.

:::machine{#fig-largest spec="cn-03-largest" depth="quick"}
:::

:::note{#rule-gbn-window title="Rule: one number stays free" depth="quick"}
$$W \le 2^k - 1 \qquad\qquad k = \lceil \log_2 (W + 1) \rceil$$

The receiver waits for one frame. Its number must not be among the $W$ old ones, so $W + 1 \le 2^k$.
:::

In words: give one number away, and the next new frame can never look like an old one. With 3 bits the window is 7, not 8.

From the link to the field in five lines:

:::machine{#fig-design spec="cn-03-design" depth="quick"}
:::

::::example{#ex-forty-one level="medium" title="The whole way" depth="quick"}
10 Mbps, frames of 10,000 bits, 20 ms one way, a busy link. Bits for Go-Back-N?


:::step{why="Time to send."}
1 ms, so $a = 20$
:::

:::step{why="Window."}
$1 + 40 = 41$
:::

:::step{why="One number more."}
$42 \le 64 = 2^6$
:::

:::answer
**6** bits.
:::
::::

**Spot it:** distance, rate and frame size are given, “full capacity” is wanted, and the bits are asked.

:::trick{#trick-one-more title="Round, add one, take the power" depth="quick"}
Window up to a whole number, then $+1$, then the next power of two. In this order.


- **Works when:** the protocol is Go-Back-N.
- **Fails when:** it is Selective Repeat: there the window is doubled.
- **Example:** $1 + 2a = 30.4$: $W = 31$, 32 numbers, 5 bits.
:::

::::example{#ex-three-safe view="row" level="easy" title="Three of four numbers" adds="one frame less and the danger is gone" depth="quick"}
2 bits, window 3. All ACKs are lost. Can the receiver take an old frame for a new one?


:::step{why="It waits for number 3."}
The old ones are 0, 1 and 2.
:::

:::answer
**No**. With a window of 4 it would wait for 0, and old 0 would fit.
:::

:::machine{#fig-x-three-safe spec="cn-03-ex-three-safe" depth="quick"}
:::
::::

::::example{#ex-from-field view="row" level="medium" title="The field limits the rate" adds="from the bits back to the efficiency" depth="quick"}
3 bits, and a link with $a = 10$. The best efficiency of Go-Back-N?


:::step{why="The largest window."}
$2^3 - 1 = 7$
:::

:::step{why="What a full link needs."}
21
:::

:::answer
$7/21 = $ **33.3%**.
:::
::::

::::example{#ex-sixty-four view="row" level="gate" title="A window of 64" adds="the free number costs a whole bit" depth="quick"}
8000-bit frames at 8 Mbps, 31.5 ms one way, a busy link. Bits for Go-Back-N?


:::step{why="$a = 31.5$."}
$W = 1 + 63 = 64$
:::

:::step{why="6 bits have 64 numbers, but 65 are needed."}
$65 \le 128$
:::

:::answer
**7** bits. $\log_2 64 = 6$ is the trap.
:::

:::machine{#fig-x-sixty-four spec="cn-03-ex-sixty-four" depth="quick"}
:::
::::

:::pyq{id="cse-2015-3-cs-28" view="row" title="Bits for a very long link" tests="trick-one-more" depth="quick"}
:::
:::practice{id="nx-cn-03-03-q05" view="row" title="From the link to the bits" depth="quick"}
:::
:::practice{id="nx-cn-03-03-q06" view="row" title="From the bits to the efficiency" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Receiver: only the next frame. ACKs are cumulative.
- A loss: the lost frame and all after it go again, $W$ sendings.
- Every $n$th sending lost: write rows, repeats count along.
- Rate: $W \cdot L$ over the cycle, never above $R$.
- Satellite: one way is up and down.
- $W \le 2^k - 1$, so $k = \lceil \log_2(W+1) \rceil$.
- With losses and a full window: $\eta = (1-p)/(1+2ap)$.
:::

Next: [Selective Repeat](lesson:selective-repeat).
