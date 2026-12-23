---
id: extremes-and-chains
subject: dm
chapter: posets-lattices
title: Extremes, chains and total orders
order: 2
prerequisites: [posets]
pyq_topics: [dm/posets, dm/sets]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is worked out by _checks/dm/ch06_lessons.py, ch06_tricks.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (dm/posets, dm/sets); every key derived again in _checks/dm/ch06_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, section 9.6, and Lehman, Leighton and Meyer, Mathematics for Computer Science, chapter 10."
updated: "2026-12-23"
---

Once an order is drawn, GATE asks three things about it: who stands at the ends, how long a line it holds, and in how
many ways it can be straightened into one line. All three can be read off the drawing.

## Minimal is not least

Look down from an element. If no edge leads down, it is **minimal**. That says nothing about the elements beside it.

:::machine{#fig-ends spec="dm-06-ends" depth="quick"}
:::

:::definition{#ends-def term="Four kinds of extremes" depth="quick"}
**Minimal**: nothing is below it. **Least**: it is below everything else. **Maximal** and **greatest** are the same, seen
from above.
:::

In {2, 3, 6} both 2 and 3 are minimal, and there is no least element. In {1, 2, 3, 6} the 1 is minimal and least.

## Minimal, least, and what truth carries up

**Spot it:** “minimal element”, “is there a smallest one?”, or a predicate with $P(x) \Rightarrow P(y)$ whenever $x \le y$.

A rule like $P(x) \Rightarrow P(y)$ for $x \le y$ makes truth **flow up**. Turned round, falsehood **flows down**.

:::machine{#fig-flow spec="dm-06-flow" depth="quick"}
:::

**Rule:** a finite poset has a least element exactly when it has only one minimal element. The same holds for greatest and maximal.

::::example{#ex-ends level="medium" title="All four at once" depth="quick"}
Find the minimal, maximal, least and greatest elements of $\{2, 3, 4, 6, 12, 18\}$ under “divides”.

:::step{why="No other number of the set divides 2 or 3."}
Minimal: 2 and 3. There are two, so no least element.
:::

:::step{why="12 and 18 divide no other number of the set, and 12 does not divide 18."}
Maximal: 12 and 18. No greatest element.
:::

:::answer
Two minimal, two maximal, no least, no greatest.
:::
::::

:::trick{#trick-one-minimal title="Count the minimal ones" depth="quick"}
One minimal element: it is the least. Two or more: there is no least.

- **Works when:** the poset is finite.
- **Fails when:** it is infinite. Take all integers with ≤ and one more element that compares with none: it is the only minimal one, and not least.
- **Example:** {2, 3, 4, 9}: 2 and 3 are minimal, so nothing is least.
:::

:::trick{#trick-flow title="Fill in what is forced, then test the options" depth="quick"}
Write T on everything above a true element and F on everything below a false one. An option is impossible only if it changes a forced value.

- **Works when:** the rule goes from x to every y above it.
- **Fails when:** the rule is only about neighbours of one kind, or goes down. Read the direction first.
- **Example:** a is true and c is greatest: c is true in every case.
:::

::::example{#ex-ends-primes view="row" level="easy" title="From 2 to 10" adds="without 1, the primes are minimal" depth="quick"}
How many minimal and how many maximal elements has $\{2, 3, \dots, 10\}$ under “divides”?

:::step{why="A number has nothing below it here when no smaller number from 2 on divides it."}
Minimal are the primes 2, 3, 5 and 7.
:::

:::step{why="A number is maximal when its double is larger than 10."}
Maximal are 6, 7, 8, 9 and 10.
:::

:::answer
**4** minimal and **5** maximal. 7 is both.
:::

:::machine{#mv-ends-primes spec="dm-06-ex-ends-primes" depth="quick"}
:::
::::

::::example{#ex-ends-proper view="row" level="medium" title="Without the two ends" adds="taking away the ends can leave many extremes" depth="quick"}
Take all subsets of $\{a, b, c, d\}$ except ∅ and the whole set, ordered by ⊆. How many minimal and maximal elements are there?

:::step{why="Below a set with one member there was only ∅, and it is gone."}
The 4 sets with one member are minimal.
:::

:::step{why="Above a set with three members there was only the whole set."}
The 4 sets with three members are maximal.
:::

:::answer
**4** and **4**, and neither a least nor a greatest element. The figure shows the same for three members.
:::

:::machine{#mv-ends-proper spec="dm-06-ex-ends-proper" depth="quick"}
:::
::::

::::example{#ex-ends-difference view="row" level="medium" title="The largest difference decides" adds="an order on sets that is really a number order" depth="quick"}
For two different subsets of $\{1, 2, 3\}$ let $U < V$ when the **largest** element that is in only one of them is in $V$. Is there a smallest and a largest subset?

:::step{why="Write a 1 for each member, with the place of 3 first."}
{1, 2} becomes 011, and {3} becomes 100. The first place where two rows differ decides.
:::

:::step{why="That is how binary numbers are compared."}
The subsets stand in the order 000, 001, …, 111.
:::

:::answer
**Yes, both:** ∅ is the smallest and {1, 2, 3} the largest. The order is total.
:::

:::machine{#mv-ends-difference spec="dm-06-ex-ends-difference" depth="quick"}
:::
::::

::::example{#ex-ends-well view="row" level="medium" title="Well-ordered or only total?" adds="every non-empty subset must have a least element" depth="quick"}
A total order is a **well-order** when every non-empty subset has a least element. Which are well-orders under ≤: the natural numbers, the integers, the real numbers from 0 to 1?

:::step{why="Take any member n of the subset. Only finitely many numbers are below it, so going down must stop."}
In ℕ every non-empty subset has a least element.
:::

:::step{why="Below every integer there is another. Below every real x > 0 there is x/2."}
ℤ itself has no least element, and in [0, 1] the subset of all x > 0 has none.
:::

:::answer
Only **ℕ**. A least element of the whole set, such as 0 in [0, 1], is not enough. Every finite total order is a well-order.
:::
::::

::::example{#ex-flow-count view="row" level="gate" title="How many predicates obey the rule?" adds="truth that flows up is an up-closed set" depth="quick"}
In a poset, a is below c, b is below c, and b is below d. How many predicates $P$ satisfy $P(x) \Rightarrow P(y)$ for all $x \le y$?

:::step{why="b true forces c and d to be true."}
b true: a is free. That gives 2.
:::

:::step{why="b false forces nothing. a true forces c, and then d is free."}
b false, a true: 2.
:::

:::step{why="Nothing forces c or d, so both are free."}
b false, a false: $2 \cdot 2 = 4$.
:::

:::answer
$2 + 2 + 4 =$ **8** of the 16 predicates.
:::

:::machine{#mv-flow-count spec="dm-06-ex-flow-count" depth="quick"}
:::
::::

:::pyq{id="cse-2014-2-cs-50" view="row" title="The smallest difference decides" tests="ex-ends-difference" depth="quick"}
:::
:::pyq{id="cse-2003-cs-31" view="row" title="Which statement cannot be true?" tests="fig-flow,trick-flow" depth="quick"}
:::
:::practice{id="nx-dm-06-02-q01" view="row" title="True in every poset, or only in finite ones" depth="quick"}
:::
:::practice{id="nx-dm-06-02-q02" view="row" title="Follow the truth" depth="quick"}
:::

## Chains and antichains

**Spot it:** “for any two, one contains the other”, “longest chain”, “no two are comparable”, or “the fewest groups”.

In a **chain** any two elements compare. In an **antichain** no two do. Give each element a level, and both appear.

:::machine{#fig-cut spec="dm-06-cut" depth="quick"}
:::

**Rule:** longest chain = fewest antichains that hold everything. Largest antichain = fewest chains that hold everything.

::::example{#ex-chains level="medium" title="The numbers 1 to 8" depth="quick"}
Under “divides” on $\{1, \dots, 8\}$: how long is the longest chain, and how large is the largest antichain?

:::step{why="Each step up at least doubles the number."}
1, 2, 4, 8 is a chain of 4, and no chain is longer.
:::

:::step{why="Twice 5 is already 10, so none of 5, 6, 7, 8 divides another."}
5, 6, 7, 8 is an antichain of 4.
:::

:::step{why="Two elements of one chain are never in the same antichain."}
The chains 1 2 4 8, then 3 6, then 5, then 7 hold all numbers, so no antichain is larger than 4.
:::

:::answer
**4** and **4**.
:::
::::

:::trick{#trick-chain-primes title="Prime factors plus one" depth="quick"}
The longest chain in the divisors of n has one element more than n has prime factors, counted with repeats.

- **Works when:** all divisors of n are there.
- **Fails when:** some are missing. In {2, 3, 12} the longest chain has 2 elements, not 4.
- **Example:** 72 = 2·2·2·3·3: a chain of 6, such as 1, 2, 4, 8, 24, 72.
:::

:::trick{#trick-match-cover title="Let a cover prove your antichain" depth="quick"}
Found an antichain of k? Try to share all elements out among k chains. If it works, k is the largest.

- **Works when:** the two numbers are equal.
- **Fails when:** your cover needs more chains. Then nothing is proved yet: improve one of the two.
- **Example:** 1 to 10: start a chain at each odd number and double. 5 chains, and 6, 7, 8, 9, 10 is an antichain of 5.
:::

:::proof{#proof-levels of="“as few antichains as the longest chain has elements”" depth="deep"}
Give x the level k when the longest chain that ends at x has k elements. If x is below y, the chain to x can be extended by y, so
y has a higher level. So no two elements of one level compare: each level is an antichain. With a longest chain of n elements there
are n levels. Fewer than n antichains are impossible, since the n elements of that chain need n different ones. The second half
of the rule, about chains and the largest antichain, is Dilworth's theorem; its proof is longer and not asked in GATE.
:::

::::example{#ex-chain-edges view="row" level="easy" title="Elements or edges?" adds="read which length a question counts" depth="quick"}
How many elements, and how many edges, has a longest chain in the divisors of 36?

:::step{why="36 = 2 · 2 · 3 · 3, and each edge multiplies by one prime."}
4 edges.
:::

:::answer
**5** elements and **4** edges. GATE usually counts elements; read the question.
:::

:::machine{#mv-chain-edges spec="dm-06-ex-chain-edges" depth="quick"}
:::
::::

::::example{#ex-chain-cover view="row" level="medium" title="Share ten numbers out" adds="doubling builds a smallest set of chains" depth="quick"}
Under “divides”, into how few chains can $\{1, 2, \dots, 10\}$ be shared out?

:::step{why="Start at an odd number and double."}
1 2 4 8, then 3 6, then 5 10, then 7, then 9: 5 chains.
:::

:::step{why="None of them divides another."}
6, 7, 8, 9 and 10 need 5 different chains.
:::

:::answer
**5** chains.
:::

:::machine{#mv-chain-cover spec="dm-06-ex-chain-cover" depth="quick"}
:::
::::

::::example{#ex-chain-sets view="row" level="medium" title="Chains of subsets" adds="a maximal chain of sets is an order of its members" depth="quick"}
How many chains from ∅ to $\{a, b, c\}$ go up one member at a time? And how large is the largest antichain of subsets of a 4-element set?

:::step{why="A chain adds the members one after another, in any order."}
From ∅ to $\{a, b, c\}$ there are $3! = 6$ chains.
:::

:::step{why="Sets of the same size never contain each other, and the middle size has the most sets."}
The largest antichain has $\binom{4}{2} = 6$ sets, those with two members.
:::

:::answer
**6** and **6**. For $n$ members: $n!$ and $\binom{n}{\lfloor n/2 \rfloor}$.
:::

:::machine{#mv-chain-sets spec="dm-06-ex-chain-sets" depth="quick"}
:::
::::

::::example{#ex-chain-pigeon view="row" level="gate" title="Ten tasks, chain at most 3" adds="a short longest chain forces a large antichain" depth="quick"}
A poset has 10 elements, and its longest chain has 3. What is the least possible size of its largest antichain?

:::step{why="The longest chain gives the number of levels."}
3 antichains hold all 10 elements.
:::

:::step{why="Three groups of at most 3 hold only 9."}
One of the 3 antichains has at least 4 elements.
:::

:::answer
**4**. If the tasks are done in 3 rounds, some round holds at least 4. The figure reaches 4 exactly.
:::

:::machine{#mv-chain-pigeon spec="dm-06-ex-chain-pigeon" depth="quick"}
:::
::::

:::machine{#try-antichain spec="dm-06-antichain" depth="quick"}
:::

:::pyq{id="it-2005-cs-32" view="row" title="Subsets, each inside the next" tests="ex-chain-sets" depth="quick"}
:::
:::pyq{id="cse-1991-a-1-xiv" view="row" title="Longest chain and antichains" tests="fig-cut" depth="quick"}
:::
:::practice{id="nx-dm-06-02-q03" view="row" title="Longest chain of divisors" depth="quick"}
:::
:::practice{id="nx-dm-06-02-q04" view="row" title="Terms and groups" depth="quick"}
:::

## Count the total orders

**Spot it:** “total orders that contain P”, “in how many orders can the tasks be done”, or “topological orders”.

The first element must have nothing below it. Take it off, and ask the same question of the rest.

:::machine{#fig-orders spec="dm-06-orders" depth="quick"}
:::

For more elements do not list. Add up the ways to reach each beginning:

:::machine{#fig-ways spec="dm-06-ways" depth="quick"}
:::

**Rule:** orders(P) = the sum, over each minimal x, of orders(P without x).

::::example{#ex-orders level="medium" title="One start, two branches" depth="quick"}
a is below b and c, and c is below d. How many total orders contain this partial order?

:::step{why="Only a has nothing below it."}
a is first in every one.
:::

:::step{why="c comes before d, and b is free."}
Put b before c, between c and d, or after d.
:::

:::answer
**3**.
:::
::::

:::trick{#trick-forest title="Divide n! by the sizes" depth="quick"}
For each element count itself and everything above it. The answer is n! divided by the product of these numbers.

- **Works when:** no element has two elements right below it, so the drawing is a tree or several.
- **Fails when:** two edges come from below into one element. For a < c and b < c it gives 3!/(2·2), which is not even a whole number; the answer is 2.
- **Example:** a below b and c, c below d: 4!/(4·2) = 3.
:::

:::trick{#trick-pieces title="Shuffle separate pieces" depth="quick"}
Two pieces without a common edge, with k and m elements: multiply their counts by $\binom{k+m}{k}$.

- **Works when:** no element of one piece compares with one of the other.
- **Fails when:** a single edge joins them. a < b and c < d give 6; with b < d as well only 3.
- **Example:** two chains of 3: 1·1·20 = 20.
:::

::::example{#ex-orders-two view="row" level="easy" title="Two short chains" adds="pick places for one chain, the other fills the rest" depth="quick"}
a is below b, and c is below d. Nothing else is given. How many total orders are there?

:::step{why="Choose the two places of a and b among four."}
$\binom{4}{2} = 6$. Inside each pair the order is fixed.
:::

:::answer
**6**.
:::

:::machine{#mv-orders-two spec="dm-06-ex-orders-two" depth="quick"}
:::
::::

::::example{#ex-orders-tree view="row" level="medium" title="Seven tasks in a tree" adds="a tree is counted without listing" depth="quick"}
A project starts with r. r comes before a and b; a before c and d; b before e and f. In how many orders can the 7 tasks be done?

:::step{why="Count each task with everything that needs it."}
r: 7, a: 3, b: 3, and 1 for each of the others.
:::

:::step{why="No task has two tasks right below it, so the trick applies."}
$7! / (7 \cdot 3 \cdot 3) = 5040 / 63$.
:::

:::answer
**80**.
:::

:::machine{#mv-orders-tree spec="dm-06-ex-orders-tree" depth="quick"}
:::
::::

::::example{#ex-orders-ends view="row" level="medium" title="Three in the middle" adds="fixed ends do not add choices" depth="quick"}
s is below a, b and c, and all three are below t. How many total orders contain this order? What if a is also below b?

:::step{why="s is first and t is last."}
The three in the middle can stand in $3! = 6$ ways.
:::

:::step{why="In half of these rows a stands before b."}
With a below b, 3 remain.
:::

:::answer
**6**, then **3**.
:::

:::machine{#mv-orders-ends spec="dm-06-ex-orders-ends" depth="quick"}
:::
::::

::::example{#ex-orders-grid view="row" level="gate" title="The divisors of 12" adds="adding up level by level beats listing" depth="quick"}
How many total orders on $\{1, 2, 3, 4, 6, 12\}$ contain “divides”?

:::step{why="1 comes first and 12 last."}
Four numbers are left: 2 below 4 and 6, and 3 below 6.
:::

:::step{why="Start with 2: then 3 and 4 are free, and 6 needs 3. Start with 3: then only 2 is free."}
2 first: 3 4 6, 3 6 4, 4 3 6. 3 first: 2 4 6, 2 6 4.
:::

:::answer
$3 + 2 =$ **5**.
:::

:::machine{#mv-orders-grid spec="dm-06-ex-orders-grid" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-24" view="row" title="Total orders on four numbers" tests="fig-orders,trick-pieces" depth="quick"}
:::
:::pyq{id="cse-1997-a-41" view="row" title="One bottom, one top, n between" tests="ex-orders-ends" depth="quick"}
:::
:::practice{id="nx-dm-06-02-q05" view="row" title="A chain and a loose pair" depth="quick"}
:::
:::practice{id="nx-dm-06-02-q06" view="row" title="Orders for a small project" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Minimal: nothing below. Least: below all. Finite with one minimal element: it is the least.
- $P(x) \Rightarrow P(y)$ for $x \le y$: true flows up, false flows down.
- Longest chain = number of levels = fewest antichains.
- Largest antichain = fewest chains.
- Subsets of $n$ things: longest chain $n + 1$, largest antichain $\binom{n}{\lfloor n/2 \rfloor}$.
- Total orders: take off a minimal element, branch, add up.
- Trees: $n!$ divided by the size above each element. Separate pieces: shuffle with $\binom{k+m}{k}$.
:::

Next: [joins, meets and lattices](lesson:lattices)
