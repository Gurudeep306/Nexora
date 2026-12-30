---
id: isomorphism-complements
subject: dm
chapter: graph-theory
title: Isomorphism, complements and self-complementary graphs
order: 2
prerequisites: [graph-basics]
pyq_topics: [dm/graphs]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every map, count of shapes, complement, line graph, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_02_isomorphism.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (section 10.3); D. B. West, Introduction to Graph Theory (sections 1.1 and 7.1)."
updated: "2026-12-29"
---

Two engineers draw the network of the same office. One draws a neat ring. The other draws a star with five points, and all the lines cross. Is it the same network?
You could follow every cable. Or you could take hold of the dots in the second drawing and pull them to other places, with the lines sticking to them like rubber bands. If the first drawing appears, it was the same graph all the time. The hard question is the other one: how do you know that no amount of pulling will ever work?

:::why{#why-isomorphism depth="quick"}
- **The problem:** A graph has no fixed picture and no fixed names. The same network can look completely different.
- **The obvious way:** Try all ways to pair up the vertices.
- **Where it hurts:** 8 vertices have $8! = 40320$ pairings, 20 vertices more than $10^{18}$.
- **The idea:** Look for something that renaming **cannot** change: number of edges, degrees, lengths of cycles. One difference there, and you are finished: not the same.
:::

:::terms{#terms-isomorphism depth="quick"}
- **Isomorphism:** a renaming of the vertices that turns one graph into the other. In exams: $G \cong H$.
- **Invariant:** a number or property that every renaming leaves alone.
- **Subgraph:** some of the vertices and some of the edges between them.
- **Induced subgraph:** some of the vertices, and **all** edges between them.
- **Spanning subgraph:** all of the vertices, and some of the edges.
- **Complement $\overline{G}$:** the same vertices; exactly the missing edges.
- **Self-complementary:** $G \cong \overline{G}$.
- **Line graph $L(G)$:** the edges of $G$ become the vertices.
:::

## Where this fits

- It builds on the [degrees](lesson:graph-basics) of the last lesson: the list of degrees is the first invariant to look at.
- Isomorphism of graphs is the same idea as isomorphism of [groups](lesson:subgroups-lagrange): a renaming that respects the structure.
- Complements come back with [independent sets](lesson:matching-covers): what is joined completely in $G$ is not joined at all in $\overline{G}$.

:::table{#radar title="GATE radar: isomorphism and complements" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 5 (1994–2015) |
| Pattern 1 | Which drawing is the same graph? 2012 |
| Pattern 2 | How many different graphs on few vertices? 1994 |
| Pattern 3 | Self-complementary graphs: 2014, 2015 |
| Pattern 4 | Line graphs: 2013 |
| What examiners test | finding one invariant that differs, and the count $\frac{n(n-1)}{4}$ |
:::

## The same graph in another drawing

:::intuition{#rubber-intuition title="Dots with rubber bands" depth="standard"}
Pull the dots wherever you like. The bands follow. The picture changes, but who is joined to whom does not. Two graphs are the same if you can pull one drawing until it lies on the other. A vertex with four bands stays a vertex with four bands, and a ring of five stays a ring of five.
:::

:::definition{#iso-def term="Isomorphism" depth="quick"}
$G$ and $H$ are **isomorphic** if there is a one-to-one map $f$ from all vertices of $G$ onto all vertices of $H$ such that

$$u \text{ and } v \text{ adjacent in } G \iff f(u) \text{ and } f(v) \text{ adjacent in } H.$$

Both directions matter: edges go to edges, and gaps go to gaps.
:::

**Try it: find the partners.** Tap a vertex on the left and then its partner on the right. An edge that does not fit lights up.

:::machine{#fig-same spec="dm-08-same" depth="quick"}
:::

- **2012: B:** start with the only vertex of degree 4. It has no choice.
- **2012: A** and **D:** try the same start and see where it breaks.
- **2022: Petersen:** two pictures that look unrelated, and yet it works.
- **Same degrees:** here the degrees agree, and still there is no way.

:::trick{#trick-invariants title="Look in this order" depth="standard"}
1. Number of vertices, number of edges.
2. The list of degrees.
3. **Who sits next to whom:** the degrees of the neighbours of a special vertex.
4. Triangles, then the length of the shortest cycle, then the number of pieces.

One difference proves **not isomorphic**. If everything agrees, start a map at the rarest degree and follow the edges.

**When it fails:** equal lists never prove that the graphs are the same. $C_6$ and two separate triangles both have degrees $2, 2, 2, 2, 2, 2$.
:::

:::table{#map-steps title="Building a map by hand: the graph of 2012 and option B" depth="quick"}
| Step | In the given graph | In option B |
|:--|:--|:--|
| 1 | $A$ is the only vertex of degree 4 | $P$ is the only one of degree 4: $A \to P$ |
| 2 | $B$ is a neighbour of $A$ with degree 1 | the neighbour of $P$ with degree 1: $B \to Q$ |
| 3 | $G$ is a neighbour of $A$ that leads to the dead end $H$ | $T$ leads to the dead end $U$: $G \to T$, $H \to U$ |
| 4 | the rest is the ring $A, C, D, E, F$ | the rest is the ring $P, R, S, W, V$: walk along both |
| 5 | check all 8 edges | all 8 are there |
:::

At step 4 there are two directions, and both are right. That is typical: there may be more than one isomorphism, and you need just one.

:::trap{#trap-drawing title="Fooled by the drawing" depth="quick"}
Crossing lines, long arcs and symmetry belong to the **drawing**. In 2012 the right option has one long arc around everything. Do not compare pictures; count the cycle: five edges, through the vertex of degree 4.
:::

## Worked examples: the same or not

::::example{#ex-is-map level="easy" title="Find a map" depth="quick"}
$G$ has the edges $12, 23, 34, 41$. $H$ has the edges $ac, cb, bd, da$. Give an isomorphism.

:::step{why="Walk around in $G$."}
$1, 2, 3, 4$ and back.
:::

:::step{why="Walk around in $H$."}
$a, c, b, d$ and back.
:::

:::step{why="Pair them in this order."}
$1 \to a$, $2 \to c$, $3 \to b$, $4 \to d$.
:::

:::answer
Yes, $G \cong H$; both are $C_4$.
:::
::::

::::example{#ex-is-six level="medium" title="Same degrees" depth="standard"}
Is $C_6$ isomorphic to two separate triangles?

:::step{why="Vertices, edges, degrees."}
6, 6, and all degrees are 2 in both.
:::

:::step{why="Triangles."}
None in $C_6$, two in the other. Also: one piece against two.
:::

:::answer
No.
:::
::::

::::example{#ex-is-prism level="gate" title="Two graphs of degree three" depth="standard"}
Compare $K_{3,3}$ with the prism (two triangles, matching corners joined).

:::step{why="Both have 6 vertices of degree 3."}
So 9 edges each.
:::

:::step{why="Triangles."}
The prism has 2. In $K_{3,3}$ every cycle changes sides at each step, so its length is even: no triangle.
:::

:::answer
Not isomorphic. With 6 vertices these are the only two graphs of degree 3.
:::
::::

::::example{#ex-is-count level="gate" title="How many maps are there?" depth="standard"}
In how many ways can $K_{3,3}$ be mapped onto itself?

:::step{why="Keep the sides."}
Each side can be shuffled: $3! \cdot 3! = 36$.
:::

:::step{why="Or swap the sides."}
Twice as many.
:::

:::answer
72.
:::
::::

**Recap.** Isomorphic means: a renaming that keeps edges and gaps. One invariant that differs refutes it. Equal invariants only invite you to look for a map.

## Parts of a graph, and counting shapes

:::intuition{#shapes-intuition title="Take the names off" depth="standard"}
On three named vertices there are $2^3 = 8$ graphs. Now rub out the names. The three graphs with one edge look the same, and so do the three with two edges. Eight graphs collapse to **four** shapes: 0, 1, 2 or 3 edges.
:::

:::table{#shape-counts title="Graphs with and without names" depth="quick"}
| Vertices | labelled $2^{\binom{n}{2}}$ | shapes | shapes by number of edges |
|:--|:--|:--|:--|
| 1 | 1 | 1 | 1 |
| 2 | 2 | 2 | 1, 1 |
| 3 | 8 | 4 | 1, 1, 1, 1 |
| 4 | 64 | 11 | 1, 1, 2, 3, 2, 1, 1 |
| 5 | 1024 | 34 | 1, 1, 2, 4, 6, 6, 6, 4, 2, 1, 1 |
:::

The rows read the same from both ends, because the complement turns a shape with $k$ edges into one with $\binom{n}{2} - k$ edges.

:::theorem{#copies name="How often a shape occurs with names" depth="standard"}
If a graph on $n$ vertices has $s$ maps onto itself (its **symmetries**), then there are exactly $\dfrac{n!}{s}$ labelled graphs of this shape.
:::

:::proof{#proof-copies of="how often a shape occurs" depth="standard"}
**Idea first:** give out the names in all $n!$ ways, and see how often the same graph appears.

- Two ways to give the names lead to the same labelled graph exactly if a symmetry leads from one to the other.
- So every labelled graph appears $s$ times among the $n!$ ways.
- Check with $C_4$: its symmetries are 4 turns and 4 flips, so $\frac{24}{8} = 3$ labelled squares.
:::

:::trick{#trick-parts title="Counting parts" depth="standard"}
- Induced subgraphs: choose the **vertices**. $2^n$ choices (one of them empty).
- Spanning subgraphs: choose the **edges**. $2^m$ choices.
- Any subgraph: choose the vertices first, then any edges among them.

**When it fails:** these count parts of a graph with names. "How many different shapes" is a different and harder question.
:::

:::table{#kinds title="Three kinds of parts, on one square with a diagonal" depth="quick"}
Take the square $a, b, c, d$ with the diagonal $ac$: 4 vertices, 5 edges.

| Part | Kind | Why |
|:--|:--|:--|
| $a, b, c$ with $ab, bc, ca$ | induced | all edges between the chosen vertices are there |
| $a, b, c$ with $ab, bc$ | only a subgraph | the edge $ac$ is left out although both ends are chosen |
| all four with $ab, bc, cd$ | spanning, not induced | no vertex is missing, but $da$ and $ac$ are |
| the square without the diagonal | spanning, not induced | a cycle through all vertices is always spanning |
:::

The words come back all the time: a [spanning tree](lesson:trees) uses all vertices, a [clique](lesson:colouring) and an independent set are induced subgraphs with all or no edges.

::::check{#check-kinds title="Quick check" depth="quick"}
$G$ has 6 vertices and 9 edges. How many of its spanning subgraphs have exactly 5 edges? How many induced subgraphs have exactly 4 vertices?

:::answer
Spanning: choose 5 of the 9 edges, $\binom{9}{5} = 126$. Induced: choose 4 of the 6 vertices, $\binom{6}{4} = 15$. The edges of an induced subgraph are not chosen, they come along.
:::
::::

:::trap{#trap-upto title="Up to three nodes" depth="quick"}
"Graphs with **up to** three nodes" (1994) means one, two **or** three: $1 + 2 + 4 = 7$. And "distinct" there means different shapes. With names it would be $1 + 2 + 8 = 11$, which is not among the options.
:::

## Worked examples: parts and shapes

::::example{#ex-sh-parts level="easy" title="Parts of the complete graph on four vertices" depth="quick"}
How many spanning subgraphs and how many induced subgraphs with at least one vertex does $K_4$ have?

:::step{why="Spanning: choose among 6 edges."}
$2^6 = 64$.
:::

:::step{why="Induced: choose among 4 vertices, not none."}
$2^4 - 1 = 15$.
:::

:::answer
64 and 15.
:::
::::

::::example{#ex-sh-four level="medium" title="All shapes on four vertices" depth="standard"}
Why are there 11 shapes on four vertices?

:::step{why="0 or 1 edge."}
One shape each.
:::

:::step{why="2 edges."}
They share a vertex or not: 2.
:::

:::step{why="3 edges."}
Path, star, triangle with a lonely vertex: 3.
:::

:::step{why="4, 5, 6 edges."}
Complements of 2, 1, 0 edges: $2 + 1 + 1$.
:::

:::answer
$1 + 1 + 2 + 3 + 2 + 1 + 1 = 11$.
:::
::::

::::example{#ex-sh-cycles level="gate" title="Cycles with names" depth="standard"}
How many different cycles through all of the labelled vertices $1, \dots, 5$ are there?

:::step{why="$C_5$ has 5 turns and 5 flips."}
$s = 10$.
:::

:::step{why="Use the theorem."}
$\frac{5!}{10}$.
:::

:::answer
12. In general $\frac{(n-1)!}{2}$: this will count [Hamiltonian cycles](lesson:euler-hamilton).
:::
::::

::::example{#ex-sh-induced level="gate" title="Subgraph or induced subgraph" depth="standard"}
How many paths with two edges are in $K_5$? How many of them are induced subgraphs?

:::step{why="Choose the middle, then two others."}
$5 \cdot \binom{4}{2} = 30$.
:::

:::step{why="Induced means: all edges between the three vertices are there."}
In $K_5$ that is a triangle, never a path.
:::

:::answer
30, and none is induced.
:::
::::

**Recap.** With names: $2^{\binom{n}{2}}$. Shapes: 1, 2, 4, 11 for up to four vertices. A shape with $s$ symmetries has $\frac{n!}{s}$ copies.

## The complement: all missing edges

:::intuition{#complement-intuition title="Friends and strangers" depth="standard"}
Draw a line between two people if they know each other. Now draw the other picture: a line if they do **not** know each other. Every pair is in exactly one of the pictures. If you know 3 of the 9 others, then 6 are strangers to you. Nothing new has to be counted: the second picture is what the first leaves out.
:::

**Try it: every edge is on one side.** Tap an edge, and it moves to the other picture.

:::machine{#fig-complement spec="dm-08-complement" depth="quick"}
:::

- **2014: cycle of five:** pull the right side apart. The star is a ring again.
- **Four vertices:** can you make both sides the same?
- **Six vertices:** count the pairs before you try too long.

:::theorem{#complement-counts name="Counts in the complement" depth="standard"}
For a simple graph $G$ on $n$ vertices

- $|E(G)| + |E(\overline{G})| = \binom{n}{2}$;
- $\deg_{\overline{G}}(v) = n - 1 - \deg_G(v)$;
- $G \cong H$ exactly if $\overline{G} \cong \overline{H}$;
- at least one of $G$ and $\overline{G}$ is connected.
:::

:::proof{#proof-connected-one of="one of the two is connected" depth="standard"}
**Idea first:** if $G$ falls into pieces, the complement joins all pieces with each other.

- Let $G$ be in pieces. Take any two vertices $u$ and $v$.
- In different pieces: they are not adjacent in $G$, so they are adjacent in $\overline{G}$.
- In the same piece: take $w$ from another piece. $uw$ and $wv$ are both in $\overline{G}$.
- So in $\overline{G}$ any two vertices are at most two steps apart.
:::

:::theorem{#self-comp name="Self-complementary graphs" depth="standard"}
If $G \cong \overline{G}$ with $n$ vertices, then $n \equiv 0$ or $1 \pmod 4$. For each such $n$ there is one. The only **cycle** among them is $C_5$.
:::

:::proof{#proof-self-comp of="self-complementary graphs" depth="standard"}
**Idea first:** both sides have the same number of edges, so the number of pairs is even.

- $|E| = \frac12 \binom{n}{2} = \frac{n(n-1)}{4}$ must be a whole number.
- One of $n$ and $n - 1$ is odd. So 4 divides the other one.
- They exist: start with a single vertex or with the path $P_4$. Take a new path $a, b, c, d$ and join its two **inner** vertices with everything old. In the complement the inner and the outer ones change places. So $n$ becomes $n + 4$.
- Cycle: $C_n$ has $n$ edges, so $n = \frac{n(n-1)}{4}$, hence $n - 1 = 4$.
:::

:::viz{#viz-star spec="star-becomes-ring" mode="animate" depth="standard"}
:::

:::trick{#trick-self title="The three equations" depth="standard"}
For a self-complementary graph: $|E| = \frac{n(n-1)}{4}$. If it is regular as well, the degree is $\frac{n-1}{2}$. And it is always connected, because one of the two sides is, and they are the same.

**When it fails:** $n \equiv 0, 1 \pmod 4$ is about the number of vertices only. $C_4$ has 4 vertices, but its complement has just 2 edges.
:::

:::trap{#trap-sc title="Every graph of that size?" depth="quick"}
2015 asks what is true of $n$ for self-complementary graphs. It does not say that every graph on 8 vertices is one. Read which way the "if" goes.
:::

## Worked examples: complements

::::example{#ex-cp-count level="easy" title="Edges on the other side" depth="quick"}
$G$ has 9 vertices and 14 edges. How many edges has $\overline{G}$?

:::step{why="All pairs."}
$\binom{9}{2} = 36$.
:::

:::step{why="Take away the 14 edges of $G$."}
$36 - 14$.
:::

:::answer
22.
:::
::::

::::example{#ex-cp-degrees level="medium" title="Degrees on the other side" depth="standard"}
$G$ has the degrees $4, 3, 2, 2, 2, 1$. What are the degrees of $\overline{G}$?

:::step{why="$n - 1 = 5$."}
Replace $d$ by $5 - d$: $1, 2, 3, 3, 3, 4$.
:::

:::step{why="In decreasing order."}
$4, 3, 3, 3, 2, 1$.
:::

:::answer
$4, 3, 3, 3, 2, 1$, with sum 16: 8 edges. Together with 7 that is 15.
:::
::::

::::example{#ex-cp-bull level="medium" title="The other one on five vertices" depth="standard"}
A self-complementary graph on 5 vertices is not a cycle. What are its degrees?

- $\frac{5 \cdot 4}{4} = 5$ edges, sum 10.

:::step{why="The list must stay the same under $d \to 4 - d$."}
So it is made of the pairs $4, 0$ or $3, 1$, and of 2s.
:::

:::step{why="$4$ and $0$ cannot be together."}
So $3, 3, 2, 1, 1$ or $3, 2, 2, 2, 1$ or all 2.
:::

:::step{why="$3, 2, 2, 2, 1$ drops out."}
The vertex of degree 3 and the one of degree 1 swap roles on the other side. So they would have to be adjacent on both sides or on neither, but every pair is on exactly one.
:::

:::answer
$3, 3, 2, 1, 1$: a triangle with two horns. Build it in the figure under ‘Five vertices’.
:::
::::

::::example{#ex-cp-regular level="gate" title="Regular and self-complementary" depth="standard"}
A regular self-complementary graph has 13 vertices. Find its degree and the number of edges.

:::step{why="$d = 12 - d$."}
$d = 6$.
:::

:::step{why="Edges."}
$\frac{13 \cdot 6}{2} = 39$, and also $\frac{13 \cdot 12}{4} = 39$.
:::

:::answer
Degree 6, 39 edges.
:::
::::

**Recap.** Pairs are shared out: $\binom{n}{2}$ in total. Degree $d$ becomes $n - 1 - d$. Both sides equal only for $n \equiv 0, 1 \pmod 4$.

## The line graph: edges become vertices

:::intuition{#line-intuition title="Roads instead of towns" depth="standard"}
Think of the people who clean the roads. For them the roads are the things, and two roads are neighbours if they meet at a town. A town where four roads meet makes all four roads neighbours of each other: one town turns into a small complete graph.
:::

:::definition{#line-def term="Line graph" depth="quick"}
$L(G)$ has one vertex for each edge of $G$. Two of them are adjacent if the edges share an end in $G$.
:::

:::theorem{#line-counts name="Counts in the line graph" depth="standard"}
Let $G$ be simple with $m$ edges. Then $L(G)$ has

- $m$ vertices;
- the degree $\deg(u) + \deg(v) - 2$ at the vertex that comes from the edge $uv$;
- $\displaystyle\sum_{v} \binom{\deg(v)}{2}$ edges.
:::

:::proof{#proof-line of="counts in the line graph" depth="standard"}
**Idea first:** two edges of a simple graph share at most one end, so each neighbouring pair belongs to exactly one vertex of $G$.

- At $u$ there are $\deg(u) - 1$ other edges, at $v$ there are $\deg(v) - 1$.
- At a vertex of degree $d$ there are $\binom{d}{2}$ pairs of edges. Add up over all vertices.
:::

:::trick{#trick-line title="Four small cases decide 2013" depth="standard"}
| $G$ | $L(G)$ | says |
|:--|:--|:--|
| cycle $C_n$ | $C_n$ | a cycle stays a cycle |
| star $K_{1,3}$ | triangle | a tree does **not** stay a tree |
| star $K_{1,5}$ | $K_5$ | planar does **not** stay planar |
| clique $K_4$ | 6 vertices of degree 4, not $K_6$ | a clique does **not** stay a clique |

**When it fails:** for the smallest cases. $L(K_3) = K_3$ is a clique. To refute a statement you need one counterexample, but take one that is large enough.
:::

:::trap{#trap-back title="No way back?" depth="quick"}
A triangle and the star $K_{1,3}$ have the **same** line graph, the triangle. So $L(G) \cong L(H)$ does not quite give $G \cong H$. For connected graphs this is the only exception.
:::

::::check{#check-line title="Quick check" depth="quick"}
$G$ is a path with 6 vertices. What is $L(G)$, and what is $L(L(G))$?

:::answer
The 5 edges stand in a row, each touching the next: $L(G)$ is a path with 5 vertices, and $L(L(G))$ is a path with 4. A path is the only tree whose line graph is again a tree.
:::
::::

## Worked examples: line graphs

::::example{#ex-ln-star level="easy" title="A star" depth="quick"}
What is the line graph of $K_{1,6}$?

:::step{why="Vertices."}
One for each of the 6 edges.
:::

:::step{why="Neighbours."}
All edges meet in the middle, so each is adjacent to all others.
:::

:::answer
$K_6$.
:::
::::

::::example{#ex-ln-k4 level="medium" title="The complete graph on four vertices" depth="standard"}
Describe $L(K_4)$.

:::step{why="Vertices."}
6.
:::

:::step{why="Degree."}
$3 + 3 - 2 = 4$.
:::

:::step{why="Who is not adjacent?"}
Only opposite edges, which share no end: 3 pairs.
:::

:::answer
6 vertices, 12 edges: the corners and edges of an octahedron.
:::
::::

::::example{#ex-ln-degrees level="medium" title="From the degrees alone" depth="standard"}
$G$ has the degrees $4, 3, 3, 2, 1, 1$. How many vertices and edges has $L(G)$?

:::step{why="Vertices: half of the sum."}
$\frac{14}{2} = 7$.
:::

:::step{why="Edges."}
$\binom{4}{2} + 2\binom{3}{2} + \binom{2}{2} = 6 + 6 + 1$.
:::

:::answer
7 vertices and 13 edges.
:::
::::

::::example{#ex-ln-petersen level="gate" title="The line graph of the Petersen graph" depth="standard"}
How many vertices and edges has it, and is it regular?

:::step{why="15 edges in the Petersen graph."}
15 vertices.
:::

:::step{why="Every degree is 3."}
Every vertex gets $3 + 3 - 2 = 4$ neighbours.
:::

:::step{why="Edges."}
$\frac{15 \cdot 4}{2} = 30$, or $10 \cdot \binom{3}{2}$.
:::

:::answer
15 vertices, 30 edges, all of degree 4.
:::
::::

**Recap.** $L(G)$: $m$ vertices, $\sum \binom{\deg v}{2}$ edges. Cycles stay cycles, almost nothing else stays.

## Order in every crowd: three friends or three strangers

:::intuition{#ramsey-intuition title="Six guests are enough" depth="standard"}
Invite any six people. Then there are always three who all know each other, or three of whom no two know each other. You do not need to know anything about the people. In the language of this lesson: with six vertices, $G$ or $\overline{G}$ contains a triangle.
:::

:::theorem{#ramsey name="Six vertices and a triangle" depth="standard"}
If a simple graph $G$ has at least 6 vertices, then $G$ or $\overline{G}$ contains a triangle. For 5 vertices this is not true.
:::

:::proof{#proof-ramsey of="six vertices and a triangle" depth="standard"}
**Idea first:** look at one person and use the pigeonhole principle.

- Take a vertex $v$. It has 5 others. At least 3 of them are neighbours of $v$, or at least 3 are not.
- Say $a, b, c$ are neighbours (otherwise swap $G$ and $\overline{G}$).
- If one of the pairs $ab$, $bc$, $ca$ is an edge, it forms a triangle with $v$.
- If none is, then $a, b, c$ form a triangle in $\overline{G}$.
- For 5 vertices take $C_5$. It has no triangle, and its complement is $C_5$ again.
:::

:::trick{#trick-goodman title="How many such triples at least?" depth="standard"}
Count the **mixed** triples: at a vertex of degree $d$ there are $d(n - 1 - d)$ pairs of one neighbour and one stranger. Each mixed triple has exactly two such corners. So

$$\text{mixed} = \frac12 \sum_v d(v)\,(n - 1 - d(v)), \qquad \text{triangles in both sides} = \binom{n}{3} - \text{mixed}.$$

**Example:** for $n = 6$ each vertex gives at most $2 \cdot 3 = 6$. So at most $\frac{36}{2} = 18$ of the 20 triples are mixed: there are at least **two** triangles, not only one.

**When it fails:** never, but it counts both sides together. It does not say how the triangles are shared between $G$ and $\overline{G}$.
:::

**Recap.** In a graph or in its complement, order cannot be avoided once there are six vertices. $C_5$ is the last graph that escapes.

:::world{#world-isomorphism depth="standard"}
- **Chip design:** a program checks that the drawn chip has the same graph of transistors and wires as the plan. That is isomorphism, for millions of vertices.
- **Chemistry:** two formulas with the same atoms may be different molecules (isomers). Databases compare the graphs.
- **Computer science:** nobody knows a method that is always fast, and nobody has shown that there is none. For planar graphs and trees it is easy.
- **Scheduling:** lessons that share a teacher or a class are edges that meet. Colouring the line graph gives the timetable.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1994-a-6" tests="trap-upto,shape-counts" depth="standard"}
:::

:::pyq{id="cse-2012-cs-26" tests="trick-invariants,trap-drawing" depth="standard"}
:::

:::pyq{id="cse-2013-cs-26" tests="trick-line,line-counts" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-51" tests="self-comp,proof-self-comp" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-28" tests="self-comp" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-02-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-02-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Same graph, other side, on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Isomorphic | a renaming that keeps edges and gaps |
| Refute | one invariant differs: edges, degrees, triangles, pieces |
| Shapes on 1, 2, 3, 4 vertices | 1, 2, 4, 11 |
| Labelled copies | $\frac{n!}{s}$ with $s$ symmetries |
| Parts | induced $2^n$, spanning $2^m$ |
| Complement | edges $\binom{n}{2} - m$, degree $n - 1 - d$ |
| $G$ or $\overline{G}$ | at least one is connected |
| Self-complementary | $n \equiv 0, 1 \pmod 4$, $\frac{n(n-1)}{4}$ edges, only cycle $C_5$ |
| Six vertices | a triangle in $G$ or in $\overline{G}$ |
| Line graph | $m$ vertices, $\sum \binom{\deg v}{2}$ edges |
:::

## Common mistakes

- Taking equal degree lists as proof that two graphs are the same.
- Comparing drawings instead of cycles and degrees.
- Counting labelled graphs when only shapes are asked, or the other way round.
- Writing $n - d$ instead of $n - 1 - d$ for the degree in the complement.
- Believing that every graph with 4 or 5 vertices is self-complementary.
- Mixing up induced and spanning: one chooses vertices, the other edges.
