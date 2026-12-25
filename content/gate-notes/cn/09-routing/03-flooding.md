---
id: flooding
subject: cn
chapter: routing
title: Flooding
order: 3
prerequisites: [shortest-paths]
pyq_topics: [cn/routing]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count is worked out by _checks/cn/ch09_tricks.py and ch09_practice.py."
  - "Facts checked against Tanenbaum and Wetherall, Computer Networks, section 5.2, and Kurose and Ross, Computer Networking, section 4.7 of the older editions."
updated: "2026-12-24"
---

A cable has just been cut. One router sees it, and all the others must hear of it now. But the tables may be the very thing that is wrong. **How do you
reach everybody when you cannot trust any list?**

For [shortest paths](lesson:shortest-paths) you had a map in front of you. A router has to be told first what the network looks like, and this is the way the news travels.

Scope: **GATE 2027**, named in the syllabus.

:::why{#why}
- **The problem:** A router has news for all 50 others. It knows only its own neighbours, and its table may be empty or wrong.
- **The obvious way:** Send 50 packets, one to each router.
- **Where it hurts:** Each of them needs a table entry on the way. That is what does not exist yet, so the news about the ways would need the ways.
- **The idea:** Tell all neighbours, and let each of them do the same. Then the news needs no list, and finds every place that can be reached at all.
:::

:::terms{#terms}
- **Flooding:** Send a packet on every link except the one it came by.
- **Copy:** One crossing of one link. A flood of one packet makes many copies.
- **Sequence number:** A number that the source writes on its news: my first, my second, my third.
- **Hop limit:** The number of links that a copy may still cross. Each router takes 1 away.
- **Circle:** A way that leads back to where it began. In a network without one there is exactly one way between two places.
:::

## The exam has moved

Nobody has a list of the whole class. Still everyone gets the news. Watch how, and watch what goes wrong.

:::machine{#fig-news spec="cn-09-story-news" depth="quick"}
:::

- After two rounds **everybody knows**. No list was needed, and nobody planned anything.
- But three friends know each other in a circle, so the news runs round and round.
- A short memory cures it. “Asha, number 1” is enough to know a copy when you see it.

## Build it yourself

1. **Pass it on to everybody you know.** *Fails:* you also send it back to the one who told you.
2. **To everybody but the one it came from.** *Fails:* in a circle it comes back from the other side, for ever.
3. **Add a brake.** There are two:
   - **A memory.** The packet carries its source and a sequence number. A router drops what it has seen before.
   - **A hop limit.** Each copy may cross only so many links, and then it is dropped. Nobody has to remember anything.

Now the same with routers. Choose the brake and compare the counts:

:::machine{#fig-flood spec="cn-09-flood" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A stone falls into a pond, and a ring of waves runs out in all directions. It needs no address. It reaches every shore, and it reaches each one by the
shortest way first.
:::

:::world{#world}
- **[Link state routing](lesson:link-state):** Every router floods the news about its own links. This is the main use of flooding.
- **A switch:** When it does not know [where a receiver is](lesson:hubs-and-switches), it sends the frame out of all ports but one.
- **Bluetooth mesh:** Lamps in a building pass on a message to all lamps they reach. Each remembers what it has seen, and a hop limit stops the rest.
- **Not for your data:** A film would cross every cable of the network, although one person watches it. Flooding is for short news to everybody.
:::

## How many copies, if everyone sends once?

**Picture it:** you want to know the price of one flood before you allow it in your network. How many times will this packet use a cable? Following each copy with your finger is hopeless in a large network.

- Every router has a memory, so each one sends exactly **once**.
- When it sends, it uses all its links but one: the link the news came by.
- So do not follow the copies. Count them where they **leave** a router.

:::machine{#fig-copies spec="cn-09-copies" depth="quick"}
:::

**Rule:** in a network with $N$ routers and $E$ links, one flood costs $2E - (N-1) = 2E - N + 1$ copies.

Each link has two ends, so sending on all links would make $2E$ copies. Every router except the source spares one: the link
the packet came by.

What it says: more links make a flood dearer, two copies for each. The shape of the network does not count, nor who begins. With the fewest possible links, $E = N - 1$, no copy is wasted.

::::example{#ex-copies level="easy" title="Seven links" depth="quick"}
5 routers, 7 links. One router floods a packet with a sequence number. How many copies cross the links?

:::step{why="Every link end sends once: 2E."}
$2 \cdot 7 = 14$.
:::

:::step{why="The four other routers do not send back."}
$14 - 4$.
:::

:::answer
**10 copies**. Check: a tree needs 4 links and 4 copies; 3 links more add $3 \cdot 2 = 6$.
:::
::::

**Spot it:** sequence numbers, “each router forwards the packet only once”, or a flooded link state packet.

:::trick{#trick-tree-plus title="Tree first, then two per extra link" depth="quick"}
A network without circles needs $N-1$ links and carries $N-1$ copies. Every link more adds **two** copies, one from each end.

- **Works when:** each router sends once and never back on the link of the first copy.
- **Fails when:** routers send on all links, also back. Then every link carries 2: $2E$.
- **Example:** a ring of 6 has one link more than a tree: $5 + 2 = 7$.
:::

::::example{#ex-flood-star view="row" level="easy" title="A star" adds="without circles no copy is wasted" depth="quick"}
M is linked to A, B, C and D. A floods a packet. How many copies?

:::step{why="N = 5 and E = 4: there is no circle."}
$2 \cdot 4 - 5 + 1$.
:::

:::answer
**4**: one per link, and nobody hears the packet twice.
:::

:::machine{#fig-ex-flood-star spec="cn-09-ex-flood-star" depth="quick"}
:::
::::

::::example{#ex-flood-ring view="row" level="medium" title="Where do the copies meet?" adds="one circle costs one extra crossing" depth="quick"}
Six routers in a ring. A floods a packet. How many copies, and which routers hear it twice?

:::step{why="N = 6 and E = 6."}
$12 - 6 + 1 = 7$.
:::

:::step{why="The two halves meet at the router opposite A."}
D gets it from C and from E at the same time.
:::

:::answer
**7.** D hears it twice. It sends one copy on, so the router on that side, E or C, hears it twice too.
:::

:::machine{#fig-ex-flood-ring spec="cn-09-ex-flood-ring" depth="quick"}
:::
::::

::::example{#ex-flood-all view="row" level="gate" title="Everybody floods" adds="link state floods one packet for each router" depth="quick"}
Four routers, each linked to all others. Every router floods one packet of its own. How many copies in all?

:::step{why="Links: 4 · 3 / 2."}
$E = 6$, so one flood costs $12 - 4 + 1 = 9$.
:::

:::step{why="Four floods, one per router."}
$4 \cdot 9$.
:::

:::answer
**36 copies.** In general $N(2E - N + 1)$.
:::

:::machine{#fig-ex-flood-full spec="cn-09-ex-flood-full" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-03-q01" view="row" title="Nine links" depth="quick"}
:::
:::practice{id="nx-cn-09-03-q02" view="row" title="From copies back to links" depth="quick"}
:::

## How far does a hop limit let it go?

A memory needs room in every router. The other brake needs none, and you pay for it in copies.

**Picture it:** a letter says “copy me for all your friends, up to three times removed”. You get the same letter from four people. You do not remember, so you copy it four times. That is how chain letters fill a town.

- A router sends on **every** copy it gets, also the tenth.
- So the copies do not add up, they **multiply** at every hop.
- Too small a limit, and the far routers hear nothing. Too large, and the network drowns.

:::machine{#fig-flood-limit spec="cn-09-flood-limit" depth="quick"}
:::

**Rule:** if every router has $g$ links, hop $k$ sends $g(g-1)^{k-1}$ copies. The hop limit must be at least the number of
links to the farthest router.

The source uses all $g$ links. Each copy becomes $g - 1$: every link but the one it came by.

With $g = 2$, a ring, there are 2 copies in each hop, for ever. With $g = 3$ they double each time, and with $g = 4$ they triple.

::::example{#ex-hops level="medium" title="Three links everywhere" depth="quick"}
Every router has exactly 3 links. A packet starts with hop limit 3. How many copies are sent?

:::step{why="The source uses all its links."}
Hop 1: 3.
:::

:::step{why="Each copy becomes 2: all links but the one it came by."}
Hop 2: 6. Hop 3: 12.
:::

:::answer
$3 + 6 + 12 =$ **21**, however few routers there are. Check with the rule: hop 3 sends $3 \cdot 2^2 = 12$.
:::
::::

**Spot it:** a hop limit or TTL, and no word about sequence numbers.

:::trick{#trick-multiply title="Multiply hop by hop" depth="quick"}
If every router has $g$ links, hop 1 sends $g$ copies and each later hop $g-1$ times as many. Add the hops.

- **Works when:** nobody remembers old packets and all routers have $g$ links.
- **Fails when:** the routers have different numbers of links. Then follow each copy: a router with one link sends nothing on.
- **Example:** $g = 3$, limit 3: $3 + 6 + 12 = 21$.
:::

::::example{#ex-limit-ring view="row" level="easy" title="The smallest hop limit" adds="count links to the farthest router" depth="quick"}
Six routers in a ring, A floods. What is the smallest hop limit that reaches everybody?

:::step{why="Both directions run at once."}
B and F after 1, C and E after 2, D after 3.
:::

:::answer
**3.** A larger limit only wastes copies.
:::
::::

::::example{#ex-limit-waste view="row" level="medium" title="Memory or hop limit?" adds="the same network, both brakes" depth="quick"}
Four routers, each linked to all others. A floods with hop limit 3. How many copies more than with a memory?

:::step{why="Three links everywhere: 3 + 6 + 12."}
Hop limit only: 21.
:::

:::step{why="2 · 6 − 4 + 1."}
With a memory: 9.
:::

:::answer
**12 more**, although one hop would have reached everybody.
:::

:::machine{#fig-ex-limit-waste spec="cn-09-ex-limit-full" depth="quick"}
:::
::::

::::example{#ex-flood-tail view="row" level="gate" title="Different numbers of links" adds="follow each copy, a dead end sends nothing on" depth="quick"}
A–B, A–C, B–C, C–D. A floods with hop limit 3 and nobody remembers. How many copies?

:::step{why="A has two links."}
Hop 1: 2, to B and C.
:::

:::step{why="B sends to C. C sends to B and D."}
Hop 2: 3.
:::

:::step{why="C sends to A and D, B sends to A. D has no other link."}
Hop 3: 3.
:::

:::answer
**8 copies.**
:::

:::machine{#fig-ex-flood-tail spec="cn-09-ex-flood-tail" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-03-q03" view="row" title="What stops a flood?" depth="quick"}
:::
:::practice{id="nx-cn-09-03-q04" view="row" title="Four links everywhere" depth="quick"}
:::
:::practice{id="nx-cn-09-03-q05" view="row" title="The farthest router" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Flooding sends on all links but the one the packet came by. It needs no table.
- It needs a brake: sequence numbers or a hop limit.
- Everyone sends once: $2E - N + 1$ copies.
- Every router floods its own packet: $N(2E - N + 1)$.
- Hop limit only: copies multiply by $g - 1$ in each hop.
- Smallest hop limit: links to the farthest router.
:::

Next: [distance vector routing](lesson:distance-vector), tables from the neighbours' word.
