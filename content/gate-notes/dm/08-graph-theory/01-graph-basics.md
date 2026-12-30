---
id: graph-basics
subject: dm
chapter: graph-theory
title: Graphs, degrees and the handshake lemma
order: 1
prerequisites: [relations]
pyq_topics: [dm/graphs, dm/combinatorics]
est_minutes: 75
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every count, degree sequence, matrix, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_01_graph_basics.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (chapter 10); D. B. West, Introduction to Graph Theory (chapter 1)."
updated: "2026-12-29"
---

At a party with nine people, everybody claims: "I shook hands with exactly three others." You do not know a single one of them, and yet you can say at once that somebody is wrong.
Each handshake is counted by two people, so all the claims together must add up to an even number. Nine times three is 27. This little argument is the first theorem of graph theory, and it answers a surprising number of GATE questions in one line.

:::why{#why-graph-basics depth="quick"}
- **The problem:** Roads between cities, links between web pages, friends in a network, wires between chips. In all of them only one thing matters: **who is joined to whom**.
- **The obvious way:** Draw a map, with real places and curved lines.
- **Where it hurts:** The map is full of details that do not matter, and two maps of the same network look different.
- **The idea:** Keep only the things (vertices) and the pairs that are joined (edges). What you prove about this bare skeleton is true for roads, friends and wires at the same time.
:::

:::terms{#terms-graph-basics depth="quick"}
- **Graph $G = (V, E)$:** a set $V$ of vertices and a set $E$ of edges, each edge joining two vertices.
- **Simple graph:** no edge from a vertex to itself (loop), and at most one edge between two vertices.
- **Adjacent:** joined by an edge. The two are **neighbours**.
- **Degree $\deg(v)$:** how many edges end at $v$. In a simple graph: how many neighbours $v$ has.
- **Isolated vertex:** a vertex of degree 0.
- **$\delta$ and $\Delta$:** the smallest and the largest degree in the graph.
- **Directed graph:** each edge has a direction. Then a vertex has an in-degree and an out-degree.
:::

## Where this fits

- An undirected simple graph is a [relation](lesson:relations) that is symmetric and irreflexive. The matrix of the relation is the matrix of the graph.
- The [next lesson](lesson:isomorphism-complements) asks when two drawings show the same graph.
- [Connectivity](lesson:connectivity), [trees](lesson:trees), [walks](lesson:euler-hamilton), [flat drawings](lesson:planarity), [colours](lesson:colouring) and [matchings](lesson:matching-covers) all start from the degrees you learn to count here.

:::table{#radar title="GATE radar: graphs and degrees" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 22 (1991–2022) |
| Pattern 1 | Sum of degrees = twice the edges: 1994, 1995, 2004, 2008, 2013, 2016, 2017 |
| Pattern 2 | Is this a degree sequence? 2010, 2014 |
| Pattern 3 | Two vertices of equal degree: 1991, 2009 |
| Pattern 4 | How many graphs, how many edges at most: 2001, 2002, 2004, 2014 |
| Pattern 5 | A graph told by a rule: 2000, 2006, 2014 |
| Pattern 6 | The matrix and its powers: 2022, twice |
| What examiners test | the factor 2 of the handshake lemma, and the factor 6 for triangles |
:::

## Degrees and handshakes

:::intuition{#handshake-intuition title="Every edge has two ends" depth="standard"}
Let everybody at the party write down how many hands they shook, and add up the notes. Each handshake appears in **two** notes. So the total is twice the number of handshakes. It does not matter who met whom: the total is even, always.
:::

**Try it: join and cut.** Watch the sum while you add edges one by one.

:::machine{#fig-degrees spec="dm-08-degrees" depth="quick"}
:::

- **All different:** try to give five vertices five different degrees. You will get close, but never there.
- **Three odd ones:** every edge changes two degrees, so odd vertices come and go in pairs.
- **All of degree 3:** possible with six vertices, impossible with five.

:::theorem{#handshake name="The handshake lemma" depth="standard"}
In every graph

$$\sum_{v \in V} \deg(v) = 2\,|E|.$$

So the number of vertices of **odd** degree is even. In a directed graph the sum of all in-degrees and the sum of all out-degrees are each equal to $|E|$.
:::

:::proof{#proof-handshake of="the handshake lemma" depth="standard"}
**Idea first:** count the ends of the edges in two ways.

- Each edge has two ends. So there are $2|E|$ ends.
- At the vertex $v$ exactly $\deg(v)$ ends meet. So there are $\sum \deg(v)$ ends.
- Hence the sum is even. Leave out the even degrees: the sum of the odd degrees is still even. A sum of odd numbers is even only if there is an even number of them.
:::

:::theorem{#degree-bounds name="Bounds for the number of edges" depth="standard"}
With $n$ vertices, smallest degree $\delta$ and largest degree $\Delta$:

$$\frac{n\,\delta}{2} \le |E| \le \frac{n\,\Delta}{2}.$$

If every vertex has the same degree $d$ (the graph is **$d$-regular**), then $|E| = \frac{nd}{2}$, so $n$ and $d$ cannot both be odd.
:::

:::theorem{#same-degree name="Two of the same degree" depth="standard"}
Every simple graph with at least two vertices has two vertices of the same degree.
:::

:::proof{#proof-same-degree of="two of the same degree" depth="standard"}
**Idea first:** there are fewer possible degrees than vertices.

- The degree of a vertex is one of $0, 1, \dots, n - 1$. These are $n$ values for $n$ vertices.
- But 0 and $n - 1$ cannot both occur: a vertex of degree $n - 1$ is joined to everybody, also to the one that claims degree 0.
- So at most $n - 1$ values are used by $n$ vertices. By the pigeonhole principle two vertices share one.
:::

:::trick{#trick-handshake title="Turn the story into one equation" depth="standard"}
Whenever a question names some degrees and a number of edges, write down $\sum \deg = 2|E|$ and nothing else.

**Example (2004):** 27 edges, 6 vertices of degree 2, 3 of degree 4, the rest of degree 3. $6 \cdot 2 + 3 \cdot 4 + 3x = 54$ gives $x = 10$. The question asks for **all** vertices: $6 + 3 + 10 = 19$.

**When it fails:** if the question says "at least degree 3", the equation becomes an inequality: $3n \le 2|E|$. That is 2017: $3n \le 50$, so $n \le 16$.
:::

:::trap{#trap-odd title="What the lemma does not say" depth="quick"}
"The number of odd vertices is even" speaks about the **whole** graph. If a question looks at a part of the vertices, all you know is that the rest must repair the parity. In 2016 nine compounds of a set of 23 have degree 3: nine odd ones, so among the other 14 there is **at least one** odd one. Not all of them, and not none.
:::

## Worked examples: handshakes

::::example{#ex-hs-party level="easy" title="The party" depth="quick"}
Can nine people each shake hands with exactly three others? Can ten?

:::step{why="Nine people."}
$9 \cdot 3 = 27$ is odd, but it should be $2|E|$.
:::

:::step{why="Ten people."}
$10 \cdot 3 = 30$, so 15 handshakes. Put ten people in a ring; each one shakes hands with both neighbours and with the person opposite.
:::

:::answer
Nine cannot, ten can.
:::
::::

::::example{#ex-hs-mixed level="medium" title="Find the missing vertices" depth="standard"}
A graph has 21 edges, 7 vertices of degree 1, 3 of degree 2, 7 of degree 3, and all others have degree 4. How many vertices does it have?

:::step{why="The sum so far."}
$7 \cdot 1 + 3 \cdot 2 + 7 \cdot 3 = 34$.
:::

:::step{why="The sum must be."}
$2 \cdot 21 = 42$.
:::

:::step{why="What is missing."}
8, from vertices of degree 4: two of them.
:::

:::answer
$7 + 3 + 7 + 2 = 19$.
:::
::::

::::example{#ex-hs-atleast level="gate" title="As many vertices as possible" depth="standard"}
A simple graph has 35 edges and every vertex has degree at least 4. What is the largest possible number of vertices?

:::step{why="Write the lemma as an inequality."}
$4n \le \sum \deg = 70$.
:::

:::step{why="So $n \le 17.5$."}
$n \le 17$.
:::

:::step{why="Is 17 reached?"}
Four edges at each vertex use $68$ of the 70 ends. Take a 4-regular graph with 17 vertices and 34 edges and add one edge.
:::

:::answer
17.
:::
::::

::::example{#ex-hs-newvertex level="gate" title="One more guest" depth="standard"}
Somebody joins a graph $G$: a new vertex $v$, adjacent to every vertex of odd degree and to no other. What are the degrees now?

:::step{why="An old vertex of odd degree."}
It gains one: even.
:::

:::step{why="An old vertex of even degree."}
Unchanged: even.
:::

:::step{why="The new vertex $v$."}
Its degree is the number of odd vertices, which is even by the lemma.
:::

:::answer
All degrees are even. That is exactly the condition for a walk that uses every edge once, so the answer to 2008 is "Euler", if you read the question as it is meant (the graph being connected).
:::
::::

**Recap.** Sum of degrees $= 2|E|$. Odd vertices come in pairs. Two vertices always share a degree.

## Famous graphs, and how many graphs there are

:::intuition{#choose-intuition title="A graph is a list of yes and no" depth="standard"}
Write down all pairs of vertices. There are $\binom{n}{2}$ of them. For each pair you say yes (edge) or no (no edge). That is all a simple graph is: one long list of yes and no. So counting graphs means counting such lists, and "a graph with $k$ edges" means a list with $k$ times yes.
:::

:::table{#famous title="The graphs with a name" depth="quick"}
| Graph | Vertices | Edges | Degrees |
|:--|:--|:--|:--|
| complete graph $K_n$ | $n$ | $\binom{n}{2}$ | all $n - 1$ |
| cycle $C_n$ | $n$ | $n$ | all 2 |
| path $P_n$ | $n$ | $n - 1$ | two ends of degree 1, the rest 2 |
| wheel $W_n$ (rim of $n$, one hub) | $n + 1$ | $2n$ | rim 3, hub $n$ |
| complete bipartite $K_{m,n}$ | $m + n$ | $mn$ | $n$ and $m$ |
| cube $Q_n$ (bit strings, one bit apart) | $2^n$ | $n \cdot 2^{n - 1}$ | all $n$ |
| Petersen graph | 10 | 15 | all 3 |
:::

:::definition{#bipartite-def term="Bipartite graph" depth="quick"}
A graph is **bipartite** if its vertices can be put into two groups so that every edge goes from one group to the other. No edge stays inside a group.
:::

:::theorem{#count-graphs name="Counting graphs" depth="standard"}
On $n$ **labelled** vertices there are $2^{\binom{n}{2}}$ simple graphs, and $\binom{\binom{n}{2}}{k}$ of them have exactly $k$ edges.
:::

:::theorem{#bipartite-max name="The most edges without mixing" depth="standard"}
A bipartite graph with $n$ vertices has at most $\left\lfloor \frac{n^2}{4} \right\rfloor$ edges.
:::

:::proof{#proof-bipartite-max of="the most edges without mixing" depth="standard"}
**Idea first:** two groups of equal size give the largest product.

- Let the groups have $a$ and $n - a$ vertices. Then there are at most $a(n - a)$ edges.
- $a(n - a) = \frac{n^2}{4} - \left(a - \frac{n}{2}\right)^2$. The square is never negative, so the product is at most $\frac{n^2}{4}$.
- For even $n$ take $a = \frac{n}{2}$. For odd $n$ take $a = \frac{n - 1}{2}$ and get $\frac{n^2 - 1}{4}$, which is $\frac{n^2}{4}$ rounded down.
:::

:::trick{#trick-atleast title="Many edges = few holes" depth="standard"}
"At least $\binom{n}{2} - r$ edges" is hard to sum from below. Count the **missing** edges instead: at most $r$ of them.

**Example (2004):** at least $\frac{n^2 - 3n}{2}$ edges. The full number is $\frac{n^2 - n}{2}$, so at most $n$ edges are missing. The count is $\sum_{k=0}^{n} \binom{(n^2 - n)/2}{k}$.

**When it fails:** never, since $\binom{N}{k} = \binom{N}{N - k}$. But write the sum with the right upper end: it is the number of holes, not of edges.
:::

:::trap{#trap-labelled title="Labelled or not?" depth="quick"}
$2^{\binom{n}{2}}$ counts graphs on named vertices. If the vertices have no names, many of these look alike, and there are far fewer: with 3 vertices 8 labelled graphs, but only 4 different shapes. Words like "distinct vertices", "given set $V = \{v_1, \dots\}$" and "labelled" mean: names count.
:::

## Worked examples: counting

::::example{#ex-ct-wheel level="easy" title="Edges of a wheel and a cube" depth="quick"}
How many edges do $W_7$ (a rim of 7) and $Q_4$ have?

:::step{why="$W_7$: 7 on the rim, 7 spokes."}
14.
:::

:::step{why="$Q_4$: 16 vertices of degree 4."}
$\frac{16 \cdot 4}{2} = 32$.
:::

:::answer
14 and 32.
:::
::::

::::example{#ex-ct-exact level="medium" title="Exactly five edges" depth="standard"}
How many simple graphs on the vertices $1, \dots, 5$ have exactly 5 edges? How many have at least 8?

- There are $\binom{5}{2} = 10$ pairs.

:::step{why="Exactly five edges."}
$\binom{10}{5} = 252$.
:::

:::step{why="At least 8 edges means at most 2 holes."}
$\binom{10}{0} + \binom{10}{1} + \binom{10}{2} = 1 + 10 + 45$.
:::

:::answer
252 and 56.
:::
::::

::::example{#ex-ct-regular level="gate" title="Every vertex even" depth="standard"}
How many simple graphs on $n$ labelled vertices have only even degrees?

:::step{why="Choose the edges among the first $n - 1$ vertices freely."}
$2^{\binom{n-1}{2}}$ ways.
:::

:::step{why="Now the last vertex must repair the parity."}
It has to be joined to exactly the vertices of odd degree: one way.
:::

:::step{why="Is its own degree even?"}
Yes, because the number of odd vertices is even.
:::

:::answer
$2^{\binom{n-1}{2}}$. For $n = 4$ that is 8.
:::
::::

::::example{#ex-ct-board level="gate" title="The king's board" depth="standard"}
The vertices are the squares of an $8 \times 8$ board. Two are adjacent when a king can move from one to the other. How many edges are there?

:::step{why="Sideways."}
$8 \cdot 7 = 56$.
:::

:::step{why="Up and down."}
56 again.
:::

:::step{why="Along the two diagonals."}
$2 \cdot 7 \cdot 7 = 98$.
:::

:::answer
210. The same count with 12 instead of 8 answers 2014: $2 \cdot 132 + 2 \cdot 121 = 506$.
:::
::::

**Recap.** Pairs first: $\binom{n}{2}$. Then yes or no for each. Bipartite: at most $n^2/4$. Many edges: count holes.

## Which lists are degree sequences?

:::intuition{#havel-intuition title="Serve the hungriest first" depth="standard"}
Each vertex tells you how many neighbours it wants. Take the one that wants the most, say $d$. Whom should it get? The $d$ others that also want the most: they have the most to give away, and nobody is hurt by it. Cross out the first, lower the others by one, and start again. If at the end all wants are zero, you have built the graph. If somebody wants more than there are, no graph exists.
:::

**Try it: step by step.** The graph grows on the left while the numbers shrink.

:::machine{#fig-havel spec="dm-08-havel" depth="quick"}
:::

- **2010: II:** follow it until a 3 finds only one partner.
- **2010: IV:** you see it before the first step: 8 neighbours among 7 others.
- Change a degree with + and −, and see which lists survive.

:::theorem{#havel-hakimi name="Havel and Hakimi" depth="standard"}
Let $d_1 \ge d_2 \ge \dots \ge d_n$. Take $d_1$ away and lower the next $d_1$ numbers by one. The old list is the degree sequence of a simple graph (it is **graphic**) exactly if the new list is.
:::

:::proof{#proof-havel of="Havel and Hakimi" depth="standard"}
**Idea first:** if a graph exists, then one exists in which the first vertex is joined to the hungriest.

- From new to old: add a vertex and join it to the vertices that were lowered.
- From old to new: take a graph with the old degrees. Suppose the first vertex $a$ is joined to $x$, but not to $y$, although $\deg(y) \ge \deg(x)$.
- $y$ has a neighbour $z$ that is not a neighbour of $x$. Otherwise $x$, which has $a$ in addition, would have more neighbours than $y$.
- Swap: take out $ax$ and $yz$, put in $ay$ and $xz$. No degree has changed, and $a$ now has the hungrier neighbour.
- Repeat until $a$ is joined to the next $d_1$ vertices. Then delete $a$.
:::

:::trick{#trick-quick title="Three looks before you calculate" depth="standard"}
1. **Sum odd?** Not graphic.
2. **Largest number $\ge$ how many vertices there are?** Not graphic: too few neighbours.
3. **Count the zeros and ones against the large numbers.** If $k$ vertices want nearly everybody, each small one gets at least $k$ edges.

**Example (2014):** $(3, 3, 3, 1, 0, 0)$. The two zeros are out of the game, so four vertices are left, three of them with degree 3. The vertex with degree 1 would need all three. Not graphic.

**When it fails:** the three looks only say "no". For a "yes" run the steps to the end, as for list I and III in 2010.
:::

:::trap{#trap-sort title="Sort again" depth="quick"}
After each step the list must be sorted again. $4, 4, 3, 1, 1, 1$ becomes $3, 2, 0, 0, 1$. If you go on without sorting, you subtract from the zeros and get a wrong "no" or a wrong "yes".
:::

## Worked examples: degree sequences

::::example{#ex-dq-first level="easy" title="One run" depth="quick"}
Is $(4, 3, 3, 2, 2)$ a degree sequence?

:::step{why="Take 4 away, lower the next four."}
$2, 2, 1, 1$.
:::

:::step{why="Take 2 away, lower two."}
$1, 0, 1$, sorted $1, 1, 0$.
:::

:::step{why="Take 1 away, lower one."}
$0, 0$.
:::

:::answer
Yes, with $\frac{14}{2} = 7$ edges.
:::
::::

::::example{#ex-dq-second level="medium" title="The sum is even, and yet" depth="standard"}
Is $(5, 5, 4, 3, 2, 1)$ a degree sequence?

- The sum is 20, so the first look says nothing.

:::step{why="Take 5 away."}
$4, 3, 2, 1, 0$.
:::

:::step{why="Now 4 needs four partners."}
Only three others want any.
:::

:::answer
No. An even sum is necessary, but not enough.
:::
::::

::::example{#ex-dq-missing level="gate" title="Fill in the gap" depth="standard"}
For which values of $x$ is $(5, 4, 3, 3, 2, x)$ with $0 \le x \le 5$, in some order, a degree sequence?

:::step{why="Parity."}
$17 + x$ must be even, so $x \in \{1, 3, 5\}$.
:::

:::step{why="$x = 1$: $5, 4, 3, 3, 2, 1$."}
$3, 2, 2, 1, 0$, then $1, 1, 0, 0$. Yes.
:::

:::step{why="$x = 3$: $5, 4, 3, 3, 3, 2$."}
$3, 2, 2, 2, 1$, then $1, 1, 1, 1$. Yes.
:::

:::step{why="$x = 5$: $5, 5, 4, 3, 3, 2$."}
$4, 3, 2, 2, 1$, then $2, 1, 1, 0$, then $0, 0, 0$. Yes.
:::

:::answer
$x = 1$, $3$ or $5$.
:::
::::

::::example{#ex-dq-regular level="gate" title="All degrees equal" depth="standard"}
For which $n$ is there a simple graph in which all $n$ vertices have degree 4?

:::step{why="Each vertex needs 4 others."}
$n \ge 5$.
:::

:::step{why="The sum $4n$ is even."}
No condition.
:::

:::step{why="Build it: put the vertices in a ring and join each with the next two on both sides."}
Works for all $n \ge 5$.
:::

:::answer
All $n \ge 5$. For degree 3 also $n$ must be even.
:::
::::

**Recap.** Largest first, lower the next ones, sort again. Zeros at the end mean yes.

## Graphs by a rule, and graphs as a matrix

:::intuition{#rule-intuition title="Ask one vertex, not the picture" depth="standard"}
"Vertices are all subsets of $\{1, \dots, n\}$, adjacent if they share exactly two elements." Nobody can draw that for $n = 100$. You do not have to. Take **one** vertex, a set of size $k$, and ask: who are my neighbours? Building a neighbour is a counting job: which two elements do we share, and what may the neighbour have besides?
:::

**Try it: tap a set.**

:::machine{#fig-rules spec="dm-08-rules" depth="quick"}
:::

- **2006:** the sets with fewer than two elements stay alone. There are $n + 1$ of them.
- **2000:** every vertex has the same number of neighbours: one for each pair of elements that you toggle.
- **2014:** corners have 3 neighbours, borders 5, the inside 8.

:::trick{#trick-rule title="Neighbours of a set of size k" depth="standard"}
- "Differ in exactly 2 elements": choose the 2 elements that change. Degree $\binom{n}{2}$, for **every** vertex (2000).
- "Share exactly 2 elements": choose the 2 common ones inside, and anything outside. Degree $\binom{k}{2} \cdot 2^{n-k}$ (2006).

To find the largest degree, compare neighbours in $k$: $\frac{k(k-1)}{2} 2^{n-k}$ is $2^{n-2}$ for $k = 2$, $3 \cdot 2^{n-3}$ for $k = 3$ **and** for $k = 4$, and smaller afterwards.

**When it fails:** a set of size 2 shares exactly two elements with itself. In the count for $k = 2$ take that one away.
:::

:::definition{#matrix-def term="Adjacency matrix" depth="quick"}
For vertices $v_1, \dots, v_n$ the matrix $A$ has $A_{ij} = 1$ if $v_i$ and $v_j$ are adjacent, and 0 otherwise. For a simple graph $A$ is symmetric and its diagonal is 0. The row sum is the degree.
:::

**Try it: every number is a number of walks.**

:::machine{#fig-powers spec="dm-08-powers" depth="quick"}
:::

- Tap a number in $A^2$ or $A^3$ and see all its walks one by one.
- The diagonal of $A^2$ shows the degrees: out along an edge, and back.
- **Two pieces:** the zeros between the pieces stay, whatever the power.

:::theorem{#walks name="Powers count walks" depth="standard"}
$(A^k)_{ij}$ is the number of walks with $k$ steps from $v_i$ to $v_j$. Edges and vertices may repeat. So

- $(A^2)_{ii} = \deg(v_i)$, and the trace of $A^2$ is $2|E|$;
- the trace of $A^3$ is $6$ times the number of triangles.
:::

:::proof{#proof-walks of="powers count walks" depth="standard"}
**Idea first:** the last step comes from some neighbour.

- For $k = 1$ it is the definition.
- A walk of $k + 1$ steps from $i$ to $j$ is a walk of $k$ steps to some $m$, then the edge $mj$. So the number is $\sum_m (A^k)_{im} A_{mj}$, and this is how the product $A^k A$ is defined.
- A closed walk of 3 steps goes round a triangle. Each triangle is counted from 3 starting points in 2 directions.
:::

:::viz{#viz-walks spec="walks-by-matrix" mode="animate" depth="standard"}
:::

:::trap{#trap-connected title="The power of a connected graph" depth="quick"}
"If $G$ is connected, $A^{n-1} + I$ has no zero" sounds right and is wrong (2022). $A^{n-1}$ counts walks of **exactly** $n - 1$ steps. On the path $P_3$ you cannot go from an end to the middle in 2 steps. What is right: $(A + I)^{n-1}$ has no zero, because there you may stand still.
:::

:::intuition{#random-intuition title="Average without a picture" depth="standard"}
In a random graph you cannot say how many triangles there are. But the **average** is easy: go through all triples of vertices, and add up the chance that this triple is a triangle. The triples influence each other, and still their averages simply add.
:::

::::check{#check-random title="Quick check" depth="quick"}
In a random graph on 8 vertices each edge is there with probability $\frac12$. How many triangles do you expect?

:::answer
There are $\binom{8}{3} = 56$ triples, each needs three edges: $\left(\frac12\right)^3 = \frac18$. So $56 \cdot \frac18 = 7$. This is 2013. "Cycles of length 3" are triangles; do not multiply by 6, a cycle has no start and no direction here.
:::
::::

## Worked examples: rules and matrices

::::example{#ex-rm-coprime level="easy" title="Numbers as vertices" depth="quick"}
The vertices are $2, 3, 4, 5, 6$. Two are adjacent if they share no factor above 1. Find the degrees and the number of edges.

:::step{why="2: 3, 5."}
Degree 2. The same for 4.
:::

:::step{why="3: 2, 4, 5."}
Degree 3.
:::

:::step{why="5: everyone."}
Degree 4.
:::

:::step{why="6: only 5."}
Degree 1.
:::

:::answer
Degrees $2, 3, 2, 4, 1$ with sum 12, so 6 edges.
:::
::::

::::example{#ex-rm-trace level="medium" title="Read the traces" depth="standard"}
$A$ is the matrix of a simple graph with trace of $A^2$ equal to 18 and trace of $A^3$ equal to 24. How many edges and triangles are there?

:::step{why="Edges."}
$18 = 2|E|$, so 9.
:::

:::step{why="Triangles."}
$24 = 6t$, so 4.
:::

:::answer
9 edges and 4 triangles.
:::
::::

::::example{#ex-rm-disjoint level="gate" title="Sets that avoid each other" depth="standard"}
The vertices are the 2-element subsets of $\{1, 2, 3, 4, 5\}$, adjacent if they are disjoint. Find the number of vertices, the degree and the number of edges.

:::step{why="Vertices."}
$\binom{5}{2} = 10$.
:::

:::step{why="Neighbours of $\{1, 2\}$: pairs from $\{3, 4, 5\}$."}
3.
:::

:::step{why="Edges."}
$\frac{10 \cdot 3}{2} = 15$.
:::

:::answer
10, 3 and 15: this is the Petersen graph.
:::
::::

::::example{#ex-rm-expected level="gate" title="Expected number of isolated vertices" depth="standard"}
In a random graph on 5 vertices every edge is there with probability $\frac12$. What is the expected number of vertices of degree 0?

:::step{why="One vertex is isolated if all 4 possible edges are missing."}
$\left(\frac12\right)^4 = \frac{1}{16}$.
:::

:::step{why="Add up over the 5 vertices."}
$5 \cdot \frac{1}{16}$.
:::

:::answer
$\frac{5}{16} \approx 0.31$.
:::
::::

**Recap.** For a rule, count the neighbours of one vertex. For a matrix, powers count walks: $A^2$ gives degrees, $A^3$ gives triangles times 6.

:::world{#world-graph-basics depth="standard"}
- **Search engines:** web pages are vertices, links are directed edges. The first ranking of Google was built from the matrix of this graph.
- **Social networks:** "people you may know" are the pairs with a large number in $A^2$: many common friends.
- **Navigation:** crossings are vertices and streets are edges, with a length on each.
- **Compilers:** which variable is alive at the same time as which other one is a graph; its colours are the registers.
- **Chemistry:** atoms are vertices, bonds are edges, and the degree is the valency. The word "graph" comes from there.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1991-b-16-b" tests="same-degree,proof-same-degree" depth="standard"}
:::

:::pyq{id="cse-1994-a-2-5" tests="degree-bounds" depth="standard"}
:::

:::pyq{id="cse-1995-b-72" tests="handshake,proof-handshake" depth="standard"}
:::

:::pyq{id="cse-2000-b-6-a" tests="trick-rule" depth="standard"}
:::

:::pyq{id="cse-2001-a-40" tests="count-graphs" depth="standard"}
:::

:::pyq{id="cse-2002-a-25" tests="famous" depth="standard"}
:::

:::pyq{id="cse-2004-cs-79" tests="trick-atleast" depth="standard"}
:::

:::pyq{id="it-2004-it-37" tests="trick-handshake" depth="standard"}
:::

:::pyq{id="cse-2006-cs-71" tests="trick-rule,rule-intuition" depth="standard"}
:::

:::pyq{id="cse-2006-cs-72" tests="trick-rule" depth="standard"}
:::

:::pyq{id="it-2008-it-27" tests="ex-hs-newvertex" depth="standard"}
:::

:::pyq{id="cse-2009-cs-3" tests="same-degree" depth="standard"}
:::

:::pyq{id="cse-2010-cs-28" tests="havel-hakimi,trick-quick" depth="standard"}
:::

:::pyq{id="cse-2013-cs-24" tests="random-intuition,check-random" depth="standard"}
:::

:::pyq{id="cse-2013-cs-25" tests="handshake" depth="standard"}
:::

:::pyq{id="cse-2014-1-cs-51" tests="ex-ct-board" depth="standard"}
:::

:::pyq{id="cse-2014-1-cs-52" tests="trick-quick" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-3" tests="bipartite-max" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-28" tests="trap-odd" depth="standard"}
:::

:::pyq{id="cse-2017-2-cs-23" tests="trick-handshake,ex-hs-atleast" depth="standard"}
:::

:::pyq{id="cse-2022-cs-27" tests="walks" depth="standard"}
:::

:::pyq{id="cse-2022-cs-42" tests="walks,trap-connected" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-01-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-01-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Graphs and degrees on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Handshake lemma | $\sum \deg(v) = 2\lvert E \rvert$; the number of odd vertices is even |
| $d$-regular | $\lvert E \rvert = \frac{nd}{2}$ |
| Same degree | two vertices always share one |
| Most edges | $\binom{n}{2}$; bipartite $\lfloor n^2/4 \rfloor$ |
| Labelled graphs | $2^{\binom{n}{2}}$; with $k$ edges $\binom{\binom{n}{2}}{k}$ |
| Degree sequence | take the largest, lower the next ones, sort again |
| Subsets that share 2 | degree $\binom{k}{2} 2^{n-k}$ for a set of size $k$ |
| Matrix | $(A^k)_{ij}$ counts walks of $k$ steps; trace of $A^2$ is $2\lvert E \rvert$, of $A^3$ is 6 · triangles |
| Expected number | add up the chances |
:::

## Common mistakes

- Forgetting the 2: the sum of the degrees is **twice** the number of edges.
- Answering with the number of missing vertices instead of all vertices.
- Taking an even sum as proof that a graph exists.
- Not sorting again in the steps of Havel and Hakimi.
- Dividing the trace of $A^3$ by 3 instead of 6.
- Counting shapes when the vertices have names.
