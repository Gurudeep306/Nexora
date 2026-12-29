---
id: process-states
subject: os
chapter: processes
title: "Process states, the PCB and context switching"
order: 4
prerequisites: []
pyq_topics: [os/processes]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every transition, count, time and percentage is computed by content/gate-notes/_checks/os/oslib_c1_04.py and re-checked in ch1_l04_process-states.py (the POSIX demo is compiled with gcc there and its output asserted)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Ch. 3 (3.1.2 process state; 3.1.3 the PCB; 3.2 scheduling: queues, schedulers, context switch) and Ch. 5 (5.1.3 preemption and dispatch latency)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Sec. 2.1.3 (process states — note: Tanenbaum draws only three states, running/ready/blocked, and says so), Sec. 2.1.4 (implementation of processes: the PCB, the process table and the queues)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Ch. 3 (3.2 process states: the five-state model, the queue diagram, and the seven-state model with suspend; 3.3 process description: the PCB; 3.4 process control: process creation, process switching, mode switching)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Ch. 4 (the process abstraction: states incl. zombie, the process list/PCB) and Ch. 6 (limited direct execution: interrupt handling, saving/restoring context on a timer interrupt)."
  - "Hailperin, Operating Systems and Middleware (CC BY-SA), Ch. 2–3 (processes, process states, the scheduler and dispatching)."
  - "POSIX/Linux man pages (read(2), write(2), exit(2), wait(2), _exit(2)) and xv6 (MIT): proc.h states (UNUSED, EMBRYO, SLEEPING, RUNNABLE, RUNNING, ZOMBIE), swtch.S performing the register save/restore of a context switch, the scheduler loop."
  - "PYQs: src/gate/questions.json (cse-1996-a-18, cse-2002-b-66-a, cse-2009-cs-32, cse-2015-3-cs-1, cse-2020-cs-12, it-2006-cs-13, cse-2024-1-cs-15, cse-2024-2-cs-15, cse-2025-1-cs-19) with the verified solutions in src/gate/solutions; every key re-derived in ch1_l04_process-states.py."
updated: "2026-12-03"
---

You click "Print". The document app shows a small spinner, but your music plays on and the mouse still moves. The document app has clearly stopped working on the CPU. Nobody killed it either. A moment later it goes on by itself, as if nothing had happened.

So a process can be alive and yet not running. The OS needs a word for each such condition, and a rule for how a process gets from one to another.

:::why{#why-states}
- **The problem:** one CPU, a hundred living processes. At any instant 99 of them are *not* running. When the CPU becomes free, the OS must find the next one at once.
- **The obvious way:** keep all of them in one long list and go through it until one can run.
- **Where it hurts:** most are waiting for a key, a disk or the network. Giving them the CPU is useless, and checking all of them each time wastes the CPU itself.
- **The idea:** ask each process one question: *what are you waiting for?* Those waiting only for the CPU stand in one queue. Those waiting for something else stand elsewhere until it arrives.
:::

:::viz{#story-clinic-viz spec="os-story-clinic" mode="animate"}
:::

:::terms{#terms-states}
- **State:** the condition a process is in right now, such as running or waiting.
- **Transition:** a move from one state to another. Each has a cause.
- **Event:** something a process can wait for: a key press, a finished disk read, the end of a child.
- **Timer interrupt:** a hardware alarm that goes off every few milliseconds and hands the CPU to the kernel.
- **Queue:** a line in which processes wait. The one that came first is usually served first.
- **Swapping:** moving a whole process from memory to disk, and back later.
:::

:::world{#world-states}
- **`top` on Linux:** the column `S` shows the state: `R` running or ready, `S` sleeping (waiting), `Z` zombie. On a quiet machine almost every line says `S`.
- **An app that "does not respond":** often a process whose only thread waits for a slow disk or network.
- **Your phone's background apps:** they stay in memory, waiting, and cost almost no CPU until an event wakes them.
:::

## One patient's morning at the clinic

A clinic has one doctor (the CPU). Follow one patient, Asha, and notice *why* she moves each time.

1. **At the desk** Asha fills in a form. She is not yet a patient. (**New**)
2. **In the waiting room** she could go in at any moment. Only the doctor is missing. (**Ready**)
3. **With the doctor** she is being treated. Only one patient can be here. (**Running**)
4. **At the X-ray** she waits for a picture. Even if the doctor is free now, it would not help. (**Waiting**)
5. **The picture is ready.** Asha does *not* walk straight in, because somebody else is with the doctor. She goes back to the waiting room. (**Ready** again)
6. **She is treated and goes home.** (**Terminated**)

Step 5 is the one people get wrong, and the one GATE asks about. The end of the wait makes you *ready*, not *running*.

## Where this fits

- **You can already:** say what a process is made of: memory image, registers, PCB, from [Lesson 3](lesson:the-process).
- **What is still missing:** what happens to it over time, while it shares the CPU with others.
- **What comes next:** `fork`, `exec` and threads. Chapter 2 then answers the question left open here: *which* ready process goes first?

## The five states

You met the five rooms in the clinic. Here are their official names. Two of them are easy to confuse, so ask what is missing:

- **Ready:** has everything except the CPU.
- **Waiting (blocked):** lacks something else. Giving it the CPU would not help.

:::definition{#states5-def term="The five process states" depth="standard"}
Every process is always in exactly one of five states:

- **new** — the process is being created; the kernel has not finished setting it up;
- **ready** — the process is loaded in memory and could run, but the CPU is busy with another process; it waits in the **ready queue**;
- **running** — the process is on the CPU right now, executing instructions; on a uniprocessor exactly one process is running;
- **waiting** (also called **blocked**) — the process cannot run until some event happens (its I/O completes, a signal arrives, a semaphore is released); it waits in a **device queue**;
- **terminated** — the process has finished (or was killed); the kernel is reclaiming its resources.

Naming differs between books: Silberschatz calls the fourth state "waiting", Stallings "blocked", Tanenbaum draws only three states (running, ready, blocked) and says the others are bookkeeping; xv6 uses SLEEPING/RUNNABLE/RUNNING. **GATE uses ready, running, blocked/waiting, terminated — follow that.**
:::

:::viz{#states5-viz spec="os-process-states-5state" mode="animate" depth="standard"}
:::

:::note{#states5-gate title="Why it matters in GATE" depth="quick"}
Almost every "process states" PYQ is a state diagram with labelled arrows. The states' names vary (created/new, exit/terminated); the *edges* are what matter. **Common mistake:** inventing extra edges — e.g. blocked→running — that no real OS has.
:::

## The six transitions and what causes each

Each move between rooms has exactly one cause. Read the table with Asha in mind: who sends her from one room to the next, and why? The kernel makes most of the moves. The process itself causes only the ones that start at *running*.

:::table{#trans5-table title="The six transitions of the five-state model" depth="standard"}
| From → To | Name | Caused by | Who does it |
|:--|:--|:--|:--|
| new → ready | admit | long-term scheduler loads the job into memory | kernel (scheduler) |
| ready → running | dispatch | short-term scheduler picks it; dispatcher loads its PCB | kernel (dispatcher) |
| running → ready | preempt | timer interrupt (quantum over) or higher-priority arrival | kernel (interrupt handler) |
| running → waiting | I/O / event wait | the process itself requests I/O or waits for an event | the process (system call) |
| waiting → ready | event done | device interrupt: I/O complete, event occurred | kernel (interrupt handler) |
| running → terminated | exit | last instruction executed, or killed | kernel |
:::

:::viz{#life-viz spec="os-process-states-lifecycle" mode="animate" depth="standard"}
:::

The animation follows one process P through a whole life: admitted, dispatched, preempted by the timer, dispatched again, blocked on a `read()`, woken by the disk interrupt, dispatched once more, and finally terminated — eight state changes in all.

## Valid and invalid transitions at a glance

Five states could be joined by 20 arrows. Only six exist. Why so few? Because the others make no sense:

- **Waiting → running** would let a patient walk past the waiting room.
- **Ready → waiting** would need a process that asks for a disk read without executing an instruction.

So the six-arrow list is the whole rule, and every other pair is impossible.

:::viz{#transitions-viz spec="os-process-states-transitions" mode="animate" depth="standard"}
:::

**Try it: lead P through its life.** Tap the state it should go to next. If there is no such arrow, the figure says why.

:::machine{#fig-states spec="os-01-states" depth="quick"}
:::

- **Try waiting → running:** refused. When its data comes, P stands in the ready queue first.
- **Try ready → waiting:** refused. To ask for something, P has to execute an instruction, and for that it must be running.
- **Watch Q:** whenever P leaves the processor, Q gets it. That is why the states exist.
- **Memory is short:** two more states and five more arrows. You meet them in the seven-state model below.

The table lights up row by row: "yes" where a transition exists, "no" where it cannot. Two of the "no" cells are GATE favourites: **waiting → running** (a blocked process must wake to ready first — GATE 2020 statement III, GATE 2024 option B) and **ready → waiting** (only a running process can request I/O — GATE 2024 option C).

::::example{#ex-notpossible-1 level="medium" title="Spot the impossible transitions" depth="standard"}
Which of these are NOT possible in the five-state model: (a) running → ready, (b) waiting → running, (c) ready → waiting, (d) running → terminated?

:::step{why="(a) is preempt and (d) is exit — both are in the six-transition list."}
(a) and (d) are possible.
:::

:::step{why="(b) skips the ready queue; (c) would need a non-running process to request I/O — only the running process acts."}
(b) and (c) are NOT possible.
:::

:::answer
(b) and (c) — the same pair GATE 2024 Set 1 Q15 keys as B;C.
:::
::::

::::example{#ex-states-1 level="easy" title="Name the state at each moment" depth="quick"}
Process P is created by the shell. At four moments: (1) just after creation, before it is loaded; (2) loaded and waiting for the CPU while Q runs; (3) on the CPU executing; (4) waiting for the disk. Name the state at each moment.

:::step{why="Being created = new; loaded and waiting for the CPU = ready; executing = running; waiting for the disk = waiting (blocked)."}
(1) new, (2) ready, (3) running, (4) waiting.
:::

:::answer
new, ready, running, waiting. State names are bookkeeping for the kernel — the PCB's state field holds exactly one of them at any instant.
:::
::::

::::example{#ex-states-2 level="easy" title="Six moments of one process" depth="standard"}
Process P: (1) the shell calls fork-like creation, setup not finished; (2) loaded into memory, Q is on the CPU; (3) dispatched and executing; (4) the timer fires; (5) P calls read() for the disk; (6) P's last instruction runs. Name the state after each moment.

:::step{why="Setup not finished = new; loaded but CPU busy = ready; executing = running."}
(1) new, (2) ready, (3) running.
:::

:::step{why="Timer preempt sends running → ready; read() sends running → waiting."}
(4) ready, (5) waiting.
:::

:::step{why="The last instruction is the exit transition."}
(6) terminated.
:::

:::answer
new, ready, running, ready, waiting, terminated — five different states, six moments, every change one of the six transitions.
:::
::::

:::note{#trans-gate title="Why it matters in GATE" depth="quick"}
GATE 2020 and GATE 2024 ask exactly "which of these transitions are true/possible". The answer is always read off this table. **Common mistake:** saying "a blocked process can go to running when its I/O completes" — it goes to *ready*; the scheduler may then dispatch it, which is a separate transition.
:::

:::trick{#trick-valid title="Shortcut: only the running process acts" depth="standard"}
Only a **running** process can do anything. So three transitions *start* at running: preempt, I/O wait, exit. The other three are the kernel's: admit, dispatch, event done. Any other pair is impossible.

*Worked use:* GATE 2024 Set 1.

- "waiting → running" and "ready → waiting" are not on the list, so both are NOT possible.
- "running → ready" (preempt) and "running → terminated" (exit) are possible.
- The answer is B;C.
:::

::::example{#ex-valid-1 level="medium" title="Which of these are real transitions?" depth="standard"}
A five-state OS. Which of the following can happen: (a) ready → waiting, (b) waiting → running, (c) running → ready, (d) new → running, (e) waiting → ready?

:::step{why="Apply the rule: only running acts. ready → waiting would need a ready process to request I/O — impossible, it is not on the CPU."}
(a) is NOT a transition.
:::

:::step{why="waiting → running would skip the ready queue and the scheduler — no OS does that."}
(b) is NOT a transition.
:::

:::step{why="running → ready is the preempt transition (timer)."}
(c) is valid.
:::

:::step{why="new → running would skip admission; the process must be loaded and queued first."}
(d) is NOT a transition.
:::

:::step{why="waiting → ready is the event-done transition."}
(e) is valid.
:::

:::answer
Only (c) and (e). This is the whole of GATE 2020 (answer: I, II, IV true) and GATE 2024 (answer: B, C not possible).
:::
::::

::::example{#ex-valid-2 level="medium" title="Who acts in each transition?" depth="standard"}
Classify the six transitions of the five-state model: which ones are caused by the process itself, and which by the kernel?

:::step{why="The process itself can only do one thing: execute instructions. While running it may request I/O — that is the only transition it causes itself."}
Only running → waiting (I/O / event wait) is caused by the process (a system call or an explicit wait).
:::

:::step{why="Admit, dispatch, preempt, event done and exit all happen without the process asking: the kernel moves its PCB."}
new → ready (admit), ready → running (dispatch), running → ready (preempt), waiting → ready (event done) and running → terminated (exit) are all kernel actions.
:::

:::answer
One transition is the process's own (running → waiting); the other five are the kernel's. Corollary: a process that is not running cannot cause any transition at all — which is exactly why ready → waiting and waiting → running are impossible.
:::
::::

::::example{#ex-trans-count level="easy" title="Counting transitions and impossible pairs (NAT)" depth="standard"}
In the seven-state model: (a) how many valid transitions are there? (b) how many ordered pairs of distinct states are NOT transitions?

:::step{why="The seven states add five transitions to the six of the five-state model: suspend/activate for ready, suspend/activate for waiting, and waiting-suspend → ready-suspend."}
(a) 6 + 5 = 11 valid transitions.
:::

:::step{why="There are 7·6 = 42 ordered pairs of distinct states; subtract the 11 valid ones."}
(b) 42 − 11 = 31 impossible pairs.
:::

:::answer
(a) 11, (b) 31. General formula: a model with n states and t transitions has n·(n−1) − t impossible ordered pairs (five-state: 20 − 6 = 14).
:::
::::

::::example{#ex-life-1 level="gate" title="Counting the state changes of a life" depth="standard"}
A process is admitted at t = 0, dispatched immediately, preempted by the timer at t = 4, dispatched again at t = 6, blocks on a read at t = 8, is woken by the disk interrupt at t = 13, dispatched at t = 15 and exits at t = 19. How many state transitions does it make, and in what order?

:::step{why="Each event is exactly one transition; list them in order."}
new→ready (0), ready→running (0), running→ready (4), ready→running (6), running→waiting (8), waiting→ready (13), ready→running (15), running→terminated (19).
:::

:::step{why="Count them."}
8 transitions.
:::

:::answer
8 transitions in that exact order — the same trace the animation walks through. Any question that gives a life as events wants this list, and a count of it.
:::
::::

## Preemptive vs non-preemptive: one arrow decides

May the doctor send a patient out in the middle of a treatment? Two clinics answer differently.

- **Clinic 1:** once you are in, you stay until you are treated or sent for a test. One long case blocks everybody. (**Non-preemptive**)
- **Clinic 2:** a buzzer sounds every ten minutes, and the doctor may take the next patient. (**Preemptive**)

:::definition{#preempt-def term="Preemptive vs non-preemptive scheduling" depth="standard"}
- **Non-preemptive:** a running process keeps the CPU until it blocks or terminates. The state diagram has **no running → ready edge**.
- **Preemptive:** the OS can take the CPU away from a running process. The diagram **has the running → ready edge**, caused by the timer interrupt or by the arrival of a more important process.

The five states are the same in both. The single extra arrow is the whole difference.
:::

:::viz{#preempt-viz spec="os-process-states-preempt" mode="animate" depth="standard"}
:::

:::note{#preempt-gate title="Why it matters in GATE" depth="quick"}
GATE 1996 (key B) and IT 2006 (key B) are answered by looking for one arrow. **Common mistake:** answering from the number of states — both diagrams have five states; only the edge differs.
:::

::::example{#ex-preempt-1 level="easy" title="Read the diagram" depth="quick"}
A state diagram shows NEW, READY, RUNNING, BLOCKED, TERMINATED with arrows NEW→READY, READY→RUNNING, RUNNING→BLOCKED, BLOCKED→READY, RUNNING→TERMINATED, and also RUNNING→READY. Is the OS preemptive?

:::step{why="The running → ready arrow exists, so the scheduler can take the CPU away from a running process."}
Yes — preemptive.
:::

:::answer
Preemptive (GATE 1996's option B). If that arrow were absent, as in IT 2006's diagram, the OS would be non-preemptive and the statement "uses preemptive scheduling" would be FALSE.
:::
::::

::::example{#ex-preempt-2 level="medium" title="A diagram with a bogus edge" depth="standard"}
A state diagram for some OS shows the five states and these edges: new→ready, ready→running, running→ready, running→waiting, waiting→ready, running→terminated, and also waiting→running. Which statements are true: (i) the OS is preemptive; (ii) the waiting→running edge is a real transition of the five-state model?

:::step{why="The running→ready edge is present, so the scheduler can take the CPU away: preemptive."}
(i) TRUE.
:::

:::step{why="waiting→running is NOT one of the six transitions — no real OS has it. If a figure shows it, the figure is wrong (or it is a different model); the five-state model forbids it."}
(ii) FALSE.
:::

:::answer
(i) true, (ii) false. Read preemption from running→ready only; never trust an invented edge like waiting→running.
:::
::::

## The seven-state model: suspend and resume

So far every process fits into memory. What if it does not? Say the waiting rooms of the clinic are full.

- Someone in the waiting room is told: "go home, we will call you". (**Ready suspend**)
- Someone waiting for an X-ray result is also sent home. (**Waiting suspend**)
- The result arrives by phone. That person still sits at home, but is now ready to be called. (**Waiting suspend → ready suspend**)

Going home is **swapping out** to disk. Coming back is **swapping in**.

:::definition{#seven-def term="The seven-state model (suspended states)" depth="standard"}
Under memory pressure the **medium-term scheduler** swaps a process out of memory entirely. Two states are added:

- **ready suspend** — the process is ready but swapped out to disk;
- **waiting suspend** (blocked suspend) — the process is waiting for an event and swapped out.

The five extra transitions:

- ready → ready suspend, and waiting → waiting suspend (**suspend**: moved to disk);
- ready suspend → ready, and waiting suspend → waiting (**activate**: moved back);
- **waiting suspend → ready suspend**: its event completed while it was on disk. It cannot go to ready, because ready means *in memory*.

The PCB stays in the kernel all the time. Only the memory image moves.

Why suspend at all?

- To free memory when too much of it is promised.
- To improve the *process mix*: moving a CPU-bound process out can make room for I/O-bound ones, and both the CPU and the devices get busier.
:::

:::viz{#seven-viz spec="os-process-states-7state" mode="animate" depth="standard"}
:::

:::viz{#suspend-io-viz spec="os-process-states-suspend-io" mode="animate" depth="standard"}
:::

The second animation is a worked case: P requests disk I/O, is swapped out while waiting, the disk finishes meanwhile, and P is later swapped back in and runs again.

:::note{#seven-gate title="Why it matters in GATE" depth="quick"}
GATE rarely draws the seven-state model, but it does test the wake-up rule: an event completing for a suspended process moves it to the *suspended* twin of the target state. **Common mistake:** saying waiting-suspend → ready; it is waiting-suspend → ready-suspend.
:::

::::example{#ex-suspend-1 level="medium" title="Where does a suspended process wake up?" depth="standard"}
Process P is in waiting suspend (swapped out while its disk read was pending). The disk interrupt fires. Which state is P in now, and what happens when memory frees up?

:::step{why="The event completed while P was on disk, so P moves to the suspended twin of ready — not to ready itself, which requires being in memory."}
P is now in ready suspend.
:::

:::step{why="When the medium-term scheduler swaps it back in, ready suspend → ready; only then can the short-term scheduler dispatch it."}
Then ready, then running after dispatch.
:::

:::answer
waiting suspend → ready suspend → (swap in) → ready → (dispatch) → running. Never directly to ready or running.
:::
::::

::::example{#ex-suspend-2 level="medium" title="Order the suspended life of P" depth="standard"}
P is ready, gets swapped out, swapped back in, dispatched, then preempted. List the states in order.

:::step{why="ready → ready suspend is the suspend (swap-out) transition done by the medium-term scheduler."}
ready → ready suspend.
:::

:::step{why="ready suspend → ready is activate (swap-in); ready → running is dispatch."}
ready suspend → ready → running.
:::

:::step{why="The timer preempt sends running → ready (P is in memory, so no suspend)."}
running → ready.
:::

:::answer
ready → ready suspend → ready → running → ready. Five states, four transitions; note the swap pair goes through the *suspended* twin, the preempt does not.
:::
::::

::::example{#ex-suspend-3 level="gate" title="I/O completes while swapped out (trap)" depth="standard"}
P calls read() (running → waiting), is then swapped out (waiting → waiting suspend). While P is on disk the disk interrupt fires. Then memory frees up and P is swapped in, and finally dispatched. Give the state after each of the five events.

:::step{why="read() blocks P: running → waiting; the medium-term scheduler swaps the blocked process out: waiting → waiting suspend."}
After read(): waiting. After swap-out: waiting suspend.
:::

:::step{why="The classic trap: the event completed while P was suspended, so P moves to the suspended twin — ready suspend, NOT ready (ready means in memory)."}
After the disk interrupt: ready suspend.
:::

:::step{why="Swap-in is activate for the ready twin: ready suspend → ready; only then can dispatch happen: ready → running."}
After swap-in: ready. After dispatch: running.
:::

:::answer
waiting → waiting suspend → ready suspend → ready → running. The impossible answers "waiting suspend → ready" and "ready suspend → running" are the two traps.
:::
::::

## The queues: job, ready and device

"Waiting" is not one crowd. The disk must know who waits for the *disk*. So the OS keeps separate lines, like a big office:

- the **in-tray**: jobs not yet started (the **job queue**, on disk);
- the **seats outside the cabin**: everyone who only needs the CPU (the **ready queue**);
- the **line at each printer**: one line per device (the **device queues**).

:::definition{#queues-def term="Scheduling queues" depth="standard"}
The kernel keeps every waiting process in a FIFO queue of **PCBs** (never of whole memory images):

- the **job queue** holds all processes in the system (those on disk waiting to be admitted);
- the **ready queue** holds processes in memory that are ready to run — it is the queue the CPU scheduler reads;
- each **device queue** (disk, printer, ...) holds processes waiting for that device.

Follow one PCB through the lines:

1. admitted: job queue → ready queue;
2. dispatched: ready queue → running;
3. asks for I/O: running → the queue of that device;
4. the device interrupt fires: device queue → ready queue.

On one CPU at most one PCB is running. The queues are FIFO in this simple model. *Which* ready process is taken is a question of policy, and that is Chapter 2.
:::

:::viz{#queues-viz spec="os-process-states-queues" mode="animate" depth="standard"}
:::

:::note{#queues-gate title="Why it matters in GATE" depth="quick"}
GATE 2015 asks how many processes can be in the ready state with n CPUs. The ready queue holds every admitted process that is not running — bounded by memory, not by the CPU count. **Common mistake:** answering n (that is the number *running*, not ready).
:::

::::example{#ex-queue-1 level="easy" title="Which queue is P in?" depth="quick"}
P is loaded in memory, has not been given the CPU yet, and is not doing I/O. Then P calls read(). Name the queue (or slot) P is in at each moment.

:::step{why="Loaded and runnable but not on the CPU: P's PCB is in the ready queue."}
Ready queue.
:::

:::step{why="read() blocks P on the disk: P's PCB moves to the disk's device queue."}
Disk device queue.
:::

:::answer
Ready queue, then the disk device queue. Queues hold PCBs — P's memory image stays put the whole time (unless it is later swapped out).
:::
::::

::::example{#ex-queue-2 level="medium" title="Trace J1 through the queues" depth="standard"}
Job J1 is on disk. It is admitted, dispatched, requests disk I/O, the I/O completes, and it is dispatched again. Name the queue (or slot) J1's PCB is in after each of the five events.

:::step{why="Before admission J1 sits in the job queue on disk; admit moves it to the ready queue."}
After creation: job queue. After admit: ready queue.
:::

:::step{why="Dispatch takes it out of the ready queue into the running slot — the only PCB not in any queue."}
After dispatch: running (CPU slot).
:::

:::step{why="The I/O request moves it to that device's queue; the interrupt moves it back to the ready queue."}
After read(): disk device queue. After I/O done: ready queue.
:::

:::answer
job queue → ready queue → running → disk queue → ready queue. Five homes, all of them PCB lists except the running slot.
:::
::::

::::example{#ex-ncpu-1 level="easy" title="Ready with n CPUs (GATE 2015 pattern)" depth="quick"}
A computer has n CPUs and 10 processes in memory, none blocked. What is the maximum number of processes in the Ready state, as a function of n?

:::step{why="n processes can be running at once; the other 10 − n are ready. If 10 ≤ n, zero are ready — the maximum over all situations is not bounded by n at all."}
The ready count is 10 − n when n < 10, and 0 otherwise; nothing in the question bounds it by n.
:::

:::answer
Independent of n — GATE 2015's option D. The ready queue is limited by memory and the process table, never by the number of CPUs (that bounds the *running* count).
:::
::::

::::example{#ex-ncpu-2 level="medium" title="Ready count with blocked processes (NAT)" depth="standard"}
A 3-CPU system has 10 processes in memory; at some instant 2 are blocked on I/O and exactly 3 are running. How many are ready at that instant?

:::step{why="Every process in memory is in exactly one of running, ready, waiting: 10 = 3 + ready + 2."}
ready = 10 − 3 − 2 = 5.
:::

:::answer
5. The CPUs bound only the running count; the rest of the accounting is running + ready + waiting = in-memory total.
:::
::::

## The three schedulers and the dispatcher

Three decisions are hidden in those moves, and they are made at very different speeds:

- **Who gets in at all?** The director decides, now and then. (**Long-term** scheduler)
- **Who is next in the cabin?** The person at the door decides, all day long. (**Short-term** scheduler)
- **Who has to leave for a while because it is too full?** (**Medium-term** scheduler)

And one clerk does the walking: closes the old file, opens the new one. That is the **dispatcher**. It carries out the decision; it does not make it.

:::definition{#schedulers-def term="Long-, short- and medium-term schedulers" depth="standard"}
- The **long-term scheduler** (job scheduler) selects processes from the **job queue** on disk and loads them into memory (new → ready). It runs **rarely** — seconds to minutes — and controls the **degree of multiprogramming** (how many processes are in memory).
- The **short-term scheduler** (CPU scheduler) selects one process from the **ready queue** to run on the CPU (ready → running). It runs **very frequently** — every few milliseconds, whenever the CPU would otherwise go idle.
- The **medium-term scheduler** swaps processes between memory and disk (suspend/activate). It runs **occasionally**, under memory pressure. A system without swapping has no medium-term scheduler.

The **dispatcher** does the actual hand-over: it saves the current process's state, switches the address space, loads the next process's PCB and jumps to its PC. Its entire runtime is **dispatch latency** — pure overhead during which no useful work happens.
:::

:::viz{#schedulers-viz spec="os-process-states-schedulers" mode="animate" depth="standard"}
:::

:::note{#sched-gate title="Why it matters in GATE" depth="quick"}
"Which scheduler controls the degree of multiprogramming?" — the long-term one. "Which runs most often?" — the short-term one. **Common mistake:** swapping the two; the long-term scheduler is *slow* because admitting a job is expensive, the short-term is *fast* because the CPU must never idle.
:::

::::example{#ex-degree-1 level="medium" title="Degree of multiprogramming" depth="standard"}
A system's long-term scheduler admits jobs so that at most 8 processes are in memory at once. 20 jobs wait on disk. What is the degree of multiprogramming, and who enforces it?

:::step{why="The degree of multiprogramming is the number of processes in memory — here capped at 8 by the admission decisions."}
Degree of multiprogramming = 8.
:::

:::step{why="Only the long-term scheduler can change it: it decides how many of the 20 jobs get loaded."}
The long-term (job) scheduler enforces it.
:::

:::answer
8, enforced by the long-term scheduler. Raising it means more memory per average process; the medium-term scheduler can lower it temporarily by swapping processes out.
:::
::::

::::example{#ex-sched-1 level="easy" title="Match the scheduler to the job" depth="standard"}
Match each decision to its scheduler: (i) which job from disk gets loaded into memory; (ii) which ready process gets the CPU right now; (iii) which in-memory process gets swapped out to free memory.

:::step{why="Loading jobs from the job queue into memory is the long-term scheduler's admit decision."}
(i) long-term (job) scheduler.
:::

:::step{why="Picking the next process for the CPU from the ready queue is the short-term scheduler — it runs every few milliseconds."}
(ii) short-term (CPU) scheduler.
:::

:::step{why="Swapping out under memory pressure is the medium-term scheduler."}
(iii) medium-term scheduler.
:::

:::answer
(i) long-term, (ii) short-term, (iii) medium-term. The dispatcher does none of these — it only performs the hand-over after (ii).
:::
::::

::::example{#ex-sched-2 level="medium" title="Degree of multiprogramming after a swap-out (NAT)" depth="standard"}
The long-term scheduler admits jobs until 8 processes are in memory (degree of multiprogramming 8). 20 jobs still wait on disk. Then the medium-term scheduler swaps out 2 processes. How many processes are in memory now, and how many jobs still wait on disk?

:::step{why="The degree of multiprogramming counts processes in memory; swapping out removes them from memory."}
In memory: 8 − 2 = 6.
:::

:::step{why="The swap-out does not touch the job queue; the long-term scheduler would admit more only if it decided to."}
On disk: 20 (the swapped-out images are not jobs waiting for admission).
:::

:::answer
6 in memory, 20 jobs still in the job queue. The medium-term scheduler changes how many are in memory *right now*; only the long-term scheduler changes the admitted set.
:::
::::

::::example{#ex-dispatch-1 level="easy" title="What the dispatcher does" depth="quick"}
The short-term scheduler has chosen P2 to run next; P1 is running. List what the dispatcher does, in order.

:::step{why="First the running process is stopped and its CPU state is written into its PCB."}
Save P1's PC and registers into PCB1; set P1's state to ready.
:::

:::step{why="Then the address space is switched and the new process's state is loaded."}
Switch the page-table base register to P2's table (TLB flushed/tagged); load P2's PC and registers from PCB2; set P2's state to running; jump to P2's PC.
:::

:::answer
Save old → switch address space → load new → jump. All of it is dispatch latency: overhead, not useful work.
:::
::::

::::example{#ex-ctx-2 level="easy" title="Cost of one context switch (NAT)" depth="standard"}
In our cost model a context switch = save PC+registers (4 µs) + address-space switch with TLB flush (2 µs) + load PC+registers (4 µs). A mode switch alone costs 3 µs. Compute (a) the context-switch cost, (b) how many times a mode switch fits in one context switch.

:::step{why="Add the three parts of the switch."}
(a) 4 + 2 + 4 = 10 µs.
:::

:::step{why="Divide: a mode switch keeps the same process and address space, so it does less work."}
(b) 10 / 3 ≈ 3.33 — a context switch is more than three mode switches' worth of work.
:::

:::answer
(a) 10 µs, (b) 10/3 ≈ 3.33. Always t1 < t2: the mode switch is a strict part of the context switch.
:::
::::

## The PCB: the kernel's record of a process

Every move so far was only a change in a record. The patient's folder says where she is and what has been done. The kernel's folder for a process is the **PCB** you met in Lesson 3. Now you can see what its *state* field is for.

:::definition{#pcb-def term="Process control block (again, with the state field)" depth="standard"}
The **PCB** holds everything the kernel knows about one process:

- PID and PPID;
- the **processor state**: program counter and all CPU registers;
- the **process state** field: new, ready, running, waiting or terminated;
- scheduling information: priority, queue pointers, CPU time;
- memory information: segment limits, page-table base;
- open files and devices; accounting.

Every transition in this lesson is an update of the state field plus a move of the PCB from one queue to another.
:::

:::viz{#pcb-viz spec="os-process-states-pcb" mode="animate" depth="standard"}
:::

:::note{#pcb-gate2 title="Why it matters in GATE" depth="quick"}
Questions ask what must be saved on a context switch (PC, registers, state — the PCB) and what need not (TLB and caches — flushed, not saved; covered in Lesson 3). **Common mistake:** saying "the whole PCB including open files is saved/restored on every switch" — the switch touches the *processor state* part; the rest is already there.
:::

::::example{#ex-pcb-1 level="medium" title="What must be in the PCB for a preempted process to resume?" depth="standard"}
P is preempted by the timer mid-instruction. What exactly must the kernel have stored so that P later continues as if nothing happened?

:::step{why="The PC says which instruction is next; the registers hold the values it was using."}
PC and all CPU registers.
:::

:::step{why="So the scheduler knows P is runnable but not running, and where P is queued."}
The state field (running → ready) and the queue pointers.
:::

:::step{why="So the address space is the right one when P runs again."}
The page-table base (already in the PCB; the switch just loads it into the register).
:::

:::answer
PC, registers, state, queue pointers — the processor-state and scheduling parts of the PCB. The memory image never moves; the TLB is flushed, not saved.
:::
::::

::::example{#ex-pcb-2 level="medium" title="What belongs to the PCB — and what must NOT be saved" depth="standard"}
Which of these are fields of the PCB: PID, program counter, CPU registers, process state, priority, open files? And which of these must NOT be saved into the PCB at a context switch: TLB contents, cache line contents?

:::step{why="All six listed items are classic PCB fields: identification, processor state, scheduling, I/O status."}
PID, PC, registers, state, priority and open files are all PCB fields.
:::

:::step{why="The TLB and caches are hardware; on an address-space switch they are flushed or tagged. Saving them would be wrong — they belong to the old address space."}
TLB contents and cache lines must NOT be saved; they are invalidated, not stored.
:::

:::answer
PCB holds PID, PC, registers, state, priority, open files (and more: queue pointers, memory info, accounting). The switch saves only the processor state; TLB/caches are flushed.
:::
::::

## The context switch: steps and cost

Let us slow down the moment when the CPU goes from A to B. Two chefs share one kitchen:

1. Chef A writes down where they stopped: which step, what is in each pan. (**PC and registers**)
2. The cookbook on the stand is exchanged for B's. (**The page-table base register**)
3. Chef B opens their own notes and goes on. (**B's PC and registers**)

During the hand-over nobody cooks. That lost time is the price of sharing, and it is worth measuring.

:::definition{#ctx-def term="Context switch" depth="standard"}
A **context switch** changes which process is running on a CPU. In order, the kernel:

1. is entered by an interrupt or a system call;
2. **saves** the old process's PC and registers in its PCB and sets its state (for example running → ready);
3. runs the short-term scheduler to pick the next process;
4. **switches the address space**: loads the new page-table base, flushes or tags the TLB (caches are never saved);
5. **loads** the new process's PC and registers and sets its state to running;
6. returns from the interrupt, and the new process goes on where it stopped.

A context switch **never** swaps the memory image to disk. That is swapping, done by the medium-term scheduler.
:::

:::viz{#ctx-viz spec="os-process-states-ctxswitch" mode="animate" depth="standard"}
:::

A **mode switch** (user ↔ kernel, for example on a system call) is cheaper than a **context switch**. It saves only a little state and keeps the same process and address space. So its time $t_1$ is always less than the time $t_2$ of a process switch: GATE 2011's statement, $t_1 < t_2$.

How real kernels do it:

- **xv6:** a small piece of assembly, `swtch.S`, saves the old registers, switches stacks and loads the new registers. The scheduler marks the old process RUNNABLE and the new one RUNNING.
- **Linux:** the same pattern. The page-table base is switched too (the CR3 register on x86), then the registers and the stack.

The cost has two parts:

- **Direct:** the save, choose and load work, typically a few microseconds or less.
- **Indirect:** the caches and the TLB are full of the other process's data, so the new process runs slowly until they warm up.

:::derivation{#ctx-cost-derivation of="ctx-def" depth="standard"}
Let a context switch cost $s$ (in our model: save 4 µs + address-space switch 2 µs + load 4 µs = **10 µs**). If the CPU alternates quanta of length $q$ with switches of length $s$, the fraction of time spent switching is

$$ \text{overhead} = \frac{s}{q + s}. $$

With $s = 0.5$ ms: $q = 5$ ms gives $0.5/5.5 = 9.09\%$, $q = 10$ ms gives $4.76\%$, $q = 20$ ms gives $2.44\%$, $q = 50$ ms gives $0.99\%$, $q = 100$ ms gives $0.5\%$. The overhead shrinks as the quantum grows — but a large quantum hurts response time, so the quantum is chosen between the two (Chapter 2).
:::

:::viz{#ctx-cost-viz spec="os-process-states-ctx-cost" mode="animate" depth="standard"}
:::

:::note{#ctx-gate title="Why it matters in GATE" depth="quick"}
GATE 2024 Set 2 asks which events *always* move the running process P out of the running state.

- **Always:** a blocking system call, and a page fault whose page must come from the disk.
- **Not always:** a timer interrupt. The scheduler may let the same process go on.
- **Not at all:** a disk interrupt that belongs to another process.

**Common mistake:** counting the timer interrupt as "always". An interrupt *invokes* the kernel; only a blocking event *forces* P to stop.
:::

::::example{#ex-ctx-1 level="gate" title="Order the switch from A to B" depth="standard"}
Process A is running; the timer fires; the scheduler picks B. Write the kernel's actions in the correct order.

:::step{why="Hardware first: the interrupt pushes PC/registers and enters kernel mode."}
Trap into kernel mode.
:::

:::step{why="Save A's execution state before anything else."}
Save A's PC + registers into PCB-A; set A's state to ready.
:::

:::step{why="Choose the next process, then switch the address space (page-table base + TLB flush)."}
Scheduler picks B; page-table base := B's table; TLB flushed.
:::

:::step{why="Load B's state and resume."}
Load B's PC + registers from PCB-B; state running; return from interrupt.
:::

:::answer
Trap → save A → pick B → switch address space → load B → resume B. Any other order (e.g. loading B before saving A) destroys A's state.
:::
::::

::::example{#ex-ctx-3 level="medium" title="Counting switches in a timeline with idle time (NAT)" depth="standard"}
On one CPU: P1 runs 0–5, the CPU idles 5–7, P2 runs 7–9, P3 runs 9–14. Count the context switches, counting only handovers of the CPU between two processes (the boot and the idle entry/exit are not process switches).

:::step{why="The running process changes at t = 7 (idle → P2) and at t = 9 (P2 → P3); the 5→7 idle entry involves no other process."}
Handovers between processes: at 7 and at 9 → 2.
:::

:::answer
2 context switches. (If the question counts every dispatch including from idle, it would say so; the rule is to count changes of the running process and read the question's definition.)
:::
::::

::::example{#ex-cost-1 level="medium" title="Overhead of switching" depth="standard"}
A switch costs $s = 0.5$ ms. What fraction of CPU time is overhead when the quantum is (a) 10 ms, (b) 50 ms?

:::step{why="Overhead = s/(q+s)."}
(a) 0.5/10.5 = 4.76%. (b) 0.5/50.5 = 0.99%.
:::

:::answer
4.76% and 0.99% — a five-times-longer quantum cuts the overhead roughly five-fold. (Both numbers are drawn in the cost animation's chart.)
:::
::::

::::example{#ex-cost-2 level="gate" title="Choosing the quantum against the switch cost (NAT)" depth="standard"}
A switch costs s = 0.5 ms. (a) What is the overhead at q = 5 ms? (b) What is the smallest quantum among 5, 10, 20, 50, 100 ms whose overhead is at most 1%?

:::step{why="overhead = s/(q+s) = 0.5/5.5."}
(a) 0.5/5.5 = 9.09%.
:::

:::step{why="Compute each: 5→9.09%, 10→4.76%, 20→2.44%, 50→0.99%, 100→0.5%. The first at or under 1% is 50 ms."}
(b) q = 50 ms (0.99%).
:::

:::answer
(a) 9.09%, (b) 50 ms. Rule: the quantum must be large against the switch cost and small against the response-time target — 50 ms is the smallest offered that beats 1% here.
:::
::::

::::example{#ex-cscount-1 level="easy" title="Counting context switches" depth="quick"}
On one CPU the timeline is: P1 0–3, P2 3–6, P1 6–9, P3 9–12. How many context switches occurred (not counting the initial dispatch)?

:::step{why="A context switch happens at every boundary where the running process changes."}
Boundaries at 3 (P1→P2), 6 (P2→P1), 9 (P1→P3).
:::

:::answer
3 switches. Rule: count the CPU changes in the timeline, not the number of processes.
:::
::::

::::example{#ex-life-2 level="easy" title="A short life without preemption (NAT)" depth="standard"}
A process is admitted, dispatched, blocks on I/O, is woken by the interrupt, dispatched again, and exits. How many transitions, and which?

:::step{why="List the events as transitions: new→ready, ready→running, running→waiting, waiting→ready, ready→running, running→terminated."}
Six transitions in that order.
:::

:::answer
6: admit, dispatch, I/O wait, event done, dispatch, exit. No preempt in this life — compare with the 8-transition life in the animation.
:::
::::

::::example{#ex-modeswitch-1 level="easy" title="Mode switch vs process switch" depth="quick"}
Let $t_1$ be the time to switch between user and kernel mode and $t_2$ the time to switch between two processes. Compare them.

:::step{why="A mode switch saves only the minimal state and keeps the same process and address space; a process switch saves/loads the whole PCB state and switches the page-table base."}
$t_1 < t_2$ always.
:::

:::answer
$t_1 < t_2$ — the mode switch is a part of the context switch. (GATE 2011's statement, option C.)
:::
::::

## I/O, states and counting ready-queue entries

Think of a student who, at a library counter, asks the librarian for a book: the student waits at the side (I/O queue) while the librarian fetches it, then the student returns to the reading desk (ready queue) — twice per book, once to request and once to come back.

In the model GATE 2025 uses, every I/O operation moves the process twice:

- the request: running → waiting;
- the completion: waiting → ready, back into the ready queue.

So the number of times a process *returns to the ready queue* equals the number of its I/O operations. The first entry, at creation, is not counted.

::::example{#ex-readycount-1 level="gate" title="Ready-queue entries of a small program (GATE 2025 pattern)" depth="standard"}
A process runs: one `scanf`, then a loop of 20 `printf` calls, then exits. Each I/O request and each return from I/O is a context switch. How many times does it enter the ready queue (excluding the initial entry)?

:::step{why="Count the I/O operations: 1 scanf + 20 printf = 21."}
21 I/O operations.
:::

:::step{why="Each return from I/O puts the process back into the ready queue once."}
21 ready-queue entries.
:::

:::answer
21 — exactly GATE 2025's NAT answer. The counting rule: ready-queue entries = number of I/O operations; the creation-time entry is excluded.
:::
::::

::::example{#ex-readycount-2 level="gate" title="Ready-queue entries of a mixed program (NAT)" depth="standard"}
A process runs: one scanf, then a loop of 5 printf calls, then one getchar, then exits. Every I/O request and every return from I/O is a context switch; each return from I/O adds one ready-queue entry. How many ready-queue entries (excluding the initial entry at creation)?

:::step{why="Count I/O operations: 1 scanf + 5 printf + 1 getchar = 7."}
7 I/O operations.
:::

:::step{why="Each return from I/O is one ready-queue entry; the initial entry is not counted."}
7 ready-queue entries.
:::

:::answer
7. The rule generalises: ready-queue entries = total I/O operations, whatever mixes scanf/printf/getchar.
:::
::::

Here is that exact program, run for real (input 7, so x starts at 7 and grows by 20 twenty times):

```c
#include <stdio.h>
int main()
{
    int x=0,i=0;
    scanf("%d",&x);
    for(i=0; i<20; i++)
    {
        x = x+20;
        printf("%d\n",x);
    }
    return 0;
}
```

```text
27
47
67
87
107
127
147
167
187
207
227
247
267
287
307
327
347
367
387
407
```

## GATE questions on this lesson

:::table{#radar title="GATE radar: process states, PCB, context switch" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 9 (1996, 2002, 2009, 2015, 2020, 2006 IT, 2024 set 1, 2024 set 2, 2025) |
| Marks | 1 two-mark MCQ (2009); 1 two-mark descriptive (2002); 7 one-mark: 5 MCQ, 1 MSQ, 1 NAT |
| Pattern 1 | Read a state diagram: does it have running→ready? preemptive or not: 1996, 2006 |
| Pattern 2 | Which transitions are valid / NOT possible: 2020, 2024-1 |
| Pattern 3 | What a context switch does and when it happens: 2024-2 |
| Pattern 4 | Counting: ready-queue entries of a program (NAT): 2025; max ready with n CPUs: 2015 |
| Pattern 5 | Draw the non-preemptive five-state diagram: 2002 |
| What examiners test | waiting→running is impossible; ready→waiting is impossible; suspend moves to the *suspended* twin; queues hold PCBs; schedulers differ in frequency and job; context switch = save PCB + switch address space + load PCB, never swap to disk |
:::

Each question below says what it tests and which section to revise; the animated walkthroughs re-derive every key.

**Reading a state diagram for preemption** — tests the preempt-def rule; revise "Preemptive vs non-preemptive". Watch the walkthrough:

:::viz{#pyq-1996-viz spec="os-process-states-pyq-1996" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-a-18" tests="preempt-def,preempt-viz,ex-preempt-1" depth="standard"}
:::

**The same question with the opposite diagram** — IT 2006's figure has no running→ready edge, so "uses preemptive scheduling" must be FALSE:

:::pyq{id="it-2006-cs-13" tests="preempt-def,preempt-viz,ex-preempt-1" depth="standard"}
:::

**Drawing the non-preemptive five-state diagram** — a descriptive question; revise "The six transitions". The walkthrough draws it and marks the missing edge:

:::viz{#pyq-2002-viz spec="os-process-states-pyq-2002" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2002-b-66-a" tests="trans5-table,states5-def,trick-valid" depth="standard"}
:::

**Statements about labelled transitions** — tests reading edges A–F and the wake-up/dispatch distinction; revise "The six transitions". The walkthrough evaluates all four statements:

:::viz{#pyq-2009-viz spec="os-process-states-pyq-2009" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2009-cs-32" tests="trans5-table,trick-valid,life-viz,ex-life-1" depth="standard"}
:::

**Which transitions are TRUE under preemption** — revise the transition table; the walkthrough checks all four statements:

:::viz{#pyq-2020-viz spec="os-process-states-pyq-2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-12" tests="trans5-table,trick-valid,ex-valid-1" depth="standard"}
:::

**How many processes can be Ready with n CPUs** — revise "The queues"; the walkthrough shows the ready queue unchanged as CPUs are added:

:::viz{#pyq-2015-viz spec="os-process-states-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-3-cs-1" tests="queues-def,ex-ncpu-1" depth="standard"}
:::

**Which transitions are NOT possible** — revise the "only running acts" shortcut; the walkthrough tests all four options:

:::viz{#pyq-2024-viz spec="os-process-states-pyq-2024" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-15" tests="trick-valid,trans5-table,ex-valid-1" depth="standard"}
:::

**Which events always force the running process out of the CPU** — tests the context-switch causes; revise "The context switch":

:::pyq{id="cse-2024-2-cs-15" tests="ctx-def,trans5-table,ctx-viz" depth="standard"}
:::

**Counting ready-queue entries of a program (NAT)** — tests the I/O-counting rule; revise "I/O, states and counting ready-queue entries". The walkthrough runs the real program and lands on 21:

:::viz{#pyq-2025-viz spec="os-process-states-pyq-2025" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-1-cs-19" tests="queues-def,ex-readycount-1,trick-valid" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-01-04-q01" depth="standard"}
:::

:::practice{id="nx-os-01-04-q02" depth="standard"}
:::

:::practice{id="nx-os-01-04-q03" depth="standard"}
:::

:::practice{id="nx-os-01-04-q04" depth="standard"}
:::

:::practice{id="nx-os-01-04-q05" depth="standard"}
:::

:::practice{id="nx-os-01-04-q06" depth="standard"}
:::

:::practice{id="nx-os-01-04-q07" depth="standard"}
:::

:::practice{id="nx-os-01-04-q08" depth="standard"}
:::

:::practice{id="nx-os-01-04-q09" depth="standard"}
:::

:::practice{id="nx-os-01-04-q10" depth="standard"}
:::

:::practice{id="nx-os-01-04-q11" depth="standard"}
:::

:::practice{id="nx-os-01-04-q12" depth="standard"}
:::

:::practice{id="nx-os-01-04-q13" depth="standard"}
:::

:::practice{id="nx-os-01-04-q14" depth="standard"}
:::
:::practice{id="nx-os-01-04-q15" depth="standard"}
:::

:::practice{id="nx-os-01-04-q16" depth="standard"}
:::

:::practice{id="nx-os-01-04-q17" depth="standard"}
:::

:::practice{id="nx-os-01-04-q18" depth="standard"}
:::

:::practice{id="nx-os-01-04-q19" depth="standard"}
:::

:::practice{id="nx-os-01-04-q20" depth="standard"}
:::

:::practice{id="nx-os-01-04-q21" depth="standard"}
:::

:::practice{id="nx-os-01-04-q22" depth="standard"}
:::

:::practice{id="nx-os-01-04-q23" depth="standard"}
:::

:::practice{id="nx-os-01-04-q24" depth="standard"}
:::

:::practice{id="nx-os-01-04-q25" depth="standard"}
:::

:::practice{id="nx-os-01-04-q26" depth="standard"}
:::

:::practice{id="nx-os-01-04-q27" depth="standard"}
:::

:::practice{id="nx-os-01-04-q28" depth="standard"}
:::

:::practice{id="nx-os-01-04-q29" depth="standard"}
:::

:::practice{id="nx-os-01-04-q30" depth="standard"}
:::

:::practice{id="nx-os-01-04-q31" depth="standard"}
:::

:::practice{id="nx-os-01-04-q32" depth="standard"}
:::

:::practice{id="nx-os-01-04-q33" depth="standard"}
:::

:::practice{id="nx-os-01-04-q34" depth="standard"}
:::

:::practice{id="nx-os-01-04-q35" depth="standard"}
:::

:::practice{id="nx-os-01-04-q36" depth="standard"}
:::

:::practice{id="nx-os-01-04-q37" depth="standard"}
:::

:::practice{id="nx-os-01-04-q38" depth="standard"}
:::

:::practice{id="nx-os-01-04-q39" depth="standard"}
:::

:::practice{id="nx-os-01-04-q40" depth="standard"}
:::

:::practice{id="nx-os-01-04-q41" depth="standard"}
:::

:::practice{id="nx-os-01-04-q42" depth="standard"}
:::

:::practice{id="nx-os-01-04-q43" depth="standard"}
:::

:::practice{id="nx-os-01-04-q44" depth="standard"}
:::

:::practice{id="nx-os-01-04-q45" depth="standard"}
:::

:::practice{id="nx-os-01-04-q46" depth="standard"}
:::

:::practice{id="nx-os-01-04-q47" depth="standard"}
:::

:::practice{id="nx-os-01-04-q48" depth="standard"}
:::

:::practice{id="nx-os-01-04-q49" depth="standard"}
:::

:::practice{id="nx-os-01-04-q50" depth="standard"}
:::

:::practice{id="nx-os-01-04-q51" depth="standard"}
:::

:::practice{id="nx-os-01-04-q52" depth="standard"}
:::

:::practice{id="nx-os-01-04-q53" depth="standard"}
:::

:::practice{id="nx-os-01-04-q54" depth="standard"}
:::

:::practice{id="nx-os-01-04-q55" depth="standard"}
:::

:::practice{id="nx-os-01-04-q56" depth="standard"}
:::

:::practice{id="nx-os-01-04-q57" depth="standard"}
:::

:::practice{id="nx-os-01-04-q58" depth="standard"}
:::

:::practice{id="nx-os-01-04-q59" depth="standard"}
:::

:::practice{id="nx-os-01-04-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A process is always in exactly one of five states: **new, ready, running, waiting (blocked), terminated**. GATE's names: ready / running / blocked / terminated; books differ (Silberschatz "waiting", Tanenbaum only three states, xv6 SLEEPING/RUNNABLE/RUNNING).
- **Six transitions:** new→ready (admit, long-term scheduler), ready→running (dispatch), running→ready (preempt, timer — its presence means the OS is **preemptive**), running→waiting (I/O/event), waiting→ready (event done), running→terminated (exit). All other pairs are impossible — especially **waiting→running** and **ready→waiting** ("only the running process acts").
- **Seven-state model:** add ready-suspend and waiting-suspend; swapping moves processes between memory and disk; an event completing while suspended moves the process to the *suspended* twin (waiting-suspend → ready-suspend).
- **Queues hold PCBs:** job queue (on disk), ready queue (in memory, read by the CPU scheduler), one device queue per device. The number of ready processes is bounded by memory, **independent of the number of CPUs** (only the running count equals n).
- **Schedulers:** long-term (job→ready, rare, sets the degree of multiprogramming), short-term (ready→running, every few ms), medium-term (swap out/in, under memory pressure); the **dispatcher** performs the hand-over and its runtime is pure dispatch latency.
- The **PCB** holds PID/PPID, PC + registers + state, scheduling, memory (page-table base), I/O, accounting; every transition updates it.
- A **context switch** = trap → save old PCB state → schedule → switch page-table base + flush TLB → load new PCB state → resume; it never swaps the image to disk. Cost $s$ gives overhead $s/(q+s)$; a mode switch $t_1$ is always cheaper than a process switch $t_2$.
- **Counting rule (GATE 2025):** each I/O request and each return from I/O is a context switch, so ready-queue entries = number of I/O operations (initial entry excluded): 1 scanf + 20 printf = **21**.
:::
