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

You are on a bus, listening to a song on your phone. A message pops up over the map you are reading. A photo from this morning is still uploading in the background. The song never stops.

Dozens of apps share a few processor cores, one memory and one battery. So who decides which app runs at this moment, and who stops them from fighting?

That someone is the **operating system**, and it is what this whole course is about. We start with the problem it solves, and then watch how people solved it one step at a time, from machines the size of a room to the phone in your hand.

:::why{#why-os}
- **The problem:** a computer has one memory, one disk and a few processors, and dozens of programs want all of them at the same moment.
- **The obvious way:** let one program own the whole machine until it finishes, then start the next. The first computers worked exactly like this.
- **Where it hurts:** a job that computes for 30 minutes and waits 70 minutes for a tape leaves a costly machine idle most of the time. On a phone, the music would stop whenever you opened a message.
- **The idea:** keep one trusted program that never leaves. It owns the hardware, lends it out in small turns, and takes it back.
:::

:::viz{#story-phone-viz spec="os-story-phone" mode="animate"}
:::

:::terms{#terms-os-types}
- **Hardware:** the parts you can touch: the processor, the memory, the disk, the screen.
- **CPU (processor):** the part that carries out instructions, one after another. One CPU core runs one program at any instant.
- **Program and job:** instructions written to do some work. "Job" is the old word for one program someone wants run.
- **I/O (input and output):** talking to anything outside the CPU and memory: a disk, a keyboard, the network. It is thousands of times slower than computing.
- **Idle:** the CPU has nothing to run. Idle time is wasted machine.
:::

## What the world looks like without an operating system

Suppose you had to write a music player for a phone with no operating system. Look at what lands on you.

1. **You must know the exact hardware.** To read the song you tell the storage chip which block to fetch and wait for its signal. Change the chip and your program stops working.
2. **You must share, and you cannot.** While your player runs, no message app can run, because nobody can take the CPU away from you.
3. **You must trust everybody.** Another program can write over your song in memory, by mistake or on purpose.
4. **You must do it all again** for the next app, and so must every other programmer.

An operating system takes these four burdens away once, for everyone. Every chapter of this course is one part of how it does that.

:::table{#course-map title="Seven questions about one phone, and the chapter that answers each"}
| What you see on the phone | The question behind it | Chapter |
|:--|:--|:--|
| Many apps are open together | What is a running program, and how is one started? | 1. Processes |
| The song never stutters while you type | Whose turn is it on the CPU, and for how long? | 2. CPU scheduling |
| Two apps save to the same album and no photo is lost | How do programs share without spoiling each other's work? | 3. Synchronisation |
| Nothing freezes for ever, each waiting for the other | What if everyone waits in a circle? | 4. Deadlock |
| No app can read another app's memory | How is one memory divided safely? | 5. Memory management |
| Apps bigger than the free memory still open | How can memory look larger than it is? | 6. Virtual memory |
| Your photos are there after a restart | How are files kept on a disk? | 7. Files, disks and I/O |
:::

:::world{#world-os-types}
- **Your phone and laptop:** Android, iOS, Windows, macOS and Linux all share the CPU among many programs in small turns.
- **Websites:** a web server runs Linux or another OS that serves thousands of visitors from a few processors.
- **A car's airbag controller:** a small real-time system, where an answer that comes late is a wrong answer.
- **A washing machine:** a tiny embedded system that repeats one loop: read the sensors, decide, move the motor.
:::

## Where this fits

- **What you need before this:** nothing. Every word is explained when it first appears.
- **What you get here:** the words the whole course uses: batch, multiprogramming, time sharing, interrupt, spooling.
- **For GATE:** the lesson as a whole is beyond the syllabus, but these ideas were asked eight times, always as "recognise the kind".

## What an operating system does

You already saw what is missing without an OS. Now give the job to someone. Think of a library with thousands of books and a hundred readers.

- Readers never walk into the storage room. They ask the librarian with a **catalogue number**, not a shelf position.
- The librarian keeps the **rules**: who borrows what, for how long, and who is next.
- So one person does two different things: makes the store **easy to use**, and **shares it fairly**.

The operating system is the librarian of the computer, and it plays the same two roles.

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

**The problem people had first.** It is the 1950s. The computer fills a room and costs a fortune. Nobody sits at a keyboard, because there is none. Programs arrive as **punched cards** or on **magnetic tape**.

**What went wrong.** After each program an operator walked over, took away the output and loaded the next deck of cards. Those minutes were pure idle time on the most expensive thing in the building.

**The idea.** Leave a small program in memory for good, the **resident monitor**, and let *it* do the walking:

1. read the next job from the card reader;
2. load it into memory and start it;
3. print its output;
4. go back to step 1 at once.

:::viz{#batch-viz spec="os-kinds-of-os-batch" mode="animate" depth="standard"}
:::

:::definition{#batch-def term="Batch operating system" depth="standard"}
A **batch** OS runs **jobs one at a time, to completion, with no user interaction**.

- Jobs wait in an input queue on cards or tape.
- The **resident monitor**, the first operating system, stays in memory and starts each job in turn.
- The goal is **throughput**: as many jobs per hour as possible, because nobody is watching.
:::

:::definition{#resident-monitor term="Resident monitor and the loader" depth="standard"}
The **resident monitor** is the one piece of system software that must stay in main memory all the time. Everything else (compiler, assembler, linker, user programs) is loaded only when needed.

Inside it, the **loader** copies a program from the input device into memory and starts it. So "which software must always be in main memory?" has the answer **loader / resident monitor**, not the compiler.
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

Batch removed the operator's walk, but a new wait appeared. A line printer is far slower than the CPU, and a job that prints keeps the CPU standing still until the last line is on paper.

Picture a coffee shop with one barista (the CPU) and one slow receipt printer:

- If the barista waited for every receipt to print, the whole queue would crawl.
- So the orders go onto a spike, and the printer works through the spike while the barista keeps serving.

**Spooling** (Simultaneous Peripheral Operations On-Line) is that spike. Output is written quickly to the **disk**, and the slow device empties the disk in the background.

:::viz{#spool-viz spec="os-kinds-of-os-spool" mode="animate" depth="standard"}
:::

:::definition{#spool-def term="Spooling" depth="standard"}
**Spooling** keeps the data of a slow, shared device on disk, so the CPU never waits for the device.

- **Spooled:** the **line printer**. Many jobs' output queues on disk and prints one job at a time.
- **Not spooled:** a terminal. It is interactive, so you do wait for it.
- **Not spooled:** the disk used by virtual memory. It is the store itself, not a buffer in front of a device.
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

Spooling fixed the printer. But a job also waits when it *reads*: 70 minutes for a tape, a few milliseconds for a disk. During that wait the CPU again has nothing to do, because only one job is in memory.

Watch one cook and one stove:

- The rice must boil for 70 minutes. Nobody stands and stares at it.
- The cook starts the vegetables, and comes back when the rice is ready.
- This works only if the vegetables are **already in the kitchen**.

**Multiprogramming** is that cook. Keep several jobs in memory, and when the running one starts to wait, give the CPU to another that is ready.

:::viz{#multiprog-viz spec="os-kinds-of-os-multiprog" mode="animate" depth="standard"}
:::

**Try it: one job in memory, or several?** Change the number, tap a row of the table, or write your own jobs. The times are CPU, device, CPU.

:::machine{#fig-jobs spec="os-01-jobs" depth="quick"}
:::

- **A and B, one at a time:** the end comes at 250, and the processor is busy 64 % of the time. It waits together with A.
- **Both in memory:** they end at 160, and the processor is busy all the time. The work is the same; only the gaps are filled.
- **Four that wait a lot:** 33.3 % with one in memory, 57.1 % with two, 61.5 % with three, 88.9 % with four.

:::definition{#multiprog-def term="Multiprogramming" depth="standard"}
A **multiprogrammed** OS has two defining features:

- (a) **more than one program is in main memory at the same time**;
- (b) whenever the running program waits for an event such as I/O, the OS **gives the CPU to another program at once**.

A third property, starting a new program when one *ends*, is true of any system with a queue. It is *not* what makes a system multiprogrammed.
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

How many jobs should we keep in memory? Take one that waits for I/O 80 % of the time.

- **One job:** the CPU is idle 80 % of the time.
- **Two jobs:** it is idle only when *both* wait at once: 0.8 × 0.8 = 64 %.
- **Three jobs:** 0.8 × 0.8 × 0.8 = 51.2 %.

Each new job makes "everybody is waiting" less likely. With n jobs that each wait a fraction p of the time, independently, the chance is p × p × … × p = **pⁿ**.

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
GATE 2002 tests the definition itself: features (a) and (b). Three words are easy to mix up:

- **Multiprogramming:** several programs *in memory*. On one CPU still only one runs at any instant.
- **Multitasking:** the general ability to switch between tasks, such as one user's many apps.
- **Multiprocessing:** several CPUs in one machine.

**Common mistake:** thinking multiprogramming means many programs running at the same instant.
:::

## Time sharing: many users, one CPU, small slices

Multiprogramming keeps the CPU busy, but is the *user* happy? Suppose a job that never waits gets the CPU. It may keep it for an hour, and everybody else stares at a frozen screen. The CPU is 100 % busy and nobody is pleased.

Picture a teacher with three students at her desk, each with a long question:

- She gives each one **20 seconds**, then turns to the next.
- An unfinished student goes to the back of the line.
- Nobody waits long for a first answer, and nobody can keep her for ever.

**Time sharing** is that teacher. The CPU is taken away after a small **time slice**, even from a job that wants to go on.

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

Picture three workshops in different cities, each with its own tools and stockroom. To build one big order they must **send messengers**, and every message costs time.

A **distributed** system is the same: many complete computers joined by a network and made to look like one. They cooperate by **passing messages**, never through a shared memory.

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
A **real-time** OS must produce correct results **by a deadline**.

- **Hard** real-time: a missed deadline is a failure (airbag, pacemaker).
- **Soft** real-time: late is worse but tolerable (video playback).

The OS uses scheduling that can *prove* the deadlines are met. One such method is **rate-monotonic scheduling**: the task with the shortest period runs first, and all deadlines are guaranteed if $\sum C_i/T_i \le n(2^{1/n} - 1)$.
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
Ask "what is the one thing this system must never fail at?"

- Nobody is present, only work per hour counts → batch.
- A human waits at a screen → time sharing.
- A physical deadline → real-time.
- A battery → mobile.
- Several CPUs in one box → multiprocessing; several boxes → distributed.

*Worked use:* "200 students compile on one server with quick replies": a human waits at a screen, so time sharing.
:::

## Interrupts: how the hardware talks to the OS

One question is still open. If your app is running on the CPU, the OS is *not* running. So how does the OS find out that a disk has finished, or that a time slice is over?

Picture a doorbell:

1. You are reading. The bell rings (an **interrupt**).
2. You mark your page, so you can come back to it.
3. You go to the door and deal with the visitor (the **interrupt service routine**, ISR).
4. You return to exactly the page you marked.

You did not have to look out of the window every minute. For the CPU, the bell can be a disk, a keyboard, a network card or a timer. It can also be the program itself, asking for something (a **trap**, such as a system call).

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
A running process **can** be interrupted by:

- **devices**: an I/O operation finished, a key was pressed;
- the **timer**: the time slice is over;
- **power failure** and other hardware faults;
- **traps**: system calls and page faults, raised by the CPU itself.

It **cannot** be interrupted by the **scheduler process**. The scheduler is not a hardware event. It is kernel code that runs *because of* an interrupt, usually the timer, and then picks the next process.
:::

**Why it matters in GATE:** GATE 1997 asks what the OS does when an interrupt occurs: it "may change the interrupted process to blocked and schedule another", not *always*. GATE 2001 asks what does *not* interrupt a running process: the scheduler process.

*Common mistake:* answering "always blocks the interrupted process". The OS may simply resume it.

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

Here is a small puzzle. The OS loads every program into memory. But the OS is a program too, so who loads the OS?

The answer is a chain in which each small loader brings in a bigger one. The first link is burnt into a chip, so it needs nobody to load it. Pressing the power button starts seven steps:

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

## Practice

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
