---
id: sjf-srtf
subject: os
chapter: cpu-scheduling
title: "Shortest job first and shortest remaining time first"
order: 2
prerequisites: [scheduling-basics]
pyq_topics: [os/scheduling]
est_minutes: 100
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every schedule, ratio, prediction and percentage is computed by content/gate-notes/_checks/os/schedlib.py and _sjflib.py and re-checked in content/gate-notes/_checks/os/ch2_l02_sjf_srtf.py; SRTF is computed by two independent simulators that must agree."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 5 (5.3.2 shortest-job-first: optimality for a given set of jobs, predicting the next burst by exponential averaging, the preemptive form; 5.3.4 priority and starvation)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.4.2 (shortest job first and its optimality when all jobs are available at once; shortest remaining time next) and Section 2.4.3 (shortest process next and aging by weighted averages)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 9 (shortest process next, shortest remaining time, highest response ratio next, exponential averaging of service times, starvation of longer processes)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 7 (shortest job first, shortest time-to-completion first, the problem of unknown job lengths) and Chapter 8 (learning from history)."
  - "Optimality of shortest remaining processing time for mean flow time: L. Schrage, 'A proof of the optimality of the shortest remaining processing time discipline', Operations Research 16 (1968); here proved in our own words by an exchange argument."
  - "PYQs: src/gate/questions.json (22 questions, 1995–2026) with the verified solutions in src/gate/solutions; every key re-derived in ch2_l02_sjf_srtf.py."
updated: "2026-12-29"
---

You stand at a supermarket till with one bottle of water. In front of you, somebody is unloading a full trolley. Often that person turns round and says: "Only one thing? Go ahead." You save ten minutes. They lose one.

Lesson 1 ended with a small job stuck behind a long one. The kind person at the till has just found the cure: do not look at who came first, look at **how much each one needs**. This lesson follows that one idea to all its consequences.

:::why{#why-sjf}
- **The problem:** under first come, first served, the same jobs give a small or a huge average wait, just by the luck of who arrived first.
- **The obvious way:** keep the order of arrival, since it looks fair.
- **Where it hurts:** each minute of a long job at the front is paid by **everybody** behind it. A job of 2 ms may wait 12 ms.
- **The idea:** run the shortest job first. A short job at the front costs the others almost nothing.
- **The price:** long jobs may wait for ever, and the OS must somehow know the lengths in advance.
:::

:::viz{#story-till-viz spec="os-story-till" mode="animate"}
:::

:::terms{#terms-sjf}
- **SJF:** shortest job first. The shortest ready job gets the CPU and keeps it.
- **SRTF:** shortest remaining time first. The same idea, but a shorter newcomer may interrupt.
- **Remaining time:** the part of its burst a process still has to do.
- **To starve:** to be ready but never get a turn, because others are always preferred.
- **Optimal:** no other order gives a better value of the thing we measure.
:::

:::world{#world-sjf}
- **Express tills:** "10 items or fewer" is shortest-first for people.
- **Web servers:** some send small files before large ones. Most visitors then wait less.
- **Printers:** many offices print one page before a 300-page report.
- **Not used in pure form on your laptop:** nobody tells the OS how long the next burst will be. Real schedulers guess, or give turns.
:::

**The way through this lesson.** With 22 past questions it is the most examined one of the chapter, so take it in four parts:

1. **The two rules:** SJF, which never interrupts, and SRTF, which does.
2. **Why shortest-first is best,** and exactly when that stops being true.
3. **The price:** guessing the lengths (**exponential averaging**) and starvation, with one cure (**HRRN**).
4. **What GATE adds:** the reversed rules LJF and LRTF, counting switches, idling on purpose, and I/O.

## Where this fits

- **You can already:** draw a Gantt chart, fill the AT/BT/CT/TAT/WT table, and use $\text{WT} = \text{CT} - \text{AT} - \text{BT}$, from [scheduling basics](lesson:scheduling-basics).
- **What is still missing:** a rule that does not let one long job hold up everybody.
- **What comes next:** **round robin** gives every process a turn instead of favouring short ones. **Priority scheduling** is the general form: SJF is priority scheduling with the burst as the priority.
- **Used again later:** exponential averaging also appears in page replacement, and in networks, where TCP uses it to estimate the round-trip time.

## The idea: short jobs first

:::intuition{#sjf-intuition title="The express checkout" depth="standard"}
A shop has one till. A customer with a full trolley needs ten minutes. Three customers with one item each need one minute each.

- **Trolley first:** the three quick ones wait 10, 11 and 12 minutes. Total 33.
- **Quick ones first:** they wait 0, 1 and 2 minutes, and the trolley waits 3. Total 6.

The till works thirteen minutes either way, and closes at the same time. Nobody worked faster. We only changed the order.
:::

That is the whole insight. A job's burst is added to the waiting time of every job that runs after it.
So we want the jobs that add the most (the long ones) to have as few jobs behind them as possible:
long jobs last, short jobs first.

## Shortest job first (SJF)

Turn that into a rule for the CPU, in its simplest form: whenever the CPU is free, look at everybody in the ready queue and take the one with the **shortest** burst.

:::definition{#sjf term="Shortest job first (SJF)" depth="standard"}
**Shortest job first** (also shortest process next, SPN, or **non-preemptive SJF**): whenever the CPU becomes free, give it to the ready process whose **next CPU burst** is the shortest.

- The chosen process keeps the CPU until that burst ends: it finishes or blocks.
- SJF is **non-preemptive**. A short job that arrives now waits until the running one has finished its burst.
:::

**Why it matters in GATE:** nearly every SJF question is "run this by hand" — the definition above is
the whole algorithm, and the trap below is the mistake half the candidates make.

Two points matter in exams:

- SJF looks at the **next CPU burst**, not at the whole job. If a job has a single burst, the two are the same, and most GATE questions are like that.
- SJF decides **only when the CPU is free**. While a long burst runs, arrivals simply pile up.

:::trick{#sjf-procedure title="How to run SJF by hand" depth="standard"}
Keep a clock $t$, starting at the earliest arrival.

1. **Admit** every process with $\text{AT} \le t$ into the ready queue.
2. If the queue is empty, the CPU is **idle** until the next arrival: jump $t$ there.
3. Otherwise **pick the shortest burst** in the queue (ties: see below), run it from $t$ to
   $t + \text{BT}$, and set $t$ to that completion time.
4. Repeat until every process has run.

Because each process runs in one piece, its waiting time is simply start − arrival, and response time
equals waiting time. Worked use: `ex-sjf-all-zero`, `ex-sjf-tie`, `ex-sjf-idle` and `ex-sjf-unknown` below
all run exactly these four lines.
:::

:::definition{#sjf-ties term="Ties in SJF and SRTF" depth="standard"}
When two waiting processes have the same burst (or remaining time), the usual rule, used in every example here, is **first come, first served**. If they also arrived together, the one listed first goes first.

- A question may state its own tie rule, as GATE 2006 did for LRTF. Then that rule wins.
- Between two jobs of **equal** length the order never changes the *average* waiting time. It only changes which of the two waits longer.
:::

Here is SJF on this lesson's running example. Five processes: P1 arrives at 0 with burst 6, P2 at 1
with 8, P3 at 2 with 3, P4 at 4 with 2, and P5 at 6 with 5. Watch the ready queue: it is kept in order of
burst, not of arrival.

:::viz{#sjf-gantt-viz spec="os-sjf-gantt" mode="animate" depth="standard"}
:::

:::table{#sjf-table title="SJF on the running example" depth="standard"}
| Process | AT | BT | Start | CT | TAT = CT − AT | WT = TAT − BT |
|:--|--:|--:|--:|--:|--:|--:|
| P1 | 0 | 6 | 0 | 6 | 6 | 0 |
| P2 | 1 | 8 | 16 | 24 | 23 | 15 |
| P3 | 2 | 3 | 8 | 11 | 9 | 6 |
| P4 | 4 | 2 | 6 | 8 | 4 | 2 |
| P5 | 6 | 5 | 11 | 16 | 10 | 5 |
| Average | | | | | 10.4 | 5.6 |
:::

FCFS on the same five processes gives an average waiting time of 8.6, so SJF saves 3 units per process. Two details are worth a look:

- **P1 runs first although it is not short.** At time 0 it is the *only* process present. SJF cannot choose a job that has not arrived.
- **P2, the longest, arrives second but runs last** and waits 15.

The first is why SJF is not always optimal. The second is the beginning of starvation.

:::trap{#trap-sjf-nonpreemptive title="SJF does not stop the running job" depth="quick"}
In plain SJF a job that arrives while another is running never takes the CPU, however short it is. In
the table, P3 (burst 3) arrives at 2 while P1 still has 4 units to go; SJF lets P1 finish. If a question
says "SJF" without "preemptive", treat it as non-preemptive. "Preemptive SJF" means SRTF.
:::

### Worked examples: SJF

::::example{#ex-sjf-all-zero level="easy" title="Everyone at time 0" depth="quick"}
Four jobs arrive at time 0 with bursts 7, 3, 9 and 4 (listed as J1 to J4). Find the average waiting time
under SJF and under FCFS.

:::step{why="All jobs are present, so SJF simply sorts them by burst."}
SJF order: J2 (3), J4 (4), J1 (7), J3 (9). Chart: J2 0–3, J4 3–7, J1 7–14, J3 14–23.
:::

:::step{why="With everyone at 0, a job waits for the sum of the bursts before it."}
Waits: 0, 3, 3 + 4 = 7, 7 + 7 = 14. Average $= 24/4 = 6$.
:::

:::step{why="FCFS keeps the listed order 7, 3, 9, 4."}
Waits: 0, 7, 10, 19. Average $= 36/4 = 9$.
:::

:::answer
SJF 6, FCFS 9. Both finish at 23; only the order differs.
:::
::::

::::example{#ex-sjf-tie level="medium" title="A tie in the queue" depth="standard"}
P1 arrives at 0 (burst 4), P2 at 1 (burst 3), P3 at 2 (burst 3), P4 at 3 (burst 5). Find each waiting time
under SJF.

:::step{why="At 0 only P1 is present, and SJF does not preempt it."}
P1 runs 0–4.
:::

:::step{why="At 4 the queue holds P2 (3), P3 (3), P4 (5). P2 and P3 tie on burst; P2 arrived first."}
P2 runs 4–7, then P3 7–10, then P4 10–15.
:::

:::step{why="WT = start − arrival for a non-preemptive policy."}
P1 0, P2 3, P3 5, P4 7. Average $= 15/4 = 3.75$.
:::

:::answer
Waits 0, 3, 5, 7; average 3.75. Running P3 before P2 would give 0, 6, 2, 7, the same average 3.75: a
tie between equal bursts never changes the average.
:::
::::

::::example{#ex-sjf-idle level="medium" title="SJF with an idle gap" depth="standard"}
P1 arrives at 0 (burst 3), P2 at 5 (burst 6), P3 at 6 (burst 2), P4 at 7 (burst 1). Draw the SJF chart and
find the average waiting time and the CPU utilisation up to the last completion.

:::step{why="P1 ends at 3 and nobody else has arrived: the CPU idles until 5."}
P1 0–3, idle 3–5.
:::

:::step{why="At 5 only P2 is present, so it runs to the end of its burst; P3 and P4 arrive while it runs."}
P2 5–11.
:::

:::step{why="At 11 the queue holds P3 (2) and P4 (1); the shorter goes first."}
P4 11–12, P3 12–14.
:::

:::step{why="WT = start − arrival."}
P1 0, P2 0, P3 12 − 6 = 6, P4 11 − 7 = 4. Average $= 10/4 = 2.5$. Utilisation $= 12/14 \approx 85.7\%$.
:::

:::answer
Average waiting 2.5; utilisation $12/14 \approx 85.7\%$. P3 and P4 arrive one unit after P2 starts, and
SJF makes them both wait for all six units of P2.
:::
::::

::::example{#ex-sjf-unknown level="gate" title="An unknown burst from the average" depth="standard"}
Four jobs with bursts 2, 5, 8 and $y$ are all ready at time 0 and are scheduled SJF. The average waiting
time is 4.5. Find $y$.

:::step{why="SJF sorts by burst, so the position of y depends on its size: try each range."}
If $y \le 2$: waits 0, $y$, $y + 2$, $y + 7$; total $3y + 9 = 18$ gives $y = 3$, outside the range.
:::

:::step{why="Next range."}
If $2 < y \le 5$: waits 0, 2, $2 + y$, $7 + y$; total $11 + 2y = 18$ gives $y = 3.5$, inside the range.
:::

:::step{why="Check the remaining ranges so the answer is unique."}
If $5 < y \le 8$: waits 0, 2, 7, $7 + y$; total $16 + y = 18$ gives $y = 2$, outside. If $y > 8$: waits
0, 2, 7, 15; total 24, never 18.
:::

:::answer
$y = 3.5$, and it is the only value. The method (split by where the unknown sits in sorted order, solve,
keep the solution that lands in its own range) is exactly GATE 1998's "where does $x$ go".
:::
::::

:::note{#recap-sjf title="Recap" depth="quick"}
SJF gives the free CPU to the waiting process with the shortest next burst and never preempts. Ties go to
the earlier arrival. Each process runs in one piece, so WT = start − arrival.
:::

## Why shortest-first is optimal, and when it is not

At the till, short-first felt right. Is it really the *best* order, or only a good one? The idea of the proof is short: if somewhere a longer job stands directly in front of a shorter one, swap the two and see what changes.

- The shorter one now waits less, by the length of the long one.
- The longer one waits more, but only by the length of the short one.

Every such swap wins something. So the best order has nothing left to swap: it is sorted.

Now the claim at the heart of SJF, stated carefully, because GATE asks about it in several disguises.

:::theorem{#sjf-optimal name="Shortest-first minimises average waiting time when all jobs are present" depth="standard"}
Let $n$ jobs with bursts $b_1, \dots, b_n$ all be ready at time 0, and let no others arrive. Among all orders, running them in **non-decreasing order of burst** (SJF) gives the **smallest total, and hence average, waiting time**.

Since $\text{TAT} = \text{WT} + \text{BT}$ and the bursts are fixed, it also gives the smallest average turnaround time.
:::

:::proof{#sjf-optimal-proof of="sjf-optimal" depth="standard"}
Run the jobs in some order and call the burst in position $k$ by $c_k$. The job in position $k$ waits for
all jobs before it, so its waiting time is $c_1 + \dots + c_{k-1}$. Adding over all positions, the burst
$c_k$ is counted once for each of the $n - k$ jobs after it:

$$\text{total waiting} = \sum_{k=1}^{n} (n - k)\, c_k.$$

Suppose two **neighbours** are out of order: position $k$ holds a longer burst $L$ and position $k+1$ a
shorter one $S$. Swap them. No other job's wait changes, because the jobs before them are untouched and
every job after them still waits for both. The two terms change from $(n-k)L + (n-k-1)S$ to
$(n-k)S + (n-k-1)L$, a change of $S - L < 0$. So the swap strictly lowers the total.

Any order that is not sorted has such a neighbouring pair, so any unsorted order can be improved and is
not optimal. Each swap fixes one inverted pair, so repeating swaps reaches the sorted order in finitely
many steps. Therefore the sorted order is optimal (if some bursts are equal, every sorted order gives the
same total).
:::

**Why it matters in GATE:** the phrase "SJF minimises average waiting time" appears in MCQs with
conditions attached (1998, 2001, 2015, 2016, 2021). The condition — all jobs present at once — is what
the proof needs, and `trap-optimal-claim` below shows where it breaks.

The animation runs this exact argument on four jobs. Every swap lowers the total by "longer minus
shorter", and the swaps stop exactly when the order is shortest-first.

:::viz{#sjf-exchange-viz spec="os-sjf-exchange" mode="animate" depth="standard"}
:::

The same swap argument proves something about **throughput**, the number of jobs finished per unit time.

:::theorem{#sjf-tat-throughput name="Shortest-first finishes the most jobs by any deadline" depth="standard"}
With all jobs present at time 0 and no idling, for every time $T$ the shortest-first order has finished
at least as many jobs by time $T$ as any other order. In particular it gives the best throughput measured
at any moment, and the earliest average completion time.
:::

:::proof{#sjf-tat-throughput-proof of="sjf-tat-throughput" depth="standard"}
In shortest-first order the $k$-th completion happens at $s_1 + \dots + s_k$, the sum of the $k$
**smallest** bursts. In any other order the $k$-th completion is at the sum of some $k$ bursts, which is
at least the sum of the $k$ smallest. So every completion in shortest-first order is no later than the
completion of the same rank in any other order, and the count of completions by any time $T$ is at least
as large.
:::

A small caution on words. "Maximum throughput" in the long run is the same for every policy that never
idles: all of them finish all $n$ jobs at the same moment, the sum of the bursts. What shortest-first
improves is how **early** the completions come, which is what GATE 2001 calls throughput.

::::example{#ex-sjf-throughput level="easy" title="Counting completions" depth="quick"}
Three jobs of length 2, 4 and 6 are present at time 0. How many have finished by time 6 under
shortest-first, and under longest-first? Compare the average completion time.

:::step{why="Shortest-first completes at 2, 6, 12."}
By time 6: two jobs. Average completion $= (2 + 6 + 12)/3 = 20/3 \approx 6.67$.
:::

:::step{why="Longest-first completes at 6, 10, 12."}
By time 6: one job. Average completion $= (6 + 10 + 12)/3 = 28/3 \approx 9.33$.
:::

:::answer
Two against one, and $6.67$ against $9.33$. Both finish everything at 12; shortest-first gets the
completions out earlier.
:::
::::

### When arrivals break the proof

The proof quietly assumed that **every job is already present**. Suppose the till is free, only the trolley is there, and the person with one bottle comes in ten seconds. SJF starts the trolley, because it is the shortest *present*. A moment later that looks like a mistake.

:::trap{#trap-optimal-claim title="'SJF is optimal' needs a condition" depth="standard"}
The correct statement: SJF is optimal for average waiting time **when all the jobs are available at the same time**.

- With different arrival times, non-preemptive SJF is good, but not always optimal.
- Its preemptive form, SRTF, *is* optimal with arrivals (proved below).
- In an MCQ, "SJF always gives the minimum average waiting time" is false, unless all jobs arrive together.
:::

::::example{#ex-sjf-not-optimal level="medium" title="SJF loses when a tiny job arrives just after" depth="standard"}
P1 arrives at 0 with burst 10; P2 arrives at 1 with burst 1. Compare the average waiting time of SJF, of a
non-preemptive schedule that waits for P2, and of SRTF.

:::step{why="SJF at time 0 sees only P1 and must start it; P2 then waits for all of it."}
P1 0–10, P2 10–11. Waits 0 and 9: average 4.5.
:::

:::step{why="A non-preemptive scheduler that knows P2 is coming can leave the CPU idle for 1 unit."}
Idle 0–1, P2 1–2, P1 2–12. Waits $2 - 0 = 2$ and 0: average 1.
:::

:::step{why="SRTF preempts P1 at 1, because P2's burst 1 is less than P1's remaining 9."}
P1 0–1, P2 1–2, P1 2–11. Waits $11 - 0 - 10 = 1$ and 0: average 0.5.
:::

:::answer
SJF 4.5, idle-first 1, SRTF 0.5. SJF's greedy start is not optimal once arrivals are spread out; the
section on idle time below makes the "wait on purpose" idea precise.
:::
::::

:::note{#recap-optimal title="Recap" depth="quick"}
With all jobs present, total waiting is $\sum (n-k) c_k$, and swapping any longer-before-shorter
neighbours lowers it, so shortest-first is optimal for average waiting and turnaround and gets
completions out earliest. With arrivals over time, non-preemptive SJF can be beaten.
:::

## Shortest remaining time first (SRTF)

:::intuition{#srtf-intuition title="Let the newcomer through if it will be quicker" depth="standard"}
Back at the till. The trolley is being scanned, and after one minute somebody with one item arrives. The cashier says "one moment, please", serves the single item, and goes on with the trolley.

- The trolley customer loses one minute.
- The newcomer saves nine.

That pause is preemption. "Serve whoever needs the least time **from now on**" is SRTF.
:::

:::definition{#srtf term="Shortest remaining time first (SRTF)" depth="standard"}
**Shortest remaining time first** (also SRPT, SRT or **preemptive SJF**) always runs the ready process with the least **remaining** CPU time.

- It decides whenever a process **arrives** (or returns from I/O), and whenever the running one **finishes** (or blocks).
- On an arrival, the newcomer's burst is compared with the **remaining** time of the running process. If it is shorter, the newcomer gets the CPU.
- The preempted process goes back to the ready queue with its remaining time.
:::

**Why it matters in GATE:** SRTF is the most-tested policy in this chapter (2004, 2011, 2014 ×2, 2016,
2017, 2024, 2025). Every one of those is solved by the hand method below; the trap is comparing with the
original burst instead of the remaining time.

Must SRTF check all the time? No. Between two events, only the running process's remaining time changes. It goes down, so that process becomes even more attractive. Checking at arrivals and completions is enough.

That is why GATE 2011 says "scheduling is carried out only at arrival or completion of processes". It is not a different policy. It is SRTF, stated precisely.

:::definition{#srtf-tie-rule term="The strict-less rule" depth="standard"}
An arriving process preempts the running one only if its burst is **strictly less** than the running one's remaining time.

- On a tie the running process **keeps** the CPU. A switch would cost time and gain nothing.
- Among waiting processes with equal remaining time, the earlier arrival goes first.

This is the convention of the standard books and of GATE questions, and we use it throughout.
:::

:::trick{#srtf-procedure title="How to run SRTF by hand" depth="standard"}
1. List the **event times**: every arrival time (and every I/O completion). Completions are added as you
   find them.
2. At each event, write every present process with its **remaining** time. The least runs; on a tie
   the running process stays, otherwise the earlier arrival wins.
3. The chosen process runs until the **next event**: the next arrival, or its own completion, whichever
   comes first. Subtract the time it ran from its remaining time.
4. When all are done, build the table and use $\text{WT} = \text{CT} - \text{AT} - \text{BT}$.

A remaining-time table with one column per event is the safest layout. Writing "P1 4" after every event
stops the commonest error, which is comparing a newcomer with the **original** burst of the running
process instead of what it has **left**. Worked use: `ex-srtf-easy`, `ex-srtf-running` and
`ex-srtf-unknown` below, and every SRTF walkthrough scene in the PYQ section.
:::

The same running example under SRTF. Watch the "left" column, and the red flash when a newcomer is
strictly shorter than what the running process still needs.

:::viz{#srtf-steps-viz spec="os-srtf-steps" mode="animate" depth="standard"}
:::

The same decisions drawn as a flowchart: preempt only when the newcomer is strictly shorter than what
the running process still needs.

:::viz{#srtf-decision-viz spec="os-srtf-decision" mode="animate" depth="standard"}
:::

And the hand method as code, the current line moving while the example runs:

:::viz{#srtf-code-viz spec="os-srtf-code" mode="animate" depth="standard"}
:::

:::table{#srtf-table title="SRTF on the running example" depth="standard"}
| Process | AT | BT | First run | CT | TAT = CT − AT | WT = TAT − BT | RT |
|:--|--:|--:|--:|--:|--:|--:|--:|
| P1 | 0 | 6 | 0 | 11 | 11 | 5 | 0 |
| P2 | 1 | 8 | 16 | 24 | 23 | 15 | 15 |
| P3 | 2 | 3 | 2 | 5 | 3 | 0 | 0 |
| P4 | 4 | 2 | 5 | 7 | 3 | 1 | 1 |
| P5 | 6 | 5 | 11 | 16 | 10 | 5 | 5 |
| Average | | | | | 10 | 5.2 | 4.2 |
:::

The chart is P1 0–2, P3 2–5, P4 5–7, P1 7–11, P5 11–16, P2 16–24. The average waiting time is 5.2, against 5.6 for SJF. Follow the three arrivals that matter:

- **At 2:** P3 needs 3, P1 still needs 4. 3 < 4, so P3 takes over. This one preemption is the whole gain.
- **At 4:** P4 needs 2, P3 still needs 1. No change.
- **At 6:** P5 needs 5, P4 still needs 1. No change.

**Try it: change only the rule.** Four processes, six rules. Keep the processes and switch the rule. Before each step, say who will go next.

:::machine{#fig-shortest spec="os-02-shortest" depth="quick"}
:::

- **SRTF:** P1 is stopped at 2, because P2 needs 4 and P1 still needs 5. Mean waiting time: 3.
- **SJF:** P1 is never stopped, so the short P3 must wait until 7. The mean rises to 4.
- **LRTF:** everybody finishes near the end. It is the opposite of what the mean wants. LJF, LRTF and HRRN are explained later in this lesson.

:::trap{#trap-srtf-waiting title="Under SRTF, waiting is not start minus arrival" depth="standard"}
A preempted process waits more than once. P1 above starts at 0, so "start − arrival" says it waited 0. In fact it waited from 2 to 7, five units.

- Always use $\text{WT} = \text{CT} - \text{AT} - \text{BT}$, or add up every interval in which the process was ready but not running.
- The response time (first run − arrival) is a different number, and under SRTF it can be much smaller.
:::

### Why SRTF is optimal even with arrivals

:::theorem{#srtf-optimal name="SRTF minimises average waiting time" depth="standard"}
On one CPU with no context-switch cost, for **any** arrival times and burst lengths, the SRTF schedule
has the smallest total (and average) waiting time, and the smallest total turnaround time, of **all**
schedules, preemptive or not.
:::

:::proof{#srtf-optimal-proof of="srtf-optimal" depth="deep"}
Since $\text{TAT}_i = \text{WT}_i + \text{BT}_i$ and the bursts are fixed, minimising total waiting is the
same as minimising the total of completion times $\sum C_i$. Cut time into small slices (all the data are
whole numbers or simple fractions, so a small enough slice exists). A schedule says which ready job runs
in each slice; idling while some job is ready can only delay completions, so assume it never idles then.

Take any schedule $\sigma$ that is not SRTF. Find the **first** slice $t$ where $\sigma$ runs some job $B$
although another ready job $A$ has strictly less remaining work, $r_A < r_B$. From $t$ on, $\sigma$ spends
$r_A + r_B$ slices on $A$ and $B$ together, at some set of slices. Rewrite $\sigma$ inside exactly those
slices: give the **first** $r_A$ of them to $A$ and the rest to $B$. Every other job runs exactly when it
did, so its completion is unchanged. Of $A$ and $B$, one finishes at the last of those slices both before
and after the change, so that completion time stays the same. The other one, $A$, now finishes at the
$r_A$-th of the slices, which is no later than either of the two completion times before (each of them
needed at least $r_A$ of the slices). So $C_A + C_B$ does not grow, and the total does not grow.

The new schedule agrees with SRTF at slice $t$. Repeat at the next disagreement. Each repair pushes the
first disagreement later, so after finitely many repairs we reach the SRTF schedule, which is therefore at
least as good as $\sigma$. As $\sigma$ was arbitrary, SRTF is optimal.
:::

**Why it matters in GATE:** this is why "SRTF minimises average waiting time for any arrivals" is a true
statement in MCQs (2015, 2016) while "SJF is always optimal" is false — and the common mistake is dropping
the "strictly less" or the known-bursts condition.

Before you use the theorem, keep three things in mind:

- It **ignores the cost of switching**. With expensive switches, the extra preemptions can make SRTF lose.
- It needs **exact burst lengths**, which a real OS does not have. The section on prediction deals with that.
- For GATE 2016 ("all processes submitted at the same time"): without later arrivals SRTF never preempts, so it is the same as SJF. The answer is the policy listed there, SRTF.

### Worked examples: SRTF

::::example{#ex-srtf-easy level="easy" title="One preemption" depth="quick"}
P1 arrives at 0 with burst 5; P2 arrives at 2 with burst 2. Find the waiting times under SRTF.

:::step{why="At 2, compare P2's burst with P1's remaining time, not its original burst."}
P1 has $5 - 2 = 3$ left; P2 needs $2 < 3$: preempt. P2 runs 2–4.
:::

:::step{why="Only P1 is left."}
P1 runs 4–7.
:::

:::step{why="WT = CT − AT − BT."}
P1: $7 - 0 - 5 = 2$. P2: $4 - 2 - 2 = 0$. Average 1.
:::

:::answer
Waits 2 and 0, average 1. Under SJF P2 would have waited $5 - 2 = 3$ and the average would be 1.5.
:::
::::

::::example{#ex-srtf-tie level="medium" title="Equal remaining time: no preemption" depth="standard"}
P1 arrives at 0 with burst 6; P2 arrives at 2 with burst 4. Find the schedule under SRTF and count the
context switches after the first dispatch. What would change if ties preempted?

:::step{why="At 2, P1 has 6 − 2 = 4 left and P2 needs 4: equal, and only a strictly shorter newcomer preempts."}
P1 keeps the CPU: P1 0–6, then P2 6–10.
:::

:::step{why="WT = CT − AT − BT."}
P1 0, P2 $10 - 2 - 4 = 4$; average 2. One switch (P1 to P2).
:::

:::step{why="If a tie did preempt: P2 2–6, then P1 6–10."}
Waits: P1 $10 - 0 - 6 = 4$, P2 0; average 2 again, but now there are two switches (P1 to P2 at 2, back
at 6).
:::

:::answer
P1 0–6, P2 6–10, average waiting 2, one context switch. Preempting on a tie gives the same average and a
wasted extra switch, which is why the rule is "strictly less".
:::
::::

::::example{#ex-srtf-running level="gate" title="The full method on five processes" depth="standard"}
Use the running example (P1 0/6, P2 1/8, P3 2/3, P4 4/2, P5 6/5; arrival/burst). Find the average
waiting, turnaround and response times under SRTF, and compare with non-preemptive SJF.

:::step{why="Events at 0, 1, 2, 4, 6 and at each completion. At 1, P2 (8) is not less than P1's 5."}
P1 runs 0–2. At 2, P3 (3) is less than P1's 4: preempt. P3 runs 2–5 (at 4, P4's 2 is not less than P3's 1).
:::

:::step{why="At 5, remaining: P1 4, P2 8, P4 2. Least: P4. At 6, P5's 5 is not less than P4's 1."}
P4 runs 5–7. At 7, remaining: P1 4, P2 8, P5 5. P1 runs 7–11, P5 11–16, P2 16–24.
:::

:::step{why="CT = 11, 24, 5, 7, 16. TAT = CT − AT; WT = TAT − BT; RT = first run − AT."}
TAT: 11, 23, 3, 3, 10 (average 10). WT: 5, 15, 0, 1, 5 (average 5.2). RT: 0, 15, 0, 1, 5 (average 4.2).
:::

:::answer
SRTF: average WT 5.2, TAT 10, RT 4.2. SJF: average WT 5.6, TAT 10.4. The pattern of GATE 2014, 2016,
2017, 2024 and 2025 is exactly this, sometimes asking for turnaround and sometimes for waiting.
:::
::::

::::example{#ex-srtf-unknown level="gate" title="Find the burst that gives a stated average" depth="standard"}
Under SRTF, P1 arrives at 0 (burst 5), P2 at 1 (burst 2), P3 at 2 (burst 4) and P4 at 3 (burst $x$). The
average waiting time is 2.75. Find $x$ (a positive whole number).

:::step{why="The first part of the chart does not depend on x."}
P1 0–1; at 1, P2 (2) is less than P1's 4: P2 runs 1–3 (at 2, P3's 4 is not less than P2's 1). So P2
waits 0.
:::

:::step{why="At 3, the ready processes are P1 (4 left), P3 (4) and P4 (x). Try the case x < 4: P4 runs first."}
P4 3 to $3 + x$, then P1 (4) to $7 + x$, then P3 to $11 + x$. Waits: P1 $= 7 + x - 5 = 2 + x$, P2 0,
P3 $= 11 + x - 2 - 4 = 5 + x$, P4 0. Total $7 + 2x$.
:::

:::step{why="Total waiting must be 4 × 2.75 = 11."}
$7 + 2x = 11$ gives $x = 2$, which satisfies $x < 4$.
:::

:::step{why="Check x ≥ 4: then P1 (4, the earlier arrival, and not beaten strictly) runs 3–7, P3 7–11, P4 last."}
Waits 2, 0, 5, 8: total 15, average 3.75 for every $x \ge 4$, never 2.75.
:::

:::answer
$x = 2$. Note the plateau: for every $x \ge 4$ the average is 3.75, so a question that stated 3.75 would
have no unique answer. GATE 2019 is built the same way.
:::
::::

:::note{#recap-srtf title="Recap" depth="quick"}
SRTF re-decides at every arrival and completion and runs the least remaining time; a newcomer preempts
only if strictly shorter. Use WT = CT − AT − BT. SRTF is optimal for average waiting and turnaround with
any arrivals, if switching is free and bursts are known.
:::

## Counting context switches

SRTF bought its better average with interruptions, and each one costs a switch. So GATE sometimes asks for the number of switches instead of times, with its own rule about which ones to count.

:::definition{#cs-count term="Counting context switches in a Gantt chart" depth="standard"}
A **context switch** happens each time the CPU stops running one process and starts a **different** one. In a Gantt chart, count the boundaries where the name changes.

- The usual exam rule: do not count loading the first process at time zero, nor the end after the last one.
- An idle gap between two **different** processes still costs one switch.
- A process that is preempted and later resumed costs a switch each time it comes back.
:::

::::example{#ex-srtf-cs level="gate" title="How many switches, how many preemptions" depth="standard"}
Under SRTF: P1 arrives at 0 (burst 8), P2 at 1 (6), P3 at 3 (2), P4 at 4 (5), P5 at 6 (1). Count the
context switches, not counting time 0 and the end, and the number of times P2 is preempted.

:::step{why="At 1, P2 (6) is less than P1's 7: preempt."}
P1 0–1, P2 1–3.
:::

:::step{why="At 3, P3 (2) is less than P2's 4: preempt. At 4, P4 (5) is not less than P3's 1."}
P3 3–5. At 5 remaining: P1 7, P2 4, P4 5. P2 runs 5–6.
:::

:::step{why="At 6, P5 (1) is less than P2's 3: preempt again."}
P5 6–7, then P2 7–10, P4 10–15, P1 15–22.
:::

:::step{why="Bars: P1, P2, P3, P2, P5, P2, P4, P1. Count the changes between neighbours."}
Seven changes, so 7 context switches. P2 was preempted twice (at 3 and at 6).
:::

:::answer
7 context switches; P2 is preempted twice. A quick check: with $n$ processes and $p$ preemptions, and no
idle gaps, there are $n + p$ bars and $n + p - 1$ switches: $5 + 3 - 1 = 7$.
:::
::::

:::trap{#trap-cs-count title="Arrivals that do not preempt cost nothing" depth="quick"}
In GATE 2006 three CPU-bound jobs (10, 20, 30 units) arrive at 0, 2 and 6. Each newcomer is longer than
what P1 has left, so nobody preempts, and the only switches are at the completions. Students who count
one switch per arrival get 4 instead of 2. Count changes of the **name on the bar**, nothing else.
:::

## SJF, SRTF and FCFS side by side

Now see the rules next to each other. The animation runs four policies on the same five jobs. HRRN, the fourth, is explained later in this lesson.

:::viz{#compare-viz spec="os-sjf-compare" mode="animate" depth="standard"}
:::

:::table{#compare-table title="Shortest-first policies at a glance" depth="standard"}
| Property | FCFS | SJF | SRTF | HRRN |
|:--|:--|:--|:--|:--|
| Preemptive? | No | No | Yes | No |
| Needs burst lengths? | No | Yes (predicted) | Yes (predicted) | Yes (predicted) |
| Average waiting (all present at 0) | Depends on order | Optimal | Optimal (same as SJF) | Close to optimal |
| Average waiting (arrivals spread) | Often large | Good, not optimal | Optimal | Between SJF and FCFS |
| Starvation possible? | No | Yes | Yes | No |
| Overhead | Lowest | Sorting the queue | Sorting + extra switches | Ratios at each decision |
| Running example, average WT | 8.6 | 5.6 | 5.2 | 6.4 |
:::

Now with your own processes. Every rule gets the same work, so only the order can differ.

:::machine{#fig-compare spec="os-02-compare" depth="quick"}
:::

- Look at the last step: the best value of each column is marked, and the marks do not stand in one row.
- Choose **All the same**. FCFS, SJF and SRTF now give one and the same chart: with equal bursts there is nothing to gain.

:::table{#preempt-table title="Which policies preempt?" depth="standard"}
| Policy | Preemptive? | Why |
|:--|:--|:--|
| FCFS (FIFO) | Never | A process runs until it blocks or ends; adding a time limit makes it round robin, a different policy |
| SJF (non-preemptive) | No | Decides only when the CPU is free |
| SRTF (preemptive SJF) | Always | A shorter arrival takes the CPU |
| LJF | No | Longest burst first, decided only when the CPU is free |
| LRTF | Always | Re-decides as remaining times change |
| HRRN | No | Ratios are recomputed only when the running job finishes |
| Round robin | Always | The timer ends every quantum |
| Priority | Either | Both versions exist; questions say which |
| Multilevel queue (with or without feedback) | Yes, normally | A higher queue preempts a lower one |
:::

GATE 2002 and GATE 2026 both reduce to this table. "Which cannot be preemptive" is FCFS: there is no
event on which FCFS would ever take the CPU away, and a version that did would no longer be FCFS.

## Predicting the next CPU burst

There is a catch in everything so far. At the till you can *see* the trolley. The OS cannot see a burst before it has run.

- A batch system can ask the user for a time limit with each job.
- A general-purpose OS cannot ask. It can only **predict**, from how long this process's earlier bursts were.

:::intuition{#burst-prediction title="Guessing from history" depth="standard"}
How would you guess? A friend was 10 minutes late to each of the last five meetings, so you expect about 10 today.

- Yesterday it was 30. You raise your guess, but not all the way to 30: one day is not a habit.
- If your friend has been on time for a month, you hardly remember the bad old days.

A good guess gives real weight to the latest observation and lets old ones fade. That is **exponential averaging**.
:::

:::definition{#exp-avg term="Exponential averaging of burst lengths" depth="standard"}
Let $t_n$ be the measured length of the $n$-th CPU burst of a process, and $\tau_n$ the value that had
been predicted for it. The prediction for the next burst is

$$\tau_{n+1} = \alpha\, t_n + (1 - \alpha)\, \tau_n, \qquad 0 \le \alpha \le 1.$$

$\tau_0$, the first guess, is a constant (a system default or an average over all processes). The weight
$\alpha$ says how much the most recent burst counts. With $\alpha = 0$ the prediction never changes
($\tau_{n+1} = \tau_n = \tau_0$); with $\alpha = 1$ only the last burst counts ($\tau_{n+1} = t_n$); the
usual choice is $\alpha = 1/2$.

**Why it matters in GATE:** questions give you $\tau_0$, a few measured bursts and sometimes a stated
prediction, and ask for $\alpha$ or the next $\tau$. Lay the numbers out in a table as in the animation —
that is the whole trick.
:::

:::derivation{#exp-avg-unrolled of="exp-avg" depth="standard"}
Substitute the formula into itself:

$$\tau_{n+1} = \alpha t_n + (1-\alpha)\big(\alpha t_{n-1} + (1-\alpha)\tau_{n-1}\big) = \alpha t_n + \alpha(1-\alpha) t_{n-1} + (1-\alpha)^2 \tau_{n-1}.$$

Keep going down to $\tau_0$:

$$\tau_{n+1} = \alpha t_n + \alpha(1-\alpha) t_{n-1} + \alpha(1-\alpha)^2 t_{n-2} + \dots + \alpha(1-\alpha)^n t_0 + (1-\alpha)^{n+1}\tau_0.$$

The weights are $\alpha, \alpha(1-\alpha), \alpha(1-\alpha)^2, \dots$, each a fixed fraction $(1-\alpha)$ of
the one before, so old bursts fade geometrically ("exponentially"). The weights, together with the
$(1-\alpha)^{n+1}$ left on $\tau_0$, add up to exactly 1 (a geometric series), so the prediction is a true
weighted average: it always lies between the smallest and largest values it averages.
:::

:::viz{#exp-avg-viz spec="os-exp-avg" mode="animate" depth="standard"}
:::

The points are what really happened, the line is what was expected. Change the weight and watch how fast the line follows.

:::machine{#fig-guess spec="os-02-guess" depth="quick"}
:::

Take the bursts **3 3 3 12 12 12 12**: a habit that suddenly changes.

- **α = 0.2:** the guess creeps up. After four long bursts it is still only about 9.4.
- **α = 0.9:** one long burst is enough, and the guess jumps to 11.1. But a single odd burst would fool it just as quickly.

::::example{#ex-exp-avg level="easy" title="Six predictions with α = 1/2" depth="quick"}
A process's first guess is $\tau_0 = 8$ and $\alpha = 0.5$. Its bursts turn out to be 4, 6, 10, 10, 3 and 5.
Find each prediction.

:::step{why="Each new prediction is halfway between the last burst and the last prediction."}
$\tau_1 = 0.5 \cdot 4 + 0.5 \cdot 8 = 6$; $\tau_2 = 0.5 \cdot 6 + 0.5 \cdot 6 = 6$;
$\tau_3 = 0.5 \cdot 10 + 0.5 \cdot 6 = 8$.
:::

:::step{why="Continue the same way."}
$\tau_4 = 0.5 \cdot 10 + 0.5 \cdot 8 = 9$; $\tau_5 = 0.5 \cdot 3 + 0.5 \cdot 9 = 6$;
$\tau_6 = 0.5 \cdot 5 + 0.5 \cdot 6 = 5.5$.
:::

:::answer
6, 6, 8, 9, 6, 5.5. The sudden short burst of 3 pulled the prediction from 9 down to 6, not to 3: one
unusual burst moves the guess only halfway.
:::
::::

::::example{#ex-exp-alpha level="medium" title="What α does" depth="standard"}
For $\alpha = 0.8$, find the weights of the last three bursts in $\tau_{n+1}$. What do $\alpha = 0$ and
$\alpha = 1$ mean?

:::step{why="The weight of t(n−k) is α(1 − α)^k."}
$t_n$: 0.8; $t_{n-1}$: $0.8 \times 0.2 = 0.16$; $t_{n-2}$: $0.8 \times 0.04 = 0.032$.
:::

:::step{why="Read the extremes off the formula."}
$\alpha = 0$: $\tau_{n+1} = \tau_n$, history is ignored and the first guess is used for ever.
$\alpha = 1$: $\tau_{n+1} = t_n$, only the last burst matters.
:::

:::answer
0.8, 0.16, 0.032: with a large $\alpha$ the prediction reacts fast but forgets fast. A small $\alpha$
gives a steady prediction that is slow to follow real changes in behaviour.
:::
::::

::::example{#ex-exp-solve level="gate" title="Recover α from two predictions" depth="standard"}
A scheduler uses exponential averaging with $\tau_0 = 10$. The first burst was $t_0 = 6$ and the next
prediction was $\tau_1 = 8$. Find $\alpha$, and the prediction $\tau_2$ if the second burst was $t_1 = 12$.

:::step{why="Write the formula for τ1 and solve."}
$8 = 6\alpha + 10(1 - \alpha) = 10 - 4\alpha$, so $\alpha = 0.5$.
:::

:::step{why="Apply it once more."}
$\tau_2 = 0.5 \cdot 12 + 0.5 \cdot 8 = 10$.
:::

:::answer
$\alpha = 0.5$ and $\tau_2 = 10$.
:::
::::

:::trap{#trap-exp-index title="Which burst goes with which prediction" depth="quick"}
$\tau_{n+1}$ uses the **actual** burst $t_n$ and the **prediction** $\tau_n$ made for that same burst.
A common slip is to mix indices, using $t_{n+1}$ (not yet known) or $\tau_{n-1}$. Lay the numbers out in a
table with rows $n$, $t_n$, $\tau_n$, as in the animation, and fill it left to right.
:::

:::note{#recap-exp title="Recap" depth="quick"}
Real SJF and SRTF schedule by a **predicted** burst: $\tau_{n+1} = \alpha t_n + (1-\alpha)\tau_n$. Unrolled,
the weight of a burst $k$ steps back is $\alpha(1-\alpha)^k$. With prediction, SJF becomes priority
scheduling with priority = predicted burst.
:::

## Starvation of long jobs

The second price of the idea falls on the long jobs. A professor answers only quick questions at the door. One student has a long one. As long as quick questions keep coming, that student stands at the wall, perhaps all day.

:::definition{#starvation term="Starvation (indefinite blocking)" depth="standard"}
A process **starves** if it is ready to run but can be kept waiting without any limit, because the policy always prefers someone else.

- **SJF and SRTF** can starve long jobs: while shorter ones keep arriving, a long job is never the shortest.
- **Priority policies** can starve low-priority processes in the same way.
- **FCFS and round robin** starve nobody.
:::

:::viz{#starvation-viz spec="os-starvation" mode="animate" depth="standard"}
:::

In the animation the stream of short jobs is finite, so L does finish, after waiting 12 units for 10
units of work. If the stream never stopped, L would never finish. Real systems are rarely that unlucky,
but a busy server with steady short requests can delay a long batch job for a very long time.

:::trap{#trap-starvation-statements title="'May cause starvation' statements" depth="standard"}
GATE likes lists of statements. Read "may" literally: one bad case is enough.

- "SRTF may cause starvation": **true**, a long job behind a stream of short ones.
- "Preemptive scheduling may cause starvation": **true**, preemptive SRTF and preemptive priority both can.
- "Round robin is better than FCFS for response time": **true** in GATE's sense, every ready process gets the CPU within one round.

Starvation comes from the policy's **preferences**, not from preemption. Non-preemptive SJF starves long jobs too, and preemptive round robin starves nobody.
:::

## The opposite policies: LJF and LRTF

Now turn the rule upside down: a till that always calls the *biggest* trolley. Nobody would run a shop like this, because it makes people wait more. GATE uses it as a test: do you follow the stated rule, or only your habit?

:::definition{#ljf term="Longest job first (LJF)" depth="standard"}
**Longest job first** gives the free CPU to the waiting process with the **longest** burst and lets it
finish. It is non-preemptive. With all jobs present it gives the **largest** average waiting time of all
orders (the swap argument in reverse).
:::

:::definition{#lrtf term="Longest remaining time first (LRTF)" depth="standard"}
**Longest remaining time first** always runs the ready process with the **most** remaining time.

- It is preemptive, and it must decide again **while a process runs**, not only at arrivals. The running one's remaining time falls, and soon somebody else has more.
- Questions state a **tie rule**, for example "ties go to the lowest process id". That rule decides even against the running process.
- In practice you decide again after every unit of time.
:::

:::viz{#lrtf-viz spec="os-lrtf-trace" mode="animate" depth="standard"}
:::

::::example{#ex-lrtf level="gate" title="LRTF with a lowest-id tie rule" depth="standard"}
P0, P1 and P2 arrive at 0 with bursts 2, 5 and 6. LRTF breaks ties in favour of the lowest id. Find the
average turnaround time.

:::step{why="P2 has the most (6). After one unit it has 5, equal to P1; the tie goes to P1."}
P2 0–1 (left 5,5 for P1, P2). P1 1–2 (P1 4, P2 5), P2 2–3 (4, 4), P1 3–4 (3, 4), P2 4–5 (3, 3),
P1 5–6 (2, 3), P2 6–7 (2, 2).
:::

:::step{why="Now all three have 2 left: the order by id is P0, P1, P2, and they take turns one unit each."}
P0 7–8, P1 8–9, P2 9–10, P0 10–11 (P0 done), P1 11–12 (done), P2 12–13 (done).
:::

:::step{why="All arrived at 0, so TAT = CT."}
$(11 + 12 + 13)/3 = 12$.
:::

:::answer
Average turnaround 12. Two quick checks: the last completion is the total work, $2 + 5 + 6 = 13$; and LRTF
evens out the remaining times, so the jobs finish one unit apart at the very end (11, 12, 13). This
"finish together at the end" shape gives the answer to GATE 2006 in seconds.
:::
::::

::::example{#ex-ljf level="medium" title="LJF against SJF with arrivals" depth="standard"}
A arrives at 0 (burst 3), B at 1 (6), C at 2 (2), D at 3 (4). Find the average waiting time under LJF and
under SJF.

:::step{why="At 0 only A is present; at 3 the queue holds B 6, C 2, D 4."}
LJF: A 0–3, B 3–9, D 9–13, C 13–15. Waits 0, 2, 11, 6: average $19/4 = 4.75$.
:::

:::step{why="SJF picks the shortest at each free moment."}
SJF: A 0–3, C 3–5, D 5–9, B 9–15. Waits 0, 8, 1, 2: average $11/4 = 2.75$.
:::

:::answer
LJF 4.75, SJF 2.75. LJF is a teaching device and a GATE trick, not a policy anyone would choose for
waiting time.
:::
::::

:::trap{#trap-lrtf-ties title="LRTF needs per-unit decisions" depth="quick"}
If you decide only at arrivals and completions, as in SRTF, you run the longest job to its end and get a wrong answer. Even when everyone arrives at 0, the CPU changes hands many times. So, after each unit of time:

1. write down the remaining times;
2. apply the stated tie rule;
3. choose again.
:::

## Highest response ratio next (HRRN)

Can we keep the good average of SJF without starving long jobs? Go back to the professor's door. After enough time at the wall, even the student with the long question should be called in. So let **waiting itself count**: the longer you have waited, compared with what you need, the higher you rise.

:::definition{#hrrn term="Highest response ratio next (HRRN)" depth="standard"}
When the CPU becomes free, compute for every waiting process its **response ratio**

$$R = \frac{W + S}{S} = 1 + \frac{W}{S},$$

where $W$ is the time it has waited so far and $S$ its (predicted) burst. Run the process with the
**highest** ratio to the end of its burst. HRRN is **non-preemptive**; ties go to the earlier arrival.
:::

What does the ratio say? It is the job's turnaround time divided by its service time, if it started now: *how many times its own length* it will have spent here.

- A new job has $R = 1$.
- Short jobs climb quickly: with $S = 1$, one unit of waiting adds 1. So HRRN still favours them.
- But every waiting job climbs without limit, so its turn comes.

**Why it matters in GATE:** HRRN questions ask you to compute ratios at each completion and notice the
moment a long job overtakes a shorter one (`ex-hrrn-run` and the animation below do exactly that). The
common mistake is comparing bursts again instead of ratios.

:::theorem{#hrrn-no-starve name="HRRN cannot starve a job" depth="standard"}
Suppose bursts lie between $s_{\min} > 0$ and $S_{\max}$, and the CPU is not overloaded: in any interval of
length $x$, the work that arrives is at most $x + S_{\max}$. Then under HRRN every job waits only a
bounded time. (Under SRTF the same conditions do **not** prevent starvation, as the animation of the
previous section shows.)
:::

:::proof{#hrrn-no-starve-proof of="hrrn-no-starve" depth="deep"}
Let job $J$ (burst $S$) arrive at time $a$ and still be waiting at time $t$, so it has waited
$W = t - a$. While $J$ waits the CPU never idles, so it does $W$ units of work in $[a, t]$.

Which jobs can run during that time? Let $K$ (burst $s$) be chosen at some decision time $t' \le t$ while
$J$ has waited $W' = t' - a$. HRRN chose $K$, so $1 + w_K/s \ge 1 + W'/S$, that is
$w_K \ge W' s/S \ge c\,W'$ with $c = s_{\min}/S > 0$. So $K$ arrived no later than
$t' - cW' = a + (1-c)W' \le a + (1-c)W$: every job that runs before $J$ is either one of the jobs already
present when $J$ arrived (finitely many; call their total work $E$) or a job that arrived in the interval
$[a,\, a + (1-c)W]$, whose total work is at most $(1-c)W + S_{\max}$.

The work done in $[a, t]$ is at most the sum of these, so $W \le E + (1-c)W + S_{\max}$, which gives
$W \le (E + S_{\max})/c$. This bound does not grow with time, so $J$ cannot wait for ever. The key step was
$w_K \ge cW'$: to overtake $J$, a job must itself have waited a fixed fraction of $J$'s waiting time, so
fresh arrivals cannot keep overtaking $J$ the way they do under SRTF.
:::

The animation shows HRRN on the running example. The interesting moment is $t = 11$: the long job P2
(burst 8) has waited 10 units and its ratio $(10+8)/8 = 2.25$ beats P5's $(5+5)/5 = 2$, although P5 is
shorter. Under SJF, P2 ran last.

:::viz{#hrrn-viz spec="os-hrrn-ratios" mode="animate" depth="standard"}
:::

::::example{#ex-hrrn-ratio level="easy" title="Comparing two ratios" depth="quick"}
When the CPU frees, job X has waited 9 units with burst 3, and job Y has waited 4 units with burst 1.
Which runs under HRRN? Which would SJF pick?

:::step{why="R = (W + S)/S."}
X: $(9 + 3)/3 = 4$. Y: $(4 + 1)/1 = 5$.
:::

:::answer
Y (ratio 5). SJF would also pick Y (burst 1). Had Y waited only 2 units, its ratio would be 3 and X would
run first, although X is three times as long: that is waiting time at work.
:::
::::

::::example{#ex-hrrn-run level="gate" title="HRRN on the running example" depth="standard"}
Schedule the running example (P1 0/6, P2 1/8, P3 2/3, P4 4/2, P5 6/5) with HRRN and find the average
waiting time.

:::step{why="At 0 only P1 is present; HRRN is non-preemptive."}
P1 0–6.
:::

:::step{why="At 6: P2 waited 5, P3 4, P4 2, P5 0. Ratios 13/8, 7/3, 2, 1."}
P3 (about 2.33) runs 6–9.
:::

:::step{why="At 9: P2 (8 + 8)/8 = 2, P4 (5 + 2)/2 = 3.5, P5 (3 + 5)/5 = 1.6."}
P4 runs 9–11.
:::

:::step{why="At 11: P2 (10 + 8)/8 = 2.25, P5 (5 + 5)/5 = 2."}
P2 runs 11–19, then P5 19–24.
:::

:::answer
Waits: P1 0, P2 10, P3 4, P4 5, P5 13; average $32/5 = 6.4$. That is between SJF (5.6) and FCFS (8.6):
HRRN pays a little average waiting to stop the long job from being pushed back for ever.
:::
::::

:::note{#recap-hrrn title="Recap" depth="quick"}
HRRN runs the highest $(W + S)/S$ without preemption. Short jobs rise fast, but waiting raises every job,
so nothing starves. It needs burst estimates, like SJF.
:::

## Idle time and inserted idle time

Here is a strange question: can it be right to let the CPU do nothing although somebody is ready? The till is free, and the trolley is ready. But you *see* a customer with one item walking in, ten seconds away. If you may not interrupt the trolley later, those ten seconds of doing nothing can be a good deal.

This works only for a **non-preemptive** schedule with **known** arrivals.

:::definition{#idle-time term="Idle time and inserted idle time" depth="standard"}
The CPU is **idle** in any interval where it runs no process.

- **Natural** idle time: the ready queue is empty.
- **Inserted** idle time: some process *is* ready, but starting it now would block a shorter one that is about to arrive.

A schedule with no inserted idle time is called **work-conserving**. SJF, SRTF, HRRN and FCFS are all work-conserving.
:::

:::theorem{#inserted-idle name="An optimal non-preemptive schedule may insert idle time" depth="standard"}
For non-preemptive scheduling with known arrival times, the schedule with the least average turnaround
(or waiting) time is not always work-conserving. With preemption allowed, inserted idle time never helps.
:::

:::proof{#inserted-idle-proof of="inserted-idle" depth="standard"}
The example below is a case where the best non-preemptive schedule idles, which proves the first part.
For the second part: in a preemptive schedule, take any idle slice while some job $J$ is ready, and give it
to $J$ instead, removing one later slice of $J$. Every job's completion stays the same except $J$'s, which
can only move earlier. So with preemption an idle slice while work is ready can always be removed without
harm.
:::

:::viz{#inserted-idle-viz spec="os-inserted-idle" mode="animate" depth="standard"}
:::

::::example{#ex-inserted-idle level="gate" title="Find the best non-preemptive order" depth="standard"}
J1 arrives at 0 (burst 6), J2 at 0.5 (burst 4) and J3 at 1 (burst 1). No preemption. Which order and start
times give the least average turnaround time, and how much idle time does it use?

:::step{why="Start J1 at once (what SJF does): J1 0–6, then the shorter J3 6–7, then J2 7–11."}
Turnarounds 6, $11 - 0.5 = 10.5$, $7 - 1 = 6$: total 22.5, average 7.5.
:::

:::step{why="Wait for J3, then shortest first: idle 0–1, J3 1–2, J2 2–6, J1 6–12."}
Turnarounds 12, $6 - 0.5 = 5.5$, 1: total 18.5, average about 6.17.
:::

:::step{why="Check the other orders (each job started as early as possible)."}
J2 first (idle 0–0.5): J2 0.5–4.5, J3 4.5–5.5, J1 5.5–11.5: total $4 + 4.5 + 11.5 = 20$. Every other order
is worse still; the check script tries all six.
:::

:::answer
Order J3, J2, J1 with 1 unit of inserted idle time: average turnaround $18.5/3 \approx 6.17$, against 7.5
for starting at once. With preemption allowed, SRTF would reach $17/3 \approx 5.67$ with no idling at all. GATE 1995 is
this question with different numbers.
:::
::::

:::trap{#trap-idle title="Idle time counts in utilisation but never in waiting" depth="quick"}
Inserted idle time makes the schedule **longer** (the last job ends later) and lowers utilisation, yet
lowers the average turnaround. These goals conflict; say which one a question asks about. And when a
process arrives after an idle gap, its waiting time starts at its own arrival, not at the start of the gap.
:::

## SRTF when processes do I/O

One last step to real programs. A process doing I/O is like a customer who runs back to the shelf for something. The till is free for the next one, and when the first returns, they compete again.

- SRTF treats **each CPU burst as a separate job**.
- A process that returns from I/O counts as a new arrival: it preempts if its new burst is strictly shorter.
- The CPU is idle only when every process is doing I/O or has finished.

:::definition{#srtf-io term="SRTF with I/O bursts" depth="standard"}
Under SRTF (or SJF) with I/O, the "remaining time" of a ready process is what is left of its **current CPU burst**.

- When a process blocks for I/O, the scheduler runs the least remaining time among the others.
- When its I/O is done, it joins the ready queue with its next burst. That moment is a decision point, like an arrival.
- Unless stated otherwise, different processes do I/O in parallel.
- Idle percentage $= \text{idle time}/\text{total time}$. The total runs until the last process finishes, including a final I/O burst.
:::

:::viz{#srtf-io-viz spec="os-srtf-io" mode="animate" depth="standard"}
:::

::::example{#ex-srtf-io level="medium" title="A preemption by a process returning from I/O" depth="standard"}
A (arrives 0): CPU 2, I/O 3, CPU 2. B (arrives 0): CPU 7. C (arrives 1): CPU 1, I/O 4, CPU 1. SRTF, I/O in
parallel. Draw the CPU chart and give each completion time.

:::step{why="At 0, A (2) beats B (7). At 1, C (1) is not strictly less than A's remaining 1."}
A 0–2, then A goes to I/O until 5.
:::

:::step{why="At 2, ready: B 7, C 1."}
C 2–3, then C's I/O until 7. B starts at 3.
:::

:::step{why="At 5, A returns with a 2-unit burst; B has 7 − 2 = 5 left; 2 < 5."}
Preempt: A 5–7, A done at 7.
:::

:::step{why="At 7, C returns with 1; B has 5 left."}
C 7–8, done at 8. B 8–13, done at 13.
:::

:::answer
CPU chart A 0–2, C 2–3, B 3–5, A 5–7, C 7–8, B 8–13. Completions A 7, C 8, B 13. No idle time: whenever
someone was in I/O, someone else was computing.
:::
::::

::::example{#ex-srtf-io-idle level="gate" title="CPU idle percentage with I/O at both ends" depth="standard"}
Two processes start at time 0.

- X does I/O for 2, computes for 4, then does I/O for 2.
- Y does I/O for 1, computes for 6, then does I/O for 1.

The scheduler runs the process with the shortest remaining compute time, and switches only when the running process blocks or finishes its compute burst. I/O overlaps fully. For what percentage of the time is the CPU idle?

:::step{why="Nobody can compute before its first I/O ends: Y is ready at 1, X at 2."}
CPU idle 0–1. Y starts at 1 (the only ready process).
:::

:::step{why="The scheduler switches only on blocking or finishing, so X (ready at 2 with 4 < Y's 5) waits."}
Y 1–7, then Y's final I/O 7–8. X runs 7–11, then X's final I/O 11–13.
:::

:::step{why="The CPU has nothing to do from 11 until everything ends at 13."}
Idle 0–1 and 11–13: 3 units out of 13.
:::

:::answer
$3/13 \approx 23.1\%$ idle. This is GATE 2006's pattern: idle time at the start (everyone doing I/O) and at
the end (the last process's final I/O). Under true SRTF, X would preempt Y at 2 (4 < 5): then X computes
2–6, Y 6–11, and everything ends at 12 with only 2 idle units, about 16.7 %. Read the switching rule in
the question carefully: it changes the answer.
:::
::::

## GATE questions on this lesson

:::table{#radar title="GATE radar: SJF, SRTF and their relatives" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 22 (1995, 1998, 2001, 2002, 2004, 2006 ×3, 2007, 2010, 2011, 2014 ×2, 2015, 2016 ×2, 2017, 2019, 2021, 2024, 2025, 2026) |
| Marks | 9 one-mark (MCQ and NAT), 12 two-mark (MCQ and NAT), 1 descriptive |
| Pattern 1 | SRTF Gantt chart, then average waiting or turnaround time: 2004, 2011, 2014 ×2, 2016, 2017, 2024, 2025 |
| Pattern 2 | Waiting time of one process, or an unknown burst from a given average: 2007, 2019 |
| Pattern 3 | Optimality: which policy minimises average waiting or maximises throughput; order of jobs with an unknown length: 1998, 2001, 2015, 2016, 2021 |
| Pattern 4 | Counting context switches; LRTF with a tie rule; SRTF with I/O and CPU idle time: 2006 ×3 |
| Pattern 5 | Concepts: which policies are (non-)preemptive, which can starve: 2002, 2010, 2026 |
| Pattern 6 | Optimal non-preemptive schedule that idles on purpose: 1995 |
| What examiners test | Re-deciding at every arrival and completion; the strict "less than" for preemption; WT = CT − AT − BT (not start − arrival) under SRTF; that SJF is optimal only when all jobs are present; reading tie rules exactly |
:::

The questions are grouped by pattern. Solve each with the method from the block named in its tags before
opening the solution.

**Concepts: preemption, starvation, optimality**

Each question below says what it tests and which section or scene to revise first; the numeric ones
come with their own animated walkthrough.

:::pyq{id="cse-2002-a-22" tests="preempt-table,sjf" depth="standard"}
:::

*Tests which policies can ever preempt — revise the "Which policies preempt?" table.*

:::pyq{id="cse-2026-2-cs-13" tests="preempt-table" depth="standard"}
:::

*Tests the same table from the other side — revise "Which policies preempt?".*

:::pyq{id="cse-2010-cs-25" tests="starvation,trap-starvation-statements" depth="standard"}
:::

*Tests true/false statements about starvation — revise the starvation section and its trap.*

:::pyq{id="cse-2001-a-19" tests="sjf-tat-throughput,ex-sjf-throughput" depth="standard"}
:::

*Tests the throughput/completions wording of the optimality theorem — revise `sjf-tat-throughput` and its example.*

:::pyq{id="cse-2016-1-cs-20" tests="sjf-optimal,srtf-optimal" depth="standard"}
:::

*Tests optimality when all processes arrive together (there SRTF = SJF) — revise both optimality theorems.*

:::pyq{id="cse-2021-1-cs-25" tests="sjf-optimal,ex-sjf-all-zero" depth="standard"}
:::

*Numeric: the minimum average waiting time when all jobs are at 0 — revise the swap argument, then watch the walkthrough.*

:::viz{#pyq-2021-viz spec="os-sjf-srtf-pyq-2021" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-b-76-a" tests="sjf-optimal,ex-sjf-unknown" depth="standard"}
:::

*Numeric: where an unknown burst x lands in the sorted order — revise `ex-sjf-unknown`, then watch the four ranges.*

:::viz{#pyq-1998-viz spec="os-sjf-srtf-pyq-1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1995-a-31" tests="idle-time,inserted-idle,ex-inserted-idle" depth="standard"}
:::

*Numeric: the best non-preemptive schedule idles on purpose — revise the inserted-idle section, then watch the walkthrough.*

:::viz{#pyq-1995-viz spec="os-sjf-srtf-pyq-1995" mode="animate" depth="standard"}
:::

**SRTF charts: average waiting or turnaround**

:::pyq{id="cse-2004-cs-46" tests="srtf,srtf-procedure" depth="standard"}
:::

*Numeric: SRTF chart, then average turnaround — revise the SRTF hand method, then watch the walkthrough.*

:::viz{#pyq-2004-viz spec="os-sjf-srtf-pyq-2004" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2011-cs-35" tests="srtf,srtf-tie-rule" depth="standard"}
:::

*Numeric: SRTF with decisions only at arrivals/completions — revise the strict-less rule, then watch.*

:::viz{#pyq-2011-viz spec="os-sjf-srtf-pyq-2011" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-1-cs-32" tests="srtf-procedure,ex-srtf-running" depth="standard"}
:::

*Numeric: five processes under SRTF, average turnaround — revise the full-method example, then watch.*

:::viz{#pyq-2014-1-viz spec="os-sjf-srtf-pyq-2014-1" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-32" tests="srtf-procedure,ex-srtf-running,trap-srtf-waiting" depth="standard"}
:::

*Numeric: average waiting under SRTF with a preempted process — revise the WT trap (WT = CT − AT − BT), then watch.*

:::viz{#pyq-2014-3-viz spec="os-sjf-srtf-pyq-2014-3" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-47" tests="srtf-procedure,ex-srtf-running" depth="standard"}
:::

*Numeric: SRTF, average turnaround — same method, then watch the walkthrough.*

:::viz{#pyq-2016-2-viz spec="os-sjf-srtf-pyq-2016-2" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2017-1-cs-24" tests="srtf,srtf-tie-rule" depth="standard"}
:::

*Numeric: a near-tie that must NOT preempt — revise the strict-less rule, then watch.*

:::viz{#pyq-2017-viz spec="os-sjf-srtf-pyq-2017" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-2-cs-16" tests="srtf-procedure,srtf-tie-rule" depth="standard"}
:::

*Numeric: SRTF, average turnaround — revise the procedure, then watch the walkthrough.*

:::viz{#pyq-2025-viz spec="os-sjf-srtf-pyq-2025" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2024-2-cs-27" tests="srtf,sjf,ex-srtf-running" depth="standard"}
:::

*Numeric: SRTF against non-preemptive SJF on the same jobs — revise both, then watch the two charts.*

:::viz{#pyq-2024-viz spec="os-sjf-srtf-pyq-2024-2" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-3-cs-34" tests="compare-table,srtf-optimal" depth="standard"}
:::

*Which policy minimises average turnaround on a given set — revise the comparison table, then watch all four run.*

:::viz{#pyq-2015-viz spec="os-sjf-srtf-pyq-2015" mode="animate" depth="standard"}
:::

**One process's waiting time, and an unknown burst**

:::pyq{id="cse-2007-cs-55" tests="srtf,trap-srtf-waiting" depth="standard"}
:::

*Numeric: one process's waiting time under SRTF (with a preemption and a near-miss) — revise the WT trap, then watch.*

:::viz{#pyq-2007-viz spec="os-sjf-srtf-pyq-2007" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2019-cs-41" tests="ex-srtf-unknown,srtf-procedure" depth="standard"}
:::

*Numeric: find the unknown burst from a stated average — revise `ex-srtf-unknown`, then watch the candidates and the winner.*

:::viz{#pyq-2019-viz spec="os-sjf-srtf-pyq-2019" mode="animate" depth="standard"}
:::

**Context switches, LRTF, and I/O**

:::pyq{id="cse-2006-cs-6" tests="cs-count,ex-srtf-cs,trap-cs-count" depth="standard"}
:::

*Numeric: count the context switches (name changes on the bars, not arrivals) — revise `cs-count`, then watch the counter.*

:::viz{#pyq-2006-cs6-viz spec="os-sjf-srtf-pyq-2006-cs6" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2006-cs-64" tests="lrtf,ex-lrtf,trap-lrtf-ties" depth="standard"}
:::

*Numeric: LRTF with a lowest-id tie rule, average turnaround — revise the LRTF per-unit rule, then watch.*

:::viz{#pyq-2006-cs64-viz spec="os-sjf-srtf-pyq-2006-cs64" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2006-cs-65" tests="srtf-io,ex-srtf-io-idle" depth="standard"}
:::

*Numeric: CPU idle percentage with I/O at both ends — revise the I/O section (total time includes the final I/O), then watch.*

:::viz{#pyq-2006-cs65-viz spec="os-sjf-srtf-pyq-2006-cs65" mode="animate" depth="standard"}
:::

## Common mistakes

:::table{#mistakes title="Mistakes examiners count on" depth="standard"}
| Mistake | Correct habit |
|:--|:--|
| Comparing a newcomer with the running process's original burst | Compare with what it has **left** at that moment |
| Preempting on equal remaining time | Preempt only if **strictly** shorter |
| WT = start − arrival under SRTF | WT = CT − AT − BT (a preempted process waits more than once) |
| Letting a short arrival interrupt non-preemptive SJF | SJF decides only when the CPU is free |
| Running a job before it arrives because "it is shortest" | Only processes with AT ≤ t can be chosen (unless the question asks for an optimal schedule with idle time) |
| Deciding LRTF only at arrivals | Re-decide after every unit and apply the stated tie rule |
| "SJF is optimal" with spread-out arrivals | Optimal only when all jobs are present together; SRTF is optimal with arrivals |
| Counting a context switch per arrival | Count changes of the name on the Gantt bars |
| Forgetting final I/O in the total time | Total time runs to when the last process finishes everything |
| Mixing indices in exponential averaging | $\tau_{n+1}$ uses $t_n$ and $\tau_n$ |
:::

## Practice

Our own questions in GATE formats, one or more for every pattern above.

:::practice{id="nx-os-02-02-q01" depth="standard"}
:::

:::practice{id="nx-os-02-02-q02" depth="standard"}
:::

:::practice{id="nx-os-02-02-q03" depth="standard"}
:::

:::practice{id="nx-os-02-02-q04" depth="standard"}
:::

:::practice{id="nx-os-02-02-q05" depth="standard"}
:::

:::practice{id="nx-os-02-02-q06" depth="standard"}
:::

:::practice{id="nx-os-02-02-q07" depth="standard"}
:::

:::practice{id="nx-os-02-02-q08" depth="standard"}
:::

:::practice{id="nx-os-02-02-q09" depth="standard"}
:::

:::practice{id="nx-os-02-02-q10" depth="standard"}
:::

:::practice{id="nx-os-02-02-q11" depth="standard"}
:::

:::practice{id="nx-os-02-02-q12" depth="standard"}
:::

:::practice{id="nx-os-02-02-q13" depth="standard"}
:::

:::practice{id="nx-os-02-02-q14" depth="standard"}
:::

:::practice{id="nx-os-02-02-q15" depth="standard"}
:::

:::practice{id="nx-os-02-02-q16" depth="standard"}
:::

:::practice{id="nx-os-02-02-q17" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **SJF** gives the free CPU to the shortest next burst and never preempts; **SRTF** re-decides at every
  arrival and completion and lets a newcomer in only if it is **strictly** shorter than what the running
  process has left.
- With all jobs present, total waiting is $\sum (n-k)c_k$; the **swap argument** shows shortest-first is
  optimal for average waiting and turnaround and gets completions out earliest. With arrivals spread out,
  non-preemptive SJF can be beaten; **SRTF is optimal** for any arrivals (free switches, known bursts).
- Under SRTF use **WT = CT − AT − BT**; count **context switches** as name changes in the Gantt chart.
- Real systems **predict** bursts: $\tau_{n+1} = \alpha t_n + (1-\alpha)\tau_n$, with weights
  $\alpha(1-\alpha)^k$ fading into the past.
- SJF and SRTF can **starve** long jobs. **HRRN** runs the highest $(W+S)/S$ without preemption: short jobs
  still go early, but waiting raises everyone, so nothing starves.
- **LJF** and **LRTF** reverse the rule; LRTF re-decides every unit and follows the stated tie rule, so jobs
  finish together at the end.
- The best **non-preemptive** schedule may **insert idle time** to wait for a short job; with preemption it
  never needs to.
- With **I/O**, each CPU burst is a job and an I/O completion is a decision point; idle time includes the
  start (everyone in I/O) and the end (the last final I/O).
:::
