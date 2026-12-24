---
id: ip-header
subject: cn
chapter: ip-packets
title: The IPv4 header
order: 1
prerequisites: [subnetting]
pyq_topics: [cn/ip]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 791 (header, options, TTL), RFC 1624 (checksum update) and RFC 1812, and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-24"
---

Twenty bytes stand in front of every packet. After this lesson you can say what each field is for, who reads it, which ones a router
changes, and how the header checks itself.

Scope: **GATE 2027** (IPv4). Asked almost every year.

## What is in the header?

**Spot it:** a field and a question about it, or a header in hexadecimal.

Do not learn the fields by heart. Ask who needs each one: routers on the way, or the target.

:::machine{#fig-fields spec="cn-07-fields" depth="quick"}
:::

:::theorem{#rule-header-length name="Three fields, three units"}
HLEN counts **4 bytes**, total length counts **1 byte**, the offset counts **8 bytes**.

Header = $4 \times \text{HLEN}$, and data = total length $- 4 \times \text{HLEN}$.
:::

::::example{#ex-fields level="medium" title="Read the first bytes" depth="quick"}
A packet begins `46 00 01 f4`. How long are its header and its data?

:::step{why="4 is the version, 6 is HLEN."}
Header: 6 × 4 = 24 bytes.
:::

:::step{why="The second pair of bytes is the total length."}
0x01f4 = 256 + 244 = 500 bytes.
:::

:::answer
**24 bytes** of header, so 4 bytes of options, and 500 − 24 = **476 bytes** of data.
:::
::::

HLEN has 4 bits, so options have a limit too:

:::machine{#fig-options spec="cn-07-options" depth="quick"}
:::

:::trick{#trick-first-byte title="Look at the second hexadecimal digit" depth="quick"}
A normal IPv4 packet begins with `45`. The second digit times 4 is the header length.

- **Works when:** the packet is IPv4 and you see its first byte.
- **Fails when:** the bytes begin with the Ethernet header. Then skip 14 bytes first.
- **Example:** `4f`: 15 × 4 = 60 bytes, the longest header there is.
:::

::::example{#ex-fields-pad view="row" level="easy" title="A packet shorter than its frame" adds="why total length is needed at all" depth="quick"}
An Ethernet frame carries 46 bytes. The total length of the packet in it says 30. What are the other bytes?

:::step{why="Ethernet needs at least 46 bytes, so the card added some."}
46 − 30 = 16.
:::

:::answer
**16 bytes of filling**, which the receiver throws away. Without total length it could not tell them from data.
:::

:::machine{#fig-ex-fields-pad spec="cn-07-ex-fields-pad" depth="quick"}
:::
::::

::::example{#ex-fields-protocol view="row" level="easy" title="What stands right behind?" adds="the protocol field names what comes next" depth="quick"}
The protocol field says 6. Which header follows, and is the port in the IP header?

:::step{why="1 is ICMP, 6 is TCP, 17 is UDP."}
A TCP header follows.
:::

:::answer
**TCP.** The ports are the first 4 bytes of the TCP header, not of the IP header.
:::
::::

::::example{#ex-options-full view="row" level="medium" title="The tenth router" adds="a list that is full stops growing" depth="quick"}
Record Route has all the room there is, and the packet crosses 12 routers. How many addresses arrive?

:::step{why="60 − 20 − 3 = 37 bytes, and an address has 4."}
⌊37/4⌋ = 9 slots.
:::

:::step{why="The option holds a pointer to the next free slot."}
Router 10 finds none and passes the packet on.
:::

:::answer
**9.** The last three routers are missing from the list.
:::

:::machine{#fig-ex-options-full spec="cn-07-ex-options-full" depth="quick"}
:::
::::

::::example{#ex-fields-options view="row" level="gate" title="HLEN from the data" adds="options are filled up to 4 bytes" depth="quick"}
A packet has 1,000 bytes of data and an option of 11 bytes. Find HLEN and total length.

:::step{why="The header must end at a multiple of 4."}
11 is filled up to 12: header 20 + 12 = 32 bytes.
:::

:::step{why="HLEN counts words of 4 bytes."}
32 / 4 = 8.
:::

:::answer
**HLEN 8, total length 1,032.**
:::
::::

:::pyq{id="cse-2025-2-cs-8" view="row" title="What cannot ride directly in IP?" tests="fig-fields" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-20" view="row" title="How long can the list of routers be?" tests="fig-options" depth="quick"}
:::
:::pyq{id="it-2004-it-86" view="row" title="Which one is not an IP field?" tests="fig-fields" depth="quick"}
:::

:::practice{id="nx-cn-07-01-q01" view="row" title="Data behind a longer header" depth="quick"}
:::
:::practice{id="nx-cn-07-01-q02" view="row" title="Record Route beside another option" depth="quick"}
:::

## Time to live

**Spot it:** a TTL value and a number of routers, or “why does this field exist?”

Routing tables may disagree for a short time, and then a packet goes round in a circle. TTL ends that.

:::machine{#fig-loop spec="cn-07-loop" depth="quick"}
:::

:::theorem{#rule-ttl name="TTL at the target"}
After $r$ routers: $\text{TTL} = \text{TTL}_0 - r$. The router that reaches 0 drops the packet, so at most $\text{TTL}_0 - 1$ routers can be crossed.
:::

::::example{#ex-ttl level="medium" title="How far away is it?" depth="quick"}
A packet starts with TTL 64 and arrives with 57. How many routers did it cross? With which TTL would it have died at the last one?

:::step{why="Each router takes 1."}
64 − 57 = 7 routers.
:::

:::step{why="The last one must reach 0."}
Seven routers take 7.
:::

:::answer
**7 routers**, and a packet that starts with **TTL 7** dies at the seventh. Check: with 8 it arrives with 1.
:::
::::

:::trick{#trick-routers-only title="Count only what opens the IP header" depth="quick"}
Mark the routers on the path and count them. Switches, hubs and access points do not lower TTL.

- **Works when:** you know the path.
- **Fails when:** the question also counts the receiver, as GATE 2014 does. Then subtract one more.
- **Example:** laptop, switch, home router, R1, R2, server: 3 routers, so 64 becomes 61.
:::

::::example{#ex-loop-one view="row" level="easy" title="TTL 1" adds="the first router can already end it" depth="quick"}
A host sends with TTL 1 to a target behind one router. Does it arrive?

:::step{why="The router takes 1 away before it sends."}
1 − 1 = 0.
:::

:::answer
**No.** With TTL 1 a packet stays on its own link.
:::

:::machine{#fig-ex-loop-one spec="cn-07-ex-loop-one" depth="quick"}
:::
::::

::::example{#ex-loop-three view="row" level="medium" title="Where in the ring does it die?" adds="a remainder names the router" depth="quick"}
A packet starts with TTL 10, passes the home router and enters the ring R1, R2, R3, R1, … Which router drops it?

:::step{why="The home router takes the first."}
9 are left when it reaches R1.
:::

:::step{why="The ninth router of the ring drops it."}
9 = 3 × 3: the third router of a round.
:::

:::answer
**R3**, in the third round.
:::

:::machine{#fig-ex-loop-three spec="cn-07-ex-loop-three" depth="quick"}
:::
::::

::::example{#ex-loop-share view="row" level="gate" title="What a loop costs" adds="each packet is sent many times" depth="quick"}
1,000 packets enter a ring of 3 routers, each with TTL 61 at the first one. How many times are they sent inside the ring?

:::step{why="The first router lowers 61 to 60 and sends."}
A packet is sent as long as the new TTL is above 0: 60 times.
:::

:::step{why="Every packet does the same."}
1,000 × 60.
:::

:::answer
**60,000 sendings** for 1,000 useless packets. Without TTL there would be no end.
:::
::::

:::pyq{id="cse-2014-2-cs-25" view="row" title="TTL when the packet arrives" tests="trick-routers-only" depth="quick"}
:::
:::pyq{id="cse-2010-cs-15" view="row" title="What is the field good for?" tests="fig-loop" depth="quick"}
:::
:::pyq{id="cse-2006-cs-5" view="row" title="Why is there a TTL?" tests="fig-loop" depth="quick"}
:::

:::note
GATE 2014 (Set 2, Q25) counts the receiver as one more step: 26. A host that is the target does not lower TTL in practice, and routers alone would give 27.
:::

:::practice{id="nx-cn-07-01-q03" view="row" title="Routers crossed" depth="quick"}
:::
:::practice{id="nx-cn-07-01-q04" view="row" title="Which router of the ring drops it?" depth="quick"}
:::

## What does a router change?

**Spot it:** “which fields are modified?”, or a header before and after a box.

:::machine{#fig-change spec="cn-07-change" depth="quick"}
:::

**Rule:** always TTL, and so the checksum. When it cuts: also length, MF and offset. With NAT: also an address. A switch changes
nothing.

Why the checksum? It covers the header, and TTL is in the header:

:::machine{#fig-checksum spec="cn-07-checksum" depth="quick"}
:::

:::theorem{#rule-checksum name="The header checksum"}
Add the header as 16-bit words with 0 in the place of the checksum, bring every carry back to the end, turn all bits round. The receiver adds all words and must get $\mathtt{ffff}$.
:::

::::example{#ex-checksum level="medium" title="Three words by hand" depth="quick"}
Take only three words: `4500`, `c0a8`, `3c1e`. Work out the checksum.

:::step{why="Add them as numbers."}
4500 + c0a8 + 3c1e = 141c6.
:::

:::step{why="Bring the carry 1 to the end."}
41c6 + 1 = 41c7.
:::

:::step{why="Turn every bit round: ffff minus the sum."}
ffff − 41c7 = be38.
:::

:::answer
**`be38`.** Check: 41c7 + be38 = ffff.
:::
::::

:::trick{#trick-always title="Ask: always, or may?" depth="quick"}
“Always modified” leaves TTL and checksum. “May be modified” adds length, flags and offset. The addresses stay, unless there is NAT.

- **Works when:** the box is a router without NAT.
- **Fails when:** NAT is named, or the packet goes back into a private network. Then an address changes too.
- **Example:** “may differ at the target”: TTL, checksum and offset, all three.
:::

::::example{#ex-change-narrow view="row" level="easy" title="A narrow link behind" adds="five fields at once" depth="quick"}
A router must cut a packet. Which fields of the first piece differ from the original?

:::step{why="Every router does this."}
TTL and checksum.
:::

:::step{why="The piece is shorter, and more follow."}
Total length and MF.
:::

:::answer
**Four fields.** The offset of the first piece is still 0; in the others it changes too.
:::

:::machine{#fig-ex-change-narrow spec="cn-07-ex-change-narrow" depth="quick"}
:::
::::

::::example{#ex-change-nat view="row" level="medium" title="A home router" adds="NAT works on the header as well" depth="quick"}
A packet leaves a home through a router with NAT and is not cut. Which IP fields differ?

:::step{why="The private source must not appear outside."}
Source address, TTL, checksum.
:::

:::answer
**Three.** The destination address is never touched on the way out.
:::

:::machine{#fig-ex-change-nat spec="cn-07-ex-change-nat" depth="quick"}
:::
::::

::::example{#ex-checksum-one view="row" level="gate" title="Mend the checksum" adds="add 1 in the front byte, carry included" depth="quick"}
A header has the checksum `ff4a`. A router lowers TTL by 1. What is the new checksum?

:::step{why="TTL is the front byte of its word."}
The sum falls by 0100, so the checksum rises by 0100.
:::

:::step{why="ff4a + 0100 = 1004a: bring the carry back."}
004a + 1 = 004b.
:::

:::answer
**`004b`.** Forgetting the carry gives 004a, and the next router drops the packet.
:::
::::

:::pyq{id="cse-2024-2-cs-22" view="row" title="Always changed by a router" tests="trick-always" depth="quick"}
:::
:::pyq{id="cse-2020-cs-15" view="row" title="Three statements about routers" tests="fig-change" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-22" view="row" title="Which field is left alone?" tests="trick-always" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-25" view="row" title="What may be different at the target?" tests="trick-always" depth="quick"}
:::

:::practice{id="nx-cn-07-01-q05" view="row" title="Router with NAT, no cut" depth="quick"}
:::
:::practice{id="nx-cn-07-01-q06" view="row" title="The checksum one hop later" depth="quick"}
:::

## What does IP promise?

**Spot it:** true or false statements about IP.

:::machine{#fig-promise spec="cn-07-promise" depth="quick"}
:::

**Rule:** IP is **best effort**. A packet may be lost, doubled or overtaken, and IP does not notice. TCP repairs this at the two ends.

::::example{#ex-promise level="medium" title="Whose job is it?" depth="quick"}
Which layer does each: find a way, put segments in order, find a wrong bit in the data?

:::step{why="IP forwards each packet alone."}
Finding the way: IP.
:::

:::step{why="Only the ends see all the segments."}
Order: TCP.
:::

:::step{why="The IP checksum covers the header only."}
Data: the TCP or UDP checksum.
:::

:::answer
**IP, TCP, TCP or UDP.**
:::
::::

:::trick{#trick-remember title="Would a router have to remember?" depth="quick"}
If a promise needs a memory of earlier packets, IP does not give it.

- **Works when:** the question is about order, loss, doubles or connections.
- **Fails when:** the promise concerns a single packet. TTL and header checksum need no memory, and IP does have them.
- **Example:** “IP delivers in order” needs a memory: false.
:::

::::example{#ex-promise-hops view="row" level="easy" title="A promise that IP keeps" adds="a packet cannot live for ever" depth="quick"}
Is it true that IP discards a packet that has not arrived after a number of hops?

:::step{why="TTL counts the hops."}
At 0 a router drops it.
:::

:::answer
**True.** It needs no memory: the number is in the packet.
:::

:::machine{#fig-ex-loop-five spec="cn-07-ex-loop-five" depth="quick"}
:::
::::

::::example{#ex-promise-route view="row" level="medium" title="Who chooses the way?" adds="the sender can, with an option" depth="quick"}
Can a sender fix the route of a packet?

:::step{why="Normally each router decides by its table."}
But the options include source routing: a list of routers to pass.
:::

:::answer
**Yes**, by the source route option. Most networks refuse such packets today.
:::
::::

::::example{#ex-promise-piece view="row" level="gate" title="Half a packet" adds="IP gives up whole datagrams only" depth="quick"}
One fragment of a UDP datagram is lost. What does the program receive?

:::step{why="The target waits for the missing piece until a timer runs out."}
Then it deletes the others.
:::

:::step{why="UDP does not send again."}
Nobody repairs it.
:::

:::answer
**Nothing**, not even the pieces that came.
:::

:::machine{#fig-ex-gather-lost spec="cn-07-ex-gather-lost" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-27" view="row" title="Four assertions about IP" tests="ex-promise-route" depth="quick"}
:::

:::practice{id="nx-cn-07-01-q07" view="row" title="What IP itself does" depth="quick"}
:::

:::proof{#why-mend of="the short way to mend the checksum" depth="deep"}
Let $S$ be the sum of the other nine words, with every carry brought back. The checksum is $C = \mathtt{ffff} - S$. When TTL falls by 1, one word
falls by $\mathtt{0100}$, so $S$ falls by $\mathtt{0100}$ and $C$ rises by $\mathtt{0100}$.

Bringing a carry back means counting modulo $\mathtt{ffff}$, in which $\mathtt{10000} = 1$. So if $C + \mathtt{0100}$ passes $\mathtt{ffff}$, add the carry to
the end. The result is the same as a new sum over ten words, for one addition.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Units: HLEN 4 bytes, total length 1 byte, offset 8 bytes.
- Header 20 to 60 bytes. Record Route: at most 9 addresses.
- TTL at the target = start − routers. Switches do not count.
- A router always changes TTL and checksum; a cut adds length, MF, offset; NAT adds an address.
- Checksum: sum of 16-bit words, carry to the end, bits turned round. Header only.
- IP promises no order, no delivery, no single copy.
:::

Next: [what happens when a packet is too long](lesson:fragmentation) for the next link.
