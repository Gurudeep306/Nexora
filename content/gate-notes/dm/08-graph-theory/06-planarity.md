---
id: planarity
subject: dm
chapter: graph-theory
title: Planar graphs
order: 6
prerequisites: [connectivity, trees]
pyq_topics: [dm/graphs]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every face count, bound, planarity claim, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_06_planarity.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (section 10.7); D. B. West, Introduction to Graph Theory (chapter 6)."
updated: "2026-12-30"
---

Three houses, and three works: water, gas, electricity. Every house needs a pipe from every work. The pipes shall lie flat in the ground, and no two may cross. Children have tried this puzzle for more than a hundred years, usually until the paper is full.
Eight of the nine pipes always work. The ninth never does. Trying harder does not help, and no bend is clever enough. That is a strong claim about infinitely many drawings, and it follows from counting vertices, edges and the regions between them.

:::why{#why-planarity depth="quick"}
- **The problem:** On a chip layer or a road map, lines should not cross. When is that possible at all?
- **The obvious way:** Draw, and move things around until it works.
- **Where it hurts:** If it does not work after an hour, you know nothing. Perhaps you were just unlucky.
- **The idea:** Every flat drawing cuts the plane into regions, and their number is **fixed** by the numbers of vertices and edges. Too many edges would need more regions than there can be.
:::

:::terms{#terms-planarity depth="quick"}
- **Planar graph:** it **can** be drawn in the plane without crossings. The drawing you see may still have some.
- **Plane drawing (embedding):** a drawing without crossings.
- **Face:** a region of the plane drawing. The outside is a face, too: the **unbounded** one.
- **Length of a face:** how many edges you walk along when you go round it. A bridge is walked twice.
- **Subdivision:** put new vertices of degree 2 on some edges.
- **Minor:** what you get by removing vertices and edges and by shrinking edges to a point.
:::

## Where this fits

- Euler's formula is proved with a spanning [tree](lesson:trees): a tree has one face.
- It uses the [handshake lemma](lesson:graph-basics) twice: once for vertices, once for faces.
- The next lesson, [colouring](lesson:colouring), needs one consequence: every planar graph has a vertex with at most 5 neighbours.

:::table{#radar title="GATE radar: planar graphs" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 11 (1992–2021) |
| Pattern 1 | Put numbers into $v - e + f = 2$: 2005, 2012, 2021 |
| Pattern 2 | $e \le 3v - 6$ and all faces triangles: 1992, 2015 |
| Pattern 3 | Degrees and faces: 2003, 2014 |
| Pattern 4 | The smallest graphs that are not planar: 1992, 2007 |
| Pattern 5 | Look at drawings: 2005, 2011 |
| What examiners test | "bounded" faces (one less), and fewest vertices against fewest edges |
:::

## Faces, and Euler's formula

:::intuition{#dam-intuition title="Dams and fields" depth="standard"}
Think of the edges as dams and of the faces as fields; around everything is the sea. Break a dam that has different water on its two sides: two fields become one. Go on until all fields are flooded. Now the dams that are left close nothing in: they form a tree. So the number of dams you broke is the number of fields. Everything else is counting.
:::

**Try it: pull the vertices apart.** Drag them until no lines cross. Then the faces light up and are counted.

:::machine{#fig-plane spec="dm-08-plane" depth="quick"}
:::

- **All of four:** the diagonals cross in the usual picture. Pull one corner into the middle.
- **2011: the cube:** put one square inside the other.
- **2005:** three of the four graphs can be drawn flat. This is one way to answer that question.

:::theorem{#euler-formula name="Euler's formula" depth="standard"}
Every plane drawing of a **connected** graph with $v$ vertices, $e$ edges and $f$ faces has

$$v - e + f = 2.$$

With $k$ components: $v - e + f = k + 1$. So all plane drawings of a graph have the same number of faces.
:::

:::proof{#proof-euler-formula of="Euler's formula" depth="standard"}
**Idea first:** build the drawing edge by edge and see that $v - e + f$ never changes.

- Start with one vertex: $1 - 0 + 1 = 2$.
- An edge to a **new** vertex: $v$ and $e$ grow by 1, no new face.
- An edge between two **old** vertices closes a cycle and cuts one face into two: $e$ and $f$ grow by 1.
- Every connected graph can be built like that. With $k$ components do it $k$ times; the outside is shared, so $f$ is counted $k - 1$ times too often: $2k - (k - 1) = k + 1$.
:::

:::viz{#viz-build spec="two-stays-two" mode="animate" depth="standard"}
:::

:::trick{#trick-bounded title="Bounded faces" depth="standard"}
**Bounded** faces: do not count the outside. Their number is $f - 1 = e - v + 1$: the same as the number of [chords](lesson:trees) of a spanning tree.

**Example (2012):** 10 vertices, 15 edges: $f = 7$, so 6 bounded faces.

**When it fails:** if the graph is not connected. Then use $f = e - v + k + 1$.
:::

:::trap{#trap-planar-drawing title="Planar is about the best drawing" depth="quick"}
$K_4$ is usually drawn as a square with two crossing diagonals. It is planar all the same (2011). A crossing in the picture proves nothing. Only an argument about **all** drawings proves "not planar".
:::

**Try it: bodies are planar graphs.** Open a body flat and count.

:::machine{#fig-solid spec="dm-08-solid" depth="quick"}
:::

- One face of the body becomes the outside. So for every body with flat faces: corners − edges + faces = 2.

:::intuition{#sphere-intuition title="Any face can be the outside" depth="standard"}
Blow the paper up to a ball. Now the outside is a face like all others. Prick a hole into any face you like and flatten the ball again: this face becomes the new outside. So "bounded" and "unbounded" belong to the paper, not to the graph. That is also why a body can be opened at any of its sides, and why the picture looks different each time while the three numbers stay the same.
:::

::::check{#check-tree title="Quick check" depth="quick"}
A tree with 12 vertices is drawn without crossings. How many faces are there, and what is the length of each?

:::answer
11 edges, so $f = 2 - 12 + 11 = 1$: only the outside. When you walk around the tree, you pass each edge on both sides, so this face has length $2 \cdot 11 = 22$. The rule "the lengths add up to $2e$" holds even here.
:::
::::

## Worked examples: Euler's formula

::::example{#ex-pl-count level="easy" title="Put in the numbers" depth="quick"}
A connected planar graph has 12 vertices and 17 edges. How many faces, and how many bounded faces, does each plane drawing have?

:::step{why="$f = 2 - 12 + 17$."}
7.
:::

:::step{why="Without the outside."}
6.
:::

:::answer
7 and 6.
:::
::::

::::example{#ex-pl-components level="medium" title="In three pieces" depth="standard"}
A planar graph has 15 vertices, 20 edges and 3 components. How many faces?

:::step{why="The formula with $k = 3$."}
$15 - 20 + f = 4$.
:::

:::step{why="Solve."}
$f = 9$.
:::

:::answer
9.
:::
::::

::::example{#ex-pl-dodeca level="gate" title="From the shape to the numbers" depth="standard"}
In a connected plane drawing every vertex has degree 3 and every face has length 5. How many vertices are there?

:::step{why="Count ends at the vertices."}
$3v = 2e$.
:::

:::step{why="Count sides of the faces."}
$5f = 2e$.
:::

:::step{why="Put both into the formula."}
$\frac{2e}{3} - e + \frac{2e}{5} = \frac{e}{15} = 2$, so $e = 30$.
:::

:::answer
$v = 20$, $e = 30$, $f = 12$: the dodecahedron.
:::
::::

::::example{#ex-pl-football level="gate" title="The football" depth="standard"}
A football is sewn from 12 pentagons and 20 hexagons. How many corners and seams does it have?

:::step{why="Seams: every seam belongs to two pieces."}
$\frac{12 \cdot 5 + 20 \cdot 6}{2} = 90$.
:::

:::step{why="Corners."}
$v = 2 + 90 - 32 = 60$.
:::

:::answer
60 corners and 90 seams.
:::
::::

**Recap.** $v - e + f = 2$, with $k$ pieces $k + 1$. Bounded faces: one less.

## Too many edges to be flat

:::intuition{#bound-intuition title="Handshakes between edges and faces" depth="standard"}
Every edge has two sides, and each side belongs to a face. So the lengths of all faces add up to $2e$, just like the degrees of all vertices. In a simple graph a face needs at least 3 sides. So there cannot be many faces, and by Euler's formula not many edges.
:::

:::theorem{#edge-limit name="Bounds for planar graphs" depth="standard"}
Let $G$ be a simple planar graph with $v \ge 3$ vertices.

- $e \le 3v - 6$, with equality exactly if every face is a triangle.
- Without triangles: $e \le 2v - 4$.
- If it has a cycle and the shortest cycle has length $g$: $\displaystyle e \le \frac{g}{g - 2}(v - 2)$.
:::

:::proof{#proof-edge-limit of="bounds for planar graphs" depth="standard"}
**Idea first:** the lengths of the faces add up to $2e$.

- We may add edges until $G$ is connected; that only makes $e$ larger.
- Every face has length at least 3, so $3f \le 2e$. Put $f = 2 - v + e$ in: $6 - 3v + 3e \le 2e$, so $e \le 3v - 6$.
- With shortest cycle $g$ use $g f \le 2e$: $g(2 - v + e) \le 2e$, so $e(g - 2) \le g(v - 2)$.
:::

:::theorem{#two-bad name="The two culprits" depth="standard"}
$K_5$ and $K_{3,3}$ are not planar.
:::

:::proof{#proof-two-bad of="the two culprits" depth="standard"}
**Idea first:** both have one edge too many.

- $K_5$: $e = 10$, but $3 \cdot 5 - 6 = 9$.
- $K_{3,3}$ has no triangle: $e = 9$, but $2 \cdot 6 - 4 = 8$. These are the houses and the works.
:::

**Try it: one crossing always stays.**

:::machine{#fig-never spec="dm-08-never" depth="quick"}
:::

- **All of five** and **Three and three:** get down to a single crossing.
- **Petersen** and **2007: C with 7:** few edges, no obvious reason, and still never flat.

:::trick{#trick-triangles title="All faces alike" depth="standard"}
"Every face has three edges" means $3f = 2e$ and so $e = 3v - 6$ at once (2015: $3 \cdot 10 - 6 = 24$). In general, if every face has length $g$: $e = \frac{g(v-2)}{g-2}$.

"All degrees at least 3" is the mirror image: $2e \ge 3v$, so $f = 2 - v + e \ge \frac{v}{2} + 2$ (2014).

**When it fails:** if a face contains a bridge, its length counts the bridge twice. With degree at least 3 or with cycles only, that is no problem.
:::

:::table{#which-bound title="Which bound fits?" depth="quick"}
| You know | Use | Example with $v = 10$ |
|:--|:--|:--|
| simple | $3v - 6$ | 24 |
| no triangle, for example bipartite | $2v - 4$ | 16 |
| shortest cycle 5 | $\frac53(v - 2)$ | 13 |
| shortest cycle 6 | $\frac32(v - 2)$ | 12 |
| no cycle at all | $v - 1$ | 9 |
:::

The more you know about the cycles, the stronger the bound. So before you put in numbers, ask: are there triangles? Is the graph bipartite? The last row is no planar bound at all, but the count for a tree, and it fits into the picture: with longer and longer cycles the factor goes down to 1.

:::trap{#trap-one-way title="The bound works in one direction" depth="quick"}
$e > 3v - 6$ proves "not planar". But $e \le 3v - 6$ proves **nothing**: $K_{3,3}$ has 9 edges, and $3 \cdot 6 - 6 = 12$. In 2003 the graph only satisfies the inequality, it does not have to be planar. The question can be answered all the same, because only the number of edges is needed.
:::

## Worked examples: bounds

::::example{#ex-bd-families level="easy" title="Which of the families are planar?" depth="quick"}
For which $n$ is $K_n$ planar, and for which $m \le n$ is $K_{m,n}$ planar?

:::step{why="$K_4$ is planar, $K_5$ is not."}
So exactly $n \le 4$.
:::

:::step{why="$K_{2,n}$ is planar: put the two vertices left and right, the $n$ others in a column between them."}
$K_{3,3}$ is not.
:::

:::answer
$n \le 4$; and $m \le 2$.
:::
::::

::::example{#ex-bd-petersen level="medium" title="The Petersen graph" depth="standard"}
Show that the Petersen graph is not planar. Its shortest cycle has length 5.

:::step{why="The bound with $g = 5$."}
$e \le \frac{5}{3} \cdot 8 = 13.3$.
:::

:::step{why="Count."}
It has 15 edges, too many.
:::

:::answer
Not planar. The weaker bound $3v - 6 = 24$ would not have seen it.
:::
::::

::::example{#ex-bd-cube level="gate" title="The cube in four dimensions" depth="standard"}
Is $Q_4$ planar?

:::step{why="Count."}
16 vertices, $\frac{16 \cdot 4}{2} = 32$ edges.
:::

:::step{why="It is bipartite, so without triangles."}
$e \le 2 \cdot 16 - 4 = 28$.
:::

:::answer
No. $Q_3$ has 12 edges and $2 \cdot 8 - 4 = 12$: it just fits.
:::
::::

::::example{#ex-bd-both level="gate" title="Graph and complement" depth="standard"}
$G$ has 11 vertices. Can $G$ and $\overline{G}$ both be planar?

:::step{why="Edges of both together."}
$\binom{11}{2} = 55$.
:::

:::step{why="Each may have at most $3 \cdot 11 - 6 = 27$."}
Together 54.
:::

:::answer
No. With 8 vertices both can be planar.
:::
::::

**Recap.** $e \le 3v - 6$; without triangles $2v - 4$. Too many edges: not planar. Few edges: no conclusion.

## The exact test

:::intuition{#kuratowski-intuition title="Only two reasons" depth="standard"}
There are infinitely many graphs that are not planar. One would expect infinitely many different reasons. In fact there are two: somewhere inside hides a $K_5$ or a $K_{3,3}$, perhaps with some extra vertices sitting on its edges like beads on a string.
:::

:::theorem{#kuratowski name="Kuratowski and Wagner" depth="standard"}
For every graph $G$ these mean the same:

- $G$ is **not** planar.
- $G$ contains a subgraph that is a **subdivision** of $K_5$ or $K_{3,3}$ (Kuratowski).
- $G$ has $K_5$ or $K_{3,3}$ as a **minor** (Wagner).
:::

We use this theorem without proof. One direction is easy: a subdivision only puts dots on lines, so a flat drawing of it would give a flat drawing of $K_5$ or $K_{3,3}$.

:::table{#smallest title="The smallest graphs that are not planar" depth="quick"}
| Smallest number of … | Graph | Numbers |
|:--|:--|:--|
| vertices | $K_5$ | 5 vertices, 10 edges |
| edges | $K_{3,3}$ | 6 vertices, 9 edges |
:::

:::trick{#trick-test title="Deciding by hand" depth="standard"}
1. Count: $e > 3v - 6$, or no triangle and $e > 2v - 4$? Not planar.
2. Remove vertices of degree 1. Replace vertices of degree 2 by an edge. That changes nothing about planarity.
3. Look for a long cycle, draw it as a ring. Every other edge goes inside or outside. Two edges that cross inside must go to different sides. If that can be arranged: planar.
4. Not possible? Look for $K_{3,3}$ among the vertices of degree at least 3. It is much more frequent than $K_5$, which needs five vertices of degree at least 4.

**Example (2005):** $G_1$ is a ring of 6 with the three long diagonals. Inside, any two diagonals cross, so all three would need different sides. There are only two. Not planar: it is $K_{3,3}$.

**When it fails:** step 3 needs a cycle through all vertices. If there is none, use a long one and place the rest piece by piece.
:::

:::table{#four-2005 title="The four drawings of 2005, one by one" depth="quick"}
| Graph | Vertices, edges | Bound $3v - 6$ | What decides |
|:--|:--|:--|:--|
| $G_1$ | 6, 9 | 12 | every edge goes from an odd to an even corner: $K_{3,3}$, not planar |
| $G_2$ | 6, 11 | 12 | two of the inner lines can go outside: planar |
| $G_3$ | 5, 8 | 9 | five vertices and not all ten edges: planar |
| $G_4$ | 5, 9 | 9 | the same reason: planar |
:::

The last two need no drawing at all. On five vertices only $K_5$ itself is not planar. Look for such shortcuts first: count the vertices, then ask whether an edge is missing. Then spend your time on the graphs with six vertices, and there first look whether the vertices split into two groups of three.

:::trap{#trap-smallest title="Fewest vertices or fewest edges?" depth="quick"}
1992 asks for the fewest **vertices**: $K_5$, 10 edges. 2007 asks for the fewest **edges**: $K_{3,3}$, 6 vertices and 9 edges. The options contain both. Underline the word before you choose.
:::

::::check{#check-minus title="Quick check" depth="quick"}
Remove one edge from $K_5$, and one edge from $K_{3,3}$. Are the results planar?

:::answer
Yes, both. $K_5$ minus an edge has 9 edges, exactly $3v - 6$: all faces are triangles. $K_{3,3}$ minus an edge has 8 edges, exactly $2v - 4$. This also shows that no graph with fewer vertices or fewer edges can replace the two culprits.
:::
::::

## Worked examples: the test

::::example{#ex-ku-ring level="easy" title="A ring with diagonals" depth="quick"}
A ring $1, 2, 3, 4, 5, 6$ has the extra edges $13, 35, 51, 24$. Is the graph planar?

:::step{why="$13, 35, 51$ inside."}
They form a triangle and do not cross.
:::

:::step{why="$24$ would cross $13$ and $35$ inside."}
Put it outside.
:::

:::answer
Planar.
:::
::::

::::example{#ex-ku-beads level="medium" title="Beads on edges" depth="standard"}
Three vertices $a, b, c$ and three vertices $x, y, z$ are joined by nine paths, some of them with extra vertices in between. The graph has 20 vertices. Is it planar?

:::step{why="Vertices of degree 2 may be replaced by edges."}
14 of them disappear.
:::

:::step{why="What is left?"}
$K_{3,3}$: three against three, all nine joined.
:::

:::answer
Not planar, although $e = 23$ is far below $3 \cdot 20 - 6 = 54$.
:::
::::

::::example{#ex-ku-shrink level="gate" title="Shrink the Petersen graph" depth="standard"}
Find $K_5$ inside the Petersen graph.

:::step{why="It consists of an outer ring of 5, an inner star of 5, and 5 spokes."}
Shrink every spoke to a point.
:::

:::step{why="Five points are left."}
The outer ring joins each with its two neighbours, the star with the other two.
:::

:::answer
$K_5$ is a minor. There is no **subdivision** of $K_5$, because all degrees are 3; but there is one of $K_{3,3}$.
:::
::::

::::example{#ex-ku-remove level="gate" title="How far from planar?" depth="standard"}
How many edges must be removed from $K_6$ at least to make it planar?

:::step{why="$K_6$ has 15 edges, allowed are $3 \cdot 6 - 6 = 12$."}
At least 3.
:::

:::step{why="Are 3 enough?"}
Remove three edges without a common vertex: the octahedron, which is planar.
:::

:::answer
3.
:::
::::

**Recap.** Not planar = contains a disguised $K_5$ or $K_{3,3}$. Fewest vertices: $K_5$. Fewest edges: $K_{3,3}$.

## Small degrees, and the regular bodies

:::theorem{#small-degree name="A vertex with few neighbours" depth="standard"}
Every simple planar graph has a vertex of degree at most 5.
:::

:::proof{#proof-small of="a vertex with few neighbours" depth="standard"}
**Idea first:** if everybody had 6 neighbours, there would be too many edges.

- With all degrees at least 6: $2e \ge 6v$, so $e \ge 3v > 3v - 6$.
- The proof uses only $e \le 3v - 6$. That is why 2003 works for every graph with this inequality.
:::

:::intuition{#torus-intuition title="On a doughnut the puzzle works" depth="standard"}
The three houses and three works can be connected on a ring-shaped surface: the ninth pipe goes through the hole. Euler's formula is a statement about the plane and the ball. On a ring it reads $v - e + f = 0$, there are more edges allowed ($e \le 3v$), and even $K_7$ can be drawn without crossings. So "planar" is not only a property of the graph: it says how the graph fits a surface. In exams the surface is always the plane.
:::

::::check{#check-degree5 title="Quick check" depth="quick"}
A planar graph has 14 vertices, and 13 of them have degree at least 6. What do you know about the last one?

:::answer
$2e \le 2(3 \cdot 14 - 6) = 72$, but 13 vertices with degree 6 already need 78. So such a planar graph does not exist at all. More exactly: $\sum_v (6 - \deg(v)) = 6v - 2e \ge 12$. A vertex that is not isolated gives at most 5 to this sum, and one of degree 6 or more gives nothing. So a connected planar graph with at least 3 vertices always has at least **three** vertices of degree at most 5.
:::
::::

:::definition{#dual-def term="Dual graph" depth="quick"}
Put a new vertex into every face of a plane drawing, and for every edge join the two faces on its sides. The result is the **dual**. It has $f$ vertices, $e$ edges and $v$ faces. Colouring the countries of a map means colouring the vertices of its dual.
:::

:::theorem{#five-bodies name="Only five regular bodies" depth="standard"}
Let every vertex have degree $d \ge 3$ and every face length $g \ge 3$. Then $(d, g)$ is one of $(3,3), (3,4), (4,3), (3,5), (5,3)$.
:::

:::proof{#proof-five of="only five regular bodies" depth="standard"}
**Idea first:** put $v = \frac{2e}{d}$ and $f = \frac{2e}{g}$ into Euler's formula.

- $\frac{2e}{d} - e + \frac{2e}{g} = 2$ gives $\frac{1}{d} + \frac{1}{g} = \frac12 + \frac1e > \frac12$.
- With $d, g \ge 3$ only the five pairs fulfil this. For example $(4, 4)$ gives exactly $\frac12$: the endless square grid, no body.
:::

:::trick{#trick-dual title="Swap vertices and faces" depth="standard"}
If you know the numbers of a drawing, you know those of its dual: swap $v$ and $f$, keep $e$. Cube $(8, 12, 6)$ and octahedron $(6, 12, 8)$; dodecahedron $(20, 30, 12)$ and icosahedron $(12, 30, 20)$. A statement about degrees turns into one about faces: "a vertex of degree at most 5" becomes "a face with at most 5 sides", if all degrees are at least 3.

**When it fails:** the dual belongs to the **drawing**, not to the graph. Two drawings of one graph may have different duals. And a bridge becomes a loop.
:::

:::trap{#trap-five title="At most 5 does not mean always 5" depth="quick"}
The theorem promises one vertex of degree at most 5. Most planar graphs have much smaller ones: without triangles there is always one of degree at most 3. And a planar graph may well have a vertex of degree 100: a star is planar.
:::

## Worked examples: degrees and bodies

::::example{#ex-lw-notri level="easy" title="Without triangles" depth="quick"}
Show that a planar graph without triangles has a vertex of degree at most 3.

:::step{why="Suppose all degrees are at least 4."}
Then $2e \ge 4v$, so $e \ge 2v$.
:::

:::step{why="But without triangles."}
$e \le 2v - 4$.
:::

:::answer
A contradiction, so there is one of degree at most 3.
:::
::::

::::example{#ex-lw-twelve level="medium" title="Everybody has five" depth="standard"}
Every vertex of a planar graph has degree at least 5. How many vertices are there at least?

:::step{why="$5v \le 2e \le 2(3v - 6)$."}
$v \ge 12$.
:::

:::step{why="Is 12 reached?"}
By the icosahedron: 12 vertices, 30 edges.
:::

:::answer
12.
:::
::::

::::example{#ex-lw-faces level="medium" title="All triangles" depth="standard"}
A plane drawing with 10 vertices has only triangles as faces. How many edges and faces?

- $e = 3 \cdot 10 - 6 = 24$.

:::step{why="$3f = 2e$."}
$f = 16$.
:::

:::step{why="Check."}
$10 - 24 + 16 = 2$.
:::

:::answer
24 and 16.
:::
::::

::::example{#ex-lw-pentagons level="gate" title="Always twelve" depth="standard"}
A body has only pentagons and hexagons as faces, and three edges meet at each corner. How many pentagons are there?

:::step{why="$p$ pentagons, $h$ hexagons."}
$f = p + h$, $2e = 5p + 6h$, $3v = 2e$.
:::

:::step{why="$6v - 6e + 6f = 12$."}
$6v = 4e$, so $6f - 2e = 12$: $6p + 6h - 5p - 6h = 12$.
:::

:::answer
Always 12, however many hexagons there are.
:::
::::

**Recap.** Some degree is at most 5. Dual: swap $v$ and $f$. Five regular bodies, because $\frac1d + \frac1g > \frac12$.

:::world{#world-planarity depth="standard"}
- **Chips and circuit boards:** wires on one layer must not cross. Every crossing costs a hole to another layer.
- **Maps of the underground:** drawn by programs that look for few crossings and straight lines.
- **3D models:** the surface of a figure in a game is a net of triangles. For $v$ corners there are about $2v$ triangles, and the memory can be planned from Euler's formula.
- **Molecules:** the carbon molecule $C_{60}$ has the shape of the football: 60 atoms, 12 pentagons.
- **Fast algorithms:** whether a graph is planar can be found in time $O(v)$. For planar graphs many hard problems become easier.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1992-a-1-x" tests="edge-limit" depth="standard"}
:::

:::pyq{id="cse-1992-a-2-viii" tests="smallest,trap-smallest" depth="standard"}
:::

:::pyq{id="cse-2003-cs-40" tests="small-degree,trap-one-way" depth="standard"}
:::

:::pyq{id="cse-2005-cs-10" tests="euler-formula" depth="standard"}
:::

:::pyq{id="cse-2005-cs-47" tests="trick-test" depth="standard"}
:::

:::pyq{id="cse-2007-cs-4" tests="smallest,trap-smallest" depth="standard"}
:::

:::pyq{id="cse-2011-cs-17" tests="trap-planar-drawing" depth="standard"}
:::

:::pyq{id="cse-2012-cs-17" tests="trick-bounded" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-52" tests="trick-triangles" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-54" tests="trick-triangles" depth="standard"}
:::

:::pyq{id="cse-2021-1-cs-16" tests="euler-formula" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-06-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-06-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Planar graphs on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Euler's formula | $v - e + f = 2$; with $k$ pieces $k + 1$ |
| Bounded faces | $e - v + 1$ |
| Lengths of the faces | add up to $2e$ |
| Simple | $e \le 3v - 6$; equality: all faces triangles |
| No triangle | $e \le 2v - 4$ |
| Shortest cycle $g$ | $e \le \frac{g(v-2)}{g-2}$ |
| All degrees $\ge 3$ | $f \ge \frac{v}{2} + 2$ |
| Small degree | some vertex has degree $\le 5$ |
| Not planar | hides $K_5$ (fewest vertices) or $K_{3,3}$ (fewest edges) |
| $K_n$, $K_{m,n}$ | planar for $n \le 4$; for $\min(m, n) \le 2$ |
:::

## Common mistakes

- Calling a graph not planar because its picture has a crossing.
- Forgetting the outside face, or counting it when only bounded faces are asked. Mark the word "bounded" in the question.
- Concluding "planar" from $e \le 3v - 6$.
- Using $3v - 6$ for a bipartite graph, where $2v - 4$ is stronger.
- Using $v - e + f = 2$ for a graph in several pieces.
- Mixing up the fewest vertices ($K_5$) and the fewest edges ($K_{3,3}$).
