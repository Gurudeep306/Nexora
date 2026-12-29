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

For one exercise you need three books at the same time: the textbook, the notebook and the formula sheet.

Now imagine a desk with room for only **two**. You read a line in the textbook, fetch the notebook, and the formula sheet has to go. The next line needs the formula sheet, and the textbook has to go. You walk all evening, and the exercise is never finished.

You are very busy, and you get nothing done. When this happens to a computer, it is called **thrashing**.

:::why{#why-working-sets}
- **The problem:** the CPU has nothing to do, because all processes wait for the disk.
- **The obvious way:** start more processes, so that the CPU has work.
- **Where it hurts:** each process now gets even fewer frames, faults more often, and waits even more. Suddenly the whole computer nearly stands still.
- **The idea:** find out how many pages each process needs *right now* (its **working set**). Let only as many run as fit with their working sets. The others wait.
:::

:::viz{#story-crowded-desk-viz spec="os-story-crowded-desk" mode="animate"}
:::

:::terms{#terms-working-sets}
- **Locality:** for a while, a program uses the same few pages.
- **Working set:** the different pages used in the last Δ references.
- **Window Δ:** how far back we look.
- **Thrashing:** more time goes into moving pages than into work.
- **Degree of multiprogramming:** how many processes are in memory.
- **PFF:** page-fault frequency, how often a process faults.
:::

:::world{#world-working-sets}
- **Too many programs open:** the disk light never goes off, the mouse hardly moves, and closing one program helps at once.
- **More RAM** makes such a computer fast again, although its CPU is the same.
- **Your own code:** a loop that walks through a matrix column by column can be many times slower than one that goes row by row.
- **You:** ten tasks at once, and all your time goes into switching between them.
:::

**The path.** Why programs need only a few pages at a time. How to measure it with a window. What happens when there are too few frames, and two ways to prevent it. Then two things that a programmer can influence: the order of loops, and the reach of the TLB.

## Where this fits

- **You can already:** count page faults for a reference string and a number of frames ([page replacement](lesson:page-replacement)).
- **What is still missing:** where does the number of frames come from? How many does a process *need*?
- **What comes next:** virtualization uses the same page tables once more, one storey higher.

## Locality of reference

:::intuition{#locality-analogy title="One notebook per subject" depth="standard"}
Watch yourself while studying. For an hour you use the same two or three books. Then you change the subject, and for the next hour it is another two or three. You never need all fifty in one hour.

Programs are like this too. While a loop runs, it needs the page with its code, the page with its variables and the pages of its array. When the loop is finished, it needs others. This habit is called **locality of reference**.
:::

:::definition{#locality term="Locality of reference" depth="standard"}
**Locality of reference:** in any short time, a process touches only a small part of its pages, usually those with the code and data it is working on right now.

- It is a tendency, not a law. The next reference is *likely* to go to a recently used page (GATE 1997's wording), never *certain*.
- Demand paging depends on it. If the pages in use are in memory, nearly all references are hits.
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

:::step{why="Locality is an empirical tendency, never a guarantee: 'likely', not 'always'."}
Options (a), (c) and (d) all replace 'likely' with 'always', which locality does not promise.
:::

:::step{why="A resident page does not imply the next reference hits it, and locality certainly does not predict faults — it predicts the opposite: repeats of recent pages."}
Only (b) states the tendency correctly.
:::

:::answer
(b). GATE 1997's key. (a), (c) and (d) all replace 'likely' with 'always', which locality does not promise.
:::
::::

::::example{#ex-locality-2 level="easy" title="Distinct pages in the window" depth="standard"}
Reference string 3, 3, 4, 3, 4 with $\Delta = 3$. How many DISTINCT pages are in $W(5, 3)$, and how many of the 5
references fault?

:::step{why="W(5,3) is the set of distinct pages among the last 3 references (t = 3, 4, 5): {4, 3, 4} collapses to {3, 4}."}
|W(5,3)| = 2.
:::

:::step{why="Fault iff the page is not in the previous window: t=1 page 3 faults (empty), t=2 hit, t=3 page 4 not in {3} faults, t=4 page 3 IS in {3,4} hit, t=5 page 4 IS in {4,3} hit."}
Faults: 2.
:::

:::answer
|W(5,3)| = 2 distinct pages; 2 faults out of 5 references.
:::
::::

::::example{#ex-locality-3 level="medium" title="A tight loop faults rarely" depth="standard"}
Reference string a, b, a, b, c with $\Delta = 2$. Count the faults.

:::step{why="t=1 a faults (empty window); t=2 b not in {a} faults; t=3 a IS in {a,b} hit; t=4 b IS in {a,b} hit."}
t=1..4: 2 faults, 2 hits.
:::

:::step{why="t=5: c is not in W(4,2) = {a,b} -> fault."}
Total 3 faults.
:::

:::answer
3 faults (a, b, c first touches); the a/b alternation never faults because both pages stay in the Δ = 2 window.
:::
::::

::::example{#ex-locality-4 level="gate" title="A third page breaks the alternation" depth="standard"}
Reference string 1, 2, 1, 3, 2, 1 with $\Delta = 2$. Count the faults.

:::step{why="Δ = 2 holds only two pages. t=1: 1 faults. t=2: 2 faults. t=3: 1 ∈ {1,2} hit. t=4: 3 ∉ {2,1} fault."}
t=1..4: 3 faults, 1 hit.
:::

:::step{why="t=5: 2 ∉ W(4,2) = {1,3} -> fault. t=6: 1 ∉ W(5,2) = {3,2} -> fault. A third page pushes the older ones out of the window, so even returning pages fault."}
Total 5 faults out of 6 references.
:::

:::answer
5 faults. With a window smaller than the loop's page span, locality stops helping — the working set has outgrown Δ.
:::
::::

## The working-set model

:::intuition{#ws-analogy title="The tools on your desk" depth="standard"}
How large does your desk have to be? Not as large as the shelf. Just large enough for the books you are using **now**. And how do you find out which these are? Look back over the last hour and write down every book you touched, each one once.

That list is the **working set**. It changes slowly as you move on to the next task.
:::

:::definition{#ws-model term="Working set W(t, Δ)" depth="standard"}
The **working set** of a process at time $t$ with window $\Delta$ is

$$W(t, \Delta) = \{\text{distinct pages referenced at times } t-\Delta+1, \dots, t\}.$$

It is the set of pages the process has touched in the last $\Delta$ references — the pages it is "working on".
The **working-set size** $|W(t, \Delta)|$ is how many frames the process needs at time $t$ to run without
faulting: if the OS gives it that many frames, almost every reference hits.
:::

:::definition{#ws-fault-rule term="GATE's fault rule for the working-set model" depth="standard"}
GATE uses two windows, and it helps to keep them apart:

- **Fault or not?** Look at the window *before* the reference. Page $p$ at time $t$ faults exactly when $p \notin W(t-1, \Delta)$.
- **How many frames?** Look at the window *after* it, with the current reference included: $|W(t, \Delta)|$.
:::

Follow the model compute $W$ reference by reference on a small trace:

:::viz{#viz-wsmodel spec="os-working-sets-thrashing-wsmodel" mode="animate" depth="standard"}
:::

**Try it: slide the window.** The bracket covers the last Δ touches. The different pages under it are the working set.

:::machine{#fig-window spec="os-06-window" depth="quick"}
:::

- **The first string with Δ = 4:** 5 faults, and the program needs between 1 and 4 frames.
- **The second string goes round 5 pages.** With Δ = 4 every touch is a fault. With Δ = 5 only the first five are.
- **The third string** stays with one page for a while. The working set is small, and it grows only when the program moves on.

**Why it matters in GATE:** 1992 computes exactly this — the working set at each reference of a 10-reference
string with $\Delta = 4$, counting faults and average frames. *Common mistake:* including the current reference
in the fault test (then nothing ever faults) or using the raw reference list instead of the distinct-page set.

:::trick{#trick-ws title="Shortcut: count DISTINCT pages in the window" depth="standard"}
$W(t, \Delta)$ is a **set**, so a page counts once, however often it was used. For each reference:

1. write down the last $\Delta$ references, the current one included;
2. count the different pages in them;
3. it was a fault if the page was not in the window before.

*Worked use:* the window of size 4 with `c c d b` holds {b, c, d}, so $|W| = 3$, although `c` appears twice.
:::

::::example{#ex-ws-small level="easy" title="Working set of a tiny trace" depth="standard"}
Reference string 1, 2, 3, 1 with $\Delta = 3$, starting empty. Give $W$ after each reference, the faults, and the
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
Reference string 5, 5, 5, 5, 6 with $\Delta = 2$. What is $W(t, 2)$ after each reference, and how many faults?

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

::::example{#ex-ws-distinct level="medium" title="Repeats count once in the set" depth="standard"}
Reference string 2, 2, 2, 3, 2 with $\Delta = 3$. Give the faults and the frame need after each reference.

:::step{why="t=1: 2 faults, W = {2}. t=2, t=3: 2 ∈ {2} -> hits, W stays {2} (the set does not grow on repeats)."}
Sizes so far: 1, 1, 1.
:::

:::step{why="t=4: 3 ∉ {2} -> fault, W = {2,3}. t=5: 2 ∈ {2,3} -> hit, W = {2,3}."}
Faults: 2; sizes: 1, 1, 1, 2, 2 — average 1.4 frames.
:::

:::answer
2 faults; frames needed after each reference: 1, 1, 1, 2, 2 (average 1.4).
:::
::::

::::example{#ex-ws-avg level="gate" title="Average frames over a full cycle" depth="standard"}
Reference string 1, 2, 3, 4, 1, 2, 3, 4 with $\Delta = 4$. Give the faults, |W| after each reference, and the
average frames.

:::step{why="t=1..4: pages 1, 2, 3, 4 each fault on first touch (window too small to contain them before). Sizes 1, 2, 3, 4."}
4 faults so far.
:::

:::step{why="t=5..8: each page IS in W(t−1,4) = {1,2,3,4} -> all hit; |W| stays 4. Average = (1+2+3+4+4+4+4+4)/8 = 26/8."}
4 faults, 4 hits; average 3.25 frames.
:::

:::answer
4 faults; sizes 1, 2, 3, 4, 4, 4, 4, 4; average 3.25 frames — a Δ that covers the whole loop makes every repeat a hit.
:::
::::

:::note{#recap-ws title="Recap" depth="quick"}
$W(t, \Delta)$ = distinct pages among the last $\Delta$ references. A reference faults iff its page is not in
$W(t-1, \Delta)$; afterwards the process needs $|W(t, \Delta)|$ frames. Locality is why $|W|$ stays small.
:::

## Thrashing: when the system spends its life paging

:::intuition{#thrash-analogy title="The print shop with fifty thesis jobs" depth="standard"}
Think of three books needed and two places on the desk. No clever rule can help here. *Whichever* book you send away, you need it again within a minute. Every step costs a walk.

For a process this means: a fault at nearly every reference, and each one costs milliseconds. It hardly calculates any more. It waits for the disk.
:::

:::definition{#thrashing-def term="Thrashing" depth="standard"}
**Thrashing:** a process has too few frames for its working set. It faults on nearly every reference, and the system spends its time moving pages.

- It **implies excessive page I/O** (GATE 1997's answer).
- It does not improve anything, and it does not reduce the I/O.
- It does **not** end by itself, and the number of processes does not go down by itself. The OS has to do something.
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

:::step{why="Thrashing = the system is almost entirely busy with page faults: page I/O is excessive and performance collapses."}
Options (a) and (d) are backwards.
:::

:::step{why="The degree of multiprogramming is an OS decision (suspend), not a consequence of thrashing, so (b) is false too."}
Only (c) is true.
:::

:::answer
(c). GATE 1997's key.
:::
::::

::::example{#ex-thrash-signs level="easy" title="Reading the utilisation collapse" depth="standard"}
A 100-frame machine with 10-page working sets shows CPU utilisation 95% at DMP 5 and 4% at DMP 30. What is
happening at DMP 30, and what should the OS do?

:::step{why="The knee is at d* = floor(100/10) = 10. At DMP 30 each process gets 100//30 = 3 frames < 10: the working sets do not fit — faults dominate, utilisation collapses."}
At DMP 30 the system is thrashing.
:::

:::step{why="Load control: suspend (swap out) processes until Σ WS of the running set fits the frames again."}
Suspend processes to bring the DMP back below the knee.
:::

:::answer
Thrashing past the knee; the OS should reduce the DMP (suspend processes) so the survivors fit their working sets.
:::
::::

::::example{#ex-thrash-dmp level="medium" title="Does thrashing lower the DMP by itself?" depth="standard"}
True or false: while a system thrashes, the degree of multiprogramming automatically falls until the thrashing
stops.

:::step{why="Thrashing is a state of excessive page I/O; nothing in it removes processes from memory. The scheduler keeps all d processes resident — that is exactly why it stays thrashing."}
False by itself.
:::

:::step{why="Only the OS's deliberate load control (working-set strategy / PFF) suspends a process and lowers the DMP."}
The OS must suspend processes; thrashing alone just makes everything slow.
:::

:::answer
False — reducing the DMP is the OS's deliberate response, not a consequence of thrashing (GATE 1997's trap option).
:::
::::

::::example{#ex-thrash-rate level="medium" title="Fault rate of a starved process" depth="standard"}
A process cycles through 8 pages (references 0,1,…,7,0,1,2,3) but has only 3 frames, FIFO. What is its page-fault
frequency over these 12 references?

:::step{why="With 3 frames and an 8-page cycle, every reference finds its page evicted: 12 faults in 12 references."}
PFF = 12/12 = 1.0.
:::

:::step{why="PFF ≈ 1 means the CPU spends all its time in the fault handler — the definition of thrashing for this process."}
A fault rate of 1.0 is maximal thrashing.
:::

:::answer
PFF = 1.0 — every single reference faults; the process is thrashing.
:::
::::

## CPU utilisation vs the degree of multiprogramming

:::intuition{#dmp-analogy title="Too many cooks" depth="standard"}
One cook in a small kitchen: good, but the cook is sometimes waiting for the oven. Two cooks get more done, three still more. With ten cooks, nobody has room for a chopping board. They put things away and take them out again, and there is less food than with three.

So more is better only **up to a point**. The number of cooks is the **degree of multiprogramming**, and the table is the memory.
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
working-set size $w$ per process, the knee is at $d^* = \lfloor F / w \rfloor$.
:::

Watch frames per process shrink as processes are added, then watch the full curve:

:::viz{#viz-degree spec="os-working-sets-thrashing-degree" mode="animate" depth="standard"}
:::

:::viz{#viz-curve spec="os-working-sets-thrashing-curve" mode="animate" depth="standard"}
:::

**Try it: let in one more.** 48 frames, and every program works with 8 pages. The figure runs a small computer with one processor and one disk, and measures how busy they are.

:::machine{#fig-crowd spec="os-06-crowd" depth="quick"}
:::

- **3 programs:** the processor is busy 57 % of the time. More programs would help.
- **6 programs** need 6 × 8 = 48 frames, and that is all there is.
- **7 programs:** each has 6 frames and needs 8. The processor falls to 10 %, and everybody stands in line at the disk.
- **Let in only as many as fit:** the seventh waits outside, and the cliff is gone.

The exact percentages belong to this small model. The shape, a rise and then a cliff, is what every real system shows.

**Why it matters in GATE:** the curve's shape is a favourite conceptual question — thrashing is the collapse past
the knee, i.e. excessive page I/O at high DMP. *Common mistake:* believing that more processes always means more
CPU work done; past the knee it means less.

::::example{#ex-knee level="easy" title="Find the knee" depth="quick"}
A machine has 100 frames. Every process has a working set of 10 pages. At which degree of multiprogramming does
thrashing begin?

:::step{why="Frames per process = floor(F/d); thrashing starts at the first d with floor(F/d) < w."}
$d^* = \lfloor 100/10 \rfloor = 10$.
:::

:::step{why="At d = 10 each process gets exactly 10 frames (OK); at d = 11 each gets floor(100/11) = 9 < 10 -> thrashing."}
Thrashing begins at d = 11.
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

:::step{why="frames each = floor(96/d); thrashing when frames each < 8."}
Compute: d=1: 96; d=6: 16; d=12: 8; d=13: 7.
:::

:::step{why="96, 16 and 8 are all >= 8, so d = 1, 6, 12 are safe; 7 < 8, so d = 13 thrashes."}
See the answer.
:::

:::answer
d = 1, 6, 12 are safe (96, 16, 8 ≥ 8); d = 13 gives 7 < 8 frames each — thrashing expected.
:::
::::

::::example{#ex-knee-2 level="gate" title="Knee at F = 200, w = 16" depth="standard"}
A machine has 200 frames; every process's working set is 16 pages. At which DMP does thrashing begin?

:::step{why="Knee d* = floor(200/16) = 12: at d = 12 each process gets 200//12 = 16 frames — exactly enough."}
d = 12 is the last safe value.
:::

:::step{why="At d = 13 each gets 200//13 = 15 < 16 frames: the working sets no longer fit — every access faults."}
Thrashing begins at d = 13.
:::

:::answer
Knee at 12; thrashing from DMP 13.
:::
::::

:::trick{#trick-knee title="Shortcut: the knee is F/w" depth="standard"}
Thrashing starts at the first $d$ with $\lfloor F/d \rfloor < w$, i.e. just past $d^* = \lfloor F/w \rfloor$.
*Worked use:* $F = 100$, $w = 10$ → knee 10, thrashing from 11. $F = 96$, $w = 8$ → knee 12, thrashing from 13.
:::

## Preventing thrashing I: the working-set strategy

:::intuition{#ws-strategy-analogy title="Not everyone can be on stage" depth="standard"}
How can the OS prevent it? Do what a good chef does. Ask each cook how much table they need **now**. Let them in one by one as long as the table lasts. The others wait outside, *with nothing on the table*. They start later, but everyone who is inside can really work.

In symbols: keep $\sum |W|$ not larger than the number of frames.
:::

:::definition{#ws-strategy term="The working-set strategy (load control)" depth="standard"}
The OS monitors each process's working set $W(t, \Delta)$ and keeps the **sum of the working sets of the running
processes** within the available frames:
1. if $\sum |W_i|$ of running processes exceeds the total frames, the OS **suspends** (swaps out) a process —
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

:::step{why="Running sum = 6 + 4 = 10 ≤ 16; spare = 16 − 10 = 6, and the suspended process's WS is 5 ≤ 6."}
The initiate rule (spare frames ≥ the waiting working set) is satisfied.
:::

:::step{why="10 + 5 = 15 ≤ 16, so all three working sets fit together."}
Yes: 10 + 5 = 15 ≤ 16, so all three working sets fit.
:::

:::answer
Yes — resume the third process; total 15 ≤ 16 frames. (If its WS were 7, 10 + 7 = 17 > 16, so it would stay suspended.)
:::
::::

::::example{#ex-ws-strategy-3 level="medium" title="Suspend the largest: 7+2+4 vs 12" depth="standard"}
Running processes have working sets 7, 2 and 4 pages; the machine has 12 frames. What does the working-set
strategy do, and what is the running sum afterwards?

:::step{why="Σ WS = 7 + 2 + 4 = 13 > 12: they cannot all be resident — someone must be suspended."}
Suspend the largest working set: the 7-page process.
:::

:::step{why="Remaining sum = 2 + 4 = 6 ≤ 12, leaving 6 spare frames (which may later initiate a suspended process)."}
Running sum 6 ≤ 12.
:::

:::answer
Suspend the 7-page process; running sum 6 ≤ 12 frames, 6 frames spare.
:::
::::

::::example{#ex-ws-strategy-4 level="gate" title="Tie on the largest, then initiate" depth="standard"}
(a) Three processes with working sets 3, 3, 3 on an 8-frame machine: what happens? (b) Two processes run with
working sets 5 and 5 on a 16-frame machine; a third (WS 3) is suspended. May it be resumed?

:::step{why="(a) Σ = 9 > 8: suspend one of the tied largest (any 3-page process); the rest sums to 6 ≤ 8."}
(a) Suspend one 3-page process; running sum 6.
:::

:::step{why="(b) Running sum = 10 ≤ 16, spare = 6 ≥ 3 = the suspended process's WS: 10 + 3 = 13 ≤ 16, so initiate (resume) it."}
(b) Yes — resume it; total 13 ≤ 16.
:::

:::answer
(a) Suspend one process (sum 9 > 8 → 6 ≤ 8). (b) Initiate: spare 6 ≥ WS 3, total 13 ≤ 16.
:::
::::

:::trick{#trick-sum-ws title="Shortcut: check the SUM, not the count" depth="standard"}
Thrashing is decided by $\sum |W_i|$ vs $F$, never by the number of processes alone. Suspend the largest working
set first (it frees the most frames per suspension). *Worked use:* IT 2006's statement 2 is exactly
"suspend if the sum of the working-set sizes exceeds the available frames".
:::

## Preventing thrashing II: page-fault frequency (PFF)

:::intuition{#pff-analogy title="The fever chart" depth="standard"}
Finding the working set takes work. There is a simpler sign: how often does the process fault? It is like a thermometer.

- **Above** the upper mark: it has too few frames. Give it more.
- **Below** the lower mark: it has more than it needs. Take some away.
- In between: leave it alone.
:::

:::definition{#pff-def term="Page-fault frequency (PFF)" depth="standard"}
The **page-fault frequency** of a process is the fraction of its memory references that cause page faults,
$\text{PFF} = \text{faults} / \text{references}$ over a recent window. A low PFF means the process has enough
frames; a very high PFF means it is thrashing.
:::

:::definition{#pff-bounds term="PFF control with upper and lower bounds" depth="standard"}
The OS fixes an **upper bound** $U$ and a **lower bound** $L$ on the PFF and adjusts the process's frame allocation:
- PFF $> U$: the process is thrashing — give it **more frames** (up to its maximum); if no frame is free, the
  working-set strategy suspends it instead;
- PFF $< L$: the process has spare capacity — take a frame **back** (down to its minimum);
- $L \le$ PFF $\le U$: keep the allocation.
:::

:::viz{#viz-pff spec="os-working-sets-thrashing-pff" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** PFF questions ask which direction frames move at a given fault rate. *Common mistake:*
allocating more frames when PFF is *low* — that is backwards; low PFF means the process can spare a frame.

::::example{#ex-pff-1 level="easy" title="Which way do the frames go?" depth="quick"}
A process has 5 frames; its measured PFF is 0.55 with bounds $L = 0.10$, $U = 0.40$. What does the PFF scheme do?

:::step{why="Compare first: 0.55 > U = 0.40, so the fault rate is too high — the process is thrashing."}
The band [0.10, 0.40] is exceeded on the high side.
:::

:::step{why="High PFF means the frames are too few: allocate one more frame, 5 → 6 (if a frame is free; otherwise suspend it via the working-set strategy)."}
Allocate one more frame: 5 → 6.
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
Compute the ratio first, then compare with the band.
:::

:::step{why="0.03 < L = 0.10 → the process is below the lower bound: it has more frames than it needs, so the PFF scheme would take a frame back (down to its minimum)."}
0.03 < L = 0.10 → spare frames.
:::

:::answer
PFF = 0.03 < 0.10: not thrashing at all — it is below the lower bound, so the PFF scheme would take a frame
back (down to its minimum).
:::
::::

::::example{#ex-pff-boundary level="gate" title="Exactly on the bounds means keep" depth="standard"}
A process holds 5 frames; bounds are $L = 0.10$, $U = 0.40$. Its measured PFF is exactly 0.40, then exactly 0.10.
What does the PFF scheme do each time?

:::step{why="The rules are strict inequalities: PFF > U triggers more frames, PFF < L triggers giving one back. PFF = U = 0.40 is NOT above the upper bound."}
PFF 0.40 → inside the band → keep 5 frames.
:::

:::step{why="Likewise PFF = L = 0.10 is NOT below the lower bound."}
PFF 0.10 → keep 5 frames.
:::

:::answer
Both measurements keep the allocation (5 frames) — the bounds are exclusive; only strictly outside the band changes anything.
:::
::::

:::trick{#trick-pff title="Shortcut: PFF = faults / references, then compare with the band" depth="standard"}
Compute the ratio first, then compare: above $U$ → more frames (or suspend), below $L$ → give one back, inside →
keep. *Worked use:* 300 faults in 10,000 references → 0.03 < 0.10 → spare frames.
:::

## The minimum frames per process

:::intuition{#minframes-analogy title="Two hands needed for one cut" depth="standard"}
There is also a hard lower limit. Suppose *one* instruction copies a value from one page to another. Both pages must be there at the same moment. With only one frame, the second page pushes out the first, the instruction begins again, and this goes on for ever. The process is not slow. It cannot take even one step.
:::

:::definition{#min-frames term="Minimum frames per process" depth="standard"}
Every process needs a **minimum number of frames**, or it can never finish an instruction. It is set by the **instruction set**: the greatest number of pages that one instruction can touch.

For example, if the source and the destination of a copy can each lie across a page boundary, 2 + 2 = 4 frames are needed, plus those for the instruction itself if the question counts them.

It does **not** depend on the amount of RAM, on the page size or on the number of processes.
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

::::example{#ex-minframes-2 level="medium" title="2 KB pages, two operands" depth="standard"}
Pages are 2 KB. An instruction reads a 4-byte word at address 4094 and writes a 4-byte word at address 6144. The
process has 1 frame. What is the minimum frame count, and what happens with 1?

:::step{why="4094 = 1×2048 + 2046 → page 1. 6144 = 3×2048 + 0 → page 3. The instruction needs pages 1 and 3 at once."}
Minimum = 2 frames.
:::

:::step{why="With 1 frame, loading page 3 evicts page 1; the retry then faults on page 1 again — an endless loop on one instruction."}
With 1 frame: infinite fault loop between pages 1 and 3.
:::

:::answer
Minimum 2 frames; with 1 the instruction never completes (permanent thrashing of a single instruction).
:::
::::

::::example{#ex-minframes-3 level="medium" title="Worst case: both operands straddle" depth="standard"}
An ISA allows an instruction whose source operand can straddle a page boundary and whose destination operand can
also straddle one. What is the maximum number of frames a single such instruction can need?

:::step{why="A straddling source occupies 2 pages, a straddling destination 2 more — all must be resident while the instruction executes."}
Up to 4 frames.
:::

:::step{why="Hence the ISA sets the minimum frames per process at up to 4 in the worst case; below it the process can never execute that instruction."}
The minimum is set by the ISA, not by RAM or page size.
:::

:::answer
Up to 4 frames (2 for the source + 2 for the destination) — the ISA's worst case defines the minimum.
:::
::::

::::example{#ex-minframes-4 level="gate" title="A word at the very end of a page" depth="standard"}
Pages are 4 KB and words are 4 bytes. A load reads the word at address 4095. How many pages does that one word
touch, and what is the minimum frame count for the instruction?

:::step{why="The word occupies bytes 4095, 4096, 4097, 4098. Page = address//4096: byte 4095 is on page 0, bytes 4096–4098 are on page 1."}
The word straddles pages 0 and 1 → 2 pages.
:::

:::step{why="Both pages must be resident for the load to complete, so one instruction needs 2 frames even though the address itself is on page 0."}
Minimum 2 frames.
:::

:::answer
2 pages (0 and 1); the instruction needs 2 frames — a boundary word always straddles.
:::
::::

## Program structure and page faults

:::intuition{#array-analogy title="Walking a library shelf vs jumping across the hall" depth="standard"}
A table in C lies in memory row after row, like the text in a book. Read it line by line, and you turn a page only when it is finished.

Now read only the *first word of each line*, then the second word of each line, and so on. You leaf through the whole book for every column. The text is the same, the order is different, and the work is many times greater.
:::

:::definition{#prog-structure term="Program structure affects page faults" depth="standard"}
The same calculation can cause very different numbers of faults. It depends on the **order of the loops** and on **how the data lies in memory**.

- **Row by row**, for an array stored by rows: many references in a row go to the same page. Few faults.
- **Column by column:** each step jumps over a whole row. If a row is as long as a page or longer, *every* step goes to another page. With too few frames, every step is a fault.
:::

:::definition{#array-traversal term="Row vs column traversal of a row-major array" depth="standard"}
Take `A[R][C]`, stored by rows, with $e$ elements per page. Element `A[r][c]` has the index $rC + c$ and lies on page $\lfloor (rC + c)/e \rfloor$.

- **Row by row:** $e$ references in a row on each page.
- **Column by column:** each step moves $C$ elements further. If $C \ge e$, every step reaches a new page.

In GATE 2023, $C = 128$ and $e = 512$, so four steps stay on one page. But each column visits **all** $\lceil RC/e \rceil = 32$ pages, and there are only 30 frames. So under LRU a page is always gone before the next column needs it.
:::

See the same 8×8 array traversed both ways — 8 faults vs 64 faults with the same 6 frames:

:::viz{#viz-array spec="os-working-sets-thrashing-array" mode="animate" depth="standard"}
:::

:::viz{#viz-struct spec="os-working-sets-thrashing-struct" mode="animate" depth="standard"}
:::

**Try it: turn the loops round.** A table of 6 × 6 numbers. The number in each cell is the page it lies in.

:::machine{#fig-loops spec="os-06-loops" depth="quick"}
:::

- **Row by row:** 6 faults. Each page is used to the end before the next one comes.
- **Column by column with 3 frames:** 36 faults, one for every number. Each page leaves just before it is needed again.
- **Give it 6 frames:** now both walks cost 6. The order of the loops matters only while the table does not fit.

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
If $C \ge e$ (stride ≥ one page), every access is on a different page than the last.
:::

:::step{why="With fewer frames than the number of pages the loop visits in a cycle, none of them survives: every access faults."}
GATE 2023: C = 128, e = 512 → 4 accesses per page, but a column visits all 32 pages > 30 frames → 32 faults per column.
:::

:::answer
Stride ≥ page size (in elements) makes consecutive accesses land on different pages; if the loop's cyclic page
span exceeds the frames, every access faults.
:::
::::

::::example{#ex-array-16 level="medium" title="16×16 array, 4 elements per page" depth="standard"}
`int A[16][16]` row-major, 4 elements per page (64 pages total), 12 frames, LRU. Count faults for row-major and
column-major traversal.

:::step{why="Row-major walks pages 0…63 in order, 4 accesses each: one fault per page → 64 faults (each page is finished before the next; 12 frames suffice)."}
Row traversal: 64 faults.
:::

:::step{why="Column access A[j][i] is element 16j+i; page = (16j+i)//4 = 4j + i//4. One column touches 16 distinct pages (4j for j = 0..15); 12 frames < 16, so every access of every column faults: 256."}
Column traversal: 256 faults.
:::

:::answer
64 vs 256 — the same 4× difference pattern as the 8×8 case (computed by oslib_c6_03.array_faults).
:::
::::

::::example{#ex-stride-64 level="gate" title="Stride exactly one page" depth="standard"}
`int A[64][64]` row-major, one row (64 elements) per page, 32 frames, LRU, column traversal
(`for i: for j: A[j][i]`). How many faults, and why is this the worst case?

:::step{why="Column stride = 64 elements = exactly one page: consecutive accesses of a column land on consecutive pages 0,1,…,63 — every access is a new page."}
Each column touches all 64 pages.
:::

:::step{why="32 frames < 64 pages per column: by the time the next column returns to page 0 it was evicted — all 64×64 = 4096 accesses fault."}
4096 faults (row-major would give 64).
:::

:::answer
4096 faults. Stride = page size is the worst case: zero reuse between consecutive accesses.
:::
::::

## TLB reach vs the working set

:::intuition{#tlb-analogy-2 title="The tray holds 128 cards" depth="standard"}
Remember the note in the guide's pocket. Even if everybody is on the bus, the note has room for only a few names. A process with 200 pages in use and a TLB of 128 entries will miss the TLB again and again, *without a single page fault*. All pages are in memory. Only their translations are not at hand.
:::

:::definition{#tlb-reach term="TLB reach vs working set" depth="standard"}
The **TLB reach** is entries × page size, the memory whose translations fit into the TLB. If the working set is larger than that, many references miss the TLB and need a page-table walk.

- They do **not** cause page faults, since the pages are in memory.
- TLB hit ⇒ the page is in memory. The reverse is not true.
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

::::example{#ex-tlb-ws-2 level="medium" title="Reach exactly equals the working set" depth="standard"}
TLB with 64 entries, 8 KB pages. The process's working set is 64 pages. Does the TLB cover the working set?

:::step{why="Reach = 64 × 8 KB = 512 KB. Working set = 64 × 8 KB = 512 KB. 512 KB ≥ 512 KB — exactly covered (boundary counts as covered)."}
tlb_covers_ws(64, 8192, 64) = True.
:::

:::step{why="One more working-set page (65) would need 520 KB > 512 KB — the boundary is exact."}
Yes, but with zero slack.
:::

:::answer
Yes — reach equals the working set exactly (512 KB = 512 KB); 65 pages would not be covered.
:::
::::

::::example{#ex-tlb-ws-3 level="medium" title="36 pages always miss" depth="standard"}
TLB with 64 entries, 4 KB pages (reach 256 KB = 64 pages). The working set is 100 pages (400 KB), all resident.
How many working-set pages can never stay TLB-cached, and are there page faults?

:::step{why="Only 64 of the 100 pages fit the reach; 100 − 64 = 36 pages miss the TLB on every access."}
36 pages always miss.
:::

:::step{why="All 100 pages are in memory, so no reference faults — the misses cost a page-table walk, not a page fault."}
0 page faults.
:::

:::answer
36 pages TLB-miss forever (walk, no fault); 0 page faults — tlb_covers_ws(64, 4096, 100) = False.
:::
::::

::::example{#ex-tlb-ws-4 level="gate" title="Miss fraction without faults" depth="standard"}
Same setup as the previous example (reach covers 64 of 100 working-set pages, all resident). What fraction of
working-set references miss the TLB, and what is the page-fault frequency?

:::step{why="36 of 100 working-set pages are outside the reach, so 36/100 = 0.36 of references take the slow path every time."}
TLB miss fraction = 0.36.
:::

:::step{why="Every page is resident: PFF = 0. A TLB hit can never fault, and here even the misses do not fault — they only walk the page table."}
PFF = 0.
:::

:::answer
36% of references miss the TLB (page-table walk); PFF = 0 — the fault rate and the TLB hit rate are capped by different things (frames vs reach).
:::
::::

## Fixing thrashing: the three remedies

:::viz{#viz-fixes spec="os-working-sets-thrashing-fixes" mode="animate" depth="standard"}
:::

:::definition{#thrash-fixes term="Remedies for thrashing" depth="standard"}
What helps against thrashing?

1. **Change the program:** go through the data in the order in which it is stored, and the working set gets smaller. This costs nothing.
2. **Add memory:** more frames for each process. That is why more RAM makes a computer that pages a lot faster (GATE 2005).
3. **Let fewer processes run:** suspend some (working-set strategy), or move frames to those who need them (PFF).

You notice the trouble by a fault rate above the upper mark, or by a CPU that has less and less to do.
:::

::::example{#ex-fixes-pick level="easy" title="Cheapest fix first" depth="quick"}
A machine thrashes while running a column-major traversal. List the remedies in order of cost.

:::step{why="Rank by cost: rewriting the loop is free; buying RAM costs money; suspending processes deliberately reduces multiprogramming."}
Order: structure, memory, load control.
:::

:::step{why="Detection was the PFF rising above its upper bound (or the utilisation curve's collapse); the fixes then apply in that order of cheapness."}
1) row-major traversal, 2) more frames/RAM, 3) suspend processes.
:::

:::answer
Structure first (free), then memory, then load control.
:::
::::

::::example{#ex-fixes-2 level="medium" title="PFF reads 0.9 — what now?" depth="standard"}
A process's measured PFF is 0.9 with upper bound 0.40. List the OS's options in the right order.

:::step{why="PFF 0.9 >> U: the process is thrashing. First choice: give it more frames if any are free."}
1) allocate more frames (up to its max).
:::

:::step{why="If no frame is free, the working-set strategy suspends it; longer-term fixes are program structure (smaller working set) or more RAM."}
2) suspend it if no frame is free; 3) restructure the program; 4) add memory.
:::

:::answer
More frames if free, else suspend; then structure, then RAM — detection was the PFF crossing the upper bound.
:::
::::

::::example{#ex-fixes-3 level="easy" title="Cheapest remedy" depth="standard"}
A machine thrashes because a loop walks a row-major array column-wise. Which single change costs nothing and fixes
most of the faults?

:::step{why="Changing the loop to row-major order touches pages in storage order, shrinking the working set so it fits the existing frames — no new RAM, no lost processes."}
Rewrite the loop as row-major.
:::

:::step{why="GATE 2023's numbers: 4096 faults drop to 32 with the same 30 frames."}
Faults collapse from 4096 to 32.
:::

:::answer
Traverse in storage order (row-major) — free, and it fixes the locality problem at its root.
:::
::::

::::example{#ex-fixes-4 level="gate" title="Two 20-page processes on 30 frames" depth="standard"}
Two processes each have a 20-page working set; the machine has 30 frames. Apply the working-set strategy and give
the resulting running sum.

:::step{why="Σ WS = 20 + 20 = 40 > 30: both cannot be resident; suspend one (the largest — tied, so either)."}
Suspend one process.
:::

:::step{why="Running sum = 20 ≤ 30 — the survivor's whole working set now fits, so its faults stop."}
Running sum 20 ≤ 30.
:::

:::answer
Suspend one process; running sum 20 ≤ 30 frames — thrashing stops for the survivor.
:::
::::

## GATE questions on this lesson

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

:::practice{id="nx-os-06-03-q15" depth="standard"}
:::

:::practice{id="nx-os-06-03-q16" depth="standard"}
:::

:::practice{id="nx-os-06-03-q17" depth="standard"}
:::

:::practice{id="nx-os-06-03-q18" depth="standard"}
:::

:::practice{id="nx-os-06-03-q19" depth="standard"}
:::

:::practice{id="nx-os-06-03-q20" depth="standard"}
:::

:::practice{id="nx-os-06-03-q21" depth="standard"}
:::

:::practice{id="nx-os-06-03-q22" depth="standard"}
:::

:::practice{id="nx-os-06-03-q23" depth="standard"}
:::

:::practice{id="nx-os-06-03-q24" depth="standard"}
:::

:::practice{id="nx-os-06-03-q25" depth="standard"}
:::

:::practice{id="nx-os-06-03-q26" depth="standard"}
:::

:::practice{id="nx-os-06-03-q27" depth="standard"}
:::

:::practice{id="nx-os-06-03-q28" depth="standard"}
:::

:::practice{id="nx-os-06-03-q29" depth="standard"}
:::

:::practice{id="nx-os-06-03-q30" depth="standard"}
:::

:::practice{id="nx-os-06-03-q31" depth="standard"}
:::

:::practice{id="nx-os-06-03-q32" depth="standard"}
:::

:::practice{id="nx-os-06-03-q33" depth="standard"}
:::

:::practice{id="nx-os-06-03-q34" depth="standard"}
:::

:::practice{id="nx-os-06-03-q35" depth="standard"}
:::

:::practice{id="nx-os-06-03-q36" depth="standard"}
:::

:::practice{id="nx-os-06-03-q37" depth="standard"}
:::

:::practice{id="nx-os-06-03-q38" depth="standard"}
:::

:::practice{id="nx-os-06-03-q39" depth="standard"}
:::

:::practice{id="nx-os-06-03-q40" depth="standard"}
:::

:::practice{id="nx-os-06-03-q41" depth="standard"}
:::

:::practice{id="nx-os-06-03-q42" depth="standard"}
:::

:::practice{id="nx-os-06-03-q43" depth="standard"}
:::

:::practice{id="nx-os-06-03-q44" depth="standard"}
:::

:::practice{id="nx-os-06-03-q45" depth="standard"}
:::

:::practice{id="nx-os-06-03-q46" depth="standard"}
:::

:::practice{id="nx-os-06-03-q47" depth="standard"}
:::

:::practice{id="nx-os-06-03-q48" depth="standard"}
:::

:::practice{id="nx-os-06-03-q49" depth="standard"}
:::

:::practice{id="nx-os-06-03-q50" depth="standard"}
:::

:::practice{id="nx-os-06-03-q51" depth="standard"}
:::

:::practice{id="nx-os-06-03-q52" depth="standard"}
:::

:::practice{id="nx-os-06-03-q53" depth="standard"}
:::

:::practice{id="nx-os-06-03-q54" depth="standard"}
:::

:::practice{id="nx-os-06-03-q55" depth="standard"}
:::

:::practice{id="nx-os-06-03-q56" depth="standard"}
:::

:::practice{id="nx-os-06-03-q57" depth="standard"}
:::

:::practice{id="nx-os-06-03-q58" depth="standard"}
:::

:::practice{id="nx-os-06-03-q59" depth="standard"}
:::

:::practice{id="nx-os-06-03-q60" depth="standard"}
:::
## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Locality of reference**: references cluster in a small set of pages over a short window — likely, never
  guaranteed. It is what makes demand paging work.
- **Working set** $W(t, \Delta)$ = distinct pages among the last $\Delta$ references. GATE's rule: a reference at
  $t$ faults iff its page $\notin W(t-1, \Delta)$; afterwards the process needs $|W(t, \Delta)|$ frames.
- **Thrashing**: a process with fewer frames than $|W|$ faults on nearly every access — the system is busy with
  page I/O (excessive), not work. Cause: $\sum |W_i|$ of running processes > frames.
- **Degree of multiprogramming** $d$: frames per process $\approx F/d$; the utilisation-vs-DMP curve rises, peaks
  at the knee $d^* = \lfloor F/w \rfloor$, then collapses — past the knee more processes means less work done.
- **Working-set strategy**: suspend the largest working set when $\sum |W| > F$; initiate a process when spare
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
  test uses $W(t-1, \Delta)$.
- Counting references instead of DISTINCT pages in $W(t, \Delta)$.
- Saying thrashing "decreases the degree of multiprogramming" or "reduces page I/O" — it implies excessive page
  I/O; reducing DMP is the OS's deliberate response.
- Forgetting the knee: past $d^* = \lfloor F/w \rfloor$, more processes means LESS utilisation.
- Moving frames the wrong way in PFF: high PFF → more frames; low PFF → give one back.
- In array questions, counting one fault per element or assuming row-major traversal; compute the stride in
  elements, divide by elements-per-page, and count pages per column.
- Believing that pages in memory are always TLB-cached — reach = entries × page size caps that.
- Saying the minimum frames depend on RAM size or page size — the ISA decides.
