---
id: modular-arithmetic
subject: dm
chapter: algebraic-structures
title: Powers modulo n, rings and fields
order: 5
prerequisites: [cyclic-groups]
pyq_topics: [dm/groups]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every power, ring and field is worked out by _checks/dm/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (dm/groups); every key derived again in _checks/dm/ch07_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, and Judson, Abstract Algebra: Theory and Applications."
updated: "2026-12-23"
---

Powers modulo n are a group at work: they go round, and only the remainder of the exponent counts. The second part adds a
second operation and climbs from a ring to a field.

## A large power modulo n

**Spot it:** 3⁵¹ mod 5, “the last digit of 7²²²”, or “the smallest p with 3ᵖ mod 17 = 1”.

Multiply step by step and reduce each time. As soon as 1 appears, the powers repeat. Divide the exponent by that length
and keep the remainder.

:::machine{#fig-powers spec="dm-07-powers" depth="quick"}
:::

::::example{#ex-powers level="medium" title="5¹²³ mod 7" depth="quick"}
Work it out by hand.

:::step{why="Reduce after every step."}
5, 4, 6, 2, 3, 1: the round has 6 steps.
:::

:::step{why="123 = 20 × 6 + 3."}
5¹²³ = 5³
:::

:::answer
5³ = 125 = **6** mod 7.
:::
::::

:::trick{#trick-fermat title="Prime modulus: cut the exponent by p − 1" depth="quick"}
If p is prime and does not divide a, then aᵖ⁻¹ = 1 mod p. Keep only the exponent mod p − 1.
- **Works when:** the modulus is prime.
- **Fails when:** it is not. 2¹¹ mod 12 is 8, not 1.
- **Example:** 13⁹⁹ mod 17: 99 = 6 × 16 + 3, so 13³ is enough.
:::

:::trick{#trick-minus-one title="Look for −1 and use negatives" depth="quick"}
Write n − 1 as −1. If aᵏ = −1, then a²ᵏ = 1, and half of the round is known.
- **Works when:** a small power comes next to a multiple of n.
- **Fails when:** no power is −1. The powers of 2 mod 7 are 2, 4, 1.
- **Example:** 5² = 25 = −1 mod 13. So 5⁴ = 1, and 5²⁰²⁷ = 5³ = −5 = 8.
:::

:::machine{#fig-reduce spec="dm-07-reduce" depth="quick"}
:::

::::example{#ex-powers-digit view="row" level="easy" title="The last digit of 7²²²" adds="“last digit” means modulo 10" depth="quick"}
Find it.

:::machine{#fig-powers-digit spec="dm-07-powers-digit" depth="quick"}
:::

:::step{why="7, 9, 3, 1."}
The round has 4 steps.
:::

:::step{why="222 = 55 × 4 + 2."}
7²
:::

:::answer
**9.** For any n and a without a common factor, φ(n) steps always suffice: φ(10) = 4.
:::
::::

::::example{#ex-powers-short view="row" level="medium" title="2⁵⁰ mod 7" adds="the round can be shorter than p − 1" depth="quick"}
Use the shortest round.

:::machine{#fig-powers-short spec="dm-07-powers-short" depth="quick"}
:::

:::step{why="2, 4, 1."}
3 steps, and 3 divides 7 − 1 = 6.
:::

:::step{why="50 = 16 × 3 + 2."}
2² = 4
:::

:::answer
**4.** With 6 it also works: 50 = 8 × 6 + 2.
:::
::::

::::example{#ex-powers-squares view="row" level="medium" title="3⁴⁵ mod 100" adds="squaring when no short round is in sight" depth="quick"}
Work it out without finding the round.

:::machine{#fig-squares spec="dm-07-squares" depth="quick"}
:::

:::step{why="45 = 32 + 8 + 4 + 1."}
Square again and again: 3, 9, 81, 61, 21, 41.
:::

:::step{why="Multiply the values for 1, 4, 8 and 32."}
3 × 81 = 43, × 61 = 23, × 41 = 43.
:::

:::answer
**43.** Five squarings instead of 44 multiplications.
:::
::::

::::example{#ex-powers-tail view="row" level="gate" title="2⁵⁰ mod 12" adds="a common factor: 1 never appears" depth="quick"}
Find the round.

:::machine{#fig-powers-out spec="dm-07-powers-out" depth="quick"}
:::

:::step{why="2 and 12 share a factor, so no power of 2 is 1."}
2, 4, 8, 4, 8, …: the round starts at 4.
:::

:::step{why="From 2² on, even exponents give 4 and odd ones 8."}
50 is even.
:::

:::answer
**4.** Take the exponent only after the powers before the round.
:::
::::

::::example{#ex-powers-smallest view="row" level="gate" title="The smallest p with 2ᵖ mod 17 = 1" adds="only divisors of p − 1 can be the answer" depth="quick"}
Find it.

:::step{why="The order of 2 divides |ℤ₁₇*| = 16."}
Test only 1, 2, 4, 8, 16.
:::

:::step{why="2⁴ = 16 = −1."}
So 4 fails and 2⁸ = 1.
:::

:::answer
**8.** Three squarings settle it.
:::
::::

:::pyq{id="cse-2019-cs-21" view="row" title="3⁵¹ mod 5" tests="ex-powers" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-29" view="row" title="13⁹⁹ mod 17" tests="ex-powers" depth="quick"}
:::
:::pyq{id="it-2007-cs-16" view="row" title="The smallest exponent for 3" tests="ex-powers-smallest" depth="quick"}
:::
:::practice{id="nx-dm-07-05-q01" view="row" title="7²⁰²⁷ mod 11" depth="quick"}
:::
:::practice{id="nx-dm-07-05-q02" view="row" title="2⁷⁰ mod 24" depth="quick"}
:::
:::practice{id="nx-dm-07-05-q03" view="row" title="The smallest exponent for 5" depth="quick"}
:::

## Ring, integral domain or field?

**Spot it:** “which of these is a field?”, “subfield”, “integral domain”, or a set with both + and ×.

| Name | What it adds |
|---|---|
| ring | + is an abelian group, × is associative and distributes over + |
| commutative ring | a × b = b × a |
| integral domain | has 1 ≠ 0; a × b = 0 only if a = 0 or b = 0 |
| field | every element except 0 has an inverse for × |

:::machine{#fig-field spec="dm-07-field" depth="quick"}
:::

:::machine{#fig-ladder-ring spec="dm-07-ladder-ring" depth="quick"}
:::

::::example{#ex-fields level="medium" title="a + b√3 with integers a, b" depth="quick"}
Which name fits, under the usual + and ×?

:::step{why="√3 × √3 = 3, so products keep the form. The laws come from the real numbers."}
A commutative ring with 1 = 1 + 0√3.
:::

:::step{why="Real numbers have no zero divisors."}
An integral domain.
:::

:::step{why="1/2 has not the form a + b√3 with integers."}
2 has no inverse.
:::

:::answer
**An integral domain, not a field.** With rational a and b it is a field.
:::
::::

:::trick{#trick-prime-field title="ℤₙ is a field exactly when n is prime" depth="quick"}
If n = a × b with smaller factors, then a × b = 0 in ℤₙ.
- **Works when:** the structure is ℤₙ itself.
- **Fails when:** you only know the number of elements. A field with 4 elements exists, but it is not ℤ₄.
- **Example:** ℤ₇ is a field. ℤ₉ is not: 3 × 3 = 0.
:::

:::trick{#trick-subfield title="Add two, invert one" depth="quick"}
To refuse a subfield, add 1 + 1 and invert 2.
- **Works when:** the set misses one of the results.
- **Fails when:** both are inside. The numbers 0 and k/2ᵐ hold 2 and 1/2, but not 1/3.
- **Example:** complex numbers with |z| ≤ 1 hold 1, but not 1 + 1 = 2.
:::

::::example{#ex-fields-even view="row" level="easy" title="The even integers" adds="a ring need not have a 1" depth="quick"}
How far do they climb with + and ×?

:::machine{#fig-ladder-even-ring spec="dm-07-ladder-even-ring" depth="quick"}
:::

:::step{why="Sums, differences and products of even numbers are even."}
A commutative ring.
:::

:::step{why="1 is odd."}
An integral domain needs 1.
:::

:::answer
**A commutative ring without 1.**
:::
::::

::::example{#ex-fields-five view="row" level="medium" title="ℤ₅" adds="every row holds a 1" depth="quick"}
Is it a field?

:::machine{#fig-field-five spec="dm-07-field-five" depth="quick"}
:::

:::step{why="No product of 1 to 4 is a multiple of 5."}
No zero divisors.
:::

:::step{why="1·1, 2·3 and 4·4 are 1 mod 5."}
Every element except 0 has an inverse.
:::

:::answer
**Yes.** For × the element 0 never needs an inverse.
:::
::::

::::example{#ex-fields-root view="row" level="medium" title="a + b√2 with rational a, b" adds="an inverse found by a conjugate" depth="quick"}
Show that inverses exist.

:::machine{#fig-ladder-root spec="dm-07-ladder-root" depth="quick"}
:::

:::step{why="Multiply top and bottom by a − b√2."}
1/(a + b√2) = (a − b√2)/(a² − 2b²)
:::

:::step{why="a² = 2b² would make √2 rational."}
The bottom is 0 only for a = b = 0.
:::

:::answer
**A field**, between the rational and the real numbers.
:::
::::

::::example{#ex-fields-finite view="row" level="gate" title="A finite integral domain" adds="finite closes the gap to a field" depth="quick"}
Show that it is a field.

:::step{why="Take a ≠ 0 and multiply all elements by a."}
ax = ay gives a(x − y) = 0, so x = y: no two results are equal.
:::

:::step{why="A finite set that is mapped one-one into itself is covered."}
Some x gives ax = 1.
:::

:::answer
**Every a ≠ 0 has an inverse.** The integers show that “finite” is needed.
:::
::::

::::example{#ex-fields-subsets view="row" level="gate" title="Subsets with ⊕ and ∩" adds="a ring where every square is the element" depth="quick"}
The subsets of S, |S| ≥ 2, with ⊕ as + and ∩ as ×. Which name fits?

:::step{why="⊕ gives an abelian group with ∅ as 0. ∩ is associative, commutative and distributes over ⊕."}
A commutative ring, with S as 1.
:::

:::step{why="Two disjoint sets that are not empty meet in ∅."}
Zero divisors.
:::

:::answer
**A commutative ring with 1, not an integral domain.** Here A × A = A and A + A = 0 for every A.
:::
::::

:::pyq{id="it-2008-it-26" view="row" title="Subfields of the complex numbers" tests="ex-fields-root" depth="quick"}
:::
:::pyq{id="cse-1994-b-38" view="row" title="A ring with a ∘ a = a" tests="ex-fields-subsets" depth="quick"}
:::
:::practice{id="nx-dm-07-05-q04" view="row" title="Which are fields?" depth="quick"}
:::
:::practice{id="nx-dm-07-05-q05" view="row" title="Zero divisors of ℤ₁₂" depth="quick"}
:::

:::proof{#proof-fermat of="“aᵖ⁻¹ = 1 mod p”" depth="deep"}
{1, …, p − 1} is a group of p − 1 elements under × mod p. By Lagrange, the order k of a divides p − 1. So
aᵖ⁻¹ is a power of aᵏ = 1. The same with ℤₙ* gives a to the power φ(n) = 1 mod n when gcd(a, n) = 1.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Reduce after every step. At 1 the powers repeat: keep the exponent's remainder.
- p prime: cut the exponent mod p − 1. In general mod φ(n), if gcd(a, n) = 1.
- Look for −1 first.
- With a common factor 1 never appears; find where the round starts.
- Ring, commutative, no zero divisors, inverses: that is the way up to a field.
- ℤₙ is a field exactly when n is prime. A finite integral domain is a field.
:::

Next: how to count, in the chapter that follows.
