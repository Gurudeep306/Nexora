---
id: clock-and-cpi
subject: coa
chapter: performance
title: Clock, CPI and time
order: 1
prerequisites: [program-runs]
pyq_topics: [coa/perf]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every bar is worked out from the numbers you set."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 1 (Performance), and Hamacher, Vranesic and Zaky, Computer Organization, chapter 1."
  - "Past questions: GATE CSE 2004, 2014, 2024 and 2025, with their official keys where one exists."
updated: "2026-12-28"
---

Two laptops lie in the shop. One says 3 GHz, the other 2 GHz. **Is the first one faster?** Not always. The number on the label is only one of three, and this lesson shows the other two.

:::why{#why}
- **The problem:** You want to know how long a program takes on a machine, perhaps before the machine has been built.
- **The obvious way:** Compare the clocks. More GHz, more speed.
- **Where it hurts:** One machine does in 1 cycle what the other does in 4. The clock says nothing about that.
- **The idea:** Take the time apart into pieces that can be counted: instructions, cycles for each one, and the length of a cycle.
:::

:::terms{#terms}
- **Clock cycle:** One beat of the clock, the smallest step of the processor.
- **Clock rate:** Beats a second. 1 GHz is $10^9$ of them.
- **Cycle time:** 1 ÷ clock rate. At 1 GHz it is 1 ns, that is $10^{-9}$ s.
- **CPI:** Cycles per instruction, usually an average.
- **MIPS:** Million instructions per second.
- **Cache:** A small, fast memory beside the processor. If a word is not there, that is a **miss**.
- **Miss penalty:** The cycles that are lost at a miss.
:::

## Who is at the station first?

:::machine{#fig-walk spec="coa-03-walk" depth="quick"}
:::

Steps are instructions. The time of one step is made of cycles. A processor is a walker too, only that it takes a few thousand million steps a second.

:::intuition{#picture title="Keep this picture" depth="quick"}
The time of a program is a **wall of bricks**. There are as many bricks as instructions. Each brick is as long as its cycles. The clock is the scale of the plan: it stretches or shrinks the whole wall.
:::

:::world{#world}
- **The compiler:** It changes the number of instructions. The same C program gets faster without a new machine.
- **Your phone in the sun:** When it gets hot, it slows its clock down. The program is the same, the wall is stretched.
- **MIPS on a poster:** “10,000 MIPS” counts instructions, not work done. A machine with many tiny instructions scores high and may still be slower.
- **When it is not so simple:** Modern processors have several instructions at work at once. Then the average CPI can be below 1. The formula still holds.
:::

## Time of a program

**Picture it:** lay the instructions behind each other, and count the cycles under them.

:::machine{#fig-bar spec="coa-03-bar" depth="quick"}
:::

**Rule:** $\text{time} = \text{instructions} \cdot \text{CPI} \cdot \text{cycle time} = \dfrac{\text{instructions} \cdot \text{CPI}}{\text{clock rate}}$

In a real program not all bricks are equally long:

:::machine{#fig-mix spec="coa-03-mix" depth="quick"}
:::

- Total cycles = the sum of (how many · cycles each).
- Average CPI = total cycles ÷ all instructions. Not the mean of the CPI numbers.

::::example{#ex-plain level="easy" title="From three numbers to a time" depth="quick"}
A program carries out $2 \cdot 10^9$ instructions with a CPI of 1.5 on a 3 GHz machine. How long does it take?

:::step{why="First all cycles."}
$2 \cdot 10^9 \cdot 1.5 = 3 \cdot 10^9$
:::

:::step{why="The clock gives 3 · 10⁹ of them each second."}
$3 \cdot 10^9 \div (3 \cdot 10^9) = 1$ s
:::

:::answer
**1 second.**
:::
::::

**Spot it:** a table with kinds of instructions and their cycles; “total number of clock cycles”; “duration of a clock cycle”.

:::trick{#trick-cycles title="Go over the total cycles" depth="quick"}
Three questions look different and are the same. Always find the total cycles first. Then divide:

- by instructions: **CPI**. By the clock rate: **time**. And time ÷ cycles: **cycle time**.
- **Works when:** instructions run one after the other, or the CPI is already an average.
- **Fails when:** some work overlaps. Then the cycles must not simply be added.
- **Example:** 21 cycles for 10 instructions in 7 ns: CPI 2.1, cycle time $7 \div 21 = 0.33$ ns.
:::

::::example{#ex-half view="row" level="easy" title="Half and half" adds="an average with weights" depth="quick"}
Half of the instructions take 1 cycle, the other half 5. What is the CPI?

:::step{why="Take 100 instructions."}
$50 \cdot 1 + 50 \cdot 5 = 300$ cycles
:::

:::answer
$300 \div 100 =$ **3**. With 90 and 10 instead of 50 and 50 it would be 1.4: the many decide.
:::

:::machine{#fig-ex-mix spec="coa-03-ex-mix" depth="quick"}
:::
::::

::::example{#ex-words view="row" level="medium" title="Fetching costs cycles too" adds="instructions of different length" depth="quick"}
Fetch and decode: 2 cycles a word. A trip to memory: 3. An addition: 1. LOAD and STORE are 2 words long, ADD is one. How many cycles for LOAD, ADD, STORE?

:::step{why="Fetching depends on the length."}
$2 \cdot (2 + 1 + 2) = 10$
:::

:::step{why="Then the work itself."}
$3 + 1 + 3 = 7$
:::

:::answer
**17 cycles.** Ten of them only bring the instructions.
:::

:::machine{#fig-ex-words spec="coa-03-ex-words" depth="quick"}
:::
::::

::::example{#ex-missing view="row" level="gate" title="The missing CPI" adds="solve backwards" depth="quick"}
A program of $10^9$ instructions takes 1.1 s at 2 GHz. 70 % of them take 1 cycle, 10 % take 3. What is the CPI of the remaining 20 %?

:::step{why="Total cycles from time and clock."}
$1.1 \cdot 2 \cdot 10^9 = 2.2 \cdot 10^9$, so CPI = 2.2
:::

:::step{why="Take away what is known."}
$2.2 - 0.7 \cdot 1 - 0.1 \cdot 3 = 1.2$
:::

:::step{why="This is the share of the 20 %."}
$1.2 \div 0.2 = 6$
:::

:::answer
**6 cycles.**
:::
::::

:::pyq{id="cse-2004-cs-64" view="row" title="Cycles for five instructions" tests="fig-bar,trick-cycles" depth="quick"}
:::
:::pyq{id="cse-2025-2-cs-51" view="row" title="The length of a cycle" tests="fig-mix,trick-cycles" depth="quick"}
:::
:::practice{id="nx-coa-03-01-q01" view="row" title="The time of a mix" depth="quick"}
:::
:::practice{id="nx-coa-03-01-q02" view="row" title="From MIPS to CPI" depth="quick"}
:::

## Which of two machines is faster?

**Picture it:** two walls on one ruler. The shorter one wins.

:::machine{#fig-race spec="coa-03-race" depth="quick"}
:::

- “Faster” always means: **less time for the same program**.
- Speedup = longer time ÷ shorter time. It is above 1 for the faster one.

**Rule:** $\dfrac{T_A}{T_B} = \dfrac{N_A \cdot \text{CPI}_A \cdot f_B}{N_B \cdot \text{CPI}_B \cdot f_A}$. What is equal on both sides falls away.

::::example{#ex-clock level="easy" title="More GHz, and slower" depth="quick"}
A runs at 2 GHz with CPI 2, B at 3 GHz with CPI 4. Both have the same instructions. Which one is faster?

:::step{why="N is the same, so compare CPI ÷ clock."}
A: $2 \div 2 = 1$ ns. B: $4 \div 3 = 1.33$ ns
:::

:::answer
**A**, 1.33 times as fast, although its clock is slower.
:::
::::

**Spot it:** “takes … % less time”, “… % more CPI”, “the same instruction set”.

:::trick{#trick-ratio title="Call the old machine 1" depth="quick"}
Write each quantity of the new machine as a multiple of the old one. Then the formula works with these numbers alone.

- **Works when:** only changes are asked for. The unknown numbers fall away.
- **Fails when:** you turn “25 % less” into 0.25. What is left is **0.75**.
- **Example:** half the cycles in a quarter of the time: clock $0.5 \div 0.25 = 2$ times as fast.
:::

::::example{#ex-fewer view="row" level="easy" title="Half as many, three times as long" adds="the instructions differ too" depth="quick"}
At 2 GHz A needs 12 instructions with CPI 1, B only 6 with CPI 3. Which one is faster?

:::step{why="Cycles."}
A: $12 \cdot 1 = 12$. B: $6 \cdot 3 = 18$
:::

:::answer
**A**, $18 \div 12 = 1.5$ times as fast. Fewer instructions do not win by themselves.
:::

:::machine{#fig-ex-race spec="coa-03-ex-race" depth="quick"}
:::
::::

::::example{#ex-ratio view="row" level="medium" title="More cycles in less time" adds="only percentages" depth="quick"}
A new machine needs 50 % more cycles for a program, but 25 % less time. How much faster is its clock?

:::step{why="Old = 1."}
cycles 1.5, time 0.75
:::

:::step{why="Clock = cycles ÷ time."}
$1.5 \div 0.75 = 2$
:::

:::answer
**Twice.** Check: 1.5 times the cycles at twice the clock take 0.75 of the time.
:::

:::machine{#fig-ex-ratio spec="coa-03-ex-ratio" depth="quick"}
:::
::::

::::example{#ex-compiler view="row" level="gate" title="Is the new compiler worth it?" adds="instructions against CPI" depth="quick"}
A compiler removes half of the simple instructions (1 cycle), which are 40 % of a program. The others have 2 cycles. How do CPI and time change?

:::step{why="100 instructions before."}
$40 \cdot 1 + 60 \cdot 2 = 160$ cycles, CPI 1.6
:::

:::step{why="Now 20 simple ones are left."}
$20 + 120 = 140$ cycles for 80 instructions, CPI 1.75
:::

:::answer
The CPI gets **worse**, the time **better**: $160 \div 140 = 1.14$ times as fast. Judge by the time.
:::
::::

:::pyq{id="cse-2014-1-cs-55" view="row" title="The clock of the second processor" tests="fig-race,trick-ratio" depth="quick"}
:::
:::practice{id="nx-coa-03-01-q03" view="row" title="Two machines, one program" depth="quick"}
:::
:::practice{id="nx-coa-03-01-q04" view="row" title="How far may the CPI rise?" depth="quick"}
:::

## Waiting for memory, added to CPI

**Picture it:** a cook who works quickly, but now and then must run to the shop for something that is missing. Most of the evening is spent on the way.

:::machine{#fig-stall spec="coa-03-stall" depth="quick"}
:::

- **Every** instruction is fetched. **Only some** also load or store.
- So the two kinds of misses are counted for different numbers of trips.

**Rule:** $\text{CPI} = \text{CPI}_\text{ideal} + \text{misses per instruction} \cdot \text{miss penalty}$

::::example{#ex-hundred level="easy" title="Count for 100 instructions" depth="quick"}
Ideal CPI 1. No misses at the fetch. 20 of 100 instructions load, and 5 % of the loads miss. A miss costs 40 cycles. What is the CPI?

:::step{why="Misses in 100 instructions."}
$20 \cdot 0.05 = 1$
:::

:::step{why="Cycles in all."}
$100 + 1 \cdot 40 = 140$
:::

:::answer
**1.4.** A single miss costs as much as 40 instructions.
:::
::::

**Spot it:** “ideal CPI”, “miss rate”, “miss penalty”, “with a perfect cache”.

:::trick{#trick-hundred title="Take 100 instructions" depth="quick"}
Then all percentages are whole numbers: so many fetches, so many loads and stores, so many misses.

- **Works when:** miss rates are given for each access, as is usual.
- **Fails when:** the question gives misses **per instruction**. Then the share of loads is already inside.
- **Example:** 2 % at the fetch, 30 loads with 10 %: $2 + 3 = 5$ misses in 100 instructions.
:::

::::example{#ex-data view="row" level="easy" title="Only the data are late" adds="one kind of miss" depth="quick"}
Ideal CPI 1. 40 % of the instructions touch data, 4 % of these accesses miss, a miss costs 50 cycles. The CPI?

:::step{why="Waiting for each instruction, on average."}
$0.4 \cdot 0.04 \cdot 50 = 0.8$
:::

:::answer
**1.8.** Halving the misses gives 1.4, not 0.9: the work itself stays.
:::

:::machine{#fig-ex-stall spec="coa-03-ex-stall" depth="quick"}
:::
::::

::::example{#ex-perfect view="row" level="medium" title="What would a perfect cache bring?" adds="both kinds of misses" depth="quick"}
Ideal CPI 1.5. Misses: 1 % at the fetch, 5 % for data. 40 % load or store. Penalty 50. How much faster without any miss?

:::step{why="Misses in 100 instructions."}
$1 + 40 \cdot 0.05 = 3$
:::

:::step{why="Waiting for each instruction."}
$3 \cdot 50 \div 100 = 1.5$
:::

:::answer
$(1.5 + 1.5) \div 1.5 =$ **2 times**. Half of the time was waiting.
:::
::::

::::example{#ex-faster-clock view="row" level="gate" title="Twice the clock, not twice as fast" adds="the penalty grows with the clock" depth="quick"}
CPI 2, of which 1 is waiting for memory. Now the clock is doubled, and the memory stays as it is. How much faster is the program?

:::step{why="The wait lasts as long as before. Cycles are half as long, so it takes twice as many."}
CPI = $1 + 2 = 3$
:::

:::step{why="Time = CPI ÷ clock, old values 2 and 1."}
$2 \div (3 \div 2) = 1.33$
:::

:::answer
Only **1.33 times**. Memory time is measured in nanoseconds, not in cycles.
:::

:::machine{#fig-ex-double spec="coa-03-ex-double" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-46" view="row" title="The gain of a perfect cache" tests="fig-stall,trick-hundred" depth="quick"}
:::
:::practice{id="nx-coa-03-01-q05" view="row" title="CPI with both kinds of misses" depth="quick"}
:::
:::practice{id="nx-coa-03-01-q06" view="row" title="A slower memory" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-mean title="The mean of the CPI numbers" depth="quick"}
CPI 1 and 5 do not give 3 unless both kinds are equally frequent. Always weight by how many there are.
:::

:::trap{#trap-data-misses title="Data misses for every instruction" depth="quick"}
The data miss rate holds for loads and stores only. Multiply it by their share first.
:::

:::trap{#trap-less title="25 % less is not a quarter" depth="quick"}
25 % less time leaves 0.75. And 1.33 times as fast is the same thing said in another way.
:::

:::summary{#summary}
- Time = instructions · CPI ÷ clock rate.
- Total cycles first; everything else is one division away.
- Average CPI: weight by the number of instructions.
- Compare machines by time only. Neither GHz, CPI nor MIPS alone is enough.
- Waiting: CPI = ideal + misses per instruction · penalty.
- Every instruction is fetched, only some touch data.
:::
