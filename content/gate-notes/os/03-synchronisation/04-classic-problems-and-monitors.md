---
id: classic-problems-and-monitors
subject: os
chapter: synchronisation
title: "Classic synchronisation problems and monitors"
order: 4
prerequisites: [semaphores]
pyq_topics: [os/sync]
est_minutes: 100
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every trace, buffer run, deadlock and monitor simulation is computed by content/gate-notes/_checks/os/oslib_c3_04.py and re-checked in ch3_l04_classic-problems-and-monitors.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts 10e, ch. 6 (Synchronization Tools): 6.6 Semaphores (bounded buffer, lock order) and 6.7 Monitors (condition variables)."
  - "Tanenbaum, Bos, Modern Operating Systems 4e: 2.3.4 sleep/wakeup (lost wakeup), 2.3.5 semaphores, 2.3.7 monitors; 2.4 classical IPC problems: dining philosophers, readers-writers, sleeping barber."
  - "Stallings, Operating Systems 9e, ch. 5 (Concurrency): 5.3 Semaphores (producer/consumer), 5.4 monitors and condition variables, readers-writers examples."
  - "Arpaci-Dusseau, OSTEP: ch. 31 Semaphores (31.5-31.7 bounded buffer), ch. 32 Common Concurrency Problems (readers-writers, dining philosophers), ch. 30 Condition Variables (Mesa vs Hoare)."
  - "Hailperin, Operating Systems and Middleware (CC BY-SA), ch. 4 (Threads and Synchronization Patterns): semaphores for producer-consumer, monitors for controlled interaction."
  - "POSIX/Linux man pages: pthread_mutex_lock(3), pthread_cond_wait(3), pthread_cond_signal(3), pthread_rwlock(3); xv6 (MIT) sleep/wakeup and the lost-wakeup race."
  - "PYQs: src/gate/questions.json (12 questions, 1996-2008, ids in the GATE radar) with verified solutions; every key re-derived by interleaving simulation in ch3_l04_classic-problems-and-monitors.py."
updated: "2026-12-03"
---

Between a restaurant kitchen and the dining room is a shelf with room for four plates. The cook puts finished dishes on it. The waiter takes them off. If the shelf is full, the cook must wait. If it is empty, the waiter must wait. And they should not both reach for the same plate.

It sounds like a small thing. But almost every program that passes work from one part to another has this shelf in it. Whoever can solve it, and three problems like it, can solve most of what comes up in practice.

:::why{#why-classic}
- **The problem:** one side makes things, the other uses them, and they work at different speeds.
- **The obvious way:** look at the shelf. If it is full, sleep; if not, put the plate down.
- **Where it hurts:** between looking and sleeping, the other side may change the shelf and call. The call is not heard, and you sleep for ever.
- **The idea:** use one semaphore for *each reason to wait*, and one more so that only one hand is on the shelf. Later, let the language do it: a **monitor**.
:::

:::viz{#story-shelf-viz spec="os-story-shelf" mode="animate"}
:::

:::terms{#terms-classic}
- **Producer and consumer:** the one who puts things in, and the one who takes them out.
- **Buffer:** the shelf in between. It is **bounded** if only N things fit.
- **`empty`, `full`, `mutex`:** the three semaphores: free places, filled places, one hand at a time.
- **Monitor:** a piece of code with one door. The language itself lets only one process in.
- **Condition variable:** a place inside a monitor where a process sleeps until something has changed.
- **Lost wakeup:** a call that came just before the other fell asleep, so nobody heard it.
:::

:::world{#world-classic}
- **Video on your phone:** the network fills a buffer, the player empties it. The turning circle means "consumer waits, buffer empty".
- **Printing:** programs put pages into a queue, the printer takes them out.
- **Databases:** many may read a record together, but a change needs it alone. That is readers–writers.
- **Java:** every object can be used as a monitor, with `synchronized`, `wait()` and `notify()`.
:::

All of this needs only the two operations you know. `P` subtracts and blocks if the value goes negative. `V` adds and wakes the first in line if the value is ≤ 0. If a trace surprises you, go back and do it step by step. Every number here was computed by the check script, not typed by hand.

## Where this fits

- **You can already:** use a semaphore as a lock, as a counter, and to put things in order.
- **What is still missing:** using several of them **together** without getting stuck.
- **What you get here:** the four classic problems with their code, the traps GATE hides in them (wrong order of P, lost wakeup, starvation), and monitors with a complete C program.
- **What comes next:** semaphores for the order of statements, and then deadlock (Chapter 4).

## The bounded-buffer (producer–consumer) problem

:::intuition{#pc-intuition title="The plate shelf" depth="standard"}
Write down every reason why somebody has to wait. That is the way to find the semaphores:

- The cook waits while there is **no free place** → `empty`, starts at N.
- The waiter waits while there is **no plate** → `full`, starts at 0.
- Both wait while **another hand is on the shelf** → `mutex`, starts at 1.

Three reasons, three semaphores.
:::

:::definition{#pc-problem term="The bounded-buffer problem" depth="standard"}
A shared buffer of size $N$ is filled by **producers** and drained by **consumers**. A correct solution must guarantee, in every interleaving:

1. **No overflow** — a producer never writes when the buffer is full ($0 \le \text{count} \le N$ always);
2. **No underflow** — a consumer never reads when the buffer is empty;
3. **No corruption** — buffer access itself is mutually exclusive (several producers must not write the same slot).
:::

:::definition{#pc-solution term="The semaphore solution" depth="standard"}
```
semaphore empty = N, full = 0, mutex = 1;   // counting + one lock

Producer:                     Consumer:
  repeat                        repeat
    produce an item               P(full)          // wait for a filled slot
    P(empty)                      P(mutex)         // wait for the shelf
    P(mutex)                      remove item
    put item in buffer            V(mutex)
    V(mutex)                      consume item
    V(full)                       V(empty)
```
The order inside the producer matters: **P(empty) before P(mutex)**, never the reverse.
:::

:::viz{#pc-viz spec="os-classic-problems-and-monitors-pc" mode="animate" depth="standard"}
:::

:::theorem{#pc-invariants name="Why the solution is correct" depth="standard"}
In every interleaving of the solution above:

- (i) No more than N places are ever promised: `empty + full ≤ N`, with equality whenever nobody is in the middle of a put or a take. So $0 \le \text{count} \le N$.
- (ii) At most one process is between `P(mutex)` and `V(mutex)`. So buffer access is a critical section.
- (iii) A producer blocks at `P(empty)` only when no free place is left for it, and a consumer at `P(full)` only when no filled place is. So there is no overflow and no underflow.
:::

:::proof{#pc-proof of="Why the solution is correct" depth="standard"}
`empty` starts at $N$. A producer takes one from it *before* putting an item, and a consumer gives one back *after* removing one. `full` works the other way round. While somebody is between their P and their V, that one unit is in neither counter. At all other times the two add up to $N$.

A producer passes `P(empty)` only if a free place exists for it. So count is below $N$ before it writes, and at most $N$ after. In the same way a consumer passes `P(full)` only if a filled place exists. The `mutex` makes the actual write or read exclusive. The check script has explored every interleaving of a 4-place buffer and found no violation.
:::

:::note{#pc-gate-note title="Why this matters in GATE" depth="quick"}
GATE's producer-consumer questions are fill-in-the-blank versions of this exact code (2002, 2018, IT-2004, IT-2008) or ask what breaks when you reorder it (IT-2006-cs-55). **Common mistake:** putting `P(mutex)` before `P(empty)` — that deadlocks when the buffer is full (shown next). Another: forgetting that `mutex` protects only the buffer access, not the slot counts.
:::

:::trick{#trick-empty-full title="Producer P's the big one, V's the small one" depth="standard"}
- **The producer** uses up a free place and makes a filled one: `P(empty)` … `V(full)`.
- **The consumer** does the opposite: `P(full)` … `V(empty)`.
- **Start values:** `empty = N`, `full = 0`. So the first producer passes and the first consumer waits.

*Worked use:* IT-2004's K, L, M, N are exactly this: K = P(empty), L = V(full), M = P(full), N = V(empty), option D. If a question swaps the start values, swap the names with them.
:::

### The deadlock trap: wrong P order

:::note{#pc-order title="Resource count first, data lock second" depth="quick"}
In the bounded-buffer code the two waits inside the producer are NOT interchangeable: `P(empty)` must come before `P(mutex)`. If the producer holds `mutex` and blocks on `empty` while the buffer is full, the consumer (which needs `mutex` to free a slot) blocks too — a circular wait. This is the lock-order trap GATE tests in IT-2006-cs-55.
:::

:::viz{#pcdlk-viz spec="os-classic-problems-and-monitors-pcdlk" mode="animate" depth="standard"}
:::

::::example{#ex-pc-order level="gate" title="Why P(mutex) before P(empty) deadlocks (IT-2006-cs-55 style)" depth="standard"}
Buffer full (free slots F = 0, elements E = N, mutex S = 1). Producer: `P(S); P(F); append; V(S); V(E)`. Consumer: `P(E); P(S); remove; V(S); V(F)`. Show the deadlock.

:::step{why="The producer grabs the mutex first: S goes 1 → 0, so the consumer can never pass its own P(S)."}
Producer: P(S) succeeds.
:::

:::step{why="The producer then needs a free slot, but F = 0: F goes to −1 and the producer blocks WHILE HOLDING S."}
Producer blocks holding the mutex.
:::

:::step{why="The consumer removes an item (P(E) passes, E was N), then blocks on P(S): S goes to −1. Now both are blocked: the producer waits for F, the consumer waits for S, and the only V(F) is behind the consumer's P(S)."}
Circular wait — deadlock. S = −1, F = −1.
:::

:::answer
Deadlock. Swapping the producer's two waits (P(F) before P(S)) removes the cycle; swapping the consumer's two signals (V(F) before V(S)) is harmless. Hence IT-2006-cs-55's answer is "1 only" (option A) — verified by exhaustive interleaving search in the check.
:::
::::

:::pyq{id="it-2006-cs-55" tests="pc-order,pc-solution,ex-pc-order" depth="standard"}
:::

:::trap{#trap-order title="The lock-order rule" depth="standard"}
Never take a lock (mutex) and then block on a counting semaphore while holding it, if the process that can release the counting semaphore needs that lock. Rule: **take the counting semaphore (resource count) first, the mutex (data lock) second; release in the opposite order.** This is the same global-lock-order rule that prevents deadlock in Chapter 4.
:::

**Try it: run the shelf yourself.** A cook puts plates on the shelf, a waiter takes them. Every order of the two has been tried for you.

:::machine{#fig-buffer spec="os-03-buffer" depth="quick"}
:::

- **All in order:** nothing can go wrong. Move only the waiter: it falls asleep at `full` and wakes up when the cook says V.
- **Lock first, then wait:** the shelf has one place, and it is full. The cook sleeps with the mutex in its hand, and the waiter cannot get in to make room.
- **No mutex:** the counts are still right, but both have a hand on the shelf at once.
- **Nobody counts:** the waiter takes from an empty shelf after two moves.

### Worked examples: producer–consumer

::::example{#ex-pc-init level="easy" title="Initial values of the three semaphores" depth="quick"}
A bounded buffer of size 5 is to be shared by producers and consumers using the standard solution. What are the initial values of empty, full, mutex?

:::step{why="empty counts free slots — all 5 are free at start; full counts filled slots — none yet; mutex is a binary lock — unlocked."}
empty = 5, full = 0, mutex = 1.
:::

:::answer
empty = N, full = 0, mutex = 1. (This is the answer pattern behind 2018, IT-2004 and practice q01.)
:::
::::

::::example{#ex-pc-blocked level="easy" title="How many producers block?" depth="standard"}
Buffer size 4 (empty = 4, full = 0, mutex = 1). Five producers each run P(empty) once and then stop. How many block, and what is empty's final value?

:::step{why="The first four P(empty) take empty 4 → 3 → 2 → 1 → 0; each result is ≥ 0, so all four pass."}
Four producers pass.
:::

:::step{why="The fifth P(empty) drives empty to −1 < 0, so that producer blocks. |−1| = 1 waiter."}
One producer blocks; empty = −1.
:::

:::answer
1 blocked, empty = −1. (Same rule as the semaphores lesson: a negative value counts the wait queue.)
:::
::::

::::example{#ex-pc-trace level="medium" title="Tracing empty and full over a mixed schedule" depth="standard"}
empty = 3, full = 0, mutex = 1. Operations in order: P(empty), P(empty), V(full), P(full), V(empty), V(full). Final values of empty and full?

:::step{why="Track each op: P(empty) 3→2, P(empty) 2→1, V(full) 0→1, P(full) 1→0, V(empty) 1→2, V(full) 0→1."}
empty = 2, full = 1.
:::

:::step{why="Sanity check: empty + full = 3 = N at every step, as the invariant requires."}
Invariant holds throughout.
:::

:::answer
empty = 2, full = 1 (and empty + full = 3 = N).
:::
::::

:::viz{#pyq18-viz spec="os-classic-problems-and-monitors-pyq18" mode="animate" depth="standard"}
:::

Before the question: it tests which P/Q/R/S assignment to {empty, full} makes the code correct — revise the solution and the trick above.

:::pyq{id="cse-2018-cs-40" tests="pc-solution,trick-empty-full,pc-problem" depth="standard"}
:::

:::viz{#it04-viz spec="os-classic-problems-and-monitors-it04" mode="animate" depth="standard"}
:::

Before the question: it tests the K, L, M, N fill-in — the same producer/consumer pairing with the mutex already in place — revise the trick.

:::pyq{id="it-2004-it-65" tests="pc-solution,trick-empty-full" depth="standard"}
:::

:::viz{#it02-viz spec="os-classic-problems-and-monitors-it02" mode="animate" depth="standard"}
:::

Before each question: they test the four dotted lines (p1, p2, c1, c2) and the extra mutex for multiple producers/consumers — revise "The semaphore solution".

:::pyq{id="cse-2002-b-68-a" tests="pc-solution,pc-problem" depth="standard"}
:::

:::pyq{id="cse-2002-b-68-b" tests="pc-solution,pc-invariants" depth="standard"}
:::

:::viz{#it08-viz spec="os-classic-problems-and-monitors-it08" mode="animate" depth="standard"}
:::

Before the question: it tests what the two binary semaphores S = 1, Q = 0 guarantee about the single shared variable x — revise the ordering pattern from the semaphores lesson together with the solution here.

:::pyq{id="it-2008-it-53" tests="pc-solution,pc-problem" depth="standard"}
:::

::::example{#ex-pc-multi level="medium" title="Why one more semaphore (mutex) for multiple producers" depth="standard"}
Two producers and two consumers share a 100-slot buffer with b_empty = 100, b_full = 0 only. Both producers pass P(b_empty) and both increment the write pointer with a non-atomic read-modify-write. What goes wrong, and how does mutex = 1 fix it?

:::step{why="Both producers read the same old pointer value and both write back old+1 — one slot is written twice and one increment is lost. The buffer's internal pointers get out of step with the item counts."}
Without mutex, lost updates on the buffer pointers are possible.
:::

:::step{why="With P(mutex) around the buffer access, the read-modify-write is serialised: after 4 puts the pointer has advanced exactly 4 in every interleaving."}
With mutex, no update is lost.
:::

:::answer
The slot counts (b_empty/b_full) stay correct but the buffer's read/write pointers can lose an update; wrapping the buffer access in P(mutex)…V(mutex) makes it a critical section. Verified by interleaving exploration in the check: without mutex some run ends with the pointer at 2 after 4 puts; with mutex always 4. This is exactly 2002-b-68-b.
:::
::::

### The lost wakeup: why test-and-sleep must be atomic

:::intuition{#lost-intuition title="The sleepy messenger" depth="standard"}
Why not simply look and sleep? Follow the waiter in slow motion:

1. The waiter looks: the shelf is empty. "I will take a nap."
2. Before their eyes are closed, the cook puts down a plate and calls "Food!"
3. The waiter is not asleep yet, so nobody is woken. The call is gone.
4. The waiter falls asleep. The plate gets cold, and the cook thinks they have been told.
:::

:::definition{#pc-lost-wakeup term="Lost wakeup" depth="standard"}
A **lost wakeup** happens when a process *tests* a condition (such as `count == 0`) and then *sleeps*, in two separate steps. In between, another process changes the condition and sends its wakeup. Nobody is asleep, so it is lost. Then the first process sleeps, although the condition is no longer true. In the end both may sleep for ever.
:::

:::viz{#lost-viz spec="os-classic-problems-and-monitors-lost" mode="animate" depth="standard"}
:::

Before the question: it tests exactly this race in a size-1 buffer — revise the definition above and watch the animation.

:::pyq{id="cse-1999-b-68-b" tests="pc-lost-wakeup" depth="standard"}
:::

:::trick{#trick-atomic title="Make test-and-sleep atomic" depth="standard"}
The check and the sleep must happen under one lock, and so must the wakeup. That is exactly what a mutex with a condition variable, or a monitor, gives you.

*Worked use:* the code of 1999 has `if count == 1 then sleep` as two steps. Put the test, the sleep and the wakeup under one lock that is released *as* you fall asleep, and no wakeup can be lost.
:::

## Readers–writers

:::intuition{#rw-intuition title="The library reading room" depth="standard"}
The second classic. A timetable hangs on the wall. Fifty people can read it at the same time, and nobody disturbs anybody. But when it is being changed, nobody should read half of the old and half of the new one.

A plain lock would work, but then only one person could *read* at a time. That is a pity. And a second question comes up: if readers and a writer are both waiting, who goes first?
:::

:::definition{#rw-problem term="The readers–writers problem" depth="standard"}
A shared object (a file, a database) is used by **readers**, of whom many may be inside, and **writers**, who must be alone. A correct solution guarantees:

- (i) no reader overlaps a writer;
- (ii) no writer overlaps a writer. Readers may overlap freely.

It may also be **fair**, so that neither side starves. The two classic solutions differ in just this.
:::

### First solution: reader priority

:::definition{#rw-first term="First readers–writers solution (readers have priority)" depth="standard"}
```
semaphore mutex = 1, wrt = 1;   int readcount = 0;

Reader:                          Writer:
  P(mutex)                         P(wrt)
  readcount++                      write
  if readcount == 1: P(wrt)        V(wrt)
  V(mutex)
  ... read ...
  P(mutex)
  readcount--
  if readcount == 0: V(wrt)
  V(mutex)
```
`mutex` protects `readcount`; `wrt` is held by the **first** reader until the **last** one leaves. Hence a writer waits while any reader is active, but new readers are never blocked by a waiting writer.
:::

:::viz{#rw-viz spec="os-classic-problems-and-monitors-rw" mode="animate" depth="standard"}
:::

:::note{#rw-gate-note title="Why this matters in GATE" depth="quick"}
IT-2007-cs-56 asks for the four missing statements S1–S4 of exactly this code; 2000-b-20 asks for the busy-wait variant's boxes and whether writers starve. **Common mistake:** placing `signal(mutex)` at S1 — that releases the readcount lock before the writer is blocked, so the writer is never excluded.
:::

:::viz{#pyq07-viz spec="os-classic-problems-and-monitors-pyq07" mode="animate" depth="standard"}
:::

Before the question: it tests S1–S4 in the reader protocol — revise the first solution above; the animation walks each option.

:::pyq{id="it-2007-cs-56" tests="rw-first,rw-problem" depth="standard"}
:::

:::viz{#pyq00-viz spec="os-classic-problems-and-monitors-pyq00" mode="animate" depth="standard"}
:::

Before each question: they test the single-mutex busy-wait variant — the three boxes, and whether writers can starve — revise the first solution and the starvation note below.

:::pyq{id="cse-2000-b-20-a" tests="rw-first,rw-starve" depth="standard"}
:::

:::pyq{id="cse-2000-b-20-b" tests="rw-starve,rw-first" depth="standard"}
:::

:::definition{#rw-starve term="Writer starvation in the first solution" depth="standard"}
Because a new reader is admitted whenever `wrt` is free (i.e. whenever no reader is inside), a continuous stream of readers keeps `readcount > 0` forever, and a waiting writer never gets `wrt`. Verified by exhaustive exploration: an outcome exists in which the writer's write happens only after all readers finished. **The first solution is correct but unfair to writers.**
:::

### Second solution: writer priority (fair)

:::definition{#rw-second term="Second readers–writers solution (writers have priority)" depth="standard"}
Add a semaphore `wtry = 1` and a counter `wwait`.

- A reader does `P(wtry)` before touching `readcount`, and `V(wtry)` right after.
- A writer does `P(wtry); wwait++; P(wrt); wwait--; V(wtry); write; V(wrt)`. It *keeps* `wtry` while it waits for the last reader.
- So once a writer waits, no **new** reader can start. Readers who are already inside finish. Writers can no longer be starved by a stream of readers.
:::

:::viz{#rw2-viz spec="os-classic-problems-and-monitors-rw2" mode="animate" depth="standard"}
:::

::::example{#ex-rw-count level="easy" title="readcount with three concurrent readers" depth="standard"}
Three readers are inside the read section of the first solution. What is readcount, and who holds wrt?

:::step{why="Each reader incremented readcount under mutex; the first one (readcount became 1) also did P(wrt)."}
readcount = 3, wrt is held (value 0) by the group via the first reader.
:::

:::answer
readcount = 3; wrt is locked until the last reader decrements readcount to 0 and runs V(wrt). (Practice q13.)
:::
::::

::::example{#ex-rw-writer-waits level="medium" title="When does the writer get in?" depth="standard"}
Two readers are inside (readcount = 2) and a writer arrives. When can the writer start writing?

:::step{why="The writer's P(wrt) blocks because the first reader holds wrt."}
Not while any reader is inside.
:::

:::step{why="Only when readcount drops to 0 does the last reader run V(wrt), waking the writer."}
Exactly when the last reader leaves.
:::

:::answer
When readcount becomes 0 — the writer waits for the current batch of readers to drain, and (first solution) new readers may keep arriving before it.
:::
::::

::::example{#ex-rw-second level="medium" title="Why wtry stops writer starvation" depth="standard"}
In the second solution, a writer is waiting (wwait = 1) and a fresh reader arrives. What happens?

:::step{why="The reader's first action is P(wtry), but the writer holds wtry from its P(wtry) until after it grabs wrt."}
The fresh reader blocks on wtry.
:::

:::step{why="So no new readers join while a writer waits; the current readers drain, the writer writes, and only then do fresh readers proceed."}
The writer is guaranteed to run after the current batch.
:::

:::answer
The fresh reader waits — wtry is the writer-priority gate. Verified by exploration: no deadlock, and the writer never waits behind an unbounded stream of readers.
:::
::::

:::trick{#trick-rw title="Readers-writers in one breath" depth="standard"}
First solution: `mutex` guards `readcount`, `wrt` is taken by the first reader (readcount == 1) and released by the last (readcount == 0) — readers win, writers may starve. Second solution: add `wtry` so a waiting writer blocks new readers — writers win. Worked use: IT-2007's S1..S4 = wait(wrt), signal(mutex), wait(mutex), signal(wrt) — option C.
:::

## Dining philosophers

:::intuition{#dp-intuition title="Five plates, five forks" depth="standard"}
The third classic. Five people sit round a table, with one fork between every two plates. To eat, you need **both** forks beside your plate. Each takes the left one first. If all five do that at the same moment, all forks are taken, and everybody waits for the right one. Nobody ever eats.

It is a picture of any program in which each process needs two things at once.
:::

:::definition{#dp-problem term="The dining-philosophers problem" depth="standard"}
$N$ philosophers $P_0 \dots P_{N-1}$ sit in a ring; philosopher $P_i$ has fork $f_i$ at the left and fork $f_{(i+1) \bmod N}$ at the right. Each philosopher alternates thinking and eating; eating requires both adjacent forks, held exclusively. A correct solution must guarantee **deadlock freedom** (some philosopher can always eventually eat) and mutual exclusion on each fork. Starvation freedom is a stronger, separate property.
:::

:::definition{#dp-deadlock term="The naive solution and its deadlock" depth="standard"}
```
// each fork f[i] is a binary semaphore, initialised to 1
P_i:  repeat
         think
         P(f[i])          // left fork
         P(f[(i+1)%N])    // right fork
         eat
         V(f[i]); V(f[(i+1)%N])
```
If all five execute the first P simultaneously, every fork is held and every philosopher blocks on the second P: a **circular wait** — deadlock. Verified by exhaustive exploration of all interleavings.
:::

:::viz{#dp-viz spec="os-classic-problems-and-monitors-dp" mode="animate" depth="standard"}
:::

:::definition{#dp-fixes term="Deadlock-free fixes" depth="standard"}
Any rule that breaks the circular wait works:

- **Asymmetric solution:** one particular philosopher picks up the RIGHT fork first, all others left first (GATE 1996's option C).
- **Resource hierarchy:** number the forks 0…N−1 and always take the LOWER-numbered fork first (the highest-numbered philosopher then takes fork 0 before fork N−1, breaking the ring).
- **Waiter / capacity limit:** a semaphore allows at most N−1 philosophers to try for forks at once.
- **Monitor:** the whole table is a monitor; a philosopher eats only when both forks are free (checked atomically — see the monitor section).
:::

:::viz{#dpfix-viz spec="os-classic-problems-and-monitors-dpfix" mode="animate" depth="standard"}
:::

**Try it: sit at the table.** Tap a plate to move that philosopher. Can you get all of them stuck?

:::machine{#fig-diners spec="os-03-diners" depth="quick"}
:::

- **All take the left fork first:** let each take one fork. Then everybody waits for the next one, all round the table.
- **One takes the right first:** P4 and P0 now want the same fork first, so one of them waits with empty hands. The circle cannot close.
- **One seat stays empty:** with four at the table and five forks, somebody always gets two.
- **One at a time picks up:** a mutex guards the picking up. It is safe, but one who waits for a fork also stops the others from reaching.
- With five forks at most **two** can eat at the same time, whatever the rule.

:::viz{#pyq96-viz spec="os-classic-problems-and-monitors-pyq96" mode="animate" depth="standard"}
:::

Before the question: it tests which rule avoids deadlock — revise "Deadlock-free fixes"; each option was simulated exhaustively.

:::pyq{id="cse-1996-a-44" tests="dp-fixes,dp-deadlock" depth="standard"}
:::

::::example{#ex-dp-hierarchy level="medium" title="Resource hierarchy on the fork ring" depth="standard"}
Forks are numbered 0–4. The rule: always pick up the lower-numbered fork first. Show the deadlock state is unreachable.

:::step{why="In the deadlock state every philosopher holds exactly one fork and waits for another. Consider the philosopher holding the HIGHEST-numbered fork, fork 4 (held by P3)."}
P3 holds f4.
:::

:::step{why="By the rule, P3 must have acquired its lower fork f3 BEFORE f4. So in any hold-one-wait-one state, P3 holds f3 too — it is not waiting; contradiction with 'everyone waits'."}
Not everyone can be waiting: the cycle is broken.
:::

:::answer
No circular wait can form, hence no deadlock. (Same reasoning as the asymmetric fix — both remove the cycle.)
:::
::::

::::example{#ex-dp-waiter level="medium" title="The waiter solution" depth="standard"}
A semaphore `room` initialised to 4 guards entry: each philosopher does P(room) before taking any fork and V(room) after releasing both. Why does this prevent deadlock?

:::step{why="With at most 4 philosophers competing for 5 forks, at least one fork is always free... more precisely, the pigeonhole argument: 4 philosophers can hold at most 4 forks, so some philosopher can always get a second fork."}
At most 4 in the competition → at least one can eat.
:::

:::answer
At most N−1 = 4 philosophers may hold forks at once, so the all-holding-one state (which needs 5) is unreachable — no circular wait, no deadlock.
:::
::::

:::trap{#trap-dp-starve title="Deadlock-free is not starvation-free" depth="standard"}
GATE 1996 asks for a solution that **avoids deadlock** — option C qualifies even though a philosopher could in principle starve under an adversarial schedule. Don't over-read the question: answer what is asked (deadlock), not what you wish was asked (fairness).
:::

## The sleeping barber

:::intuition{#barber-intuition title="The barber shop with three chairs" depth="standard"}
The fourth classic adds something new: people who **leave**.

- A barber sleeps in the chair when nobody is there. The first customer wakes the barber.
- Later customers sit on the waiting chairs.
- If all chairs are taken, a customer goes away again.

A server does the same: it works, it queues a few requests, and it turns others away when the queue is full. We need three semaphores and a counter.
:::

:::definition{#barber-problem term="The sleeping-barber problem" depth="standard"}
One barber, a barber chair, and $C$ waiting chairs. Semaphores: `customers` = 0 (counts waiting customers), `barbers` = 0 (the barber is ready), `mutex` = 1 (protects `waiting`). 

```
Barber:                     Customer:
  repeat                      P(mutex)
    P(customers)              if waiting < C:
    P(mutex)                    waiting++; V(mutex)
    waiting--                   V(customers)      // wake the barber
    V(mutex)                    P(barbers)        // wait for the haircut
    cut hair                    get haircut
    V(barbers)                else:
  forever                       V(mutex); leave   // no chair: go away
```
:::

:::viz{#barb-viz spec="os-classic-problems-and-monitors-barb" mode="animate" depth="standard"}
:::

:::note{#barber-gate-note title="Why this matters in GATE" depth="quick"}
The barber is the model for any bounded-capacity waiting system (print queue, connection pool). **Common mistake:** letting a customer block when the chairs are full instead of turning away — that can deadlock the barber (he waits for a customer who waits for a chair). The `if waiting < C` test under `mutex` is what makes the decision atomic.
:::

::::example{#ex-barber-full level="easy" title="Chairs full: customers turned away" depth="standard"}
C = 2 chairs, barber busy with one customer, and 5 customers arrive one after another. How many are turned away?

:::step{why="Each arriving customer holds mutex while testing waiting < 2: the first two increment waiting to 1 and 2 and sit down; the rest see waiting == 2 and leave."}
2 sit, 3 turned away.
:::

:::answer
3 turned away (haircuts possible from the 2 seated + the one in the chair). Verified by a deterministic run in the check: turned_away = 3, waiting never exceeds 2.
:::
::::

::::example{#ex-barber-sleep level="medium" title="Why the barber never misses a customer" depth="standard"}
The barber finishes a haircut and loops to P(customers). A customer arrives just after. Why no lost wakeup?

:::step{why="customers is a counting semaphore: the customer's V(customers) increments it even if the barber is not yet waiting; the barber's next P(customers) then passes immediately."}
The count remembers the arrival.
:::

:::answer
Unlike the test-then-sleep code of 1999, the semaphore count makes the wakeup persistent — V before P is fine with semaphores (that is their advantage over raw sleep/wakeup).
:::
::::

## Monitors and condition variables

:::intuition{#mon-intuition title="The one-door office" depth="standard"}
All these solutions are fragile. One forgotten V, or two P in the wrong order, and the program hangs. Could the *language* take care of the lock?

- A **monitor** is an office with one door. Only one person is inside, automatically.
- If what you need is not there yet, you go to a waiting corner (**condition variable**) and fall asleep. In the same moment the door opens for the next person.
- Whoever changes something calls into the corner (**signal**) and wakes one.
:::

:::definition{#mon-def term="Monitor" depth="standard"}
A **monitor** is a language-level construct (a module with `monitor` keyword in Pascal-family languages, a `synchronized` class in Java) that bundles:

- **private shared data** (the buffer, the counters) — reachable only through the monitor's procedures;
- **mutual exclusion by default** — at most one process is executing inside the monitor at any moment (an implicit `mutex`);
- **condition variables** — variables of type `condition` with two operations: `x.wait()` (atomically release the monitor lock and park the caller in x's queue) and `x.signal()` (wake one process in x's queue, if any).
:::

:::viz{#mon-viz spec="os-classic-problems-and-monitors-mon" mode="animate" depth="standard"}
:::

:::definition{#mon-wait-signal term="x.wait and x.signal" depth="standard"}
- `x.wait()`: the caller is suspended, the monitor lock is released **atomically** (same instant), and the caller joins x's wait queue. When later woken and re-scheduled, it re-acquires the lock before returning.
- `x.signal()`: if x's queue is non-empty, one waiter is woken (made runnable); otherwise it is a no-op. The signaler stays inside the monitor.
- Because a woken process may find the condition changed again by the time it re-enters, the canonical usage is **`while (condition) x.wait();`** — a while loop, not an if.
:::

:::definition{#mon-semantics term="Signal-and-wait vs signal-and-continue" depth="standard"}
The two classic semantics differ in **who runs after x.signal()**:

- **Signal-and-wait (Hoare):** the signaler is immediately suspended and the woken process runs next, still inside the monitor. The condition is guaranteed to hold when the woken process resumes, so an `if` suffices.
- **Signal-and-continue (Mesa — used by Java, POSIX pthreads, xv6):** the signaler continues to run; the woken process becomes runnable but must compete for the monitor lock. The condition may have changed again, so `while` loops are mandatory.

GATE's convention: when a question asks "after x.signal(), who executes next?", Hoare ⇒ the signalled process; Mesa ⇒ the signaler. When it asks about the implementation with semaphores (IT-2006-cs-57), it is the Hoare hand-over via the `next` semaphore.
:::

:::viz{#mon2-viz spec="os-classic-problems-and-monitors-mon2" mode="animate" depth="standard"}
:::

::::example{#ex-mon-buffer level="medium" title="Bounded buffer as a monitor" depth="standard"}
Write the producer-consumer problem as a monitor with two condition variables.

:::step{why="The buffer and count are private to the monitor; exclusion is automatic, so no explicit mutex in the code."}
monitor BoundedBuffer: buffer[N], count, not_full, not_empty.
:::

:::step{why="The producer waits while the buffer is full — in a while loop (Mesa), because a woken producer cannot assume a slot is still free."}
producer: while (count == N) not_full.wait();  put; count++; not_empty.signal();
:::

:::step{why="The consumer mirrors: waits while empty, removes, signals not_full."}
consumer: while (count == 0) not_empty.wait();  get; count--; not_full.signal();
:::

:::answer
The monitor version is 6 lines with NO semaphores and NO explicit lock — the compiler adds the mutex, and wait/signal handle the queues. This is why monitors are said to remove the whole class of P/V-ordering bugs.
:::
::::

::::example{#ex-mon-hoare level="gate" title="Who runs after signal? (Hoare vs Mesa)" depth="standard"}
P1 is inside the monitor and has called x.wait; P2 enters and executes x.signal. Under (a) Hoare, (b) Mesa, which process runs next?

:::step{why="Hoare's signal-and-wait transfers control immediately: P2 is suspended, P1 (the woken process) runs next, inside the monitor, with the condition still true."}
(a) P1 runs next.
:::

:::step{why="Mesa's signal-and-continue lets P2 finish its procedure; P1 becomes runnable but must re-acquire the monitor lock, so P2 runs next."}
(b) P2 runs next.
:::

:::answer
(a) Hoare: the signalled process P1. (b) Mesa: the signaler P2 continues. This exact distinction is what monitor-semantics questions test.
:::
::::

### Implementing a monitor with semaphores (IT-2006-cs-57)

:::definition{#mon-impl term="Compiling wait/signal to semaphores" depth="standard"}
The standard compilation (Hoare-style hand-over) uses, per condition variable x, a semaphore `x_sem = 0` plus a counter `x_count`, and one shared semaphore `next = 0` with counter `next_count`:

- every monitor procedure becomes `P(mutex); body; if (next_count > 0) V(next); else V(mutex);`
- `x.wait` becomes `x_count++; if (next_count > 0) V(next); else V(mutex); E1; x_count--;` where **E1 = P(x_sem)** — the waiter sleeps on x_sem after releasing the monitor lock;
- `x.signal` becomes `if (x_count > 0) { next_count++; E2; P(next); next_count--; }` where **E2 = V(x_sem)** — wake one sleeper, then park on `next` until the woken process exits and does `V(next)`.
:::

:::viz{#py57-viz spec="os-classic-problems-and-monitors-py57" mode="animate" depth="standard"}
:::

Before the question: it tests E1/E2 in exactly this compilation — revise the definition above; the animation simulates each candidate as a real 1-slot buffer monitor.

:::pyq{id="it-2006-cs-57" tests="mon-impl,mon-wait-signal" depth="standard"}
:::

:::trick{#trick-monitor-impl title="x_sem is the sleeping pill" depth="standard"}
A process that waits always sleeps on the condition's own semaphore, `x_sem`, and the one who signals wakes it there. `next` only hands over the monitor's lock.

*Worked use:* IT-2006-cs-57 has the answer D: E1 = P(x_sem), E2 = V(x_sem). The check script runs it as a working monitor for a buffer with one place. The other three options deadlock or lose wakeups.
:::

::::example{#ex-mon-why-while level="medium" title="Why wait must be in a while loop (Mesa)" depth="standard"}
Under Mesa semantics, P1 executes `if (buffer full) not_full.wait();` (an if, not a while) and P2 signals not_full but then a third process P3 enters first and fills the buffer again. What happens to P1?

:::step{why="P1 wakes, re-acquires the lock after P3 leaves, and proceeds with an if — but the buffer is full again."}
P1 writes into a full buffer — overflow.
:::

:::answer
Overflow: the condition was true when P1 waited but false when it resumed. Hence `while (buffer full) not_full.wait();`. (Under Hoare semantics an if would suffice — that is the semantic difference made concrete.)
:::
::::

## The same problems in real code: pthreads

Semaphores in exam pseudocode become `pthread_mutex_t` and `pthread_cond_t` in real C. Three complete programs; each is compiled with `gcc -Wall -Werror -pthread` and its exact output asserted in the check script.

**1. Bounded buffer with a mutex and two condition variables** (the monitor pattern, by hand): 3 producers × 4 items into a 5-slot buffer, 2 consumers drain it; the final line is exact because the counts are deterministic:

```c
#include <stdio.h>
#include <pthread.h>

#define N 5
#define PRODUCERS 3
#define PER_PRODUCER 4
#define TOTAL (PRODUCERS * PER_PRODUCER)

int buf[N], count = 0, next_item = 0, consumed = 0;
pthread_mutex_t mtx = PTHREAD_MUTEX_INITIALIZER;
pthread_cond_t not_full = PTHREAD_COND_INITIALIZER;
pthread_cond_t not_empty = PTHREAD_COND_INITIALIZER;

void *producer(void *arg) {
    for (int i = 0; i < PER_PRODUCER; i++) {
        pthread_mutex_lock(&mtx);
        while (count == N)
            pthread_cond_wait(&not_full, &mtx);
        buf[count++] = next_item++;
        pthread_cond_signal(&not_empty);
        pthread_mutex_unlock(&mtx);
    }
    return NULL;
}

void *consumer(void *arg) {
    for (;;) {
        pthread_mutex_lock(&mtx);
        while (count == 0 && consumed < TOTAL)
            pthread_cond_wait(&not_empty, &mtx);
        if (count == 0 && consumed >= TOTAL) {
            pthread_mutex_unlock(&mtx);
            break;
        }
        int item = buf[--count];
        consumed++;
        pthread_cond_signal(&not_full);
        pthread_mutex_unlock(&mtx);
        (void)item;
    }
    return NULL;
}

int main(void) {
    pthread_t p[PRODUCERS], c[2];
    for (int i = 0; i < PRODUCERS; i++) pthread_create(&p[i], NULL, producer, NULL);
    for (int i = 0; i < 2; i++) pthread_create(&c[i], NULL, consumer, NULL);
    for (int i = 0; i < PRODUCERS; i++) pthread_join(p[i], NULL);
    /* wake any consumer still waiting once all items are produced */
    pthread_mutex_lock(&mtx);
    pthread_cond_broadcast(&not_empty);
    pthread_mutex_unlock(&mtx);
    for (int i = 0; i < 2; i++) pthread_join(c[i], NULL);
    printf("produced=%d consumed=%d count=%d\n", TOTAL, consumed, count);
    return 0;
}
```

```text
produced=12 consumed=12 count=0
```

Note the `while (count == N)` around `pthread_cond_wait` — Mesa semantics, exactly as derived above. `pthread_cond_wait` releases `mtx` atomically with the sleep, which is the fix for the 1999 lost wakeup.

**2. Dining philosophers with the asymmetric fix** — philosopher 0 takes the right fork first; every philosopher eats 3 times:

```c
#include <stdio.h>
#include <pthread.h>

#define N 5
#define MEALS 3

pthread_mutex_t fork_m[N];
int meals_eaten[N];

void *philosopher(void *arg) {
    int i = *(int *)arg;
    int left = i, right = (i + 1) % N;
    for (int m = 0; m < MEALS; m++) {
        /* deadlock-free fix: philosopher 0 picks up the right fork first */
        if (i == 0) {
            pthread_mutex_lock(&fork_m[right]);
            pthread_mutex_lock(&fork_m[left]);
        } else {
            pthread_mutex_lock(&fork_m[left]);
            pthread_mutex_lock(&fork_m[right]);
        }
        meals_eaten[i]++;
        pthread_mutex_unlock(&fork_m[left]);
        pthread_mutex_unlock(&fork_m[right]);
    }
    return NULL;
}

int main(void) {
    pthread_t t[N];
    int id[N];
    for (int i = 0; i < N; i++) {
        pthread_mutex_init(&fork_m[i], NULL);
        id[i] = i;
    }
    for (int i = 0; i < N; i++) pthread_create(&t[i], NULL, philosopher, &id[i]);
    for (int i = 0; i < N; i++) pthread_join(t[i], NULL);
    int total = 0;
    for (int i = 0; i < N; i++) total += meals_eaten[i];
    printf("meals=%d\n", total);
    return 0;
}
```

```text
meals=15
```

**3. Readers–writers with a POSIX rwlock** — 3 readers × 10 reads, 2 writers × 5 writes:

```c
#include <stdio.h>
#include <pthread.h>

pthread_rwlock_t rw;
int data = 0, reads = 0, writes = 0;

void *reader(void *arg) {
    for (int i = 0; i < 10; i++) {
        pthread_rwlock_rdlock(&rw);
        volatile int v = data;
        (void)v;
        pthread_rwlock_unlock(&rw);
        __sync_fetch_and_add(&reads, 1);
    }
    return NULL;
}

void *writer(void *arg) {
    for (int i = 0; i < 5; i++) {
        pthread_rwlock_wrlock(&rw);
        data++;
        pthread_rwlock_unlock(&rw);
        __sync_fetch_and_add(&writes, 1);
    }
    return NULL;
}

int main(void) {
    pthread_t r[3], w[2];
    pthread_rwlock_init(&rw, NULL);
    for (int i = 0; i < 3; i++) pthread_create(&r[i], NULL, reader, NULL);
    for (int i = 0; i < 2; i++) pthread_create(&w[i], NULL, writer, NULL);
    for (int i = 0; i < 3; i++) pthread_join(r[i], NULL);
    for (int i = 0; i < 2; i++) pthread_join(w[i], NULL);
    printf("reads=%d writes=%d data=%d\n", reads, writes, data);
    return 0;
}
```

```text
reads=30 writes=10 data=10
```

`pthread_rwlock_rdlock` admits many readers; `wrlock` is exclusive — the readers–writers problem in one library call.

## GATE questions on this lesson

:::table{#radar title="GATE radar: classic problems and monitors" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 12 (1996, 1999, 2000 ×2, 2002 ×2, 2018, IT-2004, IT-2006 ×2, IT-2007, IT-2008) |
| Marks | 10 two-mark (MCQ/DESC), 2 three/five-mark DESC (1999, 2000) |
| Pattern 1 | Fill-in-the-blanks semaphore code for producer-consumer: 2002 ×2, 2018, IT-2004, IT-2008 |
| Pattern 2 | Deadlock from a wrong P order in producer-consumer: IT-2006-cs-55 |
| Pattern 3 | The lost wakeup in test-then-sleep code: 1999 |
| Pattern 4 | Readers-writers fill-in (S1..S4) and starvation: IT-2007, 2000 ×2 |
| Pattern 5 | Dining philosophers deadlock-free fix: 1996 |
| Pattern 6 | Monitor wait/signal implemented with semaphores (E1/E2): IT-2006-cs-57 |
| What examiners test | initial values empty=N/full=0/mutex=1; mutex taken INSIDE the counting semaphores; test-and-sleep must be atomic; first RW solution starves writers; one reversed philosopher breaks the cycle; x.wait sleeps on x_sem, x.signal wakes it |
:::

Each question below says what it tests and which part to revise; every one is also embedded with its solution at the point where it belongs above.

**Producer-consumer fill-in and assignments** — revise "The semaphore solution" and the empty/full trick:

:::pyq{id="cse-2002-b-68-a" tests="pc-solution,pc-problem" depth="standard"}
:::

:::pyq{id="cse-2002-b-68-b" tests="pc-solution,pc-invariants" depth="standard"}
:::

:::pyq{id="cse-2018-cs-40" tests="pc-solution,trick-empty-full" depth="standard"}
:::

:::pyq{id="it-2004-it-65" tests="pc-solution,trick-empty-full" depth="standard"}
:::

:::pyq{id="it-2008-it-53" tests="pc-solution,pc-problem" depth="standard"}
:::

**Deadlock from wrong P order** — revise "The deadlock trap":

:::pyq{id="it-2006-cs-55" tests="pc-order,pc-solution" depth="standard"}
:::

**Lost wakeup** — revise "The lost wakeup":

:::pyq{id="cse-1999-b-68-b" tests="pc-lost-wakeup" depth="standard"}
:::

**Readers-writers** — revise "First solution" and "Second solution":

:::pyq{id="it-2007-cs-56" tests="rw-first,rw-problem" depth="standard"}
:::

:::pyq{id="cse-2000-b-20-a" tests="rw-first,rw-starve" depth="standard"}
:::

:::pyq{id="cse-2000-b-20-b" tests="rw-starve,rw-first" depth="standard"}
:::

**Dining philosophers** — revise "Deadlock-free fixes":

:::pyq{id="cse-1996-a-44" tests="dp-fixes,dp-deadlock" depth="standard"}
:::

**Monitor implemented with semaphores** — revise "Compiling wait/signal to semaphores":

:::pyq{id="it-2006-cs-57" tests="mon-impl,mon-wait-signal" depth="standard"}
:::

## Practice

Our own questions in GATE formats:

:::practice{id="nx-os-03-04-q01" depth="standard"}
:::

:::practice{id="nx-os-03-04-q02" depth="standard"}
:::

:::practice{id="nx-os-03-04-q03" depth="standard"}
:::

:::practice{id="nx-os-03-04-q04" depth="standard"}
:::

:::practice{id="nx-os-03-04-q05" depth="standard"}
:::

:::practice{id="nx-os-03-04-q06" depth="standard"}
:::

:::practice{id="nx-os-03-04-q07" depth="standard"}
:::

:::practice{id="nx-os-03-04-q08" depth="standard"}
:::

:::practice{id="nx-os-03-04-q09" depth="standard"}
:::

:::practice{id="nx-os-03-04-q10" depth="standard"}
:::

:::practice{id="nx-os-03-04-q11" depth="standard"}
:::

:::practice{id="nx-os-03-04-q12" depth="standard"}
:::

:::practice{id="nx-os-03-04-q13" depth="standard"}
:::

:::practice{id="nx-os-03-04-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Bounded buffer:** `empty = N`, `full = 0`, `mutex = 1`; producer `P(empty); P(mutex); put; V(mutex); V(full)`, consumer mirrors. Invariant `empty + full = N`; **take the counting semaphore before the mutex** or you deadlock (IT-2006-cs-55).
- **Lost wakeup:** test-then-sleep in separate steps loses wakeups (1999) — the check and the sleep must be atomic (mutex + condition variable).
- **Readers–writers:** first solution (mutex guards readcount, wrt taken by first reader / released by last) starves writers; second solution adds `wtry` for writer priority. IT-2007's S1..S4 = wait(wrt), signal(mutex), wait(mutex), signal(wrt).
- **Dining philosophers:** naive left-first deadlocks (circular wait); any cycle-breaker works — one reversed philosopher (1996-C), resource hierarchy (lower fork first), or a waiter limiting to N−1.
- **Sleeping barber:** `customers`, `barbers`, `mutex` + a capacity test under mutex; full chairs → turn away, never block.
- **Monitors:** private data + implicit exclusion + condition variables. `x.wait()` releases the lock atomically and parks; `x.signal()` wakes one. Hoare (signal-and-wait): woken runs next; Mesa (signal-and-continue): signaler continues — so wait in a `while` loop. Semaphore implementation: E1 = P(x_sem), E2 = V(x_sem), with `next` handing over the lock (IT-2006-cs-57, option D).
- **Real code:** pthreads mutex + condition variables for the buffer, mutexes for philosophers, `pthread_rwlock` for readers-writers — all compiled and run in the check.
:::
