---
id: connectivity
subject: dm
chapter: graph-theory
title: Paths, connectivity, cuts and components
order: 3
prerequisites: [graph-basics]
pyq_topics: [dm/graphs]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every number of pieces, edge bound, cut, diameter, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_03_connectivity.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (section 10.4); D. B. West, Introduction to Graph Theory (sections 1.2 and 4.1)."
updated: "2026-12-29"
---

In January 2008 cables on the sea floor near Alexandria broke. Within hours, large parts of the internet in India and Egypt were gone. The network had thousands of machines and millions of links, and still a handful of cables held two parts of the world together.
Whoever plans a network has to ask: what is the smallest damage that tears it apart? And whoever looks at a network that already is in pieces asks: how many pieces are there, and could I have known?

:::why{#why-connectivity depth="quick"}
- **The problem:** A network is only useful if you can get from everywhere to everywhere, even when something breaks.
- **The obvious way:** Remove every edge and every vertex in turn, and look.
- **Where it hurts:** It tells you about one failure in one network. It gives no guarantee, and no rule you could use without a picture.
- **The idea:** Count. Edges, degrees and pieces are tied together by a few inequalities. They tell you how many edges are needed, how many are enough, and where the weak points are.
:::

:::terms{#terms-connectivity depth="quick"}
- **Walk:** go along edges; everything may repeat. **Trail:** no edge twice. **Path:** no vertex twice.
- **Cycle:** a closed path with at least 3 vertices; only the start is met again at the end.
- **Length:** number of edges.
- **Connected:** there is a path between any two vertices.
- **Component:** a connected piece that cannot be made larger.
- **Distance $d(u, v)$:** length of a shortest path. **Diameter:** the largest distance.
- **Cut vertex** (articulation point): its removal gives more pieces.
- **Bridge** (cut edge): an edge whose removal gives more pieces.
:::

## Where this fits

- "There is a path from $u$ to $v$" is an [equivalence relation](lesson:equivalence-relations), and the components are its classes.
- A connected graph with as few edges as possible is a [tree](lesson:trees): the next lesson.
- The subset graphs of [2000 and 2006](lesson:graph-basics) come back: their degrees you know already, now you count the pieces.

:::table{#radar title="GATE radar: connectivity" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 15 (1991–2022) |
| Pattern 1 | Number of components of a graph told by a rule: 1997, 2000, 2006, 2018 |
| Pattern 2 | Fewest and most edges with a given number of pieces: 1991, 1995, 2022 |
| Pattern 3 | Cut vertices, bridges, cuts: 1999 (four times), 2015 |
| Pattern 4 | What happens if something is removed or joined: 2003, 2004 |
| Pattern 5 | Distances: 2021 |
| What examiners test | extreme cases: a single vertex, a star, a triangle |
:::

## Pieces, and how to find them

:::intuition{#flood-intuition title="Pour water on one vertex" depth="standard"}
Pour water on a vertex and let it run along every edge. Everything that gets wet is one piece. Still something dry? Pour again there. The number of times you have to pour is the number of components.
:::

:::viz{#viz-flood spec="flood-the-pieces" mode="animate" depth="standard"}
:::

**Try it: graphs by a rule.** Change $n$ and watch how the pieces come and go.

:::machine{#fig-families spec="dm-08-families" depth="quick"}
:::

- **1997: 8 or 12 apart:** follow the steps. All numbers of a piece leave the same rest when divided by 4.
- **2000: differ in two:** one element comes, one goes, or two come, or two go. What never changes?
- **2006: share two:** which vertices stay alone?
- **2018: neighbours swap:** can every order be sorted by swapping neighbours?

:::theorem{#gcd-pieces name="Steps of two sizes" depth="standard"}
The vertices are $1, \dots, n$, and $i, j$ are adjacent if $|i - j| = a$ or $|i - j| = b$. If $n \ge a + b - \gcd(a, b)$, then there are exactly $\gcd(a, b)$ components.
:::

:::proof{#proof-gcd of="steps of two sizes" depth="standard"}
**Idea first:** a step never changes the rest, and with two sizes you can build the smallest possible move.

- Let $g = \gcd(a, b)$. Every step changes the number by a multiple of $g$, so $i \bmod g$ stays. Hence at least $g$ pieces.
- Some mix of steps $+a$ and $-b$ moves you by exactly $g$. If there is enough room, you can always do one of the two next: go up by $a$ if that is allowed, otherwise go down by $b$.
- So $i$ and $i + g$ are in the same piece. Exactly $g$ pieces.
:::

:::trick{#trick-invariant title="Find what a step cannot change" depth="standard"}
For a graph told by a rule, ask two questions.

1. **What stays the same along every edge?** Each value of it gives at least one piece. Differ in two elements: the parity of the size, so at least 2.
2. **Can I reach a standard vertex from everywhere?** Then there are not more. From any set with even size, remove two elements at a time: you reach the empty set. So exactly 2 (2000).

Never forget the **isolated** vertices. In 2006 the $n + 1$ sets with fewer than two elements stay alone, and all others hang together: $n + 2$.

**When it fails:** an invariant gives only a lower bound. In 2018 every swap changes the parity of the order, but that does not split the graph: parity **changes** along an edge, it does not stay.
:::

:::trap{#trap-parity title="Changes is not stays" depth="quick"}
Two pieces come from something that is **constant** along each edge. If something flips at each edge, the graph is [bipartite](lesson:graph-basics) instead, and may well be connected: $z = 1$ in 2018, and $y + 10z = 99 + 10 = 109$.
:::

## Worked examples: components

::::example{#ex-pc-words level="easy" title="Which kind of walk?" depth="quick"}
In $K_4$ with the vertices $a, b, c, d$: what are $a, b, c, a, d$ and $a, b, c, a, b$ and $a, b, c, a$?

:::step{why="$a, b, c, a, d$: vertex $a$ twice, edges $ab, bc, ca, ad$ all different."}
A trail, not a path.
:::

:::step{why="$a, b, c, a, b$: the edge $ab$ twice."}
Only a walk.
:::

:::step{why="$a, b, c, a$: closed, nothing else repeated."}
A cycle.
:::

:::answer
Trail, walk, cycle.
:::
::::

::::example{#ex-pc-gcd level="medium" title="Six or fifteen apart" depth="standard"}
The vertices are $1, \dots, 60$, adjacent if they are 6 or 15 apart. How many components?

:::step{why="What stays along an edge?"}
The rest modulo $\gcd(6, 15) = 3$.
:::

:::step{why="Enough room?"}
$60 \ge 6 + 15 - 3 = 18$.
:::

:::answer
3.
:::
::::

::::example{#ex-pc-factor level="gate" title="Common factors" depth="standard"}
The vertices are $2, 3, \dots, 20$. Two are adjacent if they share a factor larger than 1. How many components?

:::step{why="All even numbers are joined with each other."}
One piece.
:::

:::step{why="3, 9, 15 are joined to 6; 5 and 15 to 10; 7 to 14."}
Same piece.
:::

:::step{why="11, 13, 17, 19: their next multiple is larger than 20."}
Alone.
:::

:::answer
5.
:::
::::

::::example{#ex-pc-diameter level="gate" title="Diameter of the cube" depth="standard"}
The vertices are the bit strings of length $n$; two are adjacent if they differ in one bit. What is the diameter?

:::step{why="One step changes one bit."}
So the distance is the number of places where two strings differ.
:::

:::step{why="Largest value."}
All $n$ places, for example $00\dots0$ and $11\dots1$.
:::

:::answer
$n$, although there are $2^n$ vertices. That is why parallel computers were wired like this.
:::
::::

**Recap.** Find what a step cannot change: a lower bound. Reach a standard vertex: an upper bound. Add the lonely vertices.

## How many edges for how many pieces?

:::intuition{#rich-intuition title="One rich piece, many poor ones" depth="standard"}
You have 10 people and must split them into 2 rooms. Within a room everybody shakes hands. When are there the most handshakes? With $5 + 5$ there are $10 + 10 = 20$. With $9 + 1$ there are $36$. Move a person from the smaller room to the larger one: they lose few partners and gain many. So make one room as large as possible, and leave one person alone in each of the others.
:::

**Try it: move the vertices.**

:::machine{#fig-split spec="dm-08-split" depth="quick"}
:::

- **2022: 10 in 2 pieces:** go from $5 + 5$ to $9 + 1$, one vertex at a time.
- **9 in 3 pieces** and **8 in 4 pieces:** the best answer always has the same shape.

:::theorem{#edge-bounds name="Edges and pieces" depth="standard"}
A simple graph with $n$ vertices and $k$ components has

$$n - k \;\le\; |E| \;\le\; \binom{n - k + 1}{2} = \frac{(n - k)(n - k + 1)}{2}.$$
:::

:::proof{#proof-edge-bounds of="edges and pieces" depth="standard"}
**Idea first:** below, each edge can join only two pieces; above, the rich get richer.

- **At least $n - k$.** Start with $n$ single vertices: $n$ pieces. Each new edge lowers the number of pieces by at most 1. To come down to $k$ you need at least $n - k$ edges.
- **At most.** Every piece should be complete. Take two pieces with $a \ge b \ge 2$ vertices and move one vertex from the smaller to the larger: $b - 1$ edges go, $a$ edges come. That is a gain. So the best is $k - 1$ single vertices and one complete graph on the remaining $n - k + 1$.
:::

:::trick{#trick-bounds title="Three questions, one theorem" depth="standard"}
| Question | Use | Answer |
|:--|:--|:--|
| Fewest edges to be connected | $k = 1$, left side | $n - 1$ |
| Most edges and still **not** connected | $k = 2$, right side | $\binom{n-1}{2}$ |
| How many edges **force** connected | one more than that | $\binom{n-1}{2} + 1$ |

**Example (2022):** 10 vertices, not connected: $\binom{9}{2} = 36$.

**When it fails:** if the pieces have extra conditions, such as "no isolated vertex". Then the small pieces must be larger; move vertices only as far as the rule allows.
:::

:::theorem{#degree-connected name="Large degrees keep a graph together" depth="standard"}
If every vertex of a simple graph on $n$ vertices has degree at least $\frac{n-1}{2}$, then the graph is connected.
:::

:::proof{#proof-degree-connected of="large degrees" depth="standard"}
**Idea first:** two pieces would both be too large.

- A piece contains a vertex and all its neighbours: at least $\frac{n-1}{2} + 1 = \frac{n+1}{2}$ vertices.
- Two pieces would need at least $n + 1$ vertices.
:::

:::trap{#trap-cyclic title="Read the extra word" depth="quick"}
1995 asks for a connected graph that is **cyclic**: it must contain a cycle. $n - 1$ edges give a tree, without a cycle. So one more is needed: $n$.
:::

## Worked examples: edges and pieces

::::example{#ex-eb-range level="easy" title="Both ends" depth="quick"}
A simple graph has 12 vertices and 4 components. Between which numbers does the number of edges lie?

:::step{why="Fewest."}
$12 - 4 = 8$.
:::

:::step{why="Most."}
$\binom{9}{2} = 36$.
:::

:::answer
From 8 to 36.
:::
::::

::::example{#ex-eb-force level="medium" title="Certainly connected" depth="standard"}
How many edges guarantee that a simple graph on 8 vertices is connected?

:::step{why="Not connected is possible up to."}
$\binom{7}{2} = 21$.
:::

:::step{why="One edge more leaves no room for a second piece."}
$21 + 1$.
:::

:::answer
22. Of the $\binom{8}{2} = 28$ possible edges at most 6 may be missing.
:::
::::

::::example{#ex-eb-pairs level="gate" title="Nobody alone" depth="standard"}
A graph on 10 vertices is not connected and has no isolated vertex. How many edges can it have at most?

:::step{why="The smaller piece needs at least 2 vertices."}
2 and 8.
:::

:::step{why="Edges."}
$\binom{8}{2} + 1 = 29$.
:::

:::step{why="Compare with 3 and 7."}
$21 + 3 = 24$, less.
:::

:::answer
29.
:::
::::

::::example{#ex-eb-pieces level="gate" title="From edges to pieces" depth="standard"}
A simple graph has 20 vertices and 14 edges. How many components can it have, at least and at most?

:::step{why="At least."}
$n - k \le 14$ gives $k \ge 6$.
:::

:::step{why="At most."}
$14 \le \binom{21-k}{2}$. With $21 - k = 5$ there is room for only 10 edges, with 6 for 15.
:::

:::step{why="So $21 - k \ge 6$."}
$k \le 15$.
:::

:::answer
From 6 to 15.
:::
::::

**Recap.** $n - k \le |E| \le \binom{n-k+1}{2}$. The most edges: one complete piece and lonely vertices.

## Weak points: bridges and cut vertices

:::intuition{#bridge-intuition title="Is there a way round?" depth="standard"}
A street is closed. If there is a detour, nobody is cut off: the street and the detour together form a cycle. If there is no detour, the street was a bridge. So the bridge question is a cycle question in disguise.
:::

**Try it: take something out.** Tap an edge or a vertex. The pieces get their own colours.

:::machine{#fig-cut spec="dm-08-cut" depth="quick"}
:::

- **1999: three cut vertices:** find all of them.
- **A bridge:** one edge, and two vertices that are cut vertices as well.
- **1999: the smallest cut:** no bridge here, but two edges are enough.
- **Cycle:** no weak point at all. **Complete:** you never get it into pieces by taking vertices.

:::theorem{#bridge-cycle name="Bridges and cycles" depth="standard"}
An edge is a bridge exactly if it lies on no cycle.
:::

:::proof{#proof-bridge of="bridges and cycles" depth="standard"}
**Idea first:** detour and edge together are a cycle.

- Let $e = uv$ lie on a cycle. Without $e$ the rest of the cycle still joins $u$ and $v$. Every walk that used $e$ can take the detour. So nothing falls apart.
- Let $e = uv$ not be a bridge. Then without $e$ there is still a path from $u$ to $v$. Together with $e$ it is a cycle.
:::

:::theorem{#remove name="What happens to the number of pieces" depth="standard"}
Let $G$ have $n$ vertices and $k$ components.

- Remove an **edge**: $k$ or $k + 1$ pieces.
- Add an **edge**: $k$ or $k - 1$ pieces.
- Remove a **vertex**: between $k - 1$ and $n - 1$ pieces.
:::

:::proof{#proof-remove of="the number of pieces" depth="standard"}
**Idea first:** a vertex can hold many pieces together, or be a piece of its own.

- A lonely vertex disappears with its piece: $k - 1$. Less is not possible, because all other pieces stay.
- The middle of a star holds everything. Without it all $n - 1$ others are single pieces. More than $n - 1$ is not possible: only $n - 1$ vertices are left.
- An edge joins at most two pieces, so it changes the number by at most 1.
:::

:::trick{#trick-cutvertex title="Finding cut vertices by eye" depth="standard"}
1. Look at the blocks: triangles, cycles, single edges. Where two blocks touch in **one** vertex, that vertex is a cut vertex.
2. An end of a bridge is a cut vertex, unless it has degree 1.
3. A vertex inside only one cycle, with nothing hanging on it, is never a cut vertex.

**Example (1999):** the edges $12, 13, 23$ form a triangle, $35, 36, 56$ another one, and $24$, $57$ hang on it. The blocks touch at 2, 3 and 5: three cut vertices.

**When it fails:** if the drawing has crossings, blocks are hard to see. Then remove the vertex and pour water.
:::

:::trap{#trap-bowtie title="A cut vertex without a bridge" depth="quick"}
Two triangles that share one vertex: the shared vertex is a cut vertex, but no edge is a bridge. The other way round it works: with at least 3 vertices in the piece, every bridge has an end that is a cut vertex.
:::

::::check{#check-union title="Quick check" depth="quick"}
$G_1$ and $G_2$ are connected graphs on the same vertices. Together they have no cycle. What follows? (This is the core of 2004.)

:::answer
Without a cycle every edge of $G_1 \cup G_2$ is a bridge. Leaving out any edge would break it. But $G_1$ alone is connected, so it leaves out nothing, and neither does $G_2$: $G_1 = G_2$, and the intersection is connected as well. So if the intersection is **not** connected, the union must contain a cycle.
:::
::::

## Worked examples: weak points

::::example{#ex-br-path level="easy" title="A path and a cycle" depth="quick"}
How many bridges and cut vertices has the path with 7 vertices? How many has $C_7$?

:::step{why="Path."}
All 6 edges are bridges, and the 5 inner vertices are cut vertices.
:::

:::step{why="Cycle."}
Every edge lies on a cycle, and without a vertex a path is left: none.
:::

:::answer
6 and 5; 0 and 0.
:::
::::

::::example{#ex-br-star level="medium" title="Take a vertex away" depth="standard"}
A graph has 15 vertices and 4 components. How many components can it have after one vertex is removed?

:::step{why="Fewest: the vertex was alone."}
3.
:::

:::step{why="Most."}
At most 14 vertices are left. For 14 single vertices the graph would be a star and lonely vertices: a star with 12 vertices and 3 lonely ones.
:::

:::step{why="After removing the middle."}
$11 + 3 = 14$.
:::

:::answer
From 3 to 14, just as $k - 1$ to $n - 1$ says.
:::
::::

::::example{#ex-br-even level="gate" title="Even degrees and bridges" depth="standard"}
In a graph all degrees are even. Can it have a bridge?

:::step{why="Suppose $uv$ is a bridge. Remove it and look at the piece with $u$."}
There $u$ has odd degree, and all others have even degree.
:::

:::step{why="One odd vertex alone."}
Impossible by the [handshake lemma](lesson:graph-basics), which holds in every piece.
:::

:::answer
No.
:::
::::

::::example{#ex-br-cubic level="gate" title="The smallest graph of degree 3 with a bridge" depth="standard"}
Every vertex has degree 3 and there is a bridge. How many vertices are needed at least?

:::step{why="Remove the bridge and look at one side with $s$ vertices."}
Degrees: one 2, all others 3. The sum $3s - 1$ is even, so $s$ is odd.
:::

:::step{why="$s = 1$: degree 2 is not possible. $s = 3$: degree 3 is not possible."}
So $s \ge 5$, and $3, 3, 3, 3, 2$ is graphic.
- Two sides.
:::

:::answer
10.
:::
::::

**Recap.** Bridge = on no cycle. Cut vertex = where blocks touch. A removed vertex can leave anything from $k - 1$ to $n - 1$ pieces.

## How strong is a network? And how wide?

:::intuition{#strong-intuition title="The easiest way to cut somebody off" depth="standard"}
You want to cut a network with as few cuts as possible. One simple plan always works: choose the vertex with the smallest degree and cut all its edges. So you never need more than $\delta$ cuts. Maybe there is a better place, but never a worse answer.
:::

:::definition{#kappa-def term="Connectivity" depth="quick"}
- $\lambda(G)$, the **edge connectivity**: the smallest number of edges whose removal disconnects $G$. Such a smallest set is a **min-cut**.
- $\kappa(G)$, the **vertex connectivity**: the smallest number of vertices whose removal disconnects $G$ or leaves a single vertex. So $\kappa(K_n) = n - 1$.
:::

:::theorem{#kappa-lambda name="The three numbers" depth="standard"}
For every graph with at least two vertices

$$\kappa(G) \le \lambda(G) \le \delta(G).$$

So if a min-cut has $k$ edges, then $|E| \ge \frac{nk}{2}$.
:::

:::proof{#proof-kappa of="the three numbers" depth="standard"}
**Idea first:** to isolate one vertex is always possible, and a vertex can stand in for an edge.

- $\lambda \le \delta$: cut all edges at a vertex of smallest degree.
- $\kappa \le \lambda$: take a min-cut. From each of its edges take away one end; the edges are gone as well. If you choose the ends so that something is left on both sides, the graph is in pieces. If that is not possible, all vertices on one side are joined to all on the other, and then the cut already has at least $n - 1$ edges.
- Then every degree is at least $\delta \ge \lambda = k$, and the handshake lemma gives $2|E| \ge nk$ (1999).
:::

:::theorem{#square-diameter name="Allow two steps at once" depth="standard"}
Let $G$ be connected, and let $G_2$ have an edge between two vertices if they are at distance 1 or 2 in $G$. Then

$$\text{diam}(G_2) = \left\lceil \frac{\text{diam}(G)}{2} \right\rceil.$$
:::

:::proof{#proof-square of="two steps at once" depth="standard"}
**Idea first:** a shortest path of $d$ steps is walked in pairs.

- On a shortest path of length $d$ take two steps at a time: $\lceil d/2 \rceil$ steps in $G_2$.
- One step in $G_2$ covers at most distance 2. So fewer are not enough.
- Take the largest $d$. This is 2021, where only "at most" is asked.
:::

:::trick{#trick-cutset title="Is this set of edges a cut?" depth="standard"}
Remove the edges and pour water on one vertex. If everything gets wet, it is not a cut. In 1999 set (i) has five edges and is still not a cut, while set (ii) has only three and is one. The number of edges says nothing; what counts is whether they separate two sides.

**When it fails:** by hand for large graphs. A quick test for a **min**-cut: $\lambda \le \delta$ gives the upper bound at once, and "no bridge" gives at least 2.
:::

:::trap{#trap-lambda title="The smallest degree is only a bound" depth="quick"}
Two copies of $K_5$ joined by one edge: $\delta = 4$, but $\lambda = 1$. So do not answer $\delta$ without looking for a better cut in the middle.
:::

## Worked examples: strength and width

::::example{#ex-kp-bowtie level="easy" title="Two triangles sharing a vertex" depth="quick"}
Find $\kappa$, $\lambda$ and $\delta$.

:::step{why="Remove the shared vertex."}
In pieces, so $\kappa = 1$.
:::

:::step{why="Every edge is on a triangle."}
No bridge, so $\lambda \ge 2$.
:::

:::step{why="The other vertices have degree 2."}
$\delta = 2$, so $\lambda = 2$.
:::

:::answer
$1, 2, 2$.
:::
::::

::::example{#ex-kp-edges level="medium" title="Cheap, but safe" depth="standard"}
11 computers are to stay connected when any two cables fail. How many cables are needed at least?

:::step{why="Condition."}
$\lambda \ge 3$, so $\delta \ge 3$.
:::

:::step{why="Handshakes."}
$2|E| \ge 33$.
:::

:::answer
At least 17. (And 17 are enough: a ring of 11 with 6 long chords.)
:::
::::

::::example{#ex-kp-square level="medium" title="Shorter ways" depth="standard"}
A path has 8 vertices. What is the diameter of $G$ and of $G_2$?

:::step{why="$G$: from end to end."}
7.
:::

:::step{why="$G_2$."}
$\lceil 7/2 \rceil = 4$.
:::

:::answer
7 and 4.
:::
::::

::::example{#ex-kp-far level="gate" title="Large diameter on one side" depth="standard"}
$G$ is connected with diameter at least 4. What can you say about the diameter of $\overline{G}$?

:::step{why="Take $x$ and $y$ at distance at least 4 in $G$. No vertex is adjacent to both."}
So in $\overline{G}$ every other vertex is adjacent to $x$ or to $y$, and $x$ and $y$ are adjacent.
- Two vertices $u, v$ that are adjacent in $G$: if both miss $x$ or both miss $y$, they are at distance 2 in $\overline{G}$.
:::

:::step{why="Otherwise $u$ is a neighbour of $x$ and $v$ one of $y$ in $G$."}
Then $x, u, v, y$ is a path of 3 steps, but the distance is at least 4. Not possible.
:::

:::answer
The diameter of $\overline{G}$ is at most 2.
:::
::::

**Recap.** $\kappa \le \lambda \le \delta$. Min-cut $k$ means at least $\frac{nk}{2}$ edges. Two steps at once halve the diameter, rounded up.

:::world{#world-connectivity depth="standard"}
- **Power grids and the internet:** planners ask for "$n - 1$ safety": any one line may fail. In our words: no bridge, $\lambda \ge 2$.
- **Social networks:** the average distance between two people on a large network is about four or five steps, although there are billions of vertices.
- **Images:** the "magic wand" in a paint program pours water: pixels of the same colour that touch form one component.
- **Security:** the cut vertices of a company network are the machines an attacker looks for first.
- **Clustering:** remove the smallest cut again and again, and a network splits into its natural groups.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1991-a-1-xv" tests="edge-bounds,proof-edge-bounds" depth="standard"}
:::

:::pyq{id="cse-1995-a-25" tests="trap-cyclic,trick-bounds" depth="standard"}
:::

:::pyq{id="cse-1997-a-42" tests="gcd-pieces" depth="standard"}
:::

:::pyq{id="cse-1999-a-15" tests="trick-cutvertex" depth="standard"}
:::

:::pyq{id="cse-1999-b-53-a" tests="trick-cutset" depth="standard"}
:::

:::pyq{id="cse-1999-b-53-b" tests="trick-cutset,kappa-lambda" depth="standard"}
:::

:::pyq{id="cse-1999-b-53-c" tests="kappa-lambda,proof-kappa" depth="standard"}
:::

:::pyq{id="cse-2000-b-6-b" tests="trick-invariant" depth="standard"}
:::

:::pyq{id="cse-2003-cs-8" tests="remove,proof-remove" depth="standard"}
:::

:::pyq{id="cse-2004-cs-81" tests="check-union" depth="standard"}
:::

:::pyq{id="cse-2006-cs-73" tests="trick-invariant" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-50" tests="bridge-cycle" depth="standard"}
:::

:::pyq{id="cse-2018-cs-43" tests="trap-parity" depth="standard"}
:::

:::pyq{id="cse-2021-1-cs-36" tests="square-diameter" depth="standard"}
:::

:::pyq{id="cse-2022-cs-20" tests="trick-bounds" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-03-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-03-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Pieces and cuts on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Edges with $k$ pieces | $n - k \le \lvert E \rvert \le \binom{n-k+1}{2}$ |
| Not connected, most edges | $\binom{n-1}{2}$; one more forces connected |
| All degrees $\ge \frac{n-1}{2}$ | connected |
| Steps $a$ or $b$ apart | $\gcd(a, b)$ pieces, if $n$ is large enough |
| Rule graphs | what stays along an edge gives the pieces; add the lonely ones |
| Bridge | lies on no cycle |
| Remove a vertex | $k - 1$ to $n - 1$ pieces |
| Strength | $\kappa \le \lambda \le \delta$, $\lvert E \rvert \ge \frac{n\lambda}{2}$ |
| Two steps at once | diameter $\lceil d/2 \rceil$ |
:::

## Common mistakes

- Splitting the vertices evenly to get the most edges. The best is one large piece and single vertices.
- Forgetting the isolated vertices when counting components.
- Taking a quantity that flips along each edge as a reason for two pieces.
- Believing that a cut vertex needs a bridge.
- Answering $n - 1$ when the graph must also contain a cycle.
- Taking the smallest degree for the size of the min-cut without checking.
