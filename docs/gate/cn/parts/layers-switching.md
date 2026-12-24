# Computer Networks: layers, switching and delay (plan of this part)

The plan for the first part of the course: what each lesson teaches, how each formula is derived, and what each
animation shows. The course base decides folders, numbers, shared figures and the final outline; the lesson slugs and
categories here are this part's proposal to it. Categories have the eight parts of `docs/gate/toc/BENCHMARK.md` §1.

Every formula and number below is checked by `content/gate-notes/_checks/cn/layers_switching_plan.py` against a small
simulator (`_lib_delay.py`), which also works out the numeric past questions. The keys of the questions of fact are
compared with the bank.

**Syllabus items covered:** `cn.concept-of-layering-osi-and-tcp-ip-proto` and
`cn.basics-of-packet-circuit-and-virtual-cir` in `content/syllabus/gate-cs.json`.

## One set of symbols

| Symbol | Meaning | Unit |
|---|---|---|
| L | bits in one packet, header included | bits |
| R | rate of a link | bits per second |
| d, v | length of a link, speed of the signal in it | m, m/s |
| Tt = L / R | transmission delay: pushing the packet out | s |
| Tp = d / v | propagation delay: one bit crossing the wire | s |
| N, h | number of packets, number of links (routers + 1) | |
| M, H | bits of the message, bits of header in each packet | bits |

Said once, where it first matters: in rates k, M and G are powers of ten; a size in bytes is multiplied by 8. When a
question defines 1K differently, its own words win.

**One running example:** a home router passes on a request for a page, and the page crosses two routers. The big scene below follows it. The application part ends the
course with the same journey, now with every protocol real.

## The big scene: one page crosses the network

The owner asked for large animations that explain everything in detail (2026-12-23). So this part is **one scene in the
course's connected network**, not a pile of small pictures: a home router, two routers and a server, and one page that crosses
them. The same three packets run through all six acts, so each act explains something the student has already seen
happen. A student can play it whole, step it, or zoom into one place; every lesson opens the scene at its own act.

**The numbers, the same in every act.** The page is 3,576 bytes: three packets of 1,192 bytes, each with 58 bytes of headers
(TCP 20, IP 20, Ethernet 18), so 10,000 bits on the wire.

| Link | Rate | Tt | Tp |
|---|---|---|---|
| Home router to R1 | 10 Mbps | 1 ms | 1 ms |
| R1 to R2 | 2 Mbps | 5 ms | 10 ms |
| R2 to server | 10 Mbps | 1 ms | 2 ms |

| Act | Lesson | What happens | Zoom into |
|---|---|---|---|
| 1. The jobs | `layer-jobs` | The page wants to leave. Five problems appear on the path one by one, and each calls its layer | a layer: its question, its protocols, its unit |
| 2. Wrapping | `encapsulation` | The page is cut in three; packet 1 sinks through the layers and gains its headers. Each router opens the frame, reads the IP address and wraps the packet again | a header: its fields and who reads them; the visit counters |
| 3. One packet | `delay` | Packet 1 alone, in slow motion, with its space-time picture growing below. It lands at 20 ms: 7 of transmission, 13 of propagation | the long wire: it holds 20,000 bits, two whole packets |
| 4. All three | `store-and-forward` | Packets reach R1 at 2, 3 and 4 ms, but its link needs 5 ms for each. They wait 0, 4 and 8 ms, and land at 20, 25 and 30 ms: always 5 apart, the slowest Tt | the queue in R1; the formula, each term lit on the picture as it is paid |
| 5. Three ways | `switching` | The same page again: over a reserved circuit of 2 Mbps (set-up of one round trip, then one long bar: 54 ms), as datagrams, and along a virtual circuit whose number changes at each router | a router's table |
| 6. Not alone | `sharing-a-link` | Two strangers' packets reach R1 just before ours. Ours land at 30, 35 and 40 ms: 10 later, and not one wire has changed | the queue against time |

**How it stays clear.** One thing moves at a time, and each step says why. The space-time picture and the network show the same
instant, so a student sees where the packet is and what the formula has counted so far. On a phone the two stand under
each other. Steps are grouped by act, because no figure should ask a student to sit through a hundred steps.

**What stays small.** A formula with its own knob keeps its own figure, listed in the lessons below. When a lesson's
animation is the same event as an act, it is that act with other numbers, not a second drawing.

## Lessons

### 1. `layer-jobs` · What each layer does

**Promise:** given a job, a protocol or a device, name its layer, and say why it lives there.

**The idea.** Sending a page is too much for one program, so the work is split into questions. Each layer answers one,
uses the layer below, and does not know how it works:

| Layer | The question it answers | From where to where | Examples |
|---|---|---|---|
| Application | What do the two programs say to each other? | program to program | HTTP, SMTP, DNS, FTP |
| Transport | Which program on the host, and must every byte arrive? | process to process | TCP, UDP |
| Network | Which way through the internet? | host to host | IP, ICMP |
| Data link | How does a frame cross **this** link, unharmed, when others share it? | node to next node | Ethernet, PPP |
| Physical | What does a 1 look like on the wire? | one end of the wire to the other | voltages, light, bit timing |

OSI puts two more between application and transport: **session** (dialogue, checkpoints) and **presentation** (format,
encryption, compression). In TCP/IP the application does both jobs. OSI is a teaching model, TCP/IP is what runs.

| Category | The animation | Past questions |
|---|---|---|
| Which layer does this job? | The page crosses the path. Each time something could go wrong (a flipped bit, two senders at once, a fork in the road, two programs on one host) the picture stops, and the one layer that solves it lights up | `cse-2004-cs-15` `cse-2014-3-cs-23` `cse-2025-1-cs-6` |
| Put a protocol in its layer | Protocols drop into a five-layer rack; each lands by the header it rides in. The reader places some | `cse-2007-cs-70` |
| Seven layers or five? | The seven OSI boxes slide together into the five of the Internet, two of them into the application | none |

**Trick:** ask "between whom?". Two processes: transport. Two hosts: network. Two neighbours: data link. A shape on the
wire: physical. *Fails when* the wording is loose: "host to host" in GATE 2025 was meant as transport, because routing
was already taken. Match the certain pairs first.

**Traps:**
- BGP carries routing information **over TCP**, but questions file it with the network layer by its job (GATE 2007).
- Framing is data link; **bit** synchronisation is physical (GATE 2014).
- "Reliable" can be data link (one link) or transport (end to end). A check on every link does not protect a packet
  inside a router's memory: that is why the ends check again.

### 2. `encapsulation` · Wrapping, unwrapping and who opens what

**Promise:** say what every layer adds, how much of the wire is payload, and which boxes on the way open which header.

**The idea.** Going down, each layer puts its header before what it was given and never looks inside. Going up, each layer
removes the header its twin added. The unit gets a new name at every stop: **message, segment** (UDP: datagram)**,
packet or datagram, frame, bits**.

A router unwraps up to the network layer, reads the address, and wraps the packet in a **new frame** for the next link.
A switch reads the frame and passes it on unchanged. So on the way the MAC addresses change on every link, while the IP
addresses stay from end to end (without NAT).

**Derivation: visits.** A host touches one link, a router two. With r routers there are r + 2 machines with a network layer,
so the packet visits it **r + 2** times. Every link has two ends, and there are r + 1 links, so the data link layer is
visited **2(r + 1)** times.

**Derivation: efficiency.** Payload D under headers of total size O fills the wire with D + O, so the useful share is
**D / (D + O)**. Example: 1000 bytes of data with TCP 20, IP 20 and Ethernet 18 give 1000 / 1058 = 94.5%. The
Ethernet preamble (8 bytes) is not in the 18; count it only if the question does.

| Category | The animation | Past questions |
|---|---|---|
| What is the unit called here? | A message sinks through the layers, gains one coloured header at each, and its name changes; at the other side it rises and loses them in the opposite order | `cse-2012-cs-10` |
| How often is each layer visited? | The packet walks S, router, router, D; counters beside the two layers tick on each visit. The reader sets the number of routers | `cse-2013-cs-14` |
| Which address or field, and how long? | A frame opens like a drawer: MAC 48 bits, IPv4 32 (IPv6 128), port 16, sequence number 32; the machine that reads each field is lit | `cse-2018-cs-13` |
| How much of the wire is payload? | One bar, cut into headers and data; the reader changes the payload and watches the share grow | none |

**Trick:** draw the path and count link **ends** for data link, **machines** for network. *Fails when* a switch lies on the
path: it adds data link visits and no network visit.

### 3. `delay` · The four delays

**Promise:** time one packet over one link, and know which of the four delays a question means.

**The idea.** A line of cars at a toll gate. The gate lets one car through at a time: **transmission**. The road takes time to
drive: **propagation**. Waiting behind other cars is **queuing**, reading the ticket is **processing**. A faster gate does
not make the road shorter.

**Derivation.** R bits leave per second, so L bits need **Tt = L / R**. The last bit then still has to travel d metres at v
metres per second, **Tp = d / v**. The packet has arrived when its **last** bit has: **Tt + Tp**.

**Derivation: the wire as a pipe.** In Tp seconds the sender pushes out R × Tp bits before the first one lands. That is
what the wire holds: the **bandwidth-delay product**. One bit is v / R metres long.

| Category | The animation | Past questions |
|---|---|---|
| Transmission or propagation? | A packet drawn to scale pours into a wire: first bit in, last bit in, first bit out, last bit out, with a space-time picture growing beside it. The reader changes L, R, d; one knob moves one delay only | `cse-2017-2-cs-35` |
| When has the whole packet arrived? | The same picture from the receiver's side: a long wire with a short packet against a short wire with a long packet | `cse-2022-cs-49` |
| How many bits are on the wire? | Bits fill the wire like beads until the first one lands; the counter stops at R × Tp | none |
| Which delay grows with the traffic? | Packets reach a router at a rate the reader sets; the queue is calm at half load and explodes near full load | none |

**Worked numbers.** 1500 bytes at 10 Mbps: Tt = 1.2 ms. 2000 km at 2 × 10⁸ m/s: Tp = 10 ms. That wire holds 100,000 bits,
and each is 20 m long; at 1 Gbps a bit is 20 cm.

**Queuing, as far as it helps.** Traffic intensity is I = L a / R for a packets per second. Above 1 the queue grows without
end. N packets that arrive together wait (N − 1) L / 2R on average, because the k-th waits for the k − 1 before it. For
random (Poisson) arrivals and exponential sizes the average wait is (L / R) · I / (1 − I): a deep fold, not GATE.

**Traps:** doubling R halves Tt and does nothing to Tp. Bytes against bits. A round trip has 2 Tp but only one Tt of the
data. Distance in km with speed in m/s.

### 4. `store-and-forward` · Many packets over many links

**Promise:** the time for any file over any chain of routers, in one line.

**The idea.** A router must have the **whole** packet before it sends the first bit on. So a packet pays Tt again on every
link. But while packet 1 is on link 2, packet 2 is already on link 1: a pipeline, like the stages of a processor.

**Derivation 1, one packet:** h links, so h × Tt.

**Derivation 2, N packets, equal links.** The first packet arrives after h × Tt. After that the last link never rests, and one
packet drops out every Tt. The other N − 1 packets add (N − 1) × Tt:

$$T = (N + h - 1)\,\frac{L}{R} + h\,T_p + (h-1)\,T_{proc}$$

Propagation and processing are paid **once per link or router**, not once per packet: they shift the whole stream.

**Derivation 3, unequal links.** The first packet pays every link: Σ L / Rᵢ. Behind the slowest link packets come out one
slowest transmission apart, whatever follows. So each later packet adds L / R_min:

$$T = \sum_i \frac{L}{R_i} + (N-1)\frac{L}{R_{min}} + \sum_i T_{p,i}$$

For a long file the first term disappears: time ≈ file / R_min. This is the **bottleneck**, and the throughput of the path.

**Derivation 4, best packet size.** M bits cut into pieces of x, each with H bits of header:
T · R = (M / x + h − 1)(x + H) = M + (h − 1)H + **MH / x + (h − 1)x**. Only the last two terms move: small pieces waste
headers, large pieces fill the pipeline badly. Their product is constant, so the sum is least when they are equal:

$$x = \sqrt{\frac{M H}{h - 1}}$$

**Derivation 5, a shorter last packet.** On equal links T = (all bits) / R + (h − 1) × (**largest** packet) / R. The short packet
catches up with the big one before it and waits.

| Category | The animation | Past questions |
|---|---|---|
| N packets, equal links | Space-time picture: one lane per link, packets as bars that step down like a staircase. The last lane is packed without a gap, and the two parts h and N − 1 are bracketed. The reader sets N and h | `cse-2012-cs-44` `cse-2015-3-cs-36` `cse-2024-1-cs-26` |
| One packet, ten or twenty? | The same file cut in 1, 10 and 20 pieces races on three staircases; headers are shaded | `cse-2014-2-cs-26` |
| The best packet size | Two curves, header cost falling and pipeline cost rising; their sum is lowest where they cross. A handle moves x | `cse-2005-cs-73` |
| Links of different speed | A queue builds before the slow link and gaps open after it; the gap between arrivals is always one slow transmission | `cse-2026-2-cs-11` |

**Worked numbers.** 4 packets over 3 links arrive at 3, 4, 5 and 6 Tt. Three packets of 1000 bits over 1 Mbps, 100 kbps,
1 Mbps: 1 + 10 + 1 + 2 × 10 = 32 ms. 2500 bits in packets of 1000 over 3 links of 1000 bps: 2.5 + 2 = **4.5 s**; following
only the short packet over the links gives 3.5 s, which is wrong. M = 1600, H = 100, h = 5: x = 200, and the total is 3600
bit times against 4000 for both 100 and 400.

**Trick:** "file time + one packet for each extra link": NTt + (h − 1)Tt. For a big file with tiny packets only the option just
above file / R can be right (GATE 2024: 8.008). *Fails when* the packet has a header: use the size **with** headers in
both terms.

**Traps:** h is links, not routers. Multiplying propagation by N. A router that sends and receives at the same time (the
normal case) against one that cannot.

### 5. `switching` · Circuit, packet and virtual circuit

**Promise:** say which way of switching a sentence describes, and compute which one is faster.

| | Circuit | Datagram | Virtual circuit |
|---|---|---|---|
| Set-up before data | yes | no | yes (when switched on demand) |
| Capacity reserved | yes | no | not by itself |
| Path | one, fixed | chosen per packet | one, fixed at set-up |
| Address in each packet | none needed | full destination | short number, new on each link |
| Order kept | yes | not promised | yes |
| State in the switches | per circuit | none per flow | per virtual circuit |
| A router dies | circuit lost | packets go round it | its circuits must be set up again |
| Delay | constant after set-up | varies | varies |
| Example | old telephone network | IP | X.25, Frame Relay, ATM; MPLS is a relative |

**Message switching** is packet switching with N = 1: the whole message is stored at each node.

**Derivation: circuit time.** Nothing is stored on the way, so the message is transmitted once: **T = set-up + M / R + h Tp**.
Packets: (N + h − 1)(L / R) + h Tp. The circuit pays once for set-up; packets pay headers and h − 1 extra transmissions.
Setting the two equal gives the message size where the winner changes.

| Category | The animation | Past questions |
|---|---|---|
| Which kind of switching is this? | The same three messages cross the same six nodes three times: lanes painted on the wires (circuit), packets that split over two ways and arrive out of order (datagram), packets in single file reading labels (virtual circuit) | `it-2004-it-22` `cse-2005-cs-23` |
| Follow a virtual circuit number | Each switch has a table (in port, in number, out port, out number); the packet's number is rewritten at every hop. The reader fills one row | none |
| Which one is faster? | Two space-time pictures side by side: a set-up gap and one long bar, against a staircase. The reader sets the message size and finds the crossing | none |

**Worked numbers.** 10⁶ bits, 3 links of 1 Mbps, Tp = 2 ms each, set-up 100 ms. Circuit: 100 + 1000 + 6 = **1106 ms**. In
100 packets of 10,000 bits with 400 bits of header: 102 × 10.4 + 6 = **1066.8 ms**.

**Trap:** TCP keeps bytes in order, but its packets still travel as IP datagrams, over any path. A TCP connection is not a virtual
circuit (GATE 2005).

### 6. `sharing-a-link` · Multiplexing, queues and throughput

**Promise:** how many users fit on a link, and how long the queue gets when they all talk.

**The idea.** FDM gives each user a band, TDM a time slot; both keep the place empty while its owner is silent.
**Statistical** multiplexing gives the link to whoever has a packet. It serves more users, and pays with a queue.

**Derivation: how many users?** Without a buffer the worst moment decides: capacity / **peak** rate. With a buffer large
enough only the long run matters: capacity / **average** rate, where average = peak × on / (on + off).

**Derivation: backlog.** What waits after a time unit is what waited before, plus arrivals, minus what the link can send, and
never below zero: **q = max(0, q + a − c)**.

| Category | The animation | Past questions |
|---|---|---|
| Peak or average: how many users? | On-off sources stacked over the capacity line. Without a buffer the peaks must fit; with one, the hill is poured into the valley after it | `it-2006-cs-67` |
| How long does the queue get? | Arrivals fall into a bucket, five leave each tick, the rest is counted; the reader types the arrivals | `it-2007-cs-62` |
| Reserve or share? | Thirty users on a link with ten places. Reserved: twenty are refused. Shared: the chance of an eleventh talker is shown live | none |

**Worked numbers.** Arrivals 4, 6, 1, 0, 3 with 3 leaving per tick leave 1, 4, 2, 0, 0 waiting. Thirty users who each talk 10% of
the time on a link with 10 places: more than 10 talk at once with a chance of about 1 in 11,000.

**Trap:** a duty cycle given as on **to** off (1:2) means on for a third of the time, not half. Reset the queue at zero: a quiet tick
cannot save capacity for later.

## Left to other parts

| Question or topic | Part | Reason |
|---|---|---|
| `cse-2005-cs-26` | medium access and Ethernet | spanning tree, though the bank files it under layering |
| `it-2005-cs-75` | medium access and Ethernet | TDM slots on a bus, with propagation in each slot |
| `cse-2007-cs-66` | medium access and Ethernet | bit delay of a token ring; uses "one bit is v / R metres" from `delay` |
| `cse-2025-2-cs-8` | IP | the protocol field; an extra for `encapsulation` |
| Window = bandwidth-delay product | flow control | `delay` ends where that part begins: the wire holds R × Tp bits |
| Token bucket | transport | rate control, not multiplexing |

## What this part needs from the shared figures

1. **Space-time picture:** one lane per node or link, time as the axis, packets as bars whose slope is the propagation delay;
   with propagation 0 it is the staircase of lesson 4. Flow control, CSMA/CD and TCP need the same picture.
2. **Packet on a path:** hosts, switches and routers in a row, a packet that moves along a link and shows its headers.
3. **Header stack:** a unit that gains and loses coloured headers, one colour per layer in the whole course.

What only this part needs (the filling wire, the two cost curves, the queue over the capacity line) it builds itself.

## Sources for facts

Kurose and Ross, *Computer Networking*, chapter 1; Peterson and Davie, *Computer Networks: A Systems Approach*, chapters 1
to 3; Tanenbaum and Wetherall, *Computer Networks*, chapters 1, 3 and 6; RFC 1122 for the Internet's layers. All wording,
examples and figures are our own.
