---
id: more-buses
subject: coa
chapter: datapath-and-control
title: Two and three buses
order: 3
prerequisites: [one-bus]
pyq_topics: [coa/datapath]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every step of the machine N16 is computed from its control signals, and checked against its instruction set."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 7, and Mano, Computer System Architecture, chapters 4, 5 and 7."
updated: "2026-12-28"
---

With one bus, an addition spends two of its three steps on bringing and taking away. So build more roads.

But what can a processor do then? The answer stands in the drawing. You only have to learn to read it.

Scope: **GATE 2027**. A question gives you a drawn data path and asks what it can do.

:::why{#why}
- **The problem:** With one bus the ALU waits for its first number, for its second one, and then for a free road.
- **The obvious way:** Make the clock faster.
- **Where it hurts:** A faster clock does not remove a step. It is still three crossings for one sum.
- **The idea:** Give the ALU a road for each input and one for its result. Everything then happens in **one** step, and the helpers Y and Z are not needed any more.
:::

:::terms{#terms}
- **Bus A, B:** Bring the two numbers to the ALU.
- **Bus C:** Takes the result away.
- **Port:** A door of the register file. Two ports for reading let two registers out at the same time.
- **Immediate:** A number that stands in the instruction itself.
- **Data path:** All registers, the ALU, and every way between them.
- **Control word:** The control bits of one step, written side by side.
:::

## One door, two doors

A shop has one door, for boxes going in and parcels coming out. Then it is rebuilt with two doors in and one out.

:::machine{#fig-doors spec="coa-06-doors" depth="quick"}
:::

## The same machine with three buses

A and B lead to the ALU, C leads away from it. Compare it with one bus: the switch is at the top.

:::machine{#fig-three-bus spec="coa-06-three-bus" depth="quick"}
:::

And here are all three machines in one table. Look at which steps vanish.

:::machine{#fig-buses spec="coa-06-buses" depth="quick"}
:::

**The trips to memory stay.** So `ADD` gains more than `LOAD`: 6, 5, 4 steps against 8, 7, 6.

:::world{#world}
- **Your phone:** Its register file has a dozen ports and more, because several instructions read registers in the same cycle.
- **Graphics chips:** Thousands of small ALUs, each with short roads of its own.
- **A kitchen:** Two people cook faster only if they do not have to share one door.
- **When it is not this simple:** Every port makes the register file larger and slower. At some point more roads cost more time than they save.
:::

## What can this data path do?

**Picture it:** a map of a town. You want to know whether you can drive from the station to the museum. You do not ask whether it would be **sensible**. You look whether there is a road.

:::machine{#fig-ways spec="coa-06-ways" depth="quick"}
:::

**Rule:** go through the inputs of the ALU one by one and write down their sources. If each input has a multiplexer of its own, every pair is possible:

$$\text{pairs} = (\text{sources at the left}) \times (\text{sources at the right})$$

What is not drawn does not exist. What is drawn can be used, even if it looks useless.

::::example{#ex-pairs level="easy" title="Four pairs" depth="quick"}
The left input takes PC or RA, the right one RB or an immediate. Can the path work out RA + RB, PC + immediate, PC + RA?

:::step{why="For each sum, one number must come from the left and one from the right."}
RA left, RB right: yes. PC left, immediate right: yes.
:::

:::step{why="PC and RA are both sources of the left input."}
They can never come together.
:::

:::answer
**Yes, yes, no.** PC + RA would need two steps and a register in between.
:::
::::

**Spot it:** a partial data path with multiplexers, and options such as “can implement …” or “can **only** …”.

:::trick{#trick-only title="Distrust “only”" depth="quick"}
Make the list of all pairs first. An option “can implement” needs one pair. An option “can only implement” falls as soon as you find a second one.

- **Works when:** each multiplexer has its own choosing wires.
- **Fails when:** two multiplexers hang on the same wire. Then only the pairs with equal choice exist.
- **Example:** 2 sources left, 2 right: 4 pairs. With a shared wire only 2.
:::

::::example{#ex-left view="row" level="easy" title="Choice on one side only" adds="one side is fixed" depth="quick"}
Now only the right side has a multiplexer: RB or an immediate. RA goes to the left input directly. Can it add two immediates?

:::step{why="The left input knows only RA."}
Pairs: RA with RB, RA with the immediate.
:::

:::answer
**No.** There are 2 pairs. But the immediate itself can be loaded, if RA holds 0: a reason for a register that is always 0.
:::

:::machine{#fig-ex-left spec="coa-06-ex-left" depth="quick"}
:::
::::

::::example{#ex-pc view="row" level="medium" title="Three sources at the left" adds="what each pair is good for" depth="quick"}
Left: PC, RA or 0. Right: RB or an immediate. How many pairs, and which one serves a branch, an address, a copy?

:::step{why="Multiply."}
$3 \times 2 = 6$ pairs.
:::

:::step{why="Think of what the sum means."}
PC + immediate, RA + immediate, 0 + RB.
:::

:::answer
**6 pairs.** Three of them are a branch target, the address of a load, and a copy of a register.
:::

:::machine{#fig-ex-pc spec="coa-06-ex-pc" depth="quick"}
:::
::::

::::example{#ex-steps view="row" level="gate" title="More than one pass" adds="a result comes back" depth="quick"}
RZ can be copied back to RA in one cycle. Left: RA. Right: RB or an immediate. How many cycles for $RZ = (RA + 5) - RB$, if RZ is loaded at the end of each pass?

:::step{why="First pass: RA with the immediate 5."}
1 cycle.
:::

:::step{why="The left input takes only RA, so RZ has to go there first."}
1 cycle to copy, 1 cycle to subtract RB.
:::

:::answer
**3 cycles.** A way from RZ straight to the left multiplexer would save the copy.
:::
::::

:::pyq{id="cse-2025-1-cs-17" view="row" title="What can this path add?" tests="fig-ways,trick-only" depth="quick"}
:::
:::practice{id="nx-coa-06-03-q01" view="row" title="Which sums are possible?" depth="quick"}
:::
:::practice{id="nx-coa-06-03-q02" view="row" title="Two multiplexers, one wire" depth="quick"}
:::
:::practice{id="nx-coa-06-03-q03" view="row" title="Steps with three buses" depth="quick"}
:::

## Follow a data path through a loop

**Picture it:** a turnstile at a stadium. Each visitor passes one by one, and if the ticket is valid, a counter clicks. At the end you read the counter once.

This path counts the ones of a word. The first bit goes to the counter, then the word moves on by one place.

:::machine{#fig-ones spec="coa-06-ones" depth="quick"}
:::

**Rule:** for such a path ask three questions.

1. **How often?** Once for each bit that could be a 1.
2. **How wide is the counter?** It must hold the largest possible count $m$:
$$k = \lceil \log_2 (m + 1) \rceil$$
3. **Which control word is repeated?** The one that shifts, and does **not** reset and **not** give out.

::::example{#ex-counter level="easy" title="16 bits" depth="quick"}
How often must a 16-bit word be shifted so that every bit has been looked at, and how wide is the counter?

:::step{why="The first bit is looked at without a shift, but in the same cycle as the first one."}
16 cycles, one for each bit.
:::

:::step{why="Up to 16 ones: the counter needs the values 0 to 16."}
$\lceil \log_2 17 \rceil = 5$ bits.
:::

:::answer
**16 cycles, 5 bits.** With 4 bits the word of 16 ones would be counted as 0.
:::
::::

**Spot it:** a drawing with a shift register or a counter, and a microprogram with a gap $I_1, I_2, \ldots, I_n$.

:::trick{#trick-largest title="Try the largest case" depth="quick"}
Take the input with the most work: all ones. It gives the width of the counter and the number of rounds.

- **Works when:** the number of rounds does not depend on the input.
- **Fails when:** the loop ends early, as soon as a register is 0 or two are equal. Then the rounds must be followed.
- **Example:** 8 bits, all ones: count 8, so 4 bits.
:::

::::example{#ex-even view="row" level="easy" title="If the number is even" adds="one bit is known already" depth="quick"}
The 8-bit word is always even. How many cycles, how many bits for the counter?

:::step{why="The last bit of an even number is 0."}
Only 7 bits have to be looked at.
:::

:::step{why="At most 7 ones."}
$\lceil \log_2 8 \rceil = 3$ bits.
:::

:::answer
**7 cycles, 3 bits.** A small remark in the question saves a cycle and a bit.
:::

:::machine{#fig-ex-even spec="coa-06-ex-even" depth="quick"}
:::
::::

::::example{#ex-gcd view="row" level="medium" title="A loop that ends early" adds="the rounds depend on the numbers" depth="quick"}
Two registers and a subtractor: the larger one is replaced by the difference, until both are equal. How many subtractions for 18 and 12?

:::step{why="Follow the registers."}
$(18, 12) \to (6, 12) \to (6, 6)$.
:::

:::answer
**2 subtractions**, and the result is 6, the greatest common divisor. The control unit needs two facts in each round: equal? and which one is larger?
:::

:::machine{#fig-ex-gcd spec="coa-06-ex-gcd" depth="quick"}
:::
::::

::::example{#ex-word view="row" level="gate" title="Which control word?" adds="bits of a control word" depth="quick"}
The control word is (clear sum, add, shift, write out). A path adds up 12 numbers: in each round it adds the front number and shifts the next one to the front. How many microinstructions are there in all, and which word is repeated?

:::step{why="One to clear, one to write out, and the rounds between them."}
$1 + 12 + 1 = 14$.
:::

:::step{why="In a round it adds and shifts. It neither clears nor writes out."}
0110.
:::

:::answer
**14, and 0110** is repeated 12 times. With a jump in the microprogram it would be written down only once.
:::
::::

:::pyq{id="it-2006-cs-41" view="row" title="Count the ones of an even number" tests="fig-ones,trick-largest,ex-even" depth="quick"}
:::
:::practice{id="nx-coa-06-03-q04" view="row" title="Width and rounds" depth="quick"}
:::
:::practice{id="nx-coa-06-03-q05" view="row" title="Rounds of a loop" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-habit title="Read the drawing, not your memory" depth="quick"}
In many books only the second input of the ALU can take an immediate. The drawing in the question may differ. Only its lines count.
:::

:::trap{#trap-power title="Room for m needs m + 1 values" depth="quick"}
A counter for 0 to 16 has 17 values and needs 5 bits. $\log_2 16 = 4$ is one bit too few.
:::

:::summary{#summary}
- Two buses save Z, three buses save Y too. Trips to memory stay.
- `ADD` takes 6, 5, 4 steps, `LOAD` 8, 7, 6 with one, two, three buses.
- For each input of the ALU list its sources. Pairs: left times right.
- “Only” falls with the first pair that proves it wrong.
- In a loop: how often, how wide is the counter, which control word repeats?
- A counter up to $m$ has $\lceil \log_2 (m+1) \rceil$ bits.
:::
