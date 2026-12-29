---
id: multiply-and-divide
subject: coa
chapter: alu-design
title: Multiply and divide with one adder
order: 4
prerequisites: [whole-alu]
pyq_topics: [coa/datapath]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every circuit is computed bit by bit, and checked by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 3 and appendix A, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 6."
updated: "2026-12-28"
---

You learned to multiply on paper with a table of 100 products. In binary the table has one interesting line: $1 \times 1 = 1$.

So the machine needs no table. It needs an adder, three registers and patience: one bit in each clock cycle.

Scope: **GATE 2027**. Questions ask for the content of the registers after some cycles, and for the number of additions.

:::why{#why}
- **The problem:** A program multiplies and divides. The unit we have can only add, subtract and shift.
- **The obvious way:** For $13 \times 11$ add 13 eleven times. For $13 \div 3$ take 3 away until nothing is left.
- **Where it hurts:** With 32 bits that can be four billion additions for one product.
- **The idea:** Work on **digits**, as on paper. Each binary digit needs one addition at most. So 32 bits need 32 rounds.
:::

:::terms{#terms}
- **Multiplicand, M:** The number that is added again and again. It stays where it is.
- **Multiplier:** The number whose bits are looked at one by one. It starts in Q.
- **A, accumulator:** Collects the sum, or holds the remainder.
- **Q:** Holds the multiplier or the dividend at the start, and the lower half of the product or the quotient at the end.
- **C:** One bit for the carry out of A.
- **Restoring division:** If the divisor did not fit, it is added back at once.
- **Non-restoring division:** It is not added back. The next round makes up for it.
:::

## First on paper

$13 \times 11$, written as in school, but in binary.

:::machine{#fig-paper spec="coa-05-paper" depth="quick"}
:::

- Every line is M or nothing, moved one place to the left.
- At the end, all lines are added.

A machine cannot add four lines at once. So it keeps **one running sum**, and instead of moving the next line to the left, it moves the sum to the right.

## The machine for it

One adder, and two registers that shift together. The bits of Q are used up at its right end, and the sum moves in at its left end. So no place is wasted.

:::machine{#fig-multiply spec="coa-05-multiply" depth="quick"}
:::

:::world{#world}
- **Small chips:** Processors in washing machines and sensors often multiply just like this, one or two bits a cycle.
- **Your laptop:** It has large multipliers with thousands of adders side by side, and needs about 3 cycles.
- **Division is slow:** Even there it takes many cycles. So compilers turn `x / 8` into a shift.
- **When it is not this simple:** Numbers with a sign need more care. Booth's method, from Digital Logic, treats them and skips long rows of ones.
:::

## Shift and add

**Picture it:** you count coins into a box through a narrow slot. After each layer you push the box on by one place, and the next layer falls into the right spot.

:::machine{#fig-trace spec="coa-05-trace" depth="quick"}
:::

**Rule:** start with A = 0 and C = 0. Then $n$ times:

1. If the last bit of Q is 1, add M to A, and keep the carry in C.
2. Shift C, A and Q together one place to the right.

The product has up to $2n$ bits and stands in A and Q. Why $2n$? The largest one is $(2^n - 1)^2$, just below $2^{2n}$.

$$\text{cycles} = n \qquad \text{additions} = \text{ones in the multiplier}$$

::::example{#ex-two level="medium" title="After two cycles" depth="quick"}
M = 13 (1101), Q = 11 (1011). What do C, A and Q hold after two cycles?

:::step{why="The last bit of Q is 1: add, then shift."}
$0\,1101\,1011 \to 0\,0110\,1101$.
:::

:::step{why="Again 1: 0110 + 1101 = 1 0011. Then shift, and the carry moves into A."}
$1\,0011\,1101 \to 0\,1001\,1110$.
:::

:::answer
**C = 0, A = 1001, Q = 1110.** The last 10 in Q are the two bits not yet used.
:::
::::

**Spot it:** “contents of A and Q after the k-th cycle”, “number of additions”, “sequential multiplier”.

:::trick{#trick-state title="The state without the steps" depth="quick"}
After $k$ cycles multiply M by the lowest $k$ bits of Q. Write that in $n + k$ bits, and put the unused $n - k$ bits of Q behind it.

- **Works when:** numbers have no sign, and each cycle adds first and shifts then.
- **Fails when:** Booth's method is used, or the question stops between adding and shifting.
- **Example:** $13 \times 11$, $k = 2$: $13 \times 3 = 39 = 100111$, then 10: 1001 1110.
:::

::::example{#ex-most view="row" level="easy" title="The largest product" adds="the carry bit is needed" depth="quick"}
$15 \times 15$ with 4 bits. How many additions, and why is C needed?

:::step{why="The multiplier 1111 has four ones."}
4 additions.
:::

:::step{why="Already the second one is 0111 + 1111."}
That is $1\,0110$, one bit more than A can hold.
:::

:::answer
**4 additions.** Without C the product would come out too small. The result is $225 = 1110\,0001$.
:::

:::machine{#fig-ex-most spec="coa-05-ex-most" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="medium" title="Which one goes into Q?" adds="the number of ones decides" depth="quick"}
$8 \times 15$: does it matter which number is the multiplier, if a cycle without an addition is shorter?

:::step{why="Count the ones."}
15 = 1111 has four, 8 = 1000 has one.
:::

:::answer
**Yes.** With 8 in Q there is only one addition instead of four. The number of cycles stays 4.
:::

:::machine{#fig-ex-swap spec="coa-05-ex-swap" depth="quick"}
:::
::::

::::example{#ex-time view="row" level="gate" title="Time of a 32-bit product" adds="cycles with and without an addition" depth="quick"}
An addition takes 6 ns, a shift 2 ns. The multiplier has 32 bits, and 12 of them are 1. How long does the product take, and what is the worst case?

:::step{why="Every cycle shifts, but only a 1 adds."}
$32 \times 2 + 12 \times 6 = 136$ ns.
:::

:::step{why="The worst multiplier has only ones."}
$32 \times (2 + 6) = 256$ ns.
:::

:::answer
**136 ns, at worst 256 ns.** If one fixed clock drives it, every cycle must be long enough for both: always 256 ns.
:::
::::

:::practice{id="nx-coa-05-04-q01" view="row" title="Registers after three cycles" depth="quick"}
:::
:::practice{id="nx-coa-05-04-q02" view="row" title="Time of a product" depth="quick"}
:::
:::practice{id="nx-coa-05-04-q03" view="row" title="True or false in every cycle" depth="quick"}
:::

## Shift and subtract

**Picture it:** you try a key in a lock. If it does not fit, you take it out again, and nothing has changed. If it fits, you write down a 1.

On paper you see at a glance whether the divisor fits. The machine must **try**: it subtracts, and looks at the sign.

:::machine{#fig-divide spec="coa-05-divide" depth="quick"}
:::

**Rule:** the dividend stands in Q, and A is 0. Then $n$ times:

1. Shift A and Q together one place to the **left**.
2. Subtract M from A.
3. Not below zero: write 1 at the right end of Q. Below zero: write 0, and add M back.

At the end the quotient is in Q and the remainder in A.

**Why adding back can be saved:** repair and shift give $2(A + M)$, then M is subtracted: $2A + M$. Without a repair, shift and **add**: $2A + M$. It is the same number.

$$2(A + M) - M = 2A + M$$

So **non-restoring** division adds M after a negative A, and subtracts it otherwise. If A ends below zero, one last addition puts the remainder right.

::::example{#ex-steps level="medium" title="13 ÷ 3 with four bits" depth="quick"}
How many additions and subtractions does restoring division make?

:::step{why="Every cycle tries once."}
4 subtractions.
:::

:::step{why="13 = 3 · 4 + 1, so the quotient is 0100. Every 0 was a failed try."}
3 additions to put it back.
:::

:::answer
**7 in all.** The quotient alone tells the number. Nothing had to be traced.
:::
::::

**Spot it:** “restoring”, “non-restoring”, “partial remainder”, “number of add and subtract operations”.

:::trick{#trick-zeros title="Zeros of the quotient" depth="quick"}
Restoring division makes $n$ subtractions and one addition for each 0 among the $n$ bits of the quotient.

- **Works when:** a negative remainder is added back at once.
- **Fails when:** the method is non-restoring. Then there are $n$ operations, and one more if the last remainder is below zero.
- **Example:** 8 bits, $100 \div 7$: 14 = 0000 1110 has five zeros: $8 + 5 = 13$.
:::

:::trick{#trick-prefix title="A remainder in the middle" depth="quick"}
After $k$ cycles of restoring division, A holds the remainder of the first $k$ bits of the dividend, divided by M.

- **Works when:** the cycle is finished, with its repair.
- **Fails when:** the method is non-restoring. A can then be smaller by M.
- **Example:** $13 = 1101$, M = 3, after 3 cycles: $110 = 6$, and 6 leaves 0.
:::

::::example{#ex-prefix view="row" level="easy" title="After three cycles" adds="the remainder of the first bits" depth="quick"}
$14 \div 4$ with 4 bits, restoring. What is in A after 3 cycles?

:::step{why="14 = 1110. Three bits have come into A."}
$111 = 7$.
:::

:::answer
$7 = 1 \cdot 4 + 3$, so A holds **3**. The quotient so far is 001.
:::

:::machine{#fig-ex-prefix spec="coa-05-ex-prefix" depth="quick"}
:::
::::

::::example{#ex-not view="row" level="medium" title="The same without repairs" adds="non-restoring, step by step" depth="quick"}
$13 \div 5$ with 4 bits, non-restoring. Which operations are made, and is a repair needed at the end?

:::step{why="Subtract first, then look at the sign each time."}
A goes $1-5 = -4$, then $-7+5 = -2$, then $-4+5 = 1$, then $3-5 = -2$.
:::

:::step{why="The last remainder is below zero."}
$-2 + 5 = 3$.
:::

:::answer
**−, +, +, −, and one repair.** Quotient 0010, remainder 3.
:::

:::machine{#fig-ex-not spec="coa-05-ex-not" depth="quick"}
:::
::::

::::example{#ex-fit view="row" level="gate" title="A quotient that does not fit" adds="a dividend of double width" depth="quick"}
A divider with 8-bit registers takes a dividend of 16 bits, its upper half in A. The divisor is 20. Can it divide 4000? And 6000?

:::step{why="The quotient must fit into the 8 bits of Q."}
$4000 / 20 = 200$ fits. $6000 / 20 = 300$ does not.
:::

:::step{why="The hardware sees it at once: the upper half must be smaller than M."}
$4000 = 15 \cdot 256 + 160$, and $15 < 20$. $6000 = 23 \cdot 256 + 112$, and $23 \geq 20$.
:::

:::answer
**4000 yes, 6000 no.** The same test catches a division by 0: nothing is smaller than 0.
:::
::::

:::practice{id="nx-coa-05-04-q04" view="row" title="Count the operations" depth="quick"}
:::
:::practice{id="nx-coa-05-04-q05" view="row" title="The partial remainder" depth="quick"}
:::
:::practice{id="nx-coa-05-04-q06" view="row" title="Restoring or not" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-double title="The product needs twice the width" depth="quick"}
Two numbers of $n$ bits can need $2n$ bits. A program that keeps only the lower half loses the rest without a warning.
:::

:::trap{#trap-direction title="Right for a product, left for a quotient" depth="quick"}
A multiplier adds first and then shifts **right**. A divider shifts **left** first and then subtracts. With the order mixed up, every register is wrong by a factor of 2.
:::

:::summary{#summary}
- Multiply: $n$ cycles. If the last bit of Q is 1, add M. Then shift C, A, Q right.
- Additions: as many as there are ones in the multiplier. The product is in A and Q, $2n$ bits.
- Divide: $n$ cycles. Shift A, Q left, subtract M, write 1 or 0.
- Restoring: add M back after a 0. In all $n$ + zeros of the quotient.
- Non-restoring: after a negative A add, otherwise subtract. One repair at the end if needed.
- Quotient in Q, remainder in A.
:::
