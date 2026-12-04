---
id: io-systems
subject: os
chapter: files-disks-io
title: "I/O systems and drivers"
order: 4
prerequisites: []
pyq_topics: [os/files]
est_minutes: 90
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every number is computed by content/gate-notes/_checks/os/oslib_c7_04.py and re-checked in ch7_l04_io-systems.py (POSIX programs compiled with gcc there)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 12: 12.1 I/O hardware (devices, controllers, memory-mapped I/O); 12.2 the kernel I/O subsystem (buffering, caching, spooling, scheduling); 12.3 streams and drivers; 12.4 performance (polling, interrupts, DMA)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., ch. 5: 5.1 I/O hardware principles (devices, controllers, DMA); 5.2 I/O software principles (busy waiting, interrupt-driven I/O, DMA); 5.3 I/O software layers (drivers, device-independent software, user-space I/O)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., ch. 11: 11.1-11.4 I/O devices and the three techniques (programmed I/O, interrupt-driven I/O, DMA); 11.5-11.7 OS design issues (buffering, disk scheduling, spooling)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, ch. 36 (I/O devices, the canonical device and registers, polling vs interrupts vs DMA), ch. 37 (disk drives: geometry, access time), ch. 38 (the I/O stack, device drivers)."
  - "Hailperin, Operating Systems and Middleware, ch. 5 (I/O: controllers, polling, interrupts, DMA, buffering, spooling; blocking vs non-blocking calls)."
  - "POSIX / Linux man pages (read(2), write(2), poll(2), fcntl(2) O_NONBLOCK, ioctl(2)) and xv6 (MIT) console and disk drivers; the C programs are re-run with gcc in the check."
  - "PYQs from src/gate/questions.json: cse-1992-a-2-xii, cse-1997-a-22, cse-1997-b-74-a/b/c, cse-2001-a-22, cse-2001-b-56-c/d; keys re-derived in ch7_l04_io-systems.py."
updated: "2026-12-03"
---

Picture a small shop with one counter clerk. A customer asks for something from the back room, and the
clerk stands at the counter staring at the door until the stock boy brings it — doing nothing else the
whole time. That is **polling**. Now picture the same shop with a bell on the door: the clerk serves other
customers and only looks up when the bell rings. That is **interrupt-driven I/O**. And the big
supermarket version, where the stock boy himself carries the whole pallet straight to the customer's car
while the clerk watches the till, is **DMA**. Everything in this lesson is one question: when the CPU
needs a device, who does the waiting and who moves the data?

This lesson covers the whole I/O path: the hardware (devices, controllers, buses, registers), the three
transfer techniques (polling, interrupts, DMA with cycle stealing), the device driver, the kernel's I/O
subsystem (buffering, caching, spooling, scheduling, protection, error handling), and the two contracts
a read can have (blocking and non-blocking). GATE's numerical questions live almost entirely in two
places: DMA cycle-stealing percentages and interrupt overhead, and elapsed-time-under-buffering — both
are worked to the digit here.

## Where this fits

Chapter 7's earlier lessons built the file system on top of raw disk blocks; this lesson opens the box
underneath the disk. The disk-scheduling lesson of this chapter decides the ORDER of requests; this lesson
explains how a request actually becomes spinning platters and bytes in memory. Prerequisites from other
subjects: interrupts and DMA were introduced in Computer Organisation (coa); blocking vs non-blocking
builds on the process states of Chapter 1.

:::table{#radar title="GATE radar: I/O systems and drivers" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 8 (1992 ×1, 1997 ×4, 2001 ×3) |
| Marks | 1997-a-22 and 2001-a-22 are 1-mark MCQs; 1997-b-74 a/b/c are 1+2+2-mark FILL; 1992-a-2-xii is an MSQ; 2001-b-56 c/d are parts of one descriptive question |
| Pattern 1 | DMA cycle-stealing: CPU hold-up = memory time / byte time: 2001-b-56-d (≈ 8.2 %) |
| Pattern 2 | Interrupt overhead per byte: CPU % = (mem + interrupt) / byte time: 2001-b-56-c (≈ 41 %) |
| Pattern 3 | Elapsed time with/without buffering and blocking factor: 1997-b-74 a/b/c (17 s, 14.003 s, 9.006 s) |
| Pattern 4 | Concept MCQs: spooled device (1992), I/O redirection (1997), device driver (2001) |
| What examiners test | Per-byte times from rpm and sectors/track; that DMA steals only memory cycles; that the interrupt overhead is paid PER BYTE in byte-wise transfer; access time dominates, so blocking wins over overlap; O_NONBLOCK returns EAGAIN |
:::

## I/O hardware: devices, controllers and registers

Think of a device as a very literal-minded servant: it can do exactly one kind of physical work (spin a
platter, move a print head, sense a keypress), and it will not even start until someone writes a command
into its mailbox. That mailbox is the **device controller** (also called an adapter or interface card),
and it has three registers the CPU can read and write:

:::definition{#io-hardware-def term="Device, controller and its registers" depth="standard"}
A **device** is the physical I/O hardware. Each device is run by a **device controller**, a chip (often on
the device itself) containing:

- a **data register** (or a small local buffer) holding the byte or block being transferred;
- a **status register** with bits like BUSY / DONE / ERROR that the CPU can read;
- a **control register** into which the CPU writes commands (e.g. "READ sector 7", "spin at speed X").

The CPU talks to the device ONLY through these registers — never directly. On many systems the
registers are mapped into the normal memory address space (**memory-mapped I/O**); on others the CPU
uses dedicated `IN`/`OUT` instructions with a separate port address space (**port-mapped / isolated
I/O**). The two are equivalent in power; which one a machine has is a hardware detail GATE never asks
about.
:::

:::viz{#hw-layers-viz spec="os-io-systems-hw-layers" mode="animate" depth="standard"}
:::

:::table{#device-rates title="Typical device data rates (order of magnitude)" depth="quick"}
| Device | Typical rate |
|:--|:--|
| Keyboard | 10 B/s |
| Mouse | 100 B/s |
| Old line printer | 1 KB/s |
| Laser printer | 100 KB/s – 1 MB/s |
| USB 2.0 | 60 MB/s |
| SATA disk | 300–600 MB/s |
| 1 Gbit/s LAN | 125 MB/s |
| Graphics display | 1 GB/s and up |
:::

The table is the whole reason for the lesson: devices span eight orders of magnitude in speed. A single
technique cannot serve a keyboard and a disk well, so the OS picks per device: polling for slow/simple
ones, interrupts for medium ones, DMA for the fast bulk ones.

:::note{#hw-gate-note title="Why this matters in GATE" depth="quick"}
GATE rarely asks for the rate table itself; it asks what the rate IMPLIES: how long one byte takes under
the head (from rpm and sectors per track) and therefore how much CPU each technique wastes. **Common
mistake:** forgetting that the data register path moves ONE byte (or word) per CPU action — that is the
root of the 2001-b-56 numericals.
:::

## Polling (programmed I/O, busy-waiting)

Picture the clerk staring at the door again. **Polling** (also called **programmed I/O** or **busy
waiting**) is a loop: the CPU writes the command, then repeatedly reads the status register until the
DONE bit appears, and only then moves the data — one register load per byte.

:::definition{#polling-def term="Polling / busy-waiting" depth="standard"}
With **polling**, after issuing a command the CPU executes a tight loop that reads the controller's
status register until the device is ready. The CPU does nothing else during the whole wait: it is 100 %
busy with I/O. If it moves data byte by byte, each byte additionally costs one register read (and one
write) by the CPU.
:::

:::viz{#polling-viz spec="os-io-systems-polling" mode="animate" depth="standard"}
:::

::::example{#ex-io-01 level="easy" title="What polling costs" depth="quick"}
A device needs 10 ms to prepare its data. The CPU polls every 0.5 ms and each poll costs 50 µs. How many
polls happen, and how much CPU time is burned on polls that find "not ready"?

:::step{why="The number of polls is the wait divided by the interval, rounded up."}
$\lceil 10 / 0.5 \rceil = 20$ polls.
:::

:::step{why="Only the last poll finds the device ready; the other 19 are pure overhead."}
$19 \times 50\ \mu s = 950\ \mu s$ wasted.
:::

:::answer
20 polls, 950 µs wasted — and during the whole 10 ms the CPU could do nothing else, so polling spent
100 % of the CPU on a device that needed none of it.
:::
::::

:::note{#polling-gate-note title="Why this matters in GATE" depth="quick"}
GATE tests the IDEA, not this exact arithmetic: while polling, the CPU is 100 % busy with I/O. **Common
mistake:** answering "the CPU is idle while waiting" — no, polling is precisely the technique where the
CPU is NOT idle; it spins on the status register.
:::

When is polling acceptable? When the device is fast and the wait is shorter than the cost of an
interrupt — e.g. a toaster controller or a high-speed sensor sampled a few times. Silberschatz notes
polling is fine when the device is ready quickly; it is a disaster when the wait is long, because the CPU
is hostage for the entire wait.

::::example{#ex-io-07 level="easy" title="When polling is the right choice" depth="standard"}
A temperature sensor becomes ready 20 µs after a command, and an interrupt costs 5 µs to take and
return. Is polling reasonable here?

:::step{why="Compare the wait (20 µs, during which a polling CPU is stuck) with the interrupt path (5 µs overhead)."}
Polling costs 20 µs of CPU; interrupting costs 5 µs of overhead but frees the CPU for 20 µs of other work.
:::

:::step{why="If the CPU has nothing else to do, the polling loop costs exactly the 20 µs wait — no interrupt machinery is needed at all."}
Polling total = 20 µs of CPU, zero overhead; interrupting = 5 µs overhead + 20 µs of freed CPU.
:::

:::answer
Both are defensible, but if the CPU has nothing else to do, polling at 20 µs is simpler and cheaper than
a 5 µs interrupt dance. The rule of thumb: poll when the wait is shorter than (or comparable to) the
interrupt overhead; interrupt when the wait is long. GATE never asks this numerically — it asks the
opposite: that polling during a LONG wait wastes the whole CPU.
:::
::::

::::example{#ex-io-17 level="easy" title="Polls when the wait is not a multiple of the interval" depth="standard"}
A device needs 7 ms to get ready. The CPU polls every 0.3 ms and each poll costs 40 µs. How many polls
happen, and how much CPU time is wasted on polls that find "not ready"?

:::step{why="The number of polls is the wait divided by the interval, rounded UP — 7/0.3 = 23.33, so 24 polls."}
$\\lceil 7 / 0.3 \\rceil = 24$ polls.
:::

:::step{why="Only the last poll finds the device ready; the other 23 are pure overhead."}
$23 \\times 40\\ \\mu s = 920\\ \\mu s$ wasted.
:::

:::answer
24 polls, 920 µs wasted — and the CPU was spinning for the whole 7 ms. Rounding up matters: answering 23
polls forgets that a partial interval still costs a full poll.
:::
::::

::::example{#ex-io-18 level="medium" title="Polling a slow device: the CPU is the bottleneck" depth="standard"}
A disk needs 40 ms to answer a request. With polling the CPU spins for the entire 40 ms; with
interrupts the CPU runs one 1 ms ISR at the end. How much CPU time does each technique spend on this
one request, and what could the CPU do with the difference?

:::step{why="Polling: the CPU is busy for the whole wait."}
$40\\ \\text{ms} = 40000\\ \\mu s$ of CPU.
:::

:::step{why="Interrupt-driven: only the ISR runs on the CPU."}
$1\\ \\text{ms} = 1000\\ \\mu s$ of CPU.
:::

:::answer
40000 µs vs 1000 µs: polling spends 40× more CPU on the same request, and the 39 ms saved can run other
processes. This is the whole argument against polling for slow devices.
:::
::::

## Interrupt-driven I/O

Now the bell on the door. Instead of staring, the clerk works on other customers; the bell (the
**interrupt line** on the bus) tells her the stock boy is back.

:::definition{#interrupt-def term="Interrupt-driven I/O and the ISR" depth="standard"}
With **interrupt-driven I/O**, the CPU writes the command and continues its own program. When the
controller has data, it sets a bit and raises an **interrupt request (IRQ)** line on the bus. The CPU,
at the next instruction boundary, saves its state (program counter and registers) and jumps through the
**interrupt vector** to an **interrupt service routine (ISR)** — the kernel routine for that device. The
ISR reads the status register, moves the data (byte by byte in programmed fashion, or a whole block),
and executes a return-from-interrupt, restoring the saved state. The interrupted process never knows it
was interrupted.
:::

:::viz{#interrupt-viz spec="os-io-systems-interrupt" mode="animate" depth="standard"}
:::

The cost model is what GATE counts. If the ISR moves data **byte by byte**, then for every byte the CPU
pays: the interrupt overhead (vectoring, saving state, the ISR's own instructions — a fixed cost per
interrupt) plus the memory transfer time for that byte. If the device transfers a whole block per
interrupt, the overhead is paid once per block. The difference is enormous, and 2001-b-56-c measures it.

:::note{#interrupt-gate-note title="Why this matters in GATE" depth="quick"}
GATE 2001-b-56-c: byte-wise interrupt-driven transfer on a 3000 rpm disk — what % of the time is the CPU
busy? The answer (≈ 41 %) comes from paying the 0.4 µs interrupt overhead PER BYTE. **Common mistake:**
paying the overhead once per sector instead of once per byte, which gives a tiny percentage and matches no
option.
:::

::::example{#ex-io-02 level="easy" title="Interrupt vs polling for one request" depth="quick"}
A device needs 5 ms to prepare a 1 KB block. With polling the CPU spins for the whole 5 ms; with
interrupts the CPU runs an ISR of 0.5 ms once at the end. Compare the CPU time spent on this request.

:::step{why="Polling: the CPU is busy the entire wait."}
5 ms = 5000 µs of CPU.
:::

:::step{why="Interrupt-driven: only the ISR runs on the CPU."}
0.5 ms = 500 µs of CPU.
:::

:::answer
500 µs vs 5000 µs — the interrupt path uses 10 % of the CPU time polling uses, for the same request. The
CPU was free for 4.5 ms to run other processes.
:::
::::

::::example{#ex-io-04 level="medium" title="Interrupt overhead as a percentage (GATE 2001 pattern)" depth="standard"}
A disk rotates at 6000 rpm with 20 sectors of 512 B per track. Memory read-write is 0.2 µs per byte and
the interrupt overhead is 0.5 µs. If the transfer is byte-wise interrupt-driven, what percentage of the
time is the CPU busy with this I/O?

:::step{why="One revolution at 6000 rpm takes 60/6000 s = 10 ms; each of the 20 sectors passes in 10/20 = 0.5 ms."}
Sector time = 0.5 ms = 500 µs for 512 bytes.
:::

:::step{why="So one byte passes under the head every 500/512 µs."}
Byte time = 500/512 ≈ 0.9766 µs.
:::

:::step{why="Each byte costs the CPU the interrupt overhead plus the memory copy."}
CPU per byte = 0.5 + 0.2 = 0.7 µs.
:::

:::step{why="Percentage = CPU time per byte / wall-clock time per byte."}
$100 \times 0.7 / 0.9766 \approx 71.7\%$.
:::

:::answer
≈ 71.7 % of the time the CPU is inside the ISR. Byte-wise interrupts are ruinous on a fast disk — the
fix is DMA (next section) or block-wise interrupts.
:::
::::

::::example{#ex-io-19 level="medium" title="Per-byte vs per-block interrupt overhead" depth="standard"}
A device transfers 4 KB blocks. Memory copy costs 0.2 µs per byte and the interrupt overhead is 0.5 µs.
Compare the CPU time for one block when the ISR moves bytes one at a time vs one interrupt per block.

:::step{why="Byte-wise: every byte pays the interrupt overhead plus the memory copy."}
$4096 \\times (0.2 + 0.5) = 4096 \\times 0.7 = 2867.2\\ \\mu s$.
:::

:::step{why="Block-wise: the memory copy is still per byte, but the 0.5 µs overhead is paid ONCE."}
$4096 \\times 0.2 + 0.5 = 819.2 + 0.5 = 819.7\\ \\mu s$.
:::

:::answer
2867.2 µs vs 819.7 µs — per-byte interrupts cost 3.5× more CPU for the same block. GATE 2001-b-56-c is the
per-byte case; DMA removes the overhead entirely.
:::
::::

::::example{#ex-io-20 level="gate" title="Interrupt percentage on a 7200 rpm disk" depth="standard"}
A disk spins at 7200 rpm with 32 sectors of 512 B per track. Memory time is 0.1 µs/byte and the interrupt
overhead 0.3 µs. If the transfer is byte-wise interrupt-driven, what percentage of the time is the CPU busy?

:::step{why="Revolution: 60000/7200 = 8.333 ms; sector: 8.333/32 = 0.2604 ms = 260.4 µs; byte: 260.4/512 ≈ 0.5086 µs."}
$b \\approx 0.5086\\ \\mu s$.
:::

:::step{why="CPU per byte = 0.1 + 0.3 = 0.4 µs; percentage = 0.4/0.5086 × 100."}
$100 \\times 0.4 / 0.5086 \\approx 78.6\\%$.
:::

:::answer
≈ 78.6 % — on a faster disk the same per-byte overhead is even more ruinous (a 10000 rpm disk would push
it past 100 %, meaning the CPU literally cannot keep up byte-wise). Bulk transfer must use DMA.
:::
::::

## DMA and cycle stealing

The supermarket version. With **Direct Memory Access**, the CPU tells the controller the command, the
memory address, and the byte count; the controller's **DMA engine** then moves the whole block between
the device and memory by itself. The only thing the DMA cannot do is use the memory bus while the CPU
is using it — so it **steals** bus cycles: whenever the DMA needs a memory cycle, the CPU is paused for
that one cycle. This is **cycle stealing**. At the end the controller raises ONE interrupt.

:::definition{#dma-def term="DMA and cycle stealing" depth="standard"}
In **DMA**, after the CPU programs the controller (command, memory address, count), the controller
transfers the entire block to or from memory without further CPU involvement. Each memory cycle the
transfer needs is **stolen** from the CPU — the CPU is suspended for the duration of that single cycle,
then resumes. The CPU is therefore involved only at the start (programming) and the end (one interrupt
per block). If DMA requests are always granted, the CPU is held up exactly the memory-transfer time per
byte and nothing else.
:::

:::viz{#dma-viz spec="os-io-systems-dma" mode="animate" depth="standard"}
:::

:::definition{#cycle-stealing-def term="Cycle-stealing cost model" depth="standard"}
If the memory bus takes $m$ µs per byte (or per word) and the device produces one byte every $b$ µs,
then cycle-stealing DMA holds up the CPU for $m$ µs per byte, i.e. a fraction $m/b$ of the transfer
time. Interrupt-driven byte-wise transfer, in contrast, costs $(m + h)/b$ where $h$ is the interrupt
overhead per byte. DMA always wins for bulk transfer because it drops the $h$ term.
:::

:::trick{#trick-dma-pct title="The 30-second DMA/interrupt percentage trick" depth="standard"}
For a rotating disk: (1) revolution time = $60000/\text{rpm}$ ms; (2) sector time = revolution / sectors
per track; (3) byte time $b$ = sector time in µs / bytes per sector. Then:

- interrupt-driven, byte-wise: CPU % = $(m + h)/b \times 100$;
- DMA cycle stealing: CPU hold-up % = $m/b \times 100$;
- per block: stolen CPU time = bytes × $m$.

Worked use: GATE 2001-b-56's disk — 3000 rpm → 20 ms/rev; 16 sectors → 1.25 ms = 1250 µs per 1 KB sector;
byte time $b = 1250/1024 \approx 1.2207$ µs. With $m = 0.1$ µs, $h = 0.4$ µs: interrupt-driven =
$0.5/1.2207 \times 100 \approx 41\%$; DMA = $0.1/1.2207 \times 100 \approx 8.2\%$.
:::

::::example{#ex-io-03 level="medium" title="Byte time from disk geometry" depth="standard"}
A disk spins at 7200 rpm with 32 sectors of 512 B per track. How long does one byte pass under the head,
and what is the capacity of one surface with 5000 tracks?

:::step{why="Revolution: 60000/7200 = 8.333 ms. Sector: 8.333/32 = 0.2604 ms = 260.4 µs."}
Byte time = 260.4/512 ≈ 0.5086 µs.
:::

:::step{why="Capacity of one surface = tracks × sectors × bytes per sector."}
$5000 \times 32 \times 512 = 81{,}920{,}000$ B = 80 MB (decimal).
:::

:::answer
≈ 0.5086 µs per byte; one surface holds 81,920,000 bytes (80 MB). Geometry arithmetic is always the
first step of the DMA/interrupt numericals.
:::
::::

::::example{#ex-io-05 level="medium" title="DMA hold-up percentage (GATE 2001-b-56-d pattern)" depth="standard"}
Using the example-04 disk (byte time ≈ 0.9766 µs) with memory time m = 0.2 µs per byte and DMA requests
always granted: what is the maximum percentage of time the CPU is held up during the transfer?

:::step{why="Cycle stealing holds the CPU up only for the stolen memory cycles."}
CPU hold-up per byte = m = 0.2 µs.
:::

:::step{why="Divide by the wall-clock byte time."}
$100 \times 0.2 / 0.9766 \approx 20.5\%$.
:::

:::answer
≈ 20.5 %. Compare the interrupt-driven 71.7 % from example 04: DMA removes the per-byte interrupt
overhead and leaves only the memory cycles.
:::
::::

::::example{#ex-io-06 level="medium" title="Cycles stolen for a whole block" depth="standard"}
The GATE 2001 disk (byte time 1.2207 µs) transfers one 1 KB sector by DMA with m = 0.1 µs/byte. How much
CPU time is stolen for the sector, and what fraction of the sector's 1250 µs is that?

:::step{why="Stolen time = bytes × memory time per byte."}
$1024 \times 0.1 = 102.4\ \mu s$.
:::

:::step{why="Fraction = 102.4 / 1250."}
$102.4/1250 = 0.08192$, i.e. 8.192 %.
:::

:::answer
102.4 µs stolen, which is 8.192 % ≈ 8.2 % of the sector's transfer time — the CPU runs the other 91.8 %.
:::
::::

:::note{#dma-gate-note title="Why this matters in GATE" depth="quick"}
GATE 2001-b-56-d asks exactly for the 8.2 %. **Common mistakes:** including the interrupt overhead in the
DMA figure (that is the interrupt answer, 41 %); dividing by the sector time in ms instead of µs; or
computing stolen time for the whole disk instead of per byte. The phrase "maximum percentage" in the
question means "assume DMA requests are always granted", so every memory cycle needed is stolen.
:::

### Polling vs interrupt vs DMA: the comparison

:::viz{#compare-viz spec="os-io-systems-compare" mode="animate" depth="standard"}
:::

:::table{#io-techniques title="The three techniques compared" depth="standard"}
| | Polling (programmed I/O) | Interrupt-driven | DMA |
|:--|:--|:--|:--|
| CPU during the device's wait | 100 % spinning on status | free | free |
| CPU per byte moved | 1 register read/write | ISR: interrupt overhead + memory time | only the stolen memory cycle |
| Interrupts per block | 0 (but CPU hostage) | 1 per byte (byte-wise) or 1 per block | 1 per block |
| Best for | very short waits, simple devices | keyboards, mice, medium devices | disks, NICs, graphics — bulk transfer |
| Hardware needed | status register | interrupt line + vector + ISR | DMA engine in the controller |
:::

:::trick{#trick-io-compare title="Pick the technique from the numbers" depth="standard"}
Compute $b$, the wall-clock time per byte, from the disk geometry. Then: if the question says "polling",
CPU = 100 %. If it says "byte-wise interrupt-driven", CPU per byte = $m + h$. If it says "DMA,
cycle stealing, requests granted", CPU per byte = $m$ only. Match the words to the formula before
computing — GATE 2001-b-56 c and d differ by exactly one term ($h$), and the options are built so that
mixing them up picks the wrong answer.
:::

::::example{#ex-io-16 level="gate" title="Both percentages for one disk (GATE 2001-b-56 c+d in one)" depth="standard"}
Disk: 3000 rpm, 16 sectors of 1 KB per track; memory 0.1 µs/byte; interrupt overhead 0.4 µs. Find (c)
the CPU % for byte-wise interrupt-driven transfer and (d) the maximum CPU hold-up % for cycle-stealing
DMA.

:::step{why="Geometry: 20 ms per revolution; 1.25 ms = 1250 µs per sector; byte time = 1250/1024 ≈ 1.2207 µs."}
$b \approx 1.2207\ \mu s$.
:::

:::step{why="(c) Each byte costs the CPU 0.1 + 0.4 = 0.5 µs."}
$100 \times 0.5 / 1.2207 = 40.96\% \approx 41\%$.
:::

:::step{why="(d) DMA steals only the memory cycle: 0.1 µs per byte."}
$100 \times 0.1 / 1.2207 = 8.19\% \approx 8.2\%$.
:::

:::answer
(c) ≈ 41 %, (d) ≈ 8.2 %. Same disk, same bytes — the difference is the per-byte interrupt overhead that
DMA avoids.
:::
::::

::::example{#ex-io-21 level="medium" title="Stolen cycles for a 2 KB block" depth="standard"}
On the GATE 2001 disk (byte time ≈ 1.2207 µs), a 2048-byte block is moved by DMA with m = 0.1 µs/byte.
How much CPU time is stolen, and what fraction of the block's transfer time is that?

:::step{why="Stolen time = bytes × memory time per byte."}
$2048 \\times 0.1 = 204.8\\ \\mu s$.
:::

:::step{why="The block's wall-clock transfer time is 2048 × 1.2207 ≈ 2500 µs, so the fraction is 204.8/2500."}
$204.8 / 2500 = 0.08192$, i.e. 8.192 %.
:::

:::answer
204.8 µs stolen = 8.192 % of the transfer time — the same m/b ratio as one byte, because both scale with the
byte count. The CPU runs the other 91.8 %.
:::
::::

::::example{#ex-io-22 level="gate" title="A disk so fast the CPU cannot keep up byte-wise" depth="standard"}
A disk spins at 10000 rpm with 40 sectors of 1 KB per track. Memory time is 0.05 µs/byte, interrupt
overhead 0.2 µs. Find (a) the CPU % for byte-wise interrupt-driven transfer and (b) the DMA hold-up %.

:::step{why="Revolution: 6 ms; sector: 6/40 = 0.15 ms = 150 µs; byte: 150/1024 ≈ 0.1465 µs."}
$b \\approx 0.1465\\ \\mu s$.
:::

:::step{why="(a) CPU per byte = 0.05 + 0.2 = 0.25 µs, which is MORE than the 0.1465 µs the disk takes per byte."}
$100 \\times 0.25 / 0.1465 \\approx 170.6\\%$ — over 100 %: byte-wise interrupts cannot keep up at all.
:::

:::step{why="(b) DMA steals only the memory cycle: 0.05 µs per byte."}
$100 \\times 0.05 / 0.1465 \\approx 34.1\\%$.
:::

:::answer
(a) ≈ 170.7 % (impossible — the ISR queue would grow without bound), (b) ≈ 34.1 %. Percentages above 100 %
are the tell-tale sign that per-byte servicing is too slow for the device rate; only DMA (or block-wise
transfer) keeps up.
:::
::::

## Device drivers

A shop where every servant speaks a different dialect needs a translator who knows each one. The **device
driver** is that translator: the kernel module that knows one device family's register protocol.

:::definition{#driver-def term="Device driver" depth="standard"}
A **device driver** is the part of the kernel that implements the operations for one class of device:
it translates generic requests ("read block 7 of this device") into the specific sequence of register
writes the controller understands, arms interrupts or DMA, and handles the completion and errors. The
driver presents a uniform interface upward — `open`, `read`, `write`, `ioctl`, `close` — so the rest of
the kernel (and applications) never see the device's quirks. Devices appear as special files in `/dev`,
so `open("/dev/sda")` picks the driver by the file's device number.
:::

:::viz{#driver-viz spec="os-io-systems-driver" mode="animate" depth="standard"}
:::

::::example{#ex-io-08 level="easy" title="What needs a driver? (GATE 2001-a-22 pattern)" depth="quick"}
Which of the following requires a device driver: (A) a CPU register, (B) the cache, (C) main memory,
(D) a disk?

:::step{why="A driver exists to speak to an external DEVICE through a controller. Registers, caches and main memory are inside the CPU/memory hardware — the CPU talks to them directly, no I/O path."}
Only the disk is an I/O device with a controller and commands.
:::

:::step{why="The disk hangs off the bus behind a controller with CONTROL/STATUS/DATA registers — exactly the register protocol a driver speaks."}
open("/dev/sda") dispatches to the disk driver via the device number.
:::

:::answer
(D) the disk. GATE 2001-a-22's answer is D for exactly this reason.
:::
::::

:::note{#driver-gate-note title="Why this matters in GATE" depth="quick"}
GATE 2001-a-22: only the disk requires a device driver. **Common mistake:** picking "cache" or "main
memory" — those are not I/O devices; they sit on the memory bus, not behind a controller with commands.
:::

::::example{#ex-io-23 level="easy" title="Which of these need a device driver?" depth="quick"}
Which of the following need a device driver: (i) a keyboard, (ii) a TLB, (iii) a network card, (iv) the
CPU's program counter?

:::step{why="A driver serves an external device behind a controller with a command protocol: keyboard and NIC qualify."}
(i) and (iii) are I/O devices with controllers.
:::

:::step{why="The TLB and the program counter are CPU-internal hardware — no controller, no command set, no driver."}
(ii) and (iv) are reached by the CPU directly.
:::

:::answer
Only the keyboard and the network card. TLBs, caches, registers and main memory are not I/O devices, so no
driver exists for them (GATE 2001-a-22's trap is exactly this).
:::
::::

::::example{#ex-io-24 level="easy" title="How /dev picks the driver" depth="standard"}
A device file /dev/sda has device number (major 8, minor 0). Explain how an open("/dev/sda") reaches the
right driver.

:::step{why="Every device file carries a device number in its inode; the major number selects the driver, the minor selects the unit."}
open() reads the inode of /dev/sda → (8, 0).
:::

:::step{why="The kernel's device table maps major 8 to the SCSI disk driver, which handles minor 0 = the whole disk."}
The driver's open routine runs with the minor number as its argument.
:::

:::answer
(major, minor) = (8, 0): the major number indexes the kernel's driver table, the minor number tells that
driver which physical unit (here the whole disk) is being opened. This is the name-resolution service of
the kernel I/O subsystem.
:::
::::

::::example{#ex-io-25 level="medium" title="Mapping generic operations to device commands" depth="standard"}
A driver must implement open/read/write/ioctl/close for its device. For a disk controller with registers
DATA, STATUS, CONTROL, what does each generic call translate into?

:::step{why="read/write become a command written to CONTROL (e.g. READ sector n) plus arming the interrupt or DMA."}
read(fd, buf, n) → CONTROL := READ sector n; wait for DONE.
:::

:::step{why="ioctl writes device-specific control values straight into CONTROL; open/close set up and tear down the driver's per-open state."}
ioctl(fd, cmd) → CONTROL := cmd; open/close → driver state only, no device traffic necessarily.
:::

:::answer
The driver is the translator: generic file operations → register writes (CONTROL), data movement (DATA via
CPU or DMA), and completion (STATUS/interrupt). The rest of the kernel never sees these registers.
:::
::::

## The kernel I/O subsystem

Above the drivers sits the **kernel I/O subsystem**, the set of services every device shares. Think of it
as the shop's back office: whatever the device, the same clerks handle naming, storage, ordering,
complaints and security.

:::definition{#kernel-io-subsys term="The kernel I/O subsystem" depth="standard"}
The kernel I/O subsystem sits between the file system / system calls and the device drivers. It provides:
**name resolution** (paths and `/dev` entries → device numbers → drivers), **buffering and caching**
(blocks in memory), **I/O scheduling** (ordering requests to reduce seeks, synchronizing completions),
**error handling** (retries, remapping bad sectors, reporting EIO), **protection** (device files have
permission bits), **spooling** (disk queues for slow shared devices), and the **driver interface**
itself. It transforms a logical request ("read byte 500 of file F") into hardware operations (commands to
a controller, DMA setups, interrupts).
:::

:::viz{#kernel-io-viz spec="os-io-systems-kernel-io" mode="animate" depth="standard"}
:::

The next three sections detail the three services GATE actually examines numerically or conceptually:
buffering, caching, spooling.

::::example{#ex-io-26 level="easy" title="Name resolution in action" depth="standard"}
A process calls open("/dev/sda1", O_RDONLY). What does the kernel I/O subsystem do before any driver code
runs?

:::step{why="The path is resolved component by component through the directory tree to the inode of /dev/sda1."}
/dev/sda1's inode holds the device number (major 8, minor 1).
:::

:::step{why="The kernel sees it is a device file, extracts (major, minor), and dispatches open to the driver registered for major 8."}
Driver table[8].open(minor=1) runs.
:::

:::answer
Path → inode → device number → driver table lookup → driver's open. The driver is chosen by the MAJOR
number; the minor number selects the partition. No driver code runs before this resolution.
:::
::::

::::example{#ex-io-27 level="easy" title="Error handling hides retries" depth="standard"}
A disk command fails twice with an error bit in STATUS, then succeeds on the third try. What does the
calling process see, and what did the kernel do?

:::step{why="The kernel I/O subsystem retries the command itself (here twice) before reporting anything."}
The driver re-issues the command on ERROR.
:::

:::step{why="Only if all retries fail (or the sector is found bad and remapped) does the process see a failure — errno = EIO."}
The process's read() returns success after the third try.
:::

:::answer
The process sees a normal successful read; the kernel silently retried twice. EIO reaches the application
only after the kernel's own retries and remapping are exhausted.
:::
::::

::::example{#ex-io-28 level="medium" title="Protection on a device file" depth="standard"}
The device file /dev/sda has mode 660 (rw-rw----), owner root, group disk. Process P runs as user alice,
who is NOT in group disk. What happens when P calls open("/dev/sda", O_RDWR)?

:::step{why="Device files are ordinary files with permission bits; the check uses exactly one class — alice is 'other' here."}
Other's bits are --- (0), so the open is denied.
:::

:::step{why="The kernel returns -1 with errno = EACCES before any driver code runs."}
Only members of group disk (or root) may open the raw disk.
:::

:::answer
open fails with EACCES: protection in the I/O subsystem is just normal file-permission checking on the
/dev entry. This is why raw-disk access is restricted to privileged users.
:::
::::

::::example{#ex-io-29 level="medium" title="I/O scheduling reorders requests (LOOK)" depth="standard"}
The disk head is at block 20 and the kernel I/O scheduler holds pending requests for blocks 5 and 22, in
that arrival order. Under LOOK (toward higher block numbers first), in what order are they served, what is
the total head movement, and how does it compare with serving them in arrival order?

:::step{why="LOOK services toward higher numbers first: 22, then reverses to 5."}
Order: 22, then 5. Movement = (22−20) + (22−5) = 2 + 17 = 19 blocks.
:::

:::step{why="Arrival order (FCFS) would serve 5 first, then 22: movement = (20−5) + (22−5) = 15 + 17 = 32 blocks."}
FCFS costs 32 blocks here.
:::

:::answer
LOOK: 22 → 5, total 19 blocks, versus 32 blocks in arrival order. The kernel I/O subsystem reorders queued
requests to cut total head movement — the disk-scheduling lesson of this chapter computes these orders.
:::
::::

## Buffering

A ferry that carries one car at a time leaves the dock mostly empty; a ferry with a queue of cars on
both sides stays full. **Buffering** puts a memory area between a fast producer and a slow consumer (or
vice versa) so neither waits for the other.

:::definition{#buffering-def term="Buffer, single/double/circular buffering" depth="standard"}
A **buffer** is a memory area used to hold data while it is being transferred between two places that run
at different speeds. **Single buffering**: one buffer — the device fills it while the CPU processes the
previous contents (read-ahead for input). **Double buffering**: two buffers — the device always has an
empty one to fill while the CPU drains the other, so device and CPU never wait on each other. A
**circular buffer** is an array of buffers used round-robin (the producer/consumer problem of Chapter
3). In the kernel, the buffer cache serves the same role for disk blocks.
:::

:::viz{#single-buf-viz spec="os-io-systems-single-buf" mode="animate" depth="standard"}
:::

The elapsed-time model (Stallings' classic, and GATE 1997-b-74): let $a$ = access time per read, $t$ =
transfer time per record, $p$ = CPU process time per record, $n$ = number of records.

:::trick{#trick-buffer-time title="Elapsed-time formulas for one device, one process" depth="standard"}
With **no buffering**: every record is serial: $n(a + t + p)$.

With **one read-ahead buffer**: the first read is unoverlapped, each later read overlaps the previous
processing, the last processing is unoverlapped:

$$ T_1 = (a + t) + (n - 1)\max(a + t,\ p) + p. $$

With **two buffers**: the device fills one buffer while the CPU works on the other, so after the first
read the two run in parallel. The slower stage sets the pace, and the first read and the last record's
processing still cannot overlap anything:

$$ T_2 = \max\big(n(a + t) + p,\ (a + t) + np\big). $$

This always equals $T_1$. When copying a record out of the buffer takes negligible time (as GATE
questions say), one read-ahead buffer is free again the moment processing starts, so every read already
overlaps the previous record's processing; a second buffer has nothing left to hide. Double buffering
pays off when the CPU works on the record **inside** the buffer (or the copy takes real time): with one
buffer the device must then wait until processing ends, with two it fills the other buffer meanwhile.
(A common slip is $\max(n(a+t),\ (a+t)+np)$, which forgets the last record's processing.)

With **blocking factor** $k$ (k records per block, block transfer $kt$): replace $t$ by $kt$ and $n$ by
$n/k$ blocks, and the last block's processing $kp$ is unoverlapped with one buffer. Worked use: GATE
1997-b-74 with $a = 10$, $t = 4$, $p = 3$, $n = 1000$: $T_0 = 17000$ ms, $T_1 = 14 + 999\times14 + 3 =
14003$ ms, $T_2 = \max(14000 + 3,\ 3014) = 14003$ ms (no gain: the device is the bottleneck); with
$k = 2$: $500\times18 + 6 = 9006$ ms.
:::

::::example{#ex-io-09 level="medium" title="No buffering (GATE 1997-b-74-a pattern)" depth="standard"}
500 records of 1000 B each are read from a device with access time 5 ms and transfer rate 200,000 B/s;
the CPU needs 2 ms per record. No buffering. Find the elapsed time.

:::step{why="Transfer per record = 1000/200000 s = 5 ms. Serial cost per record = 5 + 5 + 2 = 12 ms."}
Total = $500 \times 12 = 6000$ ms.
:::

:::step{why="Without a buffer nothing overlaps: the device access, the transfer and the processing all happen one after another per record."}
Access dominates here (5 ms of the 12 ms), which is why blocking beats buffering in this family.
:::

:::answer
6 s. Every record pays the access time again — access dominates, which is why blocking (fewer
accesses) beats buffering (overlap) in these questions.
:::
::::

::::example{#ex-io-10 level="gate" title="One read-ahead buffer (GATE 1997-b-74-b pattern)" depth="standard"}
Same device and records as example 09, but now one buffer always reads ahead. Find the elapsed time.

:::step{why="Each read takes a + t = 10 ms; processing is 2 ms. Since 10 > 2, reads dominate the overlap."}
$T_1 = 10 + 499 \times 10 + 2 = 5002$ ms.
:::

:::step{why="The device reads record i+1 into the buffer while the CPU processes record i; the slower side sets the pace."}
Reads (10 ms) are the bottleneck, so the formula charges max(10, 2) = 10 per step.
:::

:::answer
5.002 s — down from 6 s, but barely: the device (10 ms per read) is the bottleneck, not the CPU (2 ms).
Buffering only helps when the two sides are comparable.
:::
::::

::::example{#ex-io-11 level="gate" title="Blocking factor 4 (GATE 1997-b-74-c pattern)" depth="standard"}
Same device and 500 records, but records are packed 4 per block and one buffer reads ahead. Find the
elapsed time.

:::step{why="One block = 4000 B, transfer = 4000/200000 s = 20 ms; one access+block read = 5 + 20 = 25 ms; 125 blocks."}
$T = 25 + 124 \times \max(25, 8) + 8 = 25 + 124 \times 25 + 8$.
:::

:::step{why="Packing 4 records per block cuts the number of accesses from 500 to 125 — the 5 ms access is paid 125 times, not 500."}
Blocking trades transfer time for far fewer accesses.
:::

:::answer
3133 ms = 3.133 s. Four times fewer accesses — the 5 ms access time is paid 125 times instead of 500.
:::
::::

::::example{#ex-io-12 level="medium" title="Double buffering when the CPU is the bottleneck" depth="standard"}
A device has access 1 ms and transfers a record in 1 ms; the CPU needs 5 ms per record; 100 records.
Compare no buffering, one buffer, two buffers.

:::step{why="No buffering: 100 x (1+1+5) = 700 ms. One buffer: reads (2 ms) overlap processing (5 ms), so processing dominates: 2 + 99 x 5 + 5 = 502 ms."}
$T_0 = 700$ ms, $T_1 = 502$ ms.
:::

:::step{why="Two buffers: max(100 x 2, 2 + 100 x 5) = max(200, 502) = 502 ms — same as one buffer here, because the CPU is the bottleneck either way."}
$T_2 = 502$ ms.
:::

:::answer
700, 502, 502 ms. With a negligible copy out of the buffer, one read-ahead buffer already overlaps every
read with processing, so a second buffer changes nothing, whichever stage is slower. Double buffering
helps only when the record is processed inside the buffer, so that one buffer would make the device wait.
:::
::::

:::viz{#buf-types-viz spec="os-io-systems-buf-types" mode="animate" depth="standard"}
:::

::::example{#ex-io-30 level="medium" title="Double buffering when the device is the bottleneck" depth="standard"}
A device has access 8 ms and transfers a record in 2 ms; the CPU needs 4 ms per record; 200 records.
Compare no buffering, one buffer, two buffers.

:::step{why="No buffering: 200 × (8+2+4) = 2800 ms, all serial."}
$T_0 = 2800$ ms.
:::

:::step{why="One buffer: reads (10 ms) overlap processing (4 ms), so reads dominate: 10 + 199 × 10 + 4 = 2004 ms."}
$T_1 = 2004$ ms.
:::

:::step{why="Two buffers: the device still needs 10 ms per read, so record 200 arrives at 200 × 10 = 2000 ms and is processed by 2004 ms. max(200 × 10 + 4, 10 + 200 × 4) = max(2004, 810) = 2004 ms."}
$T_2 = 2004$ ms.
:::

:::answer
2800 → 2004 → 2004 ms. Here the device (10 ms per read) is the bottleneck, so a second buffer buys nothing:
the reads cannot go faster, and the last record's 4 ms of processing always comes after its read. With a
negligible copy, one buffer had already hidden all the processing behind the reads.
:::
::::

::::example{#ex-io-31 level="gate" title="Blocking factor 4 on the GATE 1997 device" depth="standard"}
Same device as GATE 1997-b-74 (a = 10 ms, t = 4 ms, p = 3 ms, n = 1000 records), but records are packed
4 per block and one buffer reads ahead. Find the elapsed time.

:::step{why="One block = 4 records, transfer = 16 ms; one access + block read = 10 + 16 = 26 ms; 250 blocks; last block's processing = 12 ms."}
$T = 26 + 249 \\times \\max(26, 12) + 12$.
:::

:::step{why="Since 26 > 12, the device dominates every step."}
$T = 26 + 249 \\times 26 + 12 = 26 + 6474 + 12 = 6512$ ms.
:::

:::answer
6512 ms = 6.512 s — better than bf=2 (9.006 s) and far better than no blocking (17 s): each access now serves
4 records instead of 2.
:::
::::

:::note{#buffering-gate-note title="Why this matters in GATE" depth="quick"}
GATE 1997-b-74 is the model: compute transfer time per record first, then apply the formula for the
strategy asked. **Common mistakes:** forgetting the final unoverlapped processing time (14.003 s vs
14.000 s); treating the access time as overlap-able (it is part of every read); using blocking factor on
top of no buffering.
:::

## Caching (the buffer cache)

Buffering smooths ONE transfer; **caching** removes whole transfers. The kernel keeps a **buffer cache**
of recently used disk blocks in memory; a read of a cached block is a memory access, not a disk access.

:::definition{#cache-def term="Buffer cache and hit ratio" depth="standard"}
The **buffer cache** holds copies of disk blocks in memory. A read checks the cache first: on a **hit**
it costs memory time $m$; on a **miss** it costs a full disk access $d$ and the block is then cached. With
hit ratio $h$, the average access time is $h\,m + (1-h)\,d$ — the same weighted-average pattern as the
TLB's EMAT.
:::

:::viz{#cache-viz spec="os-io-systems-cache" mode="animate" depth="standard"}
:::

::::example{#ex-io-13 level="medium" title="Average access time of a block cache" depth="standard"}
A file system caches disk blocks in memory. Hit ratio is 0.8, a memory access takes 0.05 ms and a disk
access takes 8 ms. What is the average read time? What hit ratio would make the average 1 ms?

:::step{why="Weighted average: 0.8 x 0.05 + 0.2 x 8."}
$0.04 + 1.6 = 1.64$ ms.
:::

:::step{why="Solve h x 0.05 + (1-h) x 8 = 1 for h."}
$8 - 7.95h = 1 \Rightarrow h = 7/7.95 \approx 0.88$.
:::

:::answer
1.64 ms on average; a hit ratio of about 0.88 is needed to reach 1 ms. Even a modest cache turns an 8 ms
disk read into a ~1.6 ms average.
:::
::::

::::example{#ex-io-32 level="medium" title="Cache average with a high hit ratio" depth="standard"}
A block cache has hit ratio 0.9, memory access 0.1 ms, disk access 10 ms. What is the average read time?

:::step{why="Weighted average: 0.9 × 0.1 + 0.1 × 10."}
$0.09 + 1.0 = 1.09$ ms.
:::

:::step{why="Compare with always hitting the disk (10 ms): the cache cuts the average by a factor of ~9."}
$10 / 1.09 \\approx 9.2$.
:::

:::answer
1.09 ms on average — the same weighted-average (EMAT) pattern as the TLB.
:::
::::

::::example{#ex-io-33 level="medium" title="Hit ratio needed for a target average" depth="standard"}
A cache has memory access 0.1 ms and disk access 10 ms. What hit ratio makes the average access time 2 ms?

:::step{why="Solve h × 0.1 + (1−h) × 10 = 2, i.e. 10 − 9.9h = 2."}
$h = 8 / 9.9 \\approx 0.808$.
:::

:::step{why="Set up the weighted average with unknown h and collect terms: h×0.1 + 10 − 10h = 2."}
$10 - 9.9h = 2$.
:::

:::answer
A hit ratio of about 0.808 (≈ 81 %). Even a large disk latency can be tamed if most reads hit.
:::
::::

::::example{#ex-io-34 level="easy" title="Cache average with a lower hit ratio" depth="quick"}
A block cache has hit ratio 0.7, memory access 0.2 ms, disk access 20 ms. What is the average read time?

:::step{why="Weighted average: 0.7 × 0.2 + 0.3 × 20."}
$0.14 + 6.0 = 6.14$ ms.
:::

:::step{why="The miss share is 1 − 0.7 = 0.3, and misses cost the full 20 ms disk access."}
Average = hit×mem + miss×disk — never an unweighted average.
:::

:::answer
6.14 ms — with only 70 % hits the slow disk still dominates the average.
:::
::::

:::note{#cache-gate-note title="Why this matters in GATE" depth="quick"}
Cache questions (e.g. GATE 2016-2) give a miss-rate curve and ask for average latency: average =
hit×mem + miss×disk, computed per point. **Common mistake:** averaging the latencies instead of
weighting by the hit ratio.
:::

## Spooling

One line printer, fifty students, everyone's program wants to print at 5 pm. If each program waited
for the printer, every terminal would freeze for minutes. **Spooling** fixes this with a disk queue.

:::definition{#spooling-def term="Spooling (SPOOL)" depth="standard"}
**Spooling** (Simultaneous Peripheral Operations On-Line) means: output for a slow, shared, single-copy
device (a line printer, a plotter) is written to a file on disk first — a fast operation — and the
application continues immediately. A daemon later feeds the spooled files to the device one at a time, in
order. Input can be spooled the same way. Spooling lets many processes "use" the one physical device
concurrently.
:::

:::viz{#spool-viz spec="os-io-systems-spooling" mode="animate" depth="standard"}
:::

::::example{#ex-io-14 level="easy" title="Spooling a print queue" depth="quick"}
Three jobs of 100, 50 and 200 pages are submitted to a spooled line printer that prints 10 ms per page.
Disk writes to the spool are negligible. When does the last page come out?

:::step{why="The printer works through the queue at 10 ms per page; total pages = 350."}
$350 \times 10 = 3500$ ms.
:::

:::step{why="Each submitter was freed after only its disk write to the spool, not after the 3.5 s of printing."}
That decoupling is the whole point of spooling.
:::

:::answer
3.5 s after the first page starts — and each submitter was freed after only its disk write, not after
3.5 s of waiting. That is the point of spooling.
:::
::::

::::example{#ex-io-35 level="easy" title="Spooling four print jobs" depth="quick"}
Four jobs of 25, 75, 50 and 150 pages are submitted to a spooled printer that prints 4 ms per page. Disk
writes to the spool are negligible. When does the last page come out?

:::step{why="Total pages = 25+75+50+150 = 300; the printer works through them at 4 ms each."}
$300 \\times 4 = 1200$ ms.
:::

:::step{why="The daemon prints the spooled files one at a time in submission order, so the last page is simply the last page of the queue."}
Order does not change the total: sum(pages) × per-page time.
:::

:::answer
1200 ms = 1.2 s after printing starts — and each submitter returned after only its disk write.
:::
::::

::::example{#ex-io-36 level="medium" title="What spooling saves the submitter" depth="standard"}
A 200-page job is submitted to a line printer printing 10 ms per page. With spooling (disk write
negligible) vs without, how long does the submitting process wait before it can continue?

:::step{why="Without spooling the process waits for the printer: 200 × 10 ms = 2000 ms."}
Direct: 2000 ms of waiting.
:::

:::step{why="With spooling the kernel writes the output to a disk file and returns immediately."}
Spooled: ≈ 0 ms (one disk write).
:::

:::answer
2000 ms → ≈ 0 ms for the submitter; the daemon prints the job in the background. That is the entire point
of spooling.
:::
::::

::::example{#ex-io-37 level="easy" title="Which devices are spooled?" depth="quick"}
Which of these are typically spooled: (i) a line printer shared by many jobs, (ii) the swap area of a
virtual memory system, (iii) a plotter, (iv) an interactive keyboard?

:::step{why="Spooling targets slow, shared, single-copy peripheral devices: printer and plotter qualify."}
(i) and (iii) are spooled.
:::

:::step{why="Swap space is paging (virtual memory), and a keyboard is interactive input — neither is spooled."}
(ii) and (iv) are not.
:::

:::answer
The line printer and the plotter (GATE 1992-a-2-xii: the shared line printer is the spooled device).
:::
::::

:::note{#spooling-gate-note title="Why this matters in GATE" depth="quick"}
GATE 1992-a-2-xii: which is a spooled device? Answer: a line printer shared by many jobs. **Common
mistake:** picking "the secondary memory device in a virtual memory system" — that is swapping/paging,
not spooling; spooling is specifically about slow peripheral devices and disk queues.
:::

## Blocking vs non-blocking I/O

Two contracts for the same read. Think of ordering food: **blocking** is standing at the counter until
your order is ready; **non-blocking** is getting a buzzer and coming back when it vibrates; the buzzer
version still makes you wait before eating, it just doesn't make you STAND there.

:::definition{#blocking-io-def term="Blocking vs non-blocking vs asynchronous I/O" depth="standard"}
A **blocking** read: if no data is ready, the kernel moves the process to the **blocked** state; the CPU
runs other processes; when the device interrupts with the data, the process is woken to **ready** and
later resumes, and `read()` returns the data. A **non-blocking** read (the fd was opened with
`O_NONBLOCK`): `read()` returns immediately — with the data if ready, or with −1 and `errno = EAGAIN`
("try again") if not. **Asynchronous** I/O goes further: the call returns immediately and the kernel
delivers a notification (signal or completion callback) when the data has actually arrived in the
caller's buffer. Blocking and non-blocking both return only when the operation is complete; asynchronous
returns before it completes. `poll()`/`select()`/`epoll` are the middle tools: they block the process
until ANY of several fds is ready, without moving data.
:::

:::viz{#blocking-viz spec="os-io-systems-blocking" mode="animate" depth="standard"}
:::

The three small programs below show the two contracts with real POSIX calls. They are complete; the
check compiles them with gcc and asserts their exact output.

**Program 1 — a blocking read on a pipe.** The child writes; the parent's `read()` blocks until the data
arrives:

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int main(void) {
    int fd[2];
    pipe(fd);
    pid_t pid = fork();
    if (pid == 0) {                 /* child: writer */
        close(fd[0]);
        write(fd[1], "hello", 5);
        close(fd[1]);
    } else {                       /* parent: blocking reader */
        close(fd[1]);
        char buf[16] = {0};
        ssize_t n = read(fd[0], buf, 15);   /* blocks until child writes */
        close(fd[0]);
        waitpid(pid, NULL, 0);
        printf("child said: %s (read %zd bytes)\n", buf, n);
    }
    return 0;
}
```

```text
child said: hello (read 5 bytes)
```

**Program 2 — a non-blocking read returns EAGAIN.** Same pipe, but the read end has `O_NONBLOCK` set and
nobody wrote anything:

```c
#include <stdio.h>
#include <unistd.h>
#include <fcntl.h>
#include <errno.h>
#include <string.h>
int main(void) {
    int fd[2];
    pipe(fd);
    int flags = fcntl(fd[0], F_GETFL);
    fcntl(fd[0], F_SETFL, flags | O_NONBLOCK);   /* non-blocking read end */
    char buf[16];
    ssize_t n = read(fd[0], buf, 15);            /* empty pipe: no waiting */
    printf("non-blocking read on empty pipe: %zd (%s)\n",
           n, n < 0 ? strerror(errno) : "ok");
    return 0;
}
```

```text
non-blocking read on empty pipe: -1 (Resource temporarily unavailable)
```

**Program 3 — poll() waits for readiness without moving data.** The parent polls the pipe; the child
writes one byte:

```c
#include <stdio.h>
#include <unistd.h>
#include <poll.h>
#include <sys/wait.h>
int main(void) {
    int fd[2];
    pipe(fd);
    pid_t pid = fork();
    if (pid == 0) {
        close(fd[0]);
        write(fd[1], "x", 1);
        close(fd[1]);
    } else {
        close(fd[1]);
        struct pollfd pfd = { fd[0], POLLIN, 0 };
        int r = poll(&pfd, 1, 5000);             /* wait up to 5 s for data */
        char c = 0;
        if (r > 0 && (pfd.revents & POLLIN)) read(fd[0], &c, 1);
        waitpid(pid, NULL, 0);
        printf("poll returned %d, POLLIN=%d, byte=%c\n", r, pfd.revents & POLLIN, c);
    }
    return 0;
}
```

```text
poll returned 1, POLLIN=1, byte=x
```

::::example{#ex-io-15 level="medium" title="Tracing blocking vs non-blocking" depth="standard"}
A process calls `read(fd, buf, 10)` on an empty pipe whose fd is blocking; later the same call with
`O_NONBLOCK` set. Describe the process's states in each case.

:::step{why="Blocking: no data, so the kernel parks the process."}
running → blocked (waiting on the pipe); the writer's write() triggers an interrupt that wakes it:
blocked → ready → running, and read returns the bytes.
:::

:::step{why="Non-blocking: the call never waits."}
running throughout; read returns −1 immediately with errno = EAGAIN.
:::

:::answer
Blocking trades the process's waiting time for zero CPU; non-blocking trades a failed return for zero
waiting. poll() gives the middle ground: block until ready, then read.
:::
::::

::::example{#ex-io-38 level="medium" title="What poll() actually does" depth="standard"}
A process has three open pipes and wants to read from whichever gets data first. It calls
poll(fds, 3, 5000). Describe what poll does and what it does NOT do.

:::step{why="poll() blocks the process until at least one fd is ready (or 5 s elapse); it returns the count of ready fds and sets revents."}
Here it returned 1 with POLLIN set on one pipe (see Program 3's output).
:::

:::step{why="poll() moves NO data — after it returns, the process still calls read() itself."}
The read of the byte happens separately.
:::

:::answer
poll() = "sleep until one of these fds is ready, then tell me which" — a readiness wait, not a data
transfer. It combines blocking (no CPU burned) with non-blocking reads (the actual read never waits).
:::
::::

::::example{#ex-io-39 level="medium" title="Non-blocking vs asynchronous: both return early" depth="standard"}
A process issues a read in two ways: (i) the fd has O_NONBLOCK, (ii) an asynchronous aio_read with a
completion callback. In each case, when does the call return and when does the process get the data?

:::step{why="Non-blocking: the call returns immediately — with the data if it was ready, else −1/EAGAIN; the process must retry until it succeeds."}
Return: at once. Data: only on a later successful retry.
:::

:::step{why="Asynchronous: the call returns immediately and the kernel later delivers the data into the buffer plus a completion notification (callback/signal)."}
Return: at once. Data: delivered later, by the kernel, into the caller's buffer.
:::

:::answer
Both return before the operation completes, but non-blocking still hands the data over only when a retry
finds it ready, while asynchronous completes the transfer itself and just notifies. Blocking is the odd one
out: it returns only when the data is already there.
:::
::::

::::example{#ex-io-40 level="easy" title="An EAGAIN retry loop" depth="quick"}
A process reads a pipe whose fd has O_NONBLOCK. The first two read() calls return −1/EAGAIN; the third,
after the writer wrote, returns 5 bytes. Trace the process's states and returns.

:::step{why="Each EAGAIN return is immediate: the process stays running and simply retries."}
running → read() → −1, errno=EAGAIN → running → read() → −1, errno=EAGAIN.
:::

:::step{why="The third call finds data ready and returns it at once — still no blocking anywhere."}
running → read() → 5 bytes.
:::

:::answer
running throughout; returns −1/EAGAIN, −1/EAGAIN, then 5. Non-blocking I/O turns waiting into retrying —
which is why poll() exists: be told when a retry would succeed.
:::
::::

:::note{#io-redir title="I/O redirection" depth="quick"}
GATE 1997-a-22: I/O redirection can be employed to use an existing file as the input of a program (answer
B) — the shell's `<` and `>` just replace fd 0/1 with the file's fd before exec, so the program's
read()/write() go to the file without the program knowing. It does not rename the file (A) and is not
itself a pipe (C).
:::

:::note{#blocking-gate-note title="Why this matters in GATE" depth="quick"}
Conceptual questions ask: blocking read on no data → the process blocks (no CPU burned); non-blocking →
returns EAGAIN at once; redirection → existing file as stdin/stdout. **Common mistake:** saying a
non-blocking call "fails" — it returns −1 with EAGAIN, which is a normal, retryable result, not an error
of the device.
:::

## GATE questions on this lesson

Each question below says what it tests and which part of the lesson to revise. The numeric ones have
their own animated walkthrough — watch it before you try the question.

**Spooled devices** — tests the spooling definition; revise "Spooling":

:::pyq{id="cse-1992-a-2-xii" tests="spooling-def,spooling-gate-note" depth="standard"}
:::

**I/O redirection** — tests what redirection does (file as stdin); revise the note "I/O redirection":

:::pyq{id="cse-1997-a-22" tests="io-redir,blocking-io-def" depth="standard"}
:::

**Elapsed time, no buffering** — tests the serial formula $n(a+t+p)$; revise "Buffering" and the
trick. The walkthrough derives all three parts:

:::viz{#pyq-1997-viz spec="os-io-systems-pyq-1997" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1997-b-74-a" tests="buffering-def,trick-buffer-time,ex-io-09" depth="standard"}
:::

**Elapsed time, one read-ahead buffer** — tests $T_1$; revise the single-buffer formula:

:::pyq{id="cse-1997-b-74-b" tests="buffering-def,trick-buffer-time,ex-io-10,single-buf-viz" depth="standard"}
:::

**Elapsed time, blocking factor 2** — tests packing records per block; revise the blocking-factor part:

:::pyq{id="cse-1997-b-74-c" tests="buffering-def,trick-buffer-time,ex-io-11" depth="standard"}
:::

**What requires a device driver** — tests the driver definition; revise "Device drivers":

:::pyq{id="cse-2001-a-22" tests="driver-def,driver-gate-note,ex-io-08" depth="standard"}
:::

**CPU % for byte-wise interrupt-driven I/O** — tests $(m+h)/b$; revise "Interrupt-driven I/O" and the
trick. The walkthrough derives 41 %:

:::viz{#pyq-2001c-viz spec="os-io-systems-pyq-2001c" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-b-56-c" tests="interrupt-def,trick-io-compare,trick-dma-pct,ex-io-04,interrupt-gate-note" depth="standard"}
:::

**Maximum CPU hold-up for cycle-stealing DMA** — tests $m/b$; revise "DMA and cycle stealing". The
walkthrough derives 8.2 %:

:::viz{#pyq-2001d-viz spec="os-io-systems-pyq-2001d" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-b-56-d" tests="dma-def,cycle-stealing-def,trick-dma-pct,ex-io-05,ex-io-06,dma-gate-note" depth="standard"}
:::

## Practice

Our own questions in GATE formats: concepts first, then the numerical patterns.

:::practice{id="nx-os-07-04-q01" depth="standard"}
:::

:::practice{id="nx-os-07-04-q02" depth="standard"}
:::

:::practice{id="nx-os-07-04-q03" depth="standard"}
:::

:::practice{id="nx-os-07-04-q04" depth="standard"}
:::

:::practice{id="nx-os-07-04-q05" depth="standard"}
:::

:::practice{id="nx-os-07-04-q06" depth="standard"}
:::

:::practice{id="nx-os-07-04-q07" depth="standard"}
:::

:::practice{id="nx-os-07-04-q08" depth="standard"}
:::

:::practice{id="nx-os-07-04-q09" depth="standard"}
:::

:::practice{id="nx-os-07-04-q10" depth="standard"}
:::

:::practice{id="nx-os-07-04-q11" depth="standard"}
:::

:::practice{id="nx-os-07-04-q12" depth="standard"}
:::

:::practice{id="nx-os-07-04-q13" depth="standard"}
:::

:::practice{id="nx-os-07-04-q14" depth="standard"}
:::

:::practice{id="nx-os-07-04-q15" depth="standard"}
:::

:::practice{id="nx-os-07-04-q16" depth="standard"}
:::

:::practice{id="nx-os-07-04-q17" depth="standard"}
:::

:::practice{id="nx-os-07-04-q18" depth="standard"}
:::

:::practice{id="nx-os-07-04-q19" depth="standard"}
:::

:::practice{id="nx-os-07-04-q20" depth="standard"}
:::

:::practice{id="nx-os-07-04-q21" depth="standard"}
:::

:::practice{id="nx-os-07-04-q22" depth="standard"}
:::

:::practice{id="nx-os-07-04-q23" depth="standard"}
:::

:::practice{id="nx-os-07-04-q24" depth="standard"}
:::

:::practice{id="nx-os-07-04-q25" depth="standard"}
:::

:::practice{id="nx-os-07-04-q26" depth="standard"}
:::

:::practice{id="nx-os-07-04-q27" depth="standard"}
:::

:::practice{id="nx-os-07-04-q28" depth="standard"}
:::

:::practice{id="nx-os-07-04-q29" depth="standard"}
:::

:::practice{id="nx-os-07-04-q30" depth="standard"}
:::

:::practice{id="nx-os-07-04-q31" depth="standard"}
:::

:::practice{id="nx-os-07-04-q32" depth="standard"}
:::

:::practice{id="nx-os-07-04-q33" depth="standard"}
:::

:::practice{id="nx-os-07-04-q34" depth="standard"}
:::

:::practice{id="nx-os-07-04-q35" depth="standard"}
:::

:::practice{id="nx-os-07-04-q36" depth="standard"}
:::

:::practice{id="nx-os-07-04-q37" depth="standard"}
:::

:::practice{id="nx-os-07-04-q38" depth="standard"}
:::

:::practice{id="nx-os-07-04-q39" depth="standard"}
:::

:::practice{id="nx-os-07-04-q40" depth="standard"}
:::

:::practice{id="nx-os-07-04-q41" depth="standard"}
:::

:::practice{id="nx-os-07-04-q42" depth="standard"}
:::

:::practice{id="nx-os-07-04-q43" depth="standard"}
:::

:::practice{id="nx-os-07-04-q44" depth="standard"}
:::

:::practice{id="nx-os-07-04-q45" depth="standard"}
:::

:::practice{id="nx-os-07-04-q46" depth="standard"}
:::

:::practice{id="nx-os-07-04-q47" depth="standard"}
:::

:::practice{id="nx-os-07-04-q48" depth="standard"}
:::

:::practice{id="nx-os-07-04-q49" depth="standard"}
:::

:::practice{id="nx-os-07-04-q50" depth="standard"}
:::

:::practice{id="nx-os-07-04-q51" depth="standard"}
:::

:::practice{id="nx-os-07-04-q52" depth="standard"}
:::

:::practice{id="nx-os-07-04-q53" depth="standard"}
:::

:::practice{id="nx-os-07-04-q54" depth="standard"}
:::

:::practice{id="nx-os-07-04-q55" depth="standard"}
:::

:::practice{id="nx-os-07-04-q56" depth="standard"}
:::

:::practice{id="nx-os-07-04-q57" depth="standard"}
:::

:::practice{id="nx-os-07-04-q58" depth="standard"}
:::

:::practice{id="nx-os-07-04-q59" depth="standard"}
:::

:::practice{id="nx-os-07-04-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **I/O hardware:** the CPU talks only to the device **controller's registers** (data, status, control) —
  memory-mapped I/O or port-mapped; DMA moves whole blocks through the controller's buffer.
- **Polling:** the CPU spins on the status register — 100 % busy during the wait; fine only for very
  short waits.
- **Interrupt-driven:** the CPU is free during the wait; each ISR costs the interrupt overhead $h$ plus
  memory time $m$ — per byte if byte-wise: CPU % = $(m+h)/b \times 100$ (GATE 2001-b-56-c ≈ 41 %).
- **DMA cycle stealing:** the controller steals one memory cycle per byte; CPU hold-up = $m/b \times 100$
  (GATE 2001-b-56-d ≈ 8.2 %); one interrupt per block. Byte time $b$ = revolution time ÷ sectors per track
  ÷ bytes per sector, i.e. $b = \\frac{60000/\\text{rpm}}{\\text{sectors}} \\times \\frac{1000}{\\text{sector bytes}}$ µs.
- **Device driver:** the kernel module speaking one device's register protocol; only real I/O devices
  (disk) need one — registers, cache, main memory do not (GATE 2001-a-22).
- **Kernel I/O subsystem:** name resolution, buffer cache, I/O scheduling, error handling, protection,
  spooling, driver interface — it turns logical requests into hardware operations.
- **Buffering:** one read-ahead buffer gives $T_1 = (a+t) + (n-1)\max(a+t, p) + p$; two buffers give
  $\max(n(a+t)+p,\ a+t+np)$, the same as one buffer when the copy out is negligible; no buffering gives $n(a+t+p)$. Blocking factor $k$ pays the access $a$ once
  per $k$ records (GATE 1997-b-74: 17 s, 14.003 s, 9.006 s).
- **Cache:** average access = hit×memory + miss×disk.
- **Spooling:** slow shared devices (line printer) get a disk queue; submit returns after the disk write
  (GATE 1992-a-2-xii).
- **Blocking vs non-blocking:** blocking parks the process until the interrupt wakes it; non-blocking
  (`O_NONBLOCK`) returns −1/EAGAIN at once; async returns before completion; `poll()` waits for
  readiness. Redirection plugs a file into fd 0/1 (GATE 1997-a-22).
:::
