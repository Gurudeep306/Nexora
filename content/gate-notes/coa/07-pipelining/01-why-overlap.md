---
id: why-overlap
subject: coa
chapter: pipelining
title: Why instructions overlap
order: 1
prerequisites: [instruction-cycle]
pyq_topics: [coa/pipeline]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cycle is computed by a simulator, and checked by a second one."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 4, and Hennessy and Patterson, Computer Architecture, appendix C."
updated: "2026-12-28"
---

Four baskets of dirty washing, one washer, one dryer, one table to fold on. Do you wait until the first basket lies folded in the cupboard before you wash the second? Nobody does that.
A processor that finishes each instruction before it fetches the next one does exactly that.

You know the cycle of one instruction: fetch, decode, execute. This lesson lets the next instruction begin while the last one is still on its way. The whole chapter is about what that wins, and what gets in the way.

Scope: **GATE 2027**. Pipelining is one of the largest topics of this subject.

:::why{#why}
- **The problem:** A program of a billion instructions, each with five steps of 1 ns. One after another that takes 5 seconds.
- **The obvious way:** Make every step faster. But a step is electricity running through gates, and that has a limit.
- **Where it hurts:** While one instruction is being calculated, the part that fetches has nothing to do. At every moment four of the five parts stand idle.
- **The idea:** Let all parts work at once, each on **another** instruction. Then one instruction is ready every nanosecond, and the program takes about 1 second.
:::

:::terms{#terms}
- **Stage:** One step of the work, with its own part of the processor.
- **Pipeline:** The stages in a row. An instruction enters at one end and leaves at the other.
- **Latency:** The time from the start of one instruction to its end.
- **Throughput:** How many instructions are finished in a second.
- **Stall:** A cycle in which an instruction has to stand still. Also called a bubble.
- **Hazard:** A reason why the next instruction cannot go on in the next cycle.
:::

## Washing day

Each basket needs four steps, and each step takes one hour. Press Play, then add a basket.

:::machine{#fig-laundry spec="coa-07-laundry" depth="quick"}
:::

- The first basket is **not** ready any earlier. It still needs four hours.
- After it, one basket is ready **every** hour.
- Nothing works faster than before. Only the idle hours are gone.

The same thing with instructions. Now you can also choose how many stages the pipe has.

:::machine{#fig-overlap spec="coa-07-overlap" depth="quick"}
:::
:::intuition{#picture title="Keep this picture" depth="quick"}
A pipeline is a line of people handing buckets on. Each bucket takes as long as before to reach the fire. But a bucket arrives with every step, and not only when the last one is empty.
:::

:::world{#world}
- **An old idea:** The IBM 7030 of 1961 already overlapped its instructions. Today even the small Arm Cortex-M0+ in cheap devices has a pipeline of 2 stages.
- **Your laptop:** Large processors use well over ten stages, and take in several instructions in one cycle.
- **Outside computers:** A car factory does not build one car faster than a workshop. It finishes one every minute.
- **When it is not worth it:** A line that must be emptied all the time wins little. Programs full of jumps come close to that.
:::

## Is one instruction faster?

**Picture it:** you alone at the bucket line. Your one bucket passes every hand, and each person adds a moment for taking and giving. Carrying it yourself would have been quicker.

- All stages wait for the same clock, so a quick stage takes as long as the slowest.
- Between two stages a register, the **latch**, keeps the value. It costs time too.

:::machine{#fig-one spec="coa-07-one" depth="quick"}
:::

**Rule:** for a single instruction, time in the pipeline $\ge$ time without it. They are equal only when all stages take the same time and latches cost nothing.

::::example{#ex-latency level="easy" title="Slower and faster at once" depth="quick"}
Without a pipeline an instruction takes 20 ns. The pipeline has 4 stages with a clock of 6 ns. Compare one instruction, and compare what comes out in a long run.

:::step{why="One instruction needs every stage, one cycle each."}
$4 \times 6 = 24$ ns. That is 4 ns **more** than before.
:::

:::step{why="In a long run, one instruction leaves in every cycle."}
One every 6 ns, against one every 20 ns.
:::

:::answer
One instruction: **slower**, 24 against 20 ns. A long program: about $20 / 6 = 3.3$ times **faster**.
:::
::::

**Spot it:** “time taken for a **single** instruction”, “latency”, “why does prefetching speed it up”. Ask first: one instruction, or many?

:::trick{#trick-one title="One or many?" depth="quick"}
Underline the word that counts. **One** instruction, latency, execution time of an instruction: the pipeline does not help. **Program**, throughput, rate, many instructions: it does.

- **Works when:** both machines are built from the same circuits.
- **Fails when:** the new machine also has faster circuits. Then compute both times.
- **Example:** “T1 on a pipelined, T2 on an identical non-pipelined CPU”: one instruction, so T1 ≥ T2.
:::

::::example{#ex-one view="row" level="easy" title="Uneven stages" adds="the clock and the latch both make one instruction longer" depth="quick"}
Stages of 4, 3, 5 and 4 ns, and a latch of 1 ns. How long does one instruction take, without and with the pipeline?

:::step{why="Without a pipeline the steps simply follow each other."}
$4 + 3 + 5 + 4 = 16$ ns.
:::

:::step{why="Every stage gets the time of the slowest, plus the latch."}
$4 \times (5 + 1) = 24$ ns.
:::

:::answer
**16 ns** without, **24 ns** with the pipeline.
:::

:::machine{#fig-ex-one spec="coa-07-ex-one" depth="quick"}
:::
::::

::::example{#ex-five view="row" level="medium" title="Where is the gain?" adds="count what comes out, not what goes in" depth="quick"}
Three stages of one cycle each. After how many cycles are 5 instructions finished, and how many would it be without overlap?

:::step{why="The first one passes all three stages."}
3 cycles.
:::

:::step{why="Each of the other four comes out one cycle later."}
$3 + 4 = 7$ cycles.
:::

:::step{why="Without overlap each needs three cycles of its own."}
$5 \times 3 = 15$ cycles.
:::

:::answer
**7** instead of **15** cycles, although no instruction is faster.
:::

:::machine{#fig-ex-five spec="coa-07-ex-five" depth="quick"}
:::
::::

::::example{#ex-equal view="row" level="gate" title="When are both equal?" adds="the only case without a loss" depth="quick"}
Six stages of 2 ns, latches without delay. Is one instruction slower in the pipeline?

:::step{why="All stages are equal, so nobody waits for a slower one."}
The clock is 2 ns.
:::

:::step{why="Both ways need the same twelve nanoseconds."}
$6 \times 2 = 12$ ns, and the steps in a row are $2+2+2+2+2+2 = 12$ ns.
:::

:::answer
**No, it is equal.** That is why the right statement is “T1 ≥ T2” and not “T1 > T2”.
:::
::::

:::pyq{id="cse-2000-a-1-8" view="row" title="One instruction, two CPUs" tests="fig-one,trick-one" depth="quick"}
:::
:::pyq{id="cse-1992-a-1-iv" view="row" title="Why an instruction buffer helps" tests="fig-overlap" depth="quick"}
:::
:::practice{id="nx-coa-07-01-q01" view="row" title="One instruction on both machines" depth="quick"}
:::
:::practice{id="nx-coa-07-01-q02" view="row" title="What does a longer pipe change?" depth="quick"}
:::
:::practice{id="nx-coa-07-01-q03" view="row" title="After how many cycles?" depth="quick"}
:::

## What spoils it?

**Picture it:** in the bucket line one person is slow, or two reach for the same bucket, or somebody waits for a bucket that has not been filled yet. One stops, and everybody behind has to stop too.

:::machine{#fig-spoils spec="coa-07-spoils" depth="quick"}
:::

**Rule:** a pipeline reaches one instruction per cycle only if none of these happen:

| Name | What goes wrong | Lesson |
|---|---|---|
| uneven stages | the clock follows the slowest one | 3 and 4 |
| **structural hazard** | two instructions want the same part in one cycle | 5 |
| **data hazard** | a value is needed before it is ready | 6 and 7 |
| **control hazard** | after a jump, the next instruction is not known yet | 8 |

::::example{#ex-name level="easy" title="Name the cause" depth="quick"}
`LOAD R1, 4(R2)` is followed by three instructions. Code and data lie in one memory with one door. What happens in cycle 4?

:::step{why="In cycle 4 the LOAD is in its fourth stage."}
It reads its **data** from memory.
:::

:::step{why="In the same cycle the fourth instruction would be fetched."}
It wants to read its **code** from the same memory.
:::

:::answer
A **structural hazard**: one part, two users. The fetch waits one cycle.
:::
::::

**Spot it:** “which of these can cause a hazard”, “performance suffers if”. Nearly always every listed cause is a real one.

:::trick{#trick-three title="Part, value, or way" depth="quick"}
Ask three questions. Do two want the same **part**? Does one wait for a **value**? Is the **way** not known yet? Structural, data, control.

- **Works when:** the instructions overlap in time.
- **Fails when:** the two are so far apart that they never meet in the pipe. Then there is a dependence, but no hazard.
- **Example:** “instruction j + 1 uses the result of j” is a value: data hazard.
:::

::::example{#ex-hole view="row" level="easy" title="A slow stage" adds="a long stage stops those behind it, even without any dependence" depth="quick"}
MUL needs 3 cycles in EX, all others 1. The three instructions share no register. When does the last one leave?

:::step{why="ADD has met nobody."}
ADD leaves in cycle 5.
:::

:::step{why="MUL stays in EX in cycles 4, 5 and 6."}
It leaves in cycle 8.
:::

:::step{why="EX is taken until cycle 6, so SUB enters it in cycle 7."}
SUB leaves in cycle 9.
:::

:::answer
In cycle **9** instead of 7. Two cycles are lost, and SUB did nothing wrong.
:::

:::machine{#fig-ex-hole spec="coa-07-ex-hole" depth="quick"}
:::
::::

::::example{#ex-dependence view="row" level="medium" title="A dependence without a hazard" adds="distance decides whether a dependence hurts" depth="quick"}
I1 writes R1, and I9 reads R1. The pipeline has 5 stages. Is this a hazard?

:::step{why="I1 needs five cycles."}
R1 is written in cycle 5.
:::

:::step{why="I9 is fetched in cycle 9."}
I1 left the pipe long ago.
:::

:::answer
**No.** There is a dependence, but the value is ready long before it is read.
:::
::::

::::example{#ex-twice view="row" level="gate" title="Two causes at once" adds="causes add up" depth="quick"}
A branch reads R1, which the line before it writes. There is no forwarding, and the branch is decided in EX. How many cycles are lost in all three lines?

:::step{why="R1 is written in cycle 5. The branch may read it in the same cycle."}
ID of the branch comes in cycle 5 instead of 3: 2 cycles.
:::

:::step{why="The next line is fetched after EX of the branch, in cycle 6."}
It is fetched in cycle 7. Without the second hazard it would have been 5.
:::

:::answer
**4 cycles**: 2 for the value and 2 for the branch.
:::

:::machine{#fig-ex-twice spec="coa-07-ex-twice" depth="quick"}
:::
::::

:::pyq{id="cse-2002-a-31" view="row" title="What makes a pipeline slower?" tests="fig-spoils,trick-three" depth="quick"}
:::
:::practice{id="nx-coa-07-01-q04" view="row" title="Name three hazards" depth="quick"}
:::
:::practice{id="nx-coa-07-01-q05" view="row" title="Which pair is a hazard?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-latency title="“Pipelining makes instructions faster”" depth="quick"}
It makes **programs** faster. One instruction takes at least as long as before, mostly longer.
:::

:::trap{#trap-first title="The first one is not free" depth="quick"}
One instruction per cycle is true only when the pipe is full. The first instruction still needs all k cycles.
:::

:::summary{#summary}
- A pipeline lets every stage work on another instruction in each cycle.
- One instruction gets no faster. Throughput rises.
- n instructions through k stages: $k + (n-1)$ cycles instead of $n \cdot k$.
- For very many instructions the gain comes close to k, never above it.
- Structural hazard: one part, two users. Data hazard: a value not ready. Control hazard: the way not known.
:::

Next: [The five stages](lesson:five-stages).
