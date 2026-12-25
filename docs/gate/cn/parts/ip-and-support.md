# Computer Networks: IPv4, addressing and the support protocols

The prepared plan for one part of the course: lessons, explanations, derivations, tricks and animations. Chapter
numbers, folder names, the figure kind and the common network come from the course base. **Nothing here fixes them.**
Lessons are called P1 to P9 until then. The bar is `docs/gate/toc/BENCHMARK.md`.

- Every key and every number below is worked out by program: `_checks/cn/ip_pyqs.py` (63 keys, all agree with the bank),
  `_checks/cn/ip_rules.py` (each rule against brute force) and `_checks/cn/ip_outline.py` (each question placed once).
- Official syllabus lines: “Fragmentation and IP addressing, IPv4, CIDR notation” and “Basics of IP support protocols
  (ARP, DHCP, ICMP), Network Address Translation (NAT)”.
- 63 past questions. All 62 filed under `cn/ip` and `cn/support`, and `cse-2021-1-cs-8`, which is about ARP but is filed
  under the data link layer. The medium access part must then leave that one out.
- All 63 have a solution. None has a trick in the form the benchmark asks for: 17 need theirs rewritten, 46 need one.

| Lesson | Title | Categories | PYQs |
|---|---|---|---|
| P1 | The IPv4 header | 6 | 12 |
| P2 | Addresses and masks | 5 | 10 |
| P3 | Cutting a network into subnets | 3 | 6 |
| P4 | CIDR: blocks of any size | 3 | 5 |
| P5 | Longest prefix match | 3 | 7 |
| P6 | Fragmentation and reassembly | 4 | 13 |
| P7 | ARP: from an IP address to a MAC address | 3 | 6 |
| P8 | ICMP, ping and traceroute | 3 | 2 |
| P9 | DHCP and NAT | 4 | 2 |

**Example addresses.** Private hosts are in 192.168.10.0/24. Public addresses use only the ranges reserved for
documentation (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24). If the base chooses a network, its addresses replace these.

## The main animation: “A laptop joins the network and sends 3,800 bytes”

One long scene that a student can play, pause, step through and enter at any chapter. The picture stays the same
throughout: laptop, switch, home router, two provider routers, server. Below it are three panels: the **packet**
(all header fields; those that change now are lit), the **table** in use at this place, and the **reason** in one sentence.

| Chapter | Steps | What moves | What the student must see |
|---|---|---|---|
| 1. No address yet | 6 | DHCP Discover, Offer, Request, Ack | Source `0.0.0.0`, target `255.255.255.255`; the Request is broadcast too, so the losing server hears it |
| 2. Near or far? | 3 | The mask drops over both addresses | Two ANDs, two different results: the packet must go to the gateway |
| 3. Who has the gateway? | 5 | ARP request floods the switch, the reply returns to one port | Broadcast there, unicast back; the cache fills; the router does not pass the request on |
| 4. The packet is built | 4 | Header fields fill one by one | IP target is the **server**, MAC target is the **router** |
| 5. NAT | 4 | Source address and port are replaced, a row is written | The checksum changes because the address changed |
| 6. Two routers | 6 | Prefixes light up one by one; the longest wins | New MAC pair on every link, the same IP target; TTL falls by one, the checksum is mended |
| 7. A narrow link | 6 | The datagram is cut into three | Offsets 0, 172, 344; one identification; the last has MF = 0 |
| 8. Put together | 4 | Pieces arrive in the wrong order and fill their places | The router did not join them; the server does |
| 9. The way back | 3 | The reply finds the NAT row | Without a row it is dropped |
| 10. What if? | 4 choices | TTL too small; DF set; one piece lost; port closed | The ICMP message, or the timer, that follows from each |

Built from ten scenes with the same objects, so each one also stands in its own lesson and the end-to-end journey can
reuse them. Each scene is a pure function from input to steps. **On a phone** the path turns to run downwards and one
panel shows at a time, with the packet first. Under reduced motion each step is a still picture.

What the student may change: the target address, the data size, the MTU of the narrow link, the starting TTL and DF.
Every step is worked out live from these, with a test against `_lib_ip.py`.

The rules are written: `client/src/motion/network/rules/ip.ts` (addresses, blocks, longest prefix match, fragments and reassembly,
checksum, NAT), plain functions without any drawing, so the end-to-end journey can run the same code.
`tests/network-ip.test.js` compares them with the proofs on 400 random cases of each kind. The file moves if the base chooses another folder.

---

## P1 · The IPv4 header

- Goal: read any header, and say what each router changes and why.
- Traps: HLEN counts 4-byte words; total length includes the header; the offset counts 8-byte blocks. Ports are not here.

| Category | The animation | PYQs |
|---|---|---|
| What is each field for? | A 20-byte header opens field by field. Click a field: the student sees the job that fails without it | `cse-2003-cs-27` `it-2004-it-86` `cse-2025-2-cs-8` |
| TTL and packets that go round | Two routers point at each other. With TTL the packet dies and ICMP goes back; switch TTL off and copies pile up | `cse-2006-cs-5` `cse-2010-cs-15` `cse-2014-2-cs-25` |
| What does a router change? | The header before and after one hop, laid over each other. Switches on the path change nothing. NAT and a small MTU can be turned on | `cse-2014-3-cs-25` `cse-2015-1-cs-22` `cse-2020-cs-15` `cse-2024-2-cs-22` |
| Header length and options | The header grows by 4-byte rows until HLEN reaches 15. Record Route fills slot after slot, one per router | `cse-2017-2-cs-20` |
| The header checksum | Ten words slide into a sum; the carry walks round to the end; all bits flip. Then TTL drops and only the difference is applied | — |
| How soon does a number repeat? | A ring of identifiers fills at the sending rate, and the pointer meets its own tail | `cse-2014-3-cs-27` |

**Explained.** IP promises one thing: to try to bring this datagram to that address. The header holds what a router with no
memory of earlier packets needs for this: where to, how many hops are left, how long, and is the header intact.

**Where the numbers come from**

1. HLEN has 4 bits, so at most 15 words of 4 bytes: 60 bytes. 20 are fixed, so 40 are left for options.
2. Record Route needs 3 bytes of its own. (40 − 3) / 4 = 9.25, so **9** addresses.
3. Total length has 16 bits: at most 65,535 bytes.
4. The checksum covers only the header, because each router must do it again and the data has its own check in TCP or UDP.

**Checksum, worked.** An 84-byte ping from 192.168.10.37 to 203.0.113.5, TTL 64:
`4500 0054 1c46 4000 4001 1790 c0a8 0a25 cb00 7105`. With the checksum word set to 0, add the ten words, add the carry
back and flip: `1790`. The receiver adds all ten words and must get `ffff`.
At the router the TTL word falls by `0100`. The sum falls by the same, so its complement **rises** by `0100`:
`1890`. In general $C' = \sim(\sim C + \sim m + m')$ in one's complement addition, for a word that goes from $m$ to $m'$.

**Repeat time.** With $b$ bits and $r$ numbers used each second, the first repeat comes after $2^b / r$ seconds. The
16-bit identification at 100 Mb/s with 1,500-byte datagrams: 65,536 / 8,333 = 7.9 s.

**Tricks.** “Always changed” means TTL and checksum; “may be changed” adds length, MF and offset. *Fails when* the box is a
NAT: then the source address changes too. · For the wrap-around, count bits first: 50 − 32 = 18, less 10 bits for 1,000 a
second, leaves 8 bits of seconds. *Fails when* the numbers run on from one second to the next without gaps.

---

## P2 · Addresses and masks

- Goal: find network, broadcast and hosts of any address in under a minute, without writing 32 bits.
- Traps: `/20` ends inside the third octet; 2 addresses are not for hosts; two hosts may disagree about who is near.

| Category | The animation | PYQs |
|---|---|---|
| Same network or not? | Two addresses in bits under one mask. The mask's edge can be dragged; the first differing bit is lit. When the edge passes it, the two hosts part | `cse-2003-cs-82` `cse-2006-cs-45` `cse-2010-cs-47` `cse-2019-cs-28` |
| Network, broadcast and hosts | Host bits all fall to 0, then all rise to 1, then every address between them is counted | `it-2004-it-26` `cse-2008-cs-57` `cse-2015-3-cs-38` `cse-2026-2-cs-23` |
| Which mask can this be? | From a broadcast address the row of ones at the end is measured; every edge inside that row is allowed | `it-2006-cs-70` |
| Classes A to E | The 32-bit space as one bar, halved again and again: A takes 1/2, B 1/4, C 1/8 | `cse-2012-cs-23` |
| Addresses with a special job | A packet is sent to each: this host, everybody here, loopback, private, link-local. The student sees where it stops | — |

**Explained.** An address has two parts, as a street and a house. Routers look only at the street. The mask says where the
street ends: its ones cover the network, its zeros the host.

**The method for one octet.** Take 172.20.90.200/20.

1. The edge is in octet 3, with 4 bits of it in the network. Block size there: 2^(24 − 20) = 16.
2. The multiple of 16 just below 90 is 80. Network: 172.20.80.0.
3. The next block starts at 96, so the last address is 172.20.95.255.
4. Hosts: 2^12 − 2 = 4094.

**Why it is right.** Zeroing the last $k$ bits of a number takes away its remainder modulo $2^k$. What is left is the
multiple of $2^k$ just below. AND with a mask is that, and nothing more.

**Why minus 2.** All host bits 0 names the network itself, all 1 means everybody in it. Real links with two ends may use
`/31` without this rule (RFC 3021). GATE counts minus 2 unless it says otherwise.

**Same network is not mutual.** 10.1.2.5/16 thinks 10.1.9.5 is near. With `/24`, 10.1.9.5 thinks 10.1.2.5 is far. Each host uses
**its own** mask on both addresses.

**Classes.** Leading bits 0, 10, 110. Class C has 24 network bits with 3 fixed: 2^21 networks.

**Tricks.** Compare only the octet in which the mask is neither 255 nor 0. *Fails when* an earlier octet already differs. · For
a broadcast address, count the ones at the end: 95.255 has 5 + 8 = 13, so any prefix from /19 on is possible. *Fails when*
a host address in the same network is given too: that sets a limit from the other side.

---

## P3 · Cutting a network into subnets

- Goal: make a plan for given sizes, and read subnets off a drawing.
- Traps: 100 hosts need a block of 128, but 127 hosts need 256; a link between two routers is a subnet; a switch makes none.

| Category | The animation | PYQs |
|---|---|---|
| Equal parts | Borrowed host bits change colour; with each bit the bar splits in two and the counts update | `cse-2005-cs-27` `cse-2007-cs-67` |
| Parts of different sizes | Departments are dropped on the address bar. Largest first fits; smallest first leaves gaps that show in red | `it-2005-cs-76` |
| Subnets and gateways in a drawing | A flood spreads from each cable and stops at routers. Each colour is one subnet; the gateway is the router port of your colour | `it-2008-it-84` `it-2008-it-85` `cse-2022-cs-12` |

**Equal parts.** Borrow $s$ bits: $2^s$ subnets with $2^{h-s} - 2$ hosts each. Old books also drop the first and last subnet
($2^s - 2$). GATE has used both, and the options settle it: in 2007 only 62 subnets stands beside 1022 hosts, in 2005
64 departments need all 64 patterns of 6 bits.

**Different sizes, worked.** 198.51.100.0/24 for 100, 50, 25 and 2 hosts: add 2, go up to a power of two, place the largest first.

| Need | Block | Prefix |
|---|---|---|
| Labs, 100 | 128 | 198.51.100.0/25 |
| Office, 50 | 64 | 198.51.100.128/26 |
| Library, 25 | 32 | 198.51.100.192/27 |
| Link, 2 | 4 | 198.51.100.224/30 |

**Why largest first always works.** Sizes are powers of two in falling order, so what is already placed is a multiple of
every later size. The next free address is therefore always aligned and no gap appears. So a plan exists exactly when the
block sizes add up to at most the whole block. (Checked for all choices of four sizes in a block of 16.)

**Tricks.** Test a plan in this order: aligned, big enough, no overlap. Most options fall at the first. *Fails when* all are
aligned. · To count subnets in a drawing, count router ports and take away one for each router-to-router cable. *Fails when*
more than two routers share one cable.

---

## P4 · CIDR: blocks of any size

- Goal: see at once whether a prefix is valid, give out blocks and join them.
- Traps: `12.20.164.0/20` is not a block, as host bits are set; two neighbours of one size do not always join.

| Category | The animation | PYQs |
|---|---|---|
| Is this a valid block, and what does it hold? | A block of the chosen size slides along the address line and only locks in at multiples of its size | `cse-2024-2-cs-28` |
| Give a customer a block | The provider's bar with its free parts. A request is rounded up, then every place where it may lie lights up | `cse-2012-cs-34` `cse-2020-cs-38` `cse-2026-1-cs-46` |
| Join routes: supernetting | Four routes approach each other on the address line. The pair fuses when the bits before the last agree, else it bounces off | `cse-2022-cs-45` |

**The rule of alignment.** A `/n` holds $2^{32-n}$ addresses and starts at a multiple of that number, since its host bits
are 0. Everything in this lesson follows from this one sentence.

**Joining two blocks.** Let both have size $S$, the first at $iS$. Together they have size $2S$, so the first must start at a
multiple of $2S$: $i$ must be **even**. 198.51.100.0/24 to 198.51.103.0/24 join to 198.51.100.0/22. But 101 and 102 do not join,
although they are neighbours: 101 is odd.

**Any range into prefixes.** From the start, take the largest aligned block that still fits, and repeat. For .5 to .20:
5 prefixes, `/32 /31 /29 /30 /32`. (Never beaten in any range up to 32 addresses.)

**Tricks.** Valid or not: divide the last octet that counts by the block size there. 84 / 8 is not whole, so `84.0/21` is out.
*Fails when* the prefix lies outside the provider's block: check that too (144 is beyond a `/17` from 0). · Range to prefix:
number of addresses is a power of two, and the start is a multiple of it. *Fails when* one of the two is not true: then it takes several prefixes.

---

## P5 · Longest prefix match

- Goal: forward any packet by hand, and say how many addresses or packets each entry really gets.
- Traps: the order of the rows means nothing; the default route is `/0` and matches everything; `68.64/27` ends at 95.

| Category | The animation | PYQs |
|---|---|---|
| Where does this packet go? | The address moves down the table; each row lights the bits it compares and says yes or no; among the yes rows the longest wins | `cse-2004-cs-55` `it-2006-cs-63` `cse-2014-3-cs-26` `cse-2023-cs-55` `cse-2025-1-cs-30` |
| Which addresses does each entry own? | Prefixes as bars stacked over the address line; the student looks from above and sees only the topmost bar at each point | `cse-2015-2-cs-41` `cse-2024-1-cs-48` |
| How a router finds it fast | A binary tree of prefixes. The address walks down bit by bit and remembers the last entry it passed | — |

**Why the longest.** Two prefixes are either nested or completely apart, never half over each other, because both start at
multiples of their sizes. So all matching entries lie one inside the other, and the longest is the most exact statement.

**What an entry owns** is its own block without the longer blocks inside it:

| Entry | Next hop | Block | Owns |
|---|---|---|---|
| 198.51.100.0/22 | R1 | 1024 | 512 |
| 198.51.102.0/23 | R2 | 512 | 384 |
| 198.51.102.128/25 | R3 | 128 | 128 |

198.51.102.200 matches all three and goes to R3. This is also why one customer can leave a joined route: the
provider announces the `/22`, the new provider the longer prefix.

**Tricks.** Begin with the longest prefix and stop at the first yes. *Fails when* you begin at the top of the table instead: rows
are not always sorted. · Write each entry as a range in the octet that matters (64/18 becomes 64 to 127) and just look
where the number falls. *Fails when* entries differ in more than one octet.

---

## P6 · Fragmentation and reassembly

- Goal: write the header of every fragment on any path.
- Traps: the MTU includes the header; ports are only in the first fragment; a UDP datagram has 8 more bytes than its data.

| Category | The animation | PYQs |
|---|---|---|
| Cut for one link | A bar of data under a ruler marked every 8 bytes. The cutter moves back to the last mark that fits. Length, MF and offset appear under each piece | `cse-2014-3-cs-28` `cse-2015-2-cs-52` `cse-2016-1-cs-53` `cse-2018-cs-54` `cse-2025-2-cs-13` |
| Cut again on the next link | Pieces travel to a narrower link; each is cut alone; offsets still count from the original start | `cse-2004-cs-56` `cse-2004-cs-57` `it-2004-it-87` `cse-2024-1-cs-55` `cse-2025-1-cs-47` |
| Read one fragment | A single fragment arrives. From MF and offset it takes its place in an empty strip, and first and last byte are read off | `cse-2013-cs-37` |
| Who cuts, who joins, and what if one is lost? | Pieces take different roads and arrive in mixed order; holes close. Then one is lost, the timer ends and all are thrown away | `cse-2020-cs-15`* `cse-2021-1-cs-45` `cse-2024-2-cs-18` |

\* placed in P1 and only mentioned here.

**Why units of 8.** Total length has 16 bits, the offset only 13. So one step of the offset must be worth 2^16 / 2^13 = 8 bytes,
and every piece except the last must hold a multiple of 8.

**The method.** With data $D$, header $H$ and link MTU $M$: the step is $s = 8\lfloor (M-H)/8 \rfloor$. Piece $i$ starts at byte $i s$,
its offset field is $i s / 8$, and MF is 1 for all but the last.

**Worked, and used in the main animation.** Datagram of 3,820 bytes, MTU 1,400. $D$ = 3,800, room 1,380, so $s$ = 1,376.
(Total length, MF, offset): (1396, 1, 0) (1396, 1, 172) (1068, 0, 344). Check: 344 × 8 + 1048 = 3800.

Then a link with MTU 700, step 680. Each piece is cut alone:
(700, 1, 0) (700, 1, 85) (36, 1, 170) (700, 1, 172) (700, 1, 257) (36, 1, 342) (700, 1, 344) (388, 0, 429).
Two of these carry only 16 bytes. Cutting once for 700 gives 6 fragments, cutting twice gives 8 fragments. **MF stays 1** on the last cut of a piece
that was not itself the last.

**How many? The usual formula is slightly wrong.** Books write $\lceil D/s \rceil$. But the **last** piece may use all of the room, also
when that is no multiple of 8. Exactly: 1 when $D \le M-H$, otherwise

$$n = 1 + \left\lceil \frac{D - (M - H)}{s} \right\rceil$$

A 2776-byte datagram with MTU 1,400 needs 2 fragments, not the 3 of the usual formula. No past question depends on it.
The lesson teaches the usual formula, then this case as its trap.

**Useful data rate.** Fragments cost $(n-1)H$ extra bytes, so useful rate = link rate × data / all bytes: 512 × 180 / 260 = 354.5 kb/s.

**One lost piece loses all.** If each fragment is lost with 1%, a datagram of three is lost with 1 − 0.99³ = 0.0297, almost 3%.
IP does not send again. TCP must send the whole segment.

**Reassembly.** Pieces belong together when source, target, protocol and identification agree. The one with MF = 0 gives the
total size: 8 × offset + its data. The datagram is ready when no hole is left, in whatever order they came.

**Tricks.** Offset of the third fragment is 2 × s / 8: never write the first two. *Fails when* a second link cuts again. · First or
last byte question: 8 × offset, then add length minus 4 × HLEN minus 1. *Fails when* you take 20 for a header with options.

---

## P7 · ARP: from an IP address to a MAC address

- Goal: write both addresses on every link of a path.
- Traps: nobody asks for the MAC of a far host; the reply is not a broadcast; a switch is never an address.

| Category | The animation | PYQs |
|---|---|---|
| Which addresses on which link? | One packet over three links. The IP pair stays, the MAC pair is peeled off and put on anew at every router. The student fills in the four addresses | `cse-2024-2-cs-13` |
| Request and reply | The question floods all ports; every host opens it; one answers; both caches fill. The 28 bytes are shown field by field, with the unknown MAC as zeros | `cse-2005-cs-24` `cse-2019-cs-29` `cse-2021-1-cs-8` `cse-2025-2-cs-6` |
| Which protocol turns what into what? | Four machines with an input and an output slot: DNS, ARP, RARP, DHCP. Wrong inputs fall through | `cse-2016-1-cs-24` |

**Explained.** IP says where the packet ends. The link needs to know who takes it **now**. ARP closes this gap, one link at a time.

**The steps.** 1. AND with my mask: is the target near? 2. Near: ask for its MAC. Far: ask for the gateway's. 3. Look in the
cache. 4. Broadcast “who has this IP address?”, with my own pair inside. 5. The owner answers me alone. 6. I keep the pair for a while.

**Why it is not carried in IP.** ARP must work before a frame can be sent to anyone, so it travels directly in the
Ethernet frame (type `0x0806`). An ARP packet has 28 bytes, so 18 bytes of padding fill the frame to 46.

**Count the ARPs.** On a path with $r$ routers and empty caches, each of the $r+1$ links needs one exchange. The answer comes
back without any, since each request already told the other side its pair.

**Tricks.** Destination IP: the end. Destination MAC: the next layer-3 box. *Fails when* a NAT stands in between: then an IP address changes too.

---

## P8 · ICMP, ping and traceroute

- Goal: name the message and who sends it, for every way a packet can fail.
- Traps: a closed TCP port gives a TCP reset, not ICMP; no error message is ever sent about an error message.

| Category | The animation | PYQs |
|---|---|---|
| Which message, and from whom? | A packet meets one of six troubles: no route, host silent, closed port, TTL 0, DF set and link too narrow, a piece missing. The box that notices it writes the message | `it-2006-cs-69` |
| Ping and traceroute | TTL 1, 2, 3: each packet dies one router further and a line is added to the list; the target answers differently, and so it ends | `it-2005-cs-26` |
| Find the smallest MTU of a path | A big packet with DF set hits narrow links; each sends back its MTU; the next try fits | — |

| Trouble | Message | Sent by |
|---|---|---|
| No route | Type 3, code 0 | Router |
| Host does not answer ARP | Type 3, code 1 | Last router |
| UDP port closed | Type 3, code 3 | Target |
| Too big and DF set | Type 3, code 4 | Router before the narrow link |
| TTL reaches 0 | Type 11, code 0 | That router |
| Fragments missing at the end of the timer | Type 11, code 1 | Target |
| Ping | Type 8, answer type 0 | Host, target |

**Why the message carries the IP header and 8 bytes of data.** Those 8 bytes hold the ports of TCP or UDP, so the sender knows
which program to tell. ICMP travels **inside** IP (protocol 1) but belongs to the network layer.

**When none is sent** (RFC 1122): about an ICMP error, a broadcast or multicast, or any fragment but the first. Otherwise one bad packet could
set off a storm.

**Flaw to say plainly.** `it-2005-cs-26`: C is the best option, but its words are loose. Routers send “time exceeded”, not a
“reply”, and only the trick with TTL 1, 2, 3 puts them in order.

**Tricks.** Ask who notices the trouble: that box sends the message. *Fails when* the thing that failed is TCP: it speaks for itself.

---

## P9 · DHCP and NAT

- Goal: give both addresses of every DHCP message, and follow a packet through a NAT both ways.
- Traps: the Request is broadcast; DHCP uses UDP 67 and 68; a NAT changes the source on the way out and the target on the way in.

| Category | The animation | PYQs |
|---|---|---|
| The four messages | Two servers hear one Discover and both offer; the Request names one; the other takes its offer back. Every message shows its four addresses and ports | `cse-2026-2-cs-12` |
| Keeping the address, and servers far away | A lease as a bar that runs down: at 50% ask the server, at 87.5% ask anybody, at 100% stop. A relay carries the broadcast over a router | — |
| What does the NAT rewrite? | A packet goes out and its answer comes in; the changed fields flip, the row lights | `cse-2024-1-cs-21` |
| The NAT table and its limits | Two laptops use the same port; the table gives them different ones. A packet from outside without a row is dropped | — |

**The four messages.** The client has no address, so it uses 0.0.0.0 as source and 255.255.255.255 as target.

| Message | From | To | Why |
|---|---|---|---|
| Discover | 0.0.0.0:68 | 255.255.255.255:67 | The client knows neither itself nor a server |
| Offer | server:67 | client:68, unicast or broadcast | The client's broadcast flag decides |
| Request | 0.0.0.0:68 | 255.255.255.255:67 | All servers must hear which offer was taken |
| Ack | server:67 | client:68, as for the Offer | Now the address may be used |

Textbooks often draw Offer and Ack as broadcasts. The standard (RFC 2131) sends them to the client alone unless its flag asks for a
broadcast. The lesson says both. The Ack also brings mask, gateway, DNS server and lease time.

**Lease.** An 8-hour lease is renewed after 4 hours (0.5) by unicast, and after 7 hours (0.875) by broadcast.

**NAT with ports, worked.** 192.168.10.37 and .38 both use port 5000 to 198.51.100.80:443. The NAT has 203.0.113.9.

| Inside | Outside |
|---|---|
| 192.168.10.37:5000 | 203.0.113.9:40001 |
| 192.168.10.38:5000 | 203.0.113.9:40002 |

The answer to port 40002 finds the second row and becomes 192.168.10.38:5000. For port 41000 there is no row: dropped.

**What changes on the way out:** source address, so the IP checksum; source port, so the TCP or UDP checksum, which also covers the addresses.
TTL falls as at any router. The length stays.

**How many connections?** A port has 16 bits, so one public address gives at most 65,536 rows for one protocol **towards the
same server and port**. Questions usually mean this simple count.

**Tricks.** Out: source. In: destination. *Fails when* a fixed row lets outsiders in (port forwarding): then the first packet comes from outside and its target is changed first.

---

## Flawed questions, to be said beside them

| Question | What to know |
|---|---|
| `cse-2014-2-cs-25` | Key 26 also counts the receiver. Five routers alone give 27; a real receiver does not lower the TTL |
| `cse-2003-cs-82` | 255.255.31.0 has gaps in its ones. Such a mask is not allowed today, but the AND still works |
| `it-2005-cs-76` | The question says 204.204.201.0, all options say 204.204.204.0: a misprint |
| `cse-2005-cs-27`, `cse-2007-cs-67` | Opposite customs about the first and last subnet; the options decide |
| `it-2004-it-87` | “Excluding overhead” matters. With the 20 bytes inside the limit the answer would be 140, which is no option |
| `it-2005-cs-26` | See P8 |

## What this part needs from the course base

1. Chapter numbers and folders, and whether nine lessons fit the plan.
2. The common network, with the addresses above or its own.
3. A **path scene**: boxes joined by links, a packet that travels, is copied, cut or dropped, and shows its fields while it does.
4. A **header drawing**: named fields in 32-bit rows, with single fields lit, and “before and after” over each other.

This part draws three things itself, which nobody else needs: the 32-bit address with a movable mask edge, the address
line with aligned blocks, and the 8-byte ruler for cutting.

## Sources, for facts only

RFC 791 (IP), 826 (ARP), 792 and 1122 (ICMP), 1624 (checksum update), 2131 (DHCP), 3021 (`/31`), 3022 (NAT), 4632 (CIDR); Kurose and Ross,
*Computer Networking*, chapter 5; Tanenbaum and Wetherall, *Computer Networks*, chapter 6; Forouzan, *Data Communications and
Networking*. Checked against the text so far: 791, 1122, 1624, 2131. The others are to be checked before a lesson that rests on them ships.
All words, examples and drawings are our own.
