---
id: real-time-scheduling
subject: os
chapter: cpu-scheduling
title: "Real-time scheduling: rate-monotonic and earliest deadline first"
order: 6
prerequisites: [scheduling-basics]
pyq_topics: [os/scheduling]
est_minutes: 85
difficulty: advanced
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and animations; every timeline, response time, miss, bound and admission decision is computed by content/gate-notes/_checks/os/rtlib.py (preemptive RMS/EDF simulated to the hyperperiod) and re-checked in ch2_l06_real_time.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Section 5.6 (soft and hard real time, interrupt and dispatch latency, periodic tasks and admission control, rate-monotonic, EDF, proportional share, POSIX real-time scheduling)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Section 10.2 (hard and soft, periodic and aperiodic tasks, characteristics of real-time OSs, deadline scheduling, rate monotonic scheduling and its bound, priority inversion)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Sections 2.4.3 (guaranteed, lottery, fair-share scheduling), 2.4.4 (real-time scheduling, the schedulability condition) and 8.1.4 (gang scheduling)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 9 (proportional share: lottery and stride scheduling)."
  - "Liu and Layland, Scheduling algorithms for multiprogramming in a hard-real-time environment, JACM 20(1), 1973 (utilisation bound, critical instant, optimality); POSIX sched(7) and pthread_attr_setschedpolicy(3) man pages."
  - "PYQs: src/gate/questions.json (cse-2015-1-cs-46, cse-2007-cs-16) with the verified solutions in src/gate/solutions; the 2015 key is re-derived by simulation in ch2_l06_real_time.py."
updated: "2026-12-03"
---

Most of this chapter has been about being **fast on average**: low average waiting time, quick response,
high throughput. Some computers have a different and much stricter job. The controller in a car's
anti-lock brakes must read the wheel sensors and adjust the brake pressure every few milliseconds, every
time, without fail. A pacemaker must decide whether to pace before the next heartbeat is due. A sound card
must be handed the next block of audio before the current one finishes playing, or you hear a click. For
these systems, a result that comes late is a wrong result, however correct the numbers in it are.

Systems like these are **real-time systems**, and their schedulers do not try to be fast on average. They
try to be **predictable**: to promise, before the system even starts, that every task will finish before
its deadline. This lesson shows how that promise is made. We meet the delays a real-time kernel must keep
small (event, interrupt and dispatch latency), the standard model of **periodic tasks**, and the two
classic algorithms: **rate-monotonic scheduling (RMS)**, which gives fixed priorities by how often a task
runs, and **earliest deadline first (EDF)**, which always runs the most urgent job. We prove when each one
is guaranteed to work, including the famous Liu–Layland bound $n(2^{1/n} - 1)$, and we check every claim
by simulating the schedule to its hyperperiod. We finish with proportional-share scheduling and the POSIX
real-time policies `SCHED_FIFO` and `SCHED_RR`.

## Where this fits

This lesson builds on [scheduling basics](lesson:scheduling-basics): Gantt charts, preemption, the
dispatcher and dispatch latency. It also uses the idea of **preemptive priority scheduling** from the
priority-scheduling lesson of this chapter: RMS is simply preemptive priority scheduling with the
priorities chosen in a clever way, and EDF is preemptive priority scheduling where the priorities change
with every job. The multiprocessor-scheduling lesson explains gang scheduling in full; here we need only
its one-line meaning, for an old GATE matching question.

Real-time scheduling is **beyond the current GATE syllabus** (the syllabus lists CPU scheduling without
naming real-time policies), but GATE has asked about it twice, in 2007 and 2015, and the 2015 question is
a pure rate-monotonic timeline that is easy marks once you know the rule. Both are solved in this lesson.

:::table{#radar title="GATE radar: real-time scheduling" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 2 (2007, 2015) |
| Marks | 1 one-mark matching MCQ (2007), 1 two-mark NAT (2015) |
| Pattern 1 | Match a scheduler to its use: gang → threads, rate monotonic → real time, fair share → guaranteed share (2007) |
| Pattern 2 | Draw a preemptive rate-monotonic timeline and read a job's completion time (2015) |
| Likely next | Liu–Layland bound for n tasks; RMS vs EDF on a set with U close to 1; admission with U ≤ 1 |
| What examiners test | Priority = 1/period (shorter period wins); preemption at every release; "beginning of the 1st ms" means t = 0; "end of the k-th ms" means t = k |
:::

## What "real time" means

Think of a railway crossing gate. The gate does not need to close fast on average — a gate that
closes in 2 seconds usually but sometimes takes 20 is useless, because the one slow day is the day
a train comes. Real-time systems are like that gate: one late answer is a failure.

:::intuition{#rt-intuition title="Correct, and on time" depth="standard"}
Think of a cricket fielder catching a ball. Computing where the ball will land is easy if you have a
minute; it is useless if you finish after the ball has hit the ground. The fielder's brain does not need
to be fast on average; it needs to finish **this** calculation before **this** ball lands, every time.
A real-time system is a computer whose answers have this kind of time limit. Speed helps, but what it
really needs is a guarantee: knowing in advance that the work will always fit.
:::

:::definition{#real-time-system term="Real-time system, deadline" depth="standard"}
A **real-time system** is one whose correctness depends not only on the results it computes but also on
**when** it produces them. Each piece of work has a **deadline**: a time by which it must be finished
(or, for some tasks, started). The scheduler's goal is to meet deadlines, not to minimise average waiting
or turnaround time.
:::

Not every deadline is equally serious, and the books separate two kinds.

:::definition{#hard-soft term="Hard and soft real time" depth="standard"}
A **hard real-time** task must meet its deadline: finishing late is as bad as not finishing at all, and
may be dangerous (an airbag, a brake controller, a reactor shutdown). A hard real-time system must be able
to **guarantee** that every such task meets its deadline. A **soft real-time** task has a deadline that is
desirable but not mandatory: missing it lowers the quality (a dropped video frame, a glitch in a voice
call) but the system still works. A soft real-time system only promises that real-time work gets
**preference** over ordinary work; it makes no guarantee about when it will run.
:::

Ordinary desktop operating systems (Linux, Windows, macOS) give soft real-time support: they have
real-time priority classes that always beat normal processes, but they do not promise deadlines. Hard
real-time systems usually run small special-purpose kernels where every delay can be measured and bounded.

Why it matters in GATE: the 2007 matching question turns on the hard/soft difference — only hard real
time needs a guarantee in advance. Common mistake: calling a fast computer "real time". Speed is not
the test; a bound on the response is.

:::trap{#trap-fast title="Real time does not mean fast" depth="quick"}
A real-time system is not necessarily a fast one. A controller that must respond within 2 seconds is a
hard real-time system if a 3-second answer is a failure; a supercomputer that usually answers in a
microsecond but sometimes in a second is not. What defines real time is a **bound** on the response, not
its average size.
:::

Stallings lists the qualities a real-time operating system needs: **determinism** (operations take a
known, bounded time), **responsiveness** (once an event is noticed, it is handled quickly), **user
control** (the designer chooses priorities and policies), **reliability**, and **fail-soft operation**
(when something goes wrong, keep the most important tasks running and lose the least important first).
The rest of this lesson turns the first two into numbers.

Real-time tasks also come in two shapes. A **periodic** task repeats at a regular interval (read the
gyroscope every 10 ms). An **aperiodic** task happens at unpredictable times but still has a deadline
(respond to the brake pedal within 20 ms of it being pressed). Most of the theory, and both GATE questions,
are about periodic tasks.

:::note{#recap-rt title="Recap" depth="quick"}
Real time means "on time", with deadlines. Hard: a miss is a failure and must be ruled out in advance.
Soft: real-time work is preferred, but deadlines are not guaranteed. Tasks are periodic or aperiodic.
:::

## Latency: how quickly can the system react?

Think of a phone ringing in another room. Even if you answer in 3 seconds once you reach the phone, the
call is lost if it takes 40 seconds just to hear the ring. The time before you even start reacting is
the latency; no scheduling policy can help until that latency is small. Before any scheduling policy
can help, the operating system itself must be able to react quickly to an event. Silberschatz breaks
the reaction time into pieces, and each piece has a name.

:::definition{#event-latency term="Event latency" depth="standard"}
The **event latency** is the time from when an event happens (a sensor fires, a timer expires, a packet
arrives) until the real-time task that handles it starts to respond. It is the sum of the **interrupt
latency**, the time spent in the **interrupt service routine (ISR)**, and the **dispatch latency**.
:::

:::definition{#interrupt-latency term="Interrupt latency" depth="standard"}
The **interrupt latency** is the time from the arrival of an interrupt at the CPU to the start of the
routine that services it. In that time the CPU finishes the instruction it was executing, recognises the
interrupt and its type, and saves the state of whatever was running. A big contributor is how long the
kernel keeps interrupts **disabled** while it updates its own data structures; hard real-time kernels keep
those windows very short.
:::

:::definition{#dispatch-latency-rt term="Dispatch latency, conflict phase and dispatch phase" depth="standard"}
The **dispatch latency** is the time the dispatcher needs to stop one process and start another (Lesson 1
introduced it). In a real-time setting it has two phases. The **conflict phase** is the time spent
(1) preempting any process that is running in the kernel and (2) making low-priority processes release
resources the high-priority task needs. The **dispatch phase** is the context switch itself. The conflict
phase is usually the longer one, and it shrinks dramatically if the kernel is **preemptible**: if a long
system call can be interrupted, the real-time task does not have to wait for it to finish.
:::

The animation follows one event through both kinds of kernel. The numbers are our own, in microseconds.

:::viz{#latency-viz spec="os-rt-latency" mode="animate" depth="standard"}
:::

:::theorem{#latency-sum name="Event latency adds up" depth="standard"}
For an event handled by a task that must be dispatched,

$$\text{event latency} = \text{interrupt latency} + \text{ISR time} + \underbrace{\text{conflict phase} + \text{dispatch phase}}_{\text{dispatch latency}}.$$
:::

:::proof{#latency-sum-proof of="latency-sum" depth="quick"}
The four intervals happen one after another on the same CPU, with no overlap and no gap: the ISR cannot
start before the interrupt is recognised, the dispatcher is invoked only after the ISR has made the task
ready, and the switch happens only after the conflicts are resolved. So the total time from the event to
the task's first instruction is their sum.
:::

The practical lesson is that a real-time operating system needs two things from its kernel that an
ordinary kernel may not give: interrupts are disabled only for very short times, and the kernel can be
preempted. Linux became much more usable for real-time work once its kernel was made preemptible.

Why it matters in GATE: latency questions are pure addition of the named delays — our practice question
nx-os-02-06-q09 is exactly that. Common mistake: forgetting the conflict phase, or adding dispatch
latency twice. Dispatch latency = conflict phase + dispatch phase, once.

### Worked examples: latency

::::example{#ex-latency-sum level="easy" title="Adding up the delays" depth="quick"}
An interrupt takes 4 µs to reach its handler, the ISR runs for 3 µs, the conflict phase takes 6 µs and
the context switch takes 2 µs. What is the event latency? What is the dispatch latency?

:::step{why="Dispatch latency is both phases of the dispatcher's work."}
Dispatch latency $= 6 + 2 = 8$ µs.
:::

:::step{why="Event latency adds the interrupt latency and the ISR before it."}
Event latency $= 4 + 3 + 8 = 15$ µs.
:::

:::answer
Event latency 15 µs, of which 8 µs is dispatch latency. These are the numbers in the animation's top
timeline.
:::
::::

::::example{#ex-latency-budget level="medium" title="Does a preemptible kernel save the deadline?" depth="standard"}
A motor controller must start reacting within 40 µs of a sensor interrupt. Interrupt latency is 8 µs, the
ISR takes 6 µs and a context switch takes 4 µs. In the old kernel the longest stretch of non-preemptible
kernel code is 30 µs, so the conflict phase can be that long. In a preemptible kernel the conflict phase
is at most 5 µs. Is the deadline met in each case?

:::step{why="Worst-case event latency in the old kernel: every delay at its maximum."}
$8 + 6 + 30 + 4 = 48$ µs, which is more than 40 µs.
:::

:::step{why="The preemptible kernel changes only the conflict phase."}
$8 + 6 + 5 + 4 = 23$ µs, which is within 40 µs.
:::

:::answer
The old kernel can miss the deadline by 8 µs in the worst case; the preemptible kernel meets it with
17 µs to spare. For hard real time we always plan with **worst-case** values, never averages.
:::
::::

:::viz{#latency-budget-viz spec="os-rt-latency-budget" mode="animate" depth="standard"}
:::

## The periodic task model

Think of a school bell that rings every period, and a fixed amount of homework each bell. If the
homework always fits between two bells, the class is fine forever; if not, it falls behind more every
bell. That is the periodic task model: regular releases, fixed work, and a deadline at the next bell.
Almost all real-time scheduling theory uses this one simple model. It is the model of both GATE questions.

:::definition{#periodic-task term="Periodic task: period, execution time, deadline" depth="standard"}
A **periodic task** $T_i$ is described by three numbers:

- its **period** $p_i$: a new **job** (an instance) of the task is released every $p_i$ time units, at
  $0, p_i, 2p_i, \dots$;
- its **execution time** $t_i$ (also written $C_i$): the CPU time each job needs, in the worst case;
- its **relative deadline** $d_i$: each job must finish within $d_i$ of its release.

These satisfy $0 \le t_i \le d_i \le p_i$. In this lesson, as in most textbook and exam questions, the
deadline equals the period (an **implicit deadline**): each job must finish before the next job of the
same task is released.
:::

:::definition{#utilisation-rt term="Utilisation of a task and of a set" depth="standard"}
The **utilisation** of task $T_i$ is $U_i = t_i / p_i$, the fraction of the CPU it needs in the long run.
The utilisation of a task set is the sum $U = \sum_i t_i / p_i$.
:::

Why it matters in GATE: every real-time question is decided by one number, $U = \sum t_i/p_i$. Compute
it first, always. Common mistake: dividing the other way, $p_i/t_i$.

:::definition{#hyperperiod term="Hyperperiod" depth="standard"}
The **hyperperiod** $H$ of a task set is the least common multiple of the periods. At time $H$ all tasks
release a job together again, exactly as at time 0, so for tasks that all start at 0 the schedule from
$H$ onwards repeats the schedule from 0. Simulating $[0, H)$ therefore shows everything that will ever
happen.
:::

The animation shows one task with period 5 and execution time 2 over three periods.

:::viz{#periodic-viz spec="os-rt-periodic" mode="animate" depth="standard"}
:::

Our scheduling model throughout the lesson: one CPU, preemption allowed at any instant, context switches
free, tasks independent (no shared locks) and all released together at time 0. Each of these can be
relaxed in advanced courses, and real systems add a little to each $t_i$ to pay for the switches.

:::theorem{#u-necessary name="U ≤ 1 is necessary" depth="standard"}
If a periodic task set with implicit deadlines has $U > 1$, then no scheduler on one CPU can meet every
deadline.
:::

:::proof{#u-necessary-proof of="u-necessary" depth="standard"}
Look at the interval $[0, H)$. Task $T_i$ releases $H/p_i$ jobs in it, each with its deadline at or before
$H$, so all of them must be finished by $H$. Together they need $(H/p_i)\,t_i$ units of CPU. The whole set
needs $\sum_i (H/p_i)\,t_i = H \cdot U$ units in an interval of length $H$. If $U > 1$ this is more than
$H$, and one CPU cannot supply it. Some job must be late.
:::

So $U \le 1$ is the first and simplest test. The interesting question is the converse: if $U \le 1$, can
we always meet every deadline, and with which algorithm? The answer depends on the algorithm, and that is
what the rest of the lesson is about.

### Worked examples: the model

::::example{#ex-util level="easy" title="Utilisation of a set" depth="quick"}
Three tasks have (period, execution time) = (10, 2), (15, 3) and (30, 6) ms. Find each task's utilisation
and the total.

:::step{why="U_i = t_i / p_i."}
$2/10 = 0.2$, $3/15 = 0.2$, $6/30 = 0.2$.
:::

:::step{why="The set's utilisation is the sum."}
$U = 0.6$.
:::

:::answer
$U = 0.6$: the tasks need 60 % of the CPU in the long run, leaving 40 % for anything else.
:::
::::

::::example{#ex-hyperperiod level="easy" title="Hyperperiod and job count" depth="quick"}
Periods are 4, 6 and 10. Find the hyperperiod and the number of jobs released in one hyperperiod.

:::step{why="The hyperperiod is the least common multiple of the periods."}
$4 = 2^2$, $6 = 2 \cdot 3$, $10 = 2 \cdot 5$, so $H = 2^2 \cdot 3 \cdot 5 = 60$.
:::

:::step{why="Task i releases H/p_i jobs in [0, H)."}
$60/4 + 60/6 + 60/10 = 15 + 10 + 6 = 31$ jobs.
:::

:::answer
$H = 60$ with 31 jobs. Hyperperiods grow quickly when periods share few factors: that is why designers
like periods such as 5, 10, 20, 40.
:::
::::

:::viz{#hyper-viz spec="os-rt-hyper" mode="animate" depth="standard"}
:::

::::example{#ex-overload level="medium" title="A set with U above 1" depth="standard"}
Tasks A (period 2, time 1) and B (period 3, time 2). Show directly that a deadline must be missed.

:::step{why="Compute the utilisation."}
$U = 1/2 + 2/3 = 7/6 \approx 1.167 > 1$.
:::

:::step{why="Count the demand in one hyperperiod, H = lcm(2, 3) = 6."}
A releases 3 jobs (3 units), B releases 2 jobs (4 units): 7 units of work, all due by time 6.
:::

:::answer
Seven units of work cannot fit into six units of time, so some job is late under every scheduler. (In
our simulator, RMS drops B's first job at time 3 and EDF drops B's second job at time 6.)
:::
::::

:::viz{#overload-viz spec="os-rt-overload" mode="animate" depth="standard"}
:::

:::note{#recap-model title="Recap" depth="quick"}
A periodic task is (period $p$, execution time $t$, deadline $d = p$). Utilisation $U = \sum t_i/p_i$.
The schedule repeats every hyperperiod $H = \operatorname{lcm}(p_i)$. $U \le 1$ is necessary for any
scheduler.
:::

## Priority-based scheduling for real time

Think of an emergency room: the patient with the most urgent problem is treated now, not the one who
arrived first. The triage nurse re-ranks everyone as new patients arrive. That is preemptive,
priority-based scheduling — and a real-time scheduler is the triage nurse of the CPU. The most
important feature of a real-time scheduler is that it is **preemptive and priority-based**: the
moment a more important task becomes ready, it takes the CPU. Silberschatz notes that this alone gives
only **soft** real-time behaviour; a hard real-time system must also prove, before it starts, that all
deadlines will be met. That proof needs a rule for the priorities and a test for the task set. The two
classic answers are RMS and EDF.

:::definition{#admission-control term="Admission control" depth="standard"}
**Admission control** is the scheduler's right to say no. A new task announces its period, execution time
and deadline; the scheduler runs a **schedulability test** on the set it would have with the new task. If
every deadline (of the new task and of all existing ones) can still be guaranteed, the task is
**admitted**; otherwise it is **rejected**, and the existing tasks keep their guarantees. A general-purpose
scheduler admits everybody and lets things slow down; a hard real-time scheduler cannot.
:::

Why it matters in GATE: admission questions are solved in three checks — is $U > 1$ (refuse), does the
Liu–Layland bound pass (admit), otherwise run the exact test. Common mistake: admitting a task because
$U \le 1$; that is EDF's test, not a guarantee for fixed priorities.

## Rate-monotonic scheduling (RMS)

:::intuition{#rms-intuition title="The task that comes back soonest goes first" depth="standard"}
Suppose one task must run every 4 ms and another every 12 ms. The 4 ms task has very little room: its
whole job must fit in a 4 ms window. The 12 ms task has a long window and can afford to be interrupted a
few times. So give the frequent task the higher priority. That is the whole idea of rate-monotonic
scheduling: the higher a task's **rate** (the shorter its period), the higher its priority.
:::

:::definition{#rms term="Rate-monotonic scheduling (RMS)" depth="standard"}
**Rate-monotonic scheduling** is preemptive, fixed-priority scheduling of periodic tasks in which each
task's priority is the inverse of its period: the **shorter the period, the higher the priority**. Every
job of a task has the same priority (it is **static**). Whenever a job is released or finishes, the CPU
goes to the highest-priority job that is ready, preempting a lower-priority job if needed. Ties between
equal periods are broken arbitrarily (we break them by the order the tasks are listed).
:::

Note what RMS does **not** look at: neither execution times nor how close a deadline is. Only periods.

Why it matters in GATE: the 2015 question says "priority is the inverse of the period" — that sentence is
RMS, and the whole question is one timeline. Common mistake: ranking by shortest execution time (SJF
thinking) or by nearest deadline right now (EDF). Compare **periods**, once, before anything runs.

Here is our first task set, which we call **Set A**: T1 (period 4, time 1), T2 (period 6, time 2), T3
(period 12, time 3). Its utilisation is $1/4 + 2/6 + 3/12 = 0.833$ and its hyperperiod is 12.

:::viz{#rms-viz spec="os-rt-rms" mode="animate" depth="standard"}
:::

:::table{#rms-table title="Set A under RMS: every job of one hyperperiod" depth="standard"}
| Job | Released | Deadline | Runs | Finishes | On time? |
|:--|--:|--:|:--|--:|:--|
| T1.1 | 0 | 4 | 0–1 | 1 | yes |
| T2.1 | 0 | 6 | 1–3 | 3 | yes |
| T3.1 | 0 | 12 | 3–4, 5–6, 9–10 | 10 | yes |
| T1.2 | 4 | 8 | 4–5 | 5 | yes |
| T2.2 | 6 | 12 | 6–8 | 8 | yes |
| T1.3 | 8 | 12 | 8–9 | 9 | yes |
| idle | | | 10–12 | | |
:::

T3's job is preempted twice, by T1.2 at 4 and by T2.2 at 6, yet it still finishes at 10, two units before
its deadline. Ten units of the twelve are busy: $10/12 = 0.833$, the utilisation, as it must be.

:::trick{#rms-procedure title="How to draw any RMS (or fixed-priority) timeline" depth="standard"}
1. Sort the tasks by period: shortest period = highest priority. (If the question gives priorities
   directly, use them.)
2. Mark every release time of every task on the time axis: $0, p_i, 2p_i, \dots$. These, and the
   moments a job finishes, are the only times a decision can change.
3. At each such time, run the highest-priority job that is released and unfinished. A newly released
   higher-priority job **preempts** the running one immediately.
4. Keep a small table of how much each unfinished job still needs. A job is late if it is unfinished at
   its deadline (the next release of its task).
5. For a yes/no schedulability answer, simulate to the hyperperiod; for "when does job X finish", simulate
   just until it does.
:::

:::trick{#trick-stop-early title="Stop the simulation early" depth="standard"}
For "when does job X finish?" you never need the hyperperiod — stop the timeline the moment X completes and
read the clock. *Worked use*: in the [2015 walkthrough](#pyq2015-viz), T3's first job completes at 12 and
the timeline stops at 13; the hyperperiod lcm(3, 7, 20) = 420 is never needed. The other direction still
holds: for a yes/no schedulability answer you must simulate the whole hyperperiod (or use response-time
analysis), because a late miss can hide near its end.
:::

### The GATE 2015 question

GATE asked exactly this kind of timeline in 2015. Three tasks with periods 3, 7 and 20 ms and execution
times 1, 2 and 4 ms all arrive "at the beginning of the 1st millisecond", which is time 0. "The priority
of each task is the inverse of its period" is the definition of RMS. The question asks when the first job
of the lowest-priority task, T3, completes. Watch the walkthrough first, then try it in the practice
question nx-os-02-06-q02.

:::viz{#pyq2015-viz spec="os-rt-pyq2015" mode="animate" depth="standard"}
:::

This PYQ tests the RMS timeline procedure on the given periods — revise the [RMS definition](#rms) and
the [walkthrough scene](#pyq2015-viz) above if you got a different completion time.

:::pyq{id="cse-2015-1-cs-46" tests="rms,rms-procedure,pyq2015-viz,ex-rms-pyqlike" depth="standard"}
:::

:::trap{#trap-ms-convention title="Reading 'the end of the k-th millisecond'" depth="quick"}
GATE wrote times as millisecond slots: "the beginning of the 1st millisecond" is $t = 0$ and "the end of
the 12th millisecond" is $t = 12$. Do not add or subtract 1. Draw the axis from 0 as usual and read the
completion time off it.
:::

### Worked examples: RMS timelines

::::example{#ex-rms-priorities level="easy" title="Assigning RMS priorities" depth="quick"}
Tasks A, B, C have periods 25, 10 and 40 ms and execution times 5, 2 and 10 ms. Give the RMS priority
order and the utilisation.

:::step{why="RMS ranks by period only: shortest first."}
B (10) > A (25) > C (40).
:::

:::step{why="Sum t/p."}
$U = 5/25 + 2/10 + 10/40 = 0.2 + 0.2 + 0.25 = 0.65$.
:::

:::answer
Priorities B > A > C; $U = 0.65$. The execution times do not affect the order: C has the longest job and
the lowest priority only because its period is the longest.
:::
::::

::::example{#ex-rms-pyqlike level="gate" title="When does the slowest task finish? (GATE 2015 style)" depth="standard"}
T1 (period 4, time 1), T2 (period 5, time 2) and T3 (period 20, time 5) are all released at 0 and
scheduled by preemptive RMS. When does the first job of T3 complete?

:::step{why="Priorities by period: T1 > T2 > T3. Releases: T1 at 0, 4, 8, 12, 16; T2 at 0, 5, 10, 15."}
T1 0–1, T2 1–3, T3 3–4 (T3 has 1 of 5 done).
:::

:::step{why="T1 is released at 4 and preempts; T2 is released at 5 and runs after it."}
T1 4–5, T2 5–7, T3 7–8 (2 done).
:::

:::step{why="T1 at 8; T3 continues at 9 until T2 is released at 10."}
T1 8–9, T3 9–10 (3 done), T2 10–12, T1 12–13.
:::

:::step{why="Nothing else is ready from 13 until T2's release at 15."}
T3 13–15 (5 done).
:::

:::answer
T3's first job completes at 15. Check: by time 15 the CPU has done T1's 4 jobs (4), T2's 3 jobs (6) and
T3's 5 units, $4 + 6 + 5 = 15$, with no idle time.
:::
::::

:::viz{#rms-ex-viz spec="os-rt-rms-ex" mode="animate" depth="standard"}
:::

## When is RMS guaranteed to work? The Liu–Layland bound

Think of a lift with a weight limit. If the passengers together weigh more than the limit, someone is
left behind no matter how you arrange them; if they weigh less, you still cannot promise a ride unless
the arrangement is safe. Simulating the timeline is like arranging passengers one by one — exact but
slow when the hyperperiod is long. Liu and Layland (1973) found a test that needs only the total weight,
the utilisation.

:::theorem{#ll-bound name="Liu–Layland bound" depth="standard"}
A set of $n$ independent periodic tasks with implicit deadlines is schedulable by rate-monotonic
scheduling if

$$U = \sum_{i=1}^{n} \frac{t_i}{p_i} \;\le\; n\left(2^{1/n} - 1\right).$$
:::

Why it matters in GATE: this one inequality answers "is this set RMS-schedulable?" without a timeline —
the numbers 0.828 (n = 2) and 0.780 (n = 3) are the ones examiners expect you to know. Common mistake:
saying "U above the bound means RMS fails"; the bound is sufficient, not necessary.

:::table{#ll-values title="The bound for small n" depth="standard"}
| $n$ | $n(2^{1/n} - 1)$ |
|--:|--:|
| 1 | 1.000 |
| 2 | 0.828 |
| 3 | 0.780 |
| 4 | 0.757 |
| 5 | 0.743 |
| 6 | 0.735 |
| $\infty$ | $\ln 2 \approx 0.693$ |
:::

:::viz{#bound-viz spec="os-rt-bound" mode="animate" depth="standard"}
:::

The bound falls as $n$ grows, but never below $\ln 2$. A handy consequence: **any** task set with
$U \le 0.693$ is RMS-schedulable, however many tasks it has.

:::trick{#trick-ln2 title="The 0.693 shortcut" depth="standard"}
Memorise $\ln 2 \approx 0.693$: whatever the number of tasks, $U \le 0.693$ guarantees RMS works, no
timeline needed. *Worked use*: tasks (10, 2), (15, 3), (30, 6) give $U = 0.6 \le 0.693$, so the set is
RMS-schedulable immediately — that is exactly worked example [ex-below-bound](#ex-below-bound) below,
answered in one line instead of a simulation.
:::

:::derivation{#ll-limit of="ll-bound" depth="standard"}
**Why the limit is ln 2.** Write $x = 1/n$. Then $n(2^{1/n} - 1) = \dfrac{2^{x} - 1}{x}$. As $n \to \infty$,
$x \to 0$, and this fraction tends to the derivative of $2^x$ at $x = 0$, which is $\ln 2 \cdot 2^0 = \ln 2$.
Because $2^x = e^{x \ln 2} = 1 + x\ln 2 + \tfrac{(x \ln 2)^2}{2} + \dots$, the fraction is
$\ln 2 + \tfrac{x (\ln 2)^2}{2} + \dots$, slightly above $\ln 2$ for every finite $n$ and decreasing
towards it.
:::

Where does $n(2^{1/n} - 1)$ come from? The full proof is long, but the two-task case shows the idea
clearly.

:::derivation{#ll-two-tasks of="ll-bound" depth="deep"}
**The bound for two tasks.** Take T1 (period $p_1$, time $c_1$) and T2 (period $p_2$, time $c_2$) with
$p_1 < p_2 < 2p_1$, so T1 has the higher priority and releases exactly two jobs, at $0$ and $p_1$, before
T2's deadline $p_2$. (Liu and Layland show that larger ratios $p_2/p_1$ are never worse, so this case
gives the bound.) We look for task sets that **just fit**: T2 meets its deadline, but any increase in an
execution time would make it miss. The smallest utilisation among such sets is the bound, because any set
below it has room to spare.

*Case 1:* T1's second job finishes before $p_2$, that is $c_1 \le p_2 - p_1$. Then in $[0, p_2)$ T1 takes
$2c_1$ and T2 can take the rest: $c_2 = p_2 - 2c_1$, and

$$U = \frac{c_1}{p_1} + \frac{p_2 - 2c_1}{p_2} = 1 + c_1\left(\frac{1}{p_1} - \frac{2}{p_2}\right).$$

Since $p_2 < 2p_1$, the bracket is negative, so $U$ falls as $c_1$ grows: the smallest value is at
$c_1 = p_2 - p_1$.

*Case 2:* $c_1 \ge p_2 - p_1$. T1's second job then fills $[p_1, p_2)$ completely, so T2 must finish
before $p_1$: $c_2 = p_1 - c_1$, and

$$U = \frac{c_1}{p_1} + \frac{p_1 - c_1}{p_2} = \frac{p_1}{p_2} + c_1\left(\frac{1}{p_1} - \frac{1}{p_2}\right),$$

which grows with $c_1$, so again the smallest value is at $c_1 = p_2 - p_1$.

*The minimum.* Put $c_1 = p_2 - p_1$ and $r = p_2/p_1 \in (1, 2)$. Then $c_1/p_1 = r - 1$ and
$c_2/p_2 = (2 - r)/r$, so

$$U(r) = r - 1 + \frac{2}{r} - 1 = r + \frac{2}{r} - 2.$$

Its derivative $1 - 2/r^2$ is zero at $r = \sqrt 2$, giving
$U = \sqrt 2 + \sqrt 2 - 2 = 2(\sqrt 2 - 1) \approx 0.828$, which is the formula at $n = 2$. Our check
script confirms this by brute force: over thousands of integer task pairs that just fit, the smallest
utilisation is 0.828 to three places.
:::

### Sufficient, not necessary

The Liu–Layland test has a one-way arrow. If $U$ is at or below the bound, RMS **will** meet every
deadline. If $U$ is above the bound, the test **says nothing**: the set may still be schedulable. The
bound is a worst case over all possible periods, and most real periods are kinder than the worst case.

:::theorem{#ll-sufficient name="The bound is sufficient but not necessary" depth="standard"}
There are task sets with $U > n(2^{1/n} - 1)$ that RMS schedules without any missed deadline.
:::

:::proof{#ll-sufficient-proof of="ll-sufficient" depth="standard"}
Set A is one. It has $n = 3$ and $U = 0.833 > 0.780$, yet the RMS simulation over its whole hyperperiod
$[0, 12)$ (the timeline and the table above) shows every job finishing on time. Since the schedule
repeats every 12 units, no deadline is ever missed.
:::

::::example{#ex-above-bound level="gate" title="Above the bound, yet schedulable" depth="standard"}
Is Set A, T1 (4, 1), T2 (6, 2), T3 (12, 3), schedulable by RMS? First try the Liu–Layland test, then
settle the question by simulating to the hyperperiod.

:::step{why="Quick test: compare U with the bound for n = 3."}
$U = 0.25 + 0.333 + 0.25 = 0.833$; the bound is $3(2^{1/3} - 1) = 0.780$. Since $0.833 > 0.780$, the
test is inconclusive.
:::

:::step{why="The schedule repeats every lcm(4, 6, 12) = 12, so [0, 12) is enough."}
T1 0–1, T2 1–3, T3 3–4, T1 4–5, T3 5–6, T2 6–8, T1 8–9, T3 9–10, idle 10–12.
:::

:::step{why="Compare each job's finish with its deadline (its task's next release)."}
T1's jobs finish at 1, 5, 9 (deadlines 4, 8, 12); T2's at 3 and 8 (deadlines 6, 12); T3's at 10
(deadline 12). All on time.
:::

:::answer
Yes. Set A is RMS-schedulable although its utilisation 0.833 is above the bound 0.780. The bound is a
sufficient condition only; when it fails, simulate (or use the exact test below) before saying "no".
:::
::::

::::example{#ex-below-bound level="easy" title="Below the bound: no simulation needed" depth="quick"}
Tasks (10, 2), (15, 3), (30, 6) from the earlier example have $U = 0.6$. Are they RMS-schedulable?

:::step{why="n = 3, so the bound is 0.780."}
$0.6 \le 0.780$.
:::

:::answer
Yes, guaranteed by the Liu–Layland theorem, with no timeline needed. (Here even $U \le \ln 2 = 0.693$
holds.)
:::
::::

::::example{#ex-harmonic level="medium" title="Harmonic periods reach 100 %" depth="standard"}
Tasks (5, 2), (10, 3), (20, 5): each period divides the next. Is the set RMS-schedulable?

:::step{why="Utilisation and the bound for n = 3."}
$U = 0.4 + 0.3 + 0.25 = 0.95 > 0.780$: the quick test is inconclusive.
:::

:::step{why="Simulate to the hyperperiod lcm(5, 10, 20) = 20."}
T1 0–2, T2 2–5, T1 5–7, T3 7–10, T1 10–12, T2 12–15, T1 15–17, T3 17–19, idle 19–20.
:::

:::step{why="Check deadlines."}
T1 finishes at 2, 7, 12, 17 (deadlines 5, 10, 15, 20); T2 at 5 and 15 (deadlines 10, 20); T3 at 19
(deadline 20).
:::

:::answer
Yes, at 95 % utilisation. When the periods are **harmonic** (each divides the next), RMS can in fact use
the CPU up to 100 %: the worst case behind the Liu–Layland bound needs periods that do not divide each
other.
:::
::::

:::viz{#harmonic-viz spec="os-rt-harmonic" mode="animate" depth="standard"}
:::

### An exact test for fixed priorities

For readers who want a test that is both quick and exact, Liu and Layland also proved the fact that makes
our simulations valid.

:::theorem{#critical-instant name="Critical instant" depth="deep"}
Under fixed-priority preemptive scheduling, a job of task $T_i$ has its longest response time when it is
released at the same moment as a job of every higher-priority task. So if every task's **first** job
meets its deadline when all tasks start together at time 0, every job of every task meets its deadline.
:::

The first job's finish time can be computed without a timeline by **response-time analysis**. With tasks
numbered in priority order, the response time $R_i$ of $T_i$ is the smallest solution of

$$R_i = t_i + \sum_{j < i} \left\lceil \frac{R_i}{p_j} \right\rceil t_j ,$$

because in a window of length $R_i$ starting at 0, the higher-priority task $T_j$ releases
$\lceil R_i/p_j \rceil$ jobs and each takes $t_j$. Start with $R_i = t_i + \sum_{j<i} t_j$ and repeat
until the value stops changing; the task is safe if the result is at most its deadline.

::::example{#ex-rta level="gate" title="Response-time analysis on Set A" depth="standard"}
Compute the worst-case response time of T3 in Set A: T1 (4, 1), T2 (6, 2), T3 (12, 3).

:::step{why="Start with T3's own time plus one job of each higher-priority task."}
$R = 3 + 1 + 2 = 6$.
:::

:::step{why="In a window of 6, T1 releases ⌈6/4⌉ = 2 jobs and T2 ⌈6/6⌉ = 1."}
$R = 3 + 2 \cdot 1 + 1 \cdot 2 = 7$.
:::

:::step{why="Window 7: ⌈7/4⌉ = 2, ⌈7/6⌉ = 2."}
$R = 3 + 2 + 4 = 9$.
:::

:::step{why="Window 9: ⌈9/4⌉ = 3, ⌈9/6⌉ = 2."}
$R = 3 + 3 + 4 = 10$. Window 10: $\lceil 10/4 \rceil = 3$, $\lceil 10/6 \rceil = 2$, again 10: it has
stopped changing.
:::

:::answer
$R_3 = 10 \le 12$, the same finish time as in the simulation. T1 and T2 give $R_1 = 1$ and $R_2 = 3$.
Every task is safe, so Set A is schedulable.
:::
::::

:::viz{#rta-viz spec="os-rt-rta" mode="animate" depth="standard"}
:::

:::theorem{#rms-optimal name="RMS is optimal among fixed-priority schemes" depth="standard"}
For periodic tasks with implicit deadlines on one CPU, if **any** assignment of fixed priorities meets
all deadlines, the rate-monotonic assignment also does. (Liu and Layland, 1973.)
:::

So when RMS fails, no static priority order can do better. Only a scheduler whose priorities change from
job to job can.

:::note{#recap-rms title="Recap" depth="quick"}
RMS: fixed priority, shorter period wins, preemptive. Guaranteed if $U \le n(2^{1/n}-1)$ (0.828 for two
tasks, 0.780 for three, never below 0.693). Above the bound, simulate to the hyperperiod or use
response-time analysis; the set may still be fine.
:::

## Where RMS fails

Imagine two cashiers: one serves only milk buyers (frequent, quick), the other everyone else. The milk
cashier always wins because milk buyers come more often — even when an everyone-else customer is about to
miss their train. That is RMS with the wrong instinct: it ranks by frequency, never by urgency. RMS can
fail even when $U \le 1$, because it ignores urgency. Our **Set B** has only two tasks: T1
(period 5, time 2) and T2 (period 7, time 4). Its utilisation is $2/5 + 4/7 = 34/35 \approx 0.971$, below
1 but above the two-task bound 0.828.

:::viz{#rms-miss-viz spec="os-rt-rms-miss" mode="animate" depth="standard"}
:::

::::example{#ex-rms-miss level="medium" title="RMS misses a deadline at U = 0.971" depth="standard"}
Draw Set B, T1 (5, 2) and T2 (7, 4), under RMS until T2's first deadline. Does T2's first job finish by 7?

:::step{why="T1 has the shorter period, so T1 > T2."}
T1 0–2, then T2 2–5 (3 of its 4 units).
:::

:::step{why="T1's second job is released at 5 and preempts T2."}
T1 5–7.
:::

:::step{why="At 7 T2's first job still needs 1 unit, and its deadline is 7."}
T2.1 misses its deadline.
:::

:::answer
No: T2's first job misses its deadline at 7 by one unit. At time 5 RMS preferred T1 (deadline 10) over
T2 (deadline 7) only because T1's period is shorter. Running T2 first would have finished it at 6 and
still let T1 finish by 8, well before 10.
:::
::::

## Earliest deadline first (EDF)

:::intuition{#edf-intuition title="Do the homework that is due first" depth="standard"}
A student with three assignments, due on Tuesday, Thursday and next Monday, works on the Tuesday one
first, whatever the subject. When a new assignment arrives that is due tomorrow, she switches to it. That
is earliest deadline first: urgency, not habit, decides what to work on now.
:::

:::definition{#edf term="Earliest deadline first (EDF)" depth="standard"}
**Earliest deadline first** is preemptive, **dynamic-priority** scheduling: at every moment the ready job
with the earliest **absolute deadline** (release time + relative deadline) runs. When a job is released
whose absolute deadline is earlier than that of the running job, it preempts it. Priorities belong to
jobs, not tasks: two jobs of the same task can rank differently against another task. Ties may be broken
any way; we let the running job continue.
:::

EDF does not need the tasks to be periodic, nor the execution time to be the same for every job: a task
only has to announce its deadline when it becomes runnable.

Why it matters in GATE: "$U \le 1$" is the **exact** schedulability test for EDF — if a question says EDF
and gives you the tasks, one fraction decides it. Common mistake: applying $U \le 1$ to RMS, where it
only says "not impossible". Here is Set B again, this time under EDF,
over its whole hyperperiod $\operatorname{lcm}(5, 7) = 35$.

:::viz{#edf-viz spec="os-rt-edf" mode="animate" depth="standard"}
:::

:::theorem{#edf-bound name="EDF is schedulable exactly when U ≤ 1" depth="standard"}
A set of independent periodic tasks with implicit deadlines on one CPU is schedulable by preemptive EDF
**if and only if** $U \le 1$.
:::

:::proof{#edf-bound-proof of="edf-bound" depth="deep"}
*Only if*: by the theorem "U ≤ 1 is necessary", no scheduler at all can manage $U > 1$.

*If*: suppose $U \le 1$ but some job misses its deadline, and let $t$ be the first missed deadline. Let
$t_0 < t$ be the last moment before $t$ at which the CPU was either idle or running a job whose deadline
is **after** $t$ (take $t_0 = 0$ if there is no such moment). Between $t_0$ and $t$ the CPU is always busy
with jobs whose deadlines are at most $t$. None of these jobs was waiting at $t_0$: if one had been,
EDF would have been running it (or another job due by $t$) just before $t_0$, not idling or running a job
due after $t$. So every job run in $[t_0, t)$ was released at or after $t_0$ and is due at or before $t$.
A task $T_i$ can have at most $\lfloor (t - t_0)/p_i \rfloor$ such jobs, since their release-to-deadline
windows of length $p_i$ must fit side by side inside $[t_0, t]$. Their total demand is at most

$$\sum_i \left\lfloor \frac{t - t_0}{p_i} \right\rfloor t_i \;\le\; (t - t_0) \sum_i \frac{t_i}{p_i} = (t - t_0)\,U \;\le\; t - t_0 .$$

But the CPU worked for the whole of $[t_0, t)$ on these jobs and still one of them was unfinished at $t$,
so their demand is **more** than $t - t_0$. This contradiction shows no deadline is missed.
:::

EDF is also **optimal** among all uniprocessor schedulers for independent preemptible jobs: if any
schedule meets every deadline, the EDF schedule does too (a result due to Dertouzos, 1974; Liu and Layland
proved it for periodic tasks). In theory, EDF can use 100 % of the CPU, while RMS is guaranteed only up
to the Liu–Layland bound.

### Worked examples: EDF

::::example{#ex-edf-setb level="medium" title="Set B under EDF" depth="standard"}
Schedule Set B, T1 (5, 2) and T2 (7, 4), by EDF up to time 14 and list each job's finish time and
deadline.

:::step{why="At 0: T1.1 is due at 5, T2.1 at 7. The earlier deadline runs first."}
T1.1 0–2, then T2.1 from 2.
:::

:::step{why="At 5 T1.2 is released with deadline 10; T2.1's deadline 7 is earlier, so no preemption."}
T2.1 2–6 (finishes at 6 ≤ 7), then T1.2 6–8 (≤ 10).
:::

:::step{why="At 7 T2.2 is released (deadline 14). At 8 it is the only ready job; at 10 T1.3 arrives with deadline 15 > 14, so no preemption."}
T2.2 8–12 (≤ 14), T1.3 12–14 (≤ 15).
:::

:::answer
Finish times: T1.1 at 2, T2.1 at 6, T1.2 at 8, T2.2 at 12, T1.3 at 14, each before its deadline (5, 7,
10, 14, 15). The difference from RMS is the decision at time 5: EDF lets the more urgent T2 finish. Over
the full hyperperiod 35, all 12 jobs meet their deadlines and the CPU idles only from 34 to 35.
:::
::::

::::example{#ex-edf-test level="easy" title="EDF schedulability in one line" depth="quick"}
Tasks (8, 3), (12, 4), (24, 6). Are they schedulable by EDF? By the Liu–Layland test for RMS?

:::step{why="EDF needs only U ≤ 1."}
$U = 3/8 + 4/12 + 6/24 = 0.375 + 0.333 + 0.25 = 0.958 \le 1$: EDF-schedulable.
:::

:::step{why="The RMS bound for three tasks is 0.780."}
$0.958 > 0.780$: the quick RMS test is inconclusive.
:::

:::answer
EDF: yes. RMS: the bound cannot decide; the periods 8, 12, 24 are not all harmonic, so we would have to
simulate (our check script does: RMS happens to meet every deadline here too, with T3's first job
finishing at 23, one unit before its deadline 24).
:::
::::

::::example{#ex-overload-who level="gate" title="Who misses under overload?" depth="standard"}
Under overload ($U > 1$), compare who misses first under RMS and EDF for A (period 2, time 1) and
B (period 3, time 2).

:::step{why="RMS: A always has priority, so B gets only the gaps."}
A 0–1, B 1–2, A 2–3: at 3 B.1 still needs 1 and misses.
:::

:::step{why="EDF: deadlines A.1 = 2, B.1 = 3, A.2 = 4, B.2 = 6, A.3 = 6."}
A.1 0–1, B.1 1–3 (on time), A.2 3–4 (on time), then A.3 (released 4, deadline 6) ties with B.2
(deadline 6); A.3 runs 4–5 and B.2 runs 5–6 but needs 2: B.2 misses at 6.
:::

:::answer
Both miss, as they must at $U = 7/6$. Under RMS the victim is predictable: always the lowest-priority
task. Under EDF the miss can fall on any task, and in heavier overload EDF can make many jobs late in a
chain (each late job pushes the next one). This predictability under overload is one reason fixed
priorities are still common in practice.
:::
::::

:::table{#rms-vs-edf title="RMS and EDF side by side" depth="standard"}
| | RMS | EDF |
|:--|:--|:--|
| Priority | Fixed per task: shorter period = higher | Dynamic per job: earlier absolute deadline = higher |
| Guaranteed when (implicit deadlines) | $U \le n(2^{1/n}-1)$ (sufficient); exact test by simulation or response times | $U \le 1$ (necessary and sufficient) |
| Best possible? | Optimal among fixed-priority schemes | Optimal among all schemes on one CPU |
| Needs | Periodic tasks with known periods | Each job's deadline when it becomes ready |
| Overhead | Low: priorities set once; a plain priority queue | Higher: deadlines compared at run time |
| Overload | Lowest-priority tasks miss; the rest are safe | Misses can hit any task and cascade |
| GATE wording | "priority is the inverse of the period" | "job with the nearest deadline runs" |
:::

:::trap{#trap-rms-period title="RMS ranks by period, not by execution time or deadline" depth="quick"}
A common slip is to give the highest priority to the task with the **shortest execution time** (that is
SJF thinking) or the **nearest deadline right now** (that is EDF). RMS looks only at the period, once,
before anything runs. If two jobs are ready, compare their tasks' periods.
:::

:::trap{#trap-u-le-1-rms title="U ≤ 1 does not make a set RMS-schedulable" depth="quick"}
Set B has $U = 0.971 \le 1$ and RMS still misses. "U ≤ 1" is the exact test for **EDF**. For RMS it is
only necessary; the Liu–Layland bound is sufficient; between the two, simulate.
:::

## Admission control in action

Think of a hostel mess with a fixed number of seats: the warden lets a student in only if a seat is
free after counting — never on a promise. A hard real-time scheduler checks every newcomer before letting
it in. The animation runs an RMS system that uses the quick bound first and the exact test only when the
bound fails.

:::viz{#admission-viz spec="os-rt-admission" mode="animate" depth="standard"}
:::

::::example{#ex-admission level="gate" title="Five tasks ask to join" depth="standard"}
Tasks arrive in the order T1 (4, 1), T2 (6, 2), T3 (12, 3), T4 (24, 3), T5 (8, 1). An RMS system admits a
task if the Liu–Layland test passes, or else if the exact response-time test passes. Which are admitted?

:::step{why="T1 alone: U = 0.25 ≤ 1."}
Admitted by the bound.
:::

:::step{why="With T2: U = 0.583 ≤ 0.828."}
Admitted by the bound.
:::

:::step{why="With T3: U = 0.833 > 0.780, so use the exact test."}
Response times 1, 3, 10 (each within its period): admitted.
:::

:::step{why="With T4: U = 0.958 > 0.757, exact test again."}
T4's response time: start $3 + 1 + 2 + 3 = 9$, then 13, 19, 22, 23, 23. $23 \le 24$: admitted.
:::

:::step{why="With T5: U = 0.958 + 0.125 = 1.083 > 1."}
No scheduler can fit it: rejected.
:::

:::answer
T1–T4 are admitted (U = 0.958); T5 is rejected. An EDF system would test only $U \le 1$ each time and
reach the same decisions here. Note how much the exact test buys: by the bound alone, T3 and T4 would have
been turned away.
:::
::::

:::trick{#trick-admission title="Admission in three checks" depth="standard"}
For a newcomer, run the checks in order and stop at the first answer: (1) is the new $U > 1$? refuse —
no scheduler can fit it; (2) is $U \le n(2^{1/n}-1)$? admit — the bound guarantees it; (3) otherwise run
response-time analysis (or simulate to the hyperperiod) and admit only if every response time fits its
deadline. *Worked use*: in [ex-admission](#ex-admission) above, T3 and T4 fail check (2) but pass check
(3), while T5 fails check (1) outright.
:::

::::check{#check-rms-edf title="Quick check" depth="quick"}
1. Two tasks have $U = 0.80$. Is the set RMS-schedulable without simulating?
2. Three tasks have $U = 0.90$. Is the set EDF-schedulable? Is it RMS-schedulable?
3. Under RMS, which task is the first to suffer in an overload?

:::answer
1. Yes: $0.80 \le 0.828$, the two-task bound. 2. EDF: yes, since $U \le 1$. RMS: the bound (0.780) cannot
decide; simulate to the hyperperiod. 3. The task with the longest period, which has the lowest priority.
:::
::::

## Proportional-share scheduling

Think of a pizza cut into 100 slices: a user who holds 30 slices is guaranteed 30 % of the pizza, no
matter how many friends they bring. Not every application needs deadlines; some need a **guaranteed
fraction** of the CPU, such as 20 % for a media player whatever else is running. Proportional-share
schedulers provide that.

:::definition{#proportional-share term="Proportional-share scheduling" depth="standard"}
In **proportional-share scheduling** the scheduler has $T$ shares in total and gives each application
$N_i$ of them. An application with $N_i$ shares is guaranteed $N_i/T$ of the processor time. It works with
**admission control**: a new application asking for more shares than are still free is refused.
:::

Two well-known ways to implement shares are described in OSTEP. In **lottery scheduling** each process
holds tickets, and at each time slice the scheduler draws a random ticket; the holder runs. Over many
slices each process gets CPU time in proportion to its tickets. **Stride scheduling** is the deterministic
version: each process advances a counter by a step inversely proportional to its tickets, and the process
with the smallest counter runs next, giving exact proportions over short intervals.

Tanenbaum describes two close relatives. **Guaranteed scheduling** makes a promise per user or process
("with $n$ users logged in, each gets $1/n$ of the CPU") and always runs whoever is furthest below its
promised share. **Fair-share scheduling** takes into account who owns each process: if user A has nine
processes and user B has one, a plain scheduler gives A 90 % of the CPU, but a fair-share scheduler can
give each **user** 50 %, and split each user's half among that user's processes.

:::definition{#fair-share term="Fair-share and guaranteed scheduling" depth="standard"}
**Guaranteed scheduling** promises each user (or process) a stated fraction of the CPU and enforces it by
running whoever has received the smallest fraction of its promise. **Fair-share scheduling** allocates
the CPU among **users or groups** rather than processes, so a user cannot get more CPU just by starting
more processes. Both are forms of proportional sharing: their goal is a guaranteed share, not low waiting
time.
:::

:::definition{#gang-scheduling term="Gang scheduling" depth="quick"}
**Gang scheduling** is a multiprocessor policy for the **threads** of one parallel program: all threads of
the group (the gang) are run at the same time on different CPUs, and are preempted together, so threads
that communicate with each other are never left waiting for a partner that is not running. It is a
thread-scheduling policy; the multiprocessor-scheduling lesson of this chapter treats it in full.
:::

::::example{#ex-shares level="easy" title="Admitting by shares" depth="quick"}
A system has $T = 100$ shares. A holds 40, B holds 25 and C holds 20. Application D asks for 20 shares.
Is it admitted? What is the most it could get?

:::step{why="Shares already promised."}
$40 + 25 + 20 = 85$; free: $100 - 85 = 15$.
:::

:::step{why="Admission control refuses any request larger than the free shares."}
$20 > 15$: refused.
:::

:::answer
D is refused; it could be admitted with up to 15 shares (15 % of the CPU). A gets 40 % and B 25 %,
whatever D does.
:::
::::

::::example{#ex-lottery level="medium" title="A lottery in the long run" depth="standard"}
A, B and C hold 60, 30 and 10 tickets. What is the probability that B wins a given draw? About how many of
50 time slices does B get?

:::step{why="Each ticket is equally likely to be drawn."}
$P(B) = 30 / (60 + 30 + 10) = 0.3$.
:::

:::step{why="The expected number of wins is the number of draws times the probability."}
$50 \times 0.3 = 15$.
:::

:::answer
0.3, and about 15 slices out of 50. "About": lottery scheduling is fair only on average; over a short
run B may get noticeably more or fewer. Stride scheduling removes that randomness.
:::
::::

:::viz{#stride-viz spec="os-rt-stride" mode="animate" depth="standard"}
:::

Why it matters in GATE: share questions are one division — tickets divided by total tickets. Common
mistake: computing the probability over only two of the three holders.

### The GATE 2007 question

The 2007 paper asked to match three scheduling algorithms with the kind of scheduling they serve. With the
definitions above it is a direct reading.

:::viz{#pyq2007-viz spec="os-rt-pyq2007" mode="animate" depth="standard"}
:::

This PYQ tests whether you know what each algorithm is *for* — revise the
[proportional-share definition](#proportional-share), the [RMS definition](#rms) and the
[gang scheduling definition](#gang-scheduling) above; no computation is needed.

:::pyq{id="cse-2007-cs-16" tests="gang-scheduling,rms,fair-share,proportional-share" depth="standard"}
:::

::::example{#ex-match level="easy" title="Matching policies to purposes" depth="quick"}
Match: (P) lottery scheduling, (Q) EDF, (R) gang scheduling, with (1) running the threads of one parallel
job together, (2) proportional share of the CPU, (3) dynamic-priority real-time scheduling.

:::step{why="Lottery gives each process CPU time in proportion to its tickets."}
P → 2.
:::

:::step{why="EDF's priorities change with each job's deadline."}
Q → 3.
:::

:::step{why="Gang scheduling co-schedules the threads of one program."}
R → 1.
:::

:::answer
P-2, Q-3, R-1. The same reasoning answers the 2007 question: gang → thread scheduling, rate monotonic →
real-time scheduling, fair share → guaranteed scheduling.
:::
::::

## Real-time scheduling in POSIX

Think of a highway with two express lanes and one local road: a car in an express lane is never held up
by local traffic, and among express cars the higher-numbered lane wins. POSIX (the standard interface of
Unix-like systems) defines two real-time scheduling classes in addition
to the normal time-sharing class, which Linux calls `SCHED_OTHER`.

:::definition{#sched-fifo-rr term="SCHED_FIFO and SCHED_RR" depth="standard"}
Both classes are **fixed-priority and preemptive**: a thread of higher real-time priority always preempts
one of lower priority, and any real-time thread runs before every `SCHED_OTHER` thread. They differ only
among threads of the **same** priority:

- **`SCHED_FIFO`**: first come, first served. A thread keeps the CPU until it blocks, yields, ends or is
  preempted by a higher priority; there is no time slicing.
- **`SCHED_RR`**: round robin. The same, except that a thread that has used up its time slice goes to the
  back of the queue for its priority.

On Linux the real-time priorities run from 1 (lowest) to 99 (highest). POSIX itself only requires at
least 32 levels, and programs should ask the system with `sched_get_priority_min` and
`sched_get_priority_max`.

Why it matters in GATE: remember that `SCHED_RR`'s time slice applies **only among equal priorities** —
a lower-priority thread never gets the CPU while a real-time thread is ready. Common mistake: thinking
RR round-robins across all priorities.
:::

:::viz{#fifo-rr-viz spec="os-rt-fifo-rr" mode="animate" depth="standard"}
:::

This small program asks the system for the priority ranges of the three classes:

```c
#include <sched.h>
#include <stdio.h>

int main(void) {
    struct { const char *name; int policy; } p[] = {
        {"SCHED_FIFO", SCHED_FIFO}, {"SCHED_RR", SCHED_RR}, {"SCHED_OTHER", SCHED_OTHER},
    };
    for (int i = 0; i < 3; i++)
        printf("%-12s priorities %d to %d\n", p[i].name,
               sched_get_priority_min(p[i].policy), sched_get_priority_max(p[i].policy));
    return 0;
}
```

On Linux it prints:

```text
SCHED_FIFO   priorities 1 to 99
SCHED_RR     priorities 1 to 99
SCHED_OTHER  priorities 0 to 0
```

`SCHED_OTHER` has a single static priority, 0: its threads are ordered by the normal time-sharing
scheduler instead. To make a thread real-time, a program sets the policy and priority in the thread's
attributes before creating it (on Linux this needs administrator rights, because a runaway `SCHED_FIFO`
thread can lock up a CPU):

```c
#include <pthread.h>
#include <sched.h>

static void *work(void *arg) { return arg; }

int start_rt_thread(pthread_t *tid) {
    pthread_attr_t attr;
    struct sched_param param = { .sched_priority = 50 };
    pthread_attr_init(&attr);
    pthread_attr_setinheritsched(&attr, PTHREAD_EXPLICIT_SCHED); /* use these settings, not the creator's */
    pthread_attr_setschedpolicy(&attr, SCHED_FIFO);
    pthread_attr_setschedparam(&attr, &param);
    int err = pthread_create(tid, &attr, work, NULL);            /* EPERM without the privilege */
    pthread_attr_destroy(&attr);
    return err;
}
```

Both programs are compiled by our check script; the first is also run, and its output must match the
listing above.

::::example{#ex-fifo-rr level="medium" title="FIFO and RR at the same priority" depth="standard"}
Threads X (6 ms) and Y (4 ms) have the same real-time priority and are both ready at 0, X first. Find
when each finishes under `SCHED_FIFO` and under `SCHED_RR` with a 2 ms slice.

:::step{why="FIFO: no time slicing among equals; X keeps the CPU until it ends."}
X 0–6, Y 6–10.
:::

:::step{why="RR: each thread runs at most 2 ms, then goes to the back of its priority's queue."}
X 0–2, Y 2–4, X 4–6, Y 6–8 (Y done), X 8–10 (X done).
:::

:::answer
FIFO: X at 6, Y at 10. RR: Y at 8, X at 10. The last finish is the same (10 ms of work); RR only
changes who waits. If a thread of priority 60 became ready during either run, it would preempt
immediately in both classes.
:::
::::

:::trap{#trap-fifo-starve title="A real-time thread can starve the whole system" depth="quick"}
A `SCHED_FIFO` thread in an endless loop never gives up the CPU to anything of lower priority, including
every normal process (and on a one-CPU machine, the shell you would use to kill it). Linux keeps a small
safety margin by default (real-time threads may use about 95 % of each second), but correct real-time
code must block or sleep regularly.
:::

## Priority inversion

Think of a single washroom in a hostel: the warden (high priority) is waiting for it, but the student
inside (low priority) is being argued with by a prefect (medium priority) standing in the corridor, so
the student cannot finish. The warden waits for the prefect too, through no fault of his own. Real tasks
share locks, and locks can break priority scheduling in exactly this surprising way.

:::definition{#inversion-def term="Priority inversion and priority inheritance" depth="standard"}
**Priority inversion** happens when a high-priority task waits for a lock held by a low-priority task,
and a medium-priority task (which does not need the lock) preempts the low one. The high task then waits
for the medium task too, although it has the higher priority. **Priority inheritance** fixes this: while
a low-priority task holds a lock that a higher-priority task is waiting for, it temporarily runs at that
higher priority, so medium tasks cannot preempt it; it drops back when it releases the lock.
:::

::::example{#ex-inversion level="gate" title="How long does the high task wait?" depth="standard"}
L (low) starts at 0, takes a lock and needs 3 ms inside it. H (high) arrives at 1, immediately needs the
lock, then runs 2 ms. M (medium) arrives at 2 and needs 5 ms, no lock. Find when H finishes without and
with priority inheritance.

:::step{why="Without inheritance: H blocks at 1, L resumes, but M (higher than L) preempts at 2."}
L 0–1, L 1–2, M 2–7, L 7–8 (releases the lock at 8), H 8–10.
:::

:::step{why="With inheritance: L runs at H's priority from 1, so M cannot preempt it."}
L 0–1, L 1–3 (releases at 3), H 3–5, M 5–10.
:::

:::answer
Without inheritance H finishes at 10 after being blocked for 7 ms (1 to 8), 5 of them by the unrelated M.
With inheritance H finishes at 5, blocked only 2 ms, the time L really needed. A well-known case of this
bug stopped the Mars Pathfinder lander's computer in 1997 until priority inheritance was switched on.
:::
::::

:::viz{#inversion-viz spec="os-rt-inversion" mode="animate" depth="standard"}
:::

## Common mistakes

- Ranking RMS priorities by execution time or by current deadline instead of by **period**.
- Forgetting that every release can **preempt**: a new job of a higher-priority task takes the CPU at
  once, even in the middle of another job.
- Saying "U ≤ 1, so RMS works". That is EDF's test. For RMS, $U \le n(2^{1/n} - 1)$ guarantees it; above
  that, simulate.
- Saying "U > bound, so RMS fails". The bound is sufficient, not necessary (Set A, harmonic sets).
- Simulating less than the hyperperiod (or less than the first deadline of the lowest-priority task) and
  declaring a set schedulable.
- Shifting times by one when a question speaks of "the beginning of the 1st millisecond" (that is 0) or
  "the end of the 12th millisecond" (that is 12).
- Confusing **soft** real time (preference only) with **hard** real time (guaranteed deadlines).
- Thinking `SCHED_RR` time slices let a lower-priority thread run: slices matter only among equal
  priorities.

## Practice

Our own questions in GATE formats.

:::practice{id="nx-os-02-06-q01" depth="standard"}
:::

:::practice{id="nx-os-02-06-q02" depth="standard"}
:::

:::practice{id="nx-os-02-06-q03" depth="standard"}
:::

:::practice{id="nx-os-02-06-q04" depth="standard"}
:::

:::practice{id="nx-os-02-06-q05" depth="standard"}
:::

:::practice{id="nx-os-02-06-q06" depth="standard"}
:::

:::practice{id="nx-os-02-06-q07" depth="standard"}
:::

:::practice{id="nx-os-02-06-q08" depth="standard"}
:::

:::practice{id="nx-os-02-06-q09" depth="standard"}
:::

:::practice{id="nx-os-02-06-q10" depth="standard"}
:::

:::practice{id="nx-os-02-06-q11" depth="standard"}
:::

:::practice{id="nx-os-02-06-q12" depth="standard"}
:::


## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **real-time** system must meet **deadlines**. **Hard**: a miss is a failure, so deadlines are
  guaranteed in advance. **Soft**: real-time work is only preferred.
- **Event latency** = interrupt latency + ISR + dispatch latency (conflict phase + dispatch phase). A
  preemptible kernel and short interrupt-off windows keep it small.
- A **periodic task** has period $p$, execution time $t$ and deadline $d$ (here $d = p$). Utilisation
  $U = \sum t_i/p_i$; $U \le 1$ is necessary. The schedule repeats every **hyperperiod**
  $\operatorname{lcm}(p_i)$, so simulating $[0, H)$ settles schedulability.
- **Admission control** admits a task only if all deadlines stay safe.
- **RMS**: fixed priority, shorter period = higher priority, preemptive; optimal among fixed priorities.
  Guaranteed if $U \le n(2^{1/n} - 1)$: 1, 0.828, 0.780, 0.757, 0.743, … → $\ln 2 \approx 0.693$. The bound
  is **sufficient, not necessary** (Set A: U = 0.833 > 0.780, still schedulable). Exact test: simulate the
  first jobs from a common start, or response-time analysis.
- **EDF**: dynamic priority, earliest absolute deadline first; schedulable **iff** $U \le 1$ (implicit
  deadlines); optimal on one CPU. Set B (U = 0.971) misses under RMS at 7 but not under EDF.
- **Proportional share** gives each application $N/T$ of the CPU (lottery, stride, guaranteed and
  fair-share scheduling). **Gang scheduling** runs a parallel program's threads together.
- POSIX **`SCHED_FIFO`** and **`SCHED_RR`**: fixed-priority preemptive classes (Linux: 1–99); RR adds a
  time slice among equal priorities. **Priority inheritance** prevents priority inversion.
:::
