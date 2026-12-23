---
id: bipartite
subject: dm
chapter: colouring-and-matching
title: Bipartite graphs and odd cycles
order: 2
prerequisites: [colouring]
pyq_topics: [dm/graphs]
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every graph is written once in _checks/dm/_figs14.py, and every number is worked out by _checks/dm/ch14_lessons.py."
  - "PYQs: src/gate/questions.json (dm/graphs); every key derived again in _checks/dm/ch14_pyqs.py."
  - "Facts checked against West, Introduction to Graph Theory, chapters 3, 5 and 7, and Rosen, Discrete Mathematics and Its Applications, chapter 10."
updated: "2026-12-23"
---

Two teams, and every game is between the teams. Many questions hide such a split. You find it layer by layer, or you find
the one thing that forbids it: an odd cycle.

## Two colours or an odd cycle

**Spot it:** “bipartite”, “2-colourable”, “contains no odd cycle”, or a rule that joins numbers or strings.

A graph is **bipartite** if its vertices split into two sides and every edge runs across. Start anywhere and sort the vertices by
their distance: layer 0, 1, 2, … The layers must take the two colours in turn, so the answer is decided by one look: does an
edge stay **inside a layer**?

:::machine{#fig-layers spec="dm-14-layers" depth="quick"}
:::

**Rule:** bipartite = 2-colourable = no odd cycle. Breadth-first search decides it in Θ(V + E) time.

:::trap{#trap-one-colour title="Two colours need an edge" depth="quick"}
Without any edge χ is 1, not 2. “Bipartite” means **at most** 2. So with at least one edge and no odd cycle χ is exactly 2.
:::

::::example{#ex-two-sides level="medium" title="Seven edges" depth="quick"}
The edges are 12, 23, 34, 41, 45, 56 and 63. Is the graph bipartite?

:::step{why="2 and 4 are next to 1, then 3 and 5, then 6."}
Layers from 1: {1}, {2, 4}, {3, 5}, {6}.
:::

:::step{why="Those would be the only edges inside a layer."}
No edge joins 2 to 4 or 3 to 5.
:::

:::answer
**Yes:** {1, 3, 5} against {2, 4, 6}. One more edge 35 would close the odd cycle 3 4 5.
:::
::::

:::trick{#trick-label title="A label that every edge flips" depth="quick"}
Look for something that is even or odd and that **every edge changes**: the number itself, the count of 1s, row + column. Then even against odd are the two sides.

- **Works when:** vertices are numbers, strings or places, and the rule is the same for all edges.
- **Fails when:** some edge keeps the label. A chess king may step from (1, 1) to (2, 2), and three of its fields form a triangle.
- **Example:** a knight changes row + column by 3. So its graph is bipartite.
:::

:::trick{#trick-same-side title="One edge more" depth="quick"}
In a connected bipartite graph a new edge is harmless exactly when its ends are on **opposite sides**.

- **Works when:** the graph is connected, so the sides are fixed.
- **Fails when:** the ends lie in different pieces. Then turn one piece round: always harmless.
- **Example:** join the two ends of a path with 5 vertices: both are on the larger side, and an odd cycle appears.
:::

Now prove it with a cycle:

:::machine{#fig-own-odd spec="dm-14-own-odd" depth="quick"}
:::

::::example{#ex-tree-sides view="row" level="easy" title="Is a tree bipartite?" adds="no cycle at all means no odd cycle" depth="quick"}
A tree with more than one vertex: how many colours?

:::step{why="A second one, or an edge inside a layer, would close a cycle."}
Every vertex has one neighbour in the layer before.
:::

:::answer
**2**, for every tree.
:::

:::machine{#fig-tree spec="dm-14-tree" depth="quick"}
:::
::::

::::example{#ex-two-chords view="row" level="medium" title="A cycle of 8 with two chords" adds="a chord keeps two sides only if it joins an even place to an odd one" depth="quick"}
Add the chords ad and be to the cycle abcdefgh. Then try ad and ag.

:::machine{#fig-chords spec="dm-14-chords" depth="quick"}
:::

:::step{why="Its length is even."}
Colour the cycle in turn: a, c, e, g against b, d, f, h.
:::

:::step{why="a and g are both on the first side."}
ad and be run across. ag does not.
:::

:::answer
With ad and be it is **bipartite**. With ag it is not: a g h is a triangle.
:::
::::

::::example{#ex-closed-walk view="row" level="medium" title="A closed walk of length 7" adds="an odd closed walk always contains an odd cycle" depth="quick"}
You can leave a vertex and be back after exactly 7 steps. Can the graph be bipartite?

:::step{why="So you are back on the first side only after an even number of steps."}
In a bipartite graph each step changes the side.
:::

:::answer
**No.** The walk may repeat vertices, and still an odd cycle is hidden in it.
:::
::::

::::example{#ex-two-bits view="row" level="gate" title="Three bits, two of them changed" adds="a small change in the rule can destroy the two sides" depth="quick"}
The vertices are the strings of 3 bits. An edge joins two strings that differ in **exactly two** places. Bipartite?

:::step{why="So 000, 011, 101, 110 are never joined to the other four."}
Changing two bits keeps the count of 1s even or odd.
:::

:::step{why="They are all joined."}
Any two of these four differ in exactly two places.
:::

:::answer
**No.** The graph is two separate copies of $K_4$, so χ = 4.
:::

:::machine{#fig-two-bits spec="dm-14-two-bits" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-45" view="row" title="2-colourable: cycles and running time" tests="ex-two-sides" depth="quick"}
:::

:::pyq{id="cse-2009-cs-2" view="row" title="No cycle of odd length" tests="ex-tree-sides" depth="quick"}
:::

:::practice{id="nx-dm-14-02-q01" view="row" title="Which rules give two sides?" depth="quick"}
:::

:::practice{id="nx-dm-14-02-q02" view="row" title="Edges that may be added" depth="quick"}
:::

:::practice{id="nx-dm-14-02-q03" view="row" title="The cycle that forbids it" depth="quick"}
:::

## What two sides force

**Spot it:** “bipartite”, and then a number: the most edges, the size of a side, or the number of 2-colourings.

Every edge has one end on each side. So the degrees on the left add up to the number of edges, and so do those on the right.

:::machine{#fig-sides spec="dm-14-sides" depth="quick"}
:::

**Rule:** with n vertices at most $\lfloor n^2/4 \rfloor$ edges. If all degrees are equal and not 0, both sides have the same size.

::::example{#ex-regular level="medium" title="Every degree is 3" depth="quick"}
A bipartite graph has 14 vertices, and each has degree 3. How large are the sides, and how many edges are there?

:::step{why="Count the edges from the left, then from the right."}
3L = number of edges = 3R.
:::

:::step{why="The two sides together have 14."}
L = R = 7.
:::

:::answer
**7 and 7**, with 21 edges.
:::
::::

:::trick{#trick-too-many title="Too many edges" depth="quick"}
More than **n²/4** edges? Then there is an odd cycle, without looking at the graph.

- **Works when:** the graph is simple.
- **Fails when:** there are fewer edges. A triangle beside 3 loose vertices has 6 vertices, only 3 edges, and an odd cycle.
- **Example:** 10 vertices and 26 edges: 26 > 25, so it is not bipartite.
:::

::::example{#ex-fixed-sides view="row" level="easy" title="Sides 4 and 6" adds="with given sides the most edges is their product" depth="quick"}
How many edges can a bipartite graph with sides of 4 and 6 have? And 10 vertices with free sides?

:::step{why="Each left vertex can be joined to each right one."}
4 × 6 = 24.
:::

:::step{why="Equal sides are best."}
5 × 5 = 25.
:::

:::answer
**24**, and **25**.
:::
::::

::::example{#ex-cube-sides view="row" level="medium" title="The cube" adds="equal degrees make the two sides equal" depth="quick"}
The cube has 8 vertices of degree 3. How large are the sides?

:::step{why="Every edge has one end on each side."}
3L = 3R, so L = R.
:::

:::answer
**4 and 4**, with 12 edges.
:::

:::machine{#fig-cubic-sides spec="dm-14-cubic-sides" depth="quick"}
:::
::::

::::example{#ex-count-splits view="row" level="medium" title="How many 2-colourings?" adds="every separate piece can be turned round by itself" depth="quick"}
A square and a path of 3 vertices lie side by side. In how many ways can both be coloured with 2 colours?

:::machine{#fig-pieces-two spec="dm-14-pieces-two" depth="quick"}
:::

:::step{why="Choose the colour of one vertex, and the rest of its piece is forced."}
Each piece has exactly 2 colourings.
:::

:::answer
2 · 2 = **4**. With c pieces it is $2^c$.
:::
::::

::::example{#ex-other-side view="row" level="gate" title="Count the other side" adds="count the edges from both sides, also when the degrees differ" depth="quick"}
The left side has 6 vertices of degree 4. Every vertex on the right has degree 3. How many are on the right?

:::step{why="Every edge leaves from exactly one left vertex."}
The left side sends out 6 · 4 = 24 edges.
:::

:::step{why="The same edges, counted at their other ends."}
The right side receives 3R = 24.
:::

:::answer
**8**.
:::
::::

:::practice{id="nx-dm-14-02-q04" view="row" title="The most edges on 11 vertices" depth="quick"}
:::

:::practice{id="nx-dm-14-02-q05" view="row" title="Colour three pieces with two colours" depth="quick"}
:::

:::proof{#proof-odd of="bipartite means no odd cycle" depth="deep"}
If the graph is bipartite, each step along a cycle changes the side, so the way back takes an even number of steps. Now let there be no
odd cycle. Sort each piece into layers from one vertex. An edge cannot skip a layer. If it stayed inside a layer, follow both ends back to
the first common vertex: two paths of equal length d and the edge close a cycle of length 2d + 1, which is odd. So every edge joins two
neighbouring layers, and even layers against odd layers are the two sides.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Bipartite: two sides, and every edge runs across.
- Same thing: 2-colourable, and no odd cycle.
- Sort into layers. An edge inside a layer closes an odd cycle.
- Breadth-first search needs Θ(V + E) time.
- A label that every edge flips gives the sides at once.
- At most n²/4 edges. Equal degrees mean equal sides.
- c pieces have $2^c$ colourings with 2 colours.
:::

Next: [colour the edges](lesson:edge-colouring).
