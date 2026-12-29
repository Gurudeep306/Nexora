---
id: multiprocessor-scheduling
subject: os
chapter: cpu-scheduling
title: "Multiprocessor and multicore scheduling"
order: 5
prerequisites: [scheduling-basics]
pyq_topics: [os/scheduling]
est_minutes: 75
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every multi-CPU schedule, migration, gang matrix, vruntime trace, utilisation and makespan is computed by content/gate-notes/_checks/os/mplib.py and re-checked in content/gate-notes/_checks/os/ch2_l05_multiprocessor.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 5 (5.5 multi-processor scheduling: approaches, multicore and hardware threads, load balancing, processor affinity and NUMA, heterogeneous multiprocessing; 5.7.1 Linux scheduling and CFS)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 8.1.4 (multiprocessor scheduling: time sharing, space sharing, gang scheduling, affinity) and Section 2.4.3 (guaranteed, lottery and fair-share scheduling); Section 10.3.4 (scheduling in Linux)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 10.1 (multiprocessor and multicore scheduling: granularity, load sharing, gang scheduling, dedicated processor assignment) and Chapter 9 (fair-share scheduling)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 9 (proportional share, Linux CFS) and Chapter 10 (multiprocessor scheduling: cache affinity, single-queue and multi-queue scheduling, migration, work stealing)."
  - "Graham, Bounds for certain multiprocessing anomalies, Bell System Tech. J. 45 (1966); Bounds on multiprocessing timing anomalies, SIAM J. Appl. Math. 17 (1969): 2 − 1/m bound for list scheduling and the 4/3 − 1/(3m) bound for LPT."
  - "Ousterhout, Scheduling techniques for concurrent systems, ICDCS 1982 (coscheduling, the slot matrix)."
  - "PYQs: src/gate/questions.json (cse-2007-cs-16) with the verified solution in src/gate/solutions/cse-2007.json; key re-derived in ch2_l05_multiprocessor.py."
updated: "2026-12-29"
---

Your phone probably has eight cores. So it can really run eight things at the same instant. With one CPU, the scheduler asked one question: **who** is next? Now there is a second one: **where**?

It sounds harmless, but it changes a lot. Each core has its own small, fast memory, the cache. A process that moves to another core leaves everything it had close at hand behind, like a student who changes desks in the middle of an exam.

:::why{#why-multiprocessor}
- **The problem:** eight cores and many ready processes. Every core should be busy, and no process should be slowed down.
- **The obvious way:** one common line. Any free core takes the next process, as in a bank.
- **Where it hurts:** all cores fight over the one line, and a process lands on a different core each time, where nothing of its data is in the cache.
- **The idea:** give each core its own line and let processes stay. Move one only when a core has nothing to do and another has too much.
:::

:::viz{#story-cores-viz spec="os-story-cores" mode="animate"}
:::

:::terms{#terms-multiprocessor}
- **Core:** a complete CPU on the chip. A chip has several.
- **Cache:** a small, fast memory next to a core, with copies of data used recently. It is "warm" when it holds what you need, and "cold" when it does not.
- **Migration:** moving a process from one core to another.
- **Load:** how much work is waiting at a core.
- **Lock:** a rule that only one core at a time may change something shared.
- **To spin:** to wait by checking again and again, without giving up the CPU.
:::

:::world{#world-multiprocessor}
- **Phones:** many have a few fast cores and several slow, thrifty ones. The scheduler also chooses which kind suits a job.
- **`taskset` on Linux:** ties a program to the cores you name.
- **Task Manager and `htop`:** they show one graph or bar for each logical CPU, and you can watch the load being spread.
- **Cloud servers:** containers get their share of the CPU through weights, as in the fair scheduler below.
:::

This lesson is part of the complete course and goes **beyond the GATE syllabus**. GATE asked about it once (2007, a matching question). But every operating system you will use works this way. The path:

1. One shared line, or one line per core?
2. Why a process should stay (**affinity**), and when it should move (**load balancing**).
3. What the hardware adds: hardware threads and memory that is near or far.
4. Threads that need each other (**gang scheduling**).
5. Fairness: between users, and by a virtual clock, as in Linux.
6. A clean piece of theory: how good is "give the next job to the first free CPU"?

## Where this fits

- **You can already:** use ready queues, the dispatcher and Gantt charts, and you know FCFS, short jobs first and time slices.
- **What is still missing:** what changes when there is more than one CPU.
- **What comes next:** real-time scheduling, with rate-monotonic scheduling, which the past question below also mentions.
- **Related:** spin locks (Chapter 3), the TLB and memory (Chapters 5 and 6), and caches in [Computer Organisation](/courses/coa).

## From one CPU to many

:::intuition{#mp-intuition title="Many counters, one line or many lines?" depth="standard"}
Think of a place with several counters.

- **One line for all,** as in a bank: nobody waits while a counter is free, and nobody is stuck behind a slow customer.
- **One line per counter,** as in a supermarket: simpler, and the cashiers do not get in each other's way. But you can be stuck while the next cashier has nobody.

Now add one detail: each cashier **keeps notes** on their customers and serves them faster when they return. Suddenly the single line, which sends you to any counter, looks worse.

Three wishes pull in different directions: no idle CPU, no fighting over one queue, and every process near the cache that knows it.
:::

First, two ways to organise the operating system itself on several CPUs.

:::definition{#amp-smp term="Asymmetric and symmetric multiprocessing" depth="standard"}
- **Asymmetric multiprocessing (AMP):** one CPU, the **master**, runs the kernel. It makes all scheduling decisions, handles I/O and system calls, and hands user work to the other CPUs.
- **Symmetric multiprocessing (SMP):** every CPU runs the kernel and **schedules itself**. When a CPU needs work, it runs the scheduler code and picks a process.

Linux, Windows, macOS, Android and iOS are all SMP.
:::

AMP is simple: only one CPU ever touches the kernel's data, so there are no races inside the kernel. Its
weakness is that the master becomes a bottleneck as CPUs are added, since every decision for every CPU goes
through it.

:::trap{#trap-asymmetric title="Two meanings of asymmetric" depth="quick"}
Do not confuse this with **heterogeneous multiprocessing** (Silberschatz, Section 5.5.5): chips whose cores are not all alike, such as phone chips with a few fast "big" cores and several thrifty "little" ones. Some writers call these asymmetric too.

- That is a statement about the **hardware**.
- AMP is a statement about the **software**: who runs the kernel.

A phone with big and little cores normally runs an SMP operating system.
:::

::::example{#ex-amp-master level="easy" title="When does the master become the bottleneck?" depth="standard"}
In an AMP system the master spends 0.2 ms of kernel work per scheduling decision. Each worker CPU needs a
decision every 2 ms on average. What fraction of the master's time goes to scheduling with 7 workers, and
with 15?

:::step{why="Each worker asks for 0.2 ms of master time every 2 ms, so the master's load adds up over the workers."}
7 workers: $7 \times 0.2 / 2 = 0.7$, that is 70 % of the master's time.
:::

:::step{why="Same formula with 15 workers."}
$15 \times 0.2 / 2 = 1.5$, that is 150 %.
:::

:::answer
70 % with 7 workers; with 15 the demand is 150 % of one CPU, which is impossible: decisions queue up and
workers sit idle waiting for the master. The work per decision is the same; only the number of CPUs grew.
This is why AMP does not scale and why SMP replaced it.
:::
::::

:::viz{#amp-viz spec="os-mp-amp" mode="animate" depth="standard"}
:::

**Why it matters in GATE and interviews:** questions that say "one CPU runs the OS" are testing AMP; the
usual mistake is to assume more CPUs always help — here the master's load grows linearly with the workers
and crosses 100 %, which is exactly what the animation shows.

:::note{#recap-amp title="Recap" depth="quick"}
AMP: one master CPU runs the kernel and schedules for everyone; simple, but a bottleneck. SMP: every CPU
runs the kernel and schedules itself; this is what modern systems do. "Heterogeneous" or "big.LITTLE"
describes unequal hardware, which is a different matter.
:::

## Where the ready processes live: one queue or many

An SMP scheduler still keeps ready processes in a ready queue. The question is how many queues there are.

:::definition{#shared-queue term="Single shared ready queue" depth="standard"}
With a **single shared ready queue** (single-queue multiprocessor scheduling in OSTEP), all ready processes wait in one queue.

- Whenever a CPU becomes free, it runs the scheduler and takes a process under the usual policy.
- Several CPUs may reach for the queue at the same moment, so it must be protected by a **lock**.
:::

The animation runs five processes on two CPUs sharing one FCFS queue. Watch how no CPU is ever idle while
a process waits.

:::viz{#global-queue-viz spec="os-mp-global-queue" mode="animate" depth="standard"}
:::

To draw a Gantt chart for several CPUs, keep one row per CPU and add one tie rule: **when several CPUs are free at the same moment, the lowest-numbered one chooses first**.

A process is waiting whenever it is in the ready queue. $\text{WT} = \text{CT} - \text{AT} - \text{BT}$ still holds for each process, whatever CPU it ran on.

::::example{#ex-global-fcfs level="easy" title="FCFS with one shared queue on two CPUs" depth="standard"}
Processes P1 to P5 arrive at 0, 1, 2, 3, 5 with bursts 6, 4, 3, 5, 2. Two CPUs share one FCFS queue. Draw
the schedule and find the average waiting and turnaround times.

:::step{why="At 0 only P1 has arrived; CPU 0 takes it. CPU 1 has nothing until P2 arrives at 1."}
CPU 0: P1 0–6. CPU 1: idle 0–1, P2 1–5.
:::

:::step{why="P3 (arrived 2) and P4 (arrived 3) wait in the shared queue. CPU 1 frees first, at 5, and takes the front, P3. P5 joins the queue at 5."}
CPU 1: P3 5–8. At 6 CPU 0 takes P4: 6–11. At 8 CPU 1 takes P5: 8–10.
:::

:::step{why="Waiting = start − arrival for a non-preemptive policy."}
Waits: P1 0, P2 0, P3 $5-2 = 3$, P4 $6-3 = 3$, P5 $8-5 = 3$. Average $= 9/5 = 1.8$.
:::

:::step{why="Turnaround = completion − arrival."}
TAT: 6, 4, 6, 8, 5. Average $= 29/5 = 5.8$.
:::

:::answer
Average waiting time 1.8, average turnaround 5.8, all done at 11. A single queue is **work-conserving**:
no CPU is idle while any process is ready. (CPU 1's idle time from 0 to 1 is not a loss: nothing was
ready.)
:::
::::

::::example{#ex-global-sjf level="medium" title="SJF with one shared queue" depth="standard"}
Same five processes, same two CPUs, but the shared queue is served shortest-job-first (non-preemptive).
Find the average waiting time and the time the last process ends.

:::step{why="Until time 5 nothing changes: at each free moment only one process is waiting or the choice is forced."}
CPU 0: P1 0–6. CPU 1: P2 1–5.
:::

:::step{why="At 5 CPU 1 is free and the queue holds P3 (3), P4 (5) and P5 (2, arriving at this very moment). SJF picks P5."}
CPU 1: P5 5–7.
:::

:::step{why="At 6 CPU 0 is free; the queue holds P3 (3) and P4 (5): P3 is shorter. At 7 CPU 1 takes P4."}
CPU 0: P3 6–9. CPU 1: P4 7–12.
:::

:::step{why="Waits = start − arrival."}
P1 0, P2 0, P3 $6-2 = 4$, P4 $7-3 = 4$, P5 0. Average $= 8/5 = 1.6$.
:::

:::answer
Average waiting is 1.6 (better than 1.8 for FCFS), but the last process ends at 12 instead of 11.

On one CPU the finishing time does not depend on the order. On several it does, because the order decides how well the work is spread. Low average waiting and finishing everything early are now **different** goals. We return to this at the end of the lesson.
:::
::::

:::viz{#global-sjf-viz spec="os-mp-global-sjf" mode="animate" depth="standard"}
:::

**Why it matters:** on several CPUs the *order* changes the finishing time, not just the average — the
mistake is to carry over the single-CPU intuition that the finishing time does not depend on the order.

**Why it matters in GATE and interviews:** "work-conserving" is the property examiners name for a single
shared queue — no CPU idles while work waits. The common mistake is to call the queue "free" and forget the
lock: every access serialises all CPUs.

The shared queue has three problems, and they grow with the number of CPUs.

1. **Lock contention.** Every scheduling decision on every CPU takes the same lock. With many CPUs they
   spend more and more time waiting for each other at the lock instead of running processes.
2. **Cache-line bouncing.** Even without waiting, the queue's memory has to move between the CPUs' caches
   each time a different CPU touches it.
3. **No affinity.** A process that blocks and wakes up again goes back into the common queue and is taken
   by whichever CPU is free first, usually not the one whose cache still holds its data.

::::example{#ex-lock level="medium" title="How busy is one run-queue lock?" depth="standard"}
Each scheduling decision holds the shared queue's lock for 2 µs. Each CPU makes a decision every 100 µs on
average (timer ticks, wake-ups, blocking). What fraction of the time is the lock held with 8, 32 and 64
CPUs?

:::step{why="Each CPU holds the lock 2 µs out of every 100 µs; the CPUs add up because only one can hold it at a time."}
Fraction held $= m \times 2/100$.
:::

:::step{why="Substitute the three values of m."}
$m = 8$: 16 %. $m = 32$: 64 %. $m = 64$: 128 %.
:::

:::answer
16 %, 64 % and 128 %. Long before 100 %, CPUs start finding the lock taken and waiting for it, so
scheduling slows everything down; at 64 CPUs the lock cannot keep up at all. A shared queue is fine for a
handful of CPUs and hopeless for a large server.
:::
::::

:::viz{#lock-viz spec="os-mp-lock" mode="animate" depth="standard"}
:::

:::definition{#per-cpu-queues term="Per-CPU ready queues" depth="standard"}
With **per-CPU ready queues** (multi-queue multiprocessor scheduling in OSTEP), each CPU has its own ready queue and schedules only from it.

- A new process is placed into one CPU's queue.
- A process that wakes up normally goes back to the CPU it ran on before.
- A CPU normally takes only its own lock, so CPUs do not get in each other's way, and caches stay warm.

Linux, Windows and the BSDs all use per-CPU queues.
:::

Per-CPU queues fix all three problems of the shared queue, but create a new one: **load imbalance**. One
CPU can have a long queue while another is idle, and nothing in the basic design moves work between them.
The fix (load balancing) comes after we see why staying put is worth something in the first place.

:::table{#queue-compare title="Shared queue versus per-CPU queues" depth="standard"}
| Property | One shared queue | One queue per CPU |
|:--|:--|:--|
| Idle CPU while work waits? | Never (work-conserving) | Possible, unless load is balanced |
| Locking | One lock taken by every CPU: contention grows with $m$ | Each CPU takes its own lock: scales |
| Cache affinity | Poor: a process lands on any CPU | Good: a process returns to the same CPU |
| Fairness of priorities across the machine | Exact: one global order | Approximate: each queue has its own order |
| Needs load balancing? | No | Yes (push and pull migration) |
| Used by | Small or early SMP systems; Linux before 2.6 | Linux, Windows, FreeBSD today |
:::

:::note{#recap-queues title="Recap" depth="quick"}
One shared queue never leaves a CPU idle while work waits, but its single lock and its disregard for
caches limit it to a few CPUs. Per-CPU queues scale and keep processes near their caches, but they can
become unbalanced, so they need load balancing.
:::

## Processor affinity: why a process should stay put

:::intuition{#affinity-intuition title="A warm cache is worth waiting for, up to a point" depth="standard"}
While a process runs on a CPU, that CPU's caches fill with its instructions and data.

- **It stops and runs again on the same CPU:** much of it is still there. It starts at full speed.
- **It runs on a different CPU:** nothing is there. Every first access must go to main memory, and the process crawls until the cache is filled again.

It is the student changing desks: the exam is the same, but all the papers must be carried across.
:::

:::definition{#affinity term="Processor affinity (soft and hard)" depth="standard"}
**Processor affinity** is a process's preference for the CPU it is running on, because that CPU's caches hold its data.

- **Soft affinity:** the OS tries to keep the process there, but may move it, for example to balance the load.
- **Hard affinity:** the process or the administrator names a set of CPUs, and the scheduler never runs it elsewhere. On Linux this is `sched_setaffinity()` or the `taskset` command.
:::

Per-CPU queues give soft affinity almost for free: a process that wakes up goes back to its own CPU's
queue. But sometimes its own CPU is busy and another is idle. Should it wait or move? The animation puts
numbers on the choice.

:::viz{#affinity-viz spec="os-mp-affinity" mode="animate" depth="standard"}
:::

::::example{#ex-affinity level="medium" title="Wait for the warm CPU or move to the idle one?" depth="standard"}
Process A needs 10 ms of CPU and last ran on CPU 0, whose cache still holds its data. A becomes ready at
time 0, but B (3 ms) has just started on CPU 0. CPU 1 is idle. If A moves to CPU 1, refilling the cache adds
4 ms to its running time. When does A finish in each case? What if refilling costs only 2 ms?

:::step{why="Staying: A waits for B, then runs with a warm cache."}
A runs 3–13 on CPU 0: finishes at 13.
:::

:::step{why="Moving: A starts at once on CPU 1 but runs 4 ms longer."}
A runs 0–14 on CPU 1 (4 ms of refilling, 10 ms of work): finishes at 14.
:::

:::step{why="With a 2 ms refill the move costs less than the wait."}
A runs 0–12 on CPU 1: finishes at 12.
:::

:::answer
Stay: 13. Move with a 4 ms refill: 14 (worse). Move with a 2 ms refill: 12 (better). The rule: move a
process away from its warm CPU only if it would wait there **longer than the refill costs**. Real
schedulers cannot know either number exactly; Linux, for example, treats a task that ran very recently as
"cache-hot" and is reluctant to move it.
:::
::::

**Why it matters in GATE and interviews:** the cost of a context switch on a multiprocessor is mostly the
**cold cache**, not the switch itself. The common mistake is to charge a fixed switch cost, as on one CPU.

:::trap{#trap-affinity-free title="Migration is not free just because switching is" depth="standard"}
With one CPU, a context switch had a fixed cost, and that was all. With several, the main cost of moving a process is **indirect**: the cold cache and TLB on the new CPU. It is paid as slower running for some time afterwards.

This is what "migration has a cost" means. The move itself only links a PCB into another queue.
:::

:::note{#recap-affinity title="Recap" depth="quick"}
A process runs faster on the CPU whose cache already holds its data. Soft affinity: the OS prefers to keep
it there. Hard affinity: it is pinned to chosen CPUs. Move a process only when the wait would cost more
than refilling a cold cache.
:::

## Load balancing: push and pull migration

:::definition{#load-balancing term="Load balancing" depth="standard"}
**Load balancing** keeps the work evenly spread over the CPUs of a system with per-CPU queues. It is done
by **migrating** processes from one CPU's queue to another's. A system with a single shared queue needs no
load balancing: the queue balances itself.
:::

:::definition{#push-pull term="Push migration and pull migration" depth="standard"}
- **Push migration:** a balancer runs from time to time, compares the loads, and **pushes** processes from busy CPUs to less busy ones.
- **Pull migration** (or **work stealing**): a CPU that has run out of work **pulls** a waiting process from a busy CPU's queue.

You do not have to choose. Linux and FreeBSD use both: they pull when a CPU is about to go idle, and push now and then to correct slow drift.
:::

Our simulator uses these rules, stated so that you can check the examples:

- A CPU whose own queue is empty pulls the job at the **back** of the queue with the most waiting work. That job would wait longest, and its data is least likely to be in its home cache.
- The push balancer runs every few time units. While two queues differ by two or more jobs, it moves the back job of the longest queue to the shortest.

:::viz{#pull-viz spec="os-mp-pull-migration" mode="animate" depth="standard"}
:::

::::example{#ex-pull level="medium" title="Pull migration repairs an uneven start" depth="standard"}
Three CPUs with per-CPU FCFS queues. At time 0, CPU 0's queue holds A 5, B 4, C 3, D 2 (in that order),
CPU 1's holds E 3, CPU 2's holds F 2. Find when the last job ends without balancing and with pull
migration (ignore cache costs), and the average waiting time in each case.

:::step{why="Without balancing CPU 0 runs its four jobs one after another, while CPUs 1 and 2 finish early."}
CPU 0: A 0–5, B 5–9, C 9–12, D 12–14. CPU 1: E 0–3. CPU 2: F 0–2. Last job ends at 14. Waits: A 0, B 5,
C 9, D 12, E 0, F 0: average $26/6 \approx 4.33$.
:::

:::step{why="With pulling, CPU 2 runs out at 2 and steals the back of CPU 0's queue, D."}
CPU 2: D 2–4.
:::

:::step{why="CPU 1 runs out at 3: CPU 0's queue holds B and C; it steals C. CPU 2 runs out again at 4 and steals B."}
CPU 1: C 3–6. CPU 2: B 4–8. CPU 0 runs only A, 0–5.
:::

:::step{why="Waits = start − arrival (all arrived at 0)."}
A 0, B 4, C 3, D 2, E 0, F 0: average $9/6 = 1.5$.
:::

:::answer
No balancing: done at 14, average wait about 4.33. Pull migration: done at 8, average wait 1.5. No
schedule can end before $19/3 \approx 6.33$ (the total work shared by three CPUs), so pulling came close
to the best possible.
:::
::::

::::example{#ex-pull-cold level="gate" title="Stealing with a cold cache" depth="standard"}
Repeat the pull run, but now every migrated job runs 1 time unit longer on its new CPU (its cache there is
cold). When does the last job end, and what is the average waiting time?

:::step{why="CPU 2 still steals D at 2, but D now occupies it from 2 to 5 (1 unit of refill, 2 of work)."}
CPU 2: cold 2–3, D 3–5.
:::

:::step{why="CPU 1 steals C at 3: refill 3–4, C 4–7."}
CPU 1: cold 3–4, C 4–7.
:::

:::step{why="At 5 both CPU 0 (A done) and CPU 2 (D done) are free. CPU 0 chooses first and takes B from its own queue, with a warm cache."}
CPU 0: A 0–5, B 5–9. CPU 2 has nothing left to steal.
:::

:::step{why="Waiting counts time in a queue only; the refill is extra running time, not waiting."}
Waits: A 0, B 5, C 3, D 2, E 0, F 0: average $10/6 \approx 1.67$.
:::

:::answer
Done at 9 (one unit later than with free migration) and average waiting about 1.67. Migration costs moved
the balance: B now stays home because by the time a thief is free, its own CPU is free too. Still far
better than 14 without balancing.
:::
::::

:::viz{#pull-cold-viz spec="os-mp-pull-cold" mode="animate" depth="standard"}
:::

:::viz{#push-viz spec="os-mp-push-migration" mode="animate" depth="standard"}
:::

:::trick{#trick-migration title="When is stealing worth it?" depth="standard"}
Compare the **wait at home** with the **refill cost on the new CPU**. Steal only if the wait is longer.

*Worked use:* in the example above, D would wait 12 units at home, and with stealing 2. The refill costs 1. So stealing wins.

The usual mistake is to count the refill as waiting time. It is running time, so it never enters WT.
:::

::::example{#ex-push level="medium" title="Push migration that counts jobs" depth="standard"}
Same uneven start (CPU 0: A 5, B 4, C 3, D 2; CPU 1: E 3; CPU 2: F 2). A push balancer runs at time 0,
before any job starts, and moves the back job of the longest queue to the shortest while their lengths
differ by 2 or more. When does the last job end?

:::step{why="Lengths 4, 1, 1: differ by 3. Move D (the back of CPU 0) to CPU 1, the shortest (ties go to the lower number)."}
Lengths 3, 2, 1.
:::

:::step{why="Lengths 3 and 1 still differ by 2: move C to CPU 2."}
Lengths 2, 2, 2: the balancer stops.
:::

:::step{why="Each CPU runs its queue in order."}
CPU 0: A 0–5, B 5–9. CPU 1: E 0–3, D 3–5. CPU 2: F 0–2, C 2–5.
:::

:::answer
Done at 9, against 8 with pulling. The queues have equal **lengths** but not equal **work**: CPU 0 kept 9
units, the others 5. Real balancers measure load by the work (Linux weighs each task by its priority and
recent CPU use), not by counting processes.
:::
::::

:::trap{#trap-balance-count title="Balanced queue lengths are not balanced load" depth="quick"}
Two queues with three processes each can hold 3 ms and 30 ms of work. A balancer that counts processes
calls that balanced. When a question says a balancer "evens out the queues", check whether it counts jobs
or adds up their work.
:::

:::note{#recap-balance title="Recap" depth="quick"}
Per-CPU queues need load balancing. Push: a periodic balancer moves work from busy CPUs to idle ones. Pull
(work stealing): an idle CPU takes waiting work from a busy one. Both fight affinity, because every move
costs a cold cache, so balancers move as little as possible and measure load by work, not by count.
:::

## Multicore chips and hardware threads

A modern chip puts several **cores** on one die, and each core may run more than one **hardware thread**.
To see why, we need one fact about memory.

:::intuition{#stall-intuition title="A core spends much of its time waiting for memory" depth="standard"}
When a core needs data that is not in its cache, it must fetch it from main memory. That takes roughly a hundred nanoseconds: hundreds of clock cycles with nothing to do. This is a **memory stall**, and some programs spend half their time in it.

You know the trick already. Multiprogramming fills the waits for a *disk* with another process. Hardware threads fill the waits for *memory* with another thread.
:::

:::definition{#smt term="Hardware threads (chip multithreading, SMT, hyper-threading)" depth="standard"}
A core with **hardware threads** keeps several sets of registers and program counters, and can switch between them in a cycle or a few.

- When one thread waits for memory, the core runs another.
- To the OS each hardware thread looks like a separate CPU, a **logical CPU**. A chip with 4 cores and 2 hardware threads per core appears as 8 CPUs.
- Names: **simultaneous multithreading (SMT)**, **chip multithreading**, and Intel's **hyper-threading**.
:::

There are different styles (Silberschatz, Section 5.5.2):

- **Coarse-grained:** run one thread until it hits a long stall, then switch. The pipeline must be flushed, so a switch costs some cycles.
- **Fine-grained** (interleaved): switch at the level of single instructions, with hardware that makes this almost free.
- **True SMT:** issue instructions from several threads in the *same* cycle, on a superscalar core.

:::viz{#smt-viz spec="os-mp-smt" mode="animate" depth="standard"}
:::

:::derivation{#smt-util of="smt" depth="standard"}
Let each thread compute $c$ cycles and then stall $s$ cycles, again and again. A switch to another thread costs $w$ cycles. One thread alone keeps the core busy $c$ out of every $c + s$ cycles. With $k$ threads there are two limits:

- **The threads:** each can start a new compute phase at most once per $c + s + w$ cycles (compute, stall, switch back). Together they supply at most $kc$ cycles of work per $c + s + w$.
- **The core:** a switch comes before every compute phase, so it does at most $c$ cycles of work per $c + w$.

So in the long run

$$U = \min\left(\frac{kc}{c + s + w},\ \frac{c}{c + w}\right),$$

and with free switches ($w = 0$) this is $\min(kc/(c+s),\ 1)$. Enough threads to cover the stall,
$k \ge (c + s)/c$, make the core fully busy. Our simulator agrees with this formula over long runs.
:::

::::example{#ex-smt level="easy" title="How many threads hide the stall?" depth="quick"}
Each thread computes 2 cycles and then stalls 6 cycles on memory. Switching is free. Find the core's
utilisation with 1, 2 and 4 hardware threads.

:::step{why="One thread: busy c out of c + s cycles."}
$2/8 = 25\%$.
:::

:::step{why="k threads: min(kc/(c + s), 1)."}
$k = 2$: $4/8 = 50\%$. $k = 4$: $8/8 = 100\%$.
:::

:::answer
25 %, 50 %, 100 %. Four threads are exactly enough: $(c + s)/c = 8/2 = 4$. A fifth thread would add
nothing to the core's utilisation (though it would still compete for the cache).
:::
::::

::::example{#ex-smt-switch level="medium" title="When switching costs a cycle" depth="standard"}
Same threads (compute 2, stall 6), but each switch to a different thread costs 1 cycle. Find the
utilisation with 2, 3 and 4 threads.

:::step{why="Use U = min(kc/(c + s + w), c/(c + w)) with c = 2, s = 6, w = 1."}
The second limit is $2/3 \approx 66.7\%$ for any $k$.
:::

:::step{why="Evaluate the first limit for each k."}
$k = 2$: $4/9 \approx 44.4\%$. $k = 3$: $6/9 \approx 66.7\%$. $k = 4$: $8/9$, capped at $66.7\%$.
:::

:::answer
About 44.4 %, 66.7 % and 66.7 %. With a switching cost the core can never pass $c/(c + w)$, and three
threads already reach that ceiling; the fourth only waits. This is the hardware version of the context
switch cost from Lesson 1.
:::
::::

:::definition{#two-level term="Two levels of scheduling on a multithreaded core" depth="standard"}
Such a system is scheduled at **two levels**:

1. **The operating system** decides which software thread runs on each logical CPU, with everything from this chapter.
2. **The core** decides, cycle by cycle, which of its hardware threads uses the pipeline.

The two affect each other. An OS that knows the chip puts two busy threads on **different** cores, not on two hardware threads of one core, because those share a pipeline and caches.
:::

**Why it matters:** interviewers love "does hyper-threading double performance?" — the answer is no, because
the threads share the pipeline; only stalled cycles are filled. The mistake is treating logical CPUs as
independent cores.

:::trap{#trap-logical-cpu title="8 logical CPUs are not 8 cores" depth="quick"}
Two hardware threads on one core share its execution units. If both compute without stalling, together they are only a little faster than one.

A scheduler that treats all logical CPUs as equal may put two heavy threads on one core while another core idles. So Linux groups CPUs into "scheduling domains" (threads of a core, cores of a chip, chips of a node) and balances level by level.
:::

:::note{#recap-smt title="Recap" depth="quick"}
Cores stall on memory. Hardware threads let a core run another thread during the stall; each appears to
the OS as a logical CPU. Utilisation is $\min(kc/(c+s+w),\ c/(c+w))$. There are two levels of scheduling:
OS threads onto logical CPUs, and hardware threads onto the pipeline.
:::

## NUMA: memory has a location too

:::definition{#numa term="NUMA (non-uniform memory access)" depth="standard"}
In a **NUMA** machine the CPUs and the memory are split into **nodes**. Large servers with several processor chips are built like this.

- A CPU reaches its own node's memory quickly (**local** access), and another node's more slowly (**remote** access).
- A **NUMA-aware** scheduler keeps each thread on the node that holds its memory.
- The memory allocator helps: Linux by default places a page on the node of the CPU that first touches it ("first touch").
:::

So here a move has a second cost beyond the cold cache. The thread's memory stays behind, and **every** access that reaches memory is remote until the pages are moved too.

Balancing the load and keeping memory near pull in opposite directions. So NUMA-aware schedulers balance inside a node first, and move threads between nodes only when the difference is large.

:::viz{#numa-viz spec="os-mp-numa" mode="animate" depth="standard"}
:::

::::example{#ex-numa level="medium" title="The price of running on the wrong node" depth="standard"}
A thread makes $10^6$ memory accesses that miss its caches. A local access takes 100 ns and a remote one
250 ns. Find its total memory time if it runs on its home node, if it runs on the other node, and if a
quarter of its accesses are remote.

:::step{why="All local."}
$10^6 \times 100\ \text{ns} = 100\ \text{ms}$.
:::

:::step{why="All remote: its pages stayed on the home node."}
$10^6 \times 250\ \text{ns} = 250\ \text{ms}$, 2.5 times slower.
:::

:::step{why="The average access time is a weighted average of local and remote."}
$0.75 \times 100 + 0.25 \times 250 = 137.5$ ns, so $137.5$ ms in all.
:::

:::answer
100 ms, 250 ms and 137.5 ms. Moving a memory-heavy thread to another node to save a few milliseconds of
queueing can cost far more in remote accesses. The formula is the same "weighted average access time" used
for caches and TLBs in Chapter 5.
:::
::::

:::note{#recap-numa title="Recap" depth="quick"}
NUMA nodes have their own memory; remote memory is slower. Schedulers keep threads near their memory and
balance within a node before balancing across nodes.
:::

## Gang scheduling: parallel programs need their threads together

So far every process was independent of its neighbours. The threads of a parallel program are not. They wait for each other, exchange messages, and take locks that a partner holds. Can a schedule that keeps every CPU busy still be a bad one? Yes, and here is why.

:::intuition{#gang-intuition title="A phone call needs both people on the line" depth="standard"}
Two threads that must exchange a result every millisecond are like two people working over a phone call.
If one is on the line and the other is not, the first just waits, holding the phone. Giving each of them
an hour of their own at different times achieves nothing. They need the **same** hour.
:::

You ring a friend with a quick question. If they pick up, it takes ten seconds. If they are away, you hold a ringing phone for nothing.

- A thread that expects an answer within microseconds often does not block. It **spins**: it checks again and again, because blocking would cost two context switches.
- That is sensible only if the partner is **running right now**.
- If the partner is not, the spinner burns its whole time slice. Later the roles swap, and it happens again.

:::definition{#gang-scheduling term="Gang scheduling (co-scheduling)" depth="standard"}
**Gang scheduling** treats the threads of one parallel job as a unit, a **gang**. All of them run at the same time on different CPUs, and their time slices start and end together. Then another gang takes the CPUs.

Ousterhout introduced the idea as **co-scheduling** (1982). Tanenbaum (Section 8.1.4) and Stallings (Section 10.1) describe it as a policy for **thread scheduling** on multiprocessors.
:::

:::viz{#gang-spin-viz spec="os-mp-gang-spin" mode="animate" depth="standard"}
:::

::::example{#ex-gang-spin level="gate" title="Independent time slicing versus gangs" depth="standard"}
Two CPUs. Jobs A and B have two threads each (A1, A2, B1, B2). A job makes one round of progress in a time slot only if both its threads run in that slot. A thread without its partner spins for the whole slot. Compare four slots of

- (a) independent scheduling: CPU 0 alternates A1, B1 and CPU 1 alternates B2, A2;
- (b) gang scheduling: the slots alternate between the gangs A and B.

:::step{why="(a) List what runs in each slot."}
Slots: (A1, B2), (B1, A2), (A1, B2), (B1, A2). No slot has both threads of the same job.
:::

:::step{why="(a) Count progress and spinning."}
Rounds: A 0, B 0. Spinning thread-slots: all $2 \times 4 = 8$.
:::

:::step{why="(b) Slots are (A1, A2), (B1, B2), (A1, A2), (B1, B2)."}
Rounds: A 2, B 2. Spinning: 0.
:::

:::answer
Independent: 0 rounds, 8 thread-slots wasted spinning. Gang: 4 rounds, no waste. Each thread got exactly
the same amount of CPU time in both schedules; only **which threads run together** changed. A real
independent scheduler is not always this unlucky, but it has no reason to line partners up, and every
mismatch is wasted.
:::
::::

How does an operating system lay out the gangs? Ousterhout's picture is a matrix: one column per CPU, one
row per time slot. Each gang is placed in a single row, one thread per column, and the CPUs then cycle
through the rows, a quantum per row.

:::viz{#gang-matrix-viz spec="os-mp-gang-matrix" mode="animate" depth="standard"}
:::

::::example{#ex-gang-matrix level="medium" title="Packing gangs into slots" depth="standard"}
Four CPUs. Jobs A, B, C, D, E have 4, 2, 3, 1 and 2 threads. Place each job, in this order, in the first
slot (row) that has enough free CPUs, opening a new slot when none does. How many slots are needed, and what
fraction of CPU time is used?

:::step{why="A needs all 4 CPUs: slot 0. B needs 2: slot 0 is full, open slot 1."}
Slot 0: A1 A2 A3 A4. Slot 1: B1 B2 · ·.
:::

:::step{why="C needs 3: slot 1 has only 2 free, open slot 2. D needs 1: slot 1 has room."}
Slot 1: B1 B2 D1 ·. Slot 2: C1 C2 C3 ·.
:::

:::step{why="E needs 2: slots 1 and 2 have 1 free each, so open slot 3."}
Slot 3: E1 E2 · ·.
:::

:::answer
Four slots; $4 + 2 + 3 + 1 + 2 = 12$ of $4 \times 4 = 16$ CPU-slots are used, so 75 %. The empty cells are
the price of keeping gangs together. Practical gang schedulers fill such holes with threads of other jobs
that happen to fit (here D could also have filled a hole in slot 2 or 3), or with single-threaded work.
:::
::::

Stallings (Section 10.1) names four ways to schedule the threads of parallel programs:

- **Load sharing:** one global queue, and any free CPU takes any thread. Simple, but threads of one program rarely run together.
- **Gang scheduling:** all threads of a program at the same time.
- **Dedicated processor assignment:** a program gets its own CPUs, one per thread, for its whole run. No switching, but a CPU idles when its thread blocks.
- **Dynamic scheduling:** the program changes its number of threads as CPUs come and go.

**Why it matters in GATE:** the 2007 matching question pairs gang scheduling with **thread scheduling** —
the mistake is pairing it with real-time or with guaranteed shares; a gang says nothing about deadlines
or shares.

:::trap{#trap-gang-same-cpu title="A gang is spread out, not stacked" depth="quick"}
Gang scheduling runs a job's threads at the same time on **different** CPUs. It is not "put all the threads
of a job on one CPU" (that would make them run one at a time, the opposite of the goal), and it is not a
real-time policy: it says nothing about deadlines.
:::

:::note{#recap-gang title="Recap" depth="quick"}
Threads of a parallel program that synchronise often waste their slices spinning if their partners are not
running. Gang scheduling runs a job's threads simultaneously on different CPUs and switches whole gangs
together; its cost is CPU slots left empty when gangs do not fill a row.
:::

## Fair-share scheduling

All the policies so far are fair to **processes**: round robin gives each ready process the same turn. But
the people who pay for a machine are users and groups, not processes.

:::definition{#fair-share term="Fair-share scheduling" depth="standard"}
**Fair-share scheduling** divides CPU time among **users** or **groups** by agreed shares, and then divides each user's part among their processes.

- A user who starts more processes does not get more CPU. Each of the processes gets less.
- It is a form of **guaranteed scheduling**: each user is promised a definite fraction. Tanenbaum (Section 2.4.3) describes promising each of $n$ users $1/n$ of the CPU, and always running whoever is furthest below the promise.
:::

::::example{#ex-fair-share level="easy" title="Per-process fairness versus per-user fairness" depth="quick"}
User U has 1 CPU-bound process; user V has 4. Find the share of the CPU each process gets under round robin
over processes, and under fair-share scheduling with equal shares for U and V.

:::step{why="Round robin treats the 5 processes alike."}
Each process gets $1/5 = 20\%$; so U gets 20 % and V gets 80 %.
:::

:::step{why="Fair share: first split between users, then within each user."}
U's process gets 50 %. Each of V's processes gets $50\%/4 = 12.5\%$.
:::

:::answer
Round robin: every process 20 % (U 20 %, V 80 %). Fair share: U's process 50 %, each of V's 12.5 % (U 50 %,
V 50 %). Under per-process fairness, starting more processes is a way to grab more CPU; fair share removes
that incentive.
:::
::::

::::example{#ex-fair-groups level="medium" title="Shares inside shares" depth="standard"}
Two departments get 50 % each. Department X has users X1 (1 process) and X2 (3 processes), with equal
shares; department Y has a single user Y1 with 2 processes. All processes are CPU-bound. What fraction of
the CPU does each process get?

:::step{why="Split each department's 50 % among its users."}
X1 25 %, X2 25 %, Y1 50 %.
:::

:::step{why="Split each user's portion among their processes."}
X1's process 25 %. Each of X2's: $25\%/3 \approx 8.33\%$. Each of Y1's: 25 %.
:::

:::answer
25 %, about 8.33 % (three of them) and 25 % (two of them); the total is $25 + 3 \times 8.33 + 2 \times 25
= 100\%$. Hierarchical shares like this are what Linux control groups (`cpu.weight`) provide, and CFS
(next section) implements them by giving each group a weight.
:::
::::

**Why it matters in GATE:** fair share is the matching answer for **guaranteed scheduling** (2007 PYQ below).
The mistake is to think more processes means more CPU — under per-process fairness it does; under fair share
it only splits the same share thinner.

:::note{#rms-pointer title="A note on rate-monotonic scheduling" depth="quick"}
The 2007 GATE question also names **rate-monotonic scheduling**. That is a **real-time** policy: each periodic task gets a fixed priority, and a shorter period means a higher one. The next lesson treats it fully. For matching questions remember three pairs:

- rate monotonic → real-time scheduling
- gang → thread scheduling
- fair share → guaranteed shares
:::

## Fairness by virtual time: Linux's Completely Fair Scheduler

Fair share says **what** fraction each should get. How do you deliver it exactly and cheaply with thousands of tasks? Linux's **Completely Fair Scheduler (CFS)** found an elegant way. It was used from kernel 2.6.23 (2007) until 6.6 (2023).

Since 6.6 Linux uses EEVDF ("earliest eligible virtual deadline first"). It keeps the idea of virtual runtime and adds a deadline to each task's slice. We study CFS because the books do, and because the core idea is the same.

:::intuition{#cfs-intuition title="Give the CPU to whoever is furthest behind" depth="standard"}
Imagine a perfect CPU that runs all $n$ ready tasks at once, each at $1/n$ of its speed. That is perfectly fair, and impossible. CFS imitates it with a notebook:

1. For each task, write down how much CPU time it has had.
2. Always run the task that has had the **least**.

Whoever has fallen furthest behind catches up next, so nobody drifts far from the fair share.
:::

:::definition{#vruntime term="Virtual runtime (vruntime) and weight" depth="standard"}
Each task has a **weight** that comes from its nice value (a nice-0 task has weight 1024; each nice level
up or down changes the weight by a factor of about 1.25, so nice 5 is 335 and nice $-5$ is 3121). Its
**virtual runtime** grows while it runs, more slowly for heavier tasks:

$$\Delta \text{vruntime} = \Delta t \times \frac{1024}{w}.$$

A nice-0 task's vruntime grows at the speed of real time; a task with twice the weight ages at half the
speed. CFS always runs the runnable task with the **smallest vruntime**.
:::

:::definition{#cfs-rbtree term="The red-black tree and min_vruntime" depth="standard"}
CFS keeps the runnable tasks of each CPU in a **red-black tree** ordered by vruntime (a self-balancing search tree, taught in DSA).

- The next task is the **leftmost** node. The kernel remembers it, so picking is $O(1)$. Inserting a task is $O(\log n)$.
- The queue also tracks **min_vruntime**, the smallest vruntime among its tasks, which never moves backwards.
- A new task, or one that wakes after a long sleep, is placed at about min_vruntime, not at 0. Otherwise it would hold the CPU until it had caught up with everybody.
:::

The animation runs our simplified model: a tick of 1 ms, weights in units of a nice-0 task, and the task
with the smallest vruntime runs for each tick (ties go to the task listed first).

:::viz{#cfs-viz spec="os-mp-cfs" mode="animate" depth="standard"}
:::

::::example{#ex-cfs-trace level="medium" title="A vruntime trace" depth="standard"}
Tasks A and B have weight 1 and C has weight 2 (in units of a nice-0 task), all runnable at time 0. Each
tick (1 ms) the task with the smallest vruntime runs, ties going to A, then B, then C. Which task runs in
each of the first 8 ticks, and how much CPU does each get?

:::step{why="All start at 0: A runs (tie), its vruntime becomes 1. Then B (0, tie with C) runs: 1. Now C has the smallest, 0."}
Ticks 0–2: A, B, C. vruntimes A 1, B 1, C 0.5 (C ages by $1/2$ per tick).
:::

:::step{why="C is still the smallest at 0.5, so it runs again, reaching 1. Now all three are tied at 1."}
Tick 3: C. vruntimes 1, 1, 1.
:::

:::step{why="The same pattern repeats from equal vruntimes: A, B, C, C."}
Ticks 4–7: A, B, C, C. vruntimes 2, 2, 2.
:::

:::answer
Order A, B, C, C, A, B, C, C. CPU time: A 2 ms, B 2 ms, C 4 ms, exactly in the ratio of the weights
$1 : 1 : 2$. When the vruntimes are equal, the CPU times are proportional to the weights, because
$\text{vruntime} = \text{CPU time}/\text{weight}$.
:::
::::

:::theorem{#cfs-proportional name="Equal virtual runtimes mean proportional shares" depth="standard"}
Let tasks $1, \dots, n$ with weights $w_1, \dots, w_n$ (relative to nice 0) all start with vruntime 0. Suppose that after some time all have the same vruntime $v$.

- Then task $i$ has received $w_i v$ of CPU time, and its share so far is $w_i / \sum_j w_j$.
- More generally, if every vruntime is within $\delta$ of $v$, each task's CPU time is within $w_i \delta$ of $w_i v$.
:::

:::proof{#cfs-proportional-proof of="cfs-proportional" depth="standard"}
While task $i$ runs, its vruntime grows by $\Delta t / w_i$, and it does not grow otherwise. So after the
task has received CPU time $T_i$ in total, its vruntime is $T_i / w_i$. If all vruntimes equal $v$, then
$T_i = w_i v$, and $T_i / \sum_j T_j = w_i v / (v \sum_j w_j) = w_i / \sum_j w_j$. If instead
$|T_i / w_i - v| \le \delta$ for every $i$, then $|T_i - w_i v| \le w_i \delta$. Running the task with the
smallest vruntime keeps the spread $\delta$ to about one tick of the lightest task, because the task that
runs is always the one at the bottom.
:::

::::example{#ex-cfs-nice level="easy" title="Nice 0 against nice 5" depth="quick"}
Two CPU-bound tasks share one CPU: T0 at nice 0 (weight 1024) and T5 at nice 5 (weight 335). What share of
the CPU does each get under CFS? If T5 runs for 10 ms, how much does its vruntime grow?

:::step{why="Shares are proportional to weights."}
T0: $1024/(1024 + 335) = 1024/1359 \approx 75.3\%$. T5: $335/1359 \approx 24.7\%$.
:::

:::step{why="Δvruntime = Δt × 1024 / w."}
$10 \times 1024/335 \approx 30.57$ ms.
:::

:::answer
About 75.3 % and 24.7 %. T5's vruntime grows by about 30.57 ms for 10 ms of real running, so it must wait about three times as long as T0 before it is "behind" again.

Neighbouring nice levels differ by a factor of about 1.25 in weight. Nice 0 against nice 1 is 1024 against 820, about 55.5 % against 44.5 %. That is the rule of thumb "about 10 % of CPU per nice level".
:::
::::

::::example{#ex-cfs-slice level="medium" title="How long does each task run?" depth="standard"}
CFS does not switch at every tick. It aims to run every runnable task once within a **target latency**, giving each a slice in proportion to its weight.

- Take a target latency of 12 ms (our number; the kernel's own is a few milliseconds and grows with the number of CPUs) and three tasks with weights 1024, 1024 and 2048. Find each slice.
- What happens with 40 equal tasks if the smallest allowed slice (minimum granularity) is 0.75 ms?

:::step{why="Slice = target latency × w / Σw."}
Σw = 4096: slices $12 \times 1024/4096 = 3$, 3 and $12 \times 2048/4096 = 6$ ms.
:::

:::step{why="40 equal tasks would get 12/40 = 0.3 ms each, below the minimum."}
Each gets 0.75 ms instead, and one round takes $40 \times 0.75 = 30$ ms, longer than the target.
:::

:::answer
3, 3 and 6 ms. With 40 tasks each slice is raised to the 0.75 ms floor, so the period stretches to 30 ms.
The floor exists for the reason Lesson 1 gave for round robin: tiny slices would spend most of the CPU on
context switches.
:::
::::

On several CPUs, CFS keeps one red-black tree **per CPU**. Fairness across CPUs comes from load balancing, which measures a CPU's load by the weights of its tasks.

Groups of tasks can also be scheduled as one unit with its own weight. That is how CFS gives fair shares to users or containers.

:::viz{#cfs-nice-viz spec="os-mp-cfs-nice" mode="animate" depth="standard"}
:::

:::trick{#trick-cfs title="CFS shares without a schedule table" depth="standard"}
Shares are just **weight ÷ sum of weights** — no simulation needed. Worked use: nice 0 against nice 5 is
1024/(1024+335) ≈ 75.3 % against 24.7 %, and a slice is target latency × w/Σw (12 × 2048/4096 = 6 ms for
the heavy task). The mistake is to start simulating tick by tick; equal vruntimes already imply the shares.
:::

:::trap{#trap-vruntime-zero title="A new task does not start at vruntime 0" depth="standard"}
Suppose a new task started with vruntime 0 while the others had run for hours. It would be "behind" by hours, and it would keep the CPU until it caught up. Everybody else would freeze.

- So CFS places new and long-sleeping tasks near **min_vruntime**.
- In our trace, D arrives at time 8 when the others are at 2. So D starts at 2 and shares the CPU at once.

"Which task runs next after a new one arrives?" is a question about this rule.
:::

:::note{#recap-cfs title="Recap" depth="quick"}
CFS runs the task with the smallest virtual runtime; vruntime grows at $1024/w$ times real time, so
heavier tasks age more slowly and get more CPU, exactly in proportion to their weights. Tasks sit in a
red-black tree ordered by vruntime; the leftmost runs. New tasks start at min_vruntime. Groups get weights
too, which gives fair-share scheduling.
:::

## Scheduling independent jobs on m identical CPUs

Think of packing boxes of known sizes into m identical vans: every box goes in whole, a van leaves when
its last box is loaded, and you want the last van to leave as early as possible. That is exactly the
makespan problem — boxes are jobs, vans are CPUs.

One more question about "where", this time with a clean answer. We have $m$ identical CPUs and $n$ independent jobs, all present at time 0, with known lengths $p_1, \dots, p_n$. No job is split or moved once it has started.

Goal: make the **makespan**, the time when the last job finishes, as small as possible.

:::definition{#list-scheduling term="List scheduling and LPT" depth="standard"}
**List scheduling** takes the jobs in some fixed order (the list) and gives each job, in turn, to the CPU
that becomes free first (ties: the lowest-numbered CPU). **LPT** (longest processing time first) is list
scheduling with the list sorted from the longest job to the shortest. **SPT** (shortest processing time
first) sorts from the shortest.
:::

Finding the best possible makespan is NP-hard (it contains the partition problem: can a set of numbers be
split into two halves of equal sum?). So we use fast rules and ask how far from the best they can be. The
first tool is a lower bound that no schedule can beat.

:::theorem{#makespan-lb name="Two lower bounds on the makespan" depth="standard"}
For every schedule of jobs $p_1, \dots, p_n$ on $m$ CPUs, the makespan is at least

$$\text{LB} = \max\left(\frac{1}{m}\sum_{j} p_j,\ \max_j p_j\right).$$
:::

:::proof{#makespan-lb-proof of="makespan-lb" depth="standard"}
The CPUs together do $\sum_j p_j$ units of work, at most $m$ units per unit of time, so the work cannot be
finished before $\frac{1}{m}\sum_j p_j$. And the longest job runs on one CPU without interruption, so the
schedule cannot end before that job's length.
:::

:::viz{#lpt-viz spec="os-mp-lpt" mode="animate" depth="standard"}
:::

Now give out the jobs yourself. Change the order of the list, the number of cores, or the jobs.

:::machine{#fig-cores spec="os-02-cores" depth="quick"}
:::

- **Six jobs:** in the given order the last one ends at 11. With the longest first it ends at 9.
- **Longest first is not best:** here the given order ends at 9, and the longest first only at 11. LPT is a good rule, not a perfect one.
- **One giant:** a fourth core does not help. The longest job alone needs 12.

::::example{#ex-list level="easy" title="List scheduling in the given order" depth="standard"}
Three CPUs and six jobs, listed J1 2, J2 3, J3 4, J4 6, J5 2, J6 7. Apply list scheduling in the given
order and find the makespan.

:::step{why="At time 0 all three CPUs are free: J1, J2, J3 go to CPUs 0, 1, 2."}
CPU 0: J1 0–2. CPU 1: J2 0–3. CPU 2: J3 0–4.
:::

:::step{why="CPU 0 frees first (2): J4. Then CPU 1 (3): J5. Then CPU 2 (4): J6."}
CPU 0: J4 2–8. CPU 1: J5 3–5. CPU 2: J6 4–11.
:::

:::answer
Makespan 11. The longest job came last and landed on top of a CPU that was already busy, while CPU 1 sat
idle from 5. The lower bound is $\max(24/3, 7) = 8$.
:::
::::

::::example{#ex-lpt level="medium" title="The same jobs, longest first" depth="standard"}
Sort the same six jobs longest first and apply list scheduling. Compare with the lower bound and the best
possible makespan.

:::step{why="LPT order: J6 7, J4 6, J3 4, J2 3, J1 2, J5 2."}
At 0: CPU 0 J6 0–7, CPU 1 J4 0–6, CPU 2 J3 0–4.
:::

:::step{why="CPU 2 frees first, at 4: J2 4–7. CPU 1 at 6: J1 6–8. CPU 0 at 7 (ties with CPU 2 at 7; CPU 0 is lower): J5 7–9."}
CPU 0: J6, J5 (ends 9). CPU 1: J4, J1 (ends 8). CPU 2: J3, J2 (ends 7).
:::

:::step{why="Can 8 be reached? The loads would have to be 8, 8, 8. The CPU holding J6 (7) would need a job of length 1, and there is none; so some CPU exceeds 8."}
The best possible makespan is 9 (our check script confirms it by trying every assignment).
:::

:::answer
LPT gives 9, which is optimal here, against 11 for the given order. Putting the long jobs first leaves
the short jobs for the end, where they fill the gaps.
:::
::::

How good is plain list scheduling in the worst case? Graham answered this in 1966.

:::theorem{#graham-bound name="List scheduling is within 2 − 1/m of optimal (Graham)" depth="standard"}
For any order of the list, list scheduling on $m$ identical CPUs gives a makespan
$C \le \left(2 - \frac{1}{m}\right)\text{OPT}$, where OPT is the smallest possible makespan.
:::

:::proof{#graham-bound-proof of="graham-bound" depth="standard"}
Let job $k$ be one that finishes last, at time $C$, and let it start at time $S = C - p_k$. Under list
scheduling a job is given to the first free CPU, so before time $S$ no CPU was idle: all $m$ CPUs were
busy throughout $[0, S)$ with jobs other than $k$. Therefore $mS \le \sum_j p_j - p_k$, and

$$C = S + p_k \le \frac{1}{m}\sum_j p_j + \left(1 - \frac{1}{m}\right)p_k \le \text{OPT} + \left(1 - \frac{1}{m}\right)\text{OPT},$$

using both lower bounds: $\frac{1}{m}\sum_j p_j \le \text{OPT}$ and $p_k \le \text{OPT}$. That is
$C \le (2 - 1/m)\,\text{OPT}$.
:::

The proof shows what goes wrong: a **long job started late**. LPT makes sure the last job to start is a
short one, and that gives a much better guarantee.

:::viz{#lpt-tight-viz spec="os-mp-lpt-tight" mode="animate" depth="standard"}
:::

:::theorem{#lpt-bound name="LPT is within 4/3 − 1/(3m) of optimal (Graham, 1969)" depth="standard"}
LPT on $m$ identical CPUs gives a makespan $C \le \left(\frac{4}{3} - \frac{1}{3m}\right)\text{OPT}$, and
the bound is tight: for every $m$ there are inputs where LPT reaches it.
:::

:::proof{#lpt-bound-proof of="lpt-bound" depth="standard"}
A sketch (the full proof is in Graham's 1969 paper). Suppose a counterexample exists, and take one with
the fewest jobs. In it, the job that finishes last is the shortest job $p_n$ (otherwise drop the jobs that come
after it in the LPT list: LPT schedules the rest exactly as before, so its makespan stays the same, while
OPT cannot grow, which gives a smaller counterexample). As in the
previous proof, $C \le \frac{1}{m}\sum_j p_j + (1 - \frac{1}{m})p_n \le \text{OPT} + (1 - \frac{1}{m})p_n$.
If $p_n \le \text{OPT}/3$, this gives $C \le \text{OPT}\,(1 + \frac{1}{3} - \frac{1}{3m})$, which is the
bound, a contradiction. If $p_n > \text{OPT}/3$, every job is longer than $\text{OPT}/3$, so an optimal
schedule has at most two jobs per CPU; for such inputs one can show that LPT is optimal (it pairs the
largest remaining jobs with the smallest), again a contradiction.
:::

::::example{#ex-lpt-tight level="gate" title="LPT at its worst on three CPUs" depth="standard"}
Three CPUs and seven jobs: 5, 5, 4, 4, 3, 3, 3 (named A to G in this order). Find the LPT makespan and the
optimal makespan, and compare their ratio with $4/3 - 1/(3m)$.

:::step{why="The list is already sorted. A, B, C go to CPUs 0, 1, 2 at time 0."}
CPU 0: A 0–5. CPU 1: B 0–5. CPU 2: C 0–4.
:::

:::step{why="CPU 2 is free first (4): D 4–8. At 5 CPUs 0 and 1 are free: E to CPU 0 (5–8), F to CPU 1 (5–8)."}
At 8 all three CPUs are free; G goes to CPU 0: 8–11.
:::

:::step{why="A better schedule: 5 + 4, 5 + 4, 3 + 3 + 3."}
Loads 9, 9, 9, so OPT $= 9$ (and $27/3 = 9$ is the lower bound, so nothing beats it).
:::

:::answer
LPT 11, OPT 9, ratio $11/9 \approx 1.222$, which equals $4/3 - 1/9 = 4/3 - 1/(3 \cdot 3)$. The bound is
reached exactly: LPT greedily paired the two big jobs with the 3s, leaving three 3s with one too many.
:::
::::

::::example{#ex-lpt-m2 level="gate" title="The tight case on two CPUs" depth="standard"}
Two CPUs, jobs 3, 3, 2, 2, 2. Find the LPT makespan, the optimal makespan, and the LPT bound for $m = 2$.

:::step{why="LPT: 3 and 3 at time 0 on both CPUs; at 3 both are free, so 2 goes to CPU 0 and 2 to CPU 1; at 5 CPU 0 takes the last 2."}
CPU 0: 3, 2, 2 (ends 7). CPU 1: 3, 2 (ends 5).
:::

:::step{why="Optimal: put the two 3s together and the three 2s together."}
Loads 6 and 6: OPT $= 6$.
:::

:::answer
LPT 7, OPT 6, ratio $7/6$, and the bound for $m = 2$ is $4/3 - 1/6 = 7/6$. Again tight. For large $m$ the
bound approaches $4/3$: LPT is never more than about 33 % worse than the best schedule, whereas an
unlucky list order can be almost 100 % worse.
:::
::::

::::example{#ex-bounds level="medium" title="Using the bounds without finding OPT" depth="standard"}
Four CPUs and jobs 9, 4, 6, 3, 5, 7. Without searching for the optimal schedule, give an interval that must
contain OPT, using the lower bound and the LPT guarantee, given that LPT finds a makespan of 9.

:::step{why="Lower bound: max(total/m, longest job)."}
Total 34, $34/4 = 8.5$; longest 9. LB $= 9$.
:::

:::step{why="LPT's makespan is an achievable schedule, so OPT is at most 9."}
$9 \le \text{OPT} \le 9$.
:::

:::answer
OPT $= 9$. LPT starts 9, 7, 6 and 5 at time 0, then gives 4 to the CPU that frees first (the one with 5)
and 3 to the next (the one with 6): loads 9, 7, 9, 9. Its makespan meets the lower bound, so it is optimal. When an
algorithm's makespan equals the lower bound, no search is needed.
:::
::::

LPT minimises (approximately) the time the **last** job ends. If we care instead about the **average**
completion time, as for waiting processes, the opposite order is exactly optimal.

:::theorem{#spt-optimal name="SPT minimises the average completion time on m CPUs" depth="standard"}
For independent jobs all present at time 0 on $m$ identical CPUs, list scheduling in SPT order (shortest
first) minimises the sum, and hence the average, of the completion times.
:::

:::proof{#spt-optimal-proof of="spt-optimal" depth="standard"}
On one CPU, a job that is $r$-th from the end of that CPU's sequence adds its length to the completion
times of itself and the $r - 1$ jobs after it, so it is counted $r$ times. So any schedule's total
completion time is $\sum_j r_j p_j$, where at most $m$ jobs have $r = 1$ (the last on each CPU), at most
$m$ have $r = 2$, and so on. The sum is smallest when the largest multipliers go with the smallest lengths:
the $m$ longest jobs get multiplier 1, the next $m$ get 2, and so on (an exchange argument, as in the proof
that SJF is optimal on one CPU in Lesson 1). SPT list scheduling produces exactly this: it deals the
sorted jobs out to the CPUs in rounds, so the longest $m$ jobs end up last on their CPUs.
:::

::::example{#ex-spt-mean level="medium" title="Makespan or mean completion: pick your goal" depth="standard"}
For the six jobs J1 2, J2 3, J3 4, J4 6, J5 2, J6 7 on three CPUs, compare the average completion time
under the given order, LPT and SPT.

:::step{why="Completion times from the earlier charts: given order 2, 3, 4, 8, 5, 11; LPT 8, 7, 4, 6, 9, 7 (for J1 to J6)."}
Given order: sum 33, average 5.5. LPT: sum 41, average about 6.83.
:::

:::step{why="SPT order J1 2, J5 2, J2 3, J3 4, J4 6, J6 7: at 0 J1, J5, J2 start; CPU 0 takes J3 at 2, CPU 1 takes J4 at 2, CPU 2 takes J6 at 3."}
Completions: J1 2, J5 2, J2 3, J3 6, J4 8, J6 10. Sum 31, average about 5.17. Makespan 10.
:::

:::answer
Average completion: SPT about 5.17 (best), given order 5.5, LPT about 6.83 (worst). Makespan: LPT 9
(best), SPT 10, given order 11. The two goals pull in opposite directions, just as average waiting time
and finishing time did for SJF on the shared queue at the start of the lesson.
:::
::::

:::viz{#spt-viz spec="os-mp-spt" mode="animate" depth="standard"}
:::

:::trick{#trick-makespan title="Solving makespan questions quickly" depth="standard"}
1. Compute $\text{LB} = \max(\sum p / m, \max p)$ first.
2. Run LPT (sort longest first, always fill the least-loaded CPU). If LPT's makespan equals LB, it is
   optimal and you are done.
3. Otherwise OPT lies between LB and LPT's makespan, and LPT's makespan is at most
   $(4/3 - 1/(3m))\,\text{OPT}$.
4. For average completion time, use SPT instead.
:::

:::note{#recap-list title="Recap" depth="quick"}
Makespan is at least $\max(\sum p/m, \max p)$. List scheduling in any order is within $2 - 1/m$ of
optimal; LPT is within $4/3 - 1/(3m)$, and both bounds are tight. SPT gives the best average completion
time. Makespan and average completion are different goals.
:::

## Putting it together: what a real SMP scheduler does

A modern general-purpose kernel combines every idea in this lesson.

:::table{#real-scheduler title="The pieces of a modern multiprocessor scheduler" depth="standard"}
| Concern | What the kernel does | Section |
|:--|:--|:--|
| Who runs the scheduler | Every CPU schedules itself (SMP) | From one CPU to many |
| Where ready tasks wait | One queue (a red-black tree in CFS) per CPU | One queue or many |
| Keeping caches warm | A woken task returns to its last CPU unless it would wait long | Processor affinity |
| Uneven queues | Pull when about to go idle, push periodically; load measured by weights | Load balancing |
| Hardware threads, cores, sockets | Scheduling domains: balance among hardware threads, then cores, then nodes | Hardware threads, NUMA |
| Fairness | Weighted virtual runtime; groups get weights for fair share | Fair share, CFS |
| Parallel jobs | Mostly left to the program (spin briefly, then block); gang scheduling in HPC systems and some hypervisors | Gang scheduling |
:::

:::trap{#trap-more-cpus title="More CPUs do not divide every time by m" depth="quick"}
Doubling the CPUs halves the makespan only if the work splits evenly.

- A single long job sets a floor ($\max p$).
- Migration and remote memory add costs, and a shared queue's lock can slow everything down.
- Graham also found **anomalies**: when jobs depend on each other, adding a CPU or shortening a job can make the makespan **longer**.

Never get a multiprocessor result by dividing a single-CPU one by $m$.
:::

## GATE question on this lesson

:::table{#radar title="GATE radar: multiprocessor scheduling" depth="quick"}
| What | Detail |
|:--|:--|
| Syllabus status | Beyond the GATE CSE syllabus (complete course only) |
| PYQs mapped to this lesson | 1 (2007) |
| Marks | 1 one-mark matching question |
| Pattern | Match a scheduling policy to what it is for: gang → thread scheduling, fair share → guaranteed scheduling, rate monotonic → real time (2007) |
| What examiners test | The purpose of each named policy, not its mechanics |
| What interviews and university exams test | Shared vs per-CPU queues, affinity, push and pull migration, SMT, CFS and vruntime, list scheduling and LPT |
:::

This PYQ (GATE CSE 2007, 1 mark) tests the **purpose** of three named policies — revise the gang-scheduling
section, the fair-share definition and the note on rate-monotonic, and watch the walkthrough below before
answering.

:::viz{#pyq-2007-viz spec="os-mp-pyq-2007" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2007-cs-16" tests="gang-scheduling,fair-share,rms-pointer" depth="standard"}
:::

## Practice

Our own questions in GATE formats, from definitions to multi-CPU schedules.

:::practice{id="nx-os-02-05-q01" depth="standard"}
:::

:::practice{id="nx-os-02-05-q02" depth="standard"}
:::

:::practice{id="nx-os-02-05-q03" depth="standard"}
:::

:::practice{id="nx-os-02-05-q04" depth="standard"}
:::

:::practice{id="nx-os-02-05-q05" depth="standard"}
:::

:::practice{id="nx-os-02-05-q06" depth="standard"}
:::

:::practice{id="nx-os-02-05-q07" depth="standard"}
:::

:::practice{id="nx-os-02-05-q08" depth="standard"}
:::

:::practice{id="nx-os-02-05-q09" depth="standard"}
:::

:::practice{id="nx-os-02-05-q10" depth="standard"}
:::

:::practice{id="nx-os-02-05-q11" depth="standard"}
:::

:::practice{id="nx-os-02-05-q12" depth="standard"}
:::

:::practice{id="nx-os-02-05-q13" depth="standard"}
:::

:::practice{id="nx-os-02-05-q14" depth="standard"}
:::

:::practice{id="nx-os-02-05-q15" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **AMP**: one master CPU runs the kernel and schedules for all (a bottleneck). **SMP**: every CPU
  schedules itself; all modern systems.
- **One shared ready queue**: never idles a CPU while work waits, but its lock and poor cache affinity
  limit it to a few CPUs. **Per-CPU queues**: scale and keep affinity, but need **load balancing**.
- **Processor affinity**: a process runs faster where its cache is warm. **Soft** (preferred) or **hard**
  (pinned). Move a process only if waiting would cost more than the cold cache.
- **Push migration**: a periodic balancer moves work off busy CPUs. **Pull migration** (work stealing): an
  idle CPU takes waiting work. Balance by work, not by counting processes.
- **Hardware threads** fill memory stalls; each is a logical CPU. $U = \min(kc/(c+s+w),\ c/(c+w))$. Two
  levels of scheduling: OS threads onto logical CPUs, hardware threads onto the pipeline.
- **NUMA**: remote memory is slower; keep threads on the node holding their memory.
- **Gang scheduling**: all threads of a parallel job run at once on different CPUs and switch together, so
  partners never spin waiting for a descheduled thread. It is a **thread-scheduling** policy.
- **Fair share**: CPU divided among users or groups first, then among their processes: a form of
  **guaranteed scheduling**. **Rate monotonic** is a **real-time** policy (next lesson).
- **CFS**: run the task with the smallest **vruntime**; vruntime grows at $1024/w$ times real time, so CPU
  time is proportional to weight. Red-black tree per CPU, leftmost runs, new tasks start at
  min_vruntime.
- **Makespan** $\ge \max(\sum p/m, \max p)$. List scheduling $\le (2 - 1/m)\,\text{OPT}$; **LPT**
  $\le (4/3 - 1/(3m))\,\text{OPT}$, both tight. **SPT** minimises average completion time.
:::
