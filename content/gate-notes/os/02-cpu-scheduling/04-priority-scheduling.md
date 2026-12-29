---
id: priority-scheduling
subject: os
chapter: cpu-scheduling
title: "Priority scheduling, aging and multilevel queues"
order: 4
prerequisites: [scheduling-basics]
pyq_topics: [os/scheduling]
est_minutes: 85
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every schedule, time and average is computed by content/gate-notes/_checks/os/schedlib.py and content/gate-notes/_checks/os/mlfqlib.py and re-checked in content/gate-notes/_checks/os/ch2_l04_priority.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 5 (5.3.4 priority scheduling, starvation and aging, priority with round robin; 5.3.5 multilevel queues; 5.3.6 multilevel feedback queues and their parameters; 5.5 multiprocessor scheduling)."
  - "Silberschatz, Galvin, Gagne, 10th ed., Chapter 6 (priority inversion and priority inheritance, with the synchronisation tools)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.4.3 (priority scheduling with priority classes and round robin inside a class, dynamic priorities for I/O-bound processes, multiple queues as in CTSS) and Section 2.3 (the priority inversion problem)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 9 (priority queuing and starvation, feedback scheduling with multiple queues and growing quanta) and Chapter 10 (multiprocessor scheduling)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 8 (the multi-level feedback queue: its basic rules, demotion after using an allotment, the priority boost, better accounting against gaming, tuning)."
  - "PYQs: src/gate/questions.json (cse-2013-cs-10, cse-2017-2-cs-51, it-2005-cs-60, it-2006-cs-54, cse-2023-cs-17, cse-2025-1-cs-28) with the verified solutions in src/gate/solutions; every key re-derived in ch2_l04_priority.py."
updated: "2026-12-29"
---

You are on a video call while your laptop makes a backup in the background. Both want the CPU. If the backup is ten milliseconds late, nobody will ever know. If the call is late, your voice breaks up.

Round robin gives both the same turns. Shortest-first looks only at their length. Neither can say what *you* would say at once: **the call matters more**. This lesson adds that sentence to the scheduler.

:::why{#why-priority}
- **The problem:** some work is more urgent than other work, and none of the rules so far can express it.
- **The obvious way:** give every process a number for its importance, and always run the most important one that is ready.
- **Where it hurts:** if important work keeps coming, the unimportant never runs. And many processes have the *same* number.
- **The idea:** keep the numbers, but let them change. Waiting raises your number, hogging the CPU lowers it, and equals take turns.
:::

:::viz{#story-er-viz spec="os-story-er" mode="animate"}
:::

:::terms{#terms-priority}
- **Priority:** a number for how important a process is. Some systems use small numbers for "important", others large ones.
- **Aging:** raising a process's priority the longer it waits.
- **Level or class:** all processes with the same priority, often with a queue of their own.
- **Interactive and batch:** work that somebody is watching, and work that only has to be done by morning.
- **Lock:** a "do not disturb" sign on something shared. Only the one who holds it may go in.
:::

:::world{#world-priority}
- **`nice` on Linux and macOS:** `nice -n 19 backup.sh` starts a job that politely lets the others go first.
- **Task Manager in Windows:** you can set the priority of a process by hand.
- **Your phone:** the app on the screen is treated better than apps in the background.
- **Airports and hospitals:** they use classes with separate queues, and must also take care that nobody waits for ever.
:::

**How the lesson grows.** Each step repairs what the step before it broke:

1. Run the most important first (**priority scheduling**).
2. The unimportant may never run (**starvation**), so waiting must count (**aging**).
3. Many are equally important, so equals take turns (**round robin among equals**).
4. Different kinds of work want different rules (**multilevel queues**).
5. Nobody tells us the kind, so watch how a process behaves (**multilevel feedback queues**, MLFQ).

At the end come **priority inversion**, where the rule backfires, and GATE's questions with **two processors**.

## Where this fits

- **You can already:** draw Gantt charts and use $\text{WT} = \text{TAT} - \text{BT}$ (without I/O), from [scheduling basics](lesson:scheduling-basics).
- **Good to know, not required:** SJF, SRTF and round robin. We repeat what we need, and you will see that priority scheduling *contains* some of them.
- **What comes next:** priority inversion is solved properly in Chapter 3. The two-processor questions lead to the next lesson.

## The idea of priority

:::intuition{#priority-intuition title="A hospital emergency room" depth="standard"}
A hospital emergency room does not treat people in the order they walk in.

- A nurse gives each patient a level of urgency.
- A free doctor takes the **most urgent** patient. A heart attack goes before a sprained ankle that has waited an hour.
- If somebody more urgent arrives, the doctor may even leave the ankle half bandaged.
- On a busy night the ankle may wait until morning. That is the danger.

The scheduler is the nurse and the doctor. The processes are the patients.
:::

:::definition{#priority-scheduling-def term="Priority scheduling" depth="standard"}
In **priority scheduling** every process has a number called its **priority**. Whenever the scheduler
makes a decision, it gives the CPU to the ready process with the **highest priority**. Processes with
equal priority are served in a stated order, usually FCFS (or round robin, as we see later).
:::

Where does the number come from? The books name two sources:

- **Internal:** the OS works it out from what it can measure: memory needs, open files, I/O time against CPU time, the length of recent bursts.
- **External:** somebody decides it: how important the user or job is, what was paid, what the administrator chose.

On Unix-like systems a user can lower the priority of their own job with `nice`, being "nice" to the others. Raising it normally needs the administrator.

### Which number is "high"?

Here is the first trap. A priority is a number, but **there is no general agreement whether small or large means "more important"**.

- **Small is high:** Silberschatz, most Unix systems, and the GATE 2017 question (0 is the best).
- **Large is high:** Windows (31 is the highest) and the IT 2005 question (10 is the highest).

So read the question's rule before you draw anything.

:::definition{#priority-convention term="The priority convention" depth="standard"}
A question must say which way its numbers run, and you must read it before drawing anything. In this
lesson, as in GATE questions that say "0 is the highest", **a smaller number means a higher priority**
unless we say otherwise. When we write "P2 (2) beats P1 (3)", the number in brackets is the priority
number.
:::

:::trap{#trap-convention title="Read which way the numbers run" depth="standard"}
The same table gives completely different schedules under the two conventions (Example "the same table,
the other convention" below shows the average waiting time moving from 4.2 to 6). Examiners pick the
option that corresponds to the wrong convention as a distractor. Before drawing the Gantt chart, write
"high = small" or "high = big" at the top of your rough work.
:::

## Non-preemptive priority

What if somebody important arrives while another is being served? There are two answers. The first is the bank counter: the clerk finishes with the present customer, however long it takes, and only *then* looks up to choose the next one. In this **non-preemptive** form, priorities matter only when the CPU becomes free.

:::definition{#nonpreemptive-priority term="Non-preemptive priority scheduling" depth="standard"}
When the running process finishes its CPU burst (it ends or blocks), the scheduler picks the ready process
with the highest priority. A process that arrives with a higher priority while another runs simply joins
the ready queue: it waits until the running burst ends.
:::

So the method of [scheduling basics](lesson:scheduling-basics) applies with one change: at every
decision point, instead of taking the head of a FIFO queue, take the highest-priority process present at
that moment. The trap is the word "present". A process that has not yet arrived cannot be chosen, no
matter how important it is.

**Why it matters in GATE:** IT 2005 asks for the same jobs under both forms and the two answers differ
(30 against 42 for the middle job). **Common mistake:** choosing a process that arrives later than the
decision point, because it looks more important on paper.

### Worked examples: non-preemptive priority

::::example{#ex-np-all0 level="easy" title="Everyone arrives at time 0" depth="quick"}
Four processes arrive at time 0: A (burst 4, priority 2), B (3, 1), C (6, 4), D (2, 3). Smaller numbers
are higher priorities. Find the average waiting time under non-preemptive priority scheduling.

:::step{why="All are present at 0, so the whole order is decided by priority: 1, 2, 3, 4."}
Order B, A, D, C. Gantt chart: B 0–3, A 3–7, D 7–9, C 9–15.
:::

:::step{why="With everyone arriving at 0, a process waits exactly until it starts."}
$\text{WT}$: A 3, B 0, C 9, D 7.
:::

:::answer
Average waiting time $= (3 + 0 + 9 + 7)/4 = 19/4 = 4.75$. With all arrivals at 0, non-preemptive
priority is just "sort by priority, then run like FCFS".
:::
::::

::::example{#ex-np-running level="medium" title="The running example, non-preemptive" depth="standard"}
This lesson's running example: P1 arrives at 0 (burst 5, priority 3), P2 at 1 (3, 2), P3 at 2 (4, 4),
P4 at 3 (2, 1) and P5 at 6 (3, 2). Smaller is higher. Draw the non-preemptive priority schedule and find
the average waiting time.

:::step{why="At 0 only P1 has arrived, so it starts, and without preemption it keeps the CPU to the end of its burst."}
P1 0–5, even though P2 and P4, both more important, arrive meanwhile.
:::

:::step{why="At 5 the ready processes are P2 (2), P3 (4), P4 (1). The best is P4."}
P4 5–7.
:::

:::step{why="At 7: P2 (2), P3 (4) and P5 (2, arrived at 6). P2 and P5 tie; P2 arrived first."}
P2 7–10, then P5 (2) beats P3 (4): P5 10–13, and finally P3 13–17.
:::

:::step{why="WT = start − arrival, since nobody is preempted."}
P1 0, P2 $7 - 1 = 6$, P3 $13 - 2 = 11$, P4 $5 - 3 = 2$, P5 $10 - 6 = 4$.
:::

:::answer
Average waiting time $= 23/5 = 4.6$. Notice the tie rule: when priorities are equal, the process that
arrived earlier goes first (that is FCFS among equals, the usual default).
:::
::::

::::example{#ex-np-late level="easy" title="A more important process arrives too late" depth="quick"}
A arrives at 0 (burst 6, priority 2), B at 2 (burst 3, priority 1); smaller is higher. Non-preemptive
priority scheduling. When does B run?

:::step{why="At 0 only A has arrived, and without preemption the running burst always finishes first."}
A runs 0–6, even though B (priority 1, more important) arrives at 2.
:::

:::step{why="At 6 A's burst ends; B is the only ready process."}
B runs 6–9.
:::

:::answer
B runs 6–9. Waiting times A 0, B 4, average 2. In the non-preemptive form, an arrival can never interrupt
a running burst, however important it is.
:::
::::

::::example{#ex-np-tie level="easy" title="Equal priorities go by arrival order" depth="quick"}
P1 arrives at 0 (burst 4, priority 2), P2 at 1 (3, 2), P3 at 2 (2, 2). Non-preemptive priority. Draw the
schedule and the average waiting time.

:::step{why="P1 is alone at 0 and runs to 4."}
P1 0–4.
:::

:::step{why="At 4, P2 and P3 tie at priority 2; the earlier arrival goes first."}
P2 4–7, then P3 7–9.
:::

:::answer
Waiting times 0, 3, 5; average $8/3 \approx 2.67$. Ties are broken FCFS unless the question says otherwise.
:::
::::

## Preemptive priority scheduling

The second answer is the emergency room: the doctor leaves the ankle at once when the heart attack comes in. In this **preemptive** form, the scheduler also acts whenever a process becomes ready, because it arrives or comes back from I/O. If the newcomer is more important than the running process, it takes the CPU.

:::definition{#preemptive-priority term="Preemptive priority scheduling" depth="standard"}
Whenever a process enters the ready queue, its priority is compared with the running process's. If the
newcomer's priority is **strictly higher**, the running process is preempted: it goes back to the ready
queue with its remaining burst, and the newcomer runs. If the newcomer's priority is equal or lower, the
running process continues.
:::

The word "strictly" matters. Preempting for an *equal* priority would buy nothing (both are equally
important) and would cost a context switch, so no textbook scheduler does it and GATE questions assume it
is not done. The same rule appears in SRTF, where an arrival preempts only if its burst is strictly
shorter than the running process's remaining time.

**Why it matters in GATE:** GATE 2017 is exactly this — five processes, preemptive priority, and the
average waiting time comes out to 29; watch it worked step by step in the two animated walkthroughs at
the end of the lesson. **Common mistake:** preempting on an equal priority; only
a strictly higher priority preempts.

The whole decision fits in nine lines of code. The animation runs the running example through them,
with the current line highlighted, the ready queue on the right and the Gantt chart below.

:::viz{#prio-code-viz spec="os-prio-code" mode="animate" depth="standard"}
:::

The animation runs the running example under preemptive priority. The ready queue is drawn in priority
order, best first; each item is written as name·priority.

:::viz{#prio-preemptive-viz spec="os-prio-preemptive" mode="animate" depth="standard"}
:::

:::table{#pp-table title="Preemptive priority on the running example" depth="standard"}
| Process | AT | BT | Priority | CT | TAT = CT − AT | WT = TAT − BT |
|:--|--:|--:|--:|--:|--:|--:|
| P1 | 0 | 5 | 3 | 13 | 13 | 8 |
| P2 | 1 | 3 | 2 | 6 | 5 | 2 |
| P3 | 2 | 4 | 4 | 17 | 15 | 11 |
| P4 | 3 | 2 | 1 | 5 | 2 | 0 |
| P5 | 6 | 3 | 2 | 9 | 3 | 0 |
| Average | | | | | 7.6 | 4.2 |
:::

The two forms side by side show what preemption changes. The important jobs (P4, P5) get through
faster; the job that happened to start first (P1) pays for it.

:::viz{#prio-modes-viz spec="os-prio-modes" mode="animate" depth="standard"}
:::

**Try it: may the newcomer interrupt?** One switch in the figure decides it: the running process keeps the CPU, or it may be thrown out.

:::machine{#fig-priority spec="os-02-priority" depth="quick"}
:::

- **May be thrown out:** P2 (priority 1) takes over the moment it arrives. Mean waiting time: 3.5.
- **Keeps the CPU:** the same P2 has to wait until P1 is done at 6. The mean rises to 4.75.
- **Equal priorities:** here both forms give one and the same chart. An equal newcomer never interrupts.

:::trick{#prio-procedure title="Drawing a preemptive priority chart quickly" depth="standard"}
1. Mark every **event time** on the axis: every arrival and, if there is I/O, every return from I/O.
   Preemption can only happen at these times or when a burst ends, so between two events the running
   process simply continues.
2. At each event, list the ready processes with their priorities and **remaining** times. The best one
   runs; ties go to the one already running (strictly-higher rule), otherwise to the earlier arrival.
3. After the last arrival nothing can preempt any more: finish the remaining processes in priority order,
   like non-preemptive scheduling.
4. Use $\text{WT} = \text{CT} - \text{AT} - \text{BT}$, never "start − arrival": preempted processes wait
   more than once.

A check that catches most slips: the total of all waiting times equals
$\sum \text{CT} - \sum \text{AT} - \sum \text{BT}$.
:::

:::theorem{#prio-generalises name="Priority scheduling contains FCFS, SJF and SRTF" depth="standard"}
With ties broken by arrival:

1. non-preemptive priority with priority number = **arrival time** is FCFS;
2. non-preemptive priority with priority number = **length of the next CPU burst** is SJF;
3. preemptive priority with priority number = **remaining burst time**, re-evaluated at every arrival, is
   SRTF.
:::

:::proof{#prio-generalises-proof of="prio-generalises" depth="standard"}
Each policy is defined by the rule it uses at a decision point, and in each case the priority rule picks
the same process. (1) The ready process with the smallest arrival time is the head of the FCFS queue.
(2) The ready process with the smallest next burst is SJF's choice, and both forms are non-preemptive, so
decision points are the same (bursts end). (3) SRTF preempts exactly when an arrival's burst is strictly
shorter than the running process's remaining time, which is the strictly-higher-priority rule for
priority = remaining time. The running process's remaining time keeps shrinking as it runs, so its
priority keeps getting better, which is why the priority must be re-evaluated at each arrival rather
than fixed once. Since the same process is chosen at every decision point, the schedules are identical.
:::

The theorem explains why the books call SJF "a special case of priority scheduling". It also tells you
what goes wrong with SJF: everything that goes wrong with priority scheduling, starvation first of all.

:::note{#recap-priority title="Recap" depth="quick"}
Priority scheduling runs the most important ready process. Read which way the numbers run. Non-preemptive:
priorities matter only when the CPU frees. Preemptive: an arrival or an I/O return takes the CPU only if
it is strictly more important. FCFS, SJF and SRTF are all priority scheduling with a particular choice of
priority.
:::

### Worked examples: preemptive priority

::::example{#ex-pp-running level="medium" title="The running example, preemptive" depth="standard"}
Same five processes as before (P1 0/5/3, P2 1/3/2, P3 2/4/4, P4 3/2/1, P5 6/3/2; arrival/burst/priority,
smaller is higher). Draw the preemptive priority schedule and find the average waiting and turnaround
times.

:::step{why="Events (arrivals) are at 0, 1, 2, 3, 6."}
At 0, P1 runs. At 1, P2 (2) is strictly better than P1 (3): P1 is preempted with 4 left. P2 runs.
:::

:::step{why="At 2, P3 (4) is worse than P2 (2): no change. At 3, P4 (1) is better than P2 (2)."}
P2 is preempted with 1 left. P4 runs 3–5 and finishes.
:::

:::step{why="At 5 the ready processes are P1 (3, 4 left), P2 (2, 1 left), P3 (4). P2 is best."}
P2 runs 5–6 and finishes. At 6, P5 (2) arrives just as the CPU frees; the ready processes are P1 (3),
P3 (4), P5 (2), so P5 runs 6–9.
:::

:::step{why="No more arrivals: finish in priority order."}
P1 9–13, P3 13–17.
:::

:::step{why="WT = CT − AT − BT."}
P1 $13 - 0 - 5 = 8$, P2 $6 - 1 - 3 = 2$, P3 $17 - 2 - 4 = 11$, P4 0, P5 0.
:::

:::answer
Average WT $= 21/5 = 4.2$; average TAT $= 38/5 = 7.6$. Check: $\sum\text{CT} = 50$, $\sum\text{AT} = 12$,
$\sum\text{BT} = 17$, and $50 - 12 - 17 = 21$. ✓
:::
::::

::::example{#ex-convention level="medium" title="The same table, the other convention" depth="standard"}
Take the running example but suppose the question says "a **larger** number means a higher priority".
Find the preemptive schedule and the average waiting time.

:::step{why="Now 4 is the best priority and 1 the worst."}
P1 (3) runs 0–2: P2 (2) at 1 is worse. At 2, P3 (4) is better than P1 (3): P1 is preempted with 3 left.
P3 runs 2–6 and finishes (P4 (1) at 3 and P5 (2) at 6 are worse).
:::

:::step{why="At 6 the ready processes are P1 (3), P2 (2), P4 (1), P5 (2)."}
P1 6–9. Then P2 and P5 tie at 2; P2 arrived earlier: P2 9–12, P5 12–15, P4 15–17.
:::

:::answer
Waiting times P1 4, P2 8, P3 0, P4 12, P5 6; average $30/5 = 6$, against 4.2 with the other convention.
Same table, same algorithm, a different answer: always read the convention first.
:::
::::

::::example{#ex-strict level="easy" title="Equal priority does not preempt" depth="quick"}
A arrives at 0 (burst 5, priority 2), B at 2 (burst 3, priority 2), C at 6 (burst 1, priority 1).
Smaller is higher. Draw the preemptive priority schedule.

:::step{why="B's priority equals A's, so B's arrival is not a reason to preempt A."}
A runs 0–5 and finishes. B starts at 5.
:::

:::step{why="C (1) is strictly better than B (2)."}
At 6, C preempts B (2 left): C 6–7, then B 7–9.
:::

:::answer
Gantt chart A 0–5, B 5–6, C 6–7, B 7–9. Waiting times: A 0, B $9 - 2 - 3 = 4$, C 0. Preempting A at 2
for B would be wrong: equal priority never preempts.
:::
::::

::::example{#ex-two-modes level="gate" title="Turnaround with and without preemption (IT 2005 style)" depth="standard"}
Three processes, where a **larger number is a higher priority**: X arrives at 0 (burst 8, priority 1),
Y at 2 (6, 5), Z at 4 (5, 9). Find Y's turnaround time under preemptive and under non-preemptive
priority scheduling.

:::step{why="Preemptive: every arrival is more important than the running process."}
X 0–2; Y (5) preempts X (1) at 2; Z (9) preempts Y at 4 and runs 4–9 to completion.
:::

:::step{why="After Z, Y (5) beats X (1)."}
Y runs its remaining 4 units 9–13; X runs 13–19. Y's turnaround $= 13 - 2 = 11$.
:::

:::step{why="Non-preemptive: X keeps the CPU to 8. At 8, Z (9) beats Y (5)."}
X 0–8, Z 8–13, Y 13–19. Y's turnaround $= 19 - 2 = 17$.
:::

:::answer
11 (preemptive) and 17 (non-preemptive). Y, the middle priority, gains from preemption because it can
push X aside; without preemption it is stuck behind both. A quick sanity check: in both schedules the CPU
is busy from 0 to 19 = 8 + 6 + 5.
:::
::::

::::example{#ex-sjf-prio level="medium" title="SJF is priority scheduling" depth="standard"}
J1 arrives at 0 (burst 7), J2 at 1 (4), J3 at 2 (1), J4 at 3 (4). Schedule them by non-preemptive SJF,
then by non-preemptive priority with each job's priority number equal to its burst.

:::step{why="SJF: J1 is alone at 0 and runs to 7. At 7, J3 (1) is the shortest; then J2 and J4 tie at 4 and J2 arrived first."}
J1 0–7, J3 7–8, J2 8–12, J4 12–16.
:::

:::step{why="Priority = burst gives every job the same rank as in SJF, and ties are broken the same way."}
The priority schedule is J1 0–7, J3 7–8, J2 8–12, J4 12–16: identical.
:::

:::answer
Both give waiting times 0, 7, 5, 9 (for J1, J2, J3, J4), average $21/4 = 5.25$. This is the theorem in
action; it is also why SJF can starve a long job exactly as priority scheduling can starve a
low-priority one.
:::
::::

::::example{#ex-pp-tail level="medium" title="After the last arrival, finish in priority order" depth="standard"}
A arrives at 0 (burst 5, priority 3), B at 1 (2, 2), C at 2 (4, 1); smaller is higher. Preemptive
priority. Draw the schedule and the average waiting time.

:::step{why="At 1, B (2) is strictly better than A (3)."}
A 0–1, B 1–2. At 2, C (1) is strictly better than B (2): C runs 2–6 and finishes.
:::

:::step{why="At 6 the ready processes are B (2, 1 left) and A (3, 4 left). No more arrivals exist."}
B 6–7, then A 7–11.
:::

:::answer
Gantt chart A 0–1, B 1–2, C 2–6, B 6–7, A 7–11. Waiting times: A $11 - 0 - 5 = 6$, B $7 - 1 - 2 = 4$,
C 0; average $10/3 \approx 3.33$. After the last arrival the tail is plain priority order, like the
non-preemptive form.
:::
::::

## Priority with I/O

On the video call, your voice arrives in small packets. Between two packets the call waits for I/O, and the backup may run. What must happen when the next packet arrives?

- The return from I/O is a **decision point**, just like an arrival.
- A preemptive scheduler compares the call's priority with the running backup's, and gives the CPU back to the call at once.

You draw it as in [scheduling basics](lesson:scheduling-basics): one row for the CPU, one for each process's I/O. Each process has its own device unless the question says otherwise.

**Why it matters in GATE:** IT 2006 gives CPU and I/O bursts and asks for finish times; the two I/O
returns are the moments everything changes. **Common mistake:** treating only arrivals as decision
points and forgetting that a return from I/O can preempt.

:::viz{#prio-io-viz spec="os-prio-io" mode="animate" depth="standard"}
:::

::::example{#ex-prio-io level="gate" title="Finish times with CPU and I/O bursts (IT 2006 style)" depth="standard"}
Under preemptive priority (smaller is higher), A arrives at 0 with bursts CPU 2, I/O 3, CPU 2 and
priority 2; B arrives at 1 with CPU 4, I/O 2, CPU 2 and priority 3; C arrives at 2 with CPU 1, I/O 2, CPU 2
and priority 1. Each process has its own I/O device. Find the finish times.

:::step{why="Events so far: arrivals at 0, 1, 2. B (3) at 1 is worse than A (2)."}
A runs 0–2 and starts its I/O, which ends at 5. C arrives at 2 and runs its 1-unit burst 2–3; its I/O
ends at 5.
:::

:::step{why="At 3 only B is ready."}
B runs 3–5 (2 of its 4 units).
:::

:::step{why="At 5 both A and C return from I/O. C (1) is strictly better than B (3)."}
B is preempted with 2 left. C runs 5–7 and finishes at 7.
:::

:::step{why="At 7, A (2) beats B (3)."}
A runs 7–9 and finishes at 9. B runs 9–11, does I/O 11–13 (the CPU idles), and runs 13–15.
:::

:::answer
A 9, B 15, C 7. The two returns at 5 are the key moments; forgetting that an I/O return can preempt gives
B the CPU until 7 and wrong finish times. Check: CPU work $4 + 6 + 3 = 13$ plus idle time 2 (11 to 13)
gives 15. ✓
:::
::::

::::example{#ex-prio-io2 level="medium" title="A high-priority process returns from I/O mid-run" depth="standard"}
A arrives at 0 with bursts CPU 3, I/O 2, CPU 2 and priority 2; B arrives at 1 with CPU 2, I/O 3, CPU 3
and priority 1 (highest). Each has its own I/O device. Preemptive priority. Find the finish times.

:::step{why="A runs 0–1 (1 of its 3 units); B (1) arrives at 1 and preempts A."}
B runs 1–3 and starts its I/O until 6.
:::

:::step{why="A is the only ready process: it finishes its first burst 3–5 and does I/O 5–7."}
The CPU idles 5–6.
:::

:::step{why="At 6 B returns from I/O with priority 1, strictly better than anything ready."}
B runs 6–9 and finishes. At 7 A returns but B is running and better: A runs 9–11 and finishes.
:::

:::answer
A finishes at 11, B at 9. Waiting time in the ready queue: A 4 (1–3 and 7–9), B 0. B's I/O return at 6
is the decision point that puts it ahead of A.
:::
::::

## Starvation and aging

Now the danger from the emergency room. A copy shop always takes "urgent, one page only" first. A student with a 200-page thesis is next in line, and has been next for five hours, because urgent pages keep coming. In a computer, a low-priority process can wait like this without any limit.

**Why it matters in GATE:** GATE 2023 asks which policies can starve a process; the test is "can later
arrivals overtake a waiting one without limit?". **Common mistake:** saying FCFS or round robin can
starve — new arrivals join the tail, so the wait is bounded.

:::definition{#starvation term="Starvation (indefinite blocking)" depth="standard"}
A process **starves** if it is ready to run but the scheduler keeps choosing others, so that its wait has **no upper bound**. For any time you name, there is a pattern of arrivals that keeps it waiting longer. Another name is **indefinite blocking**.

A policy "can starve a process" if such a pattern *exists*, even if normal days never produce it.
:::

Priority scheduling starves easily: one steady stream of more important processes is enough. A widely
retold story says that when an old IBM 7094 at MIT was shut down in 1973, a low-priority job submitted in
1967 was found still waiting; Silberschatz retells it, and true or not, it shows the danger.

:::definition{#aging term="Aging" depth="standard"}
**Aging** gradually raises the priority of a process the longer it waits in the ready queue. For example,
with priority numbers from 0 (best) to 127, the scheduler might lower a waiting process's number by 1
every 15 minutes, or in a CPU scheduler, every few milliseconds. However low it starts, the process
eventually reaches the best priority and must be scheduled.
:::

In the animation, a low-priority job L (priority 5) competes with a stream of priority-1 jobs, one every
2 units. Without aging it never runs. With aging, its priority number falls by 1 for every 2 units it
waits.

:::viz{#aging-viz spec="os-aging" mode="animate" depth="standard"}
:::

Now set the speed of aging yourself. The curve is the priority number of L.

:::machine{#fig-aging spec="os-02-aging" depth="quick"}
:::

- **0:** the line stays flat for ever. This is starvation.
- **2:** the line reaches 1 at time 8, and L runs at once. It came before the others, so it wins the tie.
- **4:** aging still saves L, but only at 16. Slower aging means a longer wait, never an endless one.

:::theorem{#aging-bound name="Aging bounds the wait for the best priority" depth="standard"}
Suppose priority numbers are integers from 0 (best) upwards, and a waiting process's number drops by 1
for every $k$ time units it waits. Then a process with starting number $p$ reaches priority 0 after at
most $p \cdot k$ units of waiting.
:::

:::proof{#aging-bound-proof of="aging-bound" depth="standard"}
Every $k$ units of waiting lower the number by 1, and the number never goes below 0. After $p \cdot k$
units of waiting it has dropped $p$ times, so it is 0. From then on no process has a strictly better
priority, so the process can no longer be overtaken by new arrivals: it is chosen as soon as the
processes already ahead of it at priority 0 are served (ties go to the earlier arrival, and new arrivals
are later). That last part is a finite wait, so the total wait is bounded.
:::

A practical detail: once an aged process has run, systems usually restore its normal priority, so that
aging does not permanently promote it. In our simulations an aged process keeps its improved priority
until its burst ends, which is enough for every GATE-style question.

:::trick{#trick-aging title="Aging arithmetic in one line" depth="standard"}
A process starts at number $p$ and loses 1 for every $k$ units it waits.

- To reach priority 0 it waits at most $p \cdot k$ units.
- To be **strictly better** than a stream at priority $s$, it only needs to reach $s - 1$: that is $(p - s + 1) \cdot k$ units, often much less.

*Worked use:* a process enters at 100, a stream at 20 keeps the CPU busy, and the number drops every 10 ms. Reaching 0 takes $100 \cdot 10 = 1000$ ms. Beating the stream takes $(100 - 20 + 1) \cdot 10 = 810$ ms. At 800 ms it only ties at 20.
:::

### Worked examples: starvation and aging

::::example{#ex-aging-rate level="easy" title="How long can aging take?" depth="quick"}
Priority numbers run from 0 (best) to 127. A waiting process's number drops by 1 every 10 ms. (a) What is
the longest a process can wait before it reaches priority 0? (b) A process enters at 100 while a steady
stream of processes at priority 20 keeps the CPU busy. How long until it is **strictly** better than the
stream?

:::step{why="(a) The worst case starts at 127 and needs 127 drops."}
$127 \times 10 = 1270$ ms.
:::

:::step{why="(b) Strictly better than 20 means number 19 or less: 100 − 19 = 81 drops."}
$81 \times 10 = 810$ ms. (After 80 drops, at 800 ms, it only ties with the stream at 20.)
:::

:::answer
(a) 1270 ms, about 1.3 s. (b) 810 ms; at 800 ms it ties, and whether a tie is enough depends on the tie
rule (if ties go to the earlier arrival, which our process usually is, 800 ms already suffices).
:::
::::

::::example{#ex-aging-sim level="medium" title="Reading the aging animation" depth="standard"}
L arrives at 0 with burst 2 and priority 5. High-priority jobs H0, H1, … (burst 2, priority 1) arrive at
0, 2, 4, …. Preemptive priority, ties to the earlier arrival. Aging lowers a waiting job's number by 1
every 2 units. When does L start, with and without aging?

:::step{why="Without aging, at every decision point (0, 2, 4, …) a fresh priority-1 job is ready, and 1 beats 5."}
L never runs while the stream lasts.
:::

:::step{why="With aging, L's number after waiting t units is 5 − t/2."}
At 2, 4, 6 its number is 4, 3, 2: still worse than 1, so H1, H2, H3 run.
:::

:::step{why="At 8 its number is 1, equal to the newcomer H4's, and L arrived earlier."}
L wins the tie and runs 8–10.
:::

:::answer
Without aging: never (it starves). With aging: L starts at 8, which matches the bound $(5 - 1) \times 2 =
8$ units to reach the stream's priority. The theorem's bound of $5 \times 2 = 10$ is for reaching 0,
which L did not even need.
:::
::::

::::example{#ex-aging-stream level="medium" title="Beating a priority stream by aging" depth="standard"}
Priority numbers run from 0 (best) upwards. A process P enters the ready queue with number 60 while a
steady stream of processes at number 10 keeps the CPU busy. Aging drops a waiting process's number by 1
every 5 ms. (a) After how long is P strictly better than the stream? (b) After how long does it reach 0?

:::step{why="Strictly better than 10 means number 9 or less: $60 - 9 = 51$ drops."}
$51 \times 5 = 255$ ms. (At 250 ms P merely ties at 10.)
:::

:::step{why="Reaching 0 needs 60 drops."}
$60 \times 5 = 300$ ms.
:::

:::answer
(a) 255 ms — the formula $(p - s + 1) \cdot k$ with $p = 60$, $s = 10$, $k = 5$. (b) 300 ms — the
theorem's bound $p \cdot k$. Usually beating the stream (a) is all that matters.
:::
::::

::::example{#ex-wait-prio level="gate" title="Priority equal to waiting time (GATE 2013 style)" depth="standard"}
A scheduler sets every process's priority to the time it has waited so far (larger is higher), starting
at 0 for everybody, and re-evaluates every $T = 2$ time units (or when the running process ends). P1, P2,
P3 arrive at 0 with bursts 3, 5, 2 and no I/O. Ties go to the lower process number. Draw the schedule.
Which policy is this?

:::step{why="At 0 everyone has waited 0; the tie goes to P1."}
P1 runs 0–2. Meanwhile P2 and P3 each wait 2.
:::

:::step{why="At 2: P1 waited 0, P2 and P3 waited 2. Tie between P2 and P3 goes to P2."}
P2 runs 2–4. Now P1 has waited 2, P3 has waited 4.
:::

:::step{why="At 4, P3 (waited 4) is highest; it needs only 2 and finishes at 6."}
P3 4–6. At 6, P1 and P2 have both waited 4 in total, and the tie goes to P1: it runs its last unit 6–7.
P2 runs 7–10.
:::

:::answer
P1 0–2, P2 2–4, P3 4–6, P1 6–7, P2 7–10: exactly round robin with quantum 2. The process that has just
run has waited least, so it goes to the "back"; the one that has waited longest is at the "front". When
all processes arrive together, this rule is round robin with quantum $T$, which is the GATE 2013 answer.
:::
::::

## Priority with round robin among equals

Real systems have few priority values and many processes, so many share the same value. Who goes first among equals? First come, first served would let one long job hold the CPU against everybody as important as itself.

You know the cure from the last lesson. So the standard mix is: **priority between levels, round robin within a level**.

**Why it matters in GATE:** questions that say "one queue per priority, round robin inside each" expect
exactly this schedule. **Common mistake:** letting a lower level run while a higher level still has
work — levels never share the CPU.

:::definition{#rr-among-equals term="Priority with round robin" depth="standard"}
Keep one ready queue per priority value. Always serve the highest-priority non-empty queue; inside it,
give the processes the CPU in turn for one quantum each, as round robin does. A process that arrives in a
higher queue preempts a running process from a lower queue.
:::

:::viz{#prio-rr-viz spec="os-prio-rr" mode="animate" depth="standard"}
:::

::::example{#ex-prio-rr level="medium" title="Two priority levels, quantum 2" depth="standard"}
A (arrival 0, burst 5, priority 1), B (0, 3, 2), C (1, 4, 1) and D (2, 2, 2). Priority 1 is higher.
Round robin with quantum 2 among equal priorities. Find the schedule and the average waiting time.

:::step{why="Only the priority-1 queue is served while it has work; A and C take turns."}
A 0–2, C 2–4, A 4–6, C 6–8 (C finishes), A 8–9 (A finishes).
:::

:::step{why="Then the priority-2 queue: B and D take turns."}
B 9–11, D 11–13 (D finishes), B 13–14 (B finishes).
:::

:::step{why="WT = CT − AT − BT."}
A $9 - 0 - 5 = 4$, B $14 - 0 - 3 = 11$, C $8 - 1 - 4 = 3$, D $13 - 2 - 2 = 9$.
:::

:::answer
Average waiting time $27/4 = 6.75$. A and C shared the CPU fairly; B and D waited for both of them,
however long they took. Priority between levels can still starve the lower level: round robin only makes
things fair *within* a level.
:::
::::

::::example{#ex-prio-rr-q1 level="medium" title="Quantum 1 among equals" depth="standard"}
A (0, 4, priority 1), B (0, 3, 1) and C (1, 3, 2) are scheduled with preemptive priority and round robin
with quantum 1 among equal priorities; 1 is higher. Find the schedule and the average waiting time.

:::step{why="Priority 1 first, alternating every unit: A, B, A, B, A, B, A."}
A 0–1, B 1–2, A 2–3, B 3–4, A 4–5, B 5–6, A 6–7 (A done at 7, B done at 6).
:::

:::step{why="Only then does the priority-2 queue run: C 7–10."}
:::

:::answer
Completion times A 7, B 6, C 10. Waiting times A $7 - 0 - 4 = 3$, B $6 - 0 - 3 = 3$, C $10 - 1 - 3 = 6$;
average $12/3 = 4$. A small quantum among equals means more context switches but the same total waiting
here.
:::
::::

::::example{#ex-rr-levels level="easy" title="The lower level waits out the whole upper level" depth="quick"}
H1 arrives at 0 (burst 2, priority 1), L at 1 (burst 3, priority 2), H2 at 2 (burst 2, priority 1).
Preemptive priority with round robin (quantum 4) among equals. When does L run?

:::step{why="While any priority-1 process is ready, the priority-2 process L cannot run at all."}
H1 0–2, H2 2–4.
:::

:::step{why="At 4 the priority-1 queue is empty."}
L runs 4–7.
:::

:::answer
L runs 4–7 and finishes at 7; its waiting time is 3. Round robin inside a level does not protect a level
from a busy higher level.
:::
::::

## Priority inversion: when priorities backfire

There is one surprising way in which priorities fail. It needs a lock. Watch three people in an office:

1. The intern (low priority) has the only key to the meeting room and is just clearing up.
2. The boss (high priority) stands at the door and waits for the key.
3. A manager (medium priority) needs nothing from the room, but keeps calling the intern away.

So the boss waits for the *manager*, who is less important. Chapter 3 solves this in detail, but you should know its shape now.

:::viz{#inversion-viz spec="os-inversion" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** questions describe the shape (H blocked on L's lock, M preempting L) and ask
how long H waits with and without inheritance. **Common mistake:** forgetting that M — which needs no
lock — is what actually delays H.

:::definition{#priority-inversion term="Priority inversion" depth="standard"}
**Priority inversion** happens when a high-priority process H waits for a resource (a lock) held by a
low-priority process L, and a medium-priority process M, which does not need the lock, keeps preempting
L. L cannot finish and release the lock, so H, the most important process, effectively waits for M, a
less important one.
:::

The usual cure is **priority inheritance**. While L holds a lock that H is waiting for, L runs at H's priority, so M can no longer push it aside. When L releases the lock, it drops back.

A famous case is NASA's Mars Pathfinder lander (1997). Its computer kept resetting until the engineers switched priority inheritance on by remote command.

::::example{#ex-inversion level="medium" title="How long does H wait?" depth="standard"}
L (lowest priority) takes a lock at time 0 and needs 3 more units of CPU before releasing it. At time 1,
H (highest) arrives and asks for the lock. At time 1, M (middle, burst 10, no lock) also arrives.
Preemptive priority. When does H get the lock, without and with priority inheritance? (L has run 1 unit
by time 1, so 2 units remain.)

:::step{why="Without inheritance: H blocks on the lock; among the ready processes M beats L."}
M runs 1–11. Only then does L run its last 2 units, 11–13, and release the lock.
:::

:::step{why="With inheritance: once H blocks on L's lock, L runs at H's priority, which beats M."}
L runs 1–3 and releases the lock at 3; H takes it at once.
:::

:::answer
Without inheritance H gets the lock at 13; with inheritance at 3. The 10 extra units are exactly M's
burst: a process less important than H decided how long H waited.
:::
::::

::::example{#ex-inversion2 level="medium" title="Inversion arithmetic with different numbers" depth="standard"}
L (lowest priority) takes a lock at time 0 and needs 4 units of CPU in total before releasing it. At
time 2, H (highest, burst 2) arrives and blocks on the lock; M (middle, burst 8, needs no lock) also
arrives at 2. Preemptive priority. How long does H wait for the lock, without and with priority
inheritance?

:::step{why="By time 2, L has run 2 of its 4 units, so 2 remain. Without inheritance, M (middle) beats L (lowest) among the ready processes."}
M runs 2–10. Only then L runs 10–12 and releases the lock; H gets it at 12, having waited $12 - 2 = 10$.
:::

:::step{why="With inheritance, L runs at H's priority from t = 2, beating M."}
L runs 2–4 and releases the lock at 4; H waits $4 - 2 = 2$.
:::

:::answer
H waits 10 units without inheritance and 2 with it; the difference, 8, is exactly M's burst.
:::
::::

:::note{#recap-starvation title="Recap" depth="quick"}
Priority scheduling can starve low-priority processes; aging raises a waiting process's priority so its
wait is bounded. Equal priorities share the CPU by round robin. Priority inversion is a lock problem:
fixed by priority inheritance (Chapter 3).
:::

## Multilevel queue scheduling

So far all processes live under one rule. But different kinds want different things:

- **Interactive** programs want a quick answer. Round robin with a short quantum suits them.
- **Batch** jobs want to get much done. FCFS with few switches suits them.

One queue with one rule cannot give both. So use several queues.

:::intuition{#mlq-intuition title="Separate counters at a railway station" depth="standard"}
A large railway station has one counter for reserved tickets, one for unreserved tickets and one for senior citizens.

- Each counter has its own line and its own way of serving.
- You join the line for your kind of ticket, and you **stay** in it.
- The station must also share its staff among the counters: either the first counter always goes first, or each gets a part of the time.
:::

:::definition{#mlq term="Multilevel queue scheduling" depth="standard"}
A **multilevel queue** scheduler splits the ready processes into several **separate queues** by a
permanent property (system processes, interactive processes, batch processes, and so on). Each process is
assigned to one queue when it is created and **never moves**. Each queue has its own scheduling
algorithm. The scheduler must also schedule **between** the queues, in one of two ways:

1. **Fixed priority**: a queue is served only when every higher queue is empty, and an arrival in a
   higher queue preempts a process from a lower one;
2. **Time slicing**: each queue gets a share of CPU time (for example 80 % for the interactive queue,
   20 % for the batch queue), which it divides among its own processes.
:::

Fixed priority between queues is simple and gives the best response to the high queues, but it can starve
the low queues completely. Time slicing guarantees every queue some progress. The animation runs the same
four jobs both ways.

:::viz{#mlq-viz spec="os-mlq" mode="animate" depth="standard"}
:::

::::example{#ex-mlq-fixed level="medium" title="Two fixed queues" depth="standard"}
Q0 holds interactive jobs, scheduled round robin with quantum 2. Q1 holds batch jobs, scheduled FCFS. Q0
has fixed priority over Q1. Batch jobs B1 (arrival 0, burst 6) and B2 (1, 4); interactive jobs I1 (2, 3)
and I2 (3, 2). Find the completion times.

:::step{why="At 0 only B1 exists; Q0 is empty, so Q1 is served."}
B1 runs 0–2. At 2, I1 arrives in Q0 and preempts B1 (4 left), which waits at the front of Q1.
:::

:::step{why="Q0 is served in round robin while it has work: I1, then I2 (arrived at 3), then I1 again."}
I1 2–4, I2 4–6 (I2 finishes), I1 6–7 (I1 finishes).
:::

:::step{why="Q0 is empty at 7, so Q1 runs FCFS: B1 first (it is at the front), then B2."}
B1 7–11, B2 11–15.
:::

:::answer
Completion times: I2 6, I1 7, B1 11, B2 15. Waiting times I1 2, I2 1, B1 5, B2 10. Our convention: a
process preempted by a higher queue goes back to the **front** of its own queue, since it has not
finished its turn. Questions that need a different rule say so.
:::
::::

::::example{#ex-mlq-slice level="gate" title="What does a time share mean for a batch job?" depth="standard"}
A system gives 80 % of the CPU to its foreground queue and 20 % to its background queue, and the
foreground queue always has work. A background job needs 30 ms of CPU and is the only background job.
When does it finish, measured from when it is first ready? What if the split were fixed priority instead?

:::step{why="The background queue gets 20 % of every unit of time, and all of it goes to this one job."}
It receives 0.2 ms of CPU per ms, so it needs $30 / 0.2 = 150$ ms.
:::

:::step{why="Under fixed priority the background queue runs only when the foreground queue is empty, which here never happens."}
The job never finishes: it starves.
:::

:::answer
150 ms with time slicing; never with fixed priority. A time share turns "maybe never" into a guaranteed
rate of progress, at the cost of slowing the foreground queue by the same 20 %.
:::
::::

::::example{#ex-mlq-three level="medium" title="Three queues, fixed priority" depth="standard"}
Q0 (round robin, quantum 2) holds S (arrival 0, burst 4); Q1 (quantum 4) holds B (1, 6); Q2 (FCFS) holds
C (2, 5). Fixed priority: a queue runs only when all higher queues are empty. Find the completion times.

:::step{why="Q0 has work from t = 0, so Q1 and Q2 wait. S takes two quanta."}
S 0–2, S 2–4 (finishes at 4).
:::

:::step{why="Now Q1: B runs its quantum of 4, then 2 more (Q1 has no higher-priority competitor)."}
B 4–10.
:::

:::step{why="Then Q2: C 10–15."}
:::

:::answer
Completion times S 4, B 10, C 15. Waiting times S 0, B $10 - 1 - 6 = 3$, C $15 - 2 - 5 = 8$; average
$11/3 \approx 3.67$. Each lower queue paid for all the work above it.
:::
::::

## Multilevel feedback queues (MLFQ)

The weakness: a process's queue is fixed. Somebody must **tell** the scheduler whether a program is interactive or batch.

- A program that changes its behaviour stays in the wrong queue. A compiler first waits for its file, then computes for a minute.
- The rule we would like best, shortest job first, needs the burst lengths, and nobody knows them in advance.

The **multilevel feedback queue** cures both. It lets processes **move between queues** according to how they really behave.

It goes back to the CTSS system at MIT in the early 1960s (Fernando Corbató, later a Turing Award winner). Relatives of it have run in Unix variants, Windows and macOS. We follow the clear rules of OSTEP, Chapter 8, in our own words.

:::intuition{#mlfq-intuition title="Learn the job from the job" depth="standard"}
How can you find out whether a job is short, if nobody tells you? Try it:

1. **Assume it is short.** Put it into the top queue with a small quantum.
2. **If it finishes or blocks quickly,** the guess was right, and it got a fast answer.
3. **If it uses up its whole quantum,** it is probably long. Move it one queue down, with lower priority and a longer quantum. There it disturbs short jobs less and switches less often.

The past behaviour of a process is used to predict its future.
:::

:::definition{#mlfq term="Multilevel feedback queue (MLFQ)" depth="standard"}
An MLFQ has several queues $Q_0, Q_1, \dots, Q_{n-1}$, with $Q_0$ the highest priority. Usually the
quantum grows going down ($Q_0$ small, the last queue FCFS or a long quantum). Its rules:

1. If two processes are in different queues, the one in the **higher queue runs** (and an arrival in a
   higher queue preempts a lower one).
2. Processes in the **same queue** share the CPU by **round robin** with that queue's quantum.
3. A **new process enters the top queue**, $Q_0$.
4. Once a process has **used up its allotment** at a level (its quantum, counted over all its bursts at
   that level, however often it gave up the CPU), it moves **down one queue**.
5. After every period $S$, **all processes move back to the top queue** (the **priority boost**).
:::

Silberschatz describes the same design through its **parameters**: the number of queues, the algorithm of
each queue, the method used to move a process **up** (promote) and **down** (demote), and which queue a
new process enters. Every concrete MLFQ, and every exam question about one, is a choice of these.

The animation runs four jobs through three queues with quanta 2, 4 and FCFS. Watch the long job sink.

:::viz{#mlfq-viz spec="os-mlfq" mode="animate" depth="standard"}
:::

Here the queues are yours. Change the quanta, or write other processes, and watch who sinks.

:::machine{#fig-levels spec="os-02-levels" depth="quick"}
:::

- Nobody tells the scheduler that A is long. A gives itself away by using up its turns.
- Choose **Short ones keep coming**. A stands in a low queue and moves on only when no short one is there.
- Switch on **all back up every 10**. This is rule 5, the priority boost: whoever has sunk gets a fresh start.

:::theorem{#mlfq-sjf name="Where a job finishes in an MLFQ" depth="standard"}
Let the quanta be $q_0, q_1, \dots$ (the last queue FCFS), and let a job with total CPU need $b$ run with
no I/O. Define $Q(k) = q_0 + q_1 + \dots + q_{k-1}$ (so $Q(0) = 0$). The job finishes in the first queue
$k$ with $b \le Q(k+1)$, after being demoted $k$ times. In particular, a job with $b \le q_0$ is never
demoted and is served at the top priority.
:::

:::proof{#mlfq-sjf-proof of="mlfq-sjf" depth="standard"}
By rule 4, the job leaves queue $j$ exactly when it has received $q_j$ units there. So after leaving
queues $0, \dots, k-1$ it has received $Q(k)$ units in total. It is still unfinished on reaching queue
$k$ if and only if $b > Q(k)$, and it finishes inside queue $k$ if also $b \le Q(k) + q_k = Q(k+1)$.
Preemptions by higher queues pause the job but, with the allotment counted over its whole stay, do not
change how many units it receives at each level, so the argument holds with other jobs present too.
:::

This is why MLFQ **comes close to SJF without knowing burst lengths**:

- **Short jobs** finish in the top queues, which have priority. So they finish first, as SJF would arrange.
- **Long jobs** give themselves away by using up their quanta. They sink, and run only when no short job waits.
- **Interactive processes** run briefly and then block for input. They keep finding themselves near the top and get a fast response.

:::trick{#trick-mlfq-queue title="Which queue does a job finish in? (no simulation)" depth="standard"}
Add up the quanta: a job needing $b$ units finishes in the first queue $k$ with $b \le q_0 + q_1 + \dots + q_k$.

*Worked use:* quanta 4, 8, then FCFS.

- A job of 3 finishes in $Q_0$.
- A job of exactly 12 finishes at the end of its $Q_1$ quantum. It is never moved down, because nothing is left.
- A job of 15 needs more than $4 + 8 = 12$, so it reaches the FCFS queue and splits into $4 + 8 + 3$.
:::

### Two problems, two rules

Suppose we had only rules 1–3, with the simple rule "move down when one burst uses the whole quantum". Two things would go wrong. The last two rules exist to repair them.

**Starvation.** If short interactive processes keep arriving, the top queues always have work, and a long job at the bottom never runs.

- Rule 5, the **priority boost**, cures it: every $S$ time units everything returns to $Q_0$. So a long job gets at least a little CPU in every period.
- The boost also helps a process that has changed, such as a long computation that becomes interactive.
- Silberschatz describes the same idea as aging: a process that waits too long in a lower queue is moved up.

:::viz{#mlfq-boost-viz spec="os-mlfq-boost" mode="animate" depth="standard"}
:::

**Gaming.** A clever program could cheat. It gives up the CPU just before its quantum ends, with a tiny, useless I/O. No single burst uses the whole quantum, so it is never moved down, and it takes most of the CPU.

Rule 4 stops this with **better accounting**. The time used at a level is added up over all bursts. When the sum reaches the allotment, the process moves down, however it splits its use.

How long should $S$ be? Too long and long jobs still starve for a while; too short and interactive jobs
lose their advantage because everyone keeps returning to the top. OSTEP calls such values "voodoo
constants": they are tuned by experience for each workload.

:::trap{#trap-mlfq-mlq title="Multilevel queue and multilevel feedback queue are different" depth="standard"}
- **Multilevel queue:** a process stays in the queue it was given. Look for the words "permanently assigned".
- **Multilevel feedback queue:** a process moves according to its behaviour. Look for "moves to a lower queue after using its quantum".

Both can starve the lowest queue, unless there is a cure: time slicing between the queues (multilevel queue), or a boost or aging (MLFQ).
:::

### Worked examples: MLFQ

::::example{#ex-mlfq level="gate" title="Completion times in a three-queue MLFQ" depth="standard"}
Queues: $Q_0$ quantum 2, $Q_1$ quantum 4, $Q_2$ FCFS; a higher queue preempts a lower one, and a
preempted process goes back to the front of its queue keeping the time it has used there. A arrives at 0
(burst 9), B at 1 (3), C at 4 (2), D at 7 (1). Find the completion times and the average waiting time.

:::step{why="A is alone in Q0 and uses its full quantum, so it is demoted; B (arrived at 1) runs next in Q0."}
A 0–2 (to $Q_1$), B 2–4 (uses its full 2, to $Q_1$ with 1 left).
:::

:::step{why="C arrived at 4 in Q0, which beats Q1."}
C 4–6: it needs only 2, so it finishes inside its first quantum.
:::

:::step{why="Q0 is empty; Q1's front is A, which starts a quantum of 4. At 7, D arrives in Q0 and preempts A after 1 unit."}
A 6–7, D 7–8 (D finishes).
:::

:::step{why="Back in Q1, A has 3 units of its quantum left; it uses them all and is demoted to Q2."}
A 8–11 (to $Q_2$ with 9 − 2 − 4 = 3 left). B runs its last unit in $Q_1$, 11–12. A runs 12–15 in $Q_2$.
:::

:::answer
Completion: C 6, D 8, B 12, A 15. Waiting times: A $15 - 0 - 9 = 6$, B $12 - 1 - 3 = 8$, C 0, D 0;
average $14/4 = 3.5$. The two short late arrivals did not wait at all.
:::
::::

::::example{#ex-mlfq-levels level="medium" title="Which queue does a job finish in?" depth="quick"}
An MLFQ has quanta 4, 8 and then FCFS. A single job needing 15 units of CPU runs alone. How much does it
run in each queue? Where would a job of 3 units, and one of 12 units, finish?

:::step{why="Use the theorem: the cumulative quanta are Q(1) = 4, Q(2) = 12."}
15 > 12, so the 15-unit job reaches the FCFS queue: 4 units in $Q_0$, 8 in $Q_1$, 3 in $Q_2$.
:::

:::step{why="3 ≤ 4 and 12 ≤ 12."}
The 3-unit job finishes in $Q_0$; the 12-unit job finishes exactly at the end of its quantum in $Q_1$
and is never demoted to $Q_2$ (it has nothing left to run).
:::

:::answer
15 units: 4 + 8 + 3, finishing in $Q_2$. 3 units: $Q_0$. 12 units: $Q_1$. Using up the quantum on the very
last unit counts as finishing, not as being demoted.
:::
::::

::::example{#ex-mlfq-io level="medium" title="An interactive job stays at the top" depth="standard"}
Same queues as the three-queue example (2, 4, FCFS). I alternates CPU 1 and I/O 3, four CPU bursts in
all; C is CPU-bound with a 12-unit burst. Both arrive at 0, I listed first. When does I get the CPU each
time it returns from I/O?

:::step{why="Each of I's bursts is 1 unit, but rule 4 adds them up: after its second burst I has used 2 units in Q0, its whole allotment there."}
I 0–1, then C runs (C uses 2 in $Q_0$ and drops to $Q_1$). I returns at 4, preempts C, runs 4–5; its
total in $Q_0$ is now 2, so it moves to $Q_1$.
:::

:::step{why="In Q1, I needs 4 units of total use to be demoted again, and it has only 2 bursts left."}
I returns at 8 and 12; each time C is in $Q_1$ or lower and I is at the front of $Q_1$, so I runs at once
(8–9 and 12–13). C fills every gap and finishes at 16.
:::

:::answer
I runs at 0, 4, 8 and 12: every time, the instant it is ready, so its waiting time is 0. C waits 4 in
all. The I/O-bound job's short bursts keep it in high queues; the CPU-bound job sinks, exactly the
separation MLFQ is built for.
:::
::::

::::example{#ex-gaming level="gate" title="Gaming the scheduler" depth="standard"}
$Q_0$ has quantum 3, $Q_1$ quantum 6, $Q_2$ is FCFS. A CPU-bound job C (burst 20) and a "gaming" job G start together. G repeats: compute 2 units, do a 1-unit I/O.

Compare G's share of the first 20 units of time under two rules:

- the old rule: a job that blocks before its quantum ends stays in its queue with a fresh quantum;
- rule 4: the time used at a level adds up.

:::step{why="Old rule: each 2-unit burst ends before the quantum of 3, so G stays in Q0 for ever."}
Every time G returns it preempts C. G gets 2 units out of every 3: 12 of the first 20.
:::

:::step{why="Rule 4: G's first two bursts total 4 > 3, so it is demoted to Q1 during its second burst."}
In $Q_1$ its uses add up to 6 after a few bursts and it is demoted again. G gets 8 of the first 20 units.
:::

:::answer
12 against 8 units. Under the old rule a program can keep 60 % of the CPU just by blocking briefly
before its quantum runs out; with the allotment counted over all bursts, it is treated like the
CPU-bound job it really is.
:::
::::

::::example{#ex-boost level="medium" title="What the boost buys" depth="standard"}
Queues 2, 4, FCFS. A long job A (burst 12) starts at 0; short jobs S1, S2, … (2 units each) arrive at 2,
4, 6, …, 22. When does A run, without a boost and with a boost every 10 units?

:::step{why="A uses its first quantum 0–2 and drops to Q1; from 2 on a short job is always in Q0."}
Without a boost A next runs at 24, only because the stream ends; it then runs 24–34.
:::

:::step{why="With a boost at 10, A is put back in Q0 behind S5, so it runs 12–14 and drops again; the same after the boost at 20."}
A runs 0–2, 12–14, 24–26 and finally 28–34.
:::

:::answer
Both finish at 34 (the total work is the same), but with the boost A is never kept off the CPU for more
than about one period: a guaranteed 2 units every 10. Without it, A's progress depends on the stream
stopping, which is starvation.
:::
::::

::::example{#ex-mlfq-edge level="easy" title="Finishing exactly at the quantum's end" depth="quick"}
An MLFQ has quanta 4 and 8, then FCFS. A single job needs 12 units of CPU and runs alone. In which
queue does it finish, and is it ever demoted to Q2?

:::step{why="It uses 4 in Q0 and 8 in Q1: cumulative $Q(2) = 12$, exactly its need."}
It finishes at the end of its Q1 quantum, at $t = 12$.
:::

:::step{why="It has nothing left to run, so it is not demoted."}
:::

:::answer
It finishes in Q1 at 12 and is never demoted: using up the quantum on the very last unit counts as
finishing, not as demotion. (A 13-unit job would reach Q2 with 1 unit left.)
:::
::::

:::note{#recap-mlfq title="Recap" depth="quick"}
Multilevel queue: fixed queues by type, fixed priority or time slices between them. MLFQ: new jobs start
at the top; using up the allotment demotes; a periodic boost (or aging) promotes. It approximates SJF by
learning burst lengths from behaviour and favours interactive, I/O-bound jobs.
:::

## Which algorithms can starve?

You have now met every policy GATE asks about. One question sorts them all: can a waiting process be **overtaken without limit**?

- If later arrivals may go ahead because they are "better" (more important, shorter), it can starve.
- If later arrivals must queue behind, it cannot.

:::table{#starve-table title="Can the policy starve a process?" depth="standard"}
| Policy | Can starve? | Why |
|:--|:--|:--|
| FCFS (FIFO) | No (if every burst is finite) | New arrivals join the tail; a process waits at most for the bursts ahead of it |
| Round robin | No | At most $(n-1)$ quanta between two turns; arrivals join the tail |
| SJF (non-preemptive) | Yes | Short jobs can keep arriving ahead of a long one |
| SRTF | Yes | The same, and the long job can even be preempted repeatedly |
| Priority (either form) | Yes | More important jobs can keep arriving |
| Priority with aging | No | The wait to reach the best priority is bounded |
| HRRN (highest response ratio next) | No | A waiting job's ratio grows without limit, so it eventually wins |
| Multilevel queue, fixed priority | Yes | A lower queue runs only when all higher ones are empty |
| Multilevel queue, time slicing | No | Every queue has a guaranteed share |
| MLFQ without boost or aging | Yes | Jobs in the bottom queue wait for the upper queues |
| MLFQ with boost | No | Every job returns to the top every period |
:::

:::trap{#trap-fifo-starve title="Can FIFO starve?" depth="standard"}
FIFO cannot starve a process **if every process eventually finishes its burst**. If one process loops for
ever without blocking, every process behind it waits for ever. Strictly speaking that is not the
scheduler choosing others again and again (the usual meaning of starvation) but it is unbounded waiting.
GATE 2023 accepted both readings: "C, D" and "A, C, D".
:::

:::trick{#trick-starve title="The one-line starvation test" depth="standard"}
Ask only: *can a later arrival overtake a waiting process without limit?* If yes, the policy can starve. Aging, a boost, time shares and "joins the tail" all prevent it.

*Worked use:* queue 1 runs only when queue 0 is empty.

- A busy queue 0 keeps queue 1 waiting for ever, so it can starve.
- Add "every second, move everyone from queue 1 to queue 0". Now no wait for a turn in the upper queue exceeds one second, and it cannot.
:::

::::example{#ex-starve level="easy" title="Spot the starver" depth="quick"}
For each system, can a process starve? (a) Preemptive priority where priorities never change. (b) Round
robin with quantum 10 ms. (c) A two-queue system in which queue 1 runs only when queue 0 is empty, and
processes never change queue. (d) The same, but every second the processes in queue 1 are moved to queue 0.

:::step{why="Ask: can arrivals overtake a waiting process without limit?"}
(a) Yes: a stream of more important arrivals. (b) No: newcomers go to the tail.
:::

:::step{why="(c) is a multilevel queue with fixed priority; (d) adds a boost."}
(c) Yes: a busy queue 0 keeps queue 1 waiting. (d) No: within a second every waiting process is in the top
queue.
:::

:::answer
(a) and (c) can starve; (b) and (d) cannot. The general test: is there a mechanism (aging, boost, time
share, joining at the tail) that bounds the wait?
:::
::::

::::example{#ex-hrrn level="medium" title="HRRN does not starve the long job" depth="standard"}
S0 arrives at 0 (burst 2), L at 0 (burst 8), S1 at 1 (2), S2 at 3 (2). Schedule them by highest response
ratio next, where the response ratio of a waiting process is $(w + b)/b$ with $w$ its waiting time and $b$
its burst. Find the schedule and the average waiting time.

:::step{why="At 0, S0 and L both have ratio 1; the tie goes to the earlier-listed process, S0."}
S0 0–2.
:::

:::step{why="At 2: L's ratio is $(2 + 8)/8 = 1.25$; S1's is $(1 + 2)/2 = 1.5$, so S1 runs."}
S1 2–4.
:::

:::step{why="At 4: L's ratio is $(4 + 8)/8 = 1.5$; S2's is $(1 + 2)/2 = 1.5$. Tie: L has waited longer, so L runs."}
L 4–12, then S2 12–14.
:::

:::answer
Schedule S0 0–2, S1 2–4, L 4–12, S2 12–14. Waiting times 0, 1, 4, 9; average $14/4 = 3.5$. L waited
only 4 units: its ratio grows without limit while it waits, so HRRN cannot starve it.
:::
::::

## Priority scheduling on two processors

Most computers have several processors. The next lesson treats that in general. GATE has asked something narrower: two processors, a **rule stated in the question**, and "apply it".

Picture two doctors in the emergency room, each with their own idea of who is most urgent. Whenever one becomes free, that doctor takes the waiting patient who is highest on *their* list. To solve it, follow both on **one** time axis.

**Why it matters in GATE:** GATE 2025 is exactly this — two processors with different orders, average
waiting time 9. **Common mistake:** applying one shared order to both processors instead of each
processor's own.

:::definition{#two-cpu-rule term="Simulating two processors" depth="standard"}
Keep the set of waiting processes and, for each processor, the time it becomes free. At each moment when
some processor is free and some process is waiting:

1. list the free processors;
2. give each free processor the waiting process the question's rule says it should take (for example, the
   highest in **that processor's** priority order);
3. advance the time to the next moment a processor frees or a process arrives.

Draw one Gantt row per processor. With non-preemptive scheduling and all arrivals at 0, a process's
waiting time is simply its start time.
:::

:::trick{#trick-two-cpu title="Two processors in three moves" depth="standard"}
1. Keep one clock for both.
2. At every moment a processor becomes free, list the processes waiting *then*.
3. Give each free processor the process its own rule points to. Draw one Gantt row per processor.

*Worked use:* with all jobs at 0, waiting time = start time. So the average waiting time is the average of the start times. In the GATE 2025 walkthrough below: $(0 + 0 + 16 + 20)/4 = 9$.
:::

:::viz{#two-cpu-viz spec="os-two-cpu" mode="animate" depth="standard"}
:::

:::trap{#trap-two-cpu title="Two processors free at once" depth="standard"}
If both processors are free at the same moment and both rules point to the same process, the rule may not say who gets it.

- Look for a tie rule in the question.
- If there is none, check whether the choice changes the answer. Often it does not. In GATE 2025 the first choices are different processes anyway.

Our own questions avoid such ties.
:::

::::example{#ex-two-cpu level="gate" title="Each processor with its own order (GATE 2025 style)" depth="standard"}
Two processors, M1 and M2, non-preemptive. P1 to P5 arrive at 0 with bursts 12, 9, 15, 7, 8. M1's
priority order is P3 > P1 > P5 > P2 > P4; M2's is P2 > P4 > P1 > P3 > P5. A free processor takes the
waiting process that is highest in its own order. Find the average waiting time.

:::step{why="At 0 both are free: M1's top is P3, M2's top is P2 (different processes, so no conflict)."}
M1 runs P3 0–15; M2 runs P2 0–9.
:::

:::step{why="At 9, M2 frees. Waiting: P1, P4, P5. In M2's order P4 comes first."}
M2 runs P4 9–16.
:::

:::step{why="At 15, M1 frees. Waiting: P1, P5. In M1's order P1 comes first."}
M1 runs P1 15–27. At 16, M2 frees and takes the last one, P5: 16–24.
:::

:::answer
Waiting times (= start times): P1 15, P2 0, P3 0, P4 9, P5 16. Average $40/5 = 8$. Notice that the
processors do not finish together (24 and 27): non-preemptive scheduling cannot move work across.
:::
::::

::::example{#ex-two-cpu-shared level="medium" title="Two processors, one shared priority order" depth="standard"}
Two processors share one priority order (smaller is higher) and schedule non-preemptively; when both are
free, the higher-priority process goes to M1. A (arrival 0, burst 7, priority 3), B (1, 4, 1), C (2, 3,
4), D (3, 5, 2), E (5, 2, 1). Find the waiting times.

:::step{why="At 0 only A has arrived; M1 takes it. At 1, B arrives and M2 is free."}
M1: A 0–7. M2: B 1–5.
:::

:::step{why="At 5, M2 frees. Waiting: C (4), D (2), E (1, just arrived). E is best."}
M2: E 5–7.
:::

:::step{why="At 7 both are free. Waiting: C (4), D (2). D is better, so it goes to M1 and C to M2."}
M1: D 7–12. M2: C 7–10.
:::

:::answer
Waiting times A 0, B 0, C $7 - 2 = 5$, D $7 - 3 = 4$, E 0; average $9/5 = 1.8$. D waited 4 even though
it is the second most important process: with no preemption, both processors were busy with less
important work when it arrived.
:::
::::

::::example{#ex-two-cpu-arr level="gate" title="Two processors with staggered arrivals" depth="standard"}
Two processors share one priority order (smaller is higher): C 1, B 2, D 3, A 4, E 5. Non-preemptive;
when both are free, the higher-priority waiting process goes to M1. A (0, 5), B (1, 4), C (2, 6), D (4, 3),
E (6, 2). Find the average waiting time.

:::step{why="t = 0: only A has arrived; M1 takes A 0–5. t = 1: B arrives, M2 is free: M2 takes B 1–5."}
:::

:::step{why="t = 2: C arrives (waits). t = 4: D arrives. t = 5: both free. Waiting: C (1), D (3); C goes to M1, D to M2."}
M1: C 5–11. M2: D 5–8. t = 6: E arrives.
:::

:::step{why="t = 8: M2 free, only E waits: M2 takes E 8–10."}
:::

:::answer
Waiting times A 0, B 0, C $5 - 2 = 3$, D $5 - 4 = 1$, E $8 - 6 = 2$; average $6/5 = 1.2$. With arrivals
spread out, waiting time is still start − arrival, per processor, on one clock.
:::
::::

:::note{#recap-two-cpu title="Recap" depth="quick"}
For two processors with a stated rule, keep one clock and one Gantt row per processor; at every moment a
processor frees, apply the rule exactly as written to the processes waiting then.
:::

## Choosing among these designs

:::table{#design-summary title="Priority-based schedulers at a glance" depth="standard"}
| Design | Preemptive? | Needs burst lengths? | Can starve? | Typical use |
|:--|:--|:--|:--|:--|
| Non-preemptive priority | No | No | Yes | Batch systems with job classes |
| Preemptive priority | Yes | No | Yes | Real-time and interactive work |
| Priority with aging | Either | No | No | General-purpose kernels |
| Priority + round robin | Yes | No | Between levels, yes | Most kernels (one queue per level) |
| Multilevel queue | Usually | No | Fixed priority: yes; time slicing: no | Systems with clear process classes |
| MLFQ | Yes | No: learns them | Without boost: yes | Unix family, Windows, macOS |
:::

## GATE questions on this lesson

:::table{#radar title="GATE radar: priority and multilevel scheduling" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 6 (IT 2005, IT 2006, 2013, 2017, 2023, 2025) |
| Marks | 2 one-mark questions (2013 MCQ, 2023 MSQ), 4 two-mark questions (2005, 2006, 2025 MCQs; 2017 NAT) |
| Pattern 1 | Preemptive priority Gantt chart, average waiting time: 2017 |
| Pattern 2 | Preemptive against non-preemptive priority for the same jobs: IT 2005 |
| Pattern 3 | Preemptive priority with CPU and I/O bursts, finish times: IT 2006 |
| Pattern 4 | A priority rule that turns out to be another policy (waiting time as priority = round robin): 2013 |
| Pattern 5 | Which policies can starve a process: 2023 |
| Pattern 6 | Non-preemptive priority on two processors, each with its own order: 2025 |
| What examiners test | Which way the priority numbers run (0 highest, or 10 highest); preempting only on a strictly higher priority; I/O returns as preemption points; starvation and aging; reading an unusual rule exactly as written |
:::

Each question below says what it tests and where to revise it; the animated walkthrough of the exact
question follows each one.

Tests: a preemptive-priority Gantt chart and the average waiting time (numeric). Revise
[preemptive priority](#preemptive-priority-scheduling) and the example "the running example,
preemptive"; then watch the walkthrough.

:::pyq{id="cse-2017-2-cs-51" tests="preemptive-priority,ex-pp-running,priority-convention,prio-procedure" depth="standard"}
:::

:::viz{#pyq-2017-viz spec="os-prio-pyq-2017" mode="animate" depth="standard"}
:::

:::viz{#pyq-2017b-viz spec="os-prio-pyq-2017b" mode="animate" depth="standard"}
:::

Tests: the same jobs under preemptive and non-preemptive priority, with a larger number meaning a
higher priority (numeric turnaround times). Revise [non-preemptive priority](#non-preemptive-priority)
and the example "turnaround with and without preemption"; then watch the walkthrough.

:::pyq{id="it-2005-cs-60" tests="nonpreemptive-priority,preemptive-priority,ex-two-modes,priority-convention" depth="standard"}
:::

:::viz{#pyq-2005-viz spec="os-prio-pyq-2005" mode="animate" depth="standard"}
:::

:::viz{#pyq-2005b-viz spec="os-prio-pyq-2005b" mode="animate" depth="standard"}
:::

Tests: preemptive priority where CPU and I/O bursts alternate — a return from I/O can preempt (numeric
finish times). Revise [priority with I/O](#priority-with-i-o) and the example "finish times with CPU and
I/O bursts"; then watch the walkthrough.

:::pyq{id="it-2006-cs-54" tests="preemptive-priority,ex-prio-io" depth="standard"}
:::

:::viz{#pyq-2006-viz spec="os-prio-pyq-2006" mode="animate" depth="standard"}
:::

Tests: priority set equal to the time waited so far — which well-known policy is that? Revise
[starvation and aging](#starvation-and-aging) and the example "priority equal to waiting time"; then
watch the walkthrough.

:::pyq{id="cse-2013-cs-10" tests="aging,ex-wait-prio,rr-among-equals" depth="standard"}
:::

:::viz{#pyq-2013-viz spec="os-prio-pyq-2013" mode="animate" depth="standard"}
:::

Tests: which of FCFS, round robin, SJF/SRTF and priority can starve a process (conceptual). Revise
[which algorithms can starve?](#which-algorithms-can-starve) and the starvation table; then watch the
walkthrough.

:::pyq{id="cse-2023-cs-17" tests="starvation,starve-table,trap-fifo-starve,ex-starve" depth="standard"}
:::

:::viz{#pyq-2023-viz spec="os-starve-pyq-2023" mode="animate" depth="standard"}
:::

Tests: non-preemptive priority on two processors, each with its own stated order (numeric average
waiting time). Revise [priority scheduling on two processors](#priority-scheduling-on-two-processors)
and the example "each processor with its own order"; then watch the walkthrough.

:::pyq{id="cse-2025-1-cs-28" tests="two-cpu-rule,ex-two-cpu,trap-two-cpu" depth="standard"}
:::

:::viz{#pyq-2025-viz spec="os-prio-pyq-2025" mode="animate" depth="standard"}
:::

## Common mistakes

:::table{#mistakes title="Common mistakes" depth="quick"}
| Mistake | Fix |
|:--|:--|
| Assuming small numbers are high priority when the question says the opposite | Write "high = small" or "high = big" before you start |
| Preempting on an equal priority | Only a strictly higher priority preempts |
| Choosing a process before it has arrived | At each decision, list only the processes present |
| Forgetting that a return from I/O is a decision point | Mark arrivals and I/O returns on the axis |
| WT = start − arrival in a preemptive schedule | Use WT = CT − AT − BT |
| Saying FCFS or round robin can starve | Only policies that let later arrivals overtake can starve |
| Confusing multilevel queues and MLFQ | Fixed queue membership against moving by behaviour |
| Demoting a job that finishes exactly at the end of its quantum | Finishing is not demotion: it has nothing left |
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-02-04-q01" depth="standard"}
:::

:::practice{id="nx-os-02-04-q02" depth="standard"}
:::

:::practice{id="nx-os-02-04-q03" depth="standard"}
:::

:::practice{id="nx-os-02-04-q04" depth="standard"}
:::

:::practice{id="nx-os-02-04-q05" depth="standard"}
:::

:::practice{id="nx-os-02-04-q06" depth="standard"}
:::

:::practice{id="nx-os-02-04-q07" depth="standard"}
:::

:::practice{id="nx-os-02-04-q08" depth="standard"}
:::

:::practice{id="nx-os-02-04-q09" depth="standard"}
:::

:::practice{id="nx-os-02-04-q10" depth="standard"}
:::

:::practice{id="nx-os-02-04-q11" depth="standard"}
:::

:::practice{id="nx-os-02-04-q12" depth="standard"}
:::

:::practice{id="nx-os-02-04-q13" depth="standard"}
:::

:::practice{id="nx-os-02-04-q14" depth="standard"}
:::

:::practice{id="nx-os-02-04-q15" depth="standard"}
:::

:::practice{id="nx-os-02-04-q16" depth="standard"}
:::

:::practice{id="nx-os-02-04-q17" depth="standard"}
:::

:::practice{id="nx-os-02-04-q18" depth="standard"}
:::

:::practice{id="nx-os-02-04-q19" depth="standard"}
:::

:::practice{id="nx-os-02-04-q20" depth="standard"}
:::

:::practice{id="nx-os-02-04-q21" depth="standard"}
:::

:::practice{id="nx-os-02-04-q22" depth="standard"}
:::

:::practice{id="nx-os-02-04-q23" depth="standard"}
:::

:::practice{id="nx-os-02-04-q24" depth="standard"}
:::

:::practice{id="nx-os-02-04-q25" depth="standard"}
:::

:::practice{id="nx-os-02-04-q26" depth="standard"}
:::

:::practice{id="nx-os-02-04-q27" depth="standard"}
:::

:::practice{id="nx-os-02-04-q28" depth="standard"}
:::

:::practice{id="nx-os-02-04-q29" depth="standard"}
:::

:::practice{id="nx-os-02-04-q30" depth="standard"}
:::

:::practice{id="nx-os-02-04-q31" depth="standard"}
:::

:::practice{id="nx-os-02-04-q32" depth="standard"}
:::

:::practice{id="nx-os-02-04-q33" depth="standard"}
:::

:::practice{id="nx-os-02-04-q34" depth="standard"}
:::

:::practice{id="nx-os-02-04-q35" depth="standard"}
:::

:::practice{id="nx-os-02-04-q36" depth="standard"}
:::

:::practice{id="nx-os-02-04-q37" depth="standard"}
:::

:::practice{id="nx-os-02-04-q38" depth="standard"}
:::

:::practice{id="nx-os-02-04-q39" depth="standard"}
:::

:::practice{id="nx-os-02-04-q40" depth="standard"}
:::

:::practice{id="nx-os-02-04-q41" depth="standard"}
:::

:::practice{id="nx-os-02-04-q42" depth="standard"}
:::

:::practice{id="nx-os-02-04-q43" depth="standard"}
:::

:::practice{id="nx-os-02-04-q44" depth="standard"}
:::

:::practice{id="nx-os-02-04-q45" depth="standard"}
:::

:::practice{id="nx-os-02-04-q46" depth="standard"}
:::

:::practice{id="nx-os-02-04-q47" depth="standard"}
:::

:::practice{id="nx-os-02-04-q48" depth="standard"}
:::

:::practice{id="nx-os-02-04-q49" depth="standard"}
:::

:::practice{id="nx-os-02-04-q50" depth="standard"}
:::

:::practice{id="nx-os-02-04-q51" depth="standard"}
:::

:::practice{id="nx-os-02-04-q52" depth="standard"}
:::

:::practice{id="nx-os-02-04-q53" depth="standard"}
:::

:::practice{id="nx-os-02-04-q54" depth="standard"}
:::

:::practice{id="nx-os-02-04-q55" depth="standard"}
:::

:::practice{id="nx-os-02-04-q56" depth="standard"}
:::

:::practice{id="nx-os-02-04-q57" depth="standard"}
:::

:::practice{id="nx-os-02-04-q58" depth="standard"}
:::

:::practice{id="nx-os-02-04-q59" depth="standard"}
:::

:::practice{id="nx-os-02-04-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Priority scheduling** runs the ready process with the highest priority. Check whether a **small or a
  large** number is high: questions use both.
- **Non-preemptive**: priorities are used only when the CPU frees. **Preemptive**: an arrival or an I/O
  return takes the CPU only with a **strictly higher** priority. Use WT = CT − AT − BT.
- **FCFS, SJF and SRTF** are priority scheduling with priority = arrival time, next burst, remaining time.
- Priority scheduling can **starve**; **aging** lowers a waiting process's priority number step by step, so
  the wait is bounded (at most $p \cdot k$ to reach the top). Priority = waiting time, with everyone at 0,
  is **round robin**.
- **Round robin among equal priorities** shares the CPU within a level; levels still do not share.
- **Priority inversion**: a low-priority lock holder delayed by a medium process blocks a high one; fixed
  by **priority inheritance** (Chapter 3).
- **Multilevel queue**: permanent queues by type, each with its own algorithm; **fixed priority** (can
  starve) or **time slicing** (cannot) between queues.
- **MLFQ**: start at the top, **demote** after using the allotment (counted across bursts), **boost**
  everyone periodically. It approximates SJF without knowing bursts and favours I/O-bound jobs.
- **Can starve**: SJF, SRTF, priority, fixed multilevel queues, MLFQ without boost. **Cannot**: FCFS (finite
  bursts), round robin, aging, HRRN, time slicing, MLFQ with boost.
- **Two processors with a rule**: simulate both on one clock, one Gantt row each, applying the rule at
  every moment a processor frees.
:::
