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
updated: "2026-12-24"
---

A college owns the network 172.16.0.0/16. All its machines are on it: the exam office, the labs, the hostel. One laptop in the hostel breaks and sends questions
without end. The exam office cannot print any more. Why, and how do you build a wall between them?

You can already read [an address](lesson:ip-addresses): the front is the network, the end is the host. Now **you** move the border.

:::why{#why}
- **The problem:** 16 host bits allow 65,534 hosts in one network, and every question to all reaches all of them. With one question a minute from each, every machine hears 1,092 a second.
- **The obvious way:** Ask for a separate network number for each department.
- **Where it hurts:** Every new network is one more row in routers all over the world. And a department with 60 machines would get room for hundreds.
- **The idea:** Cut the network yourself. Take some of **your own** host bits and let them name the department. Outside, nobody notices.
:::

:::terms{#terms}
- **Broadcast:** One packet for every machine in the network.
- **Subnet:** A part of a network, cut out by its owner. A router stands between two subnets.
- **Mask:** 32 bits that show the border: 1 for each network bit, 0 for each host bit.
- **Prefix length:** The number of ones in the mask, written `/20`.
- **Network address:** The first address of a subnet, all host bits 0. It is the name of the subnet.
- **Broadcast address:** The last one, all host bits 1. It means everybody in the subnet.
- **Gateway:** The router port in your own subnet. All packets for other networks go to it.
:::

Scope: **GATE 2027** (IP addressing). The most asked topic of the chapter.

## One question, and everybody listens

:::machine{#fig-shout spec="cn-06-story-shout" depth="quick"}
:::

- Before a machine sends to a neighbour, it asks **everybody** for the neighbour's MAC address.
- Switches pass such a question on. Routers do not.
- So a router between the departments is the wall we want. Only the numbers must fit.

## Cut it with your own bits

1. **Keep the numbers as they are** and put a router in the middle. *Fails:* the router needs a row for each machine, because the number does not say the department.
2. **Give each department a number**, and write it into the address. *Open:* where? The first 16 bits belong to the outside world. You must not change them.
3. **Use the front of your own 16 bits.** Department 2, machine 7: 172.16.**2**.7. Now the router needs one row for each department.
4. **Tell every machine where the border is now.** The address does not show it. So each machine gets a second number beside its address: the **mask**.

:::machine{#fig-cut spec="cn-06-story-cut" depth="quick"}
:::

You need not cut at a dot. With 4 bits for the department there are 16 departments of 4094 machines. With 8 bits there are 256 of 254.

:::intuition{#picture title="Keep this picture" depth="quick"}
A school puts walls into one large hall. The postal address of the school stays the same. Inside, every room gets a number, and a shout stays in its room. Each wall costs a
little floor.
:::

:::world{#world}
- **Your laptop:** `ipconfig` shows three lines together: the IPv4 address, the subnet mask and the default gateway. Now you can read all three.
- **Guest Wi-Fi:** Many home routers keep guests in a subnet of their own, so that a visitor does not reach your printer.
- **In the cloud:** You get a private network such as 10.0.0.0/16 and cut it: web servers in one subnet, databases in another one that the Internet cannot reach.
- **In your college:** Compare the address of a lab PC with that of your phone. They often differ in the third number.
:::

## The mask says where the border is

Think of a stencil laid over the address. Where the mask has a **1**, the bit shows through. Where it has a **0**, the bit is covered and becomes 0. This is AND:

- bit AND 1 = the bit itself,
- bit AND 0 = 0.

What shows through is the network. `/20` is short for 20 ones: `11111111 11111111 11110000 00000000`, or 255.255.240.0.

:::machine{#fig-mask spec="cn-06-mask" depth="quick"}
:::

Two results come out of every address and its mask:

- Address **AND** mask, so all host bits 0: the **network address**.
- All host bits 1: the **broadcast address**. The hosts lie between the two.

By hand you write bits only for the octet where the border is. An octet under 255 stays as it is, and an octet under 0 becomes 0.

## How many subnets, how many hosts?

**Picture it:** sixteen addresses in a row, from `0000` to `1111`. You want walls.

- One wall in the middle: left of it are 0 to 7, right of it 8 to 15. Look at the first bit: it is 0 on the left and 1 on the right. **The first bit names the half.**
- One more wall in each half: now two bits name four parts of 4 addresses.
- In every part the first address is its name and the last one means everybody. Hosts: 14 before, then 2 · 6 = 12, then 4 · 2 = 8.

:::machine{#fig-split-tiny spec="cn-06-split-tiny" depth="quick"}
:::

Why always two addresses less? Write the list of hosts yourself. Each host bit doubles it:

:::machine{#fig-patterns spec="cn-06-patterns" depth="quick"}
:::

The same with a real block of 256 addresses. Watch what each borrowed bit costs:

:::machine{#fig-split spec="cn-06-split" depth="quick"}
:::

:::theorem{#rule-subnets name="Subnets and hosts"}
With $s$ borrowed bits and $h$ host bits left: $2^s$ subnets, each with $2^h - 2$ hosts.
:::

In words: $s$ bits can be written in $2^s$ ways, and each way is one subnet. The two always share what you own: $s + h$ stays the same. One bit more for subnets doubles their
number and halves their size.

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

Why does it work? The zeros of the mask octet are the host bits, and 256 minus the octet is exactly how many numbers they can count.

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

**Picture it:** you want to give a note to somebody. If they sit in your room, you walk over. If not, you give it to the person at the door. Your laptop makes this choice
before **every** packet:

- Near, in my subnet: find its MAC address and send directly.
- Far, in another one: send to the gateway.

But all it knows is its own address, its own mask, and the address of the target.

So it lays **its own mask** over both addresses. Same result: near. Different result: far.

:::machine{#fig-same spec="cn-06-same" depth="quick"}
:::

**Rule:** two addresses share a network when the first bit in which they differ lies behind the border.

In words: in front of the border not one bit may differ. Behind it everything may.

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

**Picture it:** you find an old note in the server room: “broadcast 172.16.79.255”, and no mask. How large was this network? You know one thing about a broadcast
address: it is the **last** one, so every host bit is 1.

- Read it from the end: 1, 1, 1, … As long as there are ones, they may be host bits.
- The first 0 cannot be one. The border is somewhere behind it.

:::machine{#fig-masks spec="cn-06-masks" depth="quick"}
:::

**Rule:** with $t$ ones at the end, every prefix from $/(32 - t)$ to /30 is possible. One address never fixes the mask.

In words: the ones say how large the network can be **at most**. It may be smaller, because its front can end with ones as well. Behind /30 there is no room for hosts.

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

**Picture it:** somebody hands you the drawing of a company network and asks how many network numbers it needs. Do not count machines or switches. Stand at one cable and shout:

- A switch passes the shout on, so everything behind it is still the same subnet.
- A router keeps it back. Behind it a new subnet begins.
- Two routers with a cable between them need numbers for its two ends as well. That is a small subnet with two members.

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

**Picture it:** labs with 100 machines, an office with 50, a library with 25, and one block of 256 addresses. Equal parts do not help: four parts of 64 are too small
for the labs, two parts of 128 are too few.

So give each one its own size. But take care with the order. A block may start only at a multiple of its size:

- **Smallest first:** a block of 32 at 0. The labs need 128 and cannot start at 32, only at 128. The numbers between are cut to pieces.
- **Largest first:** 128 at 0, then 64 at 128, then 32 at 192. Every next start fits by itself.

So: round each need plus 2 up to a power of two, then place the blocks, **largest first**.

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
