---
id: adding-with-gates
subject: coa
chapter: from-a-switch
title: Gates that add
order: 3
prerequisites: [gates-from-switches]
pyq_topics: [coa/isa]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The figures work out every value themselves; _checks/coa/ch01_adding_with_gates.py does it a second time."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, appendix A, and Hamacher, Vranesic and Zaky, Computer Organization, chapter 9."
updated: "2026-12-28"
---

You know how to add 47 and 38 on paper. You do it without thinking about it. But a gate knows nothing of numbers. It only knows 0 and 1. How can a handful of gates do what you learned at school?

:::why{#why}
- **The problem:** A shop has to add prices, a game has to move a figure, a program has to count. All of this is adding.
- **The obvious way:** Write down every possible sum once and look it up, as in a multiplication table.
- **Where it hurts:** Two numbers of 32 bits can be put together in $2^{64}$ ways. No table is large enough.
- **The idea:** You do not know all sums by heart either. You go **column by column**, and every column is the same small job. Build a circuit for one column and use it many times.
:::

:::terms{#terms}
- **Column:** All digits of the same worth, one under the other.
- **Sum bit:** The digit that is written under the column.
- **Carry:** What goes over to the next column on the left.
- **Half adder:** Adds two bits.
- **Full adder:** Adds two bits and the carry that comes in.
- **Ripple:** The carry runs through the row, like a wave through water.
:::

## What your hand does on paper

:::machine{#fig-paper spec="coa-01-paper10" depth="quick"}
:::

Look at one column only. Three things go in: two digits and perhaps a carry. Two things come out: one digit and a new carry. The hand never needs more than this.

:::intuition{#picture title="Keep this picture" depth="quick"}
Think of people sitting in a row, one for each column. Each has two digits on the table. The one on the right starts, writes one digit and whispers the carry to the neighbour on the left.
:::

:::world{#world}
- **Every step of a program:** The processor adds even when nobody asked for a sum. It has to find the address of the next instruction, too.
- **Subtracting:** The same row of adders also subtracts, when one number is turned round first. The chapter on the ALU shows how.
- **When it is not so simple:** Letting the carry walk is slow for 64 columns. Fast processors work out the carries ahead with extra gates. The columns stay the same.
:::

## One column of an addition

**Picture it:** you have only two digits, 0 and 1. In a column that holds two 1s the sum is 2. There is no digit 2, so you write 0 and carry 1, just as you do at ten.

:::machine{#fig-paper2 spec="coa-01-paper2" depth="quick"}
:::

Take the column at the far right. Nothing comes in from the side, so two bits are all it has to add. Go through the four cases:

- 0 + 0 gives 0, and 0 + 1 and 1 + 0 give 1. No carry.
- 1 + 1 gives 0 and a carry of 1.
- The sum bit is 1 when the bits **differ**: that is XOR.
- The carry is 1 when **both** are 1: that is AND.

:::machine{#fig-half spec="coa-01-half" depth="quick"}
:::

Two gates can add. But all other columns also get a carry. So we use the half adder twice: first for A and B, then for that sum and the carry C.

:::machine{#fig-full spec="coa-01-full" depth="quick"}
:::

**Rule:** the sum bit is 1 when the number of 1s is odd, $S = A \oplus B \oplus C$. The carry is 1 when at least two of the three are 1, $AB + C(A \oplus B)$.

::::example{#ex-one-column level="easy" title="Three bits, five gates" depth="quick"}
In the figure set A = 1, B = 0 and C = 1. What does each gate say?

:::step{why="The first pair sees only A and B."}
XOR gives 1, AND gives 0.
:::

:::step{why="The second pair sees this 1 and the carry C = 1."}
XOR gives 0, AND gives 1.
:::

:::step{why="OR joins the two carries 0 and 1."}
It gives 1.
:::

:::answer
**Sum 0, carry 1.** Read together, 10 is the binary number for 2, and we did add two 1s.
:::
::::

**Spot it:** “half adder”, “full adder”, or a small circuit of XOR and AND with the question what it does.

:::trick{#trick-count title="Count the 1s" depth="quick"}
Do not walk through the gates. Count the 1s among A, B and C, and write the number with two binary digits. The left digit is the carry, the right one the sum.

- **Works when:** three bits of the same worth go in, as in every full adder.
- **Fails when:** four or more bits stand in one column. Four 1s are 100, and that needs a second carry.
- **Example:** 1, 1, 1: three 1s, 11, so carry 1 and sum 1.
:::

::::example{#ex-columns view="row" level="easy" title="A column with three 1s" adds="sum and carry can both be 1" depth="quick"}
Add 111 and 011. In which column do three 1s meet, and what is written there?

:::step{why="Right column: 1 + 1 = 2."}
Write 0, carry 1.
:::

:::step{why="Middle column: 1 + 1 and the carry make 3, in binary 11."}
Write 1, carry 1.
:::

:::answer
**In the middle one: write 1, carry 1.** The whole sum is 1010, that is 7 + 3 = 10.
:::

:::machine{#fig-ex-columns spec="coa-01-ex-columns" depth="quick"}
:::
::::

::::example{#ex-borrow view="row" level="medium" title="A minus B" adds="the same idea for taking away" depth="quick"}
Which gates give the digit and the borrow of one column A − B?

:::step{why="0 − 0 and 1 − 1 give 0. 1 − 0 gives 1. 0 − 1 gives 1 with a borrow."}
The digit is 1 when the bits differ: XOR, as before.
:::

:::step{why="We borrow in a single case: A = 0 and B = 1."}
Turn A round, then AND.
:::

:::answer
$D = A \oplus B$ and $R = \overline{A} \cdot B$. Only one NOT more than in the half adder.
:::

:::machine{#fig-ex-borrow spec="coa-01-ex-borrow" depth="quick"}
:::
::::

::::example{#ex-tied view="row" level="gate" title="A carry that is always 1" adds="a constant input turns it into other gates" depth="quick"}
The input C of a full adder is tied to 1. Which functions of A and B are the two outputs?

:::step{why="One 1 is always there. For a carry, one more is enough."}
Carry = A OR B.
:::

:::step{why="The number of 1s is odd when A and B hold none or two."}
Sum = 1 when A = B.
:::

:::answer
The carry is **OR**, the sum is **XNOR**. With C tied to 0 they would be AND and XOR.
:::
::::

:::practice{id="nx-coa-01-03-q01" view="row" title="How often is there a carry?" depth="quick"}
:::
:::practice{id="nx-coa-01-03-q02" view="row" title="Which gates say 1?" depth="quick"}
:::
:::practice{id="nx-coa-01-03-q03" view="row" title="Three ways to write the carry" depth="quick"}
:::

## A row of adders

**Picture it:** the people in a row again. All have their two digits at once. But the one on the far left cannot finish before the whisper has come through the whole row.

- One full adder for each column.
- The carry that comes out of one goes into the next on the left.
- At the far right nothing comes in: that carry is tied to 0.

:::machine{#fig-ripple spec="coa-01-ripple" depth="quick"}
:::

The lamps do not wait politely. While the carry is on its way they already show something, and it may be wrong:

:::machine{#fig-settle spec="coa-01-settle" depth="quick"}
:::

**Rule:** in the worst case the carry passes all $n$ adders, so the row needs $T = n \cdot t$, where $t$ is the time of one adder. The circuit must always wait this long, because it cannot know whether the carry is still on its way.

::::example{#ex-six-three level="easy" title="Follow one carry" depth="quick"}
Four adders add A = 0110 and B = 0011. Go from right to left.

:::step{why="Place 1: the bits are 0 and 1, and nothing comes in."}
Sum 1, carry 0.
:::

:::step{why="Place 2: both bits are 1. A carry is born here."}
Sum 0, carry 1.
:::

:::step{why="Place 4: the bits are 1 and 0, and the carry makes two 1s. It is passed on."}
Sum 0, carry 1.
:::

:::step{why="Place 8: both bits are 0. The carry is written down and ends here."}
Sum 1, carry 0.
:::

:::answer
**1001**, that is 6 + 3 = 9.
:::
::::

**Spot it:** “ripple carry adder”, “n full adders, each with a delay of … ns”, or a sum that does not fit in the given number of bits.

:::trick{#trick-wrap title="What the lamps show when the sum is too large" depth="quick"}
Add in decimal. If the result is $2^n$ or more, take $2^n$ away. That is what the n sum lamps show, and the last carry is 1.

- **Works when:** both numbers are read as plain numbers from 0 upwards.
- **Fails when:** the bits stand for negative numbers. Then the last carry alone says nothing about an error.
- **Example:** 4 bits, 11 + 6 = 17. The lamps show 17 − 16 = 1.
:::

::::example{#ex-two-bits view="row" level="easy" title="Two adders" adds="the last carry is a digit" depth="quick"}
Two adders add 11 and 01. What do the lamps say?

:::step{why="Right column: 1 + 1."}
Sum 0, carry 1.
:::

:::step{why="Left column: 1 + 0 and the carry."}
Sum 0, carry 1.
:::

:::answer
Carry 1, sum 00. Read together it is **100**, that is 3 + 1 = 4. Without the carry the answer would be 0.
:::

:::machine{#fig-ex-two-bits spec="coa-01-ex-two-bits" depth="quick"}
:::
::::

::::example{#ex-long view="row" level="medium" title="Stop the carry" adds="where a carry is born, passed on or ends" depth="quick"}
For 111 + 001 the carry runs through all three adders. Change **one** bit of A so that it stops after the first.

:::step{why="It is born at place 1, where both bits are 1. Place 2 passes it on, because it holds one 1."}
A carry ends in an adder whose own bits are both 0.
:::

:::answer
Set the middle bit of A to **0**: 101 + 001. Now place 2 holds 0 and 0, keeps the carry as its sum bit and passes nothing on.
:::

:::machine{#fig-ex-long spec="coa-01-ex-long" depth="quick"}
:::
::::

::::example{#ex-early view="row" level="gate" title="Right after 6 ns, safe after 8" adds="the time of the worst case" depth="quick"}
Four adders of 2 ns each add 0011 and 0001. When is the answer right, and when may the next circuit use it?

:::step{why="The carry is born at place 1, passed on at place 2 and ends at place 4."}
Three adders one after the other: 6 ns.
:::

:::step{why="Other numbers may need all four adders."}
$4 \cdot 2 = 8$ ns.
:::

:::answer
Right after **6 ns**, but used only after **8 ns**.
:::

:::machine{#fig-ex-early spec="coa-01-ex-early" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-03-q04" view="row" title="Eight adders" depth="quick"}
:::
:::practice{id="nx-coa-01-03-q05" view="row" title="The sum does not fit" depth="quick"}
:::
:::practice{id="nx-coa-01-03-q06" view="row" title="A carry out of every adder" depth="quick"}
:::

So the answer is ready only after some time, and before that it may be wrong. Somebody has to say when to look. For this we need a circuit that keeps a bit, and a clock. Both come in the next lesson.

## Mistakes that cost marks

:::trap{#trap-carry title="The last carry is lost" depth="quick"}
Two numbers of n bits can have a sum of n + 1 bits. If you write down only the n sum bits, 15 + 1 becomes 0.
:::

:::trap{#trap-two-three title="Two 1s and three 1s" depth="quick"}
Both give a carry. The difference is the sum bit: 0 for two 1s, 1 for three.
:::

:::trap{#trap-average title="Counting with the usual case" depth="quick"}
Often the carry stops early. A question about the delay still wants the worst case, unless it says something else.
:::

:::summary{#summary}
- Adding goes column by column, and every column is the same small job.
- Half adder: the sum is XOR, the carry is AND.
- Full adder: two half adders and an OR, five gates together.
- Count the 1s: odd means sum 1, two or more means carry 1.
- For n bits put n full adders in a row; the carry runs from right to left.
- In the worst case the row needs n times the time of one adder.
:::
