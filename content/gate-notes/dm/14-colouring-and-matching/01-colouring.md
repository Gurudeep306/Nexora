---
id: colouring
subject: dm
chapter: colouring-and-matching
title: Vertex colouring
order: 1
prerequisites: []
pyq_topics: [dm/graphs]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every graph is written once in _checks/dm/_figs14.py, and every number is worked out by _checks/dm/ch14_lessons.py."
  - "PYQs: src/gate/questions.json (dm/graphs); every key derived again in _checks/dm/_pyqs14.py."
  - "Facts checked against West, Introduction to Graph Theory, chapters 3, 5 and 7, and Rosen, Discrete Mathematics and Its Applications, chapter 10."
updated: "2026-12-23"
---

Exams, radio channels and maps ask the same thing: things that clash must differ, so how few kinds are
enough? Give each vertex a colour, and make the two ends of every edge differ.

## The chromatic number of a drawn graph

**Spot it:** a drawn graph, and “chromatic number” or “the minimum number of colours”.

A **proper colouring** gives joined vertices different colours. The **chromatic number** χ(G) is the fewest colours that
work. Find it from two sides:

1. **From below:** a clique is a group in which every two are joined. It needs a colour for each member.
2. **From above:** colour the rest, always with the lowest free colour.
3. If the two numbers differ, try with one colour fewer and follow what is forced.

:::machine{#fig-chromatic spec="dm-14-chromatic" depth="quick"}
:::

**Rule:** largest clique ≤ χ ≤ Δ + 1, where Δ is the largest degree.

::::example{#ex-prism level="medium" title="Two triangles, three bridges" depth="quick"}
The triangles abc and def are joined by the edges ad, be and cf. How many colours?

:::step{why="They form a triangle, so this is the bound from below."}
a, b, c need 3 colours: say 1, 2, 3.
:::

:::step{why="Turn the colours by one place. Then both ends of ad, be and cf differ."}
Give d, e, f the colours 2, 3, 1.
:::

:::answer
**χ = 3**, although every vertex has degree 3.
:::
::::

:::trick{#trick-low-degree title="Take away small degrees" depth="quick"}
Asked whether k colours are enough? Take away a vertex of degree **below k**. Repeat. If nothing is left, k are enough.

- **Works when:** a vertex with fewer than k neighbours can be coloured last, whatever they got.
- **Fails when:** you get stuck. That proves nothing: in the next figure every degree is 4, and 3 colours do it.
- **Example:** a triangle with a tail, k = 3: everything goes, so 3 are enough.
:::

:::trick{#trick-triangles title="Walk over the triangles" depth="quick"}
Colour one triangle with 3 colours. A vertex joined to both ends of a coloured edge has **one** colour left. Go on.

- **Works when:** every next vertex closes a triangle with a coloured edge.
- **Fails when:** a vertex sees only one colour. Then you chose, and a clash after a choice proves nothing yet.
- **Example:** round a wheel with a rim of 5 the rim must go 1, 2, 1, 2, and the last one clashes. So χ = 4.
:::

Your turn:

:::machine{#fig-own-colouring spec="dm-14-own-colouring" depth="quick"}
:::

::::example{#ex-tail view="row" level="easy" title="A triangle with a tail" adds="a vertex of degree 1 never costs a new colour" depth="quick"}
The path c–d–e hangs on the triangle abc. What is χ?

:::step{why="Its three vertices are all joined."}
The triangle needs 3.
:::

:::step{why="Each sees one colour only, so one of the three is free."}
d differs from c, and e differs from d.
:::

:::answer
**3**.
:::

:::machine{#fig-tail spec="dm-14-tail" depth="quick"}
:::
::::

::::example{#ex-chord view="row" level="medium" title="One chord in a hexagon" adds="a chord matters only when it closes an odd cycle" depth="quick"}
Add one chord to the cycle abcdef: ac, or ad. What is χ each time?

:::machine{#fig-chord spec="dm-14-chord" depth="quick"}
:::

:::step{why="The chord skips one vertex, so the short way round has 2 edges."}
ac closes the triangle abc.
:::

:::step{why="The vertices still take two colours in turn, and a and d get different ones."}
ad cuts the hexagon into two cycles of length 4.
:::

:::answer
With ac **3**, with ad **2**.
:::
::::

::::example{#ex-less-one view="row" level="medium" title="All joined, but for one pair" adds="one missing edge lets exactly one pair share" depth="quick"}
Take the complete graph on 5 vertices and delete the edge ab. What is χ?

:::step{why="They are the only two that are not joined."}
a and b may share a colour.
:::

:::step{why="So 4 colours are needed."}
a, c, d, e are still all joined.
:::

:::answer
**4**. In general one edge less than $K_n$ gives n − 1.
:::
::::

::::example{#ex-join view="row" level="gate" title="Two graphs, everything joined across" adds="joining two graphs completely adds their chromatic numbers" depth="quick"}
f and g are joined to each other and to every vertex of the cycle abcde. What is χ?

:::step{why="An odd cycle has χ = 3."}
The cycle needs 3, and f and g need 2.
:::

:::step{why="Every vertex of one part is joined to every vertex of the other."}
No colour of the cycle can come back at f or g.
:::

:::answer
3 + 2 = **5**, while the largest clique has only 4.
:::

:::machine{#fig-join spec="dm-14-join" depth="quick"}
:::
::::

::::example{#ex-spindle view="row" level="gate" title="No clique of 4, and still 4 colours" adds="two vertices can be forced to be equal, and then an edge between them breaks it" depth="quick"}
Is this graph 3-colourable?

:::machine{#fig-spindle spec="dm-14-spindle" depth="quick"}
:::

:::step{why="b and c differ and are both joined to a and to d. Only the third colour is left for each."}
With 3 colours, d must equal a.
:::

:::step{why="e and f play the part of b and c."}
In the same way g must equal a.
:::

:::step{why="Equal colours at both ends of an edge are not allowed."}
But d and g are joined.
:::

:::answer
**No: χ = 4**, and the largest clique is a triangle.
:::
::::

:::pyq{id="cse-2024-2-cs-50" view="row" title="An octagon full of diagonals" tests="ex-chord" depth="quick"}
:::

:::pyq{id="cse-2018-cs-18" view="row" title="Six vertices, ten edges" tests="ex-prism" depth="quick"}
:::

:::pyq{id="it-2008-it-3" view="row" title="A grid with one extra edge" tests="ex-chord" depth="quick"}
:::

:::pyq{id="cse-2004-cs-77" view="row" title="A ring of triangles" tests="ex-spindle" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q01" view="row" title="Seven vertices on a circle" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q02" view="row" title="Which graphs need three colours?" depth="quick"}
:::

## Standard graphs and claims about χ

**Spot it:** a graph with a name, or “let G have chromatic number k. Which is always true?”

| Graph | χ |
|---|---|
| Cycle, even / odd | 2 / 3 |
| Wheel, rim even / odd | 3 / 4 |
| Complete graph $K_n$ | n |
| Tree, $K_{m,n}$, cube (any dimension) | 2 |
| Petersen graph | 3 |

:::machine{#fig-family spec="dm-14-family" depth="quick"}
:::

For a claim, do not think. **Test it** on a few of these graphs.

:::machine{#fig-claims spec="dm-14-claims" depth="quick"}
:::

**Rule:** if χ = k, there is an independent set of at least n/k vertices, there are at least k(k − 1)/2 edges, and some degree
is at least k − 1. A clique of k vertices is **not** promised.

::::example{#ex-certain level="medium" title="What is certain?" depth="quick"}
G has 10 vertices and χ = 4. How large an independent set, how many edges and what degree are certain?

:::step{why="Four colours share 10 vertices, and 10/4 is more than 2. One colour is an independent set."}
Some colour is on at least 3 vertices.
:::

:::step{why="Two colours without an edge between them could become one."}
At least 4 × 3 / 2 = 6 edges, and a degree of at least 3.
:::

:::answer
**3 vertices, 6 edges, degree 3.** A clique of 4 is not certain: a wheel with a rim of 5 has none.
:::
::::

:::trick{#trick-test-graphs title="The cycle of 5 and the complete graph" depth="quick"}
Test every option on $C_5$ (χ = 3, no triangle, all degrees 2) and on $K_k$ (all degrees k − 1).

- **Works when:** the options say “always” and you want to strike some out.
- **Fails when:** an option passes both. “No clique of 4, so χ ≤ 3” passes, and the wheel with a rim of 5 breaks it.
- **Example:** “some degree is at least k” fails on $K_4$: all degrees are 3.
:::

:::trick{#trick-pairs-edges title="The most colours for m edges" depth="quick"}
Every pair of colours needs an edge. The largest possible χ is the largest k with **k(k − 1)/2 ≤ m**.

- **Works when:** only the number of edges is known.
- **Fails when:** the graph itself is given. $K_{3,4}$ has 12 edges, which allows 5, and its χ is 2.
- **Example:** 14 edges: 5 colours need 10, 6 need 15. So at most 5.
:::

::::example{#ex-wheel-six view="row" level="easy" title="A wheel with 6 vertices" adds="count the rim, not all the vertices" depth="quick"}
A wheel has 6 vertices in all. What is χ?

:::step{why="Books write this wheel as W₅ or as W₆. The count of vertices settles it."}
One vertex is the hub, so the rim has 5.
:::

:::step{why="An odd cycle needs 3, and the hub sees all of them."}
The rim needs 3, and the hub one more.
:::

:::answer
**4**.
:::

:::machine{#fig-wheel-six spec="dm-14-wheel-six" depth="quick"}
:::
::::

::::example{#ex-bit-strings view="row" level="easy" title="Strings of 4 bits" adds="a cube in any dimension needs only two colours" depth="quick"}
The vertices are the 16 strings of 4 bits. An edge joins two strings that differ in one bit. What are χ and the diameter?

:::step{why="Each edge changes the number of 1s by one, so its ends get different colours."}
Colour a string by its number of 1s: even or odd.
:::

:::step{why="Each step changes only one of the 4 bits."}
From 0000 to 1111 it takes 4 steps, and no two strings are further apart.
:::

:::answer
χ = **2**, and the diameter is **4**.
:::
::::

::::example{#ex-few-edges view="row" level="medium" title="The cheapest graph with χ = 5" adds="the complete graph has the fewest edges for its χ" depth="quick"}
What is the smallest number of edges of a graph with χ = 5?

:::step{why="Each of the 10 pairs of colours needs an edge of its own."}
At least 5 × 4 / 2 = 10.
:::

:::answer
**10**, and $K_5$ has exactly 10.
:::

:::machine{#fig-few-edges spec="dm-14-few-edges" depth="quick"}
:::
::::

::::example{#ex-one-less view="row" level="medium" title="Take one vertex out" adds="one vertex or one edge changes the number of colours by at most 1" depth="quick"}
G has χ = 5. What can χ be after one vertex is taken out?

:::step{why="Colours are never added by taking something away."}
It stays 5 if the vertex was not important, as in $K_5$ with a tail.
:::

:::step{why="But G needs 5."}
If 3 were enough, a fourth colour for the vertex would colour G.
:::

:::answer
**5 or 4.** The same holds for one edge.
:::
::::

::::example{#ex-ways view="row" level="medium" title="In how many ways?" adds="the number of colourings is a product along a good order" depth="quick"}
A triangle abc with one more edge cd. In how many ways can it be coloured with 3 colours?

:::machine{#fig-ways spec="dm-14-ways" depth="quick"}
:::

:::step{why="Each new vertex avoids the different colours before it."}
a has 3 choices, b has 2, c has 1.
:::

:::step{why="It avoids only the colour of c."}
d has 2.
:::

:::answer
3 · 2 · 1 · 2 = **12**. In the same way a tree with n vertices has $k(k-1)^{n-1}$ colourings.
:::
::::

::::example{#ex-largest-degree view="row" level="gate" title="Every degree is 3 or less" adds="the bound Δ + 1 is reached only by complete graphs and odd cycles" depth="quick"}
G is connected, its largest degree is 3, and it is not $K_4$. Can χ be 4?

:::step{why="Only complete graphs and odd cycles need Δ + 1."}
A known theorem (Brooks): a connected graph has χ ≤ Δ.
:::

:::step{why="The only graph with Δ = 3 that needs 4 is $K_4$."}
Δ = 3 rules out an odd cycle, and $K_4$ is excluded.
:::

:::answer
**No: at most 3.** So the Petersen graph needs 3 without any trial: it has cycles of 5.
:::
::::

::::example{#ex-ways-cycle view="row" level="gate" title="Colourings of a cycle" adds="take one edge away, then subtract the ways in which its ends agree" depth="quick"}
In how many ways can the cycle of 5 be coloured with 3 colours?

:::machine{#fig-ways-cycle spec="dm-14-ways-cycle" depth="quick"}
:::

:::step{why="Along a path every vertex avoids only the one before."}
Without the edge ea it is a path: 3 · 2 · 2 · 2 · 2 = 48.
:::

:::step{why="Then they act as one vertex, and a cycle of 4 is left. It has 18 colourings."}
In 18 of these e and a agree.
:::

:::answer
48 − 18 = **30**. For every cycle: $(k-1)^n + (-1)^n (k-1)$.
:::
::::

::::example{#ex-complement view="row" level="gate" title="The complement" adds="an independent set turns into a clique in the complement" depth="quick"}
G has 9 vertices and χ = 2. What is the least possible χ of its complement?

:::step{why="Two colours share 9 vertices."}
One colour is on at least 5 vertices.
:::

:::step{why="No two of them are joined in G."}
These 5 are all joined in the complement.
:::

:::answer
**5**. The complement of $K_{4,5}$ reaches it: it is a $K_4$ beside a $K_5$.
:::
::::

:::pyq{id="cse-2024-1-cs-41" view="row" title="What does χ = k promise?" tests="ex-certain" depth="quick"}
:::

:::pyq{id="cse-2022-cs-40" view="row" title="Four claims about the Petersen graph" tests="ex-certain" depth="quick"}
:::

:::pyq{id="it-2006-cs-25" view="row" title="Bit strings, one bit changed" tests="ex-bit-strings" depth="quick"}
:::

:::pyq{id="cse-2002-a-4" view="row" title="One formula for every cycle" tests="ex-wheel-six" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q03" view="row" title="The most colours for 20 edges" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q04" view="row" title="What must a graph with χ = 4 have?" depth="quick"}
:::

## Greedy colouring and its order

**Spot it:** “each vertex in the order $v_1, v_2, \ldots$ gets the smallest colour that no neighbour has”.

The result is always proper. A vertex has at most Δ neighbours, they block at most Δ colours, so one of the first Δ + 1 is
free. But the **order** decides how many colours are used.

:::machine{#fig-greedy spec="dm-14-greedy" depth="quick"}
:::

**Rule:** χ ≤ colours used by greedy ≤ Δ + 1.

::::example{#ex-greedy-path level="medium" title="Both ends first" depth="quick"}
Greedy colours the path a–c–d–b in the order a, b, c, d. How many colours does it use?

:::step{why="They are not joined."}
a and b take 1.
:::

:::step{why="d sees c with 2 and b with 1."}
c takes 2, and d takes 3.
:::

:::answer
**3**, although χ = 2. Greedy is proper, and not always best.
:::
::::

:::trick{#trick-earlier title="Count only the neighbours before" depth="quick"}
The colour of a vertex is at most **1 + its neighbours that came before it**.

- **Works when:** the order is given, or you may choose one.
- **Fails when:** the exact number is asked. Round a square the last vertex has 2 earlier neighbours of one colour and still gets 2.
- **Example:** in a tree coloured from the root outwards each vertex has 1 earlier neighbour. So 2 colours.
:::

:::trick{#trick-colour-needs title="Colour k needs k − 1 neighbours" depth="quick"}
A vertex gets colour k only when it sees 1 to k − 1. So without a degree of k − 1 or more, colour k never appears.

- **Works when:** the question asks for the most colours greedy can use.
- **Fails when:** you read it backwards. The hub of a star with 5 leaves has degree 5, and greedy uses 2 colours in every order.
- **Example:** on a cycle greedy never uses more than 3 colours.
:::

::::example{#ex-greedy-complete view="row" level="easy" title="All joined" adds="on a complete graph every order uses n colours" depth="quick"}
Greedy colours $K_4$. Can a good order save a colour?

:::step{why="It is joined to every earlier vertex."}
Each new vertex sees all the colours before.
:::

:::answer
**No.** Always 4 colours, which is Δ + 1. So “at most Δ” is not always true.
:::

:::machine{#fig-greedy-complete spec="dm-14-greedy-complete" depth="quick"}
:::
::::

::::example{#ex-greedy-six view="row" level="medium" title="An even cycle" adds="even a cycle of even length can get a third colour" depth="quick"}
The cycle abcdef in the order a, d, b, c, e, f. How many colours?

:::machine{#fig-greedy-six spec="dm-14-greedy-six" depth="quick"}
:::

:::step{why="They stand opposite each other."}
a and d take 1.
:::

:::step{why="c lies between b and d."}
b takes 2, and c sees 1 and 2.
:::

:::answer
**3**. In the order a, b, c, d, e, f it is 2.
:::
::::

::::example{#ex-greedy-best view="row" level="medium" title="Is there always a good order?" adds="taking one class of a best colouring after the other never wastes a colour" depth="quick"}
Can greedy reach χ on every graph?

:::step{why="No two vertices of one class are joined."}
Take a best colouring, and list all vertices of colour 1, then those of colour 2, and so on.
:::

:::step{why="Its earlier neighbours are all in classes below j."}
A vertex of class j gets at most colour j.
:::

:::answer
**Yes**, some order always does. Finding it is as hard as finding χ.
:::
::::

::::example{#ex-greedy-tree view="row" level="gate" title="A tree with 4 colours" adds="in a bad order the number of colours grows even on a tree" depth="quick"}
How many colours does greedy use on this tree when it takes h, g, f, e, d, c, b, a?

:::machine{#fig-greedy-tree spec="dm-14-greedy-tree" depth="quick"}
:::

:::step{why="The first four are leaves. e sees h, and c sees g."}
h, g, f and d take 1; e and c take 2.
:::

:::step{why="Its neighbours f and e came before."}
b sees 1 and 2, so it takes 3.
:::

:::step{why="So it needs colour 4."}
a sees d, c and b with 1, 2 and 3.
:::

:::answer
**4**. Each further colour needs a tree twice as large, so 8 vertices are the least for 4.
:::
::::

:::pyq{id="cse-2023-cs-45" view="row" title="What does the greedy strategy promise?" tests="ex-greedy-path" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q05" view="row" title="Run greedy on eight vertices" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q06" view="row" title="The most colours on a path" depth="quick"}
:::

## Colouring planar graphs

**Spot it:** “planar graph”, “map” or “regions that share a border”.

**Planar** means: it can be drawn without crossings. A map becomes one: a vertex for each region, an edge
for each shared border. The **four colour theorem** says that 4 colours are always enough.

:::machine{#fig-map spec="dm-14-map" depth="quick"}
:::

**Rule:** planar gives χ ≤ 4. So there is an independent set of at least n/4 vertices, and a vertex cover of at most 3n/4.
$K_4$ is planar, so 3 colours are not always enough.

::::example{#ex-planar-numbers level="medium" title="Thirteen vertices" depth="quick"}
A planar graph has 13 vertices. How large an independent set is certain?

:::step{why="Four colours share 13 vertices, and 13/4 is more than 3."}
Some colour is on at least 4 vertices.
:::

:::step{why="Vertices of one colour are never joined."}
These 4 are independent.
:::

:::answer
**4**. The other 9 touch every edge, so 9 vertices are enough for a cover.
:::
::::

:::trick{#trick-quarter title="Divide by four" depth="quick"}
Planar? An independent set of **n/4, rounded up**, is certain, and nothing more.

- **Works when:** the graph is planar, or it can be coloured with 4 colours for another reason.
- **Fails when:** an option says n/3. $K_4$ has 4 vertices and independent sets of only 1.
- **Example:** 22 vertices: at least 6 of them are independent.
:::

:::trick{#trick-no-triangle title="No triangle: three are enough" depth="quick"}
A planar graph without a triangle needs at most **3** colours (a known theorem).

- **Works when:** it is planar and has no cycle of length 3.
- **Fails when:** it is not planar. There is a graph with 11 vertices and no triangle that needs 4.
- **Example:** the dodecahedron is planar, and all its faces have 5 sides. So at most 3, and a face of 5 needs 3.
:::

::::example{#ex-corner view="row" level="easy" title="Four fields at one corner" adds="touching at a point is not a border" depth="quick"}
Four fields A, B above C, D meet at one corner. How many colours?

:::machine{#fig-map-corner spec="dm-14-map-corner" depth="quick"}
:::

:::step{why="A and D meet only at the corner, and so do B and C."}
The borders are AB, CD, AC and BD.
:::

:::answer
**2**, like a chess board.
:::
::::

::::example{#ex-map-ring view="row" level="medium" title="A region with a ring around it" adds="an odd ring costs the fourth colour" depth="quick"}
F lies in the middle, and a ring of regions surrounds it. How many colours?

:::machine{#fig-map-ring spec="dm-14-map-ring" depth="quick"}
:::

:::step{why="The ring is an odd cycle, and F touches all of it."}
A ring of 5 needs 3, and F one more.
:::

:::step{why="An even cycle needs only 2."}
A ring of 4 needs 2, and the middle one more.
:::

:::answer
**4** with a ring of 5, **3** with a ring of 4.
:::
::::

::::example{#ex-no-k4 view="row" level="gate" title="Does 4 mean four that all touch?" adds="a planar graph can need 4 colours without four that are all joined" depth="quick"}
A planar graph needs 4 colours. Must it contain $K_4$?

:::step{why="It is planar: the hub stands inside the rim."}
Take a wheel with a rim of 5.
:::

:::step{why="The largest clique is the hub with two rim neighbours, a triangle."}
It needs 3 + 1 colours.
:::

:::answer
**No.**
:::

:::machine{#fig-no-k4 spec="dm-14-no-k4" depth="quick"}
:::
::::

::::example{#ex-six-easy view="row" level="gate" title="Why 6 colours are enough" adds="a vertex of degree 5 or less can always be coloured last" depth="quick"}
Show without the big theorem that every planar graph can be coloured with 6 colours.

:::step{why="A planar graph has at most 3n − 6 edges, so the average degree is below 6."}
Some vertex has degree at most 5.
:::

:::step{why="Its 5 neighbours block at most 5 of the 6 colours. The rest is planar too."}
Take it out, colour the rest, put it back.
:::

:::answer
Take vertices out one by one and colour in the reverse order: **6 colours** never fail.
:::
::::

:::pyq{id="cse-2016-2-cs-3" view="row" title="Colours for any planar graph" tests="ex-map-ring" depth="quick"}
:::

:::pyq{id="cse-2008-cs-23" view="row" title="What is true for every planar graph?" tests="ex-planar-numbers" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q07" view="row" title="Independent vertices in a planar graph" depth="quick"}
:::

:::practice{id="nx-dm-14-01-q08" view="row" title="True for every planar graph" depth="quick"}
:::

:::proof{#proof-pairs of="at least k(k − 1)/2 edges when χ = k" depth="deep"}
Take a colouring with k = χ(G) colours. Suppose there is no edge between the vertices of colour i and those of colour j. Then
give all of them colour i: every edge still has two different ends, and k − 1 colours are left. That contradicts χ(G) = k. So each of the
k(k − 1)/2 pairs of colours has an edge between them, and different pairs have different edges.
:::

:::summary{#summary title="On one screen" depth="quick"}
- χ is the fewest colours so that the ends of every edge differ.
- From below a clique, from above a colouring. If they differ, try one colour fewer.
- Cycle 2 or 3, wheel 3 or 4, $K_n$ n, bipartite 2, Petersen 3.
- χ = k promises n/k independent vertices, k(k − 1)/2 edges and a degree of k − 1, but no clique of k.
- Greedy is proper and uses at most Δ + 1. The order decides how many.
- Planar: at most 4 colours, so n/4 independent vertices.
- Test claims on $C_5$, $K_k$ and the wheel with a rim of 5.
:::

Next: [two colours, or an odd cycle](lesson:bipartite).
