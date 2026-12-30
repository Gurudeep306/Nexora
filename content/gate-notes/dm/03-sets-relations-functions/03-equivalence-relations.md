---
id: equivalence-relations
subject: dm
chapter: sets-relations-functions
title: Equivalence relations and partitions
order: 3
prerequisites: [relations]
pyq_topics: [dm/sets]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every class, count, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l3_03_equivalence.py on all partitions of small sets."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (equivalence relations, partitions)."
updated: "2026-12-29"
---

A photo folder has 900 pictures, and many are copies of the same shot under different names. You want one of each. The
program compares two files at a time and says "same" or "not the same". From these answers it must build **groups**, and
each picture must land in exactly one of them.

:::why{#why-equivalence depth="quick"}
- **The problem:** Turn answers about pairs ("these two are the same") into groups in which nobody is missing and nobody stands twice.
- **The obvious way:** Start a group with the first picture, and add everything that is "the same" as it.
- **Where it hurts:** If "the same" means "looks alike", then 1 is like 2 and 2 is like 3, but 1 is not like 3. In which group is 2? The groups overlap.
- **The idea:** Ask what "same" must obey so that groups always come out clean. Three rules are enough: same as itself, same both ways, and same as the same.
:::

:::terms{#terms-equivalence depth="quick"}
- **Equivalence relation:** a relation that is reflexive, symmetric and transitive. It is often written $a \sim b$.
- **Class of $a$:** $[a] = \{x : x \sim a\}$, everybody who is the same as $a$.
- **Representative:** any member of a class. It can stand for the whole class.
- **Partition of $A$:** a cut of $A$ into non-empty blocks that do not overlap and leave nobody out.
- **$a \equiv b \pmod n$:** $a - b$ is a multiple of $n$. It means the same remainder after division by $n$.
:::

## Where this fits

[The last lesson](lesson:relations) tested the three properties one at a time. Now all three hold together, and something new appears: the arrows
clump into blocks.

- [Functions](lesson:functions) give the easiest equivalence relations: "same value".
- The word returns in many subjects: equal states of an automaton, strongly connected parts of a graph, numbers modulo $n$.

:::table{#radar title="GATE radar: equivalence relations" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 15 (1992–2026) |
| Pattern 1 | Is this an equivalence relation, and how many classes? 1992, 1996, 2000, 2001, 2026 |
| Pattern 2 | $\cap$ and $\cup$ of two of them: 1998, 2005 |
| Pattern 3 | Count them, or their pairs: 1997, 1998, 2007 |
| Pattern 4 | A short proof from the definition: 1997, 2021, 2023 |
| What examiners test | transitivity; the union trap; $n$ and $n^2$ as smallest and largest |
:::

## When does "the same" make groups?

:::intuition{#same-intuition title="Colour the people, not the pairs" depth="standard"}
Give every person a shirt colour and call two people related when their shirts match. Then the three rules hold without any effort: my shirt
matches itself, matching goes both ways, and two people who match a third match each other. This lesson shows that **every** equivalence
relation is of this kind. There is always a hidden colour.
:::

:::definition{#equivalence-def term="Equivalence relation" depth="quick"}
A relation $\sim$ on $A$ is an **equivalence relation** if for all $a, b, c \in A$

- $a \sim a$ (reflexive),
- $a \sim b$ gives $b \sim a$ (symmetric),
- $a \sim b$ and $b \sim c$ give $a \sim c$ (transitive).
:::

:::theorem{#same-value name="Same value means equivalent" depth="standard"}
Let $f$ be any function on $A$. Then "$a \sim b$ when $f(a) = f(b)$" is an equivalence relation. Its classes are the sets of elements with one value.
:::

:::proof{#proof-same-value of="same value means equivalent" depth="standard"}
**Idea first:** $=$ has the three properties, and $\sim$ borrows them.

- $f(a) = f(a)$. If $f(a) = f(b)$ then $f(b) = f(a)$. If $f(a) = f(b)$ and $f(b) = f(c)$ then $f(a) = f(c)$.
:::

:::trick{#trick-hidden title="Find the hidden colour" depth="standard"}
Try to rewrite the rule as "something about $a$ equals the same thing about $b$". If you can, you are done: it is an equivalence relation, and the classes
are the possible values.

- "$a + b$ is even" becomes "$a$ and $b$ have the same parity": 2 classes.
- "$a \cdot b > 0$" on non-zero numbers becomes "same sign": 2 classes.

**Why it works:** that is the theorem above. **When it fails:** rules about distance, such as $|a - b| \le 2$, have no such value.
:::

:::trap{#trap-near title="Near is not the same" depth="quick"}
"$|a - b| \le 2$", "share a factor", "have a friend in common" are reflexive and symmetric. They are not transitive: small steps add up to a
large one. In GATE options these are the relations that look right and are wrong.
:::

## Worked examples: is it an equivalence relation?

::::example{#ex-eq-easy level="easy" title="Same remainder" depth="quick"}
On the integers let $a \sim b$ when $a - b$ is a multiple of 5. Show that it is an equivalence relation.

:::step{why="Reflexive: compare a number with itself."}
$a - a = 0 = 5 \cdot 0$.
:::

:::step{why="Symmetric: turn the difference round."}
If $a - b = 5k$, then $b - a = 5(-k)$.
:::

:::step{why="Transitive: add two differences."}
If $a - b = 5k$ and $b - c = 5l$, then $a - c = (a - b) + (b - c) = 5(k + l)$.
:::

:::answer
All three hold. The hidden colour is the remainder modulo 5.
:::
::::

::::example{#ex-eq-four level="medium" title="Four rules at a glance" depth="standard"}
Which are equivalence relations: (i) $a + b$ even on the integers; (ii) $a + b$ odd on the integers; (iii) $ab > 0$ on non-zero rationals; (iv) $ab \ge 0$ on the integers?

:::step{why="Look for a hidden colour."}
(i) is "same parity", (iii) is "same sign". Both are equivalence relations.
:::

:::step{why="For the others test the loops first."}
(ii) $a + a$ is even: no loops. It fails.
:::

:::step{why="(iv) has loops. Look for an element in the middle that suits everybody."}
$1 \cdot 0 \ge 0$ and $0 \cdot (-1) \ge 0$, but $1 \cdot (-1) < 0$. Not transitive.
:::

:::answer
(i) and (iii).
:::
::::

::::example{#ex-eq-both level="gate" title="Both ways of a one-way relation" depth="standard"}
$R$ is reflexive and transitive. Let $a\,E\,b$ when $a\,R\,b$ **and** $b\,R\,a$. Show that $E$ is an equivalence relation.

:::step{why="Reflexive is inherited."}
$a\,R\,a$, used twice, gives $a\,E\,a$.
:::

:::step{why="Symmetry is built into the rule."}
Swapping $a$ and $b$ only swaps the two halves of the "and".
:::

:::step{why="Transitive: go forward and come back."}
$a\,R\,b\,R\,c$ gives $a\,R\,c$, and $c\,R\,b\,R\,a$ gives $c\,R\,a$. So $a\,E\,c$.
:::

:::answer
$E$ is an equivalence relation (GATE 1997). With $R$ = "can reach" in a graph, the classes are the strongly connected components.
:::
::::

::::example{#ex-eq-circular level="gate" title="A strange rule" depth="standard"}
Let $R$ be reflexive and **circular**: $a\,R\,b$ and $b\,R\,c$ give $c\,R\,a$. Is $R$ an equivalence relation?

:::step{why="Use a loop to get symmetry."}
Take $a\,R\,b$ and $b\,R\,b$. Circular gives $b\,R\,a$.
:::

:::step{why="Now turn the circular result round."}
$a\,R\,b$ and $b\,R\,c$ give $c\,R\,a$, and symmetry gives $a\,R\,c$: transitive.
:::

:::step{why="Would it work without the loops?"}
The empty relation is circular, symmetric and transitive, but not reflexive on a non-empty set.
:::

:::answer
Yes, and "reflexive" cannot be left out. This is GATE 2021.
:::
::::

**Recap.** Three properties make "the same". Look for a hidden value first. If there is none, attack transitivity.

## Classes are the blocks of a cut

:::intuition{#block-intuition title="Sort the square and it falls into blocks" depth="standard"}
Write the relation as a square, but list the elements class by class. Everybody in a class is related to everybody in it, and to nobody else. So the
ones fill square blocks along the diagonal, and there is nothing outside. The cut of the set and the relation are two views of one thing.
:::

**Try it: move elements between classes.** Tap an element, then the class it shall go to. Then order the square class by class.

:::machine{#fig-classes spec="dm-03-classes" depth="quick"}
:::

- **1998:** classes $\{a, b, c\}$ and $\{d\}$ give $3^2 + 1^2 = 10$ pairs.
- **Remainder by 3:** three classes, and each number shows its class by its remainder.
- **2026:** "the product is a square" hides the colour "square-free part". So 1, 4, 9 are together, and 2, 8.

:::theorem{#classes-partition name="Equivalence relations and partitions are the same thing" depth="standard"}
- The classes of an equivalence relation on $A$ are a partition of $A$.
- Each partition of $A$ comes from exactly one equivalence relation: "is in the same block".
:::

:::proof{#proof-classes of="classes form a partition" depth="standard"}
**Idea first:** two classes that share one element are the same class.

- **Nobody is left out:** $a \sim a$, so $a \in [a]$. No class is empty for the same reason.
- **No overlap:** let $x$ be in $[a]$ and in $[b]$. Then $a \sim x \sim b$, so $a \sim b$. Whoever is related to $a$ is then related to $b$, and the other way round: $[a] = [b]$.
- **Back again:** from a partition, "same block" has a hidden colour, the name of the block. So it is an equivalence relation, and its classes are the blocks.
:::

:::definition{#finer-def term="Finer and coarser" depth="quick"}
$R$ is **finer** than $S$ when $R \subseteq S$: every $R$-class lies inside one $S$-class. "Same remainder by 6" is finer than "same remainder by 3". Equality
is the finest equivalence relation of all, $A \times A$ the coarsest.
:::

:::theorem{#pair-count name="Pairs in an equivalence relation" depth="standard"}
If the classes have sizes $k_1, \dots, k_m$, the relation has $k_1^2 + \dots + k_m^2$ pairs. With $n$ elements

- the **smallest** equivalence relation is equality, with $n$ pairs and $n$ classes;
- the **largest** is $A \times A$, with $n^2$ pairs and one class.
:::

:::proof{#proof-pair-count of="pairs in an equivalence relation" depth="standard"}
**Idea first:** each block of the square is full.

- A class of $k$ elements holds all $k \cdot k$ pairs, and there are no pairs between different classes.
- Every equivalence relation needs the $n$ loops, and the loops alone are already an equivalence relation. No relation has more than $n^2$ pairs.
:::

:::trap{#trap-size title="Not every number of pairs is possible" depth="quick"}
On 4 elements the number of pairs is a sum of squares with $k_1 + \dots + k_m = 4$: 4, 6, 8, 10 or 16. There is no equivalence relation with 12 pairs. And
classes need **not** have the same size.
:::

## Worked examples: classes

::::example{#ex-cl-mod level="easy" title="A class of remainders" depth="quick"}
$a \sim b$ when $a \equiv b \pmod 4$, on $\{1, 2, \dots, 14\}$. Find $[3]$, the number of classes and the number of pairs.

:::step{why="Go up and down in steps of 4."}
$[3] = \{3, 7, 11\}$.
:::

:::step{why="One class for each remainder."}
Remainder 1: 1, 5, 9, 13. Remainder 2: 2, 6, 10, 14. Remainder 3: 3, 7, 11. Remainder 0: 4, 8, 12.
:::

:::step{why="Add the squares of the sizes."}
$16 + 16 + 9 + 9 = 50$.
:::

:::answer
$[3] = \{3, 7, 11\}$, 4 classes, 50 pairs.
:::
::::

::::example{#ex-cl-pairs level="medium" title="From blocks to pairs" depth="standard"}
$A = \{a, b, c, d, e\}$ with the partition $\{a, c\}, \{b, d, e\}$. How many pairs does its relation have, and is $(c, d)$ one of them?

:::step{why="Square the block sizes."}
$2^2 + 3^2 = 13$.
:::

:::step{why="Ask for the blocks of $c$ and $d$."}
They are different blocks, so $(c, d)$ is not in the relation.
:::

:::answer
13 pairs, and $(c, d)$ is not one of them.
:::
::::

::::example{#ex-cl-functions level="gate" title="Functions that agree at one place" depth="standard"}
$F$ is the set of all functions from $\{1, 2, 3, 4\}$ to $\{1, 2, 3\}$. Let $f \sim g$ when $f(1) = g(1)$ and $f(2) = g(2)$. How many classes are there, and how large are they?

:::step{why="The hidden colour is the pair $(f(1), f(2))$."}
$3 \times 3 = 9$ values, so 9 classes.
:::

:::step{why="Inside a class the other two places are free."}
$3 \times 3 = 9$ functions in each.
:::

:::step{why="Check the total."}
$9 \times 9 = 81 = 3^4$ functions.
:::

:::answer
9 classes with 9 functions each. In 1996 there were 3 places and one had to agree: 3 classes of 9.
:::
::::

::::example{#ex-cl-square level="gate" title="The product is a square" depth="standard"}
On $\{1, 2, \dots, 20\}$ let $x \sim y$ when $xy$ is a square. Find $[2]$ and $[5]$.

:::step{why="Write each number as a square times a rest without square factors."}
$8 = 4 \cdot 2$, $18 = 9 \cdot 2$, $20 = 4 \cdot 5$.
:::

:::step{why="$xy$ is a square exactly when the two rests are equal."}
The hidden colour is the rest.
:::

:::step{why="Collect the numbers with rest 2 and with rest 5."}
Rest 2: $2, 8, 18$. Rest 5: $5, 20$.
:::

:::answer
$[2] = \{2, 8, 18\}$ and $[5] = \{5, 20\}$. Reflexive, symmetric and transitive come for free.
:::
::::

::::example{#ex-cl-given level="gate" title="Classes from a few facts" depth="standard"}
$\sim$ is an equivalence relation on $\{1, \dots, 8\}$. We know $1 \sim 4$, $6 \sim 2$, $4 \sim 7$, $2 \sim 3$, and that there are exactly 4 classes. How many pairs can $\sim$ have?

:::step{why="Join what the facts connect."}
$\{1, 4, 7\}$ and $\{2, 3, 6\}$. Nothing is said about 5 and 8.
:::

:::step{why="Count the pieces so far."}
Two groups and two single elements: 4 pieces.
:::

:::step{why="Compare with the number of classes."}
Every further join would leave fewer than 4 classes. So these are the classes.
:::

:::step{why="Add the squares."}
$9 + 9 + 1 + 1 = 20$.
:::

:::answer
Exactly 20. With "3 classes" instead, one more join would be needed, and several answers would be possible.
:::
::::

::::check{#check-classes title="Quick check" depth="quick"}
An equivalence relation on 6 elements has 3 classes, and one class has 4 elements. How many pairs does it have?

:::answer
The other two elements stand alone: $16 + 1 + 1 = 18$.
:::
::::

**Recap.** Related means same block. Two classes are equal or have nothing in common. Pairs: the sum of the squares of the sizes.

## Two equivalence relations at once

:::intuition{#grid-intuition title="Rows and columns" depth="standard"}
Sort the pupils of a school by town into rows and by year into columns. "Same town" and "same year" are two equivalence relations.

- Same town **and** same year: you stand in the same cell. Cells are clean groups again.
- Same town **or** same year: Asha shares the town with Ravi, and Ravi the year with Mina. Asha and Mina share nothing.
:::

**Try it: rows and columns.** Tap a number, then a cell to move it. Switch between $R \cap S$ and $R \cup S$.

:::machine{#fig-cross spec="dm-03-cross" depth="quick"}
:::

- **A corner** is all it takes to break the union: one number that meets a second in its row and a third in its column.
- **Repair the picture:** move the numbers until $R \cup S$ is fine. It works only when each row that shares a column with another is the same group.
- **The closure** follows rows and columns as far as they lead. A long snake makes one single class.

:::theorem{#combine name="Intersection yes, union not always" depth="standard"}
Let $R$ and $S$ be equivalence relations on $A$.

- $R \cap S$ is an equivalence relation. Its classes are the non-empty sets $[a]_R \cap [b]_S$.
- $R \cup S$ is reflexive and symmetric, but it need not be transitive.
- The smallest equivalence relation that contains both is the transitive closure of $R \cup S$.
:::

:::proof{#proof-combine of="intersection yes, union not always" depth="standard"}
**Idea first:** each of the three properties survives an intersection, as in the last lesson.

- $x$ and $y$ are related by $R \cap S$ when they have the same $R$-class and the same $S$-class. The hidden colour is the pair of classes.
- For the union, on $\{1, 2, 3\}$ take the classes $\{1, 2\}, \{3\}$ for $R$ and $\{1\}, \{2, 3\}$ for $S$. The union has $(1, 2)$ and $(2, 3)$, but not $(1, 3)$.
- The transitive closure of a reflexive and symmetric relation keeps both properties, and every pair in it is forced.
:::

:::definition{#quotient-def term="Set of classes, well-defined" depth="quick"}
$A/{\sim} = \{[a] : a \in A\}$ is the set of all classes. A rule $F([a]) = \dots a \dots$ is **well-defined** if the result does not depend on the
representative: $a \sim b$ must give the same result.
:::

:::theorem{#quotient-map name="A function through its classes" depth="standard"}
Let $f : A \to B$ and let $a \sim b$ mean $f(a) = f(b)$. Then $F([a]) = f(a)$ is well-defined and one-to-one. If $f$ is onto $B$, then $F$ is a bijection
from the classes to $B$.
:::

:::proof{#proof-quotient of="a function through its classes" depth="standard"}
**Idea first:** the classes are made so that one class is one value.

- **Well-defined:** $[a] = [b]$ means $a \sim b$, so $f(a) = f(b)$. Both names give the same result.
- **One-to-one:** $F([a]) = F([b])$ says $f(a) = f(b)$, so $a \sim b$ and $[a] = [b]$.
- **Onto:** if $f$ is onto, each $y \in B$ is some $f(a) = F([a])$.
:::

## Worked examples: combining and well-defined

::::example{#ex-co-mod level="easy" title="Modulo 4 and modulo 6" depth="quick"}
On the integers let $R$ be "same remainder by 4" and $S$ "same remainder by 6". What is $R \cap S$?

:::step{why="Both differences must be multiples."}
$a - b$ is a multiple of 4 and of 6.
:::

:::step{why="That is a multiple of the smallest common multiple."}
$\operatorname{lcm}(4, 6) = 12$.
:::

:::answer
$R \cap S$ is "same remainder by 12", with 12 classes.
:::
::::

::::example{#ex-co-closure level="medium" title="And the union?" depth="standard"}
With the same $R$ and $S$: is $R \cup S$ an equivalence relation? What is its transitive closure?

:::step{why="Look for a corner."}
$0\,R\,4$ and $4\,S\,10$. But $10 - 0 = 10$ is a multiple of neither 4 nor 6. Not transitive.
:::

:::step{why="In the closure you may take steps of 4 and of 6, forwards and backwards."}
$6 - 4 = 2$, so you can move by 2, and never by an odd number.
:::

:::answer
The closure is "same remainder by 2", because $\gcd(4, 6) = 2$. So $\cap$ goes with lcm, and the closure of $\cup$ with gcd.
:::
::::

::::example{#ex-co-well level="gate" title="Does the name matter?" depth="standard"}
On classes modulo 6, which rules are well-defined: (i) $F([x]) = x \bmod 3$; (ii) $G([x]) = x \bmod 4$?

:::step{why="Change the representative by 6 and compare."}
$x$ and $x + 6$ are names of the same class.
:::

:::step{why="(i) 6 is a multiple of 3."}
$x \bmod 3$ does not change: well-defined.
:::

:::step{why="(ii) 6 is not a multiple of 4."}
$[1] = [7]$, but $1 \bmod 4 = 1$ and $7 \bmod 4 = 3$: not well-defined.
:::

:::answer
Only $F$.
:::
::::

::::example{#ex-co-count level="gate" title="How many classes has the intersection?" depth="standard"}
On a set of 10 elements $R$ has 3 classes and $S$ has 4. What are the smallest and the largest possible number of classes of $R \cap S$?

:::step{why="Each class of the intersection is a cell of a grid with 3 rows and 4 columns."}
At most 12 cells, but only 10 elements: at most 10 classes.
:::

:::step{why="Each class of $S$ is non-empty, so each column has a cell."}
At least 4.
:::

:::step{why="Check that both ends occur."}
10 elements in 10 different cells that meet all rows and columns; or $S$ cuts one class of $R$ in two and nothing else.
:::

:::answer
Between 4 and 10.
:::
::::

**Recap.** $\cap$ of two equivalence relations is one; $\cup$ needs the transitive closure. A rule on classes must not depend on the name.

## Counting equivalence relations

:::intuition{#bell-intuition title="Where does the newcomer sit?" depth="standard"}
Four people sit at round tables, and we only care who sits with whom. A new person comes. They join one of the tables that are there, or open a new one. So the
number of ways for $n$ people grows out of the number for $n - 1$, table by table. That is all there is to counting partitions.
:::

**Try it: walk through all of them.** Tap "Next partition" until you are back. Count how many have two classes.

:::machine{#fig-parts spec="dm-03-parts" depth="quick"}
:::

- **Four elements:** 1 way with one class, 7 with two, 6 with three, 1 with four. Together 15, the answer of 1997.
- **Three elements:** 1, 3 and 1, together 5.

:::definition{#stirling-def term="Stirling and Bell numbers" depth="quick"}
- $S(n, k)$ is the number of partitions of $n$ elements into exactly $k$ classes (Stirling number of the second kind).
- $B_n = S(n, 1) + \dots + S(n, n)$ is the number of all partitions, so of all equivalence relations (Bell number).
:::

:::theorem{#stirling-rule name="The rule of the newcomer" depth="standard"}
$S(n, k) = S(n - 1, k - 1) + k \cdot S(n - 1, k)$, with $S(n, 1) = S(n, n) = 1$.

Also $B_{n+1} = \sum_{i=0}^{n} \binom{n}{i} B_i$ with $B_0 = 1$. The first values are $B_1, \dots, B_6 = 1, 2, 5, 15, 52, 203$.
:::

:::proof{#proof-stirling of="the rule of the newcomer" depth="standard"}
**Idea first:** look at element $n$ alone.

- Either $n$ is a class by itself. The others then form $k - 1$ classes: $S(n - 1, k - 1)$ ways.
- Or it joins one of the $k$ classes that the others form: $k \cdot S(n - 1, k)$ ways.
- For the second formula look at the class of element $n + 1$. The $i$ elements that are **not** in it are chosen in $\binom{n}{i}$ ways and partitioned in $B_i$ ways.
:::

:::viz{#stirling-viz spec="stirling-table" mode="animate" depth="standard"}
:::

:::trick{#trick-types title="Count by the sizes of the classes" depth="standard"}
For small $n$, list how $n$ can be written as a sum. For 4: $4$, $3 + 1$, $2 + 2$, $2 + 1 + 1$, $1 + 1 + 1 + 1$ give $1 + 4 + 3 + 6 + 1 = 15$.

**Why it works:** each partition has exactly one list of sizes. **When it fails:** when you forget that classes of **equal** size have no order.
$2 + 2$ gives $\binom{4}{2} / 2 = 3$, not 6.
:::

## Worked examples: counting

::::example{#ex-ct-five level="easy" title="Five elements" depth="quick"}
How many equivalence relations are there on 5 elements? Use the row for 4: $1, 7, 6, 1$.

:::step{why="Apply the rule to each $k$."}
$S(5, 1) = 1$. $S(5, 2) = 1 + 2 \cdot 7 = 15$. $S(5, 3) = 7 + 3 \cdot 6 = 25$. $S(5, 4) = 6 + 4 \cdot 1 = 10$. $S(5, 5) = 1$.
:::

:::step{why="Add up."}
$1 + 15 + 25 + 10 + 1 = 52$.
:::

:::answer
52.
:::
::::

::::example{#ex-ct-sizes level="medium" title="Given sizes" depth="standard"}
How many equivalence relations on 5 elements have classes of sizes 2, 2 and 1?

:::step{why="Choose the element that stands alone."}
5 ways.
:::

:::step{why="Cut the other four into two pairs without an order."}
$\binom{4}{2} / 2 = 3$ ways.
:::

:::step{why="Multiply."}
$5 \times 3 = 15$.
:::

:::answer
15.
:::
::::

::::example{#ex-ct-apart level="gate" title="Two that must be apart" depth="standard"}
How many equivalence relations on $\{1, 2, 3, 4, 5\}$ do **not** relate 1 and 2?

:::step{why="Count those that relate them: glue 1 and 2 into one element."}
4 elements are left: $B_4 = 15$.
:::

:::step{why="Take them from all."}
$B_5 - B_4 = 52 - 15 = 37$.
:::

:::answer
37.
:::
::::

::::example{#ex-ct-twenty level="gate" title="Pairs decide the shape" depth="standard"}
An equivalence relation on 6 elements has 14 pairs. Which class sizes can it have, and how many such relations are there?

:::step{why="Find sizes with sum 6 and sum of squares 14."}
$3 + 2 + 1$ gives $9 + 4 + 1 = 14$. Others: $3 + 3$ gives 18, $2 + 2 + 2$ gives 12, $4 + 1 + 1$ gives 18, $3 + 1 + 1 + 1$ gives 12.
:::

:::step{why="Choose the three, then the two."}
$\binom{6}{3} \cdot \binom{3}{2} = 20 \cdot 3 = 60$.
:::

:::answer
Sizes 3, 2, 1, and 60 relations. All sizes differ, so nothing has to be divided out.
:::
::::

:::world{#world-equivalence depth="standard"}
- **Finding copies:** a program puts files with equal content into one class by comparing a hash first: the hidden colour.
- **Union–find:** the data structure keeps the classes of "connected so far". `union` merges two classes, `find` names the representative.
- **Compilers and automata:** states that no input can tell apart form a class, and minimising a DFA keeps one state of each.
- **Clock and calendar:** hours modulo 12 and weekdays modulo 7 are classes that you use every day.
:::

**Recap.** Partitions with $k$ classes: $S(n, k)$. All of them: $B_n = 1, 2, 5, 15, 52, 203$.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1992-b-15-b" tests="equivalence-def,ex-eq-easy" depth="standard"}
:::

:::pyq{id="cse-1996-b-56" tests="same-value,ex-cl-functions" depth="standard"}
:::

:::pyq{id="cse-1997-a-43" tests="stirling-def,trick-types" depth="standard"}
:::

:::pyq{id="cse-1997-b-58-a" tests="ex-eq-both" depth="standard"}
:::

:::pyq{id="cse-1998-a-6" tests="pair-count" depth="standard"}
:::

:::pyq{id="cse-1998-a-7" tests="combine,proof-combine" depth="standard"}
:::

:::pyq{id="cse-1998-b-63-a" tests="classes-partition,ex-cl-pairs" depth="standard"}
:::

:::pyq{id="cse-1998-b-63-b" tests="block-intuition,pair-count" depth="standard"}
:::

:::pyq{id="cse-2000-a-2-5" tests="trick-hidden" depth="standard"}
:::

:::pyq{id="cse-2001-a-2" tests="trick-hidden,trap-near" depth="standard"}
:::

:::pyq{id="cse-2005-cs-42" tests="combine" depth="standard"}
:::

:::pyq{id="cse-2007-cs-2" tests="pair-count,proof-pair-count" depth="standard"}
:::

:::pyq{id="cse-2021-1-cs-43" tests="ex-eq-circular" depth="standard"}
:::

:::pyq{id="cse-2023-cs-39" tests="quotient-map,quotient-def" depth="standard"}
:::

:::pyq{id="cse-2026-2-cs-16" tests="ex-cl-square,trick-hidden" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-03-03-q01" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q02" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q03" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q04" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q05" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q06" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q07" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q08" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q09" depth="standard"}
:::

:::practice{id="nx-dm-03-03-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Equivalence relations on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Equivalence relation | reflexive, symmetric, transitive |
| Fast test | "same value of something" is always one |
| Class | $[a] = \{x : x \sim a\}$; two classes are equal or disjoint |
| Partition | the classes; each partition gives exactly one relation |
| Number of pairs | $k_1^2 + \dots + k_m^2$; smallest $n$, largest $n^2$ |
| $R \cap S$ | always an equivalence relation |
| $R \cup S$ | take the transitive closure |
| Modulo $m$ and $n$ | $\cap$: lcm; closure of $\cup$: gcd |
| Well-defined | the result does not depend on the representative |
| Counts | $S(n,k) = S(n-1,k-1) + k\,S(n-1,k)$; $B_n = 1, 2, 5, 15, 52, 203$ |
:::

## Common mistakes

- Taking "near" or "has something in common" for transitive.
- Believing that the union of two equivalence relations is one.
- Giving 0 pairs for the smallest equivalence relation. It needs all $n$ loops.
- Expecting all classes to have the same size.
- Counting $2 + 2$ splits as $\binom{4}{2} = 6$: the two classes have no order.
- Using $S(n, k)$ when the classes have names. With names it is $k! \cdot S(n, k)$.
- Defining a rule on classes without checking a second representative.
- Mixing up equivalence relations with orders. Both are reflexive and transitive; an order is antisymmetric where an equivalence relation is symmetric. Only equality is both.
