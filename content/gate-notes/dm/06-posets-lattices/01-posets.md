---
id: posets
subject: dm
chapter: posets-lattices
title: Partial orders and Hasse diagrams
order: 1
prerequisites: []
pyq_topics: [dm/posets]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is worked out by _checks/dm/ch06_lessons.py, ch06_tricks.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (dm/posets); every key derived again in _checks/dm/ch06_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, section 9.6."
updated: "2026-12-23"
---

Numbers stand in a line: of any two, one is smaller. Tasks, sets and divisors do not. Some pairs are ordered, and
some just cannot be compared. This lesson lets you test such an order, and draw it with as few edges as possible.

## An order with gaps

In this drawing a number stands below another when it divides it. Pick two and look for a path that only rises.

:::machine{#fig-path spec="dm-06-path" depth="quick"}
:::

2 is below 12, though no edge joins them. 4 and 6 cannot be compared, and that is allowed.

:::definition{#poset-def term="Partial order" depth="quick"}
A relation that is **reflexive**, **antisymmetric** and **transitive**. A set with such a relation is a **poset**. If any
two elements can be compared, it is a **total order**.
:::

“Divides” on the positive integers is one. “Less than” just misses it: 3 < 3 is false, so it is not reflexive.

## Is it a partial order?

**Spot it:** “which of these relations is a partial order?”, “partial order but not a total order”, or “prove that R is a partial order”.

Test in the order in which relations fail fastest:

1. **Loops.** Is every element related to itself?
2. **Two-way pairs.** Can a R b and b R a both hold for two different elements?
3. **Shortcuts.** From a R b and b R c, does a R c follow?

:::machine{#fig-test spec="dm-06-test" depth="quick"}
:::

::::example{#ex-test-power level="medium" title="Is one number a power of the other?" depth="quick"}
On the positive integers let $a\,R\,b$ mean $b = a^k$ for some positive integer $k$. Is $R$ a partial order?

:::step{why="Take k = 1."}
$a = a^1$, so every element has its loop.
:::

:::step{why="From b = aᵏ and a = bᵐ we get a = a to the power km."}
Then $a = 1$ or $km = 1$. In both cases $a = b$, so no two-way pair exists.
:::

:::step{why="Powers of powers are powers."}
$b = a^k$ and $c = b^m$ give $c = a^{km}$.
:::

:::answer
**Yes.** It is not total: 2 and 3 are not powers of each other.
:::
::::

:::trap{#trap-strict title="< is not a partial order" depth="quick"}
GATE wants the loops. A relation such as <, ⊂ or “is an ancestor of” passes the other two tests and still fails.
:::

:::trick{#trick-loops-first title="Put the same element on both sides" depth="quick"}
Write a R a and read it aloud. If it is false for one element, both “partial order” and “equivalence relation” are gone.

- **Works when:** the options are about partial orders or equivalence relations.
- **Fails when:** a R a is true. That proves nothing yet: |a − b| ≤ 1 has all loops, but 1, 2, 3 breaks transitivity.
- **Example:** (x, y) R (u, v) if x + 1 ≤ u: with u = x it is false, so it is neither.
:::

:::trick{#trick-circle title="Look for a circle" depth="quick"}
Draw the arrows. A circle through two or more elements means: no partial order.

- **Works when:** you want to refute. Transitivity turns a circle into a two-way pair.
- **Fails when:** there is no circle. Loops or shortcuts can still be missing: aa, bb, cc, ab, bc has no circle and no ac.
- **Example:** a R b, b R c, c R a can never be part of a partial order.
:::

::::example{#ex-test-missing view="row" level="easy" title="What is missing?" adds="adding one shortcut can repair a relation" depth="quick"}
$R = \{(1,1), (2,2), (3,3), (1,2), (2,3)\}$. How many pairs must be added to make it a partial order?

:::step{why="All loops are there, and no pair stands both ways."}
Only the shortcuts are left to test.
:::

:::step{why="1 R 2 and 2 R 3 need 1 R 3."}
Add (1, 3). It creates no new missing shortcut.
:::

:::answer
**1** pair.
:::

:::machine{#mv-test-missing spec="dm-06-ex-test-missing" depth="quick"}
:::
::::

::::example{#ex-test-minus view="row" level="medium" title="Divides, with negative numbers" adds="the same rule on a larger set can stop being an order" depth="quick"}
Is “divides” a partial order on $\{-2, -1, 1, 2\}$?

:::step{why="Every one of them divides itself, and divides is always transitive."}
Reflexive and transitive: two tests are passed.
:::

:::step{why="2 = (−1)(−2) and −2 = (−1)(2)."}
2 divides −2, and −2 divides 2.
:::

:::answer
**No.** It is not antisymmetric. On positive integers it is a partial order: always read the set in the question.
:::

:::machine{#mv-test-minus spec="dm-06-ex-test-minus" depth="quick"}
:::
::::

::::example{#ex-test-classes view="row" level="medium" title="Shrink the circles" adds="a reflexive and transitive relation orders its classes" depth="quick"}
In a road map with one-way roads, let $a \le b$ mean “b can be reached from a”. Is this a partial order on the towns?

:::step{why="You can stay where you are, and two trips make one trip."}
The relation is reflexive and transitive.
:::

:::step{why="On a round trip two towns reach each other."}
Antisymmetry fails on every circle.
:::

:::answer
**Not on the towns.** But put towns that reach each other into one class. The classes are partially ordered.
:::

:::machine{#mv-collapse spec="dm-06-ex-collapse" depth="quick"}
:::
::::

::::example{#ex-test-two view="row" level="gate" title="Two orders put together" adds="what survives when orders are combined" depth="quick"}
$R$ and $S$ are partial orders on the same set. Which of $R \cap S$, $R \cup S$ and $R^{-1}$ are always partial orders?

:::step{why="Each of the three tests asks for pairs that are in both, or forbids a pair that is in both."}
$R \cap S$ passes all three.
:::

:::step{why="All arrows turn round, so nothing changes in the tests."}
$R^{-1}$ passes as well.
:::

:::step{why="R may have (a, b) and S may have (b, a)."}
$R \cup S$ can have a two-way pair.
:::

:::answer
$R \cap S$ and $R^{-1}$ always; $R \cup S$ not always.
:::

:::machine{#mv-union spec="dm-06-ex-union" depth="quick"}
:::
::::

::::example{#ex-test-count view="row" level="gate" title="How many partial orders?" adds="count orders by their shapes" depth="quick"}
How many partial orders are there on the set $\{a, b, c\}$?

:::step{why="Sort by the shape of the drawing."}
No pair: 1. One pair: $3 \cdot 2 = 6$. One element below two others: 3. One above two others: 3. A chain: $3! = 6$.
:::

:::answer
$1 + 6 + 3 + 3 + 6 =$ **19**. For 1, 2 and 4 elements the numbers are 1, 3 and 219; no simple formula is known.
:::
::::

:::pyq{id="cse-2006-cs-4" view="row" title="One part grows, the other shrinks" tests="trick-loops-first,fig-test" depth="quick"}
:::
:::pyq{id="cse-1997-b-58-b" view="row" title="An order on classes" tests="ex-test-classes" depth="quick"}
:::
:::pyq{id="cse-1993-ii-a-8-5" view="row" title="Less than, on the real numbers" tests="trap-strict" depth="quick"}
:::
:::practice{id="nx-dm-06-01-q01" view="row" title="Which are partial orders?" depth="quick"}
:::
:::practice{id="nx-dm-06-01-q02" view="row" title="Orders that contain a given pair" depth="quick"}
:::

## Draw the Hasse diagram

**Spot it:** “number of edges in the Hasse diagram”, “draw the poset diagram”, or four drawings to choose from.

Two kinds of pairs are always there, so we do not draw them: loops, and shortcuts over a third element. What is left
rises from smaller to larger, so arrowheads go too.

:::machine{#fig-hasse spec="dm-06-hasse" depth="quick"}
:::

**Rule:** draw a to b exactly when a is below b and nothing stands between them.

::::example{#ex-hasse level="medium" title="Seven numbers under “divides”" depth="quick"}
How many edges has the Hasse diagram of $\{2, 4, 5, 10, 12, 20, 25\}$?

:::step{why="Start with the smallest and keep multiples that are not multiples of a kept one."}
2: keep 4 and 10. 12 and 20 are multiples of 4, so they drop out.
:::

:::step{why="Taking the smallest first makes sure that a shortcut is met after the edges it uses."}
4: keep 12 and 20. 5: keep 10 and 25, not 20. 10: keep 20.
:::

:::answer
$2 + 2 + 2 + 1 =$ **7** edges.
:::
::::

:::trick{#trick-prime-step title="One prime at a time" depth="quick"}
In the divisors of n, each edge multiplies by one prime. For $n = p^a q^b$ count $a(b+1) + b(a+1)$.

- **Works when:** the set holds **all** divisors of n.
- **Fails when:** numbers are left out. In {2, 3, 12} the edge from 2 to 12 multiplies by 6.
- **Example:** 12 = 2²·3: 2·2 + 1·3 = 7 edges.
:::

:::trick{#trick-keep-smallest title="Keep a multiple only if it is new" depth="quick"}
List the elements above x, smallest first. Keep one only if it is not above a kept one. The kept ones are the edges at x.

- **Works when:** you go through them so that smaller ones come first.
- **Fails when:** you start with a large one. Keeping 12 above 2 before you see 4 gives a wrong edge.
- **Example:** above 2 in {2, 4, 6, 8, 12}: keep 4 and 6, drop 8 and 12.
:::

::::example{#ex-hasse-chain view="row" level="easy" title="Powers of two" adds="a total order has one edge fewer than elements" depth="quick"}
How many edges has the Hasse diagram of $\{1, 2, 4, 8, 16\}$ under “divides”, and how many ordered pairs has the relation?

:::step{why="Each one divides the next, so this is one line."}
4 edges.
:::

:::step{why="Loops and shortcuts are in the relation, though not in the drawing."}
5 loops and $\binom{5}{2} = 10$ other pairs.
:::

:::answer
**4** edges, **15** pairs.
:::

:::machine{#mv-hasse-chain spec="dm-06-ex-hasse-chain" depth="quick"}
:::
::::

::::example{#ex-hasse-back view="row" level="medium" title="From the drawing back to the pairs" adds="count rising paths' ends, not edges" depth="quick"}
A Hasse diagram has the edges a–c, b–c, c–d and c–e, each rising from the first to the second. How many ordered pairs are in the relation?

:::step{why="Every element is related to itself."}
5 loops.
:::

:::step{why="From a you reach c, d and e; the same from b. From c you reach d and e."}
$3 + 3 + 2 = 8$ more.
:::

:::answer
**13** pairs, from 4 edges.
:::

:::machine{#mv-hasse-back spec="dm-06-ex-hasse-back" depth="quick"}
:::
::::

::::example{#ex-hasse-sets view="row" level="medium" title="All subsets" adds="in a power set each edge adds one member" depth="quick"}
How many edges has the Hasse diagram of all subsets of an $n$-element set under ⊆? Find it for $n = 3$ and $n = 4$.

:::step{why="From a set, an edge adds one of the members that are missing."}
Each member can be the added one, with any subset of the other $n - 1$ below it.
:::

:::answer
$n \cdot 2^{n-1}$: **12** for $n = 3$ and **32** for $n = 4$.
:::

:::machine{#mv-hasse-sets spec="dm-06-ex-hasse-sets" depth="quick"}
:::
::::

::::example{#ex-hasse-most view="row" level="gate" title="As many edges as possible" adds="a Hasse diagram never holds a triangle" depth="quick"}
A poset has 6 elements. At most how many edges can its Hasse diagram have?

:::step{why="In a triangle one edge would be the shortcut of the other two."}
So the drawing is a graph without triangles, and that has at most $\lfloor n^2/4 \rfloor$ edges.
:::

:::step{why="Put three elements below three others."}
All $3 \cdot 3$ edges stay, because nothing stands between.
:::

:::answer
**9** edges.
:::

:::machine{#mv-hasse-most spec="dm-06-ex-hasse-most" depth="quick"}
:::
::::

::::example{#ex-hasse-shapes view="row" level="gate" title="Shapes with three elements" adds="count drawings, not named orders" depth="quick"}
How many different Hasse diagrams are there for posets with 3 elements, if the names do not matter?

:::step{why="Sort by the number of pairs in the relation, loops left out."}
0 pairs: three separate points. 1 pair: one edge and a point.
:::

:::step{why="Two pairs may share the lower or the upper element. If one ends where the other starts, a third pair follows."}
2 pairs: one below two, or two below one. 3 pairs: a line.
:::

:::answer
**5** drawings. With names they stand for $1 + 6 + 3 + 3 + 6 = 19$ orders.
:::

:::machine{#mv-hasse-shapes spec="dm-06-ex-hasse-shapes" depth="quick"}
:::
::::

:::machine{#try-keep spec="dm-06-keep" depth="quick"}
:::

:::pyq{id="cse-1996-a-2" view="row" title="Edges for five numbers" tests="ex-hasse,trick-keep-smallest" depth="quick"}
:::
:::practice{id="nx-dm-06-01-q03" view="row" title="Edges for all divisors of 60" depth="quick"}
:::
:::practice{id="nx-dm-06-01-q04" view="row" title="What a missing edge tells you" depth="quick"}
:::

## Orders on pairs, digits and partitions

**Spot it:** the elements are pairs, numbers seen as digits, functions, or partitions, and the rule compares them part by part.

“Both parts must agree” gives a **partial** order. “The first difference decides”, as in a dictionary, gives a **total** one.

:::machine{#fig-product spec="dm-06-product" depth="quick"}
:::

::::example{#ex-digits level="medium" title="Digit by digit" depth="quick"}
Let $a \preceq b$ when no digit of $a$ is larger than the digit of $b$ at the same place. How many $a$ satisfy $a \preceq 352$?

:::step{why="Shorter numbers get zeros in front, so a has three places."}
The places are chosen one by one, without looking at each other.
:::

:::step{why="At each place any digit from 0 up to the digit of 352."}
4 choices, 6 choices, 3 choices.
:::

:::answer
$4 \cdot 6 \cdot 3 =$ **72**. Far fewer than the 353 numbers from 0 to 352.
:::
::::

:::trick{#trick-one-bad-place title="One bad place is enough" depth="quick"}
Write the two one under the other and hunt for a single place with the wrong sign. Then stop.

- **Works when:** the rule wants **every** part to agree: pairs, digits, functions, subsets.
- **Fails when:** the first difference decides. In a dictionary (1, 2) comes before (2, 0), although 2 > 0.
- **Example:** 2413 and 1999: 2 > 1 at the first place, so 2413 is not below 1999 digit by digit.
:::

::::example{#ex-digits-two view="row" level="easy" title="Larger number, still not above" adds="numbers in order need not have their digits in order" depth="quick"}
In the digit order, is 145 below 265? Is 145 below 1000?

:::step{why="5 ≤ 5, 4 ≤ 6, 1 ≤ 2."}
145 is below 265.
:::

:::step{why="Write 0145 under 1000: the last digit 5 stands against 0."}
145 is not below 1000.
:::

:::answer
**Yes** and **no**.
:::

:::machine{#mv-digits spec="dm-06-ex-digits" depth="quick"}
:::
::::

::::example{#ex-pairs-count view="row" level="medium" title="How many comparable pairs?" adds="pairs in a product order multiply" depth="quick"}
On $\{0, 1, 2\}^2$ let $(x, y) \le (u, v)$ when $x \le u$ and $y \le v$. How many ordered pairs of elements are in this relation? And in the dictionary order?

:::step{why="x ≤ u has 6 solutions in {0, 1, 2}, and y ≤ v has 6 more, chosen freely."}
Both parts must agree: $6 \cdot 6 = 36$ pairs.
:::

:::step{why="The dictionary order is total on 9 elements."}
In the dictionary order: 9 loops and $\binom{9}{2} = 36$ others.
:::

:::answer
**36** and **45**.
:::

:::machine{#mv-pairs-words spec="dm-06-ex-pairs" depth="quick"}
:::
::::

::::example{#ex-refine view="row" level="medium" title="Finer below coarser" adds="refining is an order on partitions" depth="quick"}
A partition $P$ refines $Q$ when every block of $P$ lies inside a block of $Q$. Draw all partitions of $\{a, b, c\}$ in this order.

:::step{why="Single elements fit into any blocks, and any block fits into the whole set."}
a|b|c is the least one, abc the greatest.
:::

:::step{why="The block ab of ab|c fits into no block of ac|b."}
The three partitions with two blocks cannot be compared.
:::

:::answer
5 partitions and **6** edges.
:::

:::machine{#mv-refine spec="dm-06-ex-refine" depth="quick"}
:::
::::

::::example{#ex-mixed view="row" level="gate" title="One sign turned round" adds="mixing ≤ and ≥ still gives an order" depth="quick"}
On pairs of integers let $(x, y)\,R\,(u, v)$ when $x \le u$ and $y \ge v$. Which kind of relation is it?

:::step{why="Both signs allow equality."}
$R$ is reflexive.
:::

:::step{why="Both ways at once give x = u and y = v. Each sign is transitive by itself."}
$R$ is antisymmetric and transitive.
:::

:::step{why="Compare (0, 0) with (1, 1): x grows, but y does not shrink."}
$R$ is not total.
:::

:::answer
A **partial order that is not total**. With < and > in place of ≤ and ≥ the loops are gone, and it is no partial order.
:::
::::

:::pyq{id="cse-2007-cs-26" view="row" title="Four partitions, four drawings" tests="ex-refine" depth="quick"}
:::
:::pyq{id="it-2007-cs-23" view="row" title="A recursive rule on digits" tests="ex-digits,trick-one-bad-place" depth="quick"}
:::
:::pyq{id="cse-1998-b-63-c" view="row" title="Draw four partitions" tests="ex-refine" depth="quick"}
:::
:::practice{id="nx-dm-06-01-q05" view="row" title="Between two pairs" depth="quick"}
:::
:::practice{id="nx-dm-06-01-q06" view="row" title="Order on functions" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Partial order: loops everywhere, no two-way pair, every shortcut there.
- Test a R a first. <, ⊂ and “ancestor of” fail there.
- Intersections and inverses of orders are orders; unions need not be.
- Hasse diagram: drop loops and shortcuts, put smaller elements lower.
- Edges: all divisors of $p^aq^b$ have $a(b+1) + b(a+1)$; all subsets of $n$ things have $n2^{n-1}$.
- Compare in every part: partial. First difference decides: total.
- Partitions: finer ones stand below coarser ones.
:::

Next: [minimal, greatest, chains and total orders](lesson:extremes-and-chains)
