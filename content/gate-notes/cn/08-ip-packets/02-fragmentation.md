---
id: fragmentation
subject: cn
chapter: ip-packets
title: Fragmentation
order: 2
prerequisites: [ip-header]
pyq_topics: [cn/ip]
est_minutes: 48
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 791 (fragmentation, 8-byte units, 576 bytes) and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-24"
---

A large truck reaches a street that is too narrow. The goods must go on in small vans. That works only if someone at the other end can tell which boxes belong together, and in which
order. A router stands at such a street many times a day.

The [header](lesson:ip-header) has three fields that you have only met by name so far: identification, flags and offset. Here you see them at work.

:::why{#why}
- **The problem:** A packet of 4000 bytes is on its way, and the next link takes at most 1500. The sender could not know that.
- **The obvious way:** Cut it and send the parts.
- **Where it hurts:** The parts may arrive in another order, mixed with parts of other packets, and one may be cut a second time. The target holds a heap of bytes and cannot join them.
- **The idea:** Make each part a full packet of its own, and write on it **which packet** it came from and **at which byte** its data belongs.
:::

:::terms{#terms}
- **MTU:** The longest packet a link can carry, with its IP header. Ethernet: 1500 bytes.
- **Fragment:** One of the pieces. It is a normal packet with its own header.
- **Identification:** A number that all pieces of one packet share.
- **Offset:** Where the data of a piece begins in the original, counted in steps of 8 bytes.
- **MF (more fragments):** 1 when another piece follows, 0 on the last one.
- **DF (don't fragment):** 1 forbids cutting. A packet that is too long is then dropped.
:::

Scope: **GATE 2027** (IPv4 fragmentation). One of the surest numerical questions.

## From a truck to vans

:::machine{#fig-pieces spec="cn-08-story-pieces" depth="quick"}
:::

- Throwing the packet away does not help: the same one comes again.
- Numbering the pieces breaks at the second cut.
- The **place in the original** always works, however often it is cut.

## Cut one by hand

4000 bytes, and the link takes 1500. Do it slowly once:

1. Take the header off: 4000 − 20 = **3980** bytes of data. Only data is cut.
2. Every piece needs a new header, so 1500 − 20 = **1480** bytes of data fit.
3. First piece: bytes 0 to 1479. Second: 1480 to 2959. Then 3980 − 2960 = **1020** are left.
4. The offset counts in eights: 0, 1480/8 = 185, 2960/8 = 370.
5. More follows: yes, yes, no.

Why in eights? The field is 3 bits too short for a byte position, and $2^3 = 8$. So each piece but the last must hold a multiple of 8 bytes.

:::intuition{#picture title="Keep this picture" depth="quick"}
Tear a long page into strips, and write on each strip the line number at which it begins. You may drop them, mix them, tear one again: with the line numbers you can always lay
the page out.
:::

:::world{#world}
- **Try it on Windows:** `ping -f -l 1472` and an address goes through on Ethernet, with 1473 it does not. 1472 + 8 + 20 = 1500, and `-f` forbids cutting.
- **VPN:** The tunnel adds its own header, so less room is left. When this goes wrong, small pages load and large ones hang.
- **Home connections:** Many use PPPoE, which takes 8 bytes. There the MTU is 1492.
- **TCP avoids it:** It asks for segments that fit. So today you meet fragments mostly with large UDP messages.
:::

## How many fragments?

**Picture it:** you move 3980 books in boxes, and a box holds 1480. The number of boxes is a division, rounded up. Two things make the box smaller than it looks:

- The header rides inside. An MTU of 1500 gives room for 1480 bytes of data, not 1500.
- The room is rounded **down** to a multiple of 8, or the next offset could not be written. With MTU 820 all 800 bytes can be used. With MTU 1400 only 1376 of the 1380.

:::machine{#fig-count spec="cn-08-count" depth="quick"}
:::

:::theorem{#rule-count name="The number of fragments"}
With $D$ bytes of data, header $H$, MTU $M$ and $s = 8\left\lfloor \frac{M-H}{8} \right\rfloor$:

$$n = 1 + \left\lceil \frac{D-(M-H)}{s} \right\rceil$$

This holds for $D > M-H$; otherwise nothing is cut.

In words: $s$ is what a full piece carries. Fill pieces of $s$ until the rest fits into the last one, which may use the room to the very end.

Exams use $\lceil D/s \rceil$. It is the same unless the last piece can use the bytes that $s$ gave away.
:::

::::example{#ex-count level="medium" title="A UDP message over Ethernet" depth="quick"}
A program sends 5,000 bytes by UDP. The MTU is 1,500. How many fragments?

:::step{why="UDP adds 8 bytes before IP sees it."}
D = 5,008.
:::

:::step{why="Room for data, down to a multiple of 8."}
1,500 − 20 = 1,480 = 185 × 8, so s = 1,480.
:::

:::step{why="Divide and round up."}
5,008 / 1,480 = 3.38…
:::

:::answer
**4 fragments.** Check: 3 × 1,480 = 4,440, and the last one holds 568.
:::
::::

**Spot it:** a packet or a message size, and an MTU.

:::trick{#trick-units-of-eight title="Count in blocks of 8 bytes" depth="quick"}
Divide the data and the room by 8 first: $b = \lfloor (M-20)/8 \rfloor$ blocks fit. The offsets are then 0, $b$, $2b$, … with no further division.

- **Works when:** the header has 20 bytes and you need offsets too.
- **Fails when:** options make the header longer. Then use $M - 4 \times \text{HLEN}$.
- **Example:** MTU 1,500: b = 185, offsets 0, 185, 370, 555.
:::

::::example{#ex-count-three view="row" level="easy" title="4,000 bytes over 1,500" adds="the total includes the old header" depth="quick"}
A packet of 4,000 bytes meets an MTU of 1,500. How many fragments?

:::step{why="Take the old header off."}
D = 3,980.
:::

:::step{why="s is 1,480."}
3,980 / 1,480 = 2.7.
:::

:::answer
**3**: 1,480 + 1,480 + 1,020 bytes of data.
:::

:::machine{#fig-ex-count-three spec="cn-08-ex-count-three" depth="quick"}
:::
::::

::::example{#ex-count-exact view="row" level="medium" title="Exactly full pieces" adds="no extra piece when it divides evenly" depth="quick"}
A packet of 2,980 bytes meets an MTU of 1,500. How many fragments?

:::step{why="D = 2,960 = 2 × 1,480."}
Both pieces are full.
:::

:::answer
**2.** Dividing the 2,980 by 1,480 would give 3, one too many.
:::

:::machine{#fig-ex-count-exact spec="cn-08-ex-count-exact" depth="quick"}
:::
::::

::::example{#ex-count-last view="row" level="gate" title="When D / s counts one too many" adds="the last piece may exceed s" depth="quick"}
A packet of 2,776 bytes meets an MTU of 1,400. How many fragments?

:::step{why="Room 1,380, and s = 1,376."}
D = 2,756, and 2,756 / 1,376 = 2.003.
:::

:::step{why="The last piece need not be a multiple of 8."}
2,756 − 1,376 = 1,380: it fits exactly.
:::

:::answer
**2, not 3.** The quick formula fails when the rest is only a few bytes.
:::

:::machine{#fig-ex-count-last spec="cn-08-ex-count-last" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-13" view="row" title="A UDP segment in Ethernet frames" tests="rule-count" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-53" view="row" title="A small MTU of 100" tests="trick-units-of-eight" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-52" view="row" title="8,880 bytes of user data" tests="trick-units-of-eight" depth="quick"}
:::

:::practice{id="nx-cn-08-02-q01" view="row" title="5,020 bytes over 1,000" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q02" view="row" title="A rest of a few bytes" depth="quick"}
:::

## The fields of one fragment

**Picture it:** a piece lies on your desk, alone. What can you learn from its header?

- The offset says how much data stands **before** it.
- The length says how much is **in** it.
- MF says whether something comes **after** it.

Before, in, after: with these three the target lays the whole packet out, and also sees whether a hole is left.

:::machine{#fig-cut spec="cn-08-cut" depth="quick"}
:::

:::theorem{#rule-offset name="Offset, MF, length"}
Offset = bytes of data before this piece $/\,8$. MF = 1 on every piece but the last. Total length = header + data of **this** piece.
The identification is the same on all.
:::

In words: multiply the offset by 8, and you have the number of the first byte. Add the data of the piece, and you have the first byte of the **next** piece.

::::example{#ex-cut level="medium" title="All three headers" depth="quick"}
A packet of 3,820 bytes meets an MTU of 1,400. Give total length, MF and offset of each piece.

:::step{why="Room 1,380, down to 1,376 = 172 × 8."}
3,800 = 1,376 + 1,376 + 1,048.
:::

:::step{why="Count the bytes before each piece."}
0, 1,376, 2,752: offsets 0, 172, 344.
:::

:::answer
**(1396, 1, 0), (1396, 1, 172), (1068, 0, 344).** Check: 344 × 8 + 1,048 = 3,800.
:::
::::

Backwards, from one header to the bytes it carries:

:::machine{#fig-read spec="cn-08-read" depth="quick"}
:::

:::machine{#fig-piece-task spec="cn-08-piece-task" depth="quick"}
:::

**Spot it:** offset, MF, total length; or a header and the question which bytes it carries.

:::trick{#trick-two-bits title="MF and offset name the place" depth="quick"}
MF 1, offset 0: first. MF 1, offset above 0: middle. MF 0, offset above 0: last. Both 0: never cut.

- **Works when:** you only need the place.
- **Fails when:** the pieces were cut twice. The last piece of a middle piece has MF 1.
- **Example:** MF 0 and offset 300: the last piece.
:::

::::example{#ex-cut-offsets view="row" level="easy" title="Three equal steps" adds="offsets grow by the same number" depth="quick"}
A packet of 2,420 bytes meets an MTU of 820. Give the offsets.

:::step{why="Room 800 = 100 × 8."}
2,400 = 3 × 800.
:::

:::answer
**0, 100, 200.** The last piece is full, and still has MF 0.
:::

:::machine{#fig-ex-cut-offsets spec="cn-08-ex-cut-offsets" depth="quick"}
:::
::::

::::example{#ex-read-last view="row" level="medium" title="How long was the original?" adds="the last piece knows the whole size" depth="quick"}
A piece has HLEN 5, total length 348, MF 0 and offset 344. How long was the original packet?

:::step{why="Bytes before this piece."}
344 × 8 = 2,752.
:::

:::step{why="Its own data."}
348 − 20 = 328, so 3,080 bytes in all.
:::

:::answer
3,080 + 20 = **3,100 bytes**.
:::

:::machine{#fig-ex-read-last spec="cn-08-ex-read-last" depth="quick"}
:::
::::

::::example{#ex-read-hlen view="row" level="gate" title="A longer header" adds="subtract the header that is really there" depth="quick"}
HLEN 8, total length 432, MF 1, offset 100. Which bytes does it carry?

:::step{why="8 × 4 = 32 bytes of header."}
Data: 432 − 32 = 400.
:::

:::step{why="First byte: 100 × 8."}
800 to 800 + 400 − 1.
:::

:::answer
**Bytes 800 to 1,199**, a middle piece. Taking 20 for the header would end at 1,211.
:::

:::machine{#fig-ex-read-hlen spec="cn-08-ex-read-hlen" depth="quick"}
:::
::::

:::pyq{id="cse-2018-cs-54" view="row" title="Offset of the third piece" tests="trick-units-of-eight" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-28" view="row" title="Three fields of the third piece" tests="fig-cut" depth="quick"}
:::
:::pyq{id="cse-2013-cs-37" view="row" title="Which bytes, which place?" tests="fig-read" depth="quick"}
:::

:::practice{id="nx-cn-08-02-q03" view="row" title="The last of four pieces" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q04" view="row" title="Last byte of a piece" depth="quick"}
:::

## Cut again on the next link

**Picture it:** the vans reach a footpath, and now everything goes on bicycles. The rider unloads **one van at a time**. Nobody waits for the other vans, because they may have taken
another road.

- So every piece is cut by itself.
- A small rest is left at the end of each van. These rests give more pieces than one cut would have.

:::machine{#fig-again spec="cn-08-again" depth="quick"}
:::

**Rule:** cut **each piece** by itself, with the new MTU. Never cut the original again: routers do not join pieces. Offsets are still counted
from the start of the original data.

::::example{#ex-again level="medium" title="1,400, then 700" depth="quick"}
The three pieces of 3,820 bytes (1,376, 1,376 and 1,048 of data) meet an MTU of 700. How many arrive?

:::step{why="Room 680 = 85 × 8."}
1,376 = 680 + 680 + 16: 3 pieces.
:::

:::step{why="The last one has 1,048."}
680 + 368: 2 pieces.
:::

:::answer
3 + 3 + 2 = **8**. Cut only once with 700 it would be 6: the small rests cost two extra pieces.
:::
::::

**Spot it:** two or more MTUs on one path.

:::trick{#trick-only-down title="Only a smaller MTU cuts" depth="quick"}
Go along the path and strike out every MTU that is not smaller than all before it.

- **Works when:** the MTUs are given in the order of the path.
- **Fails when:** you then also use the smallest one alone. The pieces before it still count.
- **Example:** 1500, 900, 1400, 600: only 900 and 600 cut (and 1500, if the packet is longer).
:::

::::example{#ex-again-two view="row" level="easy" title="Two narrow links" adds="each piece is cut alone" depth="quick"}
A packet of 1,420 bytes crosses MTU 820, then 420. How many pieces arrive?

:::step{why="1,400 = 800 + 600."}
Two pieces after the first link.
:::

:::step{why="Room 400."}
800 → 2, 600 → 400 + 200 → 2.
:::

:::answer
**4.**
:::

:::machine{#fig-ex-again-two spec="cn-08-ex-again-two" depth="quick"}
:::
::::

::::example{#ex-again-wide view="row" level="medium" title="The second link is wider" adds="pieces never grow together again" depth="quick"}
The same packet crosses MTU 420, then 820. How many arrive?

:::step{why="Room 400: 1,400 = 3 × 400 + 200."}
4 pieces.
:::

:::step{why="All fit into 820."}
Nothing changes.
:::

:::answer
**4**, though the second link could carry more in each packet.
:::

:::machine{#fig-ex-again-wide spec="cn-08-ex-again-wide" depth="quick"}
:::
::::

::::example{#ex-again-mf view="row" level="gate" title="MF of a rest" adds="the last part of a middle piece says 1" depth="quick"}
The piece (1396, MF 1, offset 172) meets an MTU of 700. Give MF and offset of its three parts.

:::step{why="680 = 85 × 8."}
Offsets 172, 257, 342.
:::

:::step{why="Its own MF was 1: more of the original follows."}
So even its last part keeps MF 1.
:::

:::answer
**(1, 172), (1, 257), (1, 342).**
:::
::::

:::pyq{id="cse-2025-1-cs-47" view="row" title="Two routers with their MTUs" tests="fig-again" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-55" view="row" title="542, then 360" tests="trick-units-of-eight" depth="quick"}
:::
:::pyq{id="it-2004-it-87" view="row" title="Headers in the second network" tests="fig-again" depth="quick"}
:::

:::note
GATE IT 2004, Q87 says “payload, excluding overhead”. So 1,200 and 400 are data alone: 6 pieces, 120 bytes. If they included the header it would be 140, which is no option.
:::

:::practice{id="nx-cn-08-02-q05" view="row" title="1,500, then 620" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q08" view="row" title="Four links in a row" depth="quick"}
:::

## What do the headers cost?

**Picture it:** you pay for a truck by weight, and each box weighs something too. With many small boxes you pay mostly for cardboard.

On a link the weight is time: header bytes take as long
as data bytes, but nobody at the other end wants them.

- One packet: one IP header.
- Five pieces: five IP headers, but still only **one** TCP header, because that is data for IP.

:::machine{#fig-cost spec="cn-08-cost" depth="quick"}
:::

:::theorem{#rule-cost name="Bytes on the link, and useful rate"}
A segment of $S$ bytes in $n$ pieces puts $S + nH$ bytes on the link. With $A$ bytes of application data in it and the rate $R$ of the slowest link:

$$\text{useful rate} = \frac{A}{S + nH}\, R$$
:::

In words: which share of the bytes on the link did the application want? The same share of the rate is useful.

::::example{#ex-cost level="medium" title="200 bytes of data" depth="quick"}
200 bytes with a TCP header of 20 cross a link with MTU 120 and 100 kbps. How fast does the data arrive?

:::step{why="Room 100, down to 96."}
220 = 96 + 96 + 28: 3 pieces.
:::

:::step{why="Every piece has a header."}
220 + 3 × 20 = 280 bytes.
:::

:::step{why="Only 200 of them are wanted."}
200/280 × 100 kbps.
:::

:::answer
**71.4 kbps.** Check: below 100, as it must be.
:::
::::

**Spot it:** “total overhead”, or “at what rate does the application data arrive?”

:::trick{#trick-cost-per-piece title="One TCP header, many IP headers" depth="quick"}
Write the bytes on the link as data + 20 + 20n. Then divide.

- **Works when:** the message is one segment.
- **Fails when:** every message has several segments. Then count a TCP header for each.
- **Example:** 180 bytes in 3 pieces: 180 + 20 + 60 = 260.
:::

::::example{#ex-cost-small view="row" level="easy" title="40 bytes at a time" adds="headers can outweigh the data" depth="quick"}
40 bytes of data, TCP 20, the same link. Which rate?

:::step{why="60 bytes fit into one piece."}
60 + 20 = 80 bytes.
:::

:::answer
40/80 × 100 = **50 kbps**: half the link carries headers.
:::

:::machine{#fig-ex-cost-small spec="cn-08-ex-cost-small" depth="quick"}
:::
::::

::::example{#ex-cost-one view="row" level="medium" title="No cut, two headers" adds="the best share without fragments" depth="quick"}
960 bytes of data, MTU 1,500, 1 Mbps. Which rate?

:::step{why="960 + 20 + 20 = 1,000 bytes."}
One piece.
:::

:::answer
**960 kbps.**
:::

:::machine{#fig-ex-cost-one spec="cn-08-ex-cost-one" depth="quick"}
:::
::::

::::example{#ex-cost-where view="row" level="gate" title="Which link is the slowest?" adds="the narrow link need not be the slow one" depth="quick"}
The pieces of the open example leave the 100 kbps link and cross one of 64 kbps with MTU 1,500. Which rate now?

:::step{why="Routers do not join the pieces."}
280 bytes on the next link too.
:::

:::step{why="The slower link decides."}
200/280 × 64.
:::

:::answer
**45.7 kbps.**
:::
::::

:::pyq{id="cse-2004-cs-57" view="row" title="Rate of the application data" tests="rule-cost" depth="quick"}
:::
:::pyq{id="cse-2004-cs-56" view="row" title="Bytes that reach the target" tests="trick-cost-per-piece" depth="quick"}
:::

:::practice{id="nx-cn-08-02-q06" view="row" title="Rate through an MTU of 120" depth="quick"}
:::

## Who cuts, who joins, what if one is lost?

**Picture it:** three of four boxes arrive. Nobody can use a cupboard with a missing side. The target waits a while for the fourth box and then throws all of them away. Who could have done better?

- A router in the middle? It may never see all the pieces, because they can take different ways.
- IP at the target? It cannot ask for one piece again. IP keeps no copies.
- Only TCP at the sender notices, and sends **everything** again.

:::machine{#fig-gather spec="cn-08-gather" depth="quick"}
:::

**Rule:** the sender or any router may cut. **Only the target joins.** One lost piece means the whole packet is lost, and IP does not ask for it
again.

::::example{#ex-gather level="medium" title="Why not at the next router?" depth="quick"}
Give two reasons why routers do not join pieces.

:::step{why="Each piece is forwarded alone."}
Pieces may take different ways: one router may never see all.
:::

:::step{why="Joining needs memory and a timer."}
A router should send and forget.
:::

:::answer
**Different ways, and no memory.** The target sees all pieces for certain.
:::
::::

**Spot it:** statements about routers, the target, and lost pieces.

:::trick{#trick-ports-first title="The ports are only in the first piece" depth="quick"}
TCP and UDP headers are data for IP, so they lie in the piece with offset 0.

- **Works when:** a statement needs a port number.
- **Fails when:** the question asks for the protocol. That field is in every piece.
- **Example:** NAT or a firewall cannot tell the program of the second piece from that piece alone.
:::

::::example{#ex-gather-lost view="row" level="easy" title="Three pieces, one lost" adds="the others are thrown away" depth="quick"}
A packet arrives in three pieces, but the second is lost. What happens?

:::step{why="Bytes 800 to 1,599 are missing."}
The timer of the target runs out.
:::

:::answer
**All is deleted.** If it was TCP, the sender sends the whole segment again, with a new identification.
:::

:::machine{#fig-ex-gather-lost spec="cn-08-ex-gather-lost" depth="quick"}
:::
::::

::::example{#ex-lost-chance view="row" level="medium" title="Seven pieces, 1 % loss" adds="more pieces, more loss" depth="quick"}
Each piece is lost with probability 0.01. How likely is it that a packet of 7 pieces is lost?

:::step{why="All seven must arrive."}
0.99⁷ = 0.932.
:::

:::answer
About **6.8 %**: seven times the loss of a single packet.
:::

:::machine{#fig-ex-lost-piece spec="cn-08-ex-lost-piece" depth="quick"}
:::
::::

::::example{#ex-gather-df view="row" level="gate" title="Cutting is forbidden" adds="DF turns a cut into a message" depth="quick"}
A packet of 1,500 bytes with DF = 1 meets an MTU of 1,400. What happens?

:::step{why="The router may not cut."}
It drops the packet.
:::

:::step{why="The sender should learn the size."}
ICMP: fragmentation needed, next MTU 1,400.
:::

:::answer
**Dropped, with a message.** The sender then sends packets of 1,400 bytes.
:::

:::machine{#fig-ex-trouble-big spec="cn-08-ex-trouble-big" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-18" view="row" title="Where is it cut and joined?" tests="fig-gather" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-45" view="row" title="Two pieces, one of them lost" tests="trick-ports-first" depth="quick"}
:::

:::practice{id="nx-cn-08-02-q07" view="row" title="Four statements about pieces" depth="quick"}
:::
:::practice{id="nx-cn-08-02-q09" view="row" title="What the program receives" depth="quick"}
:::

:::proof{#why-eight of="the step of 8 bytes in the offset" depth="deep"}
Total length has 16 bits: a packet can have 65,535 bytes. A byte position in it needs 16 bits as well. But 3 bits of that half-word are
used by the flags, so only 13 are left for the offset.

$2^{16} / 2^{13} = 8$. So one step of the offset must stand for 8 bytes, and every piece but the last must hold a multiple of 8. The last
one has nothing behind it, so its length is free.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Room = MTU − header, down to a multiple of 8 (not for the last piece).
- n = data / s, rounded up. If only a few bytes are left, look whether the last piece holds them.
- Offset = bytes before / 8. MF = 1 except on the last piece.
- Several MTUs: cut each piece again, never the original.
- Bytes on the link = segment + 20 for every piece.
- Any router cuts, only the target joins, one lost piece loses all.
:::

Next: [ARP](lesson:arp), which finds the MAC address for the next hop.
