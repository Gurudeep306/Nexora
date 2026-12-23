---
id: groups
subject: dm
chapter: algebraic-structures
title: Groups and their tables
order: 2
prerequisites: [binary-operations]
pyq_topics: [dm/groups]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table, inverse and count is worked out by _checks/dm/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (dm/groups); every key derived again in _checks/dm/ch07_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, and Judson, Abstract Algebra: Theory and Applications."
updated: "2026-12-23"
---

A **group** is a set with an operation that is closed, associative, has an identity e, and has an inverse for every
element. So every step can be undone. That is why its table follows strict rules, and why so little is needed to complete one.

## Is it a group?

**Spot it:** “which of these is a group?”, or a known set with a familiar operation.

Ask four things in this order: **closed, associative, identity, inverses**. + and × of numbers, matrix × and
composition are associative already, so look at the other three.

:::machine{#fig-gates spec="dm-07-gates" depth="quick"}
:::

::::example{#ex-gates level="medium" title="x + y + xy without −1" depth="quick"}
Is the set of rational numbers except −1 a group under x ∘ y = x + y + xy?

:::step{why="1 + (x ∘ y) = (1 + x)(1 + y), and neither factor is 0."}
The result is never −1: closed. The hidden product also gives associativity.
:::

:::step{why="x + e + xe = x for all x."}
e = 0.
:::

:::step{why="x + y + xy = 0, solved for y."}
y = −x/(1 + x), which exists because x ≠ −1.
:::

:::answer
**Yes, an abelian group.** With −1 inside it is not: −1 has no inverse.
:::
::::

:::trick{#trick-no-inverse title="Hunt the element without an inverse" depth="quick"}
For × look for 0, for matrices for determinant 0, for functions for one that is not a bijection.
- **Works when:** closure and identity look fine.
- **Fails when:** you look for 1 although the identity is another element. For 2, 4, 6, 8 under × mod 10 it is 6.
- **Example:** all rational numbers under ×: 0 has no inverse, so no group.
:::

:::trick{#trick-coprime-set title="All numbers that share no factor with n" depth="quick"}
Under × mod n they always form a group, written ℤₙ*. No table is needed.
- **Works when:** the set holds **all** of them, from 1 to n − 1.
- **Fails when:** some are missing. {1, 3, 5} mod 8 is not closed: 3 × 5 = 7.
- **Example:** {1, 2, …, p − 1} for a prime p, and {1, 3, 7, 9} mod 10.
:::

::::example{#ex-gates-sign view="row" level="easy" title="1 and −1" adds="the smallest set that is a group under ×" depth="quick"}
Which are groups under ×: {1, −1}, {0, 1}, {0, 1, −1}?

:::machine{#fig-gates-sign spec="dm-07-gates-sign" depth="quick"}
:::

:::step{why="Each element needs a partner that gives 1."}
(−1)(−1) = 1. But 0 times anything is 0.
:::

:::answer
**Only {1, −1}.** One 0 is enough to stop the other two.
:::
::::

::::example{#ex-gates-mod view="row" level="medium" title="1 to n − 1 under × mod n" adds="a zero product breaks closure" depth="quick"}
Is {1, …, n − 1} a group for n = 6? For n = 5?

:::machine{#fig-gates-six spec="dm-07-gates-six" depth="quick"}
:::

:::step{why="6 = 2 × 3 with both numbers in the set."}
2 × 3 = 0, and 0 is not in it.
:::

:::step{why="No product of smaller numbers is a multiple of 5."}
Closed, and every row holds a 1.
:::

:::answer
**n = 6: no. n = 5: yes.** It is a group exactly when n is prime.
:::
::::

::::example{#ex-gates-triangular view="row" level="medium" title="Matrices with 0 below the diagonal" adds="which matrix sets are closed" depth="quick"}
Real matrices of the form a, b over 0, d with ad ≠ 0. A group under ×?

:::step{why="Multiply two of them."}
The corner stays 0, and the diagonal becomes aa′ and dd′, not 0.
:::

:::step{why="The inverse has 1/a and 1/d on the diagonal and 0 in the same corner."}
It has the same form.
:::

:::answer
**A group.** Not abelian: the entry b depends on the order.
:::
::::

::::example{#ex-gates-moves view="row" level="gate" title="The moves of a triangle" adds="a group that is not made of numbers" depth="quick"}
Three turns and three flips of a triangle, one after the other. A group?

:::machine{#fig-gates-s3 spec="dm-07-gates-s3" depth="quick"}
:::

:::step{why="Two moves together are one of the six moves again, and every move can be undone."}
Composition of functions is associative.
:::

:::answer
**A group of 6 elements, not abelian.** It is called **S₃**: all bijections of three points.
:::
::::

::::example{#ex-gates-symmetric view="row" level="gate" title="Invertible symmetric matrices" adds="inverses alone do not give closure" depth="quick"}
Do the invertible symmetric 2 × 2 real matrices form a group under ×?

:::step{why="The inverse of a symmetric matrix is symmetric, so the trouble must be closure."}
Take rows (1, 1), (1, 0) times rows (1, 0), (0, −1).
:::

:::step{why="The product has the rows (1, −1) and (1, 0)."}
Not symmetric.
:::

:::answer
**No.** Not closed.
:::
::::

:::pyq{id="cse-2023-cs-41" view="row" title="Power set under Δ" tests="ex-gates" depth="quick"}
:::
:::pyq{id="cse-2010-cs-4" view="row" title="The cube roots of 1" tests="ex-gates-sign" depth="quick"}
:::
:::pyq{id="cse-2009-cs-1" view="row" title="What a group need not have" tests="ex-gates-moves" depth="quick"}
:::
:::pyq{id="cse-2005-cs-46" view="row" title="Triangular 3 × 3 matrices" tests="ex-gates-triangular" depth="quick"}
:::
:::pyq{id="cse-2002-a-6" view="row" title="Negative numbers and matrices" tests="ex-gates-triangular" depth="quick"}
:::
:::pyq{id="cse-2000-b-4-a" view="row" title="{0, 1} is not a group" tests="ex-gates-sign" depth="quick"}
:::
:::pyq{id="cse-2000-b-4-b" view="row" title="Three groups of two elements mod 8" tests="ex-gates-mod" depth="quick"}
:::
:::pyq{id="cse-1996-a-4" view="row" title="Numbers under + and ×" tests="ex-gates-sign" depth="quick"}
:::
:::pyq{id="cse-1996-a-29" view="row" title="Bijections, residues, strings" tests="ex-gates-mod" depth="quick"}
:::
:::pyq{id="cse-1995-a-42" view="row" title="Non-singular matrices" tests="ex-gates-triangular" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q01" view="row" title="Which two are groups?" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q02" view="row" title="Solve 4 ∘ x = 19" depth="quick"}
:::

## Inverses modulo n

**Spot it:** “the inverse of 7 under multiplication modulo 15”, or “which element has no inverse?”

The inverse of a is the number that gives 1. It exists **exactly when a and n share no factor**.

:::machine{#fig-inverse spec="dm-07-inverse" depth="quick"}
:::

::::example{#ex-inverse level="medium" title="4 and 7 modulo 9" depth="quick"}
Find both inverses.

:::step{why="gcd(4, 9) = gcd(7, 9) = 1."}
Both exist.
:::

:::step{why="Numbers that are 1 mod 9: 1, 10, 19, 28."}
28 = 4 × 7.
:::

:::answer
**4 and 7 are inverses of each other.** One product answers both.
:::
::::

:::trick{#trick-add-n title="Count 1, 1 + n, 1 + 2n, …" depth="quick"}
Stop at the first multiple of a and divide by a.
- **Works when:** a is small: at most a numbers are needed.
- **Fails when:** a and n share a factor. Then it never stops.
- **Example:** 7 mod 30: 1, 31, 61, 91 = 7 × 13. The inverse is 13.
:::

:::trick{#trick-negative title="Close to n? Use the negative" depth="quick"}
Replace a by a − n, find that inverse, and keep the minus sign.
- **Works when:** a is just below n.
- **Fails when:** you drop the sign. 13 is −2 mod 15, and its inverse is −8 = 7, not 8.
- **Example:** n − 1 is −1, so it is always its own inverse.
:::

::::example{#ex-inverse-none view="row" level="easy" title="6 modulo 15" adds="the values that can be reached" depth="quick"}
Why has 6 no inverse mod 15?

:::machine{#fig-inverse-none spec="dm-07-inverse-none" depth="quick"}
:::

:::step{why="3 divides 6 and 15, so it divides every multiple of 6 after the reduction too."}
Only 0, 3, 6, 9 and 12 appear.
:::

:::answer
**1 is never reached.**
:::
::::

::::example{#ex-inverse-count view="row" level="medium" title="5 modulo 13" adds="stepping by n instead of by a" depth="quick"}
Find it without a table.

:::machine{#fig-addn spec="dm-07-addn" depth="quick"}
:::

:::step{why="5 divides 40, the fourth number of 1, 14, 27, 40."}
40 = 5 × 8
:::

:::answer
**8.**
:::
::::

::::example{#ex-inverse-all view="row" level="medium" title="All inverses modulo 16" adds="the inverses come in pairs" depth="quick"}
Pair the numbers without a factor 2.

:::machine{#fig-pairing-sixteen spec="dm-07-pairing-sixteen" depth="quick"}
:::

:::step{why="33 = 3 × 11 and 65 = 5 × 13 are 1 mod 16. So are 49 and 81."}
3 with 11, 5 with 13. The numbers 1, 7, 9 and 15 undo themselves.
:::

:::answer
**Two pairs, and four that are their own inverse.**
:::
::::

::::example{#ex-inverse-euclid view="row" level="gate" title="17 modulo 60" adds="for large numbers, divide again and again" depth="quick"}
Find the inverse of 17 mod 60.

:::step{why="Divide until the remainder is 1."}
60 = 3 × 17 + 9, 17 = 9 + 8, 9 = 8 + 1.
:::

:::step{why="Go back up, always replacing the smaller remainder."}
1 = 9 − 8 = 2 × 9 − 17 = 2 × 60 − 7 × 17
:::

:::answer
17 × (−7) = 1, so the inverse is −7 = **53**.
:::
::::

:::pyq{id="cse-2006-cs-3" view="row" title="Which reason is false?" tests="ex-inverse-none" depth="quick"}
:::
:::pyq{id="cse-2005-cs-13" view="row" title="Inverses of 4 and 7 mod 15" tests="ex-inverse" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q03" view="row" title="11 modulo 26" depth="quick"}
:::

## Complete the table

**Spot it:** a group table with empty cells.

Two different cells of a row cannot be equal: ax = ay gives x = y. So **every row and every column holds each element
once**.

:::machine{#fig-complete spec="dm-07-complete" depth="quick"}
:::

::::example{#ex-complete level="medium" title="Four elements, a and b undo each other" depth="quick"}
a ∘ b = b ∘ a = e. Complete the row of a.

:::step{why="Its two empty cells take b and c. The column of c already holds c."}
a ∘ c = b, so a ∘ a = c.
:::

:::step{why="Do the same in the rows of b and c."}
b ∘ b = c and c ∘ c = e.
:::

:::answer
The row of a is **a c e b**.
:::
::::

:::trick{#trick-sudoku title="Fill it like a sudoku" depth="quick"}
Take the cell whose row and column together already show the most elements.
- **Works when:** the question says it is a group.
- **Fails when:** it does not say so. A table can hold each element once per row and column and not be associative.
- **Example:** with three elements one letter is always left: a ∘ a = b.
:::

:::trick{#trick-follow-one title="Follow the powers of one element" depth="quick"}
If a ∘ a = b and a ∘ b = c, then b = a² and c = a³. Now add exponents.
- **Works when:** the powers of one element reach every element.
- **Fails when:** a ∘ a = e. Then a stops at once: use the sudoku rule.
- **Example:** with a ∘ c = e as well, c ∘ c = a⁶ = a² = b.
:::

:::machine{#fig-finish spec="dm-07-finish" depth="quick"}
:::

::::example{#ex-complete-three view="row" level="easy" title="Three elements" adds="there is only one group of order 3" depth="quick"}
Complete the table of {e, a, b}.

:::machine{#fig-complete-three spec="dm-07-complete-three" depth="quick"}
:::

:::step{why="a ∘ b cannot be a or b."}
It is e, so a ∘ a = b.
:::

:::answer
**One way only.** b = a², and the group goes round in three steps.
:::
::::

::::example{#ex-complete-klein view="row" level="medium" title="Every square is e" adds="the second group of order 4" depth="quick"}
Now a ∘ a = b ∘ b = c ∘ c = e. Complete it.

:::machine{#fig-complete-klein spec="dm-07-complete-klein" depth="quick"}
:::

:::step{why="a ∘ b cannot be a, b or e."}
It is c. In the same way two different ones always give the third.
:::

:::answer
This is the **Klein group**. Compare it with the table above: there only c ∘ c = e.
:::
::::

::::example{#ex-complete-loop view="row" level="gate" title="A table that only looks like a group" adds="once per row and column is not enough" depth="quick"}
Every row and column holds each element once, and e is the identity. A group?

:::machine{#fig-gates-loop spec="dm-07-gates-loop" depth="quick"}
:::

:::step{why="Here every element is its own inverse. Test the brackets with a, a, b."}
(a ∘ a) ∘ b = b, but a ∘ (a ∘ b) = d.
:::

:::answer
**No:** not associative. A group table always passes the row rule, but not the other way round.
:::
::::

:::pyq{id="cse-2004-cs-72" view="row" title="The last row" tests="ex-complete" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q04" view="row" title="b ∘ b = a" depth="quick"}
:::

## Abelian or not?

**Spot it:** “then G is commutative”, with a condition on squares, inverses or the order.

Write both sides letter by letter and cancel from the **outer** ends.

:::machine{#fig-cancel spec="dm-07-cancel" depth="quick"}
:::

::::example{#ex-abelian-inverse level="medium" title="(ab)⁻¹ = a⁻¹b⁻¹ for all a, b" depth="quick"}
What does it say about the group?

:::step{why="The last thing done is undone first."}
In every group (ab)⁻¹ = b⁻¹a⁻¹.
:::

:::step{why="So b⁻¹a⁻¹ = a⁻¹b⁻¹. Every element is the inverse of something."}
Any two elements commute.
:::

:::answer
**The group is abelian.** Without this fact, turn the order round.
:::
::::

:::trick{#trick-cancel-ends title="Cancel the first and the last letter" depth="quick"}
abab = aabb loses a in front and b behind: ba = ab.
- **Works when:** both sides begin, or end, with the same letter.
- **Fails when:** you cancel in the middle, or across: ab = ca does not give b = c.
- **Example:** (ab)² = a²b² for all a, b means abelian.
:::

:::trick{#trick-test-groups title="Test claims on ℤ₄, Klein and S₃" depth="quick"}
Order 4 with a generator, order 4 without one, and the smallest group that is not abelian.
- **Works when:** a claim is false. One of them usually shows it.
- **Fails when:** all three agree with it. “(ab)³ = a³b³ for all a, b makes G abelian” passes all three and is false.
- **Example:** “abelian means g = g⁻¹” fails in ℤ₄.
:::

::::example{#ex-abelian-mirror view="row" level="easy" title="Read it from the table" adds="the diagonal as a mirror" depth="quick"}
How does a table show that a group is abelian?

:::machine{#fig-mirror spec="dm-07-mirror" depth="quick"}
:::

:::step{why="The cells for a ∘ b and b ∘ a are mirror images in the diagonal."}
Compare each cell with its image.
:::

:::answer
**The table is symmetric.** One different pair is enough to refuse.
:::
::::

::::example{#ex-abelian-squares view="row" level="medium" title="x² = e for every x" adds="a condition on single elements" depth="quick"}
Show that G is abelian.

:::machine{#fig-proof-squares-e spec="dm-07-proof-squares-e" depth="quick"}
:::

:::step{why="Every element is its own inverse, also ab."}
ab = (ab)⁻¹ = b⁻¹a⁻¹ = ba
:::

:::answer
**Abelian.** The figure shows the same without inverses.
:::
::::

::::example{#ex-abelian-ends view="row" level="medium" title="abab = abba for all a, b" adds="a longer common front cancels as well" depth="quick"}
What is left of it?

:::machine{#fig-cancel-ends spec="dm-07-cancel-ends" depth="quick"}
:::

:::step{why="Both sides begin with ab. Cancel letter by letter."}
abab = abba leaves ab = ba.
:::

:::answer
**G is abelian.** Cancel the whole common front, not only one letter.
:::
::::

::::example{#ex-abelian-order view="row" level="gate" title="How many elements force it?" adds="small and special orders decide at once" depth="quick"}
For which of the orders 4, 5, 6, 9 must a group be abelian?

:::step{why="5 is prime: one element generates everything, and its powers commute."}
A group of prime order p is abelian. So is one of order p²: 4 and 9.
:::

:::step{why="S₃ has 6 elements."}
6 forces nothing.
:::

:::answer
**4, 5 and 9.** The smallest group that is not abelian has 6 elements.
:::
::::

::::example{#ex-abelian-cubes view="row" level="gate" title="Cubes are not enough" adds="cancelling can stop too early" depth="quick"}
(ab)³ = a³b³ for all a, b. Must G be abelian?

:::step{why="Cancel one a in front and one b behind."}
(ba)² = a²b²: not ab = ba.
:::

:::step{why="Try 3 × 3 matrices mod 3 with 1 on the diagonal and 0 below it. There are 27."}
Every cube is the identity, so the condition holds.
:::

:::answer
**No.** That group has 27 elements and is not abelian.
:::
::::

:::pyq{id="cse-2022-cs-17" view="row" title="Which conditions make it commutative?" tests="ex-abelian-squares" depth="quick"}
:::
:::pyq{id="cse-1994-a-10" view="row" title="True in every abelian group" tests="ex-abelian-mirror" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q05" view="row" title="What forces abelian?" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q06" view="row" title="Pairs that commute in S₃" depth="quick"}
:::

## Elements that are their own inverse

**Spot it:** “its own inverse”, “a² = e”, or a product such as ℤ₂ × ℤ₃ × ℤ₄.

Pair every element with its inverse. What is left alone satisfies x² = e. The identity is always one of them.

:::machine{#fig-pairing spec="dm-07-pairing" depth="quick"}
:::

::::example{#ex-own level="medium" title="ℤ₁₀ × ℤ₁₂ × ℤ₁₅" depth="quick"}
How many elements are their own inverse?

:::step{why="In a product each position works alone, so each must be its own inverse."}
Solve 2x = 0 in each factor.
:::

:::step{why="An even n gives x = 0 and x = n/2. An odd n gives only x = 0."}
2, 2 and 1 choices.
:::

:::answer
2 × 2 × 1 = **4**.
:::
::::

:::trick{#trick-even-factors title="One factor 2 for each even n" depth="quick"}
In ℤₙ × ℤₘ × … count the even numbers: with k of them the answer is 2ᵏ.
- **Works when:** each part is ℤₙ under addition.
- **Fails when:** the operation is × mod n. In {1, 3, 5, 7} mod 8 all four are their own inverse.
- **Example:** ℤ₂ × ℤ₃ × ℤ₄ has two even numbers: 4.
:::

:::trick{#trick-parity title="Same parity as the group" depth="quick"}
Pairs take away an even number. So the number of own inverses is odd or even just as |G| is.
- **Works when:** you must show that a second one exists: |G| is even.
- **Fails when:** you want order 4. An even group need not have it: Klein has order 4 and none.
- **Example:** a group of 10 elements has some a ≠ e with a² = e.
:::

::::example{#ex-own-odd view="row" level="easy" title="An odd number of elements" adds="an odd group has none besides e" depth="quick"}
How many elements of ℤ₇ are their own inverse?

:::machine{#fig-pairing-seven spec="dm-07-pairing-seven" depth="quick"}
:::

:::step{why="1 pairs with 6, 2 with 5, 3 with 4."}
Only 0 is left.
:::

:::answer
**1.** The same holds in every group of odd order.
:::
::::

::::example{#ex-own-product view="row" level="medium" title="ℤ₂ × ℤ₄ × ℤ₆" adds="the choices multiply" depth="quick"}
Count them.

:::machine{#fig-factors spec="dm-07-factors" depth="quick"}
:::

:::step{why="All three numbers are even."}
2 choices in each position.
:::

:::answer
2³ = **8**, with the identity.
:::
::::

::::example{#ex-own-units view="row" level="medium" title="Under × modulo 8 and 12" adds="multiplication has other counts" depth="quick"}
How many are their own inverse in ℤ₈* and in ℤ₁₂*?

:::machine{#fig-pairing-eight spec="dm-07-pairing-eight" depth="quick"}
:::

:::step{why="Solve x² = 1."}
1, 9, 25, 49 are 1 mod 8. And 1, 25, 49, 121 are 1 mod 12.
:::

:::answer
**All 4, in both.** So both have the shape of the Klein group.
:::
::::

::::example{#ex-own-cubes view="row" level="gate" title="x + x + x = 0" adds="the same counting for other powers" depth="quick"}
How many x in ℤ₃ × ℤ₉ satisfy 3x = 0?

:::step{why="In ℤₙ the equation kx = 0 has gcd(k, n) solutions."}
gcd(3, 3) = 3 and gcd(3, 9) = 3.
:::

:::answer
3 × 3 = **9**. For own inverses k is 2.
:::
::::

:::pyq{id="cse-2024-2-cs-53" view="row" title="ℤ₂ × ℤ₃ × ℤ₄" tests="ex-own-product" depth="quick"}
:::
:::pyq{id="cse-1992-b-14-a" view="row" title="An even group has a² = e" tests="ex-own-odd" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q07" view="row" title="Not their own inverse" depth="quick"}
:::
:::practice{id="nx-dm-07-02-q08" view="row" title="x × x = 1 modulo 15" depth="quick"}
:::

:::proof{#proof-once of="“every row and column holds each element once”" depth="deep"}
Let a ∘ x = a ∘ y. Put a⁻¹ in front: x = y. So a row never repeats an element. With n cells and n elements, each one
appears. For columns put a⁻¹ behind.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Four gates: closed, associative, identity, inverses. Hunt for 0 and determinant 0.
- a has an inverse mod n exactly when gcd(a, n) = 1.
- In a group table each row and column holds each element once.
- (ab)⁻¹ = b⁻¹a⁻¹. Cancel only at the outer ends.
- x² = e for all x, a prime order, or order p² each force abelian. Order 6 does not.
- Own inverses in ℤₙ: 2 for even n, 1 for odd n. Multiply over the factors.
:::

Next: [orders and generators](lesson:cyclic-groups).
