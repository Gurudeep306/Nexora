---
id: pipeline-clock
subject: coa
chapter: pipelining
title: The clock of a pipeline
order: 3
prerequisites: [five-stages]
pyq_topics: [coa/pipeline]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cycle is computed by a simulator, and checked by a second one."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 4, and Hennessy and Patterson, Computer Architecture, appendix C."
updated: "2026-12-28"
---

Five friends walk through a narrow gorge, one behind the other. They all keep the same pace. Whose pace? That of the slowest. The fast ones stop and wait at every corner.

The stages of a pipeline are such friends. This lesson turns that into four short calculations: the clock, the time, the speedup, and what it helps to cut a stage in two.

Scope: **GATE 2027**. The most frequent calculation of this chapter. Thirteen past questions use nothing else.

:::why{#why}
- **The problem:** The circuits of the stages do not all need the same time. One needs 5 ns, another 11 ns.
- **The obvious way:** Let every stage hand on its work as soon as it is ready.
- **Where it hurts:** Then a fast stage hands on while the next one is still busy, and overwrites its work.
- **The idea:** One **clock** for all. It ticks only when even the slowest stage is ready and the latch behind it has caught the result.
:::

:::terms{#terms}
- **Delay:** The time the circuits of a stage need.
- **Latch delay:** The time the register behind a stage needs to catch the value.
- **Clock cycle, T:** The time between two ticks. The same for all stages.
- **Clock rate:** Ticks in a second: 1 / T. A cycle of 1 ns gives 1 GHz.
- **Speedup, S:** Old time divided by new time.
- **Throughput:** Finished instructions in a second. In a full pipe: one in each cycle.
:::

:::world{#world}
- **Why chips have many stages:** In the race for gigahertz, stages were cut again and again. The Pentium 4 of 2004 had 31.
- **Why it stopped:** Each cut adds a latch, and each jump throws away more work. Later processors went back to fewer stages.
- **Elsewhere:** On an assembly line the slowest station decides how many cars leave in a day.
:::

## The slowest stage sets the clock

**Picture it:** the walkers in the gorge. Give the fastest one better shoes: nothing changes. Help the slowest: all of them are faster at once.

:::machine{#fig-clock spec="coa-07-clock" depth="quick"}
:::

**Rule:** take the slowest stage and add one latch.

$$T = \max(t_1, t_2, \dots, t_k) + t_{latch}, \qquad f = \frac{1}{T}$$

If the clock is **given** and a stage needs longer than one cycle, that instruction stays there for $\lceil t / T \rceil$ cycles. All cycles after the first are stalls.

::::example{#ex-clock level="easy" title="Clock and frequency" depth="quick"}
Stages of 120, 200 and 150 ps, latch 20 ps. How fast can the clock run?

:::step{why="Only the slowest stage counts."}
$\max(120, 200, 150) = 200$ ps.
:::

:::step{why="Behind it a latch must catch the value."}
$T = 200 + 20 = 220$ ps.
:::

:::step{why="The frequency is one tick per T."}
$f = 1 / 220\text{ ps} = 4.55$ GHz.
:::

:::answer
**4.55 GHz.** The other two delays were not needed.
:::
::::

**Spot it:** “highest clock frequency”, “stage latencies”, “ignoring register delays”.

:::trick{#trick-ratio title="Set the smallest one to 1" depth="quick"}
Only ratios are given? Give one stage a handy number, so that all become whole numbers. The unit cancels, because $f_{new} / f_{old} = T_{old} / T_{new}$.

- **Works when:** no latch delay is given.
- **Fails when:** a latch delay in ns is given. Then you need the real times.
- **Example:** τ1 = 3τ2/4 = 2τ3: take τ3 = 3, then τ1 = 6 and τ2 = 8. Longest: 8.
:::

::::example{#ex-mhz view="row" level="easy" title="From delays to a frequency" adds="1 / ns gives GHz" depth="quick"}
Stages of 4, 2, 5 and 3 ns, latches without delay. What is the highest clock rate?

:::step{why="Everybody waits for the slowest stage."}
$T = 5$ ns.
:::

:::step{why="One tick in 5 ns, and 1 per ns is 1 GHz."}
$1 / 5 = 0.2$ GHz.
:::

:::answer
**200 MHz.**
:::

:::machine{#fig-ex-mhz spec="coa-07-ex-mhz" depth="quick"}
:::
::::

::::example{#ex-ratio view="row" level="medium" title="Only ratios are known" adds="the clock gives the unknown delay back" depth="quick"}
Stage A takes twice as long as B, and C takes 1.5 times as long as B. The pipeline runs at 2 GHz. How long does B take?

:::step{why="A is the slowest, so A is the clock cycle."}
$T = 1 / 2\text{ GHz} = 0.5$ ns.
:::

:::step{why="B is half of A."}
$0.25$ ns.
:::

:::answer
**0.25 ns.**
:::

:::machine{#fig-ex-ratio spec="coa-07-ex-ratio" depth="quick"}
:::
::::

::::example{#ex-fixed view="row" level="gate" title="A clock that is too fast" adds="rounding up when the clock is given" depth="quick"}
The clock is 2 ns. A division needs 4.4 ns in EX, and there are 10 of them in a program. How many stall cycles do they cause?

:::step{why="It cannot leave in the middle of a cycle."}
$\lceil 4.4 / 2 \rceil = 3$ cycles in EX.
:::

:::step{why="One cycle in EX is normal."}
$3 - 1 = 2$ stalls each.
:::

:::answer
$10 \times 2 = $ **20** stall cycles.
:::
::::

:::pyq{id="cse-2014-3-cs-9" view="row" title="Which processor has the fastest clock?" tests="fig-clock,ex-mhz" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-33" view="row" title="Split the longest of three stages" tests="trick-ratio,ex-ratio" depth="quick"}
:::
:::pyq{id="cse-2026-1-cs-50" view="row" title="Stalls because EX takes too long" tests="ex-fixed" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q01" view="row" title="From picoseconds to gigahertz" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q02" view="row" title="A clock of 2 ns" depth="quick"}
:::

## Time for n instructions

**Picture it:** a train passes a signal. First the engine must arrive. After that, one wagon follows the other.

:::machine{#fig-time spec="coa-07-time" depth="quick"}
:::

**Rule:** count the cycles first, then multiply by the clock.

$$t = \big(k + (n - 1)\big) \cdot T$$

::::example{#ex-time level="easy" title="500 instructions" depth="quick"}
Stages of 70, 90, 60 and 80 ns, latch 10 ns. How long do 500 instructions take?

:::step{why="The clock waits for the slowest stage and its latch."}
$T = 90 + 10 = 100$ ns.
:::

:::step{why="4 cycles for the first, 1 for each other."}
$4 + 499 = 503$ cycles.
:::

:::step{why="Every cycle is as long as the clock says."}
$503 \times 100 = 50\,300$ ns.
:::

:::answer
**50.3 µs.**
:::
::::

**Spot it:** “total time to execute n instructions”, “process 1000 data items”, “how much time is saved”.

:::trick{#trick-bign title="n + k − 1, in one line" depth="quick"}
Write $(n + k - 1) \times (\max + latch)$ at once. For a quick check: $n \times T$ must be just below the answer.

- **Works when:** nobody waits.
- **Fails when:** stalls are given. Then add their cycles inside the bracket.
- **Example:** n = 1000, k = 4, T = 165 ns: a little above 165 µs, so 165.5 and not 160.5.
:::

::::example{#ex-fifty view="row" level="easy" title="Fifty instructions" adds="the plain rule" depth="quick"}
Stages of 2, 1, 2 and 1.5 ns, no latch delay. How long do 50 instructions take?

:::step{why="The slowest stage needs 2 ns."}
$T = 2$ ns.
:::

:::step{why="4 cycles for the first, 1 for each of the other 49."}
$4 + 49 = 53$ cycles.
:::

:::answer
$53 \times 2 = $ **106 ns.**
:::

:::machine{#fig-ex-fifty spec="coa-07-ex-fifty" depth="quick"}
:::
::::

::::example{#ex-designs view="row" level="medium" title="Two designs" adds="more stages lose for few instructions and win for many" depth="quick"}
A has 4 stages of 5 ns, B has 6 stages of 4 ns. Which is faster for 1 instruction, and which for 20?

:::step{why="A single instruction needs k cycles."}
For 1: A: 20 ns. B: 24 ns.
:::

:::step{why="Every further instruction adds one cycle."}
For 20: A: $23 \times 5 = 115$ ns. B: $25 \times 4 = 100$ ns.
:::

:::answer
**A** for one, **B** for twenty.
:::

:::machine{#fig-ex-designs spec="coa-07-ex-designs" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="gate" title="Backwards" adds="from the time to the number of instructions" depth="quick"}
A pipeline with 5 stages and a clock of 3 ns worked for 342 ns without a stall. How many instructions were there?

:::step{why="Each cycle takes 3 ns."}
$342 / 3 = 114$ cycles.
:::

:::step{why="The time is k + n − 1 cycles, and k − 1 is 4."}
$n = 114 - 4 = 110$.
:::

:::answer
**110** instructions.
:::
::::

:::pyq{id="cse-2004-cs-69" view="row" title="1000 data items" tests="fig-time,trick-bign" depth="quick"}
:::
:::pyq{id="it-2005-cs-44" view="row" title="Time saved by a longer pipe" tests="ex-designs" depth="quick"}
:::
:::pyq{id="cse-2021-1-cs-53" view="row" title="100 instructions, latches of 5 ns" tests="fig-time,trick-bign" depth="quick"}
:::
:::pyq{id="cse-2023-cs-23" view="row" title="100 instructions, 3 stages" tests="ex-fifty" depth="quick"}
:::
:::pyq{id="cse-2025-2-cs-46" view="row" title="1000 instructions in microseconds" tests="trick-bign" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q03" view="row" title="200 instructions" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q04" view="row" title="From how many on is it worth it?" depth="quick"}
:::

## Speedup against the old machine

**Picture it:** two rulers of time, one above the other. On the upper one the instructions stand in a row, on the lower one they overlap. How often does the lower one fit into the upper one?

:::machine{#fig-speedup spec="coa-07-speedup" depth="quick"}
:::

**Rule:** always time by time.

$$S = \frac{n \cdot t_{old}}{(k + n - 1) \cdot T} \quad\longrightarrow\quad \frac{t_{old}}{T} \text{ for very large } n$$

Without a pipeline nothing has to be caught in between: $t_{old}$ is the **sum** of the delays, without latches. If the question gives another old time, take that.

::::example{#ex-speedup level="easy" title="In the long run" depth="quick"}
Stages of 10, 12, 14 and 8 ns, latch 2 ns. How many times as fast is the pipeline for a very long program?

:::step{why="Old: the delays in a row."}
$10 + 12 + 14 + 8 = 44$ ns.
:::

:::step{why="New: one instruction in every cycle."}
$T = 14 + 2 = 16$ ns.
:::

:::answer
$44 / 16 = $ **2.75**, although there are 4 stages.
:::
::::

**Spot it:** “asymptotic speedup”, “in steady state”, “large number of instructions”: use the short form.

:::trick{#trick-longrun title="Old instruction by new cycle" depth="quick"}
For a long run: time of **one instruction** on the old machine, divided by **one cycle** of the new one. Nothing else.

- **Works when:** n is very large and nobody waits.
- **Fails when:** n is small and given, or there are stalls.
- **Example:** 12 cycles before, slowest stage 6 cycles: S = 12 / 6 = 2.
:::

::::example{#ex-ideal view="row" level="easy" title="Five even stages" adds="the number of stages is the limit" depth="quick"}
Five stages of 2 ns, no latches. What is the speedup for 10 instructions, and for very many?

:::step{why="The first cycles, in which the pipe fills, still count."}
For 10: $10 \times 10 = 100$ ns against $14 \times 2 = 28$ ns.
:::

:::step{why="In a long run they do not count any more."}
For very many: $10 / 2 = 5$.
:::

:::answer
**3.57** for ten, **5** for very many. 5 is never passed.
:::

:::machine{#fig-ex-ideal spec="coa-07-ex-ideal" depth="quick"}
:::
::::

::::example{#ex-own view="row" level="medium" title="The old machine has its own clock" adds="the old time is given, not the sum" depth="quick"}
The old processor needs 8 cycles of 1 ns for each instruction. The pipeline runs with a cycle of 1.25 ns. What is the speedup in the long run?

:::step{why="An old instruction needs 8 cycles, each 1 ns long."}
Old: $8 \times 1 = 8$ ns.
:::

:::step{why="In the new machine one instruction leaves in every cycle."}
New: $1.25$ ns.
:::

:::answer
$8 / 1.25 = $ **6.4**. Compare times, never cycles.
:::
::::

::::example{#ex-lost view="row" level="gate" title="One fat stage" adds="uneven stages eat the speedup" depth="quick"}
Stages of 2, 2, 9 and 2 ns, latch 1 ns. What is left of a possible speedup of 4?

:::step{why="Without a pipeline the delays follow each other."}
$2 + 2 + 9 + 2 = 15$ ns.
:::

:::step{why="The fat stage sets the clock for all four."}
$9 + 1 = 10$ ns.
:::

:::answer
Only **1.5**. The nine nanoseconds hold up everybody.
:::

:::machine{#fig-ex-lost spec="coa-07-ex-lost" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-6" view="row" title="Twelve cycles against six stages" tests="trick-longrun" depth="quick"}
:::
:::pyq{id="it-2008-it-40" view="row" title="A 100 MHz processor gets a pipeline" tests="trick-longrun,ex-own" depth="quick"}
:::
:::pyq{id="cse-2011-cs-41" view="row" title="Four stages from a figure" tests="fig-speedup,trick-longrun" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q05" view="row" title="From 125 MHz to a pipeline" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q06" view="row" title="Speedup for 20 instructions" depth="quick"}
:::

## Split the slowest stage

**Picture it:** at the airport one desk checks passport and bag, and the queue is long. Put two people there, one for each. Now the desk behind them is the slowest.

:::machine{#fig-split spec="coa-07-split" depth="quick"}
:::

**Rule:** throughput grows by

$$\frac{T_{old}}{T_{new}} - 1$$

$T_{new}$ follows the **next** slowest stage. That can be one of the two pieces, or another stage.

::::example{#ex-split level="easy" title="Two equal pieces" depth="quick"}
Stages of 10, 6 and 4 ns, no latches. The first is cut into two halves. By how much does throughput rise?

:::step{why="The first stage is the slowest."}
Before: $T = 10$ ns.
:::

:::step{why="Now the old second stage is the slowest."}
After: 5, 5, 6, 4, so $T = 6$ ns.
:::

:::step{why="One instruction per cycle, both times."}
$10 / 6 - 1 = 0.667$.
:::

:::answer
By **66.7 %**, not by 100 %.
:::
::::

**Spot it:** “is replaced with two stages”, “throughput increase in percent”.

:::trick{#trick-gain title="Old by new, minus one" depth="quick"}
Write down only the two largest numbers, before and after. Throughput: $T_{old} / T_{new} - 1$.

- **Works when:** one instruction leaves in every cycle, before and after.
- **Fails when:** the question asks how much **time** is saved. That is $1 - T_{new} / T_{old}$, a smaller number.
- **Example:** 800 ps becomes 600 ps: throughput +33.3 %, time −25 %.
:::

::::example{#ex-wrong view="row" level="easy" title="The wrong stage" adds="a cut elsewhere wins nothing" depth="quick"}
Stages of 8, 5, 4 and 3 ns. The second is cut into two halves. What is won?

:::step{why="The slowest is still there."}
$T = 8$ ns, as before.
:::

:::answer
**Nothing.** One instruction even takes a cycle longer: 40 instead of 32 ns.
:::

:::machine{#fig-ex-wrong spec="coa-07-ex-wrong" depth="quick"}
:::
::::

::::example{#ex-twins view="row" level="medium" title="Two slowest stages" adds="with twins you must cut both" depth="quick"}
Stages of 9, 9 and 4 ns. What happens if only the first is halved, and what if both are?

:::step{why="The second stage still needs 9 ns."}
Only the first cut: 4.5, 4.5, 9, 4: $T = 9$ ns.
:::

:::step{why="Now nobody needs more than half of it."}
Both cut: 4.5 four times, and 4: $T = 4.5$ ns.
:::

:::answer
One cut: **nothing**. Two cuts: **twice** the throughput.
:::

:::machine{#fig-ex-twins spec="coa-07-ex-twins" depth="quick"}
:::
::::

::::example{#ex-target view="row" level="gate" title="Reach a clock" adds="how many stages are needed for a given clock?" depth="quick"}
Stages of 8, 5, 4 and 3 ns, no latches. Each can be cut into equal pieces. How many stages are needed for a clock of 4 ns?

:::step{why="Each stage needs enough pieces of at most 4 ns."}
$\lceil 8/4 \rceil + \lceil 5/4 \rceil + \lceil 4/4 \rceil + \lceil 3/4 \rceil$
:::

:::step{why="Round up: a piece cannot be shared between two stages."}
$2 + 2 + 1 + 1 = 6$.
:::

:::answer
**6** stages, and twice the throughput of before.
:::
::::

:::pyq{id="cse-2016-1-cs-32" view="row" title="800 ps become 600 and 350" tests="fig-split,trick-gain" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-50" view="row" title="A naive and an efficient pipeline" tests="fig-split,trick-bign" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q07" view="row" title="900 ps become 500 and 450" depth="quick"}
:::
:::practice{id="nx-coa-07-03-q08" view="row" title="Which cut helps?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-avg title="The average is not the clock" depth="quick"}
Not the sum divided by k, and not the most frequent delay. The **slowest**, plus one latch.
:::

:::trap{#trap-oldlatch title="Latches on the old machine" depth="quick"}
Without a pipeline there are no latches between the steps. Add none to the old time.
:::

:::summary{#summary}
- $T = \max(t_i) + t_{latch}$, and $f = 1/T$.
- $t = (k + n - 1) \cdot T$.
- Speedup in the long run: time of one old instruction divided by T. At most k.
- A cut helps only in the slowest stage, and only down to the next slowest.
- With a given clock a stage takes $\lceil t/T \rceil$ cycles, and all but one of them are stalls.
:::

Next: [When a stage takes several cycles](lesson:uneven-stages).
