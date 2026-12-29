---
id: data-hazards
subject: coa
chapter: pipelining
title: When a value is not ready yet
order: 6
prerequisites: [sharing-units]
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

Your friend bakes the cake, you put the cream on. Your friend is quick, you are quick. But you cannot put cream on a cake that is still in the oven.

Instructions have the same trouble. One calculates a value, the next one needs it, and the pipeline brings the second one too early.

Scope: **GATE 2027**.

:::why{#why}
- **The problem:** `ADD R1, R2, R3` writes R1 in WB. The next line reads its registers in ID, three stages earlier.
- **The obvious way:** Let the next line simply go on.
- **Where it hurts:** It reads the **old** R1. The program gives a wrong result, and nobody notices.
- **The idea:** Compare the register names in ID. If the value is still on its way, hold the reader back until it has arrived.
:::

:::terms{#terms}
- **Data dependence:** Two instructions name the same register, and at least one of them writes it.
- **RAW:** Read after write: the later one needs the value. A true dependence.
- **WAR:** Write after read: the later one overwrites what the earlier one still reads. Anti-dependence.
- **WAW:** Write after write: both write the same register. Output dependence.
- **Data hazard:** A dependence so close that the pipeline would do the wrong thing.
- **Bubble:** An empty place that moves through the pipe while somebody waits.
:::

:::world{#world}
- **Compilers:** They move other instructions between a writer and its reader, so that the time is used.
- **Large processors:** They look at hundreds of instructions at once, and start those whose values are ready.
- **Elsewhere:** A cell in a spreadsheet that needs another cell is calculated after it.
:::

## Which dependences are there?

**Picture it:** a blackboard with one field for each register. Reading a field after it was written: you need what is there. Writing over a field: first ask whether somebody still has to read it.

:::machine{#fig-deps spec="coa-07-deps" depth="quick"}
:::

**Rule:** the first letter is what the **later** instruction does.

| Kind | Earlier | Later | Real need for a value? |
|---|---|---|---|
| **RAW** | writes R | reads R | yes |
| **WAR** | reads R | writes R | no, only the name |
| **WAW** | writes R | writes R | no, only the name |

A reader depends on the **last** writer before it. Two reads never matter.

::::example{#ex-kinds level="easy" title="Three lines" depth="quick"}
I1: `ADD R1, R2, R3`. I2: `ADD R1, R1, R4`. I3: `SUB R2, R1, R1`. Find all dependences.

:::step{why="I2 reads R1, which I1 writes. I3 reads R1, and the last writer is I2."}
RAW: I1 → I2 and I2 → I3.
:::

:::step{why="I3 writes R2, which I1 reads."}
WAR: I1 → I3.
:::

:::step{why="I1 and I2 both write R1."}
WAW: I1 → I2.
:::

:::answer
**2** RAW, **1** WAR, **1** WAW.
:::
::::

**Spot it:** “RAW”, “anti-dependence”, “which dependency can cause a hazard”.

:::trick{#trick-scan title="Follow one register at a time" depth="quick"}
Write down who touches R1, in order: W, R, W, R. Each R points to the last W: RAW. Each W points to the reads since then: WAR. And to the last W: WAW.

- **Works when:** only the nearest writer counts, as GATE does it.
- **Fails when:** you skip a write in between. The older value is dead.
- **Example:** R1: W1 R2 W3 R4 gives RAW 1→2 and 3→4, WAR 2→3, WAW 1→3.
:::

::::example{#ex-last view="row" level="easy" title="Which writer counts?" adds="a second write cuts the older one off" depth="quick"}
I1: `LI R1, 5`. I2: `ADD R2, R1, R3`. I3: `LI R1, 7`. I4: `ADD R4, R1, R3`. Does I4 depend on I1?

:::step{why="R1 is touched in the order W1, R2, W3, R4."}
The last writer before I4 is I3.
:::

:::answer
**No**, only on I3. I4 gets the 7.
:::

:::machine{#fig-ex-last spec="coa-07-ex-last" depth="quick"}
:::
::::

::::example{#ex-hurt view="row" level="medium" title="Do WAR and WAW hurt here?" adds="reading early and writing late protects you" depth="quick"}
The classic pipeline reads in ID and writes in WB, all in order. I1 reads R2, and I2 right behind it writes R2. Can I1 get the wrong value?

:::step{why="I1 reads in cycle 2."}
It has its value safely in the latch ID/EX.
:::

:::step{why="I2 writes in WB, cycle 6."}
Four cycles later.
:::

:::answer
**No.** WAR and WAW are only dangerous when instructions may overtake each other. In the simple pipeline only RAW costs cycles.
:::
::::

::::example{#ex-count view="row" level="gate" title="Count all three kinds" adds="a whole table without missing one" depth="quick"}
I1: `MUL R1, R2, R3`. I2: `ADD R2, R1, R4`. I3: `SUB R1, R2, R5`. I4: `ADD R4, R1, R2`. How many RAW, WAR and WAW?

:::step{why="R1: W1, R2, W3, R4."}
RAW 1→2, 3→4. WAR 2→3. WAW 1→3.
:::

:::step{why="R2: R1, W2, R3, R4."}
WAR 1→2. RAW 2→3, 2→4.
:::

:::step{why="R4: R2, W4."}
WAR 2→4.
:::

:::answer
**4** RAW, **3** WAR, **1** WAW.
:::

:::machine{#fig-ex-count spec="coa-07-ex-count" depth="quick"}
:::
::::

:::pyq{id="it-2006-cs-78" view="row" title="Count RAW, WAR and WAW" tests="trick-scan,ex-count" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-47" view="row" title="Three statements about anti-dependence" tests="fig-deps,trick-scan" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-21" view="row" title="Four lines, four statements" tests="trick-scan,ex-last" depth="quick"}
:::
:::pyq{id="cse-2026-1-cs-6" view="row" title="Which one can cause a hazard?" tests="ex-hurt" depth="quick"}
:::
:::practice{id="nx-coa-07-06-q01" view="row" title="Count the WAR" depth="quick"}
:::
:::practice{id="nx-coa-07-06-q02" view="row" title="True or false?" depth="quick"}
:::

## Rename the registers

**Picture it:** two people called Rahul in one class. Every message goes wrong. Call one of them Rahul B., and the trouble is over. Nobody had to wait for anybody.

:::machine{#fig-rename spec="coa-07-rename" depth="quick"}
:::

**Rule:** give **every result** a new name, and let all readers use the newest name.

- WAR and WAW disappear, because no name is written twice.
- RAW stays. There a real value is needed, whatever it is called.

::::example{#ex-rename level="easy" title="New names" depth="quick"}
I1: `ADD R1, R2, R3`. I2: `SUB R2, R1, R4`. I3: `MUL R1, R5, R2`. Give new names P1, P2, P3.

:::step{why="I1 gets the new name P1."}
P1 = R2 + R3.
:::

:::step{why="I2 reads the newest R1, which is P1. Its own result is P2."}
P2 = P1 − R4.
:::

:::step{why="I3 reads the newest R2, which is P2. Its result is P3."}
P3 = R5 × P2.
:::

:::answer
The arrows I1 → I2 → I3 stay (RAW). The WAR on R2 and R1 and the WAW on R1 are gone.
:::
::::

**Spot it:** “register renaming”, “can be eliminated by”, “name dependence”.

:::trick{#trick-names title="Is it the value or only the name?" depth="quick"}
Ask: would another name solve it? For WAR and WAW yes. For RAW no. RAW needs waiting or forwarding.

- **Works when:** there are enough free registers for the new names.
- **Fails when:** a question says that renaming removes **all** data hazards. RAW stays.
- **Example:** “renaming can eliminate all register carried WAR hazards” is true.
:::

::::example{#ex-newname view="row" level="easy" title="A slow DIV in front" adds="renaming lets a quick instruction finish early" depth="quick"}
I1: `DIV R1, R2, R3`. I2: `ADD R4, R1, R5`. I3: `LI R1, 7`. The processor may let I3 overtake. What could go wrong, and how does a new name help?

:::step{why="If I3 writes R1 first, I2 can read 7 instead of the quotient."}
That breaks the WAR I2 → I3.
:::

:::step{why="I3 writes P3 instead."}
I2 still reads the name of the quotient.
:::

:::answer
With new names I3 may finish at once.
:::

:::machine{#fig-ex-newname spec="coa-07-ex-newname" depth="quick"}
:::
::::

::::example{#ex-left view="row" level="medium" title="What is left?" adds="count only the true ones" depth="quick"}
I1: `ADD R1, R2, R3`. I2: `SUB R2, R1, R4`. I3: `MUL R1, R5, R2`. I4: `ADD R5, R1, R3`. How many dependences are there before and after renaming?

:::step{why="RAW: 1→2, 2→3, 3→4."}
3, and they stay.
:::

:::step{why="WAR: 1→2, 2→3, 3→4. WAW: 1→3."}
4, and all of them go.
:::

:::answer
**7** before, **3** after.
:::

:::machine{#fig-ex-left spec="coa-07-ex-left" depth="quick"}
:::
::::

::::example{#ex-faster view="row" level="gate" title="Does it save cycles here?" adds="renaming needs a machine that lets others overtake" depth="quick"}
The simple pipeline with five stages works in order. Does renaming make the program of the last example shorter?

:::step{why="In order, only RAW makes anybody wait."}
The stalls come from 1→2, 2→3 and 3→4.
:::

:::step{why="Renaming does not touch them."}
The same number of cycles.
:::

:::answer
**No.** Renaming pays off only when instructions may overtake each other.
:::
::::

:::pyq{id="cse-2008-cs-36" view="row" title="Three statements, two are wrong" tests="trick-names,ex-left" depth="quick"}
:::
:::pyq{id="cse-2012-cs-20" view="row" title="What is renaming good for?" tests="fig-rename" depth="quick"}
:::
:::practice{id="nx-coa-07-06-q03" view="row" title="What stays after renaming?" depth="quick"}
:::

## Count the stalls

**Picture it:** you stand at the oven and wait. The closer you come behind the baker, the longer you wait. If three others are between you, the cake is ready when you arrive.

:::machine{#fig-stalls spec="coa-07-stalls" depth="quick"}
:::

**Rule:** five stages, no forwarding, written in the first half and read in the second half of a cycle. For one RAW with distance d (the next line has d = 1):

$$\text{stalls} = 3 - d \quad (\text{never below } 0)$$

WB lies 3 stages behind ID. If a value can be read only in the cycle **after** it was written, it is $4 - d$.

::::example{#ex-pair level="easy" title="Right behind" depth="quick"}
`ADD R1, R2, R3`, then `SUB R4, R1, R5`. No forwarding. How long does it take?

:::step{why="ADD writes R1 in cycle 5."}
SUB may read in cycle 5.
:::

:::step{why="Without the hazard it would read in cycle 3."}
2 stalls: $3 - 1$.
:::

:::step{why="Two lines need $5 + 1 = 6$ cycles."}
$6 + 2 = 8$.
:::

:::answer
**8** cycles, 2 of them stalls.
:::
::::

**Spot it:** “without operand forwarding”, “register read in the second phase, write in the first phase”.

:::trick{#trick-three title="Three minus distance" depth="quick"}
Mark each RAW and write its distance. 1 costs 2, 2 costs 1, from 3 on it is free. Two arrows into one line: only the longer wait counts.

- **Works when:** five stages, split registers, no forwarding.
- **Fails when:** an earlier stall already moved the reader. Then take off what it has waited so far.
- **Example:** ADD, SUB, AND, where AND reads the result of ADD: distance 2, so 1 stall.
:::

::::example{#ex-apart view="row" level="easy" title="One line in between" adds="a useful line instead of a bubble" depth="quick"}
I1 writes R1, I2 has nothing to do with it, I3 reads R1. How many cycles do the three need?

:::step{why="Distance 2."}
$3 - 2 = 1$ stall.
:::

:::step{why="Three lines without stalls."}
$5 + 2 = 7$ cycles.
:::

:::answer
$7 + 1 = $ **8** cycles.
:::

:::machine{#fig-ex-apart spec="coa-07-ex-apart" depth="quick"}
:::
::::

::::example{#ex-links view="row" level="medium" title="A chain" adds="waits add up when each waits for the one before" depth="quick"}
I1: `ADD R1, R2, R3`. I2: `SUB R4, R1, R5`. I3: `AND R6, R4, R7`. How many cycles?

:::step{why="I2 waits for I1."}
2 stalls.
:::

:::step{why="I3 waits for I2, which is late itself."}
2 more stalls.
:::

:::answer
$7 + 4 = $ **11** cycles. If a value can be read only one cycle later, it is 13.
:::

:::machine{#fig-ex-links spec="coa-07-ex-links" depth="quick"}
:::
::::

::::example{#ex-once view="row" level="gate" title="Two readers, one wait" adds="one stall serves everybody behind it" depth="quick"}
I1: `ADD R1, R2, R3`. I2: `SUB R4, R1, R5`. I3: `AND R6, R1, R7`. How many cycles?

:::step{why="I2: distance 1."}
2 stalls.
:::

:::step{why="I3 has distance 2 and would need 1 stall. But it was moved by 2 already."}
0 more.
:::

:::answer
$7 + 2 = $ **9** cycles, not 10.
:::
::::

:::pyq{id="cse-2001-b-60-a" view="row" title="Show all dependences" tests="trick-scan" depth="quick"}
:::
:::pyq{id="cse-2001-b-60-b" view="row" title="Which of them are hazards?" tests="trick-three,ex-hurt" depth="quick"}
:::
:::pyq{id="cse-2001-b-60-c" view="row" title="Can forwarding avoid them all?" tests="fig-stalls" depth="quick"}
:::
:::practice{id="nx-coa-07-06-q04" view="row" title="Four lines without forwarding" depth="quick"}
:::
:::practice{id="nx-coa-07-06-q05" view="row" title="Read one cycle later" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-letters title="WAR and RAW mixed up" depth="quick"}
Read it as “read **after** write”: first the write, later the read.
:::

:::trap{#trap-half title="Which half of the cycle?" depth="quick"}
If the question says nothing about the two halves, look at its options or its example. The difference is one cycle for each wait.
:::

:::summary{#summary}
- RAW needs a value. WAR and WAW share only a name.
- A reader depends on the last writer before it.
- In the simple pipeline only RAW costs cycles.
- Renaming removes all WAR and WAW, never a RAW.
- No forwarding: stalls = 3 − d, or 4 − d when a value cannot be read in the cycle in which it is written.
- A stall moves everybody behind it. Count it once.
:::

Next: [Hand the value over](lesson:forwarding).
