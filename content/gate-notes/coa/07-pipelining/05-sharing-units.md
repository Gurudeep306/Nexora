---
id: sharing-units
subject: coa
chapter: pipelining
title: When two want the same part
order: 5
prerequisites: [uneven-stages]
pyq_topics: [coa/pipeline]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cycle is computed by a simulator, and checked by a second one."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 4, and Hennessy and Patterson, Computer Architecture, appendix C."
updated: "2026-12-28"
---

One bathroom, two people, both at seven o'clock. Neither of them did anything wrong. There is simply one door too few.

In a pipeline this is called a **structural hazard**. This lesson shows where it hides, how to share out work among several units, and how to read a reservation table.

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** Several instructions are on their way at the same time. Some parts exist only once.
- **The obvious way:** Let only one instruction into the machine at a time. Then nobody ever meets.
- **Where it hurts:** That throws away the whole gain of the pipeline.
- **The idea:** Let them overlap, and find the cycles in which two want the same part. Then either one waits, or you buy a second part.
:::

:::terms{#terms}
- **Structural hazard:** Two instructions want the same part in the same cycle.
- **Unit:** A part that does one kind of work, such as an adder or a multiplier.
- **Reservation table:** Rows are stages, columns are cycles. A mark means: this job uses the stage now.
- **Latency:** Here: the gap in cycles between two **starts**. Not the length of a job.
- **Forbidden latency:** A gap after which two jobs meet in some stage.
- **MAL:** Minimum average latency: the smallest average gap that can go on for ever.
:::

:::world{#world}
- **Two caches:** Processors keep instructions and data in two separate small memories, the I-cache and the D-cache. It removes exactly this hazard.
- **Several units:** A large processor has several adders, because additions are frequent, and often only one divider.
- **Elsewhere:** Two trains, one single track: the timetable is a reservation table.
:::

## Who has to wait?

**Picture it:** a narrow door. The person already inside comes out first, and the new one stands still for a moment.

:::machine{#fig-onememory spec="coa-07-onememory" depth="quick"}
:::

**Rule:** with **one** memory for code and data, a LOAD or STORE in ME blocks the fetch in that cycle. As long as there is something to fetch, each of them costs one cycle.

$$\text{CPI} = 1 + \text{share of LOAD and STORE}$$

::::example{#ex-onedoor level="easy" title="A LOAD at the front" depth="quick"}
A LOAD is followed by five ADDs. There is one memory. In which cycle is the fourth instruction fetched?

:::step{why="Without a hazard I4 is fetched in cycle 4."}
IF of I4: cycle 4.
:::

:::step{why="The LOAD is in stage 4 in cycle 4, and reads data."}
Memory is taken in cycle 4.
:::

:::step{why="One cycle later it is free."}
IF of I4: cycle **5**. Everybody behind moves too.
:::

:::answer
In cycle **5**. The program takes 11 cycles instead of 10.
:::
::::

**Spot it:** “single ALU”, “single memory”, “a unified cache with one port”, “require the same unit at the same time”.

:::trick{#trick-door title="Count the trips to memory" depth="quick"}
One memory? Count LOAD and STORE. Each costs one cycle. More is not needed.

- **Works when:** one memory with one door, and enough instructions still to fetch.
- **Fails when:** there are two memories or two doors. Then nothing is lost. At the very end of a program nobody is fetched, so nothing is lost there either.
- **Example:** 100 instructions, 30 % LOAD or STORE: about 30 cycles more.
:::

::::example{#ex-pairs view="row" level="easy" title="Two LOADs in a row" adds="two trips cost two cycles" depth="quick"}
Two LOADs, then two ADDs, one memory. In which cycle is the third instruction after the first LOAD fetched?

:::step{why="In cycle 4 the first LOAD reads data."}
I4 cannot be fetched.
:::

:::step{why="In cycle 5 the second LOAD reads data."}
I4 cannot be fetched again.
:::

:::answer
In cycle **6** instead of 4.
:::

:::machine{#fig-ex-pairs spec="coa-07-ex-pairs" depth="quick"}
:::
::::

::::example{#ex-mulunit view="row" level="medium" title="One multiplier" adds="a long stage is a structural hazard too" depth="quick"}
MUL takes 2 cycles in EX. Two MULs that share no register, then an ADD. How many cycles are lost, and why?

:::step{why="The first MUL is in EX in the cycles 3 and 4."}
The second one enters in cycle 5, one late.
:::

:::step{why="It stays in EX in 5 and 6."}
ADD enters in cycle 7, two late.
:::

:::answer
**2** cycles. Both want EX while it is still busy. No value is involved.
:::

:::machine{#fig-ex-mulunit spec="coa-07-ex-mulunit" depth="quick"}
:::
::::

::::example{#ex-split view="row" level="gate" title="Two memories, slower clock" adds="whether removing a hazard is worth its price" depth="quick"}
A: one memory, clock 1 ns. B: two memories, clock 1.1 ns. 30 % of the instructions are LOAD or STORE. Which is faster?

:::step{why="In A each trip costs one cycle."}
CPI 1.3, so 1.3 ns for each instruction.
:::

:::step{why="B never waits, but every cycle is longer."}
CPI 1, so 1.1 ns.
:::

:::answer
**B**, by $1.3 / 1.1 = 1.18$ times.
:::
::::

:::pyq{id="cse-2003-cs-10" view="row" title="Three situations, one ALU" tests="fig-onememory" depth="quick"}
:::
:::practice{id="nx-coa-07-05-q01" view="row" title="Twelve instructions, one memory" depth="quick"}
:::

## Schedule the units

**Picture it:** two people wash the dishes, two people dry them. Drying takes longer. How soon is everything dry? The dryers decide, but they must wait for the first plate.

:::machine{#fig-units spec="coa-07-units" depth="quick"}
:::

**Rule:** find the **narrow** kind: the one with the larger time per unit. If there are as many units of one kind as of the other, or only one narrow unit, then

$$t = t_{other} + \left\lceil \frac{n}{units} \right\rceil \cdot t_{narrow}$$

Otherwise results can arrive one by one, and some units start later. Then draw the bars.

::::example{#ex-share level="easy" title="Eight jobs" depth="quick"}
Each job needs A for 2 ns and then B for 5 ns. There are two of each. When are 8 jobs finished?

:::step{why="A: one job per ns. B: one job per 2.5 ns."}
B is the narrow kind.
:::

:::step{why="Both units of B get their first job at the same moment."}
They start after 2 ns.
:::

:::step{why="Eight jobs on two units are four rounds."}
$2 + 4 \times 5 = 22$ ns.
:::

:::answer
After **22 ns.**
:::
::::

**Spot it:** “two instances of the unit”, “minimum time required to complete”.

:::trick{#trick-narrow title="Rounds of the narrow one, plus one of the other" depth="quick"}
Compare time divided by units. Take the larger one: rounds times its time. Add **one** step of the other kind.

- **Works when:** both kinds have equally many units, or the narrow kind has only one.
- **Fails when:** one unit feeds two narrow ones. Then the second of them starts later, and the end can come later too.
- **Example:** 10 jobs, G: 3 ns, F: 5 ns, two of each: 3 + 5 · 5 = 28 ns.
:::

::::example{#ex-narrow view="row" level="easy" title="The first kind is narrow" adds="then the other one comes at the end" depth="quick"}
Four jobs need P for 4 ns, then Q for 2 ns. There are two of each. When is everything finished?

:::step{why="P is the narrow kind."}
Two rounds: $2 \times 4 = 8$ ns.
:::

:::step{why="After the last round of P, Q follows once."}
$8 + 2 = 10$ ns.
:::

:::answer
After **10 ns.**
:::

:::machine{#fig-ex-narrow spec="coa-07-ex-narrow" depth="quick"}
:::
::::

::::example{#ex-buy view="row" level="medium" title="Which unit should you buy?" adds="a unit helps only where it is narrow" depth="quick"}
Six jobs: G for 2 ns (one unit), then F for 4 ns (two units). Now it takes 16 ns. You may buy one more unit. Which one?

:::step{why="A third F gets its jobs only as fast as G gives them, one every 2 ns."}
Still $16$ ns.
:::

:::step{why="With a second G both units of F start after 2 ns."}
$2 + 3 \times 4 = 14$ ns.
:::

:::answer
A second **G**: 14 ns. A third F wins nothing here.
:::

:::machine{#fig-ex-buy spec="coa-07-ex-buy" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="gate" title="Why 16 and not 14?" adds="results that come one by one" depth="quick"}
Six jobs: G for 2 ns (one unit), then F for 4 ns (two units). The short rule gives $2 + 3 \times 4 = 14$. Why is it 16?

:::step{why="G gives a result after 2, 4, 6, … ns."}
The first F starts at 2, the second only at 4.
:::

:::step{why="Look at job 2: from 4 ns on, 5 jobs share two units."}
$\lceil 5/2 \rceil = 3$ rounds.
:::

:::answer
$4 + 3 \times 4 = $ **16 ns**. The second F lost 2 ns at the start and never gets them back.
:::
::::

:::pyq{id="cse-2016-2-cs-30" view="row" title="Ten times F after G" tests="trick-narrow,fig-units" depth="quick"}
:::
:::practice{id="nx-coa-07-05-q02" view="row" title="Twelve jobs, one narrow unit" depth="quick"}
:::
:::practice{id="nx-coa-07-05-q03" view="row" title="Seven jobs that arrive one by one" depth="quick"}
:::

## The reservation table

**Picture it:** draw one job on glass. Lay a second glass with the same drawing over it and push it to the right. Where two marks lie on each other, there is a crash.

:::machine{#fig-table spec="coa-07-table" depth="quick"}
:::

**Rule:** a gap is forbidden exactly when it is the distance of two marks **in one row**. Then look for the rhythm with the smallest average gap, the MAL. It can never be smaller than the largest number of marks in a row.

::::example{#ex-table level="easy" title="Marks side by side" depth="quick"}
S1 is used at times 1 and 2, S2 at time 3. Find the MAL.

:::step{why="Subtract within each row."}
S1: $2 - 1 = 1$. S2 has only one mark.
:::

:::step{why="Only the gap 1 is forbidden."}
Start every 2 cycles.
:::

:::step{why="S1 is used twice by each job."}
No average below 2 is possible.
:::

:::answer
MAL = **2.**
:::
::::

**Spot it:** a table with ✕ marks, “forbidden latency”, “collision vector”, “MAL”.

:::trick{#trick-distance title="Test the multiples" depth="quick"}
To test a constant gap g, look at g, 2g, 3g, …: none may be forbidden. The smallest such g is the best constant rhythm.

- **Works when:** the gap stays the same for ever.
- **Fails when:** two different gaps take turns. Such a rhythm can be better: with 2 and 3 forbidden, constant needs 4, but 1 and 4 in turn give 2.5.
- **Example:** 2 and 4 forbidden: 1 fails because of 2, then 3 works. MAL 3.
:::

::::example{#ex-row view="row" level="easy" title="One stage used twice" adds="the bound can be reached with changing gaps" depth="quick"}
S1 is used at 1 and 3, S2 at 2. What is forbidden, and what is the MAL?

:::step{why="Distance in S1."}
$3 - 1 = 2$ is forbidden.
:::

:::step{why="Start after 1, then after 3 more, and so on."}
Distances between starts: 1, 3, 4, 5, 7, 8, … Never 2.
:::

:::answer
2 is forbidden. MAL $= (1 + 3) / 2 = $ **2**.
:::

:::machine{#fig-ex-row spec="coa-07-ex-row" depth="quick"}
:::
::::

::::example{#ex-mixed view="row" level="medium" title="Two gaps in turn" adds="a changing rhythm can beat every constant one" depth="quick"}
S1: 1 and 4. S2: 2. S3: 3 and 5. Compare the best constant gap with the MAL.

:::step{why="Distances: 3 in S1, 2 in S3."}
2 and 3 are forbidden.
:::

:::step{why="Constant 1 meets 2 after two starts."}
The smallest constant gap is 4.
:::

:::step{why="1 and 4 in turn: starts at 0, 1, 5, 6, 10, …"}
Distances 1, 4, 5, 6, 9, 10: allowed.
:::

:::answer
Constant **4**, but MAL **2.5**.
:::

:::machine{#fig-ex-mixed spec="coa-07-ex-mixed" depth="quick"}
:::
::::

::::example{#ex-bound view="row" level="gate" title="The bound is not always reached" adds="the busiest row gives only a lower limit" depth="quick"}
One stage is used at 1, 2 and 5, another one at 3. Is the MAL 3?

:::step{why="Three marks in one row."}
MAL ≥ 3.
:::

:::step{why="Distances 1, 3 and 4 are forbidden."}
Constant 3 is not allowed. 2 meets 4.
:::

:::step{why="2 and then 5 works: starts at 0, 2, 7, 9, 14, …"}
Average $7 / 2$.
:::

:::answer
No, it is **3.5**.
:::
::::

:::pyq{id="cse-2015-3-cs-51" view="row" title="MAL of a table with three stages" tests="fig-table,trick-distance" depth="quick"}
:::
:::practice{id="nx-coa-07-05-q04" view="row" title="Which gaps are allowed?" depth="quick"}
:::
:::practice{id="nx-coa-07-05-q05" view="row" title="Find the MAL" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-gap title="Latency has two meanings" depth="quick"}
In a reservation table it is the gap between two starts. Elsewhere it is the length of one instruction.
:::

:::trap{#trap-rows title="Compare only within a row" depth="quick"}
Marks in different rows never meet. They are different parts.
:::

:::summary{#summary}
- Structural hazard: one part, two users, one cycle.
- One memory: each LOAD or STORE costs one fetch cycle.
- Units: rounds of the narrow kind, plus one step of the other.
- Forbidden gaps are the distances inside each row.
- MAL ≥ the largest number of marks in a row.
- A second part removes the hazard, if its price is lower than the waiting.
:::

Next: [When a value is not ready yet](lesson:data-hazards).
