---
id: one-click
subject: cn
chapter: whole-journey
title: What happens after you press Enter?
order: 1
prerequisites: [dns, http]
pyq_topics: [cn/application]
est_minutes: 25
difficulty: core
status: draft
needs_review: true
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch13_click.py."
  - "Facts checked against RFC 9112 (HTTP/1.1), RFC 9293 (TCP), RFC 1034 (DNS), RFC 2131 (DHCP), and Kurose and Ross, Computer Networking, chapter 6."
updated: "2026-12-24"
---

You type a name, press Enter, and a page appears. Behind it stand almost all protocols of this course, always in the same order. This
lesson asks two questions: what leaves the computer first, and how long does it all take?

*Scope: GATE 2027.*

## In which order do they leave?

**Spot it:** “chronological order”, “sequence of packets”, “caches are initially empty”.

No packet can leave before the host knows what goes into it.

:::machine{#fig-order spec="cn-13-order" depth="quick"}
:::

**Rule:** **DHCP, ARP, DNS, SYN, GET page, GET objects.** What is known already is left out; nothing changes places.

::::example{#ex-order level="easy" title="A page with two images" depth="quick"}
Caches are empty, one connection is used, both images are on the same server. What leaves the browser's host, in order?

:::step{why="The name must become an address."}
DNS query, then SYN.
:::

:::step{why="The images are named in the HTML."}
GET page, then GET image, GET image.
:::

:::answer
**DNS, SYN, GET page, GET image, GET image.**
:::
::::

:::trick{#trick-needs title="What must it know?" depth="quick"}
For each packet name the one fact it needs. The packet that brings the fact comes before it.

- **Works when:** the question asks what a host sends.
- **Fails when:** the fact is cached. Then its packet is missing.
- **Example:** GET needs a connection, so SYN first. SYN needs an address, so DNS first.
:::

::::example{#ex-order-restart view="row" level="easy" title="The host was just switched on" adds="an address and the gateway's MAC come before DNS" depth="quick"}
Which packets leave before the DNS query?

:::step{why="The query needs an own address, and a frame needs a MAC address."}
DHCP brings the first, ARP the second.
:::

:::answer
**DHCP Discover and Request, then an ARP request for the gateway.**
:::

:::machine{#fig-ex-order-restart spec="cn-13-ex-order-restart" depth="quick"}
:::
::::

::::example{#ex-order-other view="row" level="medium" title="An image from another server" adds="a new server name starts the chain again" depth="quick"}
The page names one image on another server. What leaves after GET page?

:::step{why="Another name, another address, another connection."}
DNS query, SYN, GET image.
:::

:::answer
**Three more packets**, the first only after the HTML has arrived.
:::

:::machine{#fig-ex-order-other spec="cn-13-ex-order-other" depth="quick"}
:::
::::

::::example{#ex-order-proxy view="row" level="gate" title="Through a proxy" adds="with a proxy the host never asks for the server's address" depth="quick"}
The browser uses a proxy whose IP address is set by hand. Which packets leave the host for a page?

:::step{why="The host talks only to the proxy, whose address it knows."}
SYN to the proxy, then GET with the full URL.
:::

:::step{why="Somebody must still find the server."}
The proxy sends the DNS query.
:::

:::answer
**SYN, GET.** No DNS query from the host.
:::
::::

:::pyq{id="cse-2014-1-cs-25" view="row" title="Four actions" tests="fig-order,trick-needs" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-25" view="row" title="After a restart" tests="fig-order,trick-needs" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-6" view="row" title="Page and image" tests="fig-order,trick-needs" depth="quick"}
:::
:::practice{id="nx-cn-13-01-q01" view="row" title="The first four" depth="quick"}
:::
:::practice{id="nx-cn-13-01-q02" view="row" title="Only after the HTML" depth="quick"}
:::

## How many round trips to the page?

**Spot it:** “minimum elapsed time”, “RTTs”, “DNS hierarchy”.

The time is three blocks on one line: the name, the page, its objects.

:::machine{#fig-trips spec="cn-13-trips" depth="quick"}
:::

**Rule:** **T = D + 2 + objects**, in RTT. D is the number of DNS servers asked. The objects take 2⌈N/k⌉, N or 1.

::::example{#ex-trips level="easy" title="Three zones, five objects" depth="quick"}
Three DNS servers are asked. One connection stays open, no pipelining.

:::step{why="One RTT for each server, then SYN and GET."}
3 + 2.
:::

:::step{why="The connection is open: 1 RTT for each object."}
5.
:::

:::answer
**10 RTT.**
:::
::::

:::trick{#trick-blocks title="Only the last block changes" depth="quick"}
Write D + 2 once. Then compare the options by the objects alone.

- **Works when:** files are small, so sending takes no time.
- **Fails when:** sizes are given. Then add L/R; parallel connections share the link.
- **Example:** D = 3, 10 objects: pipelining 5 + 1, five parallel connections 5 + 4.
:::

::::example{#ex-trips-again view="row" level="easy" title="The second page" adds="with an open connection only the request is left" depth="quick"}
The user clicks a link to a page on the same server. The connection is still open and there are no objects. How long?

:::step{why="The name and the connection are there."}
Only GET and its answer.
:::

:::answer
**1 RTT.**
:::
::::

::::example{#ex-trips-best view="row" level="medium" title="Six objects, three ways" adds="parallel connections can beat one that stays open" depth="quick"}
Two DNS servers, 6 objects. New connections, three at a time; one open connection; one with pipelining. Order them.

:::step{why="The first block is always 2 + 2."}
4 + 2 · 2, 4 + 6, 4 + 1.
:::

:::answer
**5 (pipelining), 8 (three at a time), 10 (one open).**
:::

:::machine{#fig-ex-trips-best spec="cn-13-ex-trips-best" depth="quick"}
:::
::::

::::example{#ex-trips-ms view="row" level="gate" title="In milliseconds" adds="each round trip has its own length, and the page takes time to send" depth="quick"}
DNS servers 5, 30 and 40 ms away and back, the web server 60 ms. The page has 50 kB, the link 10 Mbps. Time?

:::step{why="Not three times the same RTT."}
5 + 30 + 40 = 75 ms.
:::

:::step{why="SYN and GET, then 400 kbit at 10 Mbps."}
120 + 40 ms.
:::

:::answer
**235 ms.** Over HTTPS 60 ms more.
:::

:::machine{#fig-ex-trips-ms spec="cn-13-ex-trips-ms" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-42" view="row" title="Ten objects, two ways" tests="fig-trips,trick-blocks" depth="quick"}
:::
:::practice{id="nx-cn-13-01-q03" view="row" title="Seven objects, four at a time" depth="quick"}
:::
:::practice{id="nx-cn-13-01-q04" view="row" title="A page over HTTPS" depth="quick"}
:::
:::practice{id="nx-cn-13-01-q05" view="row" title="What the caches save" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Order: DHCP, ARP, DNS, SYN, GET page, GET objects.
- Each packet needs a fact that the one before brings.
- A cached fact removes its packet and changes nothing else.
- An object on another server starts again with DNS and SYN.
- T = D + 2 + objects, in RTT; the objects take 2⌈N/k⌉, N or 1.
- In milliseconds: every DNS server has its own RTT, and L/R comes on top.
:::

Next: the whole network in one run, with every protocol of the course.
