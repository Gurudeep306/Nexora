---
id: round-robin
subject: os
chapter: cpu-scheduling
title: "Round robin and the time quantum"
order: 3
prerequisites: [scheduling-basics]
pyq_topics: [os/scheduling]
est_minutes: 80
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every schedule, time, count and percentage is computed by content/gate-notes/_checks/os/schedlib.py and an independent round-robin simulator, content/gate-notes/_checks/os/_rrlib.py, and re-checked in content/gate-notes/_checks/os/ch2_l03_round_robin.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 5 (5.3.3 round-robin scheduling: the circular ready queue, the time quantum, the (n − 1)q bound, the effect of the quantum on context switches and turnaround time, the rule of thumb for choosing it; 5.2 criteria)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.4.3 (scheduling in interactive systems: round-robin scheduling, the length of the quantum against switching overhead and responsiveness)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 9 (9.2 scheduling algorithms: round robin and time slicing, the quantum against a typical interaction, the unfairness to I/O-bound processes, virtual round robin)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 7 (round robin, response time against turnaround time, amortising the cost of a context switch)."
  - "PYQs: src/gate/questions.json (cse-1993-ii-a-7-10, cse-1996-a-45, cse-1997-a-21, cse-1998-a-52, cse-2012-cs-31, cse-2014-2-cs-32, cse-2020-cs-50, cse-2022-cs-32, it-2008-it-55) with the verified solutions in src/gate/solutions; every key re-derived in ch2_l03_round_robin.py."
updated: "2026-12-29"
---

Thirty students wait outside a teacher's door with doubts. One needs twenty minutes. Another needs ten seconds. The teacher cannot know in advance who is who, because the students cannot tell either.

So shortest-first is out. First come, first served may keep the ten-second student waiting for half an hour. What would *you* do? Many teachers find the answer by themselves: two minutes each, then the next, and whoever is not finished joins the line again.

:::why{#why-rr}
- **The problem:** many people sit at one computer, or many apps run on one phone, and each wants a sign of life soon.
- **The obvious way:** run the shortest first. It gives the best average.
- **Where it hurts:** the OS does not know the lengths, and a long job may never get its turn.
- **The idea:** ask nobody. Give everyone the same short turn, take the CPU back with a timer, and send whoever is not finished to the back of the line.
:::

:::viz{#story-teacher-viz spec="os-story-teacher" mode="animate"}
:::

:::terms{#terms-rr}
- **Time quantum (time slice), $q$:** the longest turn a process gets before the CPU is taken away.
- **Tail and front of the queue:** you join at the tail, and the next turn goes to the front.
- **To expire:** a quantum expires when the time is used up and the process still has work.
- **Response time:** from arrival to the first turn on the CPU.
- **Context switch cost, $s$:** the time lost at each change of process.
:::

:::world{#world-rr}
- **Linux offers it by name:** the policy `SCHED_RR` for real-time threads is round robin among threads of equal priority.
- **Your laptop's normal apps:** they also take turns under a timer, though the length of a turn and the order are chosen in a cleverer way.
- **Networks:** routers often take one packet from each flow in turn, so that one big download cannot block everybody.
- **When not to:** if nobody is waiting for an answer, as in a night-long computation, short turns only add switches.
:::

That is **round robin (RR)**. It is FCFS with one change: a **timer**. We build it step by step, because GATE asks about it in many ways:

1. drawing the chart exactly, even when two processes join the queue at the same instant;
2. how long anybody can wait;
3. how to choose the quantum when switches cost time;
4. counting switches, adding I/O, and comparing with FCFS and SJF.

## Where this fits

- **You can already:** draw Gantt charts and use the five criteria, from [Lesson 1](lesson:scheduling-basics). You have also seen what shortest-first costs. We repeat the little we need.
- **What is still missing:** a rule that promises *everyone* an early turn, without knowing any lengths.
- **What comes next:** Lesson 4 uses round robin inside each priority level. A multilevel feedback queue is a stack of round-robin queues with different quanta.

## The idea: FCFS plus a timer

:::intuition{#rr-intuition title="Take turns, a little at a time" depth="standard"}
Compare the teacher's rule with FCFS:

- **What stays:** the line. Nobody is overtaken, and newcomers go to the back.
- **What changes:** nobody may stay longer than one turn. So there is no convoy.
- **Short jobs** finish in one or two turns and leave quickly.
- **Long jobs** still move forward, a piece at a time.

And **every** process gets the CPU again within a limited time. That is just what a person at a keyboard needs.
:::

:::definition{#rr-def term="Round-robin scheduling" depth="standard"}
**Round robin** keeps the ready queue as a FIFO queue and fixes a **time quantum** $q$. The dispatcher takes
the process at the front of the queue and sets a timer to $q$. Then exactly one of two things happens:

1. the process's CPU burst ends before the timer does (it finishes, or it blocks for I/O): it leaves the CPU
   **voluntarily**, the timer is cancelled, and the dispatcher takes the next process at once; the unused
   part of the quantum is simply lost, never saved for later;
2. the timer reaches zero first: the timer interrupt **preempts** the process, which goes to the **tail**
   of the ready queue, and the dispatcher takes the next process.

New processes, and processes whose I/O has finished, also join the tail. Round robin is **preemptive** and
needs no knowledge of burst lengths.
:::

Because the queue is FIFO and preempted processes rejoin at the tail, the processes take turns in a circle,
which is where the name comes from. Silberschatz describes the ready queue as a **circular queue**; the
picture is a ring of processes with the CPU pointer moving one step around it every quantum.

:::trap{#trap-leftover title="Unused quantum is not carried over" depth="quick"}
If a process needs only 1 unit but the quantum is 2, it runs 1 unit and leaves; the **next** process starts
immediately with a fresh, full quantum. Students sometimes let the CPU idle for the rest of the quantum, or
give the next process only the leftover. Both are wrong. A quantum is a **maximum**, not a fixed length.
:::

Here is round robin on Lesson 1's running example, so that we can compare it with FCFS directly. The
processes are P1 (arrives at 0, burst 5), P2 (1, 3), P3 (2, 8) and P4 (4, 2), and the quantum is 2.

:::viz{#rr-gantt-viz spec="os-rr-gantt" mode="animate" depth="standard"}
:::

:::table{#rr-table title="Round robin (q = 2) on the running example" depth="standard"}
| Process | AT | BT | CT | TAT = CT − AT | WT = TAT − BT | RT |
|:--|--:|--:|--:|--:|--:|--:|
| P1 | 0 | 5 | 14 | 14 | 9 | 0 |
| P2 | 1 | 3 | 11 | 10 | 7 | 1 |
| P3 | 2 | 8 | 18 | 16 | 8 | 2 |
| P4 | 4 | 2 | 10 | 6 | 4 | 4 |
| Average | | | | 11.5 | 7 | 1.75 |
:::

Compare with FCFS from Lesson 1: there the averages were turnaround 10, waiting 5.5 and response 5.5. Round
robin is **worse** on turnaround and waiting (11.5 and 7) and **far better** on response (1.75). This is the
character of round robin in one line: it gives everyone a quick first turn, at the price of finishing jobs
later, because every job is interleaved with every other one.

**Try it: pull the quantum up and down.** The timer is yours now. The bar on a card shows how much work that process still has.

:::machine{#fig-robin spec="os-02-robin" depth="quick"}
:::

- **Quantum 1:** the mean response time is only 0.75, but there are the most changes.
- **Quantum 8:** nobody is interrupted any more. It is FCFS again.
- **A switch costs 1:** the hatched pieces are time in which nobody gets any work done.

:::note{#rr-gate-note title="Why this matters in GATE" depth="quick"}
GATE 2012 and 2020 ask for the completion order and for average-turnaround differences under round robin —
both come straight from the chart. **Common mistake:** forgetting to write the queue after every slice, or
queuing the preempted process ahead of a process that arrived at the same instant. One skipped queue update
changes the whole answer.
:::

:::trick{#rr-procedure title="How to draw a round-robin chart without mistakes" depth="standard"}
Keep three things on paper: the clock $t$, the ready queue written left (front) to right (back), and a
"remaining" column for every process.

1. Take the front process. It runs for $\min(q, \text{remaining})$. Write the bar and the new clock.
2. **Before** putting it back, add to the tail every process that arrived (or finished I/O) during that
   bar, in order of time, including any that arrived at exactly the new clock value.
3. If it still has time left, append it to the tail **after** those newcomers; if not, write its
   completion time.
4. Repeat. If the queue is empty, the CPU idles until the next arrival.

Write the whole queue after every step. Almost every wrong answer to a GATE RR question comes from one
skipped queue update.
:::

### Worked examples: drawing round-robin charts

::::example{#ex-rr-basic level="easy" title="Three jobs present at the start" depth="quick"}
Jobs A, B and C are in the ready queue at time 0, in that order, with bursts 4, 2 and 3. Draw the RR chart
with $q = 2$ and find the average turnaround and response times.

:::step{why="Everyone is present, so the queue is simply A, B, C, and each gets at most 2."}
A 0–2 (2 left), B 2–4 (done at 4), C 4–6 (1 left). Queue now: A, C.
:::

:::step{why="Second round: A needs exactly 2, C needs only 1 and leaves early."}
A 6–8 (done at 8), C 8–9 (done at 9).
:::

:::step{why="All arrived at 0, so TAT = CT and RT = first start."}
TAT: A 8, B 4, C 9, average $21/3 = 7$. RT: A 0, B 2, C 4, average 2.
:::

:::answer
Average turnaround 7, average response 2. Note that B, the shortest job, finishes first even though it
was second in the queue: round robin lets short jobs slip out early without knowing their lengths.
:::
::::

::::example{#ex-rr-arrivals level="medium" title="Arrivals in the middle of a slice" depth="standard"}
P1 arrives at 0 (burst 4), P2 at 1 (burst 5), P3 at 3 (burst 2). Draw the RR chart with $q = 2$.

:::step{why="Only P1 is present at 0. P2 arrives at 1, during P1's slice, and waits in the queue."}
P1 0–2 (2 left). At 2: newcomer P2 first, then P1. Queue: P2, P1.
:::

:::step{why="P3 arrives at 3, during P2's slice, so it joins the tail before P2 comes back at 4."}
P2 2–4 (3 left). Queue at 4: P1, P3, P2.
:::

:::step{why="P1 and P3 each need exactly 2, so both finish within their slices."}
P1 4–6 (done at 6), P3 6–8 (done at 8), P2 8–10 and, alone in the queue, 10–11 (done at 11).
:::

:::answer
Completion times P1 6, P3 8, P2 11; turnaround P1 6, P2 10, P3 5 (average 7); waiting 2, 5 and 3
(average 10/3 ≈ 3.33). When P2's last two slices follow each other, the dispatcher picks the same process again
and no real context switch happens.
:::
::::

## When two processes join the queue at the same instant

A small detail can change the whole chart. Asha's two minutes end at 10:14 exactly. At 10:14 exactly, Ravi comes through the door. Both go to the back of the line. Who stands in front? We need a fixed rule.

Look again at the running example at $t = 2$. Two things happen at the very same moment: P1's quantum
expires, and P3 arrives. Both must go to the tail. In which order?

:::definition{#tie-rule term="The same-instant rule" depth="standard"}
When a process is preempted at time $t$ and another process **arrives** (or returns from I/O) at the same
time $t$, round robin must decide which one joins the tail first. There are two conventions:

- **Newcomer first:** the arriving process is queued first and the preempted one behind it. The reasoning
  is that the arrival was already "there" at $t$ when the kernel handled the timer interrupt, and the
  preempted process is put back only at the end of that handling.
- **Preempted first:** the preempted process is put back first and the newcomer behind it, reasoning that
  the timer event is processed before the arrival.

The textbooks do not fix the order; it is a modelling choice. **GATE questions usually say which they mean,
and when they do not, the answer keys and standard solutions use newcomer first.** This course (and its
simulator) uses newcomer first unless a question says otherwise.
:::

:::viz{#tie-rule-viz spec="os-rr-tie-rule" mode="animate" depth="standard"}
:::

The two charts in the animation diverge from $t = 2$ and never meet again until the end. With newcomer
first the averages are turnaround 11.5 and waiting 7; with preempted first they are 10.75 and 6.25. So the
convention is not a detail: it changes numeric answers.

:::trap{#trap-tie title="An arrival during the slice is not a tie" depth="standard"}
The rule matters only for an arrival at **exactly** the instant the quantum ends.

- A process that arrived *during* the slice is already in the queue, ahead of the preempted one, under both conventions.
- A process that finishes its burst at that instant leaves, so there is nothing to order.

In many GATE questions no exact tie happens, and both conventions give the same chart. So check for a tie before you worry.
:::

::::example{#ex-rr-tie level="medium" title="The same jobs, two answers" depth="standard"}
P1 arrives at 0 with burst 4, P2 arrives at 2 with burst 2, and $q = 2$. Draw the chart under each
convention and give each process's response time.

:::step{why="Both conventions agree up to t = 2: P1 runs 0–2."}
At $t = 2$ P1's quantum expires with 2 left, and P2 arrives at exactly 2.
:::

:::step{why="Newcomer first: the queue becomes P2, P1."}
P2 2–4 (done), P1 4–6 (done). Completion: P2 4, P1 6. Response: P1 0, P2 0.
:::

:::step{why="Preempted first: the queue becomes P1, P2, so P1 is dispatched again at once."}
P1 2–4 (done), P2 4–6 (done). Completion: P1 4, P2 6. Response: P1 0, P2 2.
:::

:::answer
Newcomer first: P2 completes at 4, P1 at 6. Preempted first: P1 at 4, P2 at 6. The average turnaround is
4 in both cases (by coincidence), but the completion order and P2's response time differ. A question that
asks "which process completes first" has a different answer under each convention, which is why careful
questions state it.
:::
::::

:::note{#recap-rr title="Recap" depth="quick"}
Round robin is FCFS with a timer: run the front process for at most $q$, then send it to the tail. A
process that finishes early leaves at once and the next process gets a full quantum. When an arrival and
an expiry happen at the same instant, GATE's usual rule queues the newcomer first.
:::

## How long can a process wait? The response-time bound

Shortest-first could promise nobody anything. Round robin can. If you know how many are in the line and how long a turn is, you can work out the longest time until your next turn. Try it with four students and two minutes: at most three others go before you, so at most six minutes.

The great promise of round robin is that nobody waits long for a turn. We can make that exact.

:::theorem{#rr-response-bound name="The (n − 1)q bound" depth="standard"}
Suppose $n$ processes share the CPU under round robin with quantum $q$, and no process arrives or leaves.

- **Free switching:** after its turn ends, a process gets the CPU again within $(n - 1)q$.
- **Each switch costs $s$:** the gap is at most $(n - 1)q + ns$.
- **From the start of one turn to the start of the next:** at most $n(q + s)$.
:::

:::proof{#rr-response-bound-proof of="rr-response-bound" depth="standard"}
When process $P$'s turn ends (and it still has work), it goes to the tail of the queue. Everyone ahead of it
is one of the other $n - 1$ processes, each at most once, because each process appears in the queue only
once and nobody new arrives. Before $P$ runs again, each of them gets at most one turn, and a turn lasts at
most $q$. So the gap is at most $(n - 1)q$. With switching cost, every change of process costs $s$: one
switch into each of the $n - 1$ other processes and one switch back into $P$, which is $n$ switches, so the
gap is at most $(n - 1)q + ns$. Adding $P$'s own turn $q$ gives the start-to-start cycle
$(n - 1)q + ns + q = n(q + s)$.
:::

:::viz{#response-bound-viz spec="os-rr-response-bound" mode="animate" depth="standard"}
:::

Silberschatz states the bound as: with $n$ processes in the ready queue, each gets $1/n$ of the CPU in
chunks of at most $q$, and none waits more than $(n - 1)q$ for its next quantum. The switch-cost version
is what GATE 1998 asks: if every process must get the CPU at least once every $t$ seconds, then

$$ (n - 1)q + ns \le t \quad\Longrightarrow\quad q \le \frac{t - ns}{n - 1}. $$

Why would we want $q$ as **large** as this allows? Because the fraction of CPU time lost to switching is
$s/(q + s)$, which shrinks as $q$ grows (next section). So the best quantum is the largest one that still
keeps the promise of a turn every $t$.

:::note{#bound-gate-note title="Why this matters in GATE" depth="quick"}
This bound is exactly GATE 1998's question: solve $(n - 1)q + ns \le t$ for $q$. **Common mistake:** using
the start-to-start cycle $n(q + s) \le t$ instead; GATE 1998's options only match the end-to-start reading,
so when a question gives options, check which reading they come from.
:::

:::trap{#trap-bound-reading title="Which gap does the question mean?" depth="standard"}
"Gets its turn at least every $t$ seconds" can be read from the **end** of one turn to the start of the next
(giving $(n - 1)q + ns \le t$) or from **start to start** (giving $n(q + s) \le t$, that is,
$q \le t/n - s$). GATE 1998's options only match the first reading. If a question is clearer, follow it;
if it gives options, see which reading they come from.
:::

::::example{#ex-rr-response level="easy" title="The longest wait for the next turn" depth="quick"}
Five processes are always ready, the quantum is 20 ms and switching is free. How long can a process wait,
at most, between two of its turns?

:::step{why="The other n − 1 = 4 processes each run at most one quantum first."}
$(n - 1)q = 4 \times 20 = 80$ ms.
:::

:::answer
80 ms. With 50 processes the same quantum would allow a wait of almost a second, which a typing user
notices: the bound grows with the number of processes, so the quantum cannot be chosen without knowing the
load.
:::
::::

::::example{#ex-rr-bound-switch level="medium" title="The largest quantum that keeps a promise" depth="standard"}
Six processes share the CPU under round robin. Each switch costs 2 ms. Every process must get the CPU again
within 100 ms after its turn ends. What is the largest quantum?

:::step{why="The gap after a turn holds the other n − 1 quanta and n switches."}
$(n - 1)q + ns \le t$: $5q + 12 \le 100$.
:::

:::step{why="Solve for q."}
$q \le 88/5 = 17.6$ ms.
:::

:::answer
17.6 ms. Of the 100 ms, 12 ms goes to switching no matter what; only the remaining 88 ms can be shared as
quanta among the five other processes.
:::
::::

## Choosing the quantum

How long should a turn be? Go back to the teacher, who needs a few seconds each time a new student sits down.

- **Turns of ten seconds:** everybody is seen soon, but most of the time goes into sitting down and standing up.
- **Turns of an hour:** almost no time is lost, but the line stands still. It is FCFS again.

The good value lies in between. Let us make both ends exact.

The quantum is the one knob of round robin, and both ends of its range are bad.

:::theorem{#rr-large-q name="A large enough quantum turns round robin into FCFS" depth="standard"}
If the quantum is at least as long as every CPU burst, round robin produces exactly the FCFS schedule.
:::

:::proof{#rr-large-q-proof of="rr-large-q" depth="standard"}
With $q \ge$ every burst, the timer never expires before a burst ends, so no process is ever preempted: each
dispatched process runs to the end of its burst. Processes join the tail of a FIFO queue in order of
arrival, and the dispatcher always takes the front. That is the definition of FCFS. (The timer interrupt is
still set each time, which adds a tiny cost but changes nothing in the schedule.)
:::

- **As $q$ grows,** round robin slides towards FCFS and its convoy effect.
- **As $q$ shrinks,** response becomes quick. In the limit, each of $n$ processes seems to have its own processor at $1/n$ of the speed. Silberschatz calls this limit **processor sharing**.

But it is only a limit, because every turn costs a context switch.

:::derivation{#rr-utilisation of="rr-def" depth="standard"}
Suppose every process is CPU-bound, so every turn uses the full quantum, and each switch costs $s$. Then
the CPU's time divides into repeating blocks of $q$ useful units followed by one switch of $s$ units. The
useful fraction is

$$ U = \frac{q}{q + s}, \qquad \text{wasted fraction} = \frac{s}{q + s}. $$

What if a process's bursts are shorter than the quantum, say $b < q$, as for an I/O-bound process? Each burst still costs one switch, so its useful fraction is $b/(b + s)$. The quantum no longer matters, because it is never used up.

In general, useful utilisation is $W/(W + I + ks)$ for work $W$, idle time $I$ and $k$ switches, as in Lesson 1.
:::

:::viz{#overhead-viz spec="os-rr-overhead" mode="animate" depth="standard"}
:::

So the quantum must be **large compared with the switch time** (so that $s/(q + s)$ is small) and **small
compared with the response time people will accept** (so that $(n - 1)q$ is small). The books give the
practical answers:

- Silberschatz: quanta are typically 10 to 100 ms while a context switch takes well under 10 µs, so the
  direct switching cost is under 0.1 % of a quantum. A rule of thumb is that about **80 % of CPU bursts
  should be shorter than the quantum**, so that most bursts finish in one turn.
- Tanenbaum: too short a quantum wastes the CPU on switches; too long a quantum gives poor response to
  short interactive requests; a quantum of a few tens of milliseconds is often a reasonable compromise.
- Stallings: the quantum should be slightly longer than the time a **typical interaction** needs, so that
  a typical request completes within one turn and the user sees a reply after a single wait.
- OSTEP adds the hidden cost: a switch also leaves the caches, TLB and branch predictors full of the other
  process's state, so the new process runs slowly for a while. Making the slice long enough **amortises**
  this cost.

:::note{#quantum-gate-note title="Why this matters in GATE" depth="quick"}
GATE tests both ends of the range: IT 2008 (a quantum longer than every burst degenerates to FCFS) and the
overhead fraction $s/(q + s)$. **Common mistake:** believing "a smaller quantum always improves
performance" — it improves response time but adds switching overhead and does not necessarily improve
average turnaround.
:::

:::trap{#trap-small-q title="A smaller quantum is not always better" depth="standard"}
A smaller quantum improves **response** time, but it never reduces the total amount of work, and with real
switching costs it **adds** overhead. It also does not necessarily improve average turnaround (the next
section shows turnaround going up and down as $q$ changes). Statements like "decreasing the time quantum
always improves performance" are false.
:::

::::example{#ex-rr-util level="easy" title="Useful share for a CPU-bound load" depth="quick"}
The quantum is 8 ms and a switch costs 2 ms. All processes are CPU-bound. What fraction of CPU time does
useful work?

:::step{why="Each full quantum is followed by one switch."}
$U = q/(q + s) = 8/10$.
:::

:::answer
80 %, so one fifth of the CPU is lost to switching. Doubling the quantum to 16 ms gives $16/18 \approx
88.9\%$; halving it to 4 ms gives $4/6 \approx 66.7\%$.
:::
::::

::::example{#ex-rr-short-bursts level="medium" title="When bursts are shorter than the quantum" depth="standard"}
Every process is I/O-bound: it computes for 3 ms and then blocks for I/O. The quantum is 10 ms and a switch
costs 1 ms. Assuming the CPU is never idle, what is the useful utilisation? What if the quantum is 50 ms?

:::step{why="Each burst ends before the timer, so each 3 ms burst is followed by one switch."}
$U = 3/(3 + 1) = 75\%$.
:::

:::step{why="A longer quantum is never reached, so nothing changes."}
With $q = 50$ ms: still $3/4 = 75\%$.
:::

:::answer
75 % in both cases. For bursts shorter than the quantum, the overhead is set by the burst length, not by
the quantum. This is why the rule of thumb looks at the burst lengths: once most bursts fit in one quantum,
making it longer gains little.
:::
::::

::::example{#ex-rr-choose-q level="gate" title="A quantum that meets two targets" depth="standard"}
Ten processes are always ready. A switch costs 0.5 ms. The designer wants (a) at most 10 % of CPU time
spent on switching when every quantum is used fully, and (b) every process to get the CPU again within
60 ms after its turn ends. Which quanta meet both targets?

:::step{why="Overhead s/(q + s) at most 0.1 means q ≥ 9s."}
$0.5/(q + 0.5) \le 0.1 \iff q + 0.5 \ge 5 \iff q \ge 4.5$ ms.
:::

:::step{why="The response target is the GATE 1998 bound with n = 10, s = 0.5, t = 60."}
$9q + 10 \times 0.5 \le 60 \iff q \le 55/9 \approx 6.11$ ms.
:::

:::answer
Any $q$ with $4.5 \le q \le 55/9 \approx 6.11$ ms. If the system grew to 13 processes, the response bound
would become $q \le (60 - 6.5)/12 \approx 4.46$ ms and **no** quantum would meet both targets: the designer
would have to buy a faster switch or relax a target.
:::
::::

::::example{#ex-rr-fcfs-limit level="easy" title="A quantum longer than every burst" depth="quick"}
Run the running example (P1 0/5, P2 1/3, P3 2/8, P4 4/2) under round robin with $q = 8$. Compare with
Lesson 1's FCFS chart.

:::step{why="The longest burst is 8, so no process is ever preempted."}
P1 0–5, P2 5–8, P3 8–16, P4 16–18.
:::

:::answer
Exactly the FCFS chart, with average turnaround 10 and waiting 5.5. Any $q \ge 8$ gives the same chart;
$q = 7$ already differs, because P3 would be preempted after 7 units.
:::
::::

## Turnaround time against the quantum

A tempting guess: a longer quantum means fewer interruptions, so everybody finishes sooner on average. Is it true? Do not trust the guess. Look at the same four processes with one quantum after another.

It is natural to guess that a longer quantum always lowers the average turnaround, since fewer
interruptions should mean faster completion. It is not true, and GATE likes to test it.

:::viz{#quantum-sweep-viz spec="os-rr-quantum-sweep" mode="animate" depth="standard"}
:::

:::table{#sweep-table title="Running example: average turnaround for each quantum" depth="standard"}
| q | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 or more |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Average turnaround | 11 | 11.5 | 10.25 | 11.25 | 9.75 | 10 | 10.25 | 10 (FCFS) |
| Context switches | 13 | 8 | 5 | 5 | 4 | 4 | 4 | 3 |
:::

The turnaround goes up, down, up, down. What drives it is **whether processes finish in fewer turns**:

- At $q = 5$, P1 (burst 5) finishes in its first turn instead of coming back at the end.
- At $q = 6$ nothing new fits into one turn, but P3 now runs 6 units before P4, which pushes P4 later.

Now pull the point yourself. The chart is drawn again for every quantum.

:::machine{#fig-sweep spec="os-02-sweep" depth="quick"}
:::

Try **Two long, two short** as well, and look for the place where the curve falls: there, one more process finishes within a single turn.

The general lesson, also in Silberschatz: average turnaround is good when **most processes finish their burst within one quantum**. Between those points it can move either way.

The number of switches never increases here as $q$ grows, because each burst needs $\lceil b/q \rceil$ turns.

:::derivation{#rr-equal-jobs of="rr-def" depth="standard"}
Round robin is at its worst when all jobs have the same length. Take $n$ jobs of length $L$, all present at time 0, with $q$ dividing $L$ and free switching.

- Every round gives each job $q$, so all of them are still running in the last round, which starts at $nL - nq$.
- In that round they finish one after another, at $nL - (n-1)q, \dots, nL - q, nL$.

The average completion (and turnaround) time is

$$ nL - \frac{(n - 1)q}{2}. $$

FCFS finishes them at $L, 2L, \dots, nL$, an average of $\frac{(n + 1)L}{2}$, which is almost half as
much. As $q \to 0$, round robin's average tends to $nL$: every job finishes at the very end. Round robin
buys response time by delaying every completion.
:::

::::example{#ex-rr-equal-jobs level="gate" title="Three equal jobs" depth="standard"}
Three jobs of 6 units each are present at time 0. Find the average turnaround time under round robin with
$q = 2$ and under FCFS.

:::step{why="Each round gives each job 2 units; each job needs three rounds."}
Rounds end at 6, 12 and 18. In the last round J1 runs 12–14, J2 14–16, J3 16–18.
:::

:::step{why="Use the formula nL − (n − 1)q/2 with n = 3, L = 6, q = 2."}
$18 - 2 \times 2/2 = 16$; directly, $(14 + 16 + 18)/3 = 16$.
:::

:::step{why="FCFS runs them one after another."}
Completions 6, 12, 18: average 12.
:::

:::answer
Round robin 16, FCFS 12. Round robin's average response time is 2 (first starts at 0, 2 and 4), against
FCFS's 6 (starts at 0, 6 and 12). Same work, opposite strengths.
:::
::::

::::example{#ex-rr-sweep level="gate" title="Building a turnaround-against-quantum table" depth="standard"}
Jobs J1, J2, J3, J4 are present at 0 in that order with bursts 3, 5, 2, 6. Find the average turnaround for
$q = 1, 2, \dots, 6$.

:::step{why="q = 1: every job advances one unit per round; short jobs drop out early."}
Completions J3 7, J1 9, J2 14, J4 16: average $46/4 = 11.5$.
:::

:::step{why="q = 2 and q = 3: J1 (3) and J3 (2) need fewer turns as q grows."}
$q = 2$: J3 6, J1 9, J2 14, J4 16, average 11.25. $q = 3$: J1 3, J3 8, J2 13, J4 16, average 10.
:::

:::step{why="q = 4: J3 now waits behind a longer first slice of J2."}
J1 3, J3 9, J2 14, J4 16: average 10.5, worse than $q = 3$.
:::

:::step{why="q = 5 and q = 6: J2 fits in one turn; from 6 on it is FCFS."}
J1 3, J2 8, J3 10, J4 16: average 9.25 for both.
:::

:::answer
11.5, 11.25, 10, 10.5, 9.25, 9.25. The value at $q = 4$ breaks the downward trend, so "larger quantum,
smaller turnaround" fails here too. Each step needs only a careful chart; the trend itself is what
examiners ask about.
:::
::::

::::example{#ex-ps level="gate" title="The processor-sharing limit" depth="standard"}
Jobs of 2, 5 and 8 units are present at time 0. Switching is free and the quantum is made tiny. When does
each job finish in the limit $q \to 0$?

:::step{why="While all three run, each gets one third of the CPU."}
The 2-unit job finishes when each has received 2 units: at $3 \times 2 = 6$.
:::

:::step{why="Now two jobs share the CPU; each needs 3 more units to reach 5."}
The 5-unit job finishes at $6 + 2 \times 3 = 12$.
:::

:::step{why="The last job runs alone for its final 3 units."}
It finishes at $12 + 3 = 15$.
:::

:::answer
6, 12 and 15. Round robin with a small quantum gets close to these values: with $q = 1$ it gives 4, 11
and 15, with $q = 0.1$ it gives 5.8, 11.9 and 15, and the smaller $q$, the closer it gets. Processor sharing is the ideal "everyone runs at once"
picture of time-sharing, reached only if switching were free.
:::
::::

:::note{#recap-quantum title="Recap" depth="quick"}
A quantum at least as long as every burst gives FCFS; a tiny quantum gives processor sharing but wastes the
CPU on switches. Useful share for full quanta is $q/(q + s)$. Choose $q$ large against $s$ and small
against the response target $(n - 1)q + ns$. Average turnaround is not monotonic in $q$; it improves when
more bursts fit in one quantum.
:::

## Completion time of one job: a shortcut

GATE 1993 and 1996 ask only for the completion time of one job under round robin with quantum 1. Drawing
the whole chart works, but there is a faster count.

:::theorem{#rr-q1-shortcut name="Completion time under quantum 1" depth="standard"}
Let $n$ jobs be present at time 0 in a fixed order, with integer bursts, under round robin with $q = 1$ and
free switching. Job $p$ with burst $b_p$ finishes at

$$ C_p = \sum_{j \text{ before } p} \min(b_j, b_p) \;+\; b_p \;+\; \sum_{j \text{ after } p} \min(b_j, b_p - 1). $$
:::

:::proof{#rr-q1-shortcut-proof of="rr-q1-shortcut" depth="standard"}
With $q = 1$ and everyone present, the schedule runs in rounds, and in round $k$ every unfinished job gets
one unit, in the original order. Job $p$ gets its last unit in round $b_p$. By that moment, a job $j$ that
comes **before** $p$ in the order has had $\min(b_j, b_p)$ units (one per round up to round $b_p$, unless it
finished sooner). A job that comes **after** $p$ has had $\min(b_j, b_p - 1)$ units, because in round $b_p$
its turn comes after $p$'s. The CPU was never idle, so $C_p$ is the total of all units given out, which is
the formula.
:::

::::example{#ex-rr-q1 level="easy" title="Completion time with quantum 1" depth="quick"}
Jobs J1, J2, J3, J4 are present at time 0 in that order with bursts 3, 1, 5, 2. Under round robin with
$q = 1$, when does J1 complete?

:::step{why="J1 is first; its burst is 3, so it finishes in round 3. Every later job counts min(b, 2)."}
$C_1 = 3 + \min(1, 2) + \min(5, 2) + \min(2, 2) = 3 + 1 + 2 + 2$.
:::

:::step{why="Check with the chart."}
J1 0–1, J2 1–2, J3 2–3, J4 3–4, J1 4–5, J3 5–6, J4 6–7, J1 7–8.
:::

:::answer
J1 completes at **8**. The shortcut counts, without drawing, how many units everyone else received before
J1's last one.
:::
::::

::::example{#ex-rr-q2-shortcut level="medium" title="The same idea with a larger quantum" depth="standard"}
Jobs J1, J2, J3, J4 at time 0 in that order, bursts 5, 2, 7, 3, round robin with $q = 2$. When does J1
complete?

:::step{why="J1 needs 3 turns (2 + 2 + 1); count what every other job gets before J1's third turn ends."}
J2: all 2 of its units, in one turn. J3: two full turns before J1's third, so 4. J4: its 3 units,
given as 2 and then 1, both before J1's third turn.
:::

:::step{why="Add everything given out up to J1's completion."}
$C_1 = 5 + 2 + 4 + 3 = 14$. Chart: J1 0–2, J2 2–4, J3 4–6, J4 6–8, J1 8–10, J3 10–12, J4 12–13,
J1 13–14.
:::

:::answer
14. With a larger quantum the "units per round" are uneven (a job may take less than $q$ in its last
turn), so count turns carefully, or draw the chart. With $q = 1$ the formula above is exact.
:::
::::

## Counting context switches

Each hand-over costs time, so it is worth counting them. In a Gantt chart that is easy: count the places where the name changes. GATE sometimes asks it backwards: here are the switches, which bursts are possible?

:::definition{#cs-count term="Counting context switches in round robin" depth="standard"}
A **context switch** happens whenever the CPU changes from one process to a **different** one: after a quantum expires, or after a process finishes or blocks.

- If the same process is dispatched again, because it was alone in the queue, there is no switch.
- Whether the very first dispatch counts is a convention that the question states.
- With everyone present and no idle time, the number of switches is the number of pieces in the merged Gantt chart minus one.
:::

:::viz{#cs-count-viz spec="os-rr-cs-count" mode="animate" depth="standard"}
:::

A process with burst $b$ gets $\lceil b/q \rceil$ turns.

- If no two turns of the same process are side by side, there are $\sum \lceil b_i/q \rceil$ pieces, and one switch fewer.
- In the animation the turns add up to $2 + 3 + 1 + 2 = 8$ pieces, so there are 7 switches.
- When a process is alone at the end, its turns merge into one piece and the count is smaller. Option (b) of the backwards example below is such a case.

:::trick{#trick-cs-count title="Count the switches in one line" depth="standard"}
Merged-chart pieces minus one. Worked use: for A, B, C with bursts 5, 3, 4 and $q = 2$ (the example below),
the turns are $\lceil 5/2 \rceil + \lceil 3/2 \rceil + \lceil 4/2 \rceil = 3 + 2 + 2 = 7$ pieces, and no two
neighbouring pieces are the same process, so the switches are $7 - 1 = 6$. If the last process runs alone,
its turns merge into one piece first — subtract that merging before counting.
:::

::::example{#ex-rr-count-cs level="medium" title="How many switches?" depth="standard"}
A, B and C are present at 0 in that order with bursts 5, 3 and 4. Round robin, $q = 2$. Count the context
switches, not counting the first dispatch but counting switches after a process finishes.

:::step{why="Draw the chart."}
A 0–2, B 2–4, C 4–6, A 6–8, B 8–9 (done), C 9–11 (done), A 11–12 (done).
:::

:::step{why="Every boundary between two different processes is a switch."}
Seven pieces, no two neighbours the same: 6 switches.
:::

:::answer
6 switches (7 if the first dispatch counts). Check with the formula: turns
$\lceil 5/2 \rceil + \lceil 3/2 \rceil + \lceil 4/2 \rceil = 3 + 2 + 2 = 7$ pieces, so 6 switches.
:::
::::

::::example{#ex-rr-reverse level="gate" title="Working backwards from the switches" depth="standard"}
X, Y and Z arrive at 0 in that order and run under round robin with $q = 3$. There are exactly two context switches from Y to Z, exactly one from Z to Y, and none into X after its first turn. Which burst set is NOT possible?

- (a) X 2, Y 5, Z 5
- (b) X 3, Y 6, Z 9
- (c) X 1, Y 4, Z 4
- (d) X 3, Y 7, Z 5

:::step{why="X never runs again, so X ≤ 3 (it finishes in its first turn). All options satisfy this."}
The order starts X, Y, Z.
:::

:::step{why="Two switches Y → Z and one Z → Y means the turns go X Y Z Y Z and then stop switching."}
So Y needs a second turn but not a third: $3 < Y \le 6$. Z needs a second turn: $Z > 3$. After Y's second
turn ends, only Z remains and any further Z turns merge.
:::

:::step{why="Check each option against 3 < Y ≤ 6 and Z > 3."}
(a) Y 5, Z 5: yes. (b) Y 6, Z 9: yes (Z's third turn follows its second with no switch). (c) Y 4, Z 4:
yes. (d) Y 7 needs a third turn: the order becomes X Y Z Y Z Y, giving **two** Z → Y switches.
:::

:::answer
(d) is not possible. This is exactly the reasoning of GATE 2022: turn the switch counts into the order of
turns, then into inequalities on the bursts.
:::
::::

## Round robin with I/O

A student who must fetch a book from the library does not stay in the line. The student leaves, comes back later, and joins at the end. A process that starts I/O does the same.

Real processes alternate CPU and I/O bursts. Round robin needs no new rule for this:

- When a CPU burst ends and I/O starts, the process leaves the ready queue. The rest of its quantum is given up.
- When the I/O is done, it **rejoins the tail**, exactly like a new arrival.
- The same-instant rule applies if its return falls exactly on the end of somebody's quantum.

:::viz{#rr-io-viz spec="os-rr-io" mode="animate" depth="standard"}
:::

:::definition{#rr-io term="Round robin with CPU–I/O loops" depth="standard"}
A process loops "compute $t_c$, then I/O for $t_{io}$":

- each CPU burst of $t_c$ is cut into turns of at most $q$;
- when the burst's last turn ends at time $e$, the process is in I/O from $e$ to $e + t_{io}$, and not in the ready queue;
- at $e + t_{io}$ it joins the tail with its next burst.

Unless the question says the device is shared, every process has its own, so I/O overlaps with the CPU and with other I/O.
:::

::::example{#ex-rr-io level="gate" title="When does the first I/O finish? (GATE 2014 style)" depth="standard"}
Processes A, B and C each loop: compute, then I/O for 60 ms. A computes 20 ms, B 50 ms, C 30 ms per
iteration. They start at 0, 2 and 4 ms. Round robin with $q = 10$ ms, free switching, a separate device for
each. When does C finish its first I/O?

:::step{why="First round: B and C arrive during A's first slice, so the queue after it is B, C, A."}
A 0–10, B 10–20, C 20–30.
:::

:::step{why="A's second slice completes its 20 ms burst: A starts I/O at 40 and leaves the queue."}
A 30–40 (I/O 40–100), B 40–50, C 50–60.
:::

:::step{why="Only B and C alternate now; C needs one more slice for its 30 ms."}
B 60–70, C 70–80: C has now had $3 \times 10 = 30$ ms and starts I/O at 80.
:::

:::answer
C's first I/O runs 80–140, so it finishes at **140 ms**. As in GATE 2014, the key is that a process that
starts I/O leaves the circle, so the others get their turns sooner. (B's first burst ends at 100, after
slices 80–90 and 90–100 that it runs alone.)
:::
::::

:::trap{#trap-io-start title="Start of I/O or end of I/O?" depth="standard"}
Questions ask "when does C **complete** its first I/O": that is the end of the CPU burst **plus** $t_{io}$.
Answering the time the I/O starts is the most common slip. Also remember that a process in I/O is not in
the ready queue, so it does not take turns.
:::

### Round robin and I/O-bound processes: virtual round robin

The student who came back from the library is a little unlucky. Compare two kinds of processes:

- A CPU-bound process uses its whole quantum every time.
- An I/O-bound one uses a little, blocks, and then rejoins at the **back**, behind all the long ones.

So the I/O-bound process gets a much smaller share, and its device sits idle while it waits (Stallings points this out). His cure is **virtual round robin (VRR)**. It is beyond the GATE syllabus but worth knowing.

:::definition{#vrr term="Virtual round robin (beyond GATE)" depth="deep"}
**Virtual round robin** adds a second, **auxiliary queue** (FIFO) for processes returning from I/O.

- When the dispatcher chooses, the auxiliary queue goes before the main ready queue.
- A process taken from it runs only for the **rest** of the quantum it did not use before. Then it goes to the main queue as usual.

So I/O-bound processes get their fair share, but not more.
:::

::::example{#ex-vrr level="medium" title="What virtual round robin gives an I/O-bound process" depth="deep"}
Three CPU-bound processes A1, A2, A3 and one I/O-bound process B share the CPU with $q = 10$ ms. B
repeatedly computes 2 ms and then does 3 ms of I/O. Switching is free. In the long run, what share of the
CPU does B get under plain round robin and under virtual round robin?

:::step{why="Plain RR: B returns from I/O 3 ms later and joins the back, behind all three CPU-bound processes."}
B waits for three full quanta: the cycle is B 2, A1 10, A2 10, A3 10, so B gets 2 ms in every 32 ms.
:::

:::step{why="VRR: B returns to the auxiliary queue, which is served first at the next decision."}
B runs after each single quantum of an A: the cycle is B 2, A 10, so B gets 2 ms in every 12 ms.
:::

:::answer
About 6.3 % under round robin and about 16.7 % under virtual round robin. B's I/O device also stays busy
far more often. B still never exceeds its quantum, so the CPU-bound processes keep their turns.
:::
::::

## Round robin against FCFS, SJF and SRTF

You now know four rules. Which is best? That depends on which of the five numbers you care about, so put them side by side.

:::viz{#compare-viz spec="os-rr-compare" mode="animate" depth="standard"}
:::

:::table{#rr-compare-table title="Round robin next to the other policies" depth="standard"}
| Property | FCFS | SJF | SRTF | Round robin |
|:--|:--|:--|:--|:--|
| Preemptive? | No | No | Yes | Yes (timer) |
| Needs burst lengths? | No | Yes (predicted) | Yes (predicted) | No |
| Starvation? | No | Possible for long jobs | Possible for long jobs | No: every process gets a turn within $(n - 1)q$ |
| Average waiting / turnaround | Depends on order | Optimal (non-preemptive) | Optimal | Often the worst of the four |
| Response time | Poor | Poor for long jobs | Good for short jobs | Best, and bounded for everyone |
| Overhead | Lowest | Low | Switches on arrivals | One switch per quantum |
| Suits | Batch, as a tie-breaker | Batch with known lengths | Batch with known lengths | Time-sharing, interactive systems |
:::

On the running example, average waiting and response times are:

- FCFS: 5.5 and 5.5
- SJF: 3.75 and 3.75
- SRTF: 3.25 and 2
- round robin ($q = 2$): 7 and 1.75

Round robin has the worst waiting time and the best response time. It also needs no burst lengths and guarantees everybody a next turn. That is why **time-sharing** systems use it, and why it is the answer when GATE pairs "time sharing" with a policy.

:::table{#policy-matching title="Which discipline goes with which job" depth="quick"}
| Job | Natural discipline | Why |
|:--|:--|:--|
| Time-sharing (many interactive users) | Round robin | Each user gets a turn every few tens of ms |
| Batch processing | FIFO (FCFS) | No user is waiting at a screen; simple and fair |
| Disk arm movement | SCAN (the elevator) | Sweeps the arm across the cylinders (Chapter 7) |
| Nested interrupts | LIFO (a stack) | The most recent interrupt is finished first, then the one it interrupted |
:::

::::example{#ex-rr-vs-sjf level="medium" title="How much does round robin cost in turnaround?" depth="standard"}
P1, P2, P3, P4 are present at 0 with bursts 6, 3, 9, 2. For round robin they are queued in that order with
$q = 3$. Find the absolute difference between the average turnaround times of SJF and round robin.

:::step{why="SJF runs the shortest first: P4, P2, P1, P3."}
Completions P4 2, P2 5, P1 11, P3 20: average $38/4 = 9.5$.
:::

:::step{why="RR, q = 3: P1 0–3, P2 3–6 (done), P3 6–9, P4 9–11 (done), P1 11–14 (done), P3 14–20 (done)."}
Completions P1 14, P2 6, P3 20, P4 11: average $51/4 = 12.75$.
:::

:::answer
$|9.5 - 12.75| = 3.25$. Both charts end at 20 (the total work); only the order of completions differs, and
SJF's order (shortest first) gives the smallest average.
:::
::::

::::example{#ex-rr-orders level="medium" title="Completion order under FCFS and round robin" depth="standard"}
P1 arrives at 0 (burst 6), P2 at 2 (burst 8), P3 at 4 (burst 3). Give the completion order under FCFS and
under round robin with $q = 3$.

:::step{why="FCFS runs them in arrival order."}
P1 0–6, P2 6–14, P3 14–17: order P1, P2, P3.
:::

:::step{why="RR: P2 arrived at 2, during P1's slice, so at 3 the queue is P2, P1."}
P1 0–3, P2 3–6; P3 arrived at 4 during P2's slice, so at 6 the queue is P1, P3, P2.
:::

:::step{why="P1 and P3 each finish in their next turn."}
P1 6–9 (done), P3 9–12 (done), P2 12–17 (done): order P1, P3, P2.
:::

:::answer
FCFS: P1, P2, P3. RR: P1, P3, P2. The short P3 overtakes the long P2 under round robin. There is no exact
tie at any expiry, so both same-instant conventions give this answer.
:::
::::

::::check{#check-rr title="Your turn" depth="standard"}
Four processes are always ready, $q = 5$ ms and each switch costs 1 ms. (a) What fraction of CPU time is
useful? (b) What is the longest time between the end of one of a process's turns and the start of its next?

:::answer
(a) $5/6 \approx 83.3\%$. (b) $(n - 1)q + ns = 3 \times 5 + 4 \times 1 = 19$ ms.
:::
::::

## GATE questions on this lesson

:::table{#radar title="GATE radar: round robin" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 9 (1993, 1996, 1997, 1998, 2008 IT, 2012, 2014, 2020, 2022) |
| Marks | 1 one-mark matching question (1997); 8 two-mark questions: 5 MCQ, 2 NAT, 1 single-answer MSQ |
| Pattern 1 | Completion time of one job under RR with quantum 1, all jobs present at the start: 1993, 1996 |
| Pattern 2 | Completion order or average turnaround under RR against FCFS or SJF: 2012, 2020 |
| Pattern 3 | Choosing the quantum: the response bound with switching cost (1998); a huge quantum turns RR into FCFS (2008) |
| Pattern 4 | RR with processes that loop CPU and I/O: 2014 |
| Pattern 5 | Counting context switches, or working backwards from them to the bursts: 2022 |
| Pattern 6 | Which policy suits time-sharing (round robin): 1997 |
| What examiners test | Exact queue order after every quantum, the same-instant rule, that unused quantum is not carried over, (n − 1)q + ns, q/(q + s), that turnaround is not monotonic in q |
:::

Each question below says what it tests and which part of the lesson to revise. Every numeric or trace
question also has its own animated walkthrough — watch it before you try the question.

**Quantum-1 completion time of one job** — tests the round-robin chart and the completion-time shortcut
above; revise the section "Completion time of one job". Watch the walkthrough, then try the question:

:::viz{#pyq-1993-viz spec="os-rr-pyq-1993" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-7-10" tests="rr-def,rr-q1-shortcut,ex-rr-q1" depth="standard"}
:::

Same pattern with four jobs — tests the same shortcut:

:::viz{#pyq-1996-viz spec="os-rr-pyq-1996" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-a-45" tests="rr-def,rr-q1-shortcut,ex-rr-q1" depth="standard"}
:::

**Matching policies to jobs** — tests the comparison table above; revise "Round robin against FCFS, SJF and
SRTF":

:::pyq{id="cse-1997-a-21" tests="policy-matching,rr-def" depth="standard"}
:::

**Choosing the quantum from a response promise** — tests the $(n-1)q + ns$ bound; revise "How long can a
process wait?". The walkthrough derives the option from the guarantee:

:::viz{#pyq-1998-viz spec="os-rr-pyq-1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-a-52" tests="rr-response-bound,trap-bound-reading,ex-rr-bound-switch,rr-utilisation" depth="standard"}
:::

**A huge quantum degenerates to FCFS** — tests the large-quantum theorem; revise "Choosing the quantum":

:::viz{#pyq-2008-viz spec="os-rr-pyq-2008" mode="animate" depth="standard"}
:::

:::pyq{id="it-2008-it-55" tests="rr-large-q,ex-rr-fcfs-limit" depth="standard"}
:::

**Completion order under FCFS and RR** — tests chart drawing with mid-slice arrivals; revise "How to draw a
round-robin chart". (In this question no arrival coincides with an expiry, so both same-instant conventions
agree.) Watch the walkthrough:

:::viz{#pyq-2012-viz spec="os-rr-pyq-2012" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2012-cs-31" tests="rr-procedure,tie-rule,trap-tie,ex-rr-orders" depth="standard"}
:::

**SJF against RR, average turnaround difference** — tests both charts and the turnaround metric; revise
"Round robin against FCFS, SJF and SRTF":

:::viz{#pyq-2020-viz spec="os-rr-pyq-2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-50" tests="rr-compare-table,ex-rr-vs-sjf,rr-procedure" depth="standard"}
:::

**Round robin with I/O loops** — tests that a process in I/O leaves the circle; revise "Round robin with
I/O". The walkthrough runs the real question and lands on 1000 ms:

:::viz{#pyq-2014-viz spec="os-rr-pyq-2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-32" tests="rr-io,ex-rr-io,trap-io-start" depth="standard"}
:::

**Counting context switches backwards** — tests the switch-pair counts; revise "Counting context
switches". The walkthrough tests all four options:

:::viz{#pyq-2022-viz spec="os-rr-pyq-2022" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2022-cs-32" tests="cs-count,ex-rr-reverse" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-02-03-q01" depth="standard"}
:::

:::practice{id="nx-os-02-03-q02" depth="standard"}
:::

:::practice{id="nx-os-02-03-q03" depth="standard"}
:::

:::practice{id="nx-os-02-03-q04" depth="standard"}
:::

:::practice{id="nx-os-02-03-q05" depth="standard"}
:::

:::practice{id="nx-os-02-03-q06" depth="standard"}
:::

:::practice{id="nx-os-02-03-q07" depth="standard"}
:::

:::practice{id="nx-os-02-03-q08" depth="standard"}
:::

:::practice{id="nx-os-02-03-q09" depth="standard"}
:::

:::practice{id="nx-os-02-03-q10" depth="standard"}
:::

:::practice{id="nx-os-02-03-q11" depth="standard"}
:::

:::practice{id="nx-os-02-03-q12" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Round robin** is FCFS with a timer: the front process runs for at most one **quantum** $q$; if it is
  not done it goes to the **tail**. A process that finishes early leaves at once; unused quantum is lost.
- **Same-instant rule:** if a process arrives (or returns from I/O) exactly when a quantum expires, GATE's
  usual convention queues the **newcomer first**. Arrivals during a slice are ahead under any convention.
- **Response bound:** with $n$ ready processes, the next turn comes within $(n - 1)q$; with switch cost
  $s$, within $(n - 1)q + ns$ (start to start: $n(q + s)$). GATE 1998: $q \le (t - ns)/(n - 1)$.
- **Overhead:** useful share $q/(q + s)$ when quanta are used fully; bursts shorter than $q$ cost one
  switch each regardless of $q$.
- **Quantum choice:** $q \ge$ every burst gives **FCFS**; $q \to 0$ gives processor sharing but all
  overhead. Rule of thumb: about 80 % of bursts shorter than $q$.
- **Turnaround is not monotonic in $q$**; it improves when more bursts fit in one quantum. Round robin
  usually has the worst average turnaround and the best response time; it needs no burst lengths and never
  starves anyone, which is why time-sharing uses it.
- **Context switches** = changes of process in the chart; a job of burst $b$ needs $\lceil b/q \rceil$ turns.
- With **I/O**, a process leaves the circle during I/O and rejoins the tail when it returns. **Virtual
  round robin** (beyond GATE) serves returning I/O-bound processes first, for the rest of their quantum.
:::
