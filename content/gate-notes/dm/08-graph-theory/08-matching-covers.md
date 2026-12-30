---
id: matching-covers
subject: dm
chapter: graph-theory
title: Matchings, covers and independent sets
order: 8
prerequisites: [graph-basics, colouring]
pyq_topics: [dm/graphs]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every matching, cover, count, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_08_matching.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (section 10.2); D. B. West, Introduction to Graph Theory (chapter 3)."
updated: "2026-12-30"
---

A hospital has eight nurses and eight shifts. Each nurse has ticked the shifts that are possible. The head nurse starts at the top of the list and gives everybody the first shift that is still free. After six nurses it is stuck: two nurses are left, and both ticked only shifts that are gone.
Is there no solution? Or was only the order unlucky? One can find out without starting again: ask a nurse to swap, who asks another one to swap, until at the end of the chain a free shift appears. And if no such chain exists, there is a short proof that nobody could have done better.

:::why{#why-matching depth="quick"}
- **The problem:** Form as many pairs as possible, and nobody may be in two pairs.
- **The obvious way:** Take pairs as long as there is one that fits.
- **Where it hurts:** You get stuck, and you do not know whether that is the best.
- **The idea:** Two ideas together. A chain of swaps makes a stuck solution **larger**. A small set of vertices that touches all edges proves that it **cannot** be larger.
:::

:::terms{#terms-matching depth="quick"}
- **Matching:** edges of which no two share a vertex. $\nu(G)$ is the size of the largest one.
- **Maximal matching:** no further edge can be added. **Maximum matching:** there is no larger one at all.
- **Perfect matching:** every vertex is in a pair.
- **Vertex cover:** vertices that touch every edge. $\tau(G)$ is the size of the smallest one.
- **Independent set:** vertices of which no two are adjacent. $\alpha(G)$ is the size of the largest one.
- **Edge cover:** edges that touch every vertex. $\rho(G)$ is the size of the smallest one.
:::

## Where this fits

- A colour class of a vertex [colouring](lesson:colouring) is an independent set, and a colour class of an edge colouring is a matching.
- In the [complement](lesson:isomorphism-complements) an independent set becomes a clique.
- In algorithms, largest matchings are found with network flows; the smallest vertex cover is a standard example of an NP-complete problem.

:::table{#radar title="GATE radar: matchings and covers" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 6 (2003–2026) |
| Pattern 1 | Count matchings: 2003 (perfect), 2026 (all, on a path) |
| Pattern 2 | Independent set and cover add up to $n$: 2005 |
| Pattern 3 | Maximal is not maximum: 2008 |
| Pattern 4 | Rows and columns that cover all entries: 2004 |
| Pattern 5 | What must be in every smallest cover? 2026 |
| What examiners test | the difference between "maximal" and "maximum" |
:::

## Pairs, and how to get more of them

:::intuition{#augment-intuition title="A chain of swaps" depth="standard"}
Walk from a single person along an edge that is not used, then along a pair, then again along an unused edge, and so on. If you end at another **single** person, you have one more unused edge than pairs on your way. Swap the roles along the whole chain: unused edges become pairs, pairs are dissolved. Everybody inside keeps a partner, and the two at the ends have found one.
:::

**Try it: pair them up.** Tap edges. When you are stuck, look for a chain.

:::machine{#fig-match spec="dm-08-match" depth="quick"}
:::

- **Stuck too early:** three pairs, nothing more fits, and still four are possible.
- **2003: six people:** find several perfect matchings. How many are there?
- **2004: rows and columns:** entries of a matrix as edges.
- **Cycle of five:** somebody always stays alone.

:::definition{#augmenting-def term="Augmenting path" depth="quick"}
Let $M$ be a matching. A path is **augmenting** if it starts and ends at vertices without a partner, and its edges are in turn not in $M$, in $M$, not in $M$, …
:::

:::theorem{#berge name="Berge" depth="standard"}
A matching $M$ is a maximum matching exactly if there is no augmenting path.
:::

:::proof{#proof-berge of="Berge" depth="standard"}
**Idea first:** lay two matchings on top of each other and look at the pieces.

- If there is an augmenting path, swap along it: one pair more. So $M$ was not maximum.
- Let $N$ be a larger matching. Take all edges that are in exactly one of $M$ and $N$. Every vertex meets at most one edge of each, so the pieces are paths and even cycles in which $M$ and $N$ take turns.
- $N$ has more edges in total, so in some piece it has more. That can only be a path that begins and ends with edges of $N$: an augmenting path for $M$.
:::

:::trick{#trick-half title="Stuck is at least half" depth="standard"}
Any **maximal** matching has at least half as many edges as a maximum one. Its end points form a vertex cover: an edge that they do not touch could have been added. So

$$\nu \;\le\; \tau \;\le\; 2\,|M| \quad\text{for every maximal matching } M.$$

This gives a cover that is at most twice as large as the best, in one quick pass.

**When it fails:** as an exact answer. On the path with 4 vertices the middle edge alone is a maximal matching, but the maximum is 2.
:::

:::trap{#trap-maximal title="Maximal and maximum" depth="quick"}
**Maximal:** nothing can be added. **Maximum:** nothing is larger. Every maximum matching is maximal, but not the other way round. The same trap waits with independent sets, and there GATE has used it: 2008 asks for the **smallest maximal** independent set. Read such a phrase from right to left: first take all independent sets that cannot be extended, then look for the smallest among them. The smallest independent set without the word "maximal" would be the empty one.
:::

## Worked examples: matchings

::::example{#ex-mt-path level="easy" title="Maximal, but how large?" depth="quick"}
The path has 7 vertices. What sizes can a maximal matching have?

:::step{why="The largest."}
$\lfloor 7/2 \rfloor = 3$.
:::

:::step{why="The smallest: choose the second and the fifth edge."}
The free vertices are 1, 4 and 7, and no two of them are neighbours: size 2.
:::

:::step{why="One edge touches at most three edges, but there are 6."}
So 1 is not possible.
:::

:::answer
2 or 3.
:::
::::

::::example{#ex-mt-tree level="medium" title="A tree has at most one" depth="standard"}
How many perfect matchings can a tree have?

:::step{why="A leaf has only one neighbour."}
Its pair is forced.
:::

:::step{why="Remove both."}
What is left is a forest, and again every leaf is forced.
:::

:::answer
At most one. The path $P_4$ has one, the star $K_{1,3}$ none.
:::
::::

::::example{#ex-mt-regular level="gate" title="Regular and bipartite" depth="standard"}
$G$ is bipartite, and every vertex has degree $k \ge 1$. Show that $G$ has a perfect matching.

:::step{why="Both sides have the same size."}
$k|L| = |E| = k|R|$.
:::

:::step{why="Colour the edges."}
By [König's theorem](lesson:colouring) $k$ colours are enough.
:::

:::step{why="Every vertex has $k$ edges in $k$ different colours."}
So each colour touches every vertex.
:::

:::answer
Each of the $k$ colours is a perfect matching.
:::
::::

::::example{#ex-mt-board level="gate" title="Dominoes on a damaged board" depth="standard"}
Two opposite corners are cut from an $8 \times 8$ board. Can the 62 squares be covered with 31 dominoes?

:::step{why="Squares are vertices, dominoes are edges between neighbours."}
A perfect matching is wanted.
:::

:::step{why="Every domino covers one black and one white square."}
Opposite corners have the same colour, so 32 of one and 30 of the other are left.
:::

:::answer
No. In a bipartite graph a perfect matching needs equal sides.
:::
::::

**Recap.** Stuck means maximal. A chain between two singles makes it larger; no chain means maximum. Maximal is at least half of maximum.

## Counting matchings

:::intuition{#count-intuition title="Ask one person" depth="standard"}
Six people want to form three pairs. Do not try to see all solutions at once. Ask the first person: "Who is your partner?" Five answers. Take these two away, and ask the next one: three answers. Then one. Every solution appears exactly once, because you always ask a definite person.
:::

:::theorem{#count-perfect name="Perfect matchings" depth="standard"}
- $K_{2n}$ has $(2n - 1)(2n - 3) \cdots 3 \cdot 1 = \dfrac{(2n)!}{2^n\, n!}$ perfect matchings.
- $K_{n,n}$ has $n!$.
- A graph with an odd number of vertices has none.
:::

:::proof{#proof-count-perfect of="perfect matchings" depth="standard"}
**Idea first:** ask one person, or line everybody up and correct.

- The first person has $2n - 1$ partners to choose from; then $2n - 2$ people are left.
- Or: put all in a row, $(2n)!$ ways, and pair neighbours. The two in each pair can be swapped ($2^n$), and the pairs can be put in any order ($n!$).
- In $K_{n,n}$ each vertex on the left gets a different one on the right.
:::

:::theorem{#path-matchings name="All matchings of a path" depth="standard"}
Let $M_n$ be the number of matchings (of any size, the empty one included) of the path with $n$ vertices. Then

$$M_n = M_{n-1} + M_{n-2}, \qquad M_0 = M_1 = 1.$$
:::

:::proof{#proof-path-matchings of="all matchings of a path" depth="standard"}
**Idea first:** ask the last vertex.

- It has no partner: any matching of the first $n - 1$ vertices, $M_{n-1}$.
- Its partner is the vertex before it: any matching of the first $n - 2$, $M_{n-2}$.
- So $1, 1, 2, 3, 5, 8, 13, 21, 34$: for 8 vertices 34 (2026).
:::

:::viz{#viz-ladder spec="ask-the-last-one" mode="animate" depth="standard"}
:::

:::trick{#trick-cut title="Take one edge, or do not" depth="standard"}
For **any** graph and any edge $uv$: number of matchings = (without $uv$) + (with $uv$). "Without" is the graph minus the edge, "with" is the graph minus both vertices.

**Example:** cycle $C_n$. Without one edge it is a path with $n$ vertices, with it a path with $n - 2$: $M_n + M_{n-2}$. For $C_6$: $13 + 5 = 18$.

**When it fails:** never, but for large graphs with many cycles it takes very long. Choose an edge that makes the graph fall apart.
:::

:::trap{#trap-empty title="Does the empty matching count?" depth="quick"}
"Number of matchings" includes the empty set: no edges share no vertex. 34 contains it. If a question asks for matchings with at least one edge, subtract 1. And "perfect" or "maximum" matchings are a completely different count.
:::

## Worked examples: counting

::::example{#ex-mc-eight level="easy" title="Eight players" depth="quick"}
In how many ways can 8 players be paired for the first round?

:::step{why="Ask the first, then the next one who is left."}
$7 \cdot 5 \cdot 3 \cdot 1$.
:::

:::step{why="Check."}
$\frac{8!}{2^4 \cdot 4!} = \frac{40320}{384} = 105$.
:::

:::answer
105.
:::
::::

::::example{#ex-mc-two level="medium" title="Exactly two pairs" depth="standard"}
How many matchings with exactly 2 edges does $K_6$ have?

:::step{why="Choose the four people."}
$\binom{6}{4} = 15$.
:::

:::step{why="Pair them."}
3 ways.
:::

:::answer
45.
:::
::::

::::example{#ex-mc-path level="medium" title="One size at a time" depth="standard"}
How many matchings with exactly 3 edges does the path with 8 vertices have?

:::step{why="Glue each pair to one block: 3 blocks and 2 single vertices in a row."}
5 things.
:::

:::step{why="Choose which of them are blocks."}
$\binom{5}{3} = 10$.
:::

:::step{why="Check for all sizes."}
$1 + 7 + 15 + 10 + 1 = 34$.
:::

:::answer
10.
:::
::::

::::example{#ex-mc-ladder level="gate" title="Dominoes on two rows" depth="standard"}
In how many ways can a $2 \times 6$ board be covered with dominoes?

:::step{why="Look at the last column."}
One upright domino: $D_5$ ways for the rest. Two lying ones: $D_4$.
:::

:::step{why="$D_1 = 1$, $D_2 = 2$."}
$3, 5, 8, 13$.
:::

:::answer
13. These are the perfect matchings of the $2 \times 6$ grid.
:::
::::

**Recap.** $K_{2n}$: product of the odd numbers. $K_{n,n}$: $n!$. Paths: add the last two numbers.

## Independent sets and covers

:::intuition{#cover-intuition title="Guards and sleepers" depth="standard"}
Vertices are places, edges are corridors. Put guards so that each corridor has a guard at one end at least. Look at the places **without** a guard: between two of them there can be no corridor, because nobody would watch it. So the places without guards are independent. Fewest guards means most free places.
:::

**Try it: choose vertices.** The figure shows at once whether the chosen ones are independent, and whether the others cover all edges.

:::machine{#fig-sets spec="dm-08-sets" depth="quick"}
:::

- **2008: chain of nine:** nobody can be added to a set of 3. Find it.
- **2026: a busy vertex:** try to leave out the vertex with the large degree.
- **2022: Petersen:** the largest independent set has 4 vertices, not 3.

:::theorem{#complement-sets name="Independent and cover" depth="standard"}
$S$ is independent exactly if $V \setminus S$ is a vertex cover. So

$$\alpha(G) + \tau(G) = n.$$
:::

:::proof{#proof-complement-sets of="independent and cover" depth="standard"}
**Idea first:** say the same sentence in two ways.

- "No edge has both ends in $S$" is the same as "every edge has at least one end outside $S$".
- So the largest $S$ leaves the smallest cover.
- In 2005: $20 - 8 = 12$. The 100 edges are not needed.
:::

:::theorem{#must-cover name="A vertex with many neighbours" depth="standard"}
Let $\tau(G) = k$. If $\deg(v) \ge k + 1$, then $v$ is in **every** vertex cover of size $k$.
:::

:::proof{#proof-must-cover of="a vertex with many neighbours" depth="standard"}
**Idea first:** without $v$ all its neighbours are needed.

- If $v$ is not in the cover, then each edge at $v$ must be touched at its other end.
- So all neighbours are in the cover, and these are at least $k + 1$. Too many.
:::

:::trick{#trick-chain title="The smallest maximal set on a path or cycle" depth="standard"}
In a maximal independent set every vertex is chosen or has a chosen neighbour. On a path or a cycle a chosen vertex looks after at most 3 vertices: itself and two neighbours. So at least $\lceil n/3 \rceil$ are needed, and choosing the 2nd, 5th, 8th, … reaches it. For nine nodes: 3 (2008). The **largest** one has $\lceil n/2 \rceil$ on a path and $\lfloor n/2 \rfloor$ on a cycle.

**When it fails:** for graphs with larger degrees one vertex looks after $\Delta + 1$ vertices. Then the bound is $\lceil \frac{n}{\Delta + 1} \rceil$, and it is not always reached.
:::

:::trap{#trap-2026 title="On a path, on a cycle, in a clique" depth="quick"}
2026 offers three more conditions that sound strong. The end of a path need not be in a cover. In a cycle or a clique one vertex may always be missing: a triangle has $\tau = 2$, and any of its three vertices can be the free one. Test with the triangle before you believe such a statement.
:::

::::check{#check-cover title="Quick check" depth="quick"}
A graph with 12 vertices has a perfect matching. What can you say about $\alpha$ and $\tau$?

:::answer
The 6 pairs share no vertex, and each needs its own guard: $\tau \ge 6$. So $\alpha = 12 - \tau \le 6$: from each pair at most one can be independent. For $K_{12}$ the values are $\alpha = 1$, $\tau = 11$; for $C_{12}$ both are 6.
:::
::::

## Worked examples: sets and covers

::::example{#ex-iv-petersen level="easy" title="The Petersen graph" depth="quick"}
Its largest independent set has 4 vertices. How large is the smallest vertex cover? How many edges does it touch at least?

:::step{why="$\tau = 10 - 4$."}
6.
:::

:::step{why="All 15 edges, by definition."}
The degrees of the six add up to 18, so three edges have both ends in the cover.
:::

:::answer
6 vertices.
:::
::::

::::example{#ex-iv-chain level="medium" title="Smallest and largest" depth="standard"}
Between which sizes does a maximal independent set of the path with 12 vertices lie?

:::step{why="At least $\lceil 12/3 \rceil = 4$: the vertices 2, 5, 8, 11."}
Nobody can be added.
:::

:::step{why="At most."}
$\lceil 12/2 \rceil = 6$: every second one.
:::

:::answer
From 4 to 6.
:::
::::

::::example{#ex-iv-count level="medium" title="Count the independent sets" depth="standard"}
How many independent sets does the path with 5 vertices have (the empty one included)?

:::step{why="Last vertex not chosen."}
As many as for 4 vertices.
:::

:::step{why="Last vertex chosen, so the one before is not."}
As many as for 3 vertices.
:::

:::step{why="Start: 1 vertex has 2, 2 vertices have 3."}
$2, 3, 5, 8, 13$.
:::

:::answer
13. The same rule as for matchings, one place further on.
:::
::::

::::example{#ex-iv-kernel level="gate" title="Is a cover of size three possible?" depth="standard"}
A graph has one vertex $v$ of degree 7 and, apart from $v$, a cycle of length 5 and some isolated vertices. ($v$ is joined to vertices of the cycle and others.) Is there a cover with 3 vertices?

:::step{why="$\deg(v) = 7 > 3$, so $v$ must be in."}
2 vertices are left for the cycle.
:::

:::step{why="A cycle of 5 needs $5 - 2 = 3$ guards."}
One too many.
:::

:::answer
No. The smallest cover has 4.
:::
::::

**Recap.** $\alpha + \tau = n$. Degree larger than $\tau$: always in. Smallest maximal set on a path: $\lceil n/3 \rceil$.

## Two sides: König and Hall

:::intuition{#konig-intuition title="Pairs against guards" depth="standard"}
Every pair of a matching needs its own guard, because the pairs share no vertex. So there are never more pairs than guards: $\nu \le \tau$. In a triangle there is a gap: one pair, two guards. The surprise is that in bipartite graphs there is **never** a gap.
:::

:::theorem{#konig name="König's theorem" depth="standard"}
In every bipartite graph $\nu(G) = \tau(G)$.

For a matrix this says: the largest number of non-zero entries of which no two share a row or a column equals the smallest number of rows and columns that together contain all non-zero entries.
:::

:::proof{#proof-konig of="König's theorem" depth="standard"}
**Idea first:** follow the chains of swaps from all singles on the left, and see where they reach.

- Let $M$ be a maximum matching. Start at all vertices of $L$ without a partner. Go from left to right along any edge, from right to left only along pairs. Let $Z$ be all vertices you reach.
- Take $K = (L \setminus Z) \cup (R \cap Z)$. It is a cover: if $u \in L$ is in $Z$, then each neighbour of $u$ is in $Z$ as well.
- Every vertex of $K$ has a partner: on the left because all singles are in $Z$, on the right because otherwise there would be an augmenting path.
- No pair has both ends in $K$: if the right one is in $Z$, then so is its partner. So $|K| \le |M|$, and together with $\nu \le \tau$ we have equality.
:::

:::theorem{#hall name="Hall's marriage theorem" depth="standard"}
Let $G$ be bipartite with the sides $L$ and $R$. All of $L$ can be matched exactly if for every subset $S \subseteq L$

$$|N(S)| \ge |S|,$$

where $N(S)$ is the set of all neighbours of $S$.
:::

:::proof{#proof-hall of="Hall's marriage theorem" depth="standard"}
**Idea first:** use König's theorem.

- If $L$ is matched, the partners of $S$ are $|S|$ different neighbours.
- If $L$ cannot be matched, there is a cover $K$ with $|K| < |L|$. Let $S = L \setminus K$. All neighbours of $S$ are in $K \cap R$, so $|N(S)| \le |K| - |K \cap L| < |L| - |K \cap L| = |S|$. Hall's condition fails for this $S$.
:::

:::trick{#trick-gallai title="Four numbers, two equations" depth="standard"}
For a graph with $n$ vertices and no isolated ones:

$$\alpha + \tau = n, \qquad \nu + \rho = n.$$

For an edge cover take a maximum matching and give each of the $n - 2\nu$ singles one more edge: $\nu + (n - 2\nu) = n - \nu$. In bipartite graphs $\nu = \tau$, so also $\alpha = \rho$.

**When it fails:** with an isolated vertex there is no edge cover at all, and $\rho$ is not defined.
:::

:::trap{#trap-lines title="At most, or equal?" depth="quick"}
2004 says only that the entries **are** covered by $a$ rows and $b$ columns. It does not say that these are the fewest. So the number of independent entries is **at most** $a + b$. If it said "the smallest number of lines", the answer would be exactly $a + b$. The options with max and min are refuted by one row and one column that cross.
:::

## Worked examples: two sides

::::example{#ex-ko-triangle level="easy" title="Where the gap is" depth="quick"}
Find $\nu$ and $\tau$ for $C_5$, $C_6$ and $K_4$.

:::step{why="$C_5$."}
2 pairs, 3 guards.
:::

:::step{why="$C_6$: bipartite."}
3 and 3.
:::

:::step{why="$K_4$."}
2 pairs; only one vertex may be free: 3 guards.
:::

:::answer
$2, 3$; $3, 3$; $2, 3$.
:::
::::

::::example{#ex-ko-matrix level="medium" title="Entries and lines" depth="standard"}
A matrix has its non-zero entries at $(1,1), (1,2), (1,3), (2,1), (3,1), (4,1), (3,4)$. How many can be chosen so that no two share a row or a column?

:::step{why="Cover: row 1, column 1, and row 3."}
Three lines contain all, so at most 3.
:::

:::step{why="Choose."}
$(1,2), (2,1), (3,4)$: three.
:::

:::answer
3.
:::
::::

::::example{#ex-ko-hall level="medium" title="Four people, four tasks" depth="standard"}
Anna can do tasks 1 and 2, Bela 1 and 2, Chris 1 and 2, Dora 2, 3 and 4. Can each get a task of their own?

:::step{why="Look at Anna, Bela and Chris together."}
They have only the tasks 1 and 2.
:::

:::step{why="Compare the numbers."}
$|N(S)| = 2 < 3 = |S|$, so Hall's condition fails.
:::

:::answer
No; at most three get one. This set $S$ is the proof.
:::
::::

::::example{#ex-ko-numbers level="gate" title="All four numbers" depth="standard"}
A bipartite graph has 17 vertices, none isolated, and its largest matching has 6 edges. Find $\tau$, $\alpha$ and $\rho$.

:::step{why="König."}
$\tau = 6$.
:::

:::step{why="$\alpha = 17 - 6 = 11$."}
Independent set.
:::

:::step{why="$\rho = 17 - 6 = 11$."}
Edge cover.
:::

:::answer
6, 11, 11.
:::
::::

**Recap.** Always $\nu \le \tau$; in bipartite graphs equal. Hall: every group needs enough neighbours. $\alpha + \tau = n$ and $\nu + \rho = n$.

:::world{#world-matching depth="standard"}
- **Kidney exchange:** pairs of patient and donor who do not fit are vertices; an edge means "these two pairs can swap". A maximum matching saves the most lives.
- **Taxis and riders, students and colleges, adverts and pages:** matchings, computed all day long.
- **Image recognition:** to compare two frames of a video, objects in one are matched with objects in the other.
- **Cameras in a building:** the smallest vertex cover of the corridors.
- **Easy and hard:** largest matching is fast for all graphs; smallest vertex cover is NP-complete, except in special cases such as bipartite graphs.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-2003-cs-36" tests="count-perfect,count-intuition" depth="standard"}
:::

:::pyq{id="cse-2004-cs-76" tests="konig,trap-lines" depth="standard"}
:::

:::pyq{id="cse-2005-cs-11" tests="complement-sets" depth="standard"}
:::

:::pyq{id="it-2008-it-4" tests="trick-chain,trap-maximal" depth="standard"}
:::

:::pyq{id="cse-2026-1-cs-37" tests="must-cover,trap-2026" depth="standard"}
:::

:::pyq{id="cse-2026-1-cs-47" tests="path-matchings,proof-path-matchings" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-08-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-08-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Matchings and covers on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Maximal, maximum | nothing can be added; nothing is larger |
| Larger matching | swap along a chain between two singles |
| Maximal matching | at least half of the maximum |
| Perfect matchings | $K_{2n}$: $(2n-1)(2n-3)\cdots 1$; $K_{n,n}$: $n!$ |
| All matchings of a path | $M_n = M_{n-1} + M_{n-2}$: 1, 1, 2, 3, 5, 8, 13, 21, 34 |
| Cycle | $M_n + M_{n-2}$ |
| Independent, cover | $\alpha + \tau = n$ |
| Pairs, edge cover | $\nu + \rho = n$ (no isolated vertex) |
| Bipartite | $\nu = \tau$ |
| Hall | $\lvert N(S) \rvert \ge \lvert S \rvert$ for all $S$ |
| Smallest maximal set on a path | $\lceil n/3 \rceil$ |
:::

## Common mistakes

- Reading "maximal" as "maximum".
- Forgetting the empty matching in "how many matchings".
- Using the number of edges when only $n$ and $\tau$ matter.
- Using $\nu = \tau$ for a graph with odd cycles.
- Testing Hall's condition only for single vertices. Groups matter: three people who all want the same two tasks are the typical obstacle.
