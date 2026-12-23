---
id: binary-operations
subject: dm
chapter: algebraic-structures
title: Operations, semigroups and monoids
order: 1
prerequisites: []
pyq_topics: [dm/groups]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every law, identity and table is worked out by _checks/dm/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (dm/groups); every key derived again in _checks/dm/ch07_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, and Judson, Abstract Algebra: Theory and Applications."
updated: "2026-12-23"
---

An operation ∘ on a set takes two elements and gives one result. GATE defines a new one in a line and asks
which laws it keeps. This lesson tests each law quickly, and says when a test is a proof.

## Test the operation

**Spot it:** “the operation is defined by x ∘ y = …”, then “associative”, “commutative” or “distributes”.

| Law | Must hold for all elements |
|---|---|
| closed | a ∘ b is in the set |
| associative | (a ∘ b) ∘ c = a ∘ (b ∘ c) |
| commutative | a ∘ b = b ∘ a |
| ∘ distributes over □ | a ∘ (b □ c) = (a ∘ b) □ (a ∘ c) |

One failing case refuses a law. To prove it, open both sides with letters.

:::machine{#fig-laws spec="dm-07-laws" depth="quick"}
:::

::::example{#ex-laws level="medium" title="x + y − xy on the integers" depth="quick"}
Is x ∘ y = x + y − xy associative? Is it commutative?

:::step{why="Swapping x and y changes nothing in the formula."}
Commutative: yes.
:::

:::step{why="Put x + y − xy in the place of the first number, and z second."}
(x ∘ y) ∘ z = x + y + z − xy − xz − yz + xyz
:::

:::step{why="The result treats x, y and z alike, so the other brackets give the same."}
x ∘ (y ∘ z) is the same sum.
:::

:::answer
**Both.** Associative and commutative.
:::
::::

:::trick{#trick-small-numbers title="Three small numbers, not 0" depth="quick"}
Put 1, 1, 1 and then 1, 2, 3 into both bracketings.
- **Works when:** a law is false. Most false laws break at once.
- **Fails when:** the tries use 0. For x² + y², the numbers 0, 0, 1 give 1 both ways, and the law is still false.
- **Example:** a + 2b with 1, 1, 1 gives 5 and 7: not associative.
:::

:::trick{#trick-hidden-product title="x + y + xy hides a product" depth="quick"}
Add 1: 1 + (x ∘ y) = (1 + x)(1 + y). A product is associative and commutative, so ∘ is too.
- **Works when:** the rule is x + y + c·xy, for any number c.
- **Fails when:** x and y have different weights: x + 2y + xy is not associative.
- **Example:** for x + y − xy use 1 − (x ∘ y) = (1 − x)(1 − y).
:::

:::trap{#trap-commutative title="Commutative does not give associative" depth="quick"}
The two laws are separate. x² + y² and the average are commutative only. “Take the first” is associative only.
:::

::::example{#ex-laws-minus view="row" level="easy" title="Subtraction" adds="a rule can break both laws at once" depth="quick"}
Test x − y on the integers.

:::machine{#fig-laws-minus spec="dm-07-laws-minus" depth="quick"}
:::

:::step{why="Both bracketings of 1, 1, 1."}
(1 − 1) − 1 = −1, but 1 − (1 − 1) = 1.
:::

:::answer
**Neither** associative nor commutative: 1 − 2 and 2 − 1 differ too.
:::
::::

::::example{#ex-laws-first view="row" level="medium" title="The first one wins" adds="associative without commutative" depth="quick"}
x ∘ y = x. Which laws hold?

:::machine{#fig-laws-first spec="dm-07-laws-first" depth="quick"}
:::

:::step{why="The result is always the leftmost number, wherever the brackets stand."}
Both bracketings of a, b, c give a.
:::

:::answer
**Associative, not commutative:** 1 ∘ 2 = 1, but 2 ∘ 1 = 2. Keep this one as a ready example.
:::
::::

::::example{#ex-laws-average view="row" level="medium" title="The average" adds="commutative without associative" depth="quick"}
x ∘ y = (x + y)/2 on the rational numbers.

:::machine{#fig-laws-average spec="dm-07-laws-average" depth="quick"}
:::

:::step{why="The number that joins last counts for a half, the others for a quarter."}
1, 1, 2 gives 1.5 one way and 1.25 the other way.
:::

:::answer
**Commutative, not associative.**
:::
::::

::::example{#ex-laws-spread view="row" level="gate" title="Does + spread over max?" adds="distributes has a direction" depth="quick"}
Does + distribute over max? Does max distribute over +?

:::machine{#fig-laws-spread spec="dm-07-laws-spread" depth="quick"}
:::

:::step{why="Adding the same a to two numbers does not change which is larger."}
a + max(b, c) = max(a + b, a + c), always.
:::

:::step{why="Try 1, 0, 0 the other way round."}
max(1, 0 + 0) = 1, but max(1, 0) + max(1, 0) = 2.
:::

:::answer
**+ over max: yes. max over +: no.** Read which rule stands outside.
:::
::::

::::example{#ex-laws-count view="row" level="gate" title="How many operations are there?" adds="counting tables instead of testing one" depth="quick"}
A set has 3 elements. Count all operations, the commutative ones, and those with a given identity e.

:::step{why="The table has 9 cells and each takes any of 3 values."}
All: 3⁹ = 19683.
:::

:::step{why="A commutative table is fixed by its diagonal and one side: 3 + 3 cells."}
Commutative: 3⁶ = 729.
:::

:::step{why="Row and column of e are forced. A square of 2 × 2 cells is free."}
With identity e: 3⁴ = 81.
:::

:::answer
**19683, 729 and 81.** For n elements: the powers of n are n², n(n + 1)/2 and (n − 1)².
:::
::::

:::pyq{id="cse-2024-1-cs-42" view="row" title="a + 2b and ab" tests="ex-laws-spread" depth="quick"}
:::
:::pyq{id="cse-2013-cs-1" view="row" title="x² + y²" tests="ex-laws-average" depth="quick"}
:::
:::pyq{id="cse-1994-a-2-2" view="row" title="Associative, not commutative" tests="ex-laws-first" depth="quick"}
:::
:::practice{id="nx-dm-07-01-q01" view="row" title="The distance of two numbers" depth="quick"}
:::
:::practice{id="nx-dm-07-01-q02" view="row" title="Commutative tables with an identity" depth="quick"}
:::

## Is there an identity?

**Spot it:** “identity element”, “neutral element”, or an element z with f(a, z) = a = f(z, a).

An **identity** e changes nothing, on either side: e ∘ x = x ∘ e = x for every x. In a table its row and its
column copy the headings. A set has at most one.

:::machine{#fig-identity spec="dm-07-identity" depth="quick"}
:::

::::example{#ex-identity level="medium" title="xy/3 on the positive rationals" depth="quick"}
Find the identity, and the element that takes x back to it.

:::step{why="x ∘ e = x must hold for every x."}
xe/3 = x gives e = 3. The rule is commutative, so the other side holds too.
:::

:::step{why="Now solve x ∘ y = 3."}
xy/3 = 3 gives y = 9/x.
:::

:::answer
**e = 3**, and x is undone by **9/x**.
:::
::::

:::trick{#trick-solve-e title="Solve x ∘ e = x for e" depth="quick"}
If e comes out as one fixed element of the set, test it from the other side too.
- **Works when:** the rule is a formula.
- **Fails when:** the order matters. x − e = x gives e = 0, but 0 − x is −x: no identity.
- **Example:** x + y − 3 gives e = 3.
:::

:::trick{#trick-extreme-end title="The identity sits at one end" depth="quick"}
For max it is the smallest element, for min the largest. For lcm it is 1, for ∪ it is ∅, for ∩ the whole set.
- **Works when:** the set really has that end.
- **Fails when:** it has not. max on all integers has no identity.
- **Example:** max on {5, 6, 7, …} has the identity 5.
:::

::::example{#ex-identity-lcm view="row" level="easy" title="lcm and gcd on 1, 2, 3, 6" adds="two rules on one set, two identities" depth="quick"}
Find the identity of lcm and of gcd on the divisors of 6.

:::machine{#fig-identity-lcm spec="dm-07-identity-lcm" depth="quick"}
:::

:::step{why="1 divides everything, and everything here divides 6."}
lcm(1, x) = x and gcd(6, x) = x.
:::

:::answer
**1 for lcm, 6 for gcd.**
:::
::::

::::example{#ex-identity-left view="row" level="medium" title="Only from the left" adds="a one-sided identity is not enough" depth="quick"}
x ∘ y = y on {1, 2, 3}. Is there an identity?

:::machine{#fig-identity-left spec="dm-07-identity-left" depth="quick"}
:::

:::step{why="Every row copies the headings, so every element works from the left."}
No column does: x ∘ e is e, not x.
:::

:::answer
**No.** Three left identities, no right one. With one on each side they would be equal.
:::
::::

::::example{#ex-identity-window view="row" level="gate" title="max on two sets" adds="the set decides, not only the rule" depth="quick"}
Has max an identity on all integers? On {0, 1, 2, …}?

:::machine{#fig-window spec="dm-07-window" depth="quick"}
:::

:::step{why="e must satisfy max(e, x) = x, so e ≤ x for every x."}
0 does it on {0, 1, 2, …}. Among all integers nothing is smallest.
:::

:::answer
**No on all integers, yes (0) from 0 up.**
:::
::::

::::example{#ex-identity-undo view="row" level="gate" title="Which integers can be undone?" adds="the identity first, inverses second" depth="quick"}
x ∘ y = x + y − xy on the integers. Which x have an inverse?

:::step{why="x + e − xe = x for every x means e(1 − x) = 0."}
The identity is 0.
:::

:::step{why="x + y − xy = 0 gives y = x/(x − 1)."}
For an integer y, x − 1 must be 1 or −1.
:::

:::answer
**Only 0 and 2**, and each undoes itself.
:::
::::

:::pyq{id="it-2006-cs-2" view="row" title="Three rules, which have one?" tests="ex-identity" depth="quick"}
:::
:::pyq{id="cse-1997-a-16" view="row" title="Maximum on the integers" tests="ex-identity-window" depth="quick"}
:::
:::practice{id="nx-dm-07-01-q03" view="row" title="x + y − 7" depth="quick"}
:::

## Semigroup, monoid or group?

**Spot it:** “is it a semigroup, a monoid or a group?”, or four options that go up this list.

Climb one rule at a time. The first rule that breaks decides the name.

| Name | What it adds |
|---|---|
| algebraic structure | closed |
| semigroup | associative |
| monoid | an identity |
| group | an inverse for every element |
| abelian group | commutative |

:::machine{#fig-ladder spec="dm-07-ladder" depth="quick"}
:::

**Rule:** “abelian” means commutative, and can stand before any of these names.

::::example{#ex-ladder level="medium" title="All 2 × 2 integer matrices under ×" depth="quick"}
How far do they climb?

:::step{why="Products of integer matrices are integer matrices, and matrix multiplication is associative."}
At least a semigroup.
:::

:::step{why="The identity matrix has integer entries."}
At least a monoid.
:::

:::step{why="The zero matrix can never give the identity matrix."}
Not a group.
:::

:::answer
**A monoid**, not commutative.
:::
::::

:::trick{#trick-undo title="Can every result be undone?" depth="quick"}
Look for one element that nothing takes back to e.
- **Works when:** the rule only grows things: joining, ∪, max, + on 0, 1, 2, …
- **Fails when:** you test one lucky element. Among the integers under ×, −1 is undone and 2 is not.
- **Example:** joining never gives the empty string back, so strings form a monoid.
:::

:::trick{#trick-pointwise title="Point by point, the numbers decide" depth="quick"}
For (f + g)(n) = f(n) + g(n) copy the name of the number set itself.
- **Works when:** each point is worked out alone.
- **Fails when:** functions are put one into the other. f(g(n)) and g(f(n)) differ.
- **Example:** functions into 0, 1, 2, … under + form an abelian monoid, as those numbers do.
:::

:::machine{#fig-climb spec="dm-07-climb" depth="quick"}
:::

::::example{#ex-ladder-even view="row" level="easy" title="Even integers under ×" adds="a smaller set can lose the identity" depth="quick"}
Name (even integers, ×).

:::machine{#fig-ladder-even spec="dm-07-ladder-even" depth="quick"}
:::

:::step{why="x × e = x needs e = 1."}
1 is not even.
:::

:::answer
**A semigroup**, and commutative.
:::
::::

::::example{#ex-ladder-ten view="row" level="medium" title="2, 4, 6, 8 under × mod 10" adds="the identity need not be 1" depth="quick"}
Can this be a group without 1?

:::machine{#fig-gates-ten spec="dm-07-gates-ten" depth="quick"}
:::

:::step{why="Look for a row that copies the headings."}
6 × 2 = 2, 6 × 4 = 4, 6 × 6 = 6, 6 × 8 = 8 mod 10. The identity is 6.
:::

:::step{why="Look for 6 in every row."}
2 × 8 = 6, 4 × 4 = 6 and 6 × 6 = 6.
:::

:::answer
**An abelian group** with identity 6.
:::
::::

::::example{#ex-ladder-sets view="row" level="medium" title="∪ against ⊕" adds="one set, two rules, two names" depth="quick"}
Name the subsets of S under ∪, and under ⊕ (in exactly one of the two).

:::machine{#fig-ladder-sets spec="dm-07-ladder-sets" depth="quick"}
:::

:::step{why="Both have the identity ∅."}
A ∪ B is never ∅ when A is not empty, but A ⊕ A = ∅.
:::

:::answer
**∪: a monoid. ⊕: an abelian group.**
:::
::::

::::example{#ex-ladder-one-one view="row" level="gate" title="One-one functions" adds="finite and infinite sets differ" depth="quick"}
All one-one functions A → A under composition. Is this a group?

:::step{why="A composition of one-one functions is one-one, and x ↦ x is one of them."}
Always a monoid.
:::

:::step{why="On a finite set, one-one means onto as well."}
Then each has an inverse: a group.
:::

:::step{why="On 0, 1, 2, … the function n ↦ n + 1 misses 0."}
Nothing in the set takes it back from both sides.
:::

:::answer
**A group when A is finite. Only a monoid when A is infinite.**
:::
::::

:::pyq{id="cse-2025-1-cs-39" view="row" title="Functions added point by point" tests="ex-ladder" depth="quick"}
:::
:::pyq{id="cse-2003-cs-7" view="row" title="Strings under joining" tests="ex-ladder" depth="quick"}
:::
:::practice{id="nx-dm-07-01-q04" view="row" title="Monoid, but not a group" depth="quick"}
:::
:::practice{id="nx-dm-07-01-q05" view="row" title="Functions multiplied point by point" depth="quick"}
:::

## Read answers from two tables

**Spot it:** two small made-up tables and equations in x and y.

:::machine{#fig-equations spec="dm-07-equations" depth="quick"}
:::

::::example{#ex-equations level="medium" title="Two equations, nine pairs" depth="quick"}
The figure uses these tables. Solve (a × x) + (b × y) = c and (x + y) × a = b.

| + | a | b | c | | × | a | b | c |
|---|---|---|---|---|---|---|---|---|
| **a** | b | c | a | | **a** | a | b | c |
| **b** | c | a | b | | **b** | b | a | c |
| **c** | a | b | c | | **c** | c | c | c |

:::step{why="a is the identity of ×, so a × x = x. And b × y is b, a, c for y = a, b, c."}
The first equation leaves (a, a), (b, b) and (c, c).
:::

:::step{why="Test only these three in the second equation: x + x is b, a, c."}
Only x = a gives b.
:::

:::answer
**One solution:** x = a, y = a.
:::
::::

:::trick{#trick-filter title="One equation filters the next" depth="quick"}
List the pairs that pass the first equation. Test only those in the second.
- **Works when:** the set is small and the tables are given.
- **Fails when:** you shorten with school algebra first. In made-up tables a × (x + y) and (a × x) + (a × y) may differ.
- **Example:** nine pairs become three, then one.
:::

:::trick{#trick-identity-row title="Find the identity row first" depth="quick"}
A row and column that copy the headings: products with that element need no lookup.
- **Works when:** both the row and the column copy.
- **Fails when:** only the row copies. Then x × a still needs the table.
- **Example:** a × x is just x in the tables above.
:::

::::example{#ex-tables-zero view="row" level="easy" title="The zero of the table" adds="a name is given by its row, not by its letter" depth="quick"}
Which element is the identity of + in the tables above?

:::machine{#fig-identity-plus spec="dm-07-identity-plus" depth="quick"}
:::

:::step{why="Look for the row a, b, c."}
It is the last row, and the last column is a, b, c too.
:::

:::answer
**c.** So c plays the part of 0, although it is the last letter.
:::
::::

::::example{#ex-tables-square view="row" level="medium" title="x + x = b and x × y = c" adds="an equation with one unknown goes first" depth="quick"}
Solve both, with the same tables.

:::machine{#fig-equations-square spec="dm-07-equations-square" depth="quick"}
:::

:::step{why="The diagonal of + is b, a, c."}
x + x = b gives x = a.
:::

:::step{why="a × y = y."}
y = c.
:::

:::answer
**x = a, y = c.** One solution.
:::
::::

::::example{#ex-tables-pairs view="row" level="gate" title="x + y = c and x × y = b" adds="reading a table backwards" depth="quick"}
How many pairs (x, y) solve both?

:::step{why="Find c inside the table of +."}
(a, b), (b, a) and (c, c).
:::

:::step{why="Look up × for these three."}
b, b and c.
:::

:::answer
**2 pairs:** (a, b) and (b, a).
:::
::::

:::pyq{id="cse-2003-cs-38" view="row" title="Two equations, how many pairs?" tests="ex-equations" depth="quick"}
:::
:::practice{id="nx-dm-07-01-q06" view="row" title="Two tables on p, q, r" depth="quick"}
:::

## Prove it from associativity alone

**Spot it:** “let (A, ∗) be a semigroup. Show that …”

Only two moves are allowed: **move the brackets**, and **replace** something by what is given.

:::machine{#fig-proof-inverse spec="dm-07-proof-inverse" depth="quick"}
:::

::::example{#ex-proof-identities level="medium" title="Two identities are one" depth="quick"}
e works from the left and f from the right. Show e = f.

:::step{why="e changes nothing from the left."}
e ∘ f = f
:::

:::step{why="f changes nothing from the right."}
e ∘ f = e
:::

:::answer
Both are the same product, so **e = f**.
:::
::::

:::trick{#trick-own-powers title="Powers of one element commute" depth="quick"}
a ∘ (a ∘ a) = (a ∘ a) ∘ a is associativity itself. So a and a ∘ a always commute.
- **Works when:** only one letter occurs.
- **Fails when:** a second letter comes in: ab and ba may differ.
- **Example:** if p ∗ p = q, then p ∗ q = p ∗ p ∗ p = q ∗ p.
:::

:::trick{#trick-two-tables title="Refuse it on two elements" depth="quick"}
Before you prove “every semigroup …”, test x ∘ y = x and x ∘ y = y on {0, 1}.
- **Works when:** the claim is false for one of them. That settles it.
- **Fails when:** both pass. x ∘ x = x holds in both, and still fails for +.
- **Example:** “ab = a gives a = b” fails for x ∘ y = x.
:::

::::example{#ex-proof-square view="row" level="easy" title="(ab)² = a²b² when ab = ba" adds="using the given fact exactly once" depth="quick"}
In a semigroup, ab = ba for two elements. Show (ab)² = a²b².

:::machine{#fig-proof-square spec="dm-07-proof-square" depth="quick"}
:::

:::step{why="Write the square out and look at the middle."}
(ab)(ab) = a(ba)b = a(ab)b
:::

:::answer
That is **a²b²**.
:::
::::

::::example{#ex-proof-cancel view="row" level="medium" title="Cancel from the left" adds="an inverse on one side is enough to cancel" depth="quick"}
A monoid has an element b with ba = e. Show: ax = ay gives x = y.

:::machine{#fig-proof-cancel spec="dm-07-proof-cancel" depth="quick"}
:::

:::step{why="Write b in front on both sides and move the brackets."}
(ba)x = (ba)y
:::

:::answer
ba = e, so **x = y**.
:::
::::

::::example{#ex-proof-idempotent view="row" level="gate" title="Some power is its own square" adds="finite means the powers repeat" depth="quick"}
Show that a finite semigroup has an element x with x ∘ x = x.

:::machine{#fig-powers-tail spec="dm-07-powers-tail" depth="quick"}
:::

:::step{why="The powers of a cannot all be different."}
From some point they go round in a loop of length L.
:::

:::step{why="Take a power aᵏ inside the loop where k is a multiple of L."}
Going on k more steps is a number of whole rounds.
:::

:::answer
So aᵏ ∘ aᵏ = a²ᵏ = **aᵏ**. In the figure: 4 × 4 = 16 = 4 mod 12.
:::
::::

:::pyq{id="cse-1998-b-64-a" view="row" title="Show a ∗ a = a" tests="ex-proof-idempotent" depth="quick"}
:::
:::pyq{id="cse-1998-b-64-b" view="row" title="Show a ∗ b ∗ a = a" tests="ex-proof-cancel" depth="quick"}
:::
:::pyq{id="cse-1998-b-64-c" view="row" title="Show a ∗ b ∗ c = a ∗ c" tests="ex-proof-cancel" depth="quick"}
:::
:::pyq{id="cse-1993-ii-c-28" view="row" title="p ∗ p = q" tests="ex-proof-square" depth="quick"}
:::
:::practice{id="nx-dm-07-01-q07" view="row" title="What follows from ab = ba?" depth="quick"}
:::

:::proof{#proof-hidden of="“x + y + c·xy is always associative”" depth="deep"}
For c = 0 the rule is +. For c ≠ 0 let h(x) = 1 + cx. Then h(x ∘ y) = 1 + cx + cy + c²xy = h(x)·h(y).

So h((x ∘ y) ∘ z) and h(x ∘ (y ∘ z)) are both h(x)·h(y)·h(z). As h is one-one, the two arguments are equal.
:::

:::summary{#summary title="On one screen" depth="quick"}
- One failing case refuses a law; only letters prove it.
- Commutative and associative do not give each other.
- An identity must work from both sides. For max it is the smallest element, if there is one.
- Climb: closed, associative, identity, inverses. The first break gives the name.
- Two tables: filter with one equation, then test the rest.
- In a semigroup you may move brackets and replace, nothing else.
:::

Next: [which monoids are groups](lesson:groups).
