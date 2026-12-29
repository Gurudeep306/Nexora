---
id: disk-scheduling
subject: os
chapter: files-disks-io
title: "Disk structure and disk scheduling"
order: 3
prerequisites: []
pyq_topics: [os/files]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every capacity, time, rate, arm path and total head movement is computed by content/gate-notes/_checks/os/oslib_c7_03.py and re-checked in ch7_l03_disk-scheduling.py (all PYQ keys and practice answers re-derived there)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 10: 10.1 mass-storage structure; 10.2 disk structure (platters, heads, cylinders, sectors, formatting); access time = seek + rotational latency + transfer; 10.4 disk scheduling (FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., ch. 5 sec. 5.4: disk hardware, CHS addressing, formatting overhead and track skew, disk arm scheduling algorithms and their trade-offs."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., ch. 11 sec. 11.3: disk scheduling algorithms, performance vs service variance, non-linearity of seek time from arm inertia."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, ch. 37 (hard disk drives): platters, tracks, sectors, spindle rotation, seek vs rotation vs transfer, SSTF and the elevator, starvation and bounded wait."
  - "POSIX / Linux man pages and xv6 (MIT): the block/sector vocabulary the kernel uses on real disks."
  - "PYQs: src/gate/questions.json (21 ids in the GATE radar below) with verified solutions in src/gate/solutions; every key re-derived in ch7_l03_disk-scheduling.py."
updated: "2026-12-03"
---

A courier has parcels for four houses in one long street: numbers 9, 0, 8 and 1. That is the order in which the calls came in. If the courier follows it, the day looks like this: all the way up the street, all the way down, up again, down again. The driving takes much longer than the delivering.

You would sort the stops first. In a hard disk, an arm moves over the disk just like this courier along the street, and it can sort its stops too.

:::why{#why-disk-scheduling}
- **The problem:** the arm of a hard disk is a mechanical part. One move takes milliseconds, and in that time the CPU could do millions of steps.
- **The obvious way:** serve the requests as they come. Fair, but the arm runs to and fro.
- **A better way:** always take the nearest one. Short moves, but somebody far away may wait for ever.
- **The idea:** move like a **lift**. Go in one direction, take everybody on the way, then turn round. Short moves, and nobody is forgotten.
:::

:::viz{#story-courier-viz spec="os-story-courier" mode="animate"}
:::

:::terms{#terms-disk-scheduling}
- **Track:** one circle on the surface of a disk.
- **Sector:** a piece of a track, the smallest unit that can be read.
- **Cylinder:** the tracks that lie above each other on all surfaces.
- **Head / arm:** the part that reads / the part that carries it.
- **Seek time:** moving the arm to the right cylinder.
- **Rotational latency:** waiting until the sector comes round.
- **Head movement:** how many cylinders the arm crosses in total.
:::

:::world{#world-disk-scheduling}
- **A lift** does not jump to and fro between the floors in the order of the button presses. That is where the name "elevator algorithm" comes from.
- **The noise** of an old computer when a big program starts: that is the arm, seeking.
- **SSDs** have no arm. Every place is reached equally fast, so sorting by distance brings nothing. Large hard disks in data centres still need it.
- **Food delivery apps** plan several stops on one tour, for the same reason.
:::

**The path.** First the disk itself: its parts, how a sector is addressed, and the three pieces of time in one access. Then six ways to order the requests, all on the same queue, so that you can compare them. The number to work out is always the same: the **total head movement**.



## Where this fits

- **You can already:** say in which blocks a file lies ([file allocation](lesson:file-allocation)).
- **What is still missing:** where these blocks are on the round disk, and how long it takes to get there.
- **Good to see:** the two belong together. If the blocks of a file lie close together, the arm hardly has to move.
- **What comes next:** the way of one request from the program to the device and back.

## The disk: geometry and addressing

:::intuition{#disk-anatomy title="A stack of vinyl records with one comb of needles" depth="standard"}
Look inside a hard disk. Several round **platters** turn together on one **spindle**, for example 7200 times a minute. Over each surface floats a **head**. All heads sit on *one* arm and move together.

- A circle on a surface is a **track**.
- All tracks with the same radius form a **cylinder**. The arm can read them without moving.
- Each track is cut into **sectors**.

So a place has three numbers: (cylinder, head, sector).
:::

:::viz{#anatomy-viz spec="os-disk-scheduling-anatomy" mode="animate" depth="standard"}
:::

:::definition{#geometry-def term="Disk geometry and capacity" depth="standard"}
- **Platter / surface**: one side of one disc. A disk with $p$ platters has up to $2p$ surfaces, each with a
  head.
- **Track**: one concentric circle on a surface. Tracks per surface is set by the radial density (tracks
  per mm) and the usable radius.
- **Cylinder**: all tracks at the same radius, one per surface. Moving the arm changes cylinder without any
  rotation wait — this is why files are stored cylinder-wise when possible.
- **Sector**: an arc of a track, the unit of transfer (classically 512 bytes). A track holds a fixed number
  of sectors.
- **Raw capacity** = surfaces × tracks per surface × sectors per track × bytes per sector. **Formatted
  capacity** subtracts the per-sector formatting overhead (headers, error-correction, gaps): with overhead
  $h$ bytes per sector of size $s$, usable capacity = surfaces × tracks × sectors × $(s - h)$.
:::

:::note{#geometry-gate title="Why this matters in GATE" depth="quick"}
GATE 1995-b-62 and 2001-b-56 are pure capacity arithmetic — and they punish forgetting the formatting
overhead or the rpm-to-revolutions-per-second conversion. **Common mistake:** computing the rate from the
*unformatted* sector size, or dividing 60 by rpm instead of multiplying.
:::

::::example{#ex-cap-1 level="easy" title="Capacity with formatting overhead" depth="quick"}
A disk has 8 surfaces, 12 cm outer and 4 cm inner diameter, 0.1 mm between tracks, 20 sectors per track of
4000 bytes each, and 96 bytes of formatting overhead per sector. Find the unformatted and formatted
capacity.

:::step{why="The usable radius is half the difference of the diameters, converted to mm."}
Radial span = (12 − 4)/2 = 4 cm = 40 mm, so tracks per surface = 40 / 0.1 = 400.
:::

:::step{why="Raw capacity counts every byte of every sector."}
8 × 400 × 20 × 4000 = 256,000,000 bytes.
:::

:::step{why="Each sector keeps only 4000 − 96 = 3904 usable bytes."}
Formatted capacity = 8 × 400 × 20 × 3904 = 249,856,000 bytes.
:::

:::answer
256,000,000 bytes unformatted; 249,856,000 bytes formatted (GATE 1995-b-62-a).
:::
::::

### CHS addressing: from a linear block number to (cylinder, track, sector)

Internally the OS numbers blocks linearly 0, 1, 2, … — cylinder by cylinder, then track within the cylinder,
then sector within the track. The conversion is pure division:

:::definition{#chs-def term="CHS ↔ linear block number" depth="standard"}
With $t$ tracks per cylinder and $s$ sectors per track, the block at (c, tr, sec) has linear number

$$ N = (c \cdot t + tr) \cdot s + sec, $$

and the inverse is: cylinder $c = \lfloor N / (t s) \rfloor$, then with $R = N \bmod (t s)$,
track $tr = \lfloor R / s \rfloor$, sector $sec = R \bmod s$. Sectors are numbered from 0 in this convention.
:::

:::viz{#chs-viz spec="os-disk-scheduling-chs" mode="animate" depth="standard"}
:::

::::example{#ex-chs-1 level="medium" title="Where does record 10 live?" depth="standard"}
A disk has 4 tracks per cylinder and 8 sectors per track. A file is stored contiguously starting at
(c₀, t₀, s₀) = (2, 1, 3), and each record is exactly one sector long. Find the CHS address of record 10
(records numbered from 0).

:::step{why="The file's first block has linear number N₀ = (c₀·t + t₀)·s + s₀."}
N₀ = (2·4 + 1)·8 + 3 = 75.
:::

:::step{why="Record 10 sits 10 blocks later: N = 75 + 10 = 85."}
N = 85.
:::

:::step{why="Invert: divide by the sectors per cylinder t·s = 32."}
c = ⌊85/32⌋ = 2, remainder R = 85 mod 32 = 21.
:::

:::step{why="Divide the remainder by the sectors per track."}
track = ⌊21/8⌋ = 2, sector = 21 mod 8 = 5.
:::

:::answer
Record 10 is at **cylinder 2, track 2, sector 5** — exactly the formula GATE 1998-b-77-b asks for.
:::
::::

::::example{#ex-chs-2 level="easy" title="Linear block to CHS" depth="standard"}
A disk has 8 tracks per cylinder and 16 sectors per track. What is the CHS address of linear block 1000?

:::step{why="Sectors per cylinder = 8 × 16 = 128; cylinder = ⌊1000/128⌋ = 7, remainder 104."}
:::

:::step{why="Track = ⌊104/16⌋ = 6, sector = 104 mod 16 = 8."}
:::

:::answer
**(7, 6, 8)** — cylinder 7, track 6, sector 8.
:::
::::

:::note{#chs-gate title="Why this matters in GATE" depth="quick"}
GATE 1998-b-77-b asks for this formula directly. **Common mistake:** numbering sectors from 1 and then
off-by-one on the first sector of the file; or computing the cylinder from the *record* number instead of
the linear block number.
:::

## How long one disk access takes

:::intuition{#access-intuition title="Parking, waiting for the gate, then driving through" depth="standard"}
What must happen before a sector is read? Think of picking up your suitcase at the airport.

- You walk to the right belt: **seek**.
- You wait until the suitcase comes round: **rotational latency**. On average that is half a turn.
- You lift it off: **transfer**.

The first two take nearly all the time. The last is short.
:::

:::definition{#access-def term="Disk access time" depth="standard"}
For one access of $b$ bytes on a disk spinning at $r$ rpm with $s$ sectors of $B$ bytes per track:

$$ \text{access time} = \underbrace{t_{seek}}_{\text{given}} + \underbrace{\frac{1}{2}\cdot\frac{60\,000}{r}\ \text{ms}}_{\text{average rotational latency}} + \underbrace{\frac{b}{s \cdot B \cdot r / 60}\cdot 1000\ \text{ms}}_{\text{transfer time}}. $$

- **Revolution time** = 60,000/r ms (r in rpm). **Average rotational latency** is half of it: on average the
  wanted sector is half a turn away.
- **Transfer rate** = track capacity × revolutions per second = $s B \cdot r/60$ bytes per second. Once the
  head is on the right track, a whole track streams past in one revolution.
- Worst-case rotational latency is a full revolution; best case is zero (sector right under the head).
:::

:::viz{#access-viz spec="os-disk-scheduling-access" mode="animate" depth="standard"}
:::

:::trick{#trick-timing title="The three disk-timing formulas on one card" depth="standard"}
For any GATE disk-timing question, write these three lines first:

1. revolution time = $60{,}000 / r$ ms; average latency = half of it;
2. transfer rate = (bytes per track) × $r / 60$ per second — or equivalently one sector takes
   revolution time / sectors-per-track;
3. access time = seek + average latency + (bytes to read)/(transfer rate).

Worked use (GATE 1993): at 2400 rpm the revolution takes 25 ms, so average latency P = 12.5 ms; with
62,500 bits per track the rate is 62,500 × 40 rev/s = 2.5 × 10⁶ bits/s, so Q = 2.5 × 10⁶. Both answers from
the two lines.
:::

:::note{#access-gate title="Why this matters in GATE" depth="quick"}
Six of the 21 PYQs here are timing numericals (1993, 1995-b-62-b, 2001-b-56-b, 2001-b-68, 2015-1-cs-48,
1998-b-69). **Common mistakes:** using the full revolution instead of half for *average* latency; mixing ms
and µs; forgetting that every sector access in 2015-1-cs-48 pays its own seek and latency.
:::

::::example{#ex-lat-1 level="easy" title="Average latency and transfer rate" depth="quick"}
A disk has 200 tracks per surface, spins at 2400 rpm, and each track holds 62,500 bits. Find the average
latency in ms and the data transfer rate in bits/s.

:::step{why="Revolution time = 60,000/2400 = 25 ms; average latency is half a revolution."}
P = 12.5 ms.
:::

:::step{why="Revolutions per second = 2400/60 = 40; each brings one full track past the head."}
Q = 62,500 × 40 = 2,500,000 bits/s = 2.5 × 10⁶ bits/s.
:::

:::answer
P = 12.5 ms, Q = 2.5 × 10⁶ bits/s (GATE 1993-ii-a-6-7).
:::
::::

::::example{#ex-rate-1 level="easy" title="Effective rate after formatting" depth="standard"}
The disk of example ex-cap-1 spins at 3600 rpm. What is the effective data transfer rate in bytes per second
(user data only)?

:::step{why="3600 rpm = 60 revolutions per second."}
Each revolution delivers one formatted track: 20 sectors × 3904 bytes = 78,080 bytes.
:::

:::step{why="Multiply bytes per revolution by revolutions per second."}
Rate = 78,080 × 60 = 4,684,800 bytes/s.
:::

:::answer
4,684,800 bytes/s (GATE 1995-b-62-b).
:::
::::

::::example{#ex-cap-2 level="easy" title="Capacity of a disk pack" depth="standard"}
A disk has 20 surfaces, 1000 tracks per surface, 16 sectors per track of 1 KiB each, and spins at 3000 rpm.
Find the total capacity and the transfer rate.

:::step{why="Capacity = surfaces × tracks × sectors × bytes per sector."}
20 × 1000 × 16 × 1024 = 327,680,000 bytes = 320,000 KiB ≈ 312.5 MiB.
:::

:::step{why="3000 rpm = 50 rev/s; one revolution brings 16 KiB past the head."}
Rate = 16 KiB × 50 = 800 KiB/s = 819,200 bytes/s.
:::

:::answer
320,000 KiB (≈ 312.5 MiB) and 800 KiB/s (GATE 2001-b-56-a/b).
:::
::::

::::example{#ex-access-1 level="gate" title="Total time to read a file sector by sector" depth="standard"}
A disk pack has seek time 4 ms, spins at 10,000 rpm, has 600 sectors of 512 bytes per track. A file of 2000
sectors is read with a seek before every sector, and the average rotational latency per access is half a
revolution. Total time?

:::step{why="Revolution = 60,000/10,000 = 6 ms; average latency = 3 ms per access."}
Seek total = 2000 × 4 = 8000 ms; latency total = 2000 × 3 = 6000 ms.
:::

:::step{why="Streaming rate = 600 × 512 bytes per 6 ms = 51,200 bytes/ms."}
Transfer of 2000 × 512 = 1,024,000 bytes takes 1,024,000 / 51,200 = 20 ms.
:::

:::answer
8000 + 6000 + 20 = **14,020 ms** (GATE 2015-1-cs-48).
:::
::::

::::example{#ex-floppy-1 level="gate" title="Reading 35 sectors across tracks and sides" depth="standard"}
A two-sided floppy spins at 300 rpm, has 8 sectors per track, and the arm takes 8 ms per track-to-track step.
Starting at sector 3 of track 10, how long to read 35 sectors (head switching between sides is free)?

:::step{why="Revolution = 200 ms; average initial latency = 100 ms; each sector takes 200/8 = 25 ms."}
Reading 35 sectors costs 35 × 25 = 875 ms once the first sector arrives.
:::

:::step{why="Count the sectors per pass: from sector 3, side 0 of track 10 holds sectors 3–8 = 6; side 1 holds 8; track 11 holds 16; that is 30; the last 5 come from track 12 side 0."}
Track-to-track steps: 10→11 and 11→12, so 2 × 8 = 16 ms.
:::

:::answer
100 + 875 + 16 = **991 ms** (GATE 1998-b-69). If the sectors on the next track were not skewed, each step
could cost a full revolution instead — read the question's assumptions.
:::
::::

### Seek time is not linear in distance

:::derivation{#seek-shape of="access-def" depth="standard"}
The arm is a piece of metal. It must first get faster and then brake again. For a short way it never reaches full speed. So twice the distance does **not** take twice the time.

GATE 2008-cs-32 asks for the reason: it is the **inertia when the arm starts and stops** (option B), not the capacity of the tracks and not the scheduling.
:::

### Track skew: why the first sector of the next track is not sector 0

:::derivation{#skew of="access-def" depth="standard"}
A long file goes on from one track to the next. The arm needs a few milliseconds to get there, and the disk does not stop turning. If sector 0 of the new track were exactly beside sector 0 of the old one, it would just have passed when the arm arrives. You would wait nearly a **whole turn**.

So the sectors of the next track are shifted a little. This is **track skew**, and between cylinders **cylinder skew**. In GATE 1998-b-69 this makes the difference between a step of 8 ms and a wait of up to 200 ms. The scheduler does not notice any of it.
:::

## Disk scheduling: the arm's path

:::intuition{#sched-model title="A queue of floors for one lift" depth="standard"}
While the disk is busy with one request, others arrive and wait in a **queue**. The **disk scheduler** decides which one is next.

How do we compare two orders? By the way the arm has to go: add up the distances from each stop to the next. Rotation and transfer are about the same for every order, so GATE leaves them out.
:::

:::definition{#sched-model-def term="The scheduling problem" depth="standard"}
Given the head's current cylinder $h$ and a queue of requested cylinders, choose a service order. The
**total head movement** is $\sum |p_{i+1} - p_i|$ along the arm's path starting at $h$. Some questions also
count **direction changes** of the arm. Unless stated otherwise, all requests are already in the queue when
scheduling starts (no new arrivals mid-schedule).
:::

:::trick{#trick-path-sum title="Total head movement in one line" depth="standard"}
Write the arm's path (starting at the head position), then add up $|\Delta|$ between consecutive stops. Never
average distances, never sort first and forget the head — the head's own position is the first point of the
path. Worked use: head 55, path 55→65→70→75→23→10 gives 10 + 5 + 5 + 52 + 13 = 85.
:::

:::note{#sched-gate title="Why this matters in GATE" depth="quick"}
GATE 1995-b-68, 2009, 2015-1-cs-30, 2016, 2018 and IT-2004 are all this one computation under different
algorithms. **Common mistake:** forgetting to include the move from the head's position to the first request,
or counting the return jump of C-SCAN/C-LOOK twice.
:::

### FCFS: first come, first served

:::definition{#fcfs-def term="FCFS disk scheduling" depth="standard"}
Take the requests as they come. It is fair and simple, but the arm may cross the whole disk for each one.
:::

:::viz{#fcfs-viz spec="os-disk-scheduling-fcfs" mode="animate" depth="standard"}
:::

::::example{#ex-fcfs-1 level="easy" title="FCFS total movement" depth="quick"}
Head at 55; queue 10, 70, 75, 23, 65 on a 100-track disk. Find the FCFS total head movement.

:::step{why="The path is the head followed by the queue in order."}
55 → 10 → 70 → 75 → 23 → 65.
:::

:::step{why="Sum the absolute differences."}
45 + 60 + 5 + 52 + 42 = 204 tracks.
:::

:::answer
204 tracks (GATE 1995-b-68's FCFS number).
:::
::::

### SSTF: shortest seek time first

:::definition{#sstf-def term="SSTF disk scheduling" depth="standard"}
Always go to the request that is **nearest** to the head now. Every single step is as short as possible, but the *whole* way is not always the shortest. If two are equally near, the question must say which to take.

This is different from SJF for the CPU, which really is the best for the average waiting time.
:::

:::viz{#sstf-viz spec="os-disk-scheduling-sstf" mode="animate" depth="standard"}
:::

:::viz{#starve-viz spec="os-disk-scheduling-starve" mode="animate" depth="standard"}
:::

:::trap{#trap-sstf-starve title="SSTF can starve" depth="standard"}
If new requests keep arriving close to the head, a far request can wait **unboundedly** — the animation
shows a request at 55 arriving right after 60 is served, turning the arm back. GATE 1999-a-10 still names
"nearest cylinder next" (SSTF) as the best-*throughput* strategy, because throughput is about movement, not
fairness. Real disks add anti-starvation (SCAN/LOOK).
:::

::::example{#ex-sstf-1 level="easy" title="SSTF total movement" depth="standard"}
Same queue as ex-fcfs-1 (head 55; queue 10, 70, 75, 23, 65). Find the SSTF order and total.

:::step{why="From 55 the nearest pending is 65 (10), then 70 (5), then 75 (5)."}
Path so far: 55 → 65 → 70 → 75.
:::

:::step{why="From 75 the nearest remaining is 23 (52), then 10 (13)."}
Full path: 55 → 65 → 70 → 75 → 23 → 10; total = 10 + 5 + 5 + 52 + 13 = 85.
:::

:::answer
Order 65, 70, 75, 23, 10; total **85 tracks** — less than a quarter of FCFS's 204 (GATE 1995-b-68).
:::
::::

::::example{#ex-sstf-2 level="medium" title="SSTF with a request at the head's own cylinder" depth="standard"}
Head at 100 on a 0–200 disk; queue 30, 85, 90, 100, 105, 110, 135, 145. Under SSTF, after how many requests
is cylinder 90 serviced?

:::step{why="Distances from 100: the request at 100 itself is 0 — it is serviced first."}
Then 105 (5), 110 (5), and now 90 is nearer (20) than 85 (25) or 135.
:::

:::step{why="Count services before 90: 100, 105, 110 — three."}
Order: 100, 105, 110, 90, 85, 135, 145, 30.
:::

:::answer
After **3** requests (GATE 2014-1-cs-19). The trap is forgetting that a request at the head's own cylinder
costs zero and is served immediately.
:::
::::

::::example{#ex-sstf-3 level="medium" title="SSTF time in milliseconds" depth="standard"}
100 cylinders, head at 50, queue 4, 34, 10, 7, 19, 73, 2, 15, 6, 20; 1 ms per cylinder moved. Time to serve
all under SSTF?

:::step{why="SSTF order from 50: 34, 20, 19, 15, 10, 7, 6, 4, 2, then 73."}
Distances: 16, 14, 1, 4, 5, 3, 1, 2, 2, 71.
:::

:::answer
Sum = 119 cylinders = **119 ms** (GATE 2009-cs-31, option B). FCFS on the same queue would be 286.
:::
::::

### SCAN: the elevator

:::definition{#scan-def term="SCAN (elevator) disk scheduling" depth="standard"}
The arm moves in one direction **to the end of the disk** and serves everyone on the way. There it turns round and does the same on the way back. The question says in which direction it starts.

For a start upwards on cylinders 0…n−1, with lowest request $L$ and highest $H$:

$$ \text{SCAN total} = (n - 1 - h) + (n - 1 - L) \quad \text{(sweep up to the end, then down to } L\text{)}. $$

If there are no requests on one side, the arm simply goes to the end and stops (or the schedule ends there).
:::

:::viz{#scan-viz spec="os-disk-scheduling-scan" mode="animate" depth="standard"}
:::

:::trick{#trick-scan-total title="SCAN total without drawing" depth="standard"}
Upward SCAN: (last cylinder − head) + (last cylinder − lowest request). The first term is the sweep to the
end, the second the sweep back down to the lowest pending request. Worked use: head 50 on 0–99, requests
10…90: (99 − 50) + (99 − 10) = 49 + 89 = 138. GATE 2015-1-cs-30 instead says the arm moves "towards 100" and
the accepted key takes the sweep to cylinder 100: (100 − 50) + (100 − 10) = 140 — always use the end the
question names.
:::

::::example{#ex-scan-1 level="medium" title="SCAN seek time" depth="standard"}
100 tracks (0–99), 0.2 ms per track, head at 25 moving up, requests 32, 7, 45, 5, 10. What is the total seek
time under the elevator algorithm as GATE 2001-b-68-a's key reads it?

:::step{why="The key reverses at the last request in the direction (45), giving the LOOK path 25→32→45→10→7→5."}
Movement = 7 + 13 + 35 + 3 + 2 = 60 tracks.
:::

:::step{why="60 × 0.2 ms = 12 ms."}
A strict SCAN to track 99 would give (99−25) + (99−5) = 168 tracks = 33.6 ms; the stored key uses the
reversal-at-last-request reading.
:::

:::answer
**12 ms** (GATE 2001-b-68-a). Note the convention difference: some books call the reverse-at-end variant
SCAN and the reverse-at-last-request variant LOOK; GATE's key here follows the latter reading.
:::
::::

::::example{#ex-scan-2 level="gate" title="Worst case of the elevator" depth="standard"}
Same disk (100 tracks, 3000 rpm → 20 ms per revolution, 100 sectors per track so 0.2 ms per sector, 0.2 ms
per track). Head starts at 0, 100 arbitrary requests, none arriving later. Worst-case total time?

:::step{why="Worst seek: all 100 requests at track 99 → 99 × 0.2 = 19.8 ms of seeking."}
Each access then waits a full revolution in the worst case (20 ms) and transfers its sector (0.2 ms).
:::

:::answer
19.8 + 100 × (20 + 0.2) = 19.8 + 2020 = **2039.8 ms** (GATE 2001-b-68-b).
:::
::::

::::example{#ex-scan-3 level="gate" title="SSTF versus SCAN on one queue" depth="standard"}
100 tracks, head at 50, queue 45, 20, 90, 10, 50, 60, 80, 25, 70. SCAN moves towards 100. How much farther
does SSTF travel than SCAN... rather, how much **more** does SCAN travel than SSTF?

:::step{why="SSTF path: 50→45→60→70→80→90→25→20→10 = 5+15+10+10+10+65+5+10 = 130."}
Note from 45 the nearest is 60 (15), not 25 (20).
:::

:::step{why="SCAN towards 100 sweeps 50→100 (50) then back to 10 (90): 140."}
Extra distance = 140 − 130 = 10.
:::

:::answer
**10 tracks** (GATE 2015-1-cs-30).
:::
::::

### C-SCAN: sweep one way only

:::definition{#cscan-def term="C-SCAN disk scheduling" depth="standard"}
With SCAN, somebody at the edge who has just been missed waits for two sweeps, somebody in the middle for only one. To treat all alike, C-SCAN serves in **one direction only**. At the end it runs back to the beginning without stopping. This way back is counted. Upwards on 0…n−1:

$$ \text{C-SCAN total} = (n - 1 - h) + (n - 1) + \max(L) $$

where $L$ is the set of requests below the head (the jump to 0 plus the sweep up to the highest of them).
C-SCAN gives more uniform waiting times than SCAN because the return trip is empty.
:::

:::viz{#cscan-viz spec="os-disk-scheduling-cscan" mode="animate" depth="standard"}
:::

::::example{#ex-cscan-1 level="medium" title="C-SCAN total" depth="standard"}
Head 50, queue 45, 20, 90, 10, 50, 60, 80, 25, 70 on 0–99, arm moving up. C-SCAN total?

:::step{why="Sweep up: 99 − 50 = 49. Jump to 0: 99. Sweep up to the highest low request (45): 45."}
Total = 49 + 99 + 45 = 193.
:::

:::answer
**193 cylinders.** (SCAN on the same data: 138; LOOK: 120 — the empty end sweeps are exactly the difference.)
:::
::::

### LOOK and C-LOOK: don't travel where nobody waits

:::definition{#look-def term="LOOK and C-LOOK" depth="standard"}
Why drive to the end of the street if nobody lives there?

- **LOOK** is SCAN, but it turns round at the **last request**.
- **C-LOOK** is C-SCAN, but it runs back only to the **lowest waiting request**.

With $H$ the highest and $L$ the lowest request, and a start upwards at $h$ with requests on both sides: LOOK takes $(H - h) + (H - L)$. C-LOOK takes $(H - h) + (H - L) + (\max L - L)$, where $\max L$ is the highest of the requests below $h$.
:::

:::viz{#look-viz spec="os-disk-scheduling-look" mode="animate" depth="standard"}
:::

:::viz{#clook-viz spec="os-disk-scheduling-clook" mode="animate" depth="standard"}
:::

:::note{#look-naming title="Naming warning" depth="quick"}
Books disagree: Silberschatz calls the reverse-at-end policy SCAN and the reverse-at-last-request policy
LOOK; some other texts call LOOK "the elevator". In GATE, "SCAN (elevator)" usually means sweep to the end,
and the 2001 key is the exception that reads it as LOOK. When a question names the sweep end explicitly
("towards 100"), use exactly that.
:::

::::example{#ex-look-1 level="medium" title="LOOK total" depth="standard"}
Head 50, queue 45, 20, 90, 10, 50, 60, 80, 25, 70 on 0–99, moving up. LOOK total?

:::step{why="Reverse at the last request upward, 90: 90 − 50 = 40. Then down to the lowest, 10: 90 − 10 = 80."}
Total = 40 + 80 = 120.
:::

:::answer
**120 cylinders** — SCAN's 138 minus the two empty end runs (49→99 and 99→… wait: 138 − 120 = 18, the
9 up to 99 and 9 back down past 90… precisely: SCAN travels 99−90 = 9 each way beyond LOOK's turn at 90).
:::
::::

::::example{#ex-clook-1 level="gate" title="C-LOOK total (GATE 2016)" depth="standard"}
Cylinders 0–199. Head at 63, moving up, requests 47, 38, 121, 191, 87, 11, 92, 10. C-LOOK total head
movement?

:::step{why="Up to the highest request 191: 191 − 63 = 128. Jump to the lowest request 10: 191 − 10 = 181."}
Then sweep up to the highest low request 47: 47 − 10 = 37.
:::

:::answer
128 + 181 + 37 = **346 cylinders** (GATE 2016-1-cs-48). The jump goes to a *request* (10), not to 0 —
that is the whole point of C-LOOK.
:::
::::

### All six on one queue, and direction changes

:::viz{#compare-viz spec="os-disk-scheduling-compare" mode="animate" depth="standard"}
:::

**Try it: your own requests on a real drive.** Tap a rule and watch the arm. For your own question, write the track of the head, a colon, and the requests.

:::machine{#fig-arm spec="os-07-arm" depth="quick"}
:::

- **Head at 53, eight requests:** FCFS 640 tracks, SSTF 236, SCAN 331, C-SCAN 382, LOOK 299, C-LOOK 322.
- **SCAN and LOOK differ by 32:** from the last request at 183 to the end at 199, and back.
- **Head at 55, five requests:** here SSTF and LOOK are equal with 85. FCFS needs 204.
- **Let the arm start downwards:** FCFS and SSTF do not change, the other four do.

:::derivation{#prop-compare of="sched-model-def" depth="standard"}
What do the numbers say on one queue?

- **FCFS** is usually the longest way. It does not look at distance at all.
- **SSTF** is usually short, but not always the shortest, and somebody can starve.
- **SCAN and LOOK** let nobody wait longer than about two sweeps.
- **C-SCAN and C-LOOK** make the waiting times more equal, for a longer way.

For throughput, GATE 1999-a-10 chooses "nearest cylinder next" (SSTF). For fairness, take the lift.
:::

::::example{#ex-dirchange-1 level="gate" title="Counting direction changes" depth="standard"}
200 tracks. The head is at 120 and the previous request was at 90 (so the arm was moving up). Pending:
30, 70, 115, 130, 110, 80, 20, 25. How many times does the head change direction under SSTF and under FCFS,
counting the move into 120 as the first move?

:::step{why="SSTF path: 120→115→110→130→80→70→30→25→20. The move 90→120 was up; 120→115 is down — change 1; 110→130 is up — change 2; 130→80 is down — change 3."}
SSTF = 3.
:::

:::step{why="FCFS path: 120→30→70→115→130→110→80→20→25. Down (change 1 vs up), up at 30→70 (2), down at 130→110 (3), up at 20→25 (4)."}
FCFS = 4.
:::

:::answer
SSTF 3, FCFS 4 — option C of IT-2004-it-62. The convention that counts the incoming move matters: without
it the counts would be 2 and 3.
:::
::::

::::example{#ex-power-1 level="gate" title="Power of the arm (GATE 2018)" depth="standard"}
SSTF from cylinder 80 serves cylinders 72, 134, 20, 86, 116, 16. Moving costs 20 mW per 100 cylinders and each
direction reversal costs 15 mW. Total power?

:::step{why="SSTF order: 86 (6), 72 (14), 116 (44), 134 (18), 20 (114), 16 (4) — movement 200 cylinders."}
Reversals: 80→86 up, 86→72 down (1), 72→116 up (2), 116→134 up, 134→20 down (3), 20→16 down. So 3.
:::

:::answer
200/100 × 20 + 3 × 15 = 40 + 45 = **85 mW** (GATE 2018-cs-53).
:::
::::

::::example{#ex-sstf-4 level="medium" title="Which statement about SSTF is false?" depth="standard"}
Head at 100, requests P 155, Q 85, R 110, S 30, T 115, SSTF. Which statement is FALSE: (A) T before P;
(B) Q after S but before T; (C) the head reverses between Q and P; (D) R before P?

:::step{why="SSTF order: 110 (10), 115 (5), 85 (30), 30 (55), 155 (125)."}
Check each: T(115) before P(155) — true. R(110) before P — true. Between Q(85) and P(155) the path goes
85→30→155 — one reversal — true.
:::

:::step{why="Q (85) is serviced BEFORE S (30), so statement B is false."}
:::

:::answer
**B** (GATE 2020-cs-35).
:::
::::

::::example{#ex-sstf-opt level="medium" title="SSTF is greedy, not optimal" depth="standard"}
Head at 50; requests at 40, 60, 10, 80. Show that SSTF does not always give the minimum total movement.

:::step{why="SSTF: from 50 the nearest are 40 and 60 (tie, 10 each); taking 40 first, then 60, then 80, then 10."}
Path 50→40→60→80→10 = 10 + 20 + 20 + 70 = 120.
:::

:::step{why="Another order: 50→60→80→40→10 = 10 + 20 + 40 + 30 = 100, which is smaller."}
:::

:::answer
SSTF gives 120 but 100 is possible — greedy nearest-first is **not** always optimal. It is still the best
simple policy, and it never starves *by itself* on a static queue; starvation needs new arrivals.
:::
::::

:::note{#algo-gate title="Why this matters in GATE" depth="quick"}
The vendor-claim question (GATE 2004-cs-12) is the conceptual twin of all this: a benchmark may show SSTF
moving 50% less, but for a single sequential user process the expected improvement in I/O performance is
**0%** — the process waits for its own requests anyway, so reordering them changes nothing it can observe.
:::

### Who actually schedules: the controller and the OS

:::derivation{#real-sched of="sched-model-def" depth="standard"}
In a real computer, two parts sort the requests:

- **The operating system** has a queue of blocks and sorts it, with a method related to the lift. Linux had several of these over the years, such as *deadline* and BFQ.
- **The disk itself** has a small queue of its own. It knows exactly where the head is and how far the disk has turned, so it can choose the request that is finished soonest. This is called command queuing (NCQ).

GATE means the algorithm that is named, on the queue that is given, without rotation, unless the question says otherwise.
:::

:::trap{#trap-scope title="What counts as movement" depth="standard"}
Head movement counts only the seek distance. Rotational latency and transfer happen at every stop regardless
of order, so they never enter a comparison of algorithms. If a question asks for *time* (like 2009 or
2018), multiply or add those parts as the question directs — movement first, then the per-stop costs.
:::

## GATE questions on this lesson

:::table{#radar title="GATE radar: disk structure and scheduling" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 21 (1993, 1995 ×3, 1998 ×2, 1999, 2001 ×3, 2004 ×2, 2008, 2009, 2014, 2015 ×2, 2016, 2018, 2020, IT-2004) |
| Marks | 4 one-mark (1999, 2004, 2008, 2014), 17 two-mark or descriptive |
| Pattern 1 | Rotational latency, transfer rate, capacity, access-time numericals: 1993, 1995-b-62, 2001-b-56, 2001-b-68, 2015-1-cs-48, 1998-b-69 |
| Pattern 2 | Total head movement under FCFS / SSTF / SCAN / C-LOOK: 1995-b-68, 2009, 2015-1-cs-30, 2016 |
| Pattern 3 | Service order under SSTF and which statement is false: 2014, 2020, 2018 (power) |
| Pattern 4 | Direction changes of the arm: IT-2004 |
| Pattern 5 | CHS addressing formula: 1998-b-77-b |
| Pattern 6 | Concept MCQs: best throughput strategy (1999), SSTF vendor claim (2004), why seek is non-linear (2008) |
| What examiners test | access time = seek + ½ revolution + transfer; rate = track capacity × rpm/60; total = Σ&#124;Δ&#124; along the arm path; SCAN sweeps to the disk end, LOOK only to the last request; SSTF can starve |
:::

Each question says what it tests and which section to revise; every numeric or trace question also has its
own animated walkthrough — watch it before you try the question.

**Average latency and transfer rate** — tests the timing formulas; revise "How long one disk access takes":

:::viz{#pyq-1993-viz spec="os-disk-scheduling-pyq1993" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-6-7" tests="access-def,trick-timing,ex-lat-1" depth="standard"}
:::

**Formatted capacity and effective transfer rate** — tests capacity arithmetic with overhead:

:::viz{#pyq-1995b-viz spec="os-disk-scheduling-pyq1995b" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1995-b-62-a" tests="geometry-def,ex-cap-1" depth="standard"}
:::

:::pyq{id="cse-1995-b-62-b" tests="geometry-def,ex-rate-1,trick-timing" depth="standard"}
:::

**FCFS versus SSTF head movement** — tests the path-sum trick on both algorithms:

:::viz{#pyq-1995-viz spec="os-disk-scheduling-pyq1995" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1995-b-68" tests="trick-path-sum,fcfs-def,sstf-def,ex-fcfs-1,ex-sstf-1" depth="standard"}
:::

**Reading sectors across tracks and sides** — tests latency + sector time + step time:

:::viz{#pyq-1998f-viz spec="os-disk-scheduling-pyq1998f" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-b-69" tests="access-def,ex-floppy-1,trick-timing" depth="standard"}
:::

**CHS addressing formula** — tests linear block ↔ (cylinder, track, sector):

:::pyq{id="cse-1998-b-77-b" tests="chs-def,ex-chs-1" depth="standard"}
:::

**Best-throughput strategy (concept)** — revise "All six on one queue":

:::pyq{id="cse-1999-a-10" tests="prop-compare,sstf-def,trap-sstf-starve" depth="standard"}
:::

**Capacity and transfer rate of a disk pack**:

:::viz{#pyq-2001b-viz spec="os-disk-scheduling-pyq2001b" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-b-56-a" tests="geometry-def,ex-cap-2" depth="standard"}
:::

:::pyq{id="cse-2001-b-56-b" tests="access-def,ex-cap-2,trick-timing" depth="standard"}
:::

**Elevator seek time and worst case** — tests SCAN totals; note the key's LOOK-style reading of (a):

:::viz{#pyq-2001-viz spec="os-disk-scheduling-pyq2001" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-b-68-a" tests="scan-def,trick-scan-total,ex-scan-1,look-naming" depth="standard"}
:::

:::pyq{id="cse-2001-b-68-b" tests="access-def,scan-def,ex-scan-2" depth="standard"}
:::

**The SSTF vendor claim** — revise "All six on one queue":

:::pyq{id="cse-2004-cs-12" tests="prop-compare,algo-gate" depth="standard"}
:::

**Why seek time is non-linear** — revise "Seek time is not linear in distance":

:::pyq{id="cse-2008-cs-32" tests="seek-shape" depth="standard"}
:::

**SSTF time in ms** — tests the path-sum trick with a time-per-cylinder:

:::viz{#pyq-2009-viz spec="os-disk-scheduling-pyq2009" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2009-cs-31" tests="sstf-def,trick-path-sum,ex-sstf-3" depth="standard"}
:::

**SSTF service order** — tests that a request at the head's own cylinder is served first:

:::viz{#pyq-2014-viz spec="os-disk-scheduling-pyq2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-1-cs-19" tests="sstf-def,ex-sstf-2" depth="standard"}
:::

**SSTF versus SCAN extra distance** — tests both totals on one queue:

:::viz{#pyq-2015-viz spec="os-disk-scheduling-pyq2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-30" tests="sstf-def,scan-def,trick-scan-total,ex-scan-3,ex-sstf-1" depth="standard"}
:::

**Access time of a 2000-sector file** — tests seek + latency + transfer at scale:

:::viz{#pyq-15acc-viz spec="os-disk-scheduling-pyq15acc" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-48" tests="access-def,trick-timing,ex-access-1" depth="standard"}
:::

**C-LOOK total head movement** — tests the jump-to-lowest-request rule:

:::viz{#pyq-2016-viz spec="os-disk-scheduling-pyq2016" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2016-1-cs-48" tests="look-def,ex-clook-1,trick-path-sum" depth="standard"}
:::

**SSTF power consumption** — tests movement + reversal counting:

:::viz{#pyq-2018-viz spec="os-disk-scheduling-pyq2018" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2018-cs-53" tests="sstf-def,trick-path-sum,ex-power-1" depth="standard"}
:::

**Which SSTF statement is false** — tests the service order:

:::viz{#pyq-2020-viz spec="os-disk-scheduling-pyq2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-35" tests="sstf-def,ex-sstf-4" depth="standard"}
:::

**Direction changes under SSTF and FCFS** — tests reversal counting including the incoming move:

:::viz{#pyq-it04-viz spec="os-disk-scheduling-pyqit04" mode="animate" depth="standard"}
:::

:::pyq{id="it-2004-it-62" tests="sched-model-def,ex-dirchange-1,trick-path-sum" depth="standard"}
:::

## Practice

Our own questions in GATE formats: timing numericals first, then the scheduling algorithms.

:::practice{id="nx-os-07-03-q01" depth="standard"}
:::

:::practice{id="nx-os-07-03-q02" depth="standard"}
:::

:::practice{id="nx-os-07-03-q03" depth="standard"}
:::

:::practice{id="nx-os-07-03-q04" depth="standard"}
:::

:::practice{id="nx-os-07-03-q05" depth="standard"}
:::

:::practice{id="nx-os-07-03-q06" depth="standard"}
:::

:::practice{id="nx-os-07-03-q07" depth="standard"}
:::

:::practice{id="nx-os-07-03-q08" depth="standard"}
:::

:::practice{id="nx-os-07-03-q09" depth="standard"}
:::

:::practice{id="nx-os-07-03-q10" depth="standard"}
:::

:::practice{id="nx-os-07-03-q11" depth="standard"}
:::

:::practice{id="nx-os-07-03-q12" depth="standard"}
:::

:::practice{id="nx-os-07-03-q13" depth="standard"}
:::

:::practice{id="nx-os-07-03-q14" depth="standard"}
:::

## Common mistakes

- Using a full revolution instead of half for the **average** rotational latency (worst case is the full one).
- Computing transfer rate from unformatted sector size, or writing 60/rpm instead of 60,000/rpm ms.
- Forgetting that the head's own position is the **first point** of the arm path when summing movement.
- Counting the C-SCAN/C-LOOK return jump twice, or forgetting it entirely.
- Treating SSTF as always optimal (it is greedy) or as always starving (only with new arrivals).
- Confusing SCAN with LOOK: SCAN goes to the physical end, LOOK only to the last request; follow the end
  the question names.
- Numbering sectors from 1 in CHS arithmetic when the convention numbers them from 0.

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Geometry**: platters → surfaces (heads) → tracks → cylinders (same radius, all surfaces) → sectors.
  Capacity = surfaces × tracks/surface × sectors/track × bytes/sector (minus formatting overhead). CHS:
  $N = (c{\cdot}t + tr){\cdot}s + sec$; back via divide by $t{\cdot}s$, then by $s$.
- **Access time** = seek + average rotational latency ($= \frac{1}{2}\cdot\frac{60{,}000}{rpm}$ ms) + transfer
  time. Transfer rate = track bytes × rpm/60 per second; one sector takes revolution time ÷ sectors/track.
- **Scheduling cost** = total head movement = $\sum |\Delta|$ along the arm's path from the head position.
- **FCFS**: queue order, often the most movement. **SSTF**: nearest pending cylinder; least local movement,
  not always optimal, can starve. **SCAN**: sweep to the disk end and back. **C-SCAN**: sweep one way, jump
  (counted) to the far end. **LOOK / C-LOOK**: reverse/jump at the extreme *request*, not the disk end.
- Formulas (upward, 0…n−1, head h, lowest L, highest H): SCAN = (n−1−h) + (n−1−L); LOOK = (H−h) + (H−L);
  C-SCAN = (n−1−h) + (n−1) + max L; C-LOOK = (H−h) + (H−L) + (max L − L).
- Seek time is not linear in distance (arm inertia). GATE's "elevator" sometimes means SCAN, sometimes LOOK —
  follow the end the question names.
:::
