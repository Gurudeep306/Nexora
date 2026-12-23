# Computer Networks: framing, error control, flow control

The outline of one part of the `cn` course: how a link turns bits into frames, notices or repairs damage, and never runs
ahead of the receiver. The quality bar is [`docs/gate/toc/BENCHMARK.md`](../../toc/BENCHMARK.md). Folder numbers and the
shared figure pieces come from the course base; this file only says what is taught, how each formula is made, and what each
figure shows.

All 54 past questions (PYQs) of this part are placed below once. Their keys are worked out from the words of the question in
`content/gate-notes/_checks/cn/link_pyqs.py`; the protocols there are run event by event, so a formula is never checked
against itself.

**Lessons, slugs and question places are those of [`OUTLINE.md`](../OUTLINE.md), chapters 2 and 3.** The table and numbers below are this
part's first plan; its derivations, traps and figures are used inside those lessons (serial lines = `bits-on-the-wire`, parity = part of
`hamming-distance`).

**Scope:** error detection is named in the syllabus, and error correction and Hamming codes are asked under it. The course base
confirms how the 2027 syllabus words framing and link-level flow control and gives each lesson its mark (“GATE 2027” or “GATE
support”). Sliding windows stay a full topic either way: they were asked twice in 2026, and TCP needs them.
Serial lines and line coding have 12 PYQs, the last in 2008, so they get one short lesson.

**The other parts own:** transmission and propagation delay as such, and switching (layers); CSMA, ALOHA and Ethernet (medium
access); the IP header checksum in use (IP); TCP's byte window and advertised window (transport). This part uses
$T_t = L/R$ and $T_p = d/v$ and links back for them.

**One running example.** The two letters `HI` go out as `01001000 01001001`. They are framed, protected by a CRC, damaged,
refused, sent again and numbered. Every lesson picks the message up where the last one left it.

## Lessons

| # | Lesson id | Title | Categories | PYQs | 2016 or later |
|---|---|---|---|---|---|
| 1 | `framing` | Framing: where does a message start? | 3 | 2 | 0 |
| 2 | `serial-lines` | Bits on a wire: start bits, baud, Manchester | 3 | 12 | 0 |
| 3 | `hamming-distance` | Distance: what a code can catch and repair | 3 | 4 | 1 |
| 4 | `parity-checksum` | Parity and the Internet checksum | 3 | 2 | 0 |
| 5 | `crc` | CRC: division that catches bursts | 3 | 6 | 3 |
| 6 | `hamming-code` | The Hamming code: the check bits spell the place | 3 | 3 | 1 |
| 7 | `stop-and-wait` | Stop-and-Wait and its efficiency | 4 | 8 | 4 |
| 8 | `sliding-window` | Sliding windows: fill the pipe | 3 | 11 | 3 |
| 9 | `go-back-n` | Go-Back-N | 3 | 2 | 0 |
| 10 | `selective-repeat` | Selective Repeat, and choosing between the three | 3 | 4 | 1 |
| | **Total** | | **31** | **54** | **13** |

## The big scene: one message crosses one link

The owner wants large, detailed animations that together make one connected network (2026-12-23). This part's scene is what a
student finds on zooming into **one link** of that network, between two neighbouring machines A and B. It plays from end to end, and can be
paused, stepped and zoomed at any point. Each lesson opens it at its own act; the small figures below stay only where a rule
or a formula needs its own.

| Act | What is on the stage | Zoom in to see | Lessons |
|---|---|---|---|
| 1. Pack | `HI` comes down from the network layer; header, body, trailer close round it | the five-ones counter pushing a 0 in | 1 |
| 2. Protect | The CRC is worked out and drops into the trailer | the long division, one XOR at a time | 3 to 6 |
| 3. Send | The frame leaves as a bar as long as $T_t$ allows on a wire as long as $T_p$; the space-time diagram draws itself underneath | the wave on the wire, bit by bit | 2, 7 |
| 4. Damage | Noise flips a bit; B divides, finds a remainder and drops the frame in silence | the error pattern that passes, and why | 4, 5 |
| 5. Recover | A's timer runs out; the frame goes again. Then the answer is lost, and the one-bit number saves B from a copy | the two readings of “frame 0” | 7 |
| 6. Fill the pipe | The wire stood empty most of the time. The window opens from 1 to $1 + 2a$ and the gaps close | the cycle $T_t + 2T_p$ as a bar, filled frame by frame | 8 |
| 7. Lose one of many | The same loss under Go-Back-N and Selective Repeat, on two links side by side | the ring of numbers, and what goes wrong with one frame too many | 9, 10 |
| 8. Deliver | Bits come out in order: flags off, stuffed 0s out, `HI` goes up | the whole trip again at speed, with each formula at the place it comes from | all |

- **One run, many views.** Wire, space-time diagram, windows and numbers are four views of the same event list, on one clock.
- **The reader is in charge of it:** rate, distance, frame size, window, numbers, and which sendings are lost. The run is worked
  out again at once and the efficiency is **measured** beside the one the formula gives.
- On a phone one view is on the stage at a time, with the same clock. Under reduced motion each act shows its finished picture.

## 1. Framing

Traps: the stuffed 0 comes after five 1s **even when the next bit is already 0**; a flag shorter than 8 bits changes the rule;
the receiver removes the bit after five 1s without asking.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| Count, flag bytes, byte stuffing | Three frames in one row of bytes. First with a length in front: the reader damages one length and every later frame is cut in the wrong place. Then with flags: a data byte that looks like the flag gets an escape in front, and an escape gets one too | Worst case the data doubles: every byte is a flag or an escape | none |
| Bit stuffing at the sender and the receiver | A tape of bits with a counter of 1s in a row. At five the counter pushes a 0 in; at the receiver the same counter takes it out. The reader types the bits | $n$ data bits gain at most $\lfloor n/5 \rfloor$: each added 0 needs five fresh 1s. In random data one 0 per 62 bits: a run of five takes $2+4+8+16+32$ bits on average | `cse-2014-3-cs-24` |
| Another flag, another rule | The flag is the reader's choice: `0111`, `01110`, `01111110`. The counter's limit moves with it | Stuff after all but one of the flag's 1s, so the flag can never appear | `it-2004-it-80` |

## 2. Serial lines

Traps: bits a second are not characters a second; the parity bit is overhead too; with Manchester the baud rate is **twice** the
bit rate.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| Why a start bit | A line that rests at 1. The fall to 0 starts the receiver's clock, which then samples the middle of each bit; a clock that is a little slow drifts, and the next start bit sets it right | Start and stop bits carry timing, no information | `cse-1992-a-2-v` `cse-1997-a-13` `cse-2002-a-11` |
| Characters a second | One character as a strip: start, data, parity, stop, each part switched on and off by the reader. Beside it, a synchronous block with sync characters in front | characters/s = rate ÷ bits sent for one character | `cse-1993-ii-a-6-4` `cse-1995-b-65-a-i` `cse-1995-b-65-a-ii` `cse-2004-cs-22` `it-2004-it-45` `it-2008-it-18` |
| Manchester, differential Manchester, 4B/5B | The reader's bits as three waveforms, one under the other, drawn cell by cell | Manchester moves in the middle of every bit: 2 signals for 1 bit. 4B/5B: 5 for 4 | `cse-2007-cs-19` `it-2006-cs-65` `it-2007-cs-61` |

## 3. Hamming distance

Traps: the distance of a code is the **smallest** pair, not the average; to correct needs twice the room of to detect;
$d = 4$ still corrects only 1.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| Distance of two words, of a code | Two words, their XOR under them, the 1s counted; then the pairs of the code fill a grid and the smallest stays lit | XOR marks the places that differ. For a linear code: the fewest 1s in any codeword but zero | `cse-1995-a-12` `it-2004-it-84` |
| How many errors are caught | On a cube of 3 bits: 000 and 111 are codewords. Each wrong bit is a walk along one edge; the receiver only notices if the walk ends off a codeword | Detect $t$: $d \ge t + 1$. A shorter walk cannot reach the next codeword | none |
| How many errors are repaired | Round every codeword a ball of radius $t$. The reader grows $t$: while the balls do not touch, the nearest codeword is the right one | Correct $t$: $d \ge 2t + 1$, so $t = \lfloor (d-1)/2 \rfloor$. Correct $t$ and detect $e \ge t$ at once: $d \ge t + e + 1$ | **`cse-2017-2-cs-34`** `it-2007-cs-43` |

## 4. Parity and checksum

Traps: one parity bit misses every even number of errors; four errors on the corners of a rectangle pass two-way parity; the carry
of the checksum comes back in at the bottom; a checksum misses two words that change places.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| One parity bit | The reader flips any bits; the count of 1s says caught or missed | Catches every odd number of wrong bits, no even number | none |
| Two-way parity | A grid with a parity row and column. The reader flips cells; a bad row and a bad column cross at the wrong bit. Then two, three, four errors, and the rectangle that nobody sees | Catches all 1, 2 and 3; corrects 1. Fewest errors for a pattern: max(bad rows, bad columns) | `it-2008-it-66` |
| The Internet checksum | Words added column by column; the carry that falls out walks round to the end; the sum is turned over. The receiver adds everything and must get all 1s | One's complement, so the carry is not lost and byte order does not matter | `it-2006-cs-19` |

## 5. CRC

Traps: append $r$ zeros, $r$ = **degree**, not the number of generator bits; subtract without borrow is XOR; the remainder
keeps its leading zeros; if the first bit is 0 the next bit comes down.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| Work out the CRC bits | Long division on the reader's own message and generator. The generator slides under the next 1, XOR, repeat; the remainder drops into the place of the zeros | $T = M x^r + R$ has remainder 0, because adding $R$ twice gives nothing | `cse-2007-cs-68` **`cse-2017-1-cs-32`** `it-2005-cs-78` **`cse-2021-2-cs-34`** **`cse-2026-2-cs-33`** |
| The receiver divides again | The reader flips bits of the frame. Remainder 0: accepted. The figure shows that only the **error pattern** matters: $T + E$ leaves the remainder of $E$ | An error is missed exactly when $G$ divides $E$ | none |
| Which errors a generator catches | Error patterns run past the generator: one bit, two bits, an odd number, a burst; each is caught or slips through, with the reason | Single: $G$ has two terms or more. Odd: $x + 1$ divides $G$. Burst of length $\le r$: always, if the last bit of $G$ is 1. Length $r + 1$: missed once in $2^{r-1}$; longer: once in $2^r$ | `cse-2009-cs-48` |

The shift register that does this division in hardware is one folded figure: the same XORs, one bit per clock.

## 6. The Hamming code

Traps: places count from 1, and papers may print the highest place first; $2^r \ge m + r + 1$, not $2^r \ge m$; the extra
overall parity bit raises $d$ from 3 to 4 and adds detection, not correction, of the second error.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| How many check bits | $r$ switches make $2^r$ answers. One answer must mean “no error”, one for each of the $m + r$ places. Answers fill the places until none is left over | $2^r \ge m + r + 1$ | `cse-1992-a-1-ii` |
| Encode | Places 1 to 12 written in binary. Check bit $2^i$ looks after every place whose bit $i$ is 1; the groups light one at a time and each check bit makes its group even | Each data place is in the groups that add up to its number: $6 = 4 + 2$ | **`cse-2021-1-cs-29`** |
| Find and repair the wrong bit | The reader flips one bit. Failed groups are read as a binary number: it is the place. Then two flips: the number names an innocent place | The syndrome is the XOR of the places that hold a 1 | `cse-1994-b-32` |

## 7. Stop-and-Wait

Traps: two propagation delays, one transmission; is the acknowledgement's time negligible or given?; overhead bytes are not useful
data; kilo is 1000 for rates; a faster line makes Stop-and-Wait **less** efficient.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| One frame, one wait | A space-time diagram and, over it, the wire itself: the frame as a bar with a length, moving from A to B, the acknowledgement coming back. Sliders for size, rate, distance. The busy part of the cycle is shaded | $\eta = \dfrac{T_t}{T_t + 2T_p} = \dfrac{1}{1 + 2a}$ with $a = T_p/T_t$: useful time over the whole cycle | **`cse-2017-1-cs-45`** **`cse-2023-cs-7`** **`cse-2025-2-cs-26`** `cse-2015-2-cs-8` |
| Throughput | The same diagram counts bytes: one frame in each cycle, nothing else | throughput = $L \div$ cycle $= \eta R$ | **`cse-2016-1-cs-55`** |
| The smallest frame for an efficiency | The frame grows until the shaded part is half of the cycle | $\eta \ge \tfrac12$ means $T_t \ge 2T_p$, so $L \ge 2 T_p R$ | `cse-2015-1-cs-53` `it-2005-cs-72` |
| Lost frame, lost answer, late answer | The reader picks what is lost. The timer fires. Without numbers the receiver takes the copy for new data; with one bit it knows. Then a late answer shows why answers need the number too | One bit is enough: only two neighbouring frames can be confused. Tries for one frame: $1/(1-p)$ | `it-2006-cs-68` |

## 8. Sliding windows

Traps: the frame itself also takes time, so it is $1 + 2a$ and not $2a$; “maximally pack the link one way” is $a$; round trip given
means do not double it; round windows **up**; utilisation never passes 1.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| Fill the pipe | The wire of lesson 7, now with $W$ frames in flight. The reader raises $W$ from 1: gaps close one at a time until the first answer returns just as the window ends | $\eta = \min\left(1, \dfrac{W}{1 + 2a}\right)$: $W$ frames in each cycle | `cse-2003-cs-84` `it-2004-it-83` `it-2006-cs-64` `it-2008-it-64` |
| The window for a target | A bar of length $T_t + 2T_p$ is filled with frames; the last one to touch the end is counted | $W \ge \eta (1 + 2a)$, rounded up. $W = 1 + 2a$ for a full pipe: bandwidth × delay in frames, plus one | `cse-2006-cs-44` **`cse-2021-1-cs-49`** **`cse-2026-1-cs-35`** |
| How many sequence bits | Numbers on a ring with $2^k$ places; the window is an arc. A number may come back only when its old frame is settled | $2^k \ge$ the numbers in use; never before the wrap-around time, if one is given | `cse-2007-cs-69` `cse-2009-cs-57` `cse-2009-cs-58` **`cse-2026-2-cs-55`** |

The notes say plainly that `cse-2003-cs-84` prints “bps” for a number of **bytes** a second.

## 9. Go-Back-N

Traps: frames after a lost one are thrown away even if they arrive whole; every sending counts, also the repeated ones, when “every
5th packet is lost”; the window is $2^k - 1$, not $2^k$.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| Run it with losses | Sender window, wire, receiver, side by side. The reader marks which sendings are lost; the timer goes back to the oldest frame and the whole window goes again | Cumulative answer $n$: everything before $n$ is here | `cse-2006-cs-46` |
| The largest window | $2^k$ numbers and a window of $2^k$: all answers lost, the old frame 0 looks like the new frame 0. One frame fewer and it cannot | $W_S \le 2^k - 1$, because $W_S + W_R \le 2^k$ and $W_R = 1$ | `cse-2015-3-cs-28` |
| What a loss costs | One loss, one window sent again; the bar of wasted time grows with $a$ | For $W \ge 1 + 2a$: $\eta = \dfrac{1-p}{1 + 2ap}$ (support, no PYQ) | none |

## 10. Selective Repeat

Traps: the receiver needs a buffer as large as its window; the answer is for one frame, not cumulative; the efficiency of an
error-free link is the **same** as Go-Back-N's, only the sequence bits differ.

| Category | The figure | The rule and why | PYQs |
|---|---|---|---|
| Run it with losses | The figure of lesson 9 with the same losses, and a buffer at the receiver: only the lost frame goes again; the buffer empties in order | Each frame has its own timer and its own answer | none |
| Largest window, sequence bits | The two windows as arcs on the ring. All answers lost: do the arcs touch? The reader sets $k$, $W_S$ and $W_R$ | $W_S + W_R \le 2^k$, so $W \le 2^{k-1}$ | `cse-2005-cs-25` `it-2004-it-81` `cse-2014-1-cs-28` **`cse-2016-2-cs-55`** |
| Which protocol? | Three runs with the same frames and the same losses, one under the other, with sendings, time and buffer counted | One table: windows, numbers, buffer, answers, cost of a loss | none |

## Figures: what must be drawn, and with what

| Piece | Used in | From |
|---|---|---|
| Two hosts, a link and frames with a real length, on one clock, with a space-time diagram | 7 to 10, and by medium access and transport | the course base |
| Tape of bits with a counter | 1, 4, 5, 6 | `m.array` with `tape` or cells |
| Waveform | 2 | the base if it has one, else a kind of this part |
| Long division | 5 | `m.grid`, one row for each XOR |
| Parity grid, group table | 4, 6 | `m.grid` |
| Cube of 3-bit words | 3 | `m.graph` with fixed places |
| Ring of sequence numbers with two arcs | 8 to 10 | a small kind of this part, unless the base has it |

Every figure takes the reader's own input, runs on the same code as the proofs' twin in Python, and is compared with it on many
random inputs by a test.

## Formula sheet: this part's lines

| Quantity | Formula |
|---|---|
| Bits added by bit stuffing | at most $\lfloor n/5 \rfloor$ |
| Characters a second | $R \div (\text{start} + \text{data} + \text{parity} + \text{stop})$ |
| Detect, correct | $d \ge t + 1$, $d \ge 2t + 1$ |
| Hamming check bits | $2^r \ge m + r + 1$ |
| CRC frame | $M x^r + (M x^r \bmod G)$ |
| Ratio $a$ | $T_p / T_t$ |
| Stop-and-Wait | $1/(1 + 2a)$ |
| Sliding window | $\min(1, W/(1 + 2a))$ |
| Average sendings of a frame | $1/(1 - p)$ |
| Windows and numbers | $W_S + W_R \le 2^k$; Go-Back-N $2^k - 1$ and 1; Selective Repeat $2^{k-1}$ and $2^{k-1}$ |

## Sources

Facts are checked against, and never copied from: Tanenbaum and Wetherall, *Computer Networks* (chapter 3); Kurose and Ross,
*Computer Networking* (chapters 3 and 6); Peterson and Davie, *Computer Networks: A Systems Approach*; RFC 1071 (checksum) and
RFC 1662 (byte and bit stuffing in PPP). Page and section numbers are added to a lesson only after they have been looked up.

## The engines, for the scenes and for the finale

Plain TypeScript functions with no drawing, in `client/src/motion/network/rules/`; `tests/network-link-rules.test.js` checks them against
brute force, the formulas and the Python twin (`_checks/cn/_lib_link.py`).

| File | Holds |
|---|---|
| `errors.ts` | `stuff`, `unstuff`, `byteStuff`; `distance`, `closest`; `twoWay`, `badLines`; `checksum`; `divide`, `crc`, `crcPasses`; `hammingEncode`, `hammingCheck`; `waveform`, `character`. Those with a procedure return its steps |
| `window.ts` | `run(setup)`: Stop-and-Wait, Go-Back-N and Selective Repeat as one machine. It returns every sending with the times of its first and last bit, what each end does, both windows at each moment, and what was delivered. Any sending can be lost. Ends see only numbers modulo $2^k$, so a window that is too large fails by itself |
| `window.ts` | `cycle`, `efficiency`, `windowFor`, `bitsFor` (the formulas) and `measured` (the same share, read off a run) |
