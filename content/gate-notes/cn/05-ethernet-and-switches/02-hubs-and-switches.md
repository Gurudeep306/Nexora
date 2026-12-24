---
id: hubs-and-switches
subject: cn
chapter: ethernet-and-switches
title: Who sees the frame?
order: 2
prerequisites: [ethernet-frame]
pyq_topics: [cn/datalink]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every network is run frame by frame by _checks/cn/_ch05_02.py."
  - "PYQs: src/gate/questions.json (cn/datalink); every key derived again in _checks/cn/_ch05_02.py."
  - "Facts checked against IEEE 802.1D and 802.1Q, and Tanenbaum and Wetherall, Computer Networks, section 4.8."
updated: "2026-12-24"
---

In a lab with 60 PCs you copy a large file to your neighbour. The other 58 notice nothing, and can copy files at the same time. On the first Ethernet this was impossible. What has changed is a small box in the
corner that nobody ever had to explain the lab to. How does it know where you sit?

**GATE support:** collision domains, learning tables and bridges were asked in 2004, 2005 and 2019.

:::why{#why}
- **The problem:** An office has grown from 5 to 60 machines, and all share one 10 Mbps cable.
- **The obvious way:** Make the cable longer and plug everybody in.
- **Where it hurts:** Only one of the 60 can send at a time, so each gets about 0.17 Mbps on average. Everybody can read everything. One bad plug stops all.
- **The idea:** Put a box in the middle. It reads the address on each frame, and sends it only into the cable that leads to the receiver.
:::

:::terms{#terms}
- **Port:** A socket of the box, with one cable in it.
- **Hub:** A box that repeats every signal on all other cables, without understanding it. With two cables it is a **repeater**.
- **Switch:** A box that reads the MAC address and picks a port. An older name, for few ports, is **bridge**.
- **Router:** A box that reads the IP address and joins different networks.
- **Broadcast:** A frame for everybody in the LAN.
- **Flood:** Send a frame out through all ports except the one it came in by.
:::

## The clerk in the post room

A new clerk stands in a post room with four doors, and has no list of names. How can letters reach the right door?

:::machine{#fig-post spec="cn-05-real-post" depth="quick"}
:::

## Build the box yourself

1. **A box that joins all cables.** This is a **hub**. If one plug is bad, only this machine is off. *Fails:* it is still one shared cable, only folded up. One sends, all others wait.
2. **A box that takes the whole frame in first**, and then sends it on. Now two cables never carry the same signal, so two machines can send at the same time. *Fails:* every frame still goes to everybody.
3. **A box with a list:** this address is behind that port. *Fails:* somebody must type the list, and change it whenever a laptop moves.
4. **A box that writes the list itself.** Every frame says who sent it, and the box sees through which port it came. This is a **switch**.

One thing is left. If everybody in a town hung on such switches, each switch would need a list of the whole town, and each call to all would reach the whole town. For this there is the **router**: it joins
networks, not machines.

:::intuition{#picture title="Keep this picture" depth="quick"}
A **hub** is a loudspeaker. A **switch** is a clerk who knows every person in the house. A **router** is the post office: it does not know you, only your town.
:::

:::world{#world}
- **The box at home:** Your Wi-Fi router is three things in one case: a router to the internet, a switch with a few sockets, and an access point.
- **Ask your laptop:** `arp -a` lists MAC addresses of machines in your LAN. The router is almost always among them.
- **College and offices:** Every floor has switches in a cabinet. VLANs keep labs, staff and guests apart on the same boxes.
- **Hubs:** You will hardly find one today. They live on in exam questions, because they behave like the old shared cable.
:::

## Collision domains and broadcast domains

**Picture it:** you are asked to make a slow network faster. First you must know who is in whose way. Around every machine there are two circles:

- **Collision domain:** all whose signals can destroy mine. Think of people who talk in one room.
- **Broadcast domain:** all who hear me when I call “everybody!”. Think of the loudspeaker of a building: it reaches many rooms.

Swap the box in the middle, and see how the circles change.

:::machine{#fig-domains spec="cn-05-domains" depth="quick"}
:::

**Rule:** a hub ends nothing. A switch ends **collision** domains at each port. A router ends **both**.

A small collision domain is good: fewer machines disturb each other. A small broadcast domain is good too: fewer are interrupted by calls that are not for them.

::::example{#ex-domains level="medium" title="A switch with a hub on it" depth="quick"}
Three PCs hang on a switch. On its fourth port hangs a hub with three more PCs. Count both kinds of domains.

:::step{why="Every port of the switch starts a new collision domain."}
Four ports in use: **4** collision domains. The hub and its PCs share one.
:::

:::step{why="Neither a switch nor a hub stops a broadcast."}
**1** broadcast domain
:::

:::answer
**4 and 1.**
:::
::::

**Spot it:** “collision domain”, “broadcast domain”, “which device reduces”.

:::trick{#trick-erase title="Erase the boxes, count the pieces" depth="quick"}
Erase all switches, bridges and routers, but leave the cables. The pieces that are left are the collision domains. For broadcast domains, erase the routers only.

- **Works when:** hubs stay in the drawing. They hold their cables together.
- **Fails when:** the switches have VLANs. Then each VLAN is a broadcast domain of its own.
- **Example:** 3 PCs and a hub on a switch: 4 pieces. No router: 1 piece.
:::

::::example{#ex-domains-hub view="row" level="easy" title="Only a hub" adds="a hub makes one domain of everything" depth="quick"}
Four PCs hang on one hub. How many domains of each kind?

:::step{why="Nothing to erase."}
One piece, for both questions
:::

:::answer
**1 and 1.** It is still the old shared cable, folded into a box.
:::

:::machine{#fig-ex-hub spec="cn-05-ex-hub" depth="quick"}
:::
::::

::::example{#ex-domains-router view="row" level="medium" title="A router between two switches" adds="cables between boxes count as well" depth="quick"}
A router joins two switches. Two PCs hang on each switch. How many domains of each kind?

:::step{why="Erase switches and router. Every cable is left alone."}
4 cables to PCs and 2 to the router: 6 pieces
:::

:::step{why="Erase only the router."}
2 pieces
:::

:::answer
**6 collision domains, 2 broadcast domains.**
:::

:::machine{#fig-ex-two-lans spec="cn-05-ex-two-lans" depth="quick"}
:::
::::

::::example{#ex-domains-share view="row" level="gate" title="What does a bridge bring?" adds="from domains to the share of one PC" depth="quick"}
20 PCs share a 10 Mbps hub. A bridge now splits them into two hubs with 10 PCs each. What is the average share of a PC before and after, if all frames stay on their own side?

:::step{why="All PCs of a collision domain share the 10 Mbps."}
$\frac{10}{20}$, then $\frac{10}{10}$
:::

:::answer
**0.5 Mbps, then 1 Mbps.** A broadcast still reaches all 20.
:::
::::

:::pyq{id="it-2005-cs-28" view="row" title="What a bridge does not do" tests="fig-domains" depth="quick"}
:::
:::practice{id="nx-cn-05-02-q01" view="row" title="Count both kinds" depth="quick"}
:::

## A switch learns

**Picture it:** you have unpacked a switch and plugged in four cables. Its table is empty, and the first frame comes in. It does not know where the receiver is. What can it do that is never wrong?

- **Send it to everybody.** That is wasteful, but the receiver surely gets it.
- **And remember the sender.** The frame came in by this port, so its sender lives behind this port.

After a few frames it knows them all.

:::machine{#fig-learn spec="cn-05-learn" depth="quick"}
:::

For every frame, the switch does two things, in this order:

1. **Learn** from the **source**: this machine is behind this port.
2. **Decide** by the **destination**:
   - known behind another port: **forward** it there,
   - unknown, or broadcast: **flood**, send it to all other ports,
   - known behind the **same** port: **drop** it, it has already arrived.

**Rule:** learn from the source, decide by the destination.

The source is a fact: the frame has just come from there. The destination is only a wish.

::::example{#ex-learn level="medium" title="Three frames, empty table" depth="quick"}
A, B and C hang on ports 1, 2 and 3. The table is empty. The frames are A to B, B to A, C to B. Who gets each one?

:::step{why="B is unknown. The switch learns A."}
A to B: flooded to **B and C**.
:::

:::step{why="A is known, B is learned, then B is known."}
B to A: only **A**. C to B: only **B**.
:::

:::answer
C has seen **one** frame that was not for it.
:::
::::

**Spot it:** “transparent bridge”, “forwarding table”, “table is initially empty”.

:::trick{#trick-who-spoke title="Who has spoken already?" depth="quick"}
The switch knows exactly the machines whose frames have come past. Keep a list of the senders. A frame is flooded if its destination is not on it.

- **Works when:** the frame of that sender really reached this switch.
- **Fails when:** there are several switches. One that did not get the frame has learned nothing.
- **Example:** after A to B and B to A, both are known. C is not.
:::

::::example{#ex-learn-two view="row" level="easy" title="Question and answer" adds="only the first frame is flooded" depth="quick"}
Three machines, an empty table. A asks C, and C answers. How often is a frame flooded?

:::step{why="C is unknown at first. When C answers, A is on the list."}
Flood, then forward
:::

:::answer
**Once.**
:::

:::machine{#fig-ex-ask spec="cn-05-ex-ask" depth="quick"}
:::
::::

::::example{#ex-learn-hub view="row" level="medium" title="Both behind one hub" adds="same port: the frame is dropped" depth="quick"}
D and E hang on a hub, the hub on port 2 of a switch. D sends to A, then E sends to D. What does the switch do with the second frame?

:::step{why="D is known behind port 2, and the frame came in through port 2."}
The hub has already carried it to D.
:::

:::answer
It **drops** the frame, but it has learned where E is.
:::

:::machine{#fig-ex-same-port spec="cn-05-ex-same-port" depth="quick"}
:::
::::

::::example{#ex-learn-switches view="row" level="gate" title="Two switches in a row" adds="every switch has a table of its own" depth="quick"}
A and B hang on S1, C on S2, and one cable joins the switches. First A sends to C, then B to A. Which machines does each switch know?

:::step{why="C is unknown, so the frame reaches both switches."}
S1 and S2 learn A.
:::

:::step{why="S1 knows A and forwards only there."}
S1 learns B. S2 never sees this frame.
:::

:::answer
S1 knows **A and B**, S2 knows only **A**.
:::

:::machine{#fig-ex-two-switches spec="cn-05-ex-two-switches" depth="quick"}
:::
::::

:::trap{#trap-learn title="Nothing is learned from the destination" depth="quick"}
A frame **to** C does not tell where C is. The entry for C appears only when C itself sends something.
:::

:::practice{id="nx-cn-05-02-q02" view="row" title="How many copies?" depth="quick"}
:::

## Counting switches

**Picture it:** 15 machines, but the shop sells only switches with 8 ports. Two of them have 16 ports, so that should do. You join them with a cable, and now two machines are left without a port: the cable took one **at each end**.

Think of paper strips glued together. Every joint costs a bit of both strips.

:::machine{#fig-counting spec="cn-05-counting" depth="quick"}
:::

- $n$ switches with $p$ ports have $np$ ports.
- To join them all, $n - 1$ cables are enough. Each one takes 2 ports.

**Rule:** $\text{free ports} = np - 2(n - 1)$.

Read it as: all ports, less two for each joint. For the joints, 1 cable is enough for 2 switches, 2 for 3, and so on: always one fewer than switches.

::::example{#ex-count level="medium" title="Thirty machines" depth="quick"}
How many 8-port switches do 30 machines need?

:::step{why="Each further switch wins 6 ports."}
$8, 14, 20, 26, 32$
:::

:::answer
**5**, with 2 ports to spare.
:::
::::

**Spot it:** “minimum number of switches”, “8-port switches”, “no separate uplink ports”.

:::trick{#trick-first-switch title="The first gives p, every other p − 2" depth="quick"}
Take $p$ machines away for the first switch. Divide the rest by $p - 2$ and round up. Add 1.

- **Works when:** ordinary ports join the switches, with no spare cable.
- **Fails when:** there are separate uplink ports. Then each switch gives all its $p$ ports.
- **Example:** 15 machines, 8 ports: $\frac{7}{6}$ rounds up to 2, plus 1 is 3.
:::

::::example{#ex-count-two view="row" level="easy" title="Two switches" adds="one cable costs two ports" depth="quick"}
How many machines fit on two 8-port switches that are joined?

:::step{why="One cable, one port at each end."}
$16 - 2$
:::

:::answer
**14.**
:::

:::machine{#fig-ex-fourteen spec="cn-05-ex-fourteen" depth="quick"}
:::
::::

::::example{#ex-count-24 view="row" level="medium" title="A floor with 100 machines" adds="larger switches lose a smaller share" depth="quick"}
How many 24-port switches do 100 machines need?

:::step{why="The first takes 24. The others win 22 each."}
$\frac{76}{22} \approx 3.45$, so 4 more
:::

:::answer
**5.** They have $120 - 8 = 112$ free ports.
:::

:::machine{#fig-ex-hundred spec="cn-05-ex-hundred" depth="quick"}
:::
::::

::::example{#ex-count-spare view="row" level="gate" title="With one spare cable" adds="a cable more than the tree needs" depth="quick"}
57 machines, 16-port switches. If any one cable between switches breaks, all must still be joined. How many switches are needed?

:::step{why="The cheapest way is a ring: as many cables as switches."}
$16n - 2n = 14n \ge 57$
:::

:::answer
**5.** Without the spare cable 4 would do: $64 - 6 = 58$.
:::
::::

:::pyq{id="cse-2019-cs-49" view="row" title="15 machines, 8-port switches" tests="trick-first-switch" depth="quick"}
:::
:::practice{id="nx-cn-05-02-q03" view="row" title="Fifty machines" depth="quick"}
:::
:::practice{id="nx-cn-05-02-q04" view="row" title="The other way round" depth="quick"}
:::

## Bridge or router?

**Picture it:** both boxes take a frame in and send it out somewhere else. So why are there two kinds?

- A switch must know **every single machine**. That works for a building, not for the world.
- A router knows only **networks**, like the post that sorts letters by town. For this it needs an address that says where a machine is: the IP address.

Follow one packet through both boxes, and look at what changes.

:::machine{#fig-crossing spec="cn-05-crossing" depth="quick"}
:::

| | Switch, bridge | Router |
|---|---|---|
| Reads | MAC address (layer 2) | IP address (layer 3) |
| Table from | watching senders | route messages, or by hand |
| The frame | stays as it is | gets new MAC addresses |
| Broadcast | passes | stops |

**Rule:** a switch changes nothing in a frame. A router writes a new frame.

So machines never notice a switch on the way. But they must know their router: they send it every frame that leaves the LAN.

::::example{#ex-cross level="medium" title="Which addresses does B see?" depth="quick"}
A sends a packet to B, through a switch, then a router. Which source addresses are in the frame that reaches B?

:::step{why="The router has written a new frame."}
Source MAC: the router's, on B's side.
:::

:::answer
MAC of the **router**, IP of **A**. The switch does not appear anywhere.
:::
::::

**Spot it:** “transparent bridge and router”, “which is NOT true”.

:::trick{#trick-end-hop title="IP: both ends. MAC: this hop" depth="quick"}
IP addresses name the two ends of the whole way. MAC addresses name the two ends of the hop from one router to the next.

- **Works when:** only switches and routers are on the way.
- **Fails when:** a [NAT box](lesson:nat) is on the way. It writes new IP addresses too.
- **Example:** A, router, B: two hops, so two pairs of MAC addresses.
:::

::::example{#ex-cross-switch view="row" level="easy" title="Only a switch between them" adds="nothing at all is changed" depth="quick"}
A sends to B on the same LAN, through one switch. What does the switch change?

:::step{why="It reads the destination and picks a port."}
Same MAC addresses, same IP addresses, same TTL
:::

:::answer
**Nothing.** That is why it is called transparent.
:::

:::machine{#fig-ex-one-switch spec="cn-05-ex-one-switch" depth="quick"}
:::
::::

::::example{#ex-cross-two view="row" level="medium" title="Two routers" adds="one new frame for each hop" depth="quick"}
A packet goes from A over R1 and R2 to B. How many different destination MAC addresses does it meet?

:::step{why="Three hops, each with its own frame."}
R1, then R2, then B
:::

:::answer
**3.** The destination IP address is B's all the time, and the TTL falls by 2.
:::

:::machine{#fig-ex-two-routers spec="cn-05-ex-two-routers" depth="quick"}
:::
::::

::::example{#ex-cross-table view="row" level="gate" title="The size of the tables" adds="why the world needs routers" depth="quick"}
40 LANs with 200 machines each are joined, once by switches, once by one router. How many entries can the central box need?

:::step{why="A switch needs one for each machine it hears."}
$40 \cdot 200 = 8000$
:::

:::step{why="A router needs one for each network."}
40
:::

:::answer
**8000 against 40** routes. And with switches, every broadcast reaches all 8000 machines.
:::
::::

:::pyq{id="cse-2004-cs-16" view="row" title="Which statement is not true?" tests="fig-crossing" depth="quick"}
:::
:::practice{id="nx-cn-05-02-q05" view="row" title="After the router" depth="quick"}
:::

## VLANs: one switch, several networks

**Picture it:** in a college, students and the exam office are plugged into the same switches. Broadcasts of the students should not reach the exam office. Must you buy a second set of switches and cables?

No. **Colour the ports.** Ports of the same colour can talk to each other, as if they had a switch of their own. Each colour is a **virtual LAN**, or VLAN, and has a number.

:::machine{#fig-vlans spec="cn-05-vlans" depth="quick"}
:::

- Between two switches, one cable carries **all** VLANs. It is called a **trunk**.
- How does the other switch know the colour? The frame gets a **tag** of 4 bytes with the number.
- The tag is taken off again before a PC gets the frame.

**Rule:** a frame never leaves its VLAN. So each VLAN is **one broadcast domain**, and only a router joins two of them.

The boxes are shared, the networks are not. If somebody moves to another room, you change a number in the switch, and no cable.

::::example{#ex-vlan level="medium" title="Domains of a coloured switch" depth="quick"}
A switch has 24 ports, each with one PC. 10 ports are in VLAN 10, 8 in VLAN 20, 6 in VLAN 30. How many broadcast domains are there, and who hears a broadcast in VLAN 20?

:::step{why="Each colour is a network of its own."}
3 VLANs
:::

:::answer
**3 broadcast domains.** The **7** other PCs of VLAN 20 hear it.
:::
::::

**Spot it:** “VLAN”, “802.1Q”, “trunk”, “tagged frame”.

:::trick{#trick-redraw title="Draw one switch for each colour" depth="quick"}
Draw the network once for each VLAN, with only its own ports. Then answer as for ordinary switches.

- **Works when:** every trunk carries all the VLANs.
- **Fails when:** a trunk leaves one out. Then this VLAN falls into two parts.
- **Example:** 2 switches, 2 VLANs: draw 2 separate networks with 2 switches each.
:::

::::example{#ex-vlan-hears view="row" level="easy" title="Who hears B?" adds="the VLAN decides, not the box" depth="quick"}
A and B are on S1, C and D on S2. A and C are in VLAN 10, B and D in VLAN 20. B sends a broadcast. Who hears it?

:::step{why="Only ports of VLAN 20 get it."}
A is on the same switch, but has another colour.
:::

:::answer
Only **D**, on the other switch.
:::

:::machine{#fig-ex-vlan-b spec="cn-05-ex-vlan-b" depth="quick"}
:::
::::

::::example{#ex-vlan-tag view="row" level="medium" title="The largest tagged frame" adds="the tag makes the frame longer" depth="quick"}
A frame with 1500 bytes of data crosses a trunk. How long is it there?

:::step{why="The tag stands between the source address and the type."}
$1518 + 4$
:::

:::answer
**1522 bytes.** 12 bits of the tag are the VLAN number, so there can be 4096 numbers, of which 4094 are usable.
:::

:::machine{#fig-ex-vlan-one spec="cn-05-ex-vlan-one" depth="quick"}
:::
::::

::::example{#ex-vlan-router view="row" level="gate" title="From one VLAN to the other" adds="neighbours that need a router" depth="quick"}
A (VLAN 10) and B (VLAN 20) hang on the same switch. A router hangs on it too, with one trunk cable. How often does a packet from A to B pass through this cable?

:::step{why="The switch does not join colours."}
To the router with tag 10, back from it with tag 20
:::

:::answer
**Twice**, although A and B are neighbours on the same box.
:::
::::

:::practice{id="nx-cn-05-02-q06" view="row" title="Two switches, three VLANs" depth="quick"}
:::

## The whole picture

You open a page in the college lab. What happens to your frame?

- It goes to the **switch**. The switch notes your port, and sends the frame only towards the router.
- The PC beside you hears nothing of it, and can send at the same time.
- Your port belongs to the **VLAN** of the lab. The exam office has the same switch, but another colour.
- The **router** reads the IP address, and puts your packet into a new frame for the way out.

:::summary{#summary title="On one screen" depth="quick"}
- A hub repeats, a switch picks a port by MAC address, a router picks a way by IP address.
- Erase switches and routers: the pieces are collision domains. Erase only routers: broadcast domains.
- Learn from the source. Decide by the destination: forward, flood or drop.
- $n$ switches with $p$ ports: $np - 2(n - 1)$ are free.
- A switch leaves the frame as it is. A router writes a new one.
- A VLAN is one broadcast domain. Its tag has 4 bytes.
:::

Next: [a spare link without a loop](lesson:spanning-tree).
