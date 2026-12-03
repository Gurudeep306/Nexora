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
underneath the disk. The disk-scheduling lesson (Lesson 3) decides the ORDER of requests; this lesson
explains how a request actually becomes spinning platters and bytes in memory. Prerequisites from other
subjects: interrupts and DMA were introduced in Computer Organisation (coa); blocking vs non-blocking
builds on the process states of Chapter 1.

:::table{#radar title="GATE radar: I/O systems and drivers" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 8 (1992, 1997 ×4, 2001 ×3) |
| Marks | 3 one-mark (1992 MSQ, 1997-a-22, 2001-a-22); 2 two-mark FILL (1997-b-74 a/b); 2 two-mark FILL (b-74-c is 2 marks); 2001-b-56 c/d are parts of a 5-mark DESC |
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

:::answer
Both are defensible, but if the CPU has nothing else to do, polling at 20 µs is simpler and cheaper than
a 5 µs interrupt dance. The rule of thumb: poll when the wait is shorter than (or comparable to) the
interrupt overhead; interrupt when the wait is long. GATE never asks this numerically — it asks the
opposite: that polling during a LONG wait wastes the whole CPU.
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

:::answer
(D) the disk. GATE 2001-a-22's answer is D for exactly this reason.
:::
::::

:::note{#driver-gate-note title="Why this matters in GATE" depth="quick"}
GATE 2001-a-22: only the disk requires a device driver. **Common mistake:** picking "cache" or "main
memory" — those are not I/O devices; they sit on the memory bus, not behind a controller with commands.
:::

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

With **two buffers**: device and CPU run fully in parallel after the first read:

$$ T_2 = \max\big(n(a + t),\ (a + t) + np\big). $$

With **blocking factor** $k$ (k records per block, block transfer $kt$): replace $t$ by $kt$ and $n$ by
$n/k$ blocks, and the last block's processing $kp$ is unoverlapped with one buffer. Worked use: GATE
1997-b-74 with $a = 10$, $t = 4$, $p = 3$, $n = 1000$: $T_0 = 17000$ ms, $T_1 = 14 + 999\times14 + 3 =
14003$ ms, $T_2 = \max(14000, 3014) = 14000$ ms; with $k = 2$: $500\times18 + 6 = 9006$ ms.
:::

::::example{#ex-io-09 level="medium" title="No buffering (GATE 1997-b-74-a pattern)" depth="standard"}
500 records of 1000 B each are read from a device with access time 5 ms and transfer rate 200,000 B/s;
the CPU needs 2 ms per record. No buffering. Find the elapsed time.

:::step{why="Transfer per record = 1000/200000 s = 5 ms. Serial cost per record = 5 + 5 + 2 = 12 ms."}
Total = $500 \times 12 = 6000$ ms.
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
700, 502, 502 ms. Double buffering helps only when the DEVICE would otherwise wait for the CPU; when
the CPU is slower, one buffer already achieves full overlap.
:::
::::

:::viz{#buf-types-viz spec="os-io-systems-buf-types" mode="animate" depth="standard"}
:::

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

:::answer
3.5 s after the first page starts — and each submitter was freed after only its disk write, not after
3.5 s of waiting. That is the point of spooling.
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

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **I/O hardware:** the CPU talks only to the device **controller's registers** (data, status, control) —
  memory-mapped I/O or port-mapped; DMA moves whole blocks through the controller's buffer.
- **Polling:** the CPU spins on the status register — 100 % busy during the wait; fine only for very
  short waits.
- **Interrupt-driven:** the CPU is free during the wait; each ISR costs the interrupt overhead $h$ plus
  memory time $m$ — per byte if byte-wise: CPU % = $(m+h)/b \times 100$ (GATE 2001-b-56-c ≈ 41 %).
- **DMA cycle stealing:** the controller steals one memory cycle per byte; CPU hold-up = $m/b \times 100$
  (GATE 2001-b-56-d ≈ 8.2 %); one interrupt per block. Byte time $b$ = (60000/rpm)/(sectors/track) in µs
  ÷ sector bytes.
- **Device driver:** the kernel module speaking one device's register protocol; only real I/O devices
  (disk) need one — registers, cache, main memory do not (GATE 2001-a-22).
- **Kernel I/O subsystem:** name resolution, buffer cache, I/O scheduling, error handling, protection,
  spooling, driver interface — it turns logical requests into hardware operations.
- **Buffering:** one read-ahead buffer gives $T_1 = (a+t) + (n-1)\max(a+t, p) + p$; two buffers give
  $\max(n(a+t), a+t+np)$; no buffering gives $n(a+t+p)$. Blocking factor $k$ pays the access $a$ once
  per $k$ records (GATE 1997-b-74: 17 s, 14.003 s, 9.006 s).
- **Cache:** average access = hit×memory + miss×disk.
- **Spooling:** slow shared devices (line printer) get a disk queue; submit returns after the disk write
  (GATE 1992-a-2-xii).
- **Blocking vs non-blocking:** blocking parks the process until the interrupt wakes it; non-blocking
  (`O_NONBLOCK`) returns −1/EAGAIN at once; async returns before completion; `poll()` waits for
  readiness. Redirection plugs a file into fd 0/1 (GATE 1997-a-22).
:::
