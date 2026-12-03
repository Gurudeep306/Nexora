---
id: scheduling-basics
subject: os
chapter: cpu-scheduling
title: "CPU scheduling basics: criteria, Gantt charts and FCFS"
order: 1
prerequisites: []
pyq_topics: [os/scheduling]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every schedule, time and percentage is computed by content/gate-notes/_checks/os/schedlib.py and re-checked in content/gate-notes/_checks/os/ch2_l01_basics.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 5 (5.1 basic concepts: CPU–I/O burst cycle, CPU scheduler, preemptive and nonpreemptive scheduling, dispatcher; 5.2 scheduling criteria; 5.3.1 first-come, first-served)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.4 (introduction to scheduling: process behaviour, when to schedule, categories of algorithms, scheduling goals; first-come, first-served)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 9 (types of scheduling, scheduling criteria, FCFS)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 7 (scheduling metrics, FIFO and the convoy effect, incorporating I/O)."
  - "PYQs: src/gate/questions.json (cse-1995-a-15, cse-2003-cs-77, cse-2021-2-cs-14, cse-2026-1-cs-54) with the verified solutions in src/gate/solutions; numeric keys re-derived in ch2_l01_basics.py."
updated: "2026-12-02"
---

A computer usually has far more programs that want to run than processors to run them. Think of a
single-ticket counter at a busy railway station: a hundred people want a ticket, one clerk can serve
one person at a time, and the clerk's real skill is choosing whom to serve next so that the queue moves
*well*. Your phone has a few cores and a few hundred processes; a server has a few dozen cores and
thousands of threads. Most of those processes are not computing most of the time: they are waiting for a
key press, a disk block or a network packet. The operating system's job is to make sure that, whenever a
processor is free, it is given to some process that can actually use it, and to make that choice **well**.
The part of the kernel that makes this choice is the **CPU scheduler**, and this chapter is about how it
decides.

This first lesson builds the vocabulary that every later lesson uses. We see *why* scheduling is needed
(processes alternate between computing and waiting), *who* makes the decision (the scheduler) and *who*
carries it out (the dispatcher), *when* a decision can happen (and what "preemptive" really means), and
*how* we judge a schedule (utilisation, throughput, turnaround, waiting and response time). We learn to
draw a **Gantt chart**, the timeline that every GATE scheduling question is solved with, and we study the
simplest policy of all, **first-come, first-served (FCFS)**, including its famous weakness, the convoy
effect.

## Where this fits

This lesson needs only the idea of a **process** (a running program with its own state) and of a
**context switch** (saving one process's registers and loading another's). Both are introduced again here
in the detail scheduling needs. The next lessons use everything here: **SJF and SRTF** (Lesson 2) fix the
convoy effect by running short jobs first, **round robin** (Lesson 3) gives every process a turn with a
time quantum, and **priority scheduling** (Lesson 4) generalises both. The same Gantt-chart method also
solves disk-scheduling and page-replacement questions in later chapters.

:::table{#radar title="GATE radar: scheduling basics" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 4 (1995, 2003, 2021, 2026) — each has its own animated walkthrough in the last section |
| Marks | 1 one-mark MCQ (1995), 1 one-mark MSQ (2021), 1 two-mark MCQ (2003), 1 two-mark NAT (2026) |
| Pattern 1 | True/false statements about criteria and preemption: 2021 |
| Pattern 2 | Which policy suits a kind of system (time-sharing, batch): 1995 |
| Pattern 3 | CPU utilisation of processes that alternate CPU and I/O bursts: 2003 |
| Pattern 4 | FCFS Gantt chart with many arrivals, average waiting time: 2026 |
| What examiners test | Turnaround = waiting + burst (+ I/O); preemption needs a timer; FCFS is non-preemptive; reading arrival times carefully; that a schedule can lower utilisation even with zero switching cost |
:::

## Why a scheduler is needed

:::intuition{#burst-intuition title="Programs compute in bursts and wait in between" depth="standard"}
Watch any ordinary program and you see a rhythm. It computes for a short while, then asks for something
slow: it reads a file, sends a packet, waits for the user. While that request is in progress, the program
cannot do anything useful, so it does not need the CPU. Then the data arrives and it computes again. If
the computer ran only this one program, the processor would sit idle during every wait — like the station
clerk standing idle because the only customer in line has stepped out to make a phone call. The fix is
to keep **several** programs in memory and, whenever the running one starts waiting, hand the CPU to
another one that is ready. That is **multiprogramming**, and choosing which ready program gets the CPU
next is **CPU scheduling**.
:::

The textbooks describe a process's life as an alternation of two kinds of interval.

:::definition{#cpu-io-burst term="CPU burst and I/O burst" depth="standard"}
A **CPU burst** is a stretch of time in which a process executes instructions on the CPU without stopping
to wait. An **I/O burst** is a stretch in which it waits for an input/output operation (disk, network,
terminal, a child process) to finish. Every process starts with a CPU burst and ends with a CPU burst (the
final one ends with a request to exit); in between, CPU and I/O bursts alternate.
:::

**Why it matters in GATE:** almost every numeric scheduling question starts from a burst pattern like the
one below, and the first mark usually comes from reading it correctly. The common mistake is treating I/O
time as waiting time — it is not (see the waiting-time definition below).

The animation follows one process, A, whose bursts are CPU 3 ms, I/O 4 ms, CPU 2 ms, I/O 5 ms, CPU 1 ms.

:::viz{#cpu-io-cycle-viz spec="os-cpu-io-cycle" mode="animate" depth="standard"}
:::

On its own, A keeps the CPU busy for 6 ms out of 15 ms, that is **40 %**. The other 60 % is waste unless
some other process can use those gaps.

Measured burst lengths have a very characteristic shape (Silberschatz, Section 5.1.1, and Tanenbaum,
Section 2.4.1, both describe it): **most CPU bursts are short** and a few are long. A program that spends
most of its time waiting for I/O and has short CPU bursts is called **I/O-bound** (an editor, a web server,
a shell); one that has long CPU bursts and little I/O is **CPU-bound** (a compiler, a video encoder, a
scientific simulation). A good scheduler wants a mix: while the CPU-bound job computes, the I/O-bound jobs'
requests are in progress on the devices, and both kinds of hardware stay busy.

:::definition{#io-cpu-bound term="I/O-bound and CPU-bound" depth="quick"}
A process is **I/O-bound** if it spends more time doing I/O than computing (many short CPU bursts). It is
**CPU-bound** if it spends most of its time computing (few, long CPU bursts). The words describe
behaviour, not a fixed label: the same program can be CPU-bound in one phase and I/O-bound in another.
:::

:::note{#recap-bursts title="Recap" depth="quick"}
Processes alternate CPU bursts and I/O bursts. During an I/O burst a process does not need the CPU, so
the CPU can run someone else. Keeping a mix of I/O-bound and CPU-bound processes keeps both the CPU and
the devices busy.
:::

## Who decides: the scheduler and the dispatcher

When the CPU becomes free, two different things have to happen, and the textbooks give them two names.
Picture a relay race: one runner decides *who runs the next leg* (the team captain), and a second person
physically hands over the baton and starts the stopwatch. You would not say the captain does the handover.

:::definition{#scheduler term="CPU scheduler (short-term scheduler)" depth="standard"}
The **CPU scheduler** is the part of the kernel that chooses, from the processes in the **ready queue**
(processes that are loaded in memory and able to run), the one that runs next. The rule it uses is the
**scheduling algorithm** or **policy**: FCFS, SJF, round robin, priority and so on. It runs very often
(many times a second), so it must be fast. It is also called the **short-term scheduler**, to distinguish
it from the long-term scheduler of batch systems, which decides which jobs are admitted into memory at all,
and the medium-term scheduler, which swaps processes out of memory and back.
:::

The ready queue is called a queue, but it does not have to be first-in, first-out: it can be a priority
queue, a tree or an unordered list. Its **order** is exactly what the policy decides. What it holds are
**process control blocks (PCBs)**, the kernel's record of each process (its state, saved registers,
program counter, memory information, open files, accounting data).

:::definition{#dispatcher term="Dispatcher and dispatch latency" depth="standard"}
The **dispatcher** is the kernel code that gives the CPU to the process the scheduler chose. It
(1) saves the state of the process that was running into its PCB, (2) loads the saved state of the chosen
process from its PCB (this pair of actions is the **context switch**), (3) switches the CPU to user mode,
and (4) jumps to the instruction where the chosen process last stopped. The time from stopping one process
to starting the next is the **dispatch latency**. During it, no process makes progress, so it is pure
overhead.
:::

**Why it matters in GATE:** questions sometimes ask which component performs the context switch. The answer
is the dispatcher, not the scheduler.

The animation walks through one switch from P1 to P2 after a timer interrupt, with the kernel stack and
the dispatcher's code.

:::viz{#dispatcher-viz spec="os-scheduler-dispatcher" mode="animate" depth="standard"}
:::

Two things to notice. First, the **policy** lives in one line (`scheduler()`); everything else is
**mechanism**, the same for every policy. Separating policy from mechanism is a theme across the whole
operating system. Second, every switch costs time. We measure that cost later in this lesson; it is why
round robin with a tiny time quantum is a bad idea (Lesson 3).

:::trap{#trap-scheduler-dispatcher title="The scheduler chooses; the dispatcher switches" depth="quick"}
Questions sometimes ask which component performs the context switch. It is the dispatcher, not the
scheduler. The scheduler only picks a process; the dispatcher saves and restores registers, changes the
mode bit and jumps. "Dispatch latency" is the dispatcher's cost, not the time the scheduler spends
deciding (although in practice both are counted as overhead).
:::

## When decisions happen: preemptive and non-preemptive scheduling

A process moves through a small set of states, like a train moving along a fixed timetable of stations: it
is **new** while being created, **ready** while waiting for the CPU, **running** while on the CPU,
**waiting** (also called **blocked**) while waiting for an event such as I/O, and **terminated** when it has
finished. Only some transitions give the scheduler a reason to act.

:::viz{#when-to-schedule-viz spec="os-when-to-schedule" mode="animate" depth="standard"}
:::

:::definition{#decision-points term="The four decision points" depth="standard"}
A scheduling decision can be made when:

1. the running process switches from **running to waiting** (it requests I/O, waits for a child, waits on
   a semaphore);
2. the running process switches from **running to ready** (an interrupt, usually the timer, stops it);
3. a process switches from **waiting to ready** (its I/O completes), or a **new** process becomes ready;
4. the running process **terminates**.

At points 1 and 4 the CPU is left with nobody, so a decision is forced. At points 2 and 3 the current
process could simply continue, so a decision is optional.
:::

:::definition{#preemptive term="Non-preemptive and preemptive scheduling" depth="standard"}
A scheduler is **non-preemptive** (also called **cooperative**) if it makes decisions only at points 1
and 4: once a process has the CPU, it keeps it until it blocks or terminates. A scheduler is
**preemptive** if it may also decide at points 2 and 3, taking the CPU away from a process that could
still run. FCFS and SJF are non-preemptive; round robin, SRTF and preemptive priority are preemptive.
:::

Preemption is not free. To take the CPU away from a process that is happily running, the kernel must get
control back, and a running user program never calls the kernel on purpose. The kernel regains control
through a **hardware timer** that raises an interrupt after a set time. So **implementing preemptive
scheduling needs hardware support**: without a timer interrupt, a process in an infinite loop would keep
the CPU forever. Early personal-computer systems (Windows 3.x, classic Mac OS) were cooperative for exactly
this reason, and one misbehaving program could freeze the machine.

Preemption also creates problems that non-preemptive scheduling never has. A process can be stopped in the
middle of updating shared data; another process may then read the half-updated data. That is a **race
condition**, and the whole of Chapter 3 (synchronisation) exists to deal with it. The kernel itself must
be careful too: if it is preempted while updating its own queues, those queues can be corrupted, which is
why older kernels disabled preemption inside system calls.

:::trap{#trap-preemptive-hardware title="Preemptive scheduling needs a timer" depth="standard"}
A GATE statement such as "implementing preemptive scheduling needs hardware support" is **true**: the
support is the timer interrupt (and the interrupt mechanism that lets the kernel save the running
process's state). Do not confuse it with "needs a multiprocessor" (false) or "needs knowledge of burst
times" (false: round robin is preemptive and needs no burst times). The common mistake is answering this
from intuition instead of from the mechanism: the kernel cannot preempt what it never gets control of.
:::

:::note{#recap-preempt title="Recap" depth="quick"}
Decisions are forced when the running process blocks or ends (non-preemptive schedulers decide only then)
and optional on an interrupt or when a process becomes ready (preemptive schedulers decide then as well).
Preemption needs a timer interrupt and brings race conditions.
:::

## Measuring a schedule: the criteria

Before comparing algorithms we need to say what "better" means. Imagine a tiffin-delivery service: the
owner cares about how many lunch boxes go out per hour (**throughput**) and how busy the kitchen is
(**utilisation**); each customer cares about how long their box takes in total (**turnaround**), how long
they waited without any food arriving (**waiting**) and how quickly the first chapati reached them
(**response**). The standard criteria are five numbers. Two describe the **system** and three describe
each **process**.

:::definition{#cpu-utilisation term="CPU utilisation" depth="standard"}
**CPU utilisation** is the fraction of time the CPU does useful work:

$$U = \frac{\text{time the CPU runs processes}}{\text{total time observed}}.$$

Idle time and time spent switching between processes do not count as useful. Real systems run between
about 40 % (lightly loaded) and 90 % (heavily loaded). We want it **high**.
:::

:::definition{#throughput term="Throughput" depth="standard"}
**Throughput** is the number of processes completed per unit time. If 4 processes finish in 18 ms, the
throughput is $4/18 \approx 0.22$ processes per ms, that is about 222 per second. We want it **high**.
:::

For one process $P$ with arrival time $A$ (when it enters the ready queue), total CPU time $B$ (its
**burst time**, the sum of its CPU bursts), first time on the CPU $F$ and completion time $C$:

:::definition{#turnaround term="Turnaround time" depth="standard"}
The **turnaround time** is the whole time from arrival to completion:

$$\text{TAT} = C - A.$$

It includes running, waiting in the ready queue, doing I/O and any switching overhead. We want it
**low**. **Why it matters in GATE:** the 2021 MSQ (walkthrough at the end of this lesson) asks exactly
whether turnaround includes waiting time — it does.
:::

:::definition{#waiting-time term="Waiting time" depth="standard"}
The **waiting time** is the total time the process spends in the **ready queue**, ready to run but not
running. Time spent doing I/O is **not** waiting time in this sense: no CPU scheduler could have run the
process then. The scheduling algorithm affects only this part of the turnaround time, so it is the purest
measure of a policy. We want it **low**.
:::

:::definition{#response-time term="Response time" depth="standard"}
The **response time** is the time from arrival until the process **first** gets the CPU:

$$\text{RT} = F - A.$$

It matters for interactive programs, where the user notices how quickly the program starts reacting, not
how long it takes to finish. We want it **low**. (Some books measure response until the first output is
produced; GATE questions use "first time on the CPU".) **Common mistake:** for a preemptive policy, RT is
not the total waiting time — the process may wait again after its first run.
:::

The three per-process times are linked by a simple identity. It is the most useful equation in this
chapter.

:::theorem{#tat-identity name="Turnaround = waiting + burst + I/O" depth="standard"}
For every process,

$$\text{TAT} = \text{WT} + B + \text{I/O time},$$

and for a process with no I/O (the usual GATE setting), $\text{WT} = \text{TAT} - B = C - A - B$.
:::

:::proof{#tat-identity-proof of="tat-identity" depth="standard"}
Between its arrival $A$ and its completion $C$, at every instant the process is in exactly one of three
situations: running on the CPU, doing I/O, or not running although it could (in the ready queue, or being
switched in). The first adds up to $B$, the second to the I/O time, and the third is by definition the
waiting time. The three add up to the length of the interval, $C - A = \text{TAT}$.
:::

:::trick{#trick-wt title="Shortcut: get waiting time in one subtraction" depth="standard"}
You never need to add up the gaps in a Gantt chart. For each process, read its completion time $C$ off the
chart, then compute $\text{WT} = C - A - B$. This works for **every** policy, preemptive or not.

**Worked use:** in the running example below, P4 arrives at 4, has burst 2 and completes at 18, so
$\text{WT} = 18 - 4 - 2 = 12$ — no need to trace its two waiting gaps by hand.
:::

:::trap{#trap-waiting-start title="Waiting time is not always start time minus arrival" depth="standard"}
For a **non-preemptive** policy a process runs in one piece, so $\text{WT} = F - A = \text{RT}$. For a
**preemptive** policy a process may wait several times: it waits, runs, is preempted, waits again. Then
$F - A$ counts only the first wait and is too small. Use $\text{WT} = C - A - B$, which is always right.
:::

The goals pull in different directions. Short jobs first lowers average waiting time but can make a long
job wait for ever. Frequent switching gives quick response but wastes time on overhead. Which criterion
matters depends on the system:

:::table{#goals-by-system title="What each kind of system cares about" depth="standard"}
| System | Main goals | Natural policies |
|:--|:--|:--|
| Batch (payroll, simulations; no user waiting at a screen) | High throughput, low turnaround, high utilisation | FCFS, SJF |
| Interactive / time-sharing (desktops, phones, terminals) | Low response time; each user sees steady progress | Round robin, priority with time slices |
| Real-time (car brakes, audio, industrial control) | Meet every deadline; predictable timing | Rate-monotonic, earliest deadline first (beyond GATE) |
| All systems | Fairness (no process starves); balance (keep CPU and devices busy) | depends |
:::

**Why it matters in GATE:** the 1995 MCQ (walkthrough at the end) asks which policy suits a time-shared
system. Match the system to what it is judged on: batch systems are judged by throughput and turnaround,
interactive systems by response time — and only a round-robin-style policy gives everyone a quick first
turn.

A time-sharing system serves many users at once and must give each a quick reaction, so it needs a
preemptive policy that gives every process a slice of time in turn. That policy is **round robin**
(Lesson 3), and it is the standard answer whenever GATE asks which policy suits time-sharing.

:::note{#recap-criteria title="Recap" depth="quick"}
Utilisation and throughput are for the system (high is good); turnaround, waiting and response are for
each process (low is good). TAT = WT + burst (+ I/O). Batch systems care about throughput and turnaround,
interactive systems about response time.
:::

### Worked examples: the criteria

::::example{#ex-crit-easy level="easy" title="Reading the three times" depth="quick"}
A process arrives at time 3, first runs at time 7, and finishes at time 20. Its CPU bursts add up to 8 and
it does no I/O. Find its turnaround, waiting and response times.

:::step{why="Turnaround is completion minus arrival."}
$\text{TAT} = 20 - 3 = 17$.
:::

:::step{why="With no I/O, waiting is turnaround minus burst."}
$\text{WT} = 17 - 8 = 9$.
:::

:::step{why="Response is the first time on the CPU minus arrival."}
$\text{RT} = 7 - 3 = 4$.
:::

:::answer
TAT 17, WT 9, RT 4. Since WT (9) is larger than RT (4), the process must have been preempted and waited
again later: it waited 4 before its first run and 5 more afterwards.
:::
::::

::::example{#ex-crit-preempt level="medium" title="A preempted process" depth="standard"}
Two processes: P1 arrives at 0 with burst 6, P2 arrives at 1 with burst 3. The CPU runs P1 from 0 to 2,
P2 from 2 to 5, then P1 from 5 to 9. Find TAT, WT and RT for each.

:::step{why="Completion times from the chart: P1 ends at 9, P2 at 5."}
$\text{TAT}_1 = 9 - 0 = 9$; $\text{TAT}_2 = 5 - 1 = 4$.
:::

:::step{why="Waiting = TAT − burst (no I/O)."}
$\text{WT}_1 = 9 - 6 = 3$; $\text{WT}_2 = 4 - 3 = 1$.
:::

:::step{why="Response = first run − arrival. P1 first runs at 0, P2 at 2."}
$\text{RT}_1 = 0$; $\text{RT}_2 = 2 - 1 = 1$.
:::

:::answer
P1: TAT 9, WT 3, RT 0. P2: TAT 4, WT 1, RT 1. P1's response time is 0 although it waited 3: it waited
after its first run, from 2 to 5. Using "start − arrival" for P1's waiting time would give 0, which is
wrong.
:::
::::

::::example{#ex-throughput level="easy" title="Throughput and utilisation from a chart" depth="quick"}
Four processes complete by time 18 ms and the CPU was never idle. Then the same four processes are run on
a schedule where the CPU is idle for 2 ms and everything completes by 20 ms. Compare throughput and
utilisation.

:::step{why="Throughput counts completions per unit time."}
First: $4/18 \approx 0.222$ per ms. Second: $4/20 = 0.2$ per ms.
:::

:::step{why="Utilisation is busy time over total time; the busy time (the bursts) is the same 18 ms."}
First: $18/18 = 100\%$. Second: $18/20 = 90\%$.
:::

:::answer
Throughput falls from about 222 to 200 processes per second and utilisation from 100 % to 90 %. Idle time
hurts both, because the work is the same and the time is longer.
:::
::::

::::example{#ex-crit-io level="medium" title="Turnaround with I/O inside it" depth="standard"}
A process arrives at 2, has CPU bursts totalling 7 and one I/O burst of 5, and completes at 20. How long
did it wait in the ready queue?

:::step{why="Turnaround covers everything from arrival to completion."}
$\text{TAT} = 20 - 2 = 18$.
:::

:::step{why="TAT = WT + CPU + I/O, so subtract both kinds of burst."}
$\text{WT} = 18 - 7 - 5 = 6$.
:::

:::answer
6. Subtracting only the CPU time would give 11 and wrongly count the 5 units of I/O as waiting.
:::
::::

::::example{#ex-rt-interactive level="easy" title="Response time of an interactive process" depth="quick"}
An interactive process arrives at time 5, first gets the CPU at time 9, and completes at time 14 with CPU
bursts totalling 4. Find its response, waiting and turnaround times.

:::step{why="Response is first run minus arrival — this is the number the user at the terminal feels."}
$\text{RT} = 9 - 5 = 4$.
:::

:::step{why="Turnaround is completion minus arrival; waiting is what is left after removing the burst."}
$\text{TAT} = 14 - 5 = 9$; $\text{WT} = 9 - 4 = 5$.
:::

:::answer
RT 4, WT 5, TAT 9. Note WT > RT: the process waited 4 ms before its first run and 1 ms more afterwards, so
"start − arrival" would undercount the waiting. This is why time-sharing systems are judged by response
time while batch problems usually ask for average waiting time.
:::
::::

## Gantt charts

Every numeric scheduling question is solved by drawing the schedule as a timeline, a **Gantt chart**: think
of it as the day's train timetable at a station — a horizontal line of time, divided into consecutive
slots, each labelled with the train (process) occupying it, and the time written at every boundary. Drawing
one correctly is a skill worth practising until it is automatic.

:::definition{#gantt-chart term="Gantt chart" depth="standard"}
A **Gantt chart** of a schedule is a time axis divided into consecutive intervals, each labelled with the
process that runs on the CPU in it (or "idle", or "cs" for a context switch). The time at every boundary is
written under the axis. From the chart you read each process's first start $F$ and completion $C$, and
everything else follows from the definitions above.
:::

:::trick{#gantt-procedure title="How to draw any Gantt chart" depth="standard"}
Keep a clock $t$, starting at the earliest arrival.

1. **Admit** every process with arrival time $\le t$ into the ready queue, in order of arrival (ties in
   the order the question lists them).
2. If the queue is empty, the CPU is **idle** until the next arrival: draw an idle interval and jump $t$
   there.
3. Otherwise let the **policy** choose a process and decide how long it runs: to the end of its burst
   (non-preemptive), until its quantum ends (round robin), or until a better process arrives (SRTF,
   preemptive priority).
4. Draw that interval, advance $t$, put the process back in the queue if it is not finished, and repeat.

Then build a table with columns AT, BT, CT (completion), TAT = CT − AT, WT = TAT − BT, and RT, and take
the averages. Writing the table is what stops arithmetic slips.
:::

GATE questions write AT for arrival time, BT for burst time and CT for completion time; we use the same
names in tables. **Common mistake:** starting a process before it arrives just because the CPU is free —
the animation in the worked example below shows exactly this trap.

## First-come, first-served (FCFS)

FCFS is the single-line shop queue: whoever arrived first is served first, and each customer is served to
the end of their errand. Nobody is overtaken.

:::definition{#fcfs term="First-come, first-served (FCFS)" depth="standard"}
**FCFS** (also called FIFO) gives the CPU to processes in the order they arrived in the ready queue. The
ready queue is a plain FIFO queue: a new process's PCB joins at the tail, and the dispatcher always takes
the head. A process keeps the CPU until its CPU burst ends. FCFS is **non-preemptive**.
:::

It is the simplest possible policy and it is fair in one sense: nobody is overtaken, so nobody starves.
Here it is on the lesson's running example. Four processes arrive: P1 at 0 (burst 5), P2 at 1 (burst 3),
P3 at 2 (burst 8) and P4 at 4 (burst 2). Watch the queue, the chart and the table grow together:

:::viz{#fcfs-gantt-viz spec="os-fcfs-gantt" mode="animate" depth="standard"}
:::

The same schedule, drawn one row per process, shows where each process's time goes and how the three
per-process times are read off.

:::viz{#metrics-viz spec="os-sched-metrics" mode="animate" depth="standard"}
:::

:::table{#fcfs-table title="FCFS on the running example" depth="standard"}
| Process | AT | BT | CT | TAT = CT − AT | WT = TAT − BT | RT |
|:--|--:|--:|--:|--:|--:|--:|
| P1 | 0 | 5 | 5 | 5 | 0 | 0 |
| P2 | 1 | 3 | 8 | 7 | 4 | 4 |
| P3 | 2 | 8 | 16 | 14 | 6 | 6 |
| P4 | 4 | 2 | 18 | 14 | 12 | 12 |
| Average | | | | 10 | 5.5 | 5.5 |
:::

Throughput is 4 processes in 18 time units and utilisation is 100 %: the CPU never idled. But look at P4.
It needs only 2 units of CPU, yet it waits 12, six times its own burst, because it arrived behind P3's long
burst. That is the first sign of FCFS's weakness.

### Worked examples: FCFS

::::example{#ex-fcfs-easy level="easy" title="FCFS with everyone at time 0" depth="quick"}
Processes A, B, C all arrive at time 0, listed in that order, with bursts 4, 9 and 2. Find the average
waiting and turnaround times under FCFS.

:::step{why="All arrive together, so FCFS follows the listed order."}
Gantt chart: A 0–4, B 4–13, C 13–15.
:::

:::step{why="With everyone arriving at 0, a process's waiting time is the sum of the bursts before it."}
$\text{WT}_A = 0$, $\text{WT}_B = 4$, $\text{WT}_C = 4 + 9 = 13$. Average $= 17/3 \approx 5.67$.
:::

:::step{why="TAT = CT − 0."}
$\text{TAT}$ = 4, 13, 15. Average $= 32/3 \approx 10.67$.
:::

:::answer
Average WT ≈ 5.67, average TAT ≈ 10.67. Check: average TAT − average WT $= 15/3 = 5$, the average burst.
:::
::::

::::example{#ex-fcfs-idle level="medium" title="FCFS with an idle gap" depth="standard"}
P1 arrives at 0 (burst 3), P2 at 5 (burst 4), P3 at 6 (burst 2). Draw the FCFS chart and find the average
waiting time and the CPU utilisation up to the last completion.

:::step{why="At time 3 P1 is done and nobody else has arrived, so the CPU idles until P2 arrives at 5."}
Gantt chart: P1 0–3, idle 3–5, P2 5–9, P3 9–11.
:::

:::step{why="WT = CT − AT − BT for each process."}
$\text{WT}_1 = 3 - 0 - 3 = 0$, $\text{WT}_2 = 9 - 5 - 4 = 0$, $\text{WT}_3 = 11 - 6 - 2 = 3$. Average $= 1$.
:::

:::step{why="Busy time is the sum of bursts; the total time runs from 0 to the last completion."}
$U = 9/11 \approx 81.8\%$.
:::

:::answer
Average waiting time 1; utilisation $9/11 \approx 81.8\%$. The idle interval counts in the time but not in
the work. A common slip is to start P2 at 3 because "the CPU is free": a process cannot run before it
arrives.
:::
::::

:::viz{#idle-gap-viz spec="os-idle-gap" mode="animate" depth="standard"}
:::

::::example{#ex-fcfs-tie level="medium" title="Arrival at the very moment the CPU frees" depth="standard"}
P1 arrives at 0 (burst 4); P2 and P3 both arrive at 4 (bursts 3 and 1), and the question lists P2 before
P3. Find each process's waiting time under FCFS.

:::step{why="At time 4 P1 completes and P2 and P3 arrive together; FCFS breaks the tie by the listed order."}
Gantt chart: P1 0–4, P2 4–7, P3 7–8.
:::

:::step{why="WT = CT − AT − BT."}
$\text{WT}_1 = 0$, $\text{WT}_2 = 7 - 4 - 3 = 0$, $\text{WT}_3 = 8 - 4 - 1 = 3$.
:::

:::answer
Waiting times 0, 0 and 3; average 1. A process that arrives exactly when the CPU becomes free starts at
once, with zero wait. When arrivals tie, use the order given in the question (or a lower process number)
unless the question says otherwise.
:::
::::

::::example{#ex-fcfs-periodic level="gate" title="Two kinds of periodic job (GATE 2026 style)" depth="standard"}
Jobs of type X need 4 s of CPU and arrive at $t = 0, 6, 12$. Jobs of type Y need 5 s and arrive at
$t = 1, 7, 13$. The CPU uses FCFS. Find the average waiting time of the six jobs.

:::step{why="Order all six by arrival time: X1 0, Y1 1, X2 6, Y2 7, X3 12, Y3 13."}
Gantt chart: X1 0–4, Y1 4–9, X2 9–13, Y2 13–18, X3 18–22, Y3 22–27. There is no idle time: each job
arrives before the previous one ends.
:::

:::step{why="WT = start − arrival (FCFS is non-preemptive)."}
X1 0, Y1 3, X2 3, Y2 6, X3 6, Y3 9.
:::

:::step{why="Average the six."}
$(0 + 3 + 3 + 6 + 6 + 9)/6 = 27/6 = 4.5$ s.
:::

:::answer
4.5 s. The waiting grows by 3 s every 6 s, because each 6-second period brings 9 s of work: the queue
keeps getting longer. If the period were 8 s instead (arrivals at 0, 8, 16 and 1, 9, 17), each period
would bring 9 s of work into 8 s and the waits would be 0, 3, 1, 4, 2, 5 (average 2.5 s), still
creeping upward. Questions of this kind are long only because there are many jobs; the method is just
the table.
:::
::::

:::viz{#periodic-viz spec="os-periodic-jobs" mode="animate" depth="standard"}
:::

::::example{#ex-fcfs-sum level="gate" title="FCFS waiting time is a sum of prefixes" depth="standard"}
Four jobs arrive at time 0 with bursts 6, 3, 8, 1 (in that order). Find the average waiting time under
FCFS, then under the order that minimises it.

:::step{why="Each job waits for all the jobs before it."}
FCFS waits: 0, 6, 6 + 3 = 9, 9 + 8 = 17. Average $= 32/4 = 8$.
:::

:::step{why="A job's burst is added to the waiting time of every job behind it, so the longest job should go last and the shortest first."}
Order 1, 3, 6, 8: waits 0, 1, 4, 10. Average $= 15/4 = 3.75$.
:::

:::answer
FCFS gives 8; shortest first gives 3.75. With $n$ jobs all present at time 0, the $k$-th job's burst is
counted in the waiting time of the $n - k$ jobs after it, so putting short jobs first is best. This is the
idea of SJF, proved in Lesson 2.
:::
::::

::::example{#ex-avg-identity level="medium" title="A check that catches arithmetic slips" depth="standard"}
For the running example (P1–P4 above), verify that average TAT − average WT equals the average burst.

:::step{why="From the table: average TAT = 10, average WT = 5.5."}
$10 - 5.5 = 4.5$.
:::

:::step{why="The average burst is (5 + 3 + 8 + 2)/4 = 18/4 = 4.5 — the same."}
Because TAT = WT + burst holds for every process, it also holds for the averages. If your two averages
differ by anything else, a cell in the table is wrong.
:::

:::answer
4.5 = 4.5. Use this identity as a built-in calculator check on every Gantt-chart table you draw in an
exam.
:::
::::

## The convoy effect

:::viz{#convoy-viz spec="os-convoy" mode="animate" depth="standard"}
:::

:::definition{#convoy-effect term="Convoy effect" depth="standard"}
The **convoy effect** is what happens under FCFS when one long CPU burst gets the CPU ahead of many short
ones: the short processes pile up behind it, like cars behind a slow truck on a single-lane road. Average
waiting time becomes large, and if the short processes are I/O-bound, the I/O devices also sit idle while
they wait, so **both** CPU and device utilisation suffer.
:::

**Why it matters in GATE:** "convoy effect" is the expected one-line answer whenever a question asks what
goes wrong with FCFS when a long job arrives first. The common mistake is to say only "waiting time
increases" and miss the second half — the I/O devices idling too.

The second half of the definition is the more damaging. Picture one CPU-bound process and several
I/O-bound ones. The CPU-bound process holds the CPU for its long burst; the I/O-bound ones finish their I/O
quickly and queue up behind it, so the devices go idle. Then the CPU-bound process does a little I/O; the
I/O-bound ones each run their short bursts very quickly and go back to I/O, and now the CPU is idle. The
system alternates between "CPU busy, devices idle" and "devices busy, CPU idle", which is the opposite of
the overlap multiprogramming is meant to give. Any preemptive policy that interrupts the long burst
removes the convoy.

:::theorem{#fcfs-order name="Short-first minimises FCFS waiting when all arrive together" depth="standard"}
If $n$ jobs are all in the queue at time 0 with bursts $b_1, \dots, b_n$ and they run in the order
$\pi(1), \dots, \pi(n)$, the total waiting time is

$$\sum_{k=1}^{n} (n - k)\, b_{\pi(k)},$$

which is smallest when the bursts are in non-decreasing order.
:::

:::proof{#fcfs-order-proof of="fcfs-order" depth="standard"}
The job in position $k$ waits for the jobs in positions $1, \dots, k-1$, so its burst $b_{\pi(k)}$ is part
of the waiting time of the $n - k$ jobs after it. Adding over $k$ gives the formula. Now suppose two
neighbours are out of order: position $k$ holds a longer burst $L$ and position $k+1$ a shorter one $S$.
Swapping them changes the total by $(n-k)S + (n-k-1)L - (n-k)L - (n-k-1)S = S - L < 0$, so the swap
strictly helps. Repeating such swaps reaches the sorted order, so the sorted order is optimal.
:::

:::note{#recap-fcfs title="Recap" depth="quick"}
FCFS runs processes in arrival order, each to the end of its burst; it is non-preemptive, simple and
starvation-free. Its average waiting time depends heavily on the order: one long burst in front of short
ones (the convoy effect) makes it large and also idles the devices.
:::

## Overlapping CPU and I/O

When processes do I/O, a schedule has to track two things at once: who is on the CPU, and who is busy
with a device. Picture two cooks in one kitchen: while one waits for the oven, the other chops. GATE
questions say whether I/O can proceed **in parallel** (each process has its own device, or the device
serves all at once) or not; unless stated otherwise, assume I/O operations proceed in parallel with the
CPU and with each other.

:::viz{#io-overlap-viz spec="os-io-overlap" mode="animate" depth="standard"}
:::

The CPU-busy fraction rises from one third to almost nine tenths because B's computing fills A's I/O gaps
and A's computing fills B's. This is exactly what the CPU–I/O burst cycle promised.

::::example{#ex-io-alone level="easy" title="A single process with I/O" depth="quick"}
Process P has bursts CPU 3, I/O 4, CPU 2 (ms) and is alone in the system. Find its turnaround and waiting
times and the CPU utilisation.

:::step{why="Alone, P never waits for the CPU: it runs, does I/O, runs again."}
CPU 0–3, I/O 3–7, CPU 7–9. Completion at 9.
:::

:::step{why="TAT = WT + CPU + I/O; WT is time in the ready queue, which is zero."}
$\text{TAT} = 9$, $\text{WT} = 9 - 5 - 4 = 0$.
:::

:::answer
TAT 9 ms, WT 0, utilisation $5/9 \approx 55.6\%$. The 4 ms of I/O is part of the turnaround time but not
of the waiting time.
:::
::::

::::example{#ex-io-pair level="gate" title="Two processes, long I/O: which policy wastes the CPU?" depth="standard"}
Two processes start together. Each repeats: CPU 20 ms, then I/O 80 ms. I/O proceeds in parallel and
context switches are free. Compare the long-run CPU utilisation of FCFS and of round robin with a 10 ms
quantum.

:::step{why="FCFS: P1 runs 0–20, P2 20–40. P1's I/O ends at 100, P2's at 120, so the pattern repeats every 100 ms."}
Each 100 ms period has 40 ms of CPU work: $U = 40/100 = 40\%$.
:::

:::step{why="Round robin slices each 20 ms burst into two halves: P1 0–10, P2 10–20, P1 20–30, P2 30–40."}
Now P1 finishes its burst at 30, not 20, so its I/O ends at 110, and P2's at 120. The next round starts at
110 and the pattern repeats every 110 ms.
:::

:::step{why="Same 40 ms of work in a longer period."}
$U = 40/110 \approx 36.4\%$. With a 5 ms quantum P1's burst ends even later (at 35) and the period
becomes 115 ms: $U = 40/115 \approx 34.8\%$.
:::

:::answer
FCFS 40 %, round robin (10 ms) about 36.4 %, round robin (5 ms) about 34.8 %. Even with free context
switches, slicing the bursts delays the moment each process **starts** its I/O, so the cycle stretches and
utilisation drops. This is the reasoning behind GATE 2003.
:::
::::

## The cost of switching

So far switching was free. In reality each context switch takes time: think of a toll booth on a highway —
every car that changes lanes pays a few seconds. The dispatcher saves and loads registers, the kernel
updates its data structures, and the caches and the TLB lose the old process's entries, which slows the
new process for a while afterwards. GATE models the direct part as a fixed time $s$ per switch.

:::viz{#cs-overhead-viz spec="os-cs-overhead" mode="animate" depth="standard"}
:::

:::definition{#useful-utilisation term="Useful utilisation with switching cost" depth="standard"}
If the CPU does $W$ units of useful work, idles for $I$ and spends $k$ switches of $s$ each, the
**useful CPU utilisation** is

$$U = \frac{W}{W + I + k s}.$$

Whether the first dispatch is charged a switch is a convention; questions state it ("the context switch
at time 0 is ignored" or "there is a context switch at the start"). When there is a switch, it is time the
incoming process is not running, so it counts in that process's waiting time: $\text{WT} = \text{TAT} - B$
still holds.
:::

:::trick{#trick-util title="Shortcut: utilisation from three numbers" depth="standard"}
$U = W/(W + I + ks)$ — you only need the useful work $W$, the idle time $I$ and the number of switches
$k$. **Worked use:** in the 1 ms-switch example below, $W = 18$, $I = 0$, $k = 3$, $s = 1$, so
$U = 18/21 \approx 85.7\%$ without drawing anything.
:::

::::example{#ex-cs-fcfs level="medium" title="Switching cost on the running example" depth="standard"}
Run the four processes of the running example under FCFS with a 1 ms context switch whenever the CPU
changes process, not counting the first dispatch. Find the useful utilisation and the average waiting and
turnaround times.

:::step{why="Every change of process costs 1 ms: three switches."}
P1 0–5, cs 5–6, P2 6–9, cs 9–10, P3 10–18, cs 18–19, P4 19–21.
:::

:::step{why="Useful work is the 18 ms of bursts."}
$U = 18/21 \approx 85.7\%$.
:::

:::step{why="CT = 5, 9, 18, 21; TAT = CT − AT; WT = TAT − BT."}
TAT = 5, 8, 16, 17 (average 11.5); WT = 0, 5, 8, 15 (average 7).
:::

:::answer
Useful utilisation ≈ 85.7 %, average TAT 11.5 ms, average WT 7 ms (up from 10 and 5.5 without switching
cost). If the first dispatch also costs 1 ms, everything shifts by one more unit: the chart ends at 22,
$U = 18/22 \approx 81.8\%$ and the average WT becomes 8.
:::
::::

::::example{#ex-cs-many level="gate" title="How small can a quantum be?" depth="standard"}
A scheduler switches after every $q$ ms of work, and each switch costs 0.5 ms. Find the useful
utilisation for $q = 2$, $q = 10$ and $q = 50$ ms, assuming the CPU is never idle.

:::step{why="Each cycle is q ms of work followed by one 0.5 ms switch."}
$U = q/(q + 0.5)$.
:::

:::step{why="Substitute."}
$q = 2$: $2/2.5 = 80\%$. $q = 10$: $10/10.5 \approx 95.2\%$. $q = 50$: $50/50.5 \approx 99.0\%$.
:::

:::answer
80 %, about 95.2 % and about 99.0 %. A small time slice gives quick response but wastes a large share of
the CPU on switching; Lesson 3 chooses $q$ to balance the two.
:::
::::

::::example{#ex-decision-points level="easy" title="Which events can trigger a decision?" depth="quick"}
For each event, say whether a non-preemptive scheduler runs, and whether a preemptive one may run: (a) the
running process calls `read()` on a file; (b) a timer interrupt; (c) a disk read for a blocked process
completes; (d) the running process calls `exit()`.

:::step{why="Blocking and exiting leave the CPU empty: both kinds of scheduler must choose."}
(a) and (d): both schedulers run.
:::

:::step{why="An interrupt or a newly ready process does not free the CPU; only a preemptive scheduler may act."}
(b) and (c): only a preemptive scheduler may run (and may choose to keep the current process).
:::

:::answer
Non-preemptive: (a) and (d). Preemptive: all four. Event (c) is how a high-priority I/O-bound process
quickly gets the CPU back in a preemptive system.
:::
::::

::::example{#ex-order-effect level="medium" title="The same jobs, a different arrival order" depth="standard"}
Under FCFS, jobs L (12 ms), S1, S2 and S3 (2 ms each) all arrive at 0. Compare the average waiting time
when they are queued as L, S1, S2, S3 and as S1, S2, S3, L.

:::step{why="L first: each short job waits for L and the short jobs ahead of it."}
Waits 0, 12, 14, 16: average $42/4 = 10.5$ ms.
:::

:::step{why="Short jobs first: L waits only for the three short jobs."}
Waits 0, 2, 4, 6: average $12/4 = 3$ ms.
:::

:::answer
10.5 ms against 3 ms: same work, same finishing time (18 ms), and three and a half times less waiting.
FCFS has no control over this: the order is whatever order the processes happened to arrive in.
:::
::::

## FCFS in one table

:::table{#fcfs-summary title="FCFS at a glance" depth="standard"}
| Property | FCFS |
|:--|:--|
| Preemptive? | No |
| Needs burst times? | No |
| Starvation? | No: every process eventually reaches the head of the queue |
| Overhead | Lowest: one switch per burst, O(1) queue operations |
| Average waiting time | Often large; depends on the arrival order (convoy effect) |
| Response time | Poor for short or interactive processes behind long ones |
| Suits | Batch systems with similar job lengths; as the tie-breaker inside other policies |
:::

FCFS is rarely used alone in general-purpose systems, but it is everywhere as a building block: round robin
is FCFS with a time limit, priority schedulers use FCFS among equal priorities, and the lowest queue of a
multilevel feedback queue is often FCFS.

## GATE questions on this lesson

Each question below has its own animated walkthrough; watch the scene, then read the question. If you get
one wrong, the line under it names the section and scene to revise.

This NAT asks for the average waiting time of ten processes under FCFS with staggered arrivals — it tests
the Gantt-chart-plus-table method of the FCFS section. Revise *First-come, first-served* and the scene
below if you miss it.

:::viz{#pyq-2026-viz spec="os-fcfs-pyq-2026" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-1-cs-54" tests="fcfs,ex-fcfs-periodic,waiting-time,pyq-2026-viz" depth="standard"}
:::

This MSQ asks which statements about the criteria and preemption are correct — it tests the definitions in
*Measuring a schedule* and *When decisions happen*. Revise those sections and the scene below.

:::viz{#pyq-2021-viz spec="os-criteria-pyq-2021" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2021-2-cs-14" tests="turnaround,tat-identity,preemptive,trap-preemptive-hardware,pyq-2021-viz" depth="standard"}
:::

This MCQ asks which policy gives the least CPU utilisation when two processes alternate 10 ms CPU bursts
with 90 ms I/O bursts — it tests *Overlapping CPU and I/O*. Revise that section and the scene below.

:::viz{#pyq-2003-viz spec="os-util-pyq-2003" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2003-cs-77" tests="ex-io-pair,cpu-utilisation,cpu-io-burst,pyq-2003-viz" depth="standard"}
:::

This one-mark MCQ asks which policy suits a time-shared operating system — it tests *What each kind of
system cares about*. Revise that table and the scene below.

:::viz{#pyq-1995-viz spec="os-policy-pyq-1995" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1995-a-15" tests="goals-by-system,preemptive,pyq-1995-viz" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-02-01-q01" depth="standard"}
:::

:::practice{id="nx-os-02-01-q02" depth="standard"}
:::

:::practice{id="nx-os-02-01-q03" depth="standard"}
:::

:::practice{id="nx-os-02-01-q04" depth="standard"}
:::

:::practice{id="nx-os-02-01-q05" depth="standard"}
:::

:::practice{id="nx-os-02-01-q06" depth="standard"}
:::

:::practice{id="nx-os-02-01-q07" depth="standard"}
:::

:::practice{id="nx-os-02-01-q08" depth="standard"}
:::

:::practice{id="nx-os-02-01-q09" depth="standard"}
:::

:::practice{id="nx-os-02-01-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- Processes alternate **CPU bursts** and **I/O bursts**; multiprogramming fills one process's I/O time
  with another's computing. Most bursts are short; I/O-bound processes have many short bursts.
- The **scheduler** picks the next process from the ready queue (the policy); the **dispatcher** performs
  the context switch, switches to user mode and jumps (the mechanism). Its cost is the **dispatch
  latency**.
- Decisions are forced when the running process **blocks** or **exits**. A **preemptive** scheduler also
  decides on **interrupts** and when a process **becomes ready**; this needs a **timer** and brings race
  conditions.
- Criteria: **utilisation** and **throughput** (high), **turnaround**, **waiting** and **response** time
  (low). **TAT = WT + burst + I/O**; with no I/O, **WT = CT − AT − BT**.
- Solve every numeric question with a **Gantt chart** and an AT/BT/CT/TAT/WT table; check it with
  average TAT − average WT = average burst.
- **FCFS** runs processes in arrival order to the end of each burst: simple, non-preemptive,
  starvation-free, but suffers the **convoy effect**. With all jobs present at once, running the shortest
  first minimises the average waiting time.
- **Context switches** cost time: useful utilisation $= W/(W + I + ks)$. Slicing bursts (round robin)
  delays I/O and can lower utilisation even when switches are free.
:::
