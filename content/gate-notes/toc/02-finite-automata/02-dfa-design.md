---
id: dfa-design
subject: toc
chapter: finite-automata
title: "Design a minimal DFA: every category"
order: 2
prerequisites: [dfa]
pyq_topics: [toc/regular]
est_minutes: 75
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every state count is worked out from the words of the question by _checks/toc/ch02_lessons.py and ch02_practice.py."
  - "PYQs: src/gate/questions.json (toc/regular); every key derived again in _checks/toc/ch02_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 1; Hopcroft, Motwani and Ullman, chapters 2 and 4."
updated: "2026-12-22"
---

GATE keeps asking one question: *how many states does the smallest DFA have?* The language changes,
but there are only a few families. Recognise the family and the machine almost draws itself.

## One question designs every DFA

Ask: **what is the least I must remember about the string so far?** Each different answer is one state.

:::table{#families title="Which family is it?" depth="quick"}
| The question says | Remember | States |
|:--|:--|:--|
| starts with $w$ | how much of $w$ has matched | $\lvert w\rvert + 2$ |
| ends with $w$ | the longest end that starts $w$ | $\lvert w\rvert + 1$ |
| contains, or never contains, $w$ | the same, but the full match is final | $\lvert w\rvert + 1$ |
| the $k$-th symbol is … | the position, then what is left | $k + 2$ and more |
| length exactly $n$ / at least $n$ | the length | $n + 2$ / $n + 1$ |
| count divisible by $n$ | the remainder | $n$ |
| two symbols, mod $m$ and mod $n$ | both remainders | at most $m \cdot n$ |
| binary number divisible by $n$ | the remainder | at most $n$ |
| lengths made of blocks | the length, until it repeats | tail + loop |
:::

In every figure below, *Build it* gives the reason for each arrow, and you can change the pattern or
the number and watch a new machine being designed.

## Starts with a given string

**Spot it:** the string is fixed at the front: $w\Sigma^*$.

:::machine{#fig-starts spec="toc-02-starts-with" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 2$ states. A path, one accepting loop, one dead state.

::::example{#ex-starts level="easy" title="Does not start with ab" depth="quick"}
How many states for strings over $\{a, b\}$ that do **not** start with `ab`?

:::step{why="In a complete DFA, swapping accepting and other states gives exactly the opposite language."}
Build “starts with ab” (4 states) and swap. The dead state now accepts.
:::

:::answer
Still **4 states**.
:::
::::

:::practice{id="nx-toc-02-02-q01" view="row" title="Starts with 0110" depth="quick"}
:::

## Ends with a given string

**Spot it:** $\Sigma^* w$, or “the last two symbols are…”.

The machine cannot know which symbol is the last. So it must always be ready: keep the longest end
of the string that is also a start of $w$.

:::machine{#fig-ends spec="toc-02-ends-with" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 1$ states and **no dead state**. A bad start can always be repaired.

::::example{#ex-ends level="medium" title="Falling back from the full match" depth="quick"}
For strings that end with `0101`, where do the arrows out of state `0101` go?

:::step{why="Add the symbol, then look for the longest end that starts 0101."}
Read 0: `01010` ends in `010`. Go to state **010**, not to ε.
:::

:::step{why="Same test for the other symbol."}
Read 1: no end of `01011` starts `0101`. Go to **ε**.
:::

:::answer
On 0 to `010`, on 1 to ε. The machine has $4 + 1 = 5$ states.
:::
::::

:::trap{#trap-fallback title="Do not fall back to ε by habit" depth="quick"}
After a mismatch, part of what you read may still be useful. This single arrow is what separates the
right figure from the wrong ones in the options.
:::
:::pyq{id="cse-2021-1-cs-38" view="row" title="Pick the DFA for “ends with 011”" tests="ex-ends,trap-fallback" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-53" view="row" title="States for (0+1)*(10)" tests="fig-ends" depth="quick"}
:::
:::pyq{id="cse-1998-a-40" view="row" title="Last two symbols the same" tests="fig-ends" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q02" view="row" title="Ends with 0100" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q03" view="row" title="Where does the arrow fall back to?" depth="quick"}
:::

## The first and the last symbol together

**Spot it:** “starts and ends with the same symbol”, “starts with a and ends with b”.

The first symbol is needed at the very end, so it must never be forgotten. Split into one branch per
first symbol. Inside a branch, follow only the latest symbol.

:::machine{#fig-first-last spec="toc-02-first-last" depth="quick"}
:::

**Rule:** $1 + 2\lvert\Sigma\rvert$ states when every first symbol is allowed.

::::example{#ex-first-last level="medium" title="Only one first symbol allowed" depth="quick"}
Strings over $\{a, b\}$ that start with a and end with a.

:::step{why="A first b can never be repaired, so that whole branch becomes one dead state."}
States: start, “a…a”, “a…b”, dead.
:::

:::answer
**4 states**. The string `a` alone is accepted: its first symbol is also its last.
:::
::::

:::machine{#try-ab spec="toc-02-try-a-to-b" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q04" view="row" title="Same first and last, three letters" depth="quick"}
:::

## Contains a substring

**Spot it:** $\Sigma^* w \Sigma^*$, “has … as a substring”.

Use the same path as “ends with”, with one change: once $w$ is found, it stays found.

:::machine{#fig-contains spec="toc-02-contains" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 1$ states. The last state accepts and loops.

::::example{#ex-contains level="gate" title="01 at least twice" depth="quick"}
Strings over $\{0, 1\}$ in which `01` occurs at least twice.

:::step{why="Finding the first copy starts the search for the second, so the path simply continues."}
Remember: nothing, `0`, one copy, one copy and then a `0`, two copies.
:::

:::answer
**5 states**. The last one accepts and loops.
:::
::::

:::pyq{id="cse-2001-b-53-a" view="row" title="Draw it: contains baab" tests="fig-contains" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-18" view="row" title="The complement of “contains 0011”" tests="fig-contains,ex-starts" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q05" view="row" title="Contains 0101" depth="quick"}
:::

## Never contains a substring

**Spot it:** “does not contain”, “no three consecutive”, “at most two in a row”.

Build “contains”, then swap. The full match becomes the dead state, and everything before it accepts.

:::machine{#fig-avoids spec="toc-02-avoids" depth="quick"}
:::

**Rule:** $\lvert w\rvert + 1$ states, **with the dead state counted**.

::::example{#ex-avoids level="gate" title="Every a is followed at once by a b" depth="quick"}
Is this the same as “never contains aa”?

:::step{why="Test the end of the string. A forbidden pattern says nothing about it."}
`ba` never contains `aa`, but its last `a` has no `b` after it. So the languages differ.
:::

:::step{why="While a b is owed, the machine may not stop."}
States: fine (accepts), waiting for b (rejects), dead.
:::

:::answer
**3 states**, but only one accepts. “Never contains aa” has 3 states with two accepting.
:::
::::

:::trap{#trap-dead title="Count the dead state" depth="quick"}
A minimal DFA is a complete DFA. “At most two consecutive 1s” is `0`, `1`, `2` in a row **and** the
dead state: 4, not 3.
:::

:::machine{#try-00 spec="toc-02-try-no-00" depth="quick"}
:::
:::pyq{id="cse-2023-cs-53" view="row" title="No three consecutive 1s" tests="fig-avoids,trap-dead" depth="quick"}
:::
:::pyq{id="cse-2012-cs-46" view="row" title="Fill in the missing arrows" tests="fig-avoids,trap-fallback" depth="quick"}
:::
:::pyq{id="cse-2000-b-7-a" view="row" title="Draw it: neither 00 nor 11" tests="fig-avoids" depth="quick"}
:::
:::pyq{id="cse-1993-ii-c-27" view="row" title="Draw it: no three b’s in a row" tests="fig-avoids" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q06" view="row" title="At most three a’s in a row" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q07" view="row" title="No three equal symbols in a row" depth="quick"}
:::

## The k-th symbol from the start

**Spot it:** $\{w_1\, a\, w_2 : \lvert w_1\rvert = 2, \ldots\}$, “the third symbol is a”.

Count to the spot, decide once, then count what must still follow.

:::machine{#fig-from-start spec="toc-02-from-start" depth="quick"}
:::

**Rule:** with at least $r$ symbols after it, $k + r + 2$ states: $k$ to reach the spot, $r + 1$ after
it, and 1 dead.

::::example{#ex-kth level="medium" title="A place and an ending" depth="quick"}
Strings over $\{a, b\}$ whose 2nd symbol is a and whose last symbol is b.

:::step{why="After the spot, only the latest symbol is still in question."}
States: 0 read, 1 read, then “ends in a”, “ends in b”, and dead.
:::

:::answer
**5 states**.
:::
::::

:::note{#note-from-end title="From the end is a different story" depth="quick"}
“The $k$-th symbol **from the end**” needs $2^k$ states, because the machine never knows when the end
is coming. That belongs with [the subset construction](lesson:subset-construction).
:::
:::pyq{id="cse-2017-2-cs-25" view="row" title="|w₁| = 2 and |w₂| ≥ 3" tests="fig-from-start,ex-kth" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q08" view="row" title="|w₁| = 3 and |w₂| ≥ 4" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q09" view="row" title="Length exactly 6, 3rd symbol a" depth="quick"}
:::

## Conditions on length

**Spot it:** “length exactly $n$”, $(0+1)(0+1)\ldots$, “length divisible by $n$”.

Every symbol does the same job: add one.

:::machine{#fig-length spec="toc-02-length" depth="quick"}
:::

A condition with **no upper limit** needs no dead state. A **divisible by $n$** condition bends the
path into a ring, and the same ring counts a single symbol:

:::machine{#fig-count-mod spec="toc-02-count-mod" depth="quick"}
:::

**Rule:** exactly $n$ or at most $n$: $n + 2$. At least $n$: $n + 1$. Divisible by $n$: $n$.

::::example{#ex-length level="medium" title="Even length, but not empty" depth="quick"}
Fewest states for strings whose length is even and at least 2.

:::step{why="Length 0 and length 2 are both even, but only one is accepted, so they cannot share a state."}
Keep a separate start, then a ring of 2.
:::

:::answer
**3 states**: 0, odd, even. In the same way “a positive multiple of $n$” needs $n + 1$.
:::
::::

:::pyq{id="cse-2016-2-cs-16" view="row" title="States for (0+1)*(0+1)(0+1)*" tests="fig-length" depth="quick"}
:::
:::pyq{id="cse-2002-a-38" view="row" title="Length divisible by 3" tests="fig-count-mod" depth="quick"}
:::
:::pyq{id="cse-1999-a-4" view="row" title="(0+1) written n times" tests="fig-length" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q10" view="row" title="Length from 2 to 4" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q11" view="row" title="States for (0+1)(0+1)(0+1)*" depth="quick"}
:::

## Two counts at once

**Spot it:** “number of a's divisible by $m$ **and** number of b's divisible by $n$”.

:::machine{#fig-grid spec="toc-02-two-counts" depth="quick"}
:::

Switch between *And*, *Or* and *But not*. The arrows never move. Only the double rings do.

When both conditions are about the **same** symbol, one ring is enough:

:::machine{#fig-one-count spec="toc-02-one-count" depth="quick"}
:::

**Rule:** two symbols: $m \cdot n$ for these questions. One symbol: $\operatorname{lcm}(m, n)$ for
“and”, and at most that for the others.

::::example{#ex-grid level="gate" title="When the grid is too big" depth="quick"}
Strings over $\{a, b\}$ where the numbers of a's and b's are both even or both odd.

:::step{why="Two remainders mod 2 suggest 4 states. That is only an upper limit."}
Both even or both odd means the **total** is even.
:::

:::answer
It is “even length”: **2 states**, not 4.
:::
::::

:::trap{#trap-product title="m · n is an upper limit" depth="quick"}
Before you mark $m \cdot n$, ask whether two cells always give the same answer from here on. If they
do, they are one state.
:::
:::pyq{id="cse-2020-cs-51" view="row" title="Divisible by 2 but not by 3" tests="fig-one-count" depth="quick"}
:::
:::pyq{id="cse-2007-cs-29" view="row" title="0s by 3 and 1s by 5" tests="fig-grid" depth="quick"}
:::
:::pyq{id="cse-2001-a-30" view="row" title="a’s by 6 and b’s by 8" tests="fig-grid" depth="quick"}
:::
:::pyq{id="cse-2001-b-53-b" view="row" title="Draw it: odd a’s and odd b’s" tests="fig-grid" depth="quick"}
:::
:::pyq{id="cse-1997-b-65" view="row" title="Draw it: a’s by 2 and b’s by 3" tests="fig-grid" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q12" view="row" title="a’s by 4 but b’s not by 3" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q13" view="row" title="Divisible by 4 but not by 6" depth="quick"}
:::

## A binary number modulo n

**Spot it:** “interpreted as a binary number”, “decimal value of $s$”.

A new bit on the right doubles the number and adds the bit. So the remainder $r$ becomes
$(2r + b) \bmod n$.

:::machine{#fig-divisible spec="toc-02-divisible" depth="quick"}
:::

**Rule:** $n$ states when $n$ is odd. When $n = 2^k \cdot m$ with $m$ odd, some remainders merge and
“divisible by $n$” needs only $m + k$.

::::example{#ex-binary level="gate" title="Divisible by 4" depth="quick"}
Fewest states for binary numbers divisible by 4, with $\varepsilon$ counted as 0.

:::step{why="Compare where two remainders go on 0 and on 1."}
From 1: to 2 and 3. From 3: 6 and 7, which are 2 and 3. The same moves, and neither accepts.
:::

:::answer
Remainders 1 and 3 merge: **3 states**. The rule gives $1 + 2 = 3$.
:::
::::

:::machine{#try-rem spec="toc-02-try-rem" depth="quick"}
:::
:::pyq{id="cse-2006-cs-30" view="row" title="mod 5 and mod 7 together" tests="fig-divisible" depth="quick"}
:::
:::pyq{id="cse-1998-a-57" view="row" title="Draw it: divisible by five" tests="fig-divisible" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q14" view="row" title="Binary numbers divisible by 6" depth="quick"}
:::

## One-letter alphabets

**Spot it:** $(111 + 11111)^*$, $\{a^{nk}\}$. A string is just a length.

Count in a line and mark the lengths you can make. Once the pattern repeats, bend the line back.

:::machine{#fig-unary spec="toc-02-one-symbol" depth="quick"}
:::

**Rule:** for blocks $p$ and $q$ with no common factor, the largest length you cannot make is
$pq - p - q$, so the DFA has $pq - p - q + 2$ states.

::::example{#ex-unary level="medium" title="Blocks of 2 and 3" depth="quick"}
Fewest states for $(aa + aaa)^*$.

:::step{why="Find the last length that fails. Everything after it is one looping state."}
$2 \cdot 3 - 2 - 3 = 1$. Only length 1 fails.
:::

:::answer
States 0, 1 and 2, with 2 looping: **3 states**.
:::
::::

:::pyq{id="cse-2006-cs-34" view="row" title="(111 + 11111)*" tests="fig-unary" depth="quick"}
:::
:::pyq{id="cse-2011-cs-42" view="row" title="aⁿᵏ with k > 0" tests="ex-length,fig-unary" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q15" view="row" title="Blocks of 4 and 6" depth="quick"}
:::

## A running value

**Spot it:** the question defines a product, a sum or a composition of the symbols.

Keep the value so far. **Only values you can actually reach become states**, so follow the start value
until nothing new appears.

:::machine{#fig-running spec="toc-02-running-value" depth="quick"}
:::

**Rule:** one state for each reachable value, if every value can still be moved to the goal in its own
way. With a product mod a prime, or with composed bijections, it always can.

::::example{#ex-running level="gate" title="A difference, not two counts" depth="quick"}
Strings over $\{0, 1\}$ where (number of 0s) − (number of 1s) is divisible by 3.

:::step{why="Two counts mod 3 would give 9 pairs. The question needs only one value."}
Keep the difference mod 3. Reading 0 adds 1, reading 1 subtracts 1.
:::

:::answer
**3 states**.
:::
::::

:::pyq{id="cse-2025-2-cs-50" view="row" title="Product of symbols mod 7" tests="fig-running" depth="quick"}
:::
:::pyq{id="cse-2019-cs-48" view="row" title="Bijections of five elements" tests="fig-running" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q16" view="row" title="Product mod 7 with 1, 2 and 4" depth="quick"}
:::
:::practice{id="nx-toc-02-02-q17" view="row" title="Sum mod 8 with 2, 4 and 6" depth="quick"}
:::

## How to be sure it is the smallest

For any two states, find one ending that is accepted from one and rejected from the other. If every
pair has such an ending, no state can be removed.

:::proof{#why-minimal of="the count for “ends with w”" depth="deep"}
Take the states $i < j$, where $i$ symbols of $w$ (length $n$) are matched in the first and $j$ in the
second. Feed both the last $n - j$ symbols of $w$. From $j$ this completes $w$, so it is accepted.

From $i$, a string of only $n - j$ symbols can reach at most state $i + n - j < n$, because one symbol
adds at most one to the match. So it is rejected. Every pair is told apart, and all $n + 1$ states are
needed.
:::

:::proof{#why-grid of="the count for “mod m and mod n”" depth="deep"}
Take two cells $(i, j) \ne (i', j')$. Feed both the string with $(m - i) \bmod m$ a's and
$(n - j) \bmod n$ b's. The first cell reaches $(0, 0)$ and is accepted. The second reaches a different
cell, because every symbol only shifts the grid. So it is rejected, and all $m \cdot n$ cells are needed.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Ask what must be **remembered**. Each answer is a state.
- Dead state: needed for “starts with”, “never”, “exactly” and “at most”. Not for “ends with”,
  “contains” or “divisible”.
- “Not”: same count, swap the accepting states.
- After a mismatch, keep the longest useful end. Do not jump to ε by habit.
- Products such as $m \cdot n$ and $n$ are **upper limits**. Look for states that always agree.
- “Positive multiple of $n$” costs one more state than “multiple of $n$”.
:::

Next: [one string, many runs at once](lesson:nfa), a machine that may guess.
