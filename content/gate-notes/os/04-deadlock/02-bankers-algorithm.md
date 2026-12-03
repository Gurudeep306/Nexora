---
id: bankers-algorithm
subject: os
chapter: deadlock
title: "The Banker's algorithm and deadlock detection"
order: 2
prerequisites: []
pyq_topics: [os/deadlock]
est_minutes: 95
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every table, safe sequence, request verdict and detection result is computed by content/gate-notes/_checks/os/oslib_c4_02.py and re-checked in ch4_l02_bankers-algorithm.py (the lesson's C program is compiled with gcc there and its output asserted)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 7 (7.5 avoidance: safe states and the safety algorithm; 7.6 the Banker's algorithm and the resource-request algorithm; 7.8 detection; 7.9 recovery)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 6.4 (deadlock avoidance, safe and unsafe states, the Banker's algorithm with multiple resources) and Section 6.6 (deadlock detection and recovery)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 6 (6.3 deadlock avoidance: process initiation denial and resource allocation denial / Banker's algorithm; 6.4 deadlock detection; 6.5 recovery)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapter 34 (the Banker's algorithm as a conservative lender: grant only what keeps a full repayment path)."
  - "PYQs from src/gate/questions.json (13 questions, 1994 to 2026, ids in the GATE radar below) with the verified solutions in src/gate/solutions; every key re-derived in ch4_l02_bankers-algorithm.py."
updated: "2026-12-03"
---

Picture a bank manager with a fixed cash reserve and a queue of customers who each declared, when they opened their account, the maximum loan they might ever ask for. Some customers already hold loans; some are asking for more right now. The manager must decide every request on the spot — and she can stay safe with one simple rule: **only grant a loan if, after granting it, she can still find an order in which every customer can repay in full**. If no such order exists, the request waits, even if the cash is physically in the drawer. That rule is the **Banker's algorithm**, and the order itself is called a **safe sequence**. This lesson builds the whole machinery — the four tables, the safety algorithm, the request algorithm, deadlock detection when avoidance was not used, and recovery — and walks every GATE numeric question through its tables.

## Where this fits

The previous lesson (the deadlock lesson of this chapter) gave the four necessary conditions and the resource-allocation graphs. This lesson is what an operating system **does** about them: avoidance (never enter an unsafe state) and, when avoidance is not used, detection and recovery. The next lesson covers prevention (breaking a condition by policy). Everything here assumes the vocabulary of processes, resources and instances from that lesson.

:::table{#radar title="GATE radar: the Banker's algorithm and deadlock detection" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 13 (1994 ×2, 1996, 2005, 2006, 2007, 2014, 2017, 2018, 2019, 2022, 2025, 2026) |
| Marks | 1 one-mark MSQ (2022); 2-mark questions: 8 MCQ, 1 MSQ, 1 NAT-pattern DESC pair (1994), 1 five-mark DESC (1996) |
| Pattern 1 | Run the safety algorithm on a given Allocation/Max/Available: 1996, 2017, 2018 |
| Pattern 2 | Grant or refuse a specific request (REQ1/REQ2 style): 1996 (b), 2014 |
| Pattern 3 | Which process finishes last, or which state description is right: 2007, 2017 |
| Pattern 4 | Single-resource formulas: Σ sᵢ < m + n (2005), x_p + x_q conditions (2006, 2019) |
| Pattern 5 | RAG / wait-for graph reasoning and aborts: 1994 ×2, 2022, 2025, 2026 |
| What examiners test | Need = Max − Allocation; the pretend-grant-then-safety test; unsafe ≠ deadlocked; a cycle is deadlock only for single-instance resources; the cheapest-victim choice in recovery |
:::

## The four tables of a Banker's state

:::intuition{#bank-ledger title="The bank's ledger" depth="standard"}
A bank never tracks "how much cash exists" alone. Its ledger has, for every customer, how much they have **borrowed** (Allocation), the **maximum** they declared (Max), and one line for the cash **still in the drawer** (Available). From the first two it can always compute how much more a customer could still ask for: **Need = Max − Allocation**. The Banker's algorithm keeps exactly these tables for the whole system, one column per resource type.
:::

:::definition{#four-tables term="The four data structures of the Banker's algorithm" depth="standard"}
For a system with $n$ processes $P_0 \\dots P_{n-1}$ and $m$ resource types $R_0 \\dots R_{m-1}$:

- **Allocation** — an $n \\times m$ matrix; Allocation[$i$][$j$] = instances of $R_j$ currently held by $P_i$.
- **Max** — an $n \\times m$ matrix; Max[$i$][$j$] = the **maximum** instances of $R_j$ that $P_i$ will ever declare it needs. Each process must announce its row of Max before it runs (in GATE questions the table is simply given).
- **Available** — a vector of length $m$; Available[$j$] = instances of $R_j$ currently free = total[$j$] − Σᵢ Allocation[$i$][$j$].
- **Need** — an $n \\times m$ matrix, **never stored**: Need[$i$][$j$] = Max[$i$][$j$] − Allocation[$i$][$j$], computed on demand.
:::

We use one running example all through this lesson: five processes P0–P4 and three resource types A, B, C with 10, 6 and 8 instances in total.

:::viz{#tables-viz spec="os-bankers-algorithm-tables" mode="animate" depth="standard"}
:::

:::table{#re-tables title="The running example's state" depth="standard"}
| Process | Alloc A | Alloc B | Alloc C | Max A | Max B | Max C | Need A | Need B | Need C |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| P0 | 1 | 0 | 2 | 5 | 2 | 4 | 4 | 2 | 2 |
| P1 | 2 | 1 | 0 | 4 | 3 | 2 | 2 | 2 | 2 |
| P2 | 2 | 2 | 0 | 3 | 4 | 2 | 1 | 2 | 2 |
| P3 | 1 | 1 | 1 | 4 | 2 | 3 | 3 | 1 | 2 |
| P4 | 0 | 1 | 2 | 2 | 4 | 5 | 2 | 3 | 3 |
| **Available** | **4** | **1** | **3** | | | | | | |
:::

:::definition{#need-formula term="Need = Max − Allocation" depth="standard"}
Need[$i$][$j$] = Max[$i$][$j$] − Allocation[$i$][$j$]. Need is the most a process can **still** request; a request larger than Need is a bug in the process (it declared a smaller maximum), and the kernel rejects it immediately as an error — it is not a "wait".
:::

**Why it matters in GATE:** nearly every Banker's question hands you Allocation, Max and Available and expects you to build Need yourself. *Common mistake:* computing Available as total minus Max instead of total minus Allocation, or subtracting in the wrong order and getting negative Need.

::::example{#ex-need-table level="easy" title="Building the Need table" depth="quick"}
Three processes share two resource types with totals (6, 4). Allocation: P0 (2, 1), P1 (1, 2), P2 (1, 0). Max: P0 (5, 3), P1 (2, 4), P2 (3, 1). Compute Available and the Need table.

:::step{why="Available is total minus everything actually held, not minus declared maxima."}
Σ Allocation = (4, 3), so Available = (6, 4) − (4, 3) = (2, 1).
:::

:::step{why="Need is row-wise Max − Allocation."}
P0: (5,3) − (2,1) = (3,2). P1: (2,4) − (1,2) = (1,2). P2: (3,1) − (1,0) = (2,1).
:::

:::answer
Available (2,1); Need: P0 (3,2), P1 (1,2), P2 (2,1).
:::
::::

## Safe states and safe sequences

:::intuition{#safe-analogy title="The repayment order" depth="standard"}
Back at the bank: the manager is **safe** if she can point to an order of customers in which each one can repay everything it owes, one after another, using only the cash that will be in the drawer at that moment (its own repayments plus what earlier customers returned). If such an order exists, she can honour every loan eventually. If not, some customer might one day be unable to repay — the system is **unsafe**, and a deadlock may follow (not necessarily immediately).
:::

:::definition{#safe-state term="Safe state and safe sequence" depth="standard"}
A state is **safe** if there exists a sequence $\\langle P_{i_1}, P_{i_2}, \\dots, P_{i_n} \\rangle$ of **all** processes such that, for each $P_{i_k}$, the resources it can **still request** to complete (its Need) can be satisfied by the currently Available resources **plus** the resources held by all processes earlier in the sequence (they are assumed to finish and release). Such a sequence is a **safe sequence**. A state with at least one safe sequence is safe; otherwise it is **unsafe**.
:::

:::theorem{#safe-implies-no-deadlock name="A safe state can never deadlock" depth="standard"}
If a system is in a safe state, it is impossible for it to reach a deadlock, no matter what requests the processes make next (as long as no process requests more than its declared Max).
:::

:::proof{#safe-implies-no-deadlock-proof of="safe-implies-no-deadlock" depth="standard"}
Take a safe sequence $\\langle P_{i_1}, \\dots, P_{i_n} \\rangle$. Claim: the processes can run to completion in that order. By definition, $P_{i_1}$'s Need fits in the current Available, so $P_{i_1}$ can get everything it needs, finish, and release all its held resources. Then Available grows by Allocation[$i_1$], and by the definition of the safe sequence $P_{i_2}$'s Need now fits; it finishes and releases. Inductively every process in the sequence finishes. Since all processes finish, no deadlock occurred. (Requests are always ≤ Need ≤ Max, so no process ever asks for more than the sequence accounts for.)
:::

The converse is false: an **unsafe** state does not mean deadlock right now — it means deadlock is *possible* for some future request pattern. This distinction is tested directly (GATE 2017, 2022).

:::note{#unsafe-vs-deadlock-note title="Why it matters in GATE" depth="quick"}
"Unsafe" and "deadlocked" are different predicates: unsafe = no safe sequence exists; deadlocked = right now, a set of processes each waits for resources held by the others. A safe state is never deadlocked; an unsafe state is not necessarily deadlocked. *Common mistake:* answering "deadlocked" whenever the safety scan fails.
:::

## The safety algorithm, row by row

:::definition{#safety-algo term="The safety algorithm" depth="standard"}
Given Allocation, Max, Available (Need is derived):

1. Let **Work** = Available and **Finish**[$i$] = false for all $i$.
2. Find an $i$ such that Finish[$i$] = false **and** Need[$i$] ≤ Work (component-wise). If no such $i$ exists, go to step 4.
3. The process can run to completion: set Work = Work + Allocation[$i$], Finish[$i$] = true, append $P_i$ to the sequence, and go to step 2.
4. If Finish[$i$] = true for **all** $i$, the state is **safe** and the sequence built in step 3 is a safe sequence. Otherwise it is **unsafe**.
:::

Run it on the running example. Available is (4,1,3); only P3's Need (3,1,2) fits, so P3 goes first; after it releases (1,1,1), Work is (5,2,4) and P0, P1, P2 all fit; and so on.

:::viz{#safety-viz spec="os-bankers-algorithm-safety" mode="animate" depth="standard"}
:::

:::trick{#safety-trick title="Shortcut: scan in any order, the verdict does not change" depth="standard"}
The safety algorithm may pick **any** fitting process at each pass — different picks give different safe sequences, but if one pick order gets stuck, every order gets stuck at the same state (the set of finished processes only grows). So in an exam, scan the table in whatever order is fastest and stop at the first process whose Need ≤ Work; you do not need to try all orders. *Worked use:* in the running example, pass 1 finds only P3 fits (4,1,3); after P3, three processes fit and any of them works — all orders end safe, e.g. P3 → P0 → P1 → P2 → P4.
:::

**Why it matters in GATE:** GATE 1996, 2017 and 2018 are exactly this scan. *Common mistake:* comparing Need to Available only once instead of updating Work after each pick; or forgetting that a finished process releases its **Allocation**, not its Need.

::::example{#ex-safety-re level="medium" title="The safety scan on the running example" depth="standard"}
Using the running example's tables, show the state is safe and give one safe sequence.

:::step{why="Work = (4,1,3). Compare each Need: P0 (4,2,2) fails on B; P1 (2,2,2) fails on B; P2 (1,2,2) fails on B; P3 (3,1,2) fits; P4 (2,3,3) fails on B."}
Only P3 can run first.
:::

:::step{why="P3 finishes and releases Allocation P3 = (1,1,1): Work = (5,2,4)."}
Now P0 (4,2,2), P1 (2,2,2), P2 (1,2,2) all fit; P4 (2,3,3) still fails on B.
:::

:::step{why="Pick P0: Work = (5,2,4) + (1,0,2) = (6,2,6). Then P1 fits: Work = (8,3,6). Then P2: Work = (10,5,6). Then P4 (2,3,3) fits: Work = (10,6,8) = all resources."}
Sequence P3 → P0 → P1 → P2 → P4 finishes everyone.
:::

:::answer
Safe, with safe sequence **P3 → P0 → P1 → P2 → P4** (other orders work too; e.g. P3 → P2 → P4 → P0 → P1 — check each Need against the running Work).
:::
::::

::::example{#ex-unsafe level="medium" title="A state where the scan gets stuck" depth="standard"}
Four processes, two resource types A, B with totals (7, 6). Allocation: P0 (1,1), P1 (1,1), P2 (2,2), P3 (2,1). Max: P0 (2,2), P1 (3,2), P2 (6,4), P3 (6,3). Is the state safe?

:::step{why="Available = (7,6) − (6,5) = (1,1). Needs: P0 (1,1), P1 (2,1), P2 (4,2), P3 (4,2)."}
Only P0's Need (1,1) fits Work (1,1).
:::

:::step{why="P0 finishes, releases (1,1): Work = (2,2). Now P1 (2,1) fits; P2 and P3 need 4 of A and Work has only 2."}
P1 finishes, releases (1,1): Work = (3,3).
:::

:::step{why="P2 needs (4,2) and P3 needs (4,2); Work is (3,3) — A is short by 1 for both. No unfinished process fits."}
The scan is stuck with P2, P3 unfinished.
:::

:::answer
**Unsafe.** No safe sequence exists. (It is not deadlocked *right now* — P2 and P3 have not necessarily requested yet — but some future request pattern deadlocks.)
:::
::::

:::viz{#unsafe-viz spec="os-bankers-algorithm-unsafe" mode="animate" depth="standard"}
:::

:::trap{#trap-unsafe title="Unsafe does not mean deadlocked" depth="standard"}
The scan failing means "no order exists in which everyone can finish", not "everyone is blocked right now". GATE 2022 tests exactly this: an unsafe state does not *necessarily* deadlock. Conversely, a deadlocked state is always unsafe (if processes are truly blocked, no one can finish, so no safe sequence exists).
:::

## The resource-request algorithm

:::intuition{#request-analogy title="The loan officer's three checks" depth="standard"}
A customer asks for more money. The officer first checks the account agreement (did they declare enough room? — Request ≤ Need), then checks the drawer (is the cash there? — Request ≤ Available). If both pass, she does not hand over the cash yet: she **pretends** to grant it, re-runs the safety check on the imagined new ledger, and only then commits. If the imagined state is unsafe, the customer waits — even though the drawer currently has the cash.
:::

:::definition{#request-algo term="The resource-request algorithm (Banker's)" depth="standard"}
When process $P_i$ requests vector Request:

1. If Request > Need[$i$] (component-wise), **error** — the process exceeded its declared maximum; the kernel raises an error condition.
2. If Request > Available, $P_i$ **waits** — the resources do not exist yet; nothing changes.
3. Otherwise **pretend** to grant: Available −= Request; Allocation[$i$] += Request; Need[$i$] −= Request. Run the **safety algorithm** on this trial state. If safe, grant for real. If unsafe, **roll back** the pretend step and $P_i$ waits.
:::

:::viz{#request-viz spec="os-bankers-algorithm-request" mode="animate" depth="standard"}
:::

:::viz{#deny-viz spec="os-bankers-algorithm-deny" mode="animate" depth="standard"}
:::

:::trap{#trap-request-order title="The order of the checks matters" depth="standard"}
Request > Need is an **error** (the process lied about its maximum), but Request > Available is a normal **wait**. GATE questions love to swap them. Also remember: the safety test is run **after** the pretend-grant, on the trial state — testing the current state instead is the classic wrong answer.
:::

**Why it matters in GATE:** GATE 1996 (b) and 2014 are this algorithm verbatim. *Common mistake:* granting because Request ≤ Available, forgetting the safety re-run; or rolling forward the trial state even when unsafe.

::::example{#ex-request-grant level="medium" title="A request that is granted" depth="standard"}
In the running example, P1 requests (1, 0, 1). What does the kernel do?

:::step{why="Check 1: (1,0,1) ≤ Need[P1] (2,2,2) — ok. Check 2: (1,0,1) ≤ Available (4,1,3) — ok."}
Both cheap checks pass, so pretend to grant.
:::

:::step{why="Trial state: Available (3,1,2), Allocation P1 (3,1,1), Need P1 (1,2,1). Safety: P3 (3,1,2) fits Work (3,1,2); then P0, P1, P2, P4 in turn — the same sequence as before works."}
The trial state is safe.
:::

:::answer
**Granted.** The real state becomes Available (3,1,2), Allocation[P1] = (3,1,1), Need[P1] = (1,2,1).
:::
::::

::::example{#ex-request-deny level="gate" title="A request that passes both checks but is refused" depth="standard"}
In the running example, P4 requests (1, 0, 2). What does the kernel do?

:::step{why="Check 1: (1,0,2) ≤ Need[P4] (2,3,3) — ok. Check 2: (1,0,2) ≤ Available (4,1,3) — ok."}
Both pass, so pretend: Available (3,1,1), Allocation P4 (1,1,4), Need P4 (1,3,1).
:::

:::step{why="Safety on the trial state with Work (3,1,1): P3 needs (3,1,2) — C short; P0 needs more B than 1; P1, P2 likewise; P4 needs (1,3,1) — B short. Nobody fits."}
The trial state is unsafe.
:::

:::answer
**Denied** — the pretend-grant is rolled back and P4 waits, even though (1,0,2) was physically available. This is exactly GATE 1996's part (b).
:::
::::

::::example{#ex-request-need-error level="easy" title="Request beyond the declared maximum" depth="quick"}
In the running example, P2 sends Request (2, 0, 0). What happens?

:::step{why="Need[P2] = (1,2,2); Request (2,0,0) has A = 2 > 1 = Need A."}
Check 1 fails.
:::

:::answer
**Error** — P2 declared Max A = 3 and already holds 2, so it can never legitimately ask for 2 more A. The kernel rejects the request as an error (not a wait).
:::
::::

::::example{#ex-request-wait level="easy" title="Request beyond what is free" depth="quick"}
In the running example, P0 sends Request (0, 2, 0). What happens?

:::step{why="Need[P0] = (4,2,2), so (0,2,0) ≤ Need — check 1 passes. But Available B = 1 < 2, so check 2 fails."}
The instances do not exist right now.
:::

:::answer
P0 **waits** (no state change at all, no safety run). When other processes release B, the request is re-examined.
:::
::::

## Deadlock detection: when avoidance was not used

:::intuition{#detection-analogy title="The audit" depth="standard"}
If the bank never used the safe-sequence rule, it may already be stuck. An auditor then walks the ledger with a different question: **given only what each customer is asking for right now** (not their declared maximum), can anyone complete? Whoever can, is assumed to finish and return everything; repeat. Anyone left at the end is deadlocked. That is the detection algorithm — it needs no Max, only current requests.
:::

:::definition{#detection-algo term="The deadlock-detection algorithm (multiple instances)" depth="standard"}
Let Work = Available and Finish[$i$] = false. Repeat: find $i$ with Finish[$i$] = false and Request[$i$] ≤ Work (Request = the process's **current outstanding** request, which is ≤ Need); if found, set Work += Allocation[$i$], Finish[$i$] = true. If no such $i$ exists, stop: every process with Finish[$i$] = false is **deadlocked**. (If requests equal Needs, this is the same scan as the safety algorithm; the deadlocked set is the unfinished set.)
:::

:::viz{#detect-viz spec="os-bankers-algorithm-detect" mode="animate" depth="standard"}
:::

::::example{#ex-detect-de level="medium" title="Detection finds three deadlocked processes" depth="standard"}
Four processes, resources A, B, C with totals (4, 3, 3). Allocation: P0 (1,1,0), P1 (2,0,1), P2 (0,1,1), P3 (1,0,0). Max: P0 (3,1,1), P1 (3,2,1), P2 (3,2,2), P3 (1,1,1). Run detection (assume current requests equal Needs).

:::step{why="Available = (4,3,3) − (4,2,2) = (0,1,1). Needs: P0 (2,0,1), P1 (1,2,0), P2 (3,1,1), P3 (0,1,1)."}
Only P3's request fits Work (0,1,1).
:::

:::step{why="P3 finishes, releases (1,0,0): Work = (1,1,1). Now P0 needs 2 A (short), P1 needs 2 B (short), P2 needs 3 A (short)."}
Nobody else can run.
:::

:::answer
**P0, P1, P2 are deadlocked**; P3 is not.
:::
::::

::::example{#ex-detect-re level="easy" title="Detection on a safe system finds nobody" depth="quick"}
Run detection on the running example (requests = Needs).

:::step{why="The same scan as the safety algorithm: P3 → P0 → P1 → P2 → P4 all fit in turn."}
Every process finishes in the reduction.
:::

:::answer
**No deadlock** — the deadlocked set is empty.
:::
::::

:::definition{#waitfor-cycle term="Cycles and deadlock: instance count decides" depth="standard"}
In a **resource-allocation graph**, an assignment edge goes resource → process; a request (claim) edge goes process → resource. Reduce the graph to a **wait-for graph** (P → Q if P requests a resource all of whose instances Q holds and none are free). If every resource type has **exactly one instance**, a cycle in the wait-for graph is equivalent to deadlock. With **multiple instances**, a cycle is necessary but **not sufficient** — the reduction above (who can actually run now) is the correct test.
:::

:::note{#detection-vs-safety title="Detection vs avoidance — and why it matters in GATE" depth="quick"}
Avoidance (Banker's) uses Max and answers "could this request lead to deadlock?" before granting; detection uses only current requests and answers "are we deadlocked right now?". GATE 2022's false statement — "a cycle in the wait-for graph of a multi-instance system indicates deadlock" — is false for exactly the reason above. *Common mistake:* claiming a multi-instance wait-for cycle proves deadlock.
:::

::::example{#ex-unsafe-not-deadlocked level="medium" title="Unsafe now, but not deadlocked now" depth="standard"}
One resource type R with 2 instances. P0 holds 1 (Max 2, currently requesting 1); P1 holds 1 (Max 2, currently requesting nothing — it will finish and release). Is the state safe? Is it deadlocked?

:::step{why="Safety uses Max: Available = 0, Needs are P0 1 and P1 1; neither fits in Work 0, so the scan is stuck — the state is UNSAFE."}
No safe sequence exists.
:::

:::step{why="Detection uses current requests: P1's request is 0 ≤ Work 0, so P1 can finish and release 1; then P0's request 1 ≤ 1 fits."}
The reduction finishes both.
:::

:::answer
**Unsafe but not deadlocked.** Safety (Max-based) is the stricter, pessimistic test; detection (request-based) describes the present moment.
:::
::::

### Resource-allocation graphs, walked

:::definition{#rag-reduce term="Reducing a RAG with multiple instances" depth="standard"}
Given a resource-allocation graph: compute free instances per resource (total − assigned). Then repeatedly: if a process's claims can **all** be met from the free instances, let it run to completion and release its assignments. If all processes reduce this way, the system is not deadlocked and the reduction order is a safe sequence. If some processes can never run, they are deadlocked.
:::

:::definition{#rag-edges term="Edge directions in a RAG" depth="standard"}
An **assignment edge** is drawn resource → process (an instance is given to the process). A **request/claim edge** is drawn process → resource (the process is waiting for an instance). Getting the direction backwards is a favourite MCQ trap (GATE 2026 asked exactly this).
:::

:::viz{#rag-viz spec="os-bankers-algorithm-rag" mode="animate" depth="standard"}
:::

::::example{#ex-rag-small level="medium" title="A tiny RAG, reduced by hand" depth="standard"}
Resource R has 2 instances, held one each by A and B. Resource S has 1 instance, held by B. A claims S; B claims nothing. Deadlocked? Safe sequence?

:::step{why="Free: R 0, S 0. B's claims (none) can be met — B runs, releases its R and S: free R 1, S 1."}
B finishes first.
:::

:::step{why="A's claim on S can now be met: A runs and releases its R. Free R 2, S 0... after A, everything is released."}
A finishes second.
:::

:::answer
Not deadlocked; safe sequence **B → A**. (In the wait-for graph A → B exists, but with R multi-instance that single edge is not a cycle anyway.)
:::
::::

## Recovery from deadlock

:::intuition{#recovery-analogy title="Releasing the knot" depth="standard"}
Once detection confirms a deadlock, the knot must be cut. Cutting means taking resources away from some process: either **kill** it (termination — it loses everything and may restart), **snatch** some of its resources (preemption — they are given to others; the victim may have to redo work), or **roll it back** to an earlier checkpoint where it held fewer resources. Each cut costs work; the kernel picks the cheapest victim.
:::

:::definition{#recovery term="The three recovery routes" depth="standard"}
- **Termination (abort):** abort one or all deadlocked processes, or abort them one by one in some order, taking back all their resources. Victim selection by lowest cost (least work lost) is the usual rule; aborting all is simplest.
- **Preemption (resource snatching):** forcibly take resources from a victim and give them to others, possibly rolling the victim back. Needs a victim order, a rollback mechanism and starvation protection (the same process must not be picked forever).
- **Rollback (checkpoints):** periodically checkpoint processes; on deadlock, roll back to a checkpoint where the deadlock did not exist. The process restarts from there.
:::

:::viz{#recovery-viz spec="os-bankers-algorithm-recovery" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** GATE 2025 asks which aborts break every wait-for cycle; recovery questions are about cost and starvation. *Common mistake:* thinking aborting *any* deadlocked process always frees the system — true when all deadlocked processes are aborted, but a single abort may leave a cycle (see the 2025 walkthrough).

::::example{#ex-recovery-cost level="medium" title="Choosing the cheapest victim" depth="standard"}
In the detection example (P0, P1, P2 deadlocked; Available (0,1,1)), abort costs are P0 4, P1 2, P2 1. Which victim should termination pick, and does one abort suffice?

:::step{why="Pick the cheapest: P2 (cost 1). Aborting P2 releases its allocation (0,1,1): Available becomes (0,2,2)."}
Now detection: P3's request (0,1,1) fits, then P1 (1,2,0), then P0 — everyone finishes.
:::

:::answer
Abort **P2** (cost 1); one abort clears the deadlock. (Rolling P1 back to a checkpoint holding (1,0,1) instead would also work, releasing (1,0,0) — rollback costs the redo of P1's work after the checkpoint.)
:::
::::

## Single-resource shortcuts

:::intuition{#single-res-analogy title="One currency, many purses" depth="standard"}
When there is only **one** resource type, the tables collapse to numbers, and the safety question becomes simple arithmetic on sums. GATE asks these as quick MCQs (2005, 2006, 2019) — they are the same idea with different letters.
:::

:::derivation{#min-units of="four-tables" depth="standard"}
$n$ processes share $m$ identical units; process $i$'s peak demand is $s_i$. The worst deadlock scenario is every process holding $s_i - 1$ units and asking for its last one, with nothing free. That is avoidable iff $\\sum_i (s_i - 1) < m$, i.e.

$$ m \\ge \\sum_i (s_i - 1) + 1 \\quad\\Longleftrightarrow\\quad \\sum_i s_i < m + n. $$

So the **minimum** total that guarantees deadlock freedom is $m_{min} = \\sum_i (s_i-1) + 1$, and the **maximum** number of processes each needing at most $k$ units is $n_{max} = \\lfloor (m-1)/(k-1) \\rfloor$ for $k > 1$. A deadlock is *possible* exactly when $n(k-1) \\ge m$.
:::

:::derivation{#sum-sufficient of="min-units" depth="standard"}
GATE 2005's sufficient condition $\\sum_i s_i < m + n$ is the same inequality rearranged: it says even in the worst case (each process short by exactly one unit) at least one unit is still free, so someone can always complete. It is **sufficient**, not necessary.
:::

:::derivation{#xpxq of="min-units" depth="standard"}
All $m$ units are held; processes $p$ and $q$ need nothing more (their remaining request is 0) and hold $x_p$ and $x_q$. They can finish and release $x_p + x_q$. After that, the system is safe iff at least one other process's remaining need $y_k$ fits: **safe ⟺ $x_p + x_q \\ge \\min_k y_k$**; and **no other process can complete** iff $x_p + x_q < \\min_k y_k$ (GATE 2019). A condition with $\\max_k y_k$ (GATE 2006's key) is stronger — sufficient for everyone to finish one by one, which is why it appears as the "guarantee" option.
:::

::::example{#ex-min-units level="easy" title="Minimum units to be deadlock-free" depth="quick"}
Five processes each may need at most 2 units of one resource type, and can request one at a time. What is the minimum number of units that guarantees no deadlock?

:::step{why="Worst case: each of the 5 holds 1 and asks for 1 more; that deadlocks iff all m units are held, i.e. m = 5."}
$m_{min} = \\sum (s_i - 1) + 1 = 5 \\times 1 + 1 = 6$.
:::

:::answer
**6** — with 6 units, even if all five hold one, one is still free and someone completes. (This is the pattern of GATE 2014-3 and 2026-1.)
:::
::::

::::example{#ex-max-n level="easy" title="Maximum number of processes" depth="quick"}
There are 10 tape drives; each process may need up to 3. What is the largest number of processes that is guaranteed deadlock-free?

:::step{why="n(k−1) < m must hold: n × 2 < 10."}
$n_{max} = \\lfloor (10-1)/2 \\rfloor = 4$.
:::

:::answer
**4** — 4 processes can at worst hold 8 and still leave 2 free; 5 processes could hold 10 with nothing free and all waiting. (Pattern of GATE 1992 and 1998.)
:::
::::

::::example{#ex-sum-sufficient level="medium" title="Is Σ sᵢ < m + n satisfied?" depth="standard"}
Four processes with peak demands s = (4, 3, 5, 2) share m units of one resource. For which of m = 10, 11, 12 is deadlock freedom guaranteed by the sufficient condition?

:::step{why="Σ sᵢ = 14; the condition is 14 < m + 4, i.e. m > 10."}
Guaranteed for m = 11 and m = 12; not guaranteed (by this condition) for m = 10.
:::

:::answer
m = 11 or 12. For m = 10 the worst case (each holding sᵢ − 1, total 10 held) leaves nothing free, so deadlock is possible — the condition is sufficient, not necessary, and here it is also tight.
:::
::::

::::example{#ex-xpxq-necessary level="gate" title="The x_p + x_q guarantee (GATE 2006 pattern)" depth="standard"}
All 10 units of R are held. Processes p and q need nothing more and hold x_p = 3, x_q = 2; the other processes' remaining requests are y = (4, 5, 3). Which condition guarantees the system is not approaching deadlock?

:::step{why="After p and q finish, 5 units are free. The largest remaining need is 5, so even the greediest process can be satisfied: x_p + x_q = 5 ≥ max y_k = 5."}
Condition B-style: x_p + x_q ≥ max y_k.
:::

:::answer
$x_p + x_q \\ge \\max_k y_k$ (here 5 ≥ 5) guarantees every remaining process can finish one by one. (The precise safety threshold is ≥ min y_k = 3; the max-version is the sufficient "guarantee" the options ask for.)
:::
::::

::::example{#ex-xpxq-none level="gate" title="When nobody else can finish (GATE 2019 pattern)" depth="standard"}
All units are held; p and q need nothing more and hold x_p = 1, x_q = 1. The other processes' remaining requests are y = (3, 4, 5). Which condition guarantees that no process apart from p and q can complete?

:::step{why="After p and q finish, 2 units are free — below every remaining need (min y = 3), so no other process can ever get what it asks for."}
$x_p + x_q = 2 < \\min_k y_k = 3$.
:::

:::answer
$x_p + x_q < \\min_k y_k$ — only p and q can complete; the rest are stuck (option A in GATE 2019).
:::
::::

## The kernel's view: the safety check in C

Everything above is what the kernel actually runs. Here is the safety algorithm as a small, complete C program on a 3-process, 2-resource state (Allocation {{0,1},{2,0},{3,0}}, Max {{7,5},{3,2},{6,4}}, totals (7,5)). It prints the order in which processes can finish, or UNSAFE:

:::definition{#kernel-view term="What the kernel stores and recomputes" depth="standard"}
The kernel stores Allocation, Max and the totals per resource type; Available and Need are recomputed from them (Available after every grant/release, Need on every request). The safety check runs on a **copy** of Available (the Work vector), so a failed check changes nothing — that is the rollback of step 3 for free.
:::

```c
#include <stdio.h>
#include <stdbool.h>

/* The kernel's safety check (Banker's algorithm) on a small state:
   3 processes, 2 resource types A and B. */
#define N 3
#define M 2

int main(void) {
    int alloc[N][M] = {{0, 1}, {2, 0}, {3, 0}};
    int maxd[N][M]  = {{7, 5}, {3, 2}, {6, 4}};
    int total[M] = {7, 5};
    int avail[M], need[N][M], work[M];
    bool finish[N] = {false};

    for (int j = 0; j < M; j++) {
        avail[j] = total[j];
        for (int i = 0; i < N; i++) avail[j] -= alloc[i][j];
    }
    for (int i = 0; i < N; i++)
        for (int j = 0; j < M; j++) need[i][j] = maxd[i][j] - alloc[i][j];
    for (int j = 0; j < M; j++) work[j] = avail[j];

    printf("available = (%d, %d)\n", avail[0], avail[1]);
    for (int k = 0; k < N; k++) {
        int pick = -1;
        for (int i = 0; i < N; i++)
            if (!finish[i] && need[i][0] <= work[0] && need[i][1] <= work[1]) { pick = i; break; }
        if (pick < 0) { printf("UNSAFE: no process can finish\n"); return 0; }
        printf("P%d runs, releases (%d, %d)\n", pick, alloc[pick][0], alloc[pick][1]);
        for (int j = 0; j < M; j++) work[j] += alloc[pick][j];
        finish[pick] = true;
    }
    printf("SAFE: all %d processes can finish\n", N);
    return 0;
}
```

```text
available = (2, 4)
P1 runs, releases (2, 0)
P2 runs, releases (3, 0)
P0 runs, releases (0, 1)
SAFE: all 3 processes can finish
```

:::viz{#code-viz spec="os-bankers-algorithm-code" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** the C loop is the safety algorithm line for line — `need[i] <= work` is the scan, `work += alloc[pick]` is the release. *Common mistake:* writing `work += need[pick]` (releasing the need instead of the allocation).

::::example{#ex-c-state level="easy" title="The C program's state by hand" depth="quick"}
For the C program's tables, compute Available, Need and the safe sequence, and check the printed output.

:::step{why="Σ alloc = (5,1); Available = (7,5) − (5,1) = (2,4). Needs: P0 (7,4), P1 (1,2), P2 (3,4)."}
Work (2,4): only P1 (1,2) fits.
:::

:::step{why="P1 releases (2,0): Work (4,4). P2 (3,4) fits: Work (7,4). P0 (7,4) fits."}
Sequence P1 → P2 → P0, matching the program's output.
:::

:::answer
Available (2,4); safe sequence P1 → P2 → P0; output ends with "SAFE: all 3 processes can finish".
:::
::::

## GATE questions on this lesson

Each question below says what it tests and which section to revise; every numeric or trace question has its own animated walkthrough right before it.

**1994 (a) and (b)** — tests RAG reduction, cycle-vs-deadlock and safe sequences from a graph; revise "Resource-allocation graphs, walked". The walkthrough reduces the actual 1994 graph:

:::viz{#pyq-1994-viz spec="os-bankers-algorithm-rag" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1994-b-50-a" tests="rag-reduce,detection-algo,waitfor-cycle" depth="standard"}
:::

:::pyq{id="cse-1994-b-50-b" tests="rag-reduce,safe-state" depth="standard"}
:::

**1996** — tests the safety algorithm on given tables (part a) and the request algorithm (part b: refuse P0's (0,1,0)); revise "The safety algorithm" and "The resource-request algorithm". Watch the full walkthrough:

:::viz{#pyq-1996-viz spec="os-bankers-algorithm-pyq-1996" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-b-70" tests="safety-algo,request-algo,ex-request-deny,trap-request-order" depth="standard"}
:::

**2005** — tests the single-resource sufficient condition Σ sᵢ < m + n; revise "Single-resource shortcuts":

:::pyq{id="cse-2005-cs-71" tests="min-units,sum-sufficient" depth="standard"}
:::

**2006** — tests the x_p + x_q guarantee with all units held; revise the x_p + x_q derivation:

:::pyq{id="cse-2006-cs-66" tests="xpxq,ex-xpxq-necessary" depth="standard"}
:::

**2007** — tests the safety scan to find who finishes last; revise "The safety algorithm". The walkthrough runs the real table:

:::viz{#pyq-2007-viz spec="os-bankers-algorithm-pyq-2007" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2007-cs-57" tests="safety-algo,safe-state" depth="standard"}
:::

**2014-1** — tests REQ1/REQ2: pretend-grant both and keep only the safe one; revise "The resource-request algorithm". The walkthrough tests both requests:

:::viz{#pyq-2014-viz spec="os-bankers-algorithm-pyq-2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-1-cs-31" tests="request-algo,ex-request-grant,ex-request-deny" depth="standard"}
:::

**2017-2** — tests safe-vs-deadlocked on one resource type; revise "Safe states" and the unsafe/deadlocked trap. Walkthrough:

:::viz{#pyq-2017-viz spec="os-bankers-algorithm-pyq-2017" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2017-2-cs-33" tests="safe-state,trap-unsafe,unsafe-vs-deadlock-note" depth="standard"}
:::

**2018** — tests the safety scan on a 4-process, 3-resource snapshot; revise "The safety algorithm". Walkthrough:

:::viz{#pyq-2018-viz spec="os-bankers-algorithm-pyq-2018" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2018-cs-39" tests="safety-algo,four-tables,need-formula" depth="standard"}
:::

**2019** — tests when x_p + x_q < min y_k strands everyone else; revise the x_p + x_q derivation:

:::pyq{id="cse-2019-cs-39" tests="xpxq,ex-xpxq-none" depth="standard"}
:::

**2022** — MSQ on deadlock statements, including "unsafe ⇒ deadlock necessarily" (false) and the multi-instance wait-for cycle (false); revise "Cycles and deadlock" and the unsafe trap:

:::pyq{id="cse-2022-cs-16" tests="waitfor-cycle,trap-unsafe,safe-state" depth="standard"}
:::

**2025-2** — tests which aborts break all wait-for cycles; revise "Recovery from deadlock". The walkthrough tests all four options:

:::viz{#pyq-2025-viz spec="os-bankers-algorithm-pyq-2025" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-2-cs-38" tests="recovery,rag-reduce,waitfor-cycle" depth="standard"}
:::

**2026-1** — MSQ asking which statements are FALSE, including "Banker's prevents deadlock" (it avoids) and the assignment-edge direction; revise "The resource-request algorithm" and "Edge directions":

:::pyq{id="cse-2026-1-cs-19" tests="request-algo,rag-edges,safe-state" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-04-02-q01" depth="standard"}
:::

:::practice{id="nx-os-04-02-q02" depth="standard"}
:::

:::practice{id="nx-os-04-02-q03" depth="standard"}
:::

:::practice{id="nx-os-04-02-q04" depth="standard"}
:::

:::practice{id="nx-os-04-02-q05" depth="standard"}
:::

:::practice{id="nx-os-04-02-q06" depth="standard"}
:::

:::practice{id="nx-os-04-02-q07" depth="standard"}
:::

:::practice{id="nx-os-04-02-q08" depth="standard"}
:::

:::practice{id="nx-os-04-02-q09" depth="standard"}
:::

:::practice{id="nx-os-04-02-q10" depth="standard"}
:::

:::practice{id="nx-os-04-02-q11" depth="standard"}
:::

:::practice{id="nx-os-04-02-q12" depth="standard"}
:::

:::practice{id="nx-os-04-02-q13" depth="standard"}
:::

:::practice{id="nx-os-04-02-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- The Banker's state keeps **Allocation**, **Max**, **Available** (= total − Σ allocation); **Need = Max − Allocation** is derived, never stored.
- A **safe sequence** lets every process finish in order (each Need fits in Work = Available + allocations released so far). A state with one is **safe**; otherwise **unsafe**. Safe ⇒ deadlock impossible; unsafe ⇏ deadlocked.
- **Safety algorithm:** Work = Available; repeatedly pick an unfinished process with Need ≤ Work, add its Allocation to Work. All finish ⇒ safe.
- **Request algorithm:** Request > Need ⇒ error; Request > Available ⇒ wait; else pretend-grant and run safety — grant only if the trial state is safe, else roll back and wait.
- **Detection** (no Max needed) uses current requests: same scan; the unfinished set at the end is the **deadlocked** set. In a wait-for graph, a cycle ⇔ deadlock only when every resource has one instance.
- **Recovery:** terminate (abort, cheapest victim first), preempt (snatch resources, watch starvation), or roll back to a checkpoint.
- Single resource type: deadlock-free guaranteed iff $\\sum (s_i - 1) < m$, i.e. $\\sum s_i < m + n$; $n_{max} = \\lfloor (m-1)/(k-1) \\rfloor$; with all units held and p, q free to finish, safe ⟺ $x_p + x_q \\ge \\min y_k$.
:::

## Common mistakes

- Computing Available from Max instead of Allocation, or Need as Allocation − Max.
- Granting a request because it fits in Available, without the pretend-grant safety re-run.
- Confusing Request > Need (error) with Request > Available (wait).
- Saying an unsafe state is deadlocked (or that deadlock is certain) — unsafe means *possible*.
- Claiming a wait-for cycle proves deadlock in a multi-instance system.
- Releasing Need instead of Allocation when a process "finishes" in the scan.
- Forgetting that detection needs no Max — it uses current outstanding requests.
