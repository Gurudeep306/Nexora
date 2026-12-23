---
id: generating-functions
subject: dm
chapter: recurrences
title: Generating functions
order: 3
prerequisites: [solving-recurrences]
pyq_topics: [dm/recurrences, dm/combinatorics]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out twice, by formula and by listing, in _checks/dm/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (dm/recurrences, dm/combinatorics); every key derived again in _checks/dm/ch10_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, section 8.4, and Graham, Knuth and Patashnik, Concrete Mathematics, chapters 5 and 7."
updated: "2026-12-23"
---

Hang the numbers of a sequence on the powers of x: $A(x) = a_0 + a_1x + a_2x^2 + \dots$ The whole sequence is now one
expression, its **generating function**. We never put a number in for x. The powers only keep the numbers in their places.

## Sequence to closed form

**Spot it:** “the closed form of the generating function of the sequence $a_n = 2n + 3$”, or the way back.

Learn four series. Cut the given sequence into them and add the closed forms.

:::machine{#fig-pieces spec="dm-10-pieces" depth="quick"}
:::

**Rule:**

| Sequence from n = 0 | Closed form |
|---|---|
| 1, 1, 1, 1, … | $\frac{1}{1-x}$ |
| 1, c, c², c³, … | $\frac{1}{1-cx}$ |
| 1, 2, 3, 4, … (n + 1) | $\frac{1}{(1-x)^2}$ |
| 0, 1, 2, 3, … (n) | $\frac{x}{(1-x)^2}$ |

:::trap{#trap-starts-one title="It starts with 1, not with 0" depth="quick"}
$\frac{1}{(1-x)^2}$ belongs to n + 1. For n there is an x on top.
:::

::::example{#ex-pieces level="medium" title="aₙ = 4n + 3" depth="quick"}
Find the generating function of 3, 7, 11, 15, …

:::step{why="4n is four times 0, 1, 2, …, and 3 is three times 1, 1, 1, …."}
$\frac{4x}{(1-x)^2} + \frac{3}{1-x}$
:::

:::step{why="One fraction: multiply the second one by 1 − x, top and bottom."}
$\frac{4x + 3 - 3x}{(1-x)^2}$
:::

:::answer
$\frac{3 + x}{(1-x)^2}$
:::
::::

:::trick{#trick-first-terms title="Test an option with two terms" depth="quick"}
x = 0 gives $a_0$. For $a_1$ use $\frac{1}{(1-x)^k} = 1 + kx + \dots$ and multiply only the first two terms.

- **Works when:** the options differ in $a_0$ or $a_1$.
- **Fails when:** they agree in both. Then compute $a_2$ too.
- **Example:** (3 + x)(1 + 2x + …) = 3 + 7x + …, as 4n + 3 wants.
:::

:::trick{#trick-space-out title="Zeros in between: put in x²" depth="quick"}
A sequence with every second place 0 is a known one with **x² in place of x**. An extra x moves it to the odd places.

- **Works when:** the nonzero places are 0, 2, 4, … or 1, 3, 5, ….
- **Fails when:** you forget the shift: 0, 1, 0, 1, … is x/(1 − x²), not 1/(1 − x²).
- **Example:** 1, 0, 2, 0, 3, … is 1/(1 − x²)².
:::

::::example{#ex-moves view="row" level="easy" title="Zeros in between" adds="a move on the row is a move on the formula" depth="quick"}
Find the closed form of 0, 0, 1, 0, 1, 0, 1, …

:::machine{#fig-moves spec="dm-10-moves" depth="quick"}
:::

:::step{why="Start with 1, 1, 1, …, move it one place on, then put x² for x."}
$\frac{1}{1-x} \to \frac{x}{1-x} \to \frac{x^2}{1-x^2}$
:::

:::answer
$\frac{x^2}{1-x^2}$
:::
::::

::::example{#ex-finite view="row" level="medium" title="A row that stops" adds="a finite sequence is a difference" depth="quick"}
Find a closed form of 1, 1, 1, 1, 1, 0, 0, …

:::step{why="Take the endless row and subtract the same row from place 5 on."}
$\frac{1}{1-x} - \frac{x^5}{1-x}$
:::

:::answer
$\frac{1 - x^5}{1 - x}$, which is just $1 + x + x^2 + x^3 + x^4$.
:::
::::

::::example{#ex-binomials view="row" level="medium" title="A row of Pascal's triangle" adds="choosing is a product of factors" depth="quick"}
Which sequence has the generating function $(1 + x)^5$?

:::step{why="Each of the 5 factors gives 1 or x. xᵏ needs k of them to give x."}
The coefficient of xᵏ is $\binom5k$.
:::

:::answer
1, 5, 10, 10, 5, 1, and then zeros.
:::
::::

::::example{#ex-moves-sign view="row" level="medium" title="Signs that change" adds="−x in place of x" depth="quick"}
What is the row of $\frac{1}{(1+x)(1-x)}$?

:::machine{#fig-moves-sign spec="dm-10-moves-sign" depth="quick"}
:::

:::step{why="1/(1 + x) is 1, −1, 1, −1, …, and dividing by 1 − x adds up from the start."}
The sums are 1, 0, 1, 0, …
:::

:::answer
**1, 0, 1, 0, 1, …**, as it must be for $\frac{1}{1-x^2}$.
:::
::::

::::example{#ex-moves-square view="row" level="gate" title="The squares" adds="multiplying aₙ by n" depth="quick"}
Find the generating function of 0, 1, 4, 9, 16, …

:::machine{#fig-moves-square spec="dm-10-moves-square" depth="quick"}
:::

:::step{why="x times the derivative multiplies the n-th coefficient by n. Do it twice to 1, 1, 1, …."}
$\frac{1}{1-x} \to \frac{x}{(1-x)^2} \to \frac{x(1+x)}{(1-x)^3}$
:::

:::answer
$\frac{x(1+x)}{(1-x)^3}$
:::
::::

:::pyq{id="cse-2022-cs-26" view="row" title="Odd places and the rest" tests="ex-moves" depth="quick"}
:::
:::pyq{id="cse-2018-cs-1" view="row" title="aₙ = 2n + 3" tests="ex-pieces" depth="quick"}
:::
:::pyq{id="cse-2005-cs-50" view="row" title="What is g(i)?" tests="ex-pieces" depth="quick"}
:::

:::note{#note-lost-options title="Two options of 2005 are unreadable" depth="quick"}
The copy of the paper shows only three of the five options. Option C, i + 1, is right whatever the others say.
:::

:::practice{id="nx-dm-10-03-q01" view="row" title="Which closed form?" depth="quick"}
:::
:::practice{id="nx-dm-10-03-q02" view="row" title="Match the rows" depth="quick"}
:::

## Read a coefficient

**Spot it:** “the coefficient of $x^{12}$ in $(x^3 + x^4 + \dots)^3$”, or $a_3$ of a given generating function.

To get x¹², take one term from **each** factor so that the powers add up to 12. The coefficient is the number of ways to do that:
balls in boxes again.

:::machine{#fig-coefficient spec="dm-10-coefficient" depth="quick"}
:::

**Rule:** the coefficient of xⁿ in $\frac{1}{(1-x)^k}$ is $\binom{n+k-1}{k-1}$.

:::trap{#trap-power-out title="Pull the common power out first" depth="quick"}
$(x^3 + x^4 + \dots)^3 = x^9 (1 + x + \dots)^3$. So look for x³ in the rest, not for x¹².
:::

::::example{#ex-coefficient level="medium" title="The coefficient of x¹⁰" depth="quick"}
Find the coefficient of $x^{10}$ in $(x^2 + x^3 + x^4 + \dots)^3$.

:::step{why="Each factor holds at least x²."}
$x^6 \cdot \frac{1}{(1-x)^3}$, so look for x⁴.
:::

:::step{why="4 stars and 2 bars."}
$\binom{4+2}{2}$
:::

:::answer
**15**
:::
::::

:::trick{#trick-shifted-rows title="A top with few terms" depth="quick"}
For $\frac{1+z}{(1-z)^3}$ take the row of $\frac{1}{(1-z)^3}$: 1, 3, 6, 10, 15, … Each term of the top is a shifted copy.

- **Works when:** the bottom is a power of 1 − z.
- **Fails when:** you forget the shift: z · (1, 3, 6, …) starts with 0.
- **Example:** the coefficient of z² in (1 + 2z)/(1 − z)³ is 6 + 2 · 3 = 12.
:::

:::trick{#trick-mirror title="Finite factors: count from the other end" depth="quick"}
If every factor runs from 0 to m, the coefficients read the same from both ends. Use the **smaller** power.

- **Works when:** all powers from 0 to m are there, or the factor itself reads the same both ways.
- **Fails when:** a factor goes on for ever.
- **Example:** in (1 + x + … + x⁵)³ the coefficient of x¹⁰ equals that of x⁵: 21.
:::

Your turn:

:::machine{#fig-series-task spec="dm-10-series-task" depth="quick"}
:::

::::example{#ex-product view="row" level="easy" title="Two endless rows" adds="equal powers stand on a diagonal" depth="quick"}
Why is $\frac{1}{(1-x)^2}$ the row 1, 2, 3, 4, …?

:::machine{#fig-product spec="dm-10-product" depth="quick"}
:::

:::step{why="xⁿ is made from xⁱ and xⁿ⁻ⁱ, for i = 0 to n."}
n + 1 products, each 1
:::

:::answer
The coefficient of xⁿ is **n + 1**.
:::
::::

::::example{#ex-over view="row" level="easy" title="A sum on top" adds="shifted copies of one row" depth="quick"}
Find a formula for the coefficients of $\frac{2+3x}{(1-x)^2}$.

:::machine{#fig-over spec="dm-10-over" depth="quick"}
:::

:::step{why="Twice the row n + 1, and three times the same row one place on."}
$2(n + 1) + 3n$
:::

:::answer
**5n + 2**
:::
::::

::::example{#ex-stops view="row" level="medium" title="Three factors that stop" adds="the formula would count too many" depth="quick"}
Find the coefficient of $x^3$ in $(1 + x + x^2)^3$.

:::machine{#fig-coefficient-stops spec="dm-10-coefficient-stops" depth="quick"}
:::

:::step{why="Stars and bars gives $\binom52 = 10$, but it also takes x³ from one factor."}
There are 3 such picks.
:::

:::answer
$10 - 3 =$ **7**
:::
::::

::::example{#ex-coins view="row" level="medium" title="Coins of 1, 2 and 3" adds="factors with gaps in the powers" depth="quick"}
In how many ways can you pay 5 with coins of 1, 2 and 3, if the order does not matter?

:::machine{#fig-coins spec="dm-10-coins" depth="quick"}
:::

:::step{why="One factor for each coin: powers 0, 1, 2, …, then 0, 2, 4, …, then 0, 3, …."}
$\frac{1}{(1-x)(1-x^2)(1-x^3)}$
:::

:::answer
The coefficient of x⁵ is **5**.
:::
::::

::::example{#ex-cut-off view="row" level="gate" title="Three dice from 0 to 5" adds="the top holds the corrections" depth="quick"}
Find the coefficient of $x^{10}$ in $(1 + x + \dots + x^5)^3$.

:::step{why="Each factor is $\frac{1-x^6}{1-x}$."}
$(1 - 3x^6 + 3x^{12} - \dots) \cdot \frac{1}{(1-x)^3}$
:::

:::step{why="x¹⁰ comes from 1 · x¹⁰ and from −3x⁶ · x⁴."}
$\binom{12}{2} - 3\binom62 = 66 - 45$
:::

:::answer
**21**. The top does inclusion–exclusion for us.
:::
::::

:::pyq{id="cse-2017-2-cs-47" view="row" title="a₃ − a₀" tests="ex-over" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-26" view="row" title="Three factors from x³ on" tests="ex-coefficient" depth="quick"}
:::
:::practice{id="nx-dm-10-03-q03" view="row" title="Which coefficient?" depth="quick"}
:::
:::practice{id="nx-dm-10-03-q04" view="row" title="Bounded boxes" depth="quick"}
:::

## Solve a recurrence with it

**Spot it:** “use generating functions to solve”, or options that are generating functions of a recurrence.

Write A(x) for all terms at once. Shift it by x, multiply, and subtract, just as the rule says. Then almost every column
is 0, and only the beginning is left.

:::machine{#fig-whole spec="dm-10-whole" depth="quick"}
:::

**Rule:** for $a_n = p\,a_{n-1} + q\,a_{n-2}$: $A(x) = \frac{a_0 + (a_1 - p\,a_0)x}{1 - px - qx^2}$.

:::trap{#trap-top title="The top is not just a₀" depth="quick"}
For a rule with two earlier terms the top also has $a_1 - p\,a_0$ at x. For Fibonacci from 0, 1 the top is x.
:::

::::example{#ex-whole level="medium" title="aₙ = 2aₙ₋₁ + 3 from 1" depth="quick"}
Solve $a_n = 2a_{n-1} + 3$ with $a_0 = 1$, using a generating function.

:::step{why="Subtract 2x·A from A: column 0 keeps 1, every other column keeps 3."}
$(1 - 2x)A = 1 + \frac{3x}{1-x}$
:::

:::step{why="Divide, then split into simple fractions."}
$A = \frac{1 + 2x}{(1-x)(1-2x)} = \frac{4}{1-2x} - \frac{3}{1-x}$
:::

:::answer
$a_n =$ **4 · 2ⁿ − 3**. Check: 1, 5, 13.
:::
::::

:::trick{#trick-read-bottom title="The bottom is the rule" depth="quick"}
1 − px − qx² says aₙ = p·aₙ₋₁ + q·aₙ₋₂. Turn the signs and read it off.

- **Works when:** the bottom starts with 1.
- **Fails when:** it starts with another number. Divide top and bottom by it first.
- **Example:** 1/(1 − 3x − 10x²): aₙ = 3aₙ₋₁ + 10aₙ₋₂, and the roots are 5 and −2.
:::

:::trick{#trick-cover title="Cover a factor" depth="quick"}
For $\frac{\text{top}}{(1-ax)(1-bx)} = \frac{A}{1-ax} + \frac{B}{1-bx}$: cover 1 − ax and put x = 1/a into the rest. That is A.

- **Works when:** the factors differ and the top has a smaller degree.
- **Fails when:** a factor is squared. Then a fraction with that square is needed too.
- **Example:** 1/((1 − 2x)(1 − 3x)) at x = 1/3: B = 1/(1 − 2/3) = 3.
:::

::::example{#ex-split view="row" level="easy" title="Two simple fractions" adds="from a fraction to a formula" depth="quick"}
Find the coefficients of $\frac{1}{(1-2x)(1-3x)}$.

:::machine{#fig-split spec="dm-10-split" depth="quick"}
:::

:::step{why="Cover a factor and put in the x that makes it 0."}
$A = -2$ and $B = 3$
:::

:::answer
$a_n =$ **3 · 3ⁿ − 2 · 2ⁿ**: 1, 5, 19, 65, …
:::
::::

::::example{#ex-whole-two view="row" level="medium" title="Two terms back" adds="two shifts in one table" depth="quick"}
Solve $a_n = 5a_{n-1} - 6a_{n-2}$ with 1, 4.

:::machine{#fig-whole-two spec="dm-10-whole-two" depth="quick"}
:::

:::step{why="Only two columns do not cancel."}
$(1 - 5x + 6x^2)A = 1 - x$
:::

:::answer
$A = \frac{2}{1-3x} - \frac{1}{1-2x}$, so $a_n =$ **2 · 3ⁿ − 2ⁿ**.
:::
::::

::::example{#ex-read-rule view="row" level="medium" title="From the fraction to the row" adds="no splitting needed for a few terms" depth="quick"}
Find the first five coefficients of $\frac{1}{1 - 3x - 10x^2}$.

:::step{why="The bottom is the rule $a_n = 3a_{n-1} + 10a_{n-2}$, and the top 1 gives $a_0 = 1$, $a_1 = 3$."}
1, 3, then $9 + 10 = 19$
:::

:::answer
**1, 3, 19, 87, 451**
:::
::::

::::example{#ex-triangle-numbers view="row" level="gate" title="A line on the right side" adds="the extra term is a known series" depth="quick"}
Solve $a_n = a_{n-1} + n$ with $a_0 = 0$, using a generating function.

:::step{why="The extra terms 0, 1, 2, 3, … are the series x/(1 − x)²."}
$(1 - x)A = \frac{x}{(1-x)^2}$
:::

:::step{why="Read the coefficient of xⁿ, one place shifted."}
$A = \frac{x}{(1-x)^3}$, so $\binom{n-1+2}{2}$
:::

:::answer
$a_n = \binom{n+1}{2} =$ **n(n + 1)/2**
:::
::::

:::practice{id="nx-dm-10-03-q05" view="row" title="The generating function of a rule" depth="quick"}
:::
:::practice{id="nx-dm-10-03-q06" view="row" title="From the fraction to a₄" depth="quick"}
:::

:::proof{#proof-coefficient of="the coefficients of 1/(1 − x)ᵏ" depth="deep"}
Multiply k copies of $1 + x + x^2 + \dots$ A term xⁿ arises by taking $x^{e_1}, \dots, x^{e_k}$ with $e_1 + \dots + e_k = n$ and each
$e_i \ge 0$. So the coefficient is the number of such lists. Draw n stars and k − 1 bars: each picture is one list, and there are
$\binom{n+k-1}{k-1}$ pictures.
:::

:::summary{#summary title="On one screen" depth="quick"}
- 1/(1 − x): all 1. 1/(1 − cx): cⁿ. 1/(1 − x)²: n + 1. x/(1 − x)²: n.
- Times x: one place on. x² for x: zeros in between. Divided by 1 − x: running sums.
- Test an option with a₀ (x = 0) and a₁.
- Coefficient of xⁿ in 1/(1 − x)ᵏ: C(n + k − 1, k − 1). Pull out common powers first.
- A factor that stops: (1 − xᵐ⁺¹)/(1 − x). The top holds the corrections.
- Rule to fraction: bottom 1 − px − qx², top a₀ + (a₁ − p·a₀)x.
- Then split into simple fractions and read off the powers.
:::

This chapter ends here. The next one leaves counting for a while and draws graphs.
