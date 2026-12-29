---
id: deadlock
subject: os
chapter: deadlock
title: "Deadlock: conditions and resource-allocation graphs"
order: 1
prerequisites: []
pyq_topics: [os/deadlock]
est_minutes: 85
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every graph, cycle, deadlock verdict, safe sequence and minimum-resource number is computed by content/gate-notes/_checks/os/oslib_c4_01.py and re-checked in ch4_l01_deadlock-conditions.py."
  - "The two POSIX demo programs in this lesson are re-compiled with gcc and their exact output asserted in ch4_l01_deadlock-conditions.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 7 (7.1 deadlock problem, 7.2 characterization: the four conditions, resource-allocation graphs, single and multiple instances, cycle vs deadlock)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 6.1-6.2 (resources, deadlocks, the four conditions, RAG conventions)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 6 (deadlock principles, the deadly embrace, conditions)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapters 32-33 (the deadlock state, the four conditions, prevention)."
  - "PYQs from src/gate/questions.json (os/deadlock): the 21 ids embedded below; every key re-derived in ch4_l01_deadlock-conditions.py; doubtful keys go to content/gate-notes/_errata/os.md."
updated: "2026-12-03"
---

Four cars reach a crossing at the same moment, one from each side. Each drives in a little, and then has to stop, because the car on its right is in the way. That car is waiting too. And the next, and the next, until the circle closes.

No engine has failed. No driver has broken a rule. Every one of them is only waiting politely, and still nobody will ever move again. Programs can do this to each other as well. It is called a **deadlock**.

:::why{#why-deadlock}
- **The problem:** processes hold things that others need: locks, files, devices. Waiting for each other is normal.
- **The obvious way:** let everyone wait patiently. Sooner or later the other will be finished.
- **Where it hurts:** if A waits for B, and B waits for A, "sooner or later" never comes. Nothing crashes and there is no error message. The programs just stand still.
- **The idea:** draw who *holds* what and who *wants* what. A freeze like this has a clear shape in the drawing, and you can learn to see it.
:::

:::viz{#story-crossing-viz spec="os-story-crossing" mode="animate"}
:::

:::terms{#terms-deadlock}
- **Resource:** anything a process must have for itself for a while: a lock, a printer, a block of memory.
- **Instance:** one copy of a resource type. Two equal printers are one type with two instances.
- **To hold / to request:** to have it already / to ask for it and wait.
- **To preempt:** to take a resource away from its holder.
- **Cycle:** a path of arrows that comes back to where it began.
:::

:::world{#world-deadlock}
- **Databases:** two transactions each lock a row the other needs. MySQL and PostgreSQL notice this, stop one of them and report "deadlock detected".
- **A frozen program:** sometimes it is an endless loop, sometimes two threads wait for each other's lock.
- **At home:** "I'll apologise when you do." Both hold on, both wait.
- **Not a deadlock:** a slow download, or a long line. There somebody is still moving.
:::

**The path:**

1. What exactly is a deadlock, and what is it not?
2. The **four conditions** that must all come together.
3. The drawing: the **resource-allocation graph**, and why a cycle is sometimes a deadlock and sometimes not.
4. A shorter drawing, the **wait-for graph**.
5. The one formula for "how many resources are always enough?"

## Where this fits

- **You can already:** use mutexes and semaphores (Chapter 3), and you have seen two of them taken in opposite orders.
- **What is still missing:** the general picture, for any resource and any number of processes.
- **What comes next:** the Banker's algorithm avoids deadlock by thinking ahead. The prevention lesson breaks the four conditions one at a time.

## What deadlock is

:::intuition{#dl-intuition title="The bridge crossing" depth="standard"}
Make the crossing even simpler: a bridge with one lane. A car drives on from the north, another from the south. They meet in the middle.

- Each **holds** half of the bridge.
- Each **needs** the other half.
- Neither goes back, and nobody can lift them away.

In the computer, the bridge is any resource that cannot be shared, and the cars are processes.
:::

:::definition{#dl-def term="Deadlock" depth="standard"}
A set of processes is **deadlocked** if every process in the set is waiting for an event that only another process in the set can cause.

- In GATE's model this event is nearly always "a resource I asked for is released".
- So each process in the set holds something and waits for something, and the chain of waiting closes into a circle.
- None of them can ever finish. Neither can anybody outside who needs what they hold.
:::

Note what deadlock is NOT: a process waiting for I/O is not deadlocked (the disk will answer on its own); a slow scheduler is not a deadlock. Deadlock is specifically a **circular** wait among processes.

:::viz{#traffic-viz spec="os-deadlock-conditions-traffic" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** deadlock questions are the most "graph-shaped" questions in the OS paper. Almost all of them reduce to: draw the graph, count the free instances, find the cycle. *Common mistake:* answering "deadlock" just because processes are waiting — waiting alone is never deadlock; the circle is.

Here is a real deadlock in 20 lines of C, so you can see it is not an abstraction. Two threads, two mutexes, opposite order:

```c
/* deadlock_demo.c — two threads, two mutexes, opposite order */
#include <stdio.h>
#include <unistd.h>
#include <pthread.h>

pthread_mutex_t A = PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_t B = PTHREAD_MUTEX_INITIALIZER;

void *t1(void *arg) {
    pthread_mutex_lock(&A);
    printf("T1: holds A, wants B\n"); fflush(stdout);
    usleep(100000);                        /* give T2 time to grab B: forces the interleaving */
    pthread_mutex_lock(&B);              /* blocks forever: T2 holds B */
    printf("T1: inside critical section\n");
    pthread_mutex_unlock(&B); pthread_mutex_unlock(&A);
    return 0;
}

void *t2(void *arg) {
    pthread_mutex_lock(&B);
    printf("T2: holds B, wants A\n"); fflush(stdout);
    usleep(100000);
    pthread_mutex_lock(&A);              /* blocks forever: T1 holds A */
    printf("T2: inside critical section\n");
    pthread_mutex_unlock(&A); pthread_mutex_unlock(&B);
    return 0;
}

int main(void) {
    pthread_t a, b;
    pthread_create(&a, 0, t1, 0);
    pthread_create(&b, 0, t2, 0);
    pthread_join(a, 0); pthread_join(b, 0);   /* never reached */
    printf("done\n");
    return 0;
}
```

Compile and run it: `gcc deadlock_demo.c -o demo -pthread && ./demo`. It prints `T1: holds A, wants B` and `T2: holds B, wants A`, and then hangs for ever.

- The sleeps of 100 ms only force the unlucky order, so that you see it every time. Without them it would happen now and then, which is much harder to find.
- The check script runs this program with a time limit and confirms that it hangs.
- Then it runs the same code with **one lock order for both threads**. That version prints `done` and ends.

```c
/* safe_demo.c — same work, consistent order (lower mutex first) */
/* t2 locks A before B as well, so one thread always gets both or neither */
```

::::example{#ex-dl-basic level="easy" title="Two processes, two resources: deadlocked?" depth="quick"}
P1 holds R1 and requests R2. P2 holds R2 and requests R1. Both resources have a single instance. Is the system deadlocked?

:::step{why="Deadlock needs every process in the set to wait for something only another member can give."}
P1 waits for R2, which only P2 can release; P2 waits for R1, which only P1 can release. The wait chain P1→R2→P2→R1→P1 is closed.
:::

:::answer
Yes, deadlocked. Neither can finish, so neither ever releases. This is the smallest possible deadlock.
:::
::::

::::example{#ex-dl-not level="easy" title="Waiting is not deadlock" depth="quick"}
P1 holds R1 and requests R2. R2 is free (one instance, nobody holds it). P2 is doing I/O and holds nothing. Deadlocked?

:::step{why="Check whether anyone in the waiting set can be satisfied from what is free."}
R2 is free, so P1's request can be granted immediately; P1 is not really blocked. P2 waits for the disk, not for a process.
:::

:::answer
No. A free resource breaks any would-be circle; I/O waits are not process-waits. Waiting alone never implies deadlock.
:::
::::

## The four conditions (Coffman)

:::intuition{#four-intuition title="Four locks on the same door" depth="standard"}
What had to come together on the bridge? Take away each thing in turn, and see whether the jam disappears:

- If two cars fitted side by side, there would be no jam.
- If you had to have the *whole* bridge before driving on, no jam.
- If a crane could lift a car away, no jam.
- If all cars had to come from the same side, no jam.

Four conditions, and the jam needs **all** of them.
:::

:::viz{#four-viz spec="os-deadlock-conditions-four" mode="animate" depth="standard"}
:::

:::theorem{#coffman-thm name="The four Coffman conditions" depth="standard"}
If there is a deadlock, all four of these hold at the same time. If every resource type has **one instance**, the reverse is true too: all four together mean a deadlock.

1. **Mutual exclusion** — at least one resource is non-shareable (only one process may use it at a time).
2. **Hold and wait** — a process holds at least one resource while waiting to acquire more.
3. **No preemption** — resources cannot be forcibly taken; they are released only voluntarily by the holder.
4. **Circular wait** — a circular chain $P_1 \to P_2 \to \dots \to P_1$ exists, where each $P_i$ waits for a resource held by $P_{i+1}$.
:::

:::proof{#coffman-proof of="coffman-thm" depth="standard"}
**A deadlock gives all four.** Every deadlocked process waits for something held by another deadlocked process. There are finitely many of them, so the chain of waiting must close into a circle (4). Each of them holds something while it waits (2). What is held is not taken away, or the wait would end (3). And the resources waited for are held exclusively, or nobody would have to wait (1).

**All four give a deadlock, with single instances.** Follow the circle: each process waits for the *only* instance, held by the next one. Nobody gives it up, and nobody can take it. So everyone in the circle waits for ever. With several instances this last step fails: a process outside the circle may give back another instance. ∎
:::

**Why it matters in GATE:** statements like "circular wait is a necessary condition for deadlock" (2022, true) test exactly this theorem. *Common mistake:* calling circular wait "sufficient". It is necessary. For it to be sufficient you need the other three as well, and one instance of each resource.

:::trap{#trap-conditions title="Necessary vs sufficient" depth="standard"}
Each of the four conditions is **necessary** for deadlock; none is sufficient alone (mutual exclusion alone obviously does not deadlock anything). All four together are sufficient when each resource type has a single instance. Exam options that say "X alone guarantees deadlock" are false; "X is necessary" are true.
:::

::::example{#ex-conditions level="medium" title="Which condition is missing?" depth="standard"}
A system gives every process all the resources it asks for immediately, but a process may ask for a new resource while holding others. Can it deadlock?

:::step{why="Compare with the four conditions: hold and wait is present, but what about the others?"}
If every request is granted immediately, no process ever waits while holding — but wait, the scenario says requests can be made while holding, and they are always granted, so there is never a wait at all.
:::

:::answer
No deadlock is possible: with zero waiting there is no circular wait (and no hold-and-wait in effect). The condition that is missing is effectively circular wait; hold-and-wait alone, without an actual wait, blocks nothing.
:::
::::

::::example{#ex-conditions-2 level="medium" title="Preemption would save the bridge" depth="standard"}
Two cars hold the two halves of a one-lane bridge and each wants the other half. The police can tow one car off the bridge (preemption). Deadlocked?

:::step{why="Condition 3 says resources cannot be taken away; here they can."}
With preemption allowed, the police tow one car, its half becomes free, the other car crosses and leaves. No permanent deadlock — at most a temporary block.
:::

:::answer
Not deadlocked (no-preemption is violated). This is why GATE treats "preemptible resources" (like CPU time, which the scheduler can take) differently from locks.
:::
::::

:::note{#recap-conditions title="Recap" depth="quick"}
Deadlock = a closed circle of processes each holding what the next waits for. The four Coffman conditions — mutual exclusion, hold and wait, no preemption, circular wait — are each necessary, and together they are sufficient when every resource has one instance. Prevention (next lesson) breaks one of them on purpose.
:::

## Resource-allocation graphs

:::intuition{#rag-intuition title="The seating chart of a fight" depth="standard"}
With two cars you can see the jam. With twenty processes you need a drawing. Think of a dinner table:

- Each guest is a **circle**, each dish is a **box**.
- Arrow from dish to guest: "this one **has** it".
- Arrow from guest to dish: "this one **wants** it".

If you can follow the arrows and come back to where you started, there may be a problem. This drawing is the **resource-allocation graph**.
:::

:::definition{#rag-def term="Resource-allocation graph (RAG)" depth="standard"}
The **resource-allocation graph** is a directed bipartite graph with two kinds of nodes:

- **process nodes** (circles) $P_i$;
- **resource nodes** (boxes) $R_j$, labelled with the number of instances (dots) the type has, e.g. $R_j \times 3$.

Two kinds of directed edges:

- **assignment edge** $R_j \to P_i$: one instance of $R_j$ is currently allocated to $P_i$ (drawn solid);
- **request (claim) edge** $P_i \to R_j$: $P_i$ is waiting for one more instance of $R_j$ (drawn dashed).

A resource with $k$ instances has exactly $k$ assignment edges leaving it (one per instance); the free count is $k$ minus that number.
:::

:::viz{#rag-single-viz spec="os-deadlock-conditions-rag-single" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** nearly every modern deadlock PYQ gives you edges (or a picture) and asks deadlocked-or-not. The graph is the question; the rules below are the answer. *Common mistake:* drawing an assignment edge as $P \to R$ — that direction means a request. Assignment is always resource → process.

:::theorem{#single-rule name="Single-instance rule: cycle ⇔ deadlock" depth="standard"}
If every resource type in the system has exactly ONE instance, then the system is deadlocked **if and only if** the resource-allocation graph contains a cycle. Moreover every process on the cycle is deadlocked.
:::

:::proof{#single-rule-proof of="single-rule" depth="standard"}
(⇒) In a deadlock, each process waits for a resource held by another; following request then assignment edges from any deadlocked process must eventually revisit a node, which in a bipartite graph means a cycle. (⇐) Take a cycle $P_1 \to R_1 \to P_2 \to \dots \to P_1$. Each $R$ has one instance, held by the next process in the cycle, so each $P$ waits for the very instance its predecessor holds. No one can proceed, and no one releases: deadlock. ∎
:::

:::trick{#rag-read-trick title="Read a RAG in three moves" depth="standard"}
1. Write the **free count** under every resource box ($k$ minus assignment edges out of it). 2. Find **cycles** (follow dashed in, solid out). 3. Decide: single-instance → cycle settles it; multi-instance → run the reduction (next section). *Worked use:* a graph with $R_1 \times 1, R_2 \times 1$, edges $R_1 \to P_1, R_2 \to P_2, P_1 \to R_2, P_2 \to R_1$ has free counts 0,0 and the cycle $P_1 \to R_2 \to P_2 \to R_1 \to P_1$ → deadlocked, both processes.
:::

::::example{#ex-rag-read level="easy" title="Read a small graph" depth="quick"}
Resources: R1 ×1, R2 ×1. Edges: R1→P1, R2→P2, P1→R2. (P2 makes no request.) Deadlocked?

:::step{why="Free counts first: R1 has its only instance assigned (free 0), R2 likewise (free 0)."}
Cycles: P1→R2→P2, but P2 has no outgoing request edge, so no cycle closes.
:::

:::answer
Not deadlocked. P1 waits, but P2 holds R2 and requests nothing — P2 can finish, release R2, and then P1 proceeds. One unblocked process is enough.
:::
::::

::::example{#ex-rag-chain level="medium" title="A chain is not a circle" depth="standard"}
R1 ×1, R2 ×1, R3 ×1. Edges: R1→P1, R2→P2, R3→P3, P1→R2, P2→R3. (P3 requests nothing.) Deadlocked?

:::step{why="The chain P1→R2→P2→R3→P3 ends at P3, which waits for nothing."}
No cycle exists. P3 can finish, release R3; then P2 finishes, releases R2; then P1.
:::

:::answer
Not deadlocked — a safe sequence is P3, P2, P1. A path of waiting is fine; only a closed loop is fatal.
:::
::::

::::example{#ex-rag-cycle level="medium" title="The same graph with one more edge" depth="standard"}
Same as above, plus the edge P3→R1. Deadlocked? Which processes?

:::step{why="Now the chain closes: P1→R2→P2→R3→P3→R1→P1 is a cycle."}
All resources are single-instance, so by the single-instance rule the cycle is a deadlock.
:::

:::answer
Deadlocked, and exactly P1, P2, P3 (all processes on the cycle). Adding one edge turned a solvable chain into a deadlock.
:::
::::

## Multiple instances: cycle is not (yet) deadlock

So far there was one of each dish. Now put **two** bowls of rice on the table. You wait for rice, and I hold one bowl. But the other bowl is with somebody who will be finished in a minute.

You will get rice, although the drawing may show a cycle. So with several instances, the cycle alone does not decide. Look at who can still finish.

:::viz{#rag-multi-viz spec="os-deadlock-conditions-rag-multi" mode="animate" depth="standard"}
:::

:::definition{#reduction term="The reduction algorithm (multi-instance deadlock test)" depth="standard"}
Repeat:

1. Find a process whose **entire outstanding request** fits into what is free now.
2. Mark it as finished, and give back **everything** it holds.

If in the end every process is marked, there is **no** deadlock, and the order in which you marked them shows how they can finish. If some are left and none of them fits, those are **deadlocked**.
:::

:::viz{#cycle-table spec="os-deadlock-conditions-cycle-vs-dl" mode="animate" depth="standard"}
:::

**Try it: build the graph yourself.** Tap a process, then the box it wants. Tap a process twice, and it ends.

:::machine{#fig-ask spec="os-04-ask" depth="quick"}
:::

- **One of each:** three requests in a ring, and nobody can move. The small drawing on the side is the wait-for graph of the next section, with the boxes left out.
- **Two of R2:** P1 and P2 form a circle, but P3 waits for nothing. When P3 ends, P1 gets its piece and the circle is open. A circle, but no deadlock.
- **Your turn:** with one of each, try to make a circle that is not a deadlock. You will not find one.

**Why it matters in GATE:** 2022's statement "in a multi-instance system, a cycle in the wait-for graph indicates deadlock" is FALSE for exactly this reason; 1994's graph has cycles but is not deadlocked. *Common mistake:* answering from the cycle alone in a multi-instance graph — always write the free counts first.

:::trap{#trap-cycle title="Cycle ≠ deadlock with multiple instances" depth="standard"}
A cycle in a multi-instance RAG is **necessary but not sufficient** for deadlock. Deadlock ⇔ a cycle exists AND the reduction gets stuck. If any instance anywhere is free and can feed the cycle, the circle opens.
:::

::::example{#ex-multi-free level="easy" title="One free instance saves everyone" depth="quick"}
R has 3 instances. P1 holds 1 and wants 1 more; P2 holds 1 and wants 1 more; 1 instance is free. Deadlocked?

:::step{why="Run the reduction: free = 1, and P1's whole request (1 instance) fits."}
Grant P1: it finishes and releases its 2 → free = 2. Then P2's request fits; P2 finishes.
:::

:::answer
Not deadlocked. The graph has the cycle P1→R→P2→R→P1, but the free instance starts the reduction.
:::
::::

::::example{#ex-multi-stuck level="easy" title="Take the free instance away" depth="quick"}
Same, but a third process P3 holds the last instance and also wants one more. Deadlocked?

:::step{why="Now free = 0 and every process holds 1 and wants 1 more; no request can be granted."}
The reduction cannot even start. All three are stuck in the cycle.
:::

:::answer
Deadlocked: P1, P2, P3. Same graph shape as before — only the free count changed the verdict.
:::
::::

::::example{#ex-multi-reduction level="gate" title="A five-node reduction (1994-style)" depth="standard"}
T1 ×2, T2 ×3, T3 ×2. Assignments: T1→p1, T1→p0, T2→p1, T2→p2, T2→p3, T3→p0. Requests: p1→T1, p3→T1, p0→T2, p3→T2 ×2, p0→T3, p2→T3. Deadlocked? Give a safe sequence if not.

:::step{why="Free counts: T1 0, T2 0, T3 1 (T3 has 2 instances, only p0's is taken)."}
The graph has cycles (e.g. p0→T2→p2→T3→p0), so the cycle test alone cannot answer — run the reduction.
:::

:::step{why="p2's only request is T3 and free T3 = 1: grant p2; it finishes and releases its T2. Free: T1 0, T2 1, T3 1."}
Then p0 (wants T2 and T3) is granted, finishes, releases T1, T2, T3. Free: T1 1, T2 2, T3 2.
:::

:::step{why="p1 (wants T1) is granted, finishes, releases T1 and T2. Free: T1 2, T2 3, T3 2. Then p3 (wants T1 and 2×T2) is granted and finishes."}
Everyone is cleared.
:::

:::answer
Not deadlocked. Safe sequence: p2 → p0 → p1 → p3. (This is GATE 1994 — worked again as a PYQ below with its animated walkthrough.)
:::
::::

## Wait-for graphs

:::intuition{#wfg-intuition title="Skip the middleman" depth="standard"}
In the drawing, the dishes only stand in between. "P1 wants the rice, and P2 has the rice" says simply: **P1 waits for P2**. So leave out the boxes and draw one arrow from the one who waits to the one who holds. The drawing gets smaller, and a circle is easier to see.
:::

:::definition{#wfg-def term="Wait-for graph (WFG)" depth="standard"}
The **wait-for graph** has only process nodes. There is a directed edge $P_i \to P_j$ whenever $P_i$ has a request edge to a resource type $R$ and $P_j$ holds an instance of $R$ (i.e. $R \to P_j$ is an assignment edge). For single-instance resources this collapses the RAG: $P_i \to R \to P_j$ becomes $P_i \to P_j$.
:::

:::viz{#wfg-viz spec="os-deadlock-conditions-waitfor" mode="animate" depth="standard"}
:::

:::theorem{#wfg-rule name="Wait-for cycles and deadlock" depth="standard"}
With all single-instance resources: cycle in the WFG ⇔ cycle in the RAG ⇔ deadlock. With multi-instance resources, a WFG cycle is necessary but not sufficient for deadlock.
:::

:::proof{#wfg-proof of="wfg-rule" depth="standard"}
Every RAG path alternates request and assignment edges, so contracting each resource node (joining its incoming request edges to its outgoing assignment edges) preserves exactly the cycles — for single-instance resources each resource has exactly one outgoing edge, so the contraction is a clean bijection on cycles. Multi-instance resources have several outgoing edges, so a WFG cycle can be fed by an instance from outside the cycle; hence only necessity. ∎
:::

**Why it matters in GATE:** 2025 asks which aborts make a single-instance RAG deadlock-free — that is "break every WFG cycle". 2022 tests the multi-instance caveat. *Common mistake:* forgetting self-loops: a process waiting for a resource it holds itself is a WFG self-loop and a deadlock (2017).

::::example{#ex-wfg level="medium" title="Build the wait-for graph" depth="standard"}
R1, R2, R3 all single-instance. Assignments R1→P1, R2→P2, R3→P3. Requests P1→R2, P2→R3, P3→R1. Build the WFG and decide.

:::step{why="Each request meets the assignment of its resource: P1→R2 with R2→P2 gives WFG edge P1→P2; P2→P3; P3→P1."}
The WFG is the triangle P1→P2→P3→P1 — a cycle.
:::

:::answer
Deadlocked (single-instance rule via the WFG): all three processes.
:::
::::

::::example{#ex-wfg-abort level="gate" title="Breaking the cycles by aborting (2025-style)" depth="standard"}
Four single-instance resources R1..R4. Assignments R1→P1, R2→P2, R3→P3, R4→P4. Requests P1→R2, P2→R3, P2→R4, P3→R1, P4→R2. The system is deadlocked. Which single abort makes it deadlock-free: P1, P2, or P3?

:::step{why="WFG edges: P1→P2 (wants R2), P2→P3 (R3) and P2→P4 (R4), P3→P1 (R1), P4→P2 (R2)."}
Cycles: P1→P2→P3→P1 and P2→P4→P2. P2 sits in BOTH cycles.
:::

:::step{why="Remove one process and re-test: removing P1 leaves P2→P4→P2 (still deadlocked); removing P3 leaves P1→P2→P4→P2→… still a cycle; removing P2 breaks both cycles at once."}
After P2 is aborted, its resources R2, R4 free up; P4 gets R2, finishes, frees R4; P1 gets R2, finishes, frees R1; P3 gets R1 and finishes.
:::

:::answer
Aborting P2 alone makes the system deadlock-free. Recovery always means breaking every cycle.
:::
::::

## The minimum-resources guarantee

:::intuition{#minres-intuition title="How many chairs for a musical game?" depth="standard"}
Now a question before anything goes wrong: how many resources are *always* enough? Say three processes each need up to 2 printers.

- With 3 printers, each may take one, and then each waits for a second. Frozen.
- With 4 printers, even in that worst case one is left over. Somebody gets it, finishes and gives back two.

So: let everybody have **one less than they need**, and add **one** more.
:::

Suppose $n$ processes share $m$ identical instances of one resource type (tape drives), and each process may need at most $k$ of them at its peak.

:::viz{#minres-viz spec="os-deadlock-conditions-minres" mode="animate" depth="standard"}
:::

**Try it: how many are always enough?** Change the three numbers. The figure always plays the worst case.

:::machine{#fig-enough spec="os-04-enough" depth="quick"}
:::

- **3 processes, 2 each, 3 pieces:** everybody holds one and waits for another. With 4 pieces one is left over, and that one opens everything.
- **2 processes, 3 each:** 5 pieces are always enough, and 4 would not be.
- **Each needs only 1:** a single piece is enough for any number of processes, because nobody holds and waits.

:::theorem{#minres-thm name="The n(k−1)+1 guarantee" depth="standard"}
With $n$ processes each needing at most $k$ instances of a single resource type, the system is guaranteed deadlock-free **if and only if**

$$ m \;\ge\; n(k-1) + 1. $$

Equivalently, deadlock is *possible* exactly when $n(k-1) \ge m$.
:::

:::proof{#minres-proof of="minres-thm" depth="standard"}
Worst case: every process holds $k-1$ instances (one short of its maximum) and still requests one more. Then $n(k-1)$ instances are held. If $m \ge n(k-1)+1$, at least one instance is free, so some process's request is granted, it reaches $k$, finishes, and releases all its instances — then the next can finish, and so on: no deadlock is reachable. If $m \le n(k-1)$, the allocation "everyone holds $k-1$" is reachable, leaves nothing free, and every process waits forever: deadlock. ∎
:::

:::derivation{#peaks-derivation of="minres-thm" depth="standard"}
If the processes declare different peak demands $s_1, \dots, s_n$, the same argument gives the guarantee

$$ m \;\ge\; \sum_{i=1}^{n} (s_i - 1) + 1. $$

Rearranged: $\sum_i s_i < m + n$ — which is exactly GATE 2005's sufficient condition (option C). Sanity check: all $s_i = k$ gives $n(k-1)+1$, the theorem above.
:::

:::trick{#minres-trick title="One formula, three rearrangements" depth="standard"}
Memorise $m \ge n(k-1)+1$ and its two rearrangements: max safe processes $n \le (m-1)/(k-1)$; largest safe per-process need $K \le (m-1)/n + 1$. *Worked use (GATE 2018):* $m = 4$, $n = 3$ processes → largest $K$ with $3(K-1)+1 \le 4$ is $K = 2$. *Worked use (GATE 1992):* $m = 6$ drives, $k = 3$ → max safe $n = \lfloor 5/2 \rfloor = 2$.
:::

**Why it matters in GATE:** the whole numeric family — 1992, 1993, 1997, 1998, 2005, 2014, 2015, 2018, 2026 — is this one formula. *Common mistake:* answering $m = n \cdot k$ (enough for everyone at once) — that is sufficient but not minimal; GATE asks for the minimum or the boundary.

::::example{#ex-minres-basic level="easy" title="Five processes, two drives each" depth="quick"}
Five processes each may need at most 2 tape drives. What is the minimum number of drives that guarantees no deadlock?

:::step{why="Apply m ≥ n(k−1)+1 with n = 5, k = 2."}
$m \ge 5 \cdot 1 + 1 = 6$.
:::

:::answer
6 drives. With 5, all five could hold one each and want one more — frozen. (This is GATE 2026-1 Q25.)
:::
::::

::::example{#ex-minres-maxn level="medium" title="How many processes can share 10 drives?" depth="standard"}
A system has 10 tape drives; each process may need at most 3. What is the maximum number of processes for which the system is guaranteed deadlock-free?

:::step{why="Rearrangement: n ≤ (m−1)/(k−1) = 9/2 = 4.5, so n ≤ 4."}
Check n = 4: worst case holds 4×2 = 8, free 2 ≥ 1 — safe. n = 5: worst case holds 10, free 0 — deadlock possible.
:::

:::answer
4 processes. The formula gives the boundary directly; the check confirms both sides of it.
:::
::::

::::example{#ex-minres-peaks level="medium" title="Different peak demands" depth="standard"}
Three processes declare peak demands 2, 3 and 4 of one resource type. What minimum m guarantees no deadlock? Is m = 7 enough? m = 8?

:::step{why="Peaks formula: m ≥ (2−1)+(3−1)+(4−1)+1 = 1+2+3+1 = 7."}
Worst case: holdings 1, 2, 3 (total 6); with m = 7 one is free → someone finishes. With m = 6, all 6 held, everyone short by one → deadlock.
:::

:::answer
Minimum m = 7. So m = 7 is enough, m = 6 is not; m = 8 is also fine (the guarantee is a threshold, not an equality).
:::
::::

::::example{#ex-minres-k level="gate" title="Largest K that always avoids deadlock (2018-style)" depth="standard"}
Three processes share 4 instances of one type; each can request at most K instances, one at a time. Find the largest K that will ALWAYS avoid deadlock (NAT).

:::step{why="Need 3(K−1)+1 ≤ 4, i.e. 3(K−1) ≤ 3, i.e. K−1 ≤ 1."}
K ≤ 2. Check K = 2: worst case holds 3, free 1 — safe. K = 3: worst case would hold 6 > 4, i.e. with 4 held (e.g. 2,1,1) everyone still wants more and nothing is free — deadlock possible.
:::

:::answer
K = 2. (GATE 2018-cs-24, NAT answer 2.)
:::
::::

::::example{#ex-2006-style level="gate" title="The two finishers must cover the biggest need (2006-style)" depth="standard"}
All m instances of R are held: process i holds $x_i$ and has requested $y_i$ more. Exactly two processes p and q have $y_p = y_q = 0$. Which condition guarantees the system is not approaching deadlock?

:::step{why="p and q can finish now and release $x_p + x_q$ instances in total."}
For the reduction to continue, that released pool must cover the largest remaining request: $x_p + x_q \ge \max_{k \ne p,q} y_k$.
:::

:::step{why="Then the neediest process finishes next, releases even more, and the reduction cascades."}
If instead $x_p + x_q < \max y_k$, even after p and q finish nobody else can complete — the system is one step from deadlock.
:::

:::answer
$x_p + x_q \ge \max_{k \ne p,q} y_k$ (option B of GATE 2006). The check script verifies this equivalence by brute force over all small states.
:::
::::

:::note{#recap-minres title="Recap" depth="quick"}
Guarantee: $m \ge n(k-1)+1$; peaks: $m \ge \sum(s_i-1)+1$; equivalently $\sum s_i < m+n$. Rearrangements give max $n$ and max $K$. Deadlock is possible exactly when the worst case leaves zero free.
:::

## Starvation versus deadlock

:::intuition{#starve-intuition title="The unlucky student at the counter" depth="standard"}
Do not confuse a deadlock with bad luck. A student stands at a counter, and the clerk always serves somebody more important first. The student may wait for ever, but look around: the counter is busy the whole time, and others are finished and leave. This is **starvation**. In a deadlock, *nobody* in the circle moves.
:::

:::viz{#starve-viz spec="os-deadlock-conditions-starve" mode="animate" depth="standard"}
:::

:::definition{#starve-def term="Starvation" depth="standard"}
**Starvation** (or indefinite blocking) is a process being denied a resource forever **while the system continues to make progress** — other processes run, finish, and even get the same resource again. Deadlock is the special case where the waiting processes form a closed circle and none of them can ever proceed. Starvation needs no circle; deadlock needs one.
:::

**Why it matters in GATE:** IT-2008 asks it directly: a policy that forbids holding while requesting kills deadlock but not starvation. 2022's "unsafe ⇒ deadlock necessarily" is false for a related reason. *Common mistake:* using the two words interchangeably; in GATE they are distinct, and policies can remove one while leaving the other.

::::example{#ex-starve level="easy" title="Who is starving, who is deadlocked?" depth="quick"}
P1 and P2 alternate on the CPU forever; P3 is always ready but never scheduled. Separately, P4 holds R1 and wants R2 while P5 holds R2 and wants R1. Classify each situation.

:::step{why="The first: the system runs fine, but P3 is never chosen — indefinite postponement with progress elsewhere."}
That is starvation of P3. The second: P4 and P5 wait on each other forever — a closed circle.
:::

:::answer
P3 starves; P4 and P5 are deadlocked. Fixes differ: aging/fair scheduling for starvation; breaking a Coffman condition for deadlock.
:::
::::

::::example{#ex-starve-policy level="medium" title="Release-all policy (IT 2008 style)" depth="standard"}
A policy requires a process to release all its resources before requesting another. Which is true?

:::step{why="Releasing everything before a request means no process ever holds while waiting — condition 2 (hold and wait) is broken."}
No hold-and-wait ⇒ no circular wait of the hold-and-wait kind ⇒ deadlock cannot occur.
:::

:::step{why="But a process can still be perpetually outbid for the resources it needs — nothing in the policy forces fair turns."}
Starvation remains possible.
:::

:::answer
Starvation can occur but deadlock cannot (option B of IT-2008).
:::
::::

## Circular wait in code

In code questions the circle hides in the order of the lock calls. Write down, for each process, which lock it takes first and which second. If two processes take the same two locks in opposite orders, the circle is possible. Watch a ring of mutexes close:

:::viz{#pyq-2000-viz spec="os-deadlock-conditions-pyq-2000" mode="animate" depth="standard"}
:::

:::viz{#pyq-2001-viz spec="os-deadlock-conditions-pyq-2001" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2000 (mutex ring), 2001 (opposite order with busy-wait flags), 2013/2004 (lock ordering, next lesson), 2017 (self-deadlock on a non-reentrant lock). *Common mistake:* thinking a deadlock needs "many" resources — two processes and two resources in opposite order is enough, and one thread plus one non-reentrant lock can deadlock itself.

::::example{#ex-code-ring level="medium" title="Spot the ring" depth="standard"}
Processes P[0..4] each execute `wait(m[i]); wait(m[(i+1) % 5]); … signal(m[(i+1) % 5]); signal(m[i]);` with five binary mutexes. What can happen?

:::step{why="After each P[i] takes m[i], all five mutexes are held and each second wait blocks on the neighbour's mutex."}
The wait chain P0→P1→P2→P3→P4→P0 is a cycle — circular wait.
:::

:::answer
Deadlock (option B of GATE 2000): all four Coffman conditions hold; the fix is a consistent lock order.
:::
::::

::::example{#ex-selflock level="easy" title="One thread can deadlock itself" depth="standard"}
A single thread holds a non-reentrant lock L and calls lock(L) again. What happens?

:::step{why="The lock is non-reentrant: the second call blocks waiting for L to be released — by the thread itself."}
The wait-for graph has the self-loop thread→thread, a cycle of length one.
:::

:::answer
Deadlock with x = 1 thread and y = 1 lock (option D of GATE 2017). A reentrant lock would instead just count the acquisition.
:::
::::

::::example{#ex-2009-style level="gate" title="Will this timeline deadlock? (2009-style)" depth="standard"}
Two resource types R1 ×2, R2 ×1. At t = 0, P1 requests 1×R1 and P2 requests 1×R2. At t = 1, P1 requests 1×R2 and P2 requests 1×R1. Non-preemptive; requests granted only if fully satisfiable, else the process waits holding what it has. Deadlock?

:::step{why="t = 0: both requests fit. P1 gets 1×R1 (free R1: 2→1), P2 gets 1×R2 (free R2: 1→0). P1 holds R1, P2 holds R2."}
Free counts are now R1 = 1, R2 = 0.
:::

:::step{why="t = 1: P1 wants 1×R2 — free R2 is 0, so P1 waits, holding R1. P2 wants 1×R1 — free R1 is 1, so P2's request CAN be granted."}
The key is the free count of R1: it has TWO instances and only one is held.
:::

:::step{why="Grant P2's request: P2 finishes, releases R2 and R1; then P1's request for R2 is granted and P1 finishes."}
The would-be cycle P1→R2→P2→R1→P1 is broken by the free R1 instance — multi-instance rule.
:::

:::answer
Not deadlocked — this is the trap of the 2009 question family: always recompute free counts (R1 ×2, not ×1) before declaring a cycle fatal.
:::
::::

::::example{#ex-2010-style level="gate" title="A small request-pattern cycle check (2010-style)" depth="standard"}
Two single-instance resources R0, R1 and two processes. P0 requests R0 then R1; P1 requests R1 then R0. Each holds its first request while waiting for the second. Deadlock possible?

:::step{why="If both take their first resource: P0 holds R0, P1 holds R1; P0 waits for R1 (held by P1), P1 waits for R0 (held by P0)."}
The wait-for graph is P0→P1→P0 — a cycle on single-instance resources.
:::

:::answer
Yes — deadlock is possible (and inevitable once both hold their first resource). GATE 2010 generalises this pattern to n resources and k processes.
:::
::::

::::check{#check-basics title="Quick self-test" depth="standard"}
1) R ×2, P1 holds 1 and wants 1 more, P2 holds 1 and wants 1 more, none free. Deadlocked? 2) Minimum drives for 4 processes each needing 3? 3) Which edge direction is an assignment?

:::answer
1) Yes — free 0, all waiting, cycle. 2) 4·2+1 = 9. 3) Resource → process.
:::
::::

## GATE questions on this lesson

:::table{#radar title="GATE radar: deadlock conditions and graphs" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 21 (1992, 1993, 1994 ×2, 1997, 1998, 2000, 2001, 2005, 2006, 2009, 2010, 2014, 2015, 2017, 2018, 2022, 2025, 2026 ×2, IT-2008) |
| Marks | 8 one-mark, 12 two-mark, 1 five-mark-style descriptive pair (1994); mix of MCQ, MSQ, NAT, DESC |
| Pattern 1 | Minimum resources: n processes each needing k, or peaks s_i — 1992, 1993, 1997, 1998, 2005, 2014, 2015, 2018, 2026 |
| Pattern 2 | Read a resource-allocation graph: deadlocked? safe sequence? abort options — 1994, 2025, 2022 |
| Pattern 3 | Circular wait in code: mutex rings, opposite lock orders, interleavings — 2000, 2001, 2010, 2017 |
| Pattern 4 | Simulate requests over time — 2009 |
| Pattern 5 | Starvation vs deadlock; necessary vs sufficient conditions — 2022, 2026, IT-2008 |
| What examiners test | cycle ⇔ deadlock only for single instances; cycle in multi-instance graphs is necessary not sufficient; assignment edges run R→P, request edges P→R; m ≥ n(k−1)+1; free counts decide; unsafe ≠ deadlocked; self-loops count |
:::

Each question below says what it tests and which scene walks it through; revise the named blocks first. Every numeric or graph question has its own animated walkthrough.

**Minimum resources, n processes each needing k** — tests the $n(k-1)+1$ theorem; revise "The minimum-resources guarantee". Walkthroughs first:

:::viz{#pyq-1992-viz spec="os-deadlock-conditions-pyq-1992" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1992-a-2-xi" tests="minres-thm,minres-trick,minres-viz" depth="standard"}
:::

:::viz{#pyq-1998-viz spec="os-deadlock-conditions-pyq-1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-a-32" tests="minres-thm,minres-trick" depth="standard"}
:::

:::viz{#pyq-1997-viz spec="os-deadlock-conditions-pyq-1997" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1997-a-47" tests="minres-thm,minres-proof" depth="standard"}
:::

:::viz{#pyq-2014-viz spec="os-deadlock-conditions-pyq-2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-31" tests="minres-thm,minres-trick" depth="standard"}
:::

:::viz{#pyq-2018-viz spec="os-deadlock-conditions-pyq-2018" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2018-cs-24" tests="minres-trick,ex-minres-k" depth="standard"}
:::

:::viz{#pyq-2026a-viz spec="os-deadlock-conditions-pyq-2026a" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-1-cs-25" tests="minres-thm,ex-minres-basic" depth="standard"}
:::

**Peaks and sum conditions** — tests $\sum(s_i-1)+1$ and $\sum s_i < m+n$; revise the derivation:

:::viz{#pyq-1993-viz spec="os-deadlock-conditions-pyq-1993" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-7-9" tests="peaks-derivation,minres-thm" depth="standard"}
:::

:::viz{#pyq-2005-viz spec="os-deadlock-conditions-pyq-2005" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2005-cs-71" tests="peaks-derivation,minres-thm" depth="standard"}
:::

:::viz{#pyq-2006-viz spec="os-deadlock-conditions-pyq-2006" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2006-cs-66" tests="ex-2006-style,minres-thm" depth="standard"}
:::

**The 2015 boundary question** — tests the same formula at its edge. Note: our derivation (and the errata) show that with 6 resources and max 2 per process, deadlock needs $N \ge 6$, so strictly none of the printed options 1–4 can deadlock; the published key is D. Read the question with the formula, not the key:

:::viz{#pyq-2015-viz spec="os-deadlock-conditions-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-23" tests="minres-thm,minres-trick" depth="standard"}
:::

**Reading resource-allocation graphs** — tests free counts, cycles and the reduction; revise "Resource-allocation graphs" and "Multiple instances". The walkthrough runs the real 1994 figure and finds the safe sequence p2→p0→p1→p3:

:::viz{#pyq-1994-viz spec="os-deadlock-conditions-pyq-1994" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1994-b-50-a" tests="reduction,trap-cycle,rag-def" depth="standard"}
:::

:::pyq{id="cse-1994-b-50-b" tests="reduction,ex-multi-reduction" depth="standard"}
:::

**Aborting to recover** — tests cycle-breaking on a single-instance RAG; revise "Wait-for graphs". The walkthrough tests all four abort options:

:::viz{#pyq-2025-viz spec="os-deadlock-conditions-pyq-2025" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-2-cs-38" tests="wfg-rule,ex-wfg-abort" depth="standard"}
:::

**Necessary vs sufficient, edge directions, safe vs deadlocked** — tests the exact wording of the rules; revise the theorems above:

:::viz{#pyq-2022-viz spec="os-deadlock-conditions-pyq-2022" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2022-cs-16" tests="single-rule,trap-cycle,wfg-rule,coffman-thm" depth="standard"}
:::

:::viz{#pyq-2026b-viz spec="os-deadlock-conditions-pyq-2026b" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-1-cs-19" tests="rag-def,coffman-thm,single-rule" depth="standard"}
:::

**Circular wait in code** — tests the mutex ring and opposite lock orders; revise "Circular wait in code":

:::pyq{id="cse-2000-a-1-21" tests="coffman-thm,pyq-2000-viz,ex-code-ring" depth="standard"}
:::

:::viz{#pyq-2001-viz2 spec="os-deadlock-conditions-pyq-2001" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-b-67-b" tests="dl-def,ex-2010-style,pyq-2001-viz" depth="standard"}
:::

**Request patterns over many resources** — tests wait-for cycle search; revise "Wait-for graphs":

:::viz{#pyq-2010-viz spec="os-deadlock-conditions-pyq-2010" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2010-cs-46" tests="wfg-rule,ex-2010-style" depth="standard"}
:::

**Self-deadlock** — tests that a self-loop is a cycle; revise "Wait-for graphs":

:::viz{#pyq-2017-viz spec="os-deadlock-conditions-pyq-2017" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2017-1-cs-27" tests="wfg-def,ex-selflock" depth="standard"}
:::

**Simulating requests over time** — tests free-count bookkeeping at each event; revise "Multiple instances":

:::viz{#pyq-2009-viz spec="os-deadlock-conditions-pyq-2009" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2009-cs-30" tests="reduction,ex-2009-style,trap-cycle" depth="standard"}
:::

**Starvation vs deadlock under a policy** — tests the distinction; revise "Starvation versus deadlock":

:::viz{#pyq-2008it-viz spec="os-deadlock-conditions-pyq-2008it" mode="animate" depth="standard"}
:::

:::pyq{id="it-2008-it-54" tests="starve-def,ex-starve-policy,coffman-thm" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-04-01-q01" depth="standard"}
:::

:::practice{id="nx-os-04-01-q02" depth="standard"}
:::

:::practice{id="nx-os-04-01-q03" depth="standard"}
:::

:::practice{id="nx-os-04-01-q04" depth="standard"}
:::

:::practice{id="nx-os-04-01-q05" depth="standard"}
:::

:::practice{id="nx-os-04-01-q06" depth="standard"}
:::

:::practice{id="nx-os-04-01-q07" depth="standard"}
:::

:::practice{id="nx-os-04-01-q08" depth="standard"}
:::

:::practice{id="nx-os-04-01-q09" depth="standard"}
:::

:::practice{id="nx-os-04-01-q10" depth="standard"}
:::

:::practice{id="nx-os-04-01-q11" depth="standard"}
:::

:::practice{id="nx-os-04-01-q12" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Deadlock** = a set of processes each holding a resource and waiting for one held by another, in a closed circle. Waiting alone is never deadlock.
- **Coffman conditions** (each necessary; together sufficient for single instances): mutual exclusion, hold and wait, no preemption, circular wait.
- **Resource-allocation graph**: process circles, resource boxes ×k; assignment edges R→P (solid), request edges P→R (dashed). Free count = k − assignment edges out.
- **Single-instance rule**: cycle in the RAG ⇔ deadlock. **Multi-instance**: a cycle is necessary but not sufficient — run the **reduction** (grant any process whose whole request fits in the free pool, release its holdings, repeat); stuck with processes left ⇒ deadlocked, and the clearing order is a safe sequence.
- **Wait-for graph**: P_i→P_j when P_i waits for a resource P_j holds; single-instance cycles correspond exactly; self-loops count.
- **Minimum resources**: $m \ge n(k-1)+1$ guarantees deadlock-freedom; peaks: $m \ge \sum(s_i-1)+1$ ⇔ $\sum s_i < m+n$; rearrangements: $n \le (m-1)/(k-1)$, $K \le (m-1)/n + 1$. Deadlock possible iff the worst case leaves 0 free.
- **Starvation** ≠ deadlock: indefinite postponement while the system progresses (no circle needed); policies can remove one and not the other.
- In code, circular wait = incompatible lock orders; two processes + two resources suffice, and one thread + one non-reentrant lock can deadlock itself.
:::

## Common mistakes

- Declaring deadlock from a cycle in a MULTI-instance graph — write the free counts first and run the reduction (1994 is the classic counter-example).
- Drawing assignment edges as P→R — assignment is resource→process; P→R is a request (2026 asked this).
- Answering $m = n \cdot k$ for minimum resources — sufficient but not minimal; the guarantee is $n(k-1)+1$.
- Forgetting that "unsafe state" does not mean deadlocked, and that a multi-instance wait-for cycle is only necessary (2022).
- Treating starvation and deadlock as synonyms; deadlock needs the circle, starvation does not.
- Missing self-loops: one thread re-locking a non-reentrant lock it holds is already a deadlock (2017).
- In timeline questions (2009), recomputing free counts after every grant/release instead of trusting a stale "all resources busy" reading.
