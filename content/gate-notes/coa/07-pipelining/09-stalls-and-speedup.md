---
id: stalls-and-speedup
subject: coa
chapter: pipelining
title: Stalls and the real speedup
order: 9
prerequisites: [branch-hazards]
pyq_topics: [coa/pipeline]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cycle is computed by a simulator, and checked by a second one."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 4, and Hennessy and Patterson, Computer Architecture, appendix C."
updated: "2026-12-28"
---

A new road is opened. The sign says 120 km/h. You drive it once: two traffic lights, one roadworks, and the clock says 70. Which of the two numbers do you tell your friends?

A pipeline has a sign too: one instruction per cycle. This lesson works out what is left of it, and whether the new machine is really faster than the old one.

Scope: **GATE 2027**. The usual last question of this topic, with two marks.

:::why{#why}
- **The problem:** Five stages promise a speedup of 5. Real programs wait for values, for branches and for memory.
- **The obvious way:** Draw the whole program in a space-time diagram and count.
- **Where it hurts:** A real program runs billions of instructions. Nobody can draw that.
- **The idea:** Do not draw, **average**. Every instruction costs 1 cycle, plus its share of the lost ones.
:::

:::terms{#terms}
- **CPI:** Cycles per instruction, on average over the program.
- **Ideal CPI:** 1 for a simple pipeline: one instruction leaves in every cycle.
- **Stall cycles:** Cycles in which no instruction leaves the pipe.
- **Overhead:** Time that only the pipeline needs, such as latches. It makes the clock slower.
- **Speedup:** Old time divided by new time, for the same program.
:::

:::world{#world}
- **Data sheets:** A processor with more gigahertz can be slower than another one: its stalls cost more cycles.
- **Measuring:** Processors count cycles and finished instructions themselves. Tools read these counters and print the CPI, or its inverse, IPC.
- **Several at once:** Large processors finish several instructions in a cycle, so their CPI can fall below 1.
:::

## The CPI with stalls

**Picture it:** a hundred friends share a bill. Most of them ate one dish. A few had an expensive dessert. Divide by a hundred, and everybody pays a little of the dessert.

:::machine{#fig-cpi spec="coa-07-cpi" depth="quick"}
:::

**Rule:** for each cause multiply how often by how much, and add.

$$\text{CPI} = 1 + \sum (\text{share}) \times (\text{lost cycles})$$

With equal stages, free latches and so the same clock as before, the speedup is

$$S = \frac{k}{\text{CPI}}$$

::::example{#ex-cpi level="easy" title="LOADs and branches" depth="quick"}
30 % of the instructions are LOADs, and 40 % of these are directly followed by a user, which costs 1 cycle. 20 % are branches with 2 lost cycles each. What is the CPI?

:::step{why="Only 40 % of the 30 % pay."}
LOAD: $0.3 \times 0.4 \times 1 = 0.12$.
:::

:::step{why="All branches pay."}
Branches: $0.2 \times 2 = 0.4$.
:::

:::step{why="Every instruction needs its own cycle."}
$1 + 0.12 + 0.4 = 1.52$.
:::

:::answer
CPI **1.52.**
:::
::::

**Spot it:** “x % of the instructions incur y stall cycles”, “perfectly balanced”, “no cycle-time overhead”.

:::trick{#trick-hundred title="Take 100 instructions" depth="quick"}
Work with 100 instructions and whole numbers: 100 cycles for the work, plus the lost ones. Divide by 100 at the end.

- **Works when:** the shares are given in percent of **all** instructions.
- **Fails when:** a share is a part of a part, such as “5 % of the memory instructions”. Then first work out how many of the 100 that are.
- **Example:** 30 memory instructions, 5 % of them miss: 1.5 misses. At 50 cycles: 75 lost cycles.
:::

::::example{#ex-parts view="row" level="easy" title="Two causes" adds="causes are added" depth="quick"}
10 % of the instructions wait 1 cycle for a loaded value, and 20 % are branches with 2 lost cycles. What is the CPI, and what is the speedup with 5 equal stages?

:::step{why="For 100 instructions: 10 cycles for values."}
100 + 10.
:::

:::step{why="And 40 for branches."}
150 cycles, so CPI 1.5.
:::

:::step{why="The old machine needs 5 cycles each."}
$5 / 1.5 = 3.33$.
:::

:::answer
CPI **1.5**, speedup **3.33**.
:::

:::machine{#fig-ex-parts spec="coa-07-ex-parts" depth="quick"}
:::
::::

::::example{#ex-misses view="row" level="medium" title="Rare, but expensive" adds="a small share with a large price can weigh most" depth="quick"}
40 % of the instructions use data memory, and 5 % of these miss the cache. A miss costs 40 cycles. What is the CPI?

:::step{why="A part of a part."}
$0.4 \times 0.05 = 0.02$: two in a hundred.
:::

:::step{why="Each costs 40 cycles."}
$0.02 \times 40 = 0.8$.
:::

:::answer
**1.8**. Two instructions in a hundred nearly double the time.
:::

:::machine{#fig-ex-misses spec="coa-07-ex-misses" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="gate" title="From the speedup to the stalls" adds="the same rule read backwards" depth="quick"}
A pipeline with 6 equal stages reaches a speedup of 4. Every stall costs 2 cycles. Which share of the instructions stalls?

:::step{why="Speedup is k by CPI."}
CPI $= 6 / 4 = 1.5$.
:::

:::step{why="What is above 1 was lost."}
$0.5$ cycles for each instruction.
:::

:::step{why="Each stall costs 2."}
$0.5 / 2 = 0.25$.
:::

:::answer
**25 %.**
:::
::::

:::pyq{id="cse-2014-1-cs-43" view="row" title="Six stages, a quarter waits" tests="fig-cpi,ex-back" depth="quick"}
:::
:::pyq{id="cse-2020-cs-43" view="row" title="Cache misses and branches" tests="trick-hundred,ex-misses" depth="quick"}
:::
:::practice{id="nx-coa-07-09-q01" view="row" title="LOAD, branch, and only some pay" depth="quick"}
:::
:::practice{id="nx-coa-07-09-q02" view="row" title="Eight stages" depth="quick"}
:::

## Old machine against new

**Picture it:** two workers are paid by the hour. One needs four long hours, the other six short ones. Who is cheaper? You cannot say before you know how long an hour is.

:::machine{#fig-compare spec="coa-07-compare" depth="quick"}
:::

**Rule:** work out the time of **one instruction** on each machine, then divide.

$$t = \text{CPI} \times T = \frac{\text{CPI}}{f}, \qquad S = \frac{t_{old}}{t_{new}} = \frac{\text{CPI}_{old}}{\text{CPI}_{new}} \times \frac{f_{new}}{f_{old}}$$

::::example{#ex-compare level="easy" title="Two machines" depth="quick"}
Old: 3 GHz, 6 cycles for each instruction. New: a pipeline at 2.5 GHz, 25 % of the instructions stall for 1 cycle. What is the speedup?

:::step{why="Old: cycles by gigahertz gives ns."}
$6 / 3 = 2$ ns.
:::

:::step{why="New: first the CPI, then the time."}
CPI 1.25, and $1.25 / 2.5 = 0.5$ ns.
:::

:::step{why="Time by time."}
$2 / 0.5 = 4$.
:::

:::answer
**4** times as fast.
:::
::::

**Spot it:** two frequencies in one question. Then never divide the cycles alone.

:::trick{#trick-ghz title="Cycles by GHz is ns" depth="quick"}
On each side write cycles over GHz. That is the time of one instruction in ns. Then divide old by new.

- **Works when:** frequencies are in GHz, and both machines run the same instructions.
- **Fails when:** the new machine needs **another number** of instructions. Then multiply each side by its number first.
- **Example:** old 4 / 2.5 = 1.6 ns, new 1 / 2 = 0.5 ns: S = 3.2.
:::

::::example{#ex-sameclock view="row" level="easy" title="The same clock" adds="then the cycles are enough" depth="quick"}
Both machines run at 2 GHz. Old: 4 cycles each. New: a pipeline, 25 % of the instructions wait 1 cycle. What is the speedup?

:::step{why="The clocks cancel."}
$4 / 1.25$.
:::

:::answer
**3.2.**
:::

:::machine{#fig-ex-sameclock spec="coa-07-ex-sameclock" depth="quick"}
:::
::::

::::example{#ex-ownclock view="row" level="medium" title="Two clocks" adds="the slower clock eats a part of the gain" depth="quick"}
Old: 2.5 GHz, 5 cycles. New: 2 GHz, 30 % of the instructions wait 2 cycles. What is the speedup?

:::step{why="Old time."}
$5 / 2.5 = 2$ ns.
:::

:::step{why="CPI $1 + 0.3 \times 2 = 1.6$."}
$1.6 / 2 = 0.8$ ns.
:::

:::answer
$2 / 0.8 = $ **2.5**. The cycles alone would give 3.125.
:::

:::machine{#fig-ex-ownclock spec="coa-07-ex-ownclock" depth="quick"}
:::
::::

::::example{#ex-deeper view="row" level="gate" title="More stages, less speed" adds="a higher clock can lose" depth="quick"}
P: 5 stages, 2 GHz, CPI 1.3. Q: 9 stages, 3 GHz, CPI 2.1, because its branches are decided later. Which is faster?

:::step{why="Time of one instruction on P."}
$1.3 / 2 = 0.65$ ns.
:::

:::step{why="Time on Q."}
$2.1 / 3 = 0.70$ ns.
:::

:::answer
**P**, although Q has 50 % more gigahertz.
:::
::::

:::pyq{id="cse-2015-1-cs-38" view="row" title="2.5 GHz becomes 2 GHz" tests="trick-ghz" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-48" view="row" title="Two kinds of stalls, one clock" tests="ex-sameclock,trick-hundred" depth="quick"}
:::
:::pyq{id="cse-2026-2-cs-47" view="row" title="1.6 GHz becomes 1.2 GHz" tests="trick-ghz,ex-ownclock" depth="quick"}
:::
:::practice{id="nx-coa-07-09-q03" view="row" title="2.4 GHz against 2 GHz" depth="quick"}
:::
:::practice{id="nx-coa-07-09-q04" view="row" title="How many stalls are allowed?" depth="quick"}
:::
:::practice{id="nx-coa-07-09-q05" view="row" title="Five stages or ten?" depth="quick"}
:::

## The whole chapter in one run

Four lines of a program, from the first overlap to the final speedup. Press Play, or jump to an act.

:::machine{#fig-scene spec="coa-07-scene" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-cycles title="Cycles divided by cycles" depth="quick"}
Only right when both clocks are the same.
:::

:::trap{#trap-one title="The 1 is forgotten" depth="quick"}
0.2 · 2 + 0.2 · 3 = 1 are only the **lost** cycles. The instruction itself needs one more: CPI 2.
:::

:::summary{#summary}
- CPI = 1 + sum of (share × lost cycles).
- Equal stages and the same clock: S = k / CPI.
- Different clocks: time = CPI / f on each side, then divide.
- A part of a part: multiply both shares.
- More stages give a faster clock and more lost cycles.
:::

Go back to [Why instructions overlap](lesson:why-overlap) and look at the washing day once more. Now you know everything that can stop the line.
