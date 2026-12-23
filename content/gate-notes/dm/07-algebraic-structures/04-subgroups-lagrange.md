---
id: subgroups-lagrange
subject: dm
chapter: algebraic-structures
title: Subgroups, cosets and Lagrange
order: 4
prerequisites: [cyclic-groups]
pyq_topics: [dm/groups]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every subgroup, coset and class is worked out by _checks/dm/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (dm/groups); every key derived again in _checks/dm/ch07_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, and Judson, Abstract Algebra: Theory and Applications."
updated: "2026-12-23"
---

A **subgroup** H of G is a part of G that is a group by itself, with the same operation. Shift it around, and equal copies
cover the whole group. This one picture gives Lagrange's theorem.

## Possible sizes of a subgroup

**Spot it:** “a group with 84 elements”, then “the size of a largest proper subgroup”.

**Lagrange:** in a finite group, |H| divides |G|. The powers of one element form a subgroup too, so |a| also divides |G|.

:::machine{#fig-tiles spec="dm-07-tiles" depth="quick"}
:::

::::example{#ex-sizes level="medium" title="A group of 45 elements" depth="quick"}
What is the largest size a proper subgroup can have?

:::step{why="The divisors of 45 are 1, 3, 5, 9, 15, 45."}
45 itself is the whole group.
:::

:::answer
**15 = 45 ÷ 3**, and 3 is the smallest prime that divides 45.
:::
::::

:::trick{#trick-smallest-prime title="Divide by the smallest prime" depth="quick"}
Largest possible proper subgroup = |G| ÷ smallest prime factor.
- **Works when:** the question asks what is possible.
- **Fails when:** it asks what every such group **must** have. A₄ has 12 elements and no subgroup of 6.
- **Example:** 91 = 7 × 13 gives 13.
:::

:::trick{#trick-prime-order title="A prime order means cyclic" depth="quick"}
With p elements, p prime, every a ≠ e has order p and generates everything.
- **Works when:** |G| or |H| is prime.
- **Fails when:** it is not. Order 4 has the Klein group, order 6 has S₃.
- **Example:** in a group of order 15 every proper subgroup has 1, 3 or 5 elements, so it is cyclic.
:::

::::example{#ex-sizes-prime view="row" level="easy" title="17 elements" adds="a prime order leaves no room" depth="quick"}
Which subgroups has a group of order 17?

:::machine{#fig-sizes-prime spec="dm-07-sizes-prime" depth="quick"}
:::

:::step{why="Only 1 and 17 divide 17."}
{e} and G.
:::

:::answer
**Two.** And the group is cyclic.
:::
::::

::::example{#ex-sizes-limit view="row" level="medium" title="At least 11 out of 30" adds="a lower limit strikes out divisors" depth="quick"}
|G| = 30, L is a proper subgroup and |L| ≥ 11. What is |L|?

:::machine{#fig-sizes-from spec="dm-07-sizes-from" depth="quick"}
:::

:::step{why="Divisors of 30: 1, 2, 3, 5, 6, 10, 15, 30."}
Strike out those below 11, and 30.
:::

:::answer
**15.**
:::
::::

::::example{#ex-sizes-cyclic view="row" level="medium" title="All subgroups of ℤ₂₄" adds="in a cyclic group each divisor is used once" depth="quick"}
How many subgroups has ℤ₂₄?

:::machine{#fig-subgroups spec="dm-07-subgroups" depth="quick"}
:::

:::step{why="A cyclic group has exactly one subgroup for each divisor of its order."}
1, 2, 3, 4, 6, 8, 12, 24.
:::

:::answer
**8.**
:::
::::

::::example{#ex-sizes-converse view="row" level="gate" title="A divisor without a subgroup" adds="Lagrange says “only”, not “always”" depth="quick"}
A₄ is the group of the 12 even permutations of four points. Has it a subgroup of 6 elements?

:::step{why="With 6 of 12 elements, only one other coset is left. This forces x² ∈ H for every x."}
Every element of order 3 is a square: x = (x²)².
:::

:::step{why="A₄ has 8 elements of order 3."}
They do not fit into 6 places.
:::

:::answer
**No**, although 6 divides 12.
:::
::::

::::example{#ex-sizes-coprime view="row" level="gate" title="Orders 4 and 9 meet" adds="Lagrange used twice" depth="quick"}
H has 4 elements, K has 9, both in one group. How large is H ∩ K?

:::step{why="H ∩ K is a subgroup of H and of K."}
Its size divides 4 and 9.
:::

:::answer
**1:** only e.
:::
::::

:::pyq{id="cse-2021-1-cs-34" view="row" title="Order 6: who is cyclic?" tests="ex-sizes-prime" depth="quick"}
:::
:::pyq{id="cse-2020-cs-18" view="row" title="35 elements" tests="ex-sizes" depth="quick"}
:::
:::pyq{id="cse-2018-cs-19" view="row" title="84 elements" tests="ex-sizes" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-3" view="row" title="15 elements, at least 4" tests="ex-sizes-limit" depth="quick"}
:::
:::practice{id="nx-dm-07-04-q01" view="row" title="75 elements, at least 16" depth="quick"}
:::
:::practice{id="nx-dm-07-04-q02" view="row" title="True for every group of order 21" depth="quick"}
:::

## Cosets cover the group

**Spot it:** “aH = {ah | h ∈ H}”, “the number of cosets”, or “the index of H”.

A **left coset** aH is H shifted by a. Two cosets are either the same set or have nothing in common.

:::machine{#fig-cosets spec="dm-07-cosets" depth="quick"}
:::

::::example{#ex-cosets level="medium" title="H = {0, 4, 8} in ℤ₁₂" depth="quick"}
How many cosets are there, and which one holds 7?

:::step{why="All cosets have 3 elements and cover 12."}
12 ÷ 3 = 4 cosets.
:::

:::step{why="Add 7 to each element of H."}
7, 11, 15 = 3.
:::

:::answer
**4 cosets.** 7 lies in **{3, 7, 11}**.
:::
::::

:::trick{#trick-same-coset title="One division tells" depth="quick"}
a and b are in the same left coset exactly when a⁻¹b ∈ H. Under + this is b − a ∈ H.
- **Works when:** you compare left cosets.
- **Fails when:** right cosets Ha are asked and G is not abelian. Then test ba⁻¹.
- **Example:** H = {0, 4, 8}: 5 and 9 are together, 5 and 7 are not.
:::

:::trick{#trick-index title="Cosets are counted by division" depth="quick"}
The number of cosets is |G| ÷ |H|, called the index.
- **Works when:** G is finite.
- **Fails when:** G is infinite. The multiples of 5 are infinitely many and still have 5 cosets in ℤ.
- **Example:** |G| = 60 and |H| = 12 give 5 cosets, on either side.
:::

::::example{#ex-cosets-pairs view="row" level="easy" title="H = {0, 5} in ℤ₁₀" adds="only H itself is a subgroup" depth="quick"}
List the cosets.

:::machine{#fig-cosets-ten spec="dm-07-cosets-ten" depth="quick"}
:::

:::step{why="Shift by 1, 2, 3, 4."}
Shifting by 5 gives H again.
:::

:::answer
{0, 5}, {1, 6}, {2, 7}, {3, 8}, {4, 9}. Only the first holds 0, so **only H is a subgroup**.
:::
::::

::::example{#ex-cosets-remainders view="row" level="medium" title="Multiples of 5 in the integers" adds="cosets are the remainder classes" depth="quick"}
What are the cosets of 5ℤ in (ℤ, +)?

:::step{why="7 + 5ℤ = {…, 2, 7, 12, …}: all numbers with remainder 2."}
Two numbers are together when their difference is a multiple of 5.
:::

:::answer
**5 cosets**, one for each remainder 0, 1, 2, 3, 4.
:::
::::

::::example{#ex-cosets-sides view="row" level="gate" title="Left and right in S₃" adds="the two sides can cut differently" depth="quick"}
Is gH = Hg for H = {e, a}? For H = {e, r, q}?

:::machine{#fig-cosets-sides spec="dm-07-cosets-sides" depth="quick"}
:::

:::step{why="r{e, a} = {r, c}, but {e, a}r = {r, b}."}
Different sets.
:::

:::step{why="{e, r, q} has half of the elements. The other half is the only other coset."}
Left and right must agree.
:::

:::answer
**No** for {e, a}, **yes** for {e, r, q}. A subgroup with gH = Hg for every g is called **normal**.
:::
::::

:::pyq{id="cse-1999-b-52-a" view="row" title="Every coset is as large as H" tests="ex-cosets" depth="quick"}
:::
:::pyq{id="cse-1999-b-52-b" view="row" title="The same or disjoint" tests="ex-cosets-remainders" depth="quick"}
:::
:::pyq{id="cse-1999-b-52-c" view="row" title="So the size of H divides" tests="ex-cosets-pairs" depth="quick"}
:::
:::practice{id="nx-dm-07-04-q03" view="row" title="Cosets in ℤ₃₀" depth="quick"}
:::

## Subgroup or not?

**Spot it:** “which subset is a subgroup?”, or H ∩ K and H ∪ K.

H is a subgroup when it is not empty and **a, b ∈ H gives ab⁻¹ ∈ H**. Without e it fails at once.

:::machine{#fig-closure spec="dm-07-closure" depth="quick"}
:::

::::example{#ex-subgroup level="medium" title="Matrices with determinant 1" depth="quick"}
G is the group of invertible 2 × 2 real matrices. Is H = {A : det A = 1} a subgroup?

:::step{why="The identity matrix has determinant 1."}
H is not empty.
:::

:::step{why="det(AB⁻¹) = det A ÷ det B."}
1 ÷ 1 = 1.
:::

:::answer
**Yes.**
:::
::::

:::trick{#trick-finite-closed title="Finite: closure is enough" depth="quick"}
The powers of a stay in H, come back to e, and pass a⁻¹ on the way.
- **Works when:** H is finite and not empty.
- **Fails when:** H is infinite. {0, 1, 2, …} is closed under + and holds no −1.
- **Example:** {1, 4, 7} mod 9 under × is closed, so it is a subgroup.
:::

:::trick{#trick-union title="A union only when one holds the other" depth="quick"}
Take h from H only and k from K only. Then hk is in neither.
- **Works when:** neither subgroup lies inside the other. The union fails.
- **Fails when:** one does. {0, 6} ∪ {0, 3, 6, 9} is a subgroup of ℤ₁₂.
- **Example:** multiples of 2 and of 3: 2 + 3 = 5 is outside.
:::

:::machine{#fig-smallest spec="dm-07-smallest" depth="quick"}
:::

::::example{#ex-subgroup-odd view="row" level="easy" title="0 and the odd numbers mod 8" adds="e inside is not enough" depth="quick"}
Is {0, 1, 3, 5, 7} a subgroup of ℤ₈?

:::machine{#fig-closure-odd spec="dm-07-closure-odd" depth="quick"}
:::

:::step{why="Add two odd numbers."}
1 + 1 = 2 is outside. And 5 does not divide 8.
:::

:::answer
**No.** {0, 2, 4, 6} is one.
:::
::::

::::example{#ex-subgroup-union view="row" level="medium" title="{0, 4, 8} and {0, 6}" adds="the product that escapes" depth="quick"}
Is their union a subgroup of ℤ₁₂?

:::machine{#fig-closure-union spec="dm-07-closure-union" depth="quick"}
:::

:::step{why="Take 4 from one and 6 from the other."}
4 + 6 = 10 is in neither.
:::

:::answer
**No.** The smallest subgroup around it is {0, 2, 4, 6, 8, 10}.
:::
::::

::::example{#ex-subgroup-meet view="row" level="medium" title="Where two subgroups meet" adds="an intersection is always a subgroup" depth="quick"}
ℤ₃₆ has one subgroup of 12 elements and one of 18. How many elements are in both?

:::machine{#fig-subgroups-meet spec="dm-07-subgroups-meet" depth="quick"}
:::

:::step{why="These are the multiples of 3 and the multiples of 2."}
In both: the multiples of 6.
:::

:::answer
36 ÷ 6 = **6 = gcd(12, 18)**.
:::
::::

::::example{#ex-subgroup-flips view="row" level="gate" title="All x with x² = e" adds="abelian or not decides" depth="quick"}
Do they always form a subgroup?

:::machine{#fig-closure-flips spec="dm-07-closure-flips" depth="quick"}
:::

:::step{why="In S₃ they are e and the three flips: 4 elements, and 4 does not divide 6."}
Two flips give a turn.
:::

:::step{why="In an abelian group (ab⁻¹)² = a²(b²)⁻¹ = e."}
The test passes.
:::

:::answer
**Always in an abelian group, not in general.**
:::
::::

:::pyq{id="cse-1995-b-69-a" view="row" title="The intersection" tests="ex-subgroup-meet" depth="quick"}
:::
:::pyq{id="cse-1995-b-69-b" view="row" title="The union" tests="ex-subgroup-union" depth="quick"}
:::
:::practice{id="nx-dm-07-04-q04" view="row" title="Which are subgroups of ℤ₁₈?" depth="quick"}
:::

## Conjugates and classes

**Spot it:** a relation on a group, such as a = g⁻¹bg, a = b⁻¹ or a⁻¹b ∈ H, and “is it an equivalence relation?”

a = g⁻¹bg says: a is b, seen after the change g. The elements fall into **classes**. Test reflexive, symmetric
and transitive.

:::machine{#fig-classes spec="dm-07-classes" depth="quick"}
:::

::::example{#ex-relation level="medium" title="a ~ b when a⁻¹b ∈ H" depth="quick"}
H is a subgroup of G. Is ~ an equivalence relation?

:::step{why="a⁻¹a = e, and e ∈ H."}
Reflexive.
:::

:::step{why="The inverse of a⁻¹b is b⁻¹a."}
Symmetric, as H holds inverses.
:::

:::step{why="(a⁻¹b)(b⁻¹c) = a⁻¹c."}
Transitive, as H is closed.
:::

:::answer
**Yes.** Its classes are the left cosets of H.
:::
::::

:::trick{#trick-put-equal title="Put b = a first" depth="quick"}
The reflexive test costs one line and refuses many relations.
- **Works when:** the relation fails it: a = a⁻¹ is false for most a.
- **Fails when:** it passes. ab = ba is reflexive and symmetric, and still not transitive.
- **Example:** “ab = e” fails with a = b = 1 in ℤ₃.
:::

:::trick{#trick-same-value title="“The same value” is always an equivalence" depth="quick"}
Try to write the relation as f(a) = f(b).
- **Works when:** it can be done: the same square, the same order, the same coset.
- **Fails when:** the relation joins a and b in one formula, as ab = ba or a = b⁻¹ do.
- **Example:** a² = b² is the same value of f(x) = x².
:::

::::example{#ex-relation-abelian view="row" level="easy" title="Classes of an abelian group" adds="commuting makes every class single" depth="quick"}
What are the classes of ℤ₆ under a = g⁻¹bg?

:::machine{#fig-classes-abelian spec="dm-07-classes-abelian" depth="quick"}
:::

:::step{why="Everything commutes."}
g⁻¹bg = g⁻¹gb = b
:::

:::answer
**6 classes with one element each.**
:::
::::

::::example{#ex-relation-squares view="row" level="medium" title="a² = b²" adds="equal values pass all three tests" depth="quick"}
Is it an equivalence relation on S₃?

:::machine{#fig-relation-square spec="dm-07-relation-square" depth="quick"}
:::

:::step{why="It compares one value, the square."}
= is reflexive, symmetric and transitive, so ~ is too.
:::

:::answer
**Yes, in every group.** In S₃ the classes are {e, a, b, c}, {r} and {q}.
:::
::::

::::example{#ex-relation-commute view="row" level="medium" title="ab = ba" adds="reflexive and symmetric can still fail" depth="quick"}
Is “a commutes with b” an equivalence relation?

:::machine{#fig-relation-commute spec="dm-07-relation-commute" depth="quick"}
:::

:::step{why="Everything commutes with e."}
r with e, and e with a. But r and a do not commute.
:::

:::answer
**No:** not transitive.
:::
::::

::::example{#ex-relation-moves view="row" level="gate" title="The moves of a square" adds="class sizes add up to the order" depth="quick"}
Into how many classes does g⁻¹bg sort the 8 moves of a square?

:::machine{#fig-classes-square spec="dm-07-classes-square" depth="quick"}
:::

:::step{why="The half turn commutes with everything, and so does e."}
Two classes with one element.
:::

:::step{why="The quarter turns go together. The flips split: across the sides, across the corners."}
Three classes with two elements.
:::

:::answer
**5 classes:** 1 + 1 + 2 + 2 + 2 = 8. Each size divides 8.
:::
::::

:::pyq{id="cse-2019-cs-10" view="row" title="Conjugate, or inverse?" tests="ex-relation-commute" depth="quick"}
:::
:::practice{id="nx-dm-07-04-q05" view="row" title="Relations on a group" depth="quick"}
:::
:::practice{id="nx-dm-07-04-q06" view="row" title="Classes of ±1, ±i, ±j, ±k" depth="quick"}
:::

:::proof{#proof-lagrange of="“|H| divides |G|”" depth="deep"}
The map h ↦ ah from H to aH is one-one, since ah = ah′ gives h = h′. So every coset has |H| elements. If x lies in aH and
in bH, then ah = bh′, so a = bh′h⁻¹ is in bH and aH = bH. The cosets split G into k equal blocks: |G| = k·|H|.
:::

:::summary{#summary title="On one screen" depth="quick"}
- |H| and |a| divide |G|. The converse is false: A₄ has no subgroup of 6.
- Largest possible proper subgroup: |G| ÷ smallest prime factor.
- Prime order means cyclic.
- Cosets are equal in size and never overlap. There are |G| ÷ |H|.
- Subgroup test: not empty, and ab⁻¹ stays inside. Finite: closure is enough.
- An intersection always works, a union only when one holds the other.
- “The same value of f” is always an equivalence relation.
:::

Next: [large powers, rings and fields](lesson:modular-arithmetic).
