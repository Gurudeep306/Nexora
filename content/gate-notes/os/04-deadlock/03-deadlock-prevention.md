---
id: deadlock-prevention
subject: os
chapter: deadlock
title: "Deadlock prevention and avoidance"
order: 3
prerequisites: []
pyq_topics: [os/deadlock]
est_minutes: 95
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every verdict, cycle test, timestamp decision and policy classification is computed by content/gate-notes/_checks/os/oslib_c4_03.py and re-checked in ch4_l03_prevention-and-avoidance.py (which also compiles the lesson's C programs)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 7 (7.3 the four strategies incl. ostrich; 7.4 prevention and its costs; 7.5 avoidance: safe states, claim edges, single-instance RAG algorithm; 7.6 Banker's; 7.7 detection; 7.8 recovery)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Sections 6.3-6.7 (ostrich; detection and recovery; avoidance and safe states; prevention strategies; two-phase locking, livelock, starvation)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 6 (6.2 prevention: the four conditions, wait-die and wound-wait; 6.3 avoidance; 6.4 detection; 6.5 recovery)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapters 32-34 (the four conditions; prevention by breaking them; avoidance via claim edges and the Banker's algorithm)."
  - "POSIX/Linux man pages (pthread_mutex_lock(3), pthread_mutex_trylock(3)) and xv6 (MIT) for the mutex calls used in the lesson's C programs."
  - "PYQs from src/gate/questions.json (os/deadlock, prevention/avoidance/ordering/preemption tags): the 10 ids embedded below; every key re-derived in ch4_l03_prevention-and-avoidance.py."
updated: "2026-12-03"
---

Picture a single-lane bridge with a toll booth at each end. A car enters from the north and another from the south; each now holds its half of the bridge and needs the other half, and neither can reverse. The traffic police have exactly four options: make a rule that such a situation can never arise (a barrier that lets only one direction in at a time), check every crossing request before allowing it and refuse the ones that could lead to a jam, post an officer who watches for a jam and tows a car out if one forms, or simply ignore the possibility because jams on this bridge have never once happened in fifty years. Those four options are the four ways an operating system can handle deadlock: **prevention**, **avoidance**, **detection with recovery**, and **ignoring it (the ostrich algorithm)**. This lesson is the first two, in depth, plus the comparison with the other two — because GATE mostly asks "which scheme prevents deadlock, and which condition does it break?"

## Where this fits

The first lesson of this chapter ([deadlock](lesson:deadlock)) gave the four Coffman conditions and the resource-allocation graph; the second ([bankers-algorithm](lesson:bankers-algorithm)) gave avoidance for multiple instances (the Banker's algorithm) and detection. This lesson completes the picture: **prevention** (design rules so one condition can never hold), **avoidance for single instances** (claim edges and the cycle test), the timestamp and priority schemes that use preemption, and the honest comparison of all four strategies including the ostrich. Everything here uses the vocabulary of processes, resources, request edges and assignment edges from the first lesson.

:::table{#radar title="GATE radar: deadlock prevention and avoidance" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 10 (1997 ×2, 2000, 2004, 2008, 2013, 2015, 2021, IT-2004, IT-2005) |
| Marks | 8 two-mark MCQ/MSQ, 2 DESC parts (1997, 3+2 marks) |
| Pattern 1 | Which of these schemes is/isn't valid prevention, and which Coffman condition it breaks: 2000, 2015 |
| Pattern 2 | Prevention vs avoidance statements: 2008 |
| Pattern 3 | Lock/resource ordering in code or in a P-order list: 2004, 2013 |
| Pattern 4 | Timestamp schemes (wait-die / wound-wait): deadlock-free? starvation-free? 1997 ×2, IT-2004 |
| Pattern 5 | Preemption by priority (snatching): IT-2005; the OWNRESOURCE scheme: 2021 |
| What examiners test | a scheme is valid iff it breaks ≥ 1 Coffman condition by rule; ordering needs a total order (increasing, decreasing, or larger-than-held all work); wait-die/wound-wait are deadlock-free but can starve; grant-iff-safe is avoidance, not prevention; preemption needs restorable state; ostrich = ignore |
:::

## The four strategies at a glance

:::intuition{#four-intuition title="Four doors out of the locked room" depth="standard"}
A deadlock is a locked room with four locks. Prevention removes one lock permanently by changing the rules of the room. Avoidance keeps all four locks but checks every request against a plan of who can still get out. Detection leaves the room alone and sends someone to look through the keyhole from time to time, breaking in if needed. The ostrich pretends the room has no locks. All four are legitimate engineering choices; they differ in what they cost.
:::

:::definition{#strategies-def term="The four deadlock-handling strategies" depth="standard"}
- **Prevention** — the system enforces rules on resource requests so that at least one of the four Coffman conditions can never hold. Deadlock is impossible by construction. Example: "never hold a resource while requesting another".
- **Avoidance** — the system knows each process's maximum resource claim in advance and grants a request only if the resulting state is still **safe** (no reachable deadlock). Example: the Banker's algorithm (previous lesson) for multiple instances; claim edges and the cycle test (this lesson) for single instances.
- **Detection and recovery** — no prevention at all. A periodic algorithm checks whether a deadlock currently exists (the reduction of the first lesson) and, if so, recovery breaks it by aborting, rolling back or preempting processes.
- **Ignoring (the ostrich algorithm)** — pretend deadlock does not exist. If it ever happens, restart. Most general-purpose systems (Unix, Windows) do this, because deadlocks are rare and detection costs CPU on every request.
:::

:::viz{#four-viz spec="os-prevention-and-avoidance-four" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2008's question is exactly this taxonomy — one statement misattributes the safe-state test to prevention. *Common mistake:* saying "prevention checks each request for safety" — that is avoidance; prevention never looks at the current state, it only enforces rules.

:::trick{#strategy-test title="The one-question test for any scheme" depth="standard"}
Ask: *"Does this scheme, by its rule alone, make at least one Coffman condition impossible?"* If yes, it is prevention. If it instead evaluates the current state (or the resulting state) against a safety test, it is avoidance. If it runs after the fact, it is detection. If it does nothing, it is the ostrich. *Worked use (GATE 2000 Q23):* "release all before requesting a new one" makes hold-and-wait impossible → prevention. "Never request after releasing any resource" makes nothing impossible (you can still hold R1 and request R2 before ever releasing) → not prevention. Answer C.
:::

## Prevention: break one condition by rule

:::intuition{#prevention-intuition title="Four locks, remove one" depth="standard"}
The Coffman conditions from the first lesson are four locks on the same door. Prevention picks one lock and removes it permanently, by a rule every process must follow. Remove any one lock and the door can always be opened — deadlock becomes impossible. The price is that the rule restricts what processes may do, so resource utilisation drops and starvation becomes possible (prevention never promises fairness).
:::

:::definition{#prevention-def term="Deadlock prevention" depth="standard"}
A **prevention scheme** is a rule enforced by the system on resource acquisition such that at least one of the four Coffman conditions — mutual exclusion, hold and wait, no preemption, circular wait — can never arise. Prevention needs **no advance knowledge** of what processes will request; it is purely a rule on how requests are made.
:::

We now go through the four conditions one at a time. For each: the rule, why it breaks the condition, and what it costs.

### Breaking mutual exclusion

Some resources are inherently non-shareable — a printer, a lock — so mutual exclusion cannot be removed for them. For others it can: a printer can be **spooled** (many processes write to a disk file; only the daemon prints), which removes mutual exclusion at the cost of disk space and indirection. In GATE, mutual exclusion is treated as unavoidable for the resources deadlock questions are about, so prevention never attacks this condition.

**Why it matters in GATE:** if an option claims "deadlock is prevented by allowing several processes to share the resource", it is wrong for locks and printers. *Common mistake:* proposing sharing as a general prevention scheme.

### Breaking hold and wait

:::intuition{#nohw-intuition title="The shop with a single counter" depth="standard"}
Imagine a shop whose rule is: a customer may take items from the shelves only after paying for everything they have already picked up. Then no customer ever stands at the counter holding unpaid items while asking for more — the "hold and wait" situation cannot occur. The shop is quieter (fewer items held in hands), and a customer whose full list is not in stock waits at the door holding nothing.
:::

:::definition{#nohw-def term="All-or-nothing acquisition (and its variant)" depth="standard"}
To break **hold and wait**, a process must request **all** the resources it will ever need **before it starts** (or before it requests any new one). If any requested resource is unavailable, the process gets **none** of them — it may release what it holds and try again later, but it never holds while waiting. The variant "release everything before requesting a new resource" achieves the same: at every request, the process holds nothing.
:::

:::viz{#nohw-viz spec="os-prevention-and-avoidance-nohw" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2000 Q23 and IT-2008 are exactly this rule. *Common mistake:* thinking a partial grant is allowed "for the free ones" — all-or-nothing means none.

::::example{#ex-nohw-basic level="easy" title="Does the all-or-nothing request succeed?" depth="quick"}
Three printers P1, P2, P3 (one instance each). P9 holds P3. Process P4 now requests {P1, P2, P3} under the all-or-nothing rule. What is granted?

:::step{why="The rule grants a multi-resource request only if EVERY part is available right now."}
P3 is held by P9, so the request fails as a whole.
:::

:::answer
Nothing is granted — not even the free P1 and P2. P4 waits holding zero resources, so hold-and-wait cannot arise. When P9 releases P3, P4's whole request can be granted at once.
:::
::::

::::example{#ex-nohw-cost level="medium" title="The utilisation price" depth="standard"}
A system has 10 units of memory. Three processes declare peaks 4, 3 and 3. Under all-or-nothing, at some moment only the second process's request (3 units) has been granted in full. What fraction of memory is held? What could incremental acquisition have held in the same situation?

:::step{why="All-or-nothing holds resources only for complete grants: 3 of 10 units."}
3/10 = 30% utilisation. Incremental acquisition could hold up to all 10 units (e.g. 4+3+3) while processes still wait for more.
:::

:::answer
30% vs up to 100% — that gap is the cost of breaking hold-and-wait. (Checked in the lesson's script: all_or_nothing(10, {4,3,3}, ["P2"]) = 0.3.)
:::
::::

::::example{#ex-nohw-starve level="medium" title="Starvation stays possible" depth="standard"}
Under all-or-nothing, a process whose full requirement is large (say all 10 units) waits whenever any unit is taken. Other, smaller processes keep grabbing units. Can the big process starve?

:::step{why="Prevention breaks a Coffman condition; nothing forces fair scheduling of the waiting processes."}
Yes — whenever the big process re-requests, some unit is usually held, so its all-or-nothing request keeps failing. Deadlock is impossible, starvation is not. (This is IT-2008's option B.)
:::

:::answer
Yes, starvation is possible; deadlock is not. Prevention removes deadlock, not unfairness.
:::
::::

:::trap{#trap-nohw title="Partial grants and 'release later' are not the rule" depth="standard"}
The rule is all-or-nothing **at request time**. Granting the free subset and making the process wait for the rest while holding them is exactly the hold-and-wait behaviour the rule exists to prevent — and it is what GATE 2000 Q23's wrong options describe.
:::

:::note{#recap-nohw title="Recap" depth="quick"}
All-or-nothing (or release-all-before-request) breaks hold-and-wait: a process never holds while waiting. Costs: lower utilisation (only complete grants hold resources) and possible starvation.
:::

### Breaking no preemption: preemption, rollback, timestamps

:::intuition{#preempt-intuition title="The tow truck" depth="standard"}
If cars on the one-lane bridge could be towed off it, no jam could persist: the police tow one car, the bridge clears. Preemption means the system may **take a resource away** from its holder. It only works for resources whose state can be saved and restored — CPU time and memory qualify; a lock or a printer do not.
:::

:::definition{#no-preempt-def term="Preemption-based prevention" depth="standard"}
To break **no preemption**, the system allows a waiting process to take a resource from its holder, provided the holder's state can be **saved and later restored** (checkpoint/rollback). Two classic schemes use unique, increasing **timestamps** assigned at process creation:

- **wait-die**: if the requester is *older* (smaller timestamp) than the holder, it **waits**; if it is *younger*, it **dies** (is restarted with the same timestamp).
- **wound-wait**: if the requester is *older*, it **wounds** the holder (the holder is killed and restarted, and the requester gets the resource); if *younger*, it waits.
:::

:::viz{#waitdie-viz spec="os-prevention-and-avoidance-waitdie" mode="animate" depth="standard"}
:::

:::viz{#woundwait-viz spec="os-prevention-and-avoidance-woundwait" mode="animate" depth="standard"}
:::

:::theorem{#ts-thm name="Timestamp schemes are deadlock-free" depth="standard"}
Under both wait-die and wound-wait, every wait-for edge points from one timestamp to a strictly different one, all in the same direction along the total order of timestamps. Hence the wait-for graph is acyclic, no circular wait can form, and the system is deadlock-free. Neither scheme is automatically starvation-free: wait-die can kill the same young process repeatedly; wound-wait (without an extra fairness rule) can wound the same young holder repeatedly.
:::

:::proof{#ts-proof of="ts-thm" depth="standard"}
Wait-die: only an older requester waits for a younger holder, so every wait edge goes from a smaller to a larger timestamp. Wound-wait: only a younger requester waits for an older holder, so every wait edge goes from a larger to a smaller timestamp. In both cases, following wait edges moves monotonically along the total order, so no cycle exists. A cycle in the wait-for graph is necessary for deadlock, so deadlock is impossible. For starvation: in wait-die a young requester is killed every time it asks an older holder, and nothing bounds the number of kills; in wound-wait the same applies to a young holder. ∎
:::

**Why it matters in GATE:** IT-2004 asks exactly this for its kill-the-older-requester variant: deadlock-free but not starvation-free (option A). 1997 Q75 adds the "smallest timestamp first" release rule and asks whether deadlock/starvation can occur — with that rule both answers are No. *Common mistake:* answering "both deadlock-free and starvation-free" for a bare timestamp scheme.

::::example{#ex-waitdie level="medium" title="Who dies under wait-die?" depth="standard"}
P_a has TS=4 and holds R. P_b has TS=9 and requests R. Later P_c (TS=2) requests R while P_b holds it after getting it... — keep it simple: P_b (TS=9) requests R held by P_a (TS=4). What happens? Then P_a (TS=4) requests S held by P_b (TS=9). What happens?

:::step{why="Wait-die: younger requester dies. TS 9 > 4, so P_b is younger: P_b dies and restarts; no wait edge."}
P_b is killed (restarted with TS=9).
:::

:::step{why="Now P_a (TS=4) requests S held by P_b (TS=9): the requester is older, so it WAITS — wait edge P_a → P_b, from smaller to larger TS."}
P_a waits. The only wait edge climbs the timestamp order, so the graph stays acyclic.
:::

:::answer
P_b dies; P_a waits. Wait edges only go from older to younger, so no cycle — deadlock-free. But P_b can be killed again and again: starvation is possible.
:::
::::

::::example{#ex-woundwait level="medium" title="Who wounds whom under wound-wait?" depth="standard"}
R is held by P_y (TS=9). P_x (TS=3) requests R. What happens? After that, P_y (TS=9, restarted) requests S held by P_x (TS=3). What happens?

:::step{why="Wound-wait: older requester wounds the younger holder. TS 3 < 9: P_y is wounded — killed, restarted with TS=9 — and P_x gets R."}
P_y is killed; P_x holds R.
:::

:::step{why="Now P_y (TS=9) requests S held by P_x (TS=3): the requester is younger, so it WAITS — wait edge P_y → P_x, from larger to smaller TS."}
P_y waits. Wait edges only go from younger to older — acyclic, deadlock-free.
:::

:::answer
P_x wounds P_y and takes R; P_y then waits for P_x. No deadlock is possible; without a fairness rule, P_y can be wounded repeatedly (starvation).
:::
::::

::::example{#ex-it2004 level="gate" title="IT-2004's scheme: deadlock-free, starvation-prone" depth="standard"}
A scheme assigns unique increasing timestamps and applies: if T(Pr) < T(Ph) then **kill Pr** (the requester), else the requester waits. Which statement is true?

:::step{why="Only a younger requester (T(Pr) > T(Ph)) ever waits, so wait edges go from younger to older — acyclic — deadlock-free."}
Deadlock-free: yes.
:::

:::step{why="An older requester is killed whenever it asks a younger holder's resource, and after restarting (same TS) it can be killed again forever."}
Starvation-free: no — the same older process can starve.
:::

:::answer
The scheme is deadlock-free but not starvation-free — option A of IT-2004 Q63.
:::
::::

::::example{#ex-1997-ww level="gate" title="1997 Q75: with the smallest-TS-first release rule" depth="standard"}
The wound-wait rules of 1997 Q75 plus: when a process releases a resource, the waiting process with the **smallest timestamp** gets it. (a) Can a deadlock arise? (b) Can a process starve?

:::step{why="Wait edges still point from younger to older only (wound-wait rule), so the wait-for graph is acyclic: no deadlock."}
(a) No — deadlock can never arise.
:::

:::step{why="A process P can only be delayed or wounded by processes with smaller timestamps. There are finitely many of them (timestamps increase at creation), each needs finitely many resources, and each wound transfers one resource to an older process, so P can be wounded only finitely often; meanwhile the release rule hands resources to the oldest waiter first."}
(b) No — with the smallest-timestamp-first release rule, starvation cannot occur either.
:::

:::answer
Both answers are No (1997 Q75 (a) and (b)). Without the release rule, (b) could be Yes.
:::
::::

#### Preemption by priority (IT-2005)

Preemption can also be driven by **priorities** instead of timestamps: a process may snatch a resource from another if its own priority for that resource is strictly higher.

:::viz{#preempt-viz spec="os-prevention-and-avoidance-preempt" mode="animate" depth="standard"}
:::

::::example{#ex-prio-snatch level="gate" title="How many resources can P1 snatch? (IT-2005 pattern)" depth="standard"}
P1 and P2 share R1, R2. Priorities: T11=5, T12=4 (P1), T21=3, T22=6 (P2). Snatching rule: P_i snatches R_k from P_j iff T_ik > T_jk. From P2, how many of {R1, R2} can P1 snatch? Does this priority table make deadlock between P1 and P2 impossible?

:::step{why="Compare per resource: R1: 5 > 3, so P1 can snatch R1. R2: 4 > 6 is false, so P1 cannot snatch R2."}
P1 can snatch only R1 — one resource.
:::

:::step{why="Deadlock needs a state where each holds one and wants the other with NEITHER able to snatch. In the state P1 holds R1 / P2 holds R2: P1 wants R2 but cannot snatch it (4<6), and P2 wants R1 but cannot snatch it (3<5) — both wait: deadlock possible."}
Deadlock is possible in that state, so the table does NOT make deadlock impossible.
:::

:::answer
P1 can snatch 1 resource (R1 only). Deadlock is still possible (the state P1:R1, P2:R2 with mutual wants), because neither process outranks the other on BOTH resources. IT-2005's answer C requires (I) and (II) — one process strictly higher on every resource.
:::
::::

:::trick{#snatch-trick title="The snatch test in one line" depth="standard"}
With two processes and snatching allowed, deadlock is impossible **iff one process's priority is strictly greater on EVERY resource** (then it can always take what it wants). If the priorities "cross" (each process wins some resource), the crossed state is a deadlock. *Worked use:* T=[[5,4],[3,2]] → P1 wins both → safe (IT-2005 option C); T=[[5,4],[3,6]] → priorities cross → unsafe.
:::

**Why it matters in GATE:** IT-2005 Q62 exactly. *Common mistake:* thinking any single priority inequality (like (I) alone) suffices — it does not; the snatcher must win on all resources.

#### The OWNRESOURCE scheme (2021)

GATE 2021 Set-2 Q43 wraps preemption in a global lock: to own a resource, a process acquires a global lock L; if the resource is busy, it **terminates the current owner**, takes the released resources, acquires the resource, and restarts the owner.

:::viz{#pyq2021-viz spec="os-prevention-and-avoidance-pyq-2021" mode="animate" depth="standard"}
:::

::::example{#ex-ownresource level="gate" title="What does OWNRESOURCE guarantee?" depth="standard"}
Under OWNRESOURCE (2021 Q43), which of these are true: (A) deadlocks will not occur; (B) it may lead to live-lock; (C) it may lead to starvation; (D) it violates mutual exclusion?

:::step{why="Terminating the owner is preemption: resources are taken away, so no-preemption is broken and a circular wait can never persist."}
A is true — deadlock cannot occur.
:::

:::step{why="The restarted owner can terminate the other process in turn, forever, with neither finishing — that is live-lock, not deadlock (the system is still running)."}
B is true. C is also true — one process can be terminated again and again (starvation).
:::

:::step{why="The global lock L serialises acquisition and the resource has exactly one owner at a time."}
D is false — mutual exclusion holds.
:::

:::answer
A, B and C (2021 Q43's key).
:::
::::

:::trap{#trap-livelock title="Live-lock is not deadlock" depth="standard"}
In live-lock the processes are still running and changing state — they just never make progress (each keeps undoing the other). GATE 2021 tests that you can tell it apart from deadlock: preemption removes deadlock but not live-lock.
:::

:::note{#recap-preempt title="Recap" depth="quick"}
Preemption-based prevention (rollback, wait-die, wound-wait, priority snatching, OWNRESOURCE) breaks the no-preemption condition. It needs resources whose state can be saved/restored, and it trades deadlock for possible starvation or live-lock.
:::

### Breaking circular wait: resource ordering

:::intuition{#order-intuition title="The numbered queue at the post office" depth="standard"}
At a post office, counters are numbered 1, 2, 3. The rule: you may only go to a HIGHER-numbered counter than any counter you are currently occupying. Then nobody can ever form a circle of people each waiting for the next — to close a circle you would eventually need to go to a lower-numbered counter, which is forbidden. Numbering the resources gives the same guarantee.
:::

:::definition{#ordering-def term="Resource ordering (total order on resource types)" depth="standard"}
Assign every resource type a unique number, defining one **total order** on types. The prevention rule: a process may request a resource only if its number is **higher than the number of every resource the process currently holds**. (Requesting only *decreasing* numbers works identically — any fixed total order does.)
:::

:::viz{#order-viz spec="os-prevention-and-avoidance-order" mode="animate" depth="standard"}
:::

:::theorem{#ordering-thm name="Resource ordering makes circular wait impossible" depth="standard"}
Under the ordering rule, no circular wait can ever form: in any wait-for chain, the resource numbers strictly increase at every step, so the chain cannot close into a cycle.
:::

:::proof{#ordering-proof of="ordering-thm" depth="standard"}
Consider any wait-for chain $P_1 \to R_{a_1} \to P_2 \to R_{a_2} \to \dots$. The edge $P_i \to R_{a_i}$ is a request, so by the rule $a_i$ is higher than every resource $P_i$ holds — in particular higher than $a_{i-1}$, the resource whose assignment edge $R_{a_{i-1}} \to P_i$ precedes it. So the numbers $a_1 < a_2 < \dots$ strictly increase along the chain. A cycle would require returning to the starting resource, i.e. $a_k = a_1$ for some $k > 1$, contradicting strict increase. Hence no cycle, hence no circular wait, hence no deadlock (the other three conditions may still hold, but all four are needed). ∎
:::

:::viz{#orderdemo-viz spec="os-prevention-and-avoidance-orderdemo" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** 2004 Q48, 2013 Q16 and 2015 Set-3 Q52 are all this rule. *Common mistake:* thinking only increasing numbers work — decreasing (policy III) and "larger than everything held" (policy IV) enforce the same total order and are equally valid (2015's answer D).

::::example{#ex-order-basic level="easy" title="How many resources may be requested next?" depth="quick"}
Resources R1..R5 are numbered 1..5. A process currently holds R2 and R4. Under the ordering rule, which resources may it request next?

:::step{why="The rule: only resources numbered higher than EVERY held resource, i.e. higher than max(2,4) = 4."}
Only R5 qualifies.
:::

:::answer
Just R5 (1 resource). It must not request R1, R2, R3 or R4 while holding R4 — even R3, which it does not hold, is lower than a held resource.
:::
::::

::::example{#ex-order-walk level="medium" title="Walking a wait chain" depth="standard"}
Three single-instance resources A(#1), B(#2), C(#3). P1 holds A and requests B; P2 holds B and requests C; P3 holds C. Under the ordering rule, may P3 request A? What happens instead?

:::step{why="P3 holds C(#3); the rule allows requests only above 3 — A(#1) is forbidden."}
P3 cannot request A. If P3 needs A, it must first release C (and anything else), request A, and only then re-request higher resources.
:::

:::step{why="Check the chain anyway: P1→B→P2→C→P3, numbers 2 < 3 along requests — strictly increasing, so no cycle can close even if P3 wanted something legal."}
The chain P1→B→P2→C→P3 ends at P3, which requests nothing legal that closes a loop.
:::

:::answer
No — requesting A while holding C violates the rule. P3 must release first. The wait chain's resource numbers strictly increase, so it cannot be a circle.
:::
::::

::::example{#ex-order-code level="medium" title="Two semaphores, one order (2004 pattern)" depth="standard"}
Processes P and Q each need semaphores Sx and Sy in their critical sections. P's code takes them in the order Sx then Sy; Q's code takes Sy then Sx. Is deadlock possible? What single change removes it?

:::step{why="P's order implies Sx < Sy; Q's order implies Sy < Sx — the combined precedence graph has the cycle Sx < Sy < Sx, so a state with P holding Sx and Q holding Sy and each wanting the other's is reachable."}
Yes, deadlock is possible (both grab their first semaphore, then each waits for the other's).
:::

:::step{why="Make both processes use the same global order, e.g. Sx before Sy everywhere."}
Then whoever holds Sx can always get Sy; the other waits holding nothing the first needs — no cycle.
:::

:::answer
Deadlock possible with opposite orders; changing Q to Sx-then-Sy (one global order) removes it. This is GATE 2004 Q48's option D.
:::
::::

::::example{#ex-order-2013 level="gate" title="Three processes, four semaphores (2013 pattern)" depth="standard"}
X takes a,b,c; Y takes b,c,d; Z takes a,c,d (all P operations, binary semaphores). Is this deadlock-free? Give the test.

:::step{why="Collect the implied precedence pairs: X: a<b<c; Y: b<c<d; Z: a<c<d. Union: a<b<c<d with no contradiction — a total order exists."}
Yes — every process requests in increasing global order (a<b<c<d), so circular wait is impossible.
:::

:::answer
Deadlock-free. The test: build the graph of "u before v" pairs from all processes' orders; acyclic ⇔ deadlock-free. (2013 Q16's option B is exactly this shape; options A, C, D each contain a cycle like b<c<b.)
:::
::::

:::trick{#order-trick title="The lock-order test in three moves" depth="standard"}
1. From each process's acquisition order, write the pairs "u before v". 2. Check the union graph for a cycle (or topologically sort it). 3. Acyclic ⇔ some global order exists ⇔ deadlock-free. *Worked use (2013 Q16):* option B gives b<a<c<d — acyclic; every other option forces a cycle. *Worked use (2004 Q48):* only option D gives both processes the same order Sx<Sy.
:::

:::trap{#trap-order-cost title="Ordering has a real cost" depth="standard"}
The rule can force a process to release resources and re-request them in the global order, and it can make low-numbered resources bottlenecks (a process holding a high-numbered resource cannot touch low ones). Utilisation drops — that is why real systems use lock **order classes** rather than one global number.
:::

:::note{#recap-order title="Recap" depth="quick"}
Number the resource types; allow requests only in one fixed direction along the numbering (increasing, decreasing, or larger-than-held). Request edges then always move one way, so circular wait — and with it deadlock — is impossible. Cost: rigid acquisition order, possible release-and-reask, lower utilisation.
:::

## Avoidance with claim edges (single-instance resources)

:::intuition{#claim-intuition title="The declared shopping list" depth="standard"}
Before entering a crowded market, you write down the maximum of every item you might buy. The market manager can then see at a glance whether your list, combined with everyone else's current bags, could lead to a standoff — and can refuse a request that would. That declared maximum is a **claim edge**.
:::

:::definition{#claim-def term="Claim edges and the single-instance avoidance test" depth="standard"}
Each process declares its **maximum claim** — every resource type it may ever request — before it runs. In the resource-allocation graph this adds **claim edges** $P_i \to R_j$ (dashed) for each claimed resource not currently held or requested. For **single-instance** resources:

- a **cycle** in the graph (assignment + request + claim edges) means the state is **unsafe** — some interleaving of the declared claims leads to deadlock;
- a request $P_i \to R_j$ may be granted **iff** converting it into an assignment edge $R_j \to P_i$ creates **no cycle**.

When the resource is granted, the claim edge becomes a request edge, then an assignment edge; when released, it returns to a claim edge.
:::

:::theorem{#claim-thm name="Single instance: safe ⇔ no cycle in the claim graph" depth="standard"}
For a system where every resource type has exactly one instance, the current state is **safe** (some order lets every process obtain its whole claim and finish) **if and only if** the graph containing all assignment, request and claim edges has **no cycle**.
:::

:::proof{#claim-proof of="claim-thm" depth="standard"}
(⇒) If a cycle exists, follow it: each process on the cycle may request the resource held by the next one on the cycle; since each resource has one instance, that request can never be granted while the cycle persists — the state is unsafe. (⇐) If the graph is acyclic, take a topological order of it. Process the processes in an order consistent with the graph: each process's remaining claimed resources are either free or held by a process later in the order, which will release them. So every process can finish — the state is safe. (The lesson's check brute-forces all 2-process/2-resource states — 322 of them — and all sampled 3-process/3-resource states, confirming the equivalence exactly.)
:::

:::viz{#claim-viz spec="os-prevention-and-avoidance-claim" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** claim-edge questions ask you to read the graph with dashed claim edges and decide safe/unsafe, or to test whether a request may be granted. *Common mistake:* forgetting that a claim edge on a resource the process already holds is drawn as an assignment edge, not a second edge — and forgetting that a request for a resource you hold is a self-loop, i.e. a deadlock with yourself.

::::example{#ex-claim-read level="easy" title="Safe or unsafe?" depth="quick"}
Single-instance R1, R2. R1→P1, R2→P2 (assignments). Claims: P1 claims {R1, R2}, P2 claims {R2}. Is the state safe?

:::step{why="Edges: R1→P1, R2→P2, claim P1→R2. Follow: P1→R2→P2, and P2 has no outgoing edge — no cycle."}
Acyclic → safe. Indeed P2 can finish (its claim is fully held), release R2, then P1 gets R2 and finishes.
:::

:::answer
Safe. Safe sequence P2, P1.
:::
::::

::::example{#ex-claim-cycle level="medium" title="One more claim edge" depth="standard"}
Same as above, but P2 also claims R1. Safe?

:::step{why="Now the edges are R1→P1, R2→P2, P1→R2 (claim), P2→R1 (claim): the cycle P1→R2→P2→R1→P1 closes."}
Cycle → unsafe: if both request their remaining claim, each waits for the other's single instance — deadlock.
:::

:::answer
Unsafe. The cycle in the claim graph is exactly the warning sign.
:::
::::

::::example{#ex-claim-grant level="medium" title="May the request be granted?" depth="standard"}
State: R1→P1, R2→P2, R3 free; claims P1:{R1,R2}, P2:{R2,R3}. P1 requests R2. Grant or refuse? Then P2 requests R3 — grant or refuse?

:::step{why="Grant test: convert P1→R2 into the assignment R2→P1 and look for a cycle. The remaining edges are R1→P1, R2→P1 and the claim P2→R2; following them gives P2→R2→P1, and P1 has no outgoing edge — no cycle closes."}
No cycle → P1's request for R2 is granted.
:::

:::step{why="P2 requests R3 (free): converting P2→R3 to R3→P2 creates no cycle (R3 was free) → grant."}
Both requests are granted; the state stays safe.
:::

:::answer
Both granted — in each case the converted graph has no cycle. (The lesson's script runs grant_ok on exactly this state.)
:::
::::

::::example{#ex-claim-multi level="gate" title="Why multiple instances need the Banker's algorithm" depth="standard"}
R has 2 instances: one held by P1, one by P2. Both claim one more of R (claim edges P1→R, P2→R). Is the state unsafe by the cycle test?

:::step{why="The cycle test needs single instances. Here the claim edges P1→R, P2→R with assignment edges R→P1, R→P2 form cycles, but free count is 0 and each process needs 1 more: the reduction gets stuck — actually deadlocked if both request."}
With 2 instances both held and both claiming one more, no instance is free: if both request, deadlock. But with 3 instances (one free), the same graph shape is safe. The cycle test cannot see the instance count — that is why multi-instance avoidance uses the Banker's algorithm (previous lesson) instead.
:::

:::answer
The cycle test is only valid for single-instance types; for multiple instances, run the safety algorithm on Allocation/Max/Available (lesson bankers-algorithm).
:::
::::

:::trick{#claim-trick title="Read a claim graph in three moves" depth="standard"}
1. Draw assignment edges (solid, R→P) and request edges (dashed, P→R) for the current state. 2. Add dashed claim edges P→R for everything else in the declared maximum. 3. Cycle ⇒ unsafe; a request is grantable iff converting it to an assignment edge keeps the graph acyclic. *Worked use:* the ex-claim-cycle state has the cycle P1→R2→P2→R1→P1, so it is unsafe even though nobody is currently requesting anything.
:::

:::note{#recap-claim title="Recap" depth="quick"}
Claim edges = declared maxima. Single instance: cycle in the claim graph ⇔ unsafe; grant iff no cycle forms. Cost of avoidance: the maxima must be known in advance, and requests can wait even when the resource is physically free.
:::

## Prevention vs avoidance vs detection vs the ostrich

:::intuition{#compare-intuition title="Four budgets for the same risk" depth="standard"}
A shop can prevent shoplifting by locking every item (prevention — nobody can steal, but shopping is slow), check every customer's bag at the door against what they declared they might buy (avoidance — only risky bags are checked), post a guard who patrols and catches thieves after the fact (detection — cheap until something is stolen), or install no cameras at all because the shop has never been robbed (ostrich). Same risk, four budgets.
:::

:::viz{#compare-viz spec="os-prevention-and-avoidance-compare" mode="animate" depth="standard"}
:::

:::definition{#compare-def term="The comparison, precisely" depth="standard"}

| Strategy | What it needs | Guarantee | Main cost |
|:--|:--|:--|:--|
| Prevention | nothing in advance; just enforced rules | deadlock impossible (one Coffman condition never holds) | rigid rules, low utilisation, starvation possible |
| Avoidance | each process's maximum claim a priori | the system never enters an unsafe state | requests wait even when resources are free; maxima often unknown |
| Detection + recovery | a periodic check | a deadlock, if it happens, is found and broken | CPU for checks; aborted/rolled-back work is lost |
| Ostrich (ignore) | nothing | none | on the rare event, only a restart |

Two exact statements GATE loves: **avoidance** is the scheme that grants a request iff the resulting state is safe (2008 option B); and avoidance is **less restrictive** than prevention (2008 option C), because prevention bans whole request patterns while avoidance refuses only the unsafe individual requests. Prevention needs no a-priori information; avoidance requires it (2008 option D).
:::

**Why it matters in GATE:** 2008 Q65's answer is the statement that misattributes the safe-state test to prevention (option A). *Common mistake:* swapping the definitions — prevention = rules, avoidance = per-request safety check.

::::example{#ex-compare-classify level="medium" title="Classify each scheme" depth="standard"}
For each of these, say whether it is prevention, avoidance, detection or ostrich, and why: (1) "a process may hold at most one resource at a time"; (2) "grant a request iff the resulting state is safe"; (3) "a guard checks the wait-for graph every minute and aborts a victim if stuck"; (4) "the kernel assumes deadlock never happens".

:::step{why="(1) is a rule that makes hold-and-wait impossible — prevention. (2) evaluates the resulting state — avoidance. (3) checks periodically and recovers — detection. (4) ignores — ostrich."}
Answers: 1 prevention, 2 avoidance, 3 detection, 4 ostrich.
:::

:::answer
1 prevention (breaks hold-and-wait); 2 avoidance (safe-state test); 3 detection + recovery; 4 the ostrich algorithm.
:::
::::

::::example{#ex-ostrich level="medium" title="When is the ostrich honest?" depth="standard"}
Deadlocks in a general-purpose OS are rare (they need a unlucky interleaving of a cycle). Running a detection algorithm on every resource request costs CPU every time. When is ignoring the right engineering call?

:::step{why="Compare the expected cost: detection costs a little on every request forever; a deadlock costs a lot but almost never happens. If P(deadlock) × cost(restart) < cost(detection runs), ignoring wins."}
When deadlocks are rare and a restart is cheap relative to continuous checking — which is why Unix and Windows ignore deadlock and reboot on the rare hang.
:::

:::answer
Ignoring is right when the expected loss from a rare deadlock is smaller than the certain cost of detection — the standard reliability trade-off, not negligence.
:::
::::

::::check{#check-strategies title="Quick self-test" depth="standard"}
1) Which strategy grants a request iff the resulting state is safe? 2) Name one rule that breaks circular wait. 3) Can a bare wait-die scheme starve? 4) What is the ostrich algorithm's only recovery?

:::answer
1) Avoidance. 2) Resource ordering (request only higher-numbered than held). 3) Yes — a young process can be killed repeatedly. 4) A restart.
:::
::::

## Prevention in real code: two POSIX programs

Prevention is a discipline in code, not a kernel data structure. Here are two small, complete POSIX programs; the lesson's check compiles both with `gcc -Wall -Werror -pthread` and asserts their exact output.

The first uses **resource ordering**: both threads always lock `m[0]` before `m[1]`, so one of them always gets both locks or neither — the cycle can never form.

```c
/* ordered_locks.c — prevention by resource ordering: always lock m[0] before m[1] */
#include <stdio.h>
#include <pthread.h>

pthread_mutex_t m[2] = {PTHREAD_MUTEX_INITIALIZER, PTHREAD_MUTEX_INITIALIZER};
static int entries[2];

void *worker(void *arg) {
    long id = (long)arg;
    for (int r = 0; r < 1000; r++) {
        pthread_mutex_lock(&m[0]);        /* global order: m[0] first, always */
        pthread_mutex_lock(&m[1]);
        entries[id]++;
        pthread_mutex_unlock(&m[1]);
        pthread_mutex_unlock(&m[0]);
    }
    return 0;
}

int main(void) {
    pthread_t t0, t1;
    pthread_create(&t0, 0, worker, (void *)0);
    pthread_create(&t1, 0, worker, (void *)1);
    pthread_join(t0, 0);
    pthread_join(t1, 0);
    printf("T0 critical-section entries: %d\n", entries[0]);
    printf("T1 critical-section entries: %d\n", entries[1]);
    printf("no deadlock: both threads finished\n");
    return 0;
}
```

```text
T0 critical-section entries: 1000
T1 critical-section entries: 1000
no deadlock: both threads finished
```

The second breaks **hold and wait** instead: lock A, then *trylock* B; if B is busy, release A and retry — the thread never waits while holding.

```c
/* trylock_backoff.c — prevention by breaking hold-and-wait: release and retry */
#include <stdio.h>
#include <pthread.h>

pthread_mutex_t A = PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_t B = PTHREAD_MUTEX_INITIALIZER;
static int done[2];

void *worker(void *arg) {
    long id = (long)arg;
    int inside = 0;
    while (!inside) {
        pthread_mutex_lock(&A);
        if (pthread_mutex_trylock(&B) == 0) {   /* got both: no waiting while holding */
            done[id]++;
            inside = 1;
            pthread_mutex_unlock(&B);
        }
        pthread_mutex_unlock(&A);               /* release A and retry: never hold-and-wait */
    }
    return 0;
}

int main(void) {
    pthread_t t0, t1;
    pthread_create(&t0, 0, worker, (void *)0);
    pthread_create(&t1, 0, worker, (void *)1);
    pthread_join(t0, 0);
    pthread_join(t1, 0);
    printf("T0 entered the critical section %d time(s)\n", done[0]);
    printf("T1 entered the critical section %d time(s)\n", done[1]);
    printf("no deadlock: release-and-retry finished both threads\n");
    return 0;
}
```

```text
T0 entered the critical section 1 time(s)
T1 entered the critical section 1 time(s)
no deadlock: release-and-retry finished both threads
```

:::viz{#code-viz spec="os-prevention-and-avoidance-code" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** code questions (2004, 2013, 2000) are solved by spotting the lock order; the two programs above are the two disciplines — one global order, or never wait while holding — that make the order question disappear. *Common mistake:* using `trylock` without releasing the first lock on failure — that is exactly hold-and-wait.

::::check{#check-code title="Quick self-test" depth="standard"}
In trylock_backoff.c, why must the thread unlock A when trylock(B) fails? What Coffman condition would "wait holding A" create?

:::answer
It must release A because waiting for B while holding A is hold-and-wait; together with the other process doing the mirror image it completes a circular wait.
:::
::::

## GATE questions on this lesson

Each question below says what it tests and which section/scene to revise. Walkthrough scenes precede the questions they illustrate.

**Valid prevention schemes and the condition each breaks** — tests the one-question test (revise "Prevention: break one condition by rule" and the trick `strategy-test`):

:::viz{#pyq2000-viz spec="os-prevention-and-avoidance-pyq-2000" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2000-a-2-23" tests="prevention-def,nohw-def,strategy-test" depth="standard"}
:::

**Prevention vs avoidance statements** — tests the exact definitions (revise "Prevention vs avoidance vs detection vs the ostrich" and block `compare-def`):

:::viz{#pyq2008-viz spec="os-prevention-and-avoidance-pyq-2008" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2008-cs-65" tests="compare-def,strategies-def,prevention-def" depth="standard"}
:::

**Lock ordering in code** — tests resource ordering on semaphores (revise "Breaking circular wait" and scene `os-prevention-and-avoidance-orderdemo`):

:::viz{#pyq2004-viz spec="os-prevention-and-avoidance-pyq-2004" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2004-cs-48" tests="ordering-def,ordering-thm,order-trick" depth="standard"}
:::

**A deadlock-free P-operation order** — tests the precedence-graph cycle test (revise the trick `order-trick`):

:::viz{#pyq2013-viz spec="os-prevention-and-avoidance-pyq-2013" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2013-cs-16" tests="ordering-def,order-trick,ordering-thm" depth="standard"}
:::

**Ordering policies I–IV** — tests that any total order works (revise "Breaking circular wait" and the trap `trap-order-cost`):

:::viz{#pyq2015-viz spec="os-prevention-and-avoidance-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-3-cs-52" tests="ordering-def,ordering-thm,strategy-test" depth="standard"}
:::

**Timestamp scheme, kill-the-older variant** — tests acyclicity of the wait-for graph and the starvation analysis (revise "Breaking no preemption" and scene `os-prevention-and-avoidance-waitdie`):

:::pyq{id="it-2004-it-63" tests="no-preempt-def,ts-thm,ts-proof" depth="standard"}
:::

**Wound-wait with the smallest-TS-first release rule** — tests both deadlock-freedom and the starvation argument (revise scene `os-prevention-and-avoidance-woundwait`):

:::viz{#pyq1997-viz spec="os-prevention-and-avoidance-woundwait" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1997-b-75-a" tests="no-preempt-def,ts-thm,woundwait-viz" depth="standard"}
:::

:::pyq{id="cse-1997-b-75-b" tests="no-preempt-def,ts-thm,woundwait-viz" depth="standard"}
:::

**Priority-based snatching** — tests that one process must outrank the other on every resource (revise "Preemption by priority" and the trick `snatch-trick`):

:::viz{#pyqit05-viz spec="os-prevention-and-avoidance-preempt" mode="animate" depth="standard"}
:::

:::pyq{id="it-2005-cs-62" tests="no-preempt-def,snatch-trick,preempt-viz" depth="standard"}
:::

**The OWNRESOURCE scheme** — tests preemption, live-lock and starvation (revise "The OWNRESOURCE scheme" and the trap `trap-livelock`):

:::viz{#pyq2021-viz2 spec="os-prevention-and-avoidance-pyq-2021" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2021-2-cs-43" tests="no-preempt-def,trap-livelock,pyq2021-viz" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-04-03-q01" depth="standard"}
:::

:::practice{id="nx-os-04-03-q02" depth="standard"}
:::

:::practice{id="nx-os-04-03-q03" depth="standard"}
:::

:::practice{id="nx-os-04-03-q04" depth="standard"}
:::

:::practice{id="nx-os-04-03-q05" depth="standard"}
:::

:::practice{id="nx-os-04-03-q06" depth="standard"}
:::

:::practice{id="nx-os-04-03-q07" depth="standard"}
:::

:::practice{id="nx-os-04-03-q08" depth="standard"}
:::

:::practice{id="nx-os-04-03-q09" depth="standard"}
:::

:::practice{id="nx-os-04-03-q10" depth="standard"}
:::

:::practice{id="nx-os-04-03-q11" depth="standard"}
:::

:::practice{id="nx-os-04-03-q12" depth="standard"}
:::

:::practice{id="nx-os-04-03-q13" depth="standard"}
:::

:::practice{id="nx-os-04-03-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- **Four strategies:** prevention (rules make one Coffman condition impossible), avoidance (grant only requests that keep the state safe; needs max claims a priori), detection + recovery (periodic check, then abort/rollback/preempt), ostrich (ignore; restart on the rare event — what Unix/Windows do).
- **Breaking hold-and-wait:** all-or-nothing acquisition, or release-all-before-request — never hold while waiting. Cost: low utilisation (only complete grants hold resources) and possible starvation.
- **Breaking no-preemption:** preemption with checkpoint/rollback, wait-die and wound-wait timestamps, priority snatching, OWNRESOURCE-style termination. All make the wait-for graph acyclic (deadlock-free) but can starve or live-lock; they need restorable resource state.
- **Breaking circular wait:** resource ordering — number all types, request only higher (or only lower, or only larger-than-held) than everything held; any total order works. Request edges then move one way, so no cycle. In code: one global lock order for every process.
- **Avoidance with claim edges (single instance):** declare the maximum claim; a cycle in the claim graph ⇔ unsafe; grant a request iff converting it to an assignment edge creates no cycle. Multiple instances: the Banker's algorithm (previous lesson).
- **GATE keys:** valid prevention ⇔ breaks ≥ 1 condition (2000: C; 2015: D); grant-iff-safe is avoidance, not prevention (2008: A); lock order (2004: D; 2013: B); timestamp schemes deadlock-free but starvation-prone (IT-2004: A; 1997 with the release rule: No, No); snatching needs one process higher on ALL resources (IT-2005: C); OWNRESOURCE: A, B, C (2021).
- **Common mistakes:** partial grants under all-or-nothing; "increasing numbers only" as the sole valid order; calling a timestamp scheme starvation-free; applying the cycle test to multi-instance types; treating live-lock as deadlock; trylock without releasing the first lock.
:::
