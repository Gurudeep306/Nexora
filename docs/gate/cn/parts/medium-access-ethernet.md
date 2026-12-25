# Computer Networks: medium access and Ethernet

The writing plan for one part of the course: what each lesson says, how each formula is derived, what each animation
shows, and which past questions sit where. The course base decides folders, lesson numbers, the network world and the
shared figure pieces. This page uses plain slugs until then.

- Quality bar: [`docs/gate/toc/BENCHMARK.md`](../../toc/BENCHMARK.md), with lesson order and wording from there.
- Every key and formula here is worked out by `content/gate-notes/_checks/cn/mac_ethernet.py`.
- Syllabus line: "Data link layer: framing, error detection, Medium Access Control, Ethernet bridging".

## What a student can do at the end

1. Say why a shared channel needs a rule, and what each rule wastes.
2. Write the success probability of any slotted channel from the words of the question.
3. Draw a collision on a space-time picture and read the minimum frame size from it.
4. Work out a backoff race, a token cycle and a spanning tree by hand.
5. Follow one frame through hubs, switches and a loop, and say which machines see it.

## The big scene: one cable grows into a campus network

One continuous animation tells the whole part. The student can play it, pause it, step through it, or open one act.
Each lesson opens on its own act, so the picture in the lesson is always a place in the same world. Zooming in on any
wire shows the space-time view of that wire at that moment.

| Act | What happens on screen | What the student now needs | Lesson |
|---|---|---|---|
| 1. One wire, many voices | Four hosts share a cable. Two send together, the signals meet, and both frames are lost | A rule for who speaks | `sharing-a-channel` |
| 2. Divide it | The channel splits into time slots, then into frequency bands. Slots of silent hosts pass empty | A rule that does not reserve | `sharing-a-channel` |
| 3. Just send | Hosts send at will. Each frame drags a danger zone two frames long. Slots cut it to one | Fewer collisions | `aloha` |
| 4. Listen first | A host waits for silence. The signal of another host is still on its way, so they collide anyway | A way to notice | `csma` |
| 5. Listen while sending | The collision travels back to the sender. A short frame is already finished: its sender never knows | A minimum frame, and a retry rule | `csma-cd` |
| 6. Try again, further apart | Dice pick slots from a window that doubles. The loser's window keeps growing | How good is all this? | `backoff-and-efficiency` |
| 7. Cut the cable | Two laptops cannot hear each other and collide at the access point. RTS and CTS reserve the air | Can we have no collisions at all? | `wireless-csma-ca` |
| 8. Take turns | A token goes round a ring. A lost token stops everybody until the monitor makes a new one | What is inside a frame? | `polling-and-token-ring` |
| 9. Open the frame | The frame unfolds field by field. Short data is padded to the size act 5 demanded | Where is it delivered? | `ethernet-frame` |
| 10. From hub to switch | The hub repeats to all. A switch replaces it, starts with an empty table and learns from each source address | A spare link, in case one breaks | `hubs-and-switches` |
| 11. The loop | A second link is added. One broadcast circles and multiplies until the network drowns | One path between any two | `spanning-tree` |
| 12. The tree | Bridges compare numbers, elect a root and block one port. A cable is cut, and the blocked port opens | The next network: IP | `spanning-tree` |

**One frame ties it together.** The same frame, from host A to host B, is sent in acts 1, 3, 5, 9, 10 and 12. The final
replay shows its journey once without stops: listen, send, no collision, switch looks up the address, tree carries it.

**Rules for the scene**

- One new thing for each step, with the reason in its text (at most 260 characters).
- Time and distance are true to scale inside an act. A clock and a ruler are always visible.
- The student can change cable length, bandwidth, frame size and number of hosts. The scene is computed again.
- Every act also works alone, at rest and with reduced motion, and on a phone (238 px in a folded example).
- 3 to 9 steps an act. The library allows 40 steps for a figure, so the scene is a chain of acts, not one figure.

## Shared pieces this part needs

These are requests to the course base. Several parts probably need the first two.

| Piece | What it must do | Already in the library |
|---|---|---|
| Space-time picture | Distance across, time down. A sent frame is a slanted band whose height is Tt and whose slope is Tp. Bands may overlap (collision) and turn back | No. `m.wire` draws messages in rows, with no true time |
| Network map with moving frames | Hosts, hub, switch with numbered ports, access point, bridge, cable. A frame moves along a link, copies itself, is dropped | Partly: `m.system` has parts, links and `traffic` |
| Lanes over time | Slots, frames, backoff counters, SIFS and DIFS | Yes: `m.timeline` |
| Table beside a map | A switch table gaining rows in the same step as the frame passes | Yes: `m.table` |
| Ring | Stations on a circle, a token and a frame longer than the ring | No |
| Formula that builds itself | Each term is lifted from the picture it was measured on | To be decided by the base |
| Curve with a point the reader drags | S against G, efficiency against a | Partly: `axis` |

## The lessons

Notation used everywhere: `B` bandwidth, `L` frame size, `d` length, `v` signal speed, `Tt = L/B`, `Tp = d/v`,
`a = Tp/Tt`. Efficiency means the share of time in which useful frames are being sent.

### `sharing-a-channel` · Divide the channel or compete for it

On a shared cable everyone hears everything. If two hosts send together, the voltages add up and nobody can read either
frame. There are three answers: **divide** the channel, **compete** for it, or **take turns**.

| Category | Idea in the lesson | Figure |
|---|---|---|
| Fixed slots (TDM) | A slot must hold the burst **and** the time for its last bit to leave the cable. Only then may the next host start | Hosts and slots; the tail of each burst is the wasted part. Set N, d, B |
| Frequency bands (FDM) | Each host gets `B/N` all the time. A lone host still gets only `B/N`, so its frame takes N times longer | The same 4 frames sent through slots and through bands |
| Statistical multiplexing | Nobody owns a slot. Plan for the peak without a buffer, for the average with one | On-off sources fill a pipe; the buffer rises and drains |
| Codes (CDMA) | Each sender multiplies its bit by its own chip pattern. Patterns are orthogonal, so multiplying again removes everyone else | Three chip rows add up in the air; one receiver recovers its bit |

**Derivation, TDM rate.** Slot = `L/B + Tp`. A cycle has N slots. Each host sends L bits in a cycle:
`rate = L / (N · (L/B + Tp))`, and the channel's efficiency is `1/(1 + a)`, whatever N is.

**Worked example.** 8 stations, 10 Mbps, 1 km at 2 × 10⁸ m/s, 200 bits in a slot. Slot = 20 + 5 = 25 µs, cycle = 200 µs.
Each station gets **1 Mbps**; the channel is 80% used.

**Trap.** Duty cycle "on to off is 1:2" means on for 1/3 of the time, not 1/2.

### `aloha` · Send at will, and count what survives

| Category | Idea in the lesson | Figure |
|---|---|---|
| Exactly one sender in a slot | One sends **and all others stay silent**. Add this up over who the one is | All 2ⁿ patterns as tiles; the winning ones light up |
| The best p | More sending means more collisions. The top is at `p = 1/n` | Reader drags p; the hill for n = 2, 5, 20 |
| Pure ALOHA | A frame is safe if nobody else starts within one frame time before or after its start | The danger zone of width 2T slides under other frames |
| Slotted ALOHA | Frames start on ticks, so two frames overlap fully or not at all. The danger zone halves | The same traffic, snapped to slots |
| How many tries does it take? | With success probability q, a frame needs `1/q` tries on average | A row of tries, repeated many times; the mean settles |

**Derivation, a slot with n hosts.** One given host succeeds with `p(1−p)ⁿ⁻¹`. The n cases exclude each other, so
`P = n p (1−p)ⁿ⁻¹`. The derivative is zero at `p = 1/n`, which gives `(1 − 1/n)ⁿ⁻¹`: 0.5 for two hosts, falling to `1/e`.
Unequal probabilities have no shortcut: add the n products one by one.

**Derivation, throughput.** Let G be the number of frames started for each frame time, new and repeated. For Poisson
traffic, the chance of no start in a window of w frame times is `e^(−wG)`.

- Pure: w = 2, so `S = G e^(−2G)`, highest at G = 1/2: `1/(2e)` = **18.4%**.
- Slotted: w = 1, so `S = G e^(−G)`, highest at G = 1: `1/e` = **36.8%**.

**Worked example.** Pure ALOHA, 1 Mbps, 2000-bit frames, 250 starts a second in all. T = 2 ms, so G = 0.5 and
S = 0.184. That is 0.184 / 2 ms = **92 frames a second**.

**Traps.** S counts frames for each **frame time**; divide by T for frames a second. G includes the repeats. A host's
own throughput `p(1−p)ⁿ⁻¹` is not the channel's `n p (1−p)ⁿ⁻¹`.

### `csma` · Listen before you talk

| Category | Idea in the lesson | Figure |
|---|---|---|
| Why listening is not enough | Silence here only means that no signal has **arrived** here. For Tp after a start, the far end still hears silence | Space-time: a start, its front line, and the region that does not know yet |
| When is the channel free? | 1-persistent: send the moment it falls silent. Non-persistent: go away for a random time. p-persistent: send with probability p in each slot | Three hosts wait behind one frame under each rule |
| Read an unusual protocol | Draw the front line and ask what the other host has heard by the end of its sensing time | The reader moves the second host until it just escapes |

**Rule.** The vulnerable time of CSMA is Tp. ALOHA's was 2T or T. So listening pays when `a` is small, and does
nothing useful over a satellite.

**Worked example.** 600 m at 2 × 10⁸ m/s: a second host can still start by mistake for **3 µs** after the first.

**Trap.** 1-persistent does not avoid collisions: two hosts waiting behind the same frame collide for certain.

### `csma-cd` · Listen while you talk

| Category | Idea in the lesson | Figure |
|---|---|---|
| Minimum frame size | The sender must still be sending when the news of the latest collision arrives | The main space-time figure (below) |
| Solve for the other unknown | `L = 2·B·d/v`: four quantities, any one can be asked | Sliders for all four; one is locked and answers |
| With repeaters and a jam | Each repeater adds its delay in **both** directions. Add jam bits only if the question's options need it | The signal pauses inside each repeater |
| What a station does | Sense, send and listen, stop, jam, back off | The decisions light up as a frame runs into trouble |

**Derivation, in five steps of the figure.**

1. A starts at 0. Its first bit is on the way to B, Tp away.
2. B starts just **before** Tp. It has heard nothing, so it is allowed to.
3. The signals meet next to B. B notices almost at once.
4. A does not know yet. B's signal needs another Tp to come back.
5. The news reaches A just before `2Tp`. If A has stopped by then, it believes the frame arrived.

So `Tt ≥ 2Tp`, that is `L ≥ 2·Tp·B`. The figure then lets the reader start B earlier: the news always arrives sooner, so
this was the worst case. Finally a shorter frame is sent, and A walks away from a frame that was destroyed.

**From here to 64 bytes.** 10 Mbps Ethernet allows 51.2 µs for the round trip with repeaters. That is 512 bits: 64 bytes.
Ten times the speed needs a tenth of the length, or a longer frame. Gigabit Ethernet on a hub stretches the slot to
4096 bits.

**Worked example.** 100 Mbps, 800 m at 2 × 10⁸ m/s, two repeaters of 1 µs each. Tp = 4 + 2 = 6 µs, so
L = 2 × 6 × 100 = 1200 bits = **150 bytes**.

**Traps.** Bits against bytes. One way against round trip: "round trip delay" is already 2Tp. The jam does not pad short
frames; it makes sure that all stations notice.

### `backoff-and-efficiency` · Try again, and what it costs

| Category | Idea in the lesson | Figure |
|---|---|---|
| Who wins the backoff race? | After the k-th collision of **this frame**, choose from `0 … 2ᵏ − 1`. The winner starts again at k = 1 | Two dice as a grid of pairs: A first, tie, B first |
| Capture | The loser's window doubles while the winner's stays small | Rounds 1 to 5; the loser's share shrinks |
| Efficiency | Collisions cost slots of 2Tp, and e of them on average | A cycle bar: contention, frame, last bit's trip |

**Derivation, the race.** Count pairs in the grid. After the first collision: A 1/4, tie 1/2, B 1/4. A sends, then both
collide again: A chooses from 2 slots, B from 4. A is first in 3 + 2 = 5 of 8 pairs: **5/8**, tie 1/4, B 1/8.
In general the winner of the last race wins again with probability `1 − 3/2ᵏ⁺¹`, where k is the loser's count.
The exponent stops at 10 (1024 slots), and the frame is given up after 16 attempts.

**Derivation, efficiency.** With many hosts at their best p, a slot has exactly one sender with probability 1/e. So a
winner appears after e slots on average, each 2Tp long. Then the frame needs Tt and its last bit Tp:

`efficiency = Tt / (2e·Tp + Tt + Tp) = 1 / (1 + 6.44a)`

| Formula in books | What it counts |
|---|---|
| `1/(1 + 6.44a)` | e contention slots, the frame, and one Tp |
| `1/(1 + 5.44a)` | the same without the last Tp |
| `1/(1 + 3.44a)` | only the e − 1 slots that fail |
| `1/(1 + 5a)` | a rounded form fitted to many stations |

Say this once in the lesson, with the cycle bar. In an exam use what the question states, and `1/(1 + 6.44a)` only when it
states nothing.

**Worked example.** B's frame has collided three times, A's new frame once. A chooses from 2 slots, B from 8: A first
**13/16**, tie 1/8, B 1/16.

**Trap.** Collisions are counted for a frame, not for a station and not for the pair.

### `wireless-csma-ca` · When you cannot hear the collision

| Category | Idea in the lesson | Figure |
|---|---|---|
| Hidden and exposed stations | A collision happens at the **receiver**. Hidden: silence at the sender, noise at the receiver. Exposed: noise at the sender, quiet at the receiver | Overlapping radio circles; the reader moves a laptop |
| The 802.11 cycle | Wait DIFS, count down a random number, freeze while the air is busy, send, and get an ACK after SIFS | Lanes for three stations, with counters that freeze |
| RTS and CTS | A short question and a short answer. Everyone who hears either stays silent for the time written in it (NAV) | The CTS reaches the station that could not hear the RTS |

**Why no collision detection?** A radio's own signal drowns anything it could hear, and the collision may be somewhere
else. So 802.11 **avoids** collisions and asks for an **acknowledgement** of each unicast frame.
SIFS is shorter than DIFS, so an ACK always gets in before a new frame.

**Traps.** RTS/CTS does not detect collisions. Two RTS frames can still collide, but they are short. Broadcast frames get no
ACK.

### `polling-and-token-ring` · Taking turns

| Category | Idea in the lesson | Figure |
|---|---|---|
| Polling | Useful time over useful time plus the question "do you have something?" | A master asks round the circle; the gaps are the cost |
| Ring latency and bit delay | A bit has a **length**: `v/B` metres. Each station adds a delay of b bits | Bits drawn on the cable; more speed makes them shorter |
| Efficiency of a token ring | When is the token let go? That decides the formula | One cycle, unrolled into a bar, under the three rules |
| When is the token lost? | Every station may use its full holding time, then add one trip round the ring | The monitor's clock against the slowest possible round |

**Derivation.** N stations send one frame each. The token needs Tp for the whole ring, so Tp/N between neighbours.

| The token is released | Time of one round | Efficiency |
|---|---|---|
| Early: after the last bit is sent | `N·Tt + Tp` | `1/(1 + a/N)` |
| Delayed: after the whole frame is back | `N(Tt + Tp) + Tp` | `1/(1 + a(N+1)/N)` |
| One token: last bit sent **and** first bit back | `N·max(Tt, Tp) + Tp` | `1/(1 + a/N)` for a ≤ 1, `1/(a(1 + 1/N))` for a > 1 |

**Worked example.** 4 Mbps, 1 km at 2 × 10⁸ m/s, 20 stations with 1 bit of delay each. Latency = 5 µs + 20/4 µs = **10 µs**,
which is **40 bits**. A 24-bit token fits on the ring.

**Trap.** If one station alone sends, the token still travels all the way round before the next frame.

### `ethernet-frame` · What travels on the wire

| Category | Idea in the lesson | Figure |
|---|---|---|
| The fields | Preamble 7 + SFD 1 · destination 6 · source 6 · type 2 · data 46 to 1500 · CRC 4 | The frame unfolds; each field says who reads it |
| Padding and sizes | 64 bytes at least, so data is filled up to 46. The IP length field tells the receiver what is padding | Reader types a data size; the padding grows and shrinks |
| MAC addresses | 48 bits, 24 of them for the maker. All ones is broadcast; a lowest bit of 1 in the first byte means a group | An address splits into its parts |
| How many frames a second? | Preamble (8) and gap (12) also take time: 20 bytes a frame | A wire full of frames and gaps |

**Rule.** Minimum and maximum frame: 64 and 1518 bytes, **without** preamble and gap. On the wire: 84 and 1538.

**Worked example.** A 28-byte ARP message gets 18 bytes of padding: a **64-byte** frame, 84 bytes of time. At 100 Mbps that is
6.72 µs, so at most 148,809 frames a second.

**Traps.** Ethernet has a CRC in the trailer, IPv4 a checksum of its header only. An address is unique in the whole world but
says nothing about **where** the machine is.

### `hubs-and-switches` · Who sees the frame?

| Category | Idea in the lesson | Figure |
|---|---|---|
| Collision domains and broadcast domains | A hub or repeater separates nothing. Each switch or bridge **port** is a collision domain. Each router **port** is a broadcast domain | Two colourings of the same network; the reader swaps the devices |
| A switch learns | Learn from the **source**. Forward by the **destination**: known port, flood if unknown, drop if it came from there | Five frames; the table fills in the same step |
| Counting switches | A tree of n switches loses 2(n − 1) ports to its links | Switches snap together; free ports are counted |
| Bridge or router? | Layer 2 with MAC addresses and a learned table, or layer 3 with IP addresses and routes | One packet crosses both; what each changes |

**Derivation, switches.** n switches with p ports have `np` ports. Joining them needs at least `n − 1` cables, each with two ends:
`np − 2(n − 1)` are free. For 15 machines and p = 8: 2 switches leave 14, 3 leave 20. So **3**.

**Traps.** A switch does not reduce the broadcast domain. It never changes the frame's addresses. On a full-duplex switch
port there are no collisions, so CSMA/CD is off.

### `spanning-tree` · A spare link without a loop

| Category | Idea in the lesson | Figure |
|---|---|---|
| Why a loop is a disaster | Frames have no hop limit. A broadcast circles for ever and multiplies, and tables point back and forth | One frame, two switches, two cables: the copies are counted |
| Build the tree by hand | Four questions, in order (below) | Bridges exchange messages; losing ports turn dashed |
| Tables after the tree | Remove blocked ports, then ask through which port each host is reached | The 2006 network, then the reader's own |
| A link breaks | A blocked port hears no more messages, and opens | A cable is cut; the tree grows again |

**The four questions.**

1. **Root bridge:** which bridge has the smallest number?
2. **Root port:** on each other bridge, which port is nearest to the root? Tie: the neighbour with the smaller number, then the smaller port.
3. **Designated port:** on each LAN, which bridge is nearest to the root? Tie: the smaller number.
4. **The rest is blocked.**

**Why it works.** Each bridge except the root keeps exactly one way up, and each LAN has exactly one bridge that serves it. So
there is one path between any two LANs.

**Traps.** The tree is not made of shortest paths between LANs, only of shortest paths **to the root**. A question may state its
own tie-break; GATE 2006 does. A blocked port still listens to the bridges' messages.

## Past questions, by category

35 questions belong here. The other parts keep ARP, IP and TTL questions that only mention Ethernet.

| Lesson | Category | PYQs |
|---|---|---|
| `sharing-a-channel` | Fixed slots | `it-2005-cs-75` |
| `sharing-a-channel` | Statistical multiplexing | `it-2006-cs-67` `it-2007-cs-62` |
| `aloha` | Exactly one sender in a slot | `cse-2007-cs-65` `cse-2015-1-cs-29` `it-2004-it-85` |
| `aloha` | Pure ALOHA | `cse-2021-2-cs-54` |
| `csma` | Read an unusual protocol | `cse-2018-cs-55` |
| `csma-cd` | Minimum frame size | `cse-2003-cs-83` `cse-2016-2-cs-53` `cse-2024-2-cs-45` `it-2005-cs-71` `it-2008-it-65` |
| `csma-cd` | Solve for the other unknown | `cse-2013-cs-36` `cse-2015-3-cs-6` |
| `csma-cd` | With repeaters and a jam | `cse-2005-cs-74` |
| `csma-cd` | What a station does | `cse-2016-2-cs-24` `it-2005-cs-27` |
| `backoff-and-efficiency` | Who wins the backoff race? | `cse-2004-cs-54` |
| `wireless-csma-ca` | The 802.11 cycle | `cse-2016-2-cs-54` |
| `polling-and-token-ring` | Polling | `it-2007-cs-64` |
| `polling-and-token-ring` | Ring latency and bit delay | `cse-2007-cs-66` |
| `polling-and-token-ring` | Efficiency of a token ring | `it-2004-it-82` `it-2007-cs-74` `it-2007-cs-75` |
| `polling-and-token-ring` | When is the token lost? | `cse-2014-1-cs-26` |
| `ethernet-frame` | The fields | `it-2006-cs-19` |
| `ethernet-frame` | MAC addresses | `it-2004-it-27` |
| `ethernet-frame` | How many frames a second? | `it-2006-cs-66` |
| `hubs-and-switches` | Collision domains and broadcast domains | `it-2005-cs-28` |
| `hubs-and-switches` | Counting switches | `cse-2019-cs-49` |
| `hubs-and-switches` | Bridge or router? | `cse-2004-cs-16` |
| `spanning-tree` | Why a loop is a disaster | `cse-2005-cs-26` |
| `spanning-tree` | Build the tree by hand | `cse-2006-cs-82` |
| `spanning-tree` | Tables after the tree | `cse-2006-cs-83` |

## Questions to handle with care

| Question | What to know |
|---|---|
| `it-2007-cs-74` | **The stored key C (0.857) is probably wrong.** It assumes early release. The one-token rule gives 0.545 (A) here and 0.962, the accepted key, for its twin `it-2007-cs-75`; the two rules only differ when a > 1, and this pair has one case on each side. No official key is in the bank, so it needs the owner's decision before an erratum |
| `cse-2005-cs-74` | 464 bits by the rule; the key 512 adds the 48 jam bits. Say so beside the question |
| `it-2004-it-82` | 5 Mbps needs the token to travel round once more after the frame is removed |
| `it-2004-it-85` | "p = 0.2m" is a misprint for 0.2 |
| `cse-2003-cs-83` | The answer is 25 bytes, which is "None of the above" |
| `cse-2006-cs-82` | The figure's description in the bank puts port 1 of B5 on the middle-left LAN. In the print it goes to the middle-right LAN. The answer is the same |

## Left to other parts

- Manchester and differential Manchester (`cse-2007-cs-19`, `it-2007-cs-61`): framing and line coding. `ethernet-frame` links to it.
- How a CRC is computed: error control. ARP (`cse-2021-1-cs-8` and others): IP support protocols.
- `cse-2018-cs-13` (field lengths): layers. Token bucket (`cse-2016-1-cs-54`): transport.
- VLAN tags are not in the syllabus: one folded example in `ethernet-frame` (4 more bytes, 1522).

## Sources

Facts only; the words, examples and figures are ours.

- Tanenbaum and Wetherall, *Computer Networks*; Kurose and Ross, *Computer Networking*; Peterson and Davie, *Computer Networks: A Systems Approach*: to be checked by section while writing.
- [Michigan EECS 489, CSMA/CD](https://web.eecs.umich.edu/~sugih/courses/eecs489/lectures/22-CSMACD.pdf): 51.2 µs, 64 bytes, exponent limit 10, 16 attempts, `1/(1 + 5a)`.
- [Ethernet parameters](https://www.oreilly.com/library/view/local-area-high/1578701139/1578701139_ch04lev1sec3.html): slot of 512 bits, 4096 at 1 Gbps, 1518 bytes, jam of 4 bytes.
- [CMU wireless networks, 802.11](https://www.cs.cmu.edu/~prs/wirelessS18/handouts/L8-LAN.pdf): DIFS, SIFS, frozen counters, NAV, hidden and exposed terminals.
- [Spanning Tree Protocol](https://en.wikibooks.org/wiki/Local_Area_Network_design/Spanning_Tree_Protocol): tie-breaks, port states, timers.
- [Token ring efficiency](https://www.geeksforgeeks.org/?p=192462): early and delayed release.
