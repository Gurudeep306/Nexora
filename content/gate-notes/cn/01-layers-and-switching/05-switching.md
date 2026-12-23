---
id: switching
subject: cn
chapter: layers-and-switching
title: Circuit, packet and virtual circuit
order: 5
prerequisites: [store-and-forward]
pyq_topics: [cn/layering]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cn/layering); every key derived again in _checks/cn/ch01_pyqs.py."
  - "Facts checked against Kurose and Ross, Computer Networking, section 1.3, Peterson and Davie, Computer Networks: A Systems Approach, section 3.1, and Tanenbaum and Wetherall, Computer Networks, section 5.1."
updated: "2026-12-23"
---

Between two machines lie switches, and somebody must decide which way the data goes and who may use the links. There are
three answers. You will be able to tell them apart from one sentence, follow a virtual circuit through its tables, and
compute which way is faster.

Scope: **GATE 2027** (circuit, packet and virtual circuit switching).

## Decide once, or decide each time

:::machine{#fig-ways spec="cn-01-ways" depth="quick"}
:::

A **circuit** reserves. A **datagram** decides again at every router. A **virtual circuit** decides once, and reserves
nothing by itself.

## Which kind of switching is this?

**Spot it:** statements about set-up, order, reserved capacity or delay, and “which is true / false?”.

Two questions settle it. Is there a **set-up**? Is capacity **reserved**?

:::machine{#fig-traits spec="cn-01-traits" depth="quick"}
:::

**Rule:** set-up and reserved: circuit. Set-up only: virtual circuit. Neither: datagram.

::::example{#ex-kind level="medium" title="Three networks" depth="quick"}
Name the kind. (1) Every packet carries the full address. (2) Packets carry a number of 12 bits, and share the links. (3) A silent
user still occupies the line.

:::step{why="Without a set-up the packet must explain itself."}
(1) **Datagram.**
:::

:::step{why="A number means a row was written before. Shared links are not reserved."}
(2) **Virtual circuit.**
:::

:::step{why="Only what is reserved can be empty and still taken."}
(3) **Circuit.**
:::

:::answer
Datagram, virtual circuit, circuit.
:::
::::

:::trap{#trap-tcp-circuit title="A TCP connection is not a virtual circuit"}
The connection lives in the two hosts. The routers do not know it, and its packets are IP datagrams that may take different paths.
TCP puts the bytes in order **at the receiver**.
:::

:::trick{#trick-shared-queue title="Shared link, so queue, so varying delay" depth="quick"}
Reserved capacity means constant delay and waste. Shared capacity means good use, queues, and delays that vary. Test each statement against this one chain.

- **Works when:** the statement is about delay, waste or use of the link.
- **Fails when:** the statement is about order. A virtual circuit shares its links and still keeps the order.
- **Example:** “packet switching has less varying delay than circuit switching” breaks the chain: false.
:::

::::example{#ex-kind-order view="row" level="easy" title="Can P2 overtake P1?" adds="order depends on the path, not on storing" depth="quick"}
In which of the three can the second packet arrive first?

:::step{why="Overtaking needs a second way."}
Circuit and virtual circuit use one path, and each link sends first in, first out.
:::

:::answer
Only with **datagrams**.
:::

:::machine{#fig-ex-kind-order spec="cn-01-ex-datagram" depth="quick"}
:::
::::

::::example{#ex-kind-crash view="row" level="medium" title="A router dies" adds="state inside a switch is lost with the switch" depth="quick"}
A router in the middle fails, and another path exists. What happens in each of the three?

:::step{why="A row in a dead router is gone, and so is a reserved share."}
Circuit and virtual circuit break and must be set up again.
:::

:::step{why="Datagram routers keep nothing about you."}
Later datagrams go round it.
:::

:::answer
Only the **datagram** network goes on by itself, as soon as its routing knows.
:::

:::machine{#fig-ex-kind-crash spec="cn-01-ex-death" depth="quick"}
:::
::::

::::example{#ex-kind-true view="row" level="gate" title="Three statements" adds="storing and reserving are separate properties" depth="quick"}
Which are true? (i) A virtual circuit stores and forwards. (ii) A circuit needs an address in every piece of data. (iii) A datagram
network has a call set-up.

:::step{why="Virtual circuits carry packets."}
(i) is true.
:::

:::step{why="The place on the link says whose data it is."}
(ii) is false.
:::

:::step{why="The first packet is already data."}
(iii) is false.
:::

:::answer
Only **(i)**.
:::
::::

:::pyq{id="it-2004-it-22" view="row" title="Circuit against packet: what is false?" tests="fig-traits,trick-shared-queue" depth="quick"}
:::
:::pyq{id="cse-2005-cs-23" view="row" title="Different paths under TCP and UDP" tests="trap-tcp-circuit" depth="quick"}
:::
:::practice{id="nx-cn-01-05-q01" view="row" title="What holds for a virtual circuit?" depth="quick"}
:::

## Follow a virtual circuit number

**Spot it:** tables with in port, in number, out port, out number.

The number (VCI) is valid on **one link** only. Each switch looks it up and writes the next one.

:::machine{#fig-vc spec="cn-01-vc" depth="quick"}
:::

**Rule:** the pair (in port, in number) finds the row. The out number of one switch is the in number of the next.

::::example{#ex-vc level="medium" title="One row for each switch" depth="quick"}
A connection passes 4 switches. How many table rows does it need, and how many different numbers can its packets carry on the way?

:::step{why="Each switch on the way has one row for it."}
4 rows.
:::

:::step{why="The number belongs to a link: 3 links between switches and 2 to the hosts."}
Up to 5 numbers.
:::

:::answer
**4 rows, up to 5 numbers.**
:::
::::

Fill the two gaps:

:::machine{#fig-vc-task spec="cn-01-vc-task" depth="quick"}
:::

:::trick{#trick-chain-numbers title="Read the tables as dominoes" depth="quick"}
Put the rows in a line so that the out number of one is the in number of the next, on the two ends of the same link. A row that does not fit belongs to another connection.

- **Works when:** you have the tables and the links between the ports.
- **Fails when:** you match numbers and ignore ports. The same number may be used on two ports of one switch.
- **Example:** 12 → 22, 22 → 5: the packet leaves with 5.
:::

::::example{#ex-vc-same view="row" level="easy" title="The same number twice" adds="the port is part of the key" depth="quick"}
At S1, number 5 comes in on port 1 from A and also on port 3 from C. Do the packets get mixed?

:::step{why="The row is found by port and number together."}
(1, 5) and (3, 5) are two rows.
:::

:::answer
**No.** They leave with different numbers, or by different ports.
:::

:::machine{#fig-ex-vc-same spec="cn-01-ex-same" depth="quick"}
:::
::::

::::example{#ex-vc-turn view="row" level="medium" title="Two connections, one link" adds="on a shared link two connections need two numbers" depth="quick"}
A and C both send to B over the link S1 to S2. What must S1 do with their numbers?

:::step{why="S2 sees both on the same port and can tell them apart only by the number."}
S1 must write **different** out numbers.
:::

:::answer
For example 7 for A and 8 for C.
:::

:::machine{#fig-ex-vc-turn spec="cn-01-ex-two" depth="quick"}
:::
::::

::::example{#ex-vc-many view="row" level="gate" title="How many connections fit?" adds="the length of the number limits one link, not the network" depth="quick"}
The number has 10 bits. How many virtual circuits can use one link in one direction, and how many can the network have?

:::step{why="Numbers on one link must differ."}
$2^{10}$ = 1024 on a link.
:::

:::step{why="Another link starts counting anew."}
The network can have more, as long as no link carries more than 1024.
:::

:::answer
**1024 for a link**; no such limit for the whole network.
:::
::::

:::practice{id="nx-cn-01-05-q02" view="row" title="Where does number 9 end?" depth="quick"}
:::

## Which one is faster?

**Spot it:** a set-up time, a message, packets with headers, and both ways are to be compared.

On a circuit nothing is stored, so the message is transmitted **once**, whatever the number of links.

:::machine{#fig-faster spec="cn-01-faster" depth="quick"}
:::

**Rule:** circuit $T_{setup} + \dfrac{M}{R} + h T_p$. Packets $(N + h - 1)\dfrac{L}{R} + h T_p$.

::::example{#ex-faster level="medium" title="A million bits" depth="quick"}
$10^6$ bits, 3 links of 1 Mbps with 2 ms each. Circuit: set-up 100 ms. Packets: 10,000 bits of data and 400 of header.

:::step{why="Set-up, one transmission, three wires."}
100 + 1000 + 6 = 1106 ms.
:::

:::step{why="100 packets of 10.4 ms."}
102 × 10.4 + 6 = 1066.8 ms.
:::

:::answer
**Packets**, by 39.2 ms.
:::
::::

:::trick{#trick-extras title="Compare only the extras" depth="quick"}
Both ways send M bits and cross the same wires. Compare the rest: set-up against (all headers + $h - 1$ packets) / R.

- **Works when:** rate, path and wires are the same for both.
- **Fails when:** the circuit gets only a **part** of the link, such as one slot of 24. Then M / R is different too.
- **Example:** 100 ms against 40 + 20.8 = 60.8 ms: packets win by 39.2 ms.
:::

::::example{#ex-faster-short view="row" level="easy" title="A short message" adds="a set-up weighs most on a short message" depth="quick"}
The same network, but only 20,000 bits. Which is faster?

:::step{why="Extras of the circuit: 100 ms."}
100 + 20 + 6 = 126 ms.
:::

:::step{why="Two packets: (2 + 2) times 10.4 ms."}
41.6 + 6 = 47.6 ms.
:::

:::answer
**Packets**, by far.
:::

:::machine{#fig-ex-faster-short spec="cn-01-ex-shortmsg" depth="quick"}
:::
::::

::::example{#ex-faster-long view="row" level="medium" title="A long message" adds="headers grow with the message and the set-up does not" depth="quick"}
The same network, 3,000,000 bits.

:::step{why="Set-up is still 100 ms."}
100 + 3000 + 6 = 3106 ms.
:::

:::step{why="300 packets."}
302 × 10.4 + 6 = 3146.8 ms.
:::

:::answer
The **circuit**, by 40.8 ms.
:::

:::machine{#fig-ex-faster-long spec="cn-01-ex-longmsg" depth="quick"}
:::
::::

::::example{#ex-faster-equal view="row" level="gate" title="Where does the winner change?" adds="setting the extras equal gives the message size" depth="quick"}
In the same network, after how many packets is the circuit no longer slower?

:::step{why="Each packet has 0.4 ms of header. Two more packets of 10.4 ms are the pipeline."}
0.4 N + 20.8 = 100.
:::

:::answer
N = **198 packets**, 1,980,000 bits: a tie. Beyond it the circuit wins.
:::
::::

:::practice{id="nx-cn-01-05-q03" view="row" title="A slot of a shared link" depth="quick"}
:::
:::practice{id="nx-cn-01-05-q04" view="row" title="Message or packets?" depth="quick"}
:::
:::practice{id="nx-cn-01-05-q05" view="row" title="The longest set-up that still pays" depth="quick"}
:::

:::summary{title="On one screen"}
- Circuit: set-up and reserved. Virtual circuit: set-up only. Datagram: neither.
- Shared links queue, so delay varies. Reserved links waste, so delay is constant.
- Only datagrams can change places. TCP over IP uses datagrams.
- A virtual circuit number lives on one link. Key: in port and in number.
- Circuit time: set-up + M / R + wires. M / R only once.
- Short message: packets. Very long message: circuit, if its set-up costs less than all headers.
:::

Next: [Multiplexing, queues and throughput](lesson:sharing-a-link).
