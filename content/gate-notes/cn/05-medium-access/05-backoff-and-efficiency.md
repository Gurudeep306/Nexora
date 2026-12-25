---
id: backoff-and-efficiency
subject: cn
chapter: medium-access
title: Try again, and what it costs
order: 5
prerequisites: [csma-cd]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every chance is counted over all pairs of picks, and the average number of slots is simulated, in _checks/cn/_ch05_05.py."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch05_05.py."
  - "Facts checked against IEEE 802.3, clause 4, and Tanenbaum and Wetherall, Computer Networks, sections 4.3.2 and 4.3.3."
updated: "2026-12-24"
---

Two people meet in a doorway. “After you!” “No, after you!” Both step forward, both stop, both step forward again. If they always wait equally long, they will stand there for ever. How do they get out of it, without talking about it?

**GATE 2027:** medium access control, Ethernet.

:::why{#why}
- **The problem:** After a [collision](lesson:csma-cd) both hosts have stopped, and both still have their frame.
- **The obvious way:** Wait until the cable is silent, and send again.
- **Where it hurts:** Both hear the silence at the same moment. Both start, and collide again, and again.
- **The idea:** Each one waits for a **random** time. If that fails too, there are probably many hosts, so choose from a **longer** range the next time.
:::

:::terms{#terms}
- **Slot:** The unit of waiting. It lasts one round trip, $2 T_p$.
- **Window:** The numbers from which a host may choose, for example 0, 1, 2, 3.
- **Backoff:** The waiting itself.
- **Binary exponential backoff:** The window **doubles** after every collision: 2, 4, 8, 16, …
- **Efficiency $\eta$:** The share of the time in which good frames are sent.
:::

## Two people in a doorway

:::machine{#fig-door spec="cn-05-real-door" depth="quick"}
:::

- Equal waiting never helps, however long it is.
- Different waiting helps at once.
- Nobody has to know the other: the die makes the difference.

## How large should the window be?

1. **Always choose from 2 slots.** *Fails:* two hosts meet again in half of the cases. With 50 hosts, a slot with only one sender almost never comes.
2. **Always choose from 1024 slots.** Collisions are seldom. *Fails:* two hosts wait about 340 slots until the first one starts, for nothing.
3. **Begin small, and double after each failure.** With two hosts the wait is short. With many hosts, the window grows until it fits.

No host knows how many others there are. But each collision is a hint, and the doubling listens to it. That is **binary exponential backoff**.

:::intuition{#picture title="Keep this picture" depth="quick"}
Dice with more and more sides. First each throws a coin. The same side? Then a die with 4 sides, then 8. The more often it fails, the more sides, and the less likely it is that both throw the same.
:::

:::world{#world}
- **Apps without a net:** When a server does not answer, many apps try again after 1, 2, 4, 8 seconds. It is the same idea.
- **A server that comes back:** If thousands of clients tried again at the same second, it would fall over at once. So good clients add a random part to the wait.
- **Wi-Fi:** It doubles its window too, when no [ACK](lesson:wireless-csma-ca) comes.
:::

## Who wins the backoff race?

**Picture it:** A and B have collided, and both throw their dice. Who sends first? The one with the smaller number. If both throw the same, they collide once more.

You do not need a formula. Write all pairs of picks into a grid, one row for each number of A, one column for each of B. All pairs are equally likely, so just **count**.

:::machine{#fig-race spec="cn-05-race" depth="quick"}
:::

**Rule:** the window has $2^k$ slots, up to $2^{10} = 1024$. After 16 collisions the frame is given up. One slot lasts $2 \, T_p$, on 10 Mbps Ethernet 51.2 µs.

After the first collision there are 2 slots, after the second 4, after the third 8. Ten doublings are enough for a thousand hosts.

::::example{#ex-race level="medium" title="One collision against three" depth="quick"}
A's frame has had 1 collision, B's frame 3. What is the chance that A goes first?

:::step{why="Two slots for A, eight for B."}
There are $2 \cdot 8 = 16$ pairs.
:::

:::step{why="A picks 0: B may pick 1 to 7. A picks 1: B may pick 2 to 7."}
$7 + 6 = 13$ good pairs
:::

:::answer
$\frac{13}{16} =$ **0.8125**. Check: 2 pairs are equal and 1 is good for B. $13 + 2 + 1 = 16$.
:::
::::

**Spot it:** “binary exponential backoff”, “after the third collision”, “probability that A wins”.

:::trick{#trick-race title="The race without a grid" depth="quick"}
A picks from $m$ slots and B from $n$, with $m \le n$. Then A is first with $1 - \frac{m + 1}{2n}$, and they tie with $\frac{1}{n}$.

- **Works when:** A has the smaller window, or both are equal.
- **Fails when:** A has the larger one. Then find B's chance first, and subtract it and the tie from 1.
- **Example:** 2 against 8 slots: $1 - \frac{3}{16} = \frac{13}{16}$.
:::

::::example{#ex-race-first view="row" level="easy" title="After the very first collision" adds="equal windows give equal chances, and half the time a new collision" depth="quick"}
Two new frames have just collided for the first time. What can happen, and how likely is it?

:::step{why="Both pick 0 or 1: four pairs."}
01 is good for A, 10 is good for B, and 00 and 11 are equal.
:::

:::answer
A first $\frac{1}{4}$, B first $\frac{1}{4}$, **collision again $\frac{1}{2}$**.
:::

:::machine{#fig-ex-race-first spec="cn-05-ex-race-first" depth="quick"}
:::
::::

::::example{#ex-race-wait view="row" level="medium" title="The longest wait" adds="from the number of collisions to a time" depth="quick"}
On 10 Mbps Ethernet a frame has collided for the 5th time. How long does its host wait at most, and on average?

:::step{why="The window has 32 slots, numbered 0 to 31."}
At most 31 slots, on average $\frac{31}{2} = 15.5$.
:::

:::answer
$31 \cdot 51.2 =$ **1587.2 µs** at most, and 793.6 µs on average. The last slot is 31, not 32.
:::
::::

::::example{#ex-race-two view="row" level="gate" title="Two collisions against three" adds="both windows are larger than two" depth="quick"}
A's frame has had 2 collisions and B's frame 3. What is the chance that B goes first?

:::step{why="Four slots for A, eight for B. A is first with 1 − 5/16."}
A first $\frac{11}{16}$, equal $\frac{1}{8} = \frac{2}{16}$
:::

:::answer
The rest is $\frac{3}{16} =$ **0.1875**.
:::

:::machine{#fig-ex-race-two spec="cn-05-ex-race-two" depth="quick"}
:::
::::

:::proof{#proof-race of="A first with 1 − (m + 1) / 2n" depth="deep"}
If A picks slot $k$, then $n - 1 - k$ of B's $n$ slots are later. So the chance is $1 - \frac{1 + k}{n}$. Now take the average over A's picks. They run from 0 to $m - 1$, so their average is $\frac{m - 1}{2}$. This gives $1 - \frac{1}{n} -
\frac{m - 1}{2n} = 1 - \frac{m + 1}{2n}$.

Every pick of A is met by exactly one equal pick of B. So a tie has the chance $\frac{1}{n}$.
:::

:::practice{id="nx-cn-05-05-q01" view="row" title="Two against three collisions" depth="quick"}
:::
:::practice{id="nx-cn-05-05-q02" view="row" title="Four claims about backoff" depth="quick"}
:::

## The winner keeps winning

**Picture it:** A has won and has sent its frame. It has more to send, so it takes a **new** frame. This one has had no collision yet. B still holds its old frame, with the old count.

They collide again. Now A chooses from 0 and 1, and B from 0 to 3. The tired one waits longer, and the fresh one wins again. Is that fair?

:::machine{#fig-capture spec="cn-05-capture" depth="quick"}
:::

**Rule:** if B has lost $k - 1$ races in a row, B picks from $2^k$ slots and A from 2. So A wins again with $1 - \frac{3}{2^{k+1}}$.

The longer B loses, the smaller its chance. After ten lost races it has almost none. This is called the **capture effect**.

::::example{#ex-capture level="medium" title="B has lost twice" depth="quick"}
A and B always have frames to send. A has won the first two races. What is the chance that A also wins the third?

:::step{why="B's frame was in all three collisions, A's newest frame in one."}
B picks from $2^3 = 8$ slots, A from 2.
:::

:::answer
$1 - \frac{3}{16} =$ **0.8125**. The fair chance would have been 0.25.
:::
::::

**Spot it:** “each has a steady queue of frames”, “A wins the first backoff race”, “the second race”.

:::trick{#trick-new-frame title="Who has a new frame?" depth="quick"}
Before each race write one number beside each host: the collisions of the frame it holds **now**, this one included.

- **Works when:** you do it again after each success. The winner's number goes back to 1.
- **Fails when:** the race was a tie. Then nobody has won, and both numbers go up.
- **Example:** A won once: A has 1 and B has 2, so 2 slots against 4.
:::

::::example{#ex-capture-second view="row" level="easy" title="The second race" adds="only the loser's window has grown" depth="quick"}
A has won the first race. What are the chances in the second?

:::step{why="A picks from 2 slots, B from 4."}
A is first in $3 + 2 = 5$ of 8 pairs, and 2 pairs are equal.
:::

:::answer
A $\frac{5}{8}$, again $\frac{1}{4}$, B **$\frac{1}{8}$**.
:::

:::machine{#fig-ex-second spec="cn-05-ex-second" depth="quick"}
:::
::::

::::example{#ex-capture-tie view="row" level="medium" title="A tie in the second race" adds="after a tie both counts go up" depth="quick"}
A has won the first race. In the second race both pick the same slot and collide. What are the windows now?

:::step{why="Nobody has sent, so both keep their frames."}
A's frame has 2 collisions, B's frame 3.
:::

:::answer
**4 slots for A, 8 for B.** A is now first with $\frac{11}{16}$.
:::
::::

::::example{#ex-capture-row view="row" level="gate" title="Three wins in a row" adds="a product of chances over several races" depth="quick"}
A has won the first race. What is the chance that A wins the second and the third as well, each without a tie?

:::step{why="Second race: 2 against 4 slots. Third: 2 against 8."}
$\frac{5}{8} \cdot \frac{13}{16}$
:::

:::answer
$\frac{65}{128} \approx$ **0.508**.
:::

:::machine{#fig-ex-three-wins spec="cn-05-ex-three-wins" depth="quick"}
:::
::::

:::trap{#trap-frame title="Whose collisions?" depth="quick"}
Collisions are counted for a **frame**. Counting them for the host gives both the same window, and 0.375 instead of 0.625.
:::

:::pyq{id="cse-2004-cs-54" view="row" title="A wins the first race" tests="trick-new-frame,ex-capture-second" depth="quick"}
:::
:::practice{id="nx-cn-05-05-q03" view="row" title="B gets its turn at last" depth="quick"}
:::

## Efficiency

**Picture it:** you pay for a 10 Mbps cable. How much of it carries your frames? In between, time goes by with collisions and with waiting for silence.

Look at one cycle. It has three parts:

- the **contention**: some failed tries, until one host is alone,
- the **frame** itself, the only useful part,
- the **last bit**, which still has to leave the cable.

:::machine{#fig-cost spec="cn-05-cost" depth="quick"}
:::

**Rule:** $\eta = \frac{T_t}{T_t + 2e \, T_p + T_p} = \frac{1}{1 + 6.44 \, a}$ with $a = \frac{T_p}{T_t}$.

Here $e$ appears because a [slot succeeds](lesson:aloha) at best with $\frac{1}{e}$, so it takes $e$ slots on average. A small $a$ is good: long frames on a short cable.

::::example{#ex-cost level="medium" title="A 2 km Ethernet" depth="quick"}
2 km of cable at $2 \times 10^8$ m/s, 10 Mbps, frames of 1000 bits. What is the efficiency?

:::step{why="Both times first, in the same unit."}
$T_p = 10$ µs, $T_t = 100$ µs, so $a = 0.1$.
:::

:::answer
$\frac{1}{1 + 0.644} =$ **0.608**. Of 10 Mbps, about 6.1 Mbps are left for frames.
:::
::::

**Spot it:** “efficiency of CSMA/CD”, “channel utilisation”, with a length, a rate and a frame size.

:::trick{#trick-only-a title="Only a matters" depth="quick"}
Twice the rate, twice the cable or half the frame: all three double $a$, and give the same efficiency.

- **Works when:** you compare two networks with the same formula.
- **Fails when:** throughput in Mbps is asked. Then multiply by the rate, which may have changed too.
- **Example:** 10 times the rate with 10 times longer frames: nothing changes.
:::

::::example{#ex-cost-long view="row" level="easy" title="Longer frames" adds="a longer frame pays for the same contention" depth="quick"}
The same network sends frames of 5000 bits. What is the efficiency now?

:::step{why="The frame lasts 500 µs."}
$a = \frac{10}{500} = 0.02$
:::

:::answer
$\frac{1}{1 + 0.129} =$ **0.886**.
:::

:::machine{#fig-ex-long spec="cn-05-ex-long" depth="quick"}
:::
::::

::::example{#ex-cost-least view="row" level="medium" title="The smallest legal frame" adds="the worst case that CSMA/CD allows" depth="quick"}
A network sends only frames of the smallest size that CSMA/CD allows. What is its efficiency?

:::step{why="The smallest frame lasts exactly a round trip."}
$T_t = 2 \, T_p$, so $a = \frac{1}{2}$.
:::

:::answer
$\frac{1}{1 + 3.22} =$ **0.237**, for any rate and any length.
:::

:::machine{#fig-ex-shortest spec="cn-05-ex-shortest" depth="quick"}
:::
::::

::::example{#ex-cost-given view="row" level="gate" title="The question brings its own numbers" adds="build the cycle from the text, not from memory" depth="quick"}
On a cable with $T_p = 5$ µs, 3 contention slots of $2 \, T_p$ are lost before each frame of 65 µs. The last bit then needs $T_p$. What is the efficiency?

:::step{why="Add up one cycle."}
$3 \cdot 10 + 65 + 5 = 100$ µs
:::

:::answer
$\frac{65}{100} =$ **65%**. The number of slots was given, so $e$ plays no part.
:::
::::

:::proof{#proof-slots of="a winner appears after e slots on average" depth="deep"}
Let $q$ be the chance that a slot has exactly one sender, and $s$ the average number of slots up to that one. One slot is always needed. With chance $1 - q$ it fails, and we start again: $s = 1 + (1 - q) \, s$. So $s = \frac{1}{q}$.

With many hosts at their best $p = \frac{1}{N}$, $q = \left(1 - \frac{1}{N}\right)^{N-1}$, which goes to $\frac{1}{e}$. So $s = e = 2.718$.
:::

:::trap{#trap-books title="6.44, 5.44, 3.44 or 5?" depth="quick"}
Books cut the cycle differently: 5.44 leaves out the last $T_p$, 3.44 counts only failed slots, and 5 is a rounded fit. Use the formula in the question. If there is none, use 6.44.
:::

:::practice{id="nx-cn-05-05-q04" view="row" title="From a cable to an efficiency" depth="quick"}
:::
:::practice{id="nx-cn-05-05-q05" view="row" title="How long must the frames be?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- After $k$ collisions of a frame: pick from $0$ to $2^k - 1$. Stop doubling at 1024 slots, give up after 16 collisions.
- With $m \le n$ slots: A first with $1 - \frac{m+1}{2n}$, a tie with $\frac{1}{n}$.
- The winner has a new frame and starts at one collision. The loser's count goes on.
- After one win: $\frac{5}{8}$, $\frac{1}{4}$, $\frac{1}{8}$.
- $\eta = \frac{1}{1 + 6.44 \, a}$. Only $a = T_p / T_t$ matters.
:::

Next: [when you cannot hear the collision](lesson:wireless-csma-ca).
