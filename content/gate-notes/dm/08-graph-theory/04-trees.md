---
id: trees
subject: dm
chapter: graph-theory
title: Trees, forests and spanning trees
order: 4
prerequisites: [connectivity]
pyq_topics: [dm/graphs]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every tree, leaf count, spanning-tree count, Prüfer code, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_04_trees.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (chapter 11); D. B. West, Introduction to Graph Theory (chapter 2)."
updated: "2026-12-29"
---

A village wants electricity. There are eight houses, and every cable costs money. The engineer connects house after house, and each time asks one question: "Is this house already connected in some way?" If yes, the cable would only close a loop, and it is not laid.
When the last house has light, the engineer counts seven cables. Another engineer, who started elsewhere and laid entirely different cables, also needed seven. It is always seven. And if a cable breaks, there is always somebody in the dark.

:::why{#why-trees depth="quick"}
- **The problem:** Connect everything, and pay for no edge you do not need.
- **The obvious way:** Take all edges and throw away edges that are not needed, one after the other.
- **Where it hurts:** Which one can go? How many can go? Do different choices end with different totals?
- **The idea:** Stop when no cycle is left. What remains is a **tree**: connected, without a cycle. Every tree on $n$ vertices has $n - 1$ edges, so the total never depends on your choices.
:::

:::terms{#terms-trees depth="quick"}
- **Tree:** a connected graph without cycles.
- **Forest:** a graph without cycles. Each of its pieces is a tree.
- **Leaf:** a vertex of degree 1.
- **Rooted tree:** a tree in which one vertex is chosen as the root. The **depth** of a vertex is its distance from the root.
- **Spanning tree of $G$:** a tree that contains all vertices of $G$ and uses only edges of $G$.
- **Chord:** an edge of $G$ that is not in the chosen spanning tree.
:::

## Where this fits

- [Connectivity](lesson:connectivity) gave the bound $|E| \ge n - k$. Trees and forests are the graphs where it is reached: every edge is a bridge.
- The two trees of a binary search tree or a heap are rooted trees; the counts you learn here are used there.
- In algorithms, breadth-first and depth-first search produce spanning trees, and Kruskal and Prim look for the cheapest one.

:::table{#radar title="GATE radar: trees" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 14 (1992–2026) |
| Pattern 1 | Edges of a tree or a forest: 1992, 2004, 2014, 2017 |
| Pattern 2 | Degree sums in a tree: 2008 (twice), 2010 |
| Pattern 3 | $n$ vertices and $n$ edges: 1993, 2007 |
| Pattern 4 | Count spanning trees: 2022, 2024 |
| Pattern 5 | Two spanning trees at once: 2008, 2026 |
| What examiners test | $n - 1$, $n - k$, $n^{n-2}$ and "exactly one cycle" |
:::

## What makes a tree a tree

:::intuition{#tree-intuition title="Just enough" depth="standard"}
Take a connected graph. If there is a cycle, one edge of it can go, and everything is still connected. Go on until no cycle is left. Now every edge is a bridge: nothing can go any more. And in the other direction: add any edge to a tree, and there are two ways between its ends, so a cycle appears. A tree stands exactly on the line between "too few" and "too many".
:::

:::viz{#viz-swap spec="one-edge-one-cycle" mode="animate" depth="standard"}
:::

:::theorem{#tree-same name="Six ways to say tree" depth="standard"}
For a graph $T$ with $n \ge 1$ vertices these all mean the same:

1. $T$ is connected and has no cycle.
2. $T$ is connected and has $n - 1$ edges.
3. $T$ has no cycle and has $n - 1$ edges.
4. Between any two vertices there is **exactly one** path.
5. $T$ is connected, and every edge is a bridge.
6. $T$ has no cycle, and every new edge makes exactly one.
:::

:::proof{#proof-tree-same of="six ways to say tree" depth="standard"}
**Idea first:** build the graph edge by edge, and count the pieces.

- Start with $n$ single vertices. An edge between two pieces joins them: one piece less. An edge inside a piece makes a cycle: the number of pieces stays.
- No cycle means: every edge joined two pieces. So the number of pieces is $n - |E|$. It is 1 exactly if $|E| = n - 1$. This gives 1, 2 and 3.
- Two different paths between $u$ and $v$ would contain a cycle, and a cycle gives two paths. This gives 4.
- An edge is a [bridge](lesson:connectivity) if it is on no cycle. This gives 5.
- A new edge $uv$ closes exactly the one path between $u$ and $v$. This gives 6.
:::

:::theorem{#forest name="Forests" depth="standard"}
A forest with $n$ vertices and $k$ trees has $n - k$ edges. In general, a graph with $n$ vertices, $m$ edges and $k$ components has

$$m - n + k$$

edges too many: so many must go until no cycle is left.
:::

:::trick{#trick-two-of-three title="Two of three are enough" depth="standard"}
Connected; no cycle; $n - 1$ edges. If **two** of them hold, the third follows. So to check a tree, count edges and test one of the others.

**When it fails:** one alone is never enough. A triangle and a lonely vertex have 4 vertices and 3 edges, but are no tree.
:::

:::trap{#trap-n-edges title="n vertices and n edges" depth="quick"}
A **connected** graph with $n$ vertices and $n$ edges has exactly one cycle (1993, 2007). Then:

- removing an edge of the cycle leaves it connected, so "removing any edge disconnects" is false;
- removing any **two** edges always disconnects it, because $n - 2$ edges are too few.
:::

## Worked examples: edges and cycles

::::example{#ex-tr-forest level="easy" title="A forest" depth="quick"}
A forest has 30 vertices and 5 trees. How many edges does it have?

:::step{why="Each tree has one edge less than vertices."}
So five edges are missing in total.
:::

:::step{why="Take one off for each tree."}
$30 - 5$.
:::

:::answer
25.
:::
::::

::::example{#ex-tr-remove level="medium" title="Down to a tree" depth="standard"}
A connected graph has 12 vertices and 15 edges. How many edges must go to leave a spanning tree?

:::step{why="A tree needs $12 - 1 = 11$."}
$15 - 11$.
:::

:::step{why="Check with the formula."}
$m - n + k = 15 - 12 + 1 = 4$.
:::

:::answer
4. Which four is not free: each must lie on a cycle at the moment it goes.
:::
::::

::::example{#ex-tr-pieces level="gate" title="Edges of a tree, but no tree" depth="standard"}
A graph has 10 vertices, 9 edges and 3 components. How many edges must go until there is no cycle?

:::step{why="$m - n + k = 9 - 10 + 3 = 2$."}
Two edges too many.
:::

:::step{why="Compare: a forest with 3 trees has $10 - 3 = 7$ edges."}
$9 - 7 = 2$.
:::

:::answer
2. The number $n - 1$ alone proves nothing.
:::
::::

::::example{#ex-tr-bipartite level="gate" title="Two colours for every tree" depth="standard"}
Show that every tree is bipartite. How many edges does a tree with sides of 4 and 7 vertices have?

:::step{why="Choose a root. Put the vertices of even depth on one side, those of odd depth on the other."}
Every edge changes the depth by 1, so no edge stays inside a side.
:::

:::step{why="Edges."}
$4 + 7 - 1$.
:::

:::answer
10, although $4 \cdot 7 = 28$ would be possible.
:::
::::

**Recap.** Tree: connected, no cycle, $n - 1$ edges; two of these give the third. Forest: $n - k$. One edge more: one cycle.

## Leaves and degrees

:::intuition{#leaf-intuition title="Every branch must end" depth="standard"}
Walk in a tree and never turn back. You cannot come to an old vertex, because that would close a cycle. The tree is finite, so the walk must stop: at a leaf. Walk in the other direction from your start: another leaf. And each time you pass a vertex of degree 3, one more branch opens, which must end in one more leaf.
:::

:::theorem{#leaves name="Counting leaves" depth="standard"}
In a tree with $n \ge 2$ vertices the sum of the degrees is $2(n - 1)$. If $n_d$ is the number of vertices of degree $d$, then

$$n_1 = 2 + \sum_{d \ge 3} (d - 2)\, n_d = 2 + n_3 + 2n_4 + 3n_5 + \dots$$

In particular there are at least two leaves.
:::

:::proof{#proof-leaves of="counting leaves" depth="standard"}
**Idea first:** compare the sum of the degrees with "two for everybody".

- $\sum_v \deg(v) = 2(n-1) = 2n - 2$, so $\sum_v (\deg(v) - 2) = -2$.
- A leaf contributes $-1$, a vertex of degree 2 contributes 0, a vertex of degree $d$ contributes $d - 2$.
- So $-n_1 + \sum_{d \ge 3}(d-2)n_d = -2$.
:::

:::trick{#trick-binary title="Binary trees in one line" depth="standard"}
If no degree is larger than 3, then $n_3 = n_1 - 2$ (2008). The vertices of degree 2 do not matter: take one out and join its two neighbours, and one vertex and one edge disappear together. At the end $n_1 + n_3$ vertices are left with $n_1 + n_3 - 1 = 2n_1 - 3$ edges.

**When it fails:** if "degree" means the number of **children**. Then the root and the others are counted differently: the number of leaves is the number of vertices with two children, plus 1. Read which one is meant.
:::

:::definition{#complete-def term="Complete binary tree with all levels full" depth="quick"}
Depth 0 has 1 vertex, depth 1 has 2, depth $i$ has $2^i$. With the largest depth $h$ there are $2^{h+1} - 1$ vertices, and the sum of all depths is $\sum_i i\,2^i = (h - 1)\,2^{h+1} + 2$.
:::

:::trick{#trick-mean title="Mean way through the root" depth="standard"}
If every message goes up to the root and down again, its length is depth of the sender + depth of the receiver. So the mean is **twice the mean depth**, for all pairs with different ends as well. For 15 routers: depths $0 \cdot 1 + 1 \cdot 2 + 2 \cdot 4 + 3 \cdot 8 = 34$, and $2 \cdot \frac{34}{15} = 4.53$ (2007).

**When it fails:** if messages take the **shortest** way. Then two routers in the same half do not go through the root.
:::

:::trap{#trap-xi title="Two trees, one sum" depth="quick"}
2010 defines a strange sum over all degrees. It is just the sum of the degrees, $2(n-1)$. Equal sums mean equal numbers of vertices, no matter how different the trees look. Do not be frightened by the notation: test it with a path of three vertices.
:::

## Worked examples: leaves

::::example{#ex-lf-count level="easy" title="Count the leaves" depth="quick"}
A tree has 2 vertices of degree 4, 3 of degree 3, some of degree 2 and the rest leaves. How many leaves?

:::step{why="Use the formula."}
$2 + 1 \cdot 3 + 2 \cdot 2$.
:::

:::step{why="And the vertices of degree 2?"}
They do not matter.
:::

:::answer
9.
:::
::::

::::example{#ex-lf-two level="medium" title="Exactly two leaves" depth="standard"}
Which trees have exactly two leaves?

:::step{why="$n_1 = 2$ means $\sum_{d \ge 3}(d-2)n_d = 0$."}
So no vertex has degree 3 or more.
:::

:::step{why="What is left?"}
Two ends, and only vertices of degree 2 between them.
:::

:::answer
The paths.
:::
::::

::::example{#ex-lf-binary level="medium" title="Vertices and edges from the leaves" depth="standard"}
A tree has only the degrees 1, 2 and 3, with 100 leaves and 7 vertices of degree 2. How many edges?

:::step{why="Vertices of degree 3."}
$n_3 = 100 - 2 = 98$.
:::

:::step{why="Vertices."}
$100 + 7 + 98 = 205$.
:::

:::answer
204 edges.
:::
::::

::::example{#ex-lf-mean level="gate" title="A smaller network" depth="standard"}
Seven routers form a binary tree with all levels full. All messages go through the root. What is the mean number of hops between two different routers?

:::step{why="Sum of the depths."}
$0 + 2 \cdot 1 + 4 \cdot 2 = 10$.
:::

:::step{why="Twice the mean depth."}
$2 \cdot \frac{10}{7}$.
:::

:::answer
$\frac{20}{7} \approx 2.86$.
:::
::::

**Recap.** Sum of degrees $2(n-1)$. Leaves: $2 + n_3 + 2n_4 + \dots$. Degrees at most 3: $n_3 = n_1 - 2$.

## Spanning trees

:::intuition{#span-intuition title="A skeleton inside the graph" depth="standard"}
Every connected graph has a skeleton that holds it together: break cycles until none is left. There are many skeletons. But you can walk from any one to any other in small steps: put one edge in, a cycle appears, take another edge of this cycle out. It is a tree again.
:::

**Try it: choose the edges yourself.**

:::machine{#fig-span spec="dm-08-span" depth="quick"}
:::

- **2024: four vertices:** find several trees. There are paths and stars.
- **2007: one cycle:** three edges lie on the cycle, and exactly one of them must go.
- **Wheel** and **Cube:** close a cycle on purpose, and see how it is refused.

:::theorem{#fundamental name="Chords and cycles" depth="standard"}
Let $T$ be a spanning tree of a connected graph with $n$ vertices and $m$ edges.

- There are $m - n + 1$ chords. Each one closes exactly one cycle with $T$, its **fundamental cycle**.
- If $e$ is an edge of $T$ and $T'$ another spanning tree without $e$, then there is an edge $f$ of $T'$ such that $T - e + f$ is a spanning tree.
:::

:::proof{#proof-fundamental of="chords and cycles" depth="standard"}
**Idea first:** taking out $e$ makes two sides, and $T'$ must cross between them.

- $T$ has $n - 1$ edges, so $m - (n - 1)$ are chords. The path in $T$ between the ends of a chord is unique, so there is exactly one cycle.
- $T - e$ has two pieces. $T'$ is connected, so it has an edge $f$ from one piece to the other. $T - e + f$ is connected and has $n - 1$ edges.
:::

:::theorem{#unicyclic name="One cycle" depth="standard"}
If a connected graph has $n$ vertices and $n$ edges, then the number of its spanning trees is the length of its only cycle. In a simple graph that is at least 3.
:::

:::trick{#trick-two-trees title="Two spanning trees without a common edge" depth="standard"}
If the edges of $G$ split into two spanning trees, then

- there are $2(n - 1) = 2n - 2$ edges;
- any $k$ vertices have at most $2(k - 1)$ edges among them, because each tree is a forest there;
- every cut is crossed by **both** trees, so $\lambda \ge 2$ and there are two ways without a common edge.

But a cut **vertex** is possible: two copies of $K_4$ glued at one vertex. So "two ways without a common vertex" is the false statement in 2008.

**When it fails:** a small $K_n$. $2(n-1) \le \binom{n}{2}$ needs $n \ge 4$. From 4 on it always works, so in 2026 the smallest Jaccard value is 0.
:::

::::check{#check-swap title="Quick check" depth="quick"}
$T$ is a spanning tree of $G$, and you add a chord that closes a cycle of length 6. How many other spanning trees can you reach from $T$ by taking out one edge now?

:::answer
Any edge of the cycle may go. One of the six is the chord itself, which leads back to $T$. So 5 new trees.
:::
::::

:::trap{#trap-bridge-span title="Edges you cannot avoid" depth="quick"}
A bridge belongs to **every** spanning tree. An edge that is not a bridge can be avoided. So in "how many spanning trees" you may contract the bridges at once: they give no choice.
:::

## Worked examples: spanning trees

::::example{#ex-sp-cycle level="easy" title="Trees of a cycle" depth="quick"}
How many spanning trees has $C_8$?

:::step{why="8 vertices and 8 edges."}
One edge must go.
:::

:::step{why="Which one?"}
Any of the 8 will do.
:::

:::answer
8.
:::
::::

::::example{#ex-sp-two level="medium" title="Two cycles that touch" depth="standard"}
A triangle and a cycle of length 5 share exactly one vertex. How many spanning trees?

:::step{why="Break each cycle once."}
3 choices and 5 choices.
:::

:::step{why="They do not influence each other."}
Multiply.
:::

:::answer
15.
:::
::::

::::example{#ex-sp-diagonal level="medium" title="A square with a diagonal" depth="standard"}
How many spanning trees has a square with one diagonal?

:::step{why="4 vertices, so 3 of the 5 edges."}
$\binom{5}{3} = 10$.
:::

:::step{why="Not allowed: three edges that form a cycle."}
The two triangles.
:::

:::answer
$10 - 2 = 8$.
:::
::::

::::example{#ex-sp-chords level="gate" title="Fundamental cycles" depth="standard"}
How many fundamental cycles belong to a spanning tree of $K_7$? If the tree is a star, how long are they?

:::step{why="Edges."}
$\binom{7}{2} = 21$, tree 6.
:::

:::step{why="Chords."}
$21 - 6 = 15$.
:::

:::step{why="In a star two leaves are joined through the middle."}
Chord and two tree edges.
:::

:::answer
15, all triangles. For the star, that is; for a path they have different lengths.
:::
::::

**Recap.** Chords: $m - n + 1$, each with its own cycle. One edge in, one edge of the cycle out: from tree to tree.

## Counting trees

:::intuition{#prufer-intuition title="Send a tree by telephone" depth="standard"}
You want to tell a friend a tree on the vertices $1, \dots, n$. Always cut off the **smallest leaf**, and say aloud whom it was attached to. Stop when two vertices are left. You have said $n - 2$ numbers. Your friend can rebuild the tree: vertices that you never named are leaves. So trees and lists of $n - 2$ numbers are the same thing, and lists are easy to count.
:::

**Try it: take a tree apart and put it together.**

:::machine{#fig-prufer spec="dm-08-prufer" depth="quick"}
:::

- **A star:** the middle is named every time. **A path:** all names are different.
- **2024: four vertices:** two numbers from 1 to 4, so $4 \cdot 4 = 16$ trees.
- Change a number in the code and see how the tree changes.

:::theorem{#cayley name="Cayley's formula" depth="standard"}
The complete graph $K_n$ with labelled vertices has

$$n^{\,n-2}$$

spanning trees. In the code of a tree the vertex $v$ appears exactly $\deg(v) - 1$ times.
:::

:::proof{#proof-cayley of="Cayley's formula" depth="standard"}
**Idea first:** tree to code and code to tree undo each other.

- From tree to code: a vertex is named each time one of its neighbours is cut off, except for the last neighbour. That is $\deg(v) - 1$ times, so the leaves are the vertices that are not named.
- From code to tree: the smallest vertex that does not occur in the code was the first leaf, and the first number is its neighbour. Cross both out and go on. At the end join the last two.
- Each code gives exactly one tree. There are $n$ choices for each of $n - 2$ places.
:::

:::trick{#trick-through-edge title="Trees through a given edge" depth="standard"}
Count pairs (tree, edge in it) in two ways. Each of the $n^{n-2}$ trees has $n - 1$ edges, and all $\binom{n}{2}$ edges are alike. So a given edge lies in

$$\frac{n^{n-2}(n-1)}{\binom{n}{2}} = 2\,n^{\,n-3} \text{ trees.}$$

$K_n$ **without** one edge therefore has $n^{n-2} - 2n^{n-3} = (n - 2)\,n^{n-3}$ spanning trees. For $n = 4$ that is 8: the square with a diagonal.

**When it fails:** in graphs where the edges are not alike. Then use the determinant.
:::

:::theorem{#matrix-tree name="Kirchhoff's determinant" depth="standard"}
Write the degrees on the diagonal, and $-1$ where two vertices are adjacent. Strike out one row and the same column. The determinant of what is left is the number of spanning trees. For the complete bipartite graph this gives $m^{\,n-1} n^{\,m-1}$ for $K_{m,n}$.
:::

:::theorem{#arborescence name="Trees with directions" depth="standard"}
Take a directed graph without directed cycles (loops may be there, but no tree uses them), and a root $r$ into which no other edge leads. A spanning tree directed away from $r$ is chosen by giving every other vertex **one** incoming edge. So the number of these trees is the product of the in-degrees of all vertices except $r$, loops not counted.
:::

:::proof{#proof-arborescence of="trees with directions" depth="standard"}
**Idea first:** walk backwards; you can never go round.

- Every vertex except $r$ needs exactly one edge coming in.
- Choose them freely. Walking backwards from any vertex you never meet the same vertex twice, because there is no directed cycle. So you stop only where no edge comes in: at $r$.
- In 2022 the edges go from larger to smaller numbers: $1 \cdot 2 \cdot 3 \cdot 4 = 24$.
:::

:::trap{#trap-unlabelled title="Labelled again" depth="quick"}
$n^{n-2}$ counts trees on named vertices. Without names there are far fewer: 16 labelled trees on 4 vertices, but only 2 shapes, the path (12 times) and the star (4 times).
:::

::::check{#check-prufer title="Quick check" depth="quick"}
A tree on the vertices $1, \dots, 7$ has the code $3, 3, 3, 1, 7$. Which vertices are leaves, and what is the degree of 3?

:::answer
Not named: 2, 4, 5, 6. These are the leaves. 3 is named three times, so its degree is 4. Check with the degree sum: $4 \cdot 1 + 4 + 2 + 2 = 12 = 2 \cdot 6$.
:::
::::

## Worked examples: counting trees

::::example{#ex-cy-edge level="easy" title="Through a given edge" depth="quick"}
How many spanning trees of $K_5$ contain the edge between 1 and 2?

:::step{why="All trees."}
$5^3 = 125$.
:::

:::step{why="Through one edge."}
$2 \cdot 5^{2}$.
:::

:::answer
50. Without this edge: 75.
:::
::::

::::example{#ex-cy-degree level="medium" title="A vertex of degree three" depth="standard"}
In how many trees on the labelled vertices $1, \dots, 6$ does vertex 1 have degree 3?

:::step{why="The code has 4 places, and 1 appears exactly twice."}
$\binom{4}{2} = 6$ ways to choose the places.
:::

:::step{why="The other two places: any of the 5 other vertices."}
$5^2 = 25$.
:::

:::answer
150.
:::
::::

::::example{#ex-cy-matrix level="gate" title="With the determinant" depth="standard"}
Count the spanning trees of $K_{2,3}$.

:::step{why="Degrees 3, 3 on one side, 2, 2, 2 on the other. Strike out one vertex of degree 3."}
Left is the matrix with rows $(3, -1, -1, -1)$, $(-1, 2, 0, 0)$, $(-1, 0, 2, 0)$, $(-1, 0, 0, 2)$.
:::

:::step{why="Determinant."}
Clear the $-1$s in the first row with the other rows: $3 - \frac32 = \frac32$ remains in the corner, and $\frac32 \cdot 2 \cdot 2 \cdot 2 = 12$.
:::

:::step{why="Check by the formula."}
$2^{2} \cdot 3^{1} = 12$.
:::

:::answer
12.
:::
::::

::::example{#ex-cy-directed level="gate" title="Directed trees" depth="standard"}
A directed graph has the vertices 1 to 4 with an edge from $i$ to $j$ whenever $i < j$. How many directed spanning trees have the root 1?

:::step{why="Incoming edges."}
Vertex 2 has 1, vertex 3 has 2, vertex 4 has 3.
:::

:::step{why="One choice each."}
$1 \cdot 2 \cdot 3$.
:::

:::answer
6.
:::
::::

**Recap.** $K_n$: $n^{n-2}$. Through a given edge: $2n^{n-3}$. Any graph: a determinant. Directed without cycles: product of in-degrees.

:::world{#world-trees depth="standard"}
- **Networks:** switches in an office agree on a spanning tree, so that no packet runs in circles. The protocol is called just that: Spanning Tree Protocol.
- **Electricity:** Kirchhoff found his determinant in 1847 when he calculated currents in circuits. The fundamental cycles are his loops.
- **Chemistry:** Cayley counted trees because the molecules $C_nH_{2n+2}$ are trees: carbon has degree 4, hydrogen is a leaf.
- **Files and pages:** folders, the parts of a web page and the parsed form of a program are rooted trees.
- **Mazes:** a random spanning tree of a grid is a maze with exactly one way between any two cells.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1992-a-3-iii" tests="forest" depth="standard"}
:::

:::pyq{id="cse-1993-ii-a-8-1" tests="trap-n-edges" depth="standard"}
:::

:::pyq{id="it-2004-it-5" tests="tree-same" depth="standard"}
:::

:::pyq{id="it-2007-cs-25" tests="unicyclic" depth="standard"}
:::

:::pyq{id="it-2007-cs-63" tests="trick-mean,complete-def" depth="standard"}
:::

:::pyq{id="cse-2008-cs-42" tests="trick-two-trees" depth="standard"}
:::

:::pyq{id="it-2008-it-76" tests="trick-binary,leaves" depth="standard"}
:::

:::pyq{id="it-2008-it-77" tests="trick-binary" depth="standard"}
:::

:::pyq{id="cse-2010-cs-1" tests="trap-xi" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-51" tests="forest,proof-tree-same" depth="standard"}
:::

:::pyq{id="cse-2017-1-cs-20" tests="leaves" depth="standard"}
:::

:::pyq{id="cse-2022-cs-48" tests="arborescence,proof-arborescence" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-24" tests="cayley" depth="standard"}
:::

:::pyq{id="cse-2026-2-cs-26" tests="trick-two-trees" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-04-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-04-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Trees on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Tree | connected, no cycle, $n - 1$ edges: two give the third |
| Forest with $k$ trees | $n - k$ edges |
| Edges too many | $m - n + k$ |
| Degrees | sum $2(n-1)$; leaves $2 + n_3 + 2n_4 + \dots$ |
| Degrees at most 3 | $n_3 = n_1 - 2$ |
| Connected, $n$ edges | one cycle; its length is the number of spanning trees |
| Spanning trees of $K_n$ | $n^{n-2}$; through a given edge $2n^{n-3}$ |
| $K_{m,n}$ | $m^{n-1}n^{m-1}$ |
| Any graph | determinant of degrees and $-1$s, one row and column struck out |
| Directed, no directed cycle | product of the in-degrees |
:::

## Common mistakes

- Taking $n - 1$ edges alone as proof of a tree.
- Counting the vertices of degree 2 when the leaves are asked. They change nothing.
- Mixing up "number of neighbours" and "number of children" in a binary tree.
- Using $n^{n-2}$ for a graph that is not complete.
- Believing that two spanning trees without a common edge also give ways without a common vertex.
- Counting loops as incoming edges.
