---
id: proofs
subject: dm
chapter: sets-and-proofs
title: Proofs and induction
order: 3
prerequisites: []
pyq_topics: [dm/sets, dm/combinatorics, dm/recurrences]
est_minutes: 40
difficulty: medium
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every claim and count is tried on many numbers in _checks/dm/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (dm/sets, dm/combinatorics, dm/recurrences); every key derived again in _checks/dm/ch03_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapters 1, 4 and 5, and Lehman, Leighton and Meyer, Mathematics for Computer Science."
updated: "2026-12-23"
---

GATE does not ask you to write long proofs any more. It asks whether a statement is true, and which
step of an argument is broken. For both you need the same few tools: a base and a step, three
routes from “given” to “wanted”, and the prime factors of a number.

## Write an induction proof

**Spot it:** “for all $n \ge \dots$”, a formula with n, or “prove by induction”.

Every number has its own case. You check the **first** case by hand. Then you show one step: from
case n to case n + 1. The rest runs by itself.

:::machine{#fig-dominoes spec="dm-03-dominoes" depth="quick"}
:::

Take away the base, or break one step, and see where the run stops.

:::trap{#trap-assume title="What the step may use" depth="quick"}
Assume the claim for **n** and prove it for n + 1. Whoever starts from the claim for n + 1 has
assumed what was to be shown.
:::

:::trick{#trick-small title="Test a formula at n = 1, 2, 3" depth="quick"}
Among given formulas, put in the smallest cases and strike out every one that misses. Three cases usually leave one option.

- **Works when:** one option is known to be right.
- **Fails when:** you stop too early: $n$ and $2^{n-1}$ agree at 1 and at 2 and part only at 3. And small cases never **prove** a formula.
- **Example:** $1 + 3 + 5 + \dots$, n terms: 1, 4, 9. So $n^2$, not $2n - 1$.
:::

::::example{#ex-induct level="medium" title="An inequality" depth="quick"}
Prove $2^n \ge n + 1$ for every $n \ge 0$.

:::step{why="The base: put in the first number."}
$n = 0$: $1 \ge 1$. True.
:::

:::step{why="The step: write case n + 1 so that case n appears inside it."}
$2^{n+1} = 2 \cdot 2^n \ge 2(n + 1) = 2n + 2 \ge n + 2$.
:::

:::answer
Base and step hold, so the claim holds for every $n \ge 0$. The assumption was used at the first $\ge$.
:::
::::

::::example{#ex-odd view="row" level="easy" title="Add up the odd numbers" adds="the step adds exactly one new term" depth="quick"}
Prove $1 + 3 + \dots + (2n - 1) = n^2$ for $n \ge 1$.

:::machine{#fig-odd spec="dm-03-ex-odd" depth="quick"}
:::

:::step{why="Case n + 1 has one more term: the next odd number, 2n + 1."}
$n^2 + (2n + 1) = (n + 1)^2$
:::

:::answer
With the base $1 = 1^2$ the proof is complete.
:::
::::

::::example{#ex-stamps view="row" level="medium" title="A step of length 4" adds="a longer step needs as many base cases as it is long" depth="quick"}
Which amounts from 12 on can be paid with coins of 4 and 5? How many base cases does the proof need?

:::machine{#fig-stamps spec="dm-03-ex-stamps" depth="quick"}
:::

:::step{why="One more coin of 4 leads from n to n + 4. So 12 says nothing about 13."}
Check four cases in a row: $12 = 4+4+4$, $13 = 4+4+5$, $14 = 4+5+5$, $15 = 5+5+5$.
:::

:::answer
**All** of them, with **4** base cases. The amount 11 is not possible.
:::
::::

::::example{#ex-polygon view="row" level="medium" title="A new corner on a polygon" adds="count what is new, instead of counting all again" depth="quick"}
A convex polygon with 9 corners has 27 diagonals. How many has one with 10 corners?

:::machine{#fig-polygon spec="dm-03-polygon" depth="quick"}
:::

:::step{why="The new corner reaches every old corner except its two neighbours. And one old side becomes a diagonal."}
New: $(9 - 2) + 1 = 8$.
:::

:::answer
$27 + 8 = 35$, and $\frac{10 \cdot 7}{2} = 35$ agrees.
:::
::::

::::example{#ex-horses view="row" level="gate" title="Find the broken step" adds="a step can fail for one single n and still ruin the proof" depth="quick"}
“Any n horses have one colour. Base: one horse. Step: leave out the first of $n + 1$ horses, then the last. Both groups have one colour and they overlap, so all are equal.” Where is the mistake?

:::step{why="The word “overlap” needs a horse that is in both groups. Test the smallest step."}
With $n + 1 = 2$ horses the groups have one horse each and share **nobody**.
:::

:::answer
In the step from **1 to 2**. Every later step is correct, but nothing ever reaches it.
:::

:::machine{#fig-horses spec="dm-03-ex-horses" depth="quick"}
:::
::::

Complete one yourself.

:::machine{#fig-try spec="dm-03-try-proof" depth="quick"}
:::

:::pyq{id="cse-2001-b-51-b" view="row" title="The sum up to m + n" tests="ex-odd" depth="quick"}
:::

:::machine{#fig-triangle spec="dm-03-triangle" depth="quick"}
:::

:::pyq{id="cse-1998-b-62-a" view="row" title="Diagonals of a polygon" tests="ex-polygon" depth="quick"}
:::
:::pyq{id="cse-1995-b-71" view="row" title="A power against a square" tests="ex-induct" depth="quick"}
:::
:::practice{id="nx-dm-03-03-q01" view="row" title="How many base cases?" depth="quick"}
:::
:::practice{id="nx-dm-03-03-q02" view="row" title="Only a step, no base" depth="quick"}
:::

## Direct, contrapositive, contradiction

**Spot it:** “which statements are true?”, “there exist”, “for every”, or an if-then claim about numbers.

There are three routes from “given” to “wanted”. Choose a claim, then see which route is blocked.

:::machine{#fig-routes spec="dm-03-routes" depth="quick"}
:::

**Direct**: start from the given side. **Contrapositive**: start from “not wanted” and reach “not
given”. **Contradiction**: assume “given and not wanted” together, and wait for a clash.

:::trick{#trick-one title="One example, or one counterexample" depth="quick"}
“There exists” is proved by **one** example. “For every” is refuted by **one** counterexample. So for each statement, first ask which of the two you are looking for.

- **Works when:** you have read the quantifier.
- **Fails when:** you use it the other way round. $n^2 - n + 11$ is prime for $n = 1$ to 10, and still not for every n.
- **Example:** “some irrational x, y have a rational sum”: $\sqrt 2$ and $-\sqrt 2$. True.
:::

:::trick{#trick-turn title="Start from the end that gives an equation" depth="quick"}
If the given side says “not…”, “at least one” or hides the variable in $n^2$, turn the claim round and start from the opposite of what is wanted.

- **Works when:** that opposite is something to calculate with, such as $n = 2k + 1$.
- **Fails when:** you swap without “not”. From “n even gives $n^2$ even” you do not get the converse for free.
- **Example:** “if $3n + 2$ is odd, n is odd”: start from $n = 2k$.
:::

::::example{#ex-clash level="medium" title="A proof by contradiction" depth="quick"}
Show that $\log_2 5$ is irrational.

:::step{why="“Irrational” means “not a fraction”. So assume it is one, and there is an equation to work with."}
Suppose $\log_2 5 = \frac pq$ with positive integers p and q. Then $2^p = 5^q$.
:::

:::answer
The left side is even and the right side is odd. No number is both, so $\log_2 5$ is **irrational**.
:::
::::

::::example{#ex-hunt view="row" level="easy" title="Prime for every n?" adds="look for a counterexample where the formula factors" depth="quick"}
Is $n^2 - n + 11$ prime for every positive integer n?

:::machine{#fig-hunt spec="dm-03-ex-hunt" depth="quick"}
:::

:::step{why="Choose n so that every term has a common factor."}
$n = 11$: $11^2 - 11 + 11 = 11^2$.
:::

:::answer
**No.** It works ten times and fails at 11.
:::
::::

::::example{#ex-irrational view="row" level="medium" title="Rational plus irrational" adds="which sums of irrational numbers can be rational" depth="quick"}
x is irrational and r is rational. Can $x + r$ be rational? Can the sum of two irrational numbers be rational?

:::machine{#fig-irrational spec="dm-03-ex-irrational" depth="quick"}
:::

:::step{why="Turn it round: if x + r and r are fractions, so is their difference x."}
So $x + r$ is always irrational. But $\sqrt 2 + (1 - \sqrt 2) = 1$.
:::

:::answer
First **no**, second **yes**.
:::
::::

::::example{#ex-long view="row" level="gate" title="Forty good cases, and a good reason" adds="when no counterexample comes, look for a reason that covers every n" depth="quick"}
Which is true for every $n \ge 0$: “$n^2 + n + 41$ is prime” or “6 divides $n(n+1)(n+2)$”?

:::step{why="Put n = 40 into the first: 40² + 40 + 41 = 40 · 41 + 41."}
$= 41 \cdot 41$. Not a prime, although n = 0 to 39 all work.
:::

:::step{why="Three numbers in a row always contain a multiple of 3 and an even number."}
So the product is divisible by 2 and by 3, and therefore by 6.
:::

:::answer
Only the **second**.
:::

:::machine{#fig-long spec="dm-03-ex-long" depth="quick"}
:::
::::

::::example{#ex-iff view="row" level="gate" title="If and only if" adds="“if and only if” needs two proofs, one for each direction" depth="quick"}
For integers: is “$ab$ is even if and only if a is even and b is even” true?

:::step{why="Split it into two claims and test each."}
Both even gives an even product: true. Even product gives both even: $a = 2$, $b = 3$ breaks it.
:::

:::answer
**False.** With “a is even **or** b is even” both directions hold.
:::
::::

:::pyq{id="cse-2001-a-27" view="row" title="Two claims that begin with “there exist”" tests="trick-one,ex-irrational" depth="quick"}
:::
:::practice{id="nx-dm-03-03-q03" view="row" title="One example is enough" depth="quick"}
:::
:::practice{id="nx-dm-03-03-q04" view="row" title="The right first line" depth="quick"}
:::

## gcd, lcm and prime factors

**Spot it:** gcd, lcm, “divides”, or a product $a \cdot b$ with one of them unknown.

Write both numbers as rows of prime blocks. For each prime, the gcd takes the **shorter** row and
the lcm the **longer** one.

:::machine{#fig-towers spec="dm-03-towers" depth="quick"}
:::

**Rule:** $\gcd(a, b) \cdot \text{lcm}(a, b) = a \cdot b$. For each prime the shorter and the longer row
together are just the two rows.

:::trick{#trick-lcm title="Divide first, then multiply" depth="quick"}
$\text{lcm}(a, b) = \frac{a}{\gcd(a, b)} \cdot b$. The numbers stay small, and an unknown number falls out of the same line.

- **Works when:** there are exactly **two** positive integers.
- **Fails when:** there are three. For 2, 4, 8 the gcd is 2 and the lcm is 8, but $2 \cdot 4 \cdot 8 = 64$, not 16.
- **Example:** $\text{lcm}(20, 50) = \frac{20}{10} \cdot 50 = 100$.
:::

::::example{#ex-unknown level="medium" title="One number is missing" depth="quick"}
$a = 12$, $\gcd(a, b) = 6$ and $\text{lcm}(a, b) = 60$. Find b.

:::step{why="The product of gcd and lcm is the product of the two numbers."}
$b = \frac{6 \cdot 60}{12} = 30$
:::

:::answer
$b = 30$. Check: $12 = 2^2 \cdot 3$ and $30 = 2 \cdot 3 \cdot 5$ share $2 \cdot 3 = 6$.
:::
::::

::::example{#ex-coprime view="row" level="easy" title="Nothing in common" adds="with gcd 1 the lcm is the whole product" depth="quick"}
Two lights blink every 9 and every 10 seconds, starting together. When do they next blink together?

:::machine{#fig-coprime spec="dm-03-ex-coprime" depth="quick"}
:::

:::step{why="We need the smallest number that both 9 and 10 divide."}
They share no prime, so the lcm takes every block: $9 \cdot 10$.
:::

:::answer
After **90** seconds.
:::
::::

::::example{#ex-share view="row" level="medium" title="How many pairs fit?" adds="each prime decides on its own which number gets the longer row" depth="quick"}
How many ordered pairs $(a, b)$ have gcd 4 and lcm 24?

:::machine{#fig-share spec="dm-03-ex-share" depth="quick"}
:::

:::step{why="4 = 2² and 24 = 2³ · 3. For each prime one number takes the shorter row, the other the longer."}
Two choices for the prime 2 and two for the prime 3.
:::

:::answer
$2 \cdot 2 = 4$: (4, 24), (24, 4), (8, 12), (12, 8).
:::
::::

::::example{#ex-twos view="row" level="gate" title="Zeros at the end of a product" adds="count one prime in a factorial by halving again and again" depth="quick"}
What is the highest power of 2 that divides $10!$? And how many zeros end $10!$?

:::step{why="Every 2nd number brings a 2, every 4th one more, every 8th one more."}
$5 + 2 + 1 = 8$. For the prime 5: only 5 and 10, so 2.
:::

:::answer
$2^8 = 256$. A zero needs a 2 and a 5, so there are **2** zeros: $10! = 3628800$.
:::
::::

:::pyq{id="cse-1991-b-15-a" view="row" title="The product of gcd and lcm" tests="fig-towers" depth="quick"}
:::
:::practice{id="nx-dm-03-03-q05" view="row" title="Find the second number" depth="quick"}
:::

:::proof{#proof-sqrt title="Why √2 is not a fraction" depth="deep"}
Suppose $\sqrt 2 = \frac pq$ with the fraction cancelled as far as possible. Then $p^2 = 2q^2$ is even,
so p is even: $p = 2k$. Now $4k^2 = 2q^2$, so $q^2 = 2k^2$ is even, and q is even too. Then 2 could
still be cancelled. That is the clash.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Induction: a base checked by hand, and a step from n to n + 1 that uses the claim for n.
- A step of length $k$ needs $k$ base cases in a row.
- Test the step at the **smallest** n. That is where broken proofs break.
- “There exists”: one example. “For every”: one counterexample refutes it, no number of examples proves it.
- Contrapositive: start from “not wanted”. Contradiction: assume “given and not wanted”.
- $\gcd \cdot \text{lcm} = a \cdot b$ for **two** numbers only.
:::

Next: [Countable and uncountable sets](lesson:countability).
