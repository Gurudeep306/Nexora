---
id: lattices
subject: dm
chapter: posets-lattices
title: Is it a lattice?
order: 3
prerequisites: [posets, extremes-and-chains]
pyq_topics: [dm/posets]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is worked out by _checks/dm/ch06_lessons.py, ch06_tricks.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (dm/posets); every key derived again in _checks/dm/ch06_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, section 9.6, and Davey and Priestley, Introduction to Lattices and Order, chapter 2."
updated: "2026-12-23"
---

Two numbers have a gcd and an lcm. Two sets have an intersection and a union. A lattice is an order in which every
pair has such a partner on each side. GATE asks for the partner, or for the pair that has none.

## Bounds first

A **join** is found in two moves: light every element above both, then take the lowest of them. The lowest must lie under
**all** the others.

:::machine{#fig-bounds spec="dm-06-bounds" depth="quick"}
:::

:::definition{#lattice-def term="Join, meet, lattice" depth="quick"}
The **join** a ∨ b is the least upper bound (lub), the **meet** a ∧ b the greatest lower bound (glb). A poset is a
**lattice** when every two elements have both.
:::

All divisors of 12 form a lattice. {2, 3} just misses it: 2 and 3 have no upper bound at all.

## Join and meet of a pair

**Spot it:** “lub”, “glb”, “upper bounds of”, LCM and GCD as operations, or ∪ and ∩.

| Order | Join | Meet |
|---|---|---|
| all divisors of n, “divides” | lcm | gcd |
| all subsets, ⊆ | ∪ | ∩ |
| a total order | the larger one | the smaller one |

:::machine{#fig-two-lowest spec="dm-06-two-lowest" depth="quick"}
:::

::::example{#ex-bounds level="medium" title="Upper bounds without a lowest one" depth="quick"}
In $\{1, 2, 3, 12, 18, 36\}$ under “divides”, find the join and the meet of 2 and 3.

:::step{why="Look for numbers of the set that both 2 and 3 divide."}
Upper bounds: 12, 18 and 36.
:::

:::step{why="12 does not divide 18, and 18 does not divide 12."}
Neither of the two lowest ones lies under the other. No join.
:::

:::step{why="Only 1 divides both."}
The meet is 1.
:::

:::answer
**No join**; the meet is **1**. The lcm 6 is not in the set, so it cannot help.
:::
::::

:::trick{#trick-lcm title="lcm and gcd, if the set lets you" depth="quick"}
Under “divides” write down the lcm and the gcd at once. Then check that both are in the set.

- **Works when:** they are in the set. Then they are the join and the meet.
- **Fails when:** one is missing. The join may be another number, or none: in {1, 2, 3, 12} the join of 2 and 3 is 12, not 6.
- **Example:** in the divisors of 60: 12 ∨ 10 = 60 and 12 ∧ 10 = 2.
:::

:::trick{#trick-comparable title="Comparable? Then you are done" depth="quick"}
If a is below b, then a ∨ b = b and a ∧ b = a. Only pairs that cannot be compared need work.

- **Works when:** the two can be compared, in any poset.
- **Fails when:** they cannot. Then the join is a third element, or missing: 2 ∨ 3 is neither 2 nor 3.
- **Example:** in the divisors of 24: 4 ∨ 12 = 12 without any search.
:::

::::example{#ex-bounds-divisors view="row" level="easy" title="Divisors of 30" adds="join and meet are lcm and gcd" depth="quick"}
In the divisors of 30, find $6 \vee 10$, $6 \wedge 10$ and $5 \vee 30$.

:::step{why="All divisors are there, so use lcm and gcd."}
lcm(6, 10) = 30 and gcd(6, 10) = 2.
:::

:::step{why="5 divides 30, so the two can be compared."}
5 ∨ 30 = 30, the larger one.
:::

:::answer
**30**, **2** and **30**.
:::

:::machine{#mv-bounds-divisors spec="dm-06-ex-bounds-divisors" depth="quick"}
:::
::::

::::example{#ex-bounds-three view="row" level="medium" title="Bounds of three elements" adds="a set of any size can have a join" depth="quick"}
In the divisors of 36, find the join and the meet of $\{4, 6, 9\}$.

:::step{why="Take two of them, then join the result with the third."}
4 ∨ 6 = 12, and 12 ∨ 9 = 36.
:::

:::step{why="The same with the gcd."}
4 ∧ 6 = 2, and 2 ∧ 9 = 1.
:::

:::answer
**36** and **1**. The order of the three does not matter.
:::

:::machine{#mv-bounds-three spec="dm-06-ex-bounds-three" depth="quick"}
:::
::::

::::example{#ex-bounds-count view="row" level="medium" title="How many upper bounds?" adds="counting bounds of sets is counting free members" depth="quick"}
Among all subsets of $\{1, 2, 3, 4, 5\}$, how many upper bounds do $\{1\}$ and $\{2, 3\}$ have together? How many lower bounds?

:::step{why="An upper bound holds 1, 2 and 3. Members 4 and 5 are free."}
$2^2 = 4$ upper bounds, and the lowest is {1, 2, 3}.
:::

:::step{why="A lower bound is inside both sets, and they share nothing."}
The only lower bound is ∅.
:::

:::answer
**4** and **1**.
:::
::::

::::example{#ex-bounds-partitions view="row" level="gate" title="The join of two partitions" adds="joining partitions merges blocks that touch" depth="quick"}
Partitions of $\{a, b, c, d\}$ are ordered by “refines”. Find the join and the meet of $ab|c|d$ and $a|bc|d$.

:::step{why="A coarser partition keeps a with b, and also b with c."}
In the join a, b and c share one block, and d may stay alone: abc|d.
:::

:::step{why="Blocks of the meet lie inside a block of both."}
For the meet take the common parts of the blocks: a|b|c|d.
:::

:::answer
Join **abc|d**, meet **a|b|c|d**. The union of the two lists of pairs is not enough: (a, c) must be added.
:::

:::machine{#mv-bounds-partitions spec="dm-06-ex-bounds-partitions" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-52-b" view="row" title="Draw the lattice of subsets" tests="ex-bounds-divisors" depth="quick"}
:::
:::pyq{id="cse-1999-a-28" view="row" title="Every pair has lub and glb" tests="fig-bounds" depth="quick"}
:::
:::pyq{id="cse-1992-b-14-b" view="row" title="LCM and GCD on eight numbers" tests="trick-lcm" depth="quick"}
:::
:::practice{id="nx-dm-06-03-q01" view="row" title="A join that is not the lcm" depth="quick"}
:::

## Lattice or not?

**Spot it:** Hasse diagrams to sort, “which of these is a lattice?”, or “pairs to be added to make it a lattice”.

You are looking for **one** bad pair. Test only pairs that cannot be compared.

:::machine{#fig-pairs spec="dm-06-pairs" depth="quick"}
:::

**Rule:** a finite lattice always has a greatest and a least element. No single top or bottom: not a lattice.

::::example{#ex-crossed level="medium" title="The crossed square" depth="quick"}
0 is below a and b. Both a and b are below c, and both are below d. c and d are below 1. Is this a lattice?

:::step{why="There is one top and one bottom, so the quick test does not refuse it."}
Test the pair a, b.
:::

:::step{why="c and d are both above a and b, and cannot be compared."}
a and b have two lowest upper bounds, so no join.
:::

:::answer
**No.** c and d fail as well: they have no meet.
:::
::::

:::trick{#trick-crossed title="Hunt for the crossed square" depth="quick"}
Find two elements that are both joined to the same two elements above them. In the drawing the edges cross.

- **Works when:** neither pair can be compared, and nothing stands between the pairs.
- **Fails when:** a middle element is above a, b and below c, d. It is the join, and it can be a lattice.
- **Example:** a, b < c, d with all four edges drawn: a and b have no join.
:::

:::trick{#trick-top-meets title="Top plus meets is enough" depth="quick"}
With a greatest element, test only the meets. If every pair has a meet, all joins exist too.

- **Works when:** the poset is finite. The join is the meet of all common upper bounds.
- **Fails when:** it is infinite: with a, b under c₁ > c₂ > c₃ > … all meets can exist, but a ∨ b does not.
- **Example:** a family of sets with the whole set, closed under ∩, is a lattice.
:::

::::example{#ex-lattice-small view="row" level="easy" title="No top, no lattice" adds="the ends decide most small drawings" depth="quick"}
Which of these is a lattice under “divides”: $\{1, 2, 3, 6\}$, $\{1, 2, 3\}$, $\{2, 4, 8\}$?

:::step{why="2 and 3 have no upper bound in {1, 2, 3}."}
$\{1, 2, 3\}$ is out.
:::

:::step{why="A total order always is one. In the other set only 2 and 3 need a test: join 6, meet 1."}
$\{2, 4, 8\}$ is a lattice, and so is $\{1, 2, 3, 6\}$.
:::

:::answer
The **first** and the **third**.
:::

:::machine{#mv-lattice-small spec="dm-06-ex-lattice-small" depth="quick"}
:::
::::

::::example{#ex-lattice-middle view="row" level="medium" title="One point repairs the square" adds="an element in the middle takes over all four bounds" depth="quick"}
In the crossed square, put a new element x above a and b and below c and d. Is it a lattice now?

:::step{why="x is above a and b, and below every other upper bound of them."}
a ∨ b = x, and in the same way c ∧ d = x.
:::

:::answer
**Yes.** a ∨ b = c ∧ d = x, and all other pairs were fine.
:::

:::machine{#mv-lattice-middle spec="dm-06-ex-lattice-middle" depth="quick"}
:::
::::

::::example{#ex-lattice-sub view="row" level="medium" title="A lattice inside a lattice" adds="a subset can be a lattice and still no sublattice" depth="quick"}
$S = \{1, 2, 3, 12\}$ sits inside the lattice of all divisors of 12. Is $S$ a lattice? Is it a sublattice?

:::step{why="2 and 3 are the only pair to test. In S the only number above both is 12."}
2 ∨ 3 = 12 and 2 ∧ 3 = 1: a lattice.
:::

:::step{why="A sublattice must use the joins and meets of the large lattice."}
In the large lattice 2 ∨ 3 = 6, and 6 is not in $S$.
:::

:::answer
A **lattice**, but **not a sublattice**.
:::

:::machine{#mv-lattice-sub spec="dm-06-ex-lattice-sub" depth="quick"}
:::
::::

::::example{#ex-lattice-five view="row" level="gate" title="All lattices with five elements" adds="fix top and bottom, then arrange the rest" depth="quick"}
How many different Hasse diagrams of lattices with exactly five elements are there?

:::step{why="Every finite lattice has a top and a bottom."}
Between a top and a bottom stand three elements. Sort by their order.
:::

:::step{why="Three in a line; two in a line and one beside; one below two; two below one; three side by side."}
Each of the five gives a lattice.
:::

:::answer
**5**. For 1, 2, 3 and 4 elements there are 1, 1, 1 and 2.
:::

:::machine{#mv-lattice-five spec="dm-06-ex-lattice-five" depth="quick"}
:::
::::

::::example{#ex-lattice-pairs view="row" level="gate" title="The fewest pairs to add" adds="make two bounds comparable instead of adding a point" depth="quick"}
How many ordered pairs must be added to the relation of the crossed square (0, a, b, c, d, 1) to make it a lattice?

:::step{why="a and b have the two lowest upper bounds c and d."}
Put c below d: one pair (c, d).
:::

:::step{why="Everything below c is below d already, and all above d is above c."}
No other pair is forced.
:::

:::answer
**1**. Now a ∨ b = c, and c ∧ d = c.
:::

:::machine{#mv-lattice-pairs spec="dm-06-ex-lattice-pairs" depth="quick"}
:::
::::

:::machine{#try-nojoin spec="dm-06-nojoin" depth="quick"}
:::

:::pyq{id="cse-2017-2-cs-21" view="row" title="Pairs to add to a five-point order" tests="fig-pairs,ex-lattice-pairs" depth="quick"}
:::
:::pyq{id="it-2008-it-28" view="row" title="Four Hasse diagrams" tests="ex-crossed,trick-crossed" depth="quick"}
:::
:::pyq{id="cse-1994-a-2-9" view="row" title="All lattices with up to four elements" tests="ex-lattice-five" depth="quick"}
:::
:::practice{id="nx-dm-06-03-q02" view="row" title="Sort four sets of numbers" depth="quick"}
:::
:::practice{id="nx-dm-06-03-q03" view="row" title="True for every finite lattice" depth="quick"}
:::

## What must be added to make a lattice?

**Spot it:** “which sets must be included to make S a lattice”, or “complete lattice”.

Add nothing on suspicion. Let a pair ask: first the top, then each pair without a meet.

:::machine{#fig-complete spec="dm-06-complete" depth="quick"}
:::

**Rule:** a **complete** lattice has a join and a meet for every subset. Every finite lattice is complete.

::::example{#ex-complete level="medium" title="A family without a bottom" depth="quick"}
$S = \{\{a\}, \{b\}, \{a, b, c\}\}$, ordered by ⊆. What must be added to make $S$ a lattice?

:::step{why="{a, b, c} is above both others."}
The top is there, so test the meets.
:::

:::step{why="Nothing in S lies inside both {a} and {b}."}
Add ∅. Now their meet is ∅ and their join is {a, b, c}.
:::

:::answer
Only **∅**. The set {a, b} is **not** needed: a join does not have to be the union.
:::
::::

:::trap{#trap-union title="The join need not be the union" depth="quick"}
In a family of sets the join is the smallest **member of the family** that holds both sets. It can be larger than their union.
:::

:::trick{#trick-add title="Ends first, then crossed squares" depth="quick"}
Ask for a single top and a single bottom. Then look for a crossed square and give it one middle element. Stop when no pair complains.

- **Works when:** any lattice will do, with whatever joins the order gives.
- **Fails when:** ∪ and ∩ themselves must stay inside, as in “sublattice” or “closed under ∪ and ∩”. Then {a}, {b}, {a, b, c}, ∅ still needs {a, b}.
- **Example:** {a}, {b}: add ∅ and one top. Two sets are enough.
:::

::::example{#ex-complete-meet view="row" level="easy" title="Two sets under a top" adds="a missing meet asks for one set" depth="quick"}
$S = \{\{a, b\}, \{b, c\}, \{a, b, c\}\}$. Does it need $\{b\}$, or does ∅ do as well?

:::step{why="So far nothing in S lies inside both. The top is there already."}
The two smaller sets need a meet, and any one set inside both gives it.
:::

:::answer
One set, and **either** of the two works. If the options offer only one of them, that one is the answer.
:::

:::machine{#mv-complete-meet spec="dm-06-ex-complete-meet" depth="quick"}
:::
::::

::::example{#ex-complete-infinite view="row" level="medium" title="Lattices that are not complete" adds="pairs are not enough in an infinite lattice" depth="quick"}
Which of these are complete lattices: ℕ with ≤, the closed interval [0, 1] of real numbers, the subsets of ℕ?

:::step{why="In ℕ every pair has a join, but the set of all numbers has no upper bound."}
ℕ is a lattice, but not complete.
:::

:::step{why="Every set of reals in [0, 1] has a least upper bound there. The union of any family of subsets of ℕ is again one."}
[0, 1] and the subsets of ℕ are complete.
:::

:::answer
**[0, 1]** and the **subsets of ℕ**. An infinite lattice without a top is never complete.
:::
::::

::::example{#ex-complete-numbers view="row" level="medium" title="Numbers that must join" adds="the new element of a crossed square lies between" depth="quick"}
$\{2, 3, 12, 18\}$ under “divides”. What is the fewest numbers to add to make a lattice?

:::step{why="Above 12 and 18 nothing stands, below 2 and 3 nothing."}
A top such as 36 and a bottom, 1.
:::

:::step{why="2 and 3 both divide 12 and 18: a crossed square."}
A middle number is needed. Only 6 is a multiple of 2 and 3 that divides 12 and 18.
:::

:::answer
**3** numbers: 1, 6 and 36.
:::

:::machine{#mv-complete-numbers spec="dm-06-ex-complete-numbers" depth="quick"}
:::
::::

::::example{#ex-complete-sets view="row" level="gate" title="Necessary or just nice?" adds="reject an option that adds more than the pairs ask for" depth="quick"}
$S = \{\{1\}, \{2\}, \{1, 2, 3\}, \{1, 2, 4\}, \{1, 2, 3, 4\}\}$ is ordered by ⊆. Which sets are necessary and sufficient to make it a lattice: ∅ alone, or ∅ and {1, 2}?

:::step{why="{1} and {2} have no common lower bound."}
∅ is needed.
:::

:::step{why="{1, 2, 3} and {1, 2, 4} have the lower bounds {1}, {2} and ∅, without a highest one."}
{1, 2} is needed too, in the middle of a crossed square.
:::

:::answer
**∅ and {1, 2}**.
:::

:::machine{#mv-complete-sets spec="dm-06-ex-complete-sets" depth="quick"}
:::
::::

:::pyq{id="cse-2004-cs-73" view="row" title="Which sets complete the family?" tests="fig-complete,trick-add" depth="quick"}
:::
:::practice{id="nx-dm-06-03-q04" view="row" title="Complete a family of sets" depth="quick"}
:::

## Laws of join and meet

**Spot it:** “which identity holds in every lattice?”, or an expression with ∨ and ∧ to simplify.

One picture carries most laws: **a ∧ b is below a, and a is below a ∨ b**. So a ∨ (a ∧ b) joins a with something below a, and
gives a.

:::machine{#fig-law spec="dm-06-law" depth="quick"}
:::

**Rule:** $a \le b$, $a \vee b = b$ and $a \wedge b = a$ all say the same.

::::example{#ex-law level="medium" title="Simplify by position" depth="quick"}
Simplify $(x \wedge y) \vee (x \wedge (x \vee z))$ in any lattice.

:::step{why="x is below x ∨ z, so their meet is the lower one."}
$x \wedge (x \vee z) = x$.
:::

:::step{why="x ∧ y is below x, so their join is the upper one."}
$(x \wedge y) \vee x = x$.
:::

:::answer
**x**. No distributive law was used, and none is allowed here.
:::
::::

:::trick{#trick-dual title="Turn it upside down" depth="quick"}
Swap ∨ with ∧, ≤ with ≥, and top with bottom. From one true law you get a second one.

- **Works when:** the statement holds in **every** lattice.
- **Fails when:** it is about one lattice. In 0 < a < b, c < 1 the top is a join of two smaller elements, but 0 is not a meet of two larger ones.
- **Example:** x ∨ (x ∧ y) = x gives x ∧ (x ∨ y) = x.
:::

:::trick{#trick-two-lattices title="Try the pentagon and the diamond" depth="quick"}
Put middle elements for x, y, z into the two small lattices that break most false laws.

- **Works when:** a choice gives two different sides. Then the law is refuted.
- **Fails when:** you stop after one choice that agrees. With x = 0 the diamond agrees with the distributive law and still breaks it at a, b, c.
- **Example:** x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z) in the diamond: a against 0.
:::

::::example{#ex-law-absorb view="row" level="easy" title="Absorb twice" adds="the inner operation can vanish without being worked out" depth="quick"}
Simplify $x \wedge (x \vee (y \wedge z))$ and $x \vee (y \wedge x)$.

:::step{why="Whatever y ∧ z is, x is below x ∨ (y ∧ z)."}
$x \wedge (x \vee (y \wedge z)) = x$.
:::

:::step{why="y ∧ x is below x."}
$y \wedge x$ joined with x gives x as well.
:::

:::answer
**x** and **x**.
:::

:::machine{#mv-law-absorb spec="dm-06-ex-law-absorb" depth="quick"}
:::
::::

::::example{#ex-law-half view="row" level="medium" title="Half of the distributive law" adds="one direction holds in every lattice" depth="quick"}
Which sign fits in every lattice: $(x \wedge y) \vee (x \wedge z)\ \square\ x \wedge (y \vee z)$?

:::step{why="x ∧ y is below x, and below y, so also below y ∨ z. The same is true for x ∧ z."}
Both parts are below the right side, so their join is too.
:::

:::answer
**≤**. In some lattices the two sides are equal, in the diamond they are not.
:::

:::machine{#mv-law-half spec="dm-06-ex-law-half" depth="quick"}
:::
::::

::::example{#ex-law-monotone view="row" level="medium" title="Join the same thing to both" adds="joins and meets keep the order" depth="quick"}
In a lattice $a \le b$. What is always true for $a \vee c$ and $b \vee c$? Can they be equal although $a < b$?

:::step{why="b ∨ c is above b, so above a, and it is above c."}
$b \vee c$ is an upper bound of a and c, so $a \vee c \le b \vee c$.
:::

:::step{why="In the pentagon with a below b and c beside them, both joins are the top."}
The two joins can be equal.
:::

:::answer
$a \vee c \le b \vee c$, and equality is **possible**.
:::
::::

::::example{#ex-law-modular view="row" level="gate" title="When x is below z" adds="a law that only the pentagon breaks" depth="quick"}
Let $x \le z$. Does $x \vee (y \wedge z) = (x \vee y) \wedge z$ hold in every lattice?

:::step{why="Take the pentagon with x = a, z = b and y = c, where a is below b."}
Left: c ∧ b = 0, so a ∨ 0 = a.
:::

:::step{why="a ∨ c is the top."}
Right: 1 ∧ b = b.
:::

:::answer
**No**: a ≠ b. Only ≤ holds always. In the diamond the equality is true.
:::

:::machine{#mv-law-modular spec="dm-06-ex-law-modular" depth="quick"}
:::
::::

:::practice{id="nx-dm-06-03-q05" view="row" title="Laws of every lattice" depth="quick"}
:::
:::practice{id="nx-dm-06-03-q06" view="row" title="When join and meet agree" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Join: light all common upper bounds, take the one below all others. Two lowest ones: no join.
- All divisors: lcm and gcd. All subsets: ∪ and ∩.
- Lattice: every pair has a join and a meet. Test only pairs that cannot be compared.
- Finite: no single top or bottom, or a crossed square, means not a lattice.
- Finite with a top: if all meets exist, it is a lattice. Every finite lattice is complete.
- To complete a family: top, bottom, one middle element for each crossed square.
- $a \le b$ means $a \vee b = b$ and $a \wedge b = a$; $x \vee (x \wedge y) = x$.
:::

Next: [distributive, complemented and Boolean lattices](lesson:special-lattices)
