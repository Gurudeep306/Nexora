---
id: forwarding-and-routing
subject: cn
chapter: routing
title: Forwarding and routing
order: 1
prerequisites: []
pyq_topics: [cn/routing]
est_minutes: 30
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every path, cost and answer is worked out by _checks/cn/ch09_tricks.py and ch09_practice.py."
  - "Facts checked against Kurose and Ross, Computer Networking, chapters 4 and 5, and Peterson and Davie, Computer Networks: A Systems Approach, chapter 3."
updated: "2026-12-24"
---

You tap a link. A moment later your packet lies in a router in some basement. The router has three cables, a few
microseconds, and has never heard of you. **Which cable?**

You know [how an address is matched](lesson:forwarding) against a table. But somebody must have written that table. This chapter shows who, and
what happens on the day it is wrong.

Scope: **GATE 2027**, needed for distance vector and link state routing.

:::why{#why}
- **The problem:** A page often crosses ten or more routers between the server and you. Each of them must choose one cable for each packet, and all the choices together must lead to you.
- **The obvious way:** The sender writes the whole way on the packet: first this router, then that one.
- **Where it hurts:** The sender would have to know every cable in the world, today. One cable breaks, and all packets with the old way written on them are stuck.
- **The idea:** Write only the destination on the packet. Every router keeps a small list with the next step, and the routers keep these lists right among themselves.
:::

:::terms{#terms}
- **Router:** A machine that joins networks. It takes a packet from one link and puts it on another.
- **Table entry:** One row of the list: for this destination, go to that neighbour.
- **Next hop:** The neighbour named in the entry. One hop is one step from router to router.
- **Protocol:** Rules for a talk between machines: who sends what, and when.
- **TTL:** A counter in each packet. Every router takes 1 away, and at 0 the packet is thrown away.
:::

## A parcel through four offices

You send a parcel to the port. Two ways of telling the offices where it must go:

:::machine{#fig-parcel spec="cn-09-story-parcel" depth="quick"}
:::

- With the way written on the parcel, one fallen bridge stops everything.
- With only the **destination** on it, each office decides for itself, with what it knows today.
- So there are two jobs. **Reading** the list happens for every parcel. **Writing** it happens when something has changed.

## Build it yourself

Each idea fails, and its failure gives the next one.

1. **The sender plans the whole way.** *Fails:* it cannot know what broke a second ago at the other end of the world.
2. **Every router gets a table, typed by a person.** Now a packet needs only its destination. *Fails:* one cable breaks at night, and a hundred tables are wrong until somebody
   wakes up.
3. **The routers talk to each other.** They tell their neighbours what they can reach, and write their tables themselves. When a cable breaks, they talk again.

Step 3 has a name: it is **routing**. Using the finished table for a packet is called **forwarding**.

:::intuition{#picture title="Keep this picture" depth="quick"}
Signposts at crossings. A driver reads one sign at each crossing and turns: forwarding. The road workers who put up the signs and change them when a road is
closed do the routing. The driver never meets them.
:::

:::world{#world}
- **Your laptop:** It has a table too. `route print` on Windows or `ip route` on Linux shows it.
- **The way to a site:** `tracert nexoraguru.in` lists the routers on the way, one line for each hop.
- **The router at home:** Its table is tiny: your own network, and one row for everything else, which goes to the provider.
- **Not like your map app:** The app plans the whole trip first. A packet carries no plan. It is told the next step at every router.
:::

## How this chapter goes

1. [Shortest paths](lesson:shortest-paths): what should a good table say?
2. [Flooding](lesson:flooding): how does news reach everybody while there is no table yet?
3. [Distance vector](lesson:distance-vector): routers believe what their neighbours tell them.
4. [Counting to infinity](lesson:count-to-infinity): what happens when that is an old rumour.
5. [Link state](lesson:link-state): everybody gets the same map and plans alone.
6. [RIP, OSPF and BGP](lesson:routing-protocols): what real networks use.

All of it is one story. Play it once now, and do not worry about the numbers. You will meet each act again, slowly.

:::machine{#fig-routing spec="cn-09-routing" depth="quick"}
:::

## Who does what: routing or forwarding?

**Picture it:** a sorting office at night. At the belt somebody reads a label and pushes the parcel to the left or to the right, a hundred times a minute.

In a quiet room next door somebody hears that a road is closed, and changes the list at the belt. Two people, two speeds.

- **Forwarding** is the belt. It takes one packet, looks up its destination and moves it to one link, in microseconds.
- **Routing** is the quiet room. Routers exchange messages and work out the ways, in seconds or minutes. It writes the tables.

:::machine{#fig-forward spec="cn-09-forward" depth="quick"}
:::

**Rule:** routing is done by all routers together, forwarding by one router alone. Forwarding never asks where the entry came from.

So a wrong entry is followed as faithfully as a right one. And a router that has stopped talking to the others still forwards, with the table it has.

::::example{#ex-who level="easy" title="No routing protocol at all" depth="quick"}
A small office has one router. The owner types its two entries by hand. Does it still route? Does it still forward?

:::step{why="The entries exist. Nobody needs to work them out again."}
No routing protocol runs. These are **static** entries.
:::

:::step{why="Forwarding needs a table, not a protocol."}
Packets are looked up and sent on as always.
:::

:::answer
It forwards. A router works without any routing protocol.
:::
::::

**Spot it:** “which function…”, “is it necessary for a router to…”, “when is the table changed?”.

:::trick{#trick-one-packet title="One packet or all packets?" depth="quick"}
Ask whether the job is done **for this one packet**. If yes, it is forwarding. If the job changes what happens to all later packets, it is routing.

- **Works when:** the question describes one action of a router.
- **Fails when:** the action is neither, such as answering a ping. That is the router as a host.
- **Example:** “lower the TTL and choose the link” is forwarding; “tell the neighbours a new cost” is routing.
:::

::::example{#ex-who-sort view="row" level="easy" title="Sort four jobs" adds="a table entry can be written by hand, by routing, or by the router's own links" depth="quick"}
Routing or forwarding? (i) send a distance vector, (ii) look up 198.51.100.80, (iii) run Dijkstra, (iv) lower the TTL.

:::step{why="These change tables, not packets."}
(i) and (iii) are routing.
:::

:::answer
**Routing: i, iii. Forwarding: ii, iv.** A network on the router's own link needs neither: its entry comes with the link.
:::
::::

::::example{#ex-who-break view="row" level="medium" title="Packets in the gap" adds="between the break and the new table, packets follow the old one" depth="quick"}
B–C breaks (costs A–B 1, B–C 1, A–C 5; split horizon). A packet for C is at A at that moment. Where does it go?

:::step{why="A has heard nothing yet, and its table still says B."}
A sends it to B, where the link is gone.
:::

:::answer
It is lost. After the next vector A sends to C directly, cost **5**. Routing repairs the table, not the packet.
:::

:::machine{#fig-ex-who-break spec="cn-09-ex-who-break" depth="quick"}
:::
::::

::::example{#ex-who-static view="row" level="gate" title="Static entries and a broken link" adds="a static entry does not notice a break" depth="quick"}
A reaches C through B by a static entry. B–C breaks. B has a second static entry: “C through A”. What happens to a packet from A to C?

:::step{why="Nobody told A."}
A sends it to B.
:::

:::step{why="B uses its second entry."}
B sends it back to A.
:::

:::answer
**A loop**, until the TTL is 0. The direct link A–C is never used, although it works.
:::

:::machine{#fig-ex-who-static spec="cn-09-ex-who-static" depth="quick"}
:::
::::

:::practice{id="nx-cn-09-01-q01" view="row" title="Which actions are forwarding?" depth="quick"}
:::
:::practice{id="nx-cn-09-01-q02" view="row" title="What must a router have?" depth="quick"}
:::

## Follow the packet through the tables

Now you know who writes the tables. The next question is what a packet does with them, when there is one table in **every** router.

**Picture it:** you ask for the way in a strange town. The first person says “down to the bakery, then ask again”. At the bakery somebody else sends you on. Nobody tells you the whole way, and you cannot check it.

- A table entry works like this person. It names the **next** router, never the whole way.
- So open one table, make one step, and open the table of the router where you now are.
- If the baker sends you back to the first person, you will walk between them all day.

:::machine{#fig-trace spec="cn-09-trace" depth="quick"}
:::

**Rule:** the way is a chain of lookups. If the packet comes to a router it has already visited, it circles until its TTL is 0.

Why for sure? The table has not changed, so the same question gets the same answer, and the same steps follow again.

::::example{#ex-trace level="medium" title="Read, step, read" depth="quick"}
For destination D: A says C, C says B, B says D. Links cost 1. How many links does a packet from A cross?

:::step{why="Only the table of the router where the packet is matters."}
A → C, then C → B, then B → D.
:::

:::step{why="Count links, not routers."}
Four routers, three links.
:::

:::answer
**3 links.** Whether A had a shorter way does not matter: it follows its table.
:::
::::

**Spot it:** several small tables with “destination” and “next hop”, and the question which way a packet takes.

:::trick{#trick-arrows title="One arrow for each router" depth="quick"}
Draw one arrow from each router to its next hop **for this destination only**. Arrows that run into the destination deliver; a ring of arrows is a loop.

- **Works when:** all tables are given for the same destination.
- **Fails when:** you mix destinations. The arrows for D say nothing about packets for A.
- **Example:** A → B, B → C, C → A is a ring: nothing sent to D arrives from any of the three.
:::

::::example{#ex-trace-line view="row" level="easy" title="Three lookups in a row" adds="every router on the way does its own lookup" depth="quick"}
P – Q – S – T, and every table points to the right. How many lookups does a packet from P to T need?

:::step{why="P, Q and S each choose a link. T is the destination."}
Three routers read their tables.
:::

:::answer
**3 lookups**, one for each link.
:::

:::machine{#fig-ex-trace-line spec="cn-09-ex-trace-line" depth="quick"}
:::
::::

::::example{#ex-trace-loop view="row" level="medium" title="A ring of three" adds="every single entry can look harmless and the three together make a loop" depth="quick"}
For D: A says B, B says C, C says A. The TTL is 6. Where is the packet from A thrown away?

:::step{why="The ring has three links, and 6 = 2 · 3."}
After three links the packet is at A again, after six once more.
:::

:::answer
At **A**, after two rounds. C had a link to D all the time.
:::

:::machine{#fig-ex-trace-loop spec="cn-09-ex-trace-loop" depth="quick"}
:::
::::

::::example{#ex-trace-back view="row" level="gate" title="The way back is another way" adds="the two directions use different entries, so they can use different links" depth="quick"}
To D: A says B, B says D. To A: D says C, C says A. All links work. Which links do a question from A and its answer cross?

:::step{why="The question uses entries for D, the answer entries for A."}
There: A – B – D. Back: D – C – A.
:::

:::answer
**Four different links.** Nothing forces the answer to take the way of the question.
:::
::::

:::practice{id="nx-cn-09-01-q03" view="row" title="From which routers does it arrive?" depth="quick"}
:::
:::practice{id="nx-cn-09-01-q04" view="row" title="How often is B visited?" depth="quick"}
:::
:::practice{id="nx-cn-09-01-q05" view="row" title="Which one entry repairs it?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Routing writes tables; forwarding reads them.
- Forwarding: one packet, one lookup, one link, at every router again.
- An entry names the next hop, not the way.
- Static entries work without a protocol, and do not notice a break.
- A ring of next hops is a loop; the TTL ends it.
:::

Next: [shortest paths](lesson:shortest-paths), the ways a good table should follow.
