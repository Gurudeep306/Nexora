# Computer Networks: master outline

The job book, the split into topics and the rules are in `docs/gate/notes-pipeline/cn.md`; the quality bar is
`docs/gate/cn/BENCHMARK.md`; how to make a figure is `docs/ui/network-figures.md`.

Every one of the 262 `cn` questions in `src/gate/questions.json` is under exactly one lesson and one problem category.
`content/gate-notes/_checks/cn/outline_pyq_assignment.py` fails if one is missing or used twice.

- **Lesson heading:** `### cn-NN-MM-slug`. The file is `NN-chapter/MM-slug.md` with `id: slug`. Slugs are fixed: links
  and progress are stored by them.
- **Category table:** one row per kind of problem. What each row needs is in the benchmark.
- **The animation** column is the idea to show. A better one is welcome; a weaker one is not. A category may be split,
  joined or renamed by the topic that owns the chapter, in this file, on its own branch.
- **Bold ids** are from 2016 or later. **—** means no past question: the category is there because the syllabus names it,
  later ones need it, or it is an obvious next question.
- **Scope:** `GATE 2027` = named in the official 2027 syllabus. `GATE support` = not named there, but asked in past
  papers or needed for what is named. Both are taught in full. The lesson says its scope in one line under its promise.
- **Chapter 15, the physical layer, becomes chapter 2 at the release** (`bits-on-the-wire` moves into it), so that a student
  goes up through the layers. Until then nobody renumbers: links and progress use slugs, a script changes the numbers.

## Every layer, and where it is taught

| Layer | What is covered | Lessons |
|---|---|---|
| Physical | Signals, bandwidth, bit rate and baud, loss and noise; Nyquist and Shannon; line codes; ASK, FSK, PSK, QAM, PCM; FDM, WDM, TDM; cables, fibre, radio; repeaters and hubs | chapter 15; `bits-on-the-wire`; `sharing-a-link`; `hubs-and-switches` |
| Data link | Framing, HDLC and PPP; parity, Hamming, CRC, checksum; the three sliding window protocols, piggybacking; ALOHA to CSMA/CA, token ring; Ethernet, switches, spanning tree, VLANs | chapters 2 to 5 |
| Network | Addresses, subnets, CIDR, forwarding; the IPv4 header, fragmentation; ARP, DHCP, ICMP, NAT; IPv6, tunnels, multicast; flooding, distance vector, link state, RIP, OSPF, BGP | chapters 6 to 8 |
| Transport | Ports, UDP, sockets; TCP segment, opening and closing, loss, timers, SACK, flow control, Nagle, wraparound; congestion control; shaping | chapters 9 and 10 |
| Session | Dialogue and tokens, checkpoints; where it is done today | `session-and-presentation` |
| Presentation | Byte order and text encoding, compression, encryption; where it is done today | `session-and-presentation`; TLS in `signatures-and-firewalls` |
| Application | DNS, HTTP with cookies, caches and proxies, email, FTP, SSH, Telnet, SNMP | chapter 11 |
| Through all layers | Layering, encapsulation, delays, switching; security; the whole journey | chapters 1, 12, 13 |

## Chapters
| # | Chapter | Folder | Part | Lessons | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|---|---|
| 1 | Layers, switching and delay | `01-layers-and-switching` | Topic 1 | 6 | 21 | 19 | 6 |
| 2 | Framing and errors | `02-framing-and-errors` | Topic 2 | 6 | 15 | 29 | 5 |
| 3 | Flow control on a link | `03-flow-control` | Topic 2 | 4 | 14 | 25 | 8 |
| 4 | Medium access | `04-medium-access` | Topic 3 | 7 | 25 | 24 | 6 |
| 5 | Ethernet and switches | `05-ethernet-and-switches` | Topic 3 | 3 | 13 | 8 | 1 |
| 6 | IP addressing | `06-ip-addressing` | Topic 4 | 5 | 17 | 29 | 10 |
| 7 | Inside an IP packet | `07-ip-packets` | Topic 4 | 7 | 19 | 34 | 18 |
| 8 | Routing | `08-routing` | Topic 5 | 7 | 17 | 16 | 5 |
| 9 | TCP and UDP | `09-tcp-and-udp` | Topic 6 | 7 | 27 | 28 | 10 |
| 10 | Congestion control | `10-congestion-control` | Topic 6 | 3 | 11 | 12 | 6 |
| 11 | Application layer | `11-application-layer` | Topic 7 | 5 | 20 | 17 | 5 |
| 12 | Network security | `12-network-security` | Topic 7 | 2 | 7 | 17 | 5 |
| 13 | The whole journey | `13-whole-journey` | Topic 7 | 2 | 2 | 4 | 3 |
| 14 | Revision | `14-revision` | Base | 3 | 0 | 0 | 0 |
| 15 | The physical layer | `15-physical-layer` | Topic 1 | 5 | 16 | 0 | 0 |
| | **Total** | | | **72** | **224** | **262** | **88** |

## Chapter 1: Layers, switching and delay

### cn-01-01-layer-jobs · What each layer does

- Scope: GATE 2027
- Goal: Given a job, a protocol or a device, name its layer and say why it lives there.
- Needs first: none
- `pyq_topics`: cn/layering
- Traps: Framing is data link, bit synchronisation is physical; BGP is filed under the network layer though it runs over TCP.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Which layer does this job? | A page crosses the path; each time something could go wrong the picture stops and the one layer that solves it lights up | `cse-2004-cs-15` `cse-2014-3-cs-23` **`cse-2025-1-cs-6`** |
| Put a protocol in its layer | Protocols drop into a five-layer rack; each lands by the header it rides in; the reader places some | `cse-2007-cs-70` |
| Seven layers or five? | The seven OSI boxes slide together into the five of the Internet | — |

### cn-01-02-encapsulation · Wrapping, unwrapping and who opens what

- Scope: GATE 2027
- Goal: Say what every layer adds, how much of the wire is payload, and which boxes on the way open which header.
- Needs first: layer-jobs
- `pyq_topics`: cn/layering
- Traps: A switch adds no network layer visit; the preamble is not in the 18 bytes of Ethernet.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| What is the unit called here? | A message sinks through the layers, gains one header at each and changes its name; it rises and loses them in the opposite order | `cse-2012-cs-10` |
| How often is each layer visited? | The packet walks host, router, router, host; counters beside the layers tick on each visit; the reader sets the number of routers | `cse-2013-cs-14` |
| Which field, and how long? | A frame opens like a drawer; the machine that reads each field is lit | **`cse-2018-cs-13`** |
| How much of the wire is payload? | One bar cut into headers and data; the reader changes the payload and the share grows | — |

### cn-01-03-delay · The four delays

- Scope: GATE 2027
- Goal: Time one packet over one link, and know which delay a question means.
- Needs first: layer-jobs
- `pyq_topics`: cn/layering, cn/datalink
- Traps: Doubling the rate does nothing to propagation; bytes against bits; a round trip has two propagations and one transmission.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Transmission or propagation? | A packet drawn to scale pours into a wire while its space-time picture grows; one knob moves one delay | **`cse-2017-2-cs-35`** |
| When has the whole packet arrived? | The same picture from the receiver's side: long wire and short packet, short wire and long packet | **`cse-2022-cs-49`** |
| How many bits are on the wire? | Bits fill the wire like beads until the first one lands; the counter stops at rate times delay | — |
| Which delay grows with the traffic? | Packets reach a router at a rate the reader sets; the queue is calm at half load and explodes near full load | — |

### cn-01-04-store-and-forward · Many packets over many links

- Scope: GATE 2027
- Goal: The time for any file over any chain of routers, in one line.
- Needs first: delay
- `pyq_topics`: cn/layering, cn/datalink
- Traps: h is links, not routers; propagation is paid once per link, not once per packet.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| N packets, equal links | A staircase of packets, one lane per link; the parts h and N − 1 are bracketed; the reader sets both | `cse-2012-cs-44` `cse-2015-3-cs-36` **`cse-2024-1-cs-26`** |
| One packet, ten or twenty? | The same file in 1, 10 and 20 pieces races on three staircases | `cse-2014-2-cs-26` |
| The best packet size | Header cost falls, pipeline cost rises; the sum is lowest where they cross; a handle moves the size | `cse-2005-cs-73` |
| Links of different speed | A queue builds before the slow link and gaps open after it | **`cse-2026-2-cs-11`** |

### cn-01-05-switching · Circuit, packet and virtual circuit

- Scope: GATE 2027
- Goal: Say which way of switching a sentence describes, and compute which is faster.
- Needs first: store-and-forward
- `pyq_topics`: cn/layering
- Traps: A TCP connection is not a virtual circuit.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Which kind of switching is this? | The same messages cross the same nodes three times: reserved lanes, packets that split, packets in single file reading labels | `it-2004-it-22` `cse-2005-cs-23` |
| Follow a virtual circuit number | The number in the packet is rewritten at every hop from each switch's table; the reader fills one row | — |
| Which one is faster? | Two space-time pictures side by side; the reader sets the message size and finds the crossing | — |

### cn-01-06-sharing-a-link · Multiplexing, queues and throughput

- Scope: GATE 2027
- Goal: How many users fit on a link, and how long the queue gets when they all talk.
- Needs first: delay
- `pyq_topics`: cn/datalink
- Traps: A duty cycle of on to off 1:2 means on for a third of the time; a quiet tick saves nothing for later.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Peak or average: how many users? | On-off sources stacked over the capacity line; with a buffer the hill is poured into the valley after it | `it-2006-cs-67` |
| How long does the queue get? | Arrivals fall into a bucket, a fixed number leaves each tick, the rest is counted | `it-2007-cs-62` |
| Reserve or share? | Many users on a link with few places: refused when reserved, a small chance of a clash when shared | — |

## Chapter 2: Framing and errors

### cn-02-01-bits-on-the-wire · Bits, baud and start bits

- Scope: GATE support
- Goal: Turn a baud rate into characters per second, and read a line code.
- Needs first: none
- `pyq_topics`: cn/datalink
- Traps: The start bit counts too, even when the question does not mention it; Manchester sends two signal changes for one bit.
- PYQs: 12

| Category | The animation | PYQs |
|---|---|---|
| Characters per second on a serial line | One character with its start, parity and stop bits slides out of a port; the share of useful bits is bracketed | `cse-1993-ii-a-6-4` `cse-1995-b-65-a-ii` `cse-2004-cs-22` `it-2004-it-45` `it-2008-it-18` |
| What are start and stop bits for? | The receiver's clock drifts across a character and is set right again by the next start edge | `cse-1992-a-2-v` `cse-1995-b-65-a-i` `cse-1997-a-13` `cse-2002-a-11` |
| Read a line code | NRZ, Manchester and differential Manchester drawn from the reader's own bits; 4B/5B words are struck out by their zeros | `it-2006-cs-65` `cse-2007-cs-19` `it-2007-cs-61` |

### cn-02-02-framing · Where does a frame end?

- Scope: GATE support
- Goal: Stuff and unstuff any bit string for any flag.
- Needs first: none
- `pyq_topics`: cn/datalink
- Traps: Stuff after the pattern's prefix even when the next bit would differ anyway; count stuffed bits too when looking for the next prefix.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Bit stuffing | Bits pass a counter; after the flag's prefix an extra bit slides in and at the receiver it is pulled out | `it-2004-it-80` `cse-2014-3-cs-24` |
| Byte stuffing and byte count | A flag inside the data gets an escape byte; a damaged count loses every frame after it | — |
| The two classic links: HDLC and PPP | The same data in an HDLC frame and a PPP frame, field over field; HDLC's three kinds of frame take their turns on a link | — |

### cn-02-03-hamming-distance · How far apart are the codewords?

- Scope: GATE 2027
- Goal: From a list of codewords say how many errors are detected and corrected.
- Needs first: none
- `pyq_topics`: cn/datalink
- Traps: Detect d needs distance d + 1, correct t needs 2t + 1; the smallest distance decides, not the usual one.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| Minimum distance of a code | Codewords as points; two of them are laid over each other and the differing bits light; balls grow until they touch | `cse-1995-a-12` `it-2007-cs-43` **`cse-2017-2-cs-34`** |
| Parity checks | Rows and columns of a block with parity; the reader flips bits and sees which rows and columns shout | `it-2004-it-84` `it-2008-it-66` |

### cn-02-04-hamming-code · The Hamming code

- Scope: GATE 2027
- Goal: Place the check bits, compute them, find and repair the wrong bit.
- Needs first: hamming-distance
- `pyq_topics`: cn/datalink
- Traps: Positions are counted from 1, and questions number them from either end.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Find and repair the wrong bit | Three circles of positions; the checks that fail spell the position in binary | `cse-1994-b-32` |
| Compute a check bit | Each check walks its own positions; the reader's own data | **`cse-2021-1-cs-29`** |
| How many check bits? | 2 to the r must name every position and the case without an error | `cse-1992-a-1-ii` |

### cn-02-05-crc · CRC

- Scope: GATE 2027
- Goal: Divide by any generator, and say which errors it catches.
- Needs first: hamming-distance
- `pyq_topics`: cn/datalink
- Traps: Append as many zeros as the degree, not the number of terms; there is no borrow.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Compute the CRC bits | Long division by XOR: the generator slides under the message, one row at a time; the reader's own message and generator | `it-2005-cs-78` `cse-2007-cs-68` **`cse-2017-1-cs-32`** **`cse-2021-2-cs-34`** **`cse-2026-2-cs-33`** |
| Which errors does it catch? | An error pattern is divided by the generator; it slips through only when nothing is left | `cse-2009-cs-48` |

### cn-02-06-checksum · The Internet checksum

- Scope: GATE 2027
- Goal: Compute and check a 16-bit checksum by hand.
- Needs first: crc
- `pyq_topics`: cn/datalink
- Traps: The carry goes round to the front; swapped words are not noticed.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Add words, wrap the carry | Words are added in a column, the carry walks round, the sum is flipped | — |
| Checksum or CRC: who uses what? | The same error passes one check and fails the other; the header of each protocol shows which it carries | `it-2006-cs-19` |

## Chapter 3: Flow control on a link

### cn-03-01-stop-and-wait · Stop-and-Wait

- Scope: GATE 2027
- Goal: Efficiency, throughput and frame size of Stop-and-Wait, from one picture.
- Needs first: delay
- `pyq_topics`: cn/datalink
- Traps: Two propagations, not one; add acknowledgement and processing time when they are given.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Efficiency and throughput | One frame and its acknowledgement on the space-time picture; the busy part over the whole cycle is the formula | **`cse-2016-1-cs-55`** **`cse-2017-1-cs-45`** **`cse-2025-2-cs-26`** |
| Find the frame size or the delay | The reader stretches the frame until the busy part reaches the target | `it-2005-cs-72` `cse-2015-1-cs-53` `cse-2015-2-cs-8` |
| What makes it better or worse? | Rate, length and frame size turn one at a time; a = Tp / Tt moves along the curve 1 / (1 + 2a) | **`cse-2023-cs-7`** |
| Lost frames and lost acknowledgements | A frame is lost, an acknowledgement is lost, a timer runs too fast; one bit of sequence number saves each case | `it-2006-cs-68` |

### cn-03-02-sliding-window · The sliding window

- Scope: GATE 2027
- Goal: The window that fills a link, the throughput with a smaller one, and the bits it needs.
- Needs first: stop-and-wait
- `pyq_topics`: cn/datalink
- Traps: 1 + 2a, not 2a; round the window up, then the logarithm up.
- PYQs: 9

| Category | The animation | PYQs |
|---|---|---|
| Throughput with a given window | W frames leave, then the sender stands still until the first acknowledgement; the gap closes as W grows | `cse-2003-cs-84` `it-2006-cs-64` `cse-2009-cs-58` **`cse-2021-1-cs-49`** |
| The window that fills the pipe | Frames fill the link and the way back; the count when the first acknowledgement lands is the window | `cse-2006-cs-44` **`cse-2026-1-cs-35`** |
| Bits for the sequence number | Numbers wrap round a ring; too few and two frames in flight wear the same one | `cse-2007-cs-69` `cse-2009-cs-57` **`cse-2026-2-cs-55`** |
| Data both ways: piggybacking | An acknowledgement waits a moment and rides home on a data frame; without data its timer sends it alone | — |

### cn-03-03-go-back-n · Go-Back-N

- Scope: GATE 2027
- Goal: Count transmissions after losses, and design the window and the number field.
- Needs first: sliding-window
- `pyq_topics`: cn/datalink
- Traps: The window is at most 2^k − 1; everything after the lost frame is sent again.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| What is sent again? | Two strips with their windows and the space-time picture between; the reader says which transmissions are lost | `cse-2006-cs-46` |
| Rate with Go-Back-N | The window against the pipe, with an efficiency that cannot pass 1 | `it-2004-it-83` `it-2008-it-64` |
| Design the field | From distance and rate to a, to the window, to the bits | `cse-2015-3-cs-28` |

### cn-03-04-selective-repeat · Selective Repeat

- Scope: GATE 2027
- Goal: Say why the window is half the numbers, and compare the three protocols.
- Needs first: go-back-n
- `pyq_topics`: cn/datalink
- Traps: The window is at most 2^(k−1); sender's window plus receiver's window must fit into the numbers.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Why half the numbers? | All acknowledgements are lost; with a window too large the old frame 0 is taken for the new one | `it-2004-it-81` `cse-2005-cs-25` |
| Bits for a given use of the link | Utilisation to window to numbers, the doubling shown as its own step | `cse-2014-1-cs-28` **`cse-2016-2-cs-55`** |
| Three protocols on the same losses | The same lost frame under Stop-and-Wait, Go-Back-N and Selective Repeat, side by side | — |

## Chapter 4: Medium access

### cn-04-01-sharing-a-channel · Divide the channel or compete for it

- Scope: GATE 2027
- Goal: Say what each way of sharing wastes, and compute the rate each host gets.
- Needs first: delay
- `pyq_topics`: cn/datalink
- Traps: A slot must also hold the time for its last bit to leave the cable.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Fixed slots (TDM) | Hosts and slots; the tail of each burst is the wasted part; the reader sets hosts, length and rate | `it-2005-cs-75` |
| Frequency bands (FDM) | The same four frames sent through slots and through bands | — |
| Codes (CDMA) | Three chip rows add up in the air; one receiver recovers its bit | — |

### cn-04-02-aloha · ALOHA

- Scope: GATE 2027
- Goal: The chance of success in a slot, and the throughput curves with their peaks.
- Needs first: sharing-a-channel
- `pyq_topics`: cn/datalink
- Traps: G counts the repeats too; S counts frames for each frame time; one host's throughput is not the channel's.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Exactly one sender in a slot | All patterns of senders as tiles; the winning ones light up | `it-2004-it-85` `cse-2007-cs-65` `cse-2015-1-cs-29` |
| The best p | The reader drags p; the hill for few and many hosts, highest at 1/n | — |
| Pure ALOHA | The danger zone of two frame times slides under other frames; then the curve | **`cse-2021-2-cs-54`** |
| Slotted ALOHA | The same traffic snapped to slots; the danger zone halves | — |
| How many tries does it take? | A row of tries, repeated many times; the mean settles at 1/q | — |

### cn-04-03-csma · Listen before you talk

- Scope: GATE 2027
- Goal: Say when listening helps, and read any protocol built on it.
- Needs first: aloha
- `pyq_topics`: cn/datalink
- Traps: 1-persistent hosts that wait behind the same frame collide for certain.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Why listening is not enough | A start, its front line on the space-time picture, and the region that does not know yet | — |
| When is the channel free? | Three hosts wait behind one frame under each rule of persistence | — |
| Read an unusual protocol | The reader moves the second host until it just escapes | **`cse-2018-cs-55`** |

### cn-04-04-csma-cd · Listen while you talk

- Scope: GATE 2027
- Goal: Derive the smallest frame, and turn it into length, rate or speed.
- Needs first: csma
- `pyq_topics`: cn/datalink
- Traps: Bits against bytes; a round trip is already 2 Tp; the jam does not pad short frames.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Minimum frame size | The far station starts just before the signal arrives; the news comes back after 2 Tp, and the sender must still be sending | `cse-2003-cs-83` `it-2005-cs-71` `it-2008-it-65` **`cse-2016-2-cs-53`** **`cse-2024-2-cs-45`** |
| Solve for the other unknown | Four sliders; one is locked and answers | `cse-2013-cs-36` `cse-2015-3-cs-6` |
| With repeaters and a jam | The signal pauses inside each repeater, both ways | `cse-2005-cs-74` |
| What a station does | The decisions light up as a frame runs into trouble | `it-2005-cs-27` **`cse-2016-2-cs-24`** |

### cn-04-05-backoff-and-efficiency · Try again, and what it costs

- Scope: GATE 2027
- Goal: Work out any backoff race and the efficiency of CSMA/CD.
- Needs first: csma-cd
- `pyq_topics`: cn/datalink
- Traps: Collisions are counted for a frame, not for a station and not for the pair.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Who wins the backoff race? | Two dice as a grid of pairs: A first, tie, B first | `cse-2004-cs-54` |
| Capture | Rounds 1 to 5; the loser's share shrinks | — |
| Efficiency | A cycle bar: contention, frame, last bit's trip | — |

### cn-04-06-wireless-csma-ca · When you cannot hear the collision

- Scope: GATE 2027
- Goal: Say why Wi-Fi avoids collisions instead of detecting them, and follow its cycle.
- Needs first: csma-cd
- `pyq_topics`: cn/datalink
- Traps: RTS and CTS do not detect collisions; a broadcast frame gets no acknowledgement.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| Hidden and exposed stations | Overlapping radio circles; the reader moves a laptop | — |
| The 802.11 cycle | Lanes for three stations with counters that freeze | **`cse-2016-2-cs-54`** |
| RTS and CTS | The CTS reaches the station that could not hear the RTS | — |

### cn-04-07-polling-and-token-ring · Taking turns

- Scope: GATE support
- Goal: Utilisation when stations take turns.
- Needs first: delay
- `pyq_topics`: cn/datalink
- Traps: When one station alone sends, the token still travels all the way round before its next frame.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Polling | A master asks round the circle; the gaps are the cost | `it-2007-cs-64` |
| Ring latency and bit delay | Bits drawn on the cable; more speed makes them shorter | `cse-2007-cs-66` |
| Efficiency of a token ring | One cycle unrolled into a bar under the three release rules | `it-2004-it-82` `it-2007-cs-74` `it-2007-cs-75` |
| When is the token lost? | The monitor's clock against the slowest possible round | `cse-2014-1-cs-26` |

## Chapter 5: Ethernet and switches

### cn-05-01-ethernet-frame · What travels on the wire

- Scope: GATE 2027
- Goal: Name every field with its size, and time frames at wire speed.
- Needs first: csma-cd
- `pyq_topics`: cn/datalink
- Traps: 64 and 1518 bytes are without preamble and gap; an address is unique but says nothing about where the machine is.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| The fields | The frame unfolds; each field says who reads it | — |
| Padding and sizes | The reader types a data size; the padding grows and shrinks | — |
| MAC addresses | An address splits into its parts | `it-2004-it-27` |
| How many frames a second? | A wire full of frames and gaps | `it-2006-cs-66` |

### cn-05-02-hubs-and-switches · Who sees the frame?

- Scope: GATE support
- Goal: Count domains, follow the learning table, and say what each box looks at.
- Needs first: ethernet-frame
- `pyq_topics`: cn/datalink
- Traps: A switch does not reduce the broadcast domain; it learns from the source and forwards by the destination.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Collision domains and broadcast domains | Two colourings of the same network; the reader swaps the devices | `it-2005-cs-28` |
| A switch learns | Frames cross the switches; each table row appears with the frame that taught it | — |
| Counting switches | Switches snap together; free ports are counted | **`cse-2019-cs-49`** |
| Bridge or router? | One packet crosses both; what each changes | `cse-2004-cs-16` |
| VLANs: one switch, several networks | Ports take a colour, a broadcast stays inside it, a tag carries the colour over the trunk | — |

### cn-05-03-spanning-tree · A spare link without a loop

- Scope: GATE support
- Goal: Find root, root ports and blocked ports of any bridged network.
- Needs first: hubs-and-switches
- `pyq_topics`: cn/layering, cn/datalink
- Traps: Shortest paths to the root only, not between LANs; a question may state its own tie-break.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Why a loop is a disaster | One broadcast, two switches, two cables: the copies are counted | `cse-2005-cs-26` |
| Build the tree by hand | Bridges exchange messages; losing ports turn dashed | `cse-2006-cs-82` |
| Tables after the tree | Hosts are seen through the ports that are left; the reader's own network | `cse-2006-cs-83` |
| A link breaks | A cable is cut; the tree grows again | — |

## Chapter 6: IP addressing

### cn-06-01-ip-addresses · Addresses, classes and special ranges

- Scope: GATE 2027
- Goal: Read an IPv4 address as 32 bits, and know its class and its special values.
- Needs first: none
- `pyq_topics`: cn/ip
- Traps: The leading bits of a class are not free; the first and last address of a network are not hosts.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| How an address is made | 32 bits are cut into four octets; the places with a 1 are added; and back again | — |
| Classes and how many networks | The first bits decide the class; the free bits left over are counted | `cse-2012-cs-23` |
| Special addresses | An address falls through the tests: this host, loopback, private, network, broadcast | — |
| Unique numbers from addresses | A 50-bit number is built from an address and a counter that runs over | `cse-2014-3-cs-27` |

### cn-06-02-subnetting · Subnetting

- Scope: GATE 2027
- Goal: From any mask to networks, hosts, first and last address, and who shares a network.
- Needs first: ip-addresses
- `pyq_topics`: cn/ip
- Traps: Each host judges with its own mask; a mask need not end at a dot; two addresses go for network and broadcast.
- PYQs: 15

| Category | The animation | PYQs |
|---|---|---|
| How many subnets, how many hosts? | The border between network and host moves through 32 bits; both counts change | `it-2004-it-26` `cse-2005-cs-27` `cse-2007-cs-67` `cse-2008-cs-57` `cse-2015-3-cs-38` **`cse-2026-2-cs-23`** |
| Are these two on one network? | Two addresses under their masks; the first network bit that differs lights up | `cse-2003-cs-82` `cse-2006-cs-45` `cse-2010-cs-47` **`cse-2019-cs-28`** |
| From the broadcast address to the mask | Trailing ones are marked; every border inside them is possible | `it-2006-cs-70` |
| Count the subnets of a network | Every router port and every segment is coloured by its network; gateways are the ports on ours | `it-2008-it-84` `it-2008-it-85` **`cse-2022-cs-12`** |
| Subnets of different size | Blocks fall into the address line, largest first | `it-2005-cs-76` |

### cn-06-03-cidr · CIDR and aggregation

- Scope: GATE 2027
- Goal: Cut a block, join blocks, and write a range as prefixes.
- Needs first: subnetting
- `pyq_topics`: cn/ip
- Traps: A block starts at a multiple of its size.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| One prefix for a range | The two ends are written in bits; the common front is the prefix | **`cse-2024-2-cs-28`** |
| Cut a block | The block as a bar cut into halves; a wrong start sticks out over a border | `cse-2012-cs-34` **`cse-2020-cs-38`** **`cse-2026-1-cs-46`** |
| Join routes | Neighbouring blocks slide together when the bits before them agree | **`cse-2022-cs-45`** |

### cn-06-04-forwarding · Longest prefix match

- Scope: GATE 2027
- Goal: Find the way out for any address in any table.
- Needs first: cidr
- `pyq_topics`: cn/ip
- Traps: The longest match wins, not the first row; the default matches everything with length 0.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Which interface? | The address is laid over each row; matching bits light, and the longest survives | `cse-2004-cs-55` `it-2006-cs-63` `cse-2014-3-cs-26` `cse-2015-2-cs-41` **`cse-2023-cs-55`** **`cse-2025-1-cs-30`** |
| How many addresses go this way? | Prefixes as nested blocks; what is cut out of the larger one is counted | **`cse-2024-1-cs-48`** |

### cn-06-05-address-assignment · How an address is given out

- Scope: GATE 2027
- Goal: Size a block for a need, follow it from the registry to a subnet, and set up one device by hand or by DHCP.
- Needs first: cidr
- `pyq_topics`: cn/ip
- Traps: Router ports need addresses too; the gateway must lie in the host's own network.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| How large must the block be? | The need goes against class C, class B and the power of two that fits; the unused part is counted | — |
| Who fixes which bits? | IANA, registry, provider, organisation and host fix the 32 bits from the front to the back | — |
| How one device gets its address | Four values by hand or by DHCP on the home network; one wrong value and what stops working | — |

The big scene `cn-06-life` stands here: six acts, from 32 bits to a laptop that can send.

## Chapter 7: Inside an IP packet

### cn-07-01-ip-header · The IPv4 header

- Scope: GATE 2027
- Goal: Name every field, and say which ones a router changes.
- Needs first: encapsulation
- `pyq_topics`: cn/ip
- Traps: HLEN counts 4 bytes, the offset 8 bytes, total length 1 byte; ports are not in this header.
- PYQs: 11

| Category | The animation | PYQs |
|---|---|---|
| What is in the header? | The header row by row, each field with the machine that reads it | `it-2004-it-86` **`cse-2017-2-cs-20`** **`cse-2025-2-cs-8`** |
| Time to live | A packet caught in a loop loses one life at every router | `cse-2006-cs-5` `cse-2010-cs-15` `cse-2014-2-cs-25` |
| What does a router change? | The header before and after a router, laid over each other | `cse-2014-3-cs-25` `cse-2015-1-cs-22` **`cse-2020-cs-15`** **`cse-2024-2-cs-22`** |
| What does IP promise? | Lost, doubled and reordered packets, and the layer that repairs each | `cse-2003-cs-27` |

### cn-07-02-fragmentation · Fragmentation

- Scope: GATE 2027
- Goal: Cut any packet for any MTU, over any number of links.
- Needs first: ip-header
- `pyq_topics`: cn/ip
- Traps: Only the last piece may have a length that is not a multiple of 8; routers never put pieces together.
- PYQs: 13

| Category | The animation | PYQs |
|---|---|---|
| How many fragments? | The payload is cut at the largest multiple of 8 that fits; each piece gets its own header | `cse-2015-2-cs-52` **`cse-2016-1-cs-53`** **`cse-2025-2-cs-13`** |
| Fields of one fragment | Offset, length and the more-flag are filled for each piece; and read backwards | `cse-2013-cs-37` `cse-2014-3-cs-28` **`cse-2018-cs-54`** |
| Cut again on the next link | Fragments of the first link meet a smaller MTU | `it-2004-it-87` **`cse-2024-1-cs-55`** **`cse-2025-1-cs-47`** |
| Overhead and rate | Every piece pays a header on every link it crosses | `cse-2004-cs-56` `cse-2004-cs-57` |
| Who cuts, who joins, what if one is lost? | A piece is lost; the timer at the destination runs out and the whole packet is thrown away | **`cse-2021-1-cs-45`** **`cse-2024-2-cs-18`** |

### cn-07-03-arp · ARP and the addresses at each hop

- Scope: GATE support
- Goal: Say who asks, who answers, and which MAC and IP addresses a frame carries on every link.
- Needs first: subnetting, ethernet-frame
- `pyq_topics`: cn/support, cn/datalink, cn/ip
- Traps: The question is a broadcast, the answer is not; never ask for the MAC of a host on another network.
- PYQs: 6

| Category | The animation | PYQs |
|---|---|---|
| Who has this address? | The question reaches every host on the LAN, one answers, the table fills | `cse-2005-cs-24` **`cse-2016-1-cs-24`** **`cse-2019-cs-29`** **`cse-2021-1-cs-8`** **`cse-2025-2-cs-6`** |
| Which addresses at this hop? | The packet crosses switch and routers; the IP addresses stand still while the MAC addresses change | **`cse-2024-2-cs-13`** |

### cn-07-04-dhcp · DHCP

- Scope: GATE support
- Goal: Name the four messages with their addresses, and say why they are broadcast.
- Needs first: arp
- `pyq_topics`: cn/support
- Traps: The client has no address yet, so it sends from 0.0.0.0.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| How a host gets its address | Discover, offer, request, acknowledge between a new laptop and two servers | **`cse-2026-2-cs-12`** |
| How long is the address mine? | A lease as a line of time with two alarms, at one half and at seven eighths | — |

### cn-07-05-icmp · ICMP, ping and traceroute

- Scope: GATE support
- Goal: Say which message comes back from whom.
- Needs first: ip-header
- `pyq_topics`: cn/support
- Traps: ICMP rides in IP; TCP answers a closed port with RST, UDP cannot.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| How traceroute finds the way | Packets with 1, 2, 3 lives; each dying one makes its router speak | `it-2005-cs-26` |
| Which error comes back? | Five things go wrong on the path, and each has its message | `it-2006-cs-69` |

### cn-07-06-nat · NAT

- Scope: GATE 2027
- Goal: Translate a packet out and its answer back in.
- Needs first: ip-header
- `pyq_topics`: cn/support
- Traps: Checksums must be computed again; the port tells two hosts apart.
- PYQs: 1

| Category | The animation | PYQs |
|---|---|---|
| What does the translator rewrite? | Two laptops use the same port to the same server; the table gives each its own; the answers find their way back | **`cse-2024-1-cs-21`** |

### cn-07-07-ipv6 · IPv6, tunnels and one-to-many

- Scope: GATE support
- Goal: Read an IPv6 address and header, and say how both versions live together.
- Needs first: ip-header
- `pyq_topics`: cn/ip
- Traps: A router never fragments IPv6 packets, and there is no header checksum to repair.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Write an address short | Eight groups lose their leading zeros, then one run of zeros folds into ::; the reader unfolds it | — |
| What changed in the header? | The IPv4 header stands over the IPv6 header; fields fall away, move or grow, each with its reason | — |
| IPv6 across an IPv4 network | A packet drives into another packet at one router and out at the next | — |
| One to many: multicast | One copy per link: the packet is copied only where the way to the listeners parts; IGMP says who listens | — |

## Chapter 8: Routing

Derivations, traps and sources of this chapter: `docs/gate/cn/parts/routing.md`.

### cn-08-01-forwarding-and-routing · Forwarding and routing

- Scope: GATE 2027
- Goal: Say who fills a table and who reads it, and follow a packet hop by hop.
- Needs first: forwarding
- `pyq_topics`: cn/routing
- Traps: An entry names the next router, not the way; a router can forward without any routing protocol.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Who does what: routing or forwarding? | A packet crosses the network; at each router only the table of that router is open | — |
| Follow the packet through the tables | The packet does what typed tables say, and circles when three of them point in a ring | — |

### cn-08-02-shortest-paths · Shortest paths

- Scope: GATE 2027
- Goal: Run Dijkstra, turn the tree into a table, and find the links that carry nothing.
- Needs first: forwarding-and-routing
- `pyq_topics`: cn/routing
- Traps: A final router is never changed again; a link is unused when its own ends have a cheaper way.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Dijkstra by hand | The settled set grows; each row of the table is one router; the reader's own network | — |
| Which links are never used? | Each link is held against the best way around it; what loses goes dark; the costs change | `cse-2010-cs-54` `cse-2010-cs-55` |

### cn-08-03-flooding · Flooding

- Scope: GATE 2027
- Goal: Count the copies of a flood, with a memory and with a hop limit.
- Needs first: shortest-paths
- `pyq_topics`: cn/routing
- Traps: Flooding needs a way to stop: a hop limit or sequence numbers.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| How many copies, if everyone sends once? | Copies are counted where they leave the routers: 2E − N + 1 grows out of the picture | — |
| How far does a hop limit let it go? | Copies multiply hop by hop until the limit; the memory of old packets is switched on and off | — |

### cn-08-04-distance-vector · Distance vector routing

- Scope: GATE 2027
- Goal: Run any update and any round of the algorithm by hand.
- Needs first: shortest-paths
- `pyq_topics`: cn/routing
- Traps: Use the neighbour's old vector in a synchronous round; add the cost to the neighbour; the router's own old table plays no part.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| One update from the neighbours | The neighbours' vectors arrive, the cost of each link is added, the smallest of each row wins | `it-2007-cs-60` **`cse-2021-2-cs-45`** |
| Round after round | Vectors cross all links at once; after k rounds every path of k + 1 links is known | `it-2005-cs-85-1` |
| A link gets cheaper | Good news runs through the network, one hop in each round | `cse-2011-cs-52` |

### cn-08-05-count-to-infinity · Counting to infinity

- Scope: GATE 2027
- Goal: Follow the count after a failure, and say what split horizon repairs.
- Needs first: distance-vector
- `pyq_topics`: cn/routing
- Traps: Poisoned reverse cures loops of two routers, not of three.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| Bad news travels slowly | A link fails; two routers believe each other and count up together | `it-2005-cs-29` `it-2005-cs-85-2` `cse-2011-cs-53` |
| Who speaks first? | The loop appears or not, depending on whose update comes first | **`cse-2022-cs-47`** |
| What does split horizon cure? | The same break under three rules: a line is cured, a triangle still counts | — |

### cn-08-06-link-state · Link state routing

- Scope: GATE 2027
- Goal: Build the map from the packets, run Dijkstra, and compare with distance vector.
- Needs first: distance-vector, flooding
- `pyq_topics`: cn/routing
- Traps: Every router runs the algorithm on its own copy; a link state packet holds only the router's own links.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| From packets to forwarding table | Link state packets flood, the map fits together, the tree gives the first hops | — |
| Link state or distance vector? | The same break in the same network under both; after each hop the routers that are right are counted | `it-2008-it-67` `cse-2014-1-cs-23` **`cse-2025-2-cs-7`** |

### cn-08-07-routing-protocols · RIP, OSPF and BGP

- Scope: GATE support
- Goal: Name the algorithm, the carrier and the area of each protocol.
- Needs first: link-state
- `pyq_topics`: cn/routing
- Traps: RIP rides on UDP, BGP on TCP, OSPF directly on IP.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Which protocol is it? | A message of each protocol is opened from outside, down to what it carries | `cse-2014-2-cs-23` **`cse-2017-2-cs-9`** **`cse-2023-cs-15`** |
| Between networks: the path in BGP | An address block is announced from network to network; the path grows, and a loop is refused | — |
| Why routing is split into levels | A flat table with every network shrinks as areas and autonomous systems close up into one row each | — |

## Chapter 9: TCP and UDP

### cn-09-01-ports-and-udp · Ports and UDP

- Scope: GATE support
- Goal: Say which socket receives a segment, read the UDP header, compute its checksum, choose TCP or UDP.
- Needs first: encapsulation
- `pyq_topics`: cn/transport
- Traps: UDP detects errors but does not repair them; TCP promises no minimum speed and no message boundaries.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| What does the transport layer add? | A packet with only IP addresses stops at a host with four programs; the port appears and it goes to one of them | `cse-2003-cs-28` |
| Which socket gets it? | The same packets under both rules side by side: UDP puts all in one queue, TCP splits them by four values | — |
| Header and checksum | Words are added one at a time, each carry walks round; the reader flips any bit or swaps two words | — |
| TCP or UDP? | Each application states what it cannot live without; one protocol remains | `it-2004-it-23` `cse-2012-cs-22` `cse-2013-cs-12` `cse-2015-3-cs-22` |

### cn-09-02-sockets · Sockets

- Scope: GATE 2027
- Goal: Order the calls, say which call sends what, and what blocks.
- Needs first: ports-and-udp
- `pyq_topics`: cn/transport, cn/application
- Traps: `accept` returns a new socket and the old one keeps listening; the kernel shakes hands, not the program.
- PYQs: 5

| Category | The animation | PYQs |
|---|---|---|
| The order of the calls | Two programs with their current line lit and the wire between them; the reader may drag a call to the wrong place | `cse-2015-2-cs-20` |
| Which call sends the SYN, which makes it passive? | Only `connect` puts a segment on the wire; `listen` changes the socket without sending | `cse-2008-cs-17` `cse-2014-2-cs-24` |
| `connect` before `accept` | The kernel's queue of finished connections; the handshake completes while the server program sleeps | `cse-2008-cs-59` |
| Connected UDP | `connect` writes a peer into the socket; nothing travels; a second call overwrites it | **`cse-2017-2-cs-18`** |

### cn-09-03-tcp-segment · The TCP segment

- Scope: GATE 2027
- Goal: Read any header, give the next sequence and ACK number, say how much data fits.
- Needs first: ports-and-udp
- `pyq_topics`: cn/transport
- Traps: ACK n means that everything up to n − 1 has arrived; SYN and FIN each use one number, a bare ACK none.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| What can the application hand over? | A byte stream is poured in by writes of any size and comes out in MSS pieces | `cse-2008-cs-14` |
| Numbers count bytes | A ruler of byte numbers; each segment covers a stretch of it; the reader sets the first number and the sizes | `it-2004-it-28` |
| What does the ACK say after a hole? | The ACK stays at the left edge of the hole; the missing segment lands and it jumps over all of it | `it-2007-cs-14` |
| Reading a header | 20 bytes in hex; one field at a time lights in the dump and in the picture | — |

### cn-09-04-tcp-connection · Opening and closing a connection

- Scope: GATE 2027
- Goal: Write the numbers and flags of every segment of a connection, and name both states at any moment.
- Needs first: tcp-segment
- `pyq_topics`: cn/transport
- Traps: SYN-SENT is never a state of the passive side in the normal opening.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| The three segments | Client, server and the wire, with both states changing; numbers come from the reader's two first numbers | **`cse-2021-2-cs-7`** **`cse-2024-1-cs-19`** **`cse-2025-1-cs-12`** |
| Lose one of the three | The reader cuts segment 1, 2 or 3 and sees who believes what | `it-2008-it-69` |
| Which state is it in? | The state diagram beside the wire; three ways to close | **`cse-2017-1-cs-14`** **`cse-2026-1-cs-8`** |
| Crash, reset, half-open | The server loses its memory and comes back; the waiting client hears nothing, the sending one gets RST | **`cse-2021-1-cs-44`** |

### cn-09-05-tcp-loss-and-timer · Loss, ACKs and the timer

- Scope: GATE 2027
- Goal: Follow a loss to its repair, and compute the timeout from samples.
- Needs first: tcp-segment, go-back-n
- `pyq_topics`: cn/transport
- Traps: Three duplicates means the same ACK four times; TCP is neither Go-Back-N nor Selective Repeat.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Timer or three duplicates? | A window of segments; the reader kills any one, or an ACK | — |
| Is this TCP statement true? | Each statement becomes a short run that keeps or breaks it | `cse-2015-1-cs-19` |
| How is the timeout chosen? | Samples fall as dots; the average follows, the margin breathes round it, the timeout runs on top | `it-2007-cs-13` |
| Selective acknowledgement | One loss in a window: plain TCP repeats blindly, SACK names the blocks that arrived | — |

### cn-09-06-tcp-flow-control · Flow control and window scaling

- Scope: GATE 2027
- Goal: Say how much may be sent now, and what window a fast long path needs.
- Needs first: tcp-segment, sliding-window
- `pyq_topics`: cn/transport
- Traps: The scale is agreed in the SYNs only; a zero window without a probe is a deadlock.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| How much may I send now? | The sender's byte ruler: acknowledged, in flight, allowed, not allowed | `it-2005-cs-73` |
| A slow reader | The receive buffer as a tank; its free part travels back in each ACK | — |
| When is 64 KB too small? | The pipe drawn to scale, filled by one window; shifting the window closes the gap | `cse-2015-2-cs-34` |
| Tiny segments: Nagle and the silly window | A slow reader opens the window byte by byte and headers outweigh data; the rules of sender and receiver make them wait | — |

### cn-09-07-sequence-wraparound · Sequence numbers that come round

- Scope: GATE 2027
- Goal: Find the wrap time, or the bits a new protocol needs.
- Needs first: tcp-segment
- `pyq_topics`: cn/transport
- Traps: Numbers count bytes, rates count bits; use the lifetime, not the round trip.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| When is this number used again? | The numbers as a ring; the sender runs round it while an old copy lives out its time | **`cse-2018-cs-25`** |
| How many bits are needed? | Each extra bit doubles the ring until one lap takes longer than the lifetime | **`cse-2022-cs-50`** **`cse-2023-cs-40`** |
| The first number | Clock against sequence number: the line climbs, each connection climbs from it | `cse-2009-cs-47` |

## Chapter 10: Congestion control

### cn-10-01-congestion-control · Congestion control, round by round

- Scope: GATE 2027
- Goal: Write the window for every round from any start.
- Needs first: tcp-flow-control
- `pyq_topics`: cn/transport
- Traps: Slow start is exponential; growth stops at the threshold exactly.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Flow control or congestion control? | A small tank at the receiver, a small pipe in the middle; the sender obeys the smaller | `it-2008-it-68` |
| How does slow start grow? | Every ACK lets two segments go: 1, 2, 4, 8 appear by themselves | `it-2004-it-88` `cse-2008-cs-56` **`cse-2018-cs-14`** |
| The window after n rounds | Graph and table fill together, with the reason for each number | **`cse-2020-cs-55`** **`cse-2026-2-cs-48`** |
| When does segment k leave? | Rounds as rows of numbered segments with totals 1, 3, 7, 15 | **`cse-2026-1-cs-34`** |

### cn-10-02-fast-recovery · Fast recovery, the sawtooth and fairness

- Scope: GATE 2027
- Goal: Handle any loss event, and turn the sawtooth into a throughput.
- Needs first: congestion-control
- `pyq_topics`: cn/transport
- Traps: The new threshold is half of the window at the loss, not half of the old threshold.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| The timeout | The graph falls to 1; a mark at half height stays; the climb changes slope exactly there | `cse-2012-cs-45` `cse-2014-1-cs-27` **`cse-2024-2-cs-44`** |
| Tahoe or Reno? | One history of losses, two curves on one graph | — |
| Average speed of a long transfer | One tooth is cut out; its top folds down and fills to 3W/4 | — |
| Who gets how much? | The square of two flows' rates; every loss brings the point nearer the equal line | — |

### cn-10-03-traffic-shaping · Leaky and token buckets

- Scope: GATE support
- Goal: Burst length, time to send, largest amount in any interval.
- Needs first: congestion-control
- `pyq_topics`: cn/transport
- Traps: C / M forgets the drip during the burst; bits against bytes.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| How long at full speed? | Tokens drip in, packets take them out; the level falls at peak minus fill | `cse-2008-cs-58` |
| How long for all the data? | Output against time, its area is the data | **`cse-2016-1-cs-54`** |
| Leaky against token | The same burst into both: a flat line, or a peak and then a flat line | — |

## Chapter 11: Application layer

### cn-11-01-application-protocols · Who speaks which protocol?

- Scope: GATE support
- Goal: Match programs, commands, ports, connections and state.
- Needs first: ports-and-udp
- `pyq_topics`: cn/application
- Traps: Ping is no client and server program: it uses ICMP; FTP uses two connections.
- PYQs: 8

| Category | The animation | PYQs |
|---|---|---|
| Which protocol says this? | Lines from the wire; the reader names the protocol from its words | `it-2005-cs-25` `it-2006-cs-18` |
| Transport, port, memory, connections | Each protocol is asked the same four questions; the table fills | `cse-2007-cs-20` `it-2007-cs-69` `cse-2015-1-cs-17` **`cse-2016-1-cs-25`** |
| One server, or peers? | A file for N receivers: who has how much to send, and who decides the time | `it-2008-it-20` `cse-2010-cs-16` |
| Login, counters and clocks | SSH and Telnet type the same password, one of them readable on the wire; SNMP asks a router for its counters | — |

### cn-11-02-dns · DNS

- Scope: GATE 2027
- Goal: Count the queries for any name, iterative or recursive, with any cache.
- Needs first: ports-and-udp
- `pyq_topics`: cn/application
- Traps: The question of the host to its resolver counts as a pair too, when the host is not the resolver.
- PYQs: 2

| Category | The animation | PYQs |
|---|---|---|
| Who asks whom? | The resolver runs to every server, or every server passes the question on; one switch | — |
| How many queries? | The resolver walks from the root down the name; the reader types a name | **`cse-2022-cs-25`** |
| What does the cache save? | A cache with TTLs running down; each new name starts at its longest known ending | — |
| Which record answers? | A zone file; name and type must fit, an alias sends the search on | — |
| From address to name | The address is turned round and walked down under in-addr.arpa | `it-2005-cs-77` |

### cn-11-03-http · HTTP

- Scope: GATE 2027
- Goal: Count connections and round trips for any page.
- Needs first: tcp-connection
- `pyq_topics`: cn/application
- Traps: Every connection costs a round trip before the request; HTTP carries pages, it does not describe them.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| How many requests, how many connections? | The page and its objects as files; each gets a request, and an open connection to its server or a new one | `cse-2014-2-cs-28` **`cse-2020-cs-25`** |
| How many round trips? | One lane for each connection, one block for each RTT: a connection each, several at once, one kept open, and piped | — |
| True or false about HTTP | Request and answer opened line by line; a cookie gives a server without memory its memory back | `it-2004-it-24` **`cse-2026-1-cs-9`** |
| What does a cache save? | A cache or proxy between browser and server: hit, miss, and the question “changed since then?” | — |

### cn-11-04-email-and-ftp · Email and FTP

- Scope: GATE support
- Goal: Follow a mail from writer to reader.
- Needs first: application-protocols
- `pyq_topics`: cn/application
- Traps: SMTP pushes, POP3 and IMAP pull; web mail uses HTTP at both ends.
- PYQs: 3

| Category | The animation | PYQs |
|---|---|---|
| Which protocol on this leg? | A mail travels from writer to reader; each leg lights with its protocol | `cse-2011-cs-4` **`cse-2019-cs-16`** |
| How long is an attachment? | Three bytes are cut into four pieces of 6 bits, and each gets its letter | `it-2007-cs-70` |
| Two connections of FTP | Commands stay on one connection, each file opens another | — |

### cn-11-05-session-and-presentation · The session and presentation layers

- Scope: GATE support
- Goal: Say what these two layers do, and where that work is done today.
- Needs first: application-protocols
- `pyq_topics`: cn/layering
- Traps: TCP/IP has no separate layer for them, but their jobs did not vanish: TLS, MIME, cookies and the program itself do them.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Session: who talks, and from where to go on | A long transfer breaks at 80%; without checkpoints it starts again, with them it goes on from the last one; a token decides whose turn it is | — |
| Presentation: the same meaning on both machines | The number 1 and the letter é leave one machine and are misread by another; an agreed form (byte order, UTF-8) repairs it | — |
| Presentation: smaller and secret | A text is compressed and then encrypted; the other order saves nothing | — |
| Where are these jobs today? | TLS, MIME, cookies, RPC and sockets slide out of the seven-layer rack to the place where they run now | — |

## Chapter 12: Network security

### cn-12-01-secret-and-public-keys · Secret keys, public keys, RSA

- Scope: GATE support
- Goal: Pick the right key, count keys, and compute small RSA and Diffie-Hellman.
- Needs first: none
- `pyq_topics`: cn/security
- Traps: Encrypt with the receiver's public key; the inverse is taken modulo φ(n), not n.
- PYQs: 7

| Category | The animation | PYQs |
|---|---|---|
| Whose key, and how many? | Every pair needs a secret key, or everyone one pair of keys | `it-2004-it-25` `it-2008-it-70` `cse-2015-1-cs-21` |
| RSA by hand | Primes to n and φ(n) to d; a number goes through and comes back | `cse-2009-cs-46` **`cse-2017-1-cs-44`** **`cse-2019-cs-54`** |
| Diffie-Hellman by hand | Two secrets, two public numbers, one shared key | `it-2005-cs-79` |

### cn-12-02-signatures-and-firewalls · Hashes, signatures and firewalls

- Scope: GATE support
- Goal: Say who signs with what, who can cheat, and what a device can see.
- Needs first: secret-and-public-keys
- `pyq_topics`: cn/security
- Traps: A hash can have collisions; an outsider sees addresses even when the content is encrypted.
- PYQs: 10

| Category | The animation | PYQs |
|---|---|---|
| Hashes | Long messages fall into few boxes; two of them share one | `it-2006-cs-20` `it-2007-cs-15` `cse-2014-1-cs-24` |
| Sign and check | The digest is locked with the sender's private key; anyone opens it with the public one | `cse-2013-cs-13` **`cse-2016-1-cs-52`** **`cse-2016-2-cs-23`** **`cse-2017-1-cs-15`** |
| What can the box in the middle see? | The same packet at a switch, a router, a layer-4 firewall and a proxy, each with its headers lit | `it-2007-cs-18` `cse-2011-cs-2` `cse-2014-2-cs-27` |
| TLS, IPsec and the VPN | Where the lock sits: inside the segment, or around the whole packet; the parts of the course come together in one handshake | — |

## Chapter 13: The whole journey

### cn-13-01-one-click · What happens after you press Enter?

- Scope: GATE 2027
- Goal: Put every packet of a page load in order, and time it.
- Needs first: dns, http
- `pyq_topics`: cn/application
- Traps: DNS comes before SYN, SYN before GET.
- PYQs: 4

| Category | The animation | PYQs |
|---|---|---|
| In which order do they leave? | The packets of one page load come out of the laptop one by one; the reader sorts them first | `cse-2014-1-cs-25` **`cse-2016-2-cs-25`** **`cse-2024-1-cs-6`** |
| How many round trips to the page? | DNS, connection and objects as blocks on one line of time | **`cse-2023-cs-42`** |

### cn-13-02-whole-network · The whole network in one run

- Scope: GATE 2027
- Goal: Follow one click through every machine and every protocol of the course.
- Needs first: one-click
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| The whole course in one animation | 23 acts on one network, from the first bit to the last of 56 frames | |
| What changes at each hop? | One packet, every field before and after each hop | |
| Which one is missing? | Take a protocol away and see which test fails first | |

## Chapter 14: Revision

### cn-14-01-cn-revision · The whole subject on one page

- Scope: GATE 2027
- Goal: Know the first move for every kind of question.
- Needs first: all chapters
- PYQs: 0

### cn-14-02-cn-formulas · Every formula, and where it comes from

- Scope: GATE 2027
- Goal: Rebuild any formula of the course from its picture.
- Needs first: all chapters
- PYQs: 0

### cn-14-03-cn-tricks · Every trick in one place

- Scope: GATE 2027
- Goal: Find the fast way, and know when it fails.
- Needs first: all chapters
- PYQs: 0

## Chapter 15: The physical layer

### cn-15-01-signals-and-bandwidth · Signals, bandwidth and what a wire does to them

- Scope: GATE support
- Goal: Say what bandwidth, bit rate and baud mean, and how a signal is spoiled on its way.
- Needs first: layer-jobs
- `pyq_topics`: cn/datalink
- Traps: Bandwidth in hertz is not bandwidth in bits per second; 3 dB is a factor of two, not three.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Period, frequency and phase | A turning wheel draws a sine wave; speed, size and starting point are three knobs | — |
| A square wave is made of sine waves | Sines are added one by one until bits appear; a narrow wire takes the fast ones away and the corners go round | — |
| Bandwidth, bit rate and baud | The same symbols with 2, 4 and 16 levels: the baud stays, the bit rate grows | — |
| Loss, distortion and noise | The bits of one frame weaken, smear and get noisy along the wire until the receiver reads one wrongly; decibels add up where factors multiply | — |

### cn-15-02-channel-capacity · How fast can a channel be? Nyquist and Shannon

- Scope: GATE support
- Goal: Compute both limits, and take the right one.
- Needs first: signals-and-bandwidth
- `pyq_topics`: cn/datalink
- Traps: Turn decibels into a ratio first; the smaller of the two limits holds.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| No noise: Nyquist | Two samples for each turn are enough to rebuild the wave and one is not; from there 2B symbols a second and log2 M bits in each | — |
| Noise: Shannon | Levels move closer until the noise band covers two of them; the number of levels that can be told apart gives the formula | — |
| Both at once: how many levels are worth it? | Two curves over the number of levels; the reader pulls the point to where they cross | — |

### cn-15-03-modulation · Bits on a carrier wave

- Scope: GATE support
- Goal: Read a constellation, and turn baud into bits per second.
- Needs first: signals-and-bandwidth
- `pyq_topics`: cn/datalink
- Traps: The rate grows with the logarithm of the points, not with their number.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Amplitude, frequency or phase? | The reader's bits change one property of a wave after another: ASK, FSK, PSK | — |
| QAM and the constellation | Phase and amplitude become a point; 4, 16 and 64 points, and noise that throws a point into its neighbour's field | — |
| From sound to bits: PCM | A voice is sampled 8,000 times a second, rounded and written in 8 bits: 64 kbps, piece by piece | — |

### cn-15-04-multiplexing · Many signals on one line

- Scope: GATE support
- Goal: Compute the rate or the bandwidth of a shared line.
- Needs first: signals-and-bandwidth
- `pyq_topics`: cn/datalink
- Traps: Guard bands and framing bits belong to the answer; empty slots of synchronous TDM travel too.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| By frequency and by colour: FDM and WDM | Three voices are moved to their own bands with guards between them, cross together and are moved back | — |
| By time: synchronous TDM | Slots turn like a revolver door; one source is silent and its slot leaves empty | — |
| A frame with its framing bits: T1 | 24 voices of 8 bits and one bit more, 8,000 times a second: 1.544 Mbps is put together in front of the reader | — |

### cn-15-05-transmission-media · Wires, light and radio

- Scope: GATE support
- Goal: Choose a medium for a distance and a rate, and name the devices that only see signals.
- Needs first: signals-and-bandwidth
- `pyq_topics`: cn/datalink
- Traps: Light in glass is slower than in air; a repeater repairs bits, an amplifier also amplifies the noise.
- PYQs: 0

| Category | The animation | PYQs |
|---|---|---|
| Twisted pair, coaxial cable, fibre | The same disturbance meets a straight pair and a twisted one; light bounces inside the glass while it is flat enough | — |
| Through the air | Radio, microwave and satellite: how far, how fast, and 250 ms up and down | — |
| Repeater or amplifier? | A tired signal passes both; one makes new bits, one makes it all louder | — |
