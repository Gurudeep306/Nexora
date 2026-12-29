---
id: whole-alu
subject: coa
chapter: alu-design
title: Add, subtract, compare
order: 2
prerequisites: [one-bit-alu]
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

Your program says `if (a < b)`. The processor has no part that knows what “smaller” means. It has an adder.

By the end of this lesson the adder will subtract and compare too. All it takes is a few XOR gates and four single bits, the **flags**.

Scope: **GATE 2027**. Every branch in a program stands on these flags.

:::why{#why}
- **The problem:** We need sums, differences and comparisons, for numbers with and without a sign.
- **The obvious way:** Build an adder, a subtractor and a comparator, each twice.
- **Where it hurts:** That is six circuits, each as large as an adder. They would do nearly the same work.
- **The idea:** With a fixed number of bits, numbers run in a **circle**. Going back is the same as going forward by the rest of the circle. So an adder can subtract, and the signs left behind tell us which number was smaller.
:::

:::terms{#terms}
- **Flag:** One bit that keeps a fact about the last result.
- **Z, zero flag:** 1 when every bit of the result is 0.
- **C, carry flag:** The carry that left the highest place.
- **N, sign flag:** A copy of the highest bit of the result.
- **V, overflow flag:** 1 when the result, read with a sign, does not fit.
- **Without a sign, with a sign:** The same bits 1000 are 8 or −8. The hardware adds them in the same way. Only the program knows which is meant.
:::

## Back is forward

It is five o'clock. Turn the hand back by three hours, or forward by nine. Where does it end?

:::machine{#fig-dial spec="coa-05-dial" depth="quick"}
:::

A register of four bits is such a clock with 16 places: after 1111 comes 0000. Taking away 3 is adding $16 - 3 = 13$.

## The same with four slices

Where do we get 13 from? Turn every bit of 3 round: 0011 becomes 1100, which is 12. One more is 13. An XOR gate turns a bit round when its other input is 1, and the missing 1 comes in as the first carry. One wire, `M`, does both.

:::machine{#fig-row spec="coa-05-row" depth="quick"}
:::

:::world{#world}
- **Every `if` in your code:** It becomes a subtraction whose result is thrown away, and a jump that looks at flags.
- **Old video games:** A score that jumped from 255 to 0 went once round the circle of 8 bits.
- **The rocket Ariane 5:** In 1996 it was lost after a number did not fit into 16 bits with a sign.
- **When it is not this simple:** RISC-V has no flags at all. Its branch instructions compare two registers themselves.
:::

## Subtract with an adder

**Picture it:** you owe 3 and have only a machine that adds. So you ask it for a full turn of the dial, less 3.

**Why it works:** a bit and its opposite always make 1. So $B + B'$ is a row of ones, which is $2^n - 1$. Move B to the other side:

$$B' + 1 = 2^n - B$$

:::machine{#fig-sub spec="coa-05-sub" depth="quick"}
:::

**Rule:** with $n$ bits kept,

$$A - B = A + B' + 1$$

The $2^n$ that is too much leaves the row as the **last carry**. So the carry is 1 exactly when nothing had to be borrowed.

::::example{#ex-hex level="easy" title="In hexadecimal, 8 bits" depth="quick"}
What does the row hold after $\text{3A} - \text{5C}$? What is the last carry?

:::step{why="Turning four bits round takes a digit from F: F − 5 = A, F − C = 3."}
$B' = \text{A3}$.
:::

:::step{why="Add, with 1 as the first carry."}
$\text{3A} + \text{A3} + 1 = \text{DE}$, and no carry leaves.
:::

:::answer
**DE, carry 0.** The 0 says: borrowed. In decimal $58 - 92 = -34$, and DE is −34 with a sign.
:::
::::

**Spot it:** XOR gates in front of an adder, one wire to all of them and to the first carry.

:::trick{#trick-hex title="Digits from F, then one" depth="quick"}
In hexadecimal take each digit of B from F. Add A, and add 1.

- **Works when:** the width is a multiple of 4 bits, so that every digit is complete.
- **Fails when:** the width is 6 or 10 bits, say. The first digit is then not taken from F but from 3.
- **Example:** 8 bits: 5C becomes A3. In 6 bits, 1C becomes 23, not E3.
:::

::::example{#ex-below view="row" level="easy" title="A result below zero" adds="the carry is missing" depth="quick"}
Four bits: $3 - 5$. What stands in the row, and what is the last carry?

:::step{why="Turn 0101 round and let 1 come in."}
$0011 + 1010 + 1 = 1110$.
:::

:::answer
**1110, carry 0.** With a sign this is −2. Without one it is 14, and the missing carry warns us.
:::

:::machine{#fig-ex-below spec="coa-05-ex-below" depth="quick"}
:::
::::

::::example{#ex-stuck view="row" level="medium" title="A broken wire" adds="M has two jobs" depth="quick"}
The first carry is stuck at 0. The XOR gates still work. What does the row give for $M = 1$, A = 9, B = 4?

:::step{why="B is turned round, but the 1 is missing."}
$A + B' = A - B - 1$.
:::

:::answer
$9 - 4 - 1 = $ **4** instead of 5. Sums are still right, so the fault shows up only in subtractions.
:::
::::

::::example{#ex-min view="row" level="gate" title="Nothing minus the smallest number" adds="one number has no opposite" depth="quick"}
Eight bits, with a sign. What does the row give for $0 - (-128)$?

:::step{why="−128 is 1000 0000. Turn it round and add 1."}
$0111\,1111 + 1 = 1000\,0000$.
:::

:::answer
**−128 again.** With 8 bits, +128 does not exist. The overflow flag is 1, as the figure shows.
:::

:::machine{#fig-ex-min spec="coa-05-ex-min" depth="quick"}
:::
::::

:::practice{id="nx-coa-05-02-q01" view="row" title="Subtract in hexadecimal" depth="quick"}
:::
:::practice{id="nx-coa-05-02-q02" view="row" title="What the XOR gates do" depth="quick"}
:::

## Which flags are set?

**Picture it:** a glass that is too small tells you nothing itself. You see it by the water on the table. The result register is the glass, and flags are the water.

:::machine{#fig-flags spec="coa-05-flags" depth="quick"}
:::

**Why V looks at two carries:** the highest place is the sign. A carry comes into it, a carry goes out. If only one of the two is 1, the sign was changed by an overflowing sum, not by the numbers.

**Rule:** with the carries $c_n$ (out of the highest place) and $c_{n-1}$ (into it),

$$C = c_n \qquad V = c_n \oplus c_{n-1}$$

$Z$ and $N$ are read from the result alone.

::::example{#ex-flags level="medium" title="100 + 50 in 8 bits" depth="quick"}
Which of Z, C, N, V are set?

:::step{why="Add the bits."}
$0110\,0100 + 0011\,0010 = 1001\,0110$, and no carry leaves: $C = 0$.
:::

:::step{why="The highest bit is 1."}
$N = 1$, and $Z = 0$.
:::

:::step{why="A carry went into the highest place, none came out."}
$V = 0 \oplus 1 = 1$.
:::

:::answer
**N and V.** Without a sign, 150 is right. With a sign, 150 does not fit: the largest is 127.
:::
::::

**Spot it:** “which flags are set after …”, or two numbers and “does an overflow occur”.

:::trick{#trick-signs title="Overflow from three signs" depth="quick"}
Look at three highest bits: of the two numbers that were added, and of the result. If the first two are equal and the third differs, V is 1.

- **Works when:** you look at what was really **added**.
- **Fails when:** in a subtraction you take B itself. Take it turned round.
- **Example:** $5 - (-4)$ in 4 bits: $0101 + 0011 + 1 = 1001$. Signs 0, 0, 1: overflow.
:::

::::example{#ex-carry-only view="row" level="easy" title="Carry without overflow" adds="C and V are independent" depth="quick"}
200 + 100 in 8 bits, without a sign. Which flags are set?

:::step{why="300 is more than 255."}
$300 - 256 = 44$ stays, and a carry leaves: $C = 1$.
:::

:::step{why="Signs of the two numbers: 1 and 0. They differ."}
$V = 0$.
:::

:::answer
**Only C.** With a sign the same bits mean $-56 + 100 = 44$, and that is right.
:::

:::machine{#fig-ex-carry-only spec="coa-05-ex-carry-only" depth="quick"}
:::
::::

::::example{#ex-both-flags view="row" level="medium" title="Both at once" adds="a subtraction with overflow" depth="quick"}
$-100 - 50$ in 8 bits. Which flags are set?

:::step{why="Add 50 turned round, and 1."}
$1001\,1100 + 1100\,1101 + 1 = 1\,0110\,1010$.
:::

:::step{why="Signs 1 and 1 were added, and the result has 0."}
$V = 1$, and $C = 1$.
:::

:::answer
**C and V.** The register holds 106. The true −150 is below −128.
:::

:::machine{#fig-ex-both-flags spec="coa-05-ex-both-flags" depth="quick"}
:::
::::

::::example{#ex-wide view="row" level="gate" title="16 bits on an 8-bit machine" adds="what the carry flag is kept for" depth="quick"}
An 8-bit processor adds 12F0 and 0A35 in two halves. What does the second addition need?

:::step{why="Lower halves first."}
$\text{F0} + \text{35} = 1\,\text{25}$, so $C = 1$.
:::

:::step{why="This carry belongs to the upper half."}
$\text{12} + \text{0A} + 1 = \text{1D}$.
:::

:::answer
The **carry flag**, as its first carry. The sum is 1D25. For this, processors have an “add with carry”.
:::
::::

:::practice{id="nx-coa-05-02-q03" view="row" title="Carry, overflow, or both?" depth="quick"}
:::
:::practice{id="nx-coa-05-02-q04" view="row" title="Which sums overflow?" depth="quick"}
:::

## Compare two numbers

**Picture it:** two children stand on a seesaw. You need no scale to see who is lighter. You need only see which way it tips.

A subtraction is the seesaw. The difference is thrown away, the flags stay.

:::machine{#fig-compare spec="coa-05-compare" depth="quick"}
:::

**Rule:** after $A - B$,

| Question | Without a sign | With a sign |
|---|---|---|
| A = B | $Z = 1$ | $Z = 1$ |
| A < B | $C = 0$ | $N \oplus V = 1$ |
| A ≥ B | $C = 1$ | $N \oplus V = 0$ |

**Why not N alone?** If the difference fits, N is right. If it does not fit, the sign has flipped, and V says so. So N is turned round exactly when $V = 1$.

::::example{#ex-less level="medium" title="0111 and 1000" depth="quick"}
After $A - B$ with A = 0111 and B = 1000: Z 0, C 0, N 1, V 1. Is A smaller?

:::step{why="Without a sign look at C."}
$C = 0$: yes, $7 < 8$.
:::

:::step{why="With a sign look at N and V together."}
$1 \oplus 1 = 0$: no, 7 is not smaller than −8.
:::

:::answer
**Yes without a sign, no with one.** N alone would have given the wrong answer.
:::
::::

**Spot it:** “branch if less”, “condition for A < B in terms of flags”, or a list of flag equations.

:::trick{#trick-compare title="C without, N ⊕ V with" depth="quick"}
Ask first whether the numbers have a sign. Without: A < B is $C = 0$. With: A < B is $N \oplus V$. For ≤ add “or $Z = 1$”.

- **Works when:** C is the plain carry of $A + B' + 1$.
- **Fails when:** the processor keeps the borrow in C, as x86 does. Then A < B is $C = 1$.
- **Example:** Z 0, C 1, N 1, V 0: not smaller without a sign, smaller with one.
:::

::::example{#ex-same view="row" level="easy" title="Are they equal?" adds="equality needs no sign" depth="quick"}
After $1100 - 1100$, which flags are set?

:::step{why="Add 0011 and 1."}
$1100 + 0011 + 1 = 1\,0000$.
:::

:::answer
**Z and C.** Z says equal, and C says that nothing was borrowed. This holds with and without a sign.
:::

:::machine{#fig-ex-same spec="coa-05-ex-same" depth="quick"}
:::
::::

::::example{#ex-flip view="row" level="medium" title="A sign that lies" adds="N is wrong when V is 1" depth="quick"}
A = 1001 and B = 0011, with a sign: −7 and 3. Is A < B, by the flags?

:::step{why="Subtract: add 1100 and 1."}
$1001 + 1100 + 1 = 1\,0110$: $N = 0$, and signs 1, 1, 0 give $V = 1$.
:::

:::answer
$0 \oplus 1 = 1$: **yes.** N alone says “not negative”, because −10 does not fit into 4 bits.
:::

:::machine{#fig-ex-flip spec="coa-05-ex-flip" depth="quick"}
:::
::::

::::example{#ex-greater view="row" level="gate" title="Strictly greater" adds="two flags for one question" depth="quick"}
Write “A > B” in flags, without and with a sign.

:::step{why="Greater means not smaller, and not equal."}
Without a sign: $C = 1$ and $Z = 0$.
:::

:::step{why="The same with N and V."}
With a sign: $N \oplus V = 0$ and $Z = 0$.
:::

:::answer
$C \cdot Z'$ and $(N \oplus V)' \cdot Z'$. A compiler can also swap the two numbers and ask B < A. Then Z is not needed.
:::
::::

:::practice{id="nx-coa-05-02-q05" view="row" title="Read a set of flags" depth="quick"}
:::
:::practice{id="nx-coa-05-02-q06" view="row" title="A comparison in 8 bits" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-v title="Overflow is not carry" depth="quick"}
$C$ is about numbers **without** a sign, $V$ about numbers **with** one. All four pairs of values happen. Never work out one from the other.
:::

:::trap{#trap-borrow title="Carry 1 means no borrow" depth="quick"}
After a subtraction $C = 1$ is the good news: A was large enough. Many mix this up, because in a sum $C = 1$ means “too large”.
:::

:::summary{#summary}
- With $n$ bits, numbers run in a circle: $A - B = A + B' + 1$.
- One wire M turns B round and is the first carry.
- $C = c_n$, $V = c_n \oplus c_{n-1}$, N is the highest bit, Z means all bits 0.
- V from signs: two equal ones added, and the result differs.
- A < B without a sign: $C = 0$. With a sign: $N \oplus V = 1$.
- The adder does not know about signs. The program chooses which flag to read.
:::
