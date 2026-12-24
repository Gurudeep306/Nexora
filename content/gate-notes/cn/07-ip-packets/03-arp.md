---
id: arp
subject: cn
chapter: ip-packets
title: ARP and the addresses at each hop
order: 3
prerequisites: [ip-header]
pyq_topics: [cn/support, cn/datalink, cn/ip]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 826 (ARP), RFC 1122, section 2.3.2, and Kurose and Ross, Computer Networking, chapter 6."
updated: "2026-12-24"
---

You print a page. Your laptop knows the IP address of the printer, 192.168.1.12. But the network card and the switch between them do not understand IP addresses. They want a
[MAC address](lesson:ethernet-frame). Where does the laptop get it?

:::why{#why}
- **The problem:** IP says **which** machine comes next. The frame needs the number of its network card. Nothing in 192.168.1.12 tells you that.
- **The obvious way:** Type a list into every machine: this IP address, that MAC address.
- **Where it hurts:** 200 machines with 199 rows each are 39,800 rows. One new network card, and 199 lists are wrong.
- **The idea:** Ask the link when you need it: “Who has 192.168.1.12?” The owner answers. Remember the answer for some minutes.
:::

:::terms{#terms}
- **MAC address:** The number of a network card, 48 bits. It counts only on its own link.
- **Link:** Here, all machines that hear a broadcast: one subnet.
- **Frame:** What travels on the link: MAC addresses in front, the IP packet inside.
- **ARP (Address Resolution Protocol):** The question “who has this IP address?” and its answer.
- **ARP table:** Answers that a machine still remembers.
- **Gateway:** The router port on your own link, the door to all other networks.
:::

Scope: **GATE support** (needed for IP and Ethernet questions). Asked in 2019, 2021, 2024 and 2025.

## A paper for number 23

:::machine{#fig-hall spec="cn-07-story-hall" depth="quick"}
:::

- The IP address is the roll number: given out by somebody, and useful to find the right room.
- The MAC address is the face: it belongs to the card.
- ARP connects the two, but only inside one room.

## Build it yourself

1. **Calculate the MAC address from the IP address.** *Fails:* the card got its number in the factory, the IP address came later.
2. **Ask everybody before each packet.** *Fails:* a film of a million packets disturbs the whole link a million times, and each packet waits for an answer.
3. **Ask once and keep the answer for ever.** *Fails:* the printer gets a new card, and your frames go to a card that no longer exists.
4. **Ask once and keep it for some minutes.** This is the ARP table.
5. **And a server in another country?** Your question cannot leave the room: routers do not pass broadcasts on. But you do not need its card at all. You need the card of the **next** machine, the
   gateway.

:::intuition{#picture title="Keep this picture" depth="quick"}
The IP address is the final station on your ticket. The MAC address is the number of the train you take now. At every change the train is another one, and the ticket stays the same.
:::

:::world{#world}
- **`arp -a`:** Shows the ARP table of your laptop. The gateway is nearly always in it. Ping your phone, look again, and one more row may be there.
- **An address used twice:** Before a machine uses a new address, it asks with ARP whether somebody has it already.
- **A weak point:** Anybody on the link can answer, and nobody checks. In an open Wi-Fi an attacker can claim to be the gateway. This is called ARP spoofing.
:::

## Who has this address?

**Picture it:** your laptop has a packet ready. Before it can leave, three small questions are answered, in this order:

- Is the target near? Lay the [mask](lesson:subnetting) over both addresses. This tells **whose** card is needed: the target's or the gateway's.
- Is that IP address in my ARP table? Then I am done.
- If not: ask everybody on the link, and keep the packet until the answer comes.

:::machine{#fig-arp spec="cn-07-arp" depth="quick"}
:::

**Rule:** the **request** goes to everybody (MAC `ff:ff:ff:ff:ff:ff`), the **reply** to the asker alone. The question is always for a machine
on the **own** link: the target if it is near, the gateway if it is far.

In words: the asker does not know whom to ask, so it asks all. The owner knows the asker, because the question carried both of its addresses. So one frame is enough for the answer.

::::example{#ex-arp level="medium" title="Which address does it ask for?" depth="quick"}
A host 10.1.1.20/24 with the gateway 10.1.1.1 sends to 10.1.2.20. Its ARP table is empty. For which IP address does it send a request?

:::step{why="/24: compare the first three octets."}
10.1.1 and 10.1.2 differ: the target is far.
:::

:::step{why="A broadcast does not cross a router."}
Asking for 10.1.2.20 would get no answer here.
:::

:::answer
For **10.1.1.1**, the gateway.
:::
::::

**Spot it:** “which protocol finds the MAC address?”, or statements about broadcast and reply.

:::trick{#trick-who-knows title="Who knows whose address?" depth="quick"}
A sender that knows the MAC address writes it into the frame. One that does not must broadcast.

- **Works when:** you judge requests and replies.
- **Fails when:** a host announces its own address after it was changed. That is a broadcast that nobody asked for (gratuitous ARP).
- **Example:** the asker knows nobody: broadcast. The answerer has read the asker’s address: no broadcast.
:::

::::example{#ex-arp-near view="row" level="easy" title="A near target" adds="no router takes part" depth="quick"}
The laptop 192.168.1.10/24 prints on 192.168.1.12. Whom does it ask, and who answers?

:::step{why="Both are in 192.168.1.0/24."}
It asks for 192.168.1.12 itself.
:::

:::answer
It asks **everybody**, and the **printer** answers.
:::

:::machine{#fig-ex-arp-near spec="cn-07-ex-arp-near" depth="quick"}
:::
::::

::::example{#ex-arp-known view="row" level="medium" title="The second packet" adds="the table saves the question" depth="quick"}
One second later the laptop sends to the web server again. What is different?

:::step{why="The pair of the gateway is still in the table."}
No request is needed.
:::

:::answer
**The frame goes at once.** Entries are deleted after some minutes, because a card may be replaced.
:::

:::machine{#fig-ex-arp-known spec="cn-07-ex-arp-known" depth="quick"}
:::
::::

::::example{#ex-arp-count view="row" level="gate" title="How many requests on the whole way?" adds="each link has its own ARP" depth="quick"}
Host A, router R1, router R2, host B stand in a row on Ethernet links. All tables are empty. A sends one packet to B. How many ARP requests are sent?

:::step{why="A asks for R1."}
One on the first link.
:::

:::step{why="R1 asks for R2, and R2 asks for B."}
One on each further link.
:::

:::answer
**3**, one for each link.
:::
::::

:::pyq{id="cse-2025-2-cs-6" view="row" title="ARP and TCP, two statements" tests="fig-arp" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-8" view="row" title="Is it a broadcast?" tests="trick-who-knows" depth="quick"}
:::
:::pyq{id="cse-2019-cs-29" view="row" title="How X finds the MAC address of Y" tests="fig-arp" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-24" view="row" title="Which one translates nothing?" tests="fig-arp" depth="quick"}
:::
:::pyq{id="cse-2005-cs-24" view="row" title="What is ARP for?" tests="fig-arp" depth="quick"}
:::

:::practice{id="nx-cn-07-03-q01" view="row" title="Statements about request and reply" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q02" view="row" title="A target on another network" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q05" view="row" title="Requests along a path" depth="quick"}
:::

## Which addresses at this hop?

**Picture it:** follow a parcel from Chennai to Delhi. On the parcel stand the sender and the receiver, from start to end.

On the freight paper of each truck stand two depots: from here, to there. At each depot
the truck is unloaded, and a new paper is written.

- The parcel is the IP packet. Its two addresses stay.
- The freight paper is the frame. Its two MAC addresses hold for one link.
- A switch is only a crossing on the road. Nobody unloads there.

:::machine{#fig-hops spec="cn-07-hops" depth="quick"}
:::

**Rule:** **IP addresses: end to end. MAC addresses: from this device to the next one that has an IP address.** Each router writes a new pair,
a switch never. (NAT breaks the first half: it changes an IP address.)

::::example{#ex-hops level="medium" title="Four addresses on the middle link" depth="quick"}
X, router R1, router R2, Y. A packet goes from X to Y. Which four addresses does the frame between R1 and R2 carry?

:::step{why="The ends do not change."}
IP: from X to Y.
:::

:::step{why="The frame lives on this link only."}
MAC: from R1’s card on this link to R2’s card on this link.
:::

:::answer
**IP X → Y, MAC R1 → R2.**
:::
::::

**Spot it:** a path with switches and routers, and “which MAC or IP address does the frame carry here?”

:::trick{#trick-delete-switches title="Delete the switches" depth="quick"}
Take switches, hubs and access points out of the drawing. The MAC addresses are those of the two neighbours that are left.

- **Works when:** you ask for the addresses in a frame.
- **Fails when:** the frame is meant for the switch itself, for example to manage it. Then the switch acts as a host.
- **Example:** X, switch, router, Y: on the first link MAC X → router.
:::

::::example{#ex-hops-near view="row" level="easy" title="Only a switch between" adds="without a router both pairs name the ends" depth="quick"}
Laptop and printer hang on one switch. Which MAC address is the target of the frame?

:::step{why="No router is on the way."}
The next device with an IP address is the printer.
:::

:::answer
**That of the printer.** The switch reads it and changes nothing.
:::

:::machine{#fig-ex-hops-near spec="cn-07-ex-hops-near" depth="quick"}
:::
::::

::::example{#ex-hops-back view="row" level="medium" title="The answer comes back" adds="source and target change places, on both layers" depth="quick"}
The DNS server answers the web server. Which MAC addresses are on the link between R1 and R2?

:::step{why="Now R1 sends to R2."}
The same two cards as before, the other way round.
:::

:::answer
**R1’s card as source, R2’s as target.** IP: from the DNS server to the web server.
:::

:::machine{#fig-ex-hops-back spec="cn-07-ex-hops-back" depth="quick"}
:::
::::

::::example{#ex-hops-count view="row" level="gate" title="Count the frames" adds="one pair of MAC addresses for each link between routers" depth="quick"}
A path has 4 routers and 3 switches, one of them between two routers. How many different pairs of MAC addresses carry the packet?

:::step{why="Delete the switches."}
Host, 4 routers, host.
:::

:::step{why="Count the gaps."}
6 devices, 5 gaps.
:::

:::answer
**5.** One pair of IP addresses for all of them.
:::
::::

:::pyq{id="cse-2024-2-cs-13" view="row" title="The addresses as the packet leaves X" tests="trick-delete-switches" depth="quick"}
:::

:::practice{id="nx-cn-07-03-q03" view="row" title="Pairs of MAC addresses" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q04" view="row" title="A frame between two routers" depth="quick"}
:::

:::proof{#why-two of="the need for two kinds of addresses" depth="deep"}
Could one address do both jobs? A MAC address is fixed in the card and says nothing about the place. A router would need a row for every
card in the world. An IP address begins with its network, so one row serves a whole network.

Could a frame carry only IP addresses? The link must also work for other protocols, and for a host that has no IP address yet, as in DHCP. So
each layer keeps its own address, and ARP is the bridge between them.
:::

:::summary{#summary title="On one screen" depth="quick"}
- ARP: IP address in, MAC address out, on the own link only.
- Request: broadcast. Reply: to the asker alone.
- Near target: ask for the target. Far target: ask for the gateway.
- IP addresses stay from end to end (without NAT).
- MAC addresses change at every router, never at a switch.
- r routers: r + 1 pairs of MAC addresses.
:::

Next: [DHCP](lesson:dhcp), for the host that has no address yet.
