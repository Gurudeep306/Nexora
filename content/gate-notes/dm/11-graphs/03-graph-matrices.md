---
id: graph-matrices
subject: dm
chapter: graphs
title: Graphs as matrices
order: 3
prerequisites: [degrees]
pyq_topics: [dm/graphs]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dm/ch11_lessons.py, ch11_tricks.py and ch11_practice.py."
  - "PYQs: src/gate/questions.json (dm/graphs); every key derived again in _checks/dm/ch11_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 10, and West, Introduction to Graph Theory, chapter 1."
updated: "2026-12-23"
---

A matrix can hold a whole graph. Its rows show the degrees at once. Multiply it by itself and it counts walks and
triangles, so you can answer questions about $A^2$ and $A^3$ **without multiplying anything**.

## Read the graph off its matrix

**Spot it:** a square of 0s and 1s, or “the sum of all elements of $A$”.

Each edge writes its 1s into the matrix.

:::machine{#fig-matrix spec="dm-11-matrix" depth="quick"}
:::

:::definition{#adjacency-def term="Adjacency matrix" depth="quick"}
Number the vertices $1$ to $n$. The entry $A_{ij}$ is 1 when $i$ and $j$ are joined, else 0.
:::

**Rule:** for a simple graph $A$ is symmetric with zeros on the diagonal. A **row sum is a degree**, and all entries
together give $2m$. Other names move a row together with its column: the row sums only change places.

::::example{#ex-rows level="medium" title="From five rows to the graph" depth="quick"}
The rows of $A$ are 01100, 10100, 11010, 00101 and 00010. How many edges are there, and is there a triangle?

:::step{why="A row sum is the degree of that vertex."}
2, 2, 3, 2, 1. The sum is 10, so there are 5 edges.
:::

:::step{why="A triangle needs two neighbours of one vertex that are joined to each other."}
Row 1: neighbours 2 and 3. Row 2 has a 1 in column 3.
:::

:::answer
**5 edges**, and 1, 2, 3 form a triangle.
:::
::::

:::trick{#trick-ones title="Count the 1s, then halve" depth="quick"}
For “how many edges?” count the 1s in the whole matrix and halve them. No need to draw the graph.

- **Works when:** the graph is undirected and has no loops.
- **Fails when:** edges have directions. Then each arrow writes a single 1, and you must not halve.
- **Example:** twelve 1s in a symmetric matrix with zero diagonal: 6 edges.
:::

:::trick{#trick-three-graphs title="Test claims on three small graphs" depth="quick"}
For “which properties hold?” try the path abc, two separate edges, and a triangle beside a lonely vertex.

- **Works when:** a claim is false: one of them often breaks it.
- **Fails when:** all three agree with a claim. They then prove nothing, so find a reason.
- **Example:** “no zero row, so connected”: two separate edges say no.
:::

::::example{#ex-directed view="row" level="easy" title="With arrows" adds="a row sum is the out-degree, a column sum the in-degree" depth="quick"}
A directed graph has the arrows ab, bc, ca and ad. How many 1s are in its matrix, and what do row a and column a add up to?

:::step{why="The row is where the arrow starts, the column where it ends."}
Row a has 1s for ab and ad. Column a has a 1 for ca.
:::

:::answer
**4** ones, one for each arrow. Row a gives 2 (out), column a gives 1 (in).
:::

:::machine{#fig-directed spec="dm-11-ex-directed" depth="quick"}
:::
::::

::::example{#ex-incidence view="row" level="medium" title="Vertices against edges" adds="in the incidence matrix every column has two 1s" depth="quick"}
The **incidence matrix** has a row for each vertex and a column for each edge. It has 6 rows and 9 columns. How many 1s has it?

:::step{why="A column belongs to one edge, and an edge has two ends."}
Every column has exactly two 1s.
:::

:::answer
$2 \times 9 = 18$. A row sum is again a degree: counting the 1s by rows and by columns proves the handshake lemma.
:::

:::machine{#fig-incidence spec="dm-11-ex-incidence" depth="quick"}
:::
::::

::::example{#ex-relabel view="row" level="gate" title="One path, how many matrices?" adds="n! orders, but a symmetric order gives the same matrix" depth="quick"}
How many different adjacency matrices can a path on 4 vertices have?

:::step{why="Put the vertices in any order: that is one matrix for each order."}
$4! = 24$ orders.
:::

:::step{why="Reading the path from its other end gives the same matrix again."}
Every matrix comes from exactly 2 orders.
:::

:::answer
$24 \div 2 = 12$.
:::

:::machine{#fig-relabel spec="dm-11-ex-relabel" depth="quick"}
:::
::::

:::practice{id="nx-dm-11-03-q01" view="row" title="Which matrix statements hold?" depth="quick"}
:::
:::practice{id="nx-dm-11-03-q02" view="row" title="Ones in an incidence matrix" depth="quick"}
:::

## Walks and triangles in the powers

**Spot it:** $A^2$, $A^3$, “the trace of”, “number of 3-cycles”, “walks of length $k$”.

Entry $(b, d)$ of $A^2$ adds up $A_{bx} A_{xd}$. A term is 1 when $x$ is joined to both.

:::machine{#fig-square spec="dm-11-square" depth="quick"}
:::

:::definition{#walk-def term="Walk" depth="quick"}
A **walk** of length $k$ takes $k$ steps along edges. It may turn round and repeat.
:::

**Rule:** $(A^k)_{ij}$ is the number of walks of length $k$ from $i$ to $j$.

- $(A^2)_{ii} = \deg(i)$, and $(A^2)_{ij}$ counts the common neighbours of $i$ and $j$.
- $(A^3)_{ii}$ is twice the triangles through $i$.

Three starts, two directions: **six** walks for each triangle.

:::machine{#fig-closed spec="dm-11-closed" depth="quick"}
:::

::::example{#ex-look level="medium" title="Entries of A² by looking" depth="quick"}
The edges are ab, bc, cd, da and ac. Find $(A^2)_{bd}$, $(A^2)_{aa}$ and $(A^2)_{ab}$.

:::step{why="Two different letters: count the vertices joined to both."}
b and d share a and c: 2. a and b share only c: 1.
:::

:::step{why="The same letter twice: go to a neighbour and come back."}
a has the neighbours b, c and d: 3.
:::

:::answer
**2, 3 and 1.**
:::
::::

Your turn.

:::machine{#fig-entries spec="dm-11-entries" depth="quick"}
:::

:::trick{#trick-six title="Triangles: trace of A³ over 6" depth="quick"}
Forget which number to divide by? Test it on one triangle: each vertex has 2 closed walks of length 3, so the trace is 6, for one triangle.

- **Works when:** the graph is simple and undirected.
- **Fails when:** edges have directions: a triangle of arrows has trace 3. For 4-cycles the trace of $A^4$ also counts walks that turn round.
- **Example:** the trace of $A^3$ is 24: 4 triangles.
:::

:::trick{#trick-square-sums title="Two sums of A² without A²" depth="quick"}
The trace of $A^2$ is the sum of degrees, $2m$. The sum of **all** entries of $A^2$ is the sum of the **squared** degrees.

- **Works when:** the graph is simple. A walk of length 2 is a middle vertex with two choices of a neighbour.
- **Fails when:** you use it for $A^3$. There the sum also depends on who is joined to whom.
- **Example:** degrees 3, 2, 2, 1: the trace is 8, the full sum $9 + 4 + 4 + 1 = 18$.
:::

::::example{#ex-walks-path view="row" level="easy" title="Walks may turn round" adds="a walk is not a path, so entries can be larger than expected" depth="quick"}
On the path a, b, c, d: how many walks of length 3 go from a to b, from a to c and from a to d?

:::step{why="The first step is always to b. Then two steps are left."}
To b: abab and abcb. To d: abcd.
:::

:::step{why="Each step moves one place along the path. After 3 steps you are an odd distance away."}
To c, at distance 2: none.
:::

:::answer
**2, 0 and 1.** Only one of these three walks is a path.
:::

:::machine{#fig-walks-path spec="dm-11-ex-walks-path" depth="quick"}
:::
::::

::::example{#ex-common view="row" level="medium" title="Common neighbours in K₂,₃" adds="on one side of a bipartite graph everybody shares, across nobody does" depth="quick"}
a and b are each joined to c, d and e. Find $(A^2)_{ab}$, $(A^2)_{cd}$ and $(A^2)_{ac}$.

:::step{why="Count the vertices joined to both."}
a, b share c, d, e. c, d share a, b. a and c share nobody.
:::

:::answer
**3, 2 and 0.** After two steps you are back on your own side.
:::

:::machine{#fig-common spec="dm-11-ex-common" depth="quick"}
:::
::::

::::example{#ex-walks-zero view="row" level="medium" title="Connected, and still a zero" adds="exactly k steps is not the same as at most k steps" depth="quick"}
A connected graph has 3 vertices. Can $A^{2}$ have a zero outside the diagonal?

:::step{why="Try the path a, b, c. Two steps from a lead back to a or on to c."}
$(A^2)_{ab} = 0$.
:::

:::answer
Yes. To allow **at most** $n - 1$ steps, use $(A + I)^{n-1}$: a vertex may then wait. It has no zero exactly when the graph is connected.
:::

:::machine{#fig-walks-zero spec="dm-11-ex-walks-zero" depth="quick"}
:::
::::

::::example{#ex-trace-k4 view="row" level="gate" title="The trace for K₄ and for a bowtie" adds="get a trace from the triangles, not the other way round" depth="quick"}
What is the trace of $A^3$ for $K_4$, and for two triangles that share one vertex?

:::step{why="In a complete graph any three vertices form a triangle."}
$K_4$: $\binom{4}{3} = 4$ triangles, so $4 \times 6 = 24$.
:::

:::step{why="Sharing a vertex creates no new triangle."}
Bowtie: 2 triangles, so 12.
:::

:::answer
**24 and 12.**
:::

:::machine{#fig-trace-k4 spec="dm-11-ex-trace-k4" depth="quick"}
:::
::::

::::example{#ex-k4-walks view="row" level="gate" title="Three steps in K₄" adds="get A³ from A² by asking where the first step goes" depth="quick"}
How many walks of length 3 lead from a to b in $K_4$?

:::step{why="First two steps: two vertices of K₄ share the other two, and a vertex has 3 neighbours."}
$A^2$ has 3 on the diagonal and 2 elsewhere.
:::

:::step{why="The first step goes to b, c or d. Two more steps must end at b."}
From b: 3. From c: 2. From d: 2.
:::

:::answer
$3 + 2 + 2 = 7$.
:::
::::

:::proof{#proof-walks of="fig-square" depth="deep"}
Why does $A^k$ count walks? For $k = 1$ an entry is 1 exactly when one step is possible. Suppose the claim holds for $k$.
A walk of $k + 1$ steps from $i$ to $j$ is a walk of $k$ steps to some $x$ and then the edge $xj$. Adding over all $x$
gives $\sum_x (A^k)_{ix} A_{xj}$. That is the entry $(i, j)$ of $A^{k+1}$.
:::

:::pyq{id="cse-2022-cs-27" view="row" title="Number of 3-cycles from a trace" tests="fig-closed,trick-six" depth="quick"}
:::
:::pyq{id="cse-2022-cs-42" view="row" title="Properties of the adjacency matrix" tests="fig-square,ex-walks-zero,trick-three-graphs" depth="quick"}
:::
:::practice{id="nx-dm-11-03-q03" view="row" title="Trace of A² and of A³" depth="quick"}
:::
:::practice{id="nx-dm-11-03-q04" view="row" title="Sum of all entries of A²" depth="quick"}
:::
:::practice{id="nx-dm-11-03-q05" view="row" title="Four claims about powers" depth="quick"}
:::

:::summary{#sum-matrices title="On one screen" depth="quick"}
- Undirected: $A$ is symmetric, a row sum is a degree, all entries add up to $2m$.
- Directed: a row sum is an out-degree, a column sum an in-degree, all entries add up to $m$.
- Incidence matrix: two 1s in every column.
- $(A^k)_{ij}$ counts **walks** of length exactly $k$, not paths.
- $(A^2)_{ii} = \deg(i)$; $(A^2)_{ij}$ counts common neighbours.
- Triangles $=$ trace of $A^3$ divided by 6.
- Connected exactly when $(A + I)^{n-1}$ has no zero.
:::

Next: [Same graph or not: isomorphism and complements](lesson:isomorphism-complements)
