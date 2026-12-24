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
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch14_click.py."
  - "Facts checked against RFC 9112 (HTTP/1.1), RFC 9293 (TCP), RFC 1034 (DNS), RFC 2131 (DHCP), and Kurose and Ross, Computer Networking, chapter 6."
updated: "2026-12-24"
---

You type a name, press Enter, and in less than a second a page stands there. In that second your computer has talked to several machines that it did not know before. What did it ask them, and why in this order?

*Scope: GATE 2027.* You know all the protocols by now. This chapter puts them on one line.

:::why{#why}
- **The problem:** You have a name and a wish. The host needs an address, a neighbour and a connection before it can ask for anything.
- **The obvious way:** Send the request for the page at once.
- **Where it hurts:** What would you write as the target? The name is no address. And who would send the answer back, if you have no address yourself?
- **The idea:** Fetch the missing facts one by one. Each packet brings what the next one needs.
:::

:::terms{#terms}
- **DHCP:** Gives a host its address, its gateway and its DNS server.
- **ARP:** Finds the MAC address of a neighbour whose IP address is known.
- **DNS:** Turns a name into an IP address.
- **SYN:** The first segment of a TCP connection.
- **GET:** The HTTP request for one page or one object.
- **Object:** A picture, a script or a style file that the page needs.
- **RTT:** The time for one small packet to go there and for the answer to come back.
:::

## The first evening in a new hostel

You have just arrived, you are hungry, and you know the name of a diner.

:::machine{#fig-hostel spec="cn-14-story-hostel" depth="quick"}
:::

- The room is your address, the directory is DNS, the ring is SYN, and the order is GET.
- On the second evening most steps are gone. That is what a cache does.

## Ask backwards

Start from the wish and ask each time: what is missing for that?

1. **I want the page.** For GET, a connection must be open. So SYN comes before it.
2. **I want a connection.** SYN needs the server's IP address. So DNS comes before it.
3. **I want to ask DNS.** The query has to leave my network, in a frame to the gateway. So I need its MAC address, and ARP comes first.
4. **I want to ask with ARP.** I need my own address, and I must know who the gateway is. So DHCP comes first.

Now read the list from the bottom up. That is the order in which the packets leave. You did not have to learn it, you can work it out.

:::intuition{#picture title="Keep this picture" depth="quick"}
A row of locked doors. Behind each door lies the key to the next one. A cached fact is a door that stands open already: you walk through, but the row stays the same.
:::

:::world{#world}
- **The network tab:** Press F12 in a browser, open “Network” and load a page. For each file you see the time for DNS, for connecting and for waiting.
- **Load it twice:** On the second visit DNS and connecting are often missing. The files may come from the cache.
- **Aeroplane mode:** Switch it on and off again. Your phone asks for an address by DHCP before any app works.
:::

## In which order do they leave?

**Picture it:** press “Play” in your head first. The laptop has its address, but its caches are empty. Which packet can it send with what it knows? What does the answer bring? Go on like that until the page is there. Then compare.

:::machine{#fig-order spec="cn-14-order" depth="quick"}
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

**Spot it:** “chronological order”, “sequence of packets”, “caches are initially empty”.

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

:::machine{#fig-ex-order-restart spec="cn-14-ex-order-restart" depth="quick"}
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

:::machine{#fig-ex-order-other spec="cn-14-ex-order-other" depth="quick"}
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
:::practice{id="nx-cn-14-01-q01" view="row" title="The first four" depth="quick"}
:::
:::practice{id="nx-cn-14-01-q02" view="row" title="Only after the HTML" depth="quick"}
:::

## How many round trips to the page?

**Picture it:** the server is far away, so most of the time nothing is sent. The laptop waits for an answer. So do not count bytes. Count how often it must ask and **wait** before it can go on.

The time is three blocks on one line: the name, the page, its objects.

:::machine{#fig-trips spec="cn-14-trips" depth="quick"}
:::

**Rule:** **T = D + 2 + objects**, in RTT. D is the number of DNS servers asked. The objects take 2⌈N/k⌉, N or 1.

In words: one wait for each DNS server, one for the connection, one for the page. Then the objects: two waits for each round of k new connections, one for each object on an open connection, or one for all with pipelining.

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

**Spot it:** “minimum elapsed time”, “RTTs”, “DNS hierarchy”.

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

:::machine{#fig-ex-trips-best spec="cn-14-ex-trips-best" depth="quick"}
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

:::machine{#fig-ex-trips-ms spec="cn-14-ex-trips-ms" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-42" view="row" title="Ten objects, two ways" tests="fig-trips,trick-blocks" depth="quick"}
:::
:::practice{id="nx-cn-14-01-q03" view="row" title="Seven objects, four at a time" depth="quick"}
:::
:::practice{id="nx-cn-14-01-q04" view="row" title="A page over HTTPS" depth="quick"}
:::
:::practice{id="nx-cn-14-01-q05" view="row" title="What the caches save" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Order: DHCP, ARP, DNS, SYN, GET page, GET objects.
- Each packet needs a fact that the one before brings.
- A cached fact removes its packet and changes nothing else.
- An object on another server starts again with DNS and SYN.
- T = D + 2 + objects, in RTT; the objects take 2⌈N/k⌉, N or 1.
- In milliseconds: every DNS server has its own RTT, and L/R comes on top.
:::

Next: [the whole network in one run](lesson:whole-network), with every protocol of the course.
