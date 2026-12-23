---
id: graph-families
subject: dm
chapter: graphs
title: Families of graphs and how many there are
order: 2
prerequisites: [degrees]
pyq_topics: [dm/graphs, dm/combinatorics]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dm/ch11_lessons.py, ch11_tricks.py and ch11_practice.py."
  - "PYQs: src/gate/questions.json (dm/graphs, dm/combinatorics); every key derived again in _checks/dm/ch11_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 10, and West, Introduction to Graph Theory, chapter 1."
updated: "2026-12-23"
---

A few graphs come back in almost every paper. Know their edges and degrees by heart, and half of a question is done.
Then count graphs themselves: every pair of vertices is **one switch, on or off**.

## The standard graphs

**Spot it:** “complete”, “cycle”, “wheel”, “bipartite”, or “the maximum number of edges when…”.

Take one set of vertices and change only the wires.

:::machine{#fig-rewire spec="dm-11-rewire" depth="quick"}
:::

| Graph | Vertices | Edges | Degrees |
|---|---|---|---|
| Path $P_n$ | $n$ | $n - 1$ | 1 at both ends, else 2 |
| Cycle $C_n$ | $n$ | $n$ | 2 |
| Wheel, $n$ on the rim | $n + 1$ | $2n$ | 3, hub $n$ |
| Complete $K_n$ | $n$ | $n(n-1)/2$ | $n - 1$ |
| Bipartite $K_{m,n}$ | $m + n$ | $mn$ | $n$ and $m$ |
| Cube $Q_n$ | $2^n$ | $n\,2^{n-1}$ | $n$ |

**Bipartite** means: two sides, and every edge goes across.

:::trap{#trap-wheel title="Wₙ has two meanings" depth="quick"}
Some books write $W_n$ for a wheel with $n$ vertices **in all**, others for $n$ vertices on the **rim**. Use the definition
in the question.
:::

::::example{#ex-split level="medium" title="As many edges as possible, two sides" depth="quick"}
A bipartite graph has 9 vertices. What is the largest number of edges?

:::step{why="Only edges between the sides are allowed, and all of them may be there."}
With $a$ vertices on one side there are at most $a(9 - a)$ edges.
:::

:::step{why="The product is largest when the two numbers are as close as they can be."}
$4 \times 5 = 20$.
:::

:::answer
**20**. In general $\lfloor n^2/4 \rfloor$.
:::
::::

:::machine{#fig-split spec="dm-11-ex-split" depth="quick"}
:::

:::trick{#trick-quarter title="No triangle: n²/4, rounded down" depth="quick"}
“Bipartite” and “without a triangle” have the same largest number of edges: $\lfloor n^2/4 \rfloor$. Split in half and multiply.

- **Works when:** the graph must be bipartite, or must have no triangle.
- **Fails when:** a bigger complete graph is forbidden. Without $K_4$, 4 vertices may have 5 edges, not 4.
- **Example:** 10 vertices without a triangle: $5 \times 5 = 25$.
:::

:::trick{#trick-half-sum title="Forget the formula: degree × vertices ÷ 2" depth="quick"}
For a regular graph multiply one degree by the number of vertices and halve it. $Q_4$ has 16 vertices of degree 4: 32 edges.

- **Works when:** all degrees are equal: $C_n$, $K_n$, $Q_n$, $K_{n,n}$.
- **Fails when:** one vertex differs. For a wheel with 5 on the rim $6 \times 3 \div 2 = 9$ is wrong; the hub has 5, so it is 10.
- **Example:** $K_7$: $7 \times 6 \div 2 = 21$.
:::

::::example{#ex-complete view="row" level="easy" title="28 handshakes" adds="find n from the number of edges of a complete graph" depth="quick"}
Everybody at a meeting shakes hands once with everybody else, 28 handshakes in all. How many people are there?

:::step{why="Every pair is an edge, so this is a complete graph."}
$n(n - 1)/2 = 28$, so $n(n - 1) = 56 = 8 \times 7$.
:::

:::answer
**8 people.** The figure adds one person at a time: $1 + 2 + 3 + \dots$
:::

:::machine{#fig-complete spec="dm-11-complete" depth="quick"}
:::
::::

::::example{#ex-wheel view="row" level="easy" title="A wheel with 31 vertices" adds="count a graph as a sum of two easy parts" depth="quick"}
How many edges has a wheel with 31 vertices in all?

:::step{why="One vertex is the hub, the others form a cycle."}
The rim has 30 vertices and 30 edges.
:::

:::step{why="The hub is joined to each vertex of the rim."}
30 spokes.
:::

:::answer
**60**.
:::

:::machine{#fig-wheel spec="dm-11-ex-wheel" depth="quick"}
:::
::::

::::example{#ex-cubes view="row" level="medium" title="From one cube to the next" adds="a family can be built from its smaller member" depth="quick"}
$Q_4$ has 32 edges. How many has $Q_5$?

:::step{why="A new bit makes a second copy of the whole cube."}
Two copies: $2 \times 32 = 64$ edges.
:::

:::step{why="Each vertex is joined to its twin in the other copy."}
$Q_4$ has 16 vertices, so 16 more.
:::

:::answer
**80**, the same as $5 \cdot 2^4$.
:::

:::machine{#fig-cubes spec="dm-11-ex-cubes" depth="quick"}
:::
::::

::::example{#ex-diagonals view="row" level="gate" title="35 edges more than a cycle" adds="complete minus cycle gives n(n − 3)/2, the diagonals" depth="quick"}
For which $n$ has $K_n$ exactly 35 edges more than $C_n$?

:::step{why="Subtract the two edge counts from the table."}
$\dfrac{n(n-1)}{2} - n = \dfrac{n(n-3)}{2} = 35$.
:::

:::step{why="Look for two factors that differ by 3."}
$n(n - 3) = 70 = 10 \times 7$.
:::

:::answer
$n = 10$. A polygon with 10 corners has 35 diagonals.
:::
::::

:::pyq{id="cse-2014-2-cs-3" view="row" title="Bipartite on 12 vertices" tests="ex-split,trick-quarter" depth="quick"}
:::
:::pyq{id="cse-2002-a-25" view="row" title="Most edges without loops" tests="fig-rewire,trick-half-sum" depth="quick"}
:::
:::practice{id="nx-dm-11-02-q01" view="row" title="Which edge counts are right?" depth="quick"}
:::
:::practice{id="nx-dm-11-02-q02" view="row" title="Most edges, then one more" depth="quick"}
:::

## Count the graphs

**Spot it:** “how many graphs on $n$ labelled vertices…”, “a random graph, each edge with probability 1/2”.

The vertices have names and stay where they are. Only the $\binom{n}{2}$ pairs can change, and each is on or off.

:::machine{#fig-switches spec="dm-11-switches" depth="quick"}
:::

**Rule:** with $N = \binom{n}{2}$ there are $2^N$ graphs, and $\binom{N}{m}$ of them have exactly $m$ edges.

::::example{#ex-count level="medium" title="Four vertices, three edges" depth="quick"}
How many graphs on the vertices a, b, c, d have exactly 3 edges?

:::step{why="First count the switches."}
$N = \binom{4}{2} = 6$ pairs.
:::

:::step{why="Then choose which of them are on."}
$\binom{6}{3} = 20$.
:::

:::answer
**20** of the $2^6 = 64$ graphs.
:::
::::

:::trick{#trick-missing title="Nearly full: count what is missing" depth="quick"}
“At least $N - k$ edges” is the same as “at most $k$ edges missing”. Add $\binom{N}{0} + \binom{N}{1} + \dots + \binom{N}{k}$.

- **Works when:** the bound is close to $N$, so that $k$ is small.
- **Fails when:** you forget the smaller terms. $\binom{N}{k}$ alone counts “exactly $k$ missing”.
- **Example:** 5 vertices, at least 8 of the 10 edges: $1 + 10 + 45 = 56$.
:::

:::trick{#trick-small-n title="Put in n = 2 and n = 3" depth="quick"}
There are 2 graphs on 2 named vertices and 8 on 3. Put $n = 2$, then $n = 3$, into every option.

- **Works when:** the options are formulas in $n$.
- **Fails when:** one value leaves two options. $2^{n-1}$ and $2^{n(n-1)/2}$ both give 2 for $n = 2$; $n = 3$ separates them.
- **Example:** $2^n$ gives 4 for $n = 2$: out.
:::

::::example{#ex-exactly view="row" level="easy" title="One edge among three vertices" adds="m edges means choosing m switches" depth="quick"}
How many graphs on three named vertices have exactly one edge?

:::step{why="One of the three switches is on, the others are off."}
$\binom{3}{1} = 3$.
:::

:::answer
**3**. They look alike, but the names make them different.
:::

:::machine{#fig-exactly spec="dm-11-ex-exactly" depth="quick"}
:::
::::

::::example{#ex-least view="row" level="medium" title="At least two of three" adds="at least is a sum, never one binomial" depth="quick"}
How many graphs on three named vertices have at least two edges?

:::step{why="At least two there means at most one missing."}
$\binom{3}{0} + \binom{3}{1} = 1 + 3$.
:::

:::answer
**4**.
:::

:::machine{#fig-least spec="dm-11-ex-least" depth="quick"}
:::
::::

::::example{#ex-rounds view="row" level="medium" title="Cycles inside a complete graph" adds="k vertices stand round a cycle in (k − 1)!/2 ways" depth="quick"}
How many cycles of length 4 are there in $K_6$?

:::step{why="First choose the vertices of the cycle."}
$\binom{6}{4} = 15$.
:::

:::step{why="Four vertices on a cycle: 3! orders after the first one, and both directions give the same cycle."}
$3! \div 2 = 3$ cycles for each choice.
:::

:::answer
$15 \times 3 = 45$. For triangles the second factor is 1.
:::

:::machine{#fig-rounds spec="dm-11-ex-rounds" depth="quick"}
:::
::::

::::example{#ex-triangle view="row" level="gate" title="Triangles you can expect" adds="an expected number is a sum over all places, dependent or not" depth="quick"}
Each edge on 6 vertices is there with probability $\frac12$. What is the expected number of triangles?

:::step{why="Any three vertices could be a triangle."}
$\binom{6}{3} = 20$ places.
:::

:::step{why="At each place three switches must be on."}
Probability $\left(\frac12\right)^3 = \frac18$.
:::

:::answer
$20 \times \frac18 = 2.5$. Expected values add up even when the places share edges.
:::

:::machine{#fig-triangle spec="dm-11-ex-triangle" depth="quick"}
:::
::::

::::example{#ex-arrow-count view="row" level="gate" title="The same count with arrows" adds="with arrows a pair has four states, in a tournament two" depth="quick"}
How many directed graphs without loops are there on 3 named vertices? In how many is each pair joined by exactly one arrow?

:::step{why="For a pair ab: no arrow, a to b, b to a, or both."}
4 states for each of the 3 pairs: $4^3 = 64 = 2^{3 \cdot 2}$.
:::

:::step{why="Exactly one arrow leaves two states."}
$2^3 = 8$.
:::

:::answer
**64**, and **8** of them are tournaments. In general $2^{n(n-1)}$ and $2^{n(n-1)/2}$.
:::
::::

:::pyq{id="cse-2013-cs-24" view="row" title="Expected triangles on 8 vertices" tests="ex-triangle" depth="quick"}
:::
:::pyq{id="cse-2004-cs-79" view="row" title="At least (n² − 3n)/2 edges" tests="trick-missing,ex-least" depth="quick"}
:::
:::pyq{id="cse-2001-a-40" view="row" title="All graphs on n vertices" tests="fig-switches,trick-small-n" depth="quick"}
:::
:::practice{id="nx-dm-11-02-q03" view="row" title="Graphs without a lonely vertex a" depth="quick"}
:::
:::practice{id="nx-dm-11-02-q04" view="row" title="Expected number of 4-cycles" depth="quick"}
:::

## Graphs built from subsets

**Spot it:** “the $2^n$ vertices correspond to the subsets…”, and a rule about what two sets share.

Do not draw the graph. Take **one** subset $X$ with $k$ elements and count the sets that fit the rule.

:::machine{#fig-subsets spec="dm-11-subsets" depth="quick"}
:::

**Rule:** choose what happens **inside** $X$, then multiply by the free choices **outside**. “Share exactly $r$” gives
$\binom{k}{r} \, 2^{n-k}$.

::::example{#ex-subset level="medium" title="Share exactly one element" depth="quick"}
Subsets of $\{1, 2, 3, 4, 5\}$ are joined when they have exactly one element in common. What is the degree of $\{1, 2\}$?

:::step{why="Inside the set: which element is shared?"}
$\binom{2}{1} = 2$ ways.
:::

:::step{why="The elements 3, 4 and 5 may each be in or out."}
$2^3 = 8$ ways.
:::

:::answer
$2 \times 8 = 16$.
:::
::::

:::machine{#fig-friends spec="dm-11-friends" depth="quick"}
:::

:::trick{#trick-self title="Same size as the rule? Take one away" depth="quick"}
A vertex is not its own neighbour. When $X$ itself fits the rule with $X$, the count holds $X$ too: subtract 1.

- **Works when:** the rule is “share exactly $r$” and $\lvert X\rvert = r$.
- **Fails when:** $\lvert X\rvert > r$. Then $X$ shares too much with itself and was never counted.
- **Example:** “share exactly 2”, $n = 6$: $\{1, 2\}$ has $2^4 - 1 = 15$ neighbours.
:::

:::trick{#trick-flips title="Differ in k elements: flip k switches" depth="quick"}
Write a subset as $n$ bits. “The symmetric difference has $k$ elements” means: flip exactly $k$ bits. Every vertex has degree $\binom{n}{k}$.

- **Works when:** the rule speaks of the **difference** of the sets.
- **Fails when:** it speaks of the intersection. Then the degree depends on the size of the set.
- **Example:** $n = 5$, $k = 2$: degree 10, so $32 \times 10 \div 2 = 160$ edges.
:::

::::example{#ex-one-bit view="row" level="easy" title="Add or remove one element" adds="the subsets of an n-set form the cube Qₙ" depth="quick"}
Two subsets of a 4-element set are joined when they differ in exactly one element. What is the degree of $\{a, b\}$?

:::step{why="Take out a or b, or put in c or d."}
$2 + 2 = 4$.
:::

:::answer
**4**, like every other subset. This graph is the cube $Q_4$.
:::

:::machine{#fig-one-bit spec="dm-11-ex-one-bit" depth="quick"}
:::
::::

::::example{#ex-disjoint view="row" level="medium" title="Nothing in common" adds="the empty set fits everybody, also itself" depth="quick"}
Subsets of an $n$-element set are joined when they are disjoint. What are the degrees of a set with $k \ge 1$ elements and of $\emptyset$?

:::step{why="Only elements outside the set may be used."}
$2^{n-k}$ sets, the empty one included.
:::

:::step{why="The empty set is disjoint from every set, also from itself."}
$2^n - 1$, as there are no loops.
:::

:::answer
$2^{n-k}$, and $2^n - 1$ for $\emptyset$.
:::

:::machine{#fig-disjoint spec="dm-11-ex-disjoint" depth="quick"}
:::
::::

::::example{#ex-sizes view="row" level="gate" title="The largest degree" adds="compare neighbouring sizes: one factor grows, the other halves" depth="quick"}
Subsets of an 8-element set are joined when they share exactly two elements. What is the largest degree?

:::step{why="The degree depends only on the size k of the set."}
$\binom{k}{2} \, 2^{8-k}$.
:::

:::step{why="From k to k + 1 the second factor halves, so the first must at least double."}
$k = 3$: $3 \cdot 32 = 96$. $k = 4$: $6 \cdot 16 = 96$. $k = 5$: $10 \cdot 8 = 80$.
:::

:::answer
**96**, for sets of 3 and of 4 elements.
:::

:::machine{#fig-sizes spec="dm-11-ex-sizes" depth="quick"}
:::
::::

:::pyq{id="cse-2006-cs-71" view="row" title="Subsets that share two: degree zero" tests="fig-subsets,ex-subset" depth="quick"}
:::
:::pyq{id="cse-2006-cs-72" view="row" title="Subsets that share two: largest degree" tests="ex-sizes" depth="quick"}
:::
:::pyq{id="cse-2000-b-6-a" view="row" title="Symmetric difference of two elements" tests="trick-flips" depth="quick"}
:::
:::practice{id="nx-dm-11-02-q05" view="row" title="Edges between disjoint pairs" depth="quick"}
:::
:::practice{id="nx-dm-11-02-q06" view="row" title="Joined when one contains the other" depth="quick"}
:::

:::summary{#sum-families title="On one screen" depth="quick"}
- $C_n$ has $n$ edges, $K_n$ has $n(n-1)/2$, $K_{m,n}$ has $mn$, $Q_n$ has $n\,2^{n-1}$.
- A wheel with $n$ on the rim has $n + 1$ vertices and $2n$ edges.
- Bipartite, or without a triangle: at most $\lfloor n^2/4 \rfloor$ edges.
- $N = \binom{n}{2}$ switches: $2^N$ graphs, $\binom{N}{m}$ with $m$ edges. “At least” is a sum.
- Cycles of length $k$ in $K_n$: $\binom{n}{k}(k-1)!/2$.
- Subsets that share exactly $r$: degree $\binom{k}{r}2^{n-k}$, minus 1 when $k = r$.
- Subsets that differ in exactly $k$ elements: every degree is $\binom{n}{k}$.
:::

Next: [Graphs as matrices](lesson:graph-matrices)
