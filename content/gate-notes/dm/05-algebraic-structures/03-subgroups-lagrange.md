---
id: subgroups-lagrange
subject: dm
chapter: algebraic-structures
title: Subgroups, cyclic groups, cosets and Lagrange
order: 3
prerequisites: [groups, equivalence-relations]
pyq_topics: [dm/groups]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every subgroup, coset, generator, count, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l5_03_subgroups.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: J. A. Gallian, Contemporary Abstract Algebra (chapters 3, 4, 6, 7 and 9); I. N. Herstein, Topics in Algebra."
updated: "2026-12-29"
---

A group has 84 elements. That is all you know: no table, no names, no rule. How large can a smaller group inside it be?
You might think that nothing can be said. In fact the answer is at most 42, and you can say it in five seconds. In GATE this one thought has been worth marks in 2014, 2018, 2020 and 2021.

:::why{#why-lagrange depth="quick"}
- **The problem:** Large groups are too large to look at. You want to understand them through the smaller groups inside.
- **The obvious way:** Test all subsets. A group with 84 elements has $2^{84}$ of them.
- **Where it hurts:** That is hopeless, and it teaches you nothing.
- **The idea:** Take one subgroup and push it around. Its copies all have the same size, they never overlap, and they cover everything. So the size of the subgroup must **divide** the size of the group. For most sizes the answer is "impossible" at once.
:::

:::terms{#terms-subgroups depth="quick"}
- **Subgroup $H$ of $G$:** a subset that is itself a group under the same operation. We write $H \le G$.
- **Proper subgroup:** a subgroup other than $G$ itself.
- **$\langle a \rangle$:** all powers of $a$, the subgroup that $a$ generates.
- **Cyclic:** a group that one element generates. That element is a **generator**.
- **Left coset $aH$:** all products $a * h$ with $h \in H$.
- **Index:** the number of cosets of $H$ in $G$.
:::

## Where this fits

- The order of an element comes from [groups](lesson:groups). Here it turns out to divide the size of the group.
- "Lies in the same coset" is an [equivalence relation](lesson:equivalence-relations). Its classes are the cosets.
- The next lesson uses the result to compute [huge powers](lesson:modular-rings-fields) by hand.

:::table{#radar title="GATE radar: subgroups" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 13 (1995–2021) |
| Pattern 1 | Largest or possible size of a subgroup: 2014, 2018, 2020 |
| Pattern 2 | Cyclic or not, generators: 2007, 2009, 2021 |
| Pattern 3 | A group given by a few rules: 2014 |
| Pattern 4 | Proofs with cosets and subgroups: 1995, 1999 |
| Pattern 5 | Relations on a group: 2019 |
| What examiners test | "divides" allows a size, it does not promise that a subgroup exists |
:::

## A group inside a group

:::intuition{#subgroup-intuition title="A closed circle of friends" depth="standard"}
Some elements of a group keep to themselves: combine two of them, and you get one of them again; undo one, and you still stay among them. Among the six moves of the triangle, the three turns are such a circle. The three flips are not: two flips give a turn.

You never need to check associativity. It holds for all elements of $G$, so also for these.
:::

:::definition{#subgroup-def term="Subgroup" depth="quick"}
A non-empty $H \subseteq G$ is a **subgroup** of $(G, *)$ if $H$ is a group under the same operation.

Each group has the two trivial subgroups $\{e\}$ and $G$.
:::

:::theorem{#subgroup-test name="Subgroup tests" depth="standard"}
Let $H$ be a non-empty subset of a group $G$. Then $H$ is a subgroup exactly if one of these holds:

- **two steps:** $a * b \in H$ and $a^{-1} \in H$ for all $a, b \in H$;
- **one step:** $a * b^{-1} \in H$ for all $a, b \in H$;
- **if $H$ is finite:** $a * b \in H$ for all $a, b \in H$. Closed is enough.
:::

:::proof{#proof-subgroup-test of="subgroup tests" depth="standard"}
**Idea first:** get $e$, then the inverses, then the products.

- One step gives two steps: with $b = a$ you get $e \in H$. With $a = e$ you get $b^{-1} \in H$. With $b^{-1}$ in the place of $b$ you get $a * b \in H$.
- Two steps give a group: $e = a * a^{-1}$ lies in $H$, and associativity is inherited.
- Finite: the powers $a, a^2, a^3, \dots$ all lie in $H$, so one of them repeats, and then some $a^k = e$. So $e \in H$ and $a^{-1} = a^{k-1} \in H$.
:::

:::theorem{#intersection name="Common part and union" depth="standard"}
- The intersection of two subgroups is a subgroup.
- The union of two subgroups is a subgroup **only if** one contains the other.
:::

:::proof{#proof-intersection of="common part and union" depth="standard"}
**Idea first:** for "and", every condition holds twice. For "or", mix one element from each side.

- $e$ lies in both, so the intersection is not empty. If $a$ and $b$ lie in both, then $a * b^{-1}$ lies in both.
- Let $a \in H$ but not in $K$, and $b \in K$ but not in $H$. If $a * b$ were in $H$, then $b = a^{-1} * (a * b)$ would be in $H$. If it were in $K$, then $a$ would be in $K$. So $a * b$ is outside the union, and the union is not closed.
:::

:::trap{#trap-union title="Even and by three" depth="quick"}
In the integers, the multiples of 2 and the multiples of 3 are subgroups. Their union holds 2 and 3, but not $2 + 3 = 5$. Their intersection is the set of multiples of 6. This pair answers both parts of the 1995 question.
:::

## Worked examples: subgroups

::::example{#ex-su-test level="easy" title="Closed is enough" depth="quick"}
Is $\{1, 4, 11, 14\}$ a subgroup of the 8 numbers $\{1, 2, 4, 7, 8, 11, 13, 14\}$ under multiplication modulo 15?

:::step{why="Multiply."}
$4 \cdot 11 = 44 \to 14$, $4 \cdot 14 = 56 \to 11$, $11 \cdot 14 = 154 \to 4$.
:::

:::step{why="The squares."}
$16$, $121$ and $196$ all leave 1.
:::

:::answer
Yes. It is finite and closed.
:::
::::

::::example{#ex-su-matrix level="medium" title="Determinant one" depth="standard"}
Do the real $2 \times 2$ matrices with determinant 1 form a subgroup of all non-singular ones?

:::step{why="Not empty."}
$\det I = 1$.
:::

:::step{why="One step: $\det(AB^{-1}) = \det A / \det B$."}
$1 / 1 = 1$.
:::

:::answer
Yes. The test needs one line, although the set is infinite.
:::
::::

::::example{#ex-su-integers level="gate" title="Subgroups of the integers" depth="standard"}
Which subgroup of $(\mathbb{Z}, +)$ is generated by 12 and 18?

:::step{why="Every sum $12x + 18y$ is a multiple of 6."}
Because $\gcd(12, 18) = 6$.
:::

:::step{why="6 itself appears."}
$18 - 12 = 6$.
:::

:::answer
All multiples of 6. And the intersection of the multiples of 12 and of 18 is the set of multiples of $\operatorname{lcm}(12, 18) = 36$.
:::
::::

::::example{#ex-su-relations level="gate" title="Two relations on a group" depth="standard"}
On a group let $a\,R_1\,b$ if $a = g^{-1} b g$ for some $g$, and $a\,R_2\,b$ if $a = b^{-1}$. Which one is an equivalence relation?

:::step{why="$R_1$ is reflexive with $g = e$, and symmetric with $g^{-1}$."}
From $a = g^{-1} b g$ follows $b = g a g^{-1}$.
:::

:::step{why="$R_1$ is transitive."}
$a = g^{-1} b g$ and $b = h^{-1} c h$ give $a = (hg)^{-1} c (hg)$.
:::

:::step{why="$R_2$ needs $a = a^{-1}$ for all $a$ to be reflexive."}
Wrong already in $\mathbb{Z}_3$.
:::

:::answer
Only $R_1$ (2019). It is called **conjugacy**.
:::
::::

**Recap.** One step: $a * b^{-1}$. For finite sets: closed. Intersections are fine, unions almost never.

## Cyclic groups

:::intuition{#cyclic-intuition title="One element does it all" depth="standard"}
Start at 0 on a clock with 12 hours and always go 5 further. You visit every hour before you are back. With steps of 8 you only ever see 0, 8 and 4. An element whose walk visits everyone is a generator. If there is at least one, the whole group is nothing but a clock with other names.
:::

**Try it: walk with each element.** Which ones visit everyone?

:::machine{#fig-orders spec="dm-05-orders" depth="quick"}
:::

- **Modulo 12:** the generators are 1, 5, 7 and 11, the numbers without a common factor with 12.
- **Modulo 7:** everyone except 0 is a generator, because 7 is prime.
- **Modulo 6, element 2:** it stays among 0, 2, 4. That is a subgroup.
- **Multiplication modulo 7:** 3 visits all six numbers. So this group is $\mathbb{Z}_6$ in disguise.

:::theorem{#cyclic-facts name="Cyclic groups" depth="standard"}
Let $G$ be cyclic with $n$ elements and generator $a$.

- $a^k$ is a generator exactly if $\gcd(k, n) = 1$. So there are $\varphi(n)$ generators, where $\varphi(n)$ counts the numbers from 1 to $n$ without a common factor with $n$.
- For **every** divisor $d$ of $n$ there is **exactly one** subgroup with $d$ elements, and it is cyclic too. There are no others.
- $G$ is abelian.
:::

:::proof{#proof-cyclic-facts of="cyclic groups" depth="standard"}
**Idea first:** count steps on the clock.

- $a^k$ has order $n / \gcd(k, n)$, from the last lesson. It is a generator exactly if this is $n$.
- Let $H$ be a subgroup, and let $a^m$ be its element with the smallest $m \ge 1$. Divide any other exponent by $m$ with remainder: the remainder also belongs to $H$, and it is smaller than $m$, so it is 0. So $H = \langle a^m \rangle$, and $m$ divides $n$. That is one subgroup for each divisor $m$, with $n / m$ elements.
- $a^i * a^j = a^{i + j} = a^j * a^i$.
:::

:::viz{#viz-lattice spec="subgroups-of-twelve" mode="animate" depth="standard"}
:::

:::trick{#trick-phi title="Compute φ" depth="standard"}
$$\varphi(n) = n \cdot \prod_{p \mid n} \left(1 - \frac1p\right), \quad p \text{ prime.}$$

**Example:** $\varphi(12) = 12 \cdot \frac12 \cdot \frac23 = 4$, and $\varphi(p) = p - 1$ for a prime.
In a cyclic group with $n$ elements there are exactly $\varphi(d)$ elements of order $d$ for each divisor $d$ of $n$.
**When it fails:** if the group is not cyclic. The Klein four-group has three elements of order 2, not $\varphi(2) = 1$.
:::

:::trap{#trap-abelian-cyclic title="Abelian is not cyclic" depth="quick"}
Cyclic implies abelian, but not the other way round. In the Klein four-group $\mathbb{Z}_2 \times \mathbb{Z}_2$ nobody has order 4. In general $\mathbb{Z}_m \times \mathbb{Z}_n$ is cyclic exactly if $\gcd(m, n) = 1$.
:::

## Worked examples: cyclic groups

::::example{#ex-cy-table level="easy" title="Generators from a table" depth="quick"}
A cyclic group has the rows $a$: $a\,b\,c\,d$, $b$: $b\,a\,d\,c$, $c$: $c\,d\,b\,a$, $d$: $d\,c\,a\,b$. Which elements are generators?

:::step{why="The identity repeats the head of the table."}
$a$. It is no generator.
:::

:::step{why="$b * b = a$."}
Order 2, no generator.
:::

:::step{why="$c * c = b$, which is not $a$."}
So $c$ has order 4.
:::

:::answer
$c$, and with it its inverse $d$ (2009). In a cyclic group of order 4 there are $\varphi(4) = 2$ generators.
:::
::::

::::example{#ex-cy-count level="medium" title="Elements of a given order" depth="standard"}
How many elements of order 10 does $\mathbb{Z}_{40}$ have? How many subgroups does it have?

:::step{why="$10$ divides $40$."}
$\varphi(10) = 4$ elements: 4, 12, 28, 36.
:::

:::step{why="One subgroup for each divisor."}
$40 = 2^3 \cdot 5$ has $4 \cdot 2 = 8$ divisors.
:::

:::answer
4 elements and 8 subgroups.
:::
::::

::::example{#ex-cy-abelian4 level="gate" title="Abelian groups of order 4, 8 and 36" depth="standard"}
How many abelian groups are there, up to names, with 4, 8 and 36 elements?

:::step{why="Every finite abelian group is a product of cyclic groups whose sizes are powers of primes."}
So split each exponent into a sum.
:::

:::step{why="$4 = 2^2$: $2$ or $1 + 1$."}
2 groups: $\mathbb{Z}_4$ and $\mathbb{Z}_2 \times \mathbb{Z}_2$.
:::

:::step{why="$8 = 2^3$: $3$, $2 + 1$, $1 + 1 + 1$."}
3 groups.
:::

:::step{why="$36 = 2^2 \cdot 3^2$."}
$2 \cdot 2 = 4$ groups.
:::

:::answer
2 (this is 2007), 3 and 4.
:::
::::

::::example{#ex-cy-units level="gate" title="Is it cyclic?" depth="standard"}
Are the numbers without a common factor with $n$ cyclic under multiplication, for $n = 9$ and $n = 15$?

:::step{why="$n = 9$: $\{1, 2, 4, 5, 7, 8\}$, walk with 2."}
$2, 4, 8, 7, 5, 1$ visits all six.
:::

:::step{why="$n = 15$: 8 elements."}
$7, 4, 13, 1$ has order 4, and no order is larger: 2, 8, 7 and 13 have order 4, and 4, 11 and 14 have order 2.
:::

:::answer
Cyclic for 9, not cyclic for 15.
:::
::::

**Recap.** $\varphi(n)$ generators, one subgroup for each divisor. Cyclic implies abelian, not the reverse.

## Cosets and Lagrange's theorem

:::intuition{#coset-intuition title="Tiles of equal size" depth="standard"}
Take the subgroup $H$ as a tile. Move it by $a$, and it covers $aH$: just as many elements, because different elements stay different. Move it by $b$: either it lands exactly on a place already covered, or it does not touch it at all. It never overlaps by half. So you can lay out the whole group with equal tiles, and no tile must be cut. The size of the tile divides the size of the floor.
:::

**Try it: lay out the group.** Tap an element that no row covers yet.

:::machine{#fig-cosets spec="dm-05-cosets" depth="quick"}
:::

- **Modulo 12:** the subgroup $\{0, 4, 8\}$ needs 4 rows. $4 \cdot 3 = 12$.
- **Triangle, one flip:** left and right cosets are different. Compare $aH$ and $Ha$.
- **Change the generators** and try to get a subgroup with 5 of the 12 elements. You will not succeed.

:::theorem{#coset-facts name="Three facts about cosets" depth="standard"}
Let $H$ be a subgroup of $G$.

1. $|aH| = |H|$.
2. Two cosets $aH$ and $bH$ are equal or have nothing in common.
3. $aH = bH$ exactly if $a^{-1} * b \in H$.
:::

:::proof{#proof-coset-facts of="three facts about cosets" depth="standard"}
**Idea first:** multiply by $a^{-1}$, and everything is back inside $H$.

- (1) $h \mapsto a * h$ reaches all of $aH$. From $a * h = a * h'$ you may cancel $a$, so it is one-to-one.
- (2) Let $x$ lie in both: $x = a * h_1 = b * h_2$. Then $a = b * h_2 * h_1^{-1}$ lies in $bH$, and so does every $a * h$. So $aH \subseteq bH$. By symmetry they are equal.
- (3) $aH = bH$ exactly if $b = a * h$ for some $h \in H$, that is, $a^{-1} * b \in H$.
:::

:::theorem{#lagrange name="Lagrange's theorem" depth="standard"}
If $H$ is a subgroup of a finite group $G$, then $|H|$ divides $|G|$, and the number of cosets is $\frac{|G|}{|H|}$.
:::

:::proof{#proof-lagrange of="lagrange's theorem" depth="standard"}
**Idea first:** count the tiles.

- Each $a \in G$ lies in the coset $aH$, because $a = a * e$. So the cosets cover $G$.
- By the facts above they do not overlap and all have $|H|$ elements.
- With $k$ cosets, $|G| = k \cdot |H|$.
:::

:::table{#lagrange-consequences title="What follows in one line each" depth="quick"}
| Consequence | Why |
|:--|:--|
| The order of every element divides $\lvert G \rvert$ | $\langle a \rangle$ is a subgroup with that many elements |
| $a^{\lvert G \rvert} = e$ for every $a$ | $\lvert G \rvert$ is a multiple of the order |
| $\lvert G \rvert$ prime: $G$ is cyclic, and every $a \ne e$ is a generator | only the sizes 1 and $p$ are possible |
| Every group with fewer than 6 elements is abelian | 2, 3, 5 are prime; for 4 see the last lesson |
| The largest proper subgroup has at most $\lvert G \rvert / p$ elements | $p$ is the smallest prime that divides $\lvert G \rvert$ |
| $\lvert H \cap K \rvert$ divides $\gcd(\lvert H \rvert, \lvert K \rvert)$ | the intersection is a subgroup of both |
:::

:::trap{#trap-converse title="It does not work backwards" depth="quick"}
"$d$ divides $|G|$" does **not** promise a subgroup with $d$ elements. The smallest counterexample is the group of the 12 rotations of a tetrahedron: it has no subgroup with 6 elements. For cyclic and for all abelian groups the reverse does hold, and for a prime $p$ that divides $|G|$ there is always an element of order $p$ (Cauchy).
:::

:::trick{#trick-largest title="Largest proper subgroup" depth="standard"}
Divide $|G|$ by its smallest prime factor. $84 / 2 = 42$ (2018) and $35 / 5 = 7$ (2020).

If a range is given, list the divisors: for 15 the divisors are 1, 3, 5, 15. "At least 4, but not all" leaves 5 (2014).

**When it fails:** the question must ask for the largest **possible** size. A particular group may have nothing that large, like the tetrahedron with 12.
:::

## Worked examples: Lagrange

::::example{#ex-la-fourteen level="easy" title="All sizes" depth="quick"}
Which sizes can a subgroup of a group with 14 elements have?

:::step{why="The divisors of 14."}
1, 2, 7, 14.
:::

:::step{why="By Cauchy there are elements of order 2 and 7."}
So all four sizes do occur.
:::

:::answer
1, 2, 7 and 14.
:::
::::

::::example{#ex-la-six level="medium" title="A group with 6 elements" depth="standard"}
$|G| = 6$ and $1 < |H| < 6$. Must $G$ be cyclic? Must $H$ be cyclic?

:::step{why="$|H|$ is 2 or 3."}
Both are prime, so $H$ is cyclic.
:::

:::step{why="$G$ can be $\mathbb{Z}_6$ or the group of the triangle."}
The second one is not even abelian.
:::

:::answer
$H$ always, $G$ not always (2021). A group that is not cyclic can consist of cyclic pieces.
:::
::::

::::example{#ex-la-relations level="gate" title="A group from two rules" depth="standard"}
$x^2 = y^2 = (xy)^2 = (yx)^2 = e$, and every element is a product of $x$'s and $y$'s. How large can the group be?

:::step{why="$xyxy = e$. Multiply by $x$ from the left and by $y$ from the right."}
$yx = xy$, because $x^{-1} = x$ and $y^{-1} = y$.
:::

:::step{why="So every product can be sorted."}
$x^i y^j$ with $i, j \in \{0, 1\}$.
:::

:::step{why="That gives at most 4 elements."}
And the Klein four-group reaches it.
:::

:::answer
4 (2014).
:::
::::

::::example{#ex-la-intersect level="gate" title="The common part" depth="standard"}
In a group with 72 elements, $|H| = 8$ and $|K| = 9$. What is $H \cap K$? And if $|K| = 12$?

:::step{why="The size of the intersection divides both."}
$\gcd(8, 9) = 1$.
:::

:::step{why="With 12."}
$\gcd(8, 12) = 4$, so 1, 2 or 4.
:::

:::answer
Only $e$ in the first case. In the second case at most 4 elements.
:::
::::

:::theorem{#product-size name="How much two subgroups cover together" depth="standard"}
Let $HK$ be the set of all products $h * k$ with $h \in H$ and $k \in K$. Then

$$|HK| = \frac{|H| \cdot |K|}{|H \cap K|}.$$
:::

:::proof{#proof-product-size of="how much two subgroups cover together" depth="standard"}
**Idea first:** count how often each product is made.

- There are $|H| \cdot |K|$ pairs $(h, k)$.
- $h * k = h' * k'$ means $h'^{-1} * h = k' * k^{-1}$. This element lies in both subgroups.
- So each product comes from exactly $|H \cap K|$ pairs: $(h * d,\ d^{-1} * k)$ for each $d$ in the common part.
:::

**Use:** a group with 15 elements cannot have two different subgroups with 5 elements. Their common part would be $\{e\}$, and $HK$ would need $5 \cdot 5 = 25$ places. Note that $HK$ itself need not be a subgroup. In the triangle group take $H = \{e, f\}$ and $K = \{e, g\}$ with two different flips $f$ and $g$. Then $HK$ has $2 \cdot 2 / 1 = 4$ elements, and 4 does not divide 6. So Lagrange says at once that this set is no subgroup, without a single multiplication. If the group is abelian, $HK$ always is a subgroup, because the factors can be sorted: $h k h' k' = (h h')(k k')$. So in the abelian case its size must also divide $|G|$, which rules out many cases.

::::check{#check-prime title="Quick check" depth="quick"}
A group has 17 elements. How many subgroups does it have, and how many generators?

:::answer
17 is prime. So the only subgroups are $\{e\}$ and $G$: 2 subgroups. All 16 elements other than $e$ generate it.
:::
::::

**Recap.** Tiles of equal size, no overlap: $|H|$ divides $|G|$. The order of an element divides $|G|$. The reverse is not promised.

## Even copies on both sides

:::intuition{#normal-intuition title="When cosets become numbers" depth="standard"}
Hours on a clock are cosets: "3 o'clock" is the set of all integers $3 + 12k$, and you add these sets by adding any two members. That works because left and right cosets agree. In the triangle group with one flip they do not agree, and adding sets breaks down.
:::

:::definition{#normal-def term="Normal subgroup" depth="quick"}
$H$ is a **normal** subgroup of $G$ if $aH = Ha$ for all $a \in G$. Then the cosets form a group themselves, with $aH \cdot bH = (a * b)H$. It is written $G / H$ and has $|G| / |H|$ elements.
:::

- In an abelian group every subgroup is normal.
- If $H$ has exactly two cosets, it is normal: one of them is $H$, and the other one is the rest, on both sides. The three turns of the triangle are an example.
- $\mathbb{Z}$ divided by the multiples of $n$ is $\mathbb{Z}_n$. This is where modular arithmetic comes from.

:::theorem{#kernel name="What a homomorphism forgets" depth="standard"}
Let $h: G \to K$ be a [homomorphism](lesson:binary-operations) between groups. Its **kernel** is the set of all $a$ with $h(a) = e$.

- The kernel is a normal subgroup of $G$.
- $h(a) = h(b)$ exactly if $a$ and $b$ lie in the same coset of the kernel.
- So for a finite $G$ the number of different values of $h$ is $\frac{|G|}{|\ker h|}$.
:::

:::proof{#proof-kernel of="what a homomorphism forgets" depth="standard"}
**Idea first:** $h$ respects products and inverses, so equal values cancel.

- If $h(a) = h(b) = e$, then $h(a * b^{-1}) = e * e^{-1} = e$. So the kernel passes the one-step test.
- $h(a) = h(b)$ means $h(a^{-1} * b) = e$, so $a^{-1} * b$ lies in the kernel. By the third fact about cosets, $a$ and $b$ lie in the same coset. From the other side you get the same with $b * a^{-1}$, so left and right cosets agree.
- One value for each coset, and Lagrange counts the cosets.
:::

:::trick{#trick-equal-crowds title="Equal crowds" depth="standard"}
A homomorphism sends the **same number** of elements to each value it takes. So count the elements that go to $e$, and divide.

**Example:** send each bit string of length 5 to 0 or 1 by the parity of its ones. Strings under exclusive or form a group with 32 elements. Both values occur, so each gets 16. No counting of strings was needed.
**When it fails:** if $h$ is no homomorphism. "The number of ones" itself takes values with 1, 5, 10, 10, 5, 1 strings.
:::

## Worked examples: cosets as elements

::::example{#ex-no-clock level="easy" title="Cosets of a clock" depth="quick"}
Write down the cosets of $H = \{0, 3, 6, 9\}$ in $\mathbb{Z}_{12}$, and add the cosets of 1 and 2.

:::step{why="There are $12 / 4 = 3$ of them."}
$H$, $1 + H = \{1, 4, 7, 10\}$ and $2 + H = \{2, 5, 8, 11\}$.
:::

:::step{why="Add any two members."}
$1 + 2 = 3$, or $10 + 5 = 15 \to 3$. Both lie in $H$.
:::

:::answer
$(1 + H) + (2 + H) = H$. The three cosets behave like $\mathbb{Z}_3$.
:::
::::

::::example{#ex-no-kernel level="medium" title="A kernel on a clock" depth="standard"}
Let $h: \mathbb{Z}_{12} \to \mathbb{Z}_{12}$ with $h(x) = 8x$ modulo 12. Find the kernel and the number of values.

:::step{why="$8x$ must be a multiple of 12."}
$x$ must be a multiple of $12 / \gcd(8, 12) = 3$, so the kernel is $\{0, 3, 6, 9\}$.
:::

:::step{why="Divide."}
$12 / 4 = 3$ values.
:::

:::answer
Kernel $\{0, 3, 6, 9\}$, and the values are 0, 8 and 4. The equation $8x = 4$ therefore has exactly 4 solutions.
:::
::::

::::example{#ex-no-triangle level="gate" title="Left and right" depth="standard"}
In the group of the triangle let $f$ be a flip and $H = \{e, f\}$. How many left cosets does $H$ have? Is $H$ normal?

:::step{why="$6 / 2 = 3$ left cosets."}
They are $H$, $rH$ and $r^2H$ for the turn $r$.
:::

:::step{why="$rH = \{r, rf\}$ and $Hr = \{r, fr\}$."}
$rf \ne fr$: turning and flipping do not commute.
:::

:::answer
3 cosets, and $H$ is not normal. The three turns, however, form a normal subgroup.
:::
::::

::::example{#ex-no-parity level="gate" title="Linear equations over bits" depth="standard"}
How many bit strings $x_1 \dots x_6$ satisfy $x_1 \oplus x_2 \oplus x_3 = 0$ and $x_3 \oplus x_4 \oplus x_5 \oplus x_6 = 0$?

:::step{why="Send $x$ to the pair of the two left sides."}
This is a homomorphism from 64 strings to pairs of bits.
:::

:::step{why="Do all 4 pairs occur?"}
$x_1$ changes only the first one, $x_4$ only the second one. Yes.
:::

:::step{why="Equal crowds."}
$64 / 4$.
:::

:::answer
16 strings. They form a subgroup: this is what the valid words of a code with two parity checks look like.
:::
::::

**Recap.** Normal means that left and right cosets agree, and then the cosets are a group. Every homomorphism gives such a picture, with equal crowds.

:::world{#world-subgroups depth="standard"}
- **Online security:** the key exchange of Diffie and Hellman works in a cyclic group. Its size is chosen with a large prime factor, because an attacker can use small subgroups. Lagrange tells you which sizes to fear.
- **Error-correcting codes:** the valid code words form a subgroup of all bit strings. A received word lies in some coset, and the coset tells you which error is likely.
- **Random numbers:** a simple generator walks through a cycle. You want the whole cycle, not a short one.
- **Rubik's cube:** if you take it apart and put it together at random, you land in one of 12 cosets. Only one of them can be solved.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1995-b-69-a" tests="intersection,subgroup-test" depth="standard"}
:::

:::pyq{id="cse-1995-b-69-b" tests="trap-union,intersection" depth="standard"}
:::

:::pyq{id="cse-1999-b-52-a" tests="coset-facts,proof-coset-facts" depth="standard"}
:::

:::pyq{id="cse-1999-b-52-b" tests="coset-facts,proof-coset-facts" depth="standard"}
:::

:::pyq{id="cse-1999-b-52-c" tests="lagrange,proof-lagrange" depth="standard"}
:::

:::pyq{id="cse-2007-cs-21" tests="ex-cy-abelian4,trap-abelian-cyclic" depth="standard"}
:::

:::pyq{id="cse-2009-cs-22" tests="ex-cy-table" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-3" tests="trick-largest" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-50" tests="ex-la-relations" depth="standard"}
:::

:::pyq{id="cse-2018-cs-19" tests="trick-largest" depth="standard"}
:::

:::pyq{id="cse-2019-cs-10" tests="ex-su-relations" depth="standard"}
:::

:::pyq{id="cse-2020-cs-18" tests="trick-largest" depth="standard"}
:::

:::pyq{id="cse-2021-1-cs-34" tests="ex-la-six" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-05-03-q01" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q02" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q03" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q04" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q05" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q06" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q07" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q08" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q09" depth="standard"}
:::

:::practice{id="nx-dm-05-03-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Subgroups on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Subgroup test | not empty, and $a * b^{-1} \in H$; finite: closed is enough |
| Intersection, union | always a subgroup; only if one contains the other |
| Cyclic with $n$ elements | $\varphi(n)$ generators, one subgroup for each divisor of $n$ |
| Elements of order $d$ | $\varphi(d)$ in a cyclic group, if $d$ divides $n$ |
| $\mathbb{Z}_m \times \mathbb{Z}_n$ | cyclic exactly if $\gcd(m, n) = 1$ |
| Cosets | equal size, equal or disjoint |
| Lagrange | $\lvert H \rvert$ divides $\lvert G \rvert$; the order of $a$ divides $\lvert G \rvert$; $a^{\lvert G \rvert} = e$ |
| Prime size | cyclic, only two subgroups |
| Largest proper subgroup | at most $\lvert G \rvert$ divided by its smallest prime factor |
| Normal | $aH = Ha$; then $G/H$ is a group |
| Homomorphism | takes $\lvert G \rvert / \lvert \ker h \rvert$ values, each equally often |
:::

## Common mistakes

- Reading Lagrange backwards: a divisor is possible, not promised.
- Taking the union of two subgroups as a subgroup.
- Believing that abelian means cyclic.
- Counting $e$ as a generator, or forgetting that the inverse of a generator is one too.
- Forgetting that a coset other than $H$ is **no** subgroup: it does not hold $e$.
- Dividing by the largest prime factor instead of the smallest.
