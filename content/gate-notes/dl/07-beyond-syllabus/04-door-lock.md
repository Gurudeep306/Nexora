---
id: door-lock
subject: dl
chapter: beyond-syllabus
title: "Everything together: a door lock"
order: 4
prerequisites: [multiplexers, comparators-parity, decoders-encoders, finite-state-machines]
pyq_topics: []
est_minutes: 25
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, circuit and examples. The lock is worked out gate by gate in client/src/motion/chip/lock.ts and compared with a description of the lock without any gates in content/gate-notes/_checks/dl/_lock.py: random codes, random keys, the number of states and the chances of a thief."
  - "The parts are the standard ones of the earlier chapters (multiplexer, equality comparator, synchronous counters, code converter), as in M. M. Mano and M. D. Ciletti, Digital Design."
  - "PYQs: none. The lesson joins what the other chapters teach."
updated: "2026-12-29"
---

*Optional: beyond the core GATE syllabus. Every part of it is in the syllabus.*

A hostel room has a lock with four keys: 0, 1, 2 and 3. The code has three digits. The right three digits open the door. After three wrong tries the lock goes dead, and only the owner can wake it.

You have met every part that this lock needs. In this lesson you put them on one board, type on the keys, and then go inside until you stand in front of a single transistor.

:::why{#why-lock title="Why the parts have to work together" depth="quick"}
- **The problem:** The lock sees one key at a time. Key 1 is right now and wrong a moment later. What is right depends on what was typed before.
- **The obvious way:** Give the lock six switches, set the whole code at once, and compare all six bits.
- **Where it hurts:** A thief can try setting after setting, and nothing counts the tries. A lock that forgets cannot punish.
- **The idea:** Remember two small numbers: how many digits were right, and how many tries were wrong. Each key changes them by one simple rule. All other parts only read them.
:::

:::terms{#terms-lock depth="quick"}
- **S:** the number of right digits so far, in two bits S1 S0.
- **W:** the number of wrong tries so far, in two bits W1 W0.
- **OK:** 1 when the key on the wires is the digit that comes next.
- **OPEN:** 1 when all three digits were right. It pulls the bolt.
- **STOP:** 1 after three wrong tries. It freezes both counters.
- **Clear:** an input that empties a flip-flop at once, without waiting for the clock.
:::

By the end of this lesson you can:

- name the part that does each job in the lock, and the lesson it comes from;
- follow any row of keys by hand, as a table of S and W;
- say why the first design has a short false pulse on OPEN, and how one flip-flop removes it.

## Where this fits

:::table{#parts title="Five blocks, and where you learned them" depth="quick"}
| Block | Its job | What is in it | Lesson |
|:--|:--|:--|:--|
| Next digit | picks the digit that comes next | two 4-to-1 multiplexers with S on the select lines | [Multiplexers](lesson:multiplexers) |
| Same? | compares it with the key | two XNOR gates and an AND | [Comparators](lesson:comparators-parity) |
| Right digits | holds S, and counts on or goes back to 0 | two flip-flops and their next-state gates | [Counter design](lesson:synchronous-counter-design) |
| Wrong tries | holds W, and stops at 3 | two flip-flops and their next-state gates | [State machines](lesson:finite-state-machines) |
| Display | shows how many tries are left | a small code converter for seven segments | [Decoders](lesson:decoders-encoders) |
:::

:::intuition{#picture-lock title="Keep this picture" depth="quick"}
Two people sit behind the door. One counts right digits on two fingers, the other counts wrong tries. The rest are clerks without memory: one looks up the next digit, one compares, one writes the number on the display.
:::

## The lock

Its code is 3 1 2 at the start. The figure types a wrong try first, so that you see both counters move. Touch anything and it is yours.

:::machine{#fig-lock spec="dl-07-lock" depth="quick"}
:::

**Try it:**

- Press 3, 1, 2. Watch “Next digit” move on to the next digit after every right key.
- Press 3 and then 0. The counter of right digits falls back to 0, and the display goes from 3 to 2.
- Make three wrong tries. The display shows E. Now type the right code: nothing moves, because STOP is 1.
- Press “Owner's key”. It uses the clear inputs, so all flip-flops empty without a clock edge.
- Tap a digit of “The code” to change it. No gate changes, only the six bits that the multiplexers read.
- Tap “Right digits”, then a flip-flop in it, then a gate in that. The last picture is a few transistors, and they still switch with your keys.

## How one key travels

1. The key puts its two bits on the wires K1 and K0.
2. S selects the digit that comes next, and it appears at E1 and E0.
3. “Same?” compares E with K. After a few gate times OK stands still.
4. Only then comes the clock edge. Both counters look at OK in the same moment.
5. S and W change, and the display and the door follow.

The order of steps 3 and 4 matters. An edge that comes before OK is still would store a half-finished answer. That is the setup time of [flip-flops](lesson:flip-flops).

:::table{#rules title="What one clock edge does" depth="quick"}
| Before the edge | S becomes | W becomes |
|:--|:--|:--|
| STOP = 1 | stays | stays |
| OPEN = 1 | 0 | 0 |
| OK = 1 | S + 1 | stays |
| OK = 0 | 0 | W + 1 |
:::

Read the table from the top: the first row that fits is the one that counts. The key after an open door only shuts it. It is not taken as the first digit.

::::example{#ex-trace level="easy" title="Seven keys by hand" depth="quick"}
The code is 3 1 2 and both counters are 0. Somebody types 3, 1, 0, 3, 1, 2, 0. What are S and W after each key?

:::step{why="Each time the digit at place S is compared: 3, then 1, then 2."}
Keys 3 and 1 are right, so S goes to 1 and to 2. W stays 0.
:::

:::step{why="The lock now waits for 2."}
Key 0 is wrong: S = 0 and W = 1. The display changes from 3 to 2.
:::

:::step{why="Only an open door sets W back."}
Keys 3, 1, 2 are right: S = 1, 2, 3, while W stays 1. The door opens.
:::

:::step{why="OPEN = 1 is the row that fits now."}
Key 0 shuts the door: S = 0 and W = 0. All three tries are back.
:::

:::answer
**S = 1, 2, 0, 1, 2, 3, 0** and **W = 0, 0, 1, 1, 1, 1, 0.**
:::
::::

## How many states does the lock have?

**Picture it:** a grid with S from 0 to 3 across and W from 0 to 3 down. That is 16 squares, one for each value of the four flip-flops. Which of them can the lock ever enter?

- While W is 0, 1 or 2, S can be anything from 0 to 3. That is 3 × 4 = 12 squares.
- W reaches 3 only by a wrong key, and a wrong key sets S to 0. After that both stand still. That is 1 more square.

**Rule:** the lock has **13 reachable states**. The other three (S = 1, 2 or 3 with W = 3) never occur when it starts from 0.

**Spot it:** “reachable states” asks for less than $2^n$. Start at the reset state and follow every input.

::::example{#ex-bits level="medium" title="Could three flip-flops be enough?" depth="quick"}
The lock uses four flip-flops. Can a cleverer choice of codes for the states save one?

:::step{why="k flip-flops have at most 2 to the power k different contents."}
Three flip-flops hold 8 different states at most.
:::

:::step{why="13 states must be told apart, if no two of them behave the same."}
Any two of the 13 differ: S decides which keys still open the door, W decides how many mistakes are allowed, and both are seen outside.
:::

:::answer
**No.** 8 < 13 ≤ 16, so four flip-flops are the smallest number.
:::
::::

## A spark on the bolt

In the first design an AND gate makes OPEN from S1 and S0. On paper that is perfect. Now look at the second right digit, when S goes from 01 to 10.

- Both flip-flops change at that edge: S1 rises and S0 falls.
- Inside a flip-flop the two outputs do not change in the same moment. The one that rises is a little earlier than the one that falls.
- For one gate time both are 1. The AND gate sees 11 and answers with a short pulse on OPEN.

One digit is still missing, and the bolt already gets a kick. This is the glitch of [gate circuits](lesson:gate-circuit-analysis), and here it would sit on a door.

**Try it:** choose “First design”, press 3 and 1, and watch OPEN in the lines below the board. Then do the same with “OPEN from a flip-flop”.

:::intuition{#cure title="The cure" depth="quick"}
Let gates decide, but let a flip-flop speak. The second design works out one step earlier whether S is about to become 3, and stores that answer at the same edge. The output of a flip-flop changes once per edge and never sparks.
:::

:::table{#two-designs title="What the cure costs" depth="quick"}
| | First design | OPEN from a flip-flop |
|:--|:--|:--|
| OPEN comes from | an AND gate on S1 S0 | its own flip-flop |
| False pulse at 01 → 10 | one gate time | none |
| Gates in the whole lock | 80 | 91 |
| Transistors | 438 | 484 |
:::

STOP is made the same way from W1 and W0, and it sparks too. There it does no harm, because the counters read it only at the clock edge, long after it has settled. **A glitch matters where something listens all the time.**

## How safe is it?

The display helps the owner, but it also helps a thief. It changes at once when a digit is wrong, so the thief learns one digit after the other.

::::example{#ex-thief level="gate" title="The chance of a thief" depth="quick"}
A thief knows nothing about the code, never repeats a mistake, and has three tries before the lock goes dead. For how many of the 64 codes does the door open?

:::step{why="Trying the keys in order, a digit d costs exactly d mistakes: 0, 1, 2 or 3."}
Let a, b, c be the mistakes at the three digits. Each is 0, 1, 2 or 3, and every triple belongs to one code.
:::

:::step{why="The third mistake kills the lock."}
The door opens when a + b + c is at most 2.
:::

:::step{why="Sum 0: one way. Sum 1: three ways. Sum 2: three ways with one 2, three ways with two 1s."}
1 + 3 + 6 = 10.
:::

:::answer
**10 of 64 codes**, about 16 %.
:::
::::

A lock that speaks only after the third digit tells the thief much less. Then each try tests one whole code, and three tries reach only 3 of 64 codes, about 5 %. Most keypads work this way, and they use longer codes.

:::world{#world-lock}
- **Your phone:** after some wrong codes it makes you wait longer and longer. That is a counter of wrong tries.
- **A cash card:** the count of wrong PINs is kept in the chip of the card, so a new machine does not give new tries.
- **Lifts and washing machines:** a small state machine reads keys and sensors, and an output that drives a motor must not spark.
:::

## Practice

:::practice{id="nx-dl-07-04-q01" depth="quick"}
:::

:::practice{id="nx-dl-07-04-q02" depth="quick"}
:::

:::practice{id="nx-dl-07-04-q03" depth="quick"}
:::

:::practice{id="nx-dl-07-04-q04" depth="quick"}
:::

:::practice{id="nx-dl-07-04-q05" depth="quick"}
:::

:::practice{id="nx-dl-07-04-q06" depth="quick"}
:::

## Summary

:::summary{#summary-lock title="The door lock on one card" depth="quick"}
- Two counters remember, S for right digits and W for wrong tries. Everything else only reads them.
- A multiplexer with S on its select lines picks the digit that comes next, and two XNORs and an AND compare it.
- The key must be still before the clock edge. Then both counters move together.
- 13 of the 16 states can be reached, so four flip-flops are needed.
- An output made by gates from several flip-flops can spark. An output from its own flip-flop cannot.
- 91 gates, 484 transistors: a whole machine from the parts of this course.
:::
