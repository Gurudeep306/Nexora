---
id: branch-hazards
subject: coa
chapter: pipelining
title: Which way does it go?
order: 8
prerequisites: [forwarding]
pyq_topics: [coa/pipeline]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cycle is computed by a simulator, and checked by a second one."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 4, and Hennessy and Patterson, Computer Architecture, appendix C."
updated: "2026-12-28"
---

You read out the way to a friend who drives. “At the next crossing left or right?” you call, and your friend is already in the middle of the crossing.

The pipeline fetches a new line in every cycle. After a branch it must know **where** the next line stands. But the branch itself finds that out only two or three stages later.

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** `BEQ R1, R2, 9` jumps only if the two are equal. That is known after EX. Until then two more lines have come in.
- **The obvious way:** Stop fetching at every branch until the answer is there.
- **Where it hurts:** About every fifth instruction is a branch. With 2 lost cycles each, a program takes 40 % longer.
- **The idea:** Decide **earlier**, fill the gap with **useful** work, or **guess** and go on. A wrong guess is thrown away.
:::

:::terms{#terms}
- **Control hazard:** The next instruction to fetch is not known yet.
- **Taken:** The branch jumps. Not taken: it goes on with the next line.
- **Branch penalty:** The cycles that one branch costs.
- **Flush:** Wiping out the wrong instructions before they write anything.
- **Delay slot:** The place right behind the branch. In some machines it is always carried out.
- **Branch prediction:** Guessing the way from what the branch did before.
:::

:::world{#world}
- **Good guessers:** Today’s predictors are right far more than 9 times out of 10. With long pipelines nothing else would do.
- **Delay slots:** MIPS and SPARC had them. Newer designs such as RISC-V left them out and rely on guessing.
- **Your loops:** A loop that runs 100 times jumps back 99 times. That is easy to guess.
:::

## What does a branch cost?

**Picture it:** you drive on while your friend still looks at the map. The longer the look takes, the longer the way back.

:::machine{#fig-branch spec="coa-07-branch" depth="quick"}
:::

**Rule:** if the branch is decided at the **end** of stage s, the next right line is fetched one cycle later. That costs

$$\text{penalty} = s - 1$$

$$\text{CPI} = 1 + (\text{share of branches that pay}) \times (s - 1)$$

If the machine waits at every branch, all of them pay. If it goes on with the next line, only the **taken** ones pay.

::::example{#ex-cost level="easy" title="Every fourth line a branch" depth="quick"}
Five stages, branches decided at the end of EX, fetching stops until then. 25 % of the instructions are branches. What is the CPI?

:::step{why="EX is stage 3, and the next fetch comes after it."}
$3 - 1 = 2$ lost cycles.
:::

:::step{why="A quarter of the instructions pay them."}
$1 + 0.25 \times 2 = 1.5$.
:::

:::answer
CPI **1.5**: the program takes one and a half times as long.
:::
::::

**Spot it:** “stops fetching until the outcome is known”, “computed in the third stage”, “the branch target is I9”.

:::trick{#trick-stage title="Stage number minus one" depth="quick"}
Count the stages up to the decision, fetch included, and take one off. The number of stages behind it does not matter.

- **Works when:** fetching goes on in the cycle after the decision.
- **Fails when:** the question says that fetching begins only when the branch is **finished**. Then it is k − 1.
- **Example:** decided in EI, the fourth of five stages: 3 lost cycles.
:::

::::example{#ex-early view="row" level="easy" title="Decided in ID" adds="an earlier decision halves the price" depth="quick"}
The same program with 25 % branches. Now a comparator in ID decides the branch. What is the CPI?

:::step{why="ID is stage 2."}
$2 - 1 = 1$ lost cycle.
:::

:::step{why="A quarter pays it."}
$1 + 0.25 \times 1 = 1.25$.
:::

:::answer
**1.25** instead of 1.5.
:::

:::machine{#fig-ex-early spec="coa-07-ex-early" depth="quick"}
:::
::::

::::example{#ex-trust view="row" level="medium" title="Go on and hope" adds="only the taken branches pay" depth="quick"}
20 % branches, 60 % of them are taken. The decision comes at the end of EX. The machine goes on with the next line until then. What is the CPI?

:::step{why="A branch that does not jump costs nothing."}
It pays only if taken: $0.2 \times 0.6 = 0.12$.
:::

:::step{why="Each of these costs $3 - 1$ cycles."}
$1 + 0.12 \times 2 = 1.24$.
:::

:::answer
**1.24**. With waiting it would be 1.4.
:::

:::machine{#fig-ex-trust spec="coa-07-ex-trust" depth="quick"}
:::
::::

::::example{#ex-program view="row" level="gate" title="A program with one jump" adds="count only the lines that really run" depth="quick"}
A program has 10 instructions. I3 is a branch, it is taken and goes to I7. Five stages, decided at the end of EX. How many cycles?

:::step{why="I4, I5 and I6 are jumped over."}
7 instructions run.
:::

:::step{why="Without a hazard."}
$5 + 6 = 11$ cycles.
:::

:::step{why="One branch, decided in stage 3."}
$+2$.
:::

:::answer
**13** cycles.
:::
::::

:::pyq{id="cse-2000-b-12-a" view="row" title="Every fifth instruction waits" tests="trick-stage,ex-cost" depth="quick"}
:::
:::pyq{id="cse-2000-b-12-b" view="row" title="Only some of them wait" tests="ex-trust" depth="quick"}
:::
:::pyq{id="cse-2006-cs-42" view="row" title="A program of a billion instructions" tests="ex-cost" depth="quick"}
:::
:::pyq{id="cse-2013-cs-45" view="row" title="Twelve instructions, a jump to I9" tests="ex-program,trick-stage" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-43" view="row" title="Five stages become eight" tests="trick-stage" depth="quick"}
:::
:::practice{id="nx-coa-07-08-q01" view="row" title="Seven stages at 2 GHz" depth="quick"}
:::
:::practice{id="nx-coa-07-08-q02" view="row" title="A jump over five lines" depth="quick"}
:::

## The delay slot

**Picture it:** while your friend looks at the map, you clean the windscreen. It had to be done anyway, whichever way you go.

:::machine{#fig-slot spec="coa-07-slot" depth="quick"}
:::

**Rule:** the line behind the branch is **always** carried out. An instruction from before the branch may move there, if no line it jumps over, the branch included,

- reads what it writes,
- writes what it reads,
- writes the same register, or touches memory together with it when one of them is a STORE.

::::example{#ex-slot level="easy" title="Which one may move?" depth="quick"}
I1: `ADD R1, R2, R3`. I2: `SUB R4, R5, R6`. I3: `OR R7, R1, R2`. I4: `BEQ R4, R0, 9`. Test I1, I2 and I3.

:::step{why="I3 reads R1, which I1 writes."}
I1 stays.
:::

:::step{why="The branch reads R4, which I2 writes."}
I2 stays.
:::

:::step{why="Nobody behind I3 uses R7, and the branch changes nothing."}
I3 may move.
:::

:::answer
Only **I3**.
:::
::::

**Spot it:** “delayed branching”, “one branch delay slot”, “without any other program modification”.

:::trick{#trick-slot title="Start from the bottom" depth="quick"}
Go upwards from the branch. Cross out who makes the branch condition, then who feeds a line below it. What is left may move.

- **Works when:** one slot, and the instruction comes from before the branch.
- **Fails when:** two lines use memory and one is a STORE. They may mean the same place, so keep their order.
- **Example:** I4 makes the condition, I3 feeds I4, I1 feeds I3: only I2 is left.
:::

::::example{#ex-stays view="row" level="easy" title="It makes the condition" adds="the branch itself is a reader too" depth="quick"}
I1: `ADD R1, R2, R3`. I2: `OR R7, R5, R6`. I3: `BEQ R1, R0, 9`. Who may move into the slot?

:::step{why="The branch reads R1."}
I1 stays.
:::

:::step{why="Nobody reads R7."}
I2 may move.
:::

:::answer
Only **I2**.
:::

:::machine{#fig-ex-stays spec="coa-07-ex-stays" depth="quick"}
:::
::::

::::example{#ex-store view="row" level="medium" title="LOAD over STORE" adds="two addresses that may be the same" depth="quick"}
I1: `LOAD R1, 0(R2)`. I2: `STORE R3, 0(R4)`. I3: `BEQ R3, R0, 9`. May I1 move?

:::step{why="No register stands against it."}
But both use memory.
:::

:::step{why="R2 and R4 may hold the same address."}
Then the LOAD would read the new value.
:::

:::answer
**No.** Only I2 may move: it stands last, so it jumps over the branch alone.
:::

:::machine{#fig-ex-store spec="coa-07-ex-store" depth="quick"}
:::
::::

::::example{#ex-worth view="row" level="gate" title="What is a filled slot worth?" adds="a slot saves one cycle, when it is filled" depth="quick"}
20 % branches with a penalty of 1 cycle, and one delay slot. In 60 % of the cases the slot can be filled with useful work, else it holds a NOP. What is the CPI?

:::step{why="A useful line in the slot costs nothing extra."}
0 cycles in 60 %.
:::

:::step{why="A NOP is a lost cycle."}
$0.2 \times 0.4 \times 1 = 0.08$.
:::

:::answer
**1.08** instead of 1.2.
:::
::::

:::pyq{id="cse-2008-cs-76" view="row" title="What happens in the slot?" tests="fig-slot" depth="quick"}
:::
:::pyq{id="cse-2008-cs-77" view="row" title="Which of four may move?" tests="trick-slot,ex-slot" depth="quick"}
:::
:::practice{id="nx-coa-07-08-q03" view="row" title="Two candidates" depth="quick"}
:::

## Guess and be right

**Picture it:** your friend has turned left here on ten days. Today you do not ask, you simply go left. If a road is closed for one day, you do not change your habit at once.

:::machine{#fig-predictor spec="coa-07-predictor" depth="quick"}
:::

**Rule:** only wrong guesses pay.

$$\text{CPI} = 1 + (\text{share of branches}) \times (1 - \text{accuracy}) \times \text{penalty}$$

**One bit** remembers the last time. **Two bits** need two surprises in a row to change their mind.

::::example{#ex-guess level="easy" title="Right in 90 %" depth="quick"}
20 % branches, penalty 3 cycles, the predictor is right in 90 % of the cases. What is the CPI, and what was it without guessing?

:::step{why="Only one branch in ten pays."}
$1 + 0.2 \times 0.1 \times 3 = 1.06$.
:::

:::step{why="Without guessing every branch pays."}
$1 + 0.2 \times 3 = 1.6$.
:::

:::answer
**1.06** instead of **1.6**.
:::
::::

**Spot it:** “prediction accuracy of 80 %”, “two-bit saturating counter”, “eliminates stalls for correctly predicted branches”.

:::trick{#trick-loop title="A loop: two wrong or one" depth="quick"}
A loop that is entered again and again: one bit is wrong **twice** in each pass, at the exit and at the next start. Two bits are wrong **once**, at the exit.

- **Works when:** the loop jumps back at least twice before it ends, and it has run before.
- **Fails when:** the predictor starts cold. Then the first pass has more mistakes.
- **Example:** 10 rounds each time: one bit 80 % right, two bits 90 %.
:::

::::example{#ex-onebit view="row" level="easy" title="One bit in a loop" adds="the exit costs twice" depth="quick"}
A branch does T T T N, again and again. One bit, at first it says yes. Which guesses are wrong in the first eight?

:::step{why="The 4th: it says yes, but the loop ends. The bit turns over."}
Wrong.
:::

:::step{why="The 5th: it says no, but the loop begins again."}
Wrong.
:::

:::step{why="The 8th is like the 4th."}
Wrong.
:::

:::answer
The 4th, 5th and 8th: **3** of 8. In the long run 2 in every 4.
:::

:::machine{#fig-ex-onebit spec="coa-07-ex-onebit" depth="quick"}
:::
::::

::::example{#ex-twobit view="row" level="medium" title="Two bits in the same loop" adds="one exception does not change its mind" depth="quick"}
T T T N again and again. Two bits, at first “surely yes”. How many wrong guesses are there in the first eight?

:::step{why="The 4th is wrong. The state goes to “maybe yes”."}
Wrong once.
:::

:::step{why="The 5th: it still says yes."}
Right, and it is sure again.
:::

:::step{why="The 8th is like the 4th."}
Wrong.
:::

:::answer
**2** of 8: only the exits.
:::

:::machine{#fig-ex-twobit spec="coa-07-ex-twobit" depth="quick"}
:::
::::

::::example{#ex-need view="row" level="gate" title="How good must it be?" adds="from the CPI back to the accuracy" depth="quick"}
30 % branches, penalty 4 cycles. The CPI must not be above 1.12. How often must the guess be right?

:::step{why="What may be lost for each instruction."}
$1.12 - 1 = 0.12$.
:::

:::step{why="Each branch may lose $0.12 / 0.3 = 0.4$ cycles, and a wrong guess loses 4."}
$0.4 / 4 = 0.1$ may be wrong.
:::

:::answer
In at least **90 %** of the cases.
:::
::::

:::pyq{id="cse-2022-cs-51" view="row" title="Speedup by a predictor" tests="ex-guess" depth="quick"}
:::
:::practice{id="nx-coa-07-08-q04" view="row" title="Follow the two bits" depth="quick"}
:::
:::practice{id="nx-coa-07-08-q05" view="row" title="Speedup by guessing" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-stages title="The number of stages is not the penalty" depth="quick"}
A pipeline with 8 stages that decides in the 6th loses 5 cycles, not 8 and not 7.
:::

:::trap{#trap-machine title="Two kinds of two-bit predictors" depth="quick"}
Here a counter goes up and down by one. Some books draw a machine that jumps from “maybe” straight to “surely” the other way. If a question draws the states, follow its arrows.
:::

:::summary{#summary}
- Penalty = stage of the decision − 1.
- CPI = 1 + share of the branches that pay × penalty.
- Lines that are jumped over are not counted.
- The delay slot is always carried out. Only a line that nobody misses may move there.
- With a predictor only the wrong guesses pay.
- In a loop one bit errs twice in each pass, two bits once.
:::

Next: [Stalls and the real speedup](lesson:stalls-and-speedup).
