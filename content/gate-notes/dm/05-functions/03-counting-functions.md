---
id: counting-functions
subject: dm
chapter: functions
title: How many functions are there?
order: 3
prerequisites: [functions]
pyq_topics: [dm/sets, dm/combinatorics]
est_minutes: 40
difficulty: medium
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count is done twice, by listing all functions and by the formula, in _checks/dm/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json (dm/sets, dm/combinatorics); every key derived again in _checks/dm/ch05_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapters 2, 6 and 8."
updated: "2026-12-23"
---

A function is a row of choices, one for each input. So every count here is the same question, asked
again and again: how many choices does the next input have? Read the lesson with m inputs and n
targets in mind, and the formulas write themselves.

## All functions

**Spot it:** “the number of functions from A to B”, with no extra condition.

Let the inputs choose one after the other. Every input may take **any** target.

:::machine{#fig-tree spec="dm-05-tree" depth="quick"}
:::

**Rule:** $n^m$, with **targets at the bottom and inputs on top**. Each input gives one factor.

:::trap{#trap-mix title="Which number goes on top?" depth="quick"}
From 3 inputs to 2 targets there are $2^3 = 8$ functions, not $3^2 = 9$. GATE often calls the input set
Y or uses the letters the other way round.
:::

:::trick{#trick-one title="Try one single target" depth="quick"}
With one target there is exactly 1 function, whatever the inputs. Put 1 for the size of the target set and strike out every option that does not give 1.

- **Works when:** the options are $n^m$, $m^n$, $mn$, $m + n$ with $m \ge 2$.
- **Fails when:** two options are both powers of n: $n^m$ and $n^{2m}$ both give 1. Then try 2 targets and 1 input: there are 2.
- **Example:** m = 3, n = 1: $m^n = 3$ is out, $n^m = 1$ stays.
:::

::::example{#ex-count level="easy" title="Inputs, then targets" depth="quick"}
How many functions go from $\{1, 2, 3, 4\}$ to $\{a, b, c\}$?

:::step{why="Four inputs, so four factors. Each has three choices."}
$3 \cdot 3 \cdot 3 \cdot 3$
:::

:::answer
$3^4 = 81$. The other way round there are $4^3 = 64$.
:::
::::

::::example{#ex-bool view="row" level="easy" title="Boolean functions of two variables" adds="the inputs are the rows of the truth table" depth="quick"}
How many Boolean functions of 2 variables are there?

:::machine{#fig-bool spec="dm-05-ex-bool" depth="quick"}
:::

:::step{why="An input is a row of the truth table, and there are 2² rows."}
Each of the 4 rows gets 0 or 1.
:::

:::answer
$2^4 = 16$. For k variables: $2^{2^k}$.
:::
::::

::::example{#ex-uses view="row" level="medium" title="At least one input goes to 1" adds="“at least once” is all minus never" depth="quick"}
How many functions from a 3-element set to $\{1, 2, 3\}$ take the value 1 at least once?

:::machine{#fig-uses spec="dm-05-ex-uses" depth="quick"}
:::

:::step{why="Never taking the value 1 means that only two targets are left."}
All: $3^3 = 27$. Never 1: $2^3 = 8$.
:::

:::answer
$27 - 8 = 19$.
:::
::::

::::example{#ex-factor view="row" level="medium" title="Exactly 64 functions" adds="from the number of functions back to the sizes" depth="quick"}
There are exactly 64 functions from X to Y, and X is not empty. How many pairs $(|X|, |Y|)$ are possible?

:::step{why="Write 64 as a power in every way: the base is |Y|, the exponent |X|."}
$64^1$, $8^2$, $4^3$, $2^6$
:::

:::answer
**4** pairs: (1, 64), (2, 8), (3, 4), (6, 2).
:::
::::

::::example{#ex-partial view="row" level="gate" title="Some inputs may have no value" adds="“undefined” is one more target" depth="quick"}
A partial function may leave inputs without a value. How many partial functions go from an m-element set to an n-element set?

:::machine{#fig-partial spec="dm-05-ex-partial" depth="quick"}
:::

:::step{why="Each input has the n targets, or no value."}
$n + 1$ choices, m times.
:::

:::answer
$(n + 1)^m$. The empty one, with no value at all, is counted too.
:::
::::

:::pyq{id="cse-2002-b-51-b" view="row" title="From A to A" tests="fig-tree" depth="quick"}
:::
:::pyq{id="cse-2002-b-51-c" view="row" title="Relations or functions: which are more?" tests="ex-factor" depth="quick"}
:::
:::pyq{id="cse-1998-a-8" view="row" title="From m elements to n" tests="trick-one" depth="quick"}
:::
:::pyq{id="cse-1996-a-3" view="row" title="Exactly 97 functions" tests="ex-factor" depth="quick"}
:::
:::practice{id="nx-dm-05-03-q01" view="row" title="Two inputs with the same value" depth="quick"}
:::
:::practice{id="nx-dm-05-03-q02" view="row" title="Some value must be used" depth="quick"}
:::

## One-one and increasing functions

**Spot it:** “one-to-one”, “injection”, or $f(i) < f(j)$ whenever $i < j$.

For one-one, a used target is gone, so the choices shrink: $n, n - 1, n - 2, \dots$ Now put all
one-one functions with the **same values** into one column.

:::machine{#fig-fold spec="dm-05-fold" depth="quick"}
:::

**Rule:** one-one: $n(n-1)\cdots(n - m + 1) = \frac{n!}{(n - m)!}$. Increasing: $\binom nm$, because once the
values are chosen, their order is fixed.

:::trick{#trick-divide title="A fixed order divides by m!" depth="quick"}
If the condition fixes the order of all m values, divide the one-one count by $m!$. If it fixes the order of only two of them, divide by 2.

- **Works when:** the values are all different.
- **Fails when:** equal values are allowed: $f(1) \le f(2) \le \dots$ is not one-one. Then the count is $\binom{n + m - 1}{m}$.
- **Example:** 3 inputs, 5 targets: 60 one-one, $60 / 6 = 10$ increasing.
:::

::::example{#ex-injections level="medium" title="Three inputs, five targets" depth="quick"}
How many functions from $\{1, 2, 3\}$ to $\{1, \dots, 5\}$ are one-one? How many are increasing?

:::step{why="Each input finds one target fewer than the one before."}
$5 \cdot 4 \cdot 3 = 60$
:::

:::step{why="Three values can stand in 3! orders, and one of them rises."}
$60 / 6 = 10 = \binom 53$
:::

:::answer
**60** and **10**.
:::
::::

::::example{#ex-shrink-tree view="row" level="easy" title="Watch the choices shrink" adds="with more inputs than targets the count becomes 0" depth="quick"}
How many one-one functions go from 2 inputs to 4 targets? And from 5 inputs to 4 targets?

:::machine{#fig-shrink-tree spec="dm-05-ex-shrink-tree" depth="quick"}
:::

:::step{why="Go on with the shrinking factors until the inputs are used up."}
$4 \cdot 3 = 12$, and $4 \cdot 3 \cdot 2 \cdot 1 \cdot 0 = 0$.
:::

:::answer
**12** and **0**.
:::
::::

::::example{#ex-must-hit view="row" level="medium" title="One target must be used" adds="first decide who hits the special target" depth="quick"}
How many one-one functions from 3 inputs to 5 targets hit the target 1?

:::step{why="Exactly one input goes to 1. Choose it, then send the others to the 4 remaining targets."}
$3 \cdot (4 \cdot 3)$
:::

:::answer
**36**. Check: 60 in all, and $4 \cdot 3 \cdot 2 = 24$ avoid 1.
:::
::::

::::example{#ex-level view="row" level="medium" title="Never falling" adds="equal neighbours allowed: choose values with repetition" depth="quick"}
How many functions from $\{1, 2\}$ to $\{1, 2, 3\}$ have $f(1) \le f(2)$?

:::machine{#fig-level spec="dm-05-ex-level" depth="quick"}
:::

:::step{why="Choose 2 values from 3, and the same value may be chosen twice. Their order is then fixed."}
$\binom{3 + 2 - 1}{2} = \binom 42$
:::

:::answer
**6**: 3 with $<$ and 3 with $=$.
:::
::::

::::example{#ex-half view="row" level="gate" title="Only two values are ordered" adds="a condition on two inputs halves the count" depth="quick"}
How many one-one functions from $\{1, 2, 3\}$ to $\{1, \dots, 5\}$ have $f(1) < f(2)$?

:::step{why="Swap the values of 1 and 2: each function gets a partner on the other side."}
Exactly half of the 60.
:::

:::answer
**30**.
:::
::::

:::pyq{id="cse-1997-b-57-a" view="row" title="Count the one-to-one functions" tests="ex-injections" depth="quick"}
:::
:::pyq{id="cse-1997-b-57-b" view="row" title="Some input goes to 1" tests="ex-must-hit" depth="quick"}
:::
:::pyq{id="cse-1997-b-57-c" view="row" title="The values must rise" tests="fig-fold,trick-divide" depth="quick"}
:::
:::pyq{id="cse-1993-ii-a-8-6" view="row" title="Which symbol counts injections?" tests="ex-injections" depth="quick"}
:::
:::practice{id="nx-dm-05-03-q03" view="row" title="Rising passwords" depth="quick"}
:::
:::practice{id="nx-dm-05-03-q04" view="row" title="Two ordered, two free" depth="quick"}
:::

## Onto a small set

**Spot it:** “onto”, “surjective”, “every task gets at least one worker”.

Count all functions and take away those that **miss** a target. Two targets are quick: only the two
constant functions miss one.

:::machine{#fig-onto spec="dm-05-onto" depth="quick"}
:::

**Rule:** onto 2 targets: $2^m - 2$. Onto 3 targets: $3^m - 3 \cdot 2^m + 3$. For n targets go on with
alternating signs: $n^m - \binom n1 (n-1)^m + \binom n2 (n-2)^m - \dots$

:::trick{#trick-constants title="Minus two" depth="quick"}
Onto a 2-element set: all functions minus the two constant ones.

- **Works when:** there are exactly 2 targets and at least 1 input.
- **Fails when:** there are 3 targets. $3^m - 3$ removes only the constants; functions that use exactly two targets also miss one.
- **Example:** 6 inputs: $64 - 2 = 62$.
:::

:::trick{#trick-one-more title="One input more than targets" depth="quick"}
With $n + 1$ inputs and n targets, exactly two inputs share. Choose them, glue them together, then place the n pieces: $\binom{n+1}{2} \cdot n!$

- **Works when:** there is exactly **one** input too many.
- **Fails when:** there are two too many: then either three share a target, or two pairs do. The sum with signs covers both.
- **Example:** 4 to 3: $6 \cdot 6 = 36$.
:::

::::example{#ex-onto-two level="easy" title="Onto two targets" depth="quick"}
How many functions from a 5-element set are onto $\{0, 1\}$?

:::step{why="A function that is not onto misses 0 or misses 1. So it is constant."}
All: $2^5 = 32$. Constant: 2.
:::

:::answer
$32 - 2 = 30$.
:::
::::

::::example{#ex-perm view="row" level="easy" title="Three onto three" adds="with equal sizes, onto and one-one count the same functions" depth="quick"}
How many functions from a 3-element set to a 3-element set are onto?

:::machine{#fig-perm spec="dm-05-ex-perm" depth="quick"}
:::

:::step{why="Three arrows must hit three targets, so none can be hit twice."}
Onto means one-one here: $3 \cdot 2 \cdot 1$.
:::

:::answer
$3! = 6$.
:::
::::

::::example{#ex-miss view="row" level="medium" title="Four onto three" adds="functions that miss two targets were removed twice" depth="quick"}
How many functions from 4 inputs are onto 3 targets?

:::machine{#fig-miss spec="dm-05-ex-miss" depth="quick"}
:::

:::step{why="Take away those that miss a given target. The constant functions miss two, so give them back once."}
$3^4 - 3 \cdot 2^4 + 3 \cdot 1^4 = 81 - 48 + 3$
:::

:::answer
**36**.
:::
::::

::::example{#ex-jobs view="row" level="gate" title="Five jobs, four machines" adds="the same count hides in a story about work" depth="quick"}
In how many ways can 5 different jobs be given to 4 different machines, so that no machine is idle?

:::machine{#fig-jobs spec="dm-05-ex-jobs" depth="quick"}
:::

:::step{why="Each job goes to one machine: jobs are inputs. “Not idle” means onto."}
One input more than targets: $\binom 52 \cdot 4! = 10 \cdot 24$.
:::

:::answer
**240**, and the figure gets the same with alternating signs.
:::
::::

:::pyq{id="cse-2012-cs-37" view="row" title="Onto a 2-element set" tests="fig-onto,trick-constants" depth="quick"}
:::
:::practice{id="nx-dm-05-03-q05" view="row" title="Five prizes, three winners" depth="quick"}
:::

## Functions of functions

**Spot it:** the input set or the target set is itself a set of functions or subsets, or $\log_2$
appears twice.

Work from the **innermost** set outwards. Write down one size, then use it as a plain number.

:::machine{#fig-inside spec="dm-05-inside" depth="quick"}
:::

**Rule:** $|P(X)| = 2^{|X|}$ and $|X \to Y| = |Y|^{|X|}$. The last arrow decides which size is the
exponent.

:::trick{#trick-log title="Each log₂ removes one arrow into {0, 1}" depth="quick"}
If the target set has 2 elements, $\log_2$ of the number of functions **is** the size of the input set. So $\log_2 \log_2$ goes two levels inwards.

- **Works when:** the target has exactly 2 elements at each level you remove.
- **Fails when:** the target is larger. $\log_2 (4^k) = 2k$, not k.
- **Example:** functions from $P(A)$ to $\{0, 1\}$: $\log_2 N = |P(A)| = 2^{|A|}$, and $\log_2 \log_2 N = |A|$.
:::

::::example{#ex-choice level="medium" title="From subsets to elements" depth="quick"}
A has 3 elements. How many functions go from $P(A)$ to A?

:::step{why="First the size of the input set."}
$|P(A)| = 2^3 = 8$ inputs.
:::

:::step{why="Now it is an ordinary count: 8 inputs, 3 targets."}
$3^8$
:::

:::answer
$3^8 = 6561$.
:::
::::

::::example{#ex-subsets view="row" level="easy" title="Yes or no for every subset" adds="a function into {0, 1} is the same as a subset of the inputs" depth="quick"}
How many functions go from $P(\{1, 2, 3\})$ to $\{0, 1\}$? Which other set has that size?

:::machine{#fig-subsets spec="dm-05-ex-subsets" depth="quick"}
:::

:::step{why="8 inputs with two choices each."}
$2^8 = 256$. Choosing the inputs that get a 1 is choosing a subset of them.
:::

:::answer
**256**, the same as $P(P(\{1, 2, 3\}))$.
:::
::::

::::example{#ex-curry view="row" level="medium" title="A function whose values are functions" adds="two inputs one after the other are one input pair" depth="quick"}
$|A| = 3$, $|B| = 2$, $|C| = 2$. How many functions go from A to the set of all functions $B \to C$?

:::machine{#fig-curry spec="dm-05-ex-curry" depth="quick"}
:::

:::step{why="The target set has 2² = 4 members, and there are 3 inputs."}
$4^3 = 64$
:::

:::answer
**64**, exactly as many as functions from $A \times B$ to C: $2^{6}$. In general $(z^y)^x = z^{xy}$.
:::
::::

::::example{#ex-tower view="row" level="gate" title="Sets of relations" adds="three levels: pairs, relations, sets of relations" depth="quick"}
A has 2 elements. How many **sets of** binary relations on A are there?

:::machine{#fig-tower spec="dm-05-ex-tower" depth="quick"}
:::

:::step{why="Name the levels: pairs, then subsets of pairs, then subsets of those."}
$2 \cdot 2 = 4$ pairs, $2^4 = 16$ relations.
:::

:::answer
$2^{16} = 65536$. Choose $P(P(2 \times 2))$ in the figure.
:::
::::

Five counts in a row, for you.

:::machine{#fig-count spec="dm-05-try-count" depth="quick"}
:::

:::pyq{id="cse-2014-1-cs-50" view="row" title="Two logarithms" tests="trick-log" depth="quick"}
:::
:::pyq{id="cse-2006-cs-2" view="row" title="From Z to the subsets of X × Y" tests="fig-inside,ex-curry" depth="quick"}
:::
:::practice{id="nx-dm-05-03-q06" view="row" title="Two logarithms, another tower" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- m inputs, n targets. All functions: $n^m$. Partial functions: $(n + 1)^m$.
- One-one: $n(n-1)\cdots(n-m+1)$. It is 0 when $m > n$.
- Increasing: $\binom nm$. Never falling: $\binom{n+m-1}{m}$.
- Onto 2 targets: $2^m - 2$. Onto 3: $3^m - 3 \cdot 2^m + 3$.
- Onto with $m = n$: $n!$. With $m = n + 1$: $\binom{n+1}{2} \cdot n!$
- “At least once” = all − never.
- Nested sets: sizes from the inside out. $\log_2$ removes one arrow into a 2-element set.
:::

You have finished the chapter on functions. The mocks and past papers under GATE show it all mixed.
