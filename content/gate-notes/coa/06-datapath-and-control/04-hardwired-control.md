---
id: hardwired-control
subject: coa
chapter: datapath-and-control
title: Control from gates
order: 4
prerequisites: [one-bus]
pyq_topics: [coa/datapath]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every step of the machine N16 is computed from its control signals, and checked against its instruction set."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 7, and Mano, Computer System Architecture, chapters 4, 5 and 7."
updated: "2026-12-28"
---

Every step of an instruction is a handful of signals that are on. But who switches them on? There is no small person inside with a list.

The answer is plain: a counter that knows **which step** it is, a decoder that knows **which instruction**, and gates that join the two.

Scope: **GATE 2027**. The usual question gives you a table and asks for the equation of one signal.

:::why{#why}
- **The problem:** In step 4 of an `ADD`, `RAout` must be on. In step 4 of a `JUMP` it must not.
- **The obvious way:** Give every instruction a circuit of its own.
- **Where it hurts:** Forty instructions, forty circuits, and all of them want to drive the same wires. Most of them would do nearly the same.
- **The idea:** Do not ask “what does this instruction do?” Ask for each **signal**: “when is it on?” Every answer is a short sentence with AND and OR, and such a sentence is a few gates.
:::

:::terms{#terms}
- **Control unit:** The part that switches the control signals on and off.
- **Hardwired control:** A control unit made of gates.
- **T1, T2, …:** Wires of the step decoder. `T3` is 1 only in the third step.
- **I1, I2, …** or `ADD`, `LOAD`: Wires of the instruction decoder. Exactly one of them is 1.
- **End:** The signal that sets the step counter back.
- **Term:** One AND in the equation, such as $T_4 \cdot ADD$.
:::

## Reading a timetable

A school has one hall. When must somebody open it? You could learn the whole timetable by heart. Or you write one sentence.

:::machine{#fig-plan spec="coa-06-plan" depth="quick"}
:::

“In the first hour always, in the second on Tuesday and Wednesday.” The days are the instructions, the hours are the steps, the hall is a signal.

## The same for a signal

These are the steps of three instructions on one bus. Choose a signal and watch its row of gates grow.

:::machine{#fig-equation spec="coa-06-equation" depth="quick"}
:::

:::world{#world}
- **A washing machine:** “Pump on” is a sentence of this kind too: in step 3 of every programme, in step 7 only of “wool”.
- **RISC processors:** Their instructions are few and alike, so the equations stay short. Most are hardwired.
- **Traffic lights:** A counter for the phases, and gates for each lamp.
- **When it is not this simple:** Conditions join in. “Zero” or “memory is ready” become further factors in a term.
:::

## The equation of a signal

**Picture it:** you go through the timetable hour by hour, column by column. Is the hall in use for **all** classes in this hour? Then the hour alone is enough. Only for some? Then you must name them.

**Rule:** take one step after the other.

- Signal on for **all** instructions: the term is $T_k$ alone.
- On for some: $T_k \cdot (I_a + I_b + \ldots)$.
- On for none: no term.

$$S = \sum_k T_k \cdot (\text{instructions that use } S \text{ in step } k)$$

::::example{#ex-table level="easy" title="Out of a small table" depth="quick"}
| | T1 | T2 | T3 |
|---|---|---|---|
| I1 | In | Out | In |
| I2 | In | In | Out |
| I3 | In | In | End |

What is the equation of the signal In?

:::step{why="T1: all three rows have In."}
$T_1$.
:::

:::step{why="T2: rows 2 and 3. T3: only row 1."}
$T_2 \cdot (I_2 + I_3)$ and $T_3 \cdot I_1$.
:::

:::answer
$In = T_1 + T_2 \cdot (I_2 + I_3) + T_3 \cdot I_1$.
:::
::::

:::machine{#fig-ex-in spec="coa-06-ex-in" depth="quick"}
:::

**Spot it:** a table with T1, T2, … and “which expression generates the control signal …”.

:::trick{#trick-differ title="Look where the options differ" depth="quick"}
Do not work out everything. Find one term that some options have and others do not. Check this one place in the table.

- **Works when:** the options are written in the same form.
- **Fails when:** they are written differently but mean the same. Then compare them term by term.
- **Example:** options with $T_1 I_1$ and with $T_1$ alone: is the signal on in T1 for **every** instruction?
:::

::::example{#ex-out view="row" level="easy" title="The signal Out" adds="no term for all" depth="quick"}
The same table. What is the equation of Out?

:::step{why="T1: nowhere. T2: only I1. T3: only I2."}
Two terms with one instruction each.
:::

:::answer
$Out = T_2 \cdot I_1 + T_3 \cdot I_2$: two ANDs and one OR.
:::

:::machine{#fig-ex-out spec="coa-06-ex-out" depth="quick"}
:::
::::

::::example{#ex-n16 view="row" level="medium" title="PCin of N16" adds="from the steps to the equation" depth="quick"}
On one bus, `ADD` and `LOAD` use PCin only in T2. `JUMP` uses it in T2 and T4. `BEQ` in T2, and in T8 if it jumps. What is the equation for these four?

:::step{why="T2 is part of the fetch, the same for all."}
$T_2$.
:::

:::step{why="The others stand alone. T8 is only reached if the jump is taken."}
$T_4 \cdot JUMP$ and $T_8 \cdot BEQ$.
:::

:::answer
$PCin = T_2 + T_4 \cdot JUMP + T_8 \cdot BEQ$. The condition has done its work already, in the step that ends the instruction early.
:::

:::machine{#fig-ex-n16 spec="coa-06-ex-n16" depth="quick"}
:::
::::

::::example{#ex-short view="row" level="gate" title="Fewer factors" adds="steps that others never reach" depth="quick"}
I1 has 5 steps, I2 and I3 have 4. In T5, I1 switches S on. A colleague writes $T_5$ instead of $T_5 \cdot I_1$. Is that wrong?

:::step{why="Can T5 be 1 while I2 or I3 is running?"}
No. Their End sets the counter back after T4.
:::

:::answer
**It is right**, and saves a gate. In an exam, though, take the form that the options use.
:::
::::

:::pyq{id="it-2004-it-49" view="row" title="The equation of Ain" tests="fig-equation,trick-differ" depth="quick"}
:::
:::pyq{id="it-2005-cs-45" view="row" title="Equations of S5 and S10" tests="ex-table,trick-differ" depth="quick"}
:::
:::practice{id="nx-coa-06-04-q01" view="row" title="Read an equation off a table" depth="quick"}
:::
:::practice{id="nx-coa-06-04-q02" view="row" title="Which statements are right?" depth="quick"}
:::
:::practice{id="nx-coa-06-04-q03" view="row" title="Count the gates" depth="quick"}
:::

## The whole controller

**Picture it:** a conductor beats time, the score says which piece it is. Each player looks at both, and knows when to play.

:::machine{#fig-hardwired spec="coa-06-hardwired" depth="quick"}
:::

**Rule:** a hardwired controller has four parts.

1. A **step counter**, moved on by the clock and set back by `End`.
2. A **step decoder**: out of the count it makes T1, T2, …
3. An **instruction decoder**: out of the opcode it makes one wire for each instruction.
4. **Gates**: one equation for each signal. Flags go in here too.

For $k$ steps the counter needs $\lceil \log_2 k \rceil$ flip-flops. Without a decoder, a ring of $k$ flip-flops does the same: one of them is 1, and the 1 walks on. That is called **one-hot**.

::::example{#ex-parts level="easy" title="How large are counter and decoder?" depth="quick"}
The longest instruction has 8 steps. The opcode has 5 bits. How many flip-flops has the counter, and how many wires come out of the two decoders?

:::step{why="8 steps need 8 different counts."}
3 flip-flops, 8 wires.
:::

:::step{why="5 bits make 32 patterns."}
32 wires.
:::

:::answer
**3 flip-flops, 8 and 32 wires.** A one-hot ring would need 8 flip-flops, and no step decoder.
:::
::::

**Spot it:** “draw the logic of the hardwired controller”, “state assignment”, or a question on the parts of a control unit.

:::trick{#trick-onehot title="One flip-flop for each step" depth="quick"}
To design a small controller by hand, take one flip-flop for each step. The output of number $k$ is $T_k$, and it feeds number $k+1$.

- **Works when:** there are few steps in a fixed order.
- **Fails when:** the question asks for the fewest flip-flops. Then use a counter with a decoder.
- **Example:** a fetch with 4 steps: 4 flip-flops one-hot, 2 with a counter.
:::

::::example{#ex-jump view="row" level="easy" title="JUMP goes through" adds="End sets the counter back" depth="quick"}
When does the controller look at the instruction for the first time, and when does the next instruction begin?

:::step{why="T1 to T3 are the fetch. IR is filled at the end of T3."}
In T4.
:::

:::answer
In **T4**, and T4 also has `End`. So the counter goes back to T1 after 4 steps.
:::

:::machine{#fig-ex-jump spec="coa-06-ex-jump" depth="quick"}
:::
::::

::::example{#ex-load view="row" level="medium" title="LOAD goes through" adds="steps with hardly a signal" depth="quick"}
`LOAD` has a step in which only WMFC is on. Why is it not left out?

:::step{why="Memory needs time. If the counter went on, MDRout would come too early."}
R1 would get the old content of MDR.
:::

:::answer
It is a **waiting step**. With a slow memory, WMFC even stops the counter until the word is there.
:::

:::machine{#fig-ex-load spec="coa-06-ex-load" depth="quick"}
:::
::::

::::example{#ex-new view="row" level="gate" title="One more instruction" adds="the price of a change" depth="quick"}
A hardwired processor gets a new instruction with 6 steps. Its own three steps use 4, 5 and 2 signals. How many equations may have to be changed?

:::step{why="Each signal has an equation of its own, and each needs a further term."}
At most $4 + 5 + 2 = 11$, if all these signals are different.
:::

:::answer
**Up to 11 equations**, so the gates have to be designed again. That is the weak point of this kind of control, and the reason for the next lesson.
:::
::::

:::pyq{id="cse-1991-b-7-b" view="row" title="Draw the controller of a fetch" tests="fig-hardwired,trick-onehot" depth="quick"}
:::
:::practice{id="nx-coa-06-04-q04" view="row" title="Size of the decoders" depth="quick"}
:::
:::practice{id="nx-coa-06-04-q05" view="row" title="Parts of the controller" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-all title="On for all needs no instruction" depth="quick"}
If a signal is on in step 3 of **every** instruction, the term is just $T_3$. Adding $(I_1 + I_2 + I_3)$ behind it is not wrong, but no option will show it.
:::

:::trap{#trap-column title="Go down the column" depth="quick"}
People read the table row by row and forget a place. Go through it step by step. For each step ask all instructions.
:::

:::summary{#summary}
- Ask for each signal when it is on, not for each instruction what it does.
- $S = \sum T_k \cdot (\text{instructions})$. On for all: $T_k$ alone.
- Parts: step counter, step decoder, instruction decoder, gates.
- $k$ steps: $\lceil \log_2 k \rceil$ flip-flops with a decoder, or $k$ of them one-hot.
- The fetch needs no instruction decoder. IR is filled only at its end.
- Fast, but a change means new gates.
:::
