---
id: five-stages
subject: coa
chapter: pipelining
title: The five stages
order: 2
prerequisites: [why-overlap]
pyq_topics: [coa/pipeline]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cycle is computed by a simulator, and checked by a second one."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 4, and Hennessy and Patterson, Computer Architecture, appendix C."
updated: "2026-12-28"
---

In a kitchen with five cooks in a row, each cook knows only one job. Whoever stands at the oven takes every dish that comes along, also the salad, and hands it straight on. That sounds silly. In this lesson you will see why it is right.

The five cooks of a processor are called IF, ID, EX, ME and WB. Nearly every pipeline question of GATE uses them, or a small change of them.

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** LOAD, STORE, ADD and a branch do different things. Yet all must run through the same pipe.
- **The obvious way:** Give each kind its own row of steps, only as long as it needs.
- **Where it hurts:** Then a short instruction catches up with the long one in front, and both want to write a register in the same cycle.
- **The idea:** One common row of five steps that fits all of them. Whoever has nothing to do in a stage simply passes through.
:::

:::terms{#terms}
- **IF:** Instruction fetch: read the instruction from memory, count PC on.
- **ID:** Instruction decode: find out what to do, and read the registers.
- **EX:** Execute: the ALU calculates.
- **ME:** Memory: LOAD reads data, STORE writes data. Also written MEM or MA.
- **WB:** Write back: put the result into a register.
- **Latch:** The register between two stages. It hands everything on that later stages still need. Also called a pipeline register or buffer.
:::

## From the instruction cycle to five stages

You know the steps from the [instruction cycle](lesson:instruction-cycle). Now each step gets its own part of the machine, so that all five parts can work in the same cycle.

- IF needs memory and PC. ID needs the control unit and the registers. EX needs the ALU.
- ME needs memory again, this time for **data**.
- WB needs the registers again, this time to **write**.

Between two stages stands a latch, named after its neighbours: IF/ID, ID/EX, EX/ME, ME/WB. At every tick of the clock each latch catches what the stage in front of it has made.

:::world{#world}
- **The classic:** These five steps come from the first RISC processors, such as MIPS. Textbooks have used them since.
- **Real chips:** A small Arm Cortex-M4 has 3 stages. Large processors split fetching and decoding into many.
- **In the exam:** Names change: RD, OF, PO, MA, WO. Read what a stage **does**, never only its name.
:::

## Which stage does what?

**Picture it:** one parcel on a belt with five stations. Each station opens it, does its one job, and closes it again. Some stations only let it pass.

Choose an instruction and send it through.

:::machine{#fig-stages spec="coa-07-stages" depth="quick"}
:::

| | IF | ID | EX | ME | WB |
|---|---|---|---|---|---|
| ADD | fetch | read 2 registers | add | pass | write |
| LOAD | fetch | read the base | base + number | **read data** | write |
| STORE | fetch | read base and value | base + number | **write data** | pass |
| BEQ | fetch | read 2 registers | compare | pass | pass |

**Rule:** the value of an ADD is known after **EX**. The value of a LOAD is known only after **ME**. The register is written in **WB**.

::::example{#ex-store level="easy" title="A STORE, stage by stage" depth="quick"}
`STORE R6, 8(R1)` with R1 = 10 and R6 = 60. What does each stage do?

:::step{why="ID reads both registers, the base and the value."}
10 and 60 go into ID/EX.
:::

:::step{why="EX has to work out the address."}
$10 + 8 = 18$.
:::

:::step{why="ME writes. The value 60 had to travel along in the latches until here."}
$M[18] \leftarrow 60$.
:::

:::step{why="A STORE has no result for a register."}
WB does nothing.
:::

:::answer
IF fetches, ID reads 10 and 60, EX gives **18**, ME writes 60 there, WB passes.
:::
::::

**Spot it:** “in which stage”, “the earliest that … can be accessed”, “which stage is not needed by”.

:::trick{#trick-address title="First the address, then the memory" depth="quick"}
Data memory, data cache and data TLB want an **address**. It comes out of EX, so they are used after EX.

- **Works when:** the address is a register plus a number, as in LOAD and STORE.
- **Fails when:** instructions are fetched. There the address is already in PC.
- **Example:** the data TLB can be used only **after** the effective address has been worked out.
:::

::::example{#ex-known view="row" level="easy" title="When is the value there?" adds="ADD and LOAD know their result at different times" depth="quick"}
I1 is `ADD R1, R2, R3`, I2 is `LOAD R4, 4(R2)`. At the end of which cycle is each value known for the first time, somewhere in the machine?

:::step{why="ADD: the ALU makes the value in EX."}
I1 is in EX in cycle 3.
:::

:::step{why="LOAD: EX makes only the address. The value comes in ME."}
I2 is in ME in cycle $2 + 3 = 5$.
:::

:::answer
R1 after cycle **3**, R4 after cycle **5**. In the registers they stand one or two cycles later.
:::

:::machine{#fig-ex-known spec="coa-07-ex-known" depth="quick"}
:::
::::

::::example{#ex-idle view="row" level="medium" title="Nothing to do" adds="count the stages that an instruction only walks through" depth="quick"}
ADD, STORE and BEQ run one after another. In how many stages, over all three, is nothing done for the instruction inside?

:::step{why="ADD has no data in memory."}
ME: 1 stage.
:::

:::step{why="STORE writes no register."}
WB: 1 stage.
:::

:::step{why="BEQ needs neither."}
ME and WB: 2 stages.
:::

:::answer
**4** of the 15 places. The time is not saved: the last one still leaves in cycle 7.
:::

:::machine{#fig-ex-idle spec="coa-07-ex-idle" depth="quick"}
:::
::::

::::example{#ex-skip view="row" level="gate" title="Why not skip ME?" adds="the reason why all walk through all stages" depth="quick"}
I1 is a LOAD, I2 an ADD. Suppose ADD could go from EX straight to WB. What goes wrong?

:::step{why="LOAD takes all five stages."}
I1 is in WB in cycle 5.
:::

:::step{why="ADD would need only four, and it started in cycle 2."}
I2 is in WB in cycle $2 + 3 = 5$.
:::

:::answer
Both want to write a register in cycle **5**. With one way into the registers this is a structural hazard. So ADD waits in ME, and nobody ever meets.
:::
::::

:::pyq{id="cse-2008-cs-38" view="row" title="When can the data TLB be used?" tests="fig-stages,trick-address" depth="quick"}
:::
:::practice{id="nx-coa-07-02-q01" view="row" title="Where is the loaded value caught?" depth="quick"}
:::
:::practice{id="nx-coa-07-02-q02" view="row" title="Who rests in ME?" depth="quick"}
:::

## Read the space-time diagram

**Picture it:** a school timetable. Rows are classes, columns are hours. One look along a row tells you what a class does all day. One look down a column tells you what happens everywhere in one hour.

:::machine{#fig-board spec="coa-07-board" depth="quick"}
:::

- Along a **row**: one instruction on its way.
- Down a **column**: what all five stages do in one cycle.
- A picture without any holes is a staircase: every row starts one cycle later.

**Rule:** without stalls, instruction $i$ is in stage number $s$ in cycle

$$t = i + s - 1$$

Because instruction $i$ enters stage 1 in cycle $i$, and after that takes one stage in each cycle. It needs $s - 1$ more cycles to reach stage $s$.

::::example{#ex-place level="easy" title="Look down a column" depth="quick"}
Six instructions run without stalls. Who is in which stage in cycle 6?

:::step{why="We know the cycle and look for the instruction, so turn the rule round."}
$i = t - s + 1 = 7 - s$.
:::

:::step{why="Put in the stages 1 to 5."}
IF: I6, ID: I5, EX: I4, ME: I3, WB: I2.
:::

:::answer
**I6, I5, I4, I3, I2** from IF to WB. The older one is always further on.
:::
::::

**Spot it:** “in clock cycle 5, which registers are read and written”, “how many cycles is the pipeline full”.

:::trick{#trick-diagonal title="Start plus stage minus one" depth="quick"}
Never draw the whole picture for one question. I9 in stage 4: $9 + 4 - 1 = 12$. For “who is in stage s in cycle t” take $t - s + 1$.

- **Works when:** no instruction has waited before that cycle.
- **Fails when:** there was a stall. Add the lost cycles to everything behind it.
- **Example:** with 5 stages, I10 writes its result in cycle 10 + 5 − 1 = 14.
:::

::::example{#ex-who view="row" level="easy" title="One cycle, four instructions" adds="read a column" depth="quick"}
Four instructions run without stalls. Who uses the ALU in cycle 5, and who uses the data memory?

:::step{why="EX is stage 3."}
$i = 5 - 3 + 1 = 3$: I3.
:::

:::step{why="ME is stage 4."}
$i = 5 - 4 + 1 = 2$: I2, the LOAD. It reads data.
:::

:::answer
**I3** the ALU, **I2** the memory.
:::

:::machine{#fig-ex-who spec="coa-07-ex-who" depth="quick"}
:::
::::

::::example{#ex-half view="row" level="medium" title="Written and read in one cycle" adds="the registers are used twice in the same cycle" depth="quick"}
I1 writes R1. Which later instruction reads its registers in the very cycle in which I1 writes?

:::step{why="I1 writes in WB, stage 5."}
Cycle $1 + 5 - 1 = 5$.
:::

:::step{why="ID is stage 2. Who is there in cycle 5?"}
$i = 5 - 2 + 1 = 4$.
:::

:::answer
**I4.** Many machines write in the first half of a cycle and read in the second. Then I4 already gets the new value.
:::
::::

::::example{#ex-busy view="row" level="gate" title="How full is the pipe?" adds="the empty corners at the start and at the end" depth="quick"}
Four instructions run through three stages. Which part of all places in the diagram is used?

:::step{why="Three for the first, one for each other."}
$3 + 4 - 1 = 6$ cycles.
:::

:::step{why="Every cycle offers one place in each stage."}
$3 \times 6 = 18$ places.
:::

:::step{why="Each instruction uses each stage once."}
$4 \times 3 = 12$ places.
:::

:::answer
$12 / 18 = 67\%$. This is the **efficiency**, $\dfrac{n}{k + n - 1}$. It comes close to 1 only for many instructions.
:::

:::machine{#fig-ex-busy spec="coa-07-ex-busy" depth="quick"}
:::
::::

:::practice{id="nx-coa-07-02-q03" view="row" title="In which cycle?" depth="quick"}
:::
:::practice{id="nx-coa-07-02-q04" view="row" title="How long is the pipe full?" depth="quick"}
:::
:::practice{id="nx-coa-07-02-q05" view="row" title="Who uses the registers?" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-all title="“ADD needs only four stages”" depth="quick"}
It uses four, but it walks through five. For counting cycles every instruction has the full length.
:::

:::trap{#trap-store title="STORE also uses the ALU" depth="quick"}
For its address. And the value it writes was read already in ID, together with the base.
:::

:::summary{#summary}
- IF fetch, ID decode and read registers, EX calculate, ME data memory, WB write the register.
- A result of the ALU is known after EX, a loaded value after ME.
- Between the stages stand latches. They carry along everything that is still needed.
- Every instruction walks through all stages, also when it has nothing to do there.
- Without stalls: $t = i + s - 1$.
- Efficiency: used places by all places, $n / (k + n - 1)$.
:::

Next: [The clock of a pipeline](lesson:pipeline-clock).
