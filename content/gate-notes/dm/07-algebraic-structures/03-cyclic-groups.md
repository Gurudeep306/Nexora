---
id: cyclic-groups
subject: dm
chapter: algebraic-structures
title: Orders, generators and cyclic groups
order: 3
prerequisites: [groups]
pyq_topics: [dm/groups]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every order, generator and group is worked out by _checks/dm/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (dm/groups); every key derived again in _checks/dm/ch07_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, and Judson, Abstract Algebra: Theory and Applications."
updated: "2026-12-23"
---

Take one element and apply it again and again. In a finite group the powers must come back to e. How long that takes is
the **order** of the element, and it answers most questions about small groups.

## Find the generators

**Spot it:** “which elements are generators?”, “the order of the element”, or a table with the word **cyclic**.

The order |a| is the smallest k ≥ 1 with aᵏ = e. If the powers of a reach every element, a is a **generator** and
the group is **cyclic**.

:::machine{#fig-jump spec="dm-07-jump" depth="quick"}
:::

**Rule:** in ℤₙ under + the order of a is n ÷ gcd(a, n).

::::example{#ex-generators level="medium" title="ℤ₂₀ under addition" depth="quick"}
What is the order of 8, and how many generators are there?

:::step{why="gcd(8, 20) = 4."}
8 has order 20 ÷ 4 = 5.
:::

:::step{why="A generator has order 20, so it shares no factor with 20."}
1, 3, 7, 9, 11, 13, 17, 19.
:::

:::answer
Order **5**, and **8 generators**. The count is written φ(20).
:::
::::

:::trick{#trick-coprime title="Generators share no factor with n" depth="quick"}
φ(n) counts them. Multiply n by (1 − 1/p) for each prime p that divides n.
- **Works when:** the group is ℤₙ under +, or any cyclic group written as powers g⁰, g¹, …
- **Fails when:** the operation is ×. In ℤ₇* the number 2 shares no factor with 7, but its order is only 3.
- **Example:** φ(60) = 60 · 1/2 · 2/3 · 4/5 = 16.
:::

:::trick{#trick-square-test title="Four elements: just square" depth="quick"}
In a group of order 4, x is a generator exactly when x ∘ x ≠ e. Read the diagonal of the table.
- **Works when:** the group has 4 elements.
- **Fails when:** it has 6. There x² ≠ e is also true for an element of order 3.
- **Example:** if only c and d have a square that is not e, they are the generators.
:::

:::machine{#fig-generators spec="dm-07-generators" depth="quick"}
:::

::::example{#ex-generators-eight view="row" level="easy" title="Jump by 8 on 12 places" adds="a shared factor shortens the walk" depth="quick"}
What is the order of 8 in ℤ₁₂?

:::machine{#fig-jump-eight spec="dm-07-jump-eight" depth="quick"}
:::

:::step{why="gcd(8, 12) = 4, so only every fourth place is met."}
8, 4, 0.
:::

:::answer
12 ÷ 4 = **3**.
:::
::::

::::example{#ex-generators-table view="row" level="medium" title="A table without numbers" adds="the identity may stand anywhere" depth="quick"}
Find the generators of the group with this table.

:::machine{#fig-orders-table spec="dm-07-orders-table" depth="quick"}
:::

:::step{why="First find the identity: the row that copies the headings."}
It is r.
:::

:::step{why="Now square: p ∘ p = r, but q ∘ q = p and s ∘ s = p."}
Only q and s go on past the second power.
:::

:::answer
**q and s.** Generators come as inverse pairs.
:::
::::

::::example{#ex-generators-nine view="row" level="medium" title="ℤ₉* under ×" adds="one generator gives all the others" depth="quick"}
Which elements of {1, 2, 4, 5, 7, 8} generate it?

:::machine{#fig-orders-nine spec="dm-07-orders-nine" depth="quick"}
:::

:::step{why="2, 4, 8, 7, 5, 1: the powers of 2 reach all six."}
2 is a generator, and the group works like ℤ₆.
:::

:::step{why="2ᵏ is a generator when k shares no factor with 6."}
k = 1 and 5: 2¹ = 2 and 2⁵ = 5.
:::

:::answer
**2 and 5.**
:::
::::

::::example{#ex-generators-none view="row" level="medium" title="ℤ₈* under ×" adds="a group can have no generator" depth="quick"}
Is {1, 3, 5, 7} cyclic?

:::machine{#fig-orders-eight spec="dm-07-orders-eight" depth="quick"}
:::

:::step{why="Every square is 1."}
No order is above 2, and order 4 would be needed.
:::

:::answer
**No.**
:::
::::

::::example{#ex-generators-order view="row" level="gate" title="Elements of a chosen order" adds="count by φ of the order" depth="quick"}
How many elements of ℤ₂₄ have order 8?

:::step{why="n ÷ gcd(a, 24) = 8 means gcd(a, 24) = 3."}
a = 3k, where k is below 8 and odd: 3, 9, 15, 21.
:::

:::answer
**4 = φ(8).** A cyclic group has φ(d) elements of order d, for each d that divides n.
:::
::::

:::pyq{id="cse-2009-cs-22" view="row" title="Read the generators" tests="ex-generators-table" depth="quick"}
:::
:::practice{id="nx-dm-07-03-q01" view="row" title="Elements of order 10" depth="quick"}
:::
:::practice{id="nx-dm-07-03-q02" view="row" title="One order in ℤ₄₈" depth="quick"}
:::

## Which groups of this order exist?

**Spot it:** “how many non-isomorphic abelian groups of order n?”, or “are these two groups isomorphic?”

Two groups are **isomorphic** when one is the other with new names. Renaming keeps every order. So first compare how
many elements have each order.

:::machine{#fig-compare spec="dm-07-compare" depth="quick"}
:::

**Rule:** each finite abelian group is a product of cyclic groups of prime-power order, in one way only.

::::example{#ex-groups level="medium" title="Abelian groups of order 36" depth="quick"}
How many are there?

:::step{why="36 = 2² × 3². Each prime works alone."}
Exponent 2 splits as 2 or 1 + 1.
:::

:::step{why="2² gives ℤ₄ or ℤ₂ × ℤ₂. 3² gives ℤ₉ or ℤ₃ × ℤ₃."}
Choose one from each.
:::

:::answer
2 × 2 = **4**.
:::
::::

:::trick{#trick-split-exponents title="Split each exponent into a sum" depth="quick"}
The ways to write 1, 2, 3, 4, 5 as a sum are 1, 2, 3, 5, 7. Multiply over the primes.
- **Works when:** only abelian groups are counted.
- **Fails when:** all groups are asked. Order 8 has 3 abelian groups, but 5 groups.
- **Example:** 16 = 2⁴ gives 5, and 72 = 2³ × 3² gives 3 × 2 = 6.
:::

:::trick{#trick-compare-orders title="Compare orders to refuse" depth="quick"}
Count the elements with x² = e, or look for the largest order.
- **Works when:** the counts differ. Then the groups are not isomorphic.
- **Fails when:** the counts agree. For 27 elements, two different groups have 26 elements of order 3 each.
- **Example:** ℤ₆ has an element of order 6, S₃ has none.
:::

::::example{#ex-groups-six view="row" level="easy" title="ℤ₆ and ℤ₂ × ℤ₃" adds="coprime sizes melt into one cycle" depth="quick"}
Are they the same group?

:::machine{#fig-compare-six spec="dm-07-compare-six" depth="quick"}
:::

:::step{why="(1, 1) comes home when both parts do: after lcm(2, 3) steps."}
Order 6: a generator.
:::

:::answer
**Yes.** ℤₘ × ℤₙ is cyclic exactly when gcd(m, n) = 1.
:::
::::

::::example{#ex-groups-split view="row" level="medium" title="Orders 72, 8 and 30" adds="one count for each way to split" depth="quick"}
Count the abelian groups of these orders.

:::machine{#fig-abelian spec="dm-07-abelian" depth="quick"}
:::

:::step{why="72 = 2³ × 3², 8 = 2³, 30 = 2 × 3 × 5."}
3 × 2, then 3, then 1 × 1 × 1.
:::

:::answer
**6, 3 and 1.** With every exponent 1, the only abelian group is ℤₙ.
:::
::::

::::example{#ex-groups-units view="row" level="medium" title="ℤ₈* and ℤ₅*" adds="× can be + in disguise" depth="quick"}
Which known groups are they?

:::machine{#fig-compare-unit spec="dm-07-compare-unit" depth="quick"}
:::

:::step{why="Both have 4 elements. In ℤ₈* every square is 1. In ℤ₅* the powers of 2 are 2, 4, 3, 1."}
No generator, and one generator.
:::

:::answer
ℤ₈* is **ℤ₂ × ℤ₂**, and ℤ₅* is **ℤ₄**.
:::
::::

::::example{#ex-groups-eight view="row" level="gate" title="Two groups of order 8" adds="not abelian does not mean the same" depth="quick"}
Compare the moves of a square with the group {±1, ±i, ±j, ±k}, where i² = j² = k² = −1.

:::machine{#fig-compare-eight spec="dm-07-compare-eight" depth="quick"}
:::

:::step{why="Count the elements of order 4."}
2 for the square: its quarter turns. 6 in the other: ±i, ±j, ±k.
:::

:::answer
**Not isomorphic**, though both have 8 elements and neither is abelian.
:::
::::

::::example{#ex-groups-largest view="row" level="gate" title="The largest order in a product" adds="lcm, not product" depth="quick"}
What is the largest order of an element of ℤ₄ × ℤ₆?

:::step{why="(x, y) comes home when both parts are home."}
Its order is the lcm of the two orders.
:::

:::step{why="The orders divide 4 and 6."}
The largest is lcm(4, 6) = 12.
:::

:::answer
**12**, not 24. So this group is not cyclic.
:::
::::

:::pyq{id="cse-2007-cs-21" view="row" title="Abelian groups of order 4" tests="ex-groups" depth="quick"}
:::
:::practice{id="nx-dm-07-03-q03" view="row" title="Order 400" depth="quick"}
:::
:::practice{id="nx-dm-07-03-q04" view="row" title="Which pairs are the same?" depth="quick"}
:::

## A group from its generators and rules

**Spot it:** “every element is a product of x's and y's”, some equations, and “the maximum number of elements”.

Write words. Shorten each one with the rules. Count when no new word appears.

:::machine{#fig-words spec="dm-07-words" depth="quick"}
:::

::::example{#ex-words level="medium" title="a³ = b² = e and ab = ba" depth="quick"}
At most how many elements?

:::step{why="ab = ba lets every a move to the front."}
Each word becomes aⁱbʲ.
:::

:::step{why="a³ = e and b² = e cut the exponents."}
i is 0, 1, 2 and j is 0, 1.
:::

:::answer
**6.** ℤ₃ × ℤ₂ really has that many.
:::
::::

:::trick{#trick-sort-letters title="Sort the letters, multiply the orders" depth="quick"}
If a rule lets b pass a, every word is aⁱbʲ. The maximum is |a| × |b|.
- **Works when:** a rule changes ba into some aᵏb.
- **Fails when:** no rule moves b past a. a² = b² = e alone allows abab… without end.
- **Example:** a⁴ = b² = e with ba = a³b gives 8.
:::

:::trick{#trick-two-flips title="Two own inverses give 2m" depth="quick"}
x² = y² = e and (xy)ᵐ = e give at most 2m elements: the moves of a polygon with m corners.
- **Works when:** both x and y are their own inverse.
- **Fails when:** one is not. x² = y³ = (xy)³ = e allows 12 elements, not 6.
- **Example:** m = 3 gives 6: the triangle.
:::

:::trap{#trap-maximum title="Maximum, not exact" depth="quick"}
x = y = e satisfies all these rules too. So the rules give an upper limit, and one group that reaches it is the answer.
:::

::::example{#ex-words-sort view="row" level="easy" title="Shorten babab" adds="a word is only a sum of exponents here" depth="quick"}
a³ = b² = e and ab = ba. What is babab?

:::machine{#fig-sort spec="dm-07-sort" depth="quick"}
:::

:::step{why="Two a's and three b's."}
a²b³
:::

:::answer
b³ = b, so it is **a²b**.
:::
::::

::::example{#ex-words-square view="row" level="medium" title="(xy)⁴ = e" adds="a longer round of words" depth="quick"}
x² = y² = e and (xy)⁴ = e. At most how many elements?

:::machine{#fig-words-four spec="dm-07-words-four" depth="quick"}
:::

:::step{why="Words must alternate, since xx and yy vanish."}
xyxy = yxyx, so longer words turn back into shorter ones.
:::

:::answer
2 × 4 = **8**.
:::
::::

::::example{#ex-words-collapse view="row" level="medium" title="a⁴ = e and a⁶ = e" adds="two rules on one letter combine" depth="quick"}
What is the largest possible order of a?

:::step{why="If aᵐ = e and aⁿ = e, then a to the gcd is e as well."}
a² = a⁶ · (a⁴)⁻¹ = e
:::

:::answer
**2 = gcd(4, 6).**
:::
::::

::::example{#ex-words-turn view="row" level="gate" title="ba = a⁻¹b" adds="a rule that changes the letter it moves" depth="quick"}
a⁴ = b² = e and ba = a⁻¹b. At most how many elements, and what is baab?

:::machine{#fig-sort-turn spec="dm-07-sort-turn" depth="quick"}
:::

:::step{why="Each pass of b over an a turns a into a⁻¹."}
baab = a⁻²bb = a⁻²
:::

:::step{why="a⁻² = a², and all words still sort into aⁱbʲ."}
4 choices for i and 2 for j.
:::

:::answer
**8 elements**, and baab = **a²**.
:::
::::

:::pyq{id="cse-2014-3-cs-50" view="row" title="x² = y² = (xy)² = e" tests="ex-words-square" depth="quick"}
:::
:::practice{id="nx-dm-07-03-q05" view="row" title="(xy)⁵ = e" depth="quick"}
:::

:::proof{#proof-order of="“the order of a in ℤₙ is n ÷ gcd(a, n)”" depth="deep"}
Let d = gcd(a, n), a = da′ and n = dn′, where a′ and n′ share no factor. k·a is a multiple of n exactly when k·a′ is
a multiple of n′, and that means n′ divides k. The smallest such k is n′ = n ÷ d.
:::

:::summary{#summary title="On one screen" depth="quick"}
- |a| is the first power that gives e. A generator has order |G|.
- In ℤₙ: |a| = n ÷ gcd(a, n), and φ(n) generators.
- A cyclic group has φ(d) elements of order d.
- Abelian groups of order n: split each exponent, multiply the counts.
- ℤₘ × ℤₙ is cyclic exactly when gcd(m, n) = 1. Orders combine by lcm.
- Generators and rules: sort the words, then count what is left.
:::

Next: [subgroups and Lagrange](lesson:subgroups-lagrange).
