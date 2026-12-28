---
id: floating-point-unit
subject: coa
chapter: alu-design
title: Numbers with a point, and products at once
order: 5
prerequisites: [multiply-and-divide]
pyq_topics: [coa/datapath]
est_minutes: 45
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every sum and product is computed place by place, and checked with exact fractions by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 3 (floating-point adder, guard, round and sticky), and Hennessy and Patterson, Computer Architecture, appendix on computer arithmetic (carry-save trees, division by iteration)."
  - "IEEE Std 754-2019; C. S. Wallace, A Suggestion for a Fast Multiplier, 1964; Intel's statistical analysis of the Pentium division flaw, 1994."
updated: "2026-12-28"
---

A game draws one picture. For that it multiplies and adds some **billion** numbers like 0.7071 and 1024.5, and it has a sixtieth of a second.

The ALU we have built knows only whole numbers. And it multiplies in 32 rounds. Neither will do.

Scope: **beyond the GATE list for this subject**, but in every university course. How a float is written, and rounding, are GATE topics of [Digital Logic](lesson:dl/ieee-754). Here you see the **hardware** that works with them.

:::why{#why}
- **The problem:** Lengths, weights and colours have a point in them, and some are huge and some tiny.
- **The obvious way:** Fix the point: 16 bits before it, 16 behind it, and use the adder we have.
- **Where it hurts:** 0.000001 becomes 0, and 100,000 does not fit at all.
- **The idea:** Store the **digits** and the **place of the point** apart, as in $6.02 \times 10^{23}$. Then the hardware needs two paths side by side: one for the exponents, one for the digits.
- **And for speed:** Do not add the rows of a product one after another. Add them **all at once**.
:::

:::terms{#terms}
- **Exponent:** Says where the point stands. Stored with a **bias** added, so it is never below zero.
- **Significand:** The digits, always written as 1.xxx.
- **Align:** Move the digits of the smaller number until both have the same exponent.
- **Normalise:** Bring a result back to the form 1.xxx.
- **G, R, S (guard, round, sticky):** Three more places behind the digits, used for rounding only.
- **Carry-save adder:** A row of full adders that writes its carries down and does not hand them on.
- **Wallace tree:** Levels of carry-save adders that melt many rows into two.
:::

## First with three decimal digits

A road is 3250 m long, and you walk 48 m further. Your notebook has room for three digits and a power of ten.

:::machine{#fig-decimal spec="coa-05-fp-decimal" depth="quick"}
:::

Four things happened: **align, add, normalise, round**. The machine does the same four, in binary.

## What the bits say

We use a tiny format, so that you can see every bit: 1 sign, 4 bits of exponent, 3 bits of fraction. Formats of just this size are used in today's graphics processors, for artificial intelligence.

:::machine{#fig-number spec="coa-05-fp-number" depth="quick"}
:::

| Format | Exponent bits | Fraction bits | Bias |
|---|---|---|---|
| our small one | 4 | 3 | 7 |
| `float`, 32 bits | 8 | 23 | 127 |
| `double`, 64 bits | 11 | 52 | 1023 |

:::world{#world}
- **Your laptop:** Each core has several of these units. A sum or a product takes about 3 or 4 cycles, and a new one can start in every cycle.
- **A graphics processor:** It has thousands of them. Most do $a \times b + c$ in one go and round only once.
- **1994, the Pentium:** Its divider looked up digits in a table, and five entries were missing. Some quotients were wrong from the fifth digit on. Intel replaced the chips, at a cost of 475 million dollars.
- **When it is not this simple:** Money is seldom counted in floats. 0.1 has no exact binary form, so banks count whole paise.
:::

## The adder

**Picture it:** two people read out prices, one in rupees, one in paise. Before anybody adds, one of them has to change over.

:::machine{#fig-unit spec="coa-05-fp-unit" depth="quick"}
:::

- The **left path** handles exponents: a small subtractor and a register.
- The **right path** handles digits: swap, shift, add, shift again, round.
- Every part is one you know: the subtractor and the fast adder from this chapter, the shifter from [Lesson 3](lesson:faster-carry).

**Rule:** a sum takes five steps.

1. Compare the exponents. The larger one stays.
2. Shift the digits of the smaller number right by the difference.
3. Add the digits, or subtract them if the signs differ.
4. Normalise, and correct the exponent for every place moved.
5. Round. If that gives 10.000, normalise once more.

$$\text{places to shift} = E_{\text{larger}} - E_{\text{smaller}}$$

The bias falls out: it is in both.

::::example{#ex-shift level="medium" title="How far, in a float?" depth="quick"}
Two `float` numbers have the exponent fields 138 and 129. By how many places does the adder shift, and which number?

:::step{why="Both fields carry the same bias, so it cancels."}
$138 - 129 = 9$.
:::

:::answer
**9 places, the one with 129.** Its real exponent is $129 - 127 = 2$, the other one's is 11.
:::
::::

## Three places more

The smaller number is pushed out at the right. How much of it must the machine keep to round rightly?

**Picture it:** you pour water from a jug into a cup that is full to the brim. You need not measure what runs over. You only look: a drop, half a cup, or more?

:::machine{#fig-add spec="coa-05-fp-add" depth="quick"}
:::

- **G** and **R** hold the next two digits.
- **S** is 1 if **anything** came after them, however far.

That is enough. To round, you only have to know: less than half, exactly half, or more than half.

| G R S | It means | Then |
|---|---|---|
| 000 | exact | nothing |
| 001, 010, 011 | less than half | drop |
| 100 | exactly half | take the neighbour that ends in 0 |
| 101, 110, 111 | more than half | one up |

**Spot it:** “guard bit”, “sticky bit”, “round to nearest even”, “align the exponents”.

:::trick{#trick-vanish title="Will the small one vanish?" depth="quick"}
Digits with $p$ places: if the exponents differ by $p + 1$ or more, the smaller number changes nothing in a sum.

- **Works when:** both have the same sign, and the unit rounds to the nearest.
- **Fails when:** the signs differ and the larger one is a power of 2. Just below it the numbers stand twice as close.
- **Example:** `float` has $p = 24$. $2^{25} + 1$ is $2^{25}$ again.
:::

::::example{#ex-order view="row" level="medium" title="The order counts" adds="a sum that forgets" depth="quick"}
In the small format: what is $(16 + 0.5) - 16$, and what is $(16 - 16) + 0.5$?

:::step{why="16 has the exponent 4, 0.5 has −1. The distance is 5, and p = 4."}
$16 + 0.5$ is stored as 16. Minus 16: 0.
:::

:::step{why="The other way round nothing has to be aligned over a distance."}
$0 + 0.5 = 0.5$.
:::

:::answer
**0 and 0.5.** Adding floats is not associative. That is why a compiler may not change the order by itself.
:::

:::machine{#fig-ex-gone spec="coa-05-ex-fp-gone" depth="quick"}
:::
::::

::::example{#ex-cancel view="row" level="medium" title="Neighbours" adds="the shift goes to the left" depth="quick"}
$1.125 - 1$ in the small format. How far does the result move, and which exponent does it get?

:::step{why="1.001 − 1.000: only the last place is left."}
$0.001$.
:::

:::step{why="Three places to the left, so the exponent goes down by 3."}
$1.000 \times 2^{0-3} = 0.125$.
:::

:::answer
**3 places left, exponent −3.** The zeros that came in are not measured digits. If the two inputs were rounded before, their errors are now all that is left.
:::

:::machine{#fig-ex-left spec="coa-05-ex-fp-left" depth="quick"}
:::
::::

:::practice{id="nx-coa-05-05-q01" view="row" title="Read eight bits" depth="quick"}
:::
:::practice{id="nx-coa-05-05-q02" view="row" title="Round with G, R, S" depth="quick"}
:::
:::practice{id="nx-coa-05-05-q03" view="row" title="True or false in the adder" depth="quick"}
:::

## A product is easier

**Picture it:** $3 \times 10^4$ times $2 \times 10^5$. You do not align anything. You say 6, and 9 zeros.

:::machine{#fig-multiply spec="coa-05-fp-multiply" depth="quick"}
:::

**Rule:** add the exponents, multiply the digits. In the stored fields one bias is too many:

$$E = E_1 + E_2 - \text{bias}, \text{ plus 1 if the digits give 2 or more}$$

**Derive it:** $E_1 = e_1 + \text{bias}$ and $E_2 = e_2 + \text{bias}$. Their sum holds the bias twice, but a stored exponent holds it once.

::::example{#ex-field view="row" level="easy" title="The field of a product" adds="bias, and one step more" depth="quick"}
$1.5 \times 12$ in the small format. Which exponent field does the product get?

:::step{why="1.5 = 1.100 × 2^0 has the field 7, and 12 = 1.100 × 2^3 has 10."}
$7 + 10 - 7 = 10$.
:::

:::step{why="The digits: 1.5 × 1.5 = 2.25, so two digits stand before the point."}
$10 + 1 = 11$.
:::

:::answer
**11.** It stands for $2^4$, and $18 = 1.125 \times 16$.
:::

:::machine{#fig-ex-field spec="coa-05-ex-fp-field" depth="quick"}
:::
::::

So the hard part is the product of the digits: 24 bits times 24 bits for a `float`. With one adder that takes 24 rounds.

## Three numbers become two

Where does the time of an addition go? Into the **carry**. So do not let it walk. Write it down.

:::machine{#fig-csa spec="coa-05-csa" depth="quick"}
:::

- A full adder has three inputs. Until now the third was a carry. Now it is a bit of a **third number**.
- Two gates later, three numbers have become two with the same sum. With 8 bits, and with 800.

**Picture it:** cashiers add up a long list. Nobody carries. Each one writes “sum” and “to carry” on two slips. Only the last person makes one number out of two.

## A tree instead of rounds

**Picture it:** a cup match with three players at each table, and two of them go on. All tables play at the same time. So even with sixty players only a few rounds are needed.

:::machine{#fig-tree spec="coa-05-tree" depth="quick"}
:::

**Rule:** each level turns every three rows into two. What is left over goes on.

$$r \to 2\left\lfloor \frac{r}{3} \right\rfloor + (r \bmod 3)$$

:::machine{#fig-levels spec="coa-05-levels" depth="quick"}
:::

**Spot it:** “carry-save adder”, “Wallace tree”, “number of levels”, “reduce partial products”.

:::trick{#trick-levels title="Levels, counted from the end" depth="quick"}
Start with 2 and go backwards: multiply by 3/2 and round down. 2, 3, 4, 6, 9, 13, 19, 28, 42, 63, 94. Find the first number that is not below your rows. Its place after the 2 is the number of levels.

- **Works when:** every group takes three rows and gives two.
- **Fails when:** Booth's method has halved the rows first. Then count with half as many.
- **Example:** 32 rows: 42 is the first that is enough, and it stands 8 places after the 2.
:::

::::example{#ex-levels view="row" level="medium" title="12 rows" adds="both ways of counting" depth="quick"}
How many levels of carry-save adders do 12 rows need?

:::step{why="Forwards: groups of three, and what is left over."}
$12 \to 8 \to 6 \to 4 \to 3 \to 2$.
:::

:::step{why="Backwards: 2, 3, 4, 6, 9, 13. The first that is not below 12 is 13."}
13 stands 5 places after the 2.
:::

:::answer
**5 levels.**
:::

:::machine{#fig-ex-levels spec="coa-05-ex-levels" depth="quick"}
:::
::::

How much is won?

:::machine{#fig-race spec="coa-05-mul-race" depth="quick"}
:::

$$T_{\text{tree}} = T_{\text{AND}} + \text{levels} \times T_{\text{full adder}} + T_{\text{last adder}}$$

::::example{#ex-tree-time view="row" level="gate" title="Time of a tree" adds="the last adder counts too" depth="quick"}
An AND gate takes 0.1 ns, a full adder 0.2 ns, the fast adder at the end 0.9 ns. How long does a product of $8 \times 8$ bits take with a tree? And with rows below each other?

:::step{why="8 → 6 → 4 → 3 → 2 are 4 levels."}
$0.1 + 4 \times 0.2 + 0.9 = 1.8$ ns.
:::

:::step{why="Below each other: the first row of adders takes three lines, each further one takes one more. That is 8 − 2 = 6 rows."}
$0.1 + 6 \times 0.2 + 0.9 = 2.2$ ns.
:::

:::answer
**1.8 ns against 2.2 ns.** With 64 bits it is 10 levels against 62 rows.
:::
::::

**What it costs:** thousands of full adders, about $n$ for each row that is taken in. This is why early processors had no such multiplier, and why it fills a visible part of a chip today.

:::practice{id="nx-coa-05-05-q04" view="row" title="Count the levels" depth="quick"}
:::
:::practice{id="nx-coa-05-05-q05" view="row" title="Time of a 16-bit product" depth="quick"}
:::

## Divide with the multiplier

There is no tree for a quotient: each digit depends on the one before. But with a fast multiplier you can **guess, and make the guess better**.

$x \div y$ is $x \times \frac{1}{y}$. Take a first guess $r$ for $\frac{1}{y}$ from a small table. Then:

$$r_{\text{new}} = r\,(2 - y\,r)$$

:::machine{#fig-newton spec="coa-05-newton" depth="quick"}
:::

**Derive it:** let the guess be wrong by a share $\varepsilon$, so $y r = 1 - \varepsilon$. Then

$$y\,r_{\text{new}} = (1 - \varepsilon)(1 + \varepsilon) = 1 - \varepsilon^2$$

The error is squared, so the number of right bits **doubles** in each step.

$$\text{right bits after } k \text{ steps} \approx 2^k \times \text{right bits at the start}$$

::::example{#ex-newton view="row" level="medium" title="Steps for a float" adds="doubling" depth="quick"}
A table gives 8 right bits. How many steps does a `float` with 24 bits need? And a `double` with 53?

:::step{why="Double until it is enough."}
$8 \to 16 \to 32$ and $8 \to 16 \to 32 \to 64$.
:::

:::answer
**2 steps, and 3.** Shift and subtract would need 24 and 53 rounds.
:::
::::

:::practice{id="nx-coa-05-05-q06" view="row" title="Right bits" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-bias title="The bias counts once" depth="quick"}
In a product subtract one bias. In a comparison of two exponents subtract none: it cancels.
:::

:::trap{#trap-save title="A carry-save adder does not add two numbers" depth="quick"}
It turns **three** numbers into **two**. A real adder is still needed at the end, once.
:::

:::trap{#trap-sticky title="S is not the third digit" depth="quick"}
S is 1 if **any** digit after R was 1. If it were only the next digit, a number just above half would look like exactly half.
:::

:::summary{#summary}
- A float is a sign, an exponent with a bias, and digits 1.xxx.
- Sum: compare, align, add, normalise, round. Shift by the difference of the exponents.
- G, R, S: 100 is exactly half, more goes up, less is dropped.
- Product: $E_1 + E_2 - \text{bias}$, and the digits are multiplied. No aligning.
- Carry-save adder: three numbers into two, in two gates, however long they are.
- Tree: 2, 3, 4, 6, 9, 13, 19, 28, 42, 63 rows need 0, 1, 2, … levels. One real addition at the end.
- Divide: $r(2 - yr)$ doubles the right bits in each step.
:::
