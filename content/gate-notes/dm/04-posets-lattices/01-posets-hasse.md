---
id: posets-hasse
subject: dm
chapter: posets-lattices
title: Partial orders and Hasse diagrams
order: 1
prerequisites: [equivalence-relations]
pyq_topics: [dm/posets]
est_minutes: 65
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every order, diagram, bound, count of total orders, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l4_01_posets.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (partial orderings)."
updated: "2026-12-29"
---

You get dressed in the morning. Socks come before shoes, and the shirt comes before the jacket. Between socks and shirt there is no rule at
all: take them in any order. A list of rules like this puts **some** things in order and leaves others free. That is a partial order, and most
orders in computer science are of this kind.

:::why{#why-posets depth="quick"}
- **The problem:** A build tool has 200 files. Some must be compiled before others, and most do not care. In which order can it work, and what can run at the same time?
- **The obvious way:** Give every file a number from 1 to 200 and work through the numbers.
- **Where it hurts:** The numbers claim too much. File 17 now waits for file 16 although the two have nothing to do with each other.
- **The idea:** Keep only the rules that are really there: "this one before that one". The free pairs stay free, and we study what such a set of rules can and cannot decide.
:::

:::terms{#terms-posets depth="quick"}
- **Partial order:** a relation that is reflexive, antisymmetric and transitive. It is written $\le$, also when no numbers are involved.
- **Poset:** a set together with a partial order on it, $(S, \le)$.
- **Comparable:** $a$ and $b$ are comparable when $a \le b$ or $b \le a$. "Partial" means that some pairs may not be.
- **Total order:** a partial order in which every two elements are comparable. The set stands in one line.
- **Hasse diagram:** the drawing of a poset without everything that can be guessed.
:::

## Where this fits

A partial order is a relation, so the words of [relations](lesson:relations) come back: loops, mirrored pairs, two-step ways.

- [Equivalence relations](lesson:equivalence-relations) are reflexive, **symmetric** and transitive: they say "the same". Here one word changes, and the relation says "before".
- [Lattices](lesson:lattices), the next lesson, are the posets in which every two elements have a nearest common element above and below.
- Topological sorting in Algorithms is the last section of this lesson, written as a program.

:::table{#radar title="GATE radar: partial orders" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 12 (1991–2024) |
| Pattern 1 | Is this relation a partial order? 1993, 2006, IT 2007 |
| Pattern 2 | Draw or count the lines of the Hasse diagram: 1996, 1998, 2007 |
| Pattern 3 | How many total orders contain it? 1997, 2024 |
| Pattern 4 | Chains, antichains and extreme elements: 1991, 2003, IT 2005 |
| What examiners test | strict against not strict; minimal against least; an order on pairs where only one place decides |
:::

## What makes an order

:::intuition{#order-intuition title="Before, without going round in a circle" depth="standard"}
Read $a \le b$ as "a comes before b, or it is b". Three promises make this sensible.

- **Reflexive:** everything stands at its own place.
- **Antisymmetric:** two different things never stand before each other.
- **Transitive:** before something that comes before $c$ is also before $c$.

Together they forbid circles. If $a \le b \le c \le a$, then transitivity gives $a \le c$ and $c \le a$, and so $a$ and $c$ are the same thing.
:::

:::definition{#poset-def term="Partial order, strict order, total order" depth="quick"}
- A relation $\le$ on $S$ is a **partial order** if it is reflexive, antisymmetric and transitive.
- Its **strict** version $a < b$ means $a \le b$ and $a \ne b$. A strict order is irreflexive and transitive, and therefore asymmetric.
- A partial order is a **total** (or linear) order if for all $a, b$: $a \le b$ or $b \le a$.
:::

:::table{#famous-orders title="Orders you will meet again and again" depth="quick"}
| Set | $a \le b$ means | Total? |
|:--|:--|:--|
| numbers | $a$ is at most $b$ | yes |
| positive integers | $a$ divides $b$ | no: 2 and 3 |
| subsets of a set | $a \subseteq b$ | no: $\{1\}$ and $\{2\}$ |
| partitions of a set | $a$ refines $b$: every block of $a$ lies inside a block of $b$ | no |
| pairs, place by place | $a_1 \le b_1$ and $a_2 \le b_2$ | no: $(1, 2)$ and $(2, 1)$ |
| pairs, like words in a dictionary | $a_1 < b_1$, or $a_1 = b_1$ and $a_2 \le b_2$ | yes |
| tasks | $a$ must be finished before $b$ starts, or $a = b$ | rarely |
:::

:::trap{#trap-strict title="Smaller than is no partial order" depth="quick"}
The relation $<$ on numbers has no loops, so it is not reflexive, and a partial order must be reflexive. It **is** antisymmetric: $a < b$ and $b < a$
never happen together, so the promise is never broken. In 1993 all the given reasons were wrong for exactly this reason.
:::

:::trick{#trick-pairs title="An order on pairs: test the loop first" depth="standard"}
When a relation compares pairs, put the same pair on both sides. If the rule has a strict sign such as $x < u$, it fails at once: $x < x$ is false.

**Why it works:** reflexivity is one substitution, and it kills most wrong candidates. **When it fails:** if all signs are $\le$ or $\ge$. Then
go on to antisymmetry and look for two different pairs that agree in every place the rule looks at.
:::

## Worked examples: is it an order?

::::example{#ex-order-easy level="easy" title="Divides" depth="quick"}
Is "divides" a partial order on $\{2, 3, 6, 12, 24\}$? Is it total?

:::step{why="Test the three promises."}
$a \mid a$. If $a \mid b$ and $b \mid a$, then $a = b$ for positive numbers. If $a \mid b$ and $b \mid c$, then $a \mid c$.
:::

:::step{why="Look for two that cannot be compared."}
$2 \nmid 3$ and $3 \nmid 2$.
:::

:::answer
A partial order that is not total. Only the pair 2, 3 is not comparable.
:::
::::

::::example{#ex-order-pairs level="medium" title="One place up, one place down" depth="standard"}
On pairs of integers let $(x, y)\,R\,(u, v)$ when $x \le u$ and $y \ge v$. Is $R$ a partial order?

:::step{why="Loop."}
$x \le x$ and $y \ge y$: reflexive.
:::

:::step{why="Both directions."}
$x \le u \le x$ and $y \ge v \ge y$ give $x = u$ and $y = v$: antisymmetric.
:::

:::step{why="Two steps."}
Each place is transitive by itself.
:::

:::answer
A partial order. It is not total: $(1, 1)$ and $(2, 2)$ cannot be compared. With $<$ and $>$, as in 2006, the loops are gone and it is no partial order.
:::
::::

::::example{#ex-order-digits level="gate" title="Digit by digit" depth="standard"}
For natural numbers let $a \le b$ when every decimal digit of $a$ is at most the digit of $b$ at the same place; missing digits count as 0. Which hold: $41 \le 153$, $153 \le 160$, $20 \le 121$?

:::step{why="Write the numbers with equally many digits, under each other."}
$041$ and $153$; $153$ and $160$; $020$ and $121$.
:::

:::step{why="Compare the places from the right."}
$1 \le 3, 4 \le 5, 0 \le 1$: yes. $3 \le 0$ fails: no. $0 \le 1, 2 \le 2, 0 \le 1$: yes.
:::

:::answer
The first and the third. This is the order of IT 2007, where `/` and `%` by 10 walk through the digits.
:::
::::

::::example{#ex-order-preorder level="gate" title="Reflexive and transitive only" depth="standard"}
On the words of a language let $a\,R\,b$ when $a$ has at most as many letters as $b$. Why is $R$ no partial order, and how do you get one from it?

:::step{why="Look for two different words that stand before each other."}
"cat" and "dog" have 3 letters each: $R$ holds both ways, so $R$ is not antisymmetric.
:::

:::step{why="Put words that stand before each other into one class."}
The classes are "1 letter", "2 letters", "3 letters", and so on.
:::

:::step{why="Compare the classes instead of the words."}
The class of 3 comes before the class of 5. Now two classes that stand before each other are the same class.
:::

:::answer
On the classes $R$ becomes a partial order, here even a total one. This works for every reflexive and transitive relation.
:::
::::

:::theorem{#preorder-classes name="From a preorder to a partial order" depth="standard"}
Let $R$ be reflexive and transitive on $A$, and let $E = \{(a, b) : a\,R\,b \text{ and } b\,R\,a\}$. Then $E$ is an equivalence relation, and
"$E_1 \le E_2$ if some $a \in E_1$, $b \in E_2$ have $a\,R\,b$" is a partial order on its classes.
:::

:::proof{#proof-preorder of="from a preorder to a partial order" depth="standard"}
**Idea first:** inside a class everybody reaches everybody, so "some" and "all" mean the same.

- **Some is all:** let $a\,R\,b$ and take any $a' \in E_1$, $b' \in E_2$. Then $a'\,R\,a\,R\,b\,R\,b'$, so $a'\,R\,b'$.
- **Reflexive:** $a\,R\,a$ gives $E_1 \le E_1$.
- **Antisymmetric:** $E_1 \le E_2$ and $E_2 \le E_1$ give $a\,R\,b$ and $b\,R\,a$. So $a\,E\,b$, and the two classes are one.
- **Transitive:** $a\,R\,b$ and $b\,R\,c$ give $a\,R\,c$. The same $b$ may be used, because some is all.
:::

**Recap.** Loop, no two before each other, two steps make one. "Strict" has no loops. Two elements that cannot be compared make the order partial.

## The Hasse diagram

:::intuition{#hasse-intuition title="Leave out what everybody can guess" depth="standard"}
Draw all pairs of an order as arrows and you get a knot. But most arrows carry no news.

- Every point has a loop, always. **Leave out the loops.**
- If $a \to b \to c$ is drawn, everybody knows $a \to c$. **Leave out the short cuts.**
- Place greater things higher. Then every arrow points up. **Leave out the tips.**

What remains is the Hasse diagram. To read it, walk upwards: $a \le b$ when a way leads up from $a$ to $b$.
:::

:::definition{#covers-def term="Cover, Hasse diagram" depth="quick"}
$b$ **covers** $a$ if $a < b$ and there is no $c$ with $a < c < b$. The **Hasse diagram** has a point for each element and a line for each cover,
with the greater element higher.
:::

**Try it: comb an order.** Start with all arrows. In each step one short cut goes, and the figure shows the longer way that says the same.

:::machine{#fig-comb spec="dm-04-comb" depth="quick"}
:::

- **1996:** of 14 pairs only 4 lines remain. Tap the arrow from 6 to 24: the way goes over 12.
- **Subsets of {a, b, c}:** 27 pairs become the 12 edges of a cube.
- **Your own numbers:** try 2, 4, 5, 10, 20. Guess the number of lines before you press "To the end".

:::trap{#trap-same-height title="Height is not an order" depth="quick"}
A point that is drawn higher is not automatically greater. Only a way **along the lines, always upwards**, counts. In the diagram of 1 to 8 under
"divides", 5 stands lower than 6, and the two cannot be compared.
:::

:::trick{#trick-count-lines title="Count the lines without a drawing" depth="standard"}
For each element ask: which elements lie **directly** below it? Under "divides", $b$ covers $a$ when $b / a$ is a prime, if all divisors in between are in the set.

**Why it works:** a line is a pair with nothing in between. **When it fails:** when the set has gaps. In $\{2, 3, 6, 12, 24\}$ all quotients of neighbours are 2 or 3, but in
$\{1, 4\}$ the 4 covers 1, although $4 / 1$ is no prime.
:::

## Worked examples: Hasse diagrams

::::example{#ex-hasse-easy level="easy" title="Divisors of 18" depth="quick"}
Draw the Hasse diagram of the divisors of 18 under "divides". How many lines does it have?

:::step{why="List the divisors."}
$1, 2, 3, 6, 9, 18$.
:::

:::step{why="A line for each pair with a prime quotient."}
$1$–$2$, $1$–$3$, $2$–$6$, $3$–$6$, $3$–$9$, $6$–$18$, $9$–$18$.
:::

:::answer
7 lines, a ladder: two squares that share the side from 3 to 6.
:::
::::

::::example{#ex-hasse-partitions level="medium" title="Partitions under ‘refines’" depth="standard"}
$\alpha = \{\{1\}, \{2\}, \{3, 4\}\}$, $\beta = \{\{1, 2\}, \{3, 4\}\}$, $\gamma = \{\{1\}, \{2, 3, 4\}\}$ and $\delta = \{\{1, 2, 3, 4\}\}$. Draw the diagram of "refines".

:::step{why="A finer partition stands lower."}
$\alpha$ refines $\beta$ (join the blocks of 1 and 2) and $\gamma$ (join the blocks of 2 and 34).
:::

:::step{why="Compare the two in the middle."}
The block $\{1, 2\}$ of $\beta$ lies in no block of $\gamma$, and $\{2, 3, 4\}$ lies in no block of $\beta$. Not comparable.
:::

:::step{why="Everything refines the one-block partition."}
$\delta$ stands on top.
:::

:::answer
A square on its corner: $\alpha$ below, $\beta$ and $\gamma$ side by side, $\delta$ above. The 1998 and 2007 questions have the same shape.
:::
::::

::::example{#ex-hasse-power level="gate" title="Lines of a power set" depth="standard"}
How many lines does the Hasse diagram of $(P(S), \subseteq)$ have for $|S| = 5$?

:::step{why="One set covers another when it has exactly one element more."}
A line is: a set, and an element that joins it.
:::

:::step{why="Count from the lower end."}
A set with $k$ elements has $5 - k$ lines going up.
:::

:::step{why="Pair each line with its element and the rest of the set."}
Choose the joining element: 5 ways. The lower set is any subset of the other four: $2^4 = 16$.
:::

:::answer
$5 \cdot 16 = 80$. In general $n \cdot 2^{n-1}$.
:::
::::

::::example{#ex-hasse-back level="gate" title="From the lines back to the pairs" depth="standard"}
A Hasse diagram has the lines $a$–$c$, $b$–$c$, $c$–$d$, $c$–$e$, with $a, b$ at the bottom and $d, e$ at the top. How many pairs does the relation have?

:::step{why="Put the loops back."}
5 pairs.
:::

:::step{why="Lines are pairs."}
4 more.
:::

:::step{why="Ways of two lines."}
$a$ and $b$ each reach $d$ and $e$ over $c$: 4 more.
:::

:::answer
13 pairs.
:::
::::

**Recap.** Loops, short cuts and tips go. A line means "directly above". Read ways upwards, never heights.

## Extreme elements and bounds

:::intuition{#extreme-intuition title="Nobody above me, or everybody below me" depth="standard"}
Two sentences sound alike and are not the same.

- **Maximal:** nobody stands above me. In a school club without a chair, everyone may be able to say that.
- **Greatest:** I stand above everybody. Only one person can say that, and perhaps nobody can.

The greatest is always maximal. A maximal one is only the greatest if it can be compared with all the others.
:::

:::definition{#extreme-def term="Extreme elements and bounds" depth="quick"}
Let $T$ be a part of a poset $S$.

| Name | Element | It says | How many |
|:--|:--|:--|:--|
| Minimal | $m \in T$ | no $t \in T$ has $t < m$ | several possible |
| Least | $m \in T$ | $m \le t$ for all $t \in T$ | at most one |
| Upper bound of $T$ | $u \in S$ | $t \le u$ for all $t \in T$ | any number |
| Least upper bound (lub, supremum, join) | $u \in S$ | the least of all upper bounds | at most one |

**Maximal**, **greatest**, **lower bound** and **greatest lower bound** (glb, infimum, meet) are the same upside down.
:::

**Try it: ask eight questions about a part.** Yellow points are chosen. Blue points answer the question that is lit.

:::machine{#fig-bounds spec="dm-04-bounds" depth="quick"}
:::

- **Two tops:** $a$ and $b$ have three upper bounds, and no least one. That is how a least upper bound fails.
- **1 to 8:** choose 2 and 3 only, then add 5. Watch the upper bounds disappear.
- **Bounds may lie outside:** the chosen part need not contain its own bounds.

:::theorem{#extreme-facts name="Facts about extreme elements" depth="standard"}
- A finite, non-empty poset has at least one minimal and at least one maximal element.
- A least element is the only minimal element.
- In a **finite** poset, a single minimal element is the least one.
:::

:::proof{#proof-extreme of="the facts" depth="standard"}
**Idea first:** walk downwards. In a finite poset the walk must end.

- Start anywhere and go to something smaller as long as you can. No element comes twice, because there are no circles. The walk ends at a minimal element.
- Let $m$ be the least and $x$ any minimal element. Then $m \le x$, and nothing is below $x$, so $m = x$.
- Let $m$ be the only minimal element. From any $x$ the walk down ends at a minimal element, so at $m$. Hence $m \le x$.
- **Why finite matters:** take the integers with their usual order and add one lonely point $p$. Then $p$ is the only minimal element, and it is not the least.
:::

:::trap{#trap-minimal title="Minimal or least?" depth="quick"}
"Two minimal elements" already tells you that there is **no** least element. "A maximum element" in a question means the greatest: it stands above all,
so every way up ends there. The 2003 question is built on this difference.
:::

::::check{#check-extreme title="Quick check" depth="quick"}
In $\{2, 3, 4, 6, 12\}$ under "divides": which elements are minimal, which are maximal, is there a least, is there a greatest?

:::answer
Minimal: 2 and 3. Maximal: only 12. No least, because there are two minimal ones. The greatest is 12: all the others divide it.
:::
::::

## Worked examples: extreme elements

::::example{#ex-ext-easy level="easy" title="Proper divisors" depth="quick"}
Take $\{2, 3, 4, 5, 6, 10, 12, 15, 20, 30\}$, the divisors of 60 without 1 and 60, under "divides". Find the minimal and the maximal elements.

:::step{why="Minimal: no smaller divisor is in the set."}
The primes $2, 3, 5$.
:::

:::step{why="Maximal: no multiple is in the set."}
$60$ divided by a prime: $30, 20, 12$.
:::

:::answer
Three minimal and three maximal elements, so neither a least nor a greatest one.
:::
::::

::::example{#ex-ext-predicate level="medium" title="A truth that climbs" depth="standard"}
In a finite poset $P(x)$ implies $P(y)$ whenever $x \le y$. $P$ is true for the minimal element $a$ and false for the minimal element $b$. The greatest element is $c$. What is known about $P(c)$, and about elements above $b$?

:::step{why="Truth climbs."}
$a \le c$ and $P(a)$ is true, so $P(c)$ is true.
:::

:::step{why="Falsehood sinks, it does not climb."}
From $P(b)$ false nothing follows for elements above $b$.
:::

:::step{why="An element above **both** $a$ and $b$."}
It is above $a$, so $P$ is true there.
:::

:::answer
$P(c)$ is true, and $P$ is true for everything above $a$. For elements that are only above $b$ both values are possible. That is the key to 2003.
:::
::::

::::example{#ex-ext-bounds level="gate" title="Bounds that lie outside" depth="standard"}
In the positive integers under "divides", find the upper bounds, the lub, the lower bounds and the glb of $T = \{8, 12, 20\}$.

:::step{why="An upper bound is a common multiple."}
The multiples of $\operatorname{lcm}(8, 12, 20) = 120$.
:::

:::step{why="The least one is the one that divides the others."}
$120$.
:::

:::step{why="Lower bounds are the common divisors."}
$1, 2, 4$, and $\gcd = 4$ is divided by the others.
:::

:::answer
lub 120, glb 4. Neither lies in $T$, and $T$ has no least and no greatest element.
:::
::::

::::example{#ex-ext-count level="gate" title="Force a greatest element" depth="standard"}
A finite poset has exactly one maximal element. Must it be the greatest? And if it has exactly one maximal and exactly one minimal element, must the order be total?

:::step{why="Walk up from any element."}
The walk ends at a maximal element, and there is only one.
:::

:::step{why="So everything stands below it."}
Yes, it is the greatest.
:::

:::step{why="For the second question look for a wide middle."}
The subsets of $\{a, b\}$ have one minimal and one maximal element, and $\{a\}, \{b\}$ cannot be compared.
:::

:::answer
Yes to the first, no to the second.
:::
::::

**Recap.** Minimal: nothing below. Least: below everything. Bounds may lie outside the part. The least upper bound can fail in two ways: no bound, or no least one.

## Chains and antichains

:::intuition{#chain-intuition title="Queues and layers" depth="standard"}
In a **chain** any two can be compared: a queue. In an **antichain** no two can be compared: a layer in which all can work at the same time.

Think of tasks again. A chain must be done one after the other, so the longest chain says how long the work takes with as many workers as you like.
An antichain can be done at once, so the largest antichain says how many workers can ever be busy.
:::

:::definition{#chain-def term="Chain, antichain, height, width" depth="quick"}
- A **chain** is a subset in which every two elements are comparable. The **height** of a poset is the size of its longest chain.
- An **antichain** is a subset in which no two different elements are comparable. The **width** is the size of its largest antichain.
:::

**Try it: cut an order in two ways.** Peel off layers from below, or cover everything with chains. The last step shows why fewer parts cannot do.

:::machine{#fig-layers spec="dm-04-layers" depth="quick"}
:::

- **1 to 10:** the chain $1 < 2 < 4 < 8$ has 4 points, and 4 layers are enough.
- **Change to chains:** the antichain $\{4, 5, 6, 7, 9\}$ has 5 points, and 5 chains are enough.

:::theorem{#mirsky name="Layers and chains (Mirsky, Dilworth)" depth="standard"}
Let $S$ be a finite poset.

- **Mirsky:** if the longest chain has $n$ elements, then $S$ can be cut into $n$ antichains, and not into fewer.
- **Dilworth:** if the largest antichain has $m$ elements, then $S$ can be cut into $m$ chains, and not into fewer.
:::

:::proof{#proof-mirsky of="Mirsky's theorem" depth="standard"}
**Idea first:** put each element on the layer that is as high as the longest chain ending there.

- Let $h(x)$ be the number of elements in the longest chain that ends at $x$. It is one of $1, \dots, n$.
- If $x < y$, then a longest chain up to $x$ can be continued with $y$, so $h(y) > h(x)$.
- So two elements with the same $h$ cannot be compared. The $n$ layers $h = 1, \dots, n$ are antichains.
- **Not fewer:** an antichain contains at most one element of a chain, and one chain has $n$ elements.

Dilworth's theorem looks the same upside down, but its proof is harder. For GATE you need the statement and the easy half: each chain takes at most one element of an antichain.
:::

:::trick{#trick-chain-size title="The longest chain climbs one level at a time" depth="standard"}
In $P(A)$ with $|A| = n$, a chain gains at least one element in each step, from $\varnothing$ with 0 to $A$ with $n$: at most $n + 1$ sets. For the divisors of
$p_1^{e_1} \cdots p_k^{e_k}$ it gains at least one prime factor in each step: at most $e_1 + \dots + e_k + 1$ divisors.

**Why it works:** a number that grows by at least 1 bounds the length. **When it fails:** if the set has gaps, the bound may not be reached.
:::

## Worked examples: chains and antichains

::::example{#ex-chain-easy level="easy" title="The longest chain of divisors" depth="quick"}
What is the longest chain among the divisors of 720 under "divides"?

:::step{why="Factorise."}
$720 = 2^4 \cdot 3^2 \cdot 5$.
:::

:::step{why="One prime factor joins in each step."}
$4 + 2 + 1 = 7$ steps.
:::

:::step{why="Count the elements, not the steps."}
$7 + 1 = 8$.
:::

:::answer
8, for example $1, 2, 4, 8, 16, 48, 144, 720$.
:::
::::

::::example{#ex-chain-family level="medium" title="Nested sets" depth="standard"}
$C$ is a collection of different subsets of a set with 6 elements, and of any two sets in $C$ one lies inside the other. How large can $C$ be?

:::step{why="Any two can be compared: $C$ is a chain in $P(A)$."}
The sizes of its sets are all different.
:::

:::step{why="A size is one of $0, 1, \dots, 6$."}
At most 7 sets, and adding one element at a time reaches 7.
:::

:::answer
7, that is $n + 1$. The empty set is the one that is forgotten most often. This is IT 2005.
:::
::::

::::example{#ex-chain-layers level="gate" title="How many rounds?" depth="standard"}
Tasks 1 to 12 are given, and task $a$ must be finished before task $b$ when $a$ divides $b$ and $a \ne b$. Every task takes one hour, and there are enough workers. How many hours are needed?

:::step{why="Tasks that work at the same time form an antichain."}
We look for the fewest antichains.
:::

:::step{why="By Mirsky this is the longest chain."}
$1, 2, 4, 8$ or $1, 2, 4, 12$: 4 elements. Five would need at least $2^4 = 16$.
:::

:::answer
4 hours: $\{1\}$, $\{2, 3, 5, 7, 11\}$, $\{4, 6, 9, 10\}$, $\{8, 12\}$.
:::
::::

::::example{#ex-chain-width level="gate" title="The largest antichain" depth="standard"}
What is the size of the largest antichain in $\{1, 2, \dots, 12\}$ under "divides"?

:::step{why="Collect numbers that are too large to divide each other."}
$7, 8, 9, 10, 11, 12$: the double of the smallest is already 14.
:::

:::step{why="Show that 7 are impossible: cover with 6 chains."}
$1, 2, 4, 8$; $3, 6, 12$; $5, 10$; $7$; $9$; $11$.
:::

:::step{why="An antichain takes at most one element from each chain."}
At most 6.
:::

:::answer
6.
:::
::::

**Recap.** A chain is a queue, an antichain is a layer. As many layers as the longest chain, as many chains as the largest antichain.

## From a partial order to one line

:::intuition{#line-intuition title="Take somebody who waits for nobody" depth="standard"}
One processor has to do all tasks. It needs **one line** that breaks no rule. That is easy to build: take any element that has nothing left before it, cross
it out, and repeat. Whenever two elements are free at the same time, you have a choice, and the choices are what we count.
:::

:::definition{#extension-def term="Linear extension, topological order" depth="quick"}
A **linear extension** of $(S, \le)$ is a total order on $S$ that contains $\le$: if $a < b$ in the partial order, then $a$ stands before $b$ in the line. The method
"take a minimal element, remove it, repeat" is **topological sorting**. Every finite poset has at least one linear extension.
:::

**Try it: build the line yourself.** Yellow points are free. The small number beside a point says how many lines begin with that choice.

:::machine{#fig-line spec="dm-04-line" depth="quick"}
:::

- **2024:** 1 and 3 are free at the start. They lead to 2 and 3 lines, so there are 5.
- **1997:** $x$ must be first and $y$ last. Everything between is free.
- **Tap a grey point:** the figure names those that must come first.

:::viz{#five-lines spec="five-lines" mode="animate" depth="standard"}
:::

:::theorem{#count-lines name="Three counts you should know" depth="standard"}
| Poset | Total orders that contain it |
|:--|:--|
| $n$ elements, none comparable | $n!$ |
| a bottom, $n$ free elements, a top | $n!$ |
| two separate chains with $p$ and $q$ elements | $\binom{p + q}{p}$ |
:::

:::proof{#proof-count-lines of="the three counts" depth="standard"}
**Idea first:** ask only for what is free.

- Nothing is fixed: any of the $n!$ lines will do.
- The bottom is first and the top is last. The $n$ in the middle may stand in any of $n!$ ways. This is the 1997 question.
- Each chain keeps its own order. A line is fixed as soon as you know **which** $p$ of the $p + q$ places belong to the first chain.
:::

:::trick{#trick-last title="Count by who comes first" depth="standard"}
Write down the minimal elements. For each of them, remove it and count the lines of the rest. Add up.

**Why it works:** every line begins with exactly one minimal element. **When it fails:** never, but it can become long. If the poset falls into
separate parts with $p$ and $q$ elements, count each part and multiply by $\binom{p+q}{p}$.
:::

## Worked examples: counting lines

::::example{#ex-line-easy level="easy" title="Two rules on four letters" depth="quick"}
How many ways are there to put $a, b, c, d$ into a line with $a$ before $b$ and $c$ before $d$?

:::step{why="Two separate chains of 2."}
$\binom{4}{2} = 6$.
:::

:::step{why="Check in another way."}
Of all $4! = 24$ lines, half have $a$ before $b$, and half of those have $c$ before $d$: $24 / 4 = 6$.
:::

:::answer
6.
:::
::::

::::example{#ex-line-zigzag level="medium" title="A zigzag" depth="standard"}
How many total orders contain $1 < 2$, $3 < 2$, $3 < 4$?

:::step{why="The minimal elements are 1 and 3."}
Begin with 1: then 3 is next, and 2 and 4 are free: 2 lines.
:::

:::step{why="Begin with 3."}
Now 1 and 4 are free, and 2 waits for 1: the lines of $1, 4, 2$ with 1 before 2: 3.
:::

:::step{why="Add up."}
$2 + 3 = 5$.
:::

:::answer
5. This is the question of 2024.
:::
::::

::::example{#ex-line-tree level="gate" title="A tree of tasks" depth="standard"}
$r$ must come first. After it come $a$ and $b$. Tasks $c$ and $d$ need $a$. How many lines for $r, a, b, c, d$?

:::step{why="$r$ is fixed at the front."}
Two separate parts remain: $\{b\}$, and $\{a, c, d\}$ with $a$ first.
:::

:::step{why="Lines of each part."}
1, and $2! = 2$.
:::

:::step{why="Mix the parts."}
$\binom{4}{1} = 4$ places for $b$.
:::

:::answer
$4 \cdot 1 \cdot 2 = 8$.
:::
::::

::::example{#ex-line-divisors level="gate" title="Divisors of 12" depth="standard"}
How many total orders contain "divides" on $\{1, 2, 3, 4, 6, 12\}$?

:::step{why="1 is first and 12 is last."}
$2, 3, 4, 6$ remain, with $2 < 4$, $2 < 6$, $3 < 6$.
:::

:::step{why="Read it as a zigzag."}
$4 > 2 < 6 > 3$: the same shape as in 2024, a zigzag of four.
:::

:::answer
5.
:::
::::

:::world{#world-posets depth="standard"}
- **Build tools:** `make` and package managers run a topological sort. What stands in one layer can be built in parallel.
- **Spreadsheets:** a cell is worked out after the cells it uses. A circle is the error "circular reference": it is no order any more.
- **Distributed systems:** "happened before" is a partial order. Two events on different machines may not be comparable, and then nobody can say which came first.
- **Version control:** commits are ordered by "is an ancestor of". Two branches are two elements that cannot be compared.
- **Deadlock prevention:** if all programs take their locks in the same total order, no circle of waiting can form.
:::

**Recap.** Take a free element, remove it, repeat. Count by who comes first, and mix separate parts with a binomial coefficient.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1991-a-1-xiv" tests="mirsky,proof-mirsky" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-8-5" tests="trap-strict,poset-def" depth="standard"}
:::

:::pyq{id="cse-1996-a-2" tests="covers-def,trick-count-lines" depth="standard"}
:::

:::pyq{id="cse-1997-a-41" tests="count-lines,proof-count-lines" depth="standard"}
:::

:::pyq{id="cse-1997-b-58-b" tests="preorder-classes,proof-preorder" depth="standard"}
:::

:::pyq{id="cse-1998-b-63-c" tests="ex-hasse-partitions,covers-def" depth="standard"}
:::

:::pyq{id="cse-2003-cs-31" tests="ex-ext-predicate,trap-minimal" depth="standard"}
:::

:::pyq{id="it-2005-cs-32" tests="trick-chain-size,ex-chain-family" depth="standard"}
:::

:::pyq{id="cse-2006-cs-4" tests="trick-pairs,ex-order-pairs" depth="standard"}
:::

:::pyq{id="cse-2007-cs-26" tests="ex-hasse-partitions,famous-orders" depth="standard"}
:::

:::pyq{id="it-2007-cs-23" tests="ex-order-digits" depth="standard"}
:::

:::pyq{id="cse-2024-2-cs-24" tests="ex-line-zigzag,trick-last" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-04-01-q01" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q02" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q03" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q04" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q05" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q06" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q07" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q08" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q09" depth="standard"}
:::

:::practice{id="nx-dm-04-01-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Partial orders on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Partial order | reflexive, antisymmetric, transitive |
| Strict order | irreflexive and transitive; it has no loops |
| Total order | every two elements are comparable |
| Hasse diagram | no loops, no short cuts, no tips; greater is higher |
| Lines for $P(S)$ | $n \cdot 2^{n-1}$ |
| Minimal, least | nothing below; below everything |
| Least upper bound | fails if there is no bound, or no least one |
| Longest chain $n$ | exactly $n$ antichains cover everything |
| Longest chain in $P(S)$ | $n + 1$ |
| Total orders | count by the minimal element that comes first |
| Two separate parts | multiply, times $\binom{p+q}{p}$ |
:::

## Common mistakes

- Calling $<$ a partial order. It has no loops.
- Reading heights in a Hasse diagram. Only ways along the lines count.
- Drawing a line for every pair. A line is a cover, with nothing in between.
- Saying "least" when there are two minimal elements.
- Looking for bounds only inside the chosen part.
- Counting the steps of a chain and not its elements.
- Forgetting the empty set at the lower end of a chain in $P(S)$.
