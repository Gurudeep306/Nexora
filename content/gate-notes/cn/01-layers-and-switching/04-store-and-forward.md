---
id: store-and-forward
subject: cn
chapter: layers-and-switching
title: Many packets over many links
order: 4
prerequisites: [delay]
pyq_topics: [cn/layering, cn/datalink]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every formula agrees with a simulator of store-and-forward routers on 1,500 random networks (_checks/cn/layers_switching_plan.py); the numbers are worked out by ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cn/layering, cn/datalink); every key derived again in _checks/cn/ch01_pyqs.py."
  - "Facts checked against Kurose and Ross, Computer Networking, sections 1.3 and 1.4."
updated: "2026-12-24"
---

No large file ever crosses the Internet in one piece. A film leaves its server as hundreds of thousands of small packets, and each has to be labelled and counted. Why take
that trouble?

You can give the [delay](lesson:delay) of one packet on one link. Now there are many packets and many links. At the end you give the time for any file over any
chain of links in one line, and say where each term comes from.

Scope: **GATE 2027** (packet switching, performance metrics).

:::why{#why}
- **The problem:** An album of 10 MB must cross three links of 10 Mbps, with a router between each two.
- **The obvious way:** Send it as one piece. Each router takes it, checks it, and passes it on.
- **Where it hurts:** One link needs 8 seconds for it. So three links need 24, and at any moment two of them stand idle. One wrong bit, and all of it goes again.
- **The idea:** Cut it into 10,000 packets. While the first is on the third link, others are on the second and the first. Now it takes about 8 seconds in all.
:::

:::terms{#terms}
- **Store and forward:** A router takes in the whole packet before it sends the first bit on.
- **Hop:** One link on the way. With $h$ links there are $h - 1$ routers.
- **Pipeline:** Several stations work at once, each on another piece.
- **Bottleneck:** The slowest link of a way.
- **Header $H$:** The bytes each packet carries in addition to its data.
- **$N$:** The number of packets.
:::

## One piece or four?

The same file, the same three links, twice:

:::machine{#fig-pieces spec="cn-01-story-pieces" depth="quick"}
:::

- In one piece only **one** link works at a time.
- In small pieces **all** links work at the same time, each on another piece. No link became faster.

## Cut it yourself

How far should you cut? Each choice has a weak side.

1. **Do not cut.** *Fails:* the whole file waits at every router.
2. **Cut in two.** Better: while the second half enters, the first moves on. *Fails:* half a file still waits at every router.
3. **Cut very small**, one byte each. *Fails:* every piece needs its own label of 40 bytes or more. Now the links carry labels.
4. **Something in between.** There is a best size, and this lesson finds it.

:::intuition{#picture title="Keep this picture" depth="quick"}
Three people wash, dry and put away the plates. Nobody waits until all plates are washed. After the first plate has gone through all hands, each moment one more is done.
:::

:::world{#world}
- **Your own packets:** Most of the full packets of a download are about 1500 bytes long. Ethernet carries no more in one frame.
- **`tracert example.com`:** It lists the routers of a way. Each of them stores and forwards.
- **Wi-Fi at home:** The line brings 300 Mbps and the Wi-Fi in the far room 40. Your download gets 40: the slowest link rules.
- **Not everywhere:** Some fast switches begin to send before the frame is complete (cut-through). A question means store and forward unless it says so.
:::

## A router needs the whole packet first

Why does a router not pass on each bit as it comes? It checks a packet first, and damage shows only when the last bit is there. So it must have the last bit
before it sends the first one: **store and forward**.

Watch three packets do this in the course's network.

:::machine{#fig-three spec="cn-01-three" depth="quick"}
:::

## N packets, equal links

**Picture it:** think of the plates again. The first plate needs all three people, one after the other. After that a plate is finished each time the washer has washed one more.

- The first packet pays a transmission on **every** link.
- The others are close behind it: while P1 is on link 2, P2 is on link 1. So each of them adds only one more.

:::machine{#fig-stairs spec="cn-01-stairs" depth="quick"}
:::

**Rule:** $T = (N + h - 1)\,T_t + h\,T_p + (h - 1)\,T_{proc}$ with h links and N equal packets.

In words: h transmissions for the first packet, and one more for each of the N − 1 behind it. With N = 1 it is one packet that pays every link. With one link it is simply N transmissions.

::::example{#ex-stairs level="medium" title="Four packets, two routers" depth="quick"}
4 packets of 1000 bits, 3 links of 1 Mbps, 2 ms of wire on each.

:::step{why="The first packet is sent three times, the other three follow one by one."}
(4 + 3 − 1) × 1 ms = 6 ms.
:::

:::step{why="The wires shift the whole stream once."}
3 × 2 ms = 6 ms.
:::

:::answer
**12 ms.**
:::
::::

:::trap{#trap-wire-once title="Not N times the wire"}
All packets travel at the same time, one behind the other. Propagation is paid once per **link**, not once per packet.
:::

**Spot it:** a file or many packets, “via two routers”, the same rate on every link.

:::trick{#trick-file-plus-hops title="The file once, plus one packet per extra link" depth="quick"}
Send the whole file over one link in your head, then add one packet for each further link: $N T_t + (h - 1) T_t$.

- **Works when:** all links have the same rate and the packets are equal.
- **Fails when:** there are headers and you use the bare file. Both terms need packets **with** headers.
- **Example:** file 8 s, packet 8 ms, 2 links: 8.008 s.
:::

::::example{#ex-stairs-one view="row" level="easy" title="One packet, three links" adds="a single packet pays for every link in full" depth="quick"}
One packet of 2000 bits crosses 3 links of 1 Mbps. Wires cost nothing. When is it there?

:::step{why="It is sent anew on each link."}
3 × 2 ms.
:::

:::answer
**6 ms.**
:::

:::machine{#fig-ex-stairs-one spec="cn-01-ex-one" depth="quick"}
:::
::::

::::example{#ex-stairs-proc view="row" level="medium" title="Routers that think" adds="processing shifts the stream once per router" depth="quick"}
3 packets of 1000 bits, 3 links of 1 Mbps with 1 ms of wire. Each router needs 0.5 ms before it sends a packet on.

:::step{why="N + h − 1 transmissions."}
5 × 1 ms.
:::

:::step{why="Three wires, two routers. A router thinks about one packet while it sends another."}
3 × 1 ms + 2 × 0.5 ms.
:::

:::answer
**9 ms.**
:::

:::machine{#fig-ex-stairs-proc spec="cn-01-ex-proc" depth="quick"}
:::
::::

::::example{#ex-stairs-short view="row" level="gate" title="The last packet is shorter" adds="a short packet waits behind the long one in front" depth="quick"}
2500 bits are cut into packets of 1000 bits and cross 3 links of 1000 bps. No headers, no wire.

:::step{why="The short packet is ready early and must wait for the long one on every link."}
All bits once: 2.5 s. The **largest** packet once more on each further link: 2 × 1 s.
:::

:::answer
**4.5 s.** Following only the short packet over the last two links gives 3.5 s, which is wrong.
:::

:::machine{#fig-ex-stairs-short spec="cn-01-ex-short" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-26" view="row" title="A thousand chunks through one router" tests="fig-stairs,trick-file-plus-hops" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-36" view="row" title="A switch that waits 35 µs" tests="ex-stairs-proc" depth="quick"}
:::
:::pyq{id="cse-2012-cs-44" view="row" title="A file through two routers" tests="fig-stairs,trap-wire-once" depth="quick"}
:::
:::practice{id="nx-cn-01-04-q01" view="row" title="How many routers are there?" depth="quick"}
:::
:::practice{id="nx-cn-01-04-q02" view="row" title="When has the first router finished?" depth="quick"}
:::

## One packet, ten or twenty?

**Picture it:** you move house with a small van. One huge load blocks the stairs for an hour. A hundred tiny loads mean a hundred trips up and down. So you try a few sizes and compare.

- Cutting lets the links work at the same time, so it saves time.
- But every piece brings its own header, so it also costs time:

:::machine{#fig-race spec="cn-01-race" depth="quick"}
:::

**Rule:** compare $(N + h - 1) \times (\text{data in a packet} + H)$. The rate cancels.

The first factor grows when you cut more, the second one shrinks. That is why neither end wins.

::::example{#ex-race level="medium" title="One or four?" depth="quick"}
800 bytes over 3 links, 50 bytes of header: one packet, or four?

:::step{why="One packet pays three links alone."}
(1 + 2) × 850 = 2550 byte times.
:::

:::step{why="Four packets of 200 + 50."}
(4 + 2) × 250 = 1500.
:::

:::answer
**Four packets**, although they carry 150 bytes more.
:::
::::

**Spot it:** the same file sent as one packet, then in pieces, with a header on each.

:::trick{#trick-byte-times title="Leave the rate out" depth="quick"}
If all links have the same rate, compare numbers of byte times: $(N + h - 1) \times$ packet size. Divide by the rate only if a time is asked.

- **Works when:** only transmission counts, on equal links.
- **Fails when:** propagation differs between the cases, for example over another path.
- **Example:** 3 × 1100 = 3300 against 12 × 200 = 2400.
:::

::::example{#ex-race-none view="row" level="easy" title="No headers at all" adds="without headers more pieces always help" depth="quick"}
600 bytes over 2 links without headers: 1, 2 or 6 packets?

:::step{why="Byte times: (N + 1) times the size."}
2 × 600 = 1200, then 3 × 300 = 900, then 7 × 100 = 700.
:::

:::answer
**6 packets.** Only headers put a limit to cutting.
:::

:::machine{#fig-ex-race-none spec="cn-01-ex-nohead" depth="quick"}
:::
::::

::::example{#ex-race-direct view="row" level="medium" title="A single link" adds="on one link there is no pipeline to fill" depth="quick"}
400 bytes go over **one** link, with 40 bytes of header per packet: 1, 2 or 4 packets?

:::step{why="With h = 1 the time is N times the packet."}
440, then 2 × 240 = 480, then 4 × 140 = 560.
:::

:::answer
**One packet.** Cutting pays only when there is a next link to work at the same time.
:::

:::machine{#fig-ex-race-direct spec="cn-01-ex-single" depth="quick"}
:::
::::

::::example{#ex-race-tie view="row" level="gate" title="Two cuts, the same time" adds="two different numbers of packets can tie" depth="quick"}
A file of 900 bytes crosses 3 links with 100 bytes of header per packet. Which take the same time: 3, 6 or 9 packets?

:::step{why="(N + 2) times (900 / N + 100)."}
5 × 400 = 2000, 8 × 250 = 2000, 11 × 200 = 2200.
:::

:::answer
**3 and 6.** The best size lies between them.
:::
::::

:::pyq{id="cse-2014-2-cs-26" view="row" title="The same file in 1, 10 and 20 pieces" tests="fig-race,trick-byte-times" depth="quick"}
:::
:::practice{id="nx-cn-01-04-q03" view="row" title="Which cut is fastest?" depth="quick"}
:::

## The best packet size

**Picture it:** you do not want to try 1, 2, 3, … pieces for every file. Two costs pull in opposite directions, and where they balance you have the answer at once.

- Small packets waste headers: M / x packets, each with H bytes.
- Large packets wait long: each of the h − 1 routers holds one full packet.
- Somewhere between, the sum is lowest:

:::machine{#fig-best spec="cn-01-best" depth="quick"}
:::

**Rule:** $x = \sqrt{\dfrac{M H}{h - 1}}$ bytes of **data** in each packet. The packet itself has $x + H$.

A longer header asks for larger packets, because each label must pay off. More routers ask for smaller ones, because each of them waits for a full packet.

::::example{#ex-best level="medium" title="Three links" depth="quick"}
M = 200 bytes, H = 4 bytes, 3 links. What is the best packet size?

:::step{why="Header cost and pipeline cost are equal at the best point."}
x = √(200 × 4 / 2) = 20.
:::

:::step{why="The question asks for the packet, not for its data."}
20 + 4.
:::

:::answer
**24 bytes** (10 packets).
:::
::::

**Spot it:** “optimum packet size”, a message of M bytes, a header of H bytes, a number of nodes on the way.

:::trick{#trick-root title="Root first, then the header" depth="quick"}
Take $\sqrt{MH / (\text{routers})}$, because $h - 1$ is the number of routers. Add H at the end.

- **Works when:** the root divides the message.
- **Fails when:** it does not. Then try the nearest divisors on both sides: the last packet would not be full.
- **Example:** 24 bytes, header 3, two routers: √36 = 6, so 9.
:::

::::example{#ex-best-more view="row" level="easy" title="More routers, smaller packets" adds="a longer path asks for smaller packets" depth="quick"}
M = 1600, H = 100. Best data per packet over 2 links, and over 5?

:::step{why="One router."}
√160,000 = 400.
:::

:::step{why="Four routers."}
√40,000 = 200.
:::

:::answer
**400, then 200 bytes.**
:::

:::machine{#fig-ex-best-more spec="cn-01-ex-five" depth="quick"}
:::
::::

::::example{#ex-best-check view="row" level="medium" title="Check it with its neighbours" adds="near the best size the time hardly changes" depth="quick"}
M = 1600, H = 100, 5 links. Byte times for 160, 200 and 320 bytes of data?

:::step{why="(M / x + 4) times (x + 100)."}
14 × 260 = 3640, 12 × 300 = 3600, 9 × 420 = 3780.
:::

:::answer
**200 bytes** win, by little. The valley is flat.
:::

:::machine{#fig-ex-best-check spec="cn-01-ex-valley" depth="quick"}
:::
::::

::::example{#ex-best-odd view="row" level="gate" title="The root does not fit" adds="when the root is no divisor, its neighbours decide" depth="quick"}
M = 60 bytes, H = 2, 4 links. Which full packets are best?

:::step{why="Three routers."}
√(120 / 3) = 6.3, which does not divide 60.
:::

:::step{why="Try the divisors 6 and 10, and 5."}
x = 5: 15 × 7 = 105. x = 6: 13 × 8 = 104. x = 10: 9 × 12 = 108.
:::

:::answer
6 bytes of data: packets of **8 bytes**.
:::
::::

:::pyq{id="cse-2005-cs-73" view="row" title="24 bytes over two nodes" tests="fig-best,trick-root" depth="quick"}
:::
:::practice{id="nx-cn-01-04-q04" view="row" title="From the best size to the path" depth="quick"}
:::

## Links of different speed

**Picture it:** a wide road narrows to one lane at a bridge, and is wide again behind it. The cars leave the bridge one by one, with gaps between them. The wide road behind it
is nearly empty.

- Behind the slowest link packets come out one slow transmission apart.
- No fast link after it can close the gaps:

:::machine{#fig-slow spec="cn-01-slow" depth="quick"}
:::

**Rule:** $T = \sum \dfrac{L}{R_i} + \sum T_p + (N - 1)\dfrac{L}{R_{min}}$. For a large file, T ≈ file / $R_{min}$.

In words: the first packet pays every link and every wire, and each later one pays the slowest link once. With many packets the last part is nearly everything.

::::example{#ex-slow level="medium" title="The slow one in the middle" depth="quick"}
3 packets of 1000 bits over 1 Mbps, 100 kbps and 1 Mbps.

:::step{why="The first packet pays all three."}
1 + 10 + 1 = 12 ms.
:::

:::step{why="Each later one adds the slowest transmission."}
2 × 10 = 20 ms.
:::

:::answer
**32 ms.**
:::
::::

**Spot it:** links with different rates, “throughput of the path”, “bottleneck”.

:::trick{#trick-slowest title="File over the slowest rate" depth="quick"}
For a large file only the smallest rate counts: time = file / $R_{min}$. The order of the links does not matter.

- **Works when:** packets are tiny beside the file, or the question gives no packet size and ignores other delays.
- **Fails when:** the file goes as **one** packet with store and forward. Then every link counts in full.
- **Example:** 32 Mbit over 2, 0.5 and 1 Mbps: 64 s.
:::

::::example{#ex-slow-first view="row" level="easy" title="The slow link comes first" adds="the place of the slow link does not change the total" depth="quick"}
3 packets of 1000 bits over 100 kbps, then 1 Mbps, then 1 Mbps.

:::step{why="The same three links in another order."}
10 + 1 + 1 + 2 × 10.
:::

:::answer
**32 ms** again. Only now no queue forms: packets already come slowly.
:::

:::machine{#fig-ex-slow-first spec="cn-01-ex-slowfirst" depth="quick"}
:::
::::

::::example{#ex-slow-share view="row" level="medium" title="Ten downloads share the middle" adds="a shared link counts only with your part of it" depth="quick"}
Your links have 20 Mbps, the server's has 50 Mbps, and a middle link of 100 Mbps is shared fairly by 10 downloads. Your throughput?

:::step{why="A tenth of the middle link is yours."}
min(20, 50, 100 / 10).
:::

:::answer
**10 Mbps.**
:::

:::machine{#fig-ex-slow-share spec="cn-01-ex-tenth" depth="quick"}
:::
::::

::::example{#ex-slow-upgrade view="row" level="gate" title="Which link should be replaced?" adds="removing one bottleneck uncovers the next" depth="quick"}
A path has 8, 2 and 4 Mbps. One link may be made ten times faster. By what factor does a large download speed up?

:::step{why="Only the slowest link limits it now."}
Make the 2 Mbps link 20 Mbps.
:::

:::step{why="The next slowest takes over."}
min(8, 20, 4) = 4 Mbps instead of 2.
:::

:::answer
**2 times**, not 10.
:::
::::

:::pyq{id="cse-2026-2-cs-11" view="row" title="Three links, one large file" tests="fig-slow,trick-slowest" depth="quick"}
:::
:::practice{id="nx-cn-01-04-q05" view="row" title="A few packets over unequal links" depth="quick"}
:::
:::practice{id="nx-cn-01-04-q06" view="row" title="One packet instead of many" depth="quick"}
:::

:::summary{title="On one screen"}
- Equal links: $(N + h - 1) T_t + h T_p + (h - 1) T_{proc}$. h is links, not routers.
- First packet: every link. Each later packet: one more transmission.
- Unequal links: each later packet costs one **slowest** transmission.
- Cutting helps because links work at the same time, and it costs headers.
- Best data size $\sqrt{MH / (h - 1)}$, then add the header.
- Large file: file / $R_{min}$.
:::

Next: [Circuit, packet and virtual circuit](lesson:switching).
