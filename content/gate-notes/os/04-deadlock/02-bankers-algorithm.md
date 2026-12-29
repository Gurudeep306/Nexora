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

A small bank has 10 lakh in its safe. Three builders have each been promised a loan, paid out in parts as their houses grow. A builder who gets the full amount finishes the house, sells it and pays everything back. A builder who gets stuck halfway pays back nothing.

7 lakh are out already, and 3 lakh are left in the safe. Now one of them asks for 3 lakh. Should the banker say yes? The money is there. But that is the wrong question. The right one is: **if I say yes, can everybody still finish?**

:::why{#why-bankers}
- **The problem:** we want to give out resources freely, but never get into a jam.
- **The obvious way:** if the resource is there, hand it over.
- **Where it hurts:** soon everybody has a part, nobody has enough, and the safe is empty. Nobody finishes, so nobody pays back.
- **The idea:** ask everyone in advance for their **maximum**. Before each yes, play it through on paper: is there still an order in which all can finish? If not, let them wait, even if the money is there.
:::

:::viz{#story-bank-viz spec="os-story-bank" mode="animate"}
:::

:::terms{#terms-bankers}
- **Allocation:** what each process has now.
- **Max:** the most it may ever ask for, stated at the start.
- **Need:** what it may still ask for: Max − Allocation.
- **Available:** what is free now.
- **Safe sequence:** an order in which every process can finish, one after another.
- **Safe state:** a state for which such an order exists.
:::

:::world{#world-bankers}
- **Real banks:** they keep a reserve, so that promises to customers can still be met.
- **Embedded systems:** where the set of tasks and their needs are known in advance, a check like this can be made.
- **Not in Linux or Windows:** programs do not know their maximum, and the check at every request would cost too much. But the *question* it asks, "can everyone still finish?", is used to **find** deadlocks too.
:::

**The path.** The four tables, then the idea of a safe order, then the check itself row by row. After that: what to do with a request, how to find a deadlock that already exists, and how to get out of it. GATE asks for numbers here, so every table is worked through.

## Where this fits

- **You can already:** name the four conditions for a deadlock, and read a graph of who holds and who wants.
- **What is still missing:** what an operating system can **do**.
- **What you get here:** avoidance (never step into a dangerous state), and detection with recovery, for when nobody took care.
- **What comes next:** prevention, where a simple rule makes the jam impossible from the start.

## The four tables of a Banker's state

:::intuition{#bank-ledger title="The bank's ledger" depth="standard"}
What must the banker write down? For every builder:

- how much they **have** already (Allocation);
- how much they may want in **all** (Max).

And one line for what is **left in the safe** (Available). Everything else can be worked out: what they may still ask for is Max − Allocation, the **Need**. With several kinds of resources, each number becomes a row with one column per kind.
:::

:::definition{#four-tables term="The four data structures of the Banker's algorithm" depth="standard"}
For a system with $n$ processes $P_0 \dots P_{n-1}$ and $m$ resource types $R_0 \dots R_{m-1}$:

- **Allocation** — an $n \times m$ matrix; Allocation[$i$][$j$] = instances of $R_j$ currently held by $P_i$.
- **Max** — an $n \times m$ matrix; Max[$i$][$j$] = the **maximum** instances of $R_j$ that $P_i$ will ever declare it needs. Each process must announce its row of Max before it runs (in GATE questions the table is simply given).
- **Available** — a vector of length $m$; Available[$j$] = instances of $R_j$ currently free = total[$j$] − Σᵢ Allocation[$i$][$j$].
- **Need** — an $n \times m$ matrix, **never stored**: Need[$i$][$j$] = Max[$i$][$j$] − Allocation[$i$][$j$], computed on demand.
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

::::example{#ex-avail-fast level="easy" title="Computing Available quickly" depth="quick"}
Three processes share X and Y with totals (9, 7). Allocation: P0 (1,2), P1 (3,1), P2 (2,2). Compute Available.

:::step{why="Available is total minus everything actually held."}
Σ Allocation = (1+3+2, 2+1+2) = (6, 5), so Available = (9,7) − (6,5) = (3,2).
:::

:::step{why="Max is not used here."}
Using Max would give a wrong (smaller) free count — the drawer holds Total − Allocation.
:::

:::answer
Available = (3, 2).
:::
::::


::::example{#ex-need-table-2 level="medium" title="A full Need table for four processes" depth="standard"}
Four processes share A, B, C with totals (8, 6, 9). Allocation: P0 (1,0,1), P1 (2,1,0), P2 (0,2,1), P3 (1,1,2). Max: P0 (2,1,2), P1 (3,2,1), P2 (1,3,2), P3 (2,2,3). Compute Available and the whole Need table.

:::step{why="Sum the Allocation columns first."}
Σ Allocation = (4, 4, 4), so Available = (8,6,9) − (4,4,4) = (4,2,5).
:::

:::step{why="Need is row-wise Max − Allocation."}
P0 (2,1,2)−(1,0,1) = (1,1,1); P1 (3,2,1)−(2,1,0) = (1,1,1); P2 (1,3,2)−(0,2,1) = (1,1,1); P3 (2,2,3)−(1,1,2) = (1,1,1).
:::

:::answer
Available (4,2,5); Need: P0, P1, P2, P3 all (1,1,1).
:::
::::


::::example{#ex-max-below-alloc level="gate" title="A Max smaller than Allocation is an invalid state" depth="standard"}
A process declares Max (1,2) but the kernel finds Allocation (2,1) for it. What does Need come out as, and what must the kernel do?

:::step{why="Need = Max − Allocation can go negative."}
Need = (1,2) − (2,1) = (−1, 1) — a negative component means the declaration was impossible: the process already holds more than it declared it would ever need.
:::

:::step{why="The kernel rejects the declaration, it does not clamp."}
A valid Banker's state requires Allocation ≤ Max component-wise; the kernel checks this when the process announces its Max and raises an error otherwise.
:::

:::answer
Need = (−1, 1) is impossible; the kernel rejects the Max declaration as invalid (Allocation must be ≤ Max).
:::
::::

## Safe states and safe sequences

:::intuition{#safe-analogy title="The repayment order" depth="standard"}
Now play it through on paper. Ask: "with the money in the safe, whose house can I finish *completely*?" That builder finishes and pays back *everything*. Now there is more in the safe. Ask again.

- If you get to the end of the list, the state is **safe**. You know one way in which all goes well.
- If you get stuck, it is **unsafe**. Things may still go well by luck, but you cannot promise it.
:::

:::definition{#safe-state term="Safe state and safe sequence" depth="standard"}
A state is **safe** if there is a sequence $\langle P_{i_1}, P_{i_2}, \dots, P_{i_n} \rangle$ of **all** processes such that each one's Need fits into

- what is Available now, **plus**
- everything held by the processes earlier in the sequence, because they finish and give it back.

Such a sequence is a **safe sequence**. If there is none, the state is **unsafe**.
:::

:::theorem{#safe-implies-no-deadlock name="A safe state can never deadlock" depth="standard"}
If a system is in a safe state, it is impossible for it to reach a deadlock, no matter what requests the processes make next (as long as no process requests more than its declared Max).
:::

:::proof{#safe-implies-no-deadlock-proof of="safe-implies-no-deadlock" depth="standard"}
Take a safe sequence $\langle P_{i_1}, \dots, P_{i_n} \rangle$. Claim: the processes can run to completion in that order. By definition, $P_{i_1}$'s Need fits in the current Available, so $P_{i_1}$ can get everything it needs, finish, and release all its held resources. Then Available grows by Allocation[$i_1$], and by the definition of the safe sequence $P_{i_2}$'s Need now fits; it finishes and releases. Inductively every process in the sequence finishes. Since all processes finish, no deadlock occurred. (Requests are always ≤ Need ≤ Max, so no process ever asks for more than the sequence accounts for.)
:::

The converse is false: an **unsafe** state does not mean deadlock right now — it means deadlock is *possible* for some future request pattern. This distinction is tested directly (GATE 2017, 2022).

:::note{#unsafe-vs-deadlock-note title="Why it matters in GATE" depth="quick"}
"Unsafe" and "deadlocked" are different predicates: unsafe = no safe sequence exists; deadlocked = right now, a set of processes each waits for resources held by the others. A safe state is never deadlocked; an unsafe state is not necessarily deadlocked. *Common mistake:* answering "deadlocked" whenever the safety scan fails.
:::

::::example{#ex-safe-single level="easy" title="One resource type: is it safe?" depth="quick"}
One resource R with 6 instances. Allocation: P0 1, P1 2, P2 1. Max: P0 4, P1 5, P2 2. Is the state safe? Give a safe sequence.

:::step{why="Available = 6 − 4 = 2. Needs: P0 3, P1 3, P2 1."}
With Work = 2 only P2's Need (1) fits.
:::

:::step{why="P2 finishes and releases 1: Work = 3."}
Now P0 (3) or P1 (3) fits; pick P0: Work = 4, then P1 (3) fits.
:::

:::answer
Safe — e.g. P2 → P0 → P1 (also P2 → P1 → P0).
:::
::::


::::example{#ex-verify-seq level="medium" title="Verifying a claimed safe sequence by hand" depth="standard"}
Two resource types X, Y with 3 units each. Allocation: P0 (1,1), P1 (1,0), P2 (0,1). Max: P0 (2,2), P1 (2,1), P2 (3,3). A friend claims P1 → P0 → P2 is a safe sequence. Verify each step.

:::step{why="Available = (3,3) − (2,2) = (1,1). Needs: P0 (1,1), P1 (1,1), P2 (3,2)."}
Work (1,1): P1's Need (1,1) fits — P1 runs first, releases (1,0), Work = (2,1).
:::

:::step{why="P0's Need (1,1) fits Work (2,1) — P0 runs, releases (1,1), Work = (3,2)."}
P2's Need (3,2) now fits Work (3,2) — P2 runs. Everyone finished in the claimed order.
:::

:::answer
The claim is correct: P1 → P0 → P2 is a safe sequence (Work: (1,1) → (2,1) → (3,2) → (3,3)).
:::
::::


::::example{#ex-safe-2res level="medium" title="A safe scan with three resource types" depth="standard"}
Resources X, Y, Z with totals (6, 5, 4). Allocation: P0 (0,1,0), P1 (0,2,0), P2 (0,0,1). Max: P0 (3,2,1), P1 (2,3,1), P2 (2,3,3). Run the safety scan.

:::step{why="Available = (6,5,4) − (0,3,1) = (6,2,3). Needs: P0 (3,1,1), P1 (2,1,1), P2 (2,3,2)."}
Work (6,2,3): P0 (3,1,1) and P1 (2,1,1) fit; P2 needs 3 of Y and only 2 are free.
:::

:::step{why="Pick P0: Work = (6,2,3) + (0,1,0) = (6,3,3). Then P1 (2,1,1) fits: Work = (6,5,3). Then P2 (2,3,2) fits."}
All three finish in order P0 → P1 → P2.
:::

:::answer
Safe, with safe sequence P0 → P1 → P2.
:::
::::


::::example{#ex-safe-no-deadlock level="gate" title="Why a safe state can never deadlock" depth="standard"}
Using the previous example's state (safe sequence P0 → P1 → P2), argue from the sequence alone that no future request pattern can deadlock it.

:::step{why="P0's Need (3,1,1) fits the current Available (6,2,3), so P0 can always get everything it still needs now."}
It finishes and releases (0,1,0), so Available only grows.
:::

:::step{why="Then P1's Need (2,1,1) fits the grown Work (6,3,3), and after P1, P2's Need (2,3,2) fits (6,5,3)."}
Inductively every process finishes in the sequence order — since requests never exceed Need, no process can ever be blocked forever. No deadlock is reachable.
:::

:::answer
The safe sequence is a completion schedule: run the processes in that order and all finish, so deadlock is impossible from a safe state.
:::
::::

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
At each pass you may pick **any** process that fits. Different picks give different safe sequences, but never a different verdict: a pick only gives resources back, so it can never spoil anything for the others.

So scan the table in whatever order is fastest, and take the first process with Need ≤ Work. You never have to go back.

*Worked use:* in the running example, pass 1 finds that only P3 fits (4,1,3). After P3, three processes fit, and any of them works, for example P3 → P0 → P1 → P2 → P4.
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

::::example{#ex-safety-forced level="medium" title="When the first pick is forced" depth="standard"}
One resource R with 7 instances. Allocation: P0 2, P1 1, P2 2. Max: P0 5, P1 3, P2 5. Which process must go first in every safe sequence?

:::step{why="Available = 7 − 5 = 2. Needs: P0 3, P1 2, P2 3."}
Work 2 fits only P1 — so every safe sequence starts with P1.
:::

:::step{why="After P1, Work = 3 and P0 or P2 can go next."}
The first position is forced; later positions are not.
:::

:::answer
P1 must run first in every safe sequence.
:::
::::


::::example{#ex-safety-count level="gate" title="How many safe sequences does the running example have?" depth="standard"}
For the lesson's running example (Available (4,1,3)), how many distinct safe sequences exist?

:::step{why="First pass: only P3's Need (3,1,2) fits Work (4,1,3) — every other process needs more B than the 1 free."}
So all safe sequences start with P3; after P3, Work = (5,2,4).
:::

:::step{why="Enumerate the valid orders of {P0, P1, P2, P4} against the growing Work."}
All orders that keep each next Need ≤ Work are valid; counting them (by code, not by hand) gives 16.
:::

:::answer
16 distinct safe sequences, every one starting with P3.
:::
::::

## The resource-request algorithm

:::intuition{#request-analogy title="The loan officer's three checks" depth="standard"}
A builder asks for more. The banker makes three checks, in this order:

1. **Was it agreed?** Request ≤ Need. If not, it is a mistake: more than the stated maximum.
2. **Is it there?** Request ≤ Available. If not, the builder waits.
3. **Will it end well?** The banker *pretends* to have paid, writes the new tables in pencil, and does the safety check on them.

Only if the pencilled state is safe does the money go out. Otherwise the pencil marks are rubbed out and the builder waits, although the money is in the safe.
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

**Try it: be the banker.** Tap a row that says yes, and this process ends next. "Write your own" takes the tables of any question.

:::machine{#fig-bank spec="os-04-bank" depth="quick"}
:::

- **The running example:** at first only P3 fits. After that you can choose, and every way leads to the end: the state is safe.
- **P1 asks for (1, 0, 1):** the pencilled tables are safe, so P1 gets it.
- **P4 asks for (1, 0, 2):** all of it is there, but afterwards nobody fits into (3, 1, 1). So P4 waits.
- **The scan gets stuck:** P0 and P1 can end, but P2 and P3 need 4 of the first kind and only 3 are free. Unsafe.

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

::::example{#ex-request-rollback level="easy" title="A denied request changes nothing" depth="quick"}
In the running example, P4's request (1,0,2) is denied. Show the real tables are unchanged afterwards.

:::step{why="The pretend-grant built a trial state with Available (3,1,1)."}
That trial state was unsafe, so it is discarded.
:::

:::step{why="The kernel never writes the trial values into the real tables."}
Available stays (4,1,3), Allocation[P4] stays (0,1,2), Need[P4] stays (2,3,3) — verified by re-running the checks on the original state.
:::

:::answer
Nothing changes: Available (4,1,3), Allocation[P4] (0,1,2), Need[P4] (2,3,3); P4 waits.
:::
::::


::::example{#ex-request-two level="gate" title="Two requests arrive; only one may be permitted" depth="standard"}
Resources X, Y, Z with totals (7, 4, 3). Allocation: P0 (0,0,1), P1 (0,0,1), P2 (2,0,1). Max: P0 (5,2,1), P1 (2,1,2), P2 (4,1,3). Available is (5,4,0). P0 asks (1,0,0) and P1 asks (1,0,0). Which may be permitted?

:::step{why="P0's request: (1,0,0) ≤ Need[P0] (5,2,0) and ≤ Available (5,4,0). Pretend-grant → Available (4,4,0), Need[P0] (4,2,0). Safety: P0 fits, then P1 (2,1,1), then P2 (2,1,2) — safe."}
P0's request is GRANTED.
:::

:::step{why="P1's request: (1,0,0) ≤ Need[P1] (2,1,1) and ≤ Available. Pretend-grant → Available (4,4,0), Need[P1] (1,1,1). Safety with Work (4,4,0): P0 needs 5 of X (short), P1 needs 1 of Z (0 free), P2 needs 2 of Z (short) — nobody fits."}
The trial state is UNSAFE, so P1's request is refused and rolled back.
:::

:::answer
Only P0's request may be permitted (GATE 2014 pattern).
:::
::::

## Deadlock detection: when avoidance was not used

:::intuition{#detection-analogy title="The audit" depth="standard"}
Most systems do not check in advance. Then a jam may already be there. How do you find it? Ask a slightly different question: not "how much *could* each still want?", but "what is each one **asking for right now**?"

- Whoever can get that is assumed to finish and give everything back. Repeat.
- Those who are left at the end are stuck.

No stated maximum is needed, only the current requests.
:::

:::definition{#detection-algo term="The deadlock-detection algorithm (multiple instances)" depth="standard"}
1. Set Work = Available and Finish[$i$] = false for all. (A process that holds nothing can be marked true at once.)
2. Find an $i$ with Finish[$i$] = false and Request[$i$] ≤ Work. Request is what the process asks for **now**.
3. If there is one: Work += Allocation[$i$], Finish[$i$] = true. Go back to step 2.
4. If there is none, stop. Every process with Finish[$i$] = false is **deadlocked**.

It is the scan of the safety algorithm, with Request in the place of Need.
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
In a **resource-allocation graph**, an assignment edge goes resource → process, and a request edge goes process → resource. The **wait-for graph** leaves out the resources: P → Q if P waits for something that Q holds.

- **Exactly one instance of each type:** a cycle means a deadlock, and a deadlock means a cycle.
- **Several instances:** a cycle is necessary but **not sufficient**. The scan above (who can really run now?) is the correct test.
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

::::example{#ex-detect-single level="easy" title="Single-instance cycle: deadlock" depth="standard"}
Single-instance resources R1, R2: R1 → P1, R2 → P2 (assignment edges); P1 claims R2, P2 claims R1. Is anyone deadlocked?

:::step{why="Free instances: R1 0, R2 0."}
Wait-for graph: P1 → P2 (R2 held by P2) and P2 → P1 (R1 held by P1) — a cycle.
:::

:::step{why="With exactly one instance per resource, a wait-for cycle IS a deadlock."}
Detection agrees: Work (0,0) fits nobody's request; P1 and P2 are the deadlocked set.
:::

:::answer
Deadlocked: P1 and P2 (the cycle P1 → P2 → P1).
:::
::::


::::example{#ex-rag-cycle-multi level="gate" title="A wait-for cycle that is NOT a deadlock" depth="standard"}
R has 1 instance held by P2; S has 2 instances held by P1 and P3. P1 claims R; P2 claims S; P3 claims nothing. The wait-for graph has the cycle P1 → P2 → P1. Deadlocked?

:::step{why="Wait-for edges: P1 → P2 (R held by P2), P2 → P1 and P2 → P3 (S held by P1, P3). The cycle P1 → P2 → P1 exists."}
But S is multi-instance, so a cycle alone proves nothing.
:::

:::step{why="Reduction: free R 0, S 0. P3 claims nothing, so P3 can run: it releases one S → free S 1."}
Then P2's claim on S fits: P2 runs, releases R → free R 1. Then P1's claim on R fits. Everyone finishes: P3 → P2 → P1.
:::

:::answer
Not deadlocked — the reduction P3 → P2 → P1 finishes everyone, despite the wait-for cycle (GATE 2022's false statement).
:::
::::


::::example{#ex-rag-waitfor level="medium" title="Reading the wait-for edges" depth="standard"}
R has 2 instances held one each by A and B; S has 1 instance held by B. A claims S; B claims one more R. Which wait-for edges exist?

:::step{why="A claims S, held by B → A → B."}
B claims R; R's holders are A and B, but a process never waits for itself, so B → A.
:::

:::step{why="So the wait-for graph is A → B → A — a cycle."}
Free instances are R 0 and S 0 (every instance is assigned). The reduction asks who can run now: A's claim on S needs 1 free S — none; B's claim on R needs 1 free R — none. Nobody can run, so A and B ARE deadlocked here — the cycle is a real deadlock because no instance is free.
:::

:::answer
Edges A → B and B → A; with free R 0 and S 0 the reduction is stuck at once, so A and B are deadlocked. (With a free instance the same cycle would not be a deadlock — that is the multi-instance rule.)
:::
::::

### Resource-allocation graphs, walked

:::definition{#rag-reduce term="Reducing a RAG with multiple instances" depth="standard"}
1. For each resource, work out what is free: total − assigned.
2. Find a process whose requests can **all** be met from that. Let it run to its end and give back what it holds.
3. Repeat.

If all processes disappear in this way, there is no deadlock, and the order shows how they finish. Those that can never run are deadlocked.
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

:::step{why="A's claim on S can now be met (S 1 free): A runs and releases its R. After A, every instance is free again: R 2, S 1."}
A finishes second.
:::

:::answer
Not deadlocked; safe sequence **B → A**. (In the wait-for graph A → B exists, but with R multi-instance that single edge is not a cycle anyway.)
:::
::::

## Recovery from deadlock

:::intuition{#recovery-analogy title="Releasing the knot" depth="standard"}
You have found a jam. It will not go away by itself. Something must be taken from somebody, in one of three ways:

- **Kill** a process. It loses its work, and all it held is free.
- **Take away** some of its resources and give them to others.
- **Roll it back** to an earlier saved point, where it held less.

Every way costs work. So the kernel looks for the victim that costs least.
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

::::example{#ex-recovery-abort-all level="easy" title="Aborting all deadlocked processes" depth="quick"}
Detection found P0, P1, P2 deadlocked with abort costs P0 4, P1 2, P2 1. The kernel aborts all three. What is the total cost, and what is left?

:::step{why="Total cost = 4 + 2 + 1 = 7."}
All deadlocked processes are gone, so no wait-for cycle among them can survive.
:::

:::step{why="Their allocations are released to Available."}
Re-running detection on the survivors finds nobody deadlocked.
:::

:::answer
Total cost 7; after aborting all three, no deadlock remains.
:::
::::


::::example{#ex-recovery-preempt level="medium" title="Preemption can starve a victim" depth="standard"}
A deadlock involves P_a (cost 1) and P_b (cost 5). Preemption repeatedly snatches a resource from the lowest-cost victim. What happens if there is no starvation protection?

:::step{why="Each preemption round picks the cheapest victim — always P_a (cost 1)."}
P_a loses its resource, redoes its work, and is the cheapest again next round.
:::

:::step{why="Without a rule like 'a victim must not be picked twice in a row', P_a may be preempted forever."}
That is starvation: P_a never finishes while the system progresses.
:::

:::answer
P_a can be preempted indefinitely — preemption needs starvation protection (e.g. a victim-selection rule that rotates).
:::
::::


::::example{#ex-recovery-one-insufficient level="gate" title="One abort may not be enough" depth="standard"}
Single-instance resources R1–R4 held by P1–P4; claims P1→R2, P2→R3, P2→R4, P3→R1, P4→R2. Wait-for cycles: P1→P2→P3→P1 and P2→P4→P2, so all four are deadlocked. Does aborting P1 alone free the system? Does aborting P2?

:::step{why="Abort P1: remaining edges P2→P3, P2→P4, P3→(gone), P4→P2 — the cycle P2 → P4 → P2 survives."}
Still deadlocked, so a single abort of P1 is NOT enough.
:::

:::step{why="Abort P2: remaining edges are P3 → P1 and P4 → (gone); P1's target is gone too."}
No cycle remains — the system is deadlock free. (Equally, aborting P1 and P4 together works.)
:::

:::answer
Aborting P1 alone does not suffice (P2↔P4 survives); aborting P2 alone does (GATE 2025 pattern).
:::
::::

## Single-resource shortcuts

:::intuition{#single-res-analogy title="One currency, many purses" depth="standard"}
With only **one** kind of resource, every row is a single number, and the safety check is simple arithmetic. GATE likes this as a quick question (2005, 2006, 2019). The letters change, the idea does not.
:::

:::derivation{#min-units of="four-tables" depth="standard"}
$n$ processes share $m$ identical units; process $i$'s peak demand is $s_i$. The worst deadlock scenario is every process holding $s_i - 1$ units and asking for its last one, with nothing free. That is avoidable iff $\sum_i (s_i - 1) < m$, i.e.

$$ m \ge \sum_i (s_i - 1) + 1 \quad\Longleftrightarrow\quad \sum_i s_i < m + n. $$

So the **minimum** total that guarantees deadlock freedom is $m_{min} = \sum_i (s_i-1) + 1$, and the **maximum** number of processes each needing at most $k$ units is $n_{max} = \lfloor (m-1)/(k-1) \rfloor$ for $k > 1$. A deadlock is *possible* exactly when $n(k-1) \ge m$.
:::

:::derivation{#sum-sufficient of="min-units" depth="standard"}
GATE 2005's sufficient condition $\sum_i s_i < m + n$ is the same inequality rearranged: it says even in the worst case (each process short by exactly one unit) at least one unit is still free, so someone can always complete. It is **sufficient**, not necessary.
:::

:::derivation{#xpxq of="min-units" depth="standard"}
All $m$ units are held. Processes $p$ and $q$ need nothing more, so they can finish and give back $x_p + x_q$. What then?

- The next process can finish if its remaining need $y_k$ fits. So **at least one** can go on exactly when $x_p + x_q \ge \min_k y_k$.
- **No other process can complete** exactly when $x_p + x_q < \min_k y_k$ (GATE 2019).
- If $x_p + x_q \ge \max_k y_k$ (GATE 2006's key), **every** other process fits, so all can surely finish. This is stronger than needed: it is sufficient for safety, not necessary.
:::

::::example{#ex-min-units level="easy" title="Minimum units to be deadlock-free" depth="quick"}
Five processes each may need at most 2 units of one resource type, and can request one at a time. What is the minimum number of units that guarantees no deadlock?

:::step{why="Worst case: each of the 5 holds 1 and asks for 1 more; that deadlocks iff all m units are held, i.e. m = 5."}
$m_{min} = \sum (s_i - 1) + 1 = 5 \times 1 + 1 = 6$.
:::

:::answer
**6** — with 6 units, even if all five hold one, one is still free and someone completes. (This is the pattern of GATE 2014-3 and 2026-1.)
:::
::::

::::example{#ex-max-n level="easy" title="Maximum number of processes" depth="quick"}
There are 10 tape drives; each process may need up to 3. What is the largest number of processes that is guaranteed deadlock-free?

:::step{why="n(k−1) < m must hold: n × 2 < 10."}
$n_{max} = \lfloor (10-1)/2 \rfloor = 4$.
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
$x_p + x_q \ge \max_k y_k$ (here 5 ≥ 5) guarantees every remaining process can finish one by one. (The precise safety threshold is ≥ min y_k = 3; the max-version is the sufficient "guarantee" the options ask for.)
:::
::::

::::example{#ex-xpxq-none level="gate" title="When nobody else can finish (GATE 2019 pattern)" depth="standard"}
All units are held; p and q need nothing more and hold x_p = 1, x_q = 1. The other processes' remaining requests are y = (3, 4, 5). Which condition guarantees that no process apart from p and q can complete?

:::step{why="After p and q finish, 2 units are free — below every remaining need (min y = 3), so no other process can ever get what it asks for."}
$x_p + x_q = 2 < \min_k y_k = 3$.
:::

:::answer
$x_p + x_q < \min_k y_k$ — only p and q can complete; the rest are stuck (option A in GATE 2019).
:::
::::

::::example{#ex-min-units-unequal level="easy" title="Unequal peaks" depth="quick"}
Three processes have peak demands 2, 3 and 4 on one resource type. Minimum units for a deadlock-free guarantee?

:::step{why="Worst case: each holds peak−1: 1 + 2 + 3 = 6 held, nothing free."}
That deadlocks iff m ≤ 6.
:::

:::step{why="Guarantee needs one more: m ≥ Σ(sᵢ−1) + 1 = 7."}
With 7 units, even the worst case leaves 1 free.
:::

:::answer
7 units.
:::
::::


::::example{#ex-largest-k level="medium" title="Largest safe K for four processes" depth="standard"}
Four processes share 10 units of one resource; each requests one unit at a time. What is the largest K such that 'each process needs at most K' is still guaranteed deadlock-free?

:::step{why="Need n(K−1) < m: 4(K−1) < 10 → K−1 < 2.5 → K ≤ 3."}
K = 3: worst case holds 8, leaves 2 free — safe.
:::

:::step{why="K = 4 would let all 10 be held with everyone still wanting more."}
So K = 4 is not guaranteed; K = 3 is the largest.
:::

:::answer
K = 3.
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

::::example{#ex-c-unsafe level="easy" title="The same C program on an unsafe state" depth="quick"}
Change the C program's alloc to {{0,1},{2,0},{5,0}} (totals still (7,5), same Max). What does the program print?

:::step{why="Available = (7,5) − (7,1) = (0,4). Needs: P0 (7,4), P1 (1,2), P2 (1,4)."}
Work (0,4): P1 needs 1 of A — short; P2 needs 1 of A — short; P0 needs 7 of A — short. Nobody fits.
:::

:::step{why="The pick loop finds no process, so it prints UNSAFE and returns."}
No state was modified — Work was only a copy.
:::

:::answer
available = (0, 4), then "UNSAFE: no process can finish".
:::
::::


::::example{#ex-c-release level="medium" title="Releasing Allocation, not Need" depth="standard"}
In the C program's run, after P1 is picked, why does Work become (4,4) and not (3,6)?

:::step{why="Work before the pick is (2,4); P1's Need is (1,2) and its Allocation is (2,0)."}
The line work += alloc[pick] adds the ALLOCATION: Work = (2,4) + (2,0) = (4,4).
:::

:::step{why="Adding Need instead would give (3,6), which overcounts: Need is what P1 could still ask for, not what it holds."}
Only held resources are returned when a process finishes.
:::

:::answer
Work = (4,4) because a finished process releases its Allocation (2,0), not its Need (1,2).
:::
::::


::::example{#ex-c-copy level="gate" title="Why the safety check works on a copy" depth="standard"}
In the request algorithm, the pretend-grant runs safety on a trial state. In the C code, the same idea is Work = avail. Why must Work be a copy?

:::step{why="If the scan failed and the real Available had been modified, the kernel could not roll back."}
With Work as a copy, a failed scan changes nothing — rollback is free.
:::

:::step{why="Verify numerically on the running example: P4's denied request (1,0,2) leaves Available at (4,1,3), not the trial (3,1,1)."}
The copy is exactly what makes 'pretend, test, then commit or discard' possible.
:::

:::answer
Work is a copy of Available so a failed safety scan can be discarded without touching the real state; after P4's denial, Available is still (4,1,3).
:::
::::

## GATE questions on this lesson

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

:::practice{id="nx-os-04-02-q15" depth="standard"}
:::

:::practice{id="nx-os-04-02-q16" depth="standard"}
:::

:::practice{id="nx-os-04-02-q17" depth="standard"}
:::

:::practice{id="nx-os-04-02-q18" depth="standard"}
:::

:::practice{id="nx-os-04-02-q19" depth="standard"}
:::

:::practice{id="nx-os-04-02-q20" depth="standard"}
:::

:::practice{id="nx-os-04-02-q21" depth="standard"}
:::

:::practice{id="nx-os-04-02-q22" depth="standard"}
:::

:::practice{id="nx-os-04-02-q23" depth="standard"}
:::

:::practice{id="nx-os-04-02-q24" depth="standard"}
:::

:::practice{id="nx-os-04-02-q25" depth="standard"}
:::

:::practice{id="nx-os-04-02-q26" depth="standard"}
:::

:::practice{id="nx-os-04-02-q27" depth="standard"}
:::

:::practice{id="nx-os-04-02-q28" depth="standard"}
:::

:::practice{id="nx-os-04-02-q29" depth="standard"}
:::

:::practice{id="nx-os-04-02-q30" depth="standard"}
:::

:::practice{id="nx-os-04-02-q31" depth="standard"}
:::

:::practice{id="nx-os-04-02-q32" depth="standard"}
:::

:::practice{id="nx-os-04-02-q33" depth="standard"}
:::

:::practice{id="nx-os-04-02-q34" depth="standard"}
:::

:::practice{id="nx-os-04-02-q35" depth="standard"}
:::

:::practice{id="nx-os-04-02-q36" depth="standard"}
:::

:::practice{id="nx-os-04-02-q37" depth="standard"}
:::

:::practice{id="nx-os-04-02-q38" depth="standard"}
:::

:::practice{id="nx-os-04-02-q39" depth="standard"}
:::

:::practice{id="nx-os-04-02-q40" depth="standard"}
:::

:::practice{id="nx-os-04-02-q41" depth="standard"}
:::

:::practice{id="nx-os-04-02-q42" depth="standard"}
:::

:::practice{id="nx-os-04-02-q43" depth="standard"}
:::

:::practice{id="nx-os-04-02-q44" depth="standard"}
:::

:::practice{id="nx-os-04-02-q45" depth="standard"}
:::

:::practice{id="nx-os-04-02-q46" depth="standard"}
:::

:::practice{id="nx-os-04-02-q47" depth="standard"}
:::

:::practice{id="nx-os-04-02-q48" depth="standard"}
:::

:::practice{id="nx-os-04-02-q49" depth="standard"}
:::

:::practice{id="nx-os-04-02-q50" depth="standard"}
:::

:::practice{id="nx-os-04-02-q51" depth="standard"}
:::

:::practice{id="nx-os-04-02-q52" depth="standard"}
:::

:::practice{id="nx-os-04-02-q53" depth="standard"}
:::

:::practice{id="nx-os-04-02-q54" depth="standard"}
:::

:::practice{id="nx-os-04-02-q55" depth="standard"}
:::

:::practice{id="nx-os-04-02-q56" depth="standard"}
:::

:::practice{id="nx-os-04-02-q57" depth="standard"}
:::

:::practice{id="nx-os-04-02-q58" depth="standard"}
:::

:::practice{id="nx-os-04-02-q59" depth="standard"}
:::

:::practice{id="nx-os-04-02-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- The Banker's state keeps **Allocation**, **Max**, **Available** (= total − Σ allocation); **Need = Max − Allocation** is derived, never stored.
- A **safe sequence** lets every process finish in order (each Need fits in Work = Available + allocations released so far). A state with one is **safe**; otherwise **unsafe**. Safe ⇒ deadlock impossible; unsafe ⇏ deadlocked.
- **Safety algorithm:** Work = Available; repeatedly pick an unfinished process with Need ≤ Work, add its Allocation to Work. All finish ⇒ safe.
- **Request algorithm:** Request > Need ⇒ error; Request > Available ⇒ wait; else pretend-grant and run safety — grant only if the trial state is safe, else roll back and wait.
- **Detection** (no Max needed) uses current requests: same scan; the unfinished set at the end is the **deadlocked** set. In a wait-for graph, a cycle ⇔ deadlock only when every resource has one instance.
- **Recovery:** terminate (abort, cheapest victim first), preempt (snatch resources, watch starvation), or roll back to a checkpoint.
- Single resource type: deadlock-free guaranteed iff $\sum (s_i - 1) < m$, i.e. $\sum s_i < m + n$; $n_{max} = \lfloor (m-1)/(k-1) \rfloor$; with all units held and p, q free to finish, safe ⟺ $x_p + x_q \ge \min y_k$.
:::

## Common mistakes

- Computing Available from Max instead of Allocation, or Need as Allocation − Max.
- Granting a request because it fits in Available, without the pretend-grant safety re-run.
- Confusing Request > Need (error) with Request > Available (wait).
- Saying an unsafe state is deadlocked (or that deadlock is certain) — unsafe means *possible*.
- Claiming a wait-for cycle proves deadlock in a multi-instance system.
- Releasing Need instead of Allocation when a process "finishes" in the scan.
- Forgetting that detection needs no Max — it uses current outstanding requests.
