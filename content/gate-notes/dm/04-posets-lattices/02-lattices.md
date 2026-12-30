---
id: lattices
subject: dm
chapter: posets-lattices
title: Lattices, complements and Boolean lattices
order: 2
prerequisites: [posets-hasse]
pyq_topics: [dm/posets]
est_minutes: 65
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every join, meet, complement, count, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l4_02_lattices.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (partial orderings, lattices)."
updated: "2026-12-29"
---

Two teams have written down which rights each member needs. Asha needs "read" and "comment", Ravi needs "read" and "delete". Which is the smallest set of rights that is
enough for both? And which rights do they share? You found both answers without thinking, because for sets there is always exactly **one** best
answer. In many orders there is none, or there are two that are equally good. The orders in which it always works are called lattices.

:::why{#why-lattices depth="quick"}
- **The problem:** A program compares versions, rights or types. Again and again it needs "the smallest thing that covers both" and "the largest thing that both contain".
- **The obvious way:** Search all things above the two, and take the smallest one.
- **Where it hurts:** Sometimes nothing lies above both. Sometimes two smallest things lie above both, and neither is better. The program has no answer, or two.
- **The idea:** Study exactly those orders in which every two elements have one nearest element above and one nearest below. There "nearest above" and "nearest below" become operations, and you can calculate with them like with plus and times.
:::

:::terms{#terms-lattices depth="quick"}
- **Join** $a \vee b$: the least upper bound of $a$ and $b$. Read "a join b".
- **Meet** $a \wedge b$: the greatest lower bound of $a$ and $b$. Read "a meet b".
- **Lattice:** a poset in which every two elements have a join and a meet.
- **0 and 1:** the least and the greatest element of a lattice, if they exist. They are names, not numbers.
- **Complement of $a$:** a partner $b$ with $a \vee b = 1$ and $a \wedge b = 0$.
:::

## Where this fits

- [Partial orders](lesson:posets-hasse) gave us upper bounds and the least of them. Here we ask that it **always** exists.
- [Sets](lesson:sets) are the model: union is the join, intersection the meet. The laws of sets come back, but not all of them hold in every lattice.
- The signs $\vee$ and $\wedge$ also stand for "or" and "and" in [logic](lesson:propositions-connectives). That is no accident: true and false form the smallest interesting lattice.

:::table{#radar title="GATE radar: lattices" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 11 (1992–2025) |
| Pattern 1 | Is this diagram, or this set with an order, a lattice? 1992, 1999, 2004, IT 2008, 2017, 2025 |
| Pattern 2 | Distributive or not, and how often the law holds: 2005, 2015 |
| Pattern 3 | Complements: 1997 |
| Pattern 4 | Draw the diagram: 1994, 2002 |
| What examiners test | two nearest bounds that cannot be compared; the diamond with three points in the middle |
:::

## Join and meet

:::intuition{#join-intuition title="Two people walk uphill" depth="standard"}
Put one person on $a$ and one on $b$. Both walk upwards along the lines. The points that **both** can reach are the upper bounds. If one of these
points lies below all the others, everybody would call it their meeting point: that is the join.

It can go wrong in two ways. Their ways never come together: no upper bound. Or they come together at two different points at the same time, and
neither point lies below the other: no **least** one. Walking downhill gives the meet.
:::

:::definition{#lattice-def term="Join, meet, lattice" depth="quick"}
In a poset $(L, \le)$:

- $a \vee b$ is the least upper bound of $\{a, b\}$, if it exists. $a \wedge b$ is the greatest lower bound, if it exists.
- $(L, \le)$ is a **lattice** if $a \vee b$ and $a \wedge b$ exist for **all** $a, b \in L$.
- It is **bounded** if it has a least element $0$ and a greatest element $1$. Every finite lattice is bounded.
:::

**Try it: choose two points.** White points are chosen, blue points are their common bounds. Yellow is the nearest one; two red ones mean that there is none.

:::machine{#fig-join spec="dm-04-join" depth="quick"}
:::

- **2008 (iii):** both $c$ and $d$ lie just above $a$ and $b$. Two red points, no join, no lattice.
- **2004:** two of the sets have nothing below them. Change to "2004 with {1}" and see what one more set repairs.
- **2017:** the diagram is a lattice already, so nothing must be added.

:::table{#famous-lattices title="Join and meet in the orders you know" depth="quick"}
| Order | Join | Meet |
|:--|:--|:--|
| numbers under $\le$ | the maximum | the minimum |
| positive integers under "divides" | lcm | gcd |
| $P(S)$ under $\subseteq$ | $\cup$ | $\cap$ |
| functions to $\{0, 1\}$, compared at each place | "or" at each place | "and" at each place |
| partitions under "refines" | the closure of the two together | all non-empty cuts of two blocks |
:::

:::trick{#trick-comparable title="Comparable pairs are free" depth="standard"}
If $a \le b$, then $a \vee b = b$ and $a \wedge b = a$. So test only pairs that **cannot** be compared. A total order is always a lattice.

**Why it works:** $b$ is an upper bound of both, and every upper bound lies above $b$. **When it fails:** never. In a diagram with one top and one bottom you usually need to test only a few pairs.
:::

:::trap{#trap-crossing title="The crossed square" depth="quick"}
Look for two points $a, b$ that both have lines up to the same two points $c, d$. If nothing lies between them and $c, d$ cannot be compared, then $a$ and $b$ have no
join, and $c$ and $d$ have no meet. This X between two levels is what most "not a lattice" diagrams hide.
:::

## Worked examples: is it a lattice?

::::example{#ex-lat-easy level="easy" title="Four divisors" depth="quick"}
Is $\{1, 2, 3, 6\}$ under "divides" a lattice? Is $\{1, 2, 3\}$?

:::step{why="Only 2 and 3 cannot be compared."}
Their common multiples in the set: in the first set 6, in the second none.
:::

:::step{why="Meets: common divisors of 2 and 3."}
1 in both sets.
:::

:::answer
The first is a lattice. The second is not: $2 \vee 3$ does not exist.
:::
::::

::::example{#ex-lat-gcd level="medium" title="lcm and gcd inside a set" depth="standard"}
Is $\{1, 2, 3, 12, 18, 36\}$ under "divides" a lattice?

:::step{why="Test the pairs that cannot be compared: 2 and 3, 12 and 18."}
Upper bounds of 2 and 3 are $12, 18, 36$.
:::

:::step{why="Is one of them the least?"}
$12 \nmid 18$ and $18 \nmid 12$, so 12 and 18 are both nearest.
:::

:::step{why="Do not use lcm blindly."}
$\operatorname{lcm}(2, 3) = 6$ is not in the set.
:::

:::answer
Not a lattice. The set of **all** divisors of 36 is one: there lcm and gcd never leave the set.
:::
::::

::::example{#ex-lat-repair level="gate" title="Which sets must join?" depth="standard"}
$S = \{\{1\}, \{2\}, \{1, 2, 3\}, \{1, 2, 4\}, \{1, 2, 3, 4\}\}$ under $\subseteq$. Which sets are needed to make it a lattice?

:::step{why="Go down: do $\{1\}$ and $\{2\}$ have a lower bound?"}
None in $S$. A set inside both can only be $\varnothing$.
:::

:::step{why="Go up from the same pair."}
$\{1, 2, 3\}$ and $\{1, 2, 4\}$ are both nearest. A set above $\{1\}, \{2\}$ and below both can only be $\{1, 2\}$.
:::

:::step{why="Test the pairs again."}
$\{1, 2, 3\} \wedge \{1, 2, 4\} = \{1, 2\}$, and all others are fine.
:::

:::answer
$\varnothing$ and $\{1, 2\}$ are needed, and they are enough.
:::
::::

::::example{#ex-lat-functions level="gate" title="Functions with values 0 and 1" depth="standard"}
$F$ is the set of all functions from $\{1, 2, 3, 4\}$ to $\{0, 1\}$, and $f \le g$ if $f(x) \le g(x)$ for every $x$. Is it a lattice? How many pairs $(f, g)$ have $f \le g$?

:::step{why="Work at one place."}
At each $x$ the greater of the two values is the least that covers both.
:::

:::step{why="Put the places together."}
$(f \vee g)(x) = \max(f(x), g(x))$ is an upper bound, and it lies below every other. The meet is the minimum.
:::

:::step{why="Count at one place, then multiply."}
$(f(x), g(x))$ may be $00, 01, 11$: 3 of 4. So $3^4 = 81$ pairs.
:::

:::answer
A lattice, with 81 pairs. A function to $\{0, 1\}$ is a subset in disguise, so this is $P(\{1, 2, 3, 4\})$. The 2025 question has $n$ places.
:::
::::

:::theorem{#lattice-laws name="The laws of every lattice" depth="standard"}
For all $a, b, c$ in a lattice:

| Law | Join | Meet |
|:--|:--|:--|
| Idempotent | $a \vee a = a$ | $a \wedge a = a$ |
| Commutative | $a \vee b = b \vee a$ | $a \wedge b = b \wedge a$ |
| Associative | $(a \vee b) \vee c = a \vee (b \vee c)$ | $(a \wedge b) \wedge c = a \wedge (b \wedge c)$ |
| Absorption | $a \vee (a \wedge b) = a$ | $a \wedge (a \vee b) = a$ |

And $a \le b$, $a \vee b = b$, $a \wedge b = a$ say the same.
:::

:::proof{#proof-laws of="the laws of every lattice" depth="standard"}
**Idea first:** translate each side into "least above" or "greatest below".

- **Idempotent, commutative:** the bounds of a pair do not depend on the order in which you name the two.
- **Associative:** both sides are the least upper bound of the three elements $a, b, c$.
- **Absorption:** $a \wedge b \le a$, so the join of $a$ with something below it is $a$. The other one is the same upside down.
- **The last line:** if $a \le b$, then $b$ is the least upper bound. If $a \vee b = b$, then $b$ is an upper bound of $a$, so $a \le b$.
:::

:::theorem{#finite-complete name="From two to many" depth="standard"}
In a lattice every **finite** non-empty subset has a join and a meet. A **complete** lattice has them for **every** subset. So every finite lattice is complete.
:::

:::proof{#proof-finite-complete of="from two to many" depth="standard"}
**Idea first:** take the elements in one after the other.

- $a_1 \vee a_2 \vee \dots \vee a_n$ is built by $n - 1$ joins of two elements, and by associativity it is the least upper bound of all of them.
- For the empty subset every element is an upper bound, so its join is the least element $0$. A finite lattice has one: the meet of all elements.
- **Infinite can fail:** $(\mathbb{N}, \le)$ is a lattice, but the set of all even numbers has no upper bound. It is not complete.
:::

::::check{#check-chain title="Quick check" depth="quick"}
How many different shapes do lattices with 4 elements have?

:::answer
Two. A finite lattice has a 0 and a 1. The two elements that remain can be compared (a chain of 4), or they cannot (the square on its corner). With 1, 2 and 3 elements there is
only the chain. These five diagrams are the answer of 1994.
:::
::::

**Recap.** Join: least above both. Meet: greatest below both. Test the pairs that cannot be compared, and look for two nearest bounds.

## Lattices in space

:::intuition{#block-intuition title="Every divisor has an address" depth="standard"}
A divisor of 60 is $2^a \cdot 3^b \cdot 5^c$ with $a \le 2$ and $b, c \le 1$. So it has an address $(a, b, c)$, and all addresses together are a box of points: 3 by 2 by 2.

- The lcm takes the greater exponent in each direction, the gcd the smaller one.
- So two points span a smaller box. Its greatest corner is the join, its least corner the meet.
- Stand the box on the corner $(0, 0, 0)$: now higher means greater, and you see the Hasse diagram.
:::

**Try it: turn the box, then stand it on its corner.** Tap two beads. Blue bars show the box between them.

:::machine{#fig-block spec="dm-04-block" depth="quick"}
:::

- **The first three lattices are the same cube** with other names: divisors of 30, subsets of $\{a, b, c\}$, functions to $\{0, 1\}$.
- **Divisors of 12 and 60:** some beads are not corners. Tap 2 first and read what the figure says about its complement.

:::theorem{#divisor-lattice name="The lattice of divisors" depth="standard"}
Let $n = p_1^{e_1} p_2^{e_2} \cdots p_k^{e_k}$. The divisors of $n$ under "divides" form a lattice $D_n$ with $\operatorname{lcm}$ as join and $\gcd$ as meet. It has
$(e_1 + 1)(e_2 + 1) \cdots (e_k + 1)$ elements, and its longest chain has $e_1 + \dots + e_k + 1$ elements.
:::

:::proof{#proof-divisor-lattice of="the lattice of divisors" depth="standard"}
**Idea first:** compare the exponents, one prime at a time.

- $a \mid b$ means that no exponent of $a$ is greater than that of $b$.
- So the smallest number above both $a$ and $b$ has the greater exponent for each prime. That is the lcm, and it still divides $n$. The gcd is the same with the smaller exponent.
- Each exponent is chosen freely from $0, \dots, e_i$: multiply the numbers of choices.
- A step up in a longest chain raises one exponent by one. There are $e_1 + \dots + e_k$ steps, and one element more than steps.
:::

## The distributive law

:::intuition{#dist-intuition title="A law that sets have and diamonds do not" depth="standard"}
For sets, $A \cup (B \cap C) = (A \cup B) \cap (A \cup C)$. It feels like a law of nature, but its proof looks inside the sets. In a lattice there is nothing to look into.
There are only points and lines, and with three points side by side between top and bottom the law breaks:

- $y$ and $z$ meet in 0, so $x \vee (y \wedge z) = x \vee 0 = x$.
- $x$ joins with each of them in 1, so $(x \vee y) \wedge (x \vee z) = 1 \wedge 1 = 1$.
:::

:::definition{#distributive-def term="Distributive lattice" depth="quick"}
A lattice is **distributive** if for all $x, y, z$

$$x \vee (y \wedge z) = (x \vee y) \wedge (x \vee z).$$

Then the law with $\vee$ and $\wedge$ exchanged holds as well.
:::

**Try it: work out both sides.** Tap points to set $x$, $y$ and $z$. The figure also counts for how many choices the law fails.

:::machine{#fig-triple spec="dm-04-triple" depth="quick"}
:::

- **Diamond:** 6 of 125 choices fail. That number is the heart of the 2015 question.
- **Pentagon:** only 2 choices fail. One would be enough.
- **Divisors of 12:** no choice fails.

:::theorem{#forbidden-shapes name="The two shapes that spoil it" depth="standard"}
A lattice is distributive if and only if it contains neither the **diamond** $M_3$ (three points side by side between two) nor the **pentagon** $N_5$ (two on one side, one on the
other) as a sublattice: five of its elements with this shape, and with the **same joins and meets** as in the whole lattice.
:::

:::proof{#proof-shapes of="the easy half" depth="standard"}
**Idea first:** a law that fails on five elements fails in the whole lattice.

- **Diamond:** $x \vee (y \wedge z) = x \vee 0 = x$, but $(x \vee y) \wedge (x \vee z) = 1$.
- **Pentagon** with $0 < a < c < 1$ and $b$ on the other side: $a \vee (b \wedge c) = a \vee 0 = a$, but $(a \vee b) \wedge (a \vee c) = 1 \wedge c = c$.
- The joins and meets are those of the whole lattice, so the law fails there too.

The other direction, that a lattice without the two shapes is distributive, is a longer proof. For GATE use the statement.
:::

:::trick{#trick-two-complements title="Two complements, not distributive" depth="standard"}
If one element has two different complements, the lattice is not distributive.

**Why it works:** let $b$ and $c$ both be complements of $a$ in a distributive lattice. Then $b = b \wedge 1 = b \wedge (a \vee c) = (b \wedge a) \vee (b \wedge c) = b \wedge c$, and in the same way $c = b \wedge c$. So $b = c$.
**When it fails:** the other way round. In the chain $1, 2, 4$ the 2 has no complement at all, and still the chain is distributive.
:::

:::trap{#trap-one-triple title="One good triple proves nothing" depth="quick"}
In the diamond the law holds for 119 of 125 choices. If you test a few triples and they are fine, you have shown nothing. One bad triple, on the other hand, settles the matter.
:::

## Worked examples: the distributive law

::::example{#ex-dist-easy level="easy" title="Chains are distributive" depth="quick"}
Show that every total order is a distributive lattice.

:::step{why="Join is the maximum, meet the minimum."}
The law says $\max(x, \min(y, z)) = \min(\max(x, y), \max(x, z))$.
:::

:::step{why="Try the two cases."}
If $x$ is at least one of $y, z$, both sides are $x$. If $x$ is smaller than both, both sides are $\min(y, z)$.
:::

:::answer
Both sides agree in every case.
:::
::::

::::example{#ex-dist-divisors level="medium" title="Divisor lattices are distributive" depth="standard"}
Why is $D_n$ distributive for every $n$?

:::step{why="Write each divisor by its exponents."}
lcm and gcd are max and min in each direction.
:::

:::step{why="Each direction is a chain."}
There the law holds by the last example.
:::

:::answer
If the law holds for every exponent, it holds for the numbers. The same argument works for $P(S)$ and for functions to $\{0, 1\}$.
:::
::::

::::example{#ex-dist-count level="gate" title="Count the bad triples of the diamond" depth="standard"}
In the diamond with 0, 1 and $a, b, c$ in the middle, for how many ordered triples $(x, y, z)$ does $x \vee (y \wedge z) = (x \vee y) \wedge (x \vee z)$ fail?

:::step{why="Put 0 or 1 among the three, or name one middle point twice."}
The three then lie in a chain or in a square, and there the law holds. So only three different middle points can fail.
:::

:::step{why="Check one of them."}
$a \vee (b \wedge c) = a$, but $(a \vee b) \wedge (a \vee c) = 1$. It fails, and by symmetry all others do.
:::

:::step{why="Count."}
$3! = 6$.
:::

:::answer
6 of $5^3 = 125$. So the law holds with probability $\frac{119}{125} = 0.952$, which is more than $\frac15$ and less than 1.
:::
::::

::::example{#ex-dist-hidden level="gate" title="Find the hidden pentagon" depth="standard"}
A lattice has $0 < p < q < 1$ and $0 < r < s < 1$, and no other lines between the two sides. Is it distributive?

:::step{why="Look for two on one side and one on the other."}
$\{0, p, q, r, 1\}$ has the shape of the pentagon.
:::

:::step{why="Check the joins and meets in the whole lattice."}
$p \vee r = q \vee r = 1$ and $p \wedge r = q \wedge r = 0$. They stay inside the five.
:::

:::answer
Not distributive. For instance $p \vee (r \wedge q) = p$, but $(p \vee r) \wedge (p \vee q) = q$.
:::
::::

**Recap.** Chains, sets and divisors are distributive. A diamond or a pentagon inside spoils it. Two complements of one element are the quick proof.

## Complements and Boolean lattices

:::intuition{#comp-intuition title="The other half" depth="standard"}
For a subset $A$ of $S$ there is exactly one set that completes it: $S - A$. Together they give everything, and they share nothing. In a lattice "together everything" means join 1, and "share nothing" means
meet 0. An element may have one such partner, several, or none.
:::

:::definition{#complement-def term="Complement, complemented, Boolean" depth="quick"}
In a bounded lattice, $b$ is a **complement** of $a$ if $a \vee b = 1$ and $a \wedge b = 0$.

- A lattice is **complemented** if every element has at least one complement.
- A lattice is **Boolean** (a Boolean algebra) if it is complemented **and** distributive. Then every element has exactly one complement.
:::

**Try it: look for partners.** Yellow is your point. Every other point shows its join and its meet with it; green ones are complements.

:::machine{#fig-partners spec="dm-04-partners" depth="quick"}
:::

- **1997:** $e$ has three complements. By the trick above, the lattice cannot be distributive.
- **Divisors of 12:** 2 has no partner. The 3 joins it in 6, and not in 12.
- **Divisors of 30:** each number has one partner, and the two multiply to 30.

:::viz{#viz-partners spec="divisor-partners" mode="animate" depth="standard"}
:::

:::theorem{#boolean-lattices name="Which lattices are Boolean?" depth="standard"}
- Every finite Boolean lattice looks like $P(S)$ for some finite $S$. So it has $2^k$ elements, and $k$ points directly above 0.
- $D_n$ is Boolean if and only if $n$ is **square-free**: no prime divides it twice.
- A chain with 3 or more elements is distributive, but not complemented.
:::

:::proof{#proof-boolean of="when D_n is Boolean" depth="standard"}
**Idea first:** look at one prime.

- A complement $b$ of $a$ needs, for each prime with exponent $e$ in $n$: the greater of the two exponents is $e$ and the smaller one is 0.
- So in every direction one of them has 0 and the other $e$. An $a$ with an exponent strictly between 0 and $e$ has no complement.
- If all $e_i = 1$, nothing lies between, and $n / a$ is the complement. If some $e_i \ge 2$, the prime $p_i$ itself has none.

**Sanity check:** $30 = 2 \cdot 3 \cdot 5$ has 8 divisors and is Boolean. $12 = 2^2 \cdot 3$ has 6, and 6 is no power of 2.
:::

:::trap{#trap-power-of-two title="A power of 2 is not enough" depth="quick"}
A Boolean lattice has $2^k$ elements, but the converse is false. The chain $1, 2, 4, 8$ has 4 elements and is not Boolean. $D_{24}$ has 8 divisors and is not Boolean either, because $4 \mid 24$.
:::

## Worked examples: complements

::::example{#ex-comp-easy level="easy" title="Partners in the divisors of 42" depth="quick"}
Find the complement of 6 in $D_{42}$. Is $D_{42}$ Boolean?

:::step{why="Factorise."}
$42 = 2 \cdot 3 \cdot 7$ is square-free, so every divisor has the partner $42 / a$.
:::

:::step{why="Check for 6."}
$42 / 6 = 7$: $\operatorname{lcm}(6, 7) = 42$ and $\gcd(6, 7) = 1$.
:::

:::answer
7, and $D_{42}$ is Boolean with $2^3 = 8$ elements.
:::
::::

::::example{#ex-comp-some level="medium" title="Who has a partner?" depth="standard"}
Which divisors of 60 have a complement in $D_{60}$?

:::step{why="Look at the exponents: $60 = 2^2 \cdot 3 \cdot 5$."}
The exponent of 2 must be 0 or 2, never 1. The others are free.
:::

:::step{why="Count and list."}
$2 \cdot 2 \cdot 2 = 8$ divisors: $1, 3, 4, 5, 12, 15, 20, 60$.
:::

:::answer
8 of the 12 divisors. The other four, $2, 6, 10, 30$, contain exactly one factor 2.
:::
::::

::::example{#ex-comp-several level="gate" title="Three ways up" depth="standard"}
A lattice consists of 0, 1 and three separate ways from 0 to 1. On the ways lie 1, 2 and 3 middle points. How many complements does the middle point of the first way have? How many has a point of the third way?

:::step{why="Two points on different ways meet only in 0 and 1."}
So they are complements of each other.
:::

:::step{why="Two points on the same way are comparable, so their join is one of them."}
Never complements.
:::

:::step{why="Count the points on the other ways."}
For the first way $2 + 3 = 5$. For the third way $1 + 2 = 3$.
:::

:::answer
5 and 3. The question of 1997 has ways with 2, 1 and 2 points, and asks for a point on a way with 2: $1 + 2 = 3$.
:::
::::

::::example{#ex-comp-classify level="gate" title="Sort them all" depth="standard"}
For each lattice say whether it is distributive, complemented, Boolean: the diamond, the pentagon, $D_{18}$, $P(\{a, b, c, d\})$.

:::step{why="Diamond and pentagon: complements?"}
In the diamond each middle point has the other two. In the pentagon $a$ and $c$ have $b$, and $b$ has both. Complemented, not distributive.
:::

:::step{why="$18 = 2 \cdot 3^2$."}
Distributive, as every $D_n$. The 3 has no complement.
:::

:::step{why="Subsets."}
Union, intersection and $S - A$: distributive and complemented.
:::

:::answer
Only $P(\{a, b, c, d\})$ is Boolean, with 16 elements.
:::
::::

:::world{#world-lattices depth="standard"}
- **Version numbers and types:** when two branches of a program meet, a compiler takes the join of the two types: the smallest type that holds both.
- **Access control:** the rights of a user in two groups are the join. Military security levels form a lattice, and information may only flow upwards.
- **Copies that must agree:** shared documents merge two states by a join. The laws "commutative, associative, idempotent" say that the messages may arrive in any order, and even twice.
- **Program analysis:** a compiler collects facts about variables in a finite lattice and climbs until nothing changes. A finite height means that it stops.
- **Digital circuits:** the Boolean lattice of 0 and 1 is what gates compute with.
:::

**Recap.** Partner: join 1, meet 0. Complemented and distributive is Boolean. $D_n$ is Boolean when $n$ is square-free, and then it has $2^k$ elements.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1992-b-14-b" tests="famous-lattices,lattice-def" depth="standard"}
:::

:::pyq{id="cse-1994-a-2-9" tests="check-chain,lattice-def" depth="standard"}
:::

:::pyq{id="cse-1997-a-18" tests="ex-comp-several,complement-def" depth="standard"}
:::

:::pyq{id="cse-1999-a-28" tests="lattice-def,complement-def" depth="standard"}
:::

:::pyq{id="cse-2002-b-52-b" tests="famous-lattices,boolean-lattices" depth="standard"}
:::

:::pyq{id="cse-2004-cs-73" tests="ex-lat-repair,finite-complete" depth="standard"}
:::

:::pyq{id="cse-2005-cs-9" tests="forbidden-shapes,trick-two-complements" depth="standard"}
:::

:::pyq{id="it-2008-it-28" tests="trap-crossing,lattice-def" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-34" tests="ex-dist-count,trap-one-triple" depth="standard"}
:::

:::pyq{id="cse-2017-2-cs-21" tests="trick-comparable,lattice-def" depth="standard"}
:::

:::pyq{id="cse-2025-2-cs-32" tests="ex-lat-functions,famous-lattices" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-04-02-q01" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q02" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q03" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q04" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q05" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q06" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q07" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q08" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q09" depth="standard"}
:::

:::practice{id="nx-dm-04-02-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Lattices on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Join, meet | least upper bound, greatest lower bound |
| Lattice | every two elements have both |
| How to test | only pairs that cannot be compared; look for two nearest bounds |
| Total order | always a lattice, always distributive |
| $D_n$ | lcm and gcd; $(e_1 + 1) \cdots (e_k + 1)$ elements; always distributive |
| Distributive | no diamond and no pentagon inside |
| Two complements of one element | not distributive |
| Complement | join 1 and meet 0 |
| Boolean | distributive and complemented; $2^k$ elements |
| $D_n$ Boolean | $n$ is square-free; the partner of $a$ is $n / a$ |
| Finite lattice | complete, with 0 and 1 |
:::

## Common mistakes

- Using lcm and gcd although the result is not in the set.
- Seeing an upper bound and stopping. The question is whether there is a **least** one.
- Calling a lattice Boolean because it has 4 or 8 elements.
- Testing the distributive law on a few triples and believing it.
- Writing $n / a$ for the complement in $D_n$ when $n$ is not square-free.
- Forgetting that a complement needs both: join 1 **and** meet 0.
