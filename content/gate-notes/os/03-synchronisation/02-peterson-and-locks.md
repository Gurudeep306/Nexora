---
id: peterson-and-locks
subject: os
chapter: synchronisation
title: "Peterson's algorithm, hardware instructions and locks"
order: 2
prerequisites: []
pyq_topics: [os/sync]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every claim about lock algorithms is machine-checked by exhaustive enumeration of all interleavings in content/gate-notes/_checks/os/oslib_c3_02.py."
  - "Re-checked in content/gate-notes/_checks/os/ch3_l02_peterson-and-locks.py; the C programs are compiled with gcc there and their output asserted."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 6 (6.2 the critical-section problem and its three requirements; 6.3 Peterson's solution with the proofs; 6.4 hardware support)."
  - "Silberschatz 10e ch. 6 continued: test-and-set, compare-and-swap, swap (6.4), mutex locks (6.5), spinlocks and busy waiting."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 2.3 (2.3.1 race conditions, 2.3.2 critical regions and the four conditions, 2.3.3–2.3.5 strict alternation, Peterson, the TSL instruction; 2.3.6 spinlocks vs sleeping)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 5 (5.1–5.3 mutual exclusion and the software approach: Dekker's and Peterson's algorithms; 5.4 hardware support)."
  - "Stallings 9e ch. 5 continued: special machine instructions, test-and-set and compare-and-swap (5.4); locks, spinlocks and priority inversion (5.6)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapters 26–28 (locks: the idea, Peterson's, the atomic test-and-set, compare-and-swap and fetch-and-add, spin locks and the cost of spinning)."
  - "PYQs: src/gate/questions.json (os/sync, 20 questions, 1991–2021, ids in the GATE radar below) with the verified solutions in src/gate/solutions; every key re-derived in ch3_l02_peterson-and-locks.py."
updated: "2026-12-03"
---

You go into a café with one washroom. How do you make sure that nobody walks in on you? You turn the lock. You do not think about it, because the lock does two things in one movement: it shows "occupied", and it does so only if the door was free.

A program has no such door. It has variables, which it can read or write, one after the other, with a gap in between. The last lesson showed what can happen in that gap. Now we build a lock that works anyway.

:::why{#why-locks}
- **The problem:** only one process may be in the critical section, and all we have are ordinary reads and writes.
- **The obvious way:** a variable `busy`. If it is false, set it to true and go in.
- **Where it hurts:** both read "false" before either writes "true". Both go in. The lock needs a lock.
- **The idea:** there are two ways out. Either combine flags so cleverly that the gap does no harm (**Peterson**), or let the hardware read and write in **one** step (**test-and-set**).
:::

:::viz{#story-washroom-viz spec="os-story-washroom" mode="animate"}
:::

:::terms{#terms-locks}
- **Lock:** something only one process can hold. Take it before the critical section, give it back after.
- **Flag:** a variable that says "I want to go in".
- **Turn:** a variable that says who goes first if both want in.
- **Spinning (busy waiting):** asking again and again whether the lock is free, and using the CPU for it.
- **Mutex:** a lock on which you sleep while you wait.
- **Deadlock:** everybody waits for somebody else, and nobody ever goes on.
:::

:::world{#world-locks}
- **Your programs:** `pthread_mutex_t` in C, `synchronized` in Java and `threading.Lock` in Python are all built on hardware instructions like these.
- **Inside Linux:** spinlocks protect things that are held only for a tiny moment.
- **The number slip at a counter:** the ticket lock below is the same idea.
- **Peterson today:** it teaches the reasoning, but modern CPUs may reorder reads and writes, so real programs do not use it as it stands.
:::

**The path.** Each lock repairs the fault of the one before:

1. **With ordinary variables:** taking turns, then flags, then both together. That is Peterson's algorithm, and we prove it.
2. **With one hardware instruction:** test-and-set, compare-and-swap, swap, fetch-and-add.
3. **How to wait:** spin at the door, or sleep until called (mutex).
4. **What can still go wrong:** unfairness and priority inversion.

The check script `oslib_c3_02.py` runs through *all* interleavings of each algorithm, and the animations come from those runs.

## Where this fits

- **You can already:** find a race, and name the three requirements for a good door, from the last lesson. We repeat them in a moment.
- **What is still missing:** a door that meets all three.
- **What comes next:** semaphores put all this machinery behind two simple operations, `wait` and `signal`. The classic problems then use them.

## The three requirements, restated

:::intuition{#cs-intuition title="The stamp, the library, the one-pen rule" depth="standard"}
One pen lies next to the register in a library. What would a good rule be?

- Two students must not write at once (**mutual exclusion**).
- If the pen is free and somebody wants it, they get it, without waiting for someone who does not want it (**progress**).
- Nobody is overtaken by newcomers for ever (**bounded waiting**).

Test every lock in this lesson against these three.
:::

:::definition{#cs-requirements term="Requirements for a critical-section solution" depth="standard"}
For a set of processes that each repeatedly execute *entry section → critical section (CS) → exit
section → remainder section*:

1. **Mutual exclusion (ME):** at most one process is in its CS at any time.
2. **Progress:** if no process is in its CS and some processes wish to enter, only those *not* in
   their remainder sections may participate in deciding who enters next, and that decision cannot
   be postponed indefinitely.
3. **Bounded waiting:** after a process has requested entry, there is a bound on how many times other
   processes may enter before it.

We assume: processes run at non-zero speed, only the entry/exit/CS sections touch shared data, and each
*statement* in our pseudocode executes atomically (one instruction cannot be split) — except when a
question deliberately says otherwise, which is where the hardware instructions come in.
:::

:::note{#req-gate title="Why this matters in GATE" depth="quick"}
Almost every "analyse this lock code" question is exactly "which of the three requirements does this
construct satisfy?". Name the requirement each option refers to and half these questions answer
themselves. **Common mistake:** treating "no deadlock" as one of the three requirements — deadlock is
the *failure of progress*, and "starvation" is the failure of bounded waiting.
:::

::::example{#ex-req-1 level="easy" title="Name the broken requirement" depth="quick"}
Two processes are both inside the critical section at the same moment. Which of the three requirements
is violated?

:::step{why="Mutual exclusion is the requirement that at most one process is in the CS at any time."}
Two inside at once means that bound of one is broken.
:::

:::step{why="Progress and bounded waiting are about entry decisions, not about occupancy."}
Check the definitions: progress concerns a free CS with waiting competitors; bounded waiting concerns how many entries others get after a request. Neither is about simultaneous occupancy.
:::

:::answer
Mutual exclusion. (Progress and bounded waiting are about *who gets in next*, not about how many are
inside right now.)
:::
::::

::::example{#ex-req-2 level="medium" title="Free CS, blocked entry" depth="standard"}
The CS is completely free. P0 wants to enter, but its entry guard reads a shared variable that only
P1's *exit* statement changes, and P1 is sitting in its remainder section. Which requirement fails?

:::step{why="Progress says: when the CS is free and someone wants in, the decision may only involve processes that are not in their remainder sections."}
Here the decision needs P1, which is in its remainder — so P0 can be blocked forever although the CS is
free.
:::

:::step{why="Bounded waiting is not the issue here — nobody has entered before P0 at all."}
P0 has not been overtaken even once; the failure is that the *decision* needs P1, who is in its remainder, so entry can be postponed indefinitely — that is progress, not bounded waiting.
:::

:::answer
Progress. This is exactly the strict-alternation failure animated below.
:::
::::

::::example{#ex-req-3 level="medium" title="Overtaken again and again" depth="standard"}
P0 has requested entry to the CS. P1 enters the CS five times in a row before P0, and there is no
rule stopping P1 from doing it a sixth time. Which requirement fails?

:::step{why="Bounded waiting demands a *bound* on how many times others may enter after a request."}
Five is still a finite number, but with no bound at all the failure is unbounded waiting.
:::

:::step{why="Mutual exclusion still holds: P1 enters alone each time."}
Each of P1's five entries is exclusive; the only violated requirement is the bound on P0's wait.
:::

:::answer
Bounded waiting (the unbounded case is called starvation). Mutual exclusion may still hold perfectly.
:::
::::

::::example{#ex-req-4 level="medium" title="Is a bound of two a violation?" depth="standard"}
P0 requests entry to the CS and is granted it only after P1 has entered twice. Is bounded waiting
necessarily violated?

:::step{why="Bounded waiting requires that a BOUND exists on how many times others may enter after a request — the bound may be any finite number."}
Two entries before P0 is fine if the scheme guarantees at most two.
:::

:::step{why="The requirement is violated only when the number of overtakings can grow without limit (starvation)."}
A fixed bound of 2, or even 100, still satisfies bounded waiting.
:::

:::answer
No — bounded waiting only demands some finite bound; starvation (no bound at all) is the violation.
:::
::::

## Software solution 1: strict alternation

:::intuition{#alt-intuition title="Taking numbered tickets at a single window" depth="standard"}
The first try: take turns. A shared variable `turn` says whose turn it is. Clerk 0 serves, then clerk 1, then clerk 0 again. It works, until clerk 1 goes to lunch while it is their turn. Then clerk 0 stands before a free window and may not use it.
:::

:::definition{#lock1-alt term="Lock 1: strict alternation" depth="standard"}
```
Process Pi:                      Process Pj:
while (turn != i) { }   // spin    while (turn != j) { }
  critical section                  critical section
turn = j;                           turn = i;
```
The variable `turn` is shared, initially 0. Each process spins at the entry until `turn` is its own
index, runs its CS, then hands `turn` to the other.
:::

:::theorem{#alt-me name="Lock 1 guarantees mutual exclusion" depth="standard"}
At most one process can be in the CS, because a process enters only when `turn` equals its own index,
and `turn` has a single value.
:::

:::proof{#alt-me-proof of="alt-me" depth="standard"}
If both were in the CS, both guards `turn != i` and `turn != j` were false at their checks, so
`turn == i` and `turn == j` at the same time — impossible since `turn` is one variable.
:::

But lock 1 fails progress badly: if P0 is in its remainder section (not competing), `turn` stays 0 and
P1 spins forever at its entry, even though the CS is completely free. The animation below shows exactly
that. This is GATE 2016-2's construct: the answer is that it **violates progress**.

:::viz{#alt-viz spec="os-peterson-and-locks-alt" mode="animate" depth="standard"}
:::

:::trap{#trap-alt title="Strict alternation is not a lock" depth="standard"}
A correct lock must let a process enter whenever the CS is free and it wants in. Strict alternation
ties entry to the *other* process's exit statement, so a non-competing partner blocks entry forever.
GATE 2016-2 (key C): the solution **violates progress**.
:::

::::example{#ex-alt level="easy" title="Who can enter?" depth="quick"}
`turn = 0`. P0 is in its remainder section for a long time; P1 wants the CS. Can P1 enter?

:::step{why="P1's guard is `while (turn != 1)`; turn is 0, so the guard is true and P1 spins."}
P1 cannot enter. Only P0's exit statement (`turn = 1`) would change that, and P0 is not running it.
:::

:::step{why="The guard `turn != 1` depends on P0's exit statement, which belongs to P0's non-competing part."}
Even though the CS is free, the decision cannot be made without P0 — the exact wording of the progress requirement forbids this.
:::

:::answer
No. Mutual exclusion holds, but progress fails: a non-competing process blocks entry. This is why lock 1
is a correctness exercise, not a lock.
:::
::::

::::example{#ex-alt-2 level="easy" title="The mirror case" depth="quick"}
`turn = 1`. P1 is in its remainder section for a long time; P0 wants the CS. Can P0 enter?

:::step{why="P0's guard is `while (turn != 0)`; turn is 1, so the guard is true and P0 spins."}
Only P1's exit statement (`turn = 0`) would change that, and P1 is not running it.
:::

:::step{why="Same mechanism as the previous example, with the roles swapped."}
`turn = 1` means only P1's exit (`turn = 0`) can unblock P0, and P1 is not running it.
:::

:::answer
No — symmetric to the example above: whichever process is not competing freezes `turn`, and the other
one spins forever. Progress fails in both directions.
:::
::::

::::example{#ex-alt-3 level="medium" title="A full alternation round" depth="quick"}
`turn = 0`. P0 enters the CS, exits (setting `turn = 1`), then P1 enters, exits (setting `turn = 0`).
Who may enter next, and how many times may the other process enter before that?

:::step{why="Entry is allowed only when `turn` equals your own index, and `turn` flips on every exit."}
After P1's exit, `turn = 0`, so only P0 may enter next.
:::

:::step{why="After P1 exits it sets `turn = 0`, restoring P0's eligibility."}
The entry order is forced P0, P1, P0, P1, … — which is why lock 1 fails progress but still satisfies bounded waiting.
:::

:::answer
Only P0, and P1 may enter at most once before P0 again — bounded waiting actually holds here; it is
progress that fails (see the next example).
:::
::::

::::example{#ex-alt-4 level="gate" title="Which requirements does lock 1 satisfy?" depth="standard"}
For strict alternation (`while (turn != i); CS; turn = j;`), decide each of the three requirements:
mutual exclusion, progress, bounded waiting.

:::step{why="ME: `turn` has a single value, so at most one guard can be false at a time."}
Mutual exclusion holds (verified exhaustively in `oslib_c3_02.py`).
:::

:::step{why="Progress: a non-competing partner freezes `turn`, blocking the competitor forever."}
Progress fails. Bounded waiting: after you want in, the other can enter at most once more (alternation),
so a bound of one exists — bounded waiting holds.
:::

:::answer
ME yes, bounded waiting yes, progress **no** — the complete opposite of what a lock needs. GATE 2016-2
asks exactly this (key: violates progress).
:::
::::

## Software solution 2: flags only

:::intuition{#lock2-intuition title="Both clerks shout 'mine!' at the same time" depth="standard"}
The second try: say what you want. Each clerk raises a flag, "I want in", and waits until the other's flag is down. Now nobody has to wait for a clerk who is at lunch.

But suppose both raise their flags at the same moment. Each sees the other's flag and waits politely. Both wait for ever, like two people at a door who keep saying "after you".
:::

:::definition{#lock2-flags term="Lock 2: the flag array" depth="standard"}
```
bool flag[2] = {false, false};
Process Pi:
  flag[i] = true;
  while (flag[j]) { }    // spin
    critical section
  flag[i] = false;
```
:::

:::theorem{#lock2-me name="Lock 2 guarantees mutual exclusion, but can deadlock" depth="standard"}
Lock 2 satisfies mutual exclusion (verified exhaustively: no reachable interleaving has both processes
in the CS), but if both set their flags before either checks, both spin forever — it fails progress
by deadlock.
:::

:::proof{#lock2-me-proof of="lock2-me" depth="standard"}
For both to enter, each must have passed `while (flag[j])` while the other's flag was already true —
impossible, since the check sees the flag that was set *before* it. So ME holds. But the interleaving
`flag0=true; flag1=true; P0 checks; P1 checks` leaves both spinning: each waits for the other's flag,
which only drops when that process exits the CS — which never happens. Deadlock.
:::

:::viz{#lock2-viz spec="os-peterson-and-locks-race" mode="animate" depth="standard"}
:::

This is exactly the construct of GATE 2007 (key D: "does not prevent deadlocks, but ensures mutual
exclusion") and GATE 2015-3 (key B: "guarantees mutual exclusion but fails to prevent deadlock").

:::note{#lock2-gate title="Why this matters in GATE" depth="quick"}
GATE 2007 and 2015 both use the flag-only construct and ask which properties hold. The answer is always
**ME yes, progress no (deadlock possible)**. **Common mistake:** answering "no mutual exclusion" —
the flags do prevent double entry; what they cannot prevent is both waiting forever.
:::

::::example{#ex-lock2 level="medium" title="The deadlock interleaving" depth="quick"}
flag0 = flag1 = false. Give an interleaving where neither process ever enters the CS.

:::step{why="Both flags go up before either guard is checked."}
P0: flag0 = true. P1: flag1 = true. P0: while (flag1) — true, spin. P1: while (flag0) — true, spin.
:::

:::step{why="ME holds because a process enters only after seeing the other's flag down."}
The flag is set before the check, so the both-flags-up state makes both spin rather than both enter (enumerated in `oslib_c3_02.py`).
:::

:::answer
`flag0=true, flag1=true`, then both guards spin forever: deadlock. ME is not violated — no one is
inside — but progress is.
:::
::::

::::example{#ex-lock2-2 level="easy" title="Only one clerk wants in" depth="quick"}
P0 is in its remainder section the whole time. P1 executes lock 2's entry: `flag1 = true; while
(flag0) { }`. What happens?

:::step{why="P0's flag is false (P0 is not competing and never sets it), so P1's guard is false on the first check."}
P1 passes immediately and enters the CS.
:::

:::step{why="Deadlock needs both flags up before both checks."}
With a single competitor there is no rival flag, so the guard passes on the first evaluation — lock 2's progress failure is specific to the both-compete race.
:::

:::answer
P1 enters at once. Lock 2's progress fails only in the *both-compete* case (the deadlock); with a single
competitor it works fine.
:::
::::

::::example{#ex-lock2-3 level="medium" title="A clean run of lock 2" depth="standard"}
flag0 = flag1 = false. Give an interleaving in which P0 enters the CS, leaves, and then P1 enters —
no deadlock.

:::step{why="Let P0 run its whole entry before P1 sets its flag."}
P0: flag0 = true; P0 guard: flag1 is false → pass; P0 in CS; P0: flag0 = false. Then P1: flag1 = true;
guard: flag0 false → pass; P1 in CS.
:::

:::step{why="Once P0 has entered and cleared its flag, P1's check sees flag0 = false."}
The deadlock window is only the gap between setting your own flag and checking the other's.
:::

:::answer
`flag0=true; (flag1 false) P0 enters; flag0=false; flag1=true; (flag0 false) P1 enters.` The flags
only deadlock when *both* are up before either check — the race window is one statement wide.
:::
::::

::::example{#ex-lock2-4 level="gate" title="Why ME still holds when both flags are up" depth="standard"}
Both processes set their flags before either checks. Explain why mutual exclusion still holds — i.e.
why the both-flags-up state deadlocks instead of letting both in.

:::step{why="To enter, a process must observe the other's flag FALSE at its check."}
Each flag is set *before* its owner's check, so once both flags are up, every later check sees the other
flag true: both spin.
:::

:::step{why="The only way both could pass is if a check ran before the other flag was set — but then that process enters alone while the other has not passed yet, and the other's later check sees the first flag."}
Enumerated over all interleavings: no reachable state has two processes inside (`oslib_c3_02.py`).
:::

:::answer
ME holds because passing the guard requires seeing the rival's flag down, and the rival's flag is up
before its own check; the both-up state produces mutual *waiting*, not mutual entry. This is GATE 2007
(key D) and GATE 2015 (key B).
:::
::::

## Software solution 3: Peterson's algorithm

:::intuition{#peterson-intuition title="Raising a flag AND handing over the turn" depth="standard"}
Look at the two failures side by side:

- Taking turns fails when only **one** wants in.
- Flags fail when **both** want in.

Each is good exactly where the other is bad. So Peterson uses both, in this order: raise your flag, *then* give the turn to the other: "after you". Wait only while the other wants in **and** it is the other's turn. If both say "after you", the one who said it last waits.
:::

:::definition{#peterson-code term="Peterson's solution (two processes)" depth="standard"}
```
bool flag[2] = {false, false};
int turn;                       // whose turn it is to insist

Process Pi (j = 1 - i):
  flag[i] = true;
  turn = j;                     // "after you"
  while (flag[j] && turn == j) { }   // wait only if the other wants in AND it is its turn
    critical section
  flag[i] = false;
```
The order of the first two lines is essential: `flag[i] = true` **before** `turn = j`.
:::

:::viz{#peterson-entry-viz spec="os-peterson-and-locks-entry" mode="animate" depth="standard"}
:::

Watch the animation: P1 writes `turn = 0` last, so P0's guard (`flag1 && turn == 1`) is false and P0
enters; P1's guard (`flag0 && turn == 0`) is true and P1 spins until P0 clears its flag. One inside,
never two.

### Proof of mutual exclusion

:::theorem{#peterson-me-proof name="Peterson's algorithm guarantees mutual exclusion" depth="standard"}
At most one process is in the CS at any moment.
:::

:::proof{#peterson-me-proof-p of="peterson-me-proof" depth="standard"}
Suppose both P0 and P1 are in the CS. Both passed their guards, so at P0's guard, `flag1 && turn==1`
was false; at P1's guard, `flag0 && turn==0` was false. Because each process sets its flag before its
guard, both flags were true when the guards ran. So P0's guard must have seen `turn != 1` (i.e.
`turn == 0`) and P1's guard must have seen `turn != 0` (i.e. `turn == 1`) — but `turn` cannot be both.
More carefully: let the *last* write to `turn` be by P1, so `turn == 0` from then on. P0's guard ran
after both flags were set, hence after P1's `turn = 0`, so P0 saw `turn == 0` and passed. P1's guard
ran after its own `turn = 0`, so P1 saw `turn == 0` and its guard `flag0 && turn==0` was **true** — P1
spins, contradiction. The case where P0 writes last is symmetric. The animation below walks the same
argument; `oslib_c3_02.py` verifies it exhaustively over all reachable states.
:::

:::viz{#peterson-proof-viz spec="os-peterson-and-locks-proof" mode="animate" depth="standard"}
:::

### Progress and bounded waiting

:::theorem{#peterson-progress name="Peterson's algorithm satisfies progress and bounded waiting" depth="standard"}
If no process is in the CS and at least one wants in, that process enters (progress); and after a
process requests entry, the other process can enter at most once before it does (bounded waiting).
:::

:::proof{#peterson-progress-p of="peterson-progress" depth="standard"}
If both want in, `turn` is one of them, say P0's (`turn == 0`). Then P1's guard is true and P1 waits,
while P0's guard is false and P0 enters — progress. If only P1 wants in, `flag0` is false and P1's
guard is false immediately. For bounded waiting: suppose P0 wants in and P1 is in the CS. P0 set
`turn = 1`, so when P1 exits, P1 does not re-enter before P0 (P1 would need `flag0 && turn == 0`, but
`turn == 1`, so P1 cannot re-enter before P0: after P1's exit, P0's guard clears at once because
`flag1` drops). Hence at most one CS of waiting. Exhaustively verified:
no reachable state has a competitor stuck.
:::

:::viz{#peterson-bound-viz spec="os-peterson-and-locks-bound" mode="animate" depth="standard"}
:::

:::trick{#peterson-trick title="How to check a Peterson variant in 10 seconds" depth="standard"}
Ask two questions:

1. **Order:** is `flag[i] = true` written before `turn = j`? If not, both guards can become false, and **mutual exclusion breaks**. (See the animation "turn written before flag" above.)
2. **Guard:** does the loop test `flag[j] && turn == j`, the *other's* flag and the *other's* turn? A guard with `flag[i]` or `turn == i` ignores the rival, or waits for yourself.

*Worked use:* GATE 2001's predicate question. Only option B, `flag[j] = true and turn = j`, passes both tests.
:::

:::viz{#noturn-viz spec="os-peterson-and-locks-noturn" mode="animate" depth="standard"}
:::

**Try it: break these locks.** Five locks, and three promises: mutual exclusion, progress, bounded waiting. For each lock, every order of the two processes has been tried. Tap a broken promise to see the shortest order that breaks it.

:::machine{#fig-locks spec="os-03-locks" depth="quick"}
:::

- **Taking turns** breaks progress: P1 wants in a second time, but the turn belongs to P0, who is busy elsewhere.
- **Flags only** breaks progress after four moves. Both raise the flag, and both wait for the other.
- **Peterson** keeps all three.
- **Two lines swapped** is Peterson with `turn` written before the flag. Both get in after six moves.
- **Test and set** (it comes further down) breaks only bounded waiting: the same process may win again and again.
- **Write your own:** put in the lock of a GATE question, and check your answer.

::::example{#ex-noturn level="gate" title="Why the order of two lines matters" depth="standard"}
Swap the first two lines of Peterson's entry section (`turn = j; flag[i] = true; ...`). Show that
mutual exclusion fails.

:::step{why="With turn written first, the last write to turn can be overwritten before the other raises its flag."}
Interleaving: P1: turn=0; P0: turn=1; P0: flag0=true; P0 guard: flag1 false → pass; P1: flag1=true;
P1 guard: flag0 true but turn==0 is false (turn==1) → pass.
:::

:::step{why="With turn written first, the rival's flag is not yet visible when the first guard runs."}
P0 checks its guard before P1 raises flag1, and P1 checks after turn was overwritten to 1 — both guards end up false.
:::

:::answer
Both guards are false and both enter the CS. Verified exhaustively in `oslib_c3_02.py`: the
turn-first variant has reachable states with both processes inside. The order `flag` then `turn` is
what makes the last write to `turn` decide the loser.
:::
::::

::::example{#ex-peterson-trace level="easy" title="Trace one entry" depth="quick"}
flag0=flag1=false, turn=0. Interleaving: P0 flag0=1; P1 flag1=1; P0 turn=1; P1 turn=0; P0 guard; P1
guard; … Who enters first, and why?

:::step{why="The last write to turn was P1's (turn = 0), so P0's guard `flag1 && turn==1` is false."}
P0 enters the CS first.
:::

:::step{why="P1's guard `flag0 && turn==0` is true, so P1 spins until P0 sets flag0 = false."}
Then P1 enters. Exactly one inside at all times.
:::

:::answer
P0 first, P1 second — the last writer of `turn` yields. This is the interleaving animated in the entry-section scene above.
:::
::::

::::example{#ex-peterson-2 level="easy" title="Trace the mirror interleaving" depth="quick"}
flag0=flag1=false, turn=0. Interleaving: P1 flag1=1; P1 turn=0; P0 flag0=1; P0 turn=1; then both
guards. Who enters first?

:::step{why="The last write to `turn` was P0's (`turn = 1`), so P1's guard `flag0 && turn==0` is false."}
P1 enters first; P0's guard `flag1 && turn==1` is true, so P0 spins.
:::

:::step{why="P0's guard `flag1 && turn==1` is now true, so P0 spins until P1 exits."}
After P1's exit (`flag1 = false`) P0's guard clears and P0 enters — the order is P1, then P0.
:::

:::answer
P1 first, P0 second — always the *last* writer of `turn` who yields, regardless of process numbering.
:::
::::

::::example{#ex-peterson-3 level="medium" title="How fast does the guard clear?" depth="standard"}
P0 is in the CS; P1 spins at `while (flag0 && turn == 0)`. P0 finishes the CS and runs the single exit
statement `flag0 = false`. What is the earliest P1 can enter, and what does that say about bounded
waiting?

:::step{why="P1's guard needs `flag0` true; the moment `flag0` drops, the next guard check passes."}
P1 enters on its very next check — no extra turn handover is needed in the two-process case.
:::

:::step{why="Peterson's exit section is just `flag[i] = false` — no turn handover is needed."}
In the two-process case the turn value becomes irrelevant once the rival's flag is down.
:::

:::answer
Immediately after P0's exit statement. So after requesting entry, a process waits at most one CS —
bounded waiting with bound 1 (verified exhaustively in `oslib_c3_02.py`).
:::
::::

### Dekker's algorithm, briefly

Dekker's algorithm (reported by Dijkstra in 1965) was the first correct software solution. Peterson's is a much shorter one with the same strengths. Dekker goes like this:

1. Raise your flag.
2. While the other's flag is up: if it is the other's turn, lower your flag, wait for your turn, and raise it again.
3. Enter.
4. On leaving, hand over the turn and lower your flag.

It meets all three requirements for two processes. The animation sketches one run.

:::viz{#dekker-viz spec="os-peterson-and-locks-dekker" mode="animate" depth="standard"}
:::

::::example{#ex-dekker-1 level="medium" title="When it is your own turn" depth="standard"}
In Dekker's algorithm, P0 has `flag0 = true` and sees `flag1 = true`, but `turn == 0` (its own turn).
What does P0 do, and why is that safe?

:::step{why="Dekker's deferral rule only applies when `turn` names the *other* process."}
P0 does not lower its flag; it proceeds toward the CS. P1, seeing `turn == 0` (not its turn), defers.
:::

:::step{why="P1 is the one that must defer: it sees flag0 up and turn == 0, which is not its turn."}
P1 lowers flag1 and waits for turn == 1; only then does it re-raise its flag and enter.
:::

:::answer
P0 proceeds — the turn variable breaks the symmetry exactly once, so one of the two always goes.
That is why Dekker (and Peterson, its compressed form) cannot deadlock when both compete.
:::
::::

### The bakery algorithm: n processes in software

What about more than two? Lamport's **bakery algorithm** gives out numbers, like a busy shop:

1. Set `choosing[i]`, take `ticket[i] = max(all tickets) + 1`, clear `choosing[i]`.
2. Wait while any other process has a smaller ticket. **Equal tickets are decided by the index.**
3. The smallest ticket enters first. This gives mutual exclusion and bounded waiting.

Two processes can really get **equal** tickets, if both read the maximum before either writes. GATE 2016 (Set 1) tests a version that waits while `t[j] <= t[i]`, **without** the index rule. There, two equal tickets wait for each other for ever: mutual exclusion holds, but deadlock is possible.

:::viz{#bakery-viz spec="os-peterson-and-locks-bakery" mode="animate" depth="standard"}
:::

::::example{#ex-bakery level="medium" title="Tickets 3, 3" depth="standard"}
P0 and P1 both execute `ticket = pmax(t) + 1` reading `t = (0, 0)` before either writes. What happens?

:::step{why="Both compute 0 + 1 and write ticket = 1: equal tickets."}
Each guard checks `(ticket[j], j) <= (ticket[i], i)`: for the higher index, the lower index is ahead.
:::

:::step{why="The comparison is (ticket[j], j) <= (ticket[i], i) — the index is the tie-break."}
With equal tickets 3 and 3, P0 (lower index) is ahead; without the index term both would wait on each other forever.
:::

:::answer
The lower-index process enters; the higher one waits. ME holds. But if the comparison had no index
tie-break, both would wait for each other — deadlock. GATE 2016-1's key A: only "at most one process
in the CS" is guaranteed.
:::
::::

::::example{#ex-peterson-4 level="gate" title="Why not just add a third flag?" depth="standard"}
Peterson's algorithm works for two processes with one `turn` variable. Explain why the same pattern
does not directly extend to three processes, and what the bakery algorithm does instead.

:::step{why="With three processes, `turn = j` can only defer to one named rival; the third process's relationship to the turn is undefined, and ME/progress break."}
A single turn variable has only two meaningful values for a pair; generalising needs a total order on
the competitors.
:::

:::step{why="The bakery algorithm creates that total order in software: ticket numbers, smallest first, ties broken by index."}
It gives ME and (with the index tie-break) FIFO-ish bounded waiting for any n.
:::

:::answer
Peterson is inherently two-process; for n processes use the bakery algorithm (or, in hardware, the
ticket lock below). GATE tests exactly this boundary (2016-1).
:::
::::

## Hardware support: atomic instructions

:::intuition{#hw-intuition title="A single machine instruction that cannot be interrupted" depth="standard"}
All the trouble came from one gap: between reading the old value and writing the new one. The café door has no such gap. What if the CPU had an instruction like that door?

It does. "Read the old value and write a new one" can be **one indivisible step**. Nobody can slip in between, because there is no between. A lock then takes a single line.
:::

:::definition{#tas-instr term="Test-and-set (TAS / TSL)" depth="standard"}
```
int TAS(int *lock) {     // atomic: no other access to *lock between the two lines
    int old = *lock;
    *lock = 1;
    return old;          // the value the lock had BEFORE this call
}
```
The entry and exit code for a critical section (GATE 1999's answer):

```
int lock = 0;                        // 0 = free, 1 = held
void enter_CS() { while (TAS(&lock)) { } }   // spin while the OLD value was 1
void leave_CS() { lock = 0; }
```
The first process to call TAS when `lock == 0` gets `old = 0` and enters; everyone else gets `old = 1`
and spins.
:::

:::viz{#tas-viz spec="os-peterson-and-locks-tas" mode="animate" depth="standard"}
:::

:::theorem{#tas-spinlock name="The TAS spinlock: properties" depth="standard"}
The TAS lock above guarantees **mutual exclusion** and is **deadlock-free**, but it is **not
starvation-free** and does **not** guarantee FIFO order — a spinner can lose the race again and again.
:::

:::proof{#tas-spinlock-p of="tas-spinlock" depth="standard"}
- **Mutual exclusion:** a process enters only when its TAS returned 0. It was then the only caller that found `lock == 0` and set it to 1 in the same step. Every later caller sees 1.
- **No deadlock:** whoever holds the lock reaches `leave_CS` at some time and sets `lock = 0`. Then some spinner's next TAS returns 0.
- **Starvation is possible:** nothing in the code prefers anybody. If P1's TAS always happens to run before P2's, P2 loses again and again. For the same reason it is not first come, first served.
:::

This is exactly GATE 2002-b-66(ii) ("deadlock-free: yes; starvation-free: no") and GATE 2009
(statements I–IV: only "deadlock-free" is true → key A).

:::note{#tas-gate title="Why this matters in GATE" depth="quick"}
GATE 1999, 2002 (three parts) and 2009 all ask for the TAS entry/exit code or its properties. The
answers to memorise: entry `while (TAS(&lock));`, exit `lock = 0`; ME yes, deadlock-free yes,
starvation-free no, FIFO no. **Common mistake:** claiming the TAS lock is FIFO or starvation-free —
nothing orders the spinners.
:::

::::example{#ex-tas-2 level="easy" title="Three callers, one lock" depth="quick"}
`lock = 0`. P2, P1 and P0 call `TAS(&lock)` in that order, each call atomic. How many of the three
receive the old value 0?

:::step{why="The first TAS (P2's) atomically reads 0 and sets lock = 1; every later call reads 1."}
Only P2 gets 0.
:::

:::step{why="P1 and P0 each receive old = 1 and spin."}
Exactly one process — the first atomic caller — ever observes 'free'.
:::

:::answer
Exactly **1** — atomicity is what makes the read-and-set indivisible, so the "was free" observation
can happen only once.
:::
::::

### Why the instruction must be atomic

:::viz{#tasrace-viz spec="os-peterson-and-locks-tasrace" mode="animate" depth="standard"}
:::

:::trap{#trap-tas-nonatomic title="TAS without atomicity is check-then-set" depth="standard"}
Split TAS into three steps: A1 (read), A2 (write), A3 (return). Then two processes can both do A1 while `x = 0`. Both receive 0, and both enter.

- The animation above shows it. GATE 2002-b-66(iii) uses the same order: `P1: A1, P2: A1, P1: A2/A3, P2: A2/A3`.
- So the word **atomic** does all the work in the definition.
- On a machine with several CPUs, the hardware must also keep the other CPUs away from that memory location during the step.
:::

::::example{#ex-tas-race level="gate" title="The non-atomic TAS interleaving" depth="standard"}
`x = 0`. P1 and P2 both run the 3-step TAS. Give an interleaving where both enter the CS, and state
what the atomic version prevents.

:::step{why="Both A1 reads happen before any A2 write."}
P1.A1 (y=0), P2.A1 (y=0), P1.A2 (x=1), P1.A3 (ret 0), P2.A2 (x=1), P2.A3 (ret 0).
:::

:::step{why="Any A1 read that precedes the first A2 write returns 0."}
With two processes both A1 reads precede the first write, so both return 0 (asserted in the check).
:::

:::answer
Both return 0, both skip the spin, both enter. An atomic TAS makes read+write indivisible, so exactly
one caller can observe 0. (GATE 2002 b66 iii.)
:::
::::

### Compare-and-swap (CAS)

:::definition{#cas-instr term="Compare-and-swap (CAS)" depth="standard"}
```
bool CAS(int *p, int expected, int new) {  // atomic
    if (*p == expected) { *p = new; return true; }
    return false;
}
```
The lock is `while (!CAS(&lock, 0, 1)) { }`, and the exit is `lock = 0`. It has the same strengths and the same weakness as TAS: mutual exclusion, no deadlock, but no promise against starvation.

CAS can do more. A failed CAS tells you that somebody else was faster, so you can look again and retry. **Lock-free** data structures are built on this.
:::

:::viz{#cas-viz spec="os-peterson-and-locks-cas" mode="animate" depth="standard"}
:::

::::example{#ex-cas-1 level="easy" title="CAS on a free lock" depth="quick"}
`lock = 0`. A process calls `CAS(&lock, 0, 1)`. What does it return, and what is `lock` afterwards?

:::step{why="The compare succeeds (lock == expected 0), so the swap happens and CAS returns true."}
Return value true; `lock` becomes 1.
:::

:::step{why="The spin condition `!CAS(...)` is false when CAS returns true."}
The caller skips the loop and enters the CS immediately.
:::

:::answer
`true`, and `lock = 1` — the process acquired the lock in one atomic step and skips the spin loop.
:::
::::

::::example{#ex-cas-2 level="medium" title="CAS on a held lock" depth="quick"}
`lock = 1`. A process calls `CAS(&lock, 0, 1)`. What does it return, and what is `lock` afterwards?

:::step{why="The compare fails (lock is 1, not the expected 0), so no swap happens and CAS returns false."}
Return value false; `lock` stays 1.
:::

:::step{why="The lock word is untouched on a failed CAS."}
The caller retries `while (!CAS(&lock, 0, 1)) { }` until the holder's `lock = 0`.
:::

:::answer
`false`, `lock` unchanged at 1 — the caller's `while (!CAS(...))` loop spins and retries. A failed CAS
also tells the caller the current value, which is what lock-free retry loops exploit.
:::
::::

### Swap / exchange

:::definition{#swap-instr term="Swap / exchange (XCHG)" depth="standard"}
```
void SWAP(int *a, int *b) { int t = *a; *a = *b; *b = t; }   // atomic exchange
```
The lock: `key = 1; do { SWAP(&key, &lock); } while (key != 0);` — the old value of `lock` lands in
`key`; `key == 0` means acquired. Exit: `lock = 0`. x86 provides this as `XCHG`; it is equivalent in
power to TAS.
:::

:::viz{#swap-viz spec="os-peterson-and-locks-swap" mode="animate" depth="standard"}
:::

::::example{#ex-cas-vs-tas level="medium" title="Same guarantees, different primitive" depth="quick"}
Both the TAS lock and the CAS lock are used in a system. Which property do they share, and which
does neither provide?

:::step{why="Both decide the winner with one atomic read-modify-write on the lock word."}
Both guarantee ME and deadlock-freedom.
:::

:::step{why="Both primitives decide the winner with one atomic read-modify-write on the lock word."}
Hence identical guarantees: ME and deadlock-freedom yes; starvation-freedom and FIFO no.
:::

:::answer
Shared: ME, deadlock-free. Neither provides: starvation-freedom, FIFO order. (The ticket lock below
is what adds bounded waiting.)
:::
::::

::::example{#ex-swap level="easy" title="Reading the swap lock" depth="quick"}
lock = 0, key = 1 for P1. P1 executes SWAP(key, lock) once. What is key, and does P1 enter?

:::step{why="SWAP exchanges the two values: key gets old lock (0), lock gets 1."}
key = 0 → the while loop does not spin → P1 enters the CS.
:::

:::step{why="If the lock had been held, key would come back 1 and the do-while would spin."}
The old lock value landing in `key` is the whole acquisition test.
:::

:::answer
key = 0, lock = 1; P1 enters. If lock had been 1, key would be 1 and P1 would spin.
:::
::::

::::example{#ex-swap-2 level="medium" title="Swap against a held lock" depth="quick"}
`lock = 1`, and P1 runs `key = 1; SWAP(&key, &lock);`. What is `key` after the swap, and does P1 enter?

:::step{why="SWAP exchanges the values: `key` receives the old `lock` (1), `lock` receives 1 again."}
key = 1, so the `while (key != 0)` loop spins.
:::

:::step{why="Each retry swaps key = 1 with lock = 1 — no progress until the holder releases."}
The loop is `do { key = 1; SWAP(&key, &lock); } while (key != 0);`.
:::

:::answer
key = 1 → P1 does not enter; it retries with `key = 1; SWAP(...)` until the holder sets `lock = 0`.
:::
::::

### Fetch-and-add and the ticket lock (bounded waiting in hardware)

:::intuition{#ticket-intuition title="The bakery ticket dispenser, in hardware" depth="standard"}
TAS and CAS leave it to luck who is next. Shops solved that long ago with a roll of numbered slips: take a number, wait until it is called. One atomic counter that hands out numbers is a fair queue.
:::

:::definition{#faa-ticket term="Fetch-and-add and the ticket lock" depth="standard"}
```
int FAA(int *p, int i) { int old = *p; *p += i; return old; }   // atomic

int next_ticket = 0, now_serving = 0;
Acquire:  my = FAA(&next_ticket, 1);
          while (now_serving != my) { }        // spin
Release:  FAA(&now_serving, 1);
```
Tickets are served in the order they were taken: after a process enters with ticket `my`, it is
overtaken by nobody — **bounded waiting (FIFO) is guaranteed**, which the plain TAS lock does not give.
:::

:::viz{#ticket-viz spec="os-peterson-and-locks-ticket" mode="animate" depth="standard"}
:::

:::trap{#trap-faa-bug title="The GATE 2012 fetch-and-add lock is broken" depth="standard"}
```
AcquireLock(L){ while (Fetch_And_Add(L,1)) L = 1; }
ReleaseLock(L){ L = 0; }
```
The loop body `L = 1` can execute **after** the holder's `L = 0`, leaving `L` non-zero while the lock
is actually free — then every later `Fetch_And_Add` returns non-zero forever and nobody can acquire.
GATE 2012's key B: "fails as L can take on a non-zero value when the lock is actually available".
:::

:::viz{#p2012-viz spec="os-peterson-and-locks-p2012" mode="animate" depth="standard"}
:::

::::example{#ex-ticket level="medium" title="Order of entry" depth="standard"}
P0, P1, P2 call FAA(&next_ticket, 1) in the order P2, P0, P1 (next_ticket = 0). Who enters the CS
first, second, third?

:::step{why="Tickets are handed out in the order the FAA calls happen, not the process names."}
P2 gets 0, P0 gets 1, P1 gets 2. now_serving starts at 0.
:::

:::step{why="now_serving only advances on release: `FAA(&now_serving, 1)`."}
The spin `while (now_serving != my)` ends exactly when your ticket number comes up — first come, first served.
:::

:::answer
P2 (ticket 0) first, then P0 (1), then P1 (2) — the ticket order, i.e. the order of the atomic calls.
That is why the ticket lock has bounded waiting and the TAS lock does not.
:::
::::

### Fetch-and-set implementing semaphores

GATE 2006 builds `P` and `V` with fetch-and-set. `P(S)` spins with `fetch-and-set(&S->value, y)` until `y == 0`, and `V(S)` is just `S->value = 0`.

- The tested fact (key A): **this may not work if context switching is disabled inside P**.
- Why? The process spinning in `P` never gives up the CPU. So the process that holds the semaphore never gets to run `V`. Everything stands still.

An atomic instruction makes one step indivisible. It does not mean that nobody else needs to run.

::::example{#ex-faa-1 level="gate" title="Why disabling context switching breaks P" depth="standard"}
A binary semaphore is implemented with fetch-and-set: `P(S)` does `y = FAS(&S->value, 1); while (y != 0)
{ y = FAS(&S->value, 1); }` and `V(S)` is `S->value = 0`. The kernel disables context switching inside
`P`. Explain the deadlock (GATE 2006, key A).

:::step{why="With switching disabled, the process spinning in `P` keeps the CPU forever and never yields."}
The process that holds the semaphore (S->value == 1) never gets scheduled to run `V`.
:::

:::step{why="Atomicity of FAS only makes each single call indivisible; it cannot schedule anyone."}
Hardware instructions remove races, not the need for concurrency.
:::

:::answer
Spinner never yields → holder never runs `V` → deadlock. The implementation may not work when context
switching is disabled inside `P` — exactly GATE 2006's statement (key A).
:::
::::

## Spinlocks, busy waiting, and the mutex lock

:::intuition{#busy-intuition title="Spinning at the window vs. sitting down" depth="standard"}
The lock works. But how should you *wait*? Two ways:

- **Stand at the window** and ask "are you done?" every second. You are served the instant it is free, but you can do nothing else meanwhile. (**Spinlock**)
- **Take a seat** and rest until your number is called. Sitting down and getting up takes a little time. (**Mutex**)

If the wait is a few seconds, stand. If it is half an hour, sit.
:::

:::definition{#spinlock-busy term="Spinlock and busy waiting" depth="standard"}
- A **spinlock** is a lock whose loop *keeps testing* the lock variable, like the TAS, CAS and swap loops above.
- **Busy waiting** is the CPU time that loop burns without doing useful work.
- **Good** when the wait is very short (shorter than two context switches) and the holder runs on *another* core. The kernel uses it in such places.
- **Bad** for long waits, and on a single CPU, where the spinner keeps the holder from running.
:::

:::viz{#busy-viz spec="os-peterson-and-locks-busy" mode="animate" depth="standard"}
:::

In the animation P1 holds the lock for 10 time units and P0 burns all 10 spinning — with a mutex, P0
would have slept and the CPU would have done other work.

::::example{#ex-spin-1 level="easy" title="Count the wasted units" depth="quick"}
P1 holds a TAS spinlock for 7 time units. P0 wants in and calls `TAS` once per time unit, spinning
between calls. How many time units of CPU does P0 waste?

:::step{why="Each of the 7 TAS calls returns old = 1 (the lock is held) and costs one full unit of spinning."}
7 calls × 1 unit = 7 wasted units.
:::

:::step{why="A mutex would have blocked P0, costing two context switches instead of 7 burned units."}
That is the trade-off: spinning is cheap for very short waits, expensive for long ones.
:::

:::answer
**7** — every unit the holder is inside, the spinner burns. A mutex would have slept P0 for those 7
units at zero CPU cost.
:::
::::

::::example{#ex-spin-2 level="medium" title="When spinning is the right choice" depth="standard"}
Two designs protect a kernel data structure: a TAS spinlock and a mutex that sleeps the waiter. The
expected wait is 2 microseconds; a context switch costs 5 microseconds. Which do you pick, and when
would you switch to the other?

:::step{why="Spinning costs the waiter a full CPU for the whole wait; sleeping costs two context switches (block + wake)."}
If the wait (2 µs) is shorter than a context switch (5 µs), spinning is cheaper — and on a multi-core
machine the spinner does not even take the CPU away from the holder.
:::

:::step{why="On a single core a spinner steals the CPU from the very process that would release the lock."}
So on one core with long waits, sleeping (mutex) is strictly better; spinning wins on multi-core or for tiny critical sections.
:::

:::answer
Spinlock here. Switch to a mutex when waits can be long (e.g. user-visible I/O): then burning a whole
time slice per wait is far more expensive than a context switch.
:::
::::

:::definition{#mutex-lock term="Mutex lock (blocking lock)" depth="standard"}
A **mutex lock** has two states (locked/unlocked) and a queue of waiters. `lock()`: if unlocked, take
it; otherwise **block** (sleep) the calling thread and put it on the wait queue. `unlock()`: release
and wake one waiter. pthreads' `pthread_mutex_t` is exactly this, with `pthread_mutex_lock` /
`pthread_mutex_unlock`. A mutex gives mutual exclusion **without busy waiting**.
:::

Here is a small, complete C program (compiled with `gcc -pthread` and run in the check
`ch3_l02_peterson-and-locks.py`, which asserts the printed output):

```c
#include <stdio.h>
#include <pthread.h>
static long counter = 0;
static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
static void *work(void *arg) {
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&m);
        counter++;
        pthread_mutex_unlock(&m);
    }
    return 0;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, 0, work, 0);
    pthread_create(&b, 0, work, 0);
    pthread_join(a, 0); pthread_join(b, 0);
    printf("counter=%ld\n", counter);
    return 0;
}
```

It prints `counter=200000` exactly: 2 threads × 100000 increments, no lost updates. The same program
with the same TAS spinlock (using GCC's `__sync_lock_test_and_set`) and with a CAS lock
(`__sync_bool_compare_and_swap`) also prints `counter=200000` — all three are asserted in the check.

:::viz{#mutex-viz spec="os-peterson-and-locks-mutex" mode="animate" depth="standard"}
:::

:::note{#mutex-gate title="Why this matters in GATE" depth="quick"}
GATE 2021-2: two processes each run two threads that take a mutex `L1`.

- The processes have separate address spaces. So each has its own `x`, and prints `x = 2`.
- `y` is local to each call of `foo()`. So every thread prints `y = 1`. The key is A and D.

**Common mistake:** thinking that the global `x` is shared between the two processes. Threads of one process share it. Processes do not, unless they ask for shared memory.
:::

::::example{#ex-mutex-count level="easy" title="The lost update" depth="quick"}
Two threads each do `counter++` 100000 times with no lock. The counter starts at 0. What is the range
of possible final values, and what does the mutex change?

:::step{why="`counter++` is read-modify-write; interleaved reads lose updates."}
Any value from 100000 (every update lost except one thread's) up to 200000 is possible.
:::

:::step{why="The mutex serialises the read-modify-write, so no increment is lost."}
The C program compiled in the check prints exactly counter=200000.
:::

:::answer
Without a lock the result is nondeterministic and ≤ 200000; with the mutex it is exactly 200000
(asserted by running the C program in the check).
:::
::::

::::example{#ex-mutex-2 level="medium" title="Who does unlock wake?" depth="standard"}
Three threads are blocked on a pthread mutex. The holder calls `pthread_mutex_unlock`. How many waiters
are woken, and is the choice FIFO?

:::step{why="A mutex unlock releases the lock and wakes exactly one waiter from the wait queue."}
One waiter. POSIX does not guarantee which one or FIFO order — that is a fairness property the ticket
lock (above) provides and a plain mutex does not.
:::

:::step{why="pthread_mutex_lock blocks the caller and enqueues it while the mutex is held."}
The wait queue plus the wake-one rule is what removes busy waiting while keeping ME.
:::

:::answer
Exactly one waiter, chosen arbitrarily (not necessarily FIFO) — mutexes give mutual exclusion and no
busy waiting, but no fairness guarantee.
:::
::::

## Priority inversion

:::intuition{#prio-intuition title="The VIP waiting behind a tourist" depth="standard"}
You met this in the chapter on scheduling, with the intern, the boss and the manager. A low-priority process holds a lock. A high-priority one needs it and waits. A medium one, which needs no lock, runs ahead of both. The most important process is now as slow as the least important one.
:::

:::definition{#prio-def term="Priority inversion" depth="standard"}
On one core with a priority scheduler:

1. L (low) holds a lock.
2. H (high) preempts L, but blocks on the lock.
3. M (medium) is now the highest *ready* process, and it runs. H waits not for L's short work, but for all of M's.

**Priority inheritance** cures it. While L holds the lock, it runs with H's priority. M cannot preempt it, and H waits only for L's critical section.
:::

:::viz{#prio-viz spec="os-peterson-and-locks-prio" mode="animate" depth="standard"}
:::

In the animation: L runs 0–2 holding the lock (its critical section needs 3 units), H arrives at 2 and
blocks, M runs 2–6, only then does L get the CPU back, finish at 7 and release the lock, and H finally
runs 7–9. H waited 5 units, and 4 of them were M's: pure inversion. (Mars Pathfinder, 1997,
was famously hit by exactly this.)

::::example{#ex-prio level="medium" title="How long is H delayed?" depth="standard"}
In the animation's schedule, H arrives at t=2. When does H start running, and which process caused the
delay? When would H start with priority inheritance?

:::step{why="H blocks on L's lock from t=2; M is the highest ready process, so M runs 2–6; L then runs 6–7 and releases the lock."}
H starts at t=7, delayed 5 units: 4 by M and 1 by the rest of L's critical section.
:::

:::step{why="M needs no lock, so once H blocks, M is simply the highest READY process."}
H's effective priority is capped by the lock holder's priority — that is the inversion.
:::

:::answer
H starts at t=7; the delay beyond L's critical section is caused by M (2–6). With priority
inheritance, L would run at H's priority while holding the lock, M would never preempt it, L would
release at t=3 and H would start at t=3.
:::
::::

::::example{#ex-prio-2 level="medium" title="A second inversion schedule" depth="standard"}
One core, priority scheduler. L (low) takes the lock at t = 0 and needs 4 units of CPU in its CS. H
(high) arrives at t = 1, needs the lock, and would run 3 units once it gets it. M (medium, needs no
lock) arrives at t = 1 and needs 3 units. When does H start running, without priority inheritance?

:::step{why="L runs 0–1; at t = 1 H preempts but immediately blocks on the lock, so the highest READY process is M."}
M runs 1–4; then L (still holding the lock) resumes and finishes its CS at t = 7.
:::

:::step{why="Only at t = 7 does L release the lock; H, now the highest ready process, starts then."}
H starts at t = 7, although it arrived at t = 1.
:::

:::answer
H starts at **t = 7** — delayed 6 units, of which 3 were M's run (pure inversion).
:::
::::

::::example{#ex-prio-3 level="medium" title="The same schedule with inheritance" depth="standard"}
Same scenario as the previous example, but with priority inheritance: while L holds the lock, L runs at
H's priority. When does H start now?

:::step{why="At t = 1, L inherits H's high priority, so M (medium) can no longer preempt it."}
L runs 1–4 uninterrupted, finishes its CS and releases the lock at t = 4.
:::

:::step{why="No-inheritance schedule: L 0–1, M 1–4, L 4–7, H from 7."}
With inheritance, L is never preempted by M after t = 1, so L finishes at t = 4 and H starts at t = 4.
:::

:::answer
H starts at **t = 4** — it waits only for the rest of L's critical section, never for M.
:::
::::

::::example{#ex-prio-4 level="easy" title="How much of the delay was M's fault?" depth="quick"}
In the lesson's animation, H arrives at t = 2 and starts at t = 7. L's critical section needed 3 units
in total. How many of H's 5 delayed units were caused by M rather than by L's own critical section?

:::step{why="H waited 5 units (t = 2 → 7). Of those, M ran 2–6, i.e. 4 units; the remaining 1 unit (6–7) was the tail of L's critical section."}
The delay splits as 4 units of M plus 1 unit of L's CS tail.
:::

:::step{why="L's CS consumed CPU 0–2 and 6–7 (3 units); it was preempted 2–6 by M."}
Of H's 5-unit wait, 4 units are attributable to M and 1 to the tail of L's CS.
:::

:::answer
**4 units** (M ran 2–6 while H, the highest-priority process, waited). The remaining 1 unit was the
tail of L's critical section (6–7).
:::
::::

## Analysing given lock code (the GATE pattern)

:::intuition{#code-intuition title="Reading someone else's lock like a detective" depth="standard"}
GATE hands you a lock you have never seen and asks what it satisfies. Read it like a detective, looking for the one run that breaks it:

- **Mutual exclusion:** is there a moment when both have passed the check before either has set its mark? (**check, then set**)
- **Progress:** what happens if only *one* process wants in? And if both arrive at once?
- **Bounded waiting:** can a newcomer overtake one who waits, again and again?
:::

:::definition{#lock-code-analysis term="The three-question method for lock code" depth="standard"}
Given lock code, test in this order:

1. **Mutual exclusion:** can two processes both be inside? Look for a check (`while R busy`) and a
   separate set (`R := busy`) — if they are different statements, interleave two processes between
   them and both pass. If entry is one atomic instruction (TAS/CAS/swap), ME holds.
2. **Progress:** with nobody inside and one process competing, can it enter? A guard that depends on
   a *non-competing* process (like `turn` in strict alternation) blocks entry.
3. **Bounded waiting:** can a process be overtaken indefinitely? TAS/CAS/swap locks: yes (no queue).
   Ticket lock: no (FIFO). Peterson/bakery: no.
:::

::::example{#ex-checkthenset level="gate" title="IT 2007: the check-then-act flag" depth="standard"}
```
get_exclusive_access() {
    if (critical_flag == FALSE) {
        critical_flag = TRUE;
        critical_region();
        critical_flag = FALSE;
    }
}
```
Both P1 and P2 call it. Which statements hold: (i) both can be in `critical_region` concurrently,
(ii) it may deadlock?

:::step{why="The `if` and the `critical_flag = TRUE` are separate statements: both processes can read FALSE before either writes TRUE."}
P1 reads FALSE, P2 reads FALSE, P1 sets TRUE and enters, P2 sets TRUE and enters too.
:::

:::step{why="There is no waiting loop, so no deadlock is possible."}
Once inside, each process finishes and clears the flag.
:::

:::answer
(i) true, (ii) false — key C of IT 2007. This is the check-then-set race in its purest form; the fix
is making the test-and-set one atomic step (TAS/CAS).
:::
::::

::::example{#ex-2001res level="gate" title="GATE 2001 b67: two resources, check-then-set" depth="standard"}
P1: `S1: while R1 busy; S2: R1:=busy; S3: while R2 busy; S4: R2:=busy; S5: use both; ...`
P2: `Q1: while R2 busy; Q2: R2:=busy; Q3: while R1 busy; Q4: R1:=busy; Q5: use both; ...`
Is mutual exclusion guaranteed for R1 and R2?

:::step{why="Interleave the checks before the sets: S1, Q3, S2, Q4, S3, Q1, S4, Q2."}
Both processes pass both checks (each resource still free at each check), then both set both busy,
then both use both resources at S5/Q5.
:::

:::step{why="A deadlock interleaving also exists: S1, Q1, S2, Q2 leaves each process spinning on a resource the other holds."}
Both facts (ME violated, deadlock possible) come from the same check-then-set gap; the exchanged version removes the deadlock but not the race.
:::

:::answer
**No.** The interleaving above has both using R1 and R2 at the same time.

- All C(14,7) = 3432 interleavings were tried (`oslib_c3_02.py`). Some violate mutual exclusion, and some deadlock: S1, Q1, S2, Q2 leaves both spinning.
- The question bank's stored answer for part (a) says "guaranteed". That is wrong; see `_errata/os.md`.
- After exchanging Q1↔Q3 and Q2↔Q4 (part c), both take the resources in the same order R1→R2. Mutual exclusion is still not guaranteed (the same race), but deadlock becomes impossible.
:::
::::

:::viz{#p2001b-viz spec="os-peterson-and-locks-p2001b" mode="animate" depth="standard"}
:::

::::example{#ex-1991 level="gate" title="The three-process scheme of GATE 1991" depth="standard"}
Three processes use a Dekker-like scheme with `flag[3]` and `turn`:

- Each sets `flag[i] := true`.
- While some other flag is up: if `turn` names a process whose flag is up, it lowers its own flag, waits for `turn == i`, and raises it again.
- Then comes the CS. On exit, if it holds `turn`, it passes `turn` on, and lowers its flag.

(a) Does it ensure mutual exclusion? (b) Can a process starve?

:::step{why="Exhaustive enumeration over all reachable states (oslib_c3_02.py): no reachable state has two processes in the CS."}
Mutual exclusion holds — the scheme is a correct generalization of Dekker to three processes.
:::

:::step{why="The `turn` handover only happens when the turn-holder exits; a process whose rivals keep re-entering can be kept waiting."}
Bounded waiting can fail: the official answer to (b) is yes, a waiting process can be starved.
:::

:::answer
(a) Yes, ME holds (machine-checked). (b) Yes, starvation is possible (official key) — the scheme
guarantees ME but not bounded waiting.
:::
::::

::::example{#ex-2010 level="medium" title="GATE 2010: the S1/S2 methods" depth="standard"}
P1: `while (S1 == S2); CS; S1 = S2;`  P2: `while (S1 != S2); CS; S2 = not S1;`  with S1, S2 randomly
assigned initially. Which properties hold?

:::step{why="Enumerate all 4 initial assignments and all interleavings: at most one process is ever inside — ME holds."}
Whichever process enters flips the relationship, so the other's guard then blocks.
:::

:::step{why="Progress fails: if S1 == S2 and only P1 competes, P1's guard `S1 == S2` spins until P2's exit statement `S2 = not S1` runs — but P2 is not competing."}
A non-competing rival can block entry forever.
:::

:::answer
Mutual exclusion but not progress — key A of GATE 2010.
:::
::::

::::example{#ex-code-1 level="medium" title="S1 == S2 with a single competitor" depth="standard"}
P1 runs `while (S1 == S2); CS; S1 = S2;` and P2 runs `while (S1 != S2); CS; S2 = not S1;`. Initially
S1 = S2 = 1, and P2 is in its remainder section the whole time. What happens to P1?

:::step{why="P1's guard `S1 == S2` is true (1 == 1), so P1 spins; the only statement that flips S2 is P2's exit, which never runs."}
P1 spins forever although nobody is in the CS — progress fails (GATE 2010's construct, key A).
:::

:::step{why="ME still holds: whenever one process is inside, it has flipped the S1/S2 relation, so the other's guard blocks."}
Verified by enumerating all 4 initial assignments and all interleavings in `oslib_c3_02.py`.
:::

:::answer
P1 is stuck at its guard: mutual exclusion holds, progress does not.
:::
::::

::::example{#ex-code-2 level="gate" title="Starvation at a TAS lock" depth="standard"}
P0 and P1 use the TAS spinlock. P0 enters the CS twice in a row while P1 is spinning, because each
time P0 releases, P0's next TAS happens to run before P1's. Which requirement fails, and why can't the
TAS lock prevent it?

:::step{why="Bounded waiting requires a bound on how many times others enter after your request; here P0 can re-acquire arbitrarily often."}
P1's waiting is unbounded — starvation.
:::

:::step{why="Nothing in `while (TAS(&lock));` orders the spinners; whoever's TAS runs first after a release wins."}
The lock guarantees ME and deadlock-freedom only (GATE 2002 b66(ii), 2009). The ticket lock below is
the hardware fix.
:::

:::answer
Bounded waiting fails (starvation is possible). TAS has no queue, so no fairness — only the ticket lock
gives FIFO bounded waiting.
:::
::::

## GATE questions on this lesson

:::table{#radar title="GATE radar: Peterson, hardware instructions and locks" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 20 (1991 ×3, 1999, 2001 ×3, 2002 ×3, 2006, 2007, 2009, 2010, 2012, 2015, 2016 ×2, 2021 ×1, IT 2007) |
| Marks | 15 two-mark, 4 one-mark, 1 five-mark descriptive (1991); 1 MSQ |
| Pattern 1 | Analyse given lock code: does it give mutual exclusion / progress / bounded waiting? (1991 b11, 2001 b67, 2007, 2010, 2015, 2016-2, IT 2007) |
| Pattern 2 | Peterson's algorithm: the guard predicate (2001), proofs of its properties (1991 b11) |
| Pattern 3 | Test-and-set / fetch-and-set: write the entry/exit code, state its properties (1999, 2002 ×3, 2006, 2009) |
| Pattern 4 | Fetch-and-add busy-wait lock: does it work? (2012) |
| Pattern 5 | Mutex locks and threads sharing them (2021); the false statement "CS needs an atomic instruction" (1991) |
| What examiners test | Which of ME / progress / bounded waiting each construct satisfies; why TAS must be atomic; that the TAS lock is not FIFO and can starve; the 2012 fetch-and-add bug; priority inversion |
:::

Each question below says what it tests and which section to revise. Trace questions also have their own
animated walkthrough — watch it before you try the question.

**"A critical-section implementation needs an atomic instruction like test-and-set" is FALSE** —
Peterson's is pure software; revise "Hardware support". Tests the boundary between software and
hardware solutions:

:::pyq{id="cse-1991-a-3-xi" tests="hw-intuition,tas-instr" depth="standard"}
:::

**The 1991 three-process lock scheme** — tests analysing given lock code and the proof pattern of
Peterson; revise "Analysing given lock code" and the example above:

:::pyq{id="cse-1991-b-11-a" tests="lock-code-analysis,peterson-me-proof" depth="standard"}
:::

**Starvation in the same scheme** — tests bounded waiting; revise the three requirements:

:::pyq{id="cse-1991-b-11-b" tests="lock-code-analysis,cs-requirements" depth="standard"}
:::

**Write entry/exit code with a TSET instruction** — tests the TAS lock code; revise "Test-and-set":

:::pyq{id="cse-1999-b-68-a" tests="tas-instr,tas-spinlock" depth="standard"}
:::

**Peterson's guard predicate** — tests the while condition; revise "Peterson's algorithm" and the
shortcut. The walkthrough checks all four options by exhaustive enumeration:

:::viz{#p2001a-viz spec="os-peterson-and-locks-p2001a" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-a-47" tests="peterson-code,peterson-trick" depth="standard"}
:::

**Two resources, check-then-set programs** — tests ME analysis of given code; revise "Analysing given
lock code". The walkthrough runs the violating interleaving:

:::viz{#p2001b-pyq spec="os-peterson-and-locks-p2001b" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2001-b-67-a" tests="lock-code-analysis" depth="standard"}
:::

**The same programs with two statements exchanged** — tests whether deadlock can still occur; revise
the same section:

:::pyq{id="cse-2001-b-67-c" tests="lock-code-analysis" depth="standard"}
:::

**Complete the TEST-AND-SET entry/exit code** — tests the spinlock code; revise "Test-and-set":

:::pyq{id="cse-2002-b-66-b-i" tests="tas-instr,tas-spinlock" depth="standard"}
:::

**Deadlock-free and starvation-free?** — tests the TAS lock's properties; revise the theorem above:

:::pyq{id="cse-2002-b-66-b-ii" tests="tas-spinlock" depth="standard"}
:::

**Mutual exclusion if TAS is NOT atomic** — tests why atomicity matters; revise "Why the instruction
must be atomic". The walkthrough is the same race as the section's animation:

:::viz{#p2002-viz spec="os-peterson-and-locks-p2002" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2002-b-66-b-iii" tests="trap-tas-nonatomic,tas-instr" depth="standard"}
:::

**Fetch-and-set implementing P/V on a binary semaphore** — tests what breaks it; revise "Fetch-and-set
implementing semaphores":

:::pyq{id="cse-2006-cs-61" tests="tas-instr" depth="standard"}
:::

**The wants1/wants2 construct** — tests flags-only properties; revise "Lock 2":

:::pyq{id="cse-2007-cs-58" tests="lock2-flags,lock2-me" depth="standard"}
:::

**TAS enter_CS/leave_CS: which statements are true** — tests the property list (I only); revise the
theorem "The TAS spinlock: properties":

:::pyq{id="cse-2009-cs-33" tests="tas-spinlock" depth="standard"}
:::

**The S1/S2 methods** — tests ME vs progress on given code; revise "Analysing given lock code":

:::pyq{id="cse-2010-cs-23" tests="lock-code-analysis" depth="standard"}
:::

**The broken fetch-and-add busy-wait lock** — tests spotting the L-stuck-nonzero bug; revise "The
GATE 2012 fetch-and-add lock is broken". The walkthrough executes the exact failing interleaving:

:::viz{#p2012-pyq spec="os-peterson-and-locks-p2012" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2012-cs-32" tests="trap-faa-bug,faa-ticket" depth="standard"}
:::

**The varP/varQ construct** — tests lock-2 properties again (ME yes, deadlock possible); revise
"Lock 2". (Note: the bank's stored key is A because its rendering puts the CS inside the while braces;
the official GATE paper has no braces and the official key is B — recorded in `_errata/os.md`.)

:::pyq{id="cse-2015-3-cs-10" tests="lock2-flags" depth="standard"}
:::

**The bakery algorithm** — tests which single statement is true (only ME); revise "The bakery
algorithm":

:::pyq{id="cse-2016-1-cs-50" tests="bakery-viz" depth="standard"}
:::

**Strict alternation with turn** — tests progress; revise "Lock 1":

:::pyq{id="cse-2016-2-cs-48" tests="lock1-alt,trap-alt" depth="standard"}
:::

**Processes, threads and a shared mutex** — tests mutex semantics and address spaces; revise "Mutex
lock":

:::pyq{id="cse-2021-2-cs-42" tests="mutex-lock,mutex-gate" depth="standard"}
:::

**The check-then-set critical_flag routine** — tests the check-then-act race; revise "Analysing
given lock code":

:::pyq{id="it-2007-cs-10" tests="lock-code-analysis,trap-tas-nonatomic" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-03-02-q01" depth="standard"}
:::
:::practice{id="nx-os-03-02-q02" depth="standard"}
:::
:::practice{id="nx-os-03-02-q03" depth="standard"}
:::
:::practice{id="nx-os-03-02-q04" depth="standard"}
:::
:::practice{id="nx-os-03-02-q05" depth="standard"}
:::
:::practice{id="nx-os-03-02-q06" depth="standard"}
:::
:::practice{id="nx-os-03-02-q07" depth="standard"}
:::
:::practice{id="nx-os-03-02-q08" depth="standard"}
:::
:::practice{id="nx-os-03-02-q09" depth="standard"}
:::
:::practice{id="nx-os-03-02-q10" depth="standard"}
:::
:::practice{id="nx-os-03-02-q11" depth="standard"}
:::
:::practice{id="nx-os-03-02-q12" depth="standard"}
:::
:::practice{id="nx-os-03-02-q13" depth="standard"}
:::
:::practice{id="nx-os-03-02-q14" depth="standard"}
:::
:::practice{id="nx-os-03-02-q15" depth="standard"}
:::
:::practice{id="nx-os-03-02-q16" depth="standard"}
:::
:::practice{id="nx-os-03-02-q17" depth="standard"}
:::
:::practice{id="nx-os-03-02-q18" depth="standard"}
:::
:::practice{id="nx-os-03-02-q19" depth="standard"}
:::
:::practice{id="nx-os-03-02-q20" depth="standard"}
:::
:::practice{id="nx-os-03-02-q21" depth="standard"}
:::
:::practice{id="nx-os-03-02-q22" depth="standard"}
:::
:::practice{id="nx-os-03-02-q23" depth="standard"}
:::
:::practice{id="nx-os-03-02-q24" depth="standard"}
:::
:::practice{id="nx-os-03-02-q25" depth="standard"}
:::
:::practice{id="nx-os-03-02-q26" depth="standard"}
:::
:::practice{id="nx-os-03-02-q27" depth="standard"}
:::
:::practice{id="nx-os-03-02-q28" depth="standard"}
:::
:::practice{id="nx-os-03-02-q29" depth="standard"}
:::
:::practice{id="nx-os-03-02-q30" depth="standard"}
:::
:::practice{id="nx-os-03-02-q31" depth="standard"}
:::
:::practice{id="nx-os-03-02-q32" depth="standard"}
:::
:::practice{id="nx-os-03-02-q33" depth="standard"}
:::
:::practice{id="nx-os-03-02-q34" depth="standard"}
:::
:::practice{id="nx-os-03-02-q35" depth="standard"}
:::
:::practice{id="nx-os-03-02-q36" depth="standard"}
:::
:::practice{id="nx-os-03-02-q37" depth="standard"}
:::
:::practice{id="nx-os-03-02-q38" depth="standard"}
:::
:::practice{id="nx-os-03-02-q39" depth="standard"}
:::
:::practice{id="nx-os-03-02-q40" depth="standard"}
:::
:::practice{id="nx-os-03-02-q41" depth="standard"}
:::
:::practice{id="nx-os-03-02-q42" depth="standard"}
:::
:::practice{id="nx-os-03-02-q43" depth="standard"}
:::
:::practice{id="nx-os-03-02-q44" depth="standard"}
:::
:::practice{id="nx-os-03-02-q45" depth="standard"}
:::
:::practice{id="nx-os-03-02-q46" depth="standard"}
:::
:::practice{id="nx-os-03-02-q47" depth="standard"}
:::
:::practice{id="nx-os-03-02-q48" depth="standard"}
:::
:::practice{id="nx-os-03-02-q49" depth="standard"}
:::
:::practice{id="nx-os-03-02-q50" depth="standard"}
:::
:::practice{id="nx-os-03-02-q51" depth="standard"}
:::
:::practice{id="nx-os-03-02-q52" depth="standard"}
:::
:::practice{id="nx-os-03-02-q53" depth="standard"}
:::
:::practice{id="nx-os-03-02-q54" depth="standard"}
:::
:::practice{id="nx-os-03-02-q55" depth="standard"}
:::
:::practice{id="nx-os-03-02-q56" depth="standard"}
:::
:::practice{id="nx-os-03-02-q57" depth="standard"}
:::
:::practice{id="nx-os-03-02-q58" depth="standard"}
:::
:::practice{id="nx-os-03-02-q59" depth="standard"}
:::
:::practice{id="nx-os-03-02-q60" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A correct critical-section solution needs **mutual exclusion**, **progress** and **bounded waiting**.
  GATE lock-code questions are answered by finding the breaking interleaving for each requirement.
- **Lock 1 (strict alternation)**: ME yes, progress no. **Lock 2 (flags only)**: ME yes, deadlock
  possible (progress no). **Peterson** (`flag[i]=true; turn=j; while(flag[j] && turn==j)`): all three —
  the order flag-then-turn is essential (swapping them breaks ME).
- **Hardware instructions**: TAS (`while(TAS(&lock));` / `lock=0`), CAS (`while(!CAS(&lock,0,1))`),
  SWAP (`key=1; do SWAP(key,lock) while(key!=0)`) all give ME + deadlock-freedom, **not**
  starvation-freedom, **not** FIFO — and only if **atomic** (non-atomic TAS = check-then-set race).
- **Fetch-and-add ticket lock** adds FIFO bounded waiting. The GATE 2012 `while(Fetch_And_Add(L,1)) L=1`
  variant is broken: the body can set L=1 after a release, sticking the lock.
- **Spinlock** = busy waiting (burns CPU while spinning); **mutex lock** = blocks the waiter (sleeps).
  pthread mutex program prints `counter=200000` for 2×100000 increments (asserted with gcc).
- **Priority inversion**: H blocks on L's lock, M runs ahead of H; fixed by priority inheritance.
:::

## Common mistakes

- Claiming the TAS/CAS/swap lock is starvation-free or FIFO — it is neither; only the ticket lock is FIFO.
- Forgetting that hardware instructions must be *atomic*; non-atomic TAS is the classic check-then-set bug.
- Writing `turn = j` before `flag[i] = true` in Peterson's — breaks mutual exclusion.
- Treating "no deadlock" as a separate requirement — deadlock is progress failing; starvation is bounded
  waiting failing.
- Believing a mutex and a spinlock differ in correctness — both give ME; they differ in whether the
  waiter burns CPU.
- In GATE 2021-style questions, assuming a global variable is shared between two *processes* — each
  process has its own address space.
