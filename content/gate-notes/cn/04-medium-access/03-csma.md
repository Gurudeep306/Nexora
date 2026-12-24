---
id: csma
subject: cn
chapter: medium-access
title: Listen before you talk
order: 3
prerequisites: [aloha]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every start, collision and chance is worked out by _checks/cn/_ch04_03.py, on a cable walked tick by tick."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch04_03.py."
  - "Facts checked against Kleinrock and Tobagi, Packet Switching in Radio Channels (1975), and Tanenbaum and Wetherall, Computer Networks, section 4.2.2."
updated: "2026-12-24"
---

ALOHA hosts talk without listening. **Carrier sense** (CSMA) adds one rule: listen first, and stay silent while somebody else is sending. By the end you can say when that
helps, and read any protocol that is built on it.

**GATE 2027:** medium access control.

## Why listening is not enough

A cable that is silent **here** may be in use **there**. Let B listen earlier or later, and watch what it knows.

:::machine{#fig-front spec="cn-04-front" depth="quick"}
:::

After A has started, B can be wrong for as long as A's first bit is on its way. Then it hears A, and from that moment on the frame is safe.

**Rule:** a start stays unknown for $T_p = \frac{d}{v}$. This is the **vulnerable time** of CSMA. The frame length does not appear in it.

| Protocol | A frame can be hit by a start within |
|---|---|
| Pure ALOHA | $2T$, two frame times |
| Slotted ALOHA | $T$, one frame time |
| CSMA | $T_p$, one propagation delay |

::::example{#ex-front level="easy" title="How long is the danger?" depth="quick"}
Two hosts stand at the ends of a 600 m cable. The signal travels at $2 \times 10^8$ m/s, and frames last 100 µs. For how long can B still start by mistake after A has started?

:::step{why="600 m at 200 m in each microsecond."}
$T_p = \frac{600}{200} = 3$ µs
:::

:::answer
**3 µs.** Check: pure ALOHA has a danger zone of $2 \cdot 100 = 200$ µs, so listening helps a great deal here.
:::
::::

**Spot it:** “carrier sense”, “vulnerable period of CSMA”, “still collide although both listen”.

:::trick{#trick-look-at-a title="Look at a first" depth="quick"}
Compare the propagation delay with the frame: $a = \frac{T_p}{T_t}$. Far below 1, listening helps. Above 1, a frame has left the sender before the far end hears it, so silence says little.

- **Works when:** the hosts stand at the two ends.
- **Fails when:** the two hosts are close. Then use their own distance, not the length of the cable.
- **Example:** a satellite link of 270 ms with 10 ms frames has $a = 27$. Listening is useless.
:::

::::example{#ex-front-near view="row" level="easy" title="A close neighbour" adds="the distance of the two hosts counts, not the cable" depth="quick"}
The cable is 1000 m long, but B is only 200 m from A. B listens 0.6 µs after A has started. Do they collide?

:::step{why="A's first bit needs 200 m to reach B."}
It arrives after $\frac{200}{200} = 1$ µs. At 0.6 µs B hears silence.
:::

:::answer
**Yes.** But B can be fooled for 1 µs only. The far end of the cable can be fooled for 5 µs.
:::

:::machine{#fig-ex-near spec="cn-04-ex-near" depth="quick"}
:::
::::

::::example{#ex-front-after view="row" level="medium" title="A little later" adds="once the first bit has passed, no collision can start" depth="quick"}
On the 600 m cable of the example above, B listens 4.2 µs after A has started. What does it do?

:::step{why="The first bit arrived at 3 µs."}
B hears A and waits.
:::

:::answer
**No collision.** All other hosts are nearer, so they have heard A as well.
:::

:::machine{#fig-ex-after spec="cn-04-ex-after" depth="quick"}
:::
::::

::::example{#ex-front-share view="row" level="gate" title="More speed, more danger" adds="the vulnerable time compared with the frame at two rates" depth="quick"}
Frames of 1000 bits cross a 1 km cable at $2 \times 10^8$ m/s. What part of a frame time is vulnerable at 10 Mbps? And at 1 Gbps?

:::step{why="The danger is 5 µs at every rate. Only the frame gets shorter."}
At 10 Mbps a frame lasts 100 µs. At 1000 Mbps it lasts 1 µs.
:::

:::answer
**5% and 500%.** At 1 Gbps five whole frames are gone before the far end hears the first bit.
:::
::::

:::practice{id="nx-cn-04-03-q01" view="row" title="The vulnerable time of a cable" depth="quick"}
:::
:::practice{id="nx-cn-04-03-q02" view="row" title="What makes listening less useful?" depth="quick"}
:::

## When is the channel free?

B and C want to send while A is sending. Both hear A, and both wait. What do they do when A stops? Choose the rule.

:::machine{#fig-persist spec="cn-04-persist" depth="quick"}
:::

**Rule:** the three ways differ only in what a host does when it hears a busy channel.

| Rule | The channel is busy | The channel falls silent |
|---|---|---|
| 1-persistent | keep listening | send at once |
| Non-persistent | go away, come back after a random time | nobody is waiting for it |
| p-persistent | keep listening | in each slot, send with chance $p$ |

Ethernet is 1-persistent. It wastes no silence, and it repairs the collisions that follow.

::::example{#ex-persist level="medium" title="Three hosts wait" depth="quick"}
Three hosts wait behind the same frame. They are $p$-persistent with $p = 0.25$. What is the chance that the first slot after it carries exactly one frame?

:::step{why="One of the three sends, the other two do not."}
$3 \cdot 0.25 \cdot 0.75^2$
:::

:::answer
**0.422.** With 1-persistent hosts it would be 0: all three send at once.
:::
::::

**Spot it:** “1-persistent”, “non-persistent”, “p-persistent”.

:::trick{#trick-waiting title="Keep n · p below 1" depth="quick"}
After a frame, the hosts that wait start on average $n \cdot p$ frames in the first slot. Above 1, a collision is what you must expect.

- **Works when:** $n$ counts the hosts that wait at that moment, not all hosts of the network.
- **Fails when:** few hosts wait. Then a small $p$ only wastes silent slots.
- **Example:** 10 waiting hosts need $p \le 0.1$.
:::

::::example{#ex-persist-one view="row" level="easy" title="Two impatient hosts" adds="waiting behind one frame brings two hosts together" depth="quick"}
A stands in the middle of the cable and sends. B and C at the two ends are 1-persistent and wait. What happens when A stops?

:::step{why="Both ends are equally far from A, so both hear the last bit at the same moment."}
B and C start together.
:::

:::answer
**A certain collision.** Listening protected A's frame. It did not protect the next ones.
:::

:::machine{#fig-ex-one spec="cn-04-ex-one" depth="quick"}
:::
::::

::::example{#ex-persist-non view="row" level="medium" title="They come back later" adds="random times spread the waiting hosts, and leave gaps" depth="quick"}
The same three hosts are non-persistent. B heard A at 3 µs and comes back after 12 µs. C heard A at 5 µs and comes back after 16 µs. Does anything collide?

:::step{why="At 15 µs the channel is silent, so B sends for 6 µs. C returns at 21 µs."}
B's first bit is at C from 19 µs, so C hears it and goes away again.
:::

:::answer
**No collision.** The price: from 10 to 15 µs the channel was silent at B although two hosts had frames.
:::

:::machine{#fig-ex-non spec="cn-04-ex-non" depth="quick"}
:::
::::

::::example{#ex-persist-p view="row" level="gate" title="Does the next frame get through?" adds="silent slots repeat the question, so only the others count" depth="quick"}
Two hosts wait. Both are $p$-persistent with $p = 0.5$. What is the chance that the next thing on the channel is a good frame and not a collision?

:::step{why="Silent, good and collision in one slot. A silent slot changes nothing, so leave it out."}
Silent $0.25$, good $2 \cdot 0.25 = 0.5$, collision $0.25$.
:::

:::answer
$\frac{0.5}{0.5 + 0.25} =$ **2/3**.
:::
::::

:::trap{#trap-persistent title="1-persistent does not mean safer" depth="quick"}
“It listens all the time” sounds careful. But hosts that wait for the same silence all start in it. Under heavy load, non-persistent CSMA carries more.
:::

:::practice{id="nx-cn-04-03-q03" view="row" title="Four hosts and a coin" depth="quick"}
:::

## Read an unusual protocol

Do not look for its name. Draw P's first bit on its way, and ask what Q has heard at the moment it wants to start. Move Q away until it just escapes.

:::machine{#fig-sense spec="cn-04-sense" depth="quick"}
:::

**Rule:** if Q begins to listen $s$ after P's start and listens for $w$, it hears P in time when $\frac{d}{v} \le s + w$.

::::example{#ex-sense level="medium" title="The farthest safe place" depth="quick"}
A host listens for 4 units of time and then sends, unless it has heard something. Signals travel 25 m in each unit. P starts at 0, and Q begins to listen at 2. How far away may Q be?

:::step{why="Q would start at the end of its listening time."}
$2 + 4 = 6$
:::

:::step{why="P's first bit must be there by then."}
$\frac{d}{25} \le 6$
:::

:::answer
$d \le$ **150 m**. Check: at 150 m the bit arrives at 6, in the last moment of listening.
:::
::::

**Spot it:** a protocol told in words: “senses the medium for 5 units of time, then starts transmitting”.

:::trick{#trick-last-moment title="Only two moments count" depth="quick"}
Write down when P's first bit **arrives** at Q, and when Q would **start**. Compare. Cross out the frame length and all else.

- **Works when:** P is still being heard when Q begins to listen, or later.
- **Fails when:** P's frame is so short that its last bit has passed Q before Q listens. Then Q is free to send.
- **Example:** arrival at 8, start at 5: they collide, whether the frames last 20 units or 2000.
:::

::::example{#ex-sense-far view="row" level="easy" title="A little too far" adds="one step beyond the safe distance" depth="quick"}
Listening takes 5 units and signals travel 10 m in each. P starts at 0, when Q begins to listen. Q is 60 m away. What happens?

:::step{why="Arrival against start."}
P's first bit arrives at 6. Q starts at 5.
:::

:::answer
**A collision.** Q missed the signal by one unit of time.
:::

:::machine{#fig-ex-far spec="cn-04-ex-far" depth="quick"}
:::
::::

::::example{#ex-sense-late view="row" level="medium" title="Q begins later" adds="a later packet at Q makes a longer distance safe" depth="quick"}
Same protocol. Q's packet comes 3 units after P's start, and Q is 70 m away. Is there a collision?

:::step{why="Now Q starts at 3 + 5 = 8."}
P's first bit arrives at 7, while Q is still listening.
:::

:::answer
**No.** Q could be up to 80 m away.
:::

:::machine{#fig-ex-begin spec="cn-04-ex-begin" depth="quick"}
:::
::::

::::example{#ex-sense-never view="row" level="gate" title="Listen longer, then?" adds="no listening time is long enough when Q may begin at any moment" depth="quick"}
P and Q are 80 m apart, and signals travel 10 m in each unit. How long must a host listen so that the two can **never** collide?

:::step{why="Q may have begun to listen before P started. Look only at its last moment."}
Let Q's listening time end 4 units after P's start. The first bit arrives at 8, so Q has heard nothing.
:::

:::answer
**No time is long enough.** A longer wait only moves Q's start. The 8 units after P's start stay dangerous.
:::
::::

:::pyq{id="cse-2018-cs-55" view="row" title="Sense for 5 units, then send" tests="fig-sense,trick-last-moment" depth="quick"}
:::
:::practice{id="nx-cn-04-03-q04" view="row" title="A protocol with a longer ear" depth="quick"}
:::
:::practice{id="nx-cn-04-03-q05" view="row" title="Which change prevents this collision?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Silence here means only that nothing has arrived here yet.
- The vulnerable time of CSMA is $T_p$, not a frame time.
- Listening helps when $a = \frac{T_p}{T_t}$ is small.
- 1-persistent: send at once. Non-persistent: come back later. $p$-persistent: toss a coin in each slot.
- Hosts that wait for the same silence collide after it.
- An unusual protocol: when does the first bit arrive, and when would the other host start?
:::

Next: [listen while you talk](lesson:csma-cd), and stop as soon as something goes wrong.
