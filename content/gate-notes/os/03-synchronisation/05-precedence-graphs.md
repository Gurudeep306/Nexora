---
id: precedence-graphs
subject: os
chapter: synchronisation
title: "Precedence graphs, fork/join and parbegin/parend"
order: 5
prerequisites: []
pyq_topics: [os/sync]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every graph, edge set, order count, semaphore count and possible output/value is computed by content/gate-notes/_checks/os/oslib_c3_05.py and re-checked in ch3_l05_precedence-graphs.py."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 4 (Processes: 4.4-4.5 threads/concurrency; fork/join and parbegin/parend in the concurrent-programming treatment) and ch. 6 (6.6 Semaphores: semaphores for ordering events between processes — the edge-enforcement pattern)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., sec. 2.2 (processes/threads) and 2.3 (IPC): 2.3.1 race conditions, 2.3.4 sleep/wakeup, 2.3.5 semaphores (semWait/semSignal for ordering); cobegin/coend and precedence graphs in ch. 2."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., ch. 5 (Concurrency): 5.3 semaphores (counting vs binary, ordering uses) and Appendix 5A (concurrent program design: parbegin/parend, precedence graph of a program)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, ch. 26 (Concurrency: An Introduction), ch. 27 (Thread API), ch. 31 (Semaphores): 31.4 semaphores for ordering — one semaphore per event."
  - "Hailperin, Operating Systems and Middleware (CC BY-SA), ch. 4 (Threads and Synchronization Patterns): 4.1-4.6 parbegin/parend (cobegin/coend) semantics, precedence graphs of concurrent programs, semaphores as the enforcement mechanism."
  - "POSIX/Linux man pages: fork(2), wait(2), pthread_create(3), sem_init(3), sem_wait(3), sem_post(3) — exact behaviour of the C programs shown; xv6 (MIT) process/locking chapters."
  - "PYQs: src/gate/questions.json (8 questions, 1991-1998, ids in the GATE radar) with verified solutions in src/gate/solutions; every graph and key re-derived in ch3_l05_precedence-graphs.py."
updated: "2026-12-03"
---

You make tea and toast for breakfast. The water must boil before you pour it. The bread must be toasted before you butter it. But does the water have to wait for the bread? No. You start both at once, and breakfast is ready sooner.

Without thinking, you have sorted your steps into "must wait for" and "can go together". A program with several processes needs the same sorting. Drawn on paper, it is called a **precedence graph**.

:::why{#why-precedence}
- **The problem:** a program has many steps. Some depend on each other, others could run at the same time.
- **The obvious way:** run them one after the other, in the order they were written. It is always correct.
- **Where it hurts:** the kettle waits for the toaster for no reason. On eight cores, seven do nothing.
- **The idea:** draw one arrow for every real "must finish before". Steps without a path between them may overlap. Then enforce each arrow with a semaphore.
:::

:::viz{#story-breakfast-viz spec="os-story-breakfast" mode="animate"}
:::

:::terms{#terms-precedence}
- **Statement, $S_i$:** one step of the program.
- **Edge, $S_i \to S_j$:** $S_j$ may start only when $S_i$ has finished.
- **DAG:** a directed graph without a circle. A circle would mean that everybody waits for everybody.
- **Topological order:** a list of all steps in which every arrow points forwards.
- **fork / join:** split into two flows / wait until all flows have arrived.
- **parbegin / parend:** a block whose parts all run at the same time.
:::

:::world{#world-precedence}
- **`make -j8`:** reads which file depends on which, and compiles up to eight independent files at once.
- **Cooking and building:** a site plan is a precedence graph. Walls before roof, but wiring and windows may overlap.
- **Your course plan:** "Data Structures before Algorithms" is an arrow. Subjects without an arrow can be taken together.
- **CPUs:** modern ones run instructions that do not depend on each other at the same time.
:::

**The path.** First the graph itself. Then two ways to *write* it as a program: `parbegin`/`parend` and `fork`/`join`. Then semaphores that enforce each arrow. At the end comes the favourite game of GATE: which outputs and final values are possible?

## Where this fits

- **You can already:** use a semaphore that starts at 0 to say "A before B".
- **What is still missing:** doing it for a whole net of steps, and seeing what may overlap.
- **How it differs from the last lesson:** there, semaphores kept processes *apart*. Here they put steps *in order*.
- **What comes next:** Chapter 4, deadlock, where the arrows do form a circle.

## The precedence graph: statements and "before" arrows

:::intuition{#pg-intuition title="A timetable drawn as dots and arrows" depth="standard"}
Write a dinner as steps: boil soup (S1), cook rice (S2), fry vegetables (S3), serve (S4). Now ask of every pair: *must one be finished before the other starts?*

- Serving needs all three: S1→S4, S2→S4, S3→S4.
- Soup, rice and vegetables do not need each other. No arrows.

These arrows are the precedence graph. A cook with one stove must choose *some* order that respects all the arrows, a **topological order**. A cook with three stoves does the first three together.
:::

:::definition{#pg-def term="Precedence graph" depth="standard"}
A **precedence graph** is a directed acyclic graph (DAG). Its nodes are the statements (or processes) $S_1, \dots, S_n$. An edge $S_i \to S_j$ means: **$S_j$ may start only after $S_i$ has finished**.

- An edge is a rule about order, not a flow of data.
- If there is no path between $S_i$ and $S_j$ in either direction, they are **independent**. They may run in either order, or at the same time.
:::

:::viz{#pg-basics-viz spec="os-precedence-graphs-basics" mode="animate" depth="standard"}
:::

:::definition{#pg-orders term="Execution order = topological order" depth="standard"}
A **legal execution order** is any sequence of the statements in which each one comes after all its predecessors. These are exactly the **topological orders** of the graph.

- On one CPU, each run follows one topological order, one statement at a time.
- On several CPUs, independent statements may overlap. Along every arrow, one still finishes before the other starts.
:::

:::note{#pg-orders-note title="Why this matters in GATE" depth="quick"}
"How many different outputs / orders are possible?" is answered by counting topological orders (when statements are atomic) or by enumerating interleavings (when they are not). **Common mistake:** counting all $n!$ permutations of the statements instead of only those that respect the arrows.
:::

::::example{#ex-pg-small level="easy" title="Draw the graph for four given constraints" depth="quick"}
Constraints: S1 before S2; S1 before S3; S2 before S4; S3 before S4. Draw the precedence graph and list all legal orders.

:::step{why="Each 'before' rule is one arrow: S1→S2, S1→S3, S2→S4, S3→S4."}
The graph is the diamond: S1 at the top, S4 at the bottom, S2 and S3 in the middle.
:::

:::step{why="S1 must come first (no predecessors); S4 must come last (both S2 and S3 point into it); S2 and S3 are independent and may swap."}
Legal orders: S1 S2 S3 S4 and S1 S3 S2 S4.
:::

:::answer
Diamond graph with 4 edges; exactly 2 legal orders. The count is computed by enumerating linear extensions in the check script.
:::
::::

:::trick{#trick-orders title="Count topological orders by the ready set" depth="standard"}
To list or count all topological orders: repeatedly pick any statement whose predecessors have all been listed (the **ready set**). Worked use: the 1996 graph (S1→S3, S2→S3, S3→S5, S4→S5) has ready set {S1, S2, S4} at the start; enumerating every choice gives **8** orders. Worked use 2: the diamond has ready set {S1}, then {S2, S3}, then {S4}: 2 orders.
:::

:::viz{#pg-orders-viz spec="os-precedence-graphs-orders" mode="animate" depth="standard"}
:::

::::example{#ex-pg-count-orders level="medium" title="How many legal orders does the 1996 graph have?" depth="standard"}
Graph: S1→S3, S2→S3, S3→S5, S4→S5. Count the topological orders.

:::step{why="Ready at start: S1, S2, S4 (no predecessors). S3 waits for S1 and S2; S5 waits for S3 and S4."}
Enumerate by always choosing from the ready set.
:::

:::step{why="Choosing S1, S2 in either order then S3, with S4 anywhere before S5: the enumeration gives exactly 8 orders (all listed in the scene above)."}
Count = 8.
:::

:::answer
8 legal orders. Every run of the program follows exactly one of them.
:::
::::

## parbegin/parend: the block notation for concurrency

A picture is nice, but a program is text. How do you *write* "at the same time"? Listen to a manager: "Do A. Then three teams start. Team 1 does B then C, team 2 does D, team 3 does E. When **all** teams are done, do F." The word "then three teams" is `parbegin`, and "when all are done" is `parend`.

:::definition{#pg-parbegin term="parbegin/parend (cobegin/coend)" depth="standard"}
```
S0
parbegin          // also written cobegin
    begin S1; S2 end;    // branch 1
    S3;                  // branch 2
    begin S4; S5 end     // branch 3
parend            // also written coend
S6
```
Semantics: `S0` runs first. Then **all branches start together** — they run concurrently, in any interleaving or truly in parallel. `S6` runs only after **every branch has finished**. Branches do not impose any order on each other. `begin…end` just groups statements into one branch; `S2:S4` (colon) also means "S2 then S4".
:::

:::definition{#pg-parbegin-to-graph term="parbegin program → precedence graph (the 3 rules)" depth="standard"}
1. **Sequence rule:** in `A; B`, every *last* statement of A gets an edge to every *first* statement of B.
2. **Fork rule:** the statement(s) before a `parbegin` get edges to the *first* statement of **every** branch.
3. **Join rule:** the *last* statement(s) of **every** branch get edges to whatever follows the `parend`.

No edges are ever drawn between two branches — they are concurrent.
:::

:::note{#pg-parbegin-note title="Why this matters in GATE" depth="quick"}
GATE 1992, 1994 and 1998 all ask exactly these conversions. **Common mistake:** drawing an edge from one branch to another (e.g. S2→S3 when they are sibling branches) — siblings never constrain each other; only first/last statements connect to the outside.
:::

:::viz{#pyq-1992-viz spec="os-precedence-graphs-pyq-1992" mode="animate" depth="standard"}
:::

Before the question, one line: **this PYQ tests the three conversion rules**; revise "parbegin program → precedence graph" and the scene above.

:::pyq{id="cse-1992-b-12-a" tests="pg-parbegin,pg-parbegin-to-graph,pyq-1992-viz" depth="standard"}
:::

::::example{#ex-pg-1992-rules level="gate" title="Apply the three rules to the 1992 program" depth="standard"}
Program: `S1; parbegin begin S2; S4 end; begin S3; parbegin S5; begin S6; S8 end parend end; S7 parend; S9`.

:::step{why="Rule 1: S1 is followed by the parbegin, so rule 2 fires: S1→first of each branch = S1→S2, S1→S3, S1→S7."}
Three edges from S1.
:::

:::step{why="Inside branch 1: S2→S4 (rule 1). Inside branch 2: S3→S5 and S3→S6 (rule 2 of the inner parbegin), and S6→S8 (rule 1)."}
S2→S4, S3→S5, S3→S6, S6→S8.
:::

:::step{why="Rule 3: the lasts of the outer branches — S4, S8, S7 — all point to S9."}
S4→S9, S8→S9, S7→S9.
:::

:::answer
11 edges: S1→S2, S1→S3, S1→S7, S2→S4, S3→S5, S3→S6, S6→S8, S4→S9, S5→S9, S8→S9, S7→S9 — matching the official key of GATE 1992-b-12-a.
:::
::::

### Graph → parbegin/parend

:::definition{#pg-graph-to-parbegin term="Precedence graph → parbegin program (the recipe)" depth="standard"}
From a graph to a program:

1. Drop the arrows that follow from others (transitive reduction).
2. Put statements with no path between them into different branches of one `parbegin`.
3. Keep everything else in sequence, and check that each remaining arrow is produced by the rules above.

It works with parbegin/parend **alone** exactly when the graph is **series-parallel** (next section).
:::

The reverse direction: given a graph, write a program. The recipe: find statements that can run together (no path between them) and put them in one `parbegin`; keep everything else sequential. A graph can be written with parbegin/parend **alone** exactly when it is **series-parallel** (next section).

:::viz{#pyq-1998-viz spec="os-precedence-graphs-pyq-1998" mode="animate" depth="standard"}
:::

**This PYQ tests graph → parbegin conversion**; revise the recipe above.

:::pyq{id="cse-1998-b-76-b" tests="pg-graph-to-parbegin,pyq-1998-viz" depth="standard"}
:::

::::example{#ex-pg-1998-convert level="gate" title="Convert the 1998 graph into a parbegin program" depth="standard"}
Graph edges: S1→S2, S1→S3, S1→S4, S1→S5, S2→S4, S4→S5, S3→S5.

:::step{why="S1 has no predecessors: it comes first. S5 has the most predecessors: it comes last. The dashed S1→S4 and S1→S5 edges are implied by longer paths — ignore them (transitive)."}
Covering edges: S1→S2, S1→S3, S2→S4, S3→S5, S4→S5.
:::

:::step{why="After S1, both S3 and the sequence S2;S4 may start — they are independent — so they form two branches of one parbegin. Both must finish before S5."}
Program: `S1; parbegin S3; begin S2; S4 end parend; S5`.
:::

:::answer
`S1; parbegin S3; begin S2; S4 end parend; S5` — the official answer of GATE 1998-b-76-b.
:::
::::

### Sequential code with loops: the 1994 question

:::viz{#pyq-1994-viz spec="os-precedence-graphs-pyq-1994" mode="animate" depth="standard"}
:::

**These two PYQs test sequential-code → graph and convertibility**; revise the conversion rules. Note the loop-back edge in the scene.

:::pyq{id="cse-1994-b-49-a" tests="pg-parbegin-to-graph,pyq-1994-viz" depth="standard"}
:::

:::pyq{id="cse-1994-b-49-b" tests="pg-graph-to-parbegin,pg-series-parallel" depth="standard"}
:::

::::example{#ex-pg-1994-loop level="gate" title="The loop code of 1994, honestly" depth="standard"}
S1: read n; S2: i:=1; S3: if i>n goto next; S4: a(i):=i+1; S5: i:=i+1; S6: next: write a(i).

:::step{why="S1 and S2 are independent and both precede S3; S3 branches to S4 (loop body) or S6 (exit); S4→S5; S5→S6 — and the loop sends control back: S5→S3."}
Edges: S1→S3, S2→S3, S3→S4, S3→S6, S4→S5, S5→S6, plus the back edge S5→S3.
:::

:::step{why="The official key lists S1→S3, S2→S3, S3→S4, S3→S6, S2→S4, S4→S5, S4→S6, S5→S6 — the last three are implied (transitive) and the back edge S5→S3 is not a precedence edge of a single pass; see the errata note. Ignoring the back edge, the covering edges are S1→S3, S2→S3, S3→S4, S4→S5, S5→S6."}
Convertible: `parbegin S1; S2 parend; S3; S4; S5; S6`.
:::

:::answer
Yes (for one pass): parbegin S1; S2 parend; S3; S4; S5; S6 — official answer of 1994-b-49-b. A real loop needs the back edge, which parbegin/parend alone cannot express.
:::
::::

## Which graphs can parbegin/parend alone express? (1991)

:::definition{#pg-series-parallel term="Series-parallel graph" depth="standard"}
A DAG is **series-parallel** if you can shrink it to a single edge by repeating two moves:

- **Series:** a node with exactly one arrow in and one arrow out is replaced by one arrow.
- **Parallel:** two arrows between the same two nodes become one.

In other words, it is properly nested, like brackets.
:::

:::viz{#pg-1991-viz spec="os-precedence-graphs-1991" mode="animate" depth="standard"}
:::

**This PYQ tests the series-parallel characterisation**; revise the definition above and the reduction scene.

:::pyq{id="cse-1991-a-1-xii" tests="pg-series-parallel,pg-1991-viz" depth="standard"}
:::

::::example{#ex-pg-sp level="medium" title="Is the N-graph expressible with parbegin alone?" depth="standard"}
Graph: a→b, c→b, c→d (the "N" shape).

:::step{why="Try to reduce: b has two predecessors (a, c); c has two successors (b, d); a and d are series nodes, but merging them leaves b with in-degree 2 and c with out-degree 2 — no further merge is possible and no duplicate edges exist."}
The reduction gets stuck at 4 nodes.
:::

:::answer
No — the N-graph is not series-parallel, so no parbegin/parend-only program can express it. (It needs semaphores, or an extra edge.) The diamond IS series-parallel: S1; parbegin S2; S3 parend; S4.
:::
::::

:::note{#pg-sp-note title="Why this matters in GATE" depth="quick"}
GATE 1991-a-1-xii asks for exactly this: parbegin/parend alone works **iff the precedence graph is series-parallel (properly nested)**. **Common mistake:** answering "any DAG" — loops and N-shapes are not expressible without semaphores.
:::

## fork/join: process-level concurrency

Nested blocks cannot express every graph. `fork` and `join` are looser. `fork` says: "from here, one more helper works on that part." `join` says: "whoever arrives here waits, until all have arrived; only then does **one** go on." With them you can draw arrows across blocks.

:::definition{#pg-fork-join term="fork and join (GATE's convention)" depth="standard"}
- **fork L**: creates a new process that starts executing at label L; the forking process continues at its next statement. Both run concurrently.
- **join x**: the executing process **decrements** the synchronisation variable x by 1. **If the new value is not 0, the process TERMINATES; if it is 0, the process continues** after the join. So if a counter is initialised to k and exactly k processes join it, exactly the last one survives and proceeds.

(Books phrase join differently — some say "block until 0"; GATE 1996's official key follows the terminate-if-nonzero reading stated in the question, and that is the convention this lesson and all our derivations use.)
:::

:::viz{#pyq-1996-viz spec="os-precedence-graphs-pyq-1996" mode="animate" depth="standard"}
:::

**This PYQ tests fork/join → precedence graph**; revise the semantics above.

:::pyq{id="cse-1996-b-69" tests="pg-fork-join,pg-fork-join-graph,pyq-1996-viz" depth="standard"}
:::

::::example{#ex-pg-1996-derive level="gate" title="Derive the 1996 graph from the fork/join program" depth="standard"}
```
N = 2; M = 2
fork L3; fork L4
S1
L1: join N
S3
L2: join M
S5
goto next
L3: S2; goto L1
L4: S4; goto L2
next:
```

:::step{why="Two children are forked (L3 runs S2 then joins N; L4 runs S4 then joins M). Main runs S1 then joins N. N=2 is joined by exactly two processes (main and the L3 child); the first to join terminates, the last continues to S3."}
So S3 can run only after both S1 (main reached join N) and S2 (child reached join N) — edges S1→S3 and S2→S3.
:::

:::step{why="Similarly M=2 is joined by main (after S3) and the L4 child (after S4): S5 runs after both — edges S3→S5 and S4→S5."}
Precedence graph: S1→S3, S2→S3, S3→S5, S4→S5.
:::

:::answer
4 edges — the official answer of GATE 1996-b-69. Re-derived by exploring all 32 schedules in the check script.
:::
::::

::::example{#ex-fj-mini level="easy" title="A minimal fork/join: who must finish before S3?" depth="quick"}
```
N = 2
fork L2
S1
L1: join N
S3
goto end
L2: S2
goto L1
end:
```
Which statements must finish before S3 can run in every execution?

:::step{why="N = 2 is joined by exactly two processes: main (after S1) and the child (after S2). The first to join sees a non-zero result and terminates; the last one to join sees 0 and survives — so S3 runs only after BOTH joins happened."}
S3 is gated by both S1 and S2.
:::

:::step{why="Exploring all schedules: every complete run has S1 and S2 before S3 (e.g. S2 S1 S3 or S1 S2 S3)."}
Precedence edges: S1→S3 and S2→S3.
:::

:::answer
Both S1 and S2 must finish before S3 in every execution — 2 edges. (Verified by schedule exploration in the check.)
:::
::::

### Converting between fork/join and the graph

:::definition{#pg-fork-join-graph term="fork/join program → precedence graph" depth="standard"}
How do you get the arrows? Keep the pairs "A before B" that hold in **every** possible run.

Statement S after `join x`, with the counter starting at k, can run only when all k flows have arrived there. So S gets an edge from the last statement of each flow. The 1996 program below was worked out in this way, over all 32 schedules, by the check script.
:::

:::trick{#trick-fj title="fork/join → edges recipe" depth="standard"}
- `fork L` makes two flows. Statement before it → first statement of *each* flow.
- `join x` collects flows. Statement S after it needs **all k** of them, so S gets an edge from the last statement of every flow that arrives.

*Worked use:* 1996's S3 stands after `join N` with N = 2. It gets edges from S1 (the main flow) and from S2 (the child that started at L3).
:::

## Enforcing a precedence graph with semaphores

Now make the computer obey the arrows. Think of a relay race: you may start only when you hold the baton. A semaphore that starts at 0 is a baton nobody holds yet. The runner before you does V, and you do P. So: one arrow, one semaphore.

:::definition{#pg-sem-enforce term="One semaphore per edge" depth="standard"}
To enforce the edge $S_i \to S_j$: create a semaphore $s_{ij}$ initialised to **0**. $S_j$ executes **P(s_ij)** before its own code; $S_i$ executes **V(s_ij)** after its own code. Since $s_{ij} = 0$, the first P blocks until the V — the edge is enforced. P never fails, so no statement can slip through early.
:::

:::note{#pg-sem-gate-note title="Why this matters in GATE" depth="quick"}
GATE 1993 asks for exactly this construction. **Common mistake:** initialising the edge semaphores to 1 (that would let the successor run immediately, enforcing nothing) or putting P after the predecessor's V in the same process (meaningless). The pattern is always: **successor P's before itself, predecessor V's after itself, initial value 0**.
:::

:::viz{#pyq-1993-viz spec="os-precedence-graphs-pyq-1993" mode="animate" depth="standard"}
:::

**This PYQ tests semaphore enforcement of a graph**; revise "One semaphore per edge".

:::pyq{id="cse-1993-ii-c-22" tests="pg-sem-enforce,pyq-1993-viz" depth="standard"}
:::

::::example{#ex-pg-1993-sem level="gate" title="The 1993 graph: how many semaphores?" depth="standard"}
Graph: S1→S2, S1→S3, S2→S4, S2→S5, S3→S5, S6→S4, S6→S5.

:::step{why="No edge is implied by a longer path (check each pair: S1→S5 is not an edge; S2→S4 has no alternative path). So the transitive reduction is the graph itself: 7 edges."}
7 covering edges.
:::

:::step{why="One semaphore per covering edge, all initialised to 0: S1 does V(a),V(b) after itself; S2 does P(a) before itself and V(c),V(d) after; S3 does P(b), then V(e); S6 does V(f),V(g); S4 does P(c),P(f); S5 does P(d),P(e),P(g); and so on."}
7 semaphores a…g (any names), init 0.
:::

:::answer
7 semaphores — one per edge, matching the official answer of GATE 1993-ii-c-22.
:::
::::

### The minimum number of semaphores

:::definition{#pg-sem-min-def term="Transitive reduction and the minimum count" depth="standard"}
An edge $u \to v$ is **redundant (transitive)** if a longer path $u \to \dots \to v$ already exists — enforcing it again adds nothing. The **transitive reduction** of a DAG is the smallest edge set with the same reachability. For the safe one-semaphore-per-edge construction, the minimum number of semaphores equals the number of edges in the **transitive reduction**.
:::

:::viz{#pg-sem-min-viz spec="os-precedence-graphs-sem-min" mode="animate" depth="standard"}
:::

:::trick{#trick-tr title="Drop transitive edges before counting semaphores" depth="standard"}
Before you count, delete every edge $u\to v$ for which a longer path from u to v exists.

*Worked use:* the 1998 graph has 7 edges drawn. S1→S4 and S1→S5 also follow from longer paths. **5** edges remain, so 5 semaphores are enough with one semaphore per edge.

Another one: in a chain S1→S2→S3→S4, three edges are enough, not one for each of the 6 pairs.
:::

**Try it: run your own graph.** Each arrow carries its semaphore. A green statement may run now: tap the statements in any order you like.

:::machine{#fig-arrows spec="os-03-arrows" depth="quick"}
:::

- **GATE 1993:** 7 arrows, 7 semaphores. Of the 720 orders of six statements, 19 are left.
- **One arrow too many:** S1→S4 is dashed, because the other arrows already say it. 4 semaphores are enough.
- **A simple chain:** only one order is left. The semaphores have made the parallel program run one after the other.
- **Write your own:** type the arrows of a question and compare the number of semaphores.

::::example{#ex-pg-min-sem level="medium" title="Minimum semaphores for a diamond plus a transitive edge" depth="standard"}
Edges: S1→S2, S1→S3, S2→S4, S3→S4, S1→S4. Minimum semaphores?

:::step{why="S1→S4 is implied by S1→S2→S4 (and S1→S3→S4): transitive, drop it."}
TR = {S1→S2, S1→S3, S2→S4, S3→S4}: 4 edges.
:::

:::answer
4 semaphores. The direct S1→S4 edge needs none — S4's P's on the two incoming edges already force S1 to have finished.
:::
::::

::::example{#ex-pg-share level="medium" title="When one semaphore CAN cover two edges" depth="standard"}
Edges: S1→S2 and S1→S3 (one source, two successors). Must we use two semaphores?

:::step{why="A binary semaphore's single V wakes only one waiter, so S2 and S3 cannot share a binary semaphore with one V each. But a COUNTING semaphore can: S1 runs V(a); V(a) — two signals on one semaphore a = 0 — and both S2 and S3 run P(a) before themselves. Both are released."}
One counting semaphore a suffices.
:::

:::answer
One counting semaphore with two V's from S1 — this is the sharing pattern behind IT-2005-cs-42 (constraints in the same direction share one flag). Rule of thumb: same source + one signal per edge can share a counting semaphore; different sources feeding one successor cannot share.
:::
::::

### Walking an enforced graph

:::viz{#pg-trace-viz spec="os-precedence-graphs-trace" mode="animate" depth="standard"}
:::

::::example{#ex-pg-trace level="medium" title="Trace the diamond enforced with 4 semaphores" depth="standard"}
Diamond S1→{S2,S3}→S4 with semaphores eS1_S2, eS1_S3, eS2_S4, eS3_S4 (all 0). One legal interleaving: S1 runs and signals both; S2 passes P, runs, signals S4's first edge; S3 likewise; S4 passes both P's and runs.

:::step{why="S2's P(eS1_S2) finds the value 1 (after S1's V) and passes without blocking; S4's two P's block until S2 and S3 have both V'd."}
Output order S1 S2 S3 S4 (or S1 S3 S2 S4).
:::

:::answer
The semaphore-enforced program reproduces exactly the legal orders of the graph — 2 outputs for the diamond, no deadlock. Verified by exhaustive exploration in the check.
:::
::::

## Reading a graph off a cobegin/semaphore program (1995)

:::definition{#pg-vp-edge term="V→P pair = precedence edge" depth="standard"}
In a cobegin/coend program where every semaphore starts at 0, each **P(x)** can pass only after some other branch has executed **V(x)**. If Si runs V(x) and the branch containing Sj runs P(x) before Sj, then Si → Sj is a precedence edge.
:::

:::viz{#pyq-1995-viz spec="os-precedence-graphs-pyq-1995" mode="animate" depth="standard"}
:::

**This PYQ tests reading a graph off a semaphore program**; revise "V→P pair = precedence edge".

:::pyq{id="cse-1995-b-67" tests="pg-vp-edge,pyq-1995-viz" depth="standard"}
:::

::::example{#ex-pg-1995-read level="gate" title="Read the 1995 graph from the branches" depth="standard"}
Nine branches; e.g. branch 1 is `S1; V(a); V(b)`, branch 2 is `P(a); S2; V(c); V(d)`.

:::step{why="P(a) in branch 2 is gated by V(a) from S1's branch: edge S1→S2. V(b) gates branch 6's P(b) before S3: edge S1→S3."}
S1→S2, S1→S3.
:::

:::step{why="Similarly V(c),V(d) from S2 gate S4,S5; V(e),V(f) from S4,S5 gate S7; V(g),V(h) from S3 gate S6,S8; V(i) from S6 and V(h) from S3 gate S8; V(j),V(k) gate S9."}
All 11 edges: S1→S2, S1→S3, S2→S4, S2→S5, S4→S7, S5→S7, S3→S6, S3→S8, S6→S8, S7→S9, S8→S9.
:::

:::answer
11 edges — the official answer of GATE 1995-b-67, re-derived mechanically in the check script.
:::
::::

## Counting possible outputs and final values

"Which outputs are possible?" Think of shuffling cards when some pairs must keep their order. Every shuffle that respects the pairs is a possible run.

But be careful with statements like `x = x + 1`. As you know from Lesson 1, they are **not** one card. They are a read and a write, and other cards can get in between. That is where surprising final values come from.

:::definition{#pg-outputs term="Possible outputs of a concurrent program" depth="standard"}
- **If every statement is atomic** (one print, for example): take every topological order, carry out the statements in that order, and collect the outputs.
- **If statements are not atomic** (such as `x = x + 1`): split each into its small steps, read and write. List all interleavings that respect the graph, and collect the different outputs or final values.
:::

:::viz{#pg-outputs-viz spec="os-precedence-graphs-outputs" mode="animate" depth="standard"}
:::

::::example{#ex-pg-outputs level="medium" title="How many outputs for A,B,C with only A→C?" depth="standard"}
A prints a, B prints b, C prints c; the only edge is A→C.

:::step{why="Enumerate topological orders: B is free, C must follow A."}
Orders: A B C, A C B, B A C → outputs abc, acb, bac.
:::

:::step{why="Any order with C before A (cab, cba, bca) violates the edge and is impossible."}
Exactly 3 outputs.
:::

:::answer
3 possible outputs: abc, acb, bac. Computed by the explorer in the check script.
:::
::::

:::viz{#pg-values-viz spec="os-precedence-graphs-values" mode="animate" depth="standard"}
:::

::::example{#ex-pg-values level="medium" title="Possible final values of x" depth="standard"}
x = 0. A runs `x = x+1`; B runs `x = x+1`; no edge between them (each is read-then-write).

:::step{why="Serialised: A reads 0, writes 1; B reads 1, writes 2 → final 2."}
One possible final value: 2.
:::

:::step{why="Overlapped: A reads 0, B reads 0, A writes 1, B writes 1 → one increment lost, final 1."}
Another: 1.
:::

:::answer
Possible final values: {1, 2}. With an edge A→B added, only 2 is possible — a precedence edge serialises the pair and removes the race. (Same idea as the race-condition PYQs 2015, 2019, 2024 in the critical-section lesson.)
:::
::::

::::example{#ex-pg-values2 level="medium" title="x+1 against x+2, no edge" depth="standard"}
x = 0. A runs `x = x+1`, B runs `x = x+2`, no edge between them.

:::step{why="Serial orders: (0+1)+2 = 3 or (0+2)+1 = 3. Overlaps: both read 0 → finals 1 (A last) or 2 (B last)."}
Possible finals: 1, 2, 3.
:::

:::answer
3 possible final values: {1, 2, 3} — computed by micro-step interleaving exploration in the check.
:::
::::

### Bernstein's conditions: when may two statements overlap safely?

:::definition{#pg-bernstein term="Bernstein's conditions" depth="standard"}
Let statement $S_i$ have **read set** $I_i$ and **write set** $W_i$. Two statements $S_1, S_2$ may run **concurrently in any order without changing the result** iff all three hold: $I_1 \cap W_2 = \emptyset$, $W_1 \cap I_2 = \emptyset$, $W_1 \cap W_2 = \emptyset$. In the precedence graph, such a pair has no path between them — the graph's missing edges are exactly where concurrency is safe.
:::

:::viz{#pg-bernstein-viz spec="os-precedence-graphs-bernstein" mode="animate" depth="standard"}
:::

::::example{#ex-pg-bernstein level="easy" title="Which pairs of three statements may overlap?" depth="quick"}
S1: reads x, writes y. S2: reads z, writes w. S3: reads x, writes x.

:::step{why="S1 vs S2: all three intersections are empty ({x}∩{w}=∅, {y}∩{z}=∅, {y}∩{w}=∅) — safe."}
S1 and S2 may run concurrently.
:::

:::step{why="S1 vs S3: I1∩W3 = {x}∩{x} ≠ ∅ — S1 reads x while S3 writes x: conflict. S2 vs S3: {z,w} vs {x} disjoint on both sides — safe."}
Pairs (S1,S2) and (S2,S3) are safe; (S1,S3) is not.
:::

:::answer
(S1,S2) and (S2,S3) may overlap; (S1,S3) may not. Computed with bernstein_ok in the check.
:::
::::

:::note{#pg-bernstein-note title="Why this matters in GATE" depth="quick"}
"Which statements can execute concurrently?" is Bernstein; "which orders are legal?" is topological. **Common mistake:** saying two statements conflict because one writes a variable the other *reads* — that IS a conflict (I∩W), but two readers of the same variable do NOT conflict.
:::

## The same ideas in real code: POSIX

Three small, complete programs. The first enforces a chain S1→S2→S3 with two semaphores — the output is deterministic:

```c
#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t s2, s3;   /* one semaphore per precedence edge, all start at 0 */

void *st1(void *arg) {
    printf("1");
    sem_post(&s2);          /* V(s2): S1 done, release S2 */
    return NULL;
}
void *st2(void *arg) {
    sem_wait(&s2);          /* P(s2): wait for S1 */
    printf("2");
    sem_post(&s3);          /* V(s3): release S3 */
    return NULL;
}
void *st3(void *arg) {
    sem_wait(&s3);          /* P(s3): wait for S2 */
    printf("3\n");
    return NULL;
}

int main(void) {
    pthread_t a, b, c;
    sem_init(&s2, 0, 0);
    sem_init(&s3, 0, 0);
    pthread_create(&a, NULL, st1, NULL);
    pthread_create(&b, NULL, st2, NULL);
    pthread_create(&c, NULL, st3, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    pthread_join(c, NULL);
    sem_destroy(&s2);
    sem_destroy(&s3);
    return 0;
}
```

```text
123
```

The second enforces the diamond S1→{S2,S3}→S4 with four semaphores; S2 and S3 may swap, so the output is `1234` or `1324`:

```c
#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>

sem_t s2, s3, s4a, s4b;   /* one semaphore per edge of the graph */

void *st1(void *arg) {
    printf("1");
    sem_post(&s2);
    sem_post(&s3);
    return NULL;
}
void *st2(void *arg) {
    sem_wait(&s2);
    printf("2");
    sem_post(&s4a);
    return NULL;
}
void *st3(void *arg) {
    sem_wait(&s3);
    printf("3");
    sem_post(&s4b);
    return NULL;
}
void *st4(void *arg) {
    sem_wait(&s4a);         /* both S2 and S3 must finish before S4 */
    sem_wait(&s4b);
    printf("4\n");
    return NULL;
}

int main(void) {
    pthread_t a, b, c, d;
    sem_init(&s2, 0, 0);
    sem_init(&s3, 0, 0);
    sem_init(&s4a, 0, 0);
    sem_init(&s4b, 0, 0);
    pthread_create(&a, NULL, st1, NULL);
    pthread_create(&b, NULL, st2, NULL);
    pthread_create(&c, NULL, st3, NULL);
    pthread_create(&d, NULL, st4, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    pthread_join(c, NULL);
    pthread_join(d, NULL);
    return 0;
}
```

```text
1234 or 1324
```

The third shows `fork` creating real process-level concurrency, with `wait` giving the order (the child prints first because the parent waits):

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main(void) {
    pid_t pid = fork();
    if (pid == 0) {
        printf("child\n");   /* the forked process runs from here */
    } else {
        wait(NULL);          /* parent blocks until the child exits */
        printf("parent\n");
    }
    return 0;
}
```

```text
child
parent
```

All three are compiled with `gcc -Wall -Werror -pthread` and their outputs asserted in the check script. `fork` is the process-level cousin of the thread-level `pthread_create` used above; GATE's `fork/join` notation is a idealised version of exactly this pair of calls plus a counter.

## GATE questions on this lesson

:::table{#radar title="GATE radar: precedence graphs, fork/join, parbegin/parend" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 8 (1991, 1992, 1993, 1994 ×2, 1995, 1996, 1998) |
| Marks | 1991: 2-mark fill-in; 1992, 1994, 1998: descriptive; 1993, 1995, 1996: 5-mark descriptive |
| Pattern 1 | parbegin/parend program → precedence graph: 1992, 1998-b-76-b, 1994 |
| Pattern 2 | graph → parbegin/parend (or semaphore program): 1998-b-76-b, 1993, 1994-b-49-b |
| Pattern 3 | cobegin/coend with semaphores → graph: 1995 |
| Pattern 4 | fork/join program → graph: 1996 |
| Pattern 5 | which graphs parbegin alone can express: 1991 (series-parallel) |
| What examiners test | edge rules of each notation; one semaphore per edge (init 0); join decrements and terminates if the result is not 0; topological orders = legal runs; min semaphores = edges of the transitive reduction; possible outputs/values by enumerating interleavings |
:::

Each question says what it tests and which part to revise. Every conversion question has its own animated walkthrough above — watch it before you try the question.

**parbegin alone iff series-parallel** — revise "Which graphs can parbegin/parend alone express?":

:::pyq{id="cse-1991-a-1-xii" tests="pg-series-parallel" depth="standard"}
:::

**parbegin program → graph (three rules)** — revise "parbegin program → precedence graph":

:::pyq{id="cse-1992-b-12-a" tests="pg-parbegin-to-graph,pg-parbegin" depth="standard"}
:::

**graph → semaphore program, one semaphore per edge** — revise "Enforcing a precedence graph with semaphores":

:::pyq{id="cse-1993-ii-c-22" tests="pg-sem-enforce,pg-sem-min-def" depth="standard"}
:::

**sequential code → graph; loop caveat; convertibility** — revise "Sequential code with loops":

:::pyq{id="cse-1994-b-49-a" tests="pg-parbegin-to-graph" depth="standard"}
:::

:::pyq{id="cse-1994-b-49-b" tests="pg-graph-to-parbegin,pg-series-parallel" depth="standard"}
:::

**cobegin with semaphores → graph (V→P pairs)** — revise "Reading a graph off a cobegin/semaphore program":

:::pyq{id="cse-1995-b-67" tests="pg-vp-edge" depth="standard"}
:::

**fork/join → graph** — revise "fork and join":

:::pyq{id="cse-1996-b-69" tests="pg-fork-join,pg-fork-join-graph" depth="standard"}
:::

**graph → parbegin program** — revise "Graph → parbegin/parend":

:::pyq{id="cse-1998-b-76-b" tests="pg-graph-to-parbegin" depth="standard"}
:::

## Practice

Our own questions in GATE formats:

:::practice{id="nx-os-03-05-q01" depth="standard"}
:::

:::practice{id="nx-os-03-05-q02" depth="standard"}
:::

:::practice{id="nx-os-03-05-q03" depth="standard"}
:::

:::practice{id="nx-os-03-05-q04" depth="standard"}
:::

:::practice{id="nx-os-03-05-q05" depth="standard"}
:::

:::practice{id="nx-os-03-05-q06" depth="standard"}
:::

:::practice{id="nx-os-03-05-q07" depth="standard"}
:::

:::practice{id="nx-os-03-05-q08" depth="standard"}
:::

:::practice{id="nx-os-03-05-q09" depth="standard"}
:::

:::practice{id="nx-os-03-05-q10" depth="standard"}
:::

:::practice{id="nx-os-03-05-q11" depth="standard"}
:::

:::practice{id="nx-os-03-05-q12" depth="standard"}
:::

:::practice{id="nx-os-03-05-q13" depth="standard"}
:::

:::practice{id="nx-os-03-05-q14" depth="standard"}
:::

:::practice{id="nx-os-03-05-q15" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **precedence graph** is a DAG of statements; edge $S_i\to S_j$ means $S_j$ starts only after $S_i$ finishes. Legal runs = **topological orders** of the graph.
- **parbegin/parend**: branches start together and the statement after parend waits for all of them. Conversion rules: sequence (lasts→firsts), fork (before→first of each branch), join (lasts of each branch→after). parbegin alone expresses exactly the **series-parallel** graphs (1991).
- **fork/join**: fork L spawns a process at L; join x decrements x and **terminates the caller if the result is not 0** — of k joiners of a counter initialised to k, only the last survives (1996).
- **Semaphore enforcement**: one semaphore per edge of the **transitive reduction**, init 0; successor does P before itself, predecessor does V after itself. Minimum semaphores = |TR|; same-source edges can share one counting semaphore with one V per edge.
- **V→P pair = precedence edge** when reading a graph off a cobegin/semaphore program (1995).
- **Possible outputs** = topological orders (atomic statements) or micro-step interleavings (non-atomic); **possible final values** come from the same enumeration — lost updates need overlapping read/write (Bernstein's conditions say when overlap is safe).
- In C: `sem_wait`/`sem_post` enforce edges between `pthread`s; `fork`/`wait` are the process-level origin of fork/join.
:::
