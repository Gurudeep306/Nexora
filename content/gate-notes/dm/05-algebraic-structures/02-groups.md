---
id: groups
subject: dm
chapter: algebraic-structures
title: Groups, abelian groups and group tables
order: 2
prerequisites: [binary-operations]
pyq_topics: [dm/groups]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every table, inverse, order, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l5_02_groups.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: J. A. Gallian, Contemporary Abstract Algebra (chapters 1 to 3); I. N. Herstein, Topics in Algebra."
updated: "2026-12-29"
---

Close your eyes. A friend takes a triangular tile out of its frame, turns it or flips it over, and puts it back. It fits perfectly. What could your friend have done?
There are exactly six possibilities. Whatever two moves come one after the other, the result is one of the same six. And every move can be taken back. A set of moves with this behaviour is a **group**, and the same rules govern numbers on a clock, permutations of cards, and the keys that protect your messages.

:::why{#why-groups depth="quick"}
- **The problem:** You want to solve equations like $a * x = b$ where the elements are not numbers: turns of a tile, shuffles of cards, keys.
- **The obvious way:** Try all $x$.
- **Where it hurts:** There may be more elements than atoms in the universe, and perhaps no $x$ works, or several do.
- **The idea:** Demand just enough that every such equation has **exactly one** solution. That takes four conditions: closed, associative, an identity, and an inverse for each element. Then $x = a^{-1} * b$, always.
:::

:::terms{#terms-groups depth="quick"}
- **Group:** a set with an operation that is closed, associative, has an identity, and gives every element an inverse.
- **Abelian:** also commutative. Named after Niels Henrik Abel.
- **Order of a group, $|G|$:** how many elements it has.
- **Order of an element $a$:** the smallest $k \ge 1$ with $a^k = e$.
- **Group table (Cayley table):** the table of the operation.
- **$\mathbb{Z}_n$:** the numbers $0, 1, \dots, n - 1$ with addition modulo $n$.
:::

## Where this fits

- A group is a [monoid](lesson:binary-operations) in which everything can be undone.
- All [bijections](lesson:functions) of a set onto itself form a group under composition.
- The [next lesson](lesson:subgroups-lagrange) looks at groups inside a group, and at the theorem that solves half of the GATE questions here.
- [Rings and fields](lesson:modular-rings-fields) put two operations on one set.

:::table{#radar title="GATE radar: groups" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 17 (1992–2024) |
| Pattern 1 | Which set is a group? 1995, 1996, 2002, 2005, 2006, 2010 |
| Pattern 2 | A table with gaps: 2004 |
| Pattern 3 | What makes a group abelian? 1994, 2009, 2022 |
| Pattern 4 | Inverses: 2005, 2023, 2024 |
| Pattern 5 | Proofs: 1992, 2000 |
| What examiners test | the zero that has no inverse, and "closed", which is forgotten first |
:::

## Four conditions

:::intuition{#group-intuition title="Moves that can be taken back" depth="standard"}
Think of the elements as **moves**, not as things. $a * b$ is "do one move, then the other".

- **Closed:** two moves in a row are again one of the moves.
- **Identity:** doing nothing is a move.
- **Inverse:** each move can be taken back.
- **Associative:** this one is free for moves. Three moves in a row are three moves in a row; there is nothing to put into brackets.
:::

**Try it: turn the body.** Choose two moves and watch that they equal one single move.

:::machine{#fig-solid spec="dm-05-solid" depth="quick"}
:::

- **Triangle:** six moves. Do a turn and a flip, then the same two in the other order. The results differ, so this group is not abelian.
- **Brick:** four moves, and each one takes itself back.
- **Square:** eight moves. Look at the table: every row shows every move exactly once.

:::definition{#group-def term="Group" depth="quick"}
$(G, *)$ is a **group** if

1. **closed:** $a * b \in G$ for all $a, b \in G$;
2. **associative:** $(a * b) * c = a * (b * c)$ for all $a, b, c \in G$;
3. **identity:** there is an $e \in G$ with $e * a = a * e = a$ for all $a \in G$;
4. **inverse:** for each $a \in G$ there is an $a^{-1} \in G$ with $a * a^{-1} = a^{-1} * a = e$.

If also $a * b = b * a$ for all $a, b$, the group is **abelian**.
:::

:::table{#is-group title="Group or not? The usual suspects" depth="quick"}
| Set | Operation | Group? | Reason |
|:--|:--|:--|:--|
| $\mathbb{Z}, \mathbb{Q}, \mathbb{R}$ | $+$ | abelian group | identity 0, inverse $-a$ |
| $\{0, 1, 2, \dots\}$ | $+$ | no | $1$ has no inverse |
| $\mathbb{Q}$ | $\times$ | **no** | 0 has no inverse |
| $\mathbb{Q} - \{0\}$, $\mathbb{R} - \{0\}$ | $\times$ | abelian group | inverse $1/a$ |
| negative rationals | $\times$ | no | not closed: $(-1)(-1) = 1$ |
| $\{1, \dots, p - 1\}$, $p$ prime | $\times$ mod $p$ | abelian group | nothing shares a factor with $p$ |
| non-singular $n \times n$ matrices | $\times$ | group, not abelian for $n \ge 2$ | $\det(AB) = \det A \cdot \det B \ne 0$ |
| upper triangular matrices, diagonal $\ne 0$ | $\times$ | group | product and inverse stay upper triangular |
| $\{1, \omega, \omega^2\}$, the cube roots of 1 | $\times$ | abelian group | $\omega \cdot \omega^2 = 1$ |
| subsets of $X$ | $A \mathbin{\Delta} B$ | abelian group | identity $\varnothing$, each set is its own inverse |
:::

:::trap{#trap-zero title="The zero" depth="quick"}
Under multiplication, look for 0 first. If 0 is in the set, and the set has more than one element, it is no group: $0 \cdot x = 0$ is never 1. This settles $(\{0, 1\}, \otimes)$ in 2000 and "the rational numbers under multiplication" in 1996.
:::

:::trick{#trick-four title="Kill it quickly" depth="standard"}
Check in the order in which things break most often:

1. **Closed?** Multiply two extreme elements: two negatives, the largest with itself, two numbers whose product reaches $0$ modulo $n$.
2. **Identity in the set?**
3. **An element without an inverse?** Zero, a singular matrix, a number that shares a factor with $n$.
4. **Associative?** For $+$, $\times$, matrices and composition it is known. Only a new rule needs work.

**Example:** $\{1, 2, 3, 5, 7, 8, 9\}$ modulo 10 (2006): $2 \cdot 3 = 6$ is missing, so it is not closed. But $3 \cdot 7 = 21 \to 1$, so 3 **does** have an inverse.
:::

## Worked examples: is it a group?

::::example{#ex-gr-evens level="easy" title="Even and odd" depth="quick"}
Do the even integers form a group under $+$? Do the odd integers?

:::step{why="Even: closed, associative, 0 is even, $-a$ is even."}
Yes.
:::

:::step{why="Odd: $1 + 1 = 2$."}
Not closed.
:::

:::answer
The even integers do, the odd integers do not.
:::
::::

::::example{#ex-gr-half level="medium" title="A new rule" depth="standard"}
On the positive rational numbers let $a * b = \frac{ab}{2}$. Is this a group?

:::step{why="Closed and associative."}
$(a * b) * c = \frac{abc}{4} = a * (b * c)$.
:::

:::step{why="Identity: $\frac{ae}{2} = a$."}
$e = 2$.
:::

:::step{why="Inverse: $\frac{ab}{2} = 2$."}
$b = \frac{4}{a}$, a positive rational number.
:::

:::answer
An abelian group with identity 2 and $a^{-1} = 4/a$.
:::
::::

::::example{#ex-gr-delta level="gate" title="The symmetric difference" depth="standard"}
Subsets of $X$ with $A \mathbin{\Delta} B = (A - B) \cup (B - A)$. Find the identity and the inverse of $A$.

:::step{why="Read it as a sum of bits: $x$ is in $A \mathbin{\Delta} B$ if it is in exactly one of the two."}
This is addition modulo 2 for every $x$ on its own.
- So it is closed, associative and commutative, because addition modulo 2 is.
:::

:::step{why="Identity: all bits 0."}
$\varnothing$.
:::

:::step{why="Inverse: $b + b = 0$ modulo 2."}
$A \mathbin{\Delta} A = \varnothing$.
:::

:::answer
A group in which **every element is its own inverse**. This is options A and D of 2023. The complement is wrong: $A \mathbin{\Delta} \bar{A} = X$.
:::
::::

::::example{#ex-gr-upper level="gate" title="Triangular matrices" depth="standard"}
Why is the set of upper triangular $3 \times 3$ matrices with $abc \ne 0$ on the diagonal a group?

:::step{why="Closed: the diagonal of a product of two upper triangular matrices is the product of the diagonals."}
No entry becomes 0.
:::

:::step{why="$I$ has the right form."}
Identity.
:::

:::step{why="Inverse: solve from the last row up."}
You divide only by $a$, $b$, $c$, and nothing appears below the diagonal.
- Matrix multiplication is associative.
:::

:::answer
A group (2005). It is not abelian.
:::
::::

**Recap.** Four conditions. Under multiplication look for zero, under "modulo $n$" look for common factors, and always ask "closed?" first.

## Tables that fill themselves

:::intuition{#latin-intuition title="Every row is a shuffle" depth="standard"}
In a group $a * x = b$ has exactly one solution. Read this in the table: in the row of $a$ the element $b$ stands **exactly once**. The same holds for columns. So a group table is a puzzle of the Sudoku kind: every element once in every row and once in every column. A few cells are often enough to force all the others.
:::

:::theorem{#cancel name="Cancelling and solving" depth="standard"}
In a group:

- if $a * x = a * y$, then $x = y$, and if $x * a = y * a$, then $x = y$;
- $a * x = b$ has exactly one solution, $x = a^{-1} * b$, and $x * a = b$ has exactly one, $x = b * a^{-1}$.
:::

:::proof{#proof-cancel of="cancelling and solving" depth="standard"}
**Idea first:** multiply by $a^{-1}$ on the side where $a$ stands.

- From $a * x = a * y$ follows $a^{-1} * (a * x) = a^{-1} * (a * y)$. Move the brackets: $e * x = e * y$, so $x = y$.
- $a * (a^{-1} * b) = (a * a^{-1}) * b = b$, so $a^{-1} * b$ is a solution. By the first part there is no second one.
:::

:::theorem{#finite-check name="A shortcut for finite sets" depth="standard"}
Let $S$ be finite, with an associative operation. If you may cancel on both sides, then $S$ is already a group.
:::

:::proof{#proof-finite-check of="a shortcut for finite sets" depth="standard"}
**Idea first:** cancelling makes every row a shuffle, and a shuffle hits everything.

- Fix $a$. By cancelling, the results $a * x$ are all different. There are as many results as elements, so every element appears. The same holds for $x * a$.
- So some $e$ has $a * e = a$. Any $b$ can be written as $x * a$, so $b * e = x * a * e = x * a = b$. In the same way there is an identity on the left, and two such identities are equal.
- $e$ stands in the row and in the column of $a$, so $a$ has an inverse.

"Finite" is needed: the positive integers under $+$ allow cancelling, and are no group.
:::

This is why $\{1, \dots, p - 1\}$ is a group under multiplication modulo a prime $p$: from $ax = ay$ it follows that $p$ divides $a(x - y)$, so $p$ divides $x - y$, so $x = y$. You need not name a single inverse. The proof only promises that one exists; to **find** it quickly for large numbers, you use the algorithm of Euclid, which waits in [modular arithmetic](lesson:modular-rings-fields).

**Try it: fill the table.** Tap a cell that is forced, or guess and see what breaks.

:::machine{#fig-latin spec="dm-05-latin" depth="quick"}
:::

- **2004:** the two given rows force everything. The last row is $c\ e\ a\ b$.
- **Three elements:** knowing the identity is enough. So there is only one group with 3 elements.
- **Four elements:** here you have a choice, and it leads to two different groups.
- **Five elements:** somebody claims $a * a = e$. Try to finish the table.

:::trap{#trap-latin title="A Sudoku is not yet a group" depth="quick"}
"Each element once in each row and column" is necessary, but not enough: associativity is still missing. With 5 elements and $a * a = e$ you can fill the table completely, and it is still no group.
:::

:::theorem{#small-groups name="Small groups" depth="standard"}
Up to the names of the elements there is one group with 1, 2, 3 and 5 elements. With 4 elements there are two: $\mathbb{Z}_4$ and the **Klein four-group**, in which every element is its own inverse. All of them are abelian. The smallest group that is not abelian has 6 elements: the moves of the triangle.
:::

:::trick{#trick-table title="Name the elements after powers" depth="standard"}
Rows are given, and one element $a$ has $a * a \ne e$. Then write the other elements as powers of $a$.

**Example (2004):** $a * a = b$ and $a * b = c$ and $a * c = e$. So $b = a^2$, $c = a^3$, $a^4 = e$. The last row is $c * a = a^4 = e$, $c * b = a^5 = a$, $c * c = a^6 = b$: that is $c\ e\ a\ b$, without a single guess.

**When it fails:** if every element is its own inverse. Then use the Sudoku rule.
:::

## Worked examples: tables and equations

::::example{#ex-tb-solve level="easy" title="Solve an equation" depth="quick"}
In the group $\{1, 2, 4, 7, 8, 11, 13, 14\}$ under multiplication modulo 15 solve $7x = 2$.

:::step{why="Find $7^{-1}$."}
$7 \cdot 13 = 91 = 6 \cdot 15 + 1$, so it is 13.
:::

:::step{why="Multiply."}
$x = 13 \cdot 2 = 26 \to 11$.
:::

:::step{why="Check."}
$7 \cdot 11 = 77 = 75 + 2$.
:::

:::answer
$x = 11$.
:::
::::

::::example{#ex-tb-inverse level="medium" title="The inverse of a product" depth="standard"}
In a group simplify $(a * b^{-1})^{-1} * (a * c)$.

:::step{why="Turn the first bracket around."}
$(a * b^{-1})^{-1} = b * a^{-1}$.
:::

:::step{why="Put it in."}
$b * a^{-1} * a * c$.
:::

:::answer
$b * c$. Shoes before socks: the order turns around.
:::
::::

::::example{#ex-tb-count level="gate" title="How many tables?" depth="standard"}
The elements of a group are named $e, a, b, c$ and $e$ is the identity. How many different tables are possible?

:::step{why="Either every element is its own inverse."}
One table: $a * b$ must be $c$, and so on.
:::

:::step{why="Or the group is $\mathbb{Z}_4$. Then exactly one of $a, b, c$ has order 2."}
3 choices. The other two are inverse to each other, and swapping them gives the same table.
:::

:::answer
4 tables, but only 2 groups up to names.
:::
::::

::::example{#ex-tb-five level="gate" title="The claim that fails" depth="standard"}
Show that a group with 5 elements has no $a \ne e$ with $a * a = e$.

:::step{why="Pair each $x$ with $a * x$."}
The partner of $a * x$ is $a * a * x = x$ again.
:::

:::step{why="Nobody is paired with itself."}
$a * x = x$ would give $a = e$.
:::

:::step{why="So the elements fall into pairs."}
5 is odd.
:::

:::answer
Impossible. The same argument works for every odd number of elements.
:::
::::

**Recap.** Cancelling works, equations have one solution, and so every row and every column is a shuffle.

## Orders, and what makes a group abelian

:::intuition{#order-intuition title="Take one element for a walk" depth="standard"}
Start at $e$ and multiply by $a$ again and again: $e, a, a^2, a^3, \dots$ In a finite group you must come back to a place where you have been. The first place that repeats is $e$ itself, because by cancelling every repeat can be moved back to the start. The number of steps of this round trip is the **order** of $a$.
:::

**Try it: walk with one element.**

:::machine{#fig-wheel spec="dm-05-wheel" depth="quick"}
:::

- **Modulo 15:** find the inverse of 7. It is the **last** stop before the walk is back at 1.
- **Modulo 8:** every walk has at most two steps. Every element is its own inverse.
- **Modulo 9:** 2 visits everyone. Such an element is called a generator; the next lesson is about them.

:::theorem{#own-inverse name="Own inverses" depth="standard"}
- $a = a^{-1}$ exactly if $a^2 = e$, that is, if $a$ is $e$ or has order 2.
- A finite group of **even** order has an element $a \ne e$ with $a^2 = e$.
- If **every** element satisfies $a^2 = e$, the group is abelian.
:::

:::proof{#proof-own-inverse of="own inverses" depth="standard"}
**Idea first:** pair every element with its inverse.

- Multiply $a = a^{-1}$ by $a$: $a^2 = e$. The step can be reversed.
- The elements with $a \ne a^{-1}$ fall into pairs $\{a, a^{-1}\}$, so their number is even. If $|G|$ is even, the number of the others is even too. $e$ is one of them, so there is at least one more.
- Let every square be $e$. Then $a * b$ is its own inverse: $a * b = (a * b)^{-1} = b^{-1} * a^{-1} = b * a$.
:::

:::viz{#viz-pairs spec="inverse-pairs" mode="animate" depth="standard"}
:::

:::theorem{#abelian-tests name="Three ways to say abelian" depth="standard"}
For a group $G$ these mean the same:

1. $a * b = b * a$ for all $a, b$;
2. $(a * b)^2 = a^2 * b^2$ for all $a, b$;
3. $(a * b)^{-1} = a^{-1} * b^{-1}$ for all $a, b$.
:::

:::proof{#proof-abelian-tests of="three ways to say abelian" depth="standard"}
**Idea first:** cancel what both sides share.

- (1) gives (2): $a * b * a * b = a * a * b * b$, because the middle two may change places.
- (2) gives (1): from $a * b * a * b = a * a * b * b$ cancel $a$ on the left and $b$ on the right: $b * a = a * b$.
- (1) and (3): $(a * b)^{-1} = b^{-1} * a^{-1}$ always holds. So (3) says that all inverses commute, and every element is an inverse.
:::

:::trick{#trick-product-own title="Count own inverses place by place" depth="standard"}
In $\mathbb{Z}_{m} \times \mathbb{Z}_{n} \times \dots$ an element is its own inverse exactly if every place is. In $\mathbb{Z}_n$ this means $2x = 0$ modulo $n$: only $x = 0$ if $n$ is odd, and $0, n/2$ if $n$ is even. So the count is

$$2^{\text{number of even } n}.$$

**Example (2024):** $\mathbb{Z}_2 \times \mathbb{Z}_3 \times \mathbb{Z}_4$ has two even ones: $2^2 = 4$.
**When it fails:** the identity is counted too. If the question asks for elements of order 2, subtract 1.
:::

::::check{#check-units title="Quick check" depth="quick"}
Which pairs $\{1, x\}$ are groups under multiplication modulo 8?

:::answer
You need $x \cdot x = 1$ and $x \ne 1$. $3 \cdot 3 = 9 \to 1$, $5 \cdot 5 = 25 \to 1$, $7 \cdot 7 = 49 \to 1$. So $\{1, 3\}, \{1, 5\}, \{1, 7\}$. This is the answer of 2000.
:::
::::

## Worked examples: orders and abelian groups

::::example{#ex-or-table level="easy" title="Orders on a clock" depth="quick"}
Find the orders of $3$, $5$ and $6$ in $\mathbb{Z}_{12}$.

:::step{why="$3$: $3, 6, 9, 0$."}
4 steps.
:::

:::step{why="$5$: $5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7, 0$."}
12 steps.
:::

:::step{why="$6$: $6, 0$."}
2 steps.
:::

:::answer
4, 12 and 2. In $\mathbb{Z}_n$ the order of $a$ is $\frac{n}{\gcd(a, n)}$.
:::
::::

::::example{#ex-or-bits level="medium" title="Exclusive or" depth="standard"}
Bit strings of length 4 form a group under bitwise exclusive or. How many elements have order 2?

:::step{why="Exclusive or is addition modulo 2 in every place."}
The group is $\mathbb{Z}_2 \times \mathbb{Z}_2 \times \mathbb{Z}_2 \times \mathbb{Z}_2$ with 16 elements.
:::

:::step{why="Every element is its own inverse."}
$s \oplus s = 0000$.
:::

:::step{why="The identity has order 1."}
Leave it out.
:::

:::answer
15.
:::
::::

::::example{#ex-or-product level="gate" title="Order of a pair" depth="standard"}
What is the order of $(2, 3)$ in $\mathbb{Z}_6 \times \mathbb{Z}_{12}$?

:::step{why="The order of 2 in $\mathbb{Z}_6$."}
$6 / \gcd(2, 6) = 3$.
:::

:::step{why="The order of 3 in $\mathbb{Z}_{12}$."}
$12 / 3 = 4$.
:::

:::step{why="Both places must be back at 0 at the same time."}
The least common multiple of 3 and 4.
:::

:::answer
12.
:::
::::

::::example{#ex-or-inverse level="gate" title="Order of the inverse" depth="standard"}
In a group, $a$ has order 10. Find the orders of $a^{-1}$, $a^4$ and $a^5$.

:::step{why="$(a^{-1})^k = (a^k)^{-1}$ is $e$ exactly when $a^k$ is."}
The same order: 10.
:::

:::step{why="$a^4$: the walk goes $4, 8, 12 \to 2, 6, 10 \to 0$."}
5 steps.
:::

:::step{why="$a^5$: $5, 10 \to 0$."}
2 steps.
:::

:::answer
10, 5 and 2. In general $a^k$ has order $\frac{n}{\gcd(k, n)}$.
:::
::::

**Recap.** The order of $a$ is the length of its walk. Own inverses come from order 2. Squares that behave, $(ab)^2 = a^2 b^2$, mean abelian.

## Permutations: the group behind all groups

:::intuition{#perm-intuition title="Shuffles with a name" depth="standard"}
A **permutation** is a bijection of a set onto itself. Write it as a set of round trips. $(1\ 3\ 4)(2\ 5)$ means: 1 goes to 3, 3 goes to 4, 4 goes back to 1, and 2 and 5 change places. Each number stands in one round trip only, so you can read off everything at once: where each number goes, how to undo it (run each trip backwards), and how often you must repeat it until everybody is at home.
:::

:::definition{#sym-def term="Symmetric group" depth="quick"}
All permutations of $\{1, \dots, n\}$ form the **symmetric group** $S_n$ under composition. It has $n!$ elements. In this lesson $f * g$ means: first $f$, then $g$.

A round trip through $k$ numbers is a **cycle of length $k$**. A cycle of length 2 is a **swap** (transposition).
:::

$S_3$ has $3! = 6$ elements. It is the same group as the moves of the triangle: number the corners, and every move shuffles the numbers. That is why the first non-abelian group has 6 elements.

:::theorem{#perm-order name="Order of a permutation" depth="standard"}
Written in separate cycles, a permutation has as its order the **least common multiple** of the lengths of the cycles.
:::

:::proof{#proof-perm-order of="order of a permutation" depth="standard"}
**Idea first:** the cycles do not disturb each other.

- After $k$ rounds, a cycle of length $m$ is back at the start exactly when $m$ divides $k$.
- The whole permutation is back when this holds for every cycle.
- The smallest such $k$ is the least common multiple.
:::

:::theorem{#cayley name="Cayley's theorem" depth="standard"}
Every group is a group of permutations: the row of $a$ in the table is a shuffle of the elements, and doing two such shuffles one after the other gives the row of the product.
:::

:::trick{#trick-cycles title="Cycle lengths tell you everything about orders" depth="standard"}
To find which orders occur in $S_n$, write $n$ as a sum of positive numbers in all ways, and take the least common multiple of each sum.

**Example:** $5 = 5 = 4 + 1 = 3 + 2 = 3 + 1 + 1 = 2 + 2 + 1 = 2 + 1 + 1 + 1 = 1 + 1 + 1 + 1 + 1$ gives the orders $5, 4, 6, 3, 2, 2, 1$. So $S_5$ has an element of order 6, although no cycle has length 6.

**When it fails:** if the cycles overlap, as in $(1\ 2)(2\ 3)$. First work out separate cycles.
:::

## Worked examples: permutations

::::example{#ex-pm-read level="easy" title="Undo and repeat" depth="quick"}
Let $f = (1\ 3\ 4)(2\ 5)$. Find $f^{-1}$, $f^2$ and the order of $f$.

:::step{why="Run each cycle backwards."}
$f^{-1} = (1\ 4\ 3)(2\ 5)$.
:::

:::step{why="$f^2$: take two steps each time."}
$1 \to 4$, $4 \to 3$, $3 \to 1$, and 2 and 5 stay. So $(1\ 4\ 3)$.
:::

:::step{why="Order."}
The least common multiple of 3 and 2.
:::

:::answer
$f^{-1} = (1\ 4\ 3)(2\ 5)$, $f^2 = (1\ 4\ 3)$, order 6.
:::
::::

::::example{#ex-pm-overlap level="medium" title="Overlapping swaps" depth="standard"}
Work out $(1\ 2) * (2\ 3)$, first the left, then the right. Does the order of the two matter?

:::step{why="$1 \to 2 \to 3$, then $3 \to 3 \to 2$, then $2 \to 1 \to 1$."}
So $(1\ 3\ 2)$.
:::

:::step{why="The other order: $1 \to 1 \to 2$, $2 \to 3 \to 3$, $3 \to 2 \to 1$."}
So $(1\ 2\ 3)$.
:::

:::answer
$(1\ 3\ 2)$ against $(1\ 2\ 3)$. They differ, so $S_3$ is not abelian. Two swaps of order 2 gave an element of order 3, so the order of a product cannot be read off the orders of its factors.
:::
::::

::::example{#ex-pm-count level="gate" title="Own inverses in S₄" depth="standard"}
How many permutations of 4 elements are their own inverse?

:::step{why="Only cycles of length 1 and 2 are allowed."}
Otherwise the order is larger than 2.
:::

:::step{why="No swap: the identity."}
1.
:::

:::step{why="One swap."}
$\binom{4}{2} = 6$.
:::

:::step{why="Two separate swaps."}
3 ways to pair four elements.
:::

:::answer
$1 + 6 + 3 = 10$ of the 24.
:::
::::

::::example{#ex-pm-shuffle level="gate" title="The longest wait" depth="standard"}
A machine shuffles 7 cards in the same way again and again. After how many shuffles at most is the old order back for the first time?

:::step{why="What decides the order?"}
The least common multiple of the cycle lengths, and the lengths add up to 7.
:::

:::step{why="Try the sums: $7$ gives 7. $5 + 2$ gives 10. $4 + 3$ gives 12. $3 + 2 + 2$ and $3 + 2 + 1 + 1$ give 6."}
The best is $4 + 3$.
:::

:::answer
12 shuffles.
:::
::::

**Recap.** Write a permutation in separate cycles. Undo by running backwards; the order is the least common multiple of the lengths.

:::world{#world-groups depth="standard"}
- **Rubik's cube:** its moves form a group with about $4.3 \cdot 10^{19}$ elements. Every solution is a product of a few generators.
- **Encryption:** exclusive or with a key is undone by the same key, because every element there is its own inverse.
- **RAID disks:** the parity disk stores the exclusive or of the others. If one disk is lost, one equation $a \oplus x = b$ gives it back, with exactly one solution.
- **3D graphics:** all rotations in space form a group. Games store them as matrices or quaternions and multiply them.
- **Chemistry:** the shape of a molecule has a group of moves, and it predicts which light the molecule absorbs.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1992-b-14-a" tests="own-inverse,proof-own-inverse" depth="standard"}
:::

:::pyq{id="cse-1994-a-10" tests="abelian-tests" depth="standard"}
:::

:::pyq{id="cse-1995-a-42" tests="is-group,trick-four" depth="standard"}
:::

:::pyq{id="cse-1996-a-29" tests="is-group,trick-four" depth="standard"}
:::

:::pyq{id="cse-1996-a-4" tests="trap-zero,is-group" depth="standard"}
:::

:::pyq{id="cse-2000-b-4-a" tests="trap-zero" depth="standard"}
:::

:::pyq{id="cse-2000-b-4-b" tests="check-units,own-inverse" depth="standard"}
:::

:::pyq{id="cse-2002-a-6" tests="is-group,trick-four" depth="standard"}
:::

:::pyq{id="cse-2004-cs-72" tests="trick-table,latin-intuition" depth="standard"}
:::

:::pyq{id="cse-2005-cs-13" tests="ex-tb-solve,order-intuition" depth="standard"}
:::

:::pyq{id="cse-2005-cs-46" tests="ex-gr-upper" depth="standard"}
:::

:::pyq{id="cse-2006-cs-3" tests="trick-four" depth="standard"}
:::

:::pyq{id="cse-2009-cs-1" tests="group-def" depth="standard"}
:::

:::pyq{id="cse-2010-cs-4" tests="is-group,group-def" depth="standard"}
:::

:::pyq{id="cse-2022-cs-17" tests="abelian-tests,own-inverse" depth="standard"}
:::

:::pyq{id="cse-2023-cs-41" tests="ex-gr-delta" depth="standard"}
:::

:::pyq{id="cse-2024-2-cs-53" tests="trick-product-own" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-05-02-q01" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q02" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q03" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q04" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q05" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q06" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q07" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q08" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q09" depth="standard"}
:::

:::practice{id="nx-dm-05-02-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Groups on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Group | closed, associative, identity, inverses |
| Under $\times$ | 0 kills it; modulo $n$ take only numbers without a common factor with $n$ |
| Equations | $a * x = b$ has exactly one solution, $a^{-1} * b$ |
| Table | each element once in each row and column; associativity is extra |
| Small groups | 1, 1, 1, 2, 1 groups with 1 to 5 elements, all abelian; first non-abelian: 6 |
| Order of $a$ | smallest $k \ge 1$ with $a^k = e$; the order of $a^k$ is $n / \gcd(k, n)$ |
| Order of a pair | the least common multiple |
| Own inverse | $a^2 = e$; exists beyond $e$ if $\lvert G \rvert$ is even |
| Permutation | order = least common multiple of the cycle lengths |
| Abelian | $(ab)^2 = a^2 b^2$, or all $a^2 = e$ |
:::

## Common mistakes

- Taking the rational numbers with 0 as a group under multiplication.
- Forgetting to check "closed".
- Writing $(a * b)^{-1} = a^{-1} * b^{-1}$. The order turns around.
- Cancelling across: from $a * x = y * a$ you may **not** conclude $x = y$.
- Counting the identity as an element of order 2. Its order is 1.
- Believing that a finite group must be abelian. The six moves of a triangle are not.
