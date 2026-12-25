---
id: cn-revision
subject: cn
chapter: revision
title: "The whole subject on one page"
order: 1
prerequisites: [layer-jobs, crc, sliding-window, csma-cd, subnetting, fragmentation, shortest-paths, tcp-connection, congestion-control]
pyq_topics: []
est_minutes: 100
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and questions. Every answer is worked out by _checks/cn/ch15_practice.py and ch15_tricks.py."
  - "Each fact is proved in its own chapter's checks."
updated: "2026-12-24"
---

It is the week before the exam. You have learned all of it once, and now it lies in your head like the parts of a clock on a table. This page puts the
parts together again.

1. **First moves.** What to do in the first ten seconds of each kind of question.
2. **Six pictures** that carry most of the subject: the question, one link, five ways to share it, a block of addresses, one packet on its way, one TCP window.
3. **Two mixed tests**, at the pace of the exam.

If a line of a table tells you nothing, follow its link. The lesson starts from zero.

## First moves on a link

:::table{#first-link title="Physical and data link layer" depth="quick"}
| The question says | First move |
|:--|:--|
| levels, bandwidth, noise | [Nyquist without noise, Shannon with it, then the smaller](lesson:channel-capacity) |
| how long until it arrives? | [draw one packet, then add one step for each more](lesson:store-and-forward) |
| a flag inside the data | [count the ones in a row](lesson:framing) |
| how many errors are found? | [find the smallest distance](lesson:hamming-distance) |
| a remainder | [append zeros: the degree, not the length](lesson:crc) |
| efficiency, one frame at a time | [work out a](lesson:stop-and-wait) |
| window or sequence bits | [cycle in frames first, bits last](lesson:sliding-window) |
| which frames go again? | [write down what the receiver keeps](lesson:go-back-n) |
| smallest frame, longest cable | [a round trip in bits](lesson:csma-cd) |
| who sends first after a collision? | [make the grid of all picks](lesson:backoff-and-efficiency) |
| stations that cannot hear each other | [draw the circles](lesson:wireless-csma-ca) |
| ports, tables, loops | [let the switch learn, frame by frame](lesson:hubs-and-switches) |
:::

## First moves in the Internet

:::table{#first-net title="Network, transport and application layer" depth="quick"}
| The question says | First move |
|:--|:--|
| an address and a mask | [find the octet in which the mask ends](lesson:subnetting) |
| which way does it go? | [try the longest prefix first](lesson:forwarding) |
| join these blocks | [check size, neighbours and the start](lesson:cidr) |
| MTU, offset, fragments | [take the header off, then a multiple of 8](lesson:fragmentation) |
| which address changes? | [MAC at each router, IP only at a NAT](lesson:nat) |
| a table after one round | [use only the old tables](lesson:distance-vector) |
| shortest paths, in which order? | [fix the smallest open one](lesson:shortest-paths) |
| sequence and ACK numbers | [name the next byte](lesson:tcp-segment) |
| states, SYN, FIN | [draw both sides](lesson:tcp-connection) |
| cwnd after some rounds | [one row for each round trip](lesson:congestion-control) |
| time to load a page | [count round trips, then turn them into time](lesson:http) |
| who can read or forge this? | [ask which key did it](lesson:secret-and-public-keys) |
:::

## What does the question show?

**Picture it:** you open the paper, and the first question is seven lines long. Many start to calculate. A few first ask: **which chapter is this?**

Look at what is printed before you read what is asked. Six signs, in a fixed order. The first yes names the topic.

:::machine{#fig-signs spec="cn-15-signs" depth="quick"}
:::

**Rule:** address, cwnd, costs, rate and time, bits, only words. Stop at the first yes.

::::example{#ex-signs level="easy" title="Three questions, no calculation" depth="quick"}
Name the topic. (1) “Routers P, Q and R exchange distance vectors. The cost of P–Q rises to 9.” (2) “The data 1101011011 is sent with the generator 10011.” (3) “Which layer opens a connection between two programs?”

:::step{why="Costs come before rates and bits in the list."}
(1) Routing.
:::

:::step{why="There is no rate and no time, but a row of bits."}
(2) Errors and codes. (3) Only words: layers.
:::

:::answer
Routing, error control, layers.
:::
::::

**Spot it:** every question, in its first ten seconds.

:::trick{#trick-last title="Read the last sentence first" depth="quick"}
It often asks for one number. Then leave out everything that this number does not need.

- **Works when:** the last sentence names one value: a time, a count, an address.
- **Fails when:** it says “which of these are true?”. Then each statement needs its own look.
- **Example:** “How many hosts fit in the network of 172.20.14.9/22?” needs only the 22: $2^{10} - 2 = 1022$.
:::

::::example{#ex-sat view="row" level="easy" title="A satellite and a window" adds="a window does not mean TCP" depth="quick"}
64 kbps, 270 ms one way, frames of 1,000 bits. How large must the window be so that the sender never waits?

:::step{why="No cwnd is named, but a rate and a time are: one link."}
$T_t = 1000 / 64 = 15.625$ ms
:::

:::step{why="The cycle, counted in frames."}
$1 + 540 / 15.625 = 35.56$
:::

:::answer
**36** frames.
:::

:::machine{#fig-ex-sat spec="cn-15-ex-sat" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="medium" title="Two signs in one question" adds="the first sign wins, the second only turns rounds into time" depth="quick"}
cwnd is 8 MSS and ssthresh 64 MSS. The RTT is 20 ms on a 10 Mbps link. When does cwnd reach 32 MSS?

:::step{why="cwnd stands before the rate in the list: TCP."}
Below ssthresh the window doubles: 8, 16, 32.
:::

:::step{why="Two rounds, and each takes one RTT."}
$2 \times 20$
:::

:::answer
After **40 ms**. The 10 Mbps are not needed.
:::

:::machine{#fig-ex-both spec="cn-15-ex-both" depth="quick"}
:::
::::

::::example{#ex-need view="row" level="gate" title="What is not needed?" adds="finding the numbers that are only decoration" depth="quick"}
A host with the address 10.7.3.9/19 sends 10 datagrams of 3,000 bytes over a 100 Mbps link with an MTU of 1,500 bytes. How many addresses for hosts has its network?

:::step{why="The last sentence asks for one number, and it belongs to the prefix."}
$32 - 19 = 13$ host bits
:::

:::step{why="Leave out the network and the broadcast address."}
$2^{13} - 2$
:::

:::answer
**8190**. The datagrams, the MTU and the rate play no part.
:::
::::

:::practice{id="nx-cn-15-01-q01" view="row" title="Which numbers do you need?" depth="quick"}
:::

## One link, every number

**Picture it:** two machines and a wire. All questions about delays, efficiency, windows, sequence numbers and the smallest frame look at this one picture. They only ask for a
different length in it.

:::machine{#fig-link spec="cn-15-link" depth="quick"}
:::

**Rule:** first $T_t$ and $T_p$, then $a = T_p / T_t$. One cycle is $1 + 2a$ frames long, and everything else follows from it.

::::example{#ex-chain level="medium" title="From three numbers to all answers" depth="quick"}
Frames of 8,000 bits, 4 Mbps, 5 ms one way. Find the efficiency of Stop-and-Wait, the full window, and its sequence bits.

:::step{why="4 Mbps are 4,000 bits in a millisecond."}
$T_t = 2$ ms, $a = 2.5$
:::

:::step{why="The cycle holds 1 + 5 frames."}
Efficiency $1/6 = 16.7\%$, full window 6
:::

:::step{why="Go-Back-N needs 7 numbers, Selective Repeat 12."}
3 bits and 4 bits
:::

:::answer
**16.7%**, a window of **6**, and **3** or **4** bits.
:::
::::

**Spot it:** a size, a rate and a time or a distance.

:::trick{#trick-cycle title="Count the cycle in frames" depth="quick"}
Find $c$, the length of one cycle divided by $T_t$. Then $W$ frames use the share $W/c$, never more than 1.

- **Works when:** every frame takes the same time.
- **Fails when:** the ACK has a size and you still take $c = 1 + 2a$. Add its time to the cycle first.
- **Example:** $T_t = 1$ ms, 4 ms one way, ACK 1 ms: $c = 1 + 8 + 1 = 10$. A window of 4 gives 40%.
:::

::::example{#ex-equal view="row" level="easy" title="As long on the way as at the sender" adds="a = 1 gives one third, not one half" depth="quick"}
1,000 bits, 1 Mbps, 1 ms one way. Efficiency of Stop-and-Wait, and the full window?

:::step{why="Sending takes 1 ms too."}
$a = 1$, cycle $= 3$ frames
:::

:::answer
**33.3%**, and a window of **3**.
:::

:::machine{#fig-ex-equal spec="cn-15-ex-equal" depth="quick"}
:::
::::

::::example{#ex-full view="row" level="medium" title="A window for a longer link" adds="the two protocols need different numbers for one window" depth="quick"}
20,000 bits, 10 Mbps, 4 ms one way. The full window, and the bits for both protocols?

:::step{why="10,000 bits in a millisecond."}
$T_t = 2$ ms, $a = 2$, window 5
:::

:::step{why="Go-Back-N: 6 numbers. Selective Repeat: 10."}
$2^3 = 8$ and $2^4 = 16$ are enough.
:::

:::answer
Window **5**. **3** bits and **4** bits.
:::

:::machine{#fig-ex-full spec="cn-15-ex-full" depth="quick"}
:::
::::

::::example{#ex-bits view="row" level="gate" title="The field is given, not the window" adds="here the bits limit the speed" depth="quick"}
The field has 3 bits, and $a = 5$. How busy is the link with Go-Back-N, and with Selective Repeat?

:::step{why="The largest windows for 3 bits."}
$2^3 - 1 = 7$ and $2^2 = 4$
:::

:::step{why="The cycle holds 11 frames."}
$7/11$ and $4/11$
:::

:::answer
**63.6%** and **36.4%**.
:::
::::

:::practice{id="nx-cn-15-01-q02" view="row" title="From one link to a window" depth="quick"}
:::

## Five ways to use a link

**Picture it:** a link gets longer, or faster. Which way of using it suffers? Each way waits for something, and what it waits for decides how fast it falls.

:::machine{#fig-compare spec="cn-15-compare" depth="quick"}
:::

**Rule:** ask what is waited for. Stop-and-Wait: every ACK. A window: nothing, while it is large enough. CSMA/CD: the news of a collision. ALOHA: nothing at all, so $a$
does not touch it, and many frames are lost.

::::example{#ex-tenth level="medium" title="A short cable" depth="quick"}
$a = 0.1$. Give the efficiency of Stop-and-Wait, of CSMA/CD at $1/(1 + 6.44a)$, and of slotted ALOHA at its best.

:::step{why="One cycle is 1 + 0.2 frames."}
$1/1.2 = 83.3\%$
:::

:::step{why="Collisions cost more than the wait for one ACK."}
$1/1.644 = 60.8\%$
:::

:::step{why="No a here."}
$1/e = 36.8\%$
:::

:::answer
**83.3%**, **60.8%**, **36.8%**.
:::
::::

**Spot it:** two protocols and one link, or “what happens to the efficiency if …”.

:::trick{#trick-ceiling title="Look for the ceiling first" depth="quick"}
A window reaches 100% up to $1 + 2a = W$. ALOHA never passes 36.8% or 18.4%. This alone kills most options.

- **Works when:** the question asks which is possible, or which is larger.
- **Fails when:** it asks for the throughput **for one host**. Divide by the number of hosts first.
- **Example:** “Pure ALOHA carries 25% of the time”: impossible, for every load.
:::

::::example{#ex-just view="row" level="easy" title="A window that is just large enough" adds="the border case still gives everything" depth="quick"}
$a = 0.5$, window 2. The efficiency, and that of Stop-and-Wait?

:::step{why="The cycle holds 1 + 1 = 2 frames."}
$2/2$ and $1/2$
:::

:::answer
**100%** and **50%**.
:::

:::machine{#fig-ex-just spec="cn-15-ex-just" depth="quick"}
:::
::::

::::example{#ex-far view="row" level="medium" title="The same five on a long link" adds="a long link hurts CSMA/CD most" depth="quick"}
$a = 4$, window 7. Efficiency of the window, of Stop-and-Wait and of CSMA/CD?

:::step{why="Cycle: 9 frames."}
$7/9 = 77.8\%$, $1/9 = 11.1\%$
:::

:::step{why="$1 + 6.44 \times 4 = 26.76$"}
$1/26.76 = 3.7\%$
:::

:::answer
**77.8%**, **11.1%**, **3.7%**. Now even ALOHA is better than the last two.
:::

:::machine{#fig-ex-far spec="cn-15-ex-far" depth="quick"}
:::
::::

::::example{#ex-rate view="row" level="gate" title="Ten times as fast" adds="the efficiency falls, the throughput does not" depth="quick"}
CSMA/CD at 10 Mbps has $a = 0.1$. The rate becomes 100 Mbps, everything else stays. What happens to the throughput?

:::step{why="a grows ten times."}
$1/1.644$ becomes $1/7.44$: 60.8% and 13.4%
:::

:::step{why="Throughput is efficiency times rate."}
6.08 Mbps and 13.4 Mbps
:::

:::answer
It grows, but only by the factor **2.2**.
:::
::::

:::practice{id="nx-cn-15-01-q03" view="row" title="Who suffers from a longer cable?" depth="quick"}
:::

## An address and its block

**Picture it:** a town in which every street has 16 houses, and the street begins at a multiple of 16. If you know the house number, you know the street: divide, and drop the rest. A
subnet is such a street.

:::machine{#fig-block spec="cn-15-block" depth="quick"}
:::

**Rule:** blocks begin at multiples of $256 - \text{mask octet}$. Host bits 0: the network. Host bits 1: the broadcast.

::::example{#ex-block level="medium" title="A /21, start to end" depth="quick"}
A host has the address 10.9.203.3/21. Find the network, the broadcast address and the number of hosts.

:::step{why="16 + 5 bits: the mask ends in octet 3, and its value is 248."}
The step is $256 - 248 = 8$.
:::

:::step{why="The multiple of 8 that is not above 203."}
$25 \times 8 = 200$: network 10.9.200.0
:::

:::step{why="The block ends one before the next multiple."}
$208 - 1 = 207$: broadcast 10.9.207.255
:::

:::answer
10.9.200.0, 10.9.207.255, and $2^{11} - 2 = $ **2046** hosts.
:::
::::

**Spot it:** an address with a mask or a slash.

:::trick{#trick-divide title="Divide by the step, drop the rest" depth="quick"}
Octet ÷ step, without the rest, times the step: that is the network octet.

- **Works when:** you take the octet in which the mask ends.
- **Fails when:** you take the last octet out of habit. For 172.16.75.9/20 it is the 75 that counts, not the 9.
- **Example:** 75 ÷ 16 = 4, and $4 \times 16 = 64$: network 172.16.64.0.
:::

::::example{#ex-small view="row" level="easy" title="A block of sixteen" adds="the mask ends in the last octet" depth="quick"}
192.168.1.77/28: first and last address of its network?

:::step{why="The step is 16."}
$77 \div 16 = 4$, and $4 \times 16 = 64$
:::

:::answer
**.64** and **.79**, with 14 hosts between them.
:::

:::machine{#fig-ex-small spec="cn-15-ex-small" depth="quick"}
:::
::::

::::example{#ex-third view="row" level="medium" title="The mask ends in the third octet" adds="a whole octet stands behind the border" depth="quick"}
10.4.130.77/18: network and broadcast address?

:::step{why="The mask octet is 192, so the step is 64."}
$130 \div 64 = 2$: 128
:::

:::step{why="Behind the border all host bits are 0, then 1."}
$128 + 64 - 1 = 191$
:::

:::answer
**10.4.128.0** and **10.4.191.255**.
:::

:::machine{#fig-ex-third spec="cn-15-ex-third" depth="quick"}
:::
::::

::::example{#ex-two-masks view="row" level="gate" title="Two hosts, two opinions" adds="each host asks its own mask" depth="quick"}
A is 172.16.79.200/20, B is 172.16.80.1/19. Does A send to B directly? Does B send to A directly?

:::step{why="A uses steps of 16."}
79 lies in 64–79, and 80 does not: A sends to its router.
:::

:::step{why="B uses steps of 32."}
80 lies in 64–95, and 79 does too: B sends directly.
:::

:::answer
A: **no**. B: **yes**.
:::
::::

:::practice{id="nx-cn-15-01-q04" view="row" title="The last host of a block" depth="quick"}
:::

## One packet on its way

**Picture it:** a letter in an envelope. At each post office the letter goes into a new bag with a new label for the next stretch. The envelope stays closed. The bag is the
**frame**, the envelope is the **IP packet**.

:::machine{#fig-hops spec="cn-14-hops" depth="quick"}
:::

**Rule:** at each router the frame is new: both MAC addresses and the CRC change, TTL goes down by 1, and so the header checksum changes. The IP addresses stay, except at
a NAT.

::::example{#ex-hops level="medium" title="Three routers" depth="quick"}
A packet leaves with TTL 64 and passes 3 routers and 2 switches. No NAT. How many different frames carry it, and which TTL arrives?

:::step{why="Each router opens the frame and builds a new one. A switch passes it on."}
$3 + 1 = 4$ frames
:::

:::step{why="Only routers take 1 away."}
$64 - 3$
:::

:::answer
**4** frames, TTL **61**.
:::
::::

**Spot it:** “which address”, “how many times”, TTL, or a drawing with switches and routers.

:::trick{#trick-routers title="Count only the routers" depth="quick"}
$r$ routers: $r + 1$ frames, $r$ taken from the TTL, $r + 1$ pairs of MAC addresses.

- **Works when:** every machine in the drawing is a host, a switch or a router.
- **Fails when:** a layer-3 switch forwards between subnets. For this packet it is a router.
- **Example:** 4 routers and 5 switches: 5 frames.
:::

::::example{#ex-near view="row" level="easy" title="Only a switch between them" adds="without a router nothing changes" depth="quick"}
Two hosts of one subnet with a switch between them. What changes in the frame on the way?

:::step{why="A switch reads the frame and builds nothing."}
MAC addresses, TTL and CRC stay.
:::

:::answer
**Nothing.**
:::

:::machine{#fig-ex-near spec="cn-15-ex-near" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="medium" title="The way back" adds="source and target change places at once" depth="quick"}
The server answers. Which two IP addresses does the packet carry on its way to the home router, which runs a NAT?

:::step{why="The server saw the public address of the NAT, never the private one."}
It answers to that.
:::

:::answer
From the **server** to the **public address of the NAT**. The NAT writes the private one back in.
:::

:::machine{#fig-ex-back spec="cn-15-ex-back" depth="quick"}
:::
::::

::::example{#ex-trace view="row" level="gate" title="Which router answers?" adds="TTL turned into a measuring tool" depth="quick"}
Between two hosts stand 5 routers. A probe leaves with TTL 3. Who answers, and what did the TTL field hold on the link in front of it?

:::step{why="Each router takes 1 away, and at 0 the packet is dropped."}
$3 \to 2 \to 1 \to 0$
:::

:::step{why="The third router gets it with 1."}
It sends back “time exceeded”.
:::

:::answer
**Router 3**. On the link before it the TTL was **1**.
:::
::::

:::practice{id="nx-cn-15-01-q05" view="row" title="Frames, switches and routers" depth="quick"}
:::

## One TCP window

**Picture it:** you do not know how much the road carries. So you double your load while all goes well, become careful near the place where it went wrong last time, and step back at
the first trouble.

:::machine{#fig-two spec="cn-11-two" depth="quick"}
:::

**Rule:** below ssthresh times 2 for each RTT, from there plus 1. A loss sets ssthresh to half of the window. After a **timeout** cwnd is 1. After **three duplicates** Reno goes
on at the half, Tahoe at 1.

::::example{#ex-window level="medium" title="Eight rounds" depth="quick"}
cwnd starts at 1 MSS, and ssthresh is 8. In the round with cwnd = 10 three duplicates arrive (Reno). Write the first eight windows.

:::step{why="Double up to 8, then one more each time."}
1, 2, 4, 8, 9, 10
:::

:::step{why="Half of 10, and then one more."}
5, 6
:::

:::answer
1, 2, 4, 8, 9, 10, **5**, **6**.
:::
::::

**Spot it:** cwnd, ssthresh, MSS, “three duplicate ACKs”, “timeout”.

:::trick{#trick-jumps title="Count jumps, not rounds" depth="quick"}
From $w$ to ssthresh: how often must you double? From there on: just the difference.

- **Works when:** the window hits ssthresh exactly, or is cut down to it.
- **Fails when:** the question starts to count at the segment in which the loss is noticed. Read which round is number 1.
- **Example:** From 1 to 40 with ssthresh 32: 5 doublings and 8 steps, so 13 RTT.
:::

::::example{#ex-reno view="row" level="easy" title="Three duplicates at 16" adds="Reno skips slow start" depth="quick"}
ssthresh is 32. At cwnd = 16 three duplicates arrive. The next three windows in Reno?

:::step{why="Half of 16, and no slow start."}
ssthresh = 8, cwnd = 8
:::

:::answer
**8, 9, 10**.
:::

:::machine{#fig-ex-reno spec="cn-15-ex-reno" depth="quick"}
:::
::::

::::example{#ex-tahoe view="row" level="medium" title="A timeout at 16" adds="the same window, back to the start" depth="quick"}
The same connection, but the timer runs out at 16. The next six windows?

:::step{why="ssthresh = 8, cwnd = 1."}
1, 2, 4, 8, then 9, 10
:::

:::answer
**1, 2, 4, 8, 9, 10**.
:::

:::machine{#fig-ex-tahoe spec="cn-15-ex-tahoe" depth="quick"}
:::
::::

::::example{#ex-round view="row" level="gate" title="Back at the old window" adds="the real cost of one timeout" depth="quick"}
MSS is 2 KB, the RTT 10 ms. A timeout happens at cwnd = 32 KB. After how long is cwnd 32 KB again, counted from the restart?

:::step{why="Count in segments: 16. Half of it is 8."}
1, 2, 4, 8: three RTT
:::

:::step{why="Then one more for each RTT."}
from 8 to 16: eight RTT
:::

:::answer
$11 \times 10 = $ **110 ms**.
:::
::::

:::practice{id="nx-cn-15-01-q06" view="row" title="After the timeout" depth="quick"}
:::

## Two mixed tests

**Picture it:** a relay race. Nobody runs the whole way. Each runner runs one part and hands on the stick. The hardest questions of the paper are such races: one part from
TCP, one from the link, and a number is handed over.

:::machine{#fig-chain spec="cn-15-chain" depth="quick"}
:::

**Rule:** cut where the unit changes. What one part gives, the next part needs.

::::example{#ex-mixed level="medium" title="Three chapters in one question" depth="quick"}
A datagram of 3,020 bytes (header 20) meets an MTU of 1,520 bytes. Each frame adds 18 bytes. The link has 1 Mbps. How long does the router send?

:::step{why="IP: data in multiples of 8. 1500 is none."}
$1496 + 1496 + 8$: 3 fragments
:::

:::step{why="Layers: each piece has a header and a frame."}
$3000 + 3 \times 38 = 3114$ bytes
:::

:::step{why="One link: bits by rate."}
$3114 \times 8 / 1000$
:::

:::answer
**24.912 ms**.
:::
::::

**Spot it:** the numbers belong to two chapters, and the answer has the unit of the last one.

:::trick{#trick-cut title="Cut at the unit" depth="quick"}
Write the units in a row, such as segments, rounds, ms. Each step from one unit to the next is a small question that you know.

- **Works when:** one part has to end before the next can begin.
- **Fails when:** both happen at the same time. Then the slower one counts, and nothing is added.
- **Example:** a window allows 5 Mbps and the link 2 Mbps: the file goes at 2 Mbps, not at 7.
:::

::::example{#ex-page view="row" level="easy" title="A name, then a page" adds="one after the other: the times add up" depth="quick"}
The name lookup takes 30 ms, the RTT to the server is 40 ms. When is a small page there, over a new connection?

:::step{why="Lookup, then the connection, then request and page."}
$30 + 40 + 40$
:::

:::answer
After **110 ms**.
:::

:::machine{#fig-ex-page spec="cn-15-ex-page" depth="quick"}
:::
::::

::::example{#ex-limit view="row" level="medium" title="Who is the brake?" adds="at the same time: the smaller rate counts" depth="quick"}
The TCP window is 64,000 bytes, the RTT 100 ms, the link 10 Mbps. How fast does a long file go?

:::step{why="One window for each round trip."}
$512{,}000 / 0.1 = 5.12$ Mbps
:::

:::step{why="The link could do more."}
$\min(5.12, 10)$
:::

:::answer
**5.12 Mbps**.
:::

:::machine{#fig-ex-limit spec="cn-15-ex-limit" depth="quick"}
:::
::::

::::example{#ex-pack view="row" level="gate" title="Frames with a CRC, one at a time" adds="the useful bits are only a part of each frame" depth="quick"}
8,000 bits of data go in frames with 1,000 data bits, 8 bits of header and a CRC-16. Stop-and-Wait, 1 Mbps, 1 ms one way. When is the last ACK back?

:::step{why="Each frame has 1000 + 8 + 16 bits."}
$T_t = 1.024$ ms
:::

:::step{why="8 frames, and each needs a whole cycle."}
$8 \times (1.024 + 2)$
:::

:::answer
After **24.192 ms**.
:::
::::

Ten questions in each test, as in the paper: first those for one mark, then those for two. For each mistake you get the lesson to open again.

::::mock{#test-1 title="Test 1" minutes="27" depth="quick"}
:::practice{id="nx-cn-15-01-q07" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q08" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q09" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q10" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q11" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q12" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q13" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q14" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q15" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q16" view="row" title="Question 10" depth="quick"}
:::
::::

::::mock{#test-2 title="Test 2" minutes="27" depth="quick"}
:::practice{id="nx-cn-15-01-q17" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q18" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q19" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q20" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q21" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q22" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q23" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q24" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q25" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-cn-15-01-q26" view="row" title="Question 10" depth="quick"}
:::
::::

:::summary{#summary title="On one screen" depth="quick"}
- Name the topic by what is printed. Then read the last sentence.
- One link: $T_t$, $T_p$, $a$, and a cycle of $1 + 2a$ frames.
- Ask of every method what it waits for.
- A block begins at a multiple of $256 - $ mask octet.
- Router: new frame, TTL − 1. Switch: nothing. NAT: new IP address and port.
- TCP: double, add, halve. A timeout starts again at 1.
:::

Next: [Every formula, and where it comes from](lesson:cn-formulas).
