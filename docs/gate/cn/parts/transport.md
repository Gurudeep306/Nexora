# Computer Networks: the transport layer part

The plan for ports, UDP, TCP, congestion control and traffic shaping: lessons, kinds of question, derivations and
figures. **T1 to T10 are working names.** Chapter numbers, slugs, figure kinds and shared pieces come from the course
base; when they are settled, only the headings here change.

- Quality bar: `docs/gate/toc/BENCHMARK.md` and what `docs/gate/cd/BENCHMARK.md` adds.
- Every numeric key, every path through the states and every derivation below is worked out in
  `content/gate-notes/_checks/cn/transport_pyqs.py` (tools in `_lib_transport.py`). It also fails unless each of the
  40 past questions stands in exactly one table row here.
- The bank files `cse-2015-2-cs-20` under application; it is a socket question and is covered here.
- Facts: RFC 9293 (TCP), 5681 (congestion control), 6298 (timer), 7323 (window scaling), 768 (UDP); Kurose and Ross,
  chapter 4; Peterson and Davie, chapters 6 and 6. All text, examples and numbers are our own.

## The story

One file goes from a laptop to a server, and every lesson removes one thing that can go wrong with it:

| | Lesson | What would go wrong without it | PYQs |
|---|---|---|---|
| T1 | Ports and UDP | The packet reaches the machine, but which program gets it? | 5 |
| T2 | Sockets | The program has no way to ask for any of this | 5 |
| T3 | The TCP segment | Nobody can say which bytes arrived | 3 |
| T4 | Opening and closing a connection | An old packet looks like a new one; one side leaves too early | 7 |
| T5 | Loss, ACKs and the timer | A lost segment is never sent again, or too early | 2 |
| T6 | Flow control and window scaling | A fast sender drowns a slow reader | 2 |
| T7 | Sequence numbers that come round | A byte number is used twice at the same time | 4 |
| T8 | Congestion control, round by round | Every sender is polite to its receiver and the network still collapses | 7 |
| T9 | Fast recovery, the sawtooth and fairness | One lost segment costs as much as a dead network | 3 |
| T10 | Leaky and token buckets | One host's burst becomes everybody's queue | 2 |

## Conventions, said once and then kept

| Point | We use | Why it matters |
|---|---|---|
| Round | One RTT: send a whole window, receive its ACKs. Round 1 uses the initial window | "During round n" and "after n RTTs" differ by one growth step |
| Initial window | 1 MSS unless the question says otherwise. Modern hosts start with up to 10 | GATE 2012 says 2 MSS |
| After a timeout | ssthresh = half the window (at least 2 MSS), window = 1 MSS | RFC 5681 halves the data in flight; in exam questions that equals the window |
| Growth meets ssthresh | Stop at ssthresh exactly, then +1 MSS a round | From 4 with ssthresh 6 the next is 6, not 8 |
| Three duplicate ACKs, Reno | ssthresh = half, window = ssthresh. The "+3" is shown once and named as bookkeeping | Tables in books differ only because of the +3 |
| Three duplicate ACKs, Tahoe | Window = 1 MSS | The question must name the version |
| ACK number | The next byte wanted | Not the last byte received |
| K and M | Windows and buffers 2^10, link speeds 10^3 | GATE 2015 set 2: 65535 bytes at 1048560 bits a second is exactly 500 ms |

## The big animation: one download, from the first SYN to the last ACK

The owner asked for large, detailed animations. This part has one main one; the figures in T1 to T10 are close-ups of its
moments. The end-to-end journey can play it as its transport scene.

**What runs.** A laptop fetches a 40 000-byte file from a server: MSS 1000, 50 ms each way, 5 ms to send a segment, a receive
buffer of 12 000 bytes, first numbers 1000 and 5000, ssthresh 8 MSS, a timer of 300 ms. Segment 10 and the last segment, 40, are
lost once. From 720 to 1300 ms the laptop's program does not read. `transfer(segments=40, lose={9, 39}, nap=(720, 1300))` in
`_lib_transport.py` works out every segment, number and window; the drawing takes them from there and nothing is typed.

| Scene | Time | What the student watches | Exact numbers | Close-up |
|---|---|---|---|---|
| 1 Find the program | before 0 | The request gets ports; the server's kernel picks the right socket | client port to 80 | T1, T2 |
| 2 Shake hands | 0 to 100 ms | Three segments, two states changing | SYN 1000; SYN+ACK 5000, 1001; ACK 5001 with the request | T4 |
| 3 Slow start | 150 to 500 | Each ACK frees two segments | rounds of 1, 2, 4, 8 | T8 |
| 4 A segment dies | 475 | Number 10 drops out; the others go on and are kept behind the hole | bytes 14001 to 15000 missing | T3 |
| 5 The same ACK again | 525 to 595 | ACK 14001 for the first time, then three duplicates | sent again at 595, 120 ms after the loss | T5 |
| 6 Fast recovery | 595 to 700 | ssthresh at half of the 8 in flight; one ACK jumps over the whole hole | ACK 14001, then 22001; window 4 | T9 |
| 7 Congestion avoidance | 700 to 910 | The window creeps up, a slice for each ACK | 4, 4.25, 4.49, … | T8 |
| 8 The reader sleeps | 720 to 1300 | The tank fills, rwnd shrinks to 0, the sender must stop | 12000 down to 0 at 965 | T6 |
| 9 The probe | 1315 to 1365 | One small question, one answer, and it flows again | rwnd 0, then 12000 | T6 |
| 10 The last one dies | 1535 to 1935 | No segment follows, so no duplicates: only the timer helps | 400 ms lost, against 120 ms in scene 5; window 1 | T5, T9 |
| 11 Say goodbye | 2040 to 2140 | FIN, ACK and FIN, ACK; the server, which closes first, waits 2 MSL | FIN 45001, ACK 45002 | T4 |

**The picture.** Four parts that always show the same moment: the wire in the middle, with time running down; each host's state and
buffer beside it; the window graph under it; the byte ruler with the sender's edges. One part leads in each scene, the others are quiet.
On a phone the leading part fills the width and the rest is a line of numbers.

**The controls.** Play, pause, one event forward or back, jump to a scene. Every stop has a title and one reason. "What if" lets the
student lose another segment, move or remove the nap, or change the buffer and ssthresh; the same program runs again. A link in each scene
opens its lesson, and each lesson opens the animation at its scene.

**Said plainly in the animation:** real hosts wait at least about a second before the timer fires, start with a bigger window and often
send one ACK for two segments. The small numbers are chosen so that every step can be followed. The three added to the window
during fast recovery are shown here because the segments really leave that way; exam tables leave them out.

## T1. Ports and UDP

Goal: say which socket receives a segment, read the UDP header, compute its checksum, choose TCP or UDP.

| Kind of question | The animation | PYQs |
|---|---|---|
| What does the transport layer add? | A packet with only IP addresses arrives at a host with four programs and stops, undecided. The port appears, and it goes to one of them. The reader changes the port | `cse-2003-cs-28` |
| Which socket gets it? | Three clients, two with the same source port, reach a web server. UDP looks at destination address and port and puts all in one queue; TCP looks at all four values and splits them. Same packets, both rules side by side | none |
| Header and checksum | The 8 bytes are cut into four fields. The 16-bit words are added one at a time, each carry walks round to the right end, the sum is flipped. The reader flips any bit, or swaps two words, and sees which damage is noticed | none |
| TCP or UDP? | Each application states what it cannot live without (order, no loss, low delay, many receivers); the services light up and one protocol remains | `cse-2012-cs-22` `cse-2013-cs-12` `it-2004-it-23` `cse-2015-3-cs-22` |

- **Made visible, the checksum:** the sum plus its complement is all ones, so the receiver adds everything and wants
  `FFFF`. Swapping two words does not change a sum: that error passes. An odd last byte is padded with zero.
- **Numbers:** header 8 bytes; largest payload in IPv4 65535 − 20 − 8 = **65507**.
- **Traps:** UDP does detect errors, it does not repair them. The UDP length counts the header. Checksum 0 in IPv4 means
  "not used". TCP promises no minimum speed and no message boundaries.
- **Trick:** "real time" points to UDP, "every byte" to TCP. *Fails when* streaming is stored video over HTTP: that is TCP.

## T2. Sockets

Goal: order the calls, say which call sends what, and what blocks.

| Kind of question | The animation | PYQs |
|---|---|---|
| The order of the calls | Two programs with their current line lit, and the wire between them. Each call lights what the kernel does. The reader may drag `listen` before `bind` and sees what the kernel does | `cse-2015-2-cs-20` |
| Which call sends the SYN, which makes it passive? | The same picture; only `connect` puts a segment on the wire, and `listen` changes a box from active to passive without sending | `cse-2008-cs-17` `cse-2014-2-cs-24` |
| `connect` before `accept` | The kernel's queue of finished connections. The handshake completes while the server program sleeps; `accept` only takes one out | `cse-2008-cs-59` |
| Connected UDP | `connect` on a UDP socket writes a peer into the socket; nothing travels. A second call overwrites it | `cse-2017-2-cs-18` |

- **Trick:** ask "who does this, the program or the kernel?" The kernel shakes hands; the program collects.
  *Fails when* the queue is full: then `connect` may wait.
- **Traps:** `accept` returns a **new** socket, the old one keeps listening; both have the same local port. `close` on
  one side does not stop the other side sending.

## T3. The TCP segment

Goal: read any header, give the next sequence and ACK number, say how much data fits.

| Kind of question | The animation | PYQs |
|---|---|---|
| What can the application hand over? | A long byte stream is poured in by writes of 700, 2000 and 300 bytes and comes out in MSS pieces; the reader's write sizes leave no trace in the segments | `cse-2008-cs-14` |
| Numbers count bytes | A ruler of byte numbers. Each segment covers a stretch of it; its first number becomes SEQ, the next free number becomes ACK. The reader sets the ISN and sizes | `it-2004-it-28` |
| What does the ACK say after a hole? | The receiver's ruler with a hole. Later segments are kept, but the ACK stays at the left edge of the hole; the missing segment lands and the ACK jumps over all of it | `it-2007-cs-14` |
| Reading a header | 20 bytes in hex; one field at a time lights in the dump and in the picture, with its value | none |

- **Rules:** data in a segment = next SEQ − this SEQ. SYN and FIN each use one number, a bare ACK uses none.
- **Header:** 20 to 60 bytes, because the 4-bit length counts words of 4 bytes: 15 × 4 = 60.
- **MSS:** 1500 − 20 − 20 = 1460 on Ethernet. It counts data only. If the other side sent no MSS: 536.
- **Traps:** ACK n means "up to n − 1 arrived". Segments kept behind a hole do not shrink the advertised window: it counts from the ACK number. One segment can carry data and an ACK together.

## T4. Opening and closing a connection

Goal: write the numbers and flags of every segment of a connection, and name both sides' states at any moment.

| Kind of question | The animation | PYQs |
|---|---|---|
| The three segments | Client, server and the wire, with both state names changing beside them. SEQ and ACK are computed from the reader's two ISNs | `cse-2021-2-cs-7` `cse-2024-1-cs-19` `cse-2025-1-cs-12` |
| Lose one of the three | Same picture; the reader cuts segment 1, 2 or 3. Lost third: the client is already ESTABLISHED and its first data segment, which carries the ACK, finishes the server's side | `it-2008-it-69` |
| Which state is it in? | The state diagram beside the wire. The arrow taken lights at the moment the segment moves. Three closes to choose from: normal, both at once, FIN and ACK together | `cse-2017-1-cs-14` `cse-2026-1-cs-8` |
| Crash, reset, half-open | The server loses its memory and comes back. The waiting client hears nothing; the sending client gets RST | `cse-2021-1-cs-44` |

- **Why three, by breaking two:** an old, delayed SYN arrives. With two segments the server is connected to nobody. With
  three it waits for an ACK of its own number, and the client answers RST. This is a figure with a switch, not a sentence.
- **Why four to close:** each direction ends by itself. Between them one side may still send (half-close). When the
  server has nothing left, its ACK and FIN travel together: three segments.
- **Why 2 MSL:** the last ACK may live one MSL and be lost; the FIN sent again may live one more. The figure draws the two
  lifetimes end to end. MSL is 2 minutes in the standard; use the question's value.
- **Trick:** who closes first gets the WAIT states with numbers and TIME-WAIT; the other gets CLOSE-WAIT and LAST-ACK.
  *Fails when* both close at once: both pass through CLOSING.
- **Trap:** SYN-SENT is never a state of the passive side in the normal opening.

## T5. Loss, ACKs and the timer

Goal: follow a loss to its repair, and compute the timeout from RTT samples.

| Kind of question | The animation | PYQs |
|---|---|---|
| Timer or three duplicates? | A window of 6 segments; the reader kills any one, or an ACK. A dead segment in the middle gives duplicates and a quick repair; a dead last one gives silence and the timer; a dead ACK gives nothing at all | none |
| Is this TCP statement true? | The four statements each become a short run that keeps or breaks them | `cse-2015-1-cs-19` |
| How is the timeout chosen? | Samples fall as dots; the average line follows, the margin breathes around it, the timeout runs on top. A spike shows the average alone being too small. The reader moves α and adds a sample | `it-2007-cs-13` |

**Derivation: the average that forgets.** Start from SRTT = (1 − α) · SRTT + α · R. Put the old SRTT into itself:
α R₄ + α(1 − α) R₃ + α(1 − α)² R₂ + … Bars shrink by the same factor each time. No sample is dropped, old ones fade.

**Derivation: why add 4 deviations.** Two paths with mean 100 ms, one steady, one jumpy. "2 × average" is wasteful on
the first and too short on the second. The margin has to follow the spread itself.

- RTTVAR = (1 − β) · RTTVAR + β · |SRTT − R| **first, with the old SRTT**; then SRTT; then RTO = SRTT + 4 · RTTVAR.
  α = 1/8, β = 1/4. First sample: SRTT = R, RTTVAR = R/2.
- **Worked example:** samples 100, then 120 ms. After the first: 100, 50, RTO 300. Then RTTVAR = 42.5, SRTT = 102.5,
  RTO = **272.5 ms**. A real host rounds a timeout below 1 second up to 1 second; exam questions do not unless they say so.
- **Karn's rule:** an ACK after a second copy does not say which copy it answers. The figure draws both readings, one too
  long and one too short. So take no sample, and double the timeout after each expiry.
- **Traps:** three duplicates means the same ACK **four** times. TCP keeps segments that come out of order, yet its ACK is
  cumulative: a mixture of Go-Back-N and Selective Repeat, equal to neither.

## T6. Flow control and window scaling

Goal: say how much may be sent now, and what window a fast long path needs.

| Kind of question | The animation | PYQs |
|---|---|---|
| How much may I send now? | The sender's byte ruler: acknowledged, in flight, allowed, not allowed. The right edge is LastByteAcked + min(cwnd, rwnd). Every change of a window moves that edge | `it-2005-cs-73` |
| A slow reader | The receive buffer as a tank: bytes arrive, the program reads. rwnd is the free part and travels back in each ACK. It reaches 0, the sender stops, and a 1-byte probe finds out when it opens. The reader sets the speeds | none |
| When is 64 KB too small? | The pipe drawn to scale: length RTT, height bandwidth, filled by one window. Stretching the RTT leaves a gap; shifting the window by 1, 2, 3 bits closes it | `cse-2015-2-cs-34` |

**Derivation: throughput = W / RTT.** In one RTT the first ACK returns; by then at most one window has left. Sending
time W/R shorter than RTT leaves the link idle. So rate = min(R, W / RTT), and the window that fills it is R × RTT.

**Derivation: the largest window.** 16 bits hold 65535. A shift of at most 14 gives 65535 × 2^14, just under 2^30. The limit
keeps the window below half of the 2^32 numbers, so "old" and "new" stay different.

- **Rule:** usable window = min(cwnd, rwnd) − (LastByteSent − LastByteAcked).
- **Example:** 1 Gbps, RTT 40 ms: 5 000 000 bytes in the pipe; 65535 · 2^6 is too small, 2^7 enough: shift 7.
- **Traps:** the scale is agreed in the SYNs only, and the window inside a SYN is never scaled. Zero window without a probe
  is a deadlock. Tiny segments: Nagle's rule at the sender, Clark's at the receiver; delayed ACK is neither.

## T7. Sequence numbers that come round

Goal: find the wrap time, or the bits a new protocol needs.

| Kind of question | The animation | PYQs |
|---|---|---|
| When is this number used again? | The numbers as a ring. The sender runs round it at the reader's speed; an old copy waits on it with its lifetime running out. Either it dies in time or two bytes share a number | `cse-2018-cs-25` |
| How many bits are needed? | The same ring; each extra bit doubles it. It grows until one lap takes longer than the lifetime | `cse-2022-cs-50` `cse-2023-cs-40` |
| The first number | Clock against sequence number: the ISN line climbs, each connection climbs from it, a band of one lifetime lies before the line. Too fast or too slow enters it | `cse-2009-cs-47` |

**Derivation:** the ring has 2^n bytes = 8 · 2^n bits, so one lap takes 8 · 2^n / R. It must be at least the lifetime:
**2^n ≥ R · T / 8**. The figure cuts the ring open into a line of length R · T.

- **Example:** 32 bits last 34.4 s at 1 Gbps, 343.6 s at 100 Mbps, 3.4 s at 10 Gbps. Timestamps are what saves fast links.
- **Trick:** wrap time of 32 bits ≈ 34 s ÷ (speed in Gbps). *Fails when* the numbers count packets, not bytes: multiply by the packet size.
- **Traps:** forgetting the 8; rounding 32.8 down; using the RTT where the question gives a lifetime. The 1234 of GATE 2018 does not matter.

## T8. Congestion control, round by round

Goal: write the window for every round from any start, and answer "after how long", "how many segments", "which phase".

| Kind of question | The animation | PYQs |
|---|---|---|
| Flow control or congestion control? | Two narrow places on one path: a small tank at the receiver, a small pipe in the middle. The reader narrows either; rwnd or cwnd reacts, and the sender obeys the smaller | `it-2008-it-68` |
| How does slow start grow? | Segments and ACKs on the wire, window beside it. Every ACK lets two segments go: 1, 2, 4, 8 appear by themselves. Then the same growth on a graph | `cse-2008-cs-56` `cse-2018-cs-14` `it-2004-it-88` |
| The window after n rounds | The graph and the table fill together, one round at a time, with the reason for each number. Reader sets MSS, start, ssthresh, rwnd, and places timeouts or three duplicates in any round | `cse-2020-cs-55` `cse-2026-2-cs-48` |
| When does segment k leave? | Rounds as rows of numbered segments, totals 1, 3, 7, 15 at the row ends; the row that contains k lights | `cse-2026-1-cs-34` |

**Derivation: doubling from "+1 per ACK".** w segments bring w ACKs, each adds 1, so w becomes 2w. ACK by ACK, not as a rule to learn.
After r rounds 1 + 2 + … + 2^(r−1) = 2^r − 1 segments have left: the rows stack into a square block with one missing.

**Derivation: "+1 per round" from "+1/w per ACK".** The ACK is cut into w slices, each fills 1/w of a new segment; w
ACKs complete it. (With the window growing inside the round it is a hair less than 1.)

- **Rules:** reaching ssthresh from 1 MSS takes log₂(ssthresh / MSS) RTTs, rounded up. After it, one RTT per MSS.
- **Example:** MSS 1 KB, ssthresh 12: 1, 2, 4, 8, 12, 13, 14. Doubling stops at 12, not at 16.
- **Trick:** write only the numbers at which something changes: start, ssthresh, target. *Fails when* rwnd is smaller than the target.
- **Trap:** "slow" start is exponential. The reader who counts windows gets one more than the reader who counts RTTs between them.

## T9. Fast recovery, the sawtooth and fairness

Goal: handle any loss event, and turn the sawtooth into a throughput.

| Kind of question | The animation | PYQs |
|---|---|---|
| The timeout | The graph falls to 1; a mark at half height stays as the new ssthresh; the climb changes slope exactly there | `cse-2014-1-cs-27` `cse-2024-2-cs-44` `cse-2012-cs-45` |
| Tahoe or Reno? | One history of losses, two curves on one graph. They part at three duplicates and agree at a timeout | none |
| Average speed of a long transfer | One tooth is cut from the graph: a rectangle of height W/2 with a triangle on it. The triangle's top folds down and fills to 3W/4 | none |
| Who gets how much? | The square of two flows' rates. Together they move along 45°, on a loss halfway to the origin; every step brings the point nearer the equal line. The reader drags the start | none |

**Derivation: 0.75 W / RTT.** The window runs evenly from W/2 to W, so its average is 3W/4.

**Derivation: 1.22 · MSS / (RTT · √p).** One tooth lasts W/2 rounds and carries 3W/4 a round: 3W²/8 segments, one of them
lost. So p = 8 / (3W²), W = √(8 / 3p), and the average is ¾W = √(3 / 2p) ≈ 1.22 / √p. Area of the tooth, counted square by square.

**Derivation: why halve and add.** Adding keeps the **difference** of two flows, halving halves it. After k losses the
difference is d / 2^k. Adding and subtracting would leave it for ever.

- **Traps:** the new ssthresh is half of the window **at the loss**, not half of the old ssthresh. After three duplicates
  Reno goes on from the half and does not restart from 1. Equal shares need equal RTTs.
- **Beyond GATE, one folded box:** CUBIC and ECN, what hosts really use now.

## T10. Leaky and token buckets

Goal: burst length, time to send, largest amount in any interval.

| Kind of question | The animation | PYQs |
|---|---|---|
| How long at full speed? | Tokens drip in, packets take them out; the level falls at (peak − fill). A graph under it draws the level and the output together | `cse-2008-cs-58` |
| How long for all the data? | Output against time, its area is the data: a tall short block at the peak, then a long low one at the fill rate. The reader sets all four numbers | `cse-2016-1-cs-54` |
| Leaky against token | The same burst into both: leaky gives a flat line and spills, token lets the burst through and then flattens | none |

**Derivation: S = C / (M − ρ).** In S seconds M · S leaves. It can only come from the full bucket and the drip:
M · S = C + ρ · S. The figure stacks the two bars against one until they are equal, and S is read off.

- **Rule:** in any time t at most C + ρ · t leaves, and never more than M · t. The burst is where the lines cross.
- **Example:** C = 3 MB, ρ = 2 MB/s, M = 5 MB/s, 11 MB to send: 1 s at the peak sends 5 MB; 6 MB more at 2 MB/s take 3 s: **4 s**.
- **Traps:** C / M forgets the drip during the burst. If all the data fits in the burst, time is only data / M. Mixing bits and bytes.
- **Trick:** total time = (data − C) / ρ, once the burst is over: 12 − 1 = 11 MB at 10 MB/s is 1.1 s. *Fails when* data
  is smaller than the burst M · S.

## What the drawings need

For the course base to say which of these are shared. Nothing here is built yet.

| Need | Used in | Nearest thing in the library today |
|---|---|---|
| **The big animation:** several linked parts on one clock, scenes to jump to, a program behind it | all | None in the notes |
| Two hosts, time flowing down, slanted segments with SEQ, ACK, flags; lost ones; timers and states beside each host | T2 to T5, T8 | The recorder's `wire` (one message a row, level arrows; loss exists, no slant, no overlap in time, no side state) |
| Header with bit positions, field by field, linked to a hex dump | T1, T3 | `grid`; the same need in Ethernet and IP |
| Line graph drawn over the steps, several curves, marks, area under it | T5, T8, T9, T10 | None in the recorder |
| Byte ruler with coloured stretches and moving edges | T3, T6 | `array` for small cases; the same need in link-level windows |
| State diagram beside a run | T4 | The automata drawings of the TOC course, `graph` |
| Pipe with bits in it, to scale | T6 | None; the same need in delays and link-level windows |
| Tank or bucket with a level | T6, T10 | None |
| Ring of numbers | T7 | None |

Small own drawings that no other part needs (bucket, ring, the square of two flows) can stay in this part.

## Links to other parts

- **From link-level windows:** utilisation, Go-Back-N, Selective Repeat. T5 and T6 use them and do not teach them again.
- **From IP:** fragmentation, so `MSS + 40 ≤ MTU` can be used in T3. ICMP "port unreachable" stays there (`it-2006-cs-69`).
- **To applications:** T4 gives "one RTT before the first request", T8 gives the rounds for a file. The end-to-end journey
  can replay T4, T6 and T8 with one page load.

## Still to do

1. Take the folders, slugs, scope marks ("GATE 2027", "GATE support" for UDP) and figure kinds from the course base.
2. Build the program of the big animation in TypeScript, compared with `transfer` on many runs, then the animation itself.
   T8 is the first complete lesson, held against the benchmark.
3. Then T9, T4, T3, T5, T6, T7, T10, T1, T2. At least three folded examples and one practice question in each kind.
4. A trick under each of the 40 past questions, proved by program; second pass; both modes, phone width, reduced motion.
