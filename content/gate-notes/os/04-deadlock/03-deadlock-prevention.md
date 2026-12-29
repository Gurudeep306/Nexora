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

Back to the bridge with one lane, where two cars met in the middle. The town council wants to do something. Four proposals are on the table:

- Put up a barrier that lets only one direction in at a time.
- Let a guard ask every driver for their plans, and hold back the risky ones.
- Do nothing at first, but send a tow truck when there is a jam.
- Do nothing at all. In fifty years there has been one jam.

None of them is silly. An operating system has the same four choices, and this lesson is about choosing well.

:::why{#why-prevention}
- **The problem:** deadlocks are possible, and we do not want them.
- **The obvious way:** check every request with the Banker's algorithm.
- **Where it hurts:** the check needs everyone's maximum in advance, and it costs time at every request. Real programs do not know their maximum.
- **The idea:** a deadlock needs four conditions *together*. Find a **simple rule** that makes just one of them impossible. Then nothing needs to be checked while the program runs.
:::

:::viz{#story-bridge-viz spec="os-story-bridge" mode="animate"}
:::

:::terms{#terms-prevention}
- **Prevention:** a rule under which one of the four conditions can never hold.
- **Avoidance:** look at each request and refuse those that lead into a dangerous state.
- **Detection and recovery:** let it happen, notice it, and repair it.
- **Lock order:** a fixed numbering of the locks. Everyone takes them in rising order.
- **Timestamp:** the starting time of a process. A smaller one means older.
- **Claim edge:** a dashed arrow for "I may ask for this later".
:::

:::world{#world-prevention}
- **The Linux kernel:** its programmers follow written lock orders, and a tool called *lockdep* warns when somebody breaks one.
- **Databases:** they let deadlocks happen, find them and roll back one transaction. For them this is the cheaper way.
- **Your laptop:** for most resources of ordinary programs, the OS does nothing. If two threads of an app block each other, you close the app.
- **Your own code:** one fixed lock order is the habit that helps most.
:::

GATE mostly asks: "Which scheme prevents deadlock, and *which condition does it break*?" Keep that question in mind on every page.

## Where this fits

- **You can already:** name the four conditions and read the graphs ([deadlock](lesson:deadlock)), and use the [Banker's algorithm](lesson:bankers-algorithm) for avoidance and detection.
- **What is still missing:** rules that work *without* a check at every request.
- **What you get here:** prevention, condition by condition; schemes with timestamps and priorities; avoidance for single instances with claim edges; and an honest comparison of all four ways.

## The four strategies at a glance

:::intuition{#four-intuition title="Four doors out of the locked room" depth="standard"}
Look at the four proposals from the council again, and give them their names:

- **The barrier** is **prevention**. A rule makes the jam impossible.
- **The guard** is **avoidance**. Nothing is forbidden in general, but every request is judged.
- **The tow truck** is **detection and recovery**. Cheap, until something happens.
- **Doing nothing** is the **ostrich algorithm**, named after the bird that is said to put its head in the sand.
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
Ask: *"does the rule alone make at least one of the four conditions impossible?"*

- Yes → **prevention**.
- It judges the current state with a safety test → **avoidance**.
- It acts after the fact → **detection**. It does nothing → **ostrich**.

*Worked use (GATE 2000 Q23):* "Release all before requesting a new one" makes hold-and-wait impossible, so it is prevention. "Never request after releasing any resource" makes nothing impossible: you can hold R1 and ask for R2 before you ever release. The answer is C.
:::

## Prevention: break one condition by rule

:::intuition{#prevention-intuition title="Four locks, remove one" depth="standard"}
A deadlock needs four conditions at once, so it is enough to remove **one**, and it does not matter which. Go through them one by one and ask two things: *can* a rule remove it, and *what does the rule cost*?

Every such rule limits what processes may do. Resources may lie unused, and somebody may have to wait very long.
:::

:::definition{#prevention-def term="Deadlock prevention" depth="standard"}
A **prevention scheme** is a rule enforced by the system on resource acquisition such that at least one of the four Coffman conditions — mutual exclusion, hold and wait, no preemption, circular wait — can never arise. Prevention needs **no advance knowledge** of what processes will request; it is purely a rule on how requests are made.
:::

We now go through the four conditions one at a time. For each: the rule, why it breaks the condition, and what it costs.

### Breaking mutual exclusion

**Can we make the thing shareable?** Sometimes.

- **A file that is only read:** many can use it at once.
- **A printer:** it can be **spooled**. Processes write to a disk file, and only one program, the printer daemon, ever holds the printer.
- **A lock:** no. Keeping others out is its whole purpose.

So this condition usually cannot be removed. GATE's questions mostly take it as given and attack one of the other three.

**Why it matters in GATE:** if an option claims "deadlock is prevented by allowing several processes to share the resource", it is wrong for locks and printers. *Common mistake:* proposing sharing as a general prevention scheme.

### Breaking hold and wait

:::intuition{#nohw-intuition title="The shop with a single counter" depth="standard"}
**Can we forbid waiting with full hands?** Think of a cook who needs a pan and a stove.

- Without a rule, the cook takes the pan and then waits for a stove, and nobody else can use the pan.
- With the rule "both or nothing", the cook stands with empty hands until pan *and* stove are free.

Whoever waits holds nothing, so nobody can be waiting for them. The price: the pan may lie there unused, although somebody could have used it.
:::

:::definition{#nohw-def term="All-or-nothing acquisition (and its variant)" depth="standard"}
There are two forms of the rule:

- **All at once:** a process asks for **all** the resources it will need before it starts. If one of them is missing, it gets **none**.
- **Release first:** before it asks for anything new, it gives back everything it holds.

In both cases the process holds nothing at the moment it waits.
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
**Can we take things away?** With a tow truck on the bridge, no jam lasts. Here too the kind of resource decides:

- **CPU and memory:** yes. Their state can be saved and put back later.
- **A half-printed page or a lock in the middle of an update:** no. Taking it away would leave a mess, unless the work can be undone, as databases can do.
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

**Try it: age decides.** T1 is the oldest. Choose a rule, then tap a process and the box it wants.

:::machine{#fig-ages spec="os-04-ages" depth="quick"}
:::

- **Wait-die:** T3 asks last and would close the circle. It is the youngest, so it starts again and gives back R3, which T2 was waiting for.
- **Wound-wait:** T1 does not wait at all. It takes R2 away from T2, which is younger.
- **No rule:** the same requests as under wait-die end in a deadlock.
- **Look at the arrows on the side:** under a rule they all point the same way, from old to young or from young to old. That is the whole proof.

:::theorem{#ts-thm name="Timestamp schemes are deadlock-free" depth="standard"}
Under both wait-die and wound-wait, every arrow "waits for" goes in the **same direction of age**: always old to young, or always young to old. So the arrows can never close a circle, and there is no deadlock.

What about starvation? It depends on the restart. If a killed process keeps its **old timestamp**, it grows older than all newcomers, and one day nobody can kill it. If it gets a **new** timestamp each time, it can be killed again and again.
:::

:::proof{#ts-proof of="ts-thm" depth="standard"}
Wait-die: only an older requester waits for a younger holder, so every wait edge goes from a smaller to a larger timestamp. Wound-wait: only a younger requester waits for an older holder, so every wait edge goes from a larger to a smaller timestamp. In both cases the timestamps along a path of waits only rise, or only fall. So no path can return to its start. A cycle in the wait-for graph is necessary for deadlock, so deadlock is impossible. For starvation: in both schemes the process that is killed is the younger of the two. If it restarts with a new timestamp, it is young again, and nothing limits the number of kills. If it keeps its timestamp, only finitely many processes are older; once they have finished it is the oldest and is never killed again. ∎
:::

**Why it matters in GATE:** look closely at *who* is killed, and *with which timestamp* it comes back.

- **1997 Q75** is wound-wait with the same timestamp, and the oldest waiter is served first: no deadlock, no starvation.
- **IT-2004** turns the rule round and kills the **older** requester. Growing older does not help it, so it can starve: deadlock-free but not starvation-free (option A).

*Common mistake:* saying "timestamps, so no starvation" without checking these two things.

::::example{#ex-waitdie level="medium" title="Who dies under wait-die?" depth="standard"}
P_a has TS=4 and holds R. P_b has TS=9 and holds S. First P_b requests R. Later P_a requests S, which the restarted P_b has got again. What happens each time?

:::step{why="Wait-die: younger requester dies. TS 9 > 4, so P_b is younger: P_b dies and restarts; no wait edge."}
P_b is killed (restarted with TS=9).
:::

:::step{why="Now P_a (TS=4) requests S held by P_b (TS=9): the requester is older, so it WAITS — wait edge P_a → P_b, from smaller to larger TS."}
P_a waits. The only wait edge climbs the timestamp order, so the graph stays acyclic.
:::

:::answer
P_b dies; P_a waits. Wait edges only go from older to younger, so no cycle — deadlock-free. P_b may be killed several times, but it keeps TS=9. New processes get larger numbers, so one day P_b is the oldest and is not killed any more. (With a new timestamp each time, it could starve.)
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
P_x wounds P_y and takes R; P_y then waits for P_x. No deadlock is possible. P_y keeps TS=9, so only the few processes older than it can ever wound it. (With a new timestamp at each restart, it could be wounded for ever.)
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
Both answers are No (1997 Q75 (a) and (b)). If the resource could go to any waiter instead of the oldest, (b) could be Yes.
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

GATE 2021 Set-2 Q43 puts preemption behind one global lock L. To own a resource, a process

1. acquires L;
2. if the resource is busy, **terminates the current owner** and takes what it held;
3. acquires the resource, and restarts the former owner.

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
**Can we make the circle itself impossible?** Yes, and this is the rule used most in practice. Give every resource a number. You may only ask for a number **higher** than any you hold.

Try to build a circle now. I hold 1 and want 2. You hold 2 and want 3. To close the circle, somebody must hold 3 and want 1. But that means going down, and it is forbidden. A circle would have to climb for ever.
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

**Try it: two locks in code.** P takes a lock, V gives it back. The key under a thread moves it by one line.

:::machine{#fig-order spec="os-04-order" depth="quick"}
:::

- **Crosswise:** T1 takes A first, T2 takes B first. Two moves later both are asleep for ever, and "Progress" is broken.
- **Both take A first:** the circle can't close any more. The figure has tried every order, and all three demands hold.
- **All in one go:** a third lock lets only one thread at a time pick up its locks. This breaks *hold and wait*, and now the crosswise order does no harm.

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
Sometimes a rule for everyone is too strict. If processes can say in advance what they *might* need, we can look ahead, as the banker does.

With **one instance** of each resource we do not even need tables. A drawing is enough: add a dashed arrow for everything a process may still ask for, a **claim edge**. Then look for a cycle, *before* saying yes.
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

**Try it: look ahead.** The dotted lines are the claims. Tap a process, then the box it asks for.

:::machine{#fig-claims spec="os-04-claims" depth="quick"}
:::

- **Look ahead:** P2 asks for R2. It is free, but P2 has to wait, because P1 and P2 could then block each other. When P1 has ended, P2 gets it.
- **Give what is free:** the same start without the look ahead. P2 gets R2 at once, and three steps later P1 and P2 are stuck.

**Why it matters in GATE:** you get a graph with dashed claim edges and must say safe or unsafe, or whether a request may be granted.

*Common mistakes:*

- drawing a second edge for a resource the process already holds. It has one edge, the assignment edge;
- forgetting that a process that asks for a resource it already holds waits for itself.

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
1. Draw what is so now: assignment edges R→P and request edges P→R, both solid.
2. Add a dashed claim edge P→R for everything else in the stated maximum.
3. A cycle means unsafe. A request may be granted only if the graph stays without a cycle after the edge is turned into an assignment edge.

*Worked use:* the state in ex-claim-cycle has the cycle P1→R2→P2→R1→P1. So it is unsafe, although nobody is asking for anything right now.
:::

:::note{#recap-claim title="Recap" depth="quick"}
Claim edges = declared maxima. Single instance: cycle in the claim graph ⇔ unsafe; grant iff no cycle forms. Cost of avoidance: the maxima must be known in advance, and requests can wait even when the resource is physically free.
:::

## Prevention vs avoidance vs detection vs the ostrich

:::intuition{#compare-intuition title="Four budgets for the same risk" depth="standard"}
Which of the four is best? Ask three questions about your system:

- How often would a deadlock really happen?
- How bad would it be?
- What does it cost to rule it out?

For a flight computer, a strict rule is worth its price. For a text editor that freezes once a year, a restart is cheaper than a check at every lock.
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

In your own programs, prevention is not a function you call. It is a habit you keep. Here are two small, complete POSIX programs that show it. The check script compiles both with `gcc -Wall -Werror -pthread` and compares their exact output.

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
- **GATE keys:** valid prevention ⇔ breaks ≥ 1 condition (2000: C; 2015: D); grant-iff-safe is avoidance, not prevention (2008: A); lock order (2004: D; 2013: B); timestamp schemes are deadlock-free; starvation depends on who is killed and with which timestamp it returns (IT-2004 kills the older: A; 1997 wound-wait: No, No); snatching needs one process higher on ALL resources (IT-2005: C); OWNRESOURCE: A, B, C (2021).
- **Common mistakes:** partial grants under all-or-nothing; "increasing numbers only" as the sole valid order; deciding about starvation without checking who is killed and which timestamp it keeps; applying the cycle test to multi-instance types; treating live-lock as deadlock; trylock without releasing the first lock.
:::
