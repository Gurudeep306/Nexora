---
id: forwarding
subject: coa
chapter: pipelining
title: Hand the value over
order: 7
prerequisites: [data-hazards]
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

The cake is done. The baker carries it to the storeroom, writes it into the book, and you fetch it from the storeroom. Or the baker simply hands it to you across the table.

In the pipeline the storeroom is the register file. The value is ready after EX, but it reaches its register only in WB. This lesson takes the short way across the table.

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** `ADD R1, …` followed by a user of R1 costs 2 stalls. Such pairs stand in every program.
- **The obvious way:** Let the compiler put other instructions in between.
- **Where it hurts:** Often there is nothing useful to put there.
- **The idea:** The value already **exists** at the end of EX, in a latch. A few wires bring it from there straight back to the ALU.
:::

:::terms{#terms}
- **Forwarding:** Taking a value from a latch before it stands in its register. Also called bypassing or short-circuiting.
- **Forwarding path:** The wires from a latch back to the input of the ALU.
- **Multiplexer:** A switch in front of the ALU. It chooses between the register and the forwarded value.
- **Load-use hazard:** A LOAD, directly followed by an instruction that needs the loaded value.
- **Interlock:** The circuit that holds an instruction back when even forwarding is too late.
:::

:::world{#world}
- **Everywhere:** Practically every pipelined processor forwards. The wires and switches are cheap, compared with the cycles they save.
- **Compilers:** They still move a useful line between a LOAD and its user.
- **Elsewhere:** A relay runner hands over the baton while running, and does not lay it on a table first.
:::

## Which moves can be saved?

**Picture it:** you put a letter into your letterbox, and a friend takes it out at once. Give it to your friend directly. But if the letter must also be in the box tomorrow, put a copy in.

:::machine{#fig-moves spec="coa-07-moves" depth="quick"}
:::

**Rule:** a replacement is right only if afterwards **every** register and the memory hold the same as before.

- Store, then load the same place: load from the register instead. The store stays.
- Load the same place twice: the second time copy the register.
- Store twice to the same place: only the last store counts.

::::example{#ex-moves level="easy" title="Store, then load twice" depth="quick"}
R1 → M, M → R2, M → R3. How can it be done with one trip to memory?

:::step{why="R2 gets what R1 holds. No trip is needed for that."}
R1 → R2.
:::

:::step{why="The same holds for R3."}
R1 → R3.
:::

:::step{why="Memory must still hold the value at the end."}
R1 → M.
:::

:::answer
R1 → R2, R1 → R3, R1 → M: **one** trip instead of three.
:::
::::

**Spot it:** “can be replaced by”, “irrespective of the instructions that follow”.

:::trick{#trick-final title="Compare the end, place by place" depth="quick"}
Write a into R1, b into R2, m into M. Run both sides. Compare every register **and** memory.

- **Works when:** both sides start from the same values.
- **Fails when:** you compare only the register that was asked for. A missing store shows up in M.
- **Example:** R1 → M, M → R2 leaves M = a. The version R1 → R2 alone leaves M = m: wrong.
:::

::::example{#ex-twiceload view="row" level="easy" title="Load twice" adds="a copy between registers is cheaper than memory" depth="quick"}
M → R1, M → R2. Save one trip.

:::step{why="After the first move R1 holds the value."}
M → R1, then R1 → R2.
:::

:::answer
**One** trip instead of two, and the same end.
:::

:::machine{#fig-ex-twiceload spec="coa-07-ex-twice-load" depth="quick"}
:::
::::

::::example{#ex-dead view="row" level="medium" title="A store nobody sees" adds="an overwritten value was never needed" depth="quick"}
R1 → M, R2 → M. Which of the two can go?

:::step{why="The second store writes over the first one."}
At the end M holds the value of R2.
:::

:::step{why="Nobody read M in between."}
The first store is dead.
:::

:::answer
The **first**. Leaving out the second would leave the wrong value in M.
:::

:::machine{#fig-ex-dead spec="coa-07-ex-dead" depth="quick"}
:::
::::

::::example{#ex-between view="row" level="gate" title="Somebody reads in between" adds="the rule holds only for neighbours" depth="quick"}
R1 → M, M → R3, R2 → M. Is the first store dead now?

:::step{why="R3 reads M before it is overwritten."}
R3 must get the value of R1.
:::

:::step{why="That works without memory too."}
R1 → R3, then R2 → M.
:::

:::answer
Only if R3 gets its value **directly** from R1. Just leaving the store out would be wrong.
:::
::::

:::pyq{id="it-2004-it-46" view="row" title="One trip instead of three" tests="trick-final,ex-moves" depth="quick"}
:::
:::note{#note-print title="A printing error in the question of 2004" depth="quick"}
Option (D) prints “R1 → R3” twice. The first one must read **R1 → R2**, otherwise R2 never gets the value. No other option is right, so (D) is meant.
:::

:::pyq{id="it-2007-cs-39" view="row" title="Four replacements" tests="trick-final,fig-moves" depth="quick"}
:::
:::practice{id="nx-coa-07-07-q01" view="row" title="Which sequences do the same?" depth="quick"}
:::

## Cycles with forwarding

**Picture it:** the relay race. The baton can be handed on at the moment the first runner has it, never earlier. Nobody can hand it back in time.

:::machine{#fig-forward spec="coa-07-forward" depth="quick"}
:::

**Rule:** a value goes from the **end** of the stage that makes it to the **start** of EX in a later cycle.

| Writer | Ready after | Next line waits |
|---|---|---|
| ADD, SUB, … | EX | 0 cycles |
| LOAD | ME | **1** cycle |

$$\text{cycles} = k + (n - 1) + \text{number of load-use pairs}$$

::::example{#ex-use level="easy" title="LOAD and two users" depth="quick"}
`LOAD R1, 0(R2)`, `SUB R4, R1, R5`, `AND R6, R1, R7`, five stages, with forwarding.

:::step{why="LOAD has the value after ME, at the end of cycle 4."}
SUB can be in EX from cycle 5 on. Without the hazard: 4.
:::

:::step{why="AND comes behind SUB and is late already."}
No further stall.
:::

:::step{why="Three lines without stalls take 7 cycles."}
$7 + 1 = 8$.
:::

:::answer
**8** cycles. The one stall after a LOAD cannot be removed by any wire.
:::
::::

**Spot it:** “operand forwarding is used”. Then ask at once: in which stage does LOAD get its value?

:::trick{#trick-loaduse title="Count LOAD and its next line" depth="quick"}
Run down the program. Look only at LOADs: does the **very next** line use the value in its ALU? Each time: +1. Nothing else costs anything.

- **Works when:** five stages, one cycle each, forwarding everywhere.
- **Fails when:** LOAD gets its value in EX, as in a 4-stage pipe: then it costs nothing. Or EX takes several cycles: then add those up as well.
- **Example:** LOAD, ADD, STORE, where each needs the line before: 7 + 1 = 8.
:::

:::trick{#trick-gaps title="A table of latencies" depth="quick"}
Give each line a start: the line before + 1, or producer + 1 + latency, whichever is later. The last start is the answer.

- **Works when:** the question gives latencies between producer and user, and one cycle per instruction.
- **Fails when:** latency is meant as “may start after so many cycles”, with the own cycle counted in. Read the definition.
- **Example:** ALU → ALU with latency 2, producer in cycle 5: user in cycle 8.
:::

::::example{#ex-alu view="row" level="easy" title="ADD after ADD" adds="forwarding removes these stalls completely" depth="quick"}
`ADD R1, …`, `SUB R4, R1, R5`, `AND R6, R4, R1`. How many cycles with and without forwarding?

:::step{why="Each value is ready after EX, just in time for the next EX."}
With: $5 + 2 = 7$.
:::

:::step{why="Without, two pairs with distance 1 cost 2 stalls each."}
Without: $7 + 4 = 11$.
:::

:::answer
**7** and **11**.
:::

:::machine{#fig-ex-alu spec="coa-07-ex-alu" depth="quick"}
:::
::::

::::example{#ex-loaduse view="row" level="medium" title="LOAD, ADD, STORE" adds="only the LOAD costs" depth="quick"}
`LOAD R1, 0(R2)`, `ADD R3, R1, R1`, `STORE R3, 4(R2)`, with forwarding.

:::step{why="LOAD is directly followed by its user."}
+1.
:::

:::step{why="ADD hands its sum to STORE in time."}
+0.
:::

:::answer
$5 + 2 + 1 = $ **8** cycles. Without forwarding 11.
:::

:::machine{#fig-ex-loaduse spec="coa-07-ex-loaduse" depth="quick"}
:::
::::

::::example{#ex-reorder view="row" level="medium" title="Another order" adds="the compiler removes what the wires cannot" depth="quick"}
`LOAD R1`, `ADD R2, R1, R1`, `LOAD R3`, `ADD R4, R3, R2`. Save the stalls without changing the result.

:::step{why="Both LOADs are directly followed by their users."}
$8 + 2 = 10$ cycles.
:::

:::step{why="The second LOAD needs nothing from the first ADD. Move it up."}
LOAD, LOAD, ADD, ADD: no user stands right behind its LOAD.
:::

:::answer
**8** cycles instead of 10.
:::

:::machine{#fig-ex-reorder spec="coa-07-ex-reorder" depth="quick"}
:::
::::

::::example{#ex-latency view="row" level="gate" title="Gaps from a table" adds="a table of latencies instead of stages" depth="quick"}
Latency between LOAD and an ALU operation: 1. Between two ALU operations: 2. `LOAD R1`, `ADD R2, R1, R3`, `SUB R4, R2, R1`. In which cycle does SUB start?

:::step{why="LOAD starts in cycle 1. One cycle must lie between."}
ADD: $1 + 1 + 1 = 3$.
:::

:::step{why="Two cycles must lie between ADD and SUB."}
SUB: $3 + 1 + 2 = 6$.
:::

:::answer
In cycle **6**.
:::

:::machine{#fig-ex-latency spec="coa-07-ex-latency" depth="quick"}
:::
::::

:::pyq{id="cse-2005-cs-68" view="row" title="LOAD, ADD, SUB" tests="trick-loaduse,fig-forward" depth="quick"}
:::
:::pyq{id="it-2006-cs-79" view="row" title="LOAD and STORE in EX" tests="trick-loaduse" depth="quick"}
:::
:::pyq{id="it-2007-cs-41" view="row" title="Latencies from a table" tests="trick-gaps,ex-latency" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-53" view="row" title="Speedup by forwarding" tests="fig-forward" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-20" view="row" title="Four statements" tests="trick-loaduse,fig-forward" depth="quick"}
:::
:::practice{id="nx-coa-07-07-q02" view="row" title="Two LOADs, two users" depth="quick"}
:::
:::practice{id="nx-coa-07-07-q03" view="row" title="Four stages, long MUL" depth="quick"}
:::
:::practice{id="nx-coa-07-07-q04" view="row" title="What can forwarding do?" depth="quick"}
:::
:::practice{id="nx-coa-07-07-q05" view="row" title="With and without" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-back title="Never back in time" depth="quick"}
A LOAD has its value at the **end** of cycle 4. The next line would need it at the **start** of cycle 4. No wire can do that.
:::

:::trap{#trap-store title="STORE right after LOAD" depth="quick"}
A STORE needs its value only in ME. With an extra path from ME to ME, LOAD and then STORE of the same value costs nothing. Count it that way only if the question gives such a path.
:::

:::summary{#summary}
- Forwarding takes a value from a latch, before it stands in its register.
- ALU → next line: no stall. LOAD → next line: one stall.
- Forwarding goes only forward in time, and needs extra wires and multiplexers.
- A replacement is right when all registers and memory end the same.
- A latency table: start = max(line before + 1, producer + 1 + latency).
:::

Next: [Which way does it go?](lesson:branch-hazards).
