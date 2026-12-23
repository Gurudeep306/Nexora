---
id: solving-recurrences
subject: dm
chapter: recurrences
title: Solve the recurrence
order: 2
prerequisites: [forming-recurrences, sums]
pyq_topics: [dm/recurrences]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out twice, by formula and by listing, in _checks/dm/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (dm/recurrences); every key derived again in _checks/dm/ch10_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, sections 8.1 to 8.3, and Graham, Knuth and Patashnik, Concrete Mathematics, section 1.3."
updated: "2026-12-23"
---

A recurrence gives the next value. A **closed form** gives any value at once. There are four kinds to know, and for each the
answer can be checked in ten seconds: put n = 0, 1, 2 in and compare.

## Unroll and add

**Spot it:** only **one** earlier term, $a_{n-1}$ or $T(n/2)$, and something added to it.

Put the rule into itself. Each line replaces the last term by its own rule. Soon the pattern is a sum you know.

:::machine{#fig-unroll spec="dm-10-unroll" depth="quick"}
:::

**Rule:** $a_n = a_{n-1} + f(n)$ gives $a_n = a_0 + f(1) + \dots + f(n)$. A factor c in front makes the terms grow like cⁿ.

:::trap{#trap-first-index title="Where does the sum start?" depth="quick"}
With $a_1$ given, the sum runs from f(2). Many questions choose $a_1$ so that it equals f(1). Then the sum may start at 1.
:::

::::example{#ex-unroll level="medium" title="A square on the right side" depth="quick"}
$a_0 = 1$ and $a_n = a_{n-1} + 3n^2 - n$. Find $a_{10}$.

:::step{why="Nothing is multiplied, so only a sum is added to the first value."}
$a_{10} = 1 + 3 \cdot \sum n^2 - \sum n$
:::

:::step{why="The sums up to 10 are 385 and 55."}
$1 + 1155 - 55$
:::

:::answer
**1101**
:::
::::

:::trick{#trick-fixed-point title="Subtract the value that stands still" depth="quick"}
For $a_n = c\,a_{n-1} + d$, solve p = cp + d. Then $a_n - p$ is only multiplied by c: **aₙ = (a₀ − p) · cⁿ + p**.

- **Works when:** c is not 1 and d is a fixed number.
- **Fails when:** c = 1. Then nothing stands still and aₙ = a₀ + nd.
- **Example:** aₙ = 3aₙ₋₁ − 4, a₀ = 5: p = 2, so 3 · 3ⁿ + 2.
:::

:::trick{#trick-option-values title="Let the options do the work" depth="quick"}
Work out the first two or three values and put them into every option.

- **Works when:** the options are formulas and few survive.
- **Fails when:** you try only the first value. It often fits several options.
- **Example:** 1, 4, 13: (3ᵏ⁺¹ − 1)/2 gives 1, 4, 13, and 2ᵏ gives 1, 2, 4.
:::

::::example{#ex-unroll-times view="row" level="easy" title="A factor in front" adds="every step multiplies all that is there" depth="quick"}
Unroll $a_n = 2a_{n-1} + 3$ from $a_0 = 1$ to $a_4$.

:::machine{#fig-unroll-times spec="dm-10-unroll-times" depth="quick"}
:::

:::step{why="The first value is doubled four times, and the 3s form a geometric sum."}
$16 \cdot 1 + 3 \cdot (8 + 4 + 2 + 1)$
:::

:::answer
**61**
:::
::::

::::example{#ex-shift view="row" level="medium" title="The value that stands still" adds="a shift removes the extra number" depth="quick"}
Solve $a_n = 3a_{n-1} - 4$ with $a_0 = 5$.

:::machine{#fig-shift spec="dm-10-shift" depth="quick"}
:::

:::step{why="If the value stayed at p, then p = 3p − 4."}
$p = 2$, and $a_n - 2$ is multiplied by 3.
:::

:::answer
$a_n =$ **3 · 3ⁿ + 2**. Check: $a_1 = 11$.
:::
::::

::::example{#ex-factor-n view="row" level="medium" title="A factor that changes" adds="unrolling gives a product" depth="quick"}
Solve $a_n = 2n \cdot a_{n-1}$ with $a_0 = 1$.

:::step{why="Each line brings one more factor 2k."}
$(2 \cdot 1)(2 \cdot 2)(2 \cdot 3) \cdots (2 \cdot n)$
:::

:::answer
$a_n =$ **2ⁿ · n!**, for example $a_4 = 384$.
:::
::::

::::example{#ex-steps view="row" level="gate" title="A sum of floors" adds="equal terms are taken together" depth="quick"}
Find $\sum_{i=1}^{16} \lfloor \log_2 i \rfloor$.

:::machine{#fig-steps-log spec="dm-10-steps-log" depth="quick"}
:::

:::step{why="The value j appears from 2ʲ up to just before 2ʲ⁺¹, so 2ʲ times."}
$0 \cdot 1 + 1 \cdot 2 + 2 \cdot 4 + 3 \cdot 8 + 4 \cdot 1$
:::

:::answer
**38**
:::
::::

:::pyq{id="cse-2016-1-cs-27" view="row" title="Squares, up to the 99th term" tests="ex-unroll" depth="quick"}
:::
:::pyq{id="cse-2003-cs-35" view="row" title="A root under a floor" tests="ex-steps" depth="quick"}
:::
:::pyq{id="cse-2002-a-3" view="row" title="Three times half the size" tests="ex-unroll-times" depth="quick"}
:::
:::pyq{id="cse-1998-a-58-a" view="row" title="Twice the last, minus one" tests="ex-shift" depth="quick"}
:::

:::note{#note-root-sign title="A misprint in some copies of 2003" depth="quick"}
Some reprints show √(n − 1) under the floor. The original is √(n + 1), and only then does an option fit.
:::

:::practice{id="nx-dm-10-02-q01" view="row" title="Add even numbers" depth="quick"}
:::
:::practice{id="nx-dm-10-02-q02" view="row" title="Find the closed form" depth="quick"}
:::

## The characteristic equation

**Spot it:** $a_n = p\,a_{n-1} + q\,a_{n-2}$ and two first values.

Try $a_n = r^n$. After dividing, a quadratic is left: **r² = pr + q**. Each root gives a solution, and any mixture of the
two is a solution too. The first values fix the mixture.

:::machine{#fig-roots spec="dm-10-roots" depth="quick"}
:::

**Rule:** two roots: $A r^n + B s^n$. One double root: $(A + Bn)\,r^n$.

:::trap{#trap-sign title="Watch the signs" depth="quick"}
$a_n = 5a_{n-1} - 6a_{n-2}$ gives r² **− 5r + 6** = 0. The roots are 2 and 3, not −2 and −3.
:::

::::example{#ex-roots level="medium" title="One root is negative" depth="quick"}
$a_n = a_{n-1} + 6a_{n-2}$, $a_0 = 3$, $a_1 = 4$. Find a closed form.

:::step{why="Bring all to one side and factor."}
$r^2 - r - 6 = (r - 3)(r + 2)$, so $a_n = A \cdot 3^n + B \cdot (-2)^n$
:::

:::step{why="n = 0 and n = 1 fix the weights."}
$A + B = 3$ and $3A - 2B = 4$ give $A = 2$, $B = 1$.
:::

:::answer
**2 · 3ⁿ + (−2)ⁿ**. Check: $a_2 = 22 = 4 + 18$.
:::
::::

:::trick{#trick-sum-product title="Read the roots off" depth="quick"}
The roots add up to **p** and multiply to **−q**. Find two numbers like that.

- **Works when:** the roots are whole numbers.
- **Fails when:** no such numbers exist, as for Fibonacci. Then use the formula for quadratics.
- **Example:** 7aₙ₋₁ − 12aₙ₋₂: sum 7, product 12, so 3 and 4.
:::

:::trick{#trick-largest-root title="Growth needs only the weights" depth="quick"}
For Θ, take the root that is largest without its sign, **if its weight is not 0**.

- **Works when:** you have checked the first values.
- **Fails when:** the first values kill that root. 1, 3 with roots 3 and 4 gives just 3ⁿ.
- **Example:** 1, 1 with aₙ = aₙ₋₁ + 6aₙ₋₂: Θ(3ⁿ).
:::

Your turn:

:::machine{#fig-roots-task spec="dm-10-roots-task" depth="quick"}
:::

::::example{#ex-from-roots view="row" level="easy" title="From the solution to the rule" adds="the way back" depth="quick"}
Which recurrence has the solutions 4ⁿ and (−1)ⁿ?

:::machine{#fig-from-roots spec="dm-10-from-roots" depth="quick"}
:::

:::step{why="The roots 4 and −1 have the sum 3 and the product −4."}
$r^2 - 3r - 4 = 0$
:::

:::answer
$a_n =$ **3aₙ₋₁ + 4aₙ₋₂**
:::
::::

::::example{#ex-roots-double view="row" level="medium" title="One root, twice" adds="the extra factor n" depth="quick"}
Solve $a_n = 6a_{n-1} - 9a_{n-2}$, $a_0 = 2$, $a_1 = 9$.

:::machine{#fig-roots-double spec="dm-10-roots-double" depth="quick"}
:::

:::step{why="$(r - 3)^2 = 0$ gives only 3ⁿ, and one solution cannot fit two values."}
Take $n \cdot 3^n$ as the second one.
:::

:::answer
A = 2 and 3(A + B) = 9, so **(n + 2) · 3ⁿ**.
:::
::::

::::example{#ex-growth view="row" level="medium" title="How fast does it grow?" adds="the growth without the weights in full" depth="quick"}
How fast does $a_n = a_{n-1} + 6a_{n-2}$ grow from 1, 1?

:::machine{#fig-growth spec="dm-10-growth" depth="quick"}
:::

:::step{why="Roots 3 and −2. The weight of 3ⁿ is 3/5, not 0."}
The quotient of neighbours settles at 3.
:::

:::answer
**Θ(3ⁿ)**
:::
::::

::::example{#ex-weight-zero view="row" level="gate" title="The larger root is missing" adds="first values that kill a root" depth="quick"}
$a_n = 7a_{n-1} - 12a_{n-2}$ with $a_0 = 1$, $a_1 = 3$. Is it Θ(4ⁿ)?

:::step{why="A + B = 1 and 4A + 3B = 3 give A = 0."}
$a_n = 3^n$
:::

:::answer
**No: Θ(3ⁿ).** If $a_1 = r \cdot a_0$ for a root r, the whole sequence is $a_0 r^n$.
:::
::::

::::example{#ex-third-order view="row" level="gate" title="Three terms back" adds="a cubic with small roots" depth="quick"}
$a_n = 6a_{n-1} - 11a_{n-2} + 6a_{n-3}$ with 3, 6, 14. Find $a_5$.

:::step{why="$r^3 - 6r^2 + 11r - 6$ is 0 for r = 1, because 1 − 6 + 11 − 6 = 0."}
$(r - 1)(r - 2)(r - 3)$
:::

:::step{why="Three values, three weights."}
$A = B = C = 1$, so $a_n = 1 + 2^n + 3^n$
:::

:::answer
$1 + 32 + 243 =$ **276**
:::
::::

:::pyq{id="cse-2024-2-cs-5" view="row" title="Which Θ is it?" tests="ex-weight-zero" depth="quick"}
:::
:::pyq{id="cse-2023-cs-5" view="row" title="The Lucas numbers" tests="ex-roots" depth="quick"}
:::
:::practice{id="nx-dm-10-02-q03" view="row" title="A double root" depth="quick"}
:::
:::practice{id="nx-dm-10-02-q04" view="row" title="Which statements hold?" depth="quick"}
:::

## Halving recurrences

**Spot it:** f(2n) and f(2n + 1) are given by f(n), or $f(\lfloor n/2 \rfloor)$ appears.

Halving a number cuts off its last **binary digit**. So write n in binary, start with the first digit and use one rule for each
further digit.

:::machine{#fig-digits spec="dm-10-digits" depth="quick"}
:::

**Rule:** a further 0 uses the rule for 2n, a further 1 the rule for 2n + 1.

:::trap{#trap-powers title="Powers of 2 are special" depth="quick"}
A formula found for n = 2ᵏ need not hold for other n. Test 2ᵏ, 2ᵏ − 1 (all ones) and 2ᵏ + 1.
:::

::::example{#ex-bits level="medium" title="How many halvings?" depth="quick"}
f(1) = 1 and $f(n) = f(\lfloor n/2 \rfloor) + 1$. Find f(1000).

:::step{why="Every digit after the first adds 1, whatever it is."}
f(n) is the number of binary digits of n.
:::

:::step{why="$2^9 = 512 \le 1000 < 1024 = 2^{10}$."}
1000 has 10 digits.
:::

:::answer
**10**, in general ⌊log₂ n⌋ + 1.
:::
::::

:::trick{#trick-read-digits title="Read n from its first digit" depth="quick"}
Start with f(1). For each further digit apply its rule. n with k digits needs k − 1 steps.

- **Works when:** both rules use only f(n).
- **Fails when:** f(2n + 1) uses f(n + 1) too. Then carry two values along.
- **Example:** f(2n) = 2f(n) − 1, f(2n + 1) = 2f(n) + 1: f(5) = f(101₂) goes 1, 1, 3.
:::

:::trick{#trick-test-shapes title="Test a claim at small k" depth="quick"}
For claims about $f(2^k)$ or $f(5 \cdot 2^k)$, compute k = 0, 1, 2. Each further k is one use of the rule for 2n.

- **Works when:** a claim is false: one value shows it.
- **Fails when:** all values fit. Then one line of induction with the rule for 2n proves it.
- **Example:** f(2ᵏ + 1) = 2ᵏ + 1 holds for k = 1 (3 = 3) and fails at k = 2: f(5) = 3.
:::

::::example{#ex-digits-ones view="row" level="easy" title="Counting the 1s" adds="a rule that adds only for a 1" depth="quick"}
f(1) = 1, f(2n) = f(n), f(2n + 1) = f(n) + 1. Find f(53).

:::machine{#fig-digits-ones spec="dm-10-digits-ones" depth="quick"}
:::

:::step{why="53 is 110101 in binary. Only a digit 1 adds something."}
f(n) counts the 1s.
:::

:::answer
**4**
:::
::::

::::example{#ex-josephus view="row" level="medium" title="Every second one leaves" adds="where such a rule comes from" depth="quick"}
9 people stand in a circle. Going round, every second one leaves. Who is left?

:::machine{#fig-josephus spec="dm-10-josephus" depth="quick"}
:::

:::step{why="After one round half are gone, and the same game starts with new numbers."}
$f(2n) = 2f(n) - 1$, $f(2n+1) = 2f(n) + 1$
:::

:::answer
9 = 8 + 1, so person 2 · 1 + 1 = **3**.
:::
::::

::::example{#ex-levels view="row" level="medium" title="Two halves and some work" adds="the calls form a geometric sum" depth="quick"}
T(1) = 1 and T(n) = 2T(n/2) + 3. Find T(16).

:::machine{#fig-levels spec="dm-10-levels" depth="quick"}
:::

:::step{why="1, 2, 4, 8 calls add 3 each, and 16 calls of size 1 give 1 each."}
$3 \cdot 15 + 16$
:::

:::answer
**61**. In general T(n) = 4n − 3 for powers of 2.
:::
::::

::::example{#ex-base-three view="row" level="gate" title="Read in base 3" adds="binary digits get new weights" depth="quick"}
f(1) = 1, f(2n) = 3f(n), f(2n + 1) = 3f(n) + 1. Find f(13).

:::step{why="13 is 1101 in binary. Each further digit multiplies by 3 and adds the digit."}
Read 1101 as a number in base 3.
:::

:::answer
$27 + 9 + 0 + 1 =$ **37**
:::
::::

:::pyq{id="cse-2022-cs-41" view="row" title="Two rules, four claims" tests="ex-josephus" depth="quick"}
:::
:::practice{id="nx-dm-10-02-q05" view="row" title="Three times and one more" depth="quick"}
:::
:::practice{id="nx-dm-10-02-q06" view="row" title="True for all k?" depth="quick"}
:::

## A right side that is not zero

**Spot it:** a linear rule with an extra term that depends on n: $a_n = 3a_{n-1} + 4n$.

Find **one** sequence that obeys the rule. Then add the free part, which solves the rule without the
extra term.

:::machine{#fig-forced spec="dm-10-forced" depth="quick"}
:::

**Rule:** guess the shape of the extra term.

| Extra term | Guess |
|---|---|
| a number | C |
| a line, such as 4n | An + B |
| tⁿ, and t is no root | C · tⁿ |
| tⁿ, and t is a root | C · n · tⁿ |
| tⁿ, and t is a double root | C · n² · tⁿ |

:::trap{#trap-free-last title="Fit the first values last" depth="quick"}
Find the weights **after** adding the guess.
:::

::::example{#ex-forced level="medium" title="A power on the right side" depth="quick"}
$a_n = 3a_{n-1} + 2^n$, $a_0 = 1$.

:::step{why="Guess C · 2ⁿ, put it in and divide by 2ⁿ."}
$C = \frac{3C}{2} + 1$, so $C = -2$
:::

:::step{why="The free part is W · 3ⁿ, and n = 0 fixes W."}
$W - 2 = 1$
:::

:::answer
$a_n =$ **3ⁿ⁺¹ − 2ⁿ⁺¹**. Check: $a_1 = 5$ both ways.
:::
::::

:::trick{#trick-clash title="Is it already a root?" depth="quick"}
Before you guess, compare the extra term with the roots. For each time it is a root, multiply the guess by n.

- **Works when:** the extra term is tⁿ times a number. A plain number counts as 1ⁿ.
- **Fails when:** you skip it: C · 2ⁿ in aₙ = 2aₙ₋₁ + 2ⁿ gives 0 = 1.
- **Example:** aₙ = aₙ₋₁ + 5: the root is 1, so the guess is Cn, with C = 5.
:::

:::trick{#trick-two-checks title="Two values settle an option" depth="quick"}
A wrong closed form can fit the first value. Compute the next one with the rule and test both.

- **Works when:** the options are closed forms.
- **Fails when:** the rule looks back two places. Then the first two values are given, so test the third.
- **Example:** 3ⁿ⁺¹ − 2ⁿ⁺¹ gives 1 and 5, as the rule does.
:::

::::example{#ex-forced-linear view="row" level="easy" title="A line on the right" adds="a line needs a line as guess" depth="quick"}
Solve $a_n = 3a_{n-1} + 4n$, $a_0 = 2$.

:::machine{#fig-forced-linear spec="dm-10-forced-linear" depth="quick"}
:::

:::step{why="Guess An + B: $An + B = 3(A(n-1) + B) + 4n$."}
n: $A = 3A + 4$, so A = −2. Numbers: $B = -3A + 3B$, so B = −3.
:::

:::answer
**5 · 3ⁿ − 2n − 3**. Check: $a_1 = 10$.
:::
::::

::::example{#ex-forced-constant view="row" level="medium" title="Two terms back and a number" adds="the free part has two weights" depth="quick"}
$a_n = 5a_{n-1} - 6a_{n-2} + 2$ with $a_0 = 3$, $a_1 = 6$.

:::step{why="A number: C = 5C − 6C + 2, so C = 1."}
$a_n = A \cdot 2^n + B \cdot 3^n + 1$
:::

:::step{why="Now the first values: A + B = 2 and 2A + 3B = 5."}
A = 1, B = 1
:::

:::answer
**2ⁿ + 3ⁿ + 1**
:::
::::

::::example{#ex-forced-clash view="row" level="gate" title="The guess that fails" adds="the extra term is a root" depth="quick"}
Solve $a_n = 2a_{n-1} + 2^n$, $a_0 = 3$.

:::machine{#fig-forced-clash spec="dm-10-forced-clash" depth="quick"}
:::

:::step{why="2ⁿ already solves the free rule, so take C · n · 2ⁿ."}
C = 1
:::

:::answer
**(n + 3) · 2ⁿ**. Or divide the rule by 2ⁿ: the quotient grows by 1 each time.
:::
::::

::::example{#ex-double-clash view="row" level="gate" title="A double root and its own power" adds="the guess gets n twice" depth="quick"}
$a_n = 4a_{n-1} - 4a_{n-2} + 2^n$ with $a_0 = 0$, $a_1 = 1$. Find $a_4$.

:::step{why="2 is a double root, so guess C · n² · 2ⁿ."}
$C(n^2 - 2(n-1)^2 + (n-2)^2) = 2C = 1$
:::

:::step{why="The free part (A + Bn) · 2ⁿ must be 0 at n = 0 and at n = 1."}
A = B = 0
:::

:::answer
$a_n = n^2 \cdot 2^{n-1}$, so $a_4 =$ **128**.
:::
::::

:::practice{id="nx-dm-10-02-q07" view="row" title="Which guess is right?" depth="quick"}
:::
:::practice{id="nx-dm-10-02-q08" view="row" title="Solve it" depth="quick"}
:::

:::proof{#proof-double-root of="why n · rⁿ solves a rule with a double root" depth="deep"}
Let r be a double root of $x^2 = px + q$. Then $x^2 - px - q = (x - r)^2$, so p = 2r and q = −r². Put $n r^n$ into the right side:
$p(n-1)r^{n-1} + q(n-2)r^{n-2} = 2(n-1)r^n - (n-2)r^n = n r^n$. So it obeys the rule. Every solution is fixed by its first two
values. For r ≠ 0, $(A + Bn)r^n$ can take any two: A = a₀ and B = a₁/r − a₀. So there are no other solutions.
:::

:::summary{#summary title="On one screen" depth="quick"}
- One earlier term: unroll, and add the sum to the first value.
- aₙ = c·aₙ₋₁ + d: subtract p with p = cp + d.
- Two earlier terms: r² = pr + q. Two roots: Arⁿ + Bsⁿ. A double root: (A + Bn)rⁿ.
- The largest root gives the growth only if its weight is not 0.
- f(2n) and f(2n + 1): read n in binary, one rule for each digit.
- An extra term: guess its shape, times n if it is a root. Fit the first values last.
- Always check one value that you did not use.
:::

Next: [generating functions](lesson:generating-functions).
