---
id: os-types
subject: os
chapter: processes
title: "Kinds of operating systems"
order: 1
prerequisites: []
pyq_topics: [os/processes]
est_minutes: 75
difficulty: basic
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every number is computed by content/gate-notes/_checks/os/oslib_c1_01.py and re-checked in ch1_l01_kinds-of-os.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Ch. 1 (1.2–1.4 what OSs do; kinds of systems; 1.9–1.10 interrupts, boot) and Ch. 2 (system calls, trap)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Ch. 1 (1.1–1.3 roles; 1.2 kinds of systems; spooling; U = 1 − p^n; interrupts; boot)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Ch. 1–2 (evolution: resident monitor, loaders; batch to time sharing; interrupt processing)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Ch. 2 (kernel, trap), 4 (interrupts), 6 (limited direct execution)."
  - "PYQs from src/gate/questions.json (1993-ii-a-7-7, 1996-a-20, 1997-a-23, 1998-a-25, 1998-a-29, 1999-a-9, 2001-a-45, 2002-a-46); keys re-derived in ch1_l01_kinds-of-os.py."
updated: "2026-12-03"
---

Picture a busy railway station with one platform and fifty trains a day. If the station master let each train use the platform until it was completely done — unloading, refuelling, cleaning — the platform would sit empty for hours while one slow train dawdled, and the queue would grow without end. So the station master writes a rulebook: who gets the platform, for how long, what happens when a train must wait for its crew, and how the next train is chosen. The rulebook is the **operating system**; the platform, crew and tracks are the **hardware**; the trains are the **programs**.

Every computer faces exactly this problem: one CPU, one memory, a few devices — and many programs that all want them at the same time. An **operating system (OS)** is the layer of software that sits between the programs and the hardware and decides who gets what, when, and for how long. This lesson is the map of the territory: what the OS does, and the different kinds of operating systems built around different answers to that question — from the early batch systems that ran one job at a time, to the phone in your pocket. GATE mostly asks you to *recognise* these kinds and their defining tricks (multiprogramming, spooling, interrupts), so each kind here gets its defining idea, its picture, and its common exam trap.

## Where this fits

This is the first lesson of the OS course. It needs nothing from the rest of the course. Later lessons go deep into one mechanism at a time: the process and its states, `fork`, threads, scheduling, synchronisation, memory and files. Everything there assumes the vocabulary built here: batch, multiprogramming, time sharing, interrupt, spooling. Note that this lesson is **beyond the GATE syllabus as a whole** — GATE asks about these ideas only through the specific questions embedded below, which are all in the `os/processes` topic.

:::table{#radar title="GATE radar: kinds of operating systems" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 8 (1993, 1996, 1997, 1998 ×2, 1999, 2001, 2002) |
| Marks | 6 one-mark and 2 two-mark questions |
| Pattern 1 | Spooling: which device is spooled (a line printer) — 1996, 1998 |
| Pattern 2 | Interrupts: what the OS may do when one occurs; what can interrupt a process — 1997, 2001 |
| Pattern 3 | What must reside in memory in a batch/resident-monitor system (the loader) — 1993, 1998 |
| Pattern 4 | OS abstractions matched to hardware — 1999 |
| Pattern 5 | Which features characterise a multiprogrammed OS — 2002 |
| What examiners test | Recognising the defining feature of each kind; spooling vs virtual memory; "may" vs "always" in interrupt handling; multiprogramming ≠ multiprocessing ≠ multitasking |
:::

## What an operating system does

Think of a library with thousands of books and a hundred readers. The librarian does not hand out raw shelf space; she hands out **catalogue numbers**, keeps the **rules** (no eating, one renewal), and settles disputes. Readers never touch the storage basement directly. The OS is the librarian of the computer.

:::viz{#layers-viz spec="os-kinds-of-os-layers" mode="animate" depth="standard"}
:::

:::definition{#os-roles term="The two roles of an operating system" depth="standard"}
An operating system plays two roles at once:

1. **Resource manager.** It allocates the CPU, memory, disk and devices among the competing programs — fairly, safely, and efficiently. It is the referee of the railway station.
2. **Extended machine.** It hides the hardware's awkward details (disk sectors, device registers, interrupt vectors) behind clean abstractions — **files**, **processes**, **sockets** — so a program can say "write this to a file" instead of "set head 7 to sector 4012 and wait for the interrupt". This is why the same program runs on a laptop and a phone.
:::

**Why it matters in GATE:** GATE 1999 matches abstractions to hardware exactly this way. *Common mistake:* matching "virtual address space" to disk or "file system" to memory — the file system lives on the disk, the virtual address space is built over the memory.

::::example{#ex-abstractions level="easy" title="Matching abstractions to hardware" depth="quick"}
Match each OS abstraction to the hardware it abstracts: thread, virtual address space, file system, signal.

:::step{why="A thread is a sequence of instructions being executed — it lives on the CPU, so thread ↔ CPU."}
Thread → CPU. The CPU executes one thread at a time (per core).
:::

:::step{why="A virtual address space is the program's private view of memory — it is built over the memory (MMU + page table)."}
Virtual address space → memory.
:::

:::step{why="Files are named, persistent collections of bytes — they live on the disk."}
File system → disk. A signal is a software notification — it is delivered through the interrupt mechanism.
:::

:::answer
Thread–CPU, virtual address space–memory, file system–disk, signal–interrupt. (This is GATE 1999's option C.)
:::
::::

:::pyq{id="cse-1999-a-9" tests="os-roles,ex-abstractions" depth="standard"}
:::

## Batch systems and the resident monitor

Picture the 1950s computer room: the machine fills a room, costs lakhs, and nobody sits at a keyboard, because there is no keyboard. Programs arrive as **punched cards** or on **magnetic tape**, one after another. If the machine idled between programs while an operator walked to fetch the next deck of cards, the expensive CPU would be wasted. So the makers put a small program — the **resident monitor** — permanently in main memory. Its whole job: read the next job from the card reader, load it, run it, print its output, and immediately load the next one. The CPU never waits for a human.

:::viz{#batch-viz spec="os-kinds-of-os-batch" mode="animate" depth="standard"}
:::

:::definition{#batch-def term="Batch operating system" depth="standard"}
A **batch** OS runs **jobs one at a time, to completion, with no user interaction**. Jobs wait in an input queue (cards, tape); the **resident monitor** — the first operating system, kept resident in memory — loads and starts each job in turn. Output goes to a printer, often via a buffer. The goal is **throughput**: as many jobs per hour as possible, because nobody is watching.
:::

:::definition{#resident-monitor term="Resident monitor and the loader" depth="standard"}
The **resident monitor** is the small piece of system software that must reside in main memory under all circumstances in a batch computer — everything else (compiler, assembler, linker, user programs) is loaded only when needed. Within it, the **loader** is the part that actually copies a program from the input device into memory and starts it. That is why "which software must always be in main memory?" has the answer **loader / resident monitor**, not the compiler or assembler.
:::

**Why it matters in GATE:** GATE 1993 and 1998 both ask exactly this — only the loader (the resident monitor) is guaranteed to be in memory. *Common mistake:* answering "compiler" or "assembler", which are just programs that run as jobs.

::::example{#ex-resident level="easy" title="What must always be in memory?" depth="quick"}
In a resident-OS computer, which of these must reside in main memory under all situations: assembler, linker, loader, compiler?

:::step{why="The monitor must run before any job can be loaded, so it — and its loader — can never be swapped out to make room for a job."}
Assembler, linker and compiler all run as ordinary jobs; only the loader is part of the always-resident monitor.
:::

:::answer
The **loader**. (GATE 1998 answer C; GATE 1993's "part of the system software" answer is the loader, option D.)
:::
::::

:::pyq{id="cse-1993-ii-a-7-7" tests="batch-def,resident-monitor,ex-resident" depth="standard"}
:::

:::pyq{id="cse-1998-a-25" tests="batch-def,resident-monitor,ex-resident" depth="standard"}
:::

## Spooling: overlapping slow devices with the CPU

Picture a single coffee shop with one barista (the CPU) and one slow receipt printer. If the barista stopped making coffee every time a receipt printed, the whole queue would crawl. Instead, orders are scribbled onto a spike (a **spool**) and the printer works through them while the barista keeps serving. **Spooling** (Simultaneous Peripheral Operations On-Line) does exactly this for computers: output that would go straight to a slow device is written to a fast buffer on **disk**, and the device drains the buffer in the background while the CPU does other work.

:::viz{#spool-viz spec="os-kinds-of-os-spool" mode="animate" depth="standard"}
:::

:::definition{#spool-def term="Spooling" depth="standard"}
**Spooling** buffers a slow, shared I/O device's data on disk so the CPU never blocks on it. The classic spooled device is the **line printer**: many jobs' output is queued on disk and printed one job at a time, while the CPU continues with other jobs. A terminal is *not* spooled (it is interactive — you wait for it); the disk used by virtual memory is *not* spooled (it is the backing store itself, not a buffer in front of a device).
:::

**Why it matters in GATE:** GATE 1996 and 1998 both ask "which is an example of a spooled device?" — the answer is the printer printing many jobs' output. *Common mistake:* choosing "the secondary storage device in a virtual memory system" or "the swap area" — those are virtual memory, not spooling.

::::example{#ex-spool level="medium" title="How much CPU time does spooling save?" depth="standard"}
Three jobs each print 300 lines. The printer does 150 lines/min; each job needs 1 min of CPU. Compare the CPU's busy time with and without spooling.

:::step{why="Printing time: 3 jobs × 300 lines ÷ 150 lines/min = 6 min. Without spooling the CPU blocks on the printer for all 6 min and does no computing."}
Without spooling: CPU busy 0 of 6 min for these jobs — it is stuck waiting.
:::

:::step{why="With spooling each job only writes its output to disk (fast) and uses 1 min of CPU; the printer drains the 6 min of printing in the background."}
With spooling: CPU busy 3 min (1 per job), then free; makespan is max(3, 6) = 6 min.
:::

:::answer
The CPU spends 3 of the 6 minutes computing instead of 0 — spooling converts blocked CPU time into overlapped I/O. The jobs still finish printing at t = 6, but other work could use the CPU meanwhile.
:::
::::

:::pyq{id="cse-1996-a-20" tests="spool-def,ex-spool" depth="standard"}
:::

:::pyq{id="cse-1998-a-29" tests="spool-def,ex-spool" depth="standard"}
:::

## Multiprogramming: never leave the CPU idle

Go back to the railway platform. One train is on the platform but must wait 70 minutes for its crew (that is **I/O** — waiting for the disk, the network, the keyboard). If the platform stood empty during those 70 minutes, it would be wasted. **Multiprogramming** keeps several jobs in memory at once; when the running job blocks for I/O, the OS immediately switches the CPU to another job that is ready. The CPU's idle time gets filled.

:::viz{#multiprog-viz spec="os-kinds-of-os-multiprog" mode="animate" depth="standard"}
:::

:::definition{#multiprog-def term="Multiprogramming" depth="standard"}
A **multiprogrammed** OS keeps **more than one program in main memory at the same time**, and whenever the running program waits for an event (I/O, timer), the OS schedules another program on the CPU immediately. The defining features are exactly: (a) several programs resident in memory, and (b) a switch to another program whenever one blocks. (A third property — starting a new program when one terminates — is true of any queued system and is *not* what makes it multiprogrammed.)
:::

::::example{#ex-multiprog-features level="gate" title="Which features characterise a multiprogrammed OS?" depth="standard"}
Which combination suffices to characterise an OS as multiprogrammed: (a) more than one program may be in main memory at once; (b) if a program waits for I/O, another is immediately scheduled; (c) if a program terminates, another is immediately scheduled?

:::step{why="(a) alone: one resident program can still block for I/O while the CPU idles — memory alone does not keep the CPU busy."}
With only (a), a single waiting program leaves the CPU idle. Not sufficient.
:::

:::step{why="(a)+(b): the moment any program blocks, another resident one runs. The CPU is kept busy by switching among the residents."}
(a) and (b) together are sufficient — this is the definition.
:::

:::step{why="(c) is about termination, not blocking: a batch system with a job queue also starts the next job when one ends, and it is not multiprogrammed."}
(c) is not required.
:::

:::answer
**(a) and (b)** — GATE 2002's answer B. Watch the walkthrough scene to see (a) alone leave the CPU idle.
:::
::::

:::viz{#pyq-2002-viz spec="os-kinds-of-os-pyq-2002" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2002-a-46" tests="multiprog-def,util-model,ex-multiprog-features" depth="standard"}
:::

### How much does multiprogramming help? The 1 − pⁿ model

Think of n students sharing one printer in a hostel room. Each student spends a fraction p of their time waiting for the printer. The printer (like the CPU) is idle only when **all** students are waiting at once — and if they act independently, that probability is p × p × … × p = **pⁿ**.

:::theorem{#util-model name="CPU utilisation with n processes" depth="standard"}
If each of $n$ processes spends a fraction $p$ of its time waiting for I/O, independently of the others, then the probability that all $n$ are waiting at the same moment is $p^n$, and the CPU utilisation is

$$ U(n) = 1 - p^n. $$
:::

:::viz{#util-viz spec="os-kinds-of-os-util-curve" mode="animate" depth="standard"}
:::

:::trick{#trick-util title="The 1 − pⁿ shortcut" depth="standard"}
For quick GATE arithmetic, compute the idle probability first: $p^n$, then subtract from 1. Worked use: with $p = 0.5$ and $n = 4$: idle probability $0.5^4 = 1/16$, so $U = 15/16 = 93.75\%$. With $p = 0.8$, $n = 4$: $0.8^4 = 0.4096$, so $U = 0.5904 = 59.04\%$ — heavy I/O load needs many more jobs to saturate the CPU.
:::

::::example{#ex-util-1 level="easy" title="Utilisation for four processes" depth="quick"}
Four processes each spend 50 % of their time in I/O. What fraction of CPU time is wasted (idle)?

:::step{why="The CPU is idle only when all four are in I/O simultaneously: p^n = 0.5^4."}
$0.5^4 = 1/16 = 6.25\%$.
:::

:::answer
Idle 6.25 %, so utilisation $U = 1 - 1/16 = 93.75\%$. One process alone would leave the CPU idle half the time.
:::
::::

::::example{#ex-util-2 level="medium" title="Working backwards: how many jobs for 90 % utilisation?" depth="standard"}
Each process is I/O-bound 80 % of the time (p = 0.8). How many processes in memory are needed for at least 90 % CPU utilisation?

:::step{why="Need 1 − 0.8^n ≥ 0.9, i.e. 0.8^n ≤ 0.1."}
$0.8^1 = 0.8$, $0.8^2 = 0.64$, $0.8^3 = 0.512$, $0.8^4 = 0.4096$, $0.8^5 = 0.32768$, $0.8^6 = 0.262144$, $0.8^7 = 0.2097152$, $0.8^8 = 0.16777216$, $0.8^9 = 0.134217728$, $0.8^{10} = 0.1073741824$, $0.8^{11} = 0.08589934592 \le 0.1$.
:::

:::answer
**11 processes**. The curve flattens fast: each extra job buys less (0.8 → 0.64 → 0.512 …), so heavily I/O-bound workloads need a high degree of multiprogramming.
:::
::::

::::example{#ex-sim-1 level="easy" title="The running example, simulated" depth="standard"}
Job A: CPU 30, I/O 70, CPU 30. Job B: CPU 80, I/O 20, CPU 20. Run A alone, then A and B together, on one CPU.

:::step{why="A alone: the CPU runs A 0–30, idles 30–100 while A does I/O, runs A 100–130."}
Makespan 130, busy 60, utilisation 60/130 ≈ 46.2 %.
:::

:::step{why="A and B: A runs 0–30, B 30–110, A 110–140, B 140–160 — B's CPU time fills A's I/O gap exactly."}
Makespan 160, busy 160, idle 0, utilisation 100 %.
:::

:::answer
Degree 1: 46.2 % utilisation with a 70-minute idle gap. Degree 2: 100 %. Complementary jobs (one I/O-heavy, one CPU-heavy) fill each other's idle time — that is the whole point of multiprogramming.
:::
::::

::::example{#ex-sim-2 level="medium" title="Does a third job always help?" depth="standard"}
Add job C: CPU 10, I/O 90, CPU 10 to the running example. Compute the utilisation with all three in memory.

:::step{why="Schedule: A 0–30, B 30–110, C 110–120, A 120–150, B 150–170, idle 170–210, C 210–220."}
Busy = 30+80+10+30+20+10 = 180; makespan 220.
:::

:::answer
Utilisation 180/220 ≈ 81.8 % — *lower* than with two jobs, because the third job is almost pure I/O and stretches the tail with idle time. More resident jobs raise utilisation only while they have CPU work to fill the gaps; the 1 − pⁿ model says the same thing on average.
:::
::::

:::note{#multiprog-note title="Why this matters in GATE" depth="quick"}
GATE 2002 tests the definition itself (features (a)+(b)). **Common mistake:** thinking multiprogramming means "many programs running at the same instant" — on one CPU only one runs at a time; the others are *resident and ready*, and the CPU switches among them. Related confusions: **multitasking** (the general ability to switch, including one user's many apps in time sharing) and **multiprocessing** (several CPUs — next-next section) are different words.
:::

## Time sharing: many users, one CPU, small slices

Picture a teacher with three students at her desk, each with a long question. She gives each **20 seconds**, then moves to the next; if a student's question is not done, they go to the back of the line. Nobody waits long for a first answer, and nobody can monopolise her. **Time sharing** is that teacher: many interactive users share one CPU in small **time slices** (quanta), and each user feels they have the machine to themselves.

:::viz{#timeshare-viz spec="os-kinds-of-os-timeshare" mode="animate" depth="standard"}
:::

:::definition{#timeshare-def term="Time-sharing system" depth="standard"}
A **time-sharing** OS serves many interactive users from one CPU by giving each process a small **time slice** (quantum, typically 10–100 ms) in round-robin order. A **timer interrupt** ends each slice and forces a switch, so every user gets a first response within a bounded time. Time sharing is multiprogramming tuned for *interactive response time* instead of throughput.
:::

:::trick{#trick-ts-response title="The response-time bound of time sharing" depth="standard"}
With $n$ users and quantum $q$, a user who just used their slice waits at most $(n-1)q$ for the next one — every other user gets at most one slice in between. Worked use: 5 users, $q = 10$ ms → worst first-reply wait $(5-1)\times 10 = 40$ ms. This bounded wait is the entire reason time sharing feels interactive.
:::

::::example{#ex-ts-response level="easy" title="Worst wait for a first reply" depth="quick"}
Six users share one CPU with a 15 ms quantum. What is the longest any user waits for their first slice?

:::step{why="At most the other n − 1 = 5 users get a slice first: (n−1)q."}
$(6-1)\times 15 = 75$ ms.
:::

:::answer
75 ms. Even in the worst case the wait is bounded and small — that guarantee is what makes time sharing work for interactive users.
:::
::::

::::example{#ex-ts-sim level="medium" title="Three users, 20 ms slices" depth="standard"}
Three users each need 40 ms of CPU. With q = 20 ms round robin, when does each get their first turn, and when is everything done?

:::step{why="Slices: U1 0–20, U2 20–40, U3 40–60, U1 60–80 (done), U2 80–100 (done), U3 100–120 (done)."}
First turns: U1 at 0, U2 at 20, U3 at 40 ms. All done at 120 ms.
:::

:::answer
Max first reply 40 ms = (n−1)q = 2×20. Total 120 ms of slices for 120 ms of work — the CPU is 100 % busy, and no one waited more than 40 ms to be heard.
:::
::::

:::note{#timeshare-note title="Why this matters in GATE" depth="quick"}
When GATE pairs "time-sharing" with a scheduling policy, the answer is round robin — this lesson's slice idea is the ancestor of Chapter 2. **Common mistake:** saying time sharing means each user has a private CPU; on one CPU the slices are shared, which is why the quantum matters.
:::

## Multiprocessing, distributed, real-time, embedded, mobile

All the kinds so far share one machine. The remaining kinds differ in *how many machines* and *what the answer must optimise*.

### Multiprocessing: several CPUs in one box

Picture two baristas in the same coffee shop. Two tills (CPUs) can serve two queues at once, as long as the shop's manager (the OS) balances the load — if one barista is idle while the other has a queue, tills are wasted. A **multiprocessor** system has several CPUs sharing one memory; the OS assigns ready processes to idle CPUs.

:::viz{#multiproc-viz spec="os-kinds-of-os-multiproc" mode="animate" depth="standard"}
:::

:::definition{#multiproc-def term="Multiprocessing" depth="standard"}
**Multiprocessing** means a computer with **several CPUs** sharing the memory and devices. The OS schedules processes on all CPUs (and may prefer keeping a process on the same CPU for cache warmth). Speedup is sub-linear because the work cannot always be split perfectly.
:::

::::example{#ex-multiproc level="medium" title="Speedup of two CPUs" depth="standard"}
Jobs A 12, B 8, C 6, D 4 minutes run on one CPU (makespan 30). On two CPUs, assigned longest-first: A and D on CPU 1 (16), B and C on CPU 2 (14). Find the speedup and efficiency.

:::step{why="Makespan on two CPUs is the busier CPU: max(16, 14) = 16."}
Speedup = 30/16 = 15/8 = 1.875.
:::

:::step{why="Efficiency = useful work / (number of CPUs × makespan)."}
Efficiency = 30/(2×16) = 30/32 = 93.75 %.
:::

:::answer
Speedup 1.875, not 2 — the loads (16 and 14) cannot be made equal, so some capacity is lost. Multiprocessing speeds things up, but never perfectly.
:::
::::

### Distributed: several computers acting as one

Picture a chain of three workshops in different cities, each with its own tools and stockroom — no shared storeroom. To build one big order they must **send messengers** between workshops, and every message costs time. A **distributed** system is many complete computers connected by a network, made to look like one system; cooperation happens by **message passing**, never by shared memory.

:::viz{#distributed-viz spec="os-kinds-of-os-distributed" mode="animate" depth="standard"}
:::

:::definition{#distributed-def term="Distributed operating system" depth="standard"}
A **distributed** OS runs on several independent computers connected by a network and makes them appear as a single coherent system: files, processes and resources are accessed the same way wherever they physically live. The price of no shared memory is that every cooperation is a **message**, with network delay.
:::

::::example{#ex-distributed level="medium" title="Splitting a job across three nodes" depth="standard"}
A 120 ms job is split evenly over 3 nodes; gathering the results costs 8 ms of messaging per node-pair step (2 steps). What is the total time and the speedup?

:::step{why="Each node computes 120/3 = 40 ms in parallel; communication adds 8 × (3−1) = 16 ms."}
Total = 40 + 16 = 56 ms.
:::

:::answer
56 ms against 120 ms alone: speedup 120/56 ≈ 2.14. Real distributed speedup is always below the node count because of exactly this communication overhead.
:::
::::

### Real-time: the deadline is the answer

Picture an airbag controller: the answer "inflate now" is correct only if it arrives within milliseconds of the crash — a late correct answer is a wrong answer. A **real-time** OS guarantees that computations finish **before their deadlines**.

:::viz{#realtime-viz spec="os-kinds-of-os-realtime" mode="animate" depth="standard"}
:::

:::definition{#rt-def term="Real-time system" depth="standard"}
A **real-time** OS must produce correct results **by a deadline**. **Hard** real-time means a missed deadline is a failure (airbag, pacemaker); **soft** real-time means late is degraded but tolerable (video playback). The OS uses scheduling that can *prove* deadlines are met — e.g. **rate-monotonic scheduling**, which runs the task with the shortest period first and is guaranteed to meet all deadlines if $\sum C_i/T_i \le n(2^{1/n} - 1)$.
:::

:::trick{#trick-rms title="The rate-monotonic bound in one line" depth="standard"}
For $n$ periodic tasks with utilisation $U = \sum C_i/T_i$: if $U \le n(2^{1/n}-1)$, rate-monotonic scheduling meets every deadline. Worked use: two tasks, $U = 3/10 + 4/20 = 0.5 \le 2(\sqrt{2}-1) \approx 0.828$ → safe. With $C_1 = 9$: $U = 0.9 + 0.2 = 1.1 > 0.828$ → deadlines will be missed (and they are).
:::

::::example{#ex-rt-ok level="easy" title="A feasible real-time schedule" depth="standard"}
Tasks T1 (C = 3, period 10) and T2 (C = 4, period 20). Does rate-monotonic scheduling meet all deadlines in [0, 20)?

:::step{why="T1 has the shorter period, so it runs first: T1 0–3, T2 3–7, idle 7–10, T1 10–13, idle 13–20."}
T1's instances (deadlines 10, 20) finish at 3 and 13; T2's (deadline 20) at 7.
:::

:::answer
Yes — all deadlines met, and the utilisation check agrees: 0.5 ≤ 0.828.
:::
::::

::::example{#ex-rt-miss level="gate" title="When the bound says no" depth="standard"}
T1 grows to C = 9, period 10; T2 stays C = 4, period 20. Check the bound and run the schedule over [0, 40).

:::step{why="Utilisation = 9/10 + 4/20 = 1.1 > 0.828 — the bound already says deadlines cannot all be met."}
Indeed the schedule runs T1 0–9, T2 9–13, T1 13–22, T1 22–31, T2 31–35, T1 35–40.
:::

:::answer
T1's instance due at 20 finishes at 22, and the one due at 30 finishes at 31: **two missed deadlines**. In a hard real-time system the OS must refuse such a task set up front (admission control), not discover the miss at runtime.
:::
::::

### Embedded and mobile systems

A washing machine has no user, no screen, no files — just one fixed job: sense, decide, act, repeat, forever, correctly. An **embedded** OS runs inside a device and guarantees that one loop meets its timing. A **mobile** OS is a full time-sharing OS (apps, touch, radios, networking) with one extra master: the **battery**.

:::viz{#embedded-viz spec="os-kinds-of-os-embedded" mode="animate" depth="standard"}
:::

:::definition{#embedded-def term="Embedded system" depth="standard"}
An **embedded** OS controls a dedicated device (washing machine, car ECU, microwave). It typically runs a single fixed loop — read sensors, compute, actuate — under a hard period, with no multiprogramming and often no user at all. Correctness means "the loop always finished in time".
:::

::::example{#ex-embedded level="easy" title="Does the control loop meet its period?" depth="quick"}
A controller samples a sensor (2 ms), computes (4 ms), actuates (2 ms), then waits for the next 10 ms tick. What fraction of each period is the CPU busy, and is the deadline met?

:::step{why="Work per cycle = 2+4+2 = 8 ms; period 10 ms."}
Busy 8/10 = 80 %; the loop finishes at 8 ms, 2 ms before the deadline.
:::

:::answer
80 % busy, deadline met with 2 ms of slack. Embedded systems care about the slack (jitter), not about throughput.
:::
::::

:::viz{#mobile-viz spec="os-kinds-of-os-mobile" mode="animate" depth="standard"}
:::

:::definition{#mobile-def term="Mobile operating system" depth="standard"}
A **mobile** OS (Android, iOS) is a full multiprogrammed, time-sharing OS for a touch device with radios — plus aggressive **power management**, because battery life is the real constraint: it sleeps the CPU, dims the screen, and kills background work to cut the average current drawn.
:::

::::example{#ex-mobile level="medium" title="How long does the battery last?" depth="standard"}
A 4000 mAh battery. The phone draws 200 mA active, 20 mA idle, 0.5 mA asleep; in a day it is active 2 %, idle 8 %, asleep 90 %. Find the average current and the battery life.

:::step{why="Average current = Σ (current × share of day)."}
$0.02\times 200 + 0.08\times 20 + 0.90\times 0.5 = 4 + 1.6 + 0.45 = 6.05$ mA.
:::

:::step{why="Life = capacity ÷ average current."}
$4000 / 6.05 \approx 661$ h ≈ 27.5 days.
:::

:::answer
6.05 mA average, about 661 hours (≈ 27.6 days) of standby. Every extra minute of active or idle time directly shortens the day — which is why the OS is so aggressive about sleeping.
:::
::::

### The whole family at a glance

:::table{#kinds-table title="The kinds of operating systems compared" depth="standard"}
| Kind | How many machines | Defining idea | Optimises | Example |
|:--|:--|:--|:--|:--|
| Batch | 1 | Jobs run one at a time; resident monitor loads the next | Throughput | 1960s mainframe |
| Multiprogrammed | 1 | Several jobs in memory; switch when one blocks on I/O | CPU utilisation | Server, laptop |
| Time sharing | 1 | Many users get small CPU slices via timer interrupts | Response time | Unix server |
| Multiprocessing | 1 box, many CPUs | Processes spread over several CPUs | Speed (sub-linear) | Multicore PC |
| Distributed | Many boxes | Whole computers cooperate by messages over a network | Resource sharing, reliability | Cluster, cloud |
| Real-time | 1 (usually embedded) | Results guaranteed before deadlines | Deadline met, not speed | Airbag, pacemaker |
| Embedded | 1 device | One fixed control loop, forever | Predictable timing | Washing machine |
| Mobile | 1 device | Full OS plus aggressive power management | Battery life | Phone, tablet |
:::

::::example{#ex-classify level="easy" title="Name the kind" depth="quick"}
Classify each: (i) a 1970s computer that prints jobs from tape with no user present; (ii) a university server where 200 students compile at once and each gets quick replies; (iii) a car's brake controller; (iv) your phone.

:::step{why="(i) runs jobs in sequence with the monitor loading them — batch. (ii) many interactive users, small slices — time sharing (multiprogrammed)."}
(i) batch, (ii) time sharing.
:::

:::step{why="(iii) must meet hard deadlines inside a device — embedded real-time. (iv) is a full OS managed for battery — mobile."}
(iii) embedded real-time, (iv) mobile.
:::

:::answer
Batch, time sharing, embedded real-time, mobile. The tell-tale question for each: *what must the system guarantee — throughput, response, deadline, or battery?*
:::
::::

:::trick{#trick-classify title="Classify any OS in one question" depth="standard"}
Ask "what is the one thing this system must never fail at?": no user present → throughput (batch); a human waiting at a screen → response time (time sharing); a physical deadline → real-time; a battery → mobile; several CPUs in one box → multiprocessing; several boxes → distributed. Worked use: "200 students compile on one server with quick replies" — a human waits at a screen, so time sharing.
:::

## Interrupts: how the hardware talks to the OS

Picture a doorbell. You are reading (running); the bell rings (an **interrupt**); you mark your page, go to the door, deal with the visitor (the **interrupt service routine**, ISR), then return to your exact page. The CPU works the same way, except the "bell" can come from a disk, a keyboard, a network card, a timer — or from the program itself (a **trap**, i.e. a system call).

:::viz{#interrupt-viz spec="os-kinds-of-os-interrupt" mode="animate" depth="standard"}
:::

:::definition{#interrupt-flow term="What happens on an interrupt" depth="standard"}
1. The device raises an interrupt line; the CPU **finishes the current instruction** first.
2. The CPU saves the **program counter** and **status register** on the kernel stack and switches to **kernel mode** (the mode bit goes 1).
3. The interrupt number indexes the **interrupt vector table**; the CPU jumps to the ISR.
4. The ISR saves registers, services the device (reads data, acknowledges), restores registers.
5. A **return-from-interrupt** instruction pops the saved state; the mode bit returns to 0 and the interrupted program **resumes exactly where it stopped**.

Crucially, after handling an interrupt the OS *may* schedule a different process instead of resuming — that is preemption, and the timer interrupt is what enforces time-sharing slices.
:::

:::definition{#interrupt-kinds term="What can interrupt a running process" depth="standard"}
A running process can be interrupted by: **devices** (I/O completion, keyboard), the **timer** (end of quantum), **power failure** and other hardware faults, and traps (system calls, page faults — software interrupts raised by the CPU itself). What cannot interrupt it: the **scheduler process** — the scheduler is not a hardware event; it is ordinary kernel code that runs *because of* an interrupt (usually the timer) and then chooses the next process.
:::

**Why it matters in GATE:** GATE 1997 asks what the OS does when an interrupt occurs — the answer is "may change the interrupted process to blocked and schedule another" (not *always*). GATE 2001 asks what does *not* interrupt a running process — the scheduler process. *Common mistake:* answering "always blocks the interrupted process" — the OS may simply resume it after the ISR.

::::example{#ex-interrupt-block level="gate" title="Must an interrupt block the process?" depth="standard"}
When an interrupt occurs, an operating system: (A) ignores it; (B) always blocks the interrupted process and schedules another; (C) always resumes the interrupted process; (D) may block it and schedule another?

:::step{why="The ISR runs, then the OS decides: resume the interrupted process, or run another if the interrupt changed what is ready (e.g. I/O completed, timer expired)."}
Both outcomes are possible, so "always" is wrong in B and C; ignoring is absurd.
:::

:::answer
**(D)** — GATE 1997's key. The OS *may* change the state of the interrupted process to blocked and schedule another; it may also just resume it.
:::
::::

:::pyq{id="cse-1997-a-23" tests="interrupt-flow,ex-interrupt-block" depth="standard"}
:::

:::pyq{id="cse-2001-a-45" tests="interrupt-kinds,interrupt-flow" depth="standard"}
:::

::::example{#ex-interrupt-count level="easy" title="Counting interrupts" depth="quick"}
A system gets a timer interrupt every 10 ms (100 per second) and each of 3 disks interrupts once per second on average. How many interrupts per second does the CPU handle on average?

:::step{why="Add the rates: 100 timer + 3 device = 103 interrupts/s."}
Each interrupt costs a save/vector/ISR/restore cycle.
:::

:::answer
103 interrupts per second. Even "small" per-interrupt costs (microseconds) add up at this rate — one reason time-sharing quanta are milliseconds, not microseconds.
:::
::::

### Interrupts in real programs: signals in POSIX

You can watch this machinery from a C program. A **signal** is Unix's software interrupt: the kernel delivers it to the process, the handler runs, and the interrupted code resumes. The first program raises a signal on itself; the second arms a **hardware timer** and blocks until the kernel interrupts it:

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static void handler(int sig) {
    (void)sig;                          /* unused */
    printf("ISR: caught the signal\n");
}

int main(void) {
    signal(SIGUSR1, handler);
    printf("main: before the interrupt\n");
    raise(SIGUSR1);                     /* software interrupt: the trap */
    printf("main: after the interrupt\n");
    return 0;
}
```

It prints exactly:

```text
main: before the interrupt
ISR: caught the signal
main: after the interrupt
```

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static void on_timer(int sig) {
    (void)sig;
    printf("ISR: timer interrupt\n");
}

int main(void) {
    signal(SIGALRM, on_timer);
    printf("main: arming a 1-second timer\n");
    alarm(1);                           /* the kernel interrupts us in 1 s */
    pause();                            /* sleep until any signal arrives */
    printf("main: resumed after the timer\n");
    return 0;
}
```

It prints exactly (after one second):

```text
main: arming a 1-second timer
ISR: timer interrupt
main: resumed after the timer
```

Both programs are compiled with `gcc -Wall -Werror` and run by our check script `ch1_l01_kinds-of-os.py`, which asserts the exact output above. Notice in the second program the essence of an interrupt: `pause()` blocks, the **timer** (hardware) fires, the kernel runs the ISR, and `main` resumes *without knowing when* — exactly the doorbell picture.

## The boot process: how the OS gets into memory

At power-on there is no operating system in memory — the OS has to be *loaded by something else*, stage by stage, like a rocket's boosters dropping away. Pressing the power button starts a fixed seven-step chain:

:::viz{#boot-viz spec="os-kinds-of-os-boot" mode="animate" depth="standard"}
:::

:::definition{#boot-seq term="The boot sequence" depth="standard"}
1. **Power on**: the CPU starts at a fixed address in **ROM** (the reset vector).
2. **ROM firmware** (BIOS/UEFI) runs the **POST** (power-on self test: memory, devices).
3. Firmware reads the **boot order**, finds a boot device, and loads the **bootloader** (first sector) into memory.
4. The bootloader loads the **kernel image** into memory and jumps to it.
5. The kernel initialises memory management, process tables and **device drivers**, and mounts the root file system.
6. The kernel starts the first user process, **init** (PID 1).
7. Init starts system services and finally shows the **login prompt** (or the graphical shell).
:::

**Why it matters in GATE:** boot questions are rare, but the idea recurs: the OS is itself a program that must be loaded, and each stage loads the next bigger one. *Common mistake:* saying the OS is in ROM — only the tiny firmware is; the kernel is loaded from disk at every boot.

::::example{#ex-boot level="medium" title="Order the boot stages" depth="quick"}
Put in order: kernel starts init; firmware runs POST; bootloader loads kernel; power on; login prompt appears.

:::step{why="Power on → ROM firmware at the reset vector → POST → boot device/bootloader → kernel → init → login."}
1 power on, 2 POST, 3 bootloader loads kernel, 4 kernel starts init, 5 login prompt.
:::

:::answer
Power on → POST → bootloader → kernel → init → login prompt. If the bootloader is missing or corrupt, stage 3 fails and the machine halts with "no boot device" — the OS never got loaded.
:::
::::

## Summary

:::summary{#wrap-up title="Summary" depth="quick"}
- An **operating system** sits between programs and hardware as **resource manager** (allocates CPU, memory, devices) and **extended machine** (files, processes, sockets hide the hardware). Abstractions map: thread→CPU, virtual address space→memory, file system→disk, signal→interrupt.
- **Batch**: jobs run one at a time; the **resident monitor / loader** must always be in memory; goal is throughput.
- **Spooling**: slow-device I/O is buffered on disk so the CPU never blocks on it — the line printer is the classic spooled device, not a terminal or the swap area.
- **Multiprogramming**: several jobs in memory; when one blocks for I/O another runs immediately — features (a)+(b) of GATE 2002. CPU utilisation model: $U(n) = 1 - p^n$.
- **Time sharing**: many interactive users get small slices via timer interrupts; worst first reply $(n-1)q$. **Multiprocessing**: several CPUs in one box, sub-linear speedup. **Distributed**: many computers cooperating by messages. **Real-time**: deadlines are hard constraints; rate-monotonic bound $n(2^{1/n}-1)$. **Embedded**: one fixed loop that must meet its period. **Mobile**: full OS optimised for battery life.
- **Interrupt**: device raises a line → CPU finishes the instruction, saves PC/status, enters kernel mode, vectors to the ISR, then resumes (or the OS schedules another process). Devices, timer, power failure and traps interrupt a process; the scheduler process does not.
- **Boot**: power on → ROM firmware/POST → bootloader → kernel → init (PID 1) → login.
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-01-01-q01" depth="standard"}
:::

:::practice{id="nx-os-01-01-q02" depth="standard"}
:::

:::practice{id="nx-os-01-01-q03" depth="standard"}
:::

:::practice{id="nx-os-01-01-q04" depth="standard"}
:::

:::practice{id="nx-os-01-01-q05" depth="standard"}
:::

:::practice{id="nx-os-01-01-q06" depth="standard"}
:::

:::practice{id="nx-os-01-01-q07" depth="standard"}
:::

:::practice{id="nx-os-01-01-q08" depth="standard"}
:::

:::practice{id="nx-os-01-01-q09" depth="standard"}
:::

:::practice{id="nx-os-01-01-q10" depth="standard"}
:::

:::practice{id="nx-os-01-01-q11" depth="standard"}
:::

:::practice{id="nx-os-01-01-q12" depth="standard"}
:::

:::practice{id="nx-os-01-01-q13" depth="standard"}
:::

:::practice{id="nx-os-01-01-q14" depth="standard"}
:::
