---
id: one-bus
subject: coa
chapter: datapath-and-control
title: A data path with one bus
order: 2
prerequisites: [register-transfer]
pyq_topics: [coa/datapath]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every step of the machine N16 is computed from its control signals, and checked against its instruction set."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 7, and Mano, Computer System Architecture, chapters 4, 5 and 7."
updated: "2026-12-28"
---

On paper, `R3 ← R1 + R2` is one line. In a simple processor it takes three clock cycles, though the ALU needs only a moment.

The time is lost on the road. There is only one, and every number has to use it.

Scope: **GATE 2027**. Counting the cycles of a data path is one of the most common questions of this chapter.

:::why{#why}
- **The problem:** A processor has ten or more registers. Any of them may have to send its number to any other.
- **The obvious way:** Wires from each register to each other one.
- **Where it hurts:** Ten registers of 32 bits would need $10 \times 9 \times 32 = 2880$ wires, and a large multiplexer in front of each register.
- **The idea:** One set of wires that all of them share, the **bus**. It is cheap. The price is time: only one number at a time.
:::

:::terms{#terms}
- **Bus:** Wires that all registers share. In one cycle it carries one value.
- **Control signal:** One wire that switches something on. `PCout` lets PC drive the bus, `MARin` lets MAR take the value.
- **Y (S, T, TEMP1):** A register at the input of the ALU. It holds the first number.
- **Z (TEMP2):** A register at the output of the ALU. It holds the result until the bus is free.
- **WMFC:** “Wait for memory function completed”. The step ends when memory has answered.
- **Execution cycle:** All steps after the fetch.
:::

## A bridge with one lane

Two cars and a bus want to cross. The bridge is wide enough for one. Then a second bridge is built.

:::machine{#fig-bridge spec="coa-06-bridge" depth="quick"}
:::

## The bus inside N16

Now the bridge is the thick line, and the cars are numbers. Every step shows which signals are on, and what moves because of them.

:::machine{#fig-one-bus spec="coa-06-one-bus" depth="quick"}
:::

- The ALU needs **two** numbers at the same time. The bus brings one. So the first one waits in **Y**.
- While the second number is on the bus, the result cannot be there too. So it waits in **Z**.

:::world{#world}
- **USB and your keyboard:** Devices at one hub share a cable, and take turns.
- **Small controllers:** Many simple chips really have one internal bus. It saves area.
- **A meeting:** Only one may speak, but all may listen. A bus is the same: one sends, several can take the value.
- **When it is not this simple:** Fast processors have many ways side by side. There the bus lives on **between** the chips.
:::

## How many clock cycles?

**Picture it:** you do not count the cars that want to cross. You count the **crossings**. A car that carries things for two people still crosses once.

:::machine{#fig-cycles spec="coa-06-cycles" depth="quick"}
:::

**Rule:** the smallest number of cycles is found in two moves.

1. Count the **different values** that must go over the bus. Each needs a cycle of its own.
2. Add the cycles in which the bus must stay empty, because the next value is not ready yet.

$$\text{cycles} = \text{values on the bus} + \text{empty cycles}$$

One value can go to **several** registers in the same cycle. And memory works on its own way, so the bus is free meanwhile.

::::example{#ex-add level="easy" title="R0 ← R0 + R1" depth="quick"}
One bus, with registers S and T in front of the ALU. The ALU drives the bus directly. How many cycles does the execution take at least?

:::step{why="Which values go over the bus?"}
R0, R1 and the sum: three values.
:::

:::step{why="Is there a cycle without a value?"}
No. The sum is ready as soon as S and T are filled.
:::

:::answer
**3 cycles.** The fetch is not counted, because the question asks for the execution.
:::
::::

**Spot it:** a figure with a bus, and “minimum number of clock cycles needed”.

:::trick{#trick-values title="Count values, not moves" depth="quick"}
Write down every different number that must cross the bus. That many cycles are the least. Then look for a wait.

- **Works when:** every register is as wide as the bus.
- **Fails when:** a register is wider. Then it crosses in pieces: 16 bits over 8 wires are two values.
- **Example:** `MAR ← PC` and `S ← PC` are two moves but one value: 1 cycle.
:::

::::example{#ex-three view="row" level="easy" title="Three numbers to add" adds="a result comes back to the ALU" depth="quick"}
$R0 ← R1 + R2 + R3$ on the same path with S and T. How many cycles?

:::step{why="Values: R1, R2, the first sum, R3, the last sum."}
5 values, and each is ready in time.
:::

:::answer
**5 cycles.** The first sum has to cross the bus only to get back to the input of the ALU.
:::

:::machine{#fig-ex-three spec="coa-06-ex-three" depth="quick"}
:::
::::

::::example{#ex-halves view="row" level="medium" title="An address wider than the bus" adds="one register, two crossings" depth="quick"}
The bus has 8 wires, X and MAR have 16 bits. Memory takes 2 cycles. How long does $A ← M[X]$ take?

:::step{why="The address crosses in two halves."}
2 cycles.
:::

:::step{why="Memory works, then the byte crosses."}
$2 + 1$ cycles.
:::

:::answer
**5 cycles**: 3 values on the bus and 2 empty cycles.
:::

:::machine{#fig-ex-halves spec="coa-06-ex-wide" depth="quick"}
:::
::::

::::example{#ex-overlap view="row" level="gate" title="Work while memory reads" adds="the empty cycle is used" depth="quick"}
One bus, S and T in front of the ALU. Memory needs one cycle after MAR is loaded. How many cycles for $R1 ← M[R2]$ and $R2 ← R2 + 1$ together? The ALU can add 1 to S.

:::step{why="R2 is needed twice, but it is one value."}
Cycle 1: `MAR ← R2; S ← R2`.
:::

:::step{why="While memory reads, the bus is free."}
Cycle 2: `MDR ← M[MAR]; R2 ← S + 1`.
:::

:::answer
Cycle 3 brings `R1 ← MDR`: **3 cycles.** Whoever does one thing after the other needs 5.
:::
::::

:::pyq{id="cse-2001-a-38" view="row" title="Push over a narrow bus" tests="fig-cycles,trick-values" depth="quick"}
:::
:::pyq{id="cse-2005-cs-79" view="row" title="Add on one bus" tests="ex-add,trick-values" depth="quick"}
:::
:::pyq{id="cse-2005-cs-80" view="row" title="A call in the fewest cycles" tests="fig-cycles,ex-overlap" depth="quick"}
:::
:::practice{id="nx-coa-06-02-q01" view="row" title="Subtract and store" depth="quick"}
:::
:::practice{id="nx-coa-06-02-q02" view="row" title="A pop over 8 wires" depth="quick"}
:::
:::practice{id="nx-coa-06-02-q03" view="row" title="Memory and ALU together" depth="quick"}
:::

## Order the control steps

**Picture it:** you want tea. Boil the water, put the leaves in, pour, drink. Nobody has to learn this order. Each step needs something the one before has made.

:::machine{#fig-order spec="coa-06-order" depth="quick"}
:::

**Rule:** a step that **reads** a register comes after the step that **writes** it.

- `Yin` before `SelectY`.
- `Zin` before `Zout`.
- `IRin` before the first register of the instruction. Before that, nobody knows which registers are meant.
- `Read`, then `WMFC`, then `MDRout`.

The fetch is always first. On N16 a whole instruction then takes this many steps:

| Instruction | Fetch | Execution | Together |
|---|---|---|---|
| `ADD` | 3 | 3 | 6 |
| `LOAD`, `STORE` | 3 | 5 | 8 |
| `BEQ`, jumps | 3 | 5 | 8 |
| `BEQ`, does not jump | 3 | 3 | 6 |
| `JUMP` | 3 | 1 | 4 |

::::example{#ex-link level="medium" title="Four steps, one order" depth="quick"}
Bring into order: (1) `Zout, R3in`. (2) `R2out, SelectY, Add, Zin`. (3) `MDRout, IRin`. (4) `R1out, Yin`.

:::step{why="Who writes what the others read?"}
4 writes Y, and 2 reads it. 2 writes Z, and 1 reads it.
:::

:::step{why="IR must be filled before any register of the instruction is used."}
3 stands at the front.
:::

:::answer
**3, 4, 2, 1.** Every step hands something to the next one, so no other order works.
:::
::::

**Spot it:** a numbered list of steps with small letters such as $R1_r$, $TEMP1_w$, and “which is the correct order”.

:::trick{#trick-pairs title="Find the pairs" depth="quick"}
Pair each register that is written with the step that reads it. Each pair forbids some of the options.

- **Works when:** every register of the list is written once.
- **Fails when:** one is written twice, such as MDR in a load. Then ask which of the two values is meant.
- **Example:** 2 writes TEMP1, 1 reads it: every option with 1 before 2 falls.
:::

::::example{#ex-early view="row" level="easy" title="Y is read too early" adds="what a wrong order does" depth="quick"}
Somebody puts `R2out, SelectY, Add, Zin` before `R1out, Yin`. What does the machine add?

:::step{why="Y still holds a number of an earlier instruction."}
$R3 = \text{old } Y + R2$.
:::

:::answer
**A number that is left over, plus R2.** The machine gives no error message. That makes such faults hard to find.
:::

:::machine{#fig-ex-early spec="coa-06-ex-early" depth="quick"}
:::
::::

::::example{#ex-store view="row" level="medium" title="The steps of a store" adds="MDR is filled by the processor" depth="quick"}
`STORE R2, 2(R1)` after the fetch. Which steps?

:::step{why="First the address, as in a load."}
`R1out, Yin`. `IMMout, SelectY, Add, Zin`. `Zout, MARin`.
:::

:::step{why="Then the number, and memory writes."}
`R2out, MDRin, Write`. `WMFC`.
:::

:::answer
**5 steps.** The address and the number are two values, so they cross in two cycles.
:::

:::machine{#fig-ex-store spec="coa-06-ex-store" depth="quick"}
:::
::::

::::example{#ex-same view="row" level="gate" title="Which steps could be joined?" adds="one driver, several takers" depth="quick"}
Which of these can be **one** step on one bus? (a) `PCout, MARin, Yin`. (b) `R1out, R2out, Yin`. (c) `MDRout, R1in, Zout`. (d) `Zout, PCin, WMFC`.

:::step{why="Count the signals that end in “out”."}
(a) 1, (b) 2, (c) 2, (d) 1.
:::

:::answer
**(a) and (d).** One “out” in a step, but as many “in” as you like. `WMFC` does not use the bus.
:::
::::

:::pyq{id="cse-2020-cs-4" view="row" title="Order five control steps" tests="fig-order,trick-pairs" depth="quick"}
:::
:::practice{id="nx-coa-06-02-q04" view="row" title="Bring a load into order" depth="quick"}
:::
:::practice{id="nx-coa-06-02-q05" view="row" title="Which steps are allowed?" depth="quick"}
:::
:::practice{id="nx-coa-06-02-q06" view="row" title="Steps of a whole program" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-listen title="One speaks, many listen" depth="quick"}
Two registers can **take** a value in the same cycle. Two can never **send**. Forgetting the first gives too many cycles, forgetting the second too few.
:::

:::trap{#trap-minimum title="“Minimum” means overlap" depth="quick"}
If the question asks for the minimum, do bus work while memory reads. But look whether the result of the ALU may go onto the bus, or first needs a register.
:::

:::summary{#summary}
- One bus: one value in each cycle, any number of takers.
- Y holds the first number of the ALU, Z its result.
- Cycles: different values on the bus, plus cycles in which it must wait.
- A register wider than the bus crosses in pieces.
- Order: written before read. The fetch comes first.
- N16 on one bus: `ADD` 6 steps, `LOAD` and `STORE` 8, `JUMP` 4.
:::
