---
id: icmp
subject: cn
chapter: ip-packets
title: ICMP, ping and traceroute
order: 5
prerequisites: [ip-header]
pyq_topics: [cn/support]
est_minutes: 38
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 792 (messages), RFC 1122, section 3.2.2, RFC 1191 (path MTU), and Kurose and Ross, Computer Networking, chapter 5."
updated: "2026-12-24"
---

A web page does not open. Is it your Wi-Fi, your provider, or the server on the other side of the world? In the browser it all looks the same. Two small commands, `ping` and `tracert`,
tell you in seconds. How can they know?

IP [promises nothing](lesson:ip-header) and drops packets when it must. This lesson is about the notes that come back.

:::why{#why}
- **The problem:** A packet is dropped at the seventh of twelve routers. The sender sees only that no answer comes.
- **The obvious way:** Wait and send again.
- **Where it hurts:** If the route is missing or the packet is too long, the hundredth try fails like the first. And nobody knows where to look for the fault.
- **The idea:** The machine that drops the packet knows the reason, and the sender's address is on the label. So it sends a short note back.
:::

:::terms{#terms}
- **ICMP (Internet Control Message Protocol):** The rules for these notes. They travel inside IP packets.
- **Type and code:** Two numbers in the note. The type is the kind of trouble, the code the exact reason.
- **Echo:** A question that only asks “are you there?”. `ping` sends it.
- **TTL:** The counter in the IP header that each router lowers by 1.
- **DF:** The bit that forbids cutting a packet.
:::

Scope: **GATE support**. Asked in the IT papers of 2005 and 2006.

## A packet vanishes

:::machine{#fig-silence spec="cn-07-story-silence" depth="quick"}
:::

- Silence has a hundred reasons. A note has one.
- **Who** writes the note tells you how far the packet came.

## What must stand in such a note?

1. **“Your packet was lost.”** *Not enough:* which one? The laptop has sent thousands.
2. **Add the beginning of the lost packet:** its IP header and the next 8 bytes. There stand the port numbers, so the laptop finds the program.
3. **Add the reason as a number:** type and code. A program can then react by itself, for example with shorter packets.
4. **Send a note for everything that is lost?** *Fails:* the note may be lost too, and a note about the note would follow, without end. So there is never a note about an error note.

ICMP reports. It does not repair: no packet is sent again because of it.

:::intuition{#picture title="Keep this picture" depth="quick"}
A letter comes back with a stamp: “moved”, “no such house number”, “not enough postage”. The post did not deliver it, but the stamp tells you what to do next.
:::

:::world{#world}
- **`ping`:** Sends an echo request once a second and measures the time until the reply. Some servers are told not to answer, so silence does not prove that they are off.
- **`tracert` (Windows), `traceroute` (Linux):** Lists the routers on the way. Try it with a site in India and one far away, and compare the times.
- **Three stars in the list:** This router sent no note. If later lines appear, it still passes packets on.
- **Your browser:** “Connection refused” means that the server was reached, but the port is closed.
:::

## How traceroute finds the way

**Picture it:** you want to know every station on a road, but no station tells you anything by itself. You only know one rule: a traveller whose food runs out at a station gets a note from there.

- Send one traveller with food for one day. The first station writes.
- Send one with food for two days. The second station writes.
- Go on until the answer comes from the goal itself.

The food is TTL. Traceroute turns a protection against circles into a map.

:::machine{#fig-trace spec="cn-07-trace" depth="quick"}
:::

**Rule:** the packet with TTL $k$ dies at router $k$, and that router answers **type 11**, time exceeded. The target answers something else: **type 3**
(UDP to a closed port) or **type 0** (ping). That is the sign to stop.

In words: every router on the way answers in the same manner. As soon as the answer is another one, you are there.

::::example{#ex-trace level="medium" title="Count the messages" depth="quick"}
The target is behind 4 routers. Traceroute sends 3 packets for each TTL. How many ICMP messages of type 11 come back, and how many packets were sent?

:::step{why="Each router ends 3 packets."}
4 × 3 = 12 messages of type 11.
:::

:::step{why="TTL 5 reaches the target."}
5 × 3 = 15 packets.
:::

:::answer
**12 messages and 15 packets.** The last 3 packets get another answer.
:::
::::

**Spot it:** traceroute, or packets with TTL 1, 2, 3.

:::trick{#trick-type-eleven title="Type 11 comes from the middle" depth="quick"}
Time exceeded comes from a router on the way. Any other answer means that the target was reached or the packet was stopped.

- **Works when:** you read a list of answers.
- **Fails when:** a type 11 has code 1. That comes from the target: a fragment is missing.
- **Example:** 11, 11, 11, 3: three routers and the target.
:::

::::example{#ex-trace-dns view="row" level="easy" title="A shorter way" adds="the number of rows is the number of hops" depth="quick"}
Traceroute from the laptop to the DNS server prints three lines. How many routers are on the way?

:::step{why="The last line is the target."}
3 − 1 = 2.
:::

:::answer
**2**: the home router and R1.
:::

:::machine{#fig-ex-trace-dns spec="cn-07-ex-trace-dns" depth="quick"}
:::
::::

::::example{#ex-trace-star view="row" level="medium" title="A star in the list" adds="a silent router still passes packets on" depth="quick"}
Line 2 shows only `*`, line 3 a router again. Is the way broken at hop 2?

:::step{why="Packets with TTL 3 came through hop 2."}
So it forwards.
:::

:::step{why="It only sends no ICMP."}
Many routers are set up like this.
:::

:::answer
**No.** Only the answer is missing.
:::

:::machine{#fig-ex-trace-star spec="cn-07-ex-trace-star" depth="quick"}
:::
::::

::::example{#ex-trace-ways view="row" level="gate" title="Two routers that are not connected" adds="each packet may take another way" depth="quick"}
Traceroute shows R5 and then R9, but there is no link between them. How can this be?

:::step{why="The packets with TTL 5 and TTL 6 are different packets."}
The tables may have changed in between, or the traffic is shared over two ways.
:::

:::answer
**Each line belongs to its own packet.** Traceroute shows a possible way, not one that a packet really took.
:::
::::

:::pyq{id="it-2005-cs-26" view="row" title="How are the hosts found?" tests="fig-trace" depth="quick"}
:::

:::note
GATE IT 2005, Q26: option (C) says “ICMP reply”. The routers send **time exceeded**, not an echo reply. The option is meant as “each router answers in order”.
:::

:::practice{id="nx-cn-07-05-q01" view="row" title="What the target sends back" depth="quick"}
:::
:::practice{id="nx-cn-07-05-q02" view="row" title="Messages from five routers" depth="quick"}
:::
:::practice{id="nx-cn-07-05-q06" view="row" title="A list of answers" depth="quick"}
:::

## Which error comes back?

**Picture it:** follow the packet with your finger and stop where it cannot go on. Who holds it at this moment? That machine writes the note.

- **At a router:** it knows ways. It can say “no way”, “too long”, “TTL is 0”, or “the last house does not answer”.
- **At the target host:** only here are the ports known. Only it can say “no program is waiting at this port”.

:::machine{#fig-trouble spec="cn-07-trouble" depth="quick"}
:::

| What is wrong | Who reports | Type, code |
|---|---|---|
| no route | the router | 3, 0 |
| the host does not answer ARP | the last router | 3, 1 |
| no program at the **UDP** port | the target host | 3, 3 |
| too long, and DF set | the router | 3, 4 |
| TTL at 0 | the router | 11, 0 |
| a piece is missing | the target host | 11, 1 |

**Rule:** a closed **TCP** port gives no ICMP message. TCP answers with RST.

::::example{#ex-trouble level="medium" title="Host or router?" depth="quick"}
“Host unreachable” comes back from a ping to 198.51.100.77. Who sent it: that host?

:::step{why="A host that is off cannot send."}
It was the router on its network.
:::

:::step{why="How does the router know?"}
Nobody answered its ARP request.
:::

:::answer
**The last router**, R2.
:::
::::

**Spot it:** something goes wrong on the way, and “who reports what?”

:::trick{#trick-how-far title="How far did the packet get?" depth="quick"}
The machine that reports is the one where the packet ended. A port can only be tested by the host itself; everything before is a router.

- **Works when:** one packet and one fault are given.
- **Fails when:** a firewall drops packets silently. Then nothing comes back at all.
- **Example:** port unreachable: the packet reached the host.
:::

::::example{#ex-trouble-host view="row" level="easy" title="The host is off" adds="the last router speaks for it" depth="quick"}
The web server is switched off. What does the laptop receive?

:::step{why="R2 asks for the MAC address of 198.51.100.80."}
No answer.
:::

:::answer
**Type 3, code 1** (host unreachable), from R2.
:::

:::machine{#fig-ex-trouble-host spec="cn-07-ex-trouble-host" depth="quick"}
:::
::::

::::example{#ex-trouble-tcp view="row" level="medium" title="A closed TCP port" adds="TCP can say no by itself" depth="quick"}
A browser opens port 8080, where no program listens. What comes back?

:::step{why="TCP has a flag for this."}
RST, in a TCP segment.
:::

:::answer
**A TCP segment with RST**, and no ICMP message.
:::

:::machine{#fig-ex-trouble-tcp spec="cn-07-ex-trouble-tcp" depth="quick"}
:::
::::

::::example{#ex-trouble-piece view="row" level="gate" title="A silence that ICMP explains" adds="code 1 comes from the target" depth="quick"}
The second of three fragments of a UDP datagram is lost. Who reports it, and when?

:::step{why="Only the target knows that a piece is missing."}
Its timer runs out.
:::

:::step{why="It deletes the others and sends type 11."}
Code 1: time for joining exceeded.
:::

:::answer
**The target, after its timer.** It says this only if the first piece came, because the ports are in it.
:::

:::machine{#fig-ex-trouble-piece spec="cn-07-ex-trouble-piece" depth="quick"}
:::
::::

::::example{#ex-trouble-mtu view="row" level="gate" title="Errors used on purpose" adds="DF turns the network into a measuring tape" depth="quick"}
A sender wants the largest packet that needs no cut. The links of the way have the MTUs 1,500, 1,400 and 1,300. How many packets are refused?

:::step{why="Send 1,500 with DF set."}
Refused: “next MTU 1,400”.
:::

:::step{why="Send 1,400."}
Refused: “next MTU 1,300”.
:::

:::answer
**2.** The third, with 1,300 bytes, arrives. This is path MTU discovery.
:::

:::machine{#fig-pathmtu spec="cn-07-pathmtu" depth="quick"}
:::
::::

:::pyq{id="it-2006-cs-69" view="row" title="A UDP port and a TCP port, both closed" tests="ex-trouble-tcp" depth="quick"}
:::

:::proof{#why-no-errors of="the limits of error reports" depth="deep"}
An ICMP error about an ICMP error could itself be lost and be reported, without end. So no error message is sent about an ICMP error. (About a
lost ping one is sent: a ping is a question.)

There is also none about a broadcast: a thousand hosts would answer at once. And of a cut packet only the first piece is reported, or each
piece would cause a message.
:::

:::practice{id="nx-cn-07-05-q03" view="row" title="A host that is switched off" depth="quick"}
:::
:::practice{id="nx-cn-07-05-q04" view="row" title="Statements about error messages" depth="quick"}
:::
:::practice{id="nx-cn-07-05-q05" view="row" title="Which one needs no router?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- ICMP travels in IP (protocol 1), but belongs to the network layer.
- Ping: echo request type 8, echo reply type 0.
- Traceroute: TTL 1, 2, 3, …; routers answer type 11, the target type 3 or 0.
- Type 3: 0 no route, 1 host silent, 3 UDP port closed, 4 too long with DF.
- Closed TCP port: RST, no ICMP.
- No error about an ICMP error, a broadcast or a later fragment.
:::

Next: [NAT](lesson:nat), one address for a whole home.
