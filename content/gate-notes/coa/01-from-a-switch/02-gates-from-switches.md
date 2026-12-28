---
id: gates-from-switches
subject: coa
chapter: from-a-switch
title: Gates out of switches
order: 2
prerequisites: [bit-from-a-switch]
pyq_topics: [coa/isa]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The circuits work out every value themselves; _checks/coa/ch01_gates_from_switches.py does it a second time."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, appendix A, and Patterson and Hennessy, Computer Organization and Design, appendix A."
  - "Apollo Guidance Computer: K. Shirriff, A computer built from NOR gates, righto.com, 2019."
updated: "2026-12-28"
---

A lift starts only when the door is shut **and** somebody has pressed a button. It would be deadly to get this wrong. Who checks it, millions of times a day, without ever getting tired?

You have one part so far: a switch worked by a wire. Two of them in a row already answered “are both 1?”. In this lesson such small groups of switches become **gates**, the bricks of everything that follows.

:::why{#why}
- **The problem:** A machine has to decide: start only if the door is shut and the button is pressed. A single switch cannot look at two things.
- **The obvious way:** Two switches in a row and a lamp, as in the last lesson.
- **Where it hurts:** The next circuit does not want light. It wants a **voltage**, a clean 1 or a clean 0. An open switch gives neither: its wire hangs in the air.
- **The idea:** Use two groups of switches. One can join the output to the power, the other to the ground, and always exactly one of them does.
:::

:::terms{#terms}
- **Gate:** A small circuit that answers one question about its inputs with 0 or 1. (The input wire of a transistor has the same name. That is bad luck.)
- **Output Y:** The wire on which the answer stands.
- **NOT:** Gives the other bit.
- **AND, OR:** 1 when both inputs are 1; 1 when at least one is.
- **NAND, NOR:** The same two, with the answer turned round.
- **XOR:** 1 when the inputs differ.
:::

## A question with two inputs

:::machine{#fig-lift spec="coa-01-lift" depth="quick"}
:::

There are only four cases, and the motor runs in one of them. That is all a gate is: a fixed answer for each case.

- The drawing with a flat back and a round front means **AND**.
- From the outside we need not know what is inside. Now we look inside anyway.

## The smallest gate: NOT

Take one switch with a ring and one without. The ring goes to the power, the other to the ground, and **the same wire A** works both.

:::machine{#fig-not spec="coa-01-not" depth="quick"}
:::

- A = 0 closes only the upper one. Y is joined to the power: 1.
- A = 1 closes only the lower one. Y is joined to the ground: 0.
- Never are both closed. That would join power and ground directly: a **short circuit**, and the chip gets hot.
- Never are both open. That would leave Y hanging.

:::intuition{#picture title="Keep this picture" depth="quick"}
The output is a rope with two teams: the upper one pulls it to the power, the lower one to the ground. A good circuit makes sure that always exactly **one** team pulls.
:::

:::world{#world}
- **Nearly every chip today:** Two halves that never pull together need almost no current while nothing changes. This way of building is called CMOS, and it is why a phone lasts a day.
- **The way to the Moon:** The logic of the Apollo Guidance Computer was built from one single kind of gate, a NOR with three inputs.
- **When it is not so clean:** While an output changes, both halves conduct for a moment, and wires have to be charged. That is where the warmth of a busy processor comes from.
:::

## What does this circuit of switches do?

**Picture it:** two people stand at a door, and the door opens only when both push. Seen from the other side it stays shut when at least one of them does nothing. It is one door, described twice.

- **Lower half:** two switches in a row. Y goes to the ground only if both close.
- **Upper half:** two switches with a ring, side by side. Y goes to the power as soon as one of the inputs is 0.
- So one half covers exactly the cases that the other one leaves out.

:::machine{#fig-nand spec="coa-01-nand" depth="quick"}
:::

**Rule:** the lower half says when Y is **0**. In a row means AND, side by side means OR. Then turn the answer round.

::::example{#ex-read level="easy" title="Read the four switches" depth="quick"}
In the figure A = 1 and B = 0. What is Y, and which gate is this?

:::step{why="The lower half is in a row, so both would have to be closed."}
B = 0 leaves one open. Y is not joined to the ground.
:::

:::step{why="The upper half is side by side, and its switches close at 0."}
The one at B is closed. Y is joined to the power, so Y = 1.
:::

:::step{why="Now all four cases at once."}
Y is 0 only for A = B = 1.
:::

:::answer
**Y = 1**, and the gate is a **NAND**: AND, turned round. It has 4 transistors, two for each input.
:::
::::

**Spot it:** a drawing of transistors between power and ground with one output, and the question “which function?” or “for which inputs is the output 0?”.

:::trick{#trick-lower title="Read only the lower half" depth="quick"}
Write the lower half as a formula: in a row a dot, side by side a plus. Put one bar over all of it. That is Y.

- **Works when:** the upper half is the mirror: where the lower one is in a row, it is side by side.
- **Fails when:** another gate follows. A NOT behind Y takes the bar away again, and the whole is an AND.
- **Example:** A and B in a row, C beside them: $Y = \overline{A \cdot B + C}$.
:::

::::example{#ex-count view="row" level="easy" title="Why NAND is cheaper than AND" adds="switches always turn the answer round" depth="quick"}
How many transistors do a NAND and an AND with two inputs have?

:::step{why="Two for each input: one below, one above."}
NAND: $2 \times 2 = 4$.
:::

:::step{why="Switches give the answer turned round, so AND needs a NOT behind it."}
AND: $4 + 2 = 6$.
:::

:::answer
**4 and 6.** This is why chips are full of NAND and NOR.
:::
::::

::::example{#ex-nor view="row" level="medium" title="The same four, placed differently" adds="side by side below, in a row above" depth="quick"}
Now the lower two stand side by side and the upper two in a row. What is Y?

:::step{why="Side by side: one closed switch is enough to pull Y down."}
Y = 0 as soon as A or B is 1.
:::

:::answer
$Y = \overline{A + B}$, a **NOR**. It is 1 in a single case, for A = B = 0.
:::

:::machine{#fig-ex-nor spec="coa-01-ex-nor" depth="quick"}
:::
::::

::::example{#ex-aoi view="row" level="gate" title="Six switches in one circuit" adds="a dot and a plus in one gate" depth="quick"}
Below, A and B stand in a row, and C stands beside both. For how many of the 8 settings is Y = 1?

:::step{why="Read the lower half, then turn it round."}
$Y = \overline{A \cdot B + C}$.
:::

:::step{why="Y is 1 when C is 0 and not both of A and B are 1."}
C = 0 leaves 4 settings, and (1, 1) drops out.
:::

:::answer
**3 settings.** One circuit of 6 switches does what would take an AND, an OR and a NOT.
:::

:::machine{#fig-ex-aoi spec="coa-01-ex-aoi" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-02-q01" view="row" title="Side by side in the lower half" depth="quick"}
:::
:::practice{id="nx-coa-01-02-q02" view="row" title="NAND with three inputs" depth="quick"}
:::
:::practice{id="nx-coa-01-02-q03" view="row" title="Three in a row" depth="quick"}
:::

## Any gate from NAND

**Picture it:** you have a big box of one single kind of brick. Other children have twenty kinds. Can you still build every house?

- With NAND the answer is yes.
- That is worth a lot: a factory that can make one gate well can make every circuit.

Start with NOT and let the picture grow. For each gate, tap the inputs and check it.

:::machine{#fig-from-nand spec="coa-01-from-nand" depth="quick"}
:::

1. **NOT:** give the same wire to both inputs. “Not both” of two equal bits is simply “not”.
2. **AND:** a NAND, and a NOT behind it to turn the answer back.
3. **OR:** turn both inputs round first. “Not both are 0” means that at least one is 1.
4. **XOR:** four gates. The first one tells the two others when both inputs are 1.

**Rule:** NAND alone is enough for every circuit, because NOT, AND and OR can be built from it. The same is true of NOR.

::::example{#ex-or level="medium" title="Follow one OR" depth="quick"}
OR is built from three NANDs. A = 0 and B = 1. Go through the gates.

:::step{why="Both inputs of the first gate are A."}
It gives NOT 0 = 1.
:::

:::step{why="Both inputs of the second gate are B."}
It gives NOT 1 = 0.
:::

:::step{why="The third gate gets 1 and 0. Not both are 1."}
It gives 1.
:::

:::answer
**1**, as OR should. Check the only other kind of case: for A = B = 0 the third gate gets 1 and 1, and gives 0.
:::
::::

**Spot it:** “using only two-input NAND gates”, “minimum number of NAND gates”, “functionally complete”.

:::trick{#trick-two-level title="Exchange both levels" depth="quick"}
A sum of products needs an AND level and then an OR. Exchange **every** gate for a NAND, and the function stays the same.

- **Works when:** every product has at least two letters.
- **Fails when:** a letter stands alone. In $AB + C$ it goes straight into the last gate, so it must be turned round first: one gate more.
- **Example:** $AB + CD$: two ANDs and an OR become 3 NANDs.
:::

::::example{#ex-held view="row" level="easy" title="One input held at 1" adds="a constant input changes what a gate does" depth="quick"}
One input of a NAND is tied to the power, the other is A. What does the gate do?

:::step{why="One of the two is always 1, so everything depends on A."}
A = 1: both are 1, so 0. A = 0: not both, so 1.
:::

:::answer
It is a **NOT**. This is a second way to build one, beside joining both inputs.
:::

:::machine{#fig-ex-held spec="coa-01-ex-held" depth="quick"}
:::
::::

::::example{#ex-nor-nand view="row" level="medium" title="NOR out of NAND" adds="one bar more means one gate more" depth="quick"}
How many NAND gates does a NOR need, built upon the OR above?

:::step{why="OR takes three: two to turn the inputs round, one to join them."}
3 gates.
:::

:::step{why="NOR is OR turned round, and a NAND with joined inputs turns round."}
One more.
:::

:::answer
**4 gates.**
:::
::::

::::example{#ex-two view="row" level="gate" title="Three gates, two questions" adds="two levels of NAND are AND, then OR" depth="quick"}
Two NANDs take (A, B) and (C, D), a third takes their outputs. What does the circuit answer?

:::step{why="A NAND is 1 as soon as one of its inputs is 0."}
Y = 1 when the first or the second gate gives 0.
:::

:::step{why="The first gives 0 only for A = B = 1, the second only for C = D = 1."}
So $Y = AB + CD$.
:::

:::answer
“**Are A and B both 1, or C and D?**” Of the 16 settings 7 give 1.
:::

:::machine{#fig-ex-two spec="coa-01-ex-two" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-02-q04" view="row" title="AND and OR from NAND" depth="quick"}
:::
:::practice{id="nx-coa-01-02-q05" view="row" title="What one NAND can do" depth="quick"}
:::
:::practice{id="nx-coa-01-02-q06" view="row" title="NOR in place of NAND" depth="quick"}
:::

How to simplify large formulas, and more about these gates, is taught in Digital Logic. Here we only need to know that every question about bits can be answered by a circuit.

## Mistakes that cost marks

:::trap{#trap-nand title="In a row is not yet AND" depth="quick"}
Two switches in a row close when both inputs are 1. But they join Y to the **ground**. So the output is 0 in that case: NAND, not AND.
:::

:::trap{#trap-short title="Both halves at once" depth="quick"}
If both halves could be closed for the same input, power and ground would be joined. A question that shows such a circuit asks you to notice it.
:::

:::summary{#summary}
- A gate answers one question about its inputs with a clean 0 or 1.
- The lower half can join Y to the ground, the upper half to the power. Exactly one of them does.
- NOT has 2 transistors, NAND and NOR have 4, AND and OR have 6.
- Read the lower half: in a row a dot, side by side a plus, and one bar over it.
- NAND alone builds everything: NOT 1 gate, AND 2, OR 3, XOR 4.
- A sum of products stays the same when all its gates become NAND.
:::
