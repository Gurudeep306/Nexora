---
id: whole-network
subject: cn
chapter: whole-journey
title: The whole network in one run
order: 2
prerequisites: [one-click]
pyq_topics: []
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/_ch14_whole.py and _checks/cn/_libjourney.py."
  - "Facts checked against RFC 9293 (TCP), RFC 791 (IPv4), RFC 792 (ICMP), RFC 826 (ARP), RFC 2131 (DHCP), RFC 1034 (DNS), RFC 3022 (NAT), and Kurose and Ross, Computer Networking."
updated: "2026-12-24"
---

A letter of this page left a server, was cut into bits, crossed several routers, and was put together again on your screen. Could you say, for every machine on the way, what it looked at and what it changed?

*Scope: GATE 2027.* After this lesson you can. It adds nothing new. It shows everything you know at work, on one network.

:::why{#why}
- **The problem:** You have learned some twenty protocols one by one. A real packet meets them all together, within milliseconds.
- **The obvious way:** Learn a list: this protocol does this, that one does that.
- **Where it hurts:** A question asks what stands in **this** frame on **that** cable, or why a page does not open. The list has no answer to that.
- **The idea:** Follow one click from end to end. At every machine ask two things: what does it read, and what does it change?
:::

:::terms{#terms}
- **Hop:** The way from one machine with an IP address to the next one, over a single link.
- **End to end:** From the first host to the last one, over all links.
- **Gateway:** The router through which a host leaves its own network.
- **NAT router:** A router that also replaces private addresses by its public one.
- **TTL:** A number in the IP header that each router makes smaller by 1.
:::

## One parcel, three trucks

:::machine{#fig-parcel spec="cn-14-story-parcel" depth="quick"}
:::

- The sheet is the frame with its MAC addresses. It is written anew for each leg.
- The label is the IP header. The things inside are the TCP segment and its data.

:::intuition{#picture title="Keep this picture" depth="quick"}
The packet is a traveller, the frames are the trains. At each station it leaves one train and boards the next. Its ticket still says where it started and where it wants to go.
:::

:::world{#world}
- **Your own route:** `traceroute` on Linux or `tracert` on Windows shows the routers between you and a server. Some of them do not answer.
- **Your neighbours:** `ip neigh` or `arp -a` lists the MAC addresses your computer knows. You find the gateway there, but no server from far away.
- **Two addresses:** Compare the address in your phone's Wi-Fi settings with the one a “what is my IP” page shows. NAT makes the difference.
:::

## The whole course in one animation

One laptop is switched on and opens one page. Twenty-three acts, one network, always the same machines and numbers. Play it through, stop at any step, or jump to an act you are not sure of.

:::machine{#fig-whole spec="cn-14-whole" depth="quick"}
:::

- Acts 1 to 7: layers, packets, bits, delays, frames, errors, collisions.
- Acts 8 to 11: DHCP, ARP and the switch, DNS over UDP, NAT.
- Acts 12 to 16: distance vector, link state, longest prefix, fragments, ICMP.
- Acts 17 to 21: TCP, windows, congestion, HTTPS, mail and FTP.
- Acts 22 and 23: all 56 frames, one after the other.

**What is simplified:** the page travels over HTTP, so that you can read it. The routers know the MAC addresses of their
neighbours already. The shared cable of act 7 is the old Ethernet that GATE asks about; with switches it has no collisions.

## What changes at each hop?

**Picture it:** stand beside a router. A frame comes in on the left, another goes out on the right. The packet in it still wants the same server. What must be new on the right side, and what would be wrong to touch?

:::machine{#fig-hops spec="cn-14-hops" depth="quick"}
:::

**Rule:** **MAC addresses belong to a link, IP addresses to the trip.** A router makes a new frame and takes 1 from the TTL. Only NAT touches
IP addresses and ports.

The checksums follow from that. If a router changes a field, every checksum over that field must be worked out again. That is why NAT touches even the TCP checksum: it covers the ports and the IP addresses.

| Field | At a router | At a NAT router |
|---|---|---|
| Both MAC addresses, frame check | new | new |
| TTL, IP header checksum | new | new |
| IP addresses | same | one of them new |
| Ports, TCP or UDP checksum | same | one port and the checksum new |
| Sequence and ACK numbers, data | same | same |

::::example{#ex-hops level="medium" title="The frame between two routers" depth="quick"}
The laptop 192.168.1.10 asks the server 198.51.100.80 through a NAT router (public 203.0.113.5), then R1, then R2. Which four addresses are on the frame
from R1 to R2?

:::step{why="MAC: the two ends of this link."}
From R1's port, to R2's port.
:::

:::step{why="IP: the two ends of the trip, after NAT."}
From 203.0.113.5, to 198.51.100.80.
:::

:::answer
**MAC: R1 → R2. IP: 203.0.113.5 → 198.51.100.80.**
:::
::::

**Spot it:** “source MAC address in the frame”, “which fields does a router change”, “when it reaches the server”.

:::trick{#trick-ends title="Ends of the link, ends of the trip" depth="quick"}
Draw the way as a row of boxes. The boxes beside the link give the MAC addresses. The first and last box give the IP addresses.

- **Works when:** you skip switches and hubs. They have no address on the frame.
- **Fails when:** a NAT router stands on the way. Outside it, the trip begins at the public address.
- **Example:** Host A, switch, R, host B. Second link: MAC R → B, IP A → B.
:::

::::example{#ex-hops-dns view="row" level="easy" title="Where does the DNS query go?" adds="IP and MAC target are two different machines from the first link on" depth="quick"}
The DNS server is in another network. What are the two target addresses on the first frame of the query?

:::step{why="Far away: the frame goes to the gateway."}
MAC: the gateway. IP: the DNS server.
:::

:::answer
**The gateway's MAC address, the DNS server's IP address.**
:::

:::machine{#fig-ex-hops-dns spec="cn-14-ex-hops-dns" depth="quick"}
:::
::::

::::example{#ex-hops-back view="row" level="medium" title="The answer comes home" adds="on the way back NAT changes the target, not the source" depth="quick"}
The server's SYN+ACK starts with TTL 64 and passes R2, R1 and the NAT router. Which target address and which TTL does the laptop see?

:::step{why="NAT looks up the port and puts the inside address back."}
Target 192.168.1.10.
:::

:::step{why="Three routers, the NAT router included."}
64 − 3 = 61.
:::

:::answer
**192.168.1.10 and TTL 61.**
:::

:::machine{#fig-ex-hops-back spec="cn-14-ex-hops-back" depth="quick"}
:::
::::

::::example{#ex-hops-count view="row" level="gate" title="How many MAC addresses?" adds="count over the whole way, with a switch in it" depth="quick"}
A packet goes: host, switch, router, router, switch, router, host. How many different MAC addresses appear on its frames?

:::step{why="Without the switches: host, 3 routers, host."}
4 links.
:::

:::step{why="Every link has two ends, each with its own card."}
4 · 2 = 8.
:::

:::answer
**8.**
:::
::::

:::practice{id="nx-cn-14-02-q01" view="row" title="The last frame" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q02" view="row" title="What the home router rewrites" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q03" view="row" title="Count the addresses" depth="quick"}
:::

## What does each protocol give?

**Picture it:** think of a relay race. Each runner takes the baton a short way and hands it on. DHCP hands an address of the DNS server to DNS, DNS hands an IP address to TCP. Read the table like that.

Each one starts from something it has and brings something the next one needs.

| Protocol | It has | It gives |
|---|---|---|
| DHCP | only a MAC address | address, mask, gateway, DNS server |
| ARP | the IP address of a neighbour | its MAC address |
| DNS | a name | an IP address |
| NAT | many private addresses | one public address, told apart by port |
| RIP, OSPF, BGP | neighbours, links, paths | the tables that IP reads |
| IP | a target address | the next hop |
| ICMP | a packet that failed | a message to its sender |
| UDP | two ports | a message to a program, no promise |
| TCP | two ports, numbers, a window | all bytes, once, in order |

## Which one is missing?

**Picture it:** “The internet does not work.” Every part could be to blame. A good helper does not guess. They try something small and near first, such as the own gateway, and then go one step further each time.

The quickest way to see what a protocol gives is to take it away.

:::machine{#fig-missing spec="cn-14-missing" depth="quick"}
:::

**Rule:** go from near to far, from low to high. **The first test that fails names what is missing.**

::::example{#ex-missing level="medium" title="Only names fail" depth="quick"}
A host opens http://198.51.100.80, but not http://www.example.com, which has this address. What is broken?

:::step{why="By number the page comes, so all below works."}
DHCP, ARP, routing, TCP and the web server are fine.
:::

:::step{why="The only new thing in the second test is the name."}
DNS.
:::

:::answer
**DNS.**
:::
::::

**Spot it:** “can ping, but cannot open the page”, “which protocol fails”, “match the protocol with its purpose”.

:::trick{#trick-first title="The last that works, the first that fails" depth="quick"}
Write what the last good test needs and what the first bad one needs. The fault is in the difference.

- **Works when:** each test needs all of the one before it.
- **Fails when:** a firewall drops one kind of packet. Then ping may fail although the page opens.
- **Example:** Ping works, the page by number does not: only the program at port 80 is new.
:::

::::example{#ex-missing-dns view="row" level="easy" title="Everything but names" adds="see the last test fail alone" depth="quick"}
All tests by number work. Which server should you look at?

:::step{why="Only the name is new."}
The DNS server that DHCP named.
:::

:::answer
**The DNS server.**
:::

:::machine{#fig-ex-missing-dns spec="cn-14-ex-missing-dns" depth="quick"}
:::
::::

::::example{#ex-missing-program view="row" level="medium" title="The machine answers, the page does not" adds="ICMP needs no port, so ping says nothing about the program" depth="quick"}
A ping to the server works. A connection to port 80 is refused at once with RST. What is wrong?

:::step{why="The ping went there and back."}
Address, route and NAT are fine.
:::

:::step{why="RST comes from the server's own TCP."}
No program listens at port 80.
:::

:::answer
**The web server program is not running.**
:::

:::machine{#fig-ex-missing-program spec="cn-14-ex-missing-program" depth="quick"}
:::
::::

::::example{#ex-missing-nat view="row" level="gate" title="Silence, or an error message?" adds="two faults fail at the same test; the message tells them apart" depth="quick"}
The gateway answers a ping. The far server does not, and no ICMP error comes either. Is a route missing at R1, or does NAT not work?

:::step{why="A router without a row reports it with ICMP."}
Then “unreachable” would come back.
:::

:::step{why="Without NAT the source is private, so nothing can come back."}
Silence.
:::

:::answer
**NAT does not work.**
:::

:::machine{#fig-ex-missing-nat spec="cn-14-ex-missing-nat" depth="quick"}
:::
::::

:::practice{id="nx-cn-14-02-q04" view="row" title="What gives what?" depth="quick"}
:::
:::practice{id="nx-cn-14-02-q05" view="row" title="Which could it be?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- MAC addresses: the ends of the link. IP addresses: the ends of the trip.
- Every router: new frame, TTL minus 1, new IP checksum.
- NAT also changes one IP address, one port and the TCP or UDP checksum.
- Sequence numbers and data stay the same from end to end.
- DHCP: MAC to IP settings. ARP: IP to MAC. DNS: name to IP.
- The first test that fails names the fault.
:::

Next: [the revision pages](lesson:cn-revision), with every formula and every trick of the course.
