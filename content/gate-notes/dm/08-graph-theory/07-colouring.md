---
id: colouring
subject: dm
chapter: graph-theory
title: Graph colouring
order: 7
prerequisites: [graph-basics, planarity]
pyq_topics: [dm/graphs]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every chromatic number, bound, greedy run, edge colouring, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_07_colouring.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (section 10.8); D. B. West, Introduction to Graph Theory (chapters 5 and 7)."
updated: "2026-12-30"
---

A university has 40 exams and wants to be finished as soon as possible. Two exams can be held at the same time, unless some student has to write both. How many time slots are needed?
Draw a vertex for each exam, and an edge between two exams that share a student. Now give each vertex a slot so that neighbours get different slots. Call the slots "colours", and you have the question that map makers asked in 1852, and that a compiler asks today when it hands out registers.

:::why{#why-colouring depth="quick"}
- **The problem:** Things that disturb each other must be kept apart, with as few groups as possible.
- **The obvious way:** Take the things one after the other and put each into the first group where it fits.
- **Where it hurts:** That always works, but it may use far too many groups. And how do you prove that fewer are impossible?
- **The idea:** Squeeze the number from two sides. A colouring that you show says "at most this many". Something inside the graph, such as a triangle or an odd cycle, says "at least this many". If both agree, you are finished.
:::

:::terms{#terms-colouring depth="quick"}
- **Proper colouring:** every vertex gets a colour, and adjacent vertices get different ones.
- **Chromatic number $\chi(G)$:** the smallest number of colours of a proper colouring.
- **Clique:** vertices that are all adjacent to each other. The size of the largest one is $\omega(G)$.
- **Independent set:** vertices of which no two are adjacent. The size of the largest one is $\alpha(G)$.
- **Colour class:** all vertices of one colour. It is an independent set.
- **Chromatic index $\chi'(G)$:** the same number for colouring **edges**: edges that meet get different colours.
:::

## Where this fits

- $\chi(G) \le 2$ is just another word for [bipartite](lesson:graph-basics).
- A clique in $G$ is an independent set in the [complement](lesson:isomorphism-complements).
- For [planar graphs](lesson:planarity) four colours are always enough. The [next lesson](lesson:matching-covers) looks at single colour classes: independent sets and matchings.

:::table{#radar title="GATE radar: colouring" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 14 (2002–2026) |
| Pattern 1 | $\chi$ of a drawn graph: 2004, 2008, 2018, 2022, 2024 |
| Pattern 2 | $\chi$ of a family: 2002, 2006, 2009, 2016 |
| Pattern 3 | True or false about bounds and greedy: 2023, 2024 |
| Pattern 4 | Two colours, odd cycles, running time: 2009, 2026 |
| Pattern 5 | Planar and four colours: 2008, 2016 |
| Pattern 6 | Colouring edges: 2020 |
| What examiners test | "contains a clique of size $\chi$" is false, and "$\Delta + 1$" is only an upper bound |
:::

## Two colours, three colours, more

:::intuition{#two-intuition title="With two colours you have no choice" depth="standard"}
Give one vertex the colour black. Then all its neighbours must be white, their neighbours black, and so on. You never have to think. Either everything fits, or two neighbours get the same colour. Then you have walked round a cycle of odd length, and no other start would have helped. With **three** colours you do have a choice at every step, and that makes the question hard.
:::

:::viz{#viz-layers spec="layers-of-two-colours" mode="animate" depth="standard"}
:::

:::theorem{#bipartite-odd name="Two colours and odd cycles" depth="standard"}
For a graph $G$ these mean the same:

- $\chi(G) \le 2$;
- $G$ is bipartite;
- $G$ has no cycle of odd length.

It can be tested in time $\Theta(|V| + |E|)$.
:::

:::proof{#proof-bipartite of="two colours and odd cycles" depth="standard"}
**Idea first:** colour by distance from a start.

- With two colours every step changes the colour. After an odd number of steps you cannot be back at the same colour. So there is no odd cycle.
- Now let there be no odd cycle. In every component choose a start $s$, and colour $v$ by the parity of its distance from $s$.
- If an edge $uv$ had equal colours, the distances of $u$ and $v$ would be equal (they differ by at most 1). Walk back from $u$ and from $v$ until the shortest ways meet: both parts have the same length. With the edge $uv$ this is an odd cycle. Contradiction.
- The test is a breadth-first search: every vertex and every edge is looked at a fixed number of times (2026).
:::

**Try it: tap the vertices.** Each takes the smallest colour that is free. The number of colours depends on your order.

:::machine{#fig-colour spec="dm-08-colour" depth="quick"}
:::

- **2018** and **2004:** first find what forces many colours, then find an order that gets by with them.
- **2024:** it looks complicated, but two colours are enough.
- **Wheel of five:** the rim is an odd cycle, and the hub sees all of it.
- **Greedy trap:** two colours are enough. Find an order that uses three.

:::table{#chi-table title="Chromatic numbers to know" depth="quick"}
| Graph | $\chi$ | Why |
|:--|:--|:--|
| $K_n$ | $n$ | everybody is adjacent to everybody |
| no edges | 1 | |
| tree, $K_{m,n}$, grid, cube $Q_n$ (with an edge) | 2 | bipartite |
| cycle $C_n$ | 2 for even $n$, 3 for odd $n$ | $n - 2\lfloor n/2 \rfloor + 2$ (2002) |
| wheel with rim $n$ | 3 for even $n$, 4 for odd $n$ | rim, plus one colour for the hub |
| Petersen graph | 3 | odd cycle of length 5 |
| planar graph | at most 4 | four colour theorem |
:::

:::trick{#trick-squeeze title="Two sentences are a full proof" depth="standard"}
1. "It needs at least $k$, because it contains …": a clique with $k$ vertices, an odd cycle (3), an odd wheel (4).
2. "It needs at most $k$, because here is a colouring."

**Example (2008):** a $3 \times 3$ grid with one more edge between two opposite corners. The grid is a chessboard, both corners have the same colour, so the new edge closes an odd cycle: at least 3. Give one corner a third colour: at most 3.

**When it fails:** if no clique and no odd wheel gives your number, but you find no better colouring. Then try the bound $\frac{n}{\alpha}$ below, or go through the cases, starting at a triangle.
:::

:::trap{#trap-even title="May contain even cycles" depth="quick"}
"No odd cycle" does not mean "no cycle". The cube has two colours and many cycles, all even (2026). And "$n - 1$" or "$n$" in 2009 are traps for people who think of complete graphs.
:::

## Worked examples: chromatic numbers

::::example{#ex-ch-table level="easy" title="Four at once" depth="quick"}
Find $\chi$ of $K_7$, of $C_9$, of the wheel with 5 spokes and of $K_{3,8}$.

:::step{why="$K_7$: all different."}
7.
:::

:::step{why="$C_9$: odd."}
3.
:::

:::step{why="Wheel: the rim $C_5$ needs 3, the hub a new one."}
4.
:::

:::step{why="$K_{3,8}$: bipartite."}
2.
:::

:::answer
7, 3, 4, 2.
:::
::::

::::example{#ex-ch-king level="medium" title="Kings on a board" depth="standard"}
Squares of an $8 \times 8$ board are adjacent if a king can go from one to the other. Find $\chi$.

:::step{why="Lower bound: four squares that form a $2 \times 2$ block are all adjacent."}
At least 4.
:::

:::step{why="Upper bound: use the colours 1, 2 in turn in odd rows and 3, 4 in even rows."}
Neighbours always differ.
:::

:::answer
4.
:::
::::

::::example{#ex-ch-complement level="gate" title="The complement of a cycle" depth="standard"}
Find $\chi$ of the complement of $C_7$.

:::step{why="A colour class is independent in the complement."}
So it is a clique in $C_7$: at most 2 vertices.
:::

:::step{why="Lower bound."}
$\lceil 7/2 \rceil = 4$.
:::

:::step{why="Upper bound: three pairs of neighbours in the ring and one single vertex."}
4 classes.
:::

:::answer
4, although the largest clique in the complement has only 3 vertices.
:::
::::

::::example{#ex-ch-add level="gate" title="One new vertex" depth="standard"}
$G$ has chromatic number 5. A new vertex is joined to all vertices of $G$. Then one edge of the new graph is removed. What can $\chi$ be now?

:::step{why="After joining."}
The new vertex needs its own colour: 6.
:::

:::step{why="Removing one edge."}
It lowers $\chi$ by at most 1, because you can give one end of the edge a new colour.
:::

:::answer
5 or 6. With $G = K_5$ it is 5; with two separate copies of $K_5$ it stays 6.
:::
::::

**Recap.** Two colours: no odd cycle, tested by breadth-first search. Otherwise squeeze: something that forces $k$, and a colouring with $k$.

## Bounds from below and above

:::intuition{#class-intuition title="Groups are never larger than the largest group" depth="standard"}
40 exams, and never more than 8 of them can be held together. Then you need at least 5 slots. You did not need to know anything about how the exams disturb each other, only the size of the largest quiet group.
:::

:::theorem{#chi-bounds name="Bounds for the chromatic number" depth="standard"}
Let $G$ have $n$ vertices, $m$ edges, largest degree $\Delta$ and $\chi(G) = k$. Then

- $k \ge \omega(G)$ and $k \ge \dfrac{n}{\alpha(G)}$;
- $m \ge \dfrac{k(k-1)}{2}$;
- $k \le \Delta + 1$, and $k \le \Delta$ if $G$ is connected and neither complete nor an odd cycle (**Brooks**).
:::

:::proof{#proof-chi-bounds of="bounds for the chromatic number" depth="standard"}
**Idea first:** look at the colour classes of a best colouring.

- A clique needs all different colours. And $k$ classes with at most $\alpha$ vertices each cover all $n$: $n \le k\alpha$. So some independent set has at least $\frac{n}{k}$ vertices (2024).
- Between any two classes there is an edge. Otherwise you could unite them and save a colour. That gives $\binom{k}{2}$ different edges.
- Colour the vertices one by one with the smallest free colour. A vertex has at most $\Delta$ neighbours, so one of the first $\Delta + 1$ colours is free.
- Brooks' theorem we use without proof.
:::

:::trick{#trick-false title="What is not true" depth="standard"}
| Statement | Counterexample |
|:--|:--|
| "$\chi = k$, so there is a $K_k$" | $C_5$: $\chi = 3$, no triangle |
| "$\chi = k$, so some degree is at least $k$" | $K_k$: all degrees are $k - 1$ |
| "$\chi \le \Delta$" | $K_n$ and odd cycles |
| "greedy finds $\chi$" | the greedy trap in the figure |

What is true: some degree is at least $k - 1$. In fact there are at least $k$ such vertices.

**When it fails:** these counterexamples are small. If a question adds a condition such as "planar" or "no triangle", test them again.
:::

:::definition{#poly-def term="Number of colourings" depth="quick"}
$P(G, k)$ is the number of proper colourings with at most $k$ given colours. It is a polynomial in $k$:

- $K_n$: $k(k-1)(k-2)\cdots(k-n+1)$;
- tree with $n$ vertices: $k(k-1)^{n-1}$;
- cycle $C_n$: $(k-1)^n + (-1)^n (k-1)$.

$\chi(G)$ is the smallest $k \ge 1$ with $P(G, k) > 0$.
:::

:::proof{#proof-poly of="the number of colourings of a cycle" depth="standard"}
**Idea first:** cut the ring open, and subtract what went wrong.

- Without the edge $uv$ the cycle is a path: $k(k-1)^{n-1}$ colourings.
- In some of them $u$ and $v$ have the same colour. Glue them together: these are the colourings of $C_{n-1}$.
- So $P(C_n) = k(k-1)^{n-1} - P(C_{n-1})$, which leads to the formula. The same step works for every edge of every graph.
:::

:::trap{#trap-delta title="An upper bound is not the value" depth="quick"}
A star with 100 leaves has $\Delta = 100$, and two colours are enough. $\Delta + 1$ only says when you can stop worrying. 2023 asks exactly this: "at most $\Delta + 1$" is true, "equal to the chromatic number" is false.
:::

## Worked examples: bounds

::::example{#ex-bn-petersen level="easy" title="The Petersen graph" depth="quick"}
Its largest independent set has 4 vertices. What do the bounds say about $\chi$?

:::step{why="$\frac{n}{\alpha} = \frac{10}{4} = 2.5$."}
So at least 3.
:::

:::step{why="Brooks: $\Delta = 3$, neither complete nor a cycle."}
At most 3.
:::

:::answer
$\chi = 3$, without drawing anything.
:::
::::

::::example{#ex-bn-edges level="medium" title="From the edges" depth="standard"}
A graph has 20 edges. How large can its chromatic number be at most?

:::step{why="$\frac{k(k-1)}{2} \le 20$."}
$k = 6$ gives 15, $k = 7$ gives 21.
:::

:::step{why="Reached?"}
Yes, by $K_6$ and five more edges elsewhere.
:::

:::answer
6.
:::
::::

::::example{#ex-bn-count level="medium" title="Count the colourings" depth="standard"}
In how many ways can $C_5$ be coloured with 3 given colours? And $C_4$?

:::step{why="$C_5$."}
$2^5 - 2 = 30$.
:::

:::step{why="$C_4$."}
$2^4 + 2 = 18$.
:::

:::answer
30 and 18. With 2 colours: 0 and 2.
:::
::::

::::example{#ex-bn-pair level="gate" title="Graph and complement together" depth="standard"}
$G$ has 16 vertices and $\chi(G) = 3$. What is the smallest possible value of $\chi(\overline{G})$?

- Some colour class of $G$ has at least $\lceil 16/3 \rceil = 6$ vertices.

:::step{why="In $\overline{G}$ these 6 form a clique."}
$\chi(\overline{G}) \ge 6$.
:::

:::step{why="Reached?"}
Let $G$ be complete between groups of 6, 5 and 5: then $\overline{G}$ is $K_6$, $K_5$, $K_5$ side by side.
:::

:::answer
6. In general $\chi(G) \cdot \chi(\overline{G}) \ge n$.
:::
::::

**Recap.** $\max(\omega, \frac{n}{\alpha}) \le \chi \le \Delta + 1$, and at least $\frac{k(k-1)}{2}$ edges.

## Greedy, and planar graphs

:::intuition{#greedy-intuition title="First come, first served" depth="standard"}
Greedy colouring is quick and always correct: neighbours never get the same colour. What it cannot do is look ahead. Whoever comes early grabs colour 1, even if that will hurt somebody later. In a good order nobody is hurt, and such an order always exists. The hard part is to find it.
:::

:::table{#greedy-run title="The greedy trap, step by step" depth="quick"}
The graph is a ring of six vertices $a, r, b, p, c, q$. Two colours are enough, because six is even.

| Order | Colours given | Used |
|:--|:--|:--|
| $a, r, b, p, c, q$ (round the ring) | 1, 2, 1, 2, 1, 2 | 2 |
| $a, p, b, q, c, r$ (always the opposite one next) | 1, 1, 2, 2, 3, 3 | 3 |

In the second order $a$ and $p$ are not neighbours, so both take colour 1. Then $b$ is next to $p$, and $q$ is next to $a$: both take 2. Now $c$ stands between $p$ and $q$, and $r$ between $a$ and $b$: both see 1 and 2.
:::

:::theorem{#greedy-facts name="What greedy can and cannot do" depth="standard"}
- For every order the result is a proper colouring with at most $\Delta + 1$ colours.
- For every graph there is an order for which greedy uses exactly $\chi(G)$ colours.
- There are bipartite graphs with $2n$ vertices and an order for which greedy uses $n$ colours.
:::

:::proof{#proof-greedy of="what greedy can and cannot do" depth="standard"}
**Idea first:** a good order comes from a good colouring; a bad one comes in pairs.

- The first point was shown above.
- Take a best colouring. Put all vertices of class 1 first, then class 2, and so on. By induction a vertex of class $i$ gets a colour of at most $i$.
- Take $a_1, \dots, a_n$ and $b_1, \dots, b_n$ with $a_i b_j$ an edge whenever $i \ne j$. In the order $a_1, b_1, a_2, b_2, \dots$ the pair $a_i, b_i$ sees all earlier colours and gets colour $i$.
:::

:::theorem{#six-colours name="Planar graphs" depth="standard"}
Every planar graph can be coloured with 6 colours. In fact **4** are always enough (four colour theorem), and sometimes necessary: $K_4$.
:::

:::proof{#proof-six of="planar graphs" depth="standard"}
**Idea first:** take away the vertex with few neighbours, and put it back at the end.

- Every planar graph has a vertex $v$ of [degree at most 5](lesson:planarity). Remove it. The rest is planar and smaller, so by induction it has a colouring with 6 colours.
- Put $v$ back. At most 5 colours are used around it, so the sixth is free.
- For 4 colours the proof is very long: it was found in 1976 with the help of a computer, which checked almost two thousand cases.
:::

:::trick{#trick-planar title="What four colours give for free" depth="standard"}
In a planar graph with $n$ vertices, one of the 4 classes has at least $\frac{n}{4}$ vertices. So

- there is an independent set of size at least $\frac{n}{4}$;
- the other vertices, at most $\frac{3n}{4}$, touch every edge: a **vertex cover** (2008).

**When it fails:** $\frac{n}{3}$ would need 3 colours. $K_4$ has $\alpha = 1 < \frac43$, so option D of 2008 is false.
:::

:::trap{#trap-order title="The number of colours depends on the order" depth="quick"}
If a question describes greedy and says "in the order $v_1, \dots, v_n$", do not replace it by $\chi$. Run it. If it says "uses at most", think of the worst order.
:::

## Worked examples: greedy and planar

::::example{#ex-gr-path level="easy" title="A path in two orders" depth="quick"}
Colour the path $a, b, c, d$ greedily, first in the order $a, b, c, d$, then in the order $a, d, b, c$.

:::step{why="$a, b, c, d$."}
1, 2, 1, 2.
:::

:::step{why="$a, d, b, c$."}
$a = 1$, $d = 1$, $b = 2$, $c$ sees 2 and 1: colour 3.
:::

:::answer
2 colours and 3 colours for the same graph.
:::
::::

::::example{#ex-gr-degenerate level="medium" title="A better bound" depth="standard"}
Every subgraph of $G$ has a vertex of degree at most 3. How many colours are enough?

:::step{why="As with planar graphs: remove such a vertex, colour the rest, put it back."}
At most 3 colours are around it.
:::

:::step{why="Take four colours."}
One of them is always free.
:::

:::answer
4. This holds for example for planar graphs without triangles (where in fact 3 are enough).
:::
::::

::::example{#ex-gr-cover level="medium" title="Guards on a map" depth="standard"}
A planar graph has 50 vertices. How many vertices are certainly enough to touch every edge?

:::step{why="An independent set of at least $\lceil 50/4 \rceil = 13$."}
From the four colours.
:::

:::step{why="The rest is a vertex cover."}
$50 - 13$.
:::

:::answer
37.
:::
::::

::::example{#ex-gr-cubes level="gate" title="Colours and diameter" depth="standard"}
For the cube $Q_n$ with $n \ge 1$, find $\chi$ divided by the diameter.

:::step{why="Colour a string by the parity of its number of ones."}
One step changes one bit, so $\chi = 2$.
:::

:::step{why="The diameter is the largest number of different bits."}
$n$.
:::

:::answer
$\frac{2}{n}$: this is 2006.
:::
::::

**Recap.** Greedy is proper, needs at most $\Delta + 1$, and depends on the order. Planar: 4 colours, so $\alpha \ge \frac{n}{4}$.

## Colouring edges

:::intuition{#edge-intuition title="Match days" depth="standard"}
Teams are vertices, games are edges, colours are days. A team can play only one game a day. So a team with 7 games needs 7 days: at least $\Delta$ colours. Surprisingly, that is nearly always the end of the story. One more day is always enough.
:::

**Try it: give the edges their days.**

:::machine{#fig-edgecolour spec="dm-08-edgecolour" depth="quick"}
:::

- **2020: K₃,₄ and s:** the vertex $s$ has 7 edges. Can you get by with 7 colours?
- **All of four** and **All of five:** an even and an odd number of teams.
- **Cycle of five:** largest degree 2, but two colours are not enough.

:::theorem{#vizing name="Vizing and König" depth="standard"}
For every simple graph $\chi'(G) = \Delta$ or $\Delta + 1$ (Vizing). For every **bipartite** graph $\chi'(G) = \Delta$ (König). For complete graphs

$$\chi'(K_n) = n - 1 \text{ for even } n, \qquad \chi'(K_n) = n \text{ for odd } n \ge 3.$$
:::

:::proof{#proof-kn of="the edges of the complete graph" depth="standard"}
**Idea first:** a colour is a set of separate pairs; count how many edges that can be.

- Odd $n$: one colour has at most $\frac{n-1}{2}$ edges. There are $\frac{n(n-1)}{2}$, so at least $n$ colours. Colour $ij$ with $(i + j) \bmod n$: that works.
- Even $n$: colour $K_{n-1}$ like this. At vertex $i$ exactly one colour is missing, $2i \bmod (n-1)$, and it is a different one for each $i$. Use it for the edge to the last vertex.
:::

:::trick{#trick-capacity title="The count that forces one colour more" depth="standard"}
One colour covers at most $\lfloor n/2 \rfloor$ edges. So if $m > \Delta \lfloor n/2 \rfloor$, you need $\Delta + 1$.

**Example:** a 4-regular graph with 7 vertices has 14 edges, and $4 \cdot 3 = 12 < 14$. So $\chi' = 5$.

**When it fails:** if the count allows $\Delta$, that is no proof. The Petersen graph has $15 = 3 \cdot 5$ edges and still needs 4 colours. In 2020 you must **show** a colouring with 7: colour $K_{3,4}$ with 4 colours so that the four vertices of degree 3 miss different colours, use these for $s$, and 3 new ones for the other edges at $s$.
:::

:::trap{#trap-index title="Vertices or edges?" depth="quick"}
$K_{3,4}$ has chromatic **number** 2 and chromatic **index** 4. Read whether vertices or edges are coloured. An edge colouring of $G$ is a vertex colouring of its [line graph](lesson:isomorphism-complements).
:::

::::check{#check-days title="Quick check" depth="quick"}
Nine teams play everybody against everybody once. How many days are needed? And with ten teams?

:::answer
Nine: $\chi'(K_9) = 9$ days, and every day one team rests. Ten: $\chi'(K_{10}) = 9$ days as well. The tenth team simply plays against the one that would have rested.
:::
::::

## Worked examples: edges

::::example{#ex-ed-timetable level="easy" title="A timetable" depth="quick"}
5 teachers and 6 classes; each teacher gives between 3 and 7 lessons, each class has between 4 and 6 lessons. No teacher and no class can be in two lessons at once. How many hours are needed at least and always enough?

:::step{why="Teachers and classes are the two sides, lessons are the edges."}
Bipartite.
:::

:::step{why="König: as many as the largest degree."}
Several lessons for the same pair do no harm here.
:::

:::answer
7.
:::
::::

::::example{#ex-ed-regular level="medium" title="Odd number of vertices" depth="standard"}
A graph with an odd number of vertices is $d$-regular, $d \ge 2$. Find $\chi'$.

:::step{why="One colour leaves at least one vertex out."}
So $d$ colours cannot reach all $d$ edges at every vertex.
:::

:::step{why="Vizing."}
$d + 1$ are enough.
:::

:::answer
$d + 1$.
:::
::::

::::example{#ex-ed-wheel level="medium" title="A wheel" depth="standard"}
Find $\chi'$ of the wheel with 5 spokes.

:::step{why="The hub has degree 5."}
At least 5.
:::

:::step{why="Spoke $i$ gets colour $i$, the rim edge between $i$ and $i + 1$ gets colour $i + 3$ (modulo 5)."}
At rim vertex $i$ meet the colours $i$, $i + 3$ and $i + 2$: all different.
:::

:::answer
5.
:::
::::

::::example{#ex-ed-count level="gate" title="Too many edges" depth="standard"}
$G$ comes from $K_8$ by removing two edges that share a vertex. What is $\chi'(G)$?

:::step{why="$\Delta = 7$: only three vertices have lost edges."}
At least 7.
:::

:::step{why="$K_8$ itself needs only 7 colours."}
A subgraph never needs more.
:::

:::answer
Exactly 7.
:::
::::

**Recap.** $\chi' \in \{\Delta, \Delta + 1\}$. Bipartite: $\Delta$. $K_n$: $n - 1$ or $n$. Too many edges for $\lfloor n/2 \rfloor$ per colour: $\Delta + 1$.

:::world{#world-colouring depth="standard"}
- **Compilers:** variables that are alive at the same time must be in different registers. With 16 registers the graph must be coloured with 16 colours; whatever does not fit goes to memory.
- **Mobile networks:** neighbouring transmitters need different frequencies.
- **Sudoku:** 81 vertices, 9 colours, and some vertices already coloured.
- **Sports leagues:** the match days are an edge colouring of $K_n$.
- **Maps:** the question of 1852 was asked by a student who coloured the counties of England.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-2002-a-4" tests="chi-table" depth="standard"}
:::

:::pyq{id="cse-2004-cs-77" tests="trick-squeeze" depth="standard"}
:::

:::pyq{id="it-2006-cs-25" tests="ex-gr-cubes" depth="standard"}
:::

:::pyq{id="cse-2008-cs-23" tests="trick-planar" depth="standard"}
:::

:::pyq{id="it-2008-it-3" tests="trick-squeeze" depth="standard"}
:::

:::pyq{id="cse-2009-cs-2" tests="bipartite-odd,trap-even" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-3" tests="six-colours" depth="standard"}
:::

:::pyq{id="cse-2018-cs-18" tests="trick-squeeze" depth="standard"}
:::

:::pyq{id="cse-2020-cs-52" tests="vizing,trick-capacity" depth="standard"}
:::

:::pyq{id="cse-2022-cs-40" tests="chi-table,ex-bn-petersen" depth="standard"}
:::

:::pyq{id="cse-2023-cs-45" tests="greedy-facts,trap-delta" depth="standard"}
:::

:::pyq{id="cse-2024-1-cs-41" tests="chi-bounds,trick-false" depth="standard"}
:::

:::pyq{id="cse-2024-2-cs-50" tests="bipartite-odd" depth="standard"}
:::

:::pyq{id="cse-2026-1-cs-45" tests="bipartite-odd,proof-bipartite" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-07-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-07-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Colouring on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| $\chi \le 2$ | bipartite = no odd cycle; test in $\Theta(\lvert V \rvert + \lvert E \rvert)$ |
| Families | $K_n$: $n$; odd cycle 3; odd wheel 4; tree, cube 2 |
| From below | $\omega$, $\frac{n}{\alpha}$ |
| From above | $\Delta + 1$; Brooks: $\Delta$ except $K_n$ and odd cycles |
| Edges | at least $\frac{k(k-1)}{2}$ |
| Greedy | always proper, depends on the order |
| Planar | 4 colours, $\alpha \ge \frac{n}{4}$, cover of $\le \frac{3n}{4}$ |
| Number of colourings | $K_n$, tree, cycle: $(k-1)^n + (-1)^n(k-1)$ |
| Edges coloured | $\Delta$ or $\Delta + 1$; bipartite $\Delta$; $K_n$: $n - 1$ or $n$ |
:::

## Common mistakes

- Believing that $\chi = k$ needs a clique with $k$ vertices.
- Taking the result of greedy for the chromatic number.
- Forgetting the hub of a wheel, or the parity of its rim. The hub always needs a colour of its own.
- Showing a colouring, but no reason why fewer are impossible.
- Mixing up chromatic number (vertices) and chromatic index (edges).
