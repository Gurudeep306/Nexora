---
id: functions
subject: dm
chapter: functions
title: One-one, onto and inverse functions
order: 1
prerequisites: [sets]
pyq_topics: [dm/sets]
est_minutes: 45
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every function is listed and tested in _checks/dm/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json (dm/sets); every key derived again in _checks/dm/ch05_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 2."
updated: "2026-12-23"
---

A function sends one arrow out of every input. Everything GATE asks about functions is a question
about where these arrows **land**: is a target hit twice, is one missed, can the arrows be turned
round? After this lesson you answer each of them by looking at the targets.

## One-one, onto, both?

**Spot it:** “injective”, “surjective”, “bijective”, or “prove that f is one-one”.

Every input has exactly one arrow. Now look at the targets, not at the inputs.

:::machine{#fig-land spec="dm-05-land" depth="quick"}
:::

**One-one** (injective): no target is hit twice. **Onto** (surjective): no target is missed.
**Bijection**: both, so every target is hit exactly once.

:::trap{#trap-target title="The target set is part of the function" depth="quick"}
$x \to x^2$ is onto the squares but not onto $\mathbb N$. Never say “onto” before you have read the set
after the arrow.
:::

:::trick{#trick-try title="Try 0, 1 and −1 first" depth="quick"}
Look for two inputs with one value: put in 0, 1, −1, then two neighbours. For onto, ask for the smallest target that looks hard to reach.

- **Works when:** you want to refute one-one or onto.
- **Fails when:** the meeting inputs lie elsewhere. $x^3 - 4x$ gives 0, −3, 3 at 0, 1, −1, and yet $f(2) = f(0)$. Passing a test is no proof.
- **Example:** $x^2$ on $\mathbb Z$: $f(1) = f(-1)$, and −1 is never reached.
:::

::::example{#ex-square level="easy" title="One formula, two answers" depth="quick"}
Is $f(x) = x^2$ one-one and onto, first as $\mathbb Z \to \mathbb Z$, then as $\mathbb N \to \mathbb N$?

:::step{why="Look for two inputs with the same square, then for a number that is no square."}
On $\mathbb Z$: $(-1)^2 = 1^2$. On $\mathbb N$ there is no such pair. In both cases 3 is never hit.
:::

:::answer
$\mathbb Z$: **neither**. $\mathbb N$: **one-one**, not onto.
:::
::::

::::example{#ex-double view="row" level="easy" title="Double every number" adds="an infinite set can go one-one into a part of itself" depth="quick"}
Is $f(n) = 2n$ on $\mathbb N$ one-one? Onto?

:::machine{#fig-double spec="dm-05-ex-double" depth="quick"}
:::

:::step{why="2m = 2n gives m = n. And 2n is always even."}
No target twice, but the odd numbers stay empty.
:::

:::answer
**One-one, not onto.** On a finite set this could not happen.
:::
::::

::::example{#ex-floor view="row" level="medium" title="Halve and round" adds="onto without one-one, on an infinite set" depth="quick"}
Is $f(n) = \lfloor n/2 \rfloor$ on $\mathbb N$ one-one? Onto?

:::step{why="Write down the first values and see what repeats."}
0, 0, 1, 1, 2, 2, … Each value comes twice, and every number comes.
:::

:::answer
**Onto, not one-one**: $f(0) = f(1)$, and k is reached from 2k.
:::
::::

::::example{#ex-mod view="row" level="medium" title="A step round the clock" adds="on remainders, gcd(a, n) = 1 decides" depth="quick"}
For which $a$ is $x \to ax + b$ a bijection on the remainders $0, \dots, 5$ mod 6?

:::machine{#fig-mod spec="dm-05-ex-mod" depth="quick"}
:::

:::step{why="Two inputs meet when a times their difference is a multiple of 6."}
If a and 6 share a factor $d > 1$, inputs that are $6/d$ apart meet. Otherwise none do.
:::

:::answer
Exactly for $\gcd(a, 6) = 1$: $a = 1$ and $a = 5$. The number b only shifts the arrows.
:::
::::

::::example{#ex-switch view="row" level="gate" title="Even numbers up, odd numbers down" adds="a rule in two cases needs a check across the cases" depth="quick"}
On $\mathbb N$ let $f(n) = n + 1$ for even n and $f(n) = n - 1$ for odd n. Is f a bijection?

:::machine{#fig-switch spec="dm-05-ex-switch" depth="quick"}
:::

:::step{why="Inside one case nothing can meet. So compare the two cases."}
Even inputs have odd values, odd inputs have even values. So they never meet.
:::

:::step{why="Apply f twice."}
$f(f(n)) = n$. So n is the image of $f(n)$, and every target is reached.
:::

:::answer
**Yes**, and f is its own inverse.
:::
::::

Build one yourself.

:::machine{#fig-build spec="dm-05-try-build" depth="quick"}
:::

The next two questions number all pairs. The figure runs the numbering backwards.

:::machine{#fig-split spec="dm-05-split" depth="quick"}
:::

:::pyq{id="cse-2001-b-52-a" view="row" title="Numbering pairs: one-one" tests="fig-split" depth="quick"}
:::
:::pyq{id="cse-2001-b-52-b" view="row" title="Numbering pairs: onto" tests="fig-split" depth="quick"}
:::
:::practice{id="nx-dm-05-01-q01" view="row" title="Four formulas on the integers" depth="quick"}
:::

## Find the inverse

**Spot it:** “the inverse of f is…”, often for pairs $(x, y)$.

Turn every arrow round. That gives a function only if each target has exactly one arrow, so only a
**bijection** has an inverse.

:::machine{#fig-solve spec="dm-05-solve" depth="quick"}
:::

For a formula: give the output a name, solve for the old input, and rename at the end.

:::trick{#trick-pair title="Check with (3, 1)" depth="quick"}
Send one input through f, then put the result into each option. Only an option that brings back your input can be right.

- **Works when:** the options are formulas and the numbers you choose are different, and not 0.
- **Fails when:** you try $(0, 0)$. Options such as $(x - y, x + y)$ send it back to $(0, 0)$ too, and nothing is decided.
- **Example:** $f(x, y) = (x + y, x - y)$ sends $(3, 1)$ to $(4, 2)$. The right option must turn $(4, 2)$ into $(3, 1)$.
:::

::::example{#ex-inverse level="medium" title="Solve for x" depth="quick"}
Find the inverse of $f(x) = \frac{2x + 3}{x - 1}$, for real $x \ne 1$.

:::step{why="Name the output y and collect everything with x on one side."}
$y(x - 1) = 2x + 3$, so $x(y - 2) = y + 3$.
:::

:::answer
$f^{-1}(y) = \frac{y + 3}{y - 2}$ for $y \ne 2$. Check: $f(2) = 7$ and $f^{-1}(7) = \frac{10}{5} = 2$.
:::
::::

::::example{#ex-turn view="row" level="easy" title="Turn the arrows of a table" adds="which of the two conditions fails when turning goes wrong" depth="quick"}
$f(a) = 2$, $f(b) = 3$, $f(c) = 1$. Write $f^{-1}$. When does turning fail?

:::machine{#fig-turn spec="dm-05-ex-turn" depth="quick"}
:::

:::step{why="Read each arrow from the target back to the input."}
$f^{-1}(1) = c$, $f^{-1}(2) = a$, $f^{-1}(3) = b$.
:::

:::answer
It fails if a target has two arrows (two answers) or none (no answer).
:::
::::

::::example{#ex-clock view="row" level="medium" title="Undo a step round the clock" adds="dividing mod n means multiplying by the partner of a" depth="quick"}
Find the inverse of $f(x) = 3x + 5$ on the remainders mod 7.

:::machine{#fig-clock spec="dm-05-ex-clock" depth="quick"}
:::

:::step{why="Undo the steps in the opposite order: first −5, then “divided by 3”."}
$3 \cdot 5 = 15$ leaves remainder 1. So dividing by 3 is multiplying by 5: $5(y - 5) = 5y - 25$.
:::

:::answer
$f^{-1}(y) = 5y + 3 \bmod 7$, because −25 and 3 have the same remainder.
:::
::::

::::example{#ex-back view="row" level="gate" title="Who was sent to (8, 3)?" adds="a preimage needs no formula, only two equations" depth="quick"}
$f(x, y) = (3x + 2y,\ x + y)$ on pairs of integers. Which pair goes to $(8, 3)$? Is f a bijection on $\mathbb Z \times \mathbb Z$?

:::step{why="Take the second equation twice away from the first, and y disappears."}
$x = 8 - 2 \cdot 3 = 2$ and $y = 3 - 2 = 1$.
:::

:::answer
$(2, 1)$. In general $(u, v)$ comes from $(u - 2v,\ 3v - u)$, always integers. So **yes**.
:::

:::machine{#fig-back spec="dm-05-ex-back" depth="quick"}
:::
::::

:::pyq{id="cse-1996-a-26" view="row" title="Sum and difference" tests="fig-solve,trick-pair" depth="quick"}
:::
:::practice{id="nx-dm-05-01-q02" view="row" title="Two equations, one pair" depth="quick"}
:::

## What sizes allow a bijection?

**Spot it:** “there exists a bijection from … to …”, or “does not exist”, and no formula at all.

No function has to be found. Pair the two sets off, one with one, and look at who is left.

:::machine{#fig-pair-off spec="dm-05-pair-off" depth="quick"}
:::

**Rule**, for finite sets and nonempty B: one-one exists when $|A| \le |B|$, onto when $|A| \ge |B|$, a
bijection when the sizes are equal. With equal sizes, one-one and onto are the **same** property.

:::trick{#trick-sizes title="Write both sizes, then compare" depth="quick"}
Replace each set by its size: $|A \times B| = |A||B|$, $|P(A)| = 2^{|A|}$, functions $|B|^{|A|}$. Then “there is a bijection” is an equation.

- **Works when:** the sets are finite.
- **Fails when:** they are infinite. $\mathbb N$ and the even numbers look different in size, but $n \to 2n$ is a bijection between them.
- **Example:** rows of 5 bits against subsets of a 5-element set: 32 and 32, so there is one.
:::

::::example{#ex-between level="medium" title="Between two sizes" depth="quick"}
A has 3 elements. There is a one-one function $A \to B$ and an onto function $P(A) \to B$. How many values can $|B|$ have?

:::step{why="Each condition is an inequality between sizes."}
$3 \le |B|$ and $|B| \le 2^3 = 8$.
:::

:::answer
3, 4, 5, 6, 7, 8: **6** values.
:::
::::

::::example{#ex-left view="row" level="easy" title="Five to three" adds="each direction allows exactly one of the two properties" depth="quick"}
$|A| = 5$ and $|B| = 3$. Which exist: one-one or onto, from A to B? And from B to A?

:::machine{#fig-left spec="dm-05-ex-left" depth="quick"}
:::

:::step{why="Five arrows on three targets: two must meet. Three arrows cannot hit five targets."}
A to B: onto only. B to A: one-one only.
:::

:::answer
Whenever an onto function goes one way between nonempty sets, a one-one function goes the other way.
:::
::::

::::example{#ex-sizes view="row" level="medium" title="Pairs against subsets" adds="an equation between sizes can have several solutions" depth="quick"}
For which $n = |A|$ is there a bijection from $A \times A$ to $P(A)$?

:::machine{#fig-sizes spec="dm-05-ex-sizes" depth="quick"}
:::

:::step{why="Compare n² with 2ⁿ for small n, then see who grows faster."}
Equal at 2 (4 and 4) and at 4 (16 and 16). From 5 on, $2^n$ is larger.
:::

:::answer
Exactly for $n = 2$ and $n = 4$.
:::
::::

::::example{#ex-evens view="row" level="gate" title="A part as large as the whole" adds="for infinite sets a one-one function that misses targets proves nothing" depth="quick"}
$f(n) = 4n$ is a one-one function from $\mathbb N$ to the even numbers E, and it is not onto. Is there a bijection from $\mathbb N$ to E?

:::machine{#fig-evens spec="dm-05-ex-evens" depth="quick"}
:::

:::step{why="One bad function says nothing about all others. Try n → 2n."}
It hits every even number exactly once.
:::

:::answer
**Yes.** For infinite sets you need a real pairing; “something is left over” is not an argument.
:::
::::

:::pyq{id="cse-2024-1-cs-22" view="row" title="From A × A to A ∪ B" tests="trick-sizes,ex-sizes" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-11" view="row" title="Matrices against functions" tests="trick-sizes" depth="quick"}
:::
:::practice{id="nx-dm-05-01-q03" view="row" title="Which function can exist?" depth="quick"}
:::
:::practice{id="nx-dm-05-01-q04" view="row" title="How large can B be?" depth="quick"}
:::

## A function defined by its own values

**Spot it:** $f(n) = f(n/2)$, $f(n) = f(n + 5)$, $f(f(x)) = x$, and “how many different values?”

An equation such as $f(8) = f(4)$ ties two numbers together. Tie everything the rules allow, then
count the **groups**. Each group has one value, and different groups are free.

:::machine{#fig-tied spec="dm-05-tied" depth="quick"}
:::

With $f(f(x)) = x$ the picture is even simpler: x is swapped with a partner, or it stays.

:::machine{#fig-swaps spec="dm-05-swaps" depth="quick"}
:::

:::trick{#trick-follow title="Follow the small numbers" depth="quick"}
Start at 1 and follow the rule until a number repeats. That is one group. Take the smallest number not yet seen and do it again.

- **Works when:** the rule always brings large numbers down to a small range.
- **Fails when:** it does not. With only $f(n) = f(2n)$, every odd number starts a group of its own, and there are endlessly many.
- **Example:** $+5$ and halving: 1, 6, 3, 8, 4, 2, 1. Then 5, 10, 5. Two groups.
:::

::::example{#ex-tied level="medium" title="Two rules at once" depth="quick"}
On the positive integers $f(n) = f(n + 2)$ and $f(n) = f(n + 3)$. How many values can f take?

:::step{why="Both rules start from the same n, so n + 2 and n + 3 are tied."}
Neighbours are tied from 3 on. And 1 is tied to 3, 2 to 4.
:::

:::answer
One group, so only **1** value: f is constant.
:::
::::

::::example{#ex-period view="row" level="easy" title="Every fourth number" adds="a single shift by k leaves k groups" depth="quick"}
$f(x + 4) = f(x)$ for all integers x. How many different values are possible?

:::step{why="Numbers with the same remainder mod 4 are tied, and no others."}
Groups: remainders 0, 1, 2, 3.
:::

:::answer
At most **4**.
:::
::::

::::example{#ex-three view="row" level="medium" title="The exam rule with 3" adds="changing the added number changes the number of groups" depth="quick"}
$f(n) = f(n/2)$ for even n and $f(n) = f(n + 3)$ for odd n, on the positive integers. How many values at most?

:::machine{#fig-three spec="dm-05-ex-three" depth="quick"}
:::

:::step{why="Above 3 the rules make numbers smaller. So only 1, 2, 3 can start a group."}
$1 \to 4 \to 2 \to 1$, and $3 \to 6 \to 3$.
:::

:::answer
At most **2**.
:::
::::

::::example{#ex-fifteen view="row" level="gate" title="Count the functions with f(f(x)) = x" adds="count swaps by choosing who stays, then pairing the rest" depth="quick"}
On 5 elements, how many functions have $f(f(x)) = x$ and exactly one x with $f(x) = x$?

:::machine{#fig-fifteen spec="dm-05-ex-fifteen" depth="quick"}
:::

:::step{why="Choose who stays. The first of the other four chooses a partner, and the last two are left for each other."}
$5 \cdot 3 \cdot 1$
:::

:::answer
**15**.
:::
::::

:::pyq{id="cse-2016-1-cs-28" view="row" title="Halve, or add 5" tests="fig-tied,trick-follow" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-49" view="row" title="Apply f twice" tests="fig-swaps" depth="quick"}
:::
:::practice{id="nx-dm-05-01-q05" view="row" title="Halve, or add 7" depth="quick"}
:::
:::practice{id="nx-dm-05-01-q06" view="row" title="All swaps of four elements" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One-one: no target hit twice. Onto: no target missed. Read the target set first.
- One counterexample refutes; no number of good cases proves.
- Only a bijection has an inverse. Name the output, solve, rename, and check with one pair.
- Finite sets: compare **sizes**. $\le$ one-one, $\ge$ onto, $=$ bijection.
- Equal finite sizes: one-one and onto are the same. For infinite sets they are not.
- Rules such as $f(n) = f(n/2)$: count the groups of tied numbers.
- $f(f(x)) = x$: swaps and fixed elements, always a bijection. An odd number of elements leaves one fixed.
:::

Next: [Composition, images and preimages](lesson:composition).
