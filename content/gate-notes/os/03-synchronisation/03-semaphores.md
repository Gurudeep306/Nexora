---
id: semaphores
subject: os
chapter: synchronisation
title: "Semaphores"
order: 3
prerequisites: []
pyq_topics: [os/sync]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every semaphore trace, blocked count, final value, possible output and deadlock is computed by content/gate-notes/_checks/os/oslib_c3_03.py (an exact interleaving explorer) and re-checked in content/gate-notes/_checks/os/ch3_l03_semaphores.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 6 (Synchronization Tools): 6.5 Mutex Locks, 6.6 Semaphores (definition, wait/signal, binary semaphores as locks, semaphores for ordering and for resource counting, the danger of using semaphores incorrectly)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.3 (Interprocess Communication): 2.3.4 sleep and wakeup, 2.3.5 semaphores (semWait/semSignal, mutexes, binary semaphores for mutual exclusion and for synchronization), 2.3.7 monitors."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 5 (Concurrency: Mutual Exclusion and Synchronization): 5.3 Semaphores (semaphore primitives, the strong vs weak semaphore distinction, binary semaphore implementation with a queue, producer/consumer with semaphores)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 31 (Semaphores): 31.1-31.2 the definition and why a lock alone is not enough, 31.3 binary semaphores (locks), 31.4 semaphores for ordering, 31.5-31.7 the producer/consumer (bounded buffer) solution, thundering herd."
  - "Hailperin, Operating Systems and Middleware: Supporting Controlled Interaction (CC BY-SA), Chapter 4 (Threads and Synchronization patterns): 4.6 Semaphores (semaphore semantics, binary semaphores, ordering and mutual exclusion examples)."
  - "POSIX/Linux man pages: sem_overview(7), sem_init(3), sem_wait(3), sem_post(3) — the exact blocking behaviour of named and unnamed semaphores; xv6 (MIT) chapter on locking (acquire/release spinlocks) and sleep/wakeup for the blocking implementation."
  - "PYQs: src/gate/questions.json (22 questions, 1992-2026, ids in the GATE radar below) with the verified solutions in src/gate/solutions; every key re-derived by exhaustive interleaving in ch3_l03_semaphores.py."
updated: "2026-12-03"
---

A car park has 50 places. At the gate a board shows how many are free. When you drive in, the number goes down by one. When it says 0, you wait at the gate. As soon as somebody leaves, the first waiting car may enter.

Nobody has to walk through the car park and look for a free place. One number and one waiting line do everything. In an operating system this is called a **semaphore**, and it does more than the locks of the last lesson.

:::why{#why-semaphores}
- **The problem:** a lock lets *one* in. But often there are 50 places, or one process must simply wait until another has done something.
- **The obvious way:** keep a counter, and check it in a loop until it is free.
- **Where it hurts:** the check and the change can be torn apart, as always. And everybody who waits in a loop burns the CPU.
- **The idea:** put three things into one object: the **counter**, the **protection** around it, and a **waiting line** in which processes sleep. Only two operations may touch it.
:::

:::viz{#story-parking-viz spec="os-story-parking" mode="animate"}
:::

:::terms{#terms-semaphores}
- **P, also wait:** take one unit. If there is none, sleep in the line.
- **V, also signal:** give one unit back. If somebody sleeps in the line, wake one.
- **Counting semaphore:** starts with the number of units, such as 50.
- **Binary semaphore:** only 0 or 1. It is used like a lock.
- **To block:** to be taken off the CPU and sleep, instead of asking again and again.
- **Trace:** going through the operations one by one and writing down the value each time.
:::

:::world{#world-semaphores}
- **Connections to a database:** a program may have only, say, 20. A counting semaphore lets the 21st request wait.
- **Downloads:** "at most 3 at a time" is a semaphore that starts at 3.
- **"Tell me when you are done":** a semaphore that starts at 0 makes one thread wait for another.
- **In C on Linux:** `sem_init`, `sem_wait`, `sem_post`. Python has `threading.Semaphore`.
:::

**The path.** First we see exactly what P and V do, with a number line and a queue. Then come the three uses: letting **one** in, letting **n** in, and putting things **in order**. After that we trace values as GATE asks it, and look at how semaphores themselves can get stuck.

## Where this fits

- **You can already:** find a critical section, and protect it with a lock.
- **What is still missing:** waiting without burning the CPU, letting several in, and waiting for an *event*.
- **What comes next:** the classic problems (producer–consumer, readers–writers, dining philosophers) are solved with semaphores. Chapter 4 studies what happens when they are taken in the wrong order.

## The semaphore: one integer and two operations

:::intuition{#sem-intuition title="Tokens in a box" depth="standard"}
Look at the car park again and take it apart:

- **The number on the board** counts free places.
- **Driving in (P)** takes 1 off. If there was no place, you wait in line.
- **Driving out (V)** adds 1. If somebody waits, the first in line may go.

One trick makes the board even more useful: let the number go **below zero**. "−3" then says: no place is free, and three cars are waiting.
:::

:::definition{#sem-def term="Semaphore" depth="standard"}
A **semaphore** $s$ is an integer variable that, apart from initialisation, is accessed only through two **atomic** (indivisible) operations:

- **P(s)** (also called **wait(s)**; Dijkstra's original Dutch name, from *proberen* "to test"): `s = s − 1; if s < 0 then block the caller (add it to the wait queue)`. P never fails — it either continues or sleeps.
- **V(s)** (also called **signal(s)**; from *verhogen* "to increment"): `s = s + 1; if s ≤ 0 then wake one process from the wait queue (the FIFO head)`.

Read the value $s$ in two ways:

- $s \ge 0$: so many units are free, and nobody waits.
- $s < 0$: nothing is free, and $|s|$ processes are blocked in the queue.

A **counting semaphore** starts at the number of units. A **binary semaphore** is used only with 0 and 1, and works much like a **lock**.
:::

:::definition{#sem-value term="The value of a semaphore" depth="standard"}
- **While $s \ge 0$:** it is the number of free units.
- **While $s < 0$:** $|s|$ is the number of processes blocked in the queue.
- **P** always subtracts 1 first, and blocks only if the result is negative.
- **V** always adds 1, and wakes the head of the queue only if the result is still $\le 0$.
:::

:::viz{#sem-anatomy-viz spec="os-semaphores-anatomy" mode="animate" depth="standard"}
:::

:::note{#sem-gate-note title="Why this matters in GATE" depth="quick"}
Almost every past question on semaphores is a trace: do the operations one by one, and write down the value, the queue and the output.

**Common mistake:** treating P as "wait while s ≤ 0" instead of "subtract, then block if the result is negative". The difference is whether the value may go below zero, and the questions that ask "how many are blocked?" (2016, 2013) test just that.
:::

:::definition{#sem-binary term="Binary semaphore" depth="standard"}
A **binary semaphore** has only the values 0 and 1.

- **Started at 1** it is a **lock**: P locks, V unlocks, and at most one process is in between.
- **Started at 0** it is an **event flag**: the first P blocks until somebody signals.

Inside, an implementation may let the counter go negative to count the waiting processes. From the outside, the meaningful states are 0 and 1.
:::

The two operations have many names, and GATE mixes them freely:

- **P and V:** from Dijkstra, who invented them (Dutch words; V stands for *verhogen*, to raise).
- **wait and signal:** Silberschatz and most GATE papers. Stallings writes semWait and semSignal.
- **sem_wait and sem_post:** POSIX C.

Books differ in one real point. A **strong** semaphore wakes in FIFO order, so nobody starves. A **weak** one leaves the order open, so starvation is possible (Stallings). GATE usually assumes FIFO. If a question is about starvation, like IT-2005-41, follow its wording.

:::definition{#sem-counting term="Counting semaphore as a capacity" depth="standard"}
A **counting semaphore** initialised to $k$ and used as `P(s); use resource; V(s)` allows **at most k processes** to hold the resource at the same time — it models $k$ identical units (buffer slots, printers, connections). The first $k$ P operations pass (value $k \to 0$); the $(k+1)$-th blocks (value $-1$), and each V wakes exactly one waiter.
:::

:::trap{#trap-negative title="The value CAN go negative — that is the point" depth="standard"}
Many students think the value stops at 0. It does not. P always subtracts, and only then looks at the result.

- Start at 1 and do P, P, P: the value is −2, and two processes wait.
- Each V now adds 1 and wakes exactly one of them.
- When nobody waits, V only adds 1.
:::

:::trick{#trick-blocked-count title="How many blocked? |value| when negative" depth="standard"}
After any sequence, the number of blocked processes is $\max(0, -s)$. Worked use: S starts at 2, six processes run P(S): value ends at $2 - 6 = -4$, so **4** are blocked. To know whether *anyone* blocked during the run, check the minimum value along the way (worst case: all P's first, min = init − #P).
:::

### Worked examples: reading a semaphore

::::example{#ex-sem-final level="easy" title="Final value after a batch of operations" depth="quick"}
A counting semaphore starts at 10. Six P operations and four V operations complete on it. What is the final value, and did anyone block?

:::step{why="P subtracts 1 and V adds 1, in any order — the final value depends only on the counts."}
Final value = 10 − 6 + 4 = 8.
:::

:::step{why="The lowest the value could reach is 10 − 6 = 4 (all P's first), which is never negative."}
No P ever blocked.
:::

:::answer
8, with nobody blocked. This is exactly GATE 1998-a-31 (answer 8).
:::
::::

::::example{#ex-sem-blocked level="easy" title="How many processes block?" depth="standard"}
A counting semaphore S starts at 2. Six processes each execute one P(S) and then stop. How many are blocked in the wait queue at the end?

:::step{why="The first two P's take S from 2 to 0 and pass; the value is still non-negative."}
Processes 1 and 2 continue.
:::

:::step{why="Every further P drives S negative and blocks: S = −1, −2, −3, −4."}
Processes 3, 4, 5, 6 block — four processes.
:::

:::answer
4 blocked, and S = −4. The magnitude of a negative semaphore value is the queue length.
:::
::::

:::trick{#trick-final-value title="Final value in one line" depth="standard"}
**Final value = initial − (number of P) + (number of V)**, in any order.

*Worked use:* GATE 1992: initial 7, then 20 P and 15 V. 7 − 20 + 15 = **2**. No need to go through 35 operations.

"How many were blocked?" is a different question. There you need the *lowest* value on the way. The worst case is that all P come first: initial − (number of P). Here that is 7 − 20 = −13, so at most 13 could be blocked at once.
:::

::::example{#ex-sem-largest-init level="gate" title="Largest initial value that guarantees a block" depth="standard"}
20 P(S) and 12 V(S) operations are issued in some order. What is the largest initial value of S for which at least one P(S) is guaranteed to remain blocked in every possible order?

:::step{why="'Guaranteed in every order' means even the kindest order must block someone. The kindest order runs all 12 V's first."}
Minimum reachable value = init + 12 − 20 = init − 8.
:::

:::step{why="We need init − 8 < 0, i.e. init < 8."}
Largest such init is 7.
:::

:::answer
7 — exactly GATE 2016-2-cs-49. With init = 8, the all-V-first order ends at 0 and nobody ever blocks.
:::
::::

:::viz{#pyq-2016-viz spec="os-semaphores-pyq-2016" mode="animate" depth="standard"}
:::

## P and V precisely: busy-waiting vs blocking

Think of two ways to wait for a bus: stand at the stop and watch the road (busy-waiting), or sit on the bench and sleep until the bus arrives (blocking). Both end with you on the bus; only one wastes your afternoon.

:::definition{#sem-pv-semantics term="The exact semantics of P and V" depth="standard"}
```
P(s):  s = s - 1
       if s < 0:  add caller to s's wait queue and block it (CPU is given to another process)
V(s):  s = s + 1
       if s <= 0: remove the head of s's wait queue and wake it
```
Both operations are **atomic**: no process can observe or change s in the middle of another process's P or V. P always decrements; it blocks only when the new value is negative. V always increments; it wakes someone only when the new value is still ≤ 0 (i.e. someone was waiting).
:::

:::viz{#spin-block-viz spec="os-semaphores-spin-block" mode="animate" depth="standard"}
:::

### Busy-waiting implementation (spinlock)

Which way does the inside of a semaphore wait? The simplest version stands at the stop. It uses the atomic test-and-set from the last lesson:

```
P(s):  while test_and_set(s.lock) == 1:  spin        # busy-wait for the internal lock
       s.value = s.value - 1
       if s.value < 0:
           add self to s.queue; mark self blocked
       release(s.lock)
V(s):  while test_and_set(s.lock) == 1:  spin
       s.value = s.value + 1
       if s.value <= 0: wake head of s.queue
       release(s.lock)
```

The outer `while … spin` is a **spinlock** that protects the semaphore's own fields. It is correct only because test-and-set is atomic.

- On one CPU it goes badly wrong if switching is disabled while a process spins. The spinner loops for ever, and the holder never runs. This is GATE 2006-cs-61.
- And it wastes the CPU: a process that waits for a long critical section uses up its whole time slice asking the same question.

:::note{#spinlock-busywait title="Busy-waiting = spinlock" depth="quick"}
The busy-waiting implementation is a **spinlock**: the process loops on an atomic test-and-set until the semaphore's internal lock is free. It wastes CPU cycles while waiting, and on a single CPU it can livelock if the holder is preempted (GATE 2006-cs-61). Use it only for very short waits on multiprocessor systems; real kernels use the blocking version.
:::

### Blocking implementation (sleep/wakeup)

A real kernel sits down on the bench:

1. P finds that the value has gone below zero. The kernel puts the caller **to sleep** in the semaphore's queue and runs another process.
2. V wakes the head of the queue. That process is ready again, and gets the CPU when the scheduler chooses it.

POSIX semaphores and xv6's `sleep`/`wakeup` work on this principle. With a FIFO queue (the strong semaphore) you also get **bounded waiting**: the queue itself starves nobody.

:::note{#impl-gate-note title="Why this matters in GATE" depth="quick"}
GATE 2006-cs-61 asks exactly this: the fetch-and-set implementation of P may not work **if context switching is disabled inside P**, because the spinner never yields. **Common mistake:** thinking a spinlock is fine on a single processor — it is not, unless the holder cannot be preempted.
:::

:::definition{#sem-blocking term="Blocking (sleep/wakeup) semaphore" depth="standard"}
A process that cannot complete P is **taken out of the ready queue** and put into the semaphore's wait queue. The CPU goes to another process. V moves the head of the wait queue back to the ready queue.

No CPU time is spent while waiting. POSIX semaphores on Linux (`sem_wait`/`sem_post`) sleep in this way.
:::

## Using a semaphore for mutual exclusion

First use: let **one** in. The café washroom has its key on a hook. Take the key (P), go in, come out, hang it back (V). One key means the semaphore starts at 1.

:::definition{#sem-mutex term="The mutex pattern" depth="standard"}
To protect a critical section with a binary semaphore `mutex` initialised to **1**:

```
P(mutex)
critical section
V(mutex)
```

The first process to arrive takes mutex from 1 to 0 and enters. Every other P(mutex) drives mutex to −1, −2, … and blocks in the queue. Each V(mutex) raises the value and wakes the head, so exactly one process is ever inside the critical section, and waiters are served FIFO.
:::

:::note{#mutex-pattern title="The mutex pattern, memorise it" depth="quick"}
`P(mutex)` … critical section … `V(mutex)` with `mutex = 1` is the whole of mutual exclusion with semaphores. Every correct use of a binary semaphore for locking is this bracket; every GATE mutex question (1997-a-48, 1997-b-73) is a variation of it.
:::

:::viz{#mutex-viz spec="os-semaphores-mutex" mode="animate" depth="standard"}
:::

:::viz{#mutex-trace-viz spec="os-semaphores-mutex-trace" mode="animate" depth="standard"}
:::

::::example{#ex-sem-mutex-trace level="easy" title="Two processes, one mutex, traced" depth="quick"}
mutex = 1. P1 runs P(mutex), prints 'A', V(mutex); P2 runs P(mutex), prints 'B', V(mutex). P2's P(mutex) executes while P1 is inside. Trace it.

:::step{why="P1's P(mutex): 1 → 0, non-negative, so P1 enters the CS."}
P1 prints 'A'.
:::

:::step{why="P2's P(mutex): 0 → −1, negative, so P2 blocks in the wait queue."}
P2 sleeps; mutex = −1.
:::

:::step{why="P1's V(mutex): −1 → 0, still ≤ 0, so the queue head P2 is woken."}
P2 is ready again. It is already past its P(mutex), so next it prints 'B'.
:::

:::answer
Output 'AB' with P2 never inside while P1 was. Mutual exclusion held; the value −1 while P2 waited counted exactly one waiter.
:::
::::

::::example{#ex-sem-mutex-broken level="medium" title="What if one process runs V instead of P? (GATE 1997 style)" depth="standard"}
Nine processes run `P(mutex); CS; V(mutex)` forever, and a tenth process P10 is miscoded as `V(mutex); CS; V(mutex)`. mutex starts at 1. What is the largest number of processes that can be inside the CS at any moment?

:::step{why="P10 never executes a P, so it never blocks — it always enters the CS."}
P10 is always inside on its turns.
:::

:::step{why="Each of P10's V(mutex) operations raises mutex by 1, so the well-behaved processes' P(mutex) almost never block."}
mutex grows without bound; all ten processes can be inside simultaneously.
:::

:::answer
10 — which is why the answer is "none of the above" (options were 1, 2, 3). A single wrong P/V breaks mutual exclusion completely. (GATE 1997-a-48.)
:::
::::

:::viz{#pyq-1997-viz spec="os-semaphores-pyq-1997" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1997-a-48" tests="sem-mutex,mutex-pattern,ex-sem-mutex-broken" depth="standard"}
:::

::::example{#ex-sem-counting-cs level="medium" title="A counting semaphore as a capacity limit" depth="standard"}
Four processes each run `P(s); use the resource; V(s)`, with counting semaphore s = 2. At most how many are using the resource at once, and how many are queued at the busiest moment?

:::step{why="The first two P's take s: 2 → 1 → 0, both pass."}
Two processes inside.
:::

:::step{why="The next two P's drive s to −1 and −2 and block."}
Two queued; s = −2.
:::

:::answer
At most 2 inside (the initial value is the capacity), and at most 2 queued (|negative value| = waiters). Each V wakes one waiter FIFO.
:::
::::

:::trick{#trick-capacity title="Initial value = capacity" depth="standard"}
A counting semaphore initialised to k used as `P(s); resource; V(s)` lets **exactly k** processes use the resource concurrently — this models k identical resources (printers, buffer slots, connections). Worked use: a buffer of size N is guarded by `empty = N` and `full = 0` — the next lesson's producer–consumer. Misreading k as "number of waiters allowed" is the common slip.
:::

## Using a semaphore for ordering

Second use: **order**. You may reply "ok" only after you have read the message. Before it is sent, there is nothing to take, so the semaphore starts at **0**.

- The one who waits does P. The one who has finished does V.
- So here one process does the P and a *different* one the V. A mutex, which must be unlocked by its owner, cannot do that.

:::definition{#sem-ordering term="The ordering pattern" depth="standard"}
To force statement/event **A before B** in another process: initialise semaphore s to **0**; the process that must wait executes **P(s)** before B; the process that produces the event executes **V(s)** after A. Since s = 0, the first P(s) blocks until the V(s) arrives.
:::

:::note{#ordering-pattern title="The ordering pattern, generalised" depth="quick"}
To order events across processes: one semaphore per **direction** of constraint, initialised to 0; the producer of the event runs V after it, the consumer runs P before depending on it. Several constraints in the same direction share one semaphore (IT-2005-cs-42). A binary semaphore initialised to 1 is the mutex case of the same pattern.
:::

:::viz{#ordering-viz spec="os-semaphores-ordering" mode="animate" depth="standard"}
:::

::::example{#ex-sem-order level="easy" title="A before B, guaranteed" depth="quick"}
P1: `print 'A'; V(s)`. P2: `P(s); print 'B'`. s = 0. What outputs are possible?

:::step{why="P2's P(s) on s = 0 gives s = −1 and blocks P2."}
Only P1 can run.
:::

:::step{why="P1 prints 'A' and runs V(s): s = 0, which is ≤ 0, so P2 is woken."}
Then P2 prints 'B'.
:::

:::answer
Only "AB" is possible — the semaphore initialised to 0 is a one-shot "event happened" flag.
:::
::::

::::example{#ex-sem-order-both level="medium" title="Strict alternation of two processes" depth="standard"}
P prints '0','0' between points W and X; Q prints '1','1' between Y and Z. Which placement of P/V at W, X, Y, Z with S = 1, T = 0 always gives output starting 00110011…?

:::step{why="We need P to go first (S = 1 lets P's P(S) pass), then Q, then P again — two flags ping-ponging."}
P: P(S) at W … V(T) at X.  Q: P(T) at Y … V(S) at Z, with S = 1, T = 0.
:::

:::step{why="Trace one round: P: P(S) (1→0), prints 00, V(T) (0→1). Q: P(T) (1→0), prints 11, V(S) (0→1). Then P again."}
Output: 00 11 00 11 … — strict alternation.
:::

:::answer
P(S) at W, V(T) at X, P(T) at Y, V(S) at Z with S = 1, T = 0 — option B of GATE 2003-cs-80.
:::
::::

:::viz{#pyq-2003-viz spec="os-semaphores-pyq-2003" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2003-cs-80" tests="sem-ordering,ordering-pattern,ex-sem-order-both" depth="standard"}
:::

:::pyq{id="cse-2003-cs-81" tests="sem-ordering,ex-sem-order-both" depth="standard"}
:::

::::example{#ex-sem-min-sem level="gate" title="Minimum binary semaphores for four ordering constraints" depth="standard"}
Two processes P1, P2 use resources R1–R4. The constraints are: P2 finishes R1 before P1 gets R1; P1 finishes R2 before P2 gets R2; P2 finishes R3 before P1 gets R3; P1 finishes R4 before P2 gets R4. What is the minimum number of binary semaphores needed?

:::step{why="Constraints of the same direction share one semaphore: 'P2 before P1' (R1, R3) is one flag a = 0: P2 does V(a) after R1 and R3, P1 does P(a) before R1 and R3."}
One semaphore a covers both P2→P1 constraints.
:::

:::step{why="The other direction, 'P1 before P2' (R2, R4), needs the mirror flag b = 0: P1 does V(b) after R2 and R4, P2 does P(b) before R2 and R4."}
One semaphore b covers both P1→P2 constraints.
:::

:::step{why="One semaphore cannot encode both directions of a cycle (it would have to be both 0 and 1 at the same time)."}
So 2 is the minimum.
:::

:::answer
2 binary semaphores — option B of IT-2005-cs-42. Each constraint direction is one flag; constraints in the same direction share it.
:::
::::

:::pyq{id="it-2005-cs-42" tests="sem-ordering,ordering-pattern,ex-sem-min-sem" depth="standard"}
:::

::::example{#ex-sem-bca level="medium" title="Three threads printing BCA BCA BCA…" depth="standard"}
T1: `wait(S3); print 'C'; signal(S2)`. T2: `wait(S1); print 'B'; signal(S3)`. T3: `wait(S2); print 'A'; signal(S1)`. Which initial values print BCABCABCA…?

:::step{why="To start with 'B', T2 must pass wait(S1) immediately: S1 = 1."}
T2 prints B and signals S3 (for T1's 'C').
:::

:::step{why="'C' needs S3 > 0 only after T2's signal, and 'A' needs S2 > 0 only after T1's signal: S2 = S3 = 0 initially."}
Then the cycle B→C→A repeats as each signal enables the next.
:::

:::answer
S1 = 1, S2 = 0, S3 = 0 — option C of GATE 2022-cs-9.
:::
::::

:::viz{#pyq-2022-viz spec="os-semaphores-pyq-2022" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2022-cs-9" tests="sem-ordering,ordering-pattern,ex-sem-bca" depth="standard"}
:::

::::example{#ex-sem-print-count level="medium" title="How many times does P0 print? (GATE 2010 style)" depth="standard"}
S0 = 1, S1 = S2 = 0. P0 loops `wait(S0); print '0'; signal(S1); signal(S2)`. P1 runs once: `wait(S1); signal(S0)`. P2 runs once: `wait(S2); signal(S0)`. How many times can P0 print '0'?

:::step{why="Count the total number of times S0 can become available: its initial 1 plus one V(S0) from P1 plus one from P2 = 3."}
Each wait(S0) consumes one unit of S0.
:::

:::step{why="P0 prints once per passed wait(S0), and P1, P2 each run only once."}
So P0 prints exactly 3 times.
:::

:::answer
Exactly 3 — hence "at least twice" (option A of GATE 2010-cs-45). The trick: #prints = initial value of the semaphore + total V's on it.
:::
::::

:::viz{#pyq-2010-viz spec="os-semaphores-pyq-2010" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2010-cs-45" tests="sem-ordering,trick-print-count,ex-sem-print-count" depth="standard"}
:::

:::trick{#trick-print-count title="Count the V's to bound the prints" depth="standard"}
If a process loops `wait(S); …` and prints each iteration, the number of prints equals the number of times S becomes positive: **initial value of S + total number of V(S) executed by all processes**. Worked use: GATE 2010 has S0 = 1 with two one-shot releasers, so 1 + 2 = 3 prints.
:::

## Tracing semaphore values in GATE questions

:::note{#sem-trace title="The trace recipe" depth="quick"}
For semaphore PYQs, write the value after every operation: P decrements and enqueues the caller if the result is negative; V increments and wakes the FIFO head if the result is $\le 0$. Collect prints, blocked counts and deadlocks from the trace. Every number in this lesson's traces is computed by the explorer in the check script.
:::

Most semaphore PYQs are traces. The recipe: write the value after every operation, enqueue on negative P results, wake the head on V when the value stays ≤ 0, and collect prints. The next scenes do exactly this for the actual exam questions.

:::viz{#trace-1998-viz spec="os-semaphores-trace-1998" mode="animate" depth="standard"}
:::

:::viz{#pyq-1992-viz spec="os-semaphores-pyq-1992" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1992-a-2-x" tests="sem-value,trick-final-value" depth="standard"}
:::

:::pyq{id="cse-1998-a-31" tests="sem-value,trick-final-value,ex-sem-final" depth="standard"}
:::

::::example{#ex-sem-lost-update level="gate" title="Lost update with a counting semaphore (GATE 2023 style)" depth="standard"}
X starts at 10. Five threads each run `wait(s); X = X+1; signal(s)` and three run `wait(s); X = X−1; signal(s)`, with s a counting semaphore initialised to 2 (each X±1 is non-atomic). What are the minimum possible final values with s = 1 (binary) and s = 2 (counting)?

:::step{why="With s = 1 only one thread is inside at a time: every update is serialised."}
V1 = 10 + 5 − 3 = 12, exactly.
:::

:::step{why="With s = 2, two threads can be inside together. Both read X = 10 and both write 11: one increment is lost."}
Repeating the pattern loses more increments; the lowest reachable final value is 7.
:::

:::answer
Minimum V1 = 12, minimum V2 = 7 — option C of GATE 2023-cs-28. The counting semaphore admits pairs, and each overlapping pair can lose one update.
:::
::::

:::viz{#pyq-2023-viz spec="os-semaphores-pyq-2023" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2023-cs-28" tests="sem-counting,race-lost-update,ex-sem-lost-update" depth="standard"}
:::

::::example{#ex-sem-max-x level="gate" title="Maximum x with S = 2 (GATE 2013 style)" depth="standard"}
Four processes W, X, Y, Z: W and X run `P(S); x = x+1; V(S)`, Y and Z run `P(S); x = x−2; V(S)`, with counting semaphore S = 2 and x = 0. What is the maximum possible final x?

:::step{why="S = 2 lets two processes inside. W and X both inside: x goes 0 → 1 → 2."}
The decrements can only lower x afterwards.
:::

:::step{why="Could a lost update push x higher? A lost +1 lowers it; a lost −2 would raise it, but losing the −2 needs it to overlap a +1, and then the +1 is the one lost."}
No interleaving exceeds 2.
:::

:::answer
Maximum x = 2 — option D of GATE 2013-cs-34.
:::
::::

:::viz{#pyq-2013-viz spec="os-semaphores-pyq-2013" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2013-cs-34" tests="sem-counting,race-lost-update,ex-sem-max-x" depth="standard"}
:::

:::definition{#race-lost-update term="Lost update inside a semaphore region" depth="standard"}
If $k$ processes can be inside `P(s)…V(s)` at once (counting semaphore initialised to $k$) and the region contains a **non-atomic read-modify-write** of a shared variable, two processes can read the same old value and one update is **lost**. A binary semaphore ($k = 1$) serialises the region and no update is ever lost.
:::

:::note{#race-gate-note title="Why this matters in GATE" depth="quick"}
Questions 2013 and 2023 are the same idea: a semaphore with value k allows k processes inside, and non-atomic read-modify-write inside can lose updates. **Common mistake:** computing the race-free value (2013: someone answers based on serial execution) instead of the maximum over all interleavings.
:::

## Deadlock with semaphores

A semaphore can also trap you. Two people want to eat with one pair of chopsticks. Each takes one, and waits for the other's. Nobody is doing anything wrong, and nobody will ever eat. In code it takes two semaphores, taken in opposite orders.

:::definition{#sem-deadlock term="Deadlock via semaphores" depth="standard"}
If process A holds semaphore x and waits for y, while process B holds y and waits for x, both block forever: a **circular wait**. Semaphores make this easy to create and easy to prevent: **always take multiple semaphores in a fixed global order**.
:::

:::note{#deadlock-locks title="The fix: one global lock order" depth="quick"}
Deadlock needs four conditions at once: mutual exclusion, hold-and-wait, no preemption, **circular wait**. Taking multiple semaphores always in the same global order removes the circular wait, so it is the standard prevention rule for semaphore code. GATE 2014-2-cs-31 and 2024-2-cs-36 are both this pattern.
:::

::::example{#ex-sem-deadlock-order level="medium" title="Opposite lock order deadlocks" depth="standard"}
x = 1, y = 1. P1: `P(x); P(y); CS; V(y); V(x)`. P2: `P(y); P(x); CS; V(x); V(y)`. Show the deadlock and the fix.

:::step{why="Interleaving: P1's P(x) (x = 0), then P2's P(y) (y = 0)."}
Now P1's P(y) blocks (y would go to −1) and P2's P(x) blocks (x to −1).
:::

:::step{why="Nobody holds a V to run: x = −1, y = −1, both processes in each other's queue."}
Circular wait — deadlock.
:::

:::answer
Deadlock. Fix: both processes take x before y (or y before x) — a global lock order removes the cycle.
:::
::::

**Try it: the three uses of a semaphore, and the trap.** You move the threads. The box shows the value, and beside it stand those who sleep.

:::machine{#fig-semaphores spec="os-03-semaphores" depth="quick"}
:::

- **One at a time:** S starts at 1. Move all three to their P, and the value falls to −2: two are asleep.
- **Two at a time:** the same code, but S starts at 2. Only the start value has changed.
- **B, then C, then A:** two semaphores start at 0. All 28 orders print BCA.
- **Opposite order:** 4 of the 18 orders end in a deadlock. Tap “Stuck for ever” to see one. Then write the two P of B in the same order as in A: that ending disappears.

:::viz{#pyq-2014-viz spec="os-semaphores-pyq-2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-31" tests="sem-deadlock,deadlock-locks,ex-sem-deadlock-order" depth="standard"}
:::

:::viz{#pyq-2024-viz spec="os-semaphores-pyq-2024" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2024-2-cs-36" tests="sem-deadlock,deadlock-locks" depth="standard"}
:::

### Barriers: a semaphore pattern that can deadlock on reuse

A walking group agrees: nobody leaves the meeting point until all n are there. That is a **barrier**. GATE 2006 builds one from a binary semaphore and two counters, and asks what goes wrong when the same barrier is used a second time.

::::example{#ex-sem-barrier level="gate" title="The 2006 barrier and its reuse deadlock" depth="standard"}
Three processes run the barrier code (P(S); arrived++; V(S); while arrived ≠ 3; P(S); left++; if left == 3 {arrived = 0; left = 0;} V(S)) twice in immediate succession, S = 1. What goes wrong?

:::step{why="First call works: all three arrive, arrived = 3, everyone passes the while; the last to leave resets arrived = left = 0."}
One barrier call is fine.
:::

:::step{why="On the second call, a fast process can increment arrived and spin in the while while the slow process from the FIRST call is the one that resets arrived to 0 — wiping the new arrivals."}
Then all three spin forever in `while arrived != 3` with arrived stuck below 3: deadlock.
:::

:::answer
Two barrier invocations in immediate succession may deadlock (option B of 2006-cs-78). The fix (2006-cs-79, option B): the first process to enter a new barrier waits until arrived has returned to 0 before proceeding.
:::
::::

:::viz{#pyq-2006-viz spec="os-semaphores-pyq-2006" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2006-cs-78" tests="sem-deadlock,sem-ordering,ex-sem-barrier" depth="standard"}
:::

:::pyq{id="cse-2006-cs-79" tests="sem-deadlock,ex-sem-barrier" depth="standard"}
:::

:::viz{#pyq-2020-viz spec="os-semaphores-pyq-2020" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2020-cs-34" tests="sem-ordering,sem-blocking,ex-sem-barrier" depth="standard"}
:::

### Implementing a counting semaphore from binary ones

::::example{#ex-sem-two-binary level="gate" title="Building P(s)/V(s) from two binary semaphores" depth="standard"}
Counting semaphore s is implemented as: P(s): Pb(xb); s−−; if s < 0 { Vb(xb); Pb(yb); } else Vb(xb).  V(s): Pb(xb); s++; if s ≤ 0 Vb(yb); Vb(xb). What are the initial values of xb and yb?

:::step{why="xb guards the counter s itself, so it must start unlocked: xb = 1."}
Otherwise the very first Pb(xb) blocks forever.
:::

:::step{why="yb is the 'someone is waiting' flag: a P that finds s < 0 sleeps on Pb(yb), so yb must start locked: yb = 0."}
A V that finds s ≤ 0 runs Vb(yb) to wake exactly one sleeper.
:::

:::answer
xb = 1, yb = 0 — option C of GATE 2008-cs-63.
:::
::::

:::viz{#pyq-2008-viz spec="os-semaphores-pyq-2008" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2008-cs-63" tests="sem-def,sem-blocking,ex-sem-two-binary" depth="standard"}
:::

:::pyq{id="cse-2006-cs-61" tests="sem-blocking,spinlock-busywait" depth="standard"}
:::

## More trace patterns: outputs, counters, starvation

:::viz{#pyq-2026-viz spec="os-semaphores-pyq-2026" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-2-cs-41" tests="sem-ordering,sem-blocking,race-lost-update" depth="standard"}
:::

:::viz{#pyq-2021-viz spec="os-semaphores-pyq-2021" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2021-1-cs-46" tests="sem-blocking,sem-counting,race-lost-update" depth="standard"}
:::

:::viz{#pyq-it2005-viz spec="os-semaphores-pyq-it2005" mode="animate" depth="standard"}
:::

:::pyq{id="it-2005-cs-41" tests="sem-blocking,starvation" depth="standard"}
:::

:::pyq{id="cse-1997-b-73" tests="sem-mutex,mutex-pattern,sem-ordering" depth="standard"}
:::

:::note{#starvation title="Semaphore queues are not fair by default" depth="quick"}
A **strong** semaphore wakes waiters FIFO and cannot starve them; a **weak** semaphore (Stallings' term) may wake in any order, and even FIFO wakeup does not stop a process from being overtaken before it is scheduled. So starvation is possible unless the question says the queue is fair. GATE IT-2005-cs-41's answer is that both processes can starve.
:::

::::example{#ex-sem-starvation level="medium" title="Can both processes starve? (IT 2005 style)" depth="standard"}
X = 0. P1 loops `V(X); compute; P(X)`; P2 loops `P(X); compute; V(X)`. Can P1 starve? Can P2 starve?

:::step{why="P1's V(X) raises X to 1; its own next P(X) consumes it. If P1 is always scheduled at the right moments, P2's P(X) never finds X > 0 — P2 starves."}
Yes, P2 can starve.
:::

:::step{why="Mirror image: P2 can hold the unit and let P1's P(X) find X = 0 forever."}
Yes, P1 can starve too.
:::

:::answer
Both can starve — semaphore queues are not fair unless the implementation guarantees FIFO wakeup AND no barging. Option A of IT-2005-cs-41.
:::
::::

## Semaphores in real code: POSIX

The lesson's two complete POSIX programs. The first is the mutex pattern from this lesson, run with two threads:

```c
#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t mutex;
long counter = 0;
#define N 100000

void *work(void *arg) {
    for (int i = 0; i < N; i++) {
        sem_wait(&mutex);      /* P(mutex) */
        counter = counter + 1; /* critical section */
        sem_post(&mutex);      /* V(mutex) */
    }
    return NULL;
}

int main(void) {
    pthread_t a, b;
    sem_init(&mutex, 0, 1);
    pthread_create(&a, NULL, work, NULL);
    pthread_create(&b, NULL, work, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("%ld\n", counter);
    sem_destroy(&mutex);
    return 0;
}
```

```text
200000
```

Without the semaphore the two threads would lose updates (the race condition from Lesson 1); with `sem_wait`/`sem_post` around the read-modify-write, the answer is exactly 200000.

The second is the ordering pattern — strict alternation of two threads:

```c
#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t a, b;

void *print0(void *arg) {
    for (int i = 0; i < 3; i++) {
        sem_wait(&a);   /* wait for the other thread's signal */
        printf("0");
        sem_post(&b);
    }
    return NULL;
}

void *print1(void *arg) {
    for (int i = 0; i < 3; i++) {
        sem_wait(&b);
        printf("1");
        sem_post(&a);
    }
    return NULL;
}

int main(void) {
    pthread_t t0, t1;
    sem_init(&a, 0, 1);
    sem_init(&b, 0, 0);
    pthread_create(&t0, NULL, print0, NULL);
    pthread_create(&t1, NULL, print1, NULL);
    pthread_join(t0, NULL);
    pthread_join(t1, NULL);
    printf("\n");
    return 0;
}
```

```text
010101
```

`sem_init(&s, 0, v)` creates an unnamed semaphore with value v shared between threads (the second argument is 0; 1 would mean shared between processes). `sem_wait` is P, `sem_post` is V. Both programs are compiled with `gcc -Wall -Werror -pthread` and their exact output asserted in the check script.

## GATE questions on this lesson

:::table{#radar title="GATE radar: semaphores" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 22 (1992, 1997 ×2, 1998, 2003 ×2, 2006 ×3, 2008, 2010, 2013, 2014, 2016, 2020, 2021, 2022, 2023, 2024, 2026, IT-2005 ×2) |
| Marks | 1 NAT (2016), 2 one-mark MCQ (1998, 2022), the rest two-mark (MCQ/MSQ/DESC) |
| Pattern 1 | Final value after n P's and m V's: 1992, 1998, and practice q01/q02/q11 |
| Pattern 2 | How many processes block / largest init with a block: 2016, 2013, 2023 |
| Pattern 3 | Possible outputs and initial values: 2003 ×2, 2010, 2022, 2026, 2021 |
| Pattern 4 | Mutual exclusion with a (binary) semaphore, and what breaks it: 1997-a-48 |
| Pattern 5 | Deadlock from semaphores taken in the wrong order: 2014, 2024, 2006 ×2 (barrier) |
| Pattern 6 | Implementing semaphores / spinlocks from hardware: 2006-cs-61, 2008-cs-63 |
| Pattern 7 | Ordering constraints and minimum number of semaphores: IT-2005-41/42, 2020 (barrier), 1997-b-73 |
| What examiners test | P blocks iff the value would go negative; V wakes the head iff the value is ≤ 0 after incrementing; final value = init − #P + #V; a negative value counts waiters; a binary semaphore is a lock; lock order matters |
:::

Each question below says what it tests and which part to revise. Every trace question has its own animated walkthrough above — watch it before you try the question.

**Counting-semaphore value** — tests the one-line final-value rule; revise "Tracing semaphore values":

:::pyq{id="cse-1992-a-2-x" tests="sem-value,trick-final-value" depth="standard"}
:::

:::pyq{id="cse-1998-a-31" tests="sem-value,trick-final-value" depth="standard"}
:::

**Blocked-count / largest initial value** — tests the negative-value rule; revise "The value CAN go negative":

:::pyq{id="cse-2016-2-cs-49" tests="sem-blocking,trick-blocked-count" depth="standard"}
:::

**Mutex and its violation** — tests the mutex pattern; revise "Using a semaphore for mutual exclusion":

:::pyq{id="cse-1997-a-48" tests="sem-mutex,mutex-pattern" depth="standard"}
:::

**Priority resource allocation with semaphores** — tests semaphore programming discipline; revise the mutex and ordering patterns:

:::pyq{id="cse-1997-b-73" tests="sem-mutex,sem-ordering" depth="standard"}
:::

**Output patterns from two semaphores** — tests ordering placements; revise "Using a semaphore for ordering":

:::pyq{id="cse-2003-cs-80" tests="sem-ordering,ordering-pattern" depth="standard"}
:::

:::pyq{id="cse-2003-cs-81" tests="sem-ordering,ordering-pattern" depth="standard"}
:::

**Spinlock P with context switching disabled** — tests busy-waiting vs blocking; revise "P and V precisely":

:::pyq{id="cse-2006-cs-61" tests="sem-blocking,spinlock-busywait" depth="standard"}
:::

**Barrier reuse deadlock** — tests deadlock with semaphores; revise "Deadlock with semaphores":

:::pyq{id="cse-2006-cs-78" tests="sem-deadlock,deadlock-locks" depth="standard"}
:::

:::pyq{id="cse-2006-cs-79" tests="sem-deadlock" depth="standard"}
:::

**Counting semaphore from two binary ones** — tests the guard/flag split; revise "Implementing a counting semaphore":

:::pyq{id="cse-2008-cs-63" tests="sem-def,sem-blocking" depth="standard"}
:::

**Print counting** — tests the count-the-V's trick; revise "Using a semaphore for ordering":

:::pyq{id="cse-2010-cs-45" tests="trick-print-count,sem-ordering" depth="standard"}
:::

**Lost updates with a counting semaphore** — tests capacity vs races; revise "Tracing semaphore values":

:::pyq{id="cse-2013-cs-34" tests="sem-counting,race-lost-update" depth="standard"}
:::

:::pyq{id="cse-2023-cs-28" tests="sem-counting,race-lost-update" depth="standard"}
:::

**Deadlock from wrong lock order in producer–consumer** — revise "Deadlock with semaphores":

:::pyq{id="cse-2014-2-cs-31" tests="sem-deadlock,deadlock-locks" depth="standard"}
:::

**Barrier from two semaphores** — revise "Barriers":

:::pyq{id="cse-2020-cs-34" tests="sem-ordering,sem-blocking" depth="standard"}
:::

**Possible behaviours of five double-waiting threads** — revise "Tracing semaphore values":

:::pyq{id="cse-2021-1-cs-46" tests="sem-blocking,sem-counting" depth="standard"}
:::

**BCA printing initialisation** — revise "Using a semaphore for ordering":

:::pyq{id="cse-2022-cs-9" tests="sem-ordering,ordering-pattern" depth="standard"}
:::

**Two threads, two semaphores: outcomes and deadlock** — revise "Deadlock with semaphores":

:::pyq{id="cse-2024-2-cs-36" tests="sem-deadlock,deadlock-locks" depth="standard"}
:::

**Three processes, possible output patterns** — revise "Tracing semaphore values":

:::pyq{id="cse-2026-2-cs-41" tests="sem-ordering,sem-blocking" depth="standard"}
:::

**Starvation with a single semaphore** — revise "P and V precisely":

:::pyq{id="it-2005-cs-41" tests="sem-blocking,starvation" depth="standard"}
:::

**Minimum semaphores for ordering constraints** — revise "Using a semaphore for ordering":

:::pyq{id="it-2005-cs-42" tests="sem-ordering,ordering-pattern" depth="standard"}
:::

## Practice

Our own questions in GATE formats:

:::practice{id="nx-os-03-03-q01" depth="standard"}
:::

:::practice{id="nx-os-03-03-q02" depth="standard"}
:::

:::practice{id="nx-os-03-03-q03" depth="standard"}
:::

:::practice{id="nx-os-03-03-q04" depth="standard"}
:::

:::practice{id="nx-os-03-03-q05" depth="standard"}
:::

:::practice{id="nx-os-03-03-q06" depth="standard"}
:::

:::practice{id="nx-os-03-03-q07" depth="standard"}
:::

:::practice{id="nx-os-03-03-q08" depth="standard"}
:::

:::practice{id="nx-os-03-03-q09" depth="standard"}
:::

:::practice{id="nx-os-03-03-q10" depth="standard"}
:::

:::practice{id="nx-os-03-03-q11" depth="standard"}
:::

:::practice{id="nx-os-03-03-q12" depth="standard"}
:::

:::practice{id="nx-os-03-03-q13" depth="standard"}
:::

:::practice{id="nx-os-03-03-q14" depth="standard"}
:::

:::practice{id="nx-os-03-03-q15" depth="standard"}
:::

:::practice{id="nx-os-03-03-q16" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **semaphore** is an integer plus a FIFO wait queue, touched only by atomic **P (wait)** and **V (signal)**: P does `s−−` and blocks if the result is negative; V does `s++` and wakes the queue head if the result is ≤ 0.
- While $s \ge 0$ it counts free resource units; while $s < 0$, $|s|$ is the number of blocked processes. **Final value = initial − #P + #V**, any order.
- **Binary semaphore** (values 0/1): initialised to 1 it is a **mutex** (`P(m); CS; V(m)`); initialised to 0 it is an **event flag** for ordering (`V(s)` after the event, `P(s)` before waiting for it).
- A counting semaphore initialised to k allows **k** processes inside `P(s)…V(s)` at once — the capacity pattern.
- **Busy-waiting** (spinlock) burns CPU and can livelock on one CPU; **blocking** (sleep/wakeup, POSIX `sem_wait`/`sem_post`) parks the waiter and frees the CPU. Real kernels block.
- GATE traces: write the value after every op; enqueue on negative P; wake head on V with value ≤ 0. Possible outputs come from exploring interleavings; a negative-value count answers "how many blocked".
- **Deadlock**: two semaphores taken in opposite orders give a circular wait — always take locks in one global order. Barriers built from semaphores can deadlock when reused (2006).
- Lost updates: k processes inside a `P(s)…V(s)` region can overwrite each other's non-atomic read-modify-write (2013, 2023, 2021).
:::
