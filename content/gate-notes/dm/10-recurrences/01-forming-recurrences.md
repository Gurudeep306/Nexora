---
id: forming-recurrences
subject: dm
chapter: recurrences
title: Find the recurrence
order: 1
prerequisites: []
pyq_topics: [dm/recurrences]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out twice, by formula and by listing, in _checks/dm/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (dm/recurrences); every key derived again in _checks/dm/ch10_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, sections 5.1, 5.2 and 8.1."
updated: "2026-12-23"
---

Some counts have no quick formula, but each one is easy to get from the one before. A **recurrence** is that rule, with
its first values. To find it, look at the **last step**, take it away, and see what is left.

## Strings with a forbidden or required pattern

**Spot it:** “the number of n-bit strings that do not contain two consecutive 1s”, or that do contain them.

Sort the good strings by how they end. Cut the ending off. What is left must be **any** good string of a smaller length.

:::machine{#fig-endings spec="dm-10-endings" depth="quick"}
:::

**Rule:** no two 1s together: $a_n = a_{n-1} + a_{n-2}$, with 1, 2, 3, 5, 8, 13, … from n = 0.

:::trap{#trap-endings-overlap title="Every string in exactly one group" depth="quick"}
“Ends in 0” and “ends in 01” cannot overlap, and together they are all good strings. “Ends in 0” and “ends in 10” would count some twice.
:::

::::example{#ex-eight-bits level="medium" title="Eight bits without 11" depth="quick"}
How many 8-bit strings have no two consecutive 1s?

:::step{why="Ends in 0: anything good before it. Ends in 1: the bit before must be 0."}
$a_n = a_{n-1} + a_{n-2}$
:::

:::step{why="Two first values come from a list: 0, 1, then 00, 01, 10."}
$a_1 = 2$, $a_2 = 3$, then 5, 8, 13, 21, 34, 55
:::

:::answer
**55**
:::
::::

:::trick{#trick-try-length title="Count by hand, then test the options" depth="quick"}
List lengths 1, 2 and 3. Put the first two counts into every option, and keep the one that gives the third.

- **Works when:** the options give different numbers there.
- **Fails when:** two options agree. Then go one length further.
- **Example:** counts 2, 3, 5: a + 2b gives 3 + 4 = 7, a + b gives 5.
:::

:::trick{#trick-complement title="Contains = all − does not contain" depth="quick"}
Find the rule for the strings **without** the pattern, and subtract from all strings.

- **Works when:** the question asks for a number.
- **Fails when:** it asks for the recurrence of “contains”. That one has an extra term for the strings already done.
- **Example:** length 4 with 11: 16 − 8 = 8.
:::

Your turn, with four letters:

:::machine{#fig-rule-task spec="dm-10-rule-task" depth="quick"}
:::

::::example{#ex-three-ones view="row" level="easy" title="No three 1s in a row" adds="a longer pattern gives a longer rule" depth="quick"}
Find the rule for bit strings without 111, and the number for length 4.

:::machine{#fig-three-ones spec="dm-10-three-ones" depth="quick"}
:::

:::step{why="A good string ends in 0, in 01 or in 011."}
$a_n = a_{n-1} + a_{n-2} + a_{n-3}$, from 1, 2, 4
:::

:::answer
$7 + 4 + 2 =$ **13**
:::
::::

::::example{#ex-three-letters view="row" level="medium" title="Three letters, no aa" adds="factors in front of the terms" depth="quick"}
How many strings of length 3 over {a, b, c} have no two a's together?

:::machine{#fig-three-letters spec="dm-10-three-letters" depth="quick"}
:::

:::step{why="The last letter is b or c, or it is an a after b or c."}
$a_n = 2a_{n-1} + 2a_{n-2}$
:::

:::answer
$2 \cdot 8 + 2 \cdot 3 =$ **22**
:::
::::

::::example{#ex-holding view="row" level="medium" title="Strings that do contain 11" adds="a free part appears" depth="quick"}
Find the rule for the bit strings that contain 11.

:::machine{#fig-holding spec="dm-10-holding" depth="quick"}
:::

:::step{why="Look at the beginning: 0, or 10, or 11."}
After 0 or 10 the pattern must still come. After 11 all is allowed.
:::

:::answer
$a_n = a_{n-1} + a_{n-2} + 2^{n-2}$, so **8** for length 4.
:::
::::

::::example{#ex-even-a view="row" level="medium" title="An even number of a's" adds="the other strings are used as well" depth="quick"}
How many strings of length n over {a, b, c} have an even number of a's?

:::step{why="Before b or c the rest is even. Before an a the rest is odd, and odd is all minus even."}
$e_n = 2e_{n-1} + (3^{n-1} - e_{n-1}) = e_{n-1} + 3^{n-1}$
:::

:::answer
From $e_0 = 1$: 2, 5, 14, **41**, …, which is $(3^n + 1)/2$.
:::
::::

::::example{#ex-matched view="row" level="gate" title="No 101 anywhere" adds="when the last letter is not enough" depth="quick"}
How many bit strings of length 5 do not contain 101?

:::machine{#fig-matched spec="dm-10-matched" depth="quick"}
:::

:::step{why="The pattern overlaps itself, so keep track of how much of it the end already matches."}
One column for “nothing”, one for “1”, one for “10”.
:::

:::answer
**21**. The columns are the states of a DFA that has not failed yet.
:::
::::

:::pyq{id="cse-2016-1-cs-2" view="row" title="No two 1s together" tests="ex-eight-bits" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-49" view="row" title="With two 1s together" tests="ex-holding" depth="quick"}
:::
:::pyq{id="cse-2008-cs-78" view="row" title="No two 0s together" tests="ex-eight-bits" depth="quick"}
:::
:::pyq{id="cse-2008-cs-79" view="row" title="Its fifth value" tests="ex-eight-bits" depth="quick"}
:::

:::note{#note-no-option title="A printed question without a right option" depth="quick"}
In the 2008 pair, x₅ = 13, and no option says 13. The official key gave marks to all.
:::

:::practice{id="nx-dm-10-01-q01" view="row" title="Seven bits, no three equal in a row" depth="quick"}
:::
:::practice{id="nx-dm-10-01-q02" view="row" title="Which recurrence?" depth="quick"}
:::

## Tilings and sequences with a sum

**Spot it:** “climb n steps, 1 or 2 at a time”, “sequences with the sum n”, “cover a 2 × n floor”.

Take away the **last piece**. If it has size s, what is left is any filling of n − s. Add over the sizes.

:::machine{#fig-tiles spec="dm-10-tiles" depth="quick"}
:::

**Rule:** pieces of sizes s, t, …: $a_n = a_{n-s} + a_{n-t} + \dots$, with $a_0 = 1$ and $a_n = 0$ for n < 0.

:::trap{#trap-order title="Here the order counts" depth="quick"}
1 + 2 and 2 + 1 are two sequences. If the question says “sums, the order does not matter”, this rule counts too many.
:::

::::example{#ex-stairs-three level="medium" title="Seven steps, up to three at a time" depth="quick"}
You climb 7 steps and take 1, 2 or 3 at a time. In how many ways?

:::step{why="The last move covers 1, 2 or 3 steps."}
$a_n = a_{n-1} + a_{n-2} + a_{n-3}$
:::

:::step{why="Start with one way to climb nothing."}
1, 1, 2, 4, 7, 13, 24, 44
:::

:::answer
**44**
:::
::::

:::trick{#trick-empty-one title="Let the empty case be 1" depth="quick"}
Put $a_0 = 1$ and everything below 0 to 0. Then the rule makes all other values, with no special cases.

- **Works when:** the last piece is taken away and nothing may remain.
- **Fails when:** “empty” is not allowed in the question and n = 0 is asked.
- **Example:** sizes 2 and 3: 1, 0, 1, 1, 1, 2, 2.
:::

:::trick{#trick-fib-shift title="Which Fibonacci number is it?" depth="quick"}
With pieces 1 and 2 the answers are 1, 2, 3, 5, 8, … for n = 1, 2, 3, …. Write the row out and count along.

- **Works when:** you start the row at the first two values of **this** question.
- **Fails when:** you take the n-th Fibonacci number. With F₁ = F₂ = 1 the answer is F(n + 1).
- **Example:** n = 4 gives 5, and F₄ is 3.
:::

::::example{#ex-tiles-all view="row" level="easy" title="Every size is allowed" adds="all sizes together double the count" depth="quick"}
In how many ways is 4 a sum of positive integers, if the order counts?

:::machine{#fig-tiles-all spec="dm-10-tiles-all" depth="quick"}
:::

:::step{why="The last number may be 1, 2, 3 or 4."}
$4 + 2 + 1 + 1$
:::

:::answer
**8**, and in general $2^{n-1}$: between the n ones there are n − 1 places to cut or not.
:::
::::

::::example{#ex-tiles-three view="row" level="medium" title="Pieces of 1 and 3" adds="a gap in the rule" depth="quick"}
Fill a strip of length 6 with pieces of length 1 and 3.

:::machine{#fig-tiles-three spec="dm-10-tiles-three" depth="quick"}
:::

:::step{why="There is no piece of length 2, so no term $a_{n-2}$."}
$a_n = a_{n-1} + a_{n-3}$: 1, 1, 1, 2, 3, 4, 6
:::

:::answer
**6**
:::
::::

::::example{#ex-dominoes view="row" level="medium" title="Dominoes on a 2 × n floor" adds="the last column, not the last piece, decides" depth="quick"}
In how many ways do n dominoes cover a floor of 2 × n?

:::step{why="The last column is one standing domino, or two lying ones that also fill the column before it."}
$a_n = a_{n-1} + a_{n-2}$
:::

:::answer
1, 2, 3, 5, 8, …: for a 2 × 5 floor **8** ways.
:::
::::

::::example{#ex-two-wide view="row" level="gate" title="Dominoes and 2 × 2 tiles" adds="two ways to fill the last two columns" depth="quick"}
The same floor, and square 2 × 2 tiles may be used too. How many ways for 2 × 6?

:::machine{#fig-two-wide spec="dm-10-two-wide" depth="quick"}
:::

:::step{why="Two last columns can be filled by two lying dominoes or by one square."}
$a_n = a_{n-1} + 2a_{n-2}$
:::

:::answer
1, 1, 3, 5, 11, 21, **43**
:::
::::

:::pyq{id="cse-2014-1-cs-49" view="row" title="Sequences of 1 and 2 with sum 10" tests="ex-stairs-three" depth="quick"}
:::
:::practice{id="nx-dm-10-01-q03" view="row" title="Coins into a machine" depth="quick"}
:::

## A recurrence from a program

**Spot it:** a recursive function, and “derive a recurrence for its value”, “how many calls”, “how many times does it print”.

Read what **one** run does. Every call to itself becomes a term with a smaller argument. A loop round the call says how
often that term is taken.

:::machine{#fig-loops spec="dm-10-loops" depth="quick"}
:::

**Rule:** calls added up in a loop of n rounds give n · f(n − 1). Calls multiplied in the loop give f(n − 1)ⁿ.

:::trap{#trap-value-work title="Value and work are two recurrences" depth="quick"}
A function that returns f(n − 1) + f(n − 2) makes C(n − 1) + C(n − 2) **+ 1** calls. The 1 is the call itself.
:::

::::example{#ex-print level="medium" title="How often does it print?" depth="quick"}

```
p(n):
  if n > 0:
    p(n - 1)
    print n
    p(n - 1)
```

How many lines does p(5) print?

:::step{why="One run prints once and calls p(n − 1) two times."}
$T(n) = 2T(n-1) + 1$, $T(0) = 0$
:::

:::answer
0, 1, 3, 7, 15, **31**
:::
::::

:::trick{#trick-one-pass title="Replace the call by a letter" depth="quick"}
Inside one run, every f(n − 1) is the same number x. Work the loop out with x, then write f(n − 1) back.

- **Works when:** the function changes no global variable, so equal calls give equal values.
- **Fails when:** the argument changes in the loop, as in f(i). Then the terms differ and must be added one by one.
- **Example:** a loop of n rounds with r = r · x returns xⁿ.
:::

:::trick{#trick-table title="Fill a table from the smallest n" depth="quick"}
For “what does f(5) return?”, do not follow the calls. Work out f(0), f(1), f(2), … and reuse them.

- **Works when:** the value depends only on the argument.
- **Fails when:** the question asks for the output order or the number of calls. The table hides both.
- **Example:** f(n) = f(n − 1) + f(n − 3) from 1, 1, 1: 2, 3, 4.
:::

::::example{#ex-hanoi view="row" level="easy" title="Three pegs" adds="the big disc splits the work in three" depth="quick"}
How many moves does the tower of Hanoi with 3 discs need?

:::machine{#fig-hanoi spec="dm-10-hanoi" depth="quick"}
:::

:::step{why="The largest disc can move only when all others stand on the third peg."}
$T(n) = T(n-1) + 1 + T(n-1)$
:::

:::answer
$3 + 1 + 3 =$ **7**, and in general $2^n - 1$.
:::
::::

::::example{#ex-calls view="row" level="medium" title="Calls of a Fibonacci function" adds="counting calls, not values" depth="quick"}
g(n) returns g(n − 1) + g(n − 2), and returns at once for n < 2. How many calls does g(4) make, itself included?

:::machine{#fig-calls spec="dm-10-calls" depth="quick"}
:::

:::step{why="Every call is one node of the tree."}
$C(n) = C(n-1) + C(n-2) + 1$, $C(0) = C(1) = 1$
:::

:::answer
1, 1, 3, 5, **9**. The value of the function is another question.
:::
::::

::::example{#ex-history view="row" level="gate" title="A sum over all smaller values" adds="a long rule becomes a short one" depth="quick"}
f(0) = 1, and f(n) = 1 + f(0) + f(1) + … + f(n − 1). Find a short rule.

:::step{why="Write the rule for n − 1 under it and subtract. Almost everything cancels."}
$f(n) - f(n-1) = f(n-1)$
:::

:::answer
$f(n) = 2f(n-1)$, so $f(n) =$ **2ⁿ**.
:::
::::

:::pyq{id="cse-1992-b-7-a" view="row" title="Derive the rule from the loops" tests="ex-print" depth="quick"}
:::
:::pyq{id="cse-1992-b-7-b" view="row" title="Solve it" tests="ex-print" depth="quick"}
:::
:::practice{id="nx-dm-10-01-q04" view="row" title="What does it return?" depth="quick"}
:::
:::practice{id="nx-dm-10-01-q05" view="row" title="How many calls?" depth="quick"}
:::

## Prove a property by induction

**Spot it:** “prove by induction that $s_n = \lceil n/2 \rceil$”, or “that every third term is even”.

The recurrence gives a term from earlier ones. So prove the claim for the first terms, then show that it passes from the
earlier terms to the next.

:::machine{#fig-fibonacci-rows spec="dm-10-fibonacci-rows" depth="quick"}
:::

**Rule:** if the step looks back d places, check **d base cases** and assume the claim for **all** smaller n.

:::trap{#trap-base title="One base case may be too few" depth="quick"}
With $s_n$ made from $s_{n-1}$ and $s_{n-2}$, the claim for n = 1 alone proves nothing about n = 2.
:::

::::example{#ex-fourth level="medium" title="Every fourth Fibonacci number" depth="quick"}
Prove that $f_4, f_8, f_{12}, \dots$ are divisible by 3, where $f_1 = f_2 = 1$.

:::step{why="The first one starts the chain."}
$f_4 = 3$
:::

:::step{why="Write $f_{4k+4}$ with the two terms $f_{4k+1}$ and $f_{4k}$ only."}
$f_{4k+4} = 3f_{4k+1} + 2f_{4k}$
:::

:::answer
The first part is a multiple of 3, and the second is one because $f_{4k}$ is. So $f_{4k+4}$ is a multiple of 3.
:::
::::

:::trick{#trick-jump title="Go in steps of the period" depth="quick"}
For “every m-th term”, let the step go from n to **n + m**. Use the rule until only two old terms are left.

- **Works when:** the claim is about n = m, 2m, 3m, ….
- **Fails when:** you try to go from n to n + 1. The neighbour does not have the property.
- **Example:** $f_{n+3} = 2f_{n+1} + f_n$: even if $f_n$ is.
:::

:::trick{#trick-small-row title="Write the row before you prove" depth="quick"}
Compute six values and compare them with the claim. This finds a wrong claim, and shows how far the step looks back.

- **Works when:** the claim is a formula or a pattern.
- **Fails when:** you stop there. Values that fit are no proof.
- **Example:** 2, 4, 8, 16 pieces of a circle go on with 31, not 32.
:::

::::example{#ex-reach view="row" level="easy" title="How far does the proof reach?" adds="which claims a step really proves" depth="quick"}
A step proves P(n) from P(n − 2). P(1) is known. What is proved?

:::machine{#fig-reach spec="dm-10-reach" depth="quick"}
:::

:::step{why="From 1 the step reaches 3, 5, 7 and so on."}
No even number is ever reached.
:::

:::answer
Only the odd ones. **Two** base cases, P(1) and P(2), are needed.
:::
::::

::::example{#ex-least view="row" level="medium" title="The smallest of the last three" adds="a formula with a ceiling" depth="quick"}
$s_1 = s_2 = s_3 = 1$ and $s_n = 1 + \min(s_{n-1}, s_{n-2}, s_{n-3})$. Find and prove a formula.

:::machine{#fig-least spec="dm-10-least" depth="quick"}
:::

:::step{why="The values never fall, so the smallest of the three is the oldest."}
$s_n = 1 + s_{n-3}$
:::

:::answer
$s_n = \lceil n/3 \rceil$: true for 1, 2, 3, and $1 + \lceil (n-3)/3 \rceil = \lceil n/3 \rceil$.
:::
::::

::::example{#ex-fib-five view="row" level="medium" title="Every fifth one" adds="the same pattern with 5" depth="quick"}
Which Fibonacci numbers are divisible by 5?

:::machine{#fig-fibonacci-five spec="dm-10-fibonacci-five" depth="quick"}
:::

:::step{why="After five steps the remainders start again, multiplied by 3."}
The zero comes back at the same place in every row.
:::

:::answer
Exactly $f_5, f_{10}, f_{15}, \dots$
:::
::::

::::example{#ex-bound view="row" level="gate" title="Below a power of 2" adds="a claim with < instead of =" depth="quick"}
Prove $f_n < 2^n$ for all n ≥ 1.

:::step{why="The step looks back two places, so two base cases."}
$1 < 2$ and $1 < 4$
:::

:::step{why="Put the two bounds into the rule."}
$f_n < 2^{n-1} + 2^{n-2} = 3 \cdot 2^{n-2}$
:::

:::answer
$3 \cdot 2^{n-2} < 4 \cdot 2^{n-2} = 2^n$, so the claim holds for n.
:::
::::

::::example{#ex-horses view="row" level="gate" title="All horses have one colour" adds="a step that breaks at one place" depth="quick"}
“One horse has one colour. In n + 1 horses the first n agree, and the last n agree, so all agree.” Where is the mistake?

:::step{why="The two groups must share a horse to pass the colour on."}
For n + 1 = 2 the groups are {1} and {2}.
:::

:::answer
The step fails **from 1 to 2**. Always try the step on the smallest case.
:::
::::

:::pyq{id="cse-2000-b-3" view="row" title="The smaller of the last two" tests="ex-least" depth="quick"}
:::
:::pyq{id="cse-1996-b-57" view="row" title="Every third Fibonacci number" tests="ex-fourth" depth="quick"}
:::
:::practice{id="nx-dm-10-01-q06" view="row" title="How many base cases?" depth="quick"}
:::

:::proof{#proof-endings of="sorting by the ending counts each string once" depth="deep"}
Let a string without 11 have length n ≥ 2. If it ends in 0, the first n − 1 bits are a good string, and every good string of
length n − 1 can be followed by 0. If it ends in 1, the bit before must be 0, so it ends in 01. Its first n − 2 bits are a
good string, and every good string of length n − 2 can be followed by 01. No string ends in both ways. So
$a_n = a_{n-1} + a_{n-2}$.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Look at the last step, take it away, and add over what it can be.
- Every object belongs to exactly one case. Check with n = 1, 2, 3.
- No 11: aₙ = aₙ₋₁ + aₙ₋₂. With 11: add 2ⁿ⁻².
- Pieces with a sum: a₀ = 1, one term for each size. The order counts.
- From a program: a loop that adds the same call gives a factor, one that multiplies gives a power.
- Value and number of calls have different recurrences.
- Induction: as many base cases as the step looks back.
:::

Next: [solve the recurrence](lesson:solving-recurrences).
