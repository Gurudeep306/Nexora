# Computer Networks: the finale, all of networks in one animation

**What the owner asked for (2026-12-23):** the last part of the course is one huge, precise animation that explains the
entire Computer Networks syllabus in detail. The student can pause, step and jump to any part.

## The idea

One laptop is switched on, joins a network and opens one web page. Everything in the syllabus happens somewhere on that
way. The network map is always on the stage; a **lens** opens over the place where the action is and shows its inside.
At the end the whole run plays once more without a stop, with all headers.

```
laptop ──(Wi-Fi / Ethernet switch)── home router ── R1 ── R2 ── web server
192.168.1.10       NAT, DHCP: .1 │ 203.0.113.5      │ └─ R3 ─┘    198.51.100.80
                                                    └─ DNS resolver 203.0.113.153
```

R3 gives a second way from R1 to R2, so that routing has something to decide and a broken link something to repair. The
model does not have it yet.

## What was built (2026-12-24)

Lesson `13-whole-journey/02-whole-network.md`, scene `cn-13-whole`: 23 acts, each a figure of its own
(`cn-13-act-<name>`), drawn by `client/src/motion/network/journey/`. `RUN` in `common.ts` is the one run that all
acts read. The figure files are written by `content/gate-notes/_checks/cn/_figs13.py`.

| File | Acts |
|---|---|
| `wire.ts` | layers, packets, bits, delays, frames, errors, collision |
| `address.ts` | dhcp, near (mask, ARP, switch), names (DNS, UDP), nat |
| `routes.ts` | rumours (distance vector), map (link state), prefix, pieces (fragments), reports (ICMP) |
| `transport.ts` | connect, windows, full (congestion), locked (HTTPS), others (mail, FTP) |
| `replay.ts` | first, second: all 56 frames |

`tests/network-finale.test.js` checks that every `cn` item of the syllabus has its acts, that the panels keep their
places, and that the run ends with its last frame. When a new item enters the syllabus, that test fails until an act
teaches it. Below is the plan from which it was made; where the two differ, this section is right.

## The stage

1. **The map**: machines and links, the packet moving, queue lengths at the routers.
2. **The lens**: the big picture of the current scene (bits, a table, a window, a graph).
3. **The packet**: its headers as nested boxes. What this hop changed is lit; the rest is quiet.
4. **The line of time**: 14 scenes as chapters. Click one to jump; Play, Pause, step back and forward, speed, full
   screen, all from the library's own `Figure`.
5. **Two sentences**: what happens, and why. A link to the lesson that teaches it.

On a phone the map shrinks to a strip of the machines in use, and the lens takes the width. Under reduced motion each
step is a still picture. One scene is loaded at a time, so the page stays fast.

## The scenes

"Rules" names the part whose code the scene runs. The finale owns no second copy of a rule.

| # | Scene | What the student sees | Syllabus | Rules from |
|---|---|---|---|---|
| 1 | Five layers, one message | A line of text gets a TCP, an IP and an Ethernet header, and loses them on the other side | layering | journey |
| 2 | Why packets? | The same file by circuit, by virtual circuit and by packets over three links; three clocks | switching, performance metrics | layers |
| 3 | Bits on the wire | Sending time and travel time as a train on a track; the flag and the stuffed bit | delays, framing | layers, framing |
| 4 | A bit flips | The CRC division runs, the remainder is not 0, the frame is dropped. The sender sends it again | error detection | framing |
| 5 | Two talk at once | Laptop and TV start together; the collision travels back; both draw a waiting time | medium access, Ethernet | medium access |
| 6 | An address of its own | Discover, Offer, Request, Ack | DHCP, broadcast | journey |
| 7 | Near or far? | The mask cuts the address: the server is outside, so ask ARP for the gateway. The switch learns who is where | subnets, CIDR, ARP, bridging | IP, medium access |
| 8 | From name to address | Root, `com`, `example.com`; the answer goes into the cache | DNS, UDP | DNS lesson |
| 9 | Through the home router | The NAT table gets a line; source address, port and checksums change | NAT | journey |
| 10 | Which way? | R1 finds the longest matching prefix. Where do tables come from: distance vector exchanges on one side, link state and Dijkstra on the other. Then the link R1–R2 breaks | forwarding, routing | routing |
| 11 | A link too narrow | A UDP datagram meets a small MTU and is cut; offsets and flags; put together at the end. With "don't fragment" an ICMP message comes back instead | fragmentation, ICMP | IP |
| 12 | Connect, ask, answer | SYN, SYN+ACK, ACK with their numbers; GET; the page comes in segments under a sliding window; one is lost and sent again (Go-Back-N beside Selective Repeat) | TCP, flow control, sockets, HTTP | transport, framing |
| 13 | The road is full | R1's queue overflows; slow start, avoidance, the drop, the saw-tooth | congestion control | transport |
| 14 | Everything at once | All 56 frames without a stop, with the header table and one line for each protocol: what it needed, what it gave | all | journey |

Side doors at scene 14, each a short run on the same map: a mail (SMTP, IMAP), a file by FTP, and the same page over
HTTPS with what an eavesdropper at R1 can still read.

**Honest limits, said on the page:** HTTP without encryption, so that it can be read; the routers know their neighbours'
MAC addresses already; TCP normally avoids fragmentation, which is why scene 11 uses UDP; wired Ethernet with switches
has no collisions today, so scene 5 shows the shared cable that GATE asks about.

## What changes at each hop

Checked on the bytes by `content/gate-notes/_checks/cn/journey_headers.py`.

| Field | At each router | At the NAT router |
|---|---|---|
| Source and destination MAC, frame check | new on every link | new |
| IP addresses | the same | source changes on the way out, destination on the way in |
| TTL and IP header checksum | TTL one less, checksum new | the same |
| Ports, TCP or UDP checksum | the same | port and checksum change |
| Sequence number, ACK number, flags, data | the same | the same |

## What each protocol gives

| Protocol | It has | It finds or gives |
|---|---|---|
| DHCP | nothing but a MAC address | address, mask, gateway, DNS server |
| ARP | the IP address of a neighbour | its MAC address |
| DNS | a name | an IP address |
| NAT | many private addresses | one public address, told apart by port |
| Routing (RIP, OSPF, BGP) | neighbours and costs | the tables that IP uses |
| IP | a destination address | the next hop, again and again |
| Ethernet | the next hop's MAC address | the frame across one link |
| ICMP | a packet that failed | a message to its sender |
| UDP | two ports | a message for a program, no promise |
| TCP | two ports and numbers | all bytes, once, in order, not too fast |
| HTTP | a connection | the page |

## The order of work

The journey's rules are ready: `client/src/motion/network/rules/journey.ts` (`journey()` gives every frame as bytes with
its headers read back, `changed()` what a hop rewrote, `nat` the table at that moment). `rules/http.ts` beside it runs the
fetching of a page message by message for `http-timing`.

1. Scenes 1, 6, 9 and 14 need only the journey model, so they come first.
2. Every other scene is built when its part's rules are on the shared branch. Until then it does not appear in the line
   of time; a scene never pretends.
3. `tests/network-journey.test.js` holds the journey against `_libjourney.py`, byte for byte. Still to write: a test that each item of
   `content/syllabus/gate-cs.json` under `cn` has a scene.

Models of other parts that scenes 5, 12 and 13 can follow: `_lib_mac.py` (medium access) and `transfer()` in
`_lib_transport.py` (one download, every segment, number and window), both in `content/gate-notes/_checks/cn/` on their
parts' branches. Scenes 4, 10 and 11 wait for the figure code of their parts (routing has
`client/src/motion/network/routing/engine.ts` on its branch).
