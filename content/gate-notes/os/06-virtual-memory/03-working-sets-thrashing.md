---
id: working-sets-thrashing
subject: os
chapter: virtual-memory
title: "Working sets and thrashing"
order: 3
prerequisites: [demand-paging]
pyq_topics: [os/virtual-memory]
est_minutes: 85
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every working-set size, fault count, average frame count, thrashing-curve point, PFF decision, array fault count and TLB reach is computed by content/gate-notes/_checks/os/oslib_c6_03.py."
  - "The same numbers are re-derived in content/gate-notes/_checks/os/ch6_l03_working-sets-thrashing.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 9, section 9.6 (Thrashing): cause, the CPU-utilisation vs degree-of-multiprogramming curve, the working-set model, page-fault frequency, program structure."
  - "Silberschatz et al., OSC 10e, Chapter 9, section 9.5 (Allocation of Frames): equal/proportional allocation and the minimum frames per process."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 3.4.7 (the working-set page-replacement algorithm)."
  - "Tanenbaum, Bos, MOS 4e, Section 3.5 (design issues for paging systems: locality, thrashing, load control, page-fault frequency, program structure)."
  - "Stallings, Operating Systems — Internals and Design Principles, 9th ed., Chapter 8, section 8.2 (Operating System Software: fetch, placement, replacement and load control — thrashing and the working set)."
  - "Arpaci-Dusseau, Operating Systems — Three Easy Pieces, Chapter 22 (Beyond Physical Memory: Policies; §22.3 admission control and thrashing)."
  - "Arpaci-Dusseau, OSTEP, Chapter 21 (Beyond Physical Memory: Mechanisms — demand paging and the page-fault handler)."
  - "Hailperin, Operating Systems and Middleware (CC BY-SA), Chapter 6 (virtual memory: demand paging, page replacement, thrashing, working set)."
  - "POSIX/Linux man pages and xv6 (MIT) for the page-fault path; GATE PYQs and official keys."
  - "PYQs from src/gate/questions.json — 5 questions (1992, 1997 ×2, 2006 IT, 2023); verified solutions in src/gate/solutions; every numeric key re-derived in ch6_l03_working-sets-thrashing.py."
updated: "2026-12-03"
---

Picture a small print shop with one fast printer and a long queue of students. As long as each student asks for a
short job, the printer never idles. But one day the shop accepts fifty huge thesis jobs at once: the printer is
swapped so often between jobs that every job is "in progress" and none ever finishes. The shop is not printing
theses — it is only **changing paper**. A computer under **thrashing** does exactly that: the CPU spends all its
time swapping pages in and out and runs no process to completion. This lesson is about the working set — the
small set of pages a process actually needs — and about what happens when the system gives it fewer frames than
that.

## Where this fits

You already know demand paging: a page is loaded only when referenced, and a reference to a non-resident page
faults ([Lesson 1](lesson:demand-paging)). Faults are rare only because of **locality of reference** — a process
tends to reuse the same few pages for a while. This lesson makes that precise with the **working-set model**, then
shows the failure mode when frames are too few: **thrashing**, the collapse of CPU utilisation when the degree of
multiprogramming grows past a knee. Then come the two control schemes — the **working-set strategy** and the
**page-fault frequency (PFF)** scheme — plus two GATE favourites: how **program structure** changes the fault
count, and how the **TLB reach** limits the working set even when pages are resident. Every number here is
computed by `content/gate-notes/_checks/os/oslib_c6_03.py` and re-derived in
`content/gate-notes/_checks/os/ch6_l03_working-sets-thrashing.py`.

:::table{#radar title="GATE radar: working sets and thrashing" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 5 (1992, 1997 ×2, 2006 IT, 2023) |
| Marks | 1 one-mark MCQ (1997-a-24), 1 one-mark MCQ (1997-a-20), 1 one-mark MCQ (IT 2006), 1 two-mark NAT (2023), 1 descriptive (1992) |
| Pattern 1 | Working-set computation from a reference string + window Δ: faults and average frames: 1992 |
| Pattern 2 | Thrashing = excessive page I/O; locality = likely, not certain: 1997 ×2 |
| Pattern 3 | Working-set strategy: suspend if Σ WS > frames, initiate if spare frames: IT 2006 |
| Pattern 4 | Program structure: column-major traversal of a row-major array explodes faults: 2023 |
| What examiners test | W(t, Δ) = distinct pages in the last Δ references; fault iff page ∉ W(t−1, Δ); frames needed = |W(t, Δ)|; the knee of the utilisation curve; PFF upper/lower bounds; stride ≥ page size ⇒ every access faults |
:::

## Locality of reference

:::intuition{#locality-analogy title="One notebook per subject" depth="standard"}
While preparing for an exam you do not open a different book for every question: for a whole week you stay inside
one notebook — the current chapter. Only when the chapter ends do you switch. Programs behave the same way: for a
stretch of time, all their memory references fall inside a small set of pages (the current loop's code, its
local variables, the array it is scanning). That empirical tendency is **locality of reference**.
:::

:::definition{#locality term="Locality of reference" depth="standard"}
**Locality of reference** is the observation that a process's references cluster: over any short interval, the
pages it touches are a small subset of its total pages — typically the pages of the code and data it is using
*right now*. It is a tendency, not a guarantee: a reference is *likely* to be to one of the pages used in the last
few references (GATE 1997's phrasing), never *certain* to be. Locality is the single property that makes demand
paging fast: the resident set serves almost every reference, so faults stay rare.
:::

Watch a sliding window of Δ = 4 references move over a reference string — the window almost always contains the
next reference:

:::viz{#viz-locality spec="os-working-sets-thrashing-locality" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 1997 tests the definition — "likely one of the last few pages", not "always the previous
page" and not "always in memory". *Common mistake:* reading locality as a guarantee ("will always be to the page
used in the previous reference" is false — that is option A of GATE 1997, and it is wrong).

::::example{#ex-locality level="easy" title="Which statement about locality is true?" depth="quick"}
Locality of reference implies that the next page reference of a process:
(a) will always be to the page of the previous reference;
(b) is likely to be to one of the pages used in the last few references;
(c) will always be to a page already in memory;
(d) will always cause a page fault.

:::step{why="Locality is an empirical tendency, never a guarantee: 'likely', not 'always'. And a resident page does not imply the next reference hits it; a fault is the opposite of what locality predicts."}
Only (b) states the tendency correctly.
:::

:::answer
(b). GATE 1997's key. (a), (c) and (d) all replace 'likely' with 'always', which locality does not promise.
:::
::::

## The working-set model

:::intuition{#ws-analogy title="The tools on your desk" depth="standard"}
A carpenter's bench is small, but while building one chair he needs only a handful of tools — the saw, the
hammer, two chisels. Those tools are his **working set**: the small set of things the current task touches. Tomorrow
the chair is done and the working set changes to the plane and the sander. You do not need the whole workshop on
the bench; you need the working set. If the bench is smaller than the working set, he spends the day fetching
tools — that is thrashing.
:::

:::definition{#ws-model term="Working set W(t, Δ)" depth="standard"}
The **working set** of a process at time $t$ with window $\\Delta$ is

$$W(t, \\Delta) = \\{\\text{distinct pages referenced at times } t-\\Delta+1, \\dots, t\\}.$$

It is the set of pages the process has touched in the last $\\Delta$ references — the pages it is "working on".
The **working-set size** $|W(t, \\Delta)|$ is how many frames the process needs at time $t$ to run without
faulting: if the OS gives it that many frames, almost every reference hits.
:::

:::definition{#ws-fault-rule term="GATE's fault rule for the working-set model" depth="standard"}
In GATE's convention, a reference to page $p$ at time $t$ causes a **page fault** iff $p \\notin W(t-1, \\Delta)$ —
the page is not among the distinct pages of the **previous** $\\Delta$ references. After the reference, the
process needs $|W(t, \\Delta)|$ frames (the current reference included in the window). Note the two windows:
the fault is decided by the window **before** the reference; the frame need is measured **after** it.
:::

Follow the model compute $W$ reference by reference on a small trace:

:::viz{#viz-wsmodel spec="os-working-sets-thrashing-wsmodel" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 1992 computes exactly this — the working set at each reference of a 10-reference
string with $\\Delta = 4$, counting faults and average frames. *Common mistake:* including the current reference
in the fault test (then nothing ever faults) or using the raw reference list instead of the distinct-page set.

:::trick{#trick-ws title="Shortcut: count DISTINCT pages in the window" depth="standard"}
$W(t, \\Delta)$ is a **set** — repeated references inside the window count once. Procedure per reference: write
the last $\\Delta$ references (including the current one), keep only the distinct pages, fault iff the current page
was absent from the previous window. *Worked use:* window of 4 with refs `c c d b`: distinct pages before the
`b` are {c, d} (plus earlier ones in range) — `b` ∉ W → fault; after adding `b`, $|W|$ counts {…, b} once even
though `c` appears twice.
:::

::::example{#ex-ws-small level="easy" title="Working set of a tiny trace" depth="standard"}
Reference string 1, 2, 3, 1 with $\\Delta = 3$, starting empty. Give $W$ after each reference, the faults, and the
average frames needed.

:::step{why="Fault iff the page is not among the distinct pages of the previous 3 references."}
t=1: page 1, W before = {} -> FAULT. W(1) = {1}, needs 1 frame.
:::

:::step{why="t=2: page 2 not in {1} -> FAULT. W(2) = {1,2}, 2 frames. t=3: page 3 not in {1,2} -> FAULT. W(3) = {1,2,3}, 3 frames."}
t=4: page 1 IS in {1,2,3} -> hit. W(4) = {2,3,1}, still 3 frames.
:::

:::answer
3 faults (first touches of 1, 2, 3), one hit; frames needed after each reference: 1, 2, 3, 3 — average 2.25 frames.
:::
::::

::::example{#ex-ws-window-shrink level="medium" title="The window slides and the working set shrinks" depth="standard"}
Reference string 5, 5, 5, 5, 6 with $\\Delta = 2$. What is $W(t, 2)$ after each reference, and how many faults?

:::step{why="Δ = 2 keeps only the last two references. Repeats collapse in the set."}
t=1: W before {} -> fault; W(1) = {5}. t=2: 5 ∈ {5} -> hit; W(2) = {5}. t=3, t=4: hits; W = {5}.
:::

:::step{why="t=5: page 6 not in W(4) = {5} -> fault; W(5) = {5, 6}, 2 frames."}
Faults: 2 (page 5 at t=1, page 6 at t=5).
:::

:::answer
2 faults; |W| after each reference = 1, 1, 1, 1, 2 — average 1.2 frames. A tight loop keeps the working set tiny.
:::
::::

:::note{#recap-ws title="Recap" depth="quick"}
$W(t, \\Delta)$ = distinct pages among the last $\\Delta$ references. A reference faults iff its page is not in
$W(t-1, \\Delta)$; afterwards the process needs $|W(t, \\Delta)|$ frames. Locality is why $|W|$ stays small.
:::

## Thrashing: when the system spends its life paging

:::intuition{#thrash-analogy title="The print shop with fifty thesis jobs" depth="standard"}
The print shop's printer can hold one job at a time. With fifty huge jobs queued, the operator swaps the paper
stack fifty times per page: every job is "in progress", nothing finishes, and the machine's output collapses to
zero. The shop is **thrashing** — busy with page-sized I/O, not with printing. A computer thrashes when its
processes have too few frames: they fault on nearly every reference, and the CPU is spent in the page-fault
handler.
:::

:::definition{#thrashing-def term="Thrashing" depth="standard"}
**Thrashing** occurs when a process does not have enough frames to hold its working set: it page-faults on almost
every memory reference, so the system spends most of its time servicing page faults (disk I/O) instead of
executing instructions. Thrashing **implies excessive page I/O** (GATE 1997's key) — it does not reduce page I/O,
does not improve performance, and it does *not* by itself decrease the degree of multiprogramming; the OS must do
that (next sections).
:::

:::definition{#thrash-cause term="The cause of thrashing" depth="standard"}
The cause is a mismatch: the total working-set sizes of the running processes exceed the available frames, so some
process gets fewer frames than $|W|$. That process faults on every access; the OS then spends the CPU on page
faults, and CPU utilisation collapses. Adding more processes makes it worse, because frames per process shrink
further.
:::

Watch one process with an 8-page working set squeezed into 3 frames — every reference faults:

:::viz{#viz-cause spec="os-working-sets-thrashing-cause" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 1997 asks what thrashing implies — excessive page I/O (option C); options "reduces page
I/O" and "improves performance" are backwards. *Common mistake:* thinking thrashing *decreases* the degree of
multiprogramming by itself — the OS decreases it deliberately (suspend), thrashing alone just makes everything
slow.

::::example{#ex-thrash-identify level="easy" title="Spot the thrashing statement" depth="quick"}
Which statement about thrashing is true? (a) it reduces page I/O; (b) it decreases the degree of
multiprogramming; (c) it implies excessive page I/O; (d) it improves system performance.

:::step{why="Thrashing = the system is almost entirely busy with page faults: page I/O is excessive, performance collapses. The degree of multiprogramming is an OS decision, not a consequence of thrashing."}
Only (c) is true.
:::

:::answer
(c). GATE 1997's key.
:::
::::

## CPU utilisation vs the degree of multiprogramming

:::intuition{#dmp-analogy title="Too many cooks" depth="standard"}
One cook in a kitchen with a small counter finishes meals steadily. Add cooks and throughput rises — until there
are so many that each has less counter space than their current recipe needs: they keep dropping ingredients and
fetching them again, and the kitchen's output falls. The number of cooks is the **degree of multiprogramming**
(DMP); the counter space per cook is the frames per process.
:::

:::definition{#dmp-def term="Degree of multiprogramming (DMP)" depth="standard"}
The **degree of multiprogramming** is the number of processes resident (running or ready) in memory at once.
With $F$ frames and DMP $= d$, each process gets about $F/d$ frames (under equal allocation). As $d$ grows,
frames per process shrink; once $F/d$ drops below a process's working-set size $|W|$, that process thrashes.
:::

:::definition{#thrash-curve term="The thrashing curve" depth="standard"}
Plotting **CPU utilisation** (fraction of time doing useful work) against the **degree of multiprogramming**
gives a curve that rises while every process has enough frames, peaks at a knee $d^*$, and then **collapses**:
past the knee, adding processes *reduces* useful work because page faults dominate. For $F$ frames and
working-set size $w$ per process, the knee is at $d^* = \\lfloor F / w \\rfloor$.
:::

Watch frames per process shrink as processes are added, then watch the full curve:

:::viz{#viz-degree spec="os-working-sets-thrashing-degree" mode="animate" depth="standard"}
:::

:::viz{#viz-curve spec="os-working-sets-thrashing-curve" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** the curve's shape is a favourite conceptual question — thrashing is the collapse past
the knee, i.e. excessive page I/O at high DMP. *Common mistake:* believing that more processes always means more
CPU work done; past the knee it means less.

::::example{#ex-knee level="easy" title="Find the knee" depth="quick"}
A machine has 100 frames. Every process has a working set of 10 pages. At which degree of multiprogramming does
thrashing begin?

:::step{why="Frames per process = F/d; thrashing when F/d < w, i.e. d > F/w."}
$d^* = \\lfloor 100/10 \\rfloor = 10$: at d = 10 each gets exactly 10 frames (OK); at d = 11 each gets 9 < 10 -> thrashing.
:::

:::answer
Thrashing begins at DMP = 11; the knee (last safe value) is 10.
:::
::::

::::example{#ex-curve-read level="medium" title="Reading the curve" depth="standard"}
A system shows CPU utilisation 90% at DMP 4, 100% at DMP 8, and 5% at DMP 20. What is happening at DMP 20, and what
should the OS do?

:::step{why="Utilisation collapsed while DMP rose: the signature of the thrashing curve past its knee — frames per process fell below the working sets, faults dominate."}
At DMP 20 the system is thrashing.
:::

:::step{why="The remedy is load control: suspend (swap out) some processes so the rest fit their working sets."}
Suspend processes until Σ WS(running) ≤ frames.
:::

:::answer
Thrashing; the OS should reduce the DMP (suspend processes) — utilisation recovers because faults stop.
:::
::::

::::example{#ex-dmp-frames level="medium" title="Frames per process at each DMP" depth="standard"}
A machine has 96 frames; each of the running processes needs 8 pages. For DMP = 1, 6, 12, 13, give frames per
process and say whether thrashing is expected.

:::step{why="frames each = floor(96/d) (remainder free); thrashing when frames each < 8."}
d=1: 96; d=6: 16; d=12: 8; d=13: 7.
:::

:::answer
d = 1, 6, 12 are safe (96, 16, 8 ≥ 8); d = 13 gives 7 < 8 frames each — thrashing expected.
:::
::::

:::trick{#trick-knee title="Shortcut: the knee is F/w" depth="standard"}
Thrashing starts at the first $d$ with $\\lfloor F/d \\rfloor < w$, i.e. just past $d^* = \\lfloor F/w \\rfloor$.
*Worked use:* $F = 100$, $w = 10$ → knee 10, thrashing from 11. $F = 96$, $w = 8$ → knee 12, thrashing from 13.
:::

## Preventing thrashing I: the working-set strategy

:::intuition{#ws-strategy-analogy title="Not everyone can be on stage" depth="standard"}
A stage fits three performers with their props. If five try to rehearse at once, each gets a corner and the
rehearsal fails. The director's rule: only let on stage as many performers as fit with their props; the rest wait
backstage. If a corner is free, call one more up. That is the **working-set strategy**: keep $\\sum |W|$ of the
running processes within the frames.
:::

:::definition{#ws-strategy term="The working-set strategy (load control)" depth="standard"}
The OS monitors each process's working set $W(t, \\Delta)$ and keeps the **sum of the working sets of the running
processes** within the available frames:
1. if $\\sum |W_i|$ of running processes exceeds the total frames, the OS **suspends** (swaps out) a process —
   typically the one with the largest working set — until the sum fits;
2. if there are enough **extra** (free) frames, the OS **initiates** (resumes) another process.
Both actions are what GATE IT 2006's answer says the OS does to prevent thrashing.
:::

:::viz{#viz-suspend spec="os-working-sets-thrashing-suspend" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** IT 2006 asks exactly which of the two actions the OS performs — both (option D).
*Common mistake:* thinking only suspension is done, or only initiation.

::::example{#ex-ws-strategy level="medium" title="Who gets suspended?" depth="standard"}
Three running processes have working-set sizes 4, 5 and 3 pages; the machine has 10 frames. What does the
working-set strategy do, and what is the running sum afterwards?

:::step{why="Σ WS = 4 + 5 + 3 = 12 > 10: they cannot all be resident."}
Suspend the largest — the 5-page process.
:::

:::step{why="Running sum becomes 4 + 3 = 7 ≤ 10, leaving 3 spare frames."}
7 ≤ 10: the remaining two fit; 3 frames spare may later start a resumed process.
:::

:::answer
Suspend the process with WS 5; running sum 7 ≤ 10, with 3 frames spare.
:::
::::

::::example{#ex-ws-strategy-2 level="medium" title="When may a new process be initiated?" depth="standard"}
Two processes run with working sets of 6 and 4 pages on a 16-frame machine; a third process (WS 5) is suspended.
May the OS resume it?

:::step{why="Running sum = 6 + 4 = 10 ≤ 16; spare = 16 − 10 = 6 ≥ 5 = the suspended process's WS."}
Yes: 10 + 5 = 15 ≤ 16, so all three working sets fit.
:::

:::answer
Yes — resume the third process; total 15 ≤ 16 frames. (If its WS were 7, 10 + 7 = 17 > 16, so it would stay suspended.)
:::
::::

:::trick{#trick-sum-ws title="Shortcut: check the SUM, not the count" depth="standard"}
Thrashing is decided by $\\sum |W_i|$ vs $F$, never by the number of processes alone. Suspend the largest working
set first (it frees the most frames per suspension). *Worked use:* IT 2006's statement 2 is exactly
"suspend if the sum of the working-set sizes exceeds the available frames".
:::

## Preventing thrashing II: page-fault frequency (PFF)

:::intuition{#pff-analogy title="The fever chart" depth="standard"}
A patient's fever is watched against two lines on a chart: above the upper line, escalate treatment; below the
lower line, ease off. The OS does the same with each process's **page-fault frequency** — its fault rate — and
steers it into a band by moving frames.
:::

:::definition{#pff-def term="Page-fault frequency (PFF)" depth="standard"}
The **page-fault frequency** of a process is the fraction of its memory references that cause page faults,
$\\text{PFF} = \\text{faults} / \\text{references}$ over a recent window. A low PFF means the process has enough
frames; a very high PFF means it is thrashing.
:::

:::definition{#pff-bounds term="PFF control with upper and lower bounds" depth="standard"}
The OS fixes an **upper bound** $U$ and a **lower bound** $L$ on the PFF and adjusts the process's frame allocation:
- PFF $> U$: the process is thrashing — give it **more frames** (up to its maximum); if no frame is free, the
  working-set strategy suspends it instead;
- PFF $< L$: the process has spare capacity — take a frame **back** (down to its minimum);
- $L \\le$ PFF $\\le U$: keep the allocation.
:::

:::viz{#viz-pff spec="os-working-sets-thrashing-pff" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** PFF questions ask which direction frames move at a given fault rate. *Common mistake:*
allocating more frames when PFF is *low* — that is backwards; low PFF means the process can spare a frame.

::::example{#ex-pff-1 level="easy" title="Which way do the frames go?" depth="quick"}
A process has 5 frames; its measured PFF is 0.55 with bounds $L = 0.10$, $U = 0.40$. What does the PFF scheme do?

:::step{why="0.55 > U = 0.40: the fault rate is too high — the process needs more frames."}
Allocate one more frame: 5 → 6 (if a frame is free; otherwise suspend it via the working-set strategy).
:::

:::answer
Give it more frames (5 → 6), or suspend it if no frame is free.
:::
::::

::::example{#ex-pff-2 level="medium" title="A process with spare frames" depth="standard"}
A process has 5 frames (minimum 2, maximum 8); its PFF is 0.05 with $L = 0.10$, $U = 0.40$. What happens? And if
its PFF were 0.20?

:::step{why="0.05 < L = 0.10: faults are rarer than the healthy band — the process can give a frame back."}
0.05 < 0.10 → take one frame back: 5 → 4 (not below the minimum 2).
:::

:::step{why="0.20 lies inside [0.10, 0.40]: no change."}
0.20 ∈ [L, U] → keep 5 frames.
:::

:::answer
PFF 0.05 → frames 5 → 4; PFF 0.20 → keep 5.
:::
::::

::::example{#ex-pff-measure level="medium" title="Measuring the PFF" depth="standard"}
Over the last 10,000 references a process faulted 300 times. Is it thrashing if $U = 0.40$, $L = 0.10$?

:::step{why="PFF = faults/references = 300/10000 = 0.03."}
0.03 < L = 0.10 → the process has more frames than it needs.
:::

:::answer
PFF = 0.03 < 0.10: not thrashing at all — it is below the lower bound, so the PFF scheme would take a frame
back (down to its minimum).
:::
::::

:::trick{#trick-pff title="Shortcut: PFF = faults / references, then compare with the band" depth="standard"}
Compute the ratio first, then compare: above $U$ → more frames (or suspend), below $L$ → give one back, inside →
keep. *Worked use:* 300 faults in 10,000 references → 0.03 < 0.10 → spare frames.
:::

## The minimum frames per process

:::intuition{#minframes-analogy title="Two hands needed for one cut" depth="standard"}
A large sheet of paper folded across a table edge: to cut it with scissors you need one hand on each side — two
points of contact. One hand is not "a bit short", it is unable to do the cut at all. Some instructions touch two
pages at once (an operand straddling a page boundary); the process needs a frame for each, or it can never
execute that instruction.
:::

:::definition{#min-frames term="Minimum frames per process" depth="standard"}
Every process has a **minimum number of frames** below which it cannot run — it would fault on every instruction
forever. The minimum is determined by the **instruction set architecture**: the maximum number of pages a single
instruction can touch (e.g. an instruction whose source and destination operands can each straddle a page boundary
needs up to 4 frames: 2 for the source, 2 for the destination). It is NOT set by the amount of RAM, the page
size, or the number of processes. Frame allocations (equal, proportional) are clamped at this minimum.
:::

:::viz{#viz-minframes spec="os-working-sets-thrashing-minframes" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2004 (in Lesson 1) asked what determines the minimum — the instruction set
architecture. *Common mistake:* answering "physical memory size" or "page size".

::::example{#ex-minframes level="medium" title="Below the minimum" depth="standard"}
1 KB pages. An instruction reads a 4-byte word at address 2050 and writes a 4-byte word at address 4098. The
process has 1 frame. What happens?

:::step{why="2050 = 2×1024 + 2 → page 2, offset 2. 4098 = 4×1024 + 2 → page 4, offset 2. The instruction needs pages 2 and 4 at once."}
Minimum frames = 2.
:::

:::step{why="With 1 frame: page 2 loads (fault), retry faults on page 4 (evicting page 2), retry faults on page 2 again — an endless fault loop."}
The instruction never completes; the process thrashes on one instruction.
:::

:::answer
An infinite page-fault loop between pages 2 and 4 — the process can never run with fewer than 2 frames.
:::
::::

## Program structure and page faults

:::intuition{#array-analogy title="Walking a library shelf vs jumping across the hall" depth="standard"}
A 2-D array stored row-major is like a long shelf read left to right, row after row. If you walk along the shelf
(row by row), every step is next to the last — few trips. If you instead read the shelf column by column, every
step jumps a whole shelf length — with a small trolley (few frames) you keep revisiting shelves you just left.
:::

:::definition{#prog-structure term="Program structure affects page faults" depth="standard"}
The same computation can generate wildly different reference strings depending on the **order of loops and the
layout of data**. A row-major array traversed row by row touches each page many times consecutively (few faults);
the same array traversed column by column jumps by `cols` elements per access — if that stride is at least the
page size, **every access lands on a different page**, and with fewer frames than pages, every access faults.
Program structure is therefore a first-class performance factor in a paged system.
:::

:::definition{#array-traversal term="Row vs column traversal of a row-major array" depth="standard"}
For `A[R][C]` stored row-major with page size holding $e$ elements: element `A[r][c]` is at index $rC + c$, page
$\\lfloor (rC + c)/e \\rfloor$. Row-major traversal (`for r: for c:`) walks pages in order with $e$ consecutive
accesses per page. Column traversal (`for c: for r:` of `A[r][c]`, i.e. the loop `for i: for j: A[j][i]`) has
stride $C$ elements per step: it touches $\\lceil C/e \\rceil$-spaced pages, and each column visits up to $\\lceil R C
/ e \\rceil$... in the GATE case every column touches **all** pages of the array.
:::

See the same 8×8 array traversed both ways — 8 faults vs 64 faults with the same 6 frames:

:::viz{#viz-array spec="os-working-sets-thrashing-array" mode="animate" depth="standard"}
:::

:::viz{#viz-struct spec="os-working-sets-thrashing-struct" mode="animate" depth="standard"}
:::

And here is the address arithmetic in a small, complete C program — the column stride is what decides the page
jumps (compiled and run by the lesson's check script):

```c
#include <stdio.h>
static int D[128][128];
int main(void) {
    long stride = (long)((char *)&D[1][0] - (char *)&D[0][0]);
    printf("sizeof(int) = %zu\n", sizeof(int));
    printf("row stride = %ld bytes = %ld elements\n", stride, stride / (long)sizeof(int));
    printf("frame = 512 elements -> %ld column accesses share one page\n",
           512 / (stride / (long)sizeof(int)));
    printf("array pages = %d\n", 128 * 128 / 512);
    return 0;
}
```

```text
sizeof(int) = 4
row stride = 512 bytes = 128 elements
frame = 512 elements -> 4 column accesses share one page
array pages = 32
```

**Why it matters in GATE:** 2023 asks for the fault count of a column traversal of `D[128][128]` — 4096. *Common
mistake:* counting one fault per element, or assuming row-major traversal; the stride is 128 elements = ¼ page,
so 4 accesses share a page and each column visits all 32 pages.

::::example{#ex-array-mini level="medium" title="Mini array: 8 vs 64" depth="standard"}
`int A[8][8]`, row-major, one row (8 ints) per page, 6 frames, LRU. Count faults for row-major and column-major
traversal.

:::step{why="Row-major: pages 0,0,…,0 (8 times), 1,1,… — 8 distinct pages, one fault each (6 frames, but each page is finished before the next): 8 faults."}
Row traversal faults: 8.
:::

:::step{why="Column-major: pages 0,1,2,…,7,0,1,… — each column visits all 8 pages; with 6 frames, page 0 is evicted before it returns: every one of the 64 accesses faults."}
Column traversal faults: 64.
:::

:::answer
8 vs 64 — an 8× difference from loop order alone. (Computed by oslib_c6_03.array_faults; the scene shows the same.)
:::
::::

::::example{#ex-stride level="medium" title="When does every access fault?" depth="standard"}
An array with $C$ columns is traversed column-wise; the page holds $e$ elements. When does each access land on a
new page?

:::step{why="Stride between consecutive column accesses = C elements. Pages advance by C/e per access."}
If $C \\ge e$ (stride ≥ one page), every access is on a different page than the last.
:::

:::step{why="With fewer frames than the number of pages the loop visits in a cycle, none of them survives: every access faults."}
GATE 2023: C = 128, e = 512 → 4 accesses per page, but a column visits all 32 pages > 30 frames → 32 faults per column.
:::

:::answer
Stride ≥ page size (in elements) makes consecutive accesses land on different pages; if the loop's cyclic page
span exceeds the frames, every access faults.
:::
::::

## TLB reach vs the working set

:::intuition{#tlb-analogy-2 title="The tray holds 128 cards" depth="standard"}
The shopkeeper's tray holds 128 catalogue cards — one per shelf. A customer browsing 200 shelves cannot have all
their cards on the tray: 72 shelves always send her to the basement ledger (the page table in memory), even
though every book is on some shelf (in memory). The TLB's **reach** is the tray's capacity.
:::

:::definition{#tlb-reach term="TLB reach vs working set" depth="standard"}
The **TLB reach** is entries × page size — the total memory whose translations the TLB can hold at once. If the
working set's bytes (pages × page size) exceed the reach, references to the uncovered pages miss the TLB on every
access and pay a page-table walk — **without** page-faulting (the pages are resident). A TLB hit always implies the
page is present (a hit can never fault), but a present page does not imply a hit.
:::

:::viz{#viz-tlbreach spec="os-working-sets-thrashing-tlbreach" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** reach = entries × page size (2019, 2026 in the TLB lesson); here the point is the
comparison with $|W|$: the fault rate is capped by frames, the TLB hit rate by reach. *Common mistake:* believing
that pages in memory are always TLB-cached.

::::example{#ex-tlb-ws level="medium" title="Does the TLB cover the working set?" depth="standard"}
TLB with 128 entries, 4 KB pages. A process's working set is 200 pages. Are all its working-set references TLB
hits? Any page faults?

:::step{why="Reach = 128 × 4 KB = 512 KB = 128 pages < 200 pages of the WS (800 KB)."}
Only 128 of the 200 working-set pages can be cached.
:::

:::step{why="All 200 pages are in memory (assume enough frames), so no faults — but 72 pages miss the TLB every time."}
200 pages resident → 0 faults; 72/200 of references TLB-miss + walk.
:::

:::answer
No — 128 pages fit the reach, 72 miss the TLB on every access (page-table walk, no fault). tlb_covers_ws(128, 4096, 200) = False.
:::
::::

## Fixing thrashing: the three remedies

:::viz{#viz-fixes spec="os-working-sets-thrashing-fixes" mode="animate" depth="standard"}
:::

:::definition{#thrash-fixes term="Remedies for thrashing" depth="standard"}
When the PFF shows thrashing: (1) **change program structure** — traverse data in storage order so the working set
shrinks (cheapest); (2) **add memory** — more frames so $F/d \\ge |W|$ (why adding RAM speeds up a paging machine,
GATE 2005); (3) **load control** — suspend processes (working-set strategy) or move frames (PFF) so the running
processes' working sets fit. Detection is via the PFF rising above its upper bound, or the utilisation curve's
collapse.
:::

::::example{#ex-fixes-pick level="easy" title="Cheapest fix first" depth="quick"}
A machine thrashes while running a column-major traversal. List the remedies in order of cost.

:::step{why="Structure fix costs nothing (rewrite the loop); RAM costs money; suspending reduces multiprogramming deliberately."}
1) row-major traversal, 2) more frames/RAM, 3) suspend processes (load control).
:::

:::answer
Structure first (free), then memory, then load control.
:::
::::

## GATE questions on this lesson

Each question below is preceded by one line on what it tests and which section/scene to revise; the numeric
questions get their own animated walkthrough.

**Working-set computation (faults + average frames)** — tests the working-set model and GATE's fault rule; revise
§The working-set model and the scene:

:::viz{#pyq-1992-viz spec="os-working-sets-thrashing-pyq1992" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1992-b-12-b" tests="ws-model,ws-fault-rule" depth="standard"}
:::

**Locality of reference** — tests the definition (likely, not certain); revise §Locality of reference:

:::pyq{id="cse-1997-a-20" tests="locality" depth="standard"}
:::

**What thrashing implies** — tests the definition; revise §Thrashing and the curve scene:

:::pyq{id="cse-1997-a-24" tests="thrashing-def,thrash-curve" depth="standard"}
:::

**The working-set strategy against thrashing** — tests suspend/initiate; revise §Preventing thrashing I and the
scene:

:::viz{#pyq-it06-viz spec="os-working-sets-thrashing-suspend" mode="animate" depth="standard"}
:::

:::pyq{id="it-2006-cs-12" tests="ws-strategy" depth="standard"}
:::

**Program structure: column traversal fault count (NAT)** — tests stride vs page size and per-column faults;
revise §Program structure and the scene:

:::viz{#pyq-2023-viz spec="os-working-sets-thrashing-pyq2023" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2023-cs-47" tests="prog-structure,array-traversal" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-06-03-q01" depth="standard"}
:::

:::practice{id="nx-os-06-03-q02" depth="standard"}
:::

:::practice{id="nx-os-06-03-q03" depth="standard"}
:::

:::practice{id="nx-os-06-03-q04" depth="standard"}
:::

:::practice{id="nx-os-06-03-q05" depth="standard"}
:::

:::practice{id="nx-os-06-03-q06" depth="standard"}
:::

:::practice{id="nx-os-06-03-q07" depth="standard"}
:::

:::practice{id="nx-os-06-03-q08" depth="standard"}
:::

:::practice{id="nx-os-06-03-q09" depth="standard"}
:::

:::practice{id="nx-os-06-03-q10" depth="standard"}
:::

:::practice{id="nx-os-06-03-q11" depth="standard"}
:::

:::practice{id="nx-os-06-03-q12" depth="standard"}
:::

:::practice{id="nx-os-06-03-q13" depth="standard"}
:::

:::practice{id="nx-os-06-03-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Locality of reference**: references cluster in a small set of pages over a short window — likely, never
  guaranteed. It is what makes demand paging work.
- **Working set** $W(t, \\Delta)$ = distinct pages among the last $\\Delta$ references. GATE's rule: a reference at
  $t$ faults iff its page $\\notin W(t-1, \\Delta)$; afterwards the process needs $|W(t, \\Delta)|$ frames.
- **Thrashing**: a process with fewer frames than $|W|$ faults on nearly every access — the system is busy with
  page I/O (excessive), not work. Cause: $\\sum |W_i|$ of running processes > frames.
- **Degree of multiprogramming** $d$: frames per process $\\approx F/d$; the utilisation-vs-DMP curve rises, peaks
  at the knee $d^* = \\lfloor F/w \\rfloor$, then collapses — past the knee more processes means less work done.
- **Working-set strategy**: suspend the largest working set when $\\sum |W| > F$; initiate a process when spare
  frames exist (both — IT 2006).
- **PFF** = faults/references; above the upper bound give more frames (or suspend), below the lower bound give
  one back, inside the band keep.
- **Minimum frames** per process: set by the ISA (pages one instruction can touch); below it the process faults
  forever.
- **Program structure**: row-major array traversed column-wise has stride = C elements; if the loop's page span
  exceeds the frames, every access faults (GATE 2023: 128 columns × 32 pages = 4096 faults vs 32 row-major).
- **TLB reach** = entries × page size; if the working set exceeds it, resident pages still miss the TLB (walk,
  no fault). A TLB hit can never fault; a present page need not hit.
- **Fixes**: structure first, then memory, then load control (suspend / PFF).
:::

## Common mistakes

- Including the current reference in the fault test of the working-set model — then nothing ever faults; the fault
  test uses $W(t-1, \\Delta)$.
- Counting references instead of DISTINCT pages in $W(t, \\Delta)$.
- Saying thrashing "decreases the degree of multiprogramming" or "reduces page I/O" — it implies excessive page
  I/O; reducing DMP is the OS's deliberate response.
- Forgetting the knee: past $d^* = \\lfloor F/w \\rfloor$, more processes means LESS utilisation.
- Moving frames the wrong way in PFF: high PFF → more frames; low PFF → give one back.
- In array questions, counting one fault per element or assuming row-major traversal; compute the stride in
  elements, divide by elements-per-page, and count pages per column.
- Believing that pages in memory are always TLB-cached — reach = entries × page size caps that.
- Saying the minimum frames depend on RAM size or page size — the ISA decides.
