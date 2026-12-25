---
id: link-state
subject: cn
chapter: routing
title: Link state routing
order: 6
prerequisites: [distance-vector, flooding]
pyq_topics: [cn/routing]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and count is worked out by _checks/cn/ch09_tricks.py and ch09_practice.py."
  - "Facts checked against RFC 2328 and Kurose and Ross, Computer Networking, sections 5.2 and 5.3."
updated: "2026-12-24"
---

In the last lesson honest routers fooled each other. They passed on **conclusions**: “I reach it at cost 2.” What if everyone told only what it has **seen
with its own eyes**, and did the thinking alone?

You have both tools for it already: [flooding](lesson:flooding) carries news to everybody, and [Dijkstra](lesson:shortest-paths) plans on a map.

Scope: **GATE 2027**, named in the syllabus.

:::why{#why}
- **The problem:** After a break, all routers should know the new ways within a second, and never count up a false number.
- **The obvious way:** Pass on distances, as [distance vector](lesson:distance-vector) does.
- **Where it hurts:** A distance is built on the words of others. When one of them is out of date, all that is built on it is wrong, and nobody can tell which part.
- **The idea:** Pass on only facts: “I have a link to B, cost 2.” Send them unchanged to everybody. Then each router has the same map and works out its own ways.
:::

:::terms{#terms}
- **Link state:** What a router can see itself: is this link up, and what does it cost?
- **Link state packet:** A note with my name, my links and their costs, and a number.
- **Sequence number:** The number on the note. A higher one is newer.
- **Database:** All notes that a router holds. Together they are the map.
:::

## Three notes make a map

A new campus, three crossings, no map. Each friend can measure only the roads at their own feet.

:::machine{#fig-notes spec="cn-09-story-notes" depth="quick"}
:::

- A note says little, but what it says is **seen**, not heard.
- Copied word for word, it cannot go wrong on the way.
- With all notes on the table, everybody has the **same** map, and plans on it without asking anyone.

## Build it yourself

1. **Tell the neighbours your distances.** *Fails:* old numbers come back as an echo.
2. **Tell the neighbours only your own links.** *Fails:* a map needs the links of all routers, not only those next door.
3. **Flood your links to everybody.** *Fails:* a link changes, two notes of the same router are about, and nobody knows which one is right.
4. **Number the notes.** The higher number wins. *Fails:* everybody has the map now, but no table yet.
5. **Run Dijkstra on the map**, with yourself as the start. Now every router has its table.

That is **link state routing**: each router tells everybody about its neighbours.

:::intuition{#picture title="Keep this picture" depth="quick"}
A jigsaw puzzle. Each router owns one piece, its own crossing, and gives a copy of it to everyone. Then all sit alone over the same finished picture, and each one looks for
the way from their own place.
:::

:::world{#world}
- **[OSPF](lesson:routing-protocols):** The usual choice inside a company or a campus. It floods notes and runs Dijkstra in each router.
- **IS-IS:** The same method in another protocol, used in the networks of many large providers.
- **Your map app:** It works on a whole map too. A road is closed, the map changes, and the way is planned anew. It never asks the next village.
- **The price:** Every router stores everything and hears everything. For the whole Internet that is too much.
:::

## From packets to forwarding table

**Picture it:** a router is switched on. It knows nothing: not even who is at the other end of its cables. A minute later it has a full table. What did it do in this minute?

It did four things.

1. Find the neighbours and the cost to each. It says “hello” on every cable and listens for answers.
2. Write them into a **link state packet**, with its own name and a sequence number.
3. Flood it. The others pass it on **unchanged**.
4. When all packets are there, run Dijkstra on the map, with itself as the start.

:::machine{#fig-map spec="cn-09-map" depth="quick"}
:::

**Rule:** $N$ routers write $N$ packets with $2E$ entries in all. Flooding them costs $N(2E - N + 1)$ copies.

Where the numbers come from: each link stands in two packets, one from each end, so $2E$ entries. One flood costs $2E - N + 1$ copies, and there are $N$ floods.

A higher sequence number means newer news. A router keeps the newest packet of each source and drops the rest.

::::example{#ex-packets level="medium" title="Three packets, one map" depth="quick"}
A writes B 2, C 5. B writes A 2, C 1. C writes A 5, B 1. Find the table of A.

:::step{why="Each link appears in two packets."}
Links: A–B 2, A–C 5, B–C 1.
:::

:::step{why="Dijkstra from A."}
B is final at 2. C is $\min(5,\ 2+1)=3$.
:::

:::answer
To B: next hop B, cost 2. To C: next hop **B**, cost 3.
:::
::::

**Spot it:** a list of link state packets, “the database of a router”, or “build the table of A”.

:::trick{#trick-link-twice title="Every link stands there twice" depth="quick"}
Check a list of packets by pairs: if A names B, then B must name A. So the number of links is the number of entries divided by 2.

- **Works when:** all packets are from the same moment.
- **Fails when:** a router has just failed or a link has just changed. Then one packet is old, and only the newer one counts.
- **Example:** 12 entries in all packets: 6 links.
:::

::::example{#ex-database view="row" level="easy" title="The size of the database" adds="packets go by routers, entries by link ends" depth="quick"}
12 routers, 20 links. How many packets does the full database hold, and how many entries in all?

:::step{why="One packet per router; each link is named by both ends."}
12 packets, $2 \cdot 20$ entries.
:::

:::answer
**12** and **40**, and the same at every router.
:::
::::

::::example{#ex-square view="row" level="medium" title="All floods together" adds="the shape is unimportant, only N and E count" depth="quick"}
Four routers and five links. How many copies of link state packets are sent until everybody has the map?

:::step{why="One flood: 2E − N + 1."}
$10 - 4 + 1 = 7$.
:::

:::step{why="Every router floods one packet."}
$4 \cdot 7$.
:::

:::answer
**28 copies.** Check: four routers must each hear 3 packets, so fewer than 12 is impossible.
:::

:::machine{#fig-ex-square spec="cn-09-ex-square" depth="quick"}
:::
::::

::::example{#ex-old-map view="row" level="gate" title="A loop in link state?" adds="while maps differ, a short loop is possible" depth="quick"}
A–B 1, B–C 1, A–C 5. B–C breaks. B has already computed its new table, but its packet has not reached A. Where does a packet from A to C go?

:::step{why="A still has the old map."}
A sends it to B.
:::

:::step{why="B's best way is now B – A – C."}
B sends it back to A.
:::

:::answer
It circles, but only until B's link state packet arrives at A. The loop does not **persist**, and nothing is counted up.
:::

:::machine{#fig-ex-old-map spec="cn-09-ex-old-map" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-06-q01" view="row" title="Read the map from packets" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q02" view="row" title="One link fails: how many copies?" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q03" view="row" title="What is in the packet?" depth="quick"}
:::

## Link state or distance vector?

Two methods, and both find the shortest ways. So which one do you take?

**Picture it:** two ways to learn about a town. You ask the people next door, who asked the people next to them. It is quick to ask, and sometimes it is gossip.

Or you collect a piece of the map from everybody. That is much paper, and you can rely on it.

| | Distance vector | Link state |
|---|---|---|
| It tells | its costs to **everybody** | its links to **neighbours** |
| It tells it to | its neighbours | everybody, by flooding |
| It computes with | Bellman-Ford equation | Dijkstra, at **every** router |
| A router knows | costs and next hops | the whole map |
| After a break | can count to infinity | floods once, computes once |
| Messages | fewer in a large network | more: every packet goes everywhere |

:::machine{#fig-race spec="cn-09-race" depth="quick"}
:::

**Rule:** link state costs more messages, memory and computing. It pays with fast news and no lasting loops.

In a small, quiet network you hardly notice the difference. The larger the network and the more often cables break, the more the second method is worth its price.

::::example{#ex-compare level="medium" title="True or false?" depth="quick"}
(i) A link state router tells its neighbours its cost to every destination. (ii) A distance vector router cannot draw the network. (iii) One chosen router runs Dijkstra for all.

:::step{why="Costs to everybody are a distance vector."}
(i) is false.
:::

:::step{why="It hears numbers, never links."}
(ii) is true.
:::

:::step{why="Every router runs it on its own copy of the map."}
(iii) is false.
:::

:::answer
Only **(ii)**.
:::
::::

**Spot it:** statements about both methods, or “which algorithm belongs to…”.

:::trick{#trick-what-to-whom title="Everybody and neighbours, swapped" depth="quick"}
Distance vector: about **everybody**, to the **neighbours**. Link state: about the **neighbours**, to **everybody**. Most statements fall by this one line.

- **Works when:** the statement says what is sent, or to whom.
- **Fails when:** BGP is meant. It tells neighbours whole paths: a third family, path vector.
- **Example:** “each router floods its distance to all networks” mixes the two: false.
:::

::::example{#ex-who-says view="row" level="easy" title="Whose message is it?" adds="tell the family from one message" depth="quick"}
Message 1 from R: “A 4, B 7, C 2, D 9, E 3”, sent to its two neighbours. Message 2 from R: “A 4, C 2”, sent to everybody. Which family is each from?

:::step{why="R has two neighbours, A and C. Message 1 names more."}
Message 1 is about everybody, message 2 about neighbours.
:::

:::answer
1: **distance vector**. 2: **link state**.
:::
::::

::::example{#ex-race-detour view="row" level="medium" title="News round a ring" adds="either end's packet is enough to know that a link is gone" depth="quick"}
Five routers in a ring, unit costs. A–E breaks, and both ends flood a new packet. After how many hops does every router know?

:::step{why="A link counts only while both ends name it. So one of the two packets is enough."}
B hears A and D hears E after 1 hop.
:::

:::step{why="C is two links from both ends."}
2 hops.
:::

:::answer
**2 hops.** Here distance vector is as fast, because its remembered numbers are true. It counts only when they are not.
:::

:::machine{#fig-ex-race-detour spec="cn-09-ex-race-detour" depth="quick"}
:::
::::

::::example{#ex-count-both view="row" level="gate" title="Count the messages of both" adds="a round costs one vector per link end" depth="quick"}
5 routers, 6 links. Distance vector needs 3 rounds until all tables are final. Compare its messages in these rounds with the copies of link state.

:::step{why="In a round each router sends to each neighbour: 2E."}
$3 \cdot 12 = 36$.
:::

:::step{why="N(2E − N + 1)."}
$5 \cdot 8 = 40$.
:::

:::answer
**36 against 40.** The gap grows with $N$, as rounds grow more slowly than floods.
:::

:::machine{#fig-ex-dv-messages spec="cn-09-ex-dv-messages" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-7" view="row" title="Match method and algorithm" tests="trick-what-to-whom" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-23" view="row" title="500 routers, 4000 links" tests="fig-race,ex-old-map" depth="quick"}
:::
:::pyq{id="it-2008-it-67" view="row" title="Four statements on DV and LS" tests="trick-what-to-whom,ex-count-both" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q04" view="row" title="Which statements are true?" depth="quick"}
:::
:::practice{id="nx-cn-09-06-q05" view="row" title="Messages of both methods" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A link state packet: my name, my links and costs, a sequence number.
- It is flooded unchanged; everybody gets the same map.
- Every router runs Dijkstra with itself as the start.
- Copies: $N(2E - N + 1)$. Database: $N$ packets, $2E$ entries.
- DV: about everybody, to neighbours. LS: about neighbours, to everybody.
- No count to infinity; only short loops while maps differ.
:::

Next: [RIP, OSPF and BGP](lesson:routing-protocols), the two methods and a third one in real networks.
