---
id: sums
subject: dm
chapter: inclusion-pigeonhole-sums
title: Sums you must know
order: 3
prerequisites: []
pyq_topics: [dm/combinatorics, dm/recurrences]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out twice, by formula and by listing, in _checks/dm/ch09_lessons.py and ch09_practice.py."
  - "PYQs: src/gate/questions.json (dm/combinatorics, dm/recurrences); every key derived again in _checks/dm/ch09_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, section 2.4, and Graham, Knuth and Patashnik, Concrete Mathematics, chapter 2 and section 6.3."
updated: "2026-12-23"
---

Counting, recurrences and running times all end in a sum. Most exam sums need no algebra: a picture gives the
formula, neighbours cancel, or the terms are added in another order.

## Proof by picture

**Spot it:** 1 + 2 + … + n, sums of odd or even numbers, of squares or of cubes, often with options in n or k.

Lay each term out as cells. If the cells fill a square or a rectangle, the sum is its area.

:::machine{#fig-square spec="dm-09-square" depth="quick"}
:::

**Rule:** first n odd numbers: **n²**. First n numbers: **n(n + 1)/2**. Squares: **n(n + 1)(2n + 1)/6**. Cubes: **(n(n + 1)/2)²**.

:::trap{#trap-last-term title="How many terms are there?" depth="quick"}
1 + 3 + … + 99 has 50 terms, not 99. For equal steps: terms = (last − first)/step + 1.
:::

::::example{#ex-multiples level="medium" title="Multiples of 7 with three digits" depth="quick"}
Add all three-digit multiples of 7.

:::step{why="The first is 105 and the last is 994, in steps of 7."}
$(994 - 105)/7 + 1 = 128$ terms
:::

:::step{why="First and last, second and second last: each pair adds up to 1099."}
$128 \cdot 1099 / 2$
:::

:::answer
**70336**
:::
::::

:::trick{#trick-average title="Number of terms times the average" depth="quick"}
With equal steps, the average is (first + last)/2, so **sum = terms · (first + last)/2**.

- **Works when:** every step is the same.
- **Fails when:** the steps change, as in 1 + 4 + 9.
- **Example:** 5 + 8 + 11 + 14 + 17 = 5 · 11 = 55.
:::

:::trick{#trick-small-k title="Put k = 1 and k = 2 into the options" depth="quick"}
Work the sum out by hand for one or two tiny cases and cross out every option that disagrees.

- **Works when:** only one option survives.
- **Fails when:** two options agree there. Then try k = 3, or derive the formula.
- **Example:** 1² + … + n²: at n = 2 it is 5, so n²(n + 1)/2 = 6 is out, though it fits at n = 1.
:::

Your turn:

:::machine{#fig-sum-task spec="dm-09-sum-task" depth="quick"}
:::

::::example{#ex-odd-even view="row" level="easy" title="Odd against even" adds="a difference taken pair by pair" depth="quick"}
How much larger is 2 + 4 + … + 2k than 1 + 3 + … + (2k − 1)?

:::machine{#fig-odd-even spec="dm-09-odd-even" depth="quick"}
:::

:::step{why="Each even number is one more than the odd number before it."}
k pairs, each ahead by 1
:::

:::answer
**k**. So the even sum is k² + k.
:::
::::

::::example{#ex-stairs view="row" level="easy" title="Two staircases" adds="the picture behind n(n + 1)/2" depth="quick"}
Why is 1 + 2 + … + n = n(n + 1)/2?

:::machine{#fig-stairs spec="dm-09-stairs" depth="quick"}
:::

:::step{why="A second staircase, turned round, fills the gaps of the first."}
Together they are n rows of n + 1 cells.
:::

:::answer
One staircase is half of **n(n + 1)**.
:::
::::

::::example{#ex-ends view="row" level="medium" title="From 5 to 17 in steps of 3" adds="first and last pair up" depth="quick"}
Work out 5 + 8 + 11 + 14 + 17.

:::machine{#fig-ends spec="dm-09-ends" depth="quick"}
:::

:::step{why="Written forwards and backwards, each pair adds up to 22."}
$5 \cdot 22 / 2$
:::

:::answer
**55**
:::
::::

::::example{#ex-turned view="row" level="medium" title="The sum of squares" adds="three turned triangles make every cell equal" depth="quick"}
Find 1² + 2² + 3² + 4².

:::machine{#fig-turned spec="dm-09-turned" depth="quick"}
:::

:::step{why="Add three turned copies of a triangle with k copies of k in row k. Every cell then holds 2n + 1."}
$10$ cells, each 9, are three times the sum.
:::

:::answer
$90/3 =$ **30**, and in general n(n + 1)(2n + 1)/6.
:::
::::

::::example{#ex-cubes view="row" level="gate" title="The sum of cubes" adds="the cubes fill the square of a known sum" depth="quick"}
Find 1³ + 2³ + … + 10³.

:::machine{#fig-cubes spec="dm-09-cubes" depth="quick"}
:::

:::step{why="The cubes fill a square whose side is 1 + 2 + … + n."}
The side is 55.
:::

:::answer
$55^2 =$ **3025**
:::
::::

:::pyq{id="cse-2008-cs-24" view="row" title="Odd sum and even sum" tests="ex-odd-even" depth="quick"}
:::
:::pyq{id="cse-1994-b-37-c" view="row" title="Prove it from the dot pattern" tests="ex-stairs" depth="quick"}
:::
:::pyq{id="cse-1994-b-37-d" view="row" title="From odd numbers to all numbers" tests="ex-odd-even" depth="quick"}
:::

:::note{#note-one-question title="One question, three parts" depth="quick"}
The two entries of 1994 are parts of one question. The second may use the result of the first. A picture counts as a proof when you
say what is added at each step and why it fits for every n.
:::

:::practice{id="nx-dm-09-03-q01" view="row" title="The numbers not divisible by 3" depth="quick"}
:::
:::practice{id="nx-dm-09-03-q02" view="row" title="A sum of cubes" depth="quick"}
:::

## Telescoping

**Spot it:** a long sum of fractions with a product below, such as 1/(x(x + 1)), or a long product.

Write each term as a difference of two neighbours. Then each piece meets its opposite in another row, and only the
ends are left.

:::machine{#fig-telescope spec="dm-09-telescope" depth="quick"}
:::

**Rule:** if term k is f(k) − f(k + 1), the sum from a to b is **f(a) − f(b + 1)**.

:::trap{#trap-ends title="Watch both ends" depth="quick"}
The last piece belongs to b + 1, not to b. And the sum need not start at 1.
:::

::::example{#ex-telescope level="medium" title="From 5 to 19" depth="quick"}
Work out $\sum_{x=5}^{19} \frac{1}{x(x+1)}$.

:::step{why="One over a product of neighbours is a difference."}
$\frac{1}{x(x+1)} = \frac1x - \frac1{x+1}$
:::

:::step{why="Everything between the ends cancels."}
$\frac15 - \frac1{20}$
:::

:::answer
$\frac{3}{20} =$ **0.15**
:::
::::

:::trick{#trick-two-ends title="First minus one past the last" depth="quick"}
Do not write the middle. Name f, then write f(first) − f(last + 1).

- **Works when:** term k is exactly f(k) − f(k + 1).
- **Fails when:** the gap is 2: then two pieces stay at each end.
- **Example:** x from 1 to 99 of 1/(x(x + 1)): 1 − 1/100 = 0.99.
:::

:::trick{#trick-gap-d title="A gap of d" depth="quick"}
$\frac{1}{k(k+d)} = \frac1d\left(\frac1k - \frac1{k+d}\right)$. The first d and the last d pieces stay.

- **Works when:** the two factors differ by the same d in every term.
- **Fails when:** you forget the factor 1/d in front.
- **Example:** 1/(1·3) + 1/(3·5) + 1/(5·7) = (1/2)(1 − 1/7) = 3/7.
:::

::::example{#ex-tele-squares view="row" level="easy" title="Differences of squares" adds="a sum that is a difference of squares" depth="quick"}
Work out 3 + 5 + 7 + 9 with differences.

:::machine{#fig-telescope-squares spec="dm-09-telescope-squares" depth="quick"}
:::

:::step{why="2k + 1 is what k² needs to become (k + 1)²."}
$5^2 - 1^2$
:::

:::answer
**24**
:::
::::

::::example{#ex-tele-product view="row" level="medium" title="A product that telescopes" adds="factors cancel instead of terms" depth="quick"}
Work out (1 + 1/1)(1 + 1/2)(1 + 1/3) … (1 + 1/n).

:::machine{#fig-telescope-product spec="dm-09-telescope-product" depth="quick"}
:::

:::step{why="Each factor is (k + 1)/k, and its top meets the next bottom."}
Only the last top and the first bottom stay.
:::

:::answer
**n + 1**
:::
::::

::::example{#ex-tele-two view="row" level="medium" title="A partner two rows away" adds="two pieces stay at each end" depth="quick"}
Work out 2/(1·3) + 2/(2·4) + 2/(3·5) + 2/(4·6) + 2/(5·7).

:::machine{#fig-telescope-two spec="dm-09-telescope-two" depth="quick"}
:::

:::step{why="2/(k(k + 2)) = 1/k − 1/(k + 2), so row k meets row k + 2."}
$1 + \frac12 - \frac16 - \frac17$
:::

:::answer
**25/21**
:::
::::

::::example{#ex-tele-factorials view="row" level="gate" title="k times k factorial" adds="a split that must be found" depth="quick"}
Work out 1·1! + 2·2! + … + n·n!.

:::machine{#fig-telescope-factorials spec="dm-09-telescope-factorials" depth="quick"}
:::

:::step{why="k · k! is (k + 1) · k! − k!."}
Term k is (k + 1)! − k!.
:::

:::answer
**(n + 1)! − 1**
:::
::::

::::example{#ex-tele-roots view="row" level="gate" title="Roots below the line" adds="clear the root to see the difference" depth="quick"}
Work out $\sum_{k=1}^{99} \frac{1}{\sqrt{k} + \sqrt{k+1}}$.

:::step{why="Multiply top and bottom by √(k + 1) − √k. The bottom becomes 1."}
Each term is √(k + 1) − √k.
:::

:::answer
$\sqrt{100} - \sqrt{1} =$ **9**
:::
::::

:::pyq{id="cse-2015-1-cs-26" view="row" title="99 fractions" tests="ex-telescope" depth="quick"}
:::
:::practice{id="nx-dm-09-03-q03" view="row" title="A gap of three" depth="quick"}
:::
:::practice{id="nx-dm-09-03-q04" view="row" title="A product of fractions" depth="quick"}
:::

## Harmonic and other double sums

**Spot it:** a sum of sums, two nested loops, or $H_n = 1 + \frac12 + \dots + \frac1n$, the n-th **harmonic number**.

Write the terms in a triangle, one inner sum in each row. Adding by rows is the question itself. Add by **columns**: equal
terms stand there.

:::machine{#fig-triangle spec="dm-09-triangle" depth="quick"}
:::

**Rule:** $H_1 + H_2 + \dots + H_n = (n + 1)H_n - n$. And H(n) grows like ln n.

:::trap{#trap-no-closed title="H(n) has no short formula" depth="quick"}
There is no closed form such as n(n + 1)/2 for it. An answer that still holds H(n) is finished.
:::

::::example{#ex-harmonic level="medium" title="H₁ + … + H₅" depth="quick"}
Add the first five harmonic numbers, with $H_5 = \frac{137}{60}$.

:::step{why="Count the columns: 1/k stands in the rows k to 5."}
$\sum_k \frac{6 - k}{k} = 6 H_5 - 5$
:::

:::step{why="Put the value in."}
$\frac{137}{10} - 5$
:::

:::answer
**8.7**
:::
::::

:::trick{#trick-swap title="How many rows hold the term?" depth="quick"}
For a sum of partial sums, term k is in the rows k to n, so it counts **n + 1 − k** times.

- **Works when:** each row starts at the first term.
- **Fails when:** the inner sum runs from i to n. Then term k counts k times.
- **Example:** H₁ + H₂ + H₃ = 3 · 1 + 2 · 1/2 + 1 · 1/3 = 13/3.
:::

:::trick{#trick-n-two title="Test n = 1, then n = 2" depth="quick"}
Harmonic options look alike. H₁ = 1 and H₁ + H₂ = 2.5 cross most of them out.

- **Works when:** the options differ in more than their form.
- **Fails when:** two options are equal for every n. H(n + 1) = H(n) + 1/(n + 1) shows it.
- **Example:** n·H(n + 1) − (n + 1) at n = 1 is −0.5, not 1.
:::

::::example{#ex-loop view="row" level="easy" title="An inner loop up to i" adds="counting runs of a nested loop" depth="quick"}
How often does the innermost line run: for i = 1 to n, for j = 1 to i?

:::machine{#fig-triangle-loop spec="dm-09-triangle-loop" depth="quick"}
:::

:::step{why="Row i has i runs."}
$1 + 2 + \dots + n$
:::

:::answer
**n(n + 1)/2**
:::
::::

::::example{#ex-second view="row" level="medium" title="A sum of sums" adds="the count grows into a binomial" depth="quick"}
Work out 1 + (1 + 2) + (1 + 2 + 3) + … up to the n-th bracket.

:::machine{#fig-triangle-second spec="dm-09-triangle-second" depth="quick"}
:::

:::step{why="Column j holds j, and it stands in n − j + 1 rows."}
For n = 4: $4 \cdot 1 + 3 \cdot 2 + 2 \cdot 3 + 1 \cdot 4 = 20$
:::

:::answer
$\binom{n+2}{3}$, so **n(n + 1)(n + 2)/6**
:::
::::

::::example{#ex-powers view="row" level="medium" title="k times 2 to the k" adds="turning a hard row into easy columns" depth="quick"}
Work out 1·2 + 2·4 + 3·8 + … + n·2ⁿ.

:::machine{#fig-triangle-powers spec="dm-09-triangle-powers" depth="quick"}
:::

:::step{why="Each column is a geometric sum that ends in 2ⁿ."}
Column j gives $2^{n+1} - 2^j$.
:::

:::answer
**(n − 1) · 2ⁿ⁺¹ + 2**. For n = 4 that is 98.
:::
::::

::::example{#ex-halves view="row" level="gate" title="How large is H(n)?" adds="groups that double show the growth" depth="quick"}
Show that 1 + 1/2 + 1/3 + … passes every bound.

:::machine{#fig-halves spec="dm-09-halves" depth="quick"}
:::

:::step{why="Cut into groups of 1, 2, 4, 8, … terms. Each group adds at least 1/2 and at most 1."}
Doubling n adds about the same amount each time.
:::

:::answer
So H(n) grows like log n: **Θ(log n)**. It passes 10 only after 12366 terms.
:::
::::

::::example{#ex-steps-of-i view="row" level="gate" title="An inner loop in steps of i" adds="the harmonic sum inside a running time" depth="quick"}
How often does the innermost line run for n = 10: for i = 1 to n, for j = i to n in steps of i?

:::step{why="For each i, j runs through the multiples of i."}
$\lfloor 10/1 \rfloor + \lfloor 10/2 \rfloor + \dots + \lfloor 10/10 \rfloor$
:::

:::answer
$10 + 5 + 3 + 2 + 2 + 1 + 1 + 1 + 1 + 1 =$ **27**. In general about n · H(n), so Θ(n log n).
:::
::::

:::pyq{id="it-2004-it-34" view="row" title="A sum of harmonic numbers" tests="ex-harmonic" depth="quick"}
:::

:::note{#note-two-keys title="Three options of this question are right" depth="quick"}
B and C are printed with the same text, and D is equal to them, since (n + 1)H(n + 1) = (n + 1)H(n) + 1. The key names B.
:::

:::practice{id="nx-dm-09-03-q05" view="row" title="A sum of partial sums" depth="quick"}
:::
:::practice{id="nx-dm-09-03-q06" view="row" title="How often does it run?" depth="quick"}
:::

:::proof{#proof-harmonic-sum of="the sum of harmonic numbers" depth="deep"}
The term 1/k appears in $H_j$ for j = k, …, n, so it appears n + 1 − k times. Therefore
$\sum_{j=1}^{n} H_j = \sum_{k=1}^{n} \frac{n+1-k}{k} = (n+1)\sum_{k=1}^{n}\frac1k - \sum_{k=1}^{n} 1 = (n+1)H_n - n$.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Odd numbers: n². All numbers: n(n + 1)/2. Even: n(n + 1).
- Squares: n(n + 1)(2n + 1)/6. Cubes: the square of n(n + 1)/2.
- Equal steps: terms · (first + last)/2. Count the terms first.
- Telescoping: f(first) − f(last + 1). With a gap of 2, two pieces stay at each end.
- A sum of sums: add by columns. Term k counts n + 1 − k times.
- H(n) grows like log n, and the first n of them add up to (n + 1)H(n) − n.
:::

Next: [turn a counting question into a recurrence](lesson:forming-recurrences).
