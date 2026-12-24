---
id: encapsulation
subject: cn
chapter: layers-and-switching
title: Wrapping, unwrapping and who opens what
order: 2
prerequisites: [layer-jobs]
pyq_topics: [cn/layering]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cn/layering); every key derived again in _checks/cn/ch01_pyqs.py."
  - "Field sizes checked against RFC 791, RFC 8200, RFC 768, RFC 9293 and IEEE 802.3."
updated: "2026-12-23"
---

Every layer writes its notes on a **header** and puts it in front of the data. This lesson follows the headers: who puts
them on, who reads them, who takes them off, and how much of the wire they cost.

Scope: **GATE 2027** (principles of layering).

## What is the unit called here?

**Spot it:** “PDU”, “protocol data unit”, or segment, datagram and frame as options.

Going down, each layer puts its header before what it was given and **never looks inside**. With each header the unit gets a
new name.

:::machine{#fig-sink spec="cn-01-sink" depth="quick"}
:::

**Rule:** message, segment, packet, frame, bits. UDP's unit is called a datagram, and so is IP's in many papers.

::::example{#ex-unit level="easy" title="Name it at three places" depth="quick"}
What is the unit called when (1) TCP gives it to IP, (2) IP gives it to Ethernet, (3) it is on the cable?

:::step{why="It has a TCP header and nothing outside it."}
(1) A **segment**.
:::

:::step{why="Now an IP header is in front."}
(2) A **packet**.
:::

:::step{why="Ethernet put a header in front and a check behind."}
(3) A **frame**, sent as bits.
:::

:::answer
Segment, packet, frame.
:::
::::

:::trick{#trick-outer-header title="The outermost header gives the name" depth="quick"}
Look at the first header on the wire side. Its layer names the unit.

- **Works when:** the question says which headers are on.
- **Fails when:** you name the unit by what is deep inside. A frame that carries a TCP segment is still a frame.
- **Example:** outermost is IP: a packet. No header at all: a message.
:::

::::example{#ex-unit-size view="row" level="easy" title="100 bytes on their way down" adds="follow the size, not only the name" depth="quick"}
A program sends 100 bytes over UDP, IPv4 and Ethernet. How long are datagram, packet and frame?

:::step{why="UDP's header has 8 bytes, IP's 20."}
100 + 8 = 108, and 108 + 20 = 128.
:::

:::step{why="Ethernet has 14 bytes in front and 4 behind."}
128 + 18 = 146.
:::

:::answer
**108, 128 and 146 bytes.**
:::

:::machine{#fig-ex-unit-size spec="cn-01-ex-udp" depth="quick"}
:::
::::

::::example{#ex-unit-back view="row" level="medium" title="From the frame back to the data" adds="unwrapping backwards gives the size of the data" depth="quick"}
An Ethernet frame of 558 bytes, check included, carries TCP over IPv4 without options. How much data is inside?

:::step{why="The receiver takes the headers off, the outermost first."}
558 − 18 = 540, then 540 − 20 = 520, then 520 − 20 = 500.
:::

:::answer
**500 bytes.**
:::

:::machine{#fig-ex-unit-back spec="cn-01-ex-500" depth="quick"}
:::
::::

::::example{#ex-unit-true view="row" level="gate" title="Three statements on wrapping" adds="a layer never reads what is inside its own unit" depth="quick"}
Which are true? (i) IP carries a TCP segment and a UDP datagram in the same way. (ii) The physical layer adds a header.
(iii) TCP's header lies closer to the data than IP's.

:::step{why="IP does not look inside its load. It only names it in the protocol field."}
(i) is true.
:::

:::step{why="The physical layer sends bits."}
(ii) is false.
:::

:::step{why="TCP wrapped first."}
(iii) is true.
:::

:::answer
**(i) and (iii).**
:::
::::

:::pyq{id="cse-2012-cs-10" view="row" title="The unit of the application layer" tests="fig-sink,trick-outer-header" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q01" view="row" title="How long is the frame?" depth="quick"}
:::

## A router opens, a switch only looks

The frame is made for one link. The packet inside is made for the whole way.

:::machine{#fig-wrap spec="cn-01-wrap" depth="quick"}
:::

So the **MAC addresses change** at every router and the **IP addresses stay** (only NAT changes them). A switch changes neither.

## How often is each layer visited?

**Spot it:** “how many times does the packet visit the network layer and the data link layer?”

Walk along the path and count what each machine does with the packet.

:::machine{#fig-visits spec="cn-01-visits" depth="quick"}
:::

**Rule:** with r routers, network **r + 2** times and data link **2(r + 1)** times.

::::example{#ex-visits level="medium" title="Three routers" depth="quick"}
A packet goes from S through three routers to D. How often is each layer visited?

:::step{why="Each machine with a network layer uses it once."}
Network: S, three routers, D: 5.
:::

:::step{why="Each link has two ends, and there are 4 links."}
Data link: 2 × 4 = 8.
:::

:::answer
**5 and 8.**
:::
::::

:::trap{#trap-router-once title="A router is one machine with two links"}
In by one link, out by another: that is **two** visits to data link and **one** to network. Counting one each gives r + 2 for both.
:::

:::trick{#trick-link-ends title="Count link ends, not machines" depth="quick"}
Draw the path. Data link visits are the ends of the links: twice the number of links. Network visits are the machines that route or are hosts.

- **Works when:** every machine between the hosts is a router, a switch or a bridge.
- **Fails when:** you count a switch as a router. It adds a link, so 2 data link visits, but no network visit.
- **Example:** S, R, D: 2 links, so 4 and 3.
:::

::::example{#ex-visits-none view="row" level="easy" title="No router at all" adds="the smallest path already has two visits of each" depth="quick"}
Two hosts are joined by one cable. How often are network and data link visited?

:::step{why="Two machines, one link with two ends."}
Network 2, data link 2.
:::

:::answer
**2 and 2.** The rule with r = 0 says the same.
:::

:::machine{#fig-ex-visits-none spec="cn-01-ex-visits0" depth="quick"}
:::
::::

::::example{#ex-visits-switch view="row" level="medium" title="A switch on the way" adds="a switch adds data link visits only" depth="quick"}
The path is S, switch, R1, R2, D. How often is each layer visited?

:::step{why="The switch has no network layer for this packet."}
Network: S, R1, R2, D: 4.
:::

:::step{why="There are 4 links."}
Data link: 8.
:::

:::answer
**4 and 8.** Without the switch it was 4 and 6.
:::

:::machine{#fig-ex-visits-switch spec="cn-01-ex-visits-sw" depth="quick"}
:::
::::

::::example{#ex-visits-back view="row" level="gate" title="From the visits to the path" adds="the two counts together tell how many switches there are" depth="quick"}
A packet visited the network layer 5 times and the data link layer 12 times. How many routers and switches did it pass?

:::step{why="Network visits are routers and the two hosts."}
5 − 2 = 3 routers.
:::

:::step{why="Two link ends make one link; machines are one more than links."}
6 links, so 7 machines. 7 − 2 hosts − 3 routers = 2.
:::

:::answer
**3 routers and 2 switches.**
:::
::::

:::pyq{id="cse-2013-cs-14" view="row" title="Two routers on the way" tests="fig-visits,trick-link-ends" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q02" view="row" title="Visits with a switch in between" depth="quick"}
:::

## Which field, and how long?

**Spot it:** a table of fields and lengths in bits.

A field is as long as what it must count or name. Learn it together with **the machine that reads it**.

:::machine{#fig-fields spec="cn-01-fields" depth="quick"}
:::

**Rule:** 48 MAC, 32 IPv4, 128 IPv6, 16 port, 32 TCP sequence number, 8 TTL and protocol.

::::example{#ex-field level="easy" title="How many ports are there?" depth="quick"}
How many different port numbers can a host use with TCP?

:::step{why="A field of n bits holds 2 to the power n values."}
The port field has 16 bits: $2^{16}$ = 65,536.
:::

:::answer
**65,536**, from 0 to 65,535.
:::
::::

:::trick{#trick-odd-length title="The odd length settles it" depth="quick"}
Among the lengths in a matching question, 48 belongs only to a MAC address and 128 only to IPv6. Fix those first.

- **Works when:** 48 or 128 is in the list.
- **Fails when:** you stop there and 32 is asked twice: an IPv4 address and a TCP sequence number both have it.
- **Example:** 48 goes to MAC. Only options with that pair stay.
:::

::::example{#ex-field-addr view="row" level="easy" title="Three addresses in one frame" adds="each address belongs to one layer" depth="quick"}
Which three kinds of address are in a frame that carries TCP over IPv4, and how long is one of each?

:::step{why="One for the link, one for the host, one for the process."}
MAC 48, IPv4 32, port 16.
:::

:::answer
**48, 32 and 16 bits.** Each is there twice: source and destination.
:::

:::machine{#fig-ex-field-addr spec="cn-01-ex-addr" depth="quick"}
:::
::::

::::example{#ex-field-six view="row" level="medium" title="From IPv4 to IPv6" adds="a longer address does not make the other fields longer" depth="quick"}
The address grew from 32 to 128 bits. How long is Next Header, the field that took the place of Protocol?

:::step{why="It still only names what comes next, and 256 names are enough."}
8 bits, as before.
:::

:::answer
**8 bits.**
:::

:::machine{#fig-ex-field-six spec="cn-01-ex-six" depth="quick"}
:::
::::

::::example{#ex-field-sum view="row" level="gate" title="How many address bits?" adds="source and destination both count" depth="quick"}
How many bits of an Ethernet frame with UDP over IPv4 are MAC addresses, IP addresses and ports?

:::step{why="Each kind appears for the source and the destination."}
2 × 48 + 2 × 32 + 2 × 16 = 96 + 64 + 32.
:::

:::answer
**192 bits**, or 24 bytes.
:::
::::

:::pyq{id="cse-2018-cs-13" view="row" title="Match four fields with their lengths" tests="fig-fields,trick-odd-length" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q03" view="row" title="Who reads which field?" depth="quick"}
:::
:::practice{id="nx-cn-01-02-q04" view="row" title="Two fields of the same length" depth="quick"}
:::

## How much of the wire is payload?

**Spot it:** “overhead”, “efficiency”, “percentage of the bandwidth used for data”.

Headers travel like data and take the same time. The useful share is data over everything.

:::machine{#fig-share spec="cn-01-share" depth="quick"}
:::

**Rule:** share = D / (D + O), with O the sum of **all** headers and trailers.

::::example{#ex-share level="medium" title="Rate for the data" depth="quick"}
Packets carry 1000 bytes of data under TCP, IP and Ethernet (20, 20 and 18 bytes). How much data passes a 10 Mbps link each second?

:::step{why="Every packet costs 58 bytes more than its data."}
Share = 1000 / 1058 = 94.5%.
:::

:::step{why="This share of the rate is left for data."}
0.945 × 10 Mbps.
:::

:::answer
About **9.45 Mbps**.
:::
::::

:::trap{#trap-preamble title="The preamble is not in the 18 bytes"}
Before each frame Ethernet sends 8 bytes of preamble. Headers and check are 14 + 4 = 18. Count the 8 only if the question speaks of them.
:::

:::trick{#trick-one-over title="Work with the waste" depth="quick"}
If the headers are small beside the data, the waste is about O / D. Subtract it from 1.

- **Works when:** O is below a tenth of D and the options are not close.
- **Fails when:** the packet is small. With D = O it says 0%, and the share is 50%.
- **Example:** 20 over 1000 is 2%, so about 98% (exactly 98.04%).
:::

::::example{#ex-share-key view="row" level="easy" title="One key press" adds="a tiny payload wastes almost everything" depth="quick"}
A terminal sends one byte in a TCP segment over IPv4 (20 + 20 bytes). What share of the packet is data?

:::step{why="The headers do not shrink with the data."}
1 / 41.
:::

:::answer
About **2.4%**.
:::

:::machine{#fig-ex-share-key spec="cn-01-ex-key" depth="quick"}
:::
::::

::::example{#ex-share-half view="row" level="medium" title="When is half of it data?" adds="asked backwards: from the share to the size" depth="quick"}
Headers are 40 bytes. How much data gives a share of at least 80%?

:::step{why="Four parts data need one part header."}
D / (D + 40) ≥ 0.8 gives 0.2 D ≥ 32.
:::

:::answer
**160 bytes.**
:::

:::machine{#fig-ex-share-half spec="cn-01-ex-160" depth="quick"}
:::
::::

::::example{#ex-share-layers view="row" level="gate" title="n layers, h bytes each" adds="overhead grows with the number of layers" depth="quick"}
A message of M bytes passes n layers and each adds a header of h bytes. What fraction of the link carries headers?

:::step{why="Every layer wraps everything above it, once."}
Headers: nh. All: M + nh.
:::

:::answer
**nh / (M + nh).** With M = 480, n = 6 and h = 20: 120 / 600 = 20%.
:::
::::

:::practice{id="nx-cn-01-02-q05" view="row" title="Overhead of a voice packet" depth="quick"}
:::

:::summary{title="On one screen"}
- Down: each layer adds its header in front and never looks inside. Up: last on, first off.
- Message, segment, packet, frame, bits. The outermost header gives the name.
- A router writes a new frame: MAC addresses change on each routed link, IP addresses stay.
- Visits with r routers: network r + 2, data link 2 × links.
- 48 MAC, 32 IPv4, 128 IPv6, 16 port, 32 sequence number, 8 TTL.
- Useful share = D / (D + O).
:::

Next: [The four delays](lesson:delay).
