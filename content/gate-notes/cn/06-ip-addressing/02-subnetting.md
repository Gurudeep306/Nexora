---
id: subnetting
subject: cn
chapter: ip-addressing
title: Subnetting
order: 2
prerequisites: [ip-addresses]
pyq_topics: [cn/ip]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch06_lessons.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (cn/ip); every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 950 and RFC 1878 (subnets), RFC 3021 (links with two ends), and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-23"
---

A network of 65,534 hosts on one link does not work: every broadcast would reach them all. So we cut it. After this
lesson one address and one mask are enough to tell you the network, its last address, its hosts, and who is a neighbour.

Scope: **GATE 2027** (IP addressing). The most asked topic of the chapter.

## The mask says where the border is

A **mask** has a 1 for every network bit and a 0 for every host bit. `/20` is short for 20 ones, which is 255.255.240.0.

:::machine{#fig-mask spec="cn-06-mask" depth="quick"}
:::

Address **AND** mask is the network address. All host bits 1 is the broadcast address.

## How many subnets, how many hosts?

First the hosts. Each host bit doubles the list of addresses, and two of them are never for a host.

:::machine{#fig-patterns spec="cn-06-patterns" depth="quick"}
:::

Now the subnets. Take bits from the host part and use them as a number. Watch what each bit costs.

:::machine{#fig-split spec="cn-06-split" depth="quick"}
:::

:::theorem{#rule-subnets name="Subnets and hosts"}
With $s$ borrowed bits and $h$ host bits left: $2^s$ subnets, each with $2^h - 2$ hosts.
:::

::::example{#ex-hosts level="medium" title="A class B network with 255.255.240.0" depth="quick"}
172.16.0.0 is a class B network and uses the mask 255.255.240.0. How many subnets and hosts?

:::step{why="240 is 1111 0000."}
16 + 4 = 20 ones. Class B has 16 network bits, so 4 bits are borrowed: $2^4 = 16$ subnets.
:::

:::step{why="What is not 1 in the mask is a host bit."}
32 − 20 = 12 host bits: $2^{12} - 2$.
:::

:::answer
**16 subnets with 4094 hosts each.**
:::
::::

:::machine{#fig-block-task spec="cn-06-block-task" depth="quick"}
:::

**Spot it:** a mask or a prefix length, and “maximum number of hosts”, “subnets for 64 departments”, “last address that can be assigned”.

:::trick{#trick-256 title="256 minus the octet" depth="quick"}
Take the mask octet that is neither 255 nor 0. 256 minus it is the **step**: networks start at its multiples, and the last address is one before the next multiple.

- **Works when:** you need the network or broadcast address without writing bits.
- **Fails when:** you take the step for the number of hosts. In the last octet take 2 away; in the third, multiply by 256 first.
- **Example:** 255.255.255.224: step 32. So .100 lies in 96 to 127.
:::

::::example{#ex-hosts-26 view="row" level="easy" title="The network of 198.51.100.130/26" adds="the step gives first and last address at once" depth="quick"}
Find the network address, the broadcast address and the number of hosts.

:::step{why="/26 is 255.255.255.192, and 256 − 192 = 64."}
Networks start at 0, 64, 128, 192. So 130 lies in 128 to 191.
:::

:::answer
**198.51.100.128, 198.51.100.191, 62 hosts.**
:::

:::machine{#fig-ex-hosts-26 spec="cn-06-ex-hosts-26" depth="quick"}
:::
::::

::::example{#ex-last-28 view="row" level="medium" title="The last host of a network" adds="last host and last address are not the same" depth="quick"}
In the network of 198.51.100.100/28, what is the last address a host can have?

:::step{why="/28 leaves 4 host bits: steps of 16."}
100 lies in 96 to 111.
:::

:::step{why="111 has all host bits 1."}
111 is the broadcast address.
:::

:::answer
**198.51.100.110.**
:::

:::machine{#fig-ex-last-28 spec="cn-06-ex-last-28" depth="quick"}
:::
::::

::::example{#ex-split-b view="row" level="gate" title="At least 20 subnets" adds="the wanted number is rounded up to a power of two" depth="quick"}
A class B network needs at least 20 subnets, each as large as possible. Which mask, and how many hosts?

:::step{why="2^4 = 16 is too few, 2^5 = 32 is enough."}
Borrow 5 bits: /21.
:::

:::step{why="Five ones in the third octet: 1111 1000."}
The mask is 255.255.248.0.
:::

:::answer
**255.255.248.0**, with $2^{11} - 2$ = **2046** hosts in each.
:::

:::machine{#fig-ex-split-b spec="cn-06-ex-split-b" depth="quick"}
:::
::::

::::example{#ex-old-62 view="row" level="gate" title="30 subnets or 32?" adds="old books leave out two subnets as well" depth="quick"}
Five bits are borrowed. One option says 32 subnets, another says 30. Which one is meant?

:::step{why="Subnet bits all 0 and all 1 were not used in old networks, to avoid confusion with the whole network."}
Old rule: $2^5 - 2 = 30$. Today: $2^5 = 32$.
:::

:::answer
**32 today.** Check the number of hosts first: often only one option has it right, and that settles the rule.
:::
::::

:::pyq{id="cse-2026-2-cs-23" view="row" title="Interfaces under 255.255.240.0" tests="fig-mask,rule-subnets" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-38" view="row" title="The last octet of the last host" tests="trick-256,ex-last-28" depth="quick"}
:::
:::pyq{id="cse-2008-cs-57" view="row" title="Class B with 255.255.248.0" tests="fig-split,rule-subnets" depth="quick"}
:::
:::pyq{id="cse-2007-cs-67" view="row" title="A 6-bit subnet number" tests="ex-old-62" depth="quick"}
:::
:::pyq{id="cse-2005-cs-27" view="row" title="64 departments" tests="fig-split,ex-old-62" depth="quick"}
:::
:::pyq{id="it-2004-it-26" view="row" title="Hosts under 255.255.255.192" tests="rule-subnets" depth="quick"}
:::

:::note{#note-conventions title="These two questions do not agree" depth="quick"}
GATE 2007 counts 62 subnets for 6 bits, the old rule. GATE 2005 wants 64 subnets from 6 bits, the new one. In both, the options leave
only one answer.
:::

:::practice{id="nx-cn-06-02-q01" view="row" title="Hosts under 255.255.252.0" depth="quick"}
:::
:::practice{id="nx-cn-06-02-q02" view="row" title="The broadcast address of a /21" depth="quick"}
:::

## Are these two on one network?

A host puts **its own mask** on both addresses and compares. Same result: it sends directly. Different: it sends to the router.

:::machine{#fig-same spec="cn-06-same" depth="quick"}
:::

**Rule:** two addresses share a network when the first bit in which they differ lies behind the border.

::::example{#ex-same level="medium" title="Each side has its own opinion" depth="quick"}
A is 203.0.113.70 with 255.255.255.0. B is 203.0.113.140 with 255.255.255.128. Who thinks what?

:::step{why="A uses its own mask for both addresses."}
A: both give 203.0.113.0. B looks near, so A sends directly.
:::

:::step{why="B uses /25, where the step is 128."}
B: its own network is .128, but A's address gives .0. A looks far, so B sends to its router.
:::

:::answer
**A says “same network”, B says “another one”.** The two directions take different ways.
:::
::::

**Spot it:** two or three hosts, one or two masks, “belong to the same subnet”, “C1 assumes that C2 is…”.

:::trick{#trick-quotient title="Divide by the step" depth="quick"}
Divide both octets by the step and drop the rest. Same whole number: same network. The octets before must be equal.

- **Works when:** all ones of the mask stand in front.
- **Fails when:** the mask has a hole, as 255.255.31.0 in GATE 2003. Then do the AND for that octet.
- **Example:** /28, step 16: 80/16 = 5 and 100/16 = 6. Two networks.
:::

::::example{#ex-same-27 view="row" level="easy" title="Close numbers, two networks" adds="being close says nothing" depth="quick"}
Are 198.51.100.30 and 198.51.100.33 on one network with 255.255.255.224?

:::step{why="256 − 224 = 32."}
30 lies in 0 to 31, and 33 lies in 32 to 63.
:::

:::answer
**No**, though they are only 3 apart. 33 and 60 are on one.
:::

:::machine{#fig-ex-same-27 spec="cn-06-ex-same-27" depth="quick"}
:::
::::

::::example{#ex-same-own view="row" level="medium" title="B's view of A" adds="one bit more in the mask changes the answer" depth="quick"}
Look at 203.0.113.70 and 203.0.113.140 with /25, then move the border to /24.

:::step{why="70 is 0100 0110 and 140 is 1000 1100."}
They differ in the first bit of the last octet, bit 25.
:::

:::answer
**/25: two networks. /24: one.** No mask longer than /24 joins them.
:::

:::machine{#fig-ex-same-own spec="cn-06-ex-same-own" depth="quick"}
:::
::::

::::example{#ex-same-three view="row" level="gate" title="The longest mask for all three" adds="the earliest difference decides for a group" depth="quick"}
What is the longest prefix that keeps 198.51.100.10, .17 and .22 on one network?

:::step{why="Write the last octets."}
10 = `00001010`, 17 = `00010001`, 22 = `00010110`.
:::

:::step{why="All three agree in 000. The fourth bit differs."}
24 + 3 = 27 bits agree.
:::

:::answer
**/27.** With /28, .10 is alone.
:::
::::

:::pyq{id="cse-2019-cs-28" view="row" title="Three machines, one mask" tests="fig-same,trick-quotient" depth="quick"}
:::
:::pyq{id="cse-2010-cs-47" view="row" title="The mask that must not be used" tests="fig-same,ex-same-three" depth="quick"}
:::
:::pyq{id="cse-2006-cs-45" view="row" title="C1 and C2 judge each other" tests="ex-same" depth="quick"}
:::
:::pyq{id="cse-2003-cs-82" view="row" title="A mask with a hole" tests="trick-quotient" depth="quick"}
:::
:::practice{id="nx-cn-06-02-q03" view="row" title="Who is on this network?" depth="quick"}
:::
:::practice{id="nx-cn-06-02-q04" view="row" title="Two hosts, two masks" depth="quick"}
:::

## From the broadcast address to the mask

In a broadcast address every host bit is 1. So the host part must lie inside the ones at the end.

:::machine{#fig-masks spec="cn-06-masks" depth="quick"}
:::

**Rule:** with $t$ ones at the end, every prefix from $/(32 - t)$ to /30 is possible. One address never fixes the mask.

::::example{#ex-masks level="medium" title="Which masks for 203.0.113.127?" depth="quick"}
203.0.113.127 is a broadcast address. Which prefix lengths are possible?

:::step{why="127 is 0111 1111."}
Seven ones at the end, then a 0.
:::

:::step{why="The host part has at most 7 bits."}
32 − 7 = 25.
:::

:::answer
**/25 to /30**, six possibilities.
:::
::::

**Spot it:** only a broadcast address is given, and the question is which mask is possible or certain.

:::trick{#trick-plus-one title="Add one and look at the zeros" depth="quick"}
The address after a broadcast address starts the next network. The zeros at its end are the most host bits there can be.

- **Works when:** you want the shortest possible prefix.
- **Fails when:** you call it the only one. Every longer prefix fits as well.
- **Example:** 172.16.79.255 + 1 = 172.16.80.0. 80 is 5 · 16, so 4 + 8 = 12 zeros: /20.
:::

::::example{#ex-masks-63 view="row" level="easy" title="Ones inside one octet" adds="count the ones, not the size of the octet" depth="quick"}
What is the shortest prefix for the broadcast address 198.51.100.63?

:::step{why="63 is 0011 1111."}
Six ones at the end.
:::

:::answer
32 − 6 = **/26**: the network 198.51.100.0/26.
:::

:::machine{#fig-ex-masks-63 spec="cn-06-ex-masks-63" depth="quick"}
:::
::::

::::example{#ex-masks-191 view="row" level="medium" title="191 has six ones at the end too" adds="ones before a zero do not count" depth="quick"}
And for 198.51.100.191?

:::step{why="191 is 1011 1111."}
There are seven ones, but a 0 cuts one off. Six stand at the end.
:::

:::answer
**/26** again: the network 198.51.100.128/26.
:::

:::machine{#fig-ex-masks-191 spec="cn-06-ex-masks-191" depth="quick"}
:::
::::

::::example{#ex-masks-net view="row" level="gate" title="Now the network address as well" adds="first and last address together fix the mask" depth="quick"}
A network starts at 172.16.64.0 and its broadcast address is 172.16.79.255. Which mask?

:::step{why="Last minus first plus one."}
The third octet runs from 64 to 79: 16 · 256 = 4096 addresses.
:::

:::answer
$4096 = 2^{12}$, so **exactly /20**, 255.255.240.0.
:::
::::

:::pyq{id="it-2006-cs-70" view="row" title="What can the mask be?" tests="fig-masks,trick-plus-one" depth="quick"}
:::
:::practice{id="nx-cn-06-02-q05" view="row" title="The mask that is not possible" depth="quick"}
:::

## Count the subnets of a network

A subnet is what a **broadcast** reaches. A switch passes it on, a router stops it.

:::machine{#fig-drawing spec="cn-06-drawing" depth="quick"}
:::

**Rule:** remove the routers in your mind. Each piece that still hangs together is one subnet, also a cable between two routers.

::::example{#ex-count level="medium" title="From a list of addresses" depth="quick"}
Router ports have the addresses 198.51.100.20, .35, .44 and .50, all with /28. How many subnets are there at least?

:::step{why="/28 has the step 16."}
20 → 16, 35 → 32, 44 → 32, 50 → 48.
:::

:::answer
**3 subnets:** .16, .32 and .48. Two ports are on the same one.
:::
::::

**Spot it:** a drawing with routers, or a list of router addresses, and “how many subnets?”, “which gateway?”.

:::trick{#trick-count-cables title="Cables, minus what the switches join" depth="quick"}
Count each switch with all its cables as one. Then add the cables that touch no switch.

- **Works when:** switches are not joined with each other. Joined switches count as one.
- **Fails when:** the question asks only for subnets **inside**: the cable to the provider is not counted.
- **Example:** one switch, three cables between routers: 4 subnets.
:::

::::example{#ex-count-two view="row" level="easy" title="Two routers in a row" adds="a cable between routers is a subnet of its own" depth="quick"}
Host A, router R1, router R2, host B, in a row. How many subnets?

:::step{why="Every router stops the broadcast."}
A to R1, R1 to R2, R2 to B.
:::

:::answer
**3.** The one in the middle has only two addresses in use.
:::

:::machine{#fig-ex-count-two spec="cn-06-ex-count-two" depth="quick"}
:::
::::

::::example{#ex-count-switches view="row" level="medium" title="Two switches side by side" adds="more switches do not make more subnets" depth="quick"}
Switches S1 and S2 are joined by a cable. Each has a host, S1 also has router R, and behind R is host C. How many subnets?

:::step{why="S1 passes a broadcast to S2 and to R."}
Both switches and all their cables are one subnet.
:::

:::answer
**2:** everything at the switches, and R to C.
:::

:::machine{#fig-ex-count-switches spec="cn-06-ex-count-switches" depth="quick"}
:::
::::

::::example{#ex-count-gateway view="row" level="gate" title="Which address is the gateway?" adds="the gateway is a router port on the host's own network" depth="quick"}
A host has 198.51.100.41/28. Router R1 has ports .62 and .46, R2 has .50 and .78. Which one is the host's gateway?

:::step{why="Step 16: 41 lies in 32 to 47."}
Only .46 is in this range. .50 and .62 are in 48 to 63, and .78 in 64 to 79.
:::

:::answer
**198.51.100.46.** The other port of R1 cannot be reached directly.
:::
::::

:::pyq{id="cse-2022-cs-12" view="row" title="Three routers and a firewall" tests="fig-drawing,trick-count-cables" depth="quick"}
:::
:::pyq{id="it-2008-it-84" view="row" title="How many subnets exist for sure?" tests="ex-count" depth="quick"}
:::
:::pyq{id="it-2008-it-85" view="row" title="The gateway of host X" tests="ex-count-gateway" depth="quick"}
:::
:::practice{id="nx-cn-06-02-q06" view="row" title="Three routers in a ring" depth="quick"}
:::
:::practice{id="nx-cn-06-02-q07" view="row" title="Networks behind five addresses" depth="quick"}
:::

## Subnets of different size

Round each need plus 2 up to a power of two. Then place the blocks, **largest first**.

:::machine{#fig-share spec="cn-06-share" depth="quick"}
:::

**Rule:** a plan works when each block is large enough, starts at a multiple of its size, and overlaps no other.

::::example{#ex-share level="medium" title="Three times 60 and once 20" depth="quick"}
Share 198.51.100.0/24 among three subnets of 60 hosts and one of 20.

:::step{why="60 + 2 = 62 fits in 64, and 20 + 2 = 22 fits in 32."}
Three blocks of 64 and one of 32: 224 of 256 addresses.
:::

:::step{why="Largest first, so every start is a multiple of the size."}
.0/26, .64/26, .128/26, then .192/27.
:::

:::answer
**It fits**, and 198.51.100.224/27 stays free.
:::
::::

**Spot it:** “one subnet with 100 hosts and two with 50”, and options with several address and mask pairs.

:::trick{#trick-share-strike title="Strike options in two looks" depth="quick"}
First look: is a subnet too small for its hosts? Second look: is a start no multiple of its size? Only what is left needs a check for overlap.

- **Works when:** the options are full plans.
- **Fails when:** two blocks start at the same place or inside each other. Each alone looks right.
- **Example:** .64 with a mask for 128 addresses: 64 is no multiple of 128. Strike it.
:::

::::example{#ex-share-60 view="row" level="easy" title="110, 60 and 30 hosts" adds="the order of placing is by size, not by name" depth="quick"}
Sales needs 60 hosts, Stores 110, Desk 30. Share 203.0.113.0/24.

:::step{why="Blocks of 128, 64 and 32."}
Stores first, then Sales, then Desk.
:::

:::answer
Stores **.0/25**, Sales **.128/26**, Desk **.192/27**.
:::

:::machine{#fig-ex-share-60 spec="cn-06-ex-share-60" depth="quick"}
:::
::::

::::example{#ex-share-full view="row" level="medium" title="64 hosts do not fit in 64" adds="at a power of two the 2 lost addresses double the block" depth="quick"}
East has 64 hosts and West 62. How large are their blocks?

:::step{why="Network and broadcast address come on top."}
East: 64 + 2 = 66, so 128. West: 62 + 2 = 64, so 64.
:::

:::answer
**/25 and /26.** Two more hosts cost twice the block.
:::

:::machine{#fig-ex-share-full spec="cn-06-ex-share-full" depth="quick"}
:::
::::

::::example{#ex-share-overlap view="row" level="gate" title="A plan with a hidden mistake" adds="large enough and well placed can still overlap" depth="quick"}
Is this plan possible: 198.51.100.0/25, 198.51.100.64/26, 198.51.100.128/26?

:::step{why="All three start at a multiple of their size."}
0 to 127, 64 to 127, 128 to 191.
:::

:::answer
**No.** The second lies inside the first. 198.51.100.192/26 would be free.
:::
::::

:::pyq{id="it-2005-cs-76" view="row" title="100, 50 and 50 hosts" tests="fig-share,trick-share-strike" depth="quick"}
:::
:::practice{id="nx-cn-06-02-q08" view="row" title="Which plan works?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Address AND mask: the network. Host bits all 1: the broadcast address.
- $2^s$ subnets, $2^h - 2$ hosts.
- Step = 256 − mask octet. Networks start at its multiples.
- A host judges near or far with **its own** mask.
- A broadcast address gives the shortest possible prefix, not the only one.
- A subnet ends at routers. A cable between routers is one too.
- Different sizes: round up hosts + 2, place the largest first.
:::

Next: [CIDR and aggregation](lesson:cidr), where blocks are cut and joined without any class.
