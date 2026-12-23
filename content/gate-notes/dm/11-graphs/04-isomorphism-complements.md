---
id: isomorphism-complements
subject: dm
chapter: graphs
title: "Same graph or not: isomorphism and complements"
order: 4
prerequisites: [degrees, graph-families]
pyq_topics: [dm/graphs]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dm/ch11_lessons.py, ch11_tricks.py and ch11_practice.py."
  - "PYQs: src/gate/questions.json (dm/graphs); every key derived again in _checks/dm/ch11_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 10, and West, Introduction to Graph Theory, chapter 1."
updated: "2026-12-23"
---

A drawing is not the graph. Two pictures can look very different and still show the same connections. One **count** that
differs proves “not the same”. One **pairing** of the vertices proves “the same”.

## Same graph, other drawing?

**Spot it:** four drawings and “which is isomorphic to…”.

Pair the vertices, then check every edge.

:::machine{#fig-match spec="dm-11-match" depth="quick"}
:::

:::definition{#iso-def term="Isomorphic" depth="quick"}
Two graphs are **isomorphic** when their vertices can be paired so that two vertices are joined in one graph exactly when
their partners are joined in the other.
:::

**Rule:** compare in this order and stop at the first difference: vertices, edges, degrees, **the degrees of the
neighbours**, triangles, pieces. If nothing differs, look for the pairing.

::::example{#ex-trees level="medium" title="Equal degrees, different graphs" depth="quick"}
G has the edges ab, bc, cd, de, cf. H has 12, 23, 34, 45, 26. Are they isomorphic?

:::step{why="Both have 6 vertices, 5 edges and the degrees 3, 2, 2, 1, 1, 1. So look one step further."}
In G the neighbours of the vertex of degree 3 have degrees 2, 2, 1.
:::

:::step{why="A pairing must take the only vertex of degree 3 to the only vertex of degree 3."}
In H the neighbours of 2 have degrees 1, 2, 1.
:::

:::answer
No. Equal degree sequences do **not** prove that two graphs are the same.
:::

:::machine{#fig-trees spec="dm-11-ex-trees" depth="quick"}
:::
::::

Pair these two graphs yourself.

:::machine{#fig-partners spec="dm-11-partners" depth="quick"}
:::

:::trick{#trick-rare title="Start at the rarest vertex" depth="quick"}
Find a degree that occurs only once. Its vertex can have only one partner. Compare the neighbours of the two, then their neighbours.

- **Works when:** some degree is rare.
- **Fails when:** all degrees are equal. Then count triangles or 4-cycles.
- **Example:** degrees 4, 2, 2, 1, 1: the 4 is fixed at once, and the two 2s must both be its neighbours.
:::

:::trick{#trick-dense title="Many edges? Compare the complements" depth="quick"}
Two graphs are isomorphic exactly when their complements are. If almost all edges are there, draw what is **missing** instead.

- **Works when:** more than half of the pairs are edges.
- **Fails when:** few edges are there. The complement is then the harder picture.
- **Example:** 6 vertices with all degrees 4: the missing edges are three separate pairs, so there is only one such graph.
:::

::::example{#ex-by-counts view="row" level="easy" title="A square and a triangle, each with a tail" adds="the shortest cycle can decide when degrees agree" depth="quick"}
G is a square with one extra edge that hangs on a corner. H is a triangle with a tail of two edges. Are they isomorphic?

:::step{why="Both have 5 vertices, 5 edges and the degrees 3, 2, 2, 2, 1."}
H has a triangle, G has none.
:::

:::answer
No.
:::

:::machine{#fig-by-counts spec="dm-11-ex-by-counts" depth="quick"}
:::
::::

::::example{#ex-prism view="row" level="medium" title="Every degree is 3 in both" adds="for regular graphs the degrees say nothing, triangles do" depth="quick"}
The prism is two triangles joined by three edges. Is it isomorphic to $K_{3,3}$?

:::step{why="Both have 6 vertices, 9 edges and every degree 3."}
$K_{3,3}$ is bipartite, so it has no triangle. The prism has two.
:::

:::answer
No.
:::

:::machine{#fig-prism spec="dm-11-ex-prism" depth="quick"}
:::
::::

::::example{#ex-k33-hexagon view="row" level="gate" title="A hexagon with its long diagonals" adds="show 'the same' by naming the two sides" depth="quick"}
A hexagon a to f has the three long diagonals ad, be and cf added. Which well-known graph is it?

:::step{why="All degrees are 3, and there is no triangle. Try two sides: go round and take turns."}
Sides $\{a, c, e\}$ and $\{b, d, f\}$. Rim edges and long diagonals all cross.
:::

:::step{why="Nine edges cross, and only 3 × 3 = 9 are possible."}
All of them are there.
:::

:::answer
$K_{3,3}$.
:::

:::machine{#fig-k33-hexagon spec="dm-11-ex-k33-hexagon" depth="quick"}
:::
::::

::::example{#ex-two-regular view="row" level="gate" title="All degrees 2 on seven vertices" adds="a graph with every degree 2 is a set of separate cycles" depth="quick"}
How many graphs with 7 vertices and every degree 2 are there, up to isomorphism?

:::step{why="With degree 2 you can only walk on until the cycle closes."}
Each piece is a cycle, with at least 3 vertices.
:::

:::step{why="Split 7 into parts of at least 3."}
$7$ and $4 + 3$.
:::

:::answer
**2**: $C_7$, and $C_4$ beside $C_3$.
:::
::::

:::pyq{id="cse-2012-cs-26" view="row" title="Which drawing is the same graph?" tests="trick-rare,ex-by-counts" depth="quick"}
:::
:::practice{id="nx-dm-11-04-q01" view="row" title="What does an isomorphism keep?" depth="quick"}
:::
:::practice{id="nx-dm-11-04-q02" view="row" title="Every degree 2 on nine vertices" depth="quick"}
:::

## Complements

**Spot it:** “its complement”, “self-complementary”, $\overline{G}$.

The **complement** $\overline{G}$ keeps the vertices and joins exactly the pairs that are **not** joined in $G$.

:::machine{#fig-complement spec="dm-11-complement" depth="quick"}
:::

**Rule:** the edges of $G$ and $\overline{G}$ add up to $n(n-1)/2$. Degree $d$ becomes $n - 1 - d$.

A graph is **self-complementary** when it is isomorphic to its complement. Then it has exactly half of the pairs, so
$n(n-1)/4$ is whole. One of $n$ and $n - 1$ is odd, so 4 divides the other: $n = 4k$ or $n = 4k + 1$.

::::example{#ex-eleven level="medium" title="11 edges, and 17 in the complement" depth="quick"}
G has 11 edges and its complement has 17. How many vertices are there?

:::step{why="Together they contain every pair exactly once."}
$n(n-1)/2 = 28$.
:::

:::answer
$n(n-1) = 56 = 8 \times 7$, so $n = 8$.
:::
::::

:::trick{#trick-one-connected title="One of the two is always connected" depth="quick"}
If $G$ is not connected, then $\overline{G}$ is. So a statement “both can be disconnected” is false.

- **Works when:** you know that one of them is disconnected.
- **Fails when:** you turn it round. $C_5$ and its complement are **both** connected.
- **Example:** 3 pieces with 10 vertices in all: the complement is connected.
:::

:::trick{#trick-mod-four title="Self-complementary: n mod 4 is 0 or 1" depth="quick"}
Divide $n$ by 4. A remainder of 2 or 3 rules it out. For 0 and 1 such a graph exists.

- **Works when:** the question asks which $n$ are possible.
- **Fails when:** it is about one given graph. The star with 3 arms has 3 of 6 pairs, but its complement is a triangle and a lonely vertex.
- **Example:** 6, 7, 8, 9: only 8 and 9.
:::

::::example{#ex-comp-star view="row" level="easy" title="The complement of a star" adds="a vertex joined to all becomes a lonely vertex" depth="quick"}
What is the complement of a star with 4 arms?

:::step{why="The centre is joined to everybody."}
In the complement it has degree 0.
:::

:::step{why="No two outer vertices are joined in the star."}
In the complement all pairs of them are.
:::

:::answer
$K_4$ and one lonely vertex.
:::

:::machine{#fig-comp-star spec="dm-11-ex-comp-star" depth="quick"}
:::
::::

::::example{#ex-comp-split view="row" level="medium" title="Two pieces" adds="why the complement of a disconnected graph is connected" depth="quick"}
G has the pieces abc and de. How far apart can two vertices be in the complement?

:::step{why="Two vertices of different pieces are not joined in G."}
In $\overline{G}$ they are neighbours.
:::

:::step{why="Two vertices of one piece may be joined in G. Go over the other piece."}
From a to b over d: 2 steps.
:::

:::answer
**At most 2 steps.** So $\overline{G}$ is connected.
:::

:::machine{#fig-comp-split spec="dm-11-ex-comp-split" depth="quick"}
:::
::::

::::example{#ex-comp-bull view="row" level="gate" title="Triangle with two horns" adds="more graphs than C₅ equal their complement" depth="quick"}
G has the edges ab, bc, ca, ad and be. Is it self-complementary?

:::step{why="5 of 10 pairs is the right number. Then compare the degrees."}
Degrees of a to e: 3, 3, 2, 1, 1. In the complement: 1, 1, 2, 3, 3.
:::

:::step{why="Equal counts are not a proof. Look at the complement itself."}
Its edges are ae, bd, cd, ce, de: the triangle cde with the horns ae and bd.
:::

:::answer
Yes.
:::

:::machine{#fig-comp-bull spec="dm-11-ex-comp-bull" depth="quick"}
:::
::::

:::pyq{id="cse-2015-2-cs-28" view="row" title="Self-complementary: which n?" tests="trick-mod-four" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-51" view="row" title="A cycle that equals its complement" tests="fig-complement" depth="quick"}
:::
:::practice{id="nx-dm-11-04-q03" view="row" title="Statements about complements" depth="quick"}
:::

## Graphs without names

**Spot it:** “distinct graphs”, “non-isomorphic”, “up to isomorphism”, “unlabelled”.

Take the names away. Drawings that were different become the same shape.

:::machine{#fig-piles spec="dm-11-piles" depth="quick"}
:::

| Vertices $n$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| With names, $2^{n(n-1)/2}$ | 1 | 2 | 8 | 64 |
| Without names | 1 | 2 | 4 | 11 |

**Rule:** there is no short formula. List the shapes by the number of edges.

::::example{#ex-four-two level="medium" title="Four vertices, two edges" depth="quick"}
How many different shapes have 4 vertices and 2 edges?

:::step{why="Two edges either share a vertex or they do not."}
A path of two edges, or two separate edges.
:::

:::answer
**2**. With names there are $\binom{6}{2} = 15$ such graphs: 12 of the first kind and 3 of the second.
:::
::::

:::trick{#trick-mirror title="Count only half of the list" depth="quick"}
The complement turns $m$ edges into $n(n-1)/2 - m$ edges. So the number of shapes is the same for both. For 4 vertices: 1, 1, 2, 3, 2, 1, 1.

- **Works when:** you count **all** shapes with $m$ edges.
- **Fails when:** the shapes must be connected. On 4 vertices 2 have 3 edges and are connected, but 1 edge gives none and 5 edges give 1.
- **Example:** 5 edges on 4 vertices: as many as 1 edge, so 1.
:::

:::trick{#trick-names title="How many ways to put the names on" depth="quick"}
A shape can be named in $n!$ ways, divided by its number of symmetries.

- **Works when:** you know the shape and count its symmetries.
- **Fails when:** you divide **all** $2^{n(n-1)/2}$ graphs by $n!$. $64 \div 24$ is not even whole, and the answer is 11.
- **Example:** the path on 4 vertices has 2 symmetries: $24 \div 2 = 12$ named paths.
:::

::::example{#ex-shapes-three view="row" level="easy" title="Three vertices" adds="for three vertices the number of edges fixes the shape" depth="quick"}
How many shapes are there on 3 vertices?

:::step{why="0, 1, 2 or 3 edges, and each number can be drawn in one way only."}
$1 + 1 + 1 + 1$.
:::

:::answer
**4**.
:::

:::machine{#fig-shapes-three spec="dm-11-ex-shapes-three" depth="quick"}
:::
::::

::::example{#ex-shapes-four view="row" level="medium" title="Four vertices" adds="three edges can be a star, a path or a triangle" depth="quick"}
How many shapes are there on 4 vertices?

:::step{why="Start with 0 to 3 edges."}
1, 1, 2, and 3 shapes with three edges: star, path, and a triangle beside a lonely vertex.
:::

:::step{why="The complement gives the rest."}
2, 1, 1.
:::

:::answer
$1 + 1 + 2 + 3 + 2 + 1 + 1 = 11$.
:::

:::machine{#fig-shapes-four spec="dm-11-ex-shapes-four" depth="quick"}
:::
::::

::::example{#ex-connected-four view="row" level="gate" title="Only the connected ones" adds="connected needs at least n − 1 edges" depth="quick"}
How many **connected** shapes are there on 4 vertices?

:::step{why="Four vertices need at least 3 edges to be connected."}
3 edges: star and path, but not the triangle. 4 edges: the square, and a triangle with a tail.
:::

:::step{why="Taking one edge out of K₄ leaves it connected."}
5 edges: 1. 6 edges: 1.
:::

:::answer
$2 + 2 + 1 + 1 = 6$.
:::
::::

:::pyq{id="cse-1994-a-6" view="row" title="Graphs with up to three nodes" tests="fig-piles,ex-shapes-three" depth="quick"}
:::
:::practice{id="nx-dm-11-04-q04" view="row" title="Name the vertices of a kite" depth="quick"}
:::

## The line graph

**Spot it:** “$L(G)$ has a vertex for each edge of $G$”.

Edges become vertices. Two of them are joined when the edges meet.

:::machine{#fig-line spec="dm-11-line" depth="quick"}
:::

**Rule:** $L(G)$ has $m$ vertices and $\sum_v \binom{\deg(v)}{2}$ edges. The edge $uv$ gets the degree
$\deg(u) + \deg(v) - 2$.

::::example{#ex-line-count level="medium" title="Edges of L(G) without drawing it" depth="quick"}
G has the degrees 3, 3, 2, 2. How many vertices and edges has its line graph?

:::step{why="Every edge of G becomes a vertex."}
$(3 + 3 + 2 + 2) \div 2 = 5$ vertices.
:::

:::step{why="At a vertex of degree d any two of its d edges meet."}
$3 + 3 + 1 + 1 = 8$ edges.
:::

:::answer
**5 vertices, 8 edges.**
:::
::::

:::trick{#trick-star title="Test claims about L(G) on a star" depth="quick"}
In a star with $k$ arms all edges meet at the centre, so its line graph is $K_k$. Stars are trees and planar. $K_3$ is no tree, $K_5$ is not planar.

- **Works when:** a claim says that $L(G)$ keeps a property of $G$.
- **Fails when:** the claim is about graphs without a vertex of degree 3, such as cycles.
- **Example:** “the line graph of a bipartite graph is bipartite”: 3 arms give a triangle. False.
:::

::::example{#ex-line-path view="row" level="easy" title="The line graph of a path" adds="a path gets shorter by one, a cycle stays" depth="quick"}
What is the line graph of a path with 5 vertices?

:::step{why="It has 4 edges, and each meets only the edge before it and the one after it."}
4 vertices in a row.
:::

:::answer
A path with 4 vertices. For a cycle nothing changes: $L(C_n) = C_n$.
:::

:::machine{#fig-line-path spec="dm-11-ex-line-path" depth="quick"}
:::
::::

::::example{#ex-line-star view="row" level="medium" title="The line graph of a star" adds="edges that all meet make a complete graph" depth="quick"}
What is the line graph of a star with 4 arms?

:::step{why="Any two arms meet at the centre."}
4 vertices, and every pair is joined.
:::

:::answer
$K_4$. So the line graph of a tree need not be a tree.
:::

:::machine{#fig-line-star spec="dm-11-ex-line-star" depth="quick"}
:::
::::

::::example{#ex-line-k4 view="row" level="gate" title="The line graph of K₄" adds="the line graph of a complete graph need not be complete" depth="quick"}
How many edges has $L(K_4)$, and is it complete?

:::step{why="K₄ has 4 vertices of degree 3."}
$4 \times \binom{3}{2} = 12$ edges on 6 vertices.
:::

:::step{why="A complete graph on 6 vertices would have 15."}
The missing 3 are the pairs of edges that do not meet: ab and cd, ac and bd, ad and bc.
:::

:::answer
**12**, not complete. Every degree is $3 + 3 - 2 = 4$.
:::

:::machine{#fig-line-k4 spec="dm-11-ex-line-k4" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-26" view="row" title="Four statements about line graphs" tests="trick-star,ex-line-k4" depth="quick"}
:::

:::note{#note-2013-26 depth="quick"}
Some answer lists give “P and R only” for this question. R is false: a star with 5 arms is planar, but its line graph is
$K_5$, which is not planar.
:::

:::practice{id="nx-dm-11-04-q05" view="row" title="Count the edges of L(G)" depth="quick"}
:::

:::summary{#sum-iso title="On one screen" depth="quick"}
- Different counts prove “not isomorphic”. Only a pairing proves “isomorphic”.
- Equal degrees prove nothing: look at the neighbours' degrees and at triangles.
- $G$ and $\overline{G}$ share out $n(n-1)/2$ edges, and degree $d$ becomes $n - 1 - d$.
- Self-complementary only for $n = 4k$ or $4k + 1$. $C_5$ is the only such cycle.
- If $G$ is disconnected, $\overline{G}$ is connected.
- Shapes on 1, 2, 3, 4 vertices: 1, 2, 4, 11.
- $L(G)$ has $m$ vertices and $\sum_v \binom{\deg(v)}{2}$ edges. A star gives a complete graph.
:::
