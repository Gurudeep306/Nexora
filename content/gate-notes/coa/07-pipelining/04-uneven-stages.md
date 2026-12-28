---
id: uneven-stages
subject: coa
chapter: pipelining
title: When a stage takes several cycles
order: 4
prerequisites: [pipeline-clock]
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

A supermarket has one checkout. Most people carry three things, but one of them has a full trolley. Everybody behind waits, even with a single bottle of milk in the hand.

So far every stage took exactly one cycle. But a multiplication is a full trolley: it stays in EX for three cycles or more. Now the count needs a picture, or one good rule.

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** ADD is ready after one cycle in EX. MUL needs 3, DIV even more.
- **The obvious way:** Make the clock so slow that even DIV fits into one cycle.
- **Where it hurts:** Then every ADD also takes as long as a DIV, and there are far more ADDs.
- **The idea:** Keep the clock fast. A slow instruction stays in its stage for **several cycles**, and those behind it wait.
:::

:::terms{#terms}
- **Space-time diagram:** One row for each instruction, one column for each cycle.
- **Occupied:** A stage that still works on somebody. Nobody else may enter.
- **In order:** The instructions keep their order. Nobody overtakes.
- **Buffer:** A place beside the stage where a finished instruction can wait, so that the stage is free again.
- **Forwarding:** A result goes straight from the end of EX to the next user, before it stands in the register.
:::

:::world{#world}
- **Real multiplications:** On many processors an integer multiplication takes about 3 cycles, a division 10 or more.
- **The way out:** Large processors have several units side by side. Then an ADD need not queue behind a DIV.
- **In the exam:** A small table with cycles, or MUL with 3 and DIV with 6 cycles. Asked: when is everything finished?
:::

## Count the cycles

**Picture it:** one checkout after the other. You go to the next one when **you** are done here and **it** is free there. Whichever comes later decides.

Change the numbers and watch where the holes come from.

:::machine{#fig-uneven spec="coa-07-uneven" depth="quick"}
:::

**Rule:** fill a table row by row. An instruction ends a stage when both are over, and its own work is done:

$$E(i, s) = \max\big(\underbrace{E(i, s-1)}_{\text{I am ready}},\ \underbrace{E(i-1, s)}_{\text{the stage is free}}\big) + t(i, s)$$

Look to the **left**, look **up**, take the larger, add your own time. The bottom right corner is the answer.

::::example{#ex-grid level="easy" title="Left, up, larger, add" depth="quick"}
Cycles in F, D, E, W. I1: 1 2 1 1. I2: 2 1 3 1. I3: 1 1 1 2. When is everything finished?

:::step{why="The first row has nobody above it: just add up."}
I1 ends at 1, 3, 4, 5.
:::

:::step{why="E is long for I2: it holds up everything behind it."}
I2: $1 + 2 = 3$, then $\max(3, 3) + 1 = 4$, then $\max(4, 4) + 3 = 7$, then $\max(7, 5) + 1 = 8$.
:::

:::step{why="I3 is ready at 5, but E is free only at 7. The larger one counts."}
I3: $3 + 1 = 4$, then $\max(4, 4) + 1 = 5$, then $\max(5, 7) + 1 = 8$, then $\max(8, 8) + 2 = 10$.
:::

:::answer
After **10** cycles.
:::
::::

**Spot it:** a table with cycles for each instruction and stage, or “for i = 1 to 2”: then write the rows twice.

:::trick{#trick-onelong title="Only one uneven stage" depth="quick"}
No table at all: add up the cycles of the uneven stage, and add 1 for each **other** stage. With k stages: sum + k − 1.

- **Works when:** all other stages need one cycle, and nobody waits for a value.
- **Fails when:** two stages are uneven. Then holes can move. Fill the table.
- **Example:** PO takes 3, 2, 2 and 1 cycles in a pipe of 5 stages: 8 + 4 = 12.
:::

::::example{#ex-onelong view="row" level="easy" title="Only E takes longer" adds="the short way for one slow stage" depth="quick"}
Three instructions need 3, 1 and 2 cycles in E. F, D and W take one cycle. How many cycles in all?

:::step{why="The slow stage works without a pause."}
$3 + 1 + 2 = 6$ cycles.
:::

:::step{why="Before it the first goes through F and D, after it the last goes through W."}
$2 + 1 = 3$ cycles.
:::

:::answer
**9** cycles.
:::

:::machine{#fig-ex-onelong spec="coa-07-ex-onelong" depth="quick"}
:::
::::

::::example{#ex-loop view="row" level="medium" title="A loop of two rounds" adds="a loop is only a longer list" depth="quick"}
Cycles in S1, S2, S3. I1: 2 1 1. I2: 1 2 1. The loop runs twice. When is it finished?

:::step{why="The first round starts in an empty pipe."}
Rows I1, I2: they end at 2 3 4 and 3 5 6.
:::

:::step{why="The second round goes on right behind it."}
I1, I2 again: 5 6 7 and 6 8 9.
:::

:::answer
After **9** cycles. Not $2 \times 6 = 12$: the second round starts while the first still runs.
:::

:::machine{#fig-ex-loop spec="coa-07-ex-loop" depth="quick"}
:::
::::

::::example{#ex-buffer view="row" level="gate" title="Beside the stage, or in it" adds="what a buffer between the stages is worth" depth="quick"}
Cycles in S1, S2, S3. I1: 1 2 1. I2: 1 1 1. I3: 2 1 1. How long does it take with a waiting place beside each stage, and how long without?

:::step{why="I2 leaves S1 after cycle 2 and waits beside it."}
With: I3 is in S1 in cycles 3 and 4, and ends at 6.
:::

:::step{why="S2 is still busy with I1, so I2 blocks S1 in cycle 3."}
Without: I3 enters S1 only in cycle 4, and ends at 7.
:::

:::answer
**6** with, **7** without. Past questions with such tables count **with** waiting places.
:::

:::machine{#fig-ex-buffer spec="coa-07-ex-buffer" depth="quick"}
:::
::::

:::pyq{id="cse-1999-b-61" view="row" title="Five instructions, four stages" tests="fig-uneven,ex-grid" depth="quick"}
:::
:::pyq{id="it-2004-it-47" view="row" title="Second round of a loop" tests="fig-uneven,ex-loop" depth="quick"}
:::
:::pyq{id="cse-2009-cs-28" view="row" title="A loop with two rounds" tests="ex-loop,ex-buffer" depth="quick"}
:::
:::note{#note-buffer title="An assumption in the question of 2009" depth="quick"}
Without waiting places the loop would take 25 cycles, and 25 is no option. So the key, 23, counts with them. The rule above does that by itself.
:::

:::pyq{id="cse-2018-cs-50" view="row" title="100 instructions, one uneven stage" tests="trick-onelong" depth="quick"}
:::
:::practice{id="nx-coa-07-04-q01" view="row" title="Fill the table" depth="quick"}
:::
:::practice{id="nx-coa-07-04-q02" view="row" title="Sixty instructions" depth="quick"}
:::
:::practice{id="nx-coa-07-04-q03" view="row" title="Two rounds" depth="quick"}
:::

## Cycles and dependence together

**Picture it:** the person behind the full trolley is a friend who needs the receipt. The friend has to wait for the checkout anyway. Needing the receipt costs no extra time, as long as it is handed over at once.

:::machine{#fig-long spec="coa-07-long" depth="quick"}
:::

**Rule:** with forwarding from the end of EX to the start of EX, the count is the same as without any dependence:

$$\text{cycles} = \sum t_{EX} + (k - 1)$$

The next instruction could not enter EX earlier anyway. Without forwarding it reads its registers only when the value is written: up to two more cycles for each such pair.

::::example{#ex-both level="easy" title="MUL, ADD, SUB in a row" depth="quick"}
Stages IF, ID, EX, WB. MUL needs 3 cycles in EX. ADD uses the result of MUL, SUB that of ADD. Forwarding is there.

:::step{why="MUL is in EX in the cycles 3, 4 and 5."}
Its value is ready at the end of cycle 5.
:::

:::step{why="ADD gets it handed over, and EX is free at the same moment."}
ADD in EX: cycle 6. SUB: cycle 7.
:::

:::step{why="SUB writes one cycle later."}
Cycle 8. The rule says the same: $3 + 1 + 1 + 3 = 8$.
:::

:::answer
**8** cycles, as if nobody needed anybody.
:::
::::

**Spot it:** “operand forwarding is used”, together with cycles for MUL and DIV in **one** stage.

:::trick{#trick-nodep title="Forwarding: forget the arrows" depth="quick"}
If the result is made in the slow stage, and forwarding is on, do not look at the registers at all. Sum of the cycles, plus k − 1.

- **Works when:** one unit works for all, in order, and values go from its end to its start.
- **Fails when:** there is no forwarding, or a LOAD gets its value in a **later** stage than EX.
- **Example:** ADD, MUL, SUB with 1, 3, 1 cycles and 4 stages: 5 + 3 = 8.
:::

::::example{#ex-chain view="row" level="easy" title="A chain" adds="three that wait for each other" depth="quick"}
Stages IF, ID, EX, WB, with forwarding. ADD R1, then MUL (3 cycles) that reads R1, then SUB that reads the product. How many cycles?

:::step{why="EX makes every result and hands it on at once."}
$1 + 3 + 1 = 5$.
:::

:::step{why="IF, ID and WB add one cycle each."}
$5 + 3 = 8$.
:::

:::answer
**8** cycles.
:::

:::machine{#fig-ex-chain spec="coa-07-ex-chain" depth="quick"}
:::
::::

::::example{#ex-without view="row" level="medium" title="The same without forwarding" adds="the way through the register costs cycles" depth="quick"}
MUL (3 cycles in EX) writes R1, ADD reads R1. Stages IF, ID, EX, WB. The register is written in the first half of WB and read in the second half of ID. How long with, how long without forwarding?

:::step{why="The product goes straight from EX to EX."}
With: ADD is in EX in cycle 6. It ends in cycle 7.
:::

:::step{why="ADD may read in ID only when MUL is in WB, cycle 6."}
Without: EX in cycle 7, WB in cycle 8.
:::

:::answer
**7** and **8** cycles.
:::

:::machine{#fig-ex-without spec="coa-07-ex-without" depth="quick"}
:::
::::

::::example{#ex-distance view="row" level="gate" title="One line in between" adds="a neighbour in between uses up the waiting time" depth="quick"}
Without forwarding: MUL R1 (3 cycles), then an ADD that needs nothing, then SUB that reads R1. Stages IF, ID, EX, WB. Does SUB still wait for the value?

:::step{why="MUL writes in cycle 6."}
SUB may read in cycle 6.
:::

:::step{why="ADD waits in ID while MUL is in EX, and moves on in cycle 6."}
So ID is free for SUB in cycle 6, not earlier.
:::

:::step{why="Both come true in the same cycle."}
SUB: ID in 6, EX in 7, WB in 8.
:::

:::answer
**No.** 8 cycles, the same as with forwarding.
:::
::::

:::pyq{id="cse-2007-cs-37" view="row" title="ADD, MUL, SUB" tests="fig-long,trick-nodep" depth="quick"}
:::
:::pyq{id="cse-2010-cs-33" view="row" title="MUL, DIV, ADD, SUB" tests="trick-nodep" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-44" view="row" title="Four stages, and 13 cycles" tests="trick-nodep" depth="quick"}
:::
:::practice{id="nx-coa-07-04-q04" view="row" title="A chain in five stages" depth="quick"}
:::
:::practice{id="nx-coa-07-04-q05" view="row" title="Without forwarding" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-sumall title="Adding the slowest of each row" depth="quick"}
The largest number in each row, added up, is not the time. Holes and overlaps depend on the order. Fill the table.
:::

:::trap{#trap-round title="Two rounds are not twice one round" depth="quick"}
The second round starts long before the first one is finished.
:::

:::summary{#summary}
- $E(i,s) = \max(E(i,s-1),\ E(i-1,s)) + t(i,s)$: left, up, larger, add.
- Only one uneven stage: sum of its cycles + k − 1.
- With forwarding from EX to EX the dependences cost nothing extra.
- Without forwarding the reader waits in ID until the value is written.
- A loop is written out as a longer list.
:::

Next: [When two want the same part](lesson:sharing-units).
