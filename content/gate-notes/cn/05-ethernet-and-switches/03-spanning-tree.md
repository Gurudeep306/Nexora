---
id: spanning-tree
subject: cn
chapter: ethernet-and-switches
title: A spare link without a loop
order: 3
prerequisites: [hubs-and-switches]
pyq_topics: [cn/layering, cn/datalink]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every tree is built in two independent ways by _checks/cn/_ch05_03.py."
  - "PYQs: src/gate/questions.json (cn/layering, cn/datalink); every key derived again in _checks/cn/_ch05_03.py."
  - "Facts checked against IEEE 802.1D, and Tanenbaum and Wetherall, Computer Networks, section 4.8.3. The network of 2006 is read from the printed paper."
updated: "2026-12-24"
---

Two cables between two switches sound safer than one. In fact, the second cable can stop the whole network within a second. By the end you can say why, and find by hand which ports the
switches close to prevent it.

**GATE support:** bridges and their spanning tree were asked in 2005 and 2006.

## Why a second cable at all?

One cable joins the two floors of a building. One evening the cleaner pulls it out, and the upper floor is cut off. So the next day you lay a second cable, just in case.

But now there is a **circle** in the network. What a circle does, you know from forwarded messages:

:::machine{#fig-forward spec="cn-05-real-forward" depth="quick"}
:::

The friends found the way out themselves: **keep the spare line, but do not use it**. Switches do the same. They only have to answer three questions, without a person in charge:

- Which cables are spare?
- How do all switches agree on that?
- When is a spare cable taken into use?

## Why a loop is a disaster

A switch sends a broadcast to all other ports. It cannot see that it has sent the same frame a moment ago. Follow **one** broadcast in a triangle of switches.

:::machine{#fig-loop spec="cn-05-loop" depth="quick"}
:::

- An IP packet has a **TTL**, a counter that ends its life. An Ethernet frame has **no such counter**.
- So the copies go round until somebody pulls out a cable. This is a **broadcast storm**.
- The tables go wrong as well: A seems to be behind one port, then behind the other.

**Rule:** switches need a network **without circles**: a **tree**. $n$ switches keep $n - 1$ cables.

**Spot it:** “more than one path between two LANs”, “why is the spanning tree used”.

::::example{#ex-loop level="medium" title="Two switches, two cables" depth="quick"}
S1 and S2 are joined by two cables. A on S1 sends one broadcast. How many copies are circling?

:::step{why="S1 sends it into both cables."}
Two copies reach S2, one through each cable.
:::

:::step{why="S2 sends each one on to all other ports."}
Each copy goes back through the **other** cable.
:::

:::answer
**Two**, one in each direction, for ever.
:::
::::

:::trick{#trick-too-many title="Cables minus switches, plus one" depth="quick"}
A tree of $n$ switches has $n - 1$ cables. All others must be closed: $\text{cables} - (n - 1)$.

- **Works when:** every cable joins exactly two switches, and all switches are connected.
- **Fails when:** three or more bridges share one LAN. Then count the ports instead.
- **Example:** 4 switches, 5 cables: $5 - 3 = 2$ are closed.
:::

::::example{#ex-loop-copies view="row" level="easy" title="How often does B hear it?" adds="hosts get the same frame again and again" depth="quick"}
B hangs on S2 of the same network. How many copies has B received after each of the two copies has crossed 4 times?

:::step{why="S2 is reached at crossing 1 and 3."}
Each time two copies arrive, and both go to B as well.
:::

:::answer
**4 copies** of one single frame, and no end.
:::

:::machine{#fig-ex-double spec="cn-05-ex-double" depth="quick"}
:::
::::

::::example{#ex-loop-square view="row" level="medium" title="Four switches in a square" adds="a longer circle does not help" depth="quick"}
Four switches form a square. How many copies are circling now?

:::step{why="At S1 the frame starts in both directions."}
At every other switch there is only one way on.
:::

:::answer
Again **two**. They only need longer for one round.
:::

:::machine{#fig-ex-square spec="cn-05-ex-square" depth="quick"}
:::
::::

::::example{#ex-loop-three view="row" level="gate" title="Three cables" adds="more circles: the copies multiply" depth="quick"}
Now **three** cables join S1 and S2. How many copies are on the cables at the first, second and tenth crossing?

:::step{why="Every copy that arrives goes back through two other cables."}
$3, \; 3 \cdot 2 = 6, \; \dots$
:::

:::answer
$3 \cdot 2^9 =$ **1536** at the tenth. That is why it is called a storm.
:::
::::

:::pyq{id="cse-2005-cs-26" view="row" title="Why a spanning tree?" tests="fig-loop" depth="quick"}
:::
:::practice{id="nx-cn-05-03-q01" view="row" title="How many cables are closed?" depth="quick"}
:::

## Build the tree by hand

How can switches agree when nobody is in charge? As a group that is lost in a forest would:

- They choose **one meeting point**. The easiest rule: the smallest number wins.
- Each finds its **shortest way** there.
- Ways that nobody needs are closed.

Each switch tells its neighbours: “I think the root is 1, and I am 2 steps away.” After a few rounds, all agree.

:::machine{#fig-build spec="cn-05-build" depth="quick"}
:::

**Rule:** ask four questions, in this order.

1. **Root:** which bridge has the smallest number?
2. **Root port:** on every other bridge, which port is nearest to the root?
3. **Designated port:** on every cable or LAN, which bridge is nearest to the root? It serves this LAN.
4. **Blocked:** all the other ports.

If two are equally near, the **smaller bridge number** wins.

**Spot it:** “root bridge”, “root port”, “the bridge with the least serial number”.

::::example{#ex-build level="medium" title="A triangle" depth="quick"}
S1, S2 and S3 are joined in a triangle. Which port is blocked?

:::step{why="S1 is the root. S2 and S3 are one step away."}
Their root ports lead directly to S1.
:::

:::step{why="Both are equally near. The smaller number wins."}
S2 serves the cable S2–S3.
:::

:::answer
The port of **S3 towards S2**.
:::
::::

:::trick{#trick-distances title="Write the distances first" depth="quick"}
Write 0 at the root, 1 at its neighbours, 2 at theirs. Each cable belongs to its end with the smaller pair (distance, number). The other end is a root port, or it is blocked.

- **Works when:** every cable counts as one step.
- **Fails when:** the cables have costs. Then add the costs on the way.
- **Example:** distances 1 at S2 and 1 at S3: the cable belongs to S2.
:::

::::example{#ex-build-ring view="row" level="easy" title="A ring of five" adds="the closed cable is opposite the root" depth="quick"}
S1 to S5 form a ring in this order. Which port is blocked?

:::step{why="Go round in both directions."}
S2 and S5 have distance 1, S3 and S4 distance 2.
:::

:::answer
On the cable S3–S4, S3 has the smaller number. So the port of **S4 towards S3** is blocked.
:::

:::machine{#fig-ex-ring spec="cn-05-ex-ring" depth="quick"}
:::
::::

::::example{#ex-build-diagonal view="row" level="medium" title="A square with a diagonal" adds="two circles, so two blocked ports" depth="quick"}
Cables: S4–S2, S4–S3, S2–S1, S3–S1, S2–S3. Which ports are blocked?

:::step{why="S2 and S3 are next to the root, S4 is two steps away."}
S4 has two ways that are equally long. S2 has the smaller number, so this port is the root port.
:::

:::answer
**S4 towards S3**, and **S3 towards S2**. Check: $5 - 3 = 2$.
:::

:::machine{#fig-ex-diagonal spec="cn-05-ex-diagonal" depth="quick"}
:::
::::

::::example{#ex-build-double view="row" level="gate" title="Two cables to the same neighbour" adds="a tie that only the port number can break" depth="quick"}
S1 and S2 are joined by two cables: S1's port 1 to S2's port 2, and S1's port 2 to S2's port 1. Which port of S2 is blocked, by the standard?

:::step{why="Same root, same distance, same neighbour."}
The last tie-break is the port number of the **neighbour**: S1's port 1 wins.
:::

:::answer
The root port of S2 is 2, so its **port 1** is blocked. If the question says “the own port with the lower index”, it is the other way round.
:::
::::

:::trap{#trap-tie title="Read the tie-break in the question" depth="quick"}
GATE 2006 states its own rule: a bridge prefers its own port with the lower index. The rule in the question always wins over the standard.
:::

:::pyq{id="cse-2006-cs-82" view="row" title="Five bridges, six LANs" tests="fig-build,trap-tie" depth="quick"}
:::
:::practice{id="nx-cn-05-03-q02" view="row" title="Six switches" depth="quick"}
:::
:::practice{id="nx-cn-05-03-q03" view="row" title="A cost for each step" depth="quick"}
:::

## The network of GATE 2006

Try the question above first. Then watch the whole run: each LAN has two PCs, and the numbers at the cables are the ports.

:::machine{#fig-2006 spec="cn-05-ex-2006" depth="quick"}
:::

## Tables after the tree

The tree is ready. Now the switches learn as before. But a machine that is **near** can now be reached only by a detour. Through which port, then?

Think of a river with one bridge left open. To visit the house on the other bank, you first walk away from it.

:::machine{#fig-behind spec="cn-05-behind" depth="quick"}
:::

**Rule:** rub out all blocked ports. Between any two machines there is now exactly **one** way. Follow it.

**Spot it:** “forwarding table on B3”, “after a broadcast ping”.

::::example{#ex-behind level="gate" title="The table of S4" depth="quick"}
S1 to S4 form the square of the last animations: S1–S2, S1–S3, S2–S4, S3–S4. PCs A, B, C, D hang on S1 to S4. S4 reaches S2 through port 1, S3 through port 2, and D through port 3. What is in its table?

:::step{why="S4's port towards S3 is blocked."}
Only ports 1 and 3 are left.
:::

:::answer
A, B **and C** behind port **1**, D behind port 3. C is on the next switch, but its frames go round by S1.
:::
::::

:::trick{#trick-cut-here title="Cut here: who falls off?" depth="quick"}
Cut the tree at one port. All machines that lose the switch are the entries for this port. Do it for every open port.

- **Works when:** the blocked ports are already rubbed out, and all machines have sent something.
- **Fails when:** only some have sent. The table holds only the senders that came past.
- **Example:** cut S4 at port 1: A, B and C fall off.
:::

::::example{#ex-behind-root view="row" level="easy" title="The table of the root" adds="at the root no port is blocked" depth="quick"}
In the triangle S1, S2, S3, A hangs on S1 and B on S3. Where does S1 find B?

:::step{why="S3's port to S2 is blocked."}
The way to B is the direct cable S1–S3.
:::

:::answer
Behind the port **towards S3**, port 3.
:::

:::machine{#fig-ex-root-table spec="cn-05-ex-root-table" depth="quick"}
:::
::::

::::example{#ex-behind-ring view="row" level="medium" title="The table in a ring" adds="everything lies behind one port" depth="quick"}
In the ring of five, one PC hangs on each switch. What does S4 find behind its port towards S5?

:::step{why="Its port towards S3 is blocked."}
Only one way leaves S4.
:::

:::answer
**All four other PCs**, even the one on S3 next door.
:::

:::machine{#fig-ex-ring-table spec="cn-05-ex-ring-table" depth="quick"}
:::
::::

::::example{#ex-behind-detour view="row" level="gate" title="How long is the detour?" adds="the tree does not give shortest paths" depth="quick"}
In the ring of five, the PC on S3 sends to the PC on S4. How many switches does the frame pass, and how many would it be without the blocked port?

:::step{why="The only open way leads over the root."}
S3, S2, S1, S5, S4
:::

:::answer
**5 instead of 2.** Only the ways **to the root** are the shortest.
:::
::::

:::pyq{id="cse-2006-cs-83" view="row" title="The table on B3" tests="trick-cut-here" depth="quick"}
:::
:::practice{id="nx-cn-05-03-q04" view="row" title="Through which port?" depth="quick"}
:::

## A link breaks

Now the spare cable earns its price. The cleaner pulls out a cable again. How does a closed port know that it is needed?

A **blocked port still listens**. The root sends a sign of life every 2 seconds, and it is passed down the tree. When it stops, the port knows that the old way is gone.

:::machine{#fig-breaks spec="cn-05-breaks" depth="quick"}
:::

**Rule:** build the tree again without the broken cable. Same root, same four questions.

**Spot it:** “link failure”, “blocked port becomes active”, “fault tolerance”.

::::example{#ex-break level="medium" title="The cable S1–S2 breaks" depth="quick"}
In the square, S4's port towards S3 was blocked. What are the distances to the root now?

:::step{why="S3 is still next to the root. S4 reaches it through S3."}
S3: 1, S4: 2, S2: 3
:::

:::answer
S4 **opens** its port towards S3. S2 now goes the long way round, by S4 and S3.
:::
::::

:::trick{#trick-was-it-used title="Was the cable in the tree?" depth="quick"}
If the broken cable was closed anyway, nothing changes. If it was in the tree, the tree falls into two parts, and a closed cable between the parts opens.

- **Works when:** the root itself is still alive.
- **Fails when:** the root is dead. Then the next smallest number becomes the root, and all distances change.
- **Example:** the square: S3–S4 breaks, and nobody notices.
:::

::::example{#ex-break-spare view="row" level="easy" title="The spare cable breaks" adds="a closed cable is not missed" depth="quick"}
In the square, the cable S3–S4 breaks. Which tables change?

:::step{why="S4's port towards S3 was blocked."}
No frame has used this cable.
:::

:::answer
**None.** But there is no spare any more: somebody should repair it.
:::

:::machine{#fig-ex-cut-spare spec="cn-05-ex-cut-spare" depth="quick"}
:::
::::

::::example{#ex-break-other view="row" level="medium" title="The other side breaks" adds="the way of a neighbour turns round" depth="quick"}
In the square, the cable S1–S3 breaks. Which port is the new root port of S3?

:::step{why="Only the cable to S4 is left."}
S4 is 2 steps away from the root, so S3 is 3 steps away.
:::

:::answer
The port **towards S4**. S4's port, blocked until now, serves this cable.
:::

:::machine{#fig-ex-cut-other spec="cn-05-ex-cut-other" depth="quick"}
:::
::::

::::example{#ex-break-time view="row" level="gate" title="How long is the network silent?" adds="the waiting times of the standard" depth="quick"}
A blocked port waits 20 s for a sign of life. Then it listens for 15 s and learns for 15 s before it forwards. How long can the break last?

:::step{why="The three times follow each other."}
$20 + 15 + 15$
:::

:::answer
**50 s.** It waits on purpose: opening too early would make a circle. A newer version, RSTP, needs about a second.
:::
::::

:::practice{id="nx-cn-05-03-q05" view="row" title="After the break" depth="quick"}
:::

## The whole picture

- The second cable is there for the bad day. On a good day it must stay closed, because a frame has no counter that ends its life.
- The switches agree by talking only to their neighbours: smallest number, shortest way, one server for each cable.
- What is closed keeps listening, and opens when the way to the root is lost.

:::summary{#summary title="On one screen" depth="quick"}
- A circle of switches lets one broadcast go round for ever.
- $n$ switches keep $n - 1$ cables. The rest is closed.
- Root: smallest number. Root port: nearest to the root.
- Designated port: on each LAN, the bridge nearest to the root. All others are blocked.
- A tie goes to the smaller number, unless the question has its own rule.
- For a table, rub out the blocked ports and follow the only way.
- A link breaks: build the tree again.
:::

Next: [IPv4 addresses](lesson:ip-addresses).
