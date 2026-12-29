---
id: critical-section
subject: os
chapter: synchronisation
title: "Race conditions and the critical-section problem"
order: 1
prerequisites: []
pyq_topics: [os/sync]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every interleaving, final value, property witness and PYQ key is computed by content/gate-notes/_checks/os/oslib_c3_01.py and re-checked in content/gate-notes/_checks/os/ch3_l01_critical-section.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 6 (6.1 background: the producer–consumer shared counter; 6.2 the critical-section problem: the three requirements; 6.3 Peterson's solution; the entry/exit sections)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.3 (interprocess communication, race conditions) and Section 2.4.1 (critical regions and the four conditions)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 5 (5.1 principles of concurrency: race conditions; 5.2 mutual exclusion: the requirements and software approaches — strict alternation, flags)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 26 (concurrency: the shared counter and why locks are needed) and Chapter 27 (locks and the critical section)."
  - "Hailperin, Operating Systems and Middleware, Chapter 4 (concurrency and the critical-section problem, CC BY-SA)."
  - "POSIX / Linux man pages for fork, mmap, pthread_mutex (the two C programs below, re-run with gcc in the check)."
  - "PYQs: src/gate/questions.json (12 questions, 1991–2024, ids in the GATE radar) with the verified solutions in src/gate/solutions; every key re-derived in ch3_l01_critical-section.py."
updated: "2026-12-03"
---

One seat is left in the bus, seat 14. Two people press "Book" at the same second, on two phones. Both see "Booked". The next morning two people stand in front of one seat.

The program had no wrong line in it. It checked that the seat was free, and then booked it. The mistake lies *between* the two lines, where nobody looked. This chapter is about that small gap.

:::why{#why-critical-section}
- **The problem:** two processes use the same data at the same time, and sometimes the result is wrong. Not always, which makes it worse.
- **The obvious way:** write each program correctly, and test it well.
- **Where it hurts:** each program *is* correct when it runs alone. The error appears only if the CPU switches at one unlucky moment, perhaps once in a million runs.
- **The idea:** mark the lines that must not be mixed, call them a **critical section**, and let only one process in at a time.
:::

:::viz{#story-seat-viz spec="os-story-seat" mode="animate"}
:::

:::terms{#terms-critical-section}
- **Shared variable:** a place in memory that more than one process uses.
- **Load, add, store:** what the CPU really does for `x = x + 1`: fetch the value, calculate, write it back.
- **Atomic:** cannot be divided. Nobody can come in between.
- **Interleaving:** the order in which the instructions of several processes get mixed.
- **Race condition:** the result depends on that order.
- **Entry and exit section:** the lines before and after the critical section, which open and close the door.
:::

:::world{#world-critical-section}
- **Bank accounts:** two payments at the same moment both read the old balance. Without protection, one of them disappears.
- **A counter of visitors or likes:** two people add 1 and the number grows by only 1.
- **Shared documents:** two people save the same file, and the last one wipes out the other's work.
- **Not needed:** if everybody only *reads*, or everybody has their own copy, nothing can go wrong.
:::

**The path.** We go slowly from the accident to the rules:

1. Look inside `x = x + 1` and find the gap.
2. Name the dangerous lines: the critical section.
3. Say exactly what a good door must do. There are **three requirements**.
4. Test the first ideas everybody has, and see which requirement each one breaks. This is what GATE asks.

## Where this fits

- **You can already:** say how processes take turns on a CPU, and that a timer can stop one at any moment.
- **What is still missing:** what this does to data that two of them share.
- **What comes next:** working doors (Peterson, hardware instructions, locks), then semaphores, the classic problems and monitors. All of them must meet the three requirements from this lesson.

Keep one picture of the CPU in mind for the whole chapter:

- On one CPU, "at the same time" means the scheduler switches quickly: a few instructions of one process, then a few of another.
- The switch can come after **any** instruction. A time slice ends, a device finishes.
- You cannot foresee it, and you cannot forbid it from inside a normal program.

So whoever thinks "my three instructions will surely run together" is wrong. Every race condition begins with that thought.

## Shared variables and interleaving

:::intuition{#shared-intuition title="One notebook, many hands" depth="standard"}
Think of a notebook on a shared desk. Anyone may read the page, and anyone may write on it. Two processes that use it "at the same time" are **interleaved**: a few instructions of one, then a few of the other.

The mix can be different on every run. So the last number in the notebook can also be different on every run, although nobody changed the program.
:::

:::definition{#shared-def term="Shared variable, concurrency, interleaving" depth="standard"}
- A variable is **shared** if more than one process accesses it and at least one access is a write.
- Processes that are in progress at the same time are **concurrent**. On a single CPU their instructions are **interleaved** by the scheduler.
- One particular order is called an **interleaving** (or schedule).
- Each single machine instruction is **atomic**: on one CPU it runs to its end and cannot be interrupted halfway.
:::

:::definition{#race-def term="Race condition" depth="standard"}
A **race condition** exists when the final result of a computation depends on the relative speed or interleaving of the concurrent processes — i.e. on which interleaving the scheduler happened to pick. If different interleavings give different results, the shared variable is being raced on.
:::

**Why it matters in GATE:** GATE 1998 asks for the name of exactly this phenomenon (answer: race condition). *Common mistake:* thinking a race needs two CPUs — on one CPU the interleaving is still chosen by the scheduler, so the race is still there.

### Worked examples

::::example{#ex-shared-1 level="easy" title="Which variables are shared?" depth="quick"}
Process P1 computes `x = a + b` into its own local variable `x`; process P2 computes `y = a + c` into its own local `y`. Both read the global `a`. Is there a race?

:::step{why="A race needs a shared variable with at least one write. x and y are each written by exactly one process, and a is only read."}
No. Reading a shared variable concurrently is harmless; only a write racing with another access (read or write) corrupts data.
:::

:::answer
No race. The shared `a` is read-only here; local variables are never shared.
:::
::::

::::example{#ex-shared-2 level="easy" title="Counting the interleavings" depth="quick"}
Process P runs 3 statements and process Q runs 3 statements. In how many orders can the scheduler interleave them, if each process's own statements must stay in order?

:::step{why="Choose which 3 of the 6 total positions belong to P; Q fills the rest. The order inside each process is fixed."}
C(6,3) = 6! / (3! · 3!) = 20.
:::

:::answer
20 interleavings. With n statements each it is C(2n, n); with three processes of 3 statements each it is 9!/(3!·3!·3!) = 1680. This count is the basis of several GATE numeric questions.
:::
::::

## The anatomy of a lost update: load, add, store

Where exactly is the gap? In `x = x + 1` it is hidden, because one line of C becomes three machine instructions. Think of two people at a stadium gate who share one number on a board:

1. Read the number (**load**).
2. Add 1 in your head (**add**).
3. Write the new number (**store**).

If both have read before either has written, both write the same number. One visitor is lost.

Every "counter = counter + 1" on a normal machine compiles to **three** instructions:

```text
load  r, counter     ; r = counter        (read memory)
add   r, r, 1        ; r = r + 1          (work in a register)
store counter, r     ; counter = r        (write memory)
```

Each of the three is atomic, but **anything can happen between them** — that is the whole problem.

:::viz{#race-viz spec="os-critical-section-race" mode="animate" depth="standard"}
:::

Follow the bad interleaving in the animation: P loads 0, Q loads 0 (both registers hold 0), P adds and stores 1, Q adds and stores 1. The final counter is 1, not 2: Q's store overwrote P's, because Q's load happened before P's store. One update was lost.

:::viz{#outcomes-viz spec="os-critical-section-outcomes" mode="animate" depth="standard"}
:::

**Try it: be the scheduler.** Now you decide who moves next. Tap the key under a thread, and one machine step of it runs.

:::machine{#fig-race spec="os-03-race" depth="quick"}
:::

- **Try to get 2.** It works only if one thread does all three steps before the other one loads. That is 2 of the 20 orders. The other 18 lose an update.
- **Tap a result** in the list, and you see an order that gives it.
- **Different variables:** the same mixing, and nothing is ever lost. Mixing does no harm alone; it needs something shared that is written.
- **GATE 2015:** the list shows the three values that B can end with.
- **Write your own:** put in the statements of a question and read off every possible value.

:::intuition{#interleaving-def title="Where interleavings come from" depth="standard"}
The scheduler can switch after any instruction: when a time slice ends, when a process blocks for I/O, when a more important one becomes ready. At each of these places, instructions of others can slip in.

- So every mix is possible that keeps **each process's own order**. Nothing more, nothing less.
- How many are there? Two processes with 3 instructions each give C(6,3) = 20 interleavings.
:::

:::note{#lost-gate-note title="Why it matters in GATE" depth="quick"}
The lost-update pattern is the engine behind GATE 2015, 2019 and 2024: count (or enumerate) the interleavings, compute the final value of each, and answer. *Common mistake:* assuming the increments "must" add up — without synchronization they usually don't.
:::

### The same update, made atomic

If the whole read-modify-write were a single indivisible instruction, no interleaving could come between the read and the write, and no update could be lost:

:::viz{#atomic-viz spec="os-critical-section-atomic" mode="animate" depth="standard"}
:::

Real machines do not make `counter = counter + 1` atomic — but they do give us smaller indivisible instructions (later lessons use them). The critical-section problem is exactly this: **how do we, in software, make a multi-instruction section behave like one atomic instruction?**

### Worked examples

::::example{#ex-lost-1 level="easy" title="One lost update" depth="quick"}
counter = 0. P runs load/add/store (+1) and Q runs load/add/store (+1), interleaved as P-load, Q-load, P-add, P-store, Q-add, Q-store. What is the final counter?

:::step{why="Both loads read 0, so both registers become 1, and the second store writes 1 over the first store's 1."}
Final counter = 1.
:::

:::answer
1 — one of the two increments was lost. If the orders had been P's three statements then Q's three, the result would have been 2.
:::
::::

::::example{#ex-lost-2 level="medium" title="Three increments, instruction-level" depth="standard"}
counter = 0 and three processes P, Q, R each run load/add/store of +1. Which final values are possible?

:::step{why="Enumerate all 1680 interleavings (9!/(3!3!3!)) by code: the final value is the last store, which is (some load value) + 1."}
A load can see 0, 1 or 2, so the last store writes 1, 2 or 3.
:::

:::answer
{1, 2, 3} — all three are reachable. With n racing increments the final value can be anything from 1 to n.
:::
::::

::::example{#ex-lost-3 level="medium" title="How many interleavings lose the update?" depth="standard"}
counter = 0; P and Q each run load/add/store (+1) as three separate statements. Of the 20 interleavings, how many end at 1 and how many at 2?

:::step{why="Enumerate all C(6,3) = 20 orders of the six statements; count the final values."}
18 end at 1, only 2 end at 2.
:::

:::answer
18 of 20 lose the update. The "correct" outcome is the exception, not the rule — which is why the race is dangerous rather than rare.
:::
::::

### A real C program: the race, and the lock that fixes it

Here is the smallest complete POSIX program that shows the race. Two processes share a counter in shared memory; pipes force the fatal interleaving (both load before both store), so the output is deterministic:

```c
#include <stdio.h>
#include <sys/mman.h>
#include <sys/wait.h>
#include <unistd.h>

static void bump(int *counter, int to_parent, int from_parent) {
    int local = *counter;              /* load  */
    char c = 'x';
    write(to_parent, &c, 1);           /* "I have loaded" */
    read(from_parent, &c, 1);          /* wait until the other has loaded too */
    *counter = local + 1;              /* add + store */
}

int main(void) {
    int *counter = mmap(NULL, sizeof *counter, PROT_READ | PROT_WRITE,
                        MAP_SHARED | MAP_ANONYMOUS, -1, 0);
    *counter = 0;
    int a[2], b[2];
    pipe(a); pipe(b);
    if (fork() == 0) { bump(counter, a[1], b[0]); _exit(0); }
    bump(counter, b[1], a[0]);
    wait(NULL);
    printf("counter = %d (expected 2 if increments were atomic)\n", *counter);
    return 0;
}
```

```text
counter = 1 (expected 2 if increments were atomic)
```

The re-run with gcc in the check asserts exactly that line. And here is the same increment done 200 000 times under a mutex — deterministic, and always correct (a first taste of the locks of the next lesson):

```c
#include <pthread.h>
#include <stdio.h>
#define N 100000
static int counter = 0;
static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static void *work(void *arg) {
    (void)arg;
    for (int i = 0; i < N; i++) {
        pthread_mutex_lock(&m);
        counter++;
        pthread_mutex_unlock(&m);
    }
    return NULL;
}
int main(void) {
    pthread_t t1, t2;
    pthread_create(&t1, NULL, work, NULL);
    pthread_create(&t2, NULL, work, NULL);
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);
    printf("counter = %d\n", counter);
    return 0;
}
```

```text
counter = 200000
```

:::trap{#trap-atomicity title="What is atomic and what is not" depth="standard"}
A single load or a single store is atomic; `counter++` is **not** (it is load/add/store). An `if` followed by an assignment is **not** atomic. On real hardware only special instructions (test-and-set, compare-and-swap, fetch-and-add) are atomic — the next lesson uses them. *Common mistake:* writing `if (flag == 0) flag = 1;` and believing the pair is atomic.
:::

## The critical-section problem

Now we know the danger, and can name it. Think of a bridge with a single lane. Off the bridge, cars drive as they like. On the bridge, only one car may be at a time. Every process that shares data has such a bridge in its code, and most of its code is *not* the bridge.

:::definition{#cs-def term="Critical section" depth="standard"}
A **critical section** is a piece of code in which a process uses a shared resource (a variable, a file, a device) that must not be used by others at the same time.

- Each process runs **entry section → critical section → exit section → remainder section**, again and again.
- The entry and exit sections are the door. A correct pair makes the critical sections mutually exclusive, and also meets the other two requirements below. Finding one is the **critical-section problem**.
:::

:::viz{#structure-viz spec="os-critical-section-structure" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** GATE 1996 asks for the definition of a critical section directly — the answer is "a program segment where shared resources are accessed" (option C). *Common mistake:* choosing "a segment that must be enclosed in semaphore P/V" — semaphores are one solution, not part of the definition.

:::pyq{id="cse-1996-a-19" tests="cs-def" depth="standard"}
:::

### The three requirements

:::viz{#reqs-viz spec="os-critical-section-reqs" mode="animate" depth="standard"}
:::

:::definition{#req-me term="Requirement 1: mutual exclusion" depth="standard"}
A door must first of all keep others out. **Mutual exclusion**: if a process is executing in its critical section, no other process may be executing in its critical section. At most one process is inside at any time.
:::

:::definition{#req-progress term="Requirement 2: progress" depth="standard"}
**Progress**: if no process is in its critical section and some processes wish to enter theirs, then only those processes **not** in their remainder sections may participate in deciding who enters next, and this decision cannot be postponed indefinitely. A process doing private work must never be the reason another waits.
:::

:::definition{#req-bw term="Requirement 3: bounded waiting" depth="standard"}
**Bounded waiting**: after a process has made a request to enter its critical section, there is a **bound** on the number of times other processes are allowed to enter theirs before this process's request is granted. With n processes the bound is n − 1. Bounded waiting rules out starvation.
:::

:::note{#reqs-note title="Why it matters in GATE" depth="quick"}
GATE 2016-2 asks exactly "which requirement does this solution violate". *Common mistake:* checking only mutual exclusion and forgetting progress and bounded waiting — a solution can satisfy one and fail another.
:::

:::trick{#trick-checklist title="The property checklist (how to answer 'which property is violated')" depth="standard"}
For a proposed door, test the three requirements one by one, and look for **one small bad example** each time:

1. Can two processes be inside at once?
2. With nobody inside and one process busy elsewhere, can another that wants to enter do so?
3. Can a waiting process be overtaken again and again, without a limit?

*Worked use:* strict alternation. (1) No, the turn variable prevents it. (2) No: if the turn points to the process that is busy elsewhere, the other waits. (3) No, at most once. So it violates **progress** only.
:::

### Worked examples

::::example{#ex-req-1 level="easy" title="Does this satisfy mutual exclusion?" depth="quick"}
Two processes use a single boolean `lock`, initially false. Entry: `while (lock); lock = true;` Exit: `lock = false;`. Does mutual exclusion hold?

:::step{why="Both can pass the while(lock) test before either sets lock = true — the test and the set are separate statements."}
No: P and Q can both see lock == false, both set it true, and both enter.
:::

:::answer
Mutual exclusion is violated. This is the check-then-set order, and IT 2007 is exactly this code.
:::
::::

::::example{#ex-req-2 level="medium" title="Which requirement does strict alternation break?" depth="standard"}
turn = 0. P0: `while (turn == 1); CS; turn = 1;` P1: `while (turn == 0); CS; turn = 0;`

:::step{why="ME: P0 enters only when turn==0 and P1 only when turn==1 — never both. BW: with two processes the waiter is overtaken at most once."}
Mutual exclusion and bounded waiting hold.
:::

:::step{why="Progress: P0 enters, exits (turn=1), and wants in again while P1 stays in its remainder. P0's while(turn==1) never ends."}
Progress fails: a process must let the other go between two of its own entries, even if the other never asks.
:::

:::answer
Progress is violated — GATE 2016-2's answer (option C).
:::
::::

## Checking the classic two-process software solutions

Now build a door yourself. The first ideas everybody has are a variable that says whose turn it is, and a flag that says "I want in". GATE's favourite questions hand you one of these and ask what is wrong. For each we look for one bad example. The check script (`oslib_c3_01.py`) has also tried *every* possible interleaving.

### Solution 1: strict alternation (the `turn` variable)

:::viz{#alternation-viz spec="os-critical-section-alternation" mode="animate" depth="standard"}
:::

:::definition{#alternation term="Strict alternation" depth="standard"}
First idea: take turns. A shared variable `turn` names whose turn it is. Process i waits with `while (turn == 1 - i);` and leaves with `turn = 1 - i`. So the two must enter in strict alternation: P0, P1, P0, P1, …
:::

- **Mutual exclusion:** yes. Only the process whose turn it is can pass.
- **Bounded waiting:** yes. A waiter is overtaken at most once.
- **Progress:** **no.** The turn may belong to a process that is busy with its remainder section and does not want to enter.

Example: P0 wants to enter twice in a row, and P1 never asks. P0 waits for ever in front of an empty bridge.

:::note{#alternation-note title="Why it matters in GATE" depth="quick"}
GATE 2016-2 is this exact code; the answer is "violates progress" (C). *Common mistake:* answering "it is a correct solution" because mutual exclusion holds.
:::

**Which property is violated** — tests the progress requirement against the `turn` protocol; revise the section above and the checklist trick. Watch the walkthrough, then try the question:

:::viz{#pyq-2016-viz spec="os-critical-section-pyq-2016" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-48" tests="alternation,req-progress,trick-checklist,ex-req-2" depth="standard"}
:::

### Solution 2: flag arrays, in both orders

What went wrong? The door asked "whose turn is it?" although only one wanted in. So the next idea is to say what you *want*: one flag per process, "I want in". But do you first look at the other's flag, or first raise your own? Both orders fail, in opposite ways:

:::viz{#flagorder-viz spec="os-critical-section-flagorder" mode="animate" depth="standard"}
:::

:::definition{#flag-cts term="Check-then-set (violates mutual exclusion)" depth="standard"}
Entry: `while (flag[j]); flag[i] = true;` — first wait until the other's flag is false, then raise your own. If both check before either sets, both see false and both enter.
:::

:::definition{#flag-stc term="Set-then-check (violates progress: deadlock)" depth="standard"}
Entry: `flag[i] = true; while (flag[j]);` — raise your own flag, then wait for the other's. Mutual exclusion holds (a process can only be inside when the other's flag is false), but if both set their flags first, each waits for the other forever: nobody is inside and nobody can enter.
:::

**Which statement is true about the set-then-check construct** — tests mutual exclusion vs deadlock for the flag array; revise "Solution 2" and the flagorder scene:

:::pyq{id="cse-2007-cs-58" tests="flag-stc,req-me,req-progress,flagorder-viz" depth="standard"}
:::

### Solution 3: a single flag, checked then set

:::viz{#checkset-viz spec="os-critical-section-checkset" mode="animate" depth="standard"}
:::

The routine `if (flag == FALSE) { flag = TRUE; critical_region(); flag = FALSE; }` looks sensible. But the `if` and the assignment are separate instructions. Two processes can both pass the `if` while the flag is still FALSE. Then both are in the critical region. It is the bus seat again: *check*, then *book*.

**Which statements about this routine hold** — tests that check-then-set is not atomic; revise "Solution 3":

:::pyq{id="it-2007-cs-10" tests="checkset-viz,trap-atomicity,req-me" depth="standard"}
:::

### Solution 4: the S1/S2 method (GATE 2010)

:::viz{#s1s2-viz spec="os-critical-section-s1s2" mode="animate" depth="standard"}
:::

P1 uses `while (S1 == S2); CS; S1 = S2;` and P2 uses `while (S1 != S2); CS; S2 = not(S1);`. S1 and S2 start with random values.

- **Mutual exclusion holds.** The two waiting conditions are exact opposites, so both can never pass at the same time, whatever the start values are.
- **Progress fails.** If S1 == S2 and only P1 wants in, P1 waits for ever, because P2 is busy elsewhere and never changes the variables.

It is strict alternation in disguise.

**Which properties does the S1/S2 method achieve** — tests complementary conditions for mutual exclusion and the remainder-blocking failure of progress; revise "Solution 4":

:::pyq{id="cse-2010-cs-23" tests="s1s2-viz,req-me,req-progress,ex-req-2" depth="standard"}
:::

### Worked examples

::::example{#ex-flag-1 level="medium" title="Flag array, set-then-check, one process idle" depth="quick"}
w0 = w1 = false. P0 runs `w0 = true; while (w1); CS; w0 = false;` while P1 stays in its remainder. Can P0 enter?

:::step{why="P0 sets w0 = true, then tests w1, which is false, so the while loop does not block."}
Yes — P0 enters alone. The deadlock needs both flags true at once.
:::

:::answer
Yes. The failure of set-then-check appears only when both processes want in simultaneously.
:::
::::

::::example{#ex-flag-2 level="medium" title="Flag array, check-then-set" depth="standard"}
P0: `while (w1); w0 = true; CS; w0 = false;` P1: `while (w0); w1 = true; CS; w1 = false;` Both start at once. Give a witness where both are inside.

:::step{why="P0 tests w1 (false) and P1 tests w0 (false) before either sets its flag."}
P0: while(w1) passes; P1: while(w0) passes; P0: w0 = true; P1: w1 = true; both enter.
:::

:::answer
Witness: P0-check, P1-check, P0-set, P1-set, then both enter the CS. Mutual exclusion is violated.
:::
::::

::::example{#ex-flag-3 level="gate" title="Strict alternation: P0 wants in twice" depth="standard"}
turn = 0; P0 and P1 use strict alternation. P0 enters, exits, and immediately wants in again; P1 meanwhile loops in its remainder forever. What happens?

:::step{why="After P0's exit, turn = 1. P0's entry test while(turn == 1) is true, so P0 blocks."}
P0 blocks forever even though P1 never wants the CS and nobody is inside.
:::

:::answer
Progress is violated — the CPU idles while P0 waits. This is the witness behind GATE 2016-2.
:::
::::

::::example{#ex-s1s2-2 level="medium" title="S1/S2 with S1 = 1, S2 = 0" depth="quick"}
Initial S1 = 1, S2 = 0. P1 wants in, P2 stays in its remainder. What happens?

:::step{why="P1's entry while(S1 == S2) is false (1 != 0), so P1 passes and enters."}
P1 enters immediately. With these initial values the roles are reversed: P2 would block.
:::

:::answer
P1 enters — which shows the method's behaviour depends on the random initial values, so progress is not guaranteed in general.
:::
::::

## Bounded waiting in depth

:::viz{#bwait-viz spec="os-critical-section-bwait" mode="animate" depth="standard"}
:::

:::intuition{#bw-intuition title="The queue at the booth" depth="standard"}
The third requirement is about fairness. The bridge may never be blocked, and still one driver could stand there all day while others squeeze past.

Bounded waiting promises a limit: once you have said that you want to cross, only a fixed number of others can cross before you. In a fair queue of n that is at most n − 1.
:::

:::definition{#bwait-detail term="Bounded waiting, formally" depth="standard"}
For n processes, once process Pi has expressed its wish to enter its critical section (finished its entry section's announcement), at most n − 1 entries by other processes may occur before Pi's wish is granted. Equivalently: no process waits forever while others keep entering.
:::

**Why it matters in GATE:** the 1991 five-mark question below asks whether a proposed three-process scheme can starve a waiting process — the answer is yes, because its `turn` handover can skip a waiter. *Common mistake:* thinking mutual exclusion implies bounded waiting — it does not; a process can be locked out forever while the CS is never shared.

### Worked examples

::::example{#ex-bw-1 level="easy" title="The bound with 2 and with 4 processes" depth="quick"}
What is the maximum number of times a waiting process may be overtaken, with n = 2? With n = 4?

:::step{why="The bound is n − 1 by definition."}
n = 2 → 1 overtake; n = 4 → 3 overtakes.
:::

:::answer
1 and 3. The bound grows with the number of processes, which is why "at most n − 1" is the precise statement.
:::
::::

::::example{#ex-bw-2 level="medium" title="Does strict alternation satisfy bounded waiting?" depth="standard"}
Two processes, strict alternation. P1 waits while P0 is inside; can P0 enter again before P1?

:::step{why="After P0 exits it sets turn = 1, so P0's own entry while(turn==1) blocks until P1 has gone."}
No — P1 is overtaken at most once (bound n−1 = 1). Bounded waiting holds.
:::

:::answer
Yes, bounded waiting holds for strict alternation with two processes — its only failure is progress.
:::
::::

## The 1991 three-process scheme

GATE 1991 gave a scheme for three processes that mixes both ideas. Each Pi sets `flag[i] := true`. While another flag is up, it looks at `turn`, and lowers its own flag until its turn comes. Two five-mark questions ask about it.

- **It does ensure mutual exclusion.** A process gets in only while its own flag is up and it has seen all others down.
- **It can starve a waiter.** The exit hands `turn` to a fixed next process (`if turn = i then turn := j`). So a process can be overtaken again and again. Bounded waiting fails.

**Does the scheme ensure mutual exclusion?** — tests analysis of a flag+turn protocol against requirement 1; revise "Solution 2" and the requirements:

:::pyq{id="cse-1991-b-11-a" tests="req-me,flag-stc,cs-def" depth="standard"}
:::

**Can a waiting process starve?** — tests bounded waiting on the same protocol; revise "Bounded waiting in depth":

:::pyq{id="cse-1991-b-11-b" tests="req-bw,bwait-detail,flag-stc" depth="standard"}
:::

## Two definition questions

**What is it called when the result depends on the speed of the processes?** — tests the definition of a race condition; revise the first section:

:::pyq{id="cse-1998-a-30" tests="race-def,shared-def" depth="standard"}
:::

**Which of these statements are false?** — option B claims every critical-section implementation needs an indivisible machine instruction; that is false (software solutions exist, as this lesson shows); revise the requirements and Solution 2:

:::pyq{id="cse-1991-a-3-xi" tests="cs-def,req-me,flag-stc,race-def" depth="standard"}
:::

## Numeric race questions: enumerate the interleavings

"Two processes add to x. Which final values are possible?" Do not try to feel the answer. All these questions have one method:

1. Write each process as load, modify and store steps.
2. List the interleavings that keep each process's own order.
3. Work out the final value of each, and read the answer from the set.

:::trick{#trick-enum title="Enumerate, don't guess" depth="standard"}
(1) Split each process's update into atomic statements. (2) The number of interleavings is the multinomial of the statement counts, e.g. C(6,3) = 20 for two processes with 3 statements each. (3) Run them all (or reason about which store is last) and collect the distinct final values. Worked use: GATE 2015 below — 6 interleavings, distinct values {2, 3, 4}, answer 3.
:::

:::trick{#trick-laststore title="Last store wins (for extremes)" depth="standard"}
When each process does one read-modify-write of the form `x = x + delta`, the final x is always (the value the last storing process loaded) + its delta. So the maximum final value is max over processes of (largest value that process could have loaded) + its delta, and similarly for the minimum. Worked use: GATE 2019 below — min 100 − 50 = 50, max 120 + 10 = 130, answer 80.
:::

**How many distinct values can B take?** — tests enumerating the 6 interleavings of two 2-statement processes; revise the trick above. Watch the walkthrough:

:::viz{#pyq-2015-viz spec="os-critical-section-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-9" tests="trick-enum,race-def,lost-gate-note" depth="standard"}
:::

**Y − X for the three racing updates on D** — tests the last-store-wins extreme analysis over all 1680 interleavings; revise the second trick. Watch the walkthrough:

:::viz{#pyq-2019-viz spec="os-critical-section-pyq-2019" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2019-cs-23" tests="trick-laststore,trick-enum,race-def" depth="standard"}
:::

**All possible (a, b) pairs** — tests enumerating 6 interleavings of two threads with two statements each; revise "Enumerate, don't guess". Watch the walkthrough:

:::viz{#pyq-2024-viz spec="os-critical-section-pyq-2024" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-30" tests="trick-enum,interleaving-def,race-def" depth="standard"}
:::

### Worked examples

::::example{#ex-num-1 level="medium" title="Two updates, one shared variable" depth="standard"}
X = 10. P does `X = X + 5` (load/add/store), Q does `X = X * 2` (load/mul/store). Each load, add, mul and store is atomic. Which final values of X are possible?

:::step{why="C(6,3) = 20 interleavings of 3+3 machine steps. The final value is the last store: (load value of last storer) op its constant."}
Last store P: loaded 10 → 15, or loaded 20 → 25. Last store Q: loaded 10 → 20, or loaded 15 → 30.
:::

:::answer
{15, 20, 25, 30}. Check by enumeration: the 20 orders give 15 and 20 nine times each, and 25 and 30 once each.
:::
::::

::::example{#ex-num-2 level="medium" title="Three deltas, min and max" depth="standard"}
V = 0. Three processes do V = V + 4, V = V − 7, V = V + 2 (load/add/store each). Find the minimum and maximum possible final V.

:::step{why="Final V = last storer's load + its delta. Loads can see at most 4 (only the +4 store can raise V from 0); the smallest load is 0."}
Min: last store is −7 having loaded 0 → −7. Max: last store is +4 having loaded... the +4 process loads at most 0 (its own store is the only way to get 4, and it can't load after its own store), so max via +4 is 4; via +2 loading 4 → 6.
:::

:::answer
Min −7, max 6 (last store +2 after the +4 store completed). Range = 13.
:::
::::

::::example{#ex-num-3 level="gate" title="Distinct values with three processes" depth="standard"}
C = 1. P: C = C + 1; Q: C = C + 2; R: C = C + 3 — each one load/add/store. How many distinct final values are possible, and what are they?

:::step{why="Final C = last storer's load + delta. Before the last store, at most the two other stores have landed, so a load can see at most 1 + 3 = 4; the smallest load is 1."}
So finals range from 1 + 1 = 2 up to 4 + 3 = 7.
:::

:::step{why="Enumerate all 1680 interleavings by code to confirm every value in between is reachable."}
The distinct finals are exactly {2, 3, 4, 5, 6, 7}.
:::

:::answer
Six distinct values: {2, 3, 4, 5, 6, 7}. The extreme loads are 1 (nothing stored yet) and 4 (the other two stores done), giving finals 2 and 7.
:::
::::

::::example{#ex-num-4 level="gate" title="Two threads, two variables" depth="standard"}
a = 0, b = 0. T1: a = a + 1; b = b + 1. T2: a = 2 * a; b = 2 * b. Statements atomic. Which (a, b) pairs are possible?

:::step{why="Each variable is independent. For a: T1's statement turns 0 into 1 and T2's turns whatever it reads into double. If T2 reads before T1 stores, 2 × 0 = 0, then T1 makes it 1; if after, 2 × 1 = 2. So a ∈ {1, 2}."}
Same for b: b ∈ {1, 2}, independently of a.
:::

:::step{why="Enumerate the 6 interleavings to confirm all four combinations occur."}
Combos: (1,1), (1,2), (2,1), (2,2).
:::

:::answer
{(1,1), (1,2), (2,1), (2,2)} — all four occur. Note the doubling of 0 is still 0, so order decides between 1 and 2.
:::
::::

## More worked examples on the requirements

::::example{#ex-req-3 level="medium" title="Remainder section must not block" depth="standard"}
Two processes share `turn` with strict alternation. P0 is in its remainder for a long time. Can P1 enter its critical section twice in a row?

:::step{why="P1 enters when turn == 1. After P1 exits it sets turn = 0, so its own entry blocks until P0 (in its remainder!) runs its exit."}
No — P1 cannot enter twice in a row, because the turn handover depends on P0, which is not even trying. This is the progress violation again, seen from the other side.
:::

:::answer
No. The progress requirement exists precisely to forbid this dependence on a process that is in its remainder.
:::
::::

::::example{#ex-req-4 level="medium" title="Deadlock vs starvation" depth="standard"}
Classify: (a) set-then-check flags with both flags true — which requirement fails? (b) a waiter overtaken 5 times with n = 3?

:::step{why="(a) Nobody is inside and nobody can enter: progress fails (a deadlock). (b) The bound is n − 1 = 2; 5 overtakes breaks bounded waiting (starvation)."}
(a) progress; (b) bounded waiting.
:::

:::answer
(a) progress (deadlock is the extreme case of progress failure); (b) bounded waiting. Mutual exclusion holds in both.
:::
::::

::::example{#ex-req-5 level="gate" title="A solution that satisfies all three, sketched" depth="standard"}
Explain in one paragraph why a queue-based entry (each process appends itself to a FIFO queue of waiters and enters only when it is at the front) satisfies all three requirements for n processes.

:::step{why="ME: only the front of the queue enters, one at a time. Progress: if nobody is inside, the front of the queue is not in its remainder and can always enter. BW: a waiter is overtaken at most n − 1 times — everyone ahead of it in the queue."}
All three hold.
:::

:::answer
A FIFO waiter queue gives ME (single server), progress (the head of the queue always proceeds) and bounded waiting (at most n − 1 ahead). Real solutions (Peterson, bakery, ticket locks, semaphores) are clever ways to maintain such a queue with shared variables.
:::
::::

::::example{#ex-req-6 level="easy" title="Reading is safe" depth="quick"}
Ten processes all only READ a shared variable while one process writes it once. Is there a race?

:::step{why="A race needs two conflicting accesses; reads do not conflict with each other, but a read racing with the write can see the old or the new value — that IS a race on the reader's result."}
Yes — the readers' results depend on the interleaving with the single write, so there is a race condition (though the variable itself is not corrupted).
:::

:::answer
There is a race on the readers' observed value; the written value itself is fine because there is only one writer.
:::
::::

::::check{#check-1 title="Your turn" depth="standard"}
counter = 0. P runs load/add/store (+1) twice in a row (six statements), Q runs it once (three statements). How many interleavings are there, and which final values are possible?

:::answer
C(9,6) = 84 interleavings; final values {1, 2, 3}.
:::
::::

## Practice

:::table{#radar title="GATE radar: race conditions and the critical-section problem" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 12 (1991 ×3, 1996, 1998, 2007 IT, 2010, 2015, 2016-2, 2019, 2024-1) |
| Marks | 5 one-mark (1996, 1998, 2007 IT, 2015, 2019), 7 two-mark, 2 five-mark descriptive (1991) |
| Pattern 1 | Definition questions: what is a critical section / a race condition: 1996, 1998, 1991-a-3-xi |
| Pattern 2 | Numeric race questions: distinct possible final values of a shared variable: 2015, 2019, 2024-1 |
| Pattern 3 | "Which requirement is violated" by a given two-process solution: 2007, 2010, 2016-2 |
| Pattern 4 | Check-then-set flag fails mutual exclusion: IT 2007 |
| Pattern 5 | A proposed multi-process flag scheme: does it ensure mutual exclusion / can it starve: 1991-b-11 |
| What examiners test | load/add/store interleavings and lost updates; the three requirements and their exact wording; the order of check vs set in flag protocols; enumerating interleavings (C(n,k) orders); last-store-wins for extremes |
:::

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-03-01-q01" depth="standard"}
:::

:::practice{id="nx-os-03-01-q02" depth="standard"}
:::

:::practice{id="nx-os-03-01-q03" depth="standard"}
:::

:::practice{id="nx-os-03-01-q04" depth="standard"}
:::

:::practice{id="nx-os-03-01-q05" depth="standard"}
:::

:::practice{id="nx-os-03-01-q06" depth="standard"}
:::

:::practice{id="nx-os-03-01-q07" depth="standard"}
:::

:::practice{id="nx-os-03-01-q08" depth="standard"}
:::

:::practice{id="nx-os-03-01-q09" depth="standard"}
:::

:::practice{id="nx-os-03-01-q10" depth="standard"}
:::

:::practice{id="nx-os-03-01-q11" depth="standard"}
:::

:::practice{id="nx-os-03-01-q12" depth="standard"}
:::

:::practice{id="nx-os-03-01-q13" depth="standard"}
:::

:::practice{id="nx-os-03-01-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **shared variable** is accessed by more than one process with at least one write; on one CPU the processes' instructions are **interleaved**, each instruction atomic.
- A **race condition**: the final result depends on the interleaving. `counter++` is load/add/store — three instructions — so two racing increments can lose an update (18 of 20 interleavings end wrong in the running example).
- A **critical section** is the code segment that accesses the shared resource; every process loops remainder → entry → CS → exit. A solution writes only the entry and exit sections.
- The three requirements: **mutual exclusion** (at most one inside), **progress** (if nobody is inside, a wanting process not in its remainder must be able to decide, without indefinite postponement), **bounded waiting** (at most n − 1 overtakes before a waiter enters).
- **Strict alternation** (`turn`): ME yes, BW yes, progress **no** (GATE 2016-2).
- **Flag arrays**: check-then-set violates ME; set-then-check keeps ME but deadlocks (progress fails) — GATE 2007. A single checked-then-set flag violates ME — IT 2007. The S1/S2 method keeps ME but not progress — GATE 2010.
- Numeric races: enumerate all interleavings (multinomial counts) or use last-store-wins for extremes — GATE 2015 (answer 3), 2019 (80), 2024 (option A).
- The fix for all of this — making entry/exit actually work — is the next lesson: Peterson's algorithm, hardware instructions and locks.
:::
