---
id: covers
subject: dm
chapter: colouring-and-matching
title: Vertex covers and independent sets
order: 5
prerequisites: [matching]
pyq_topics: [dm/graphs]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every graph is written once in _checks/dm/_figs14.py, and every number is worked out by _checks/dm/ch14_lessons.py."
  - "PYQs: src/gate/questions.json (dm/graphs); every key derived again in _checks/dm/_pyqs14.py."
  - "Facts checked against West, Introduction to Graph Theory, chapters 3, 5 and 7, and Rosen, Discrete Mathematics and Its Applications, chapter 10."
updated: "2026-12-23"
---

Guards at the crossings, so that every street is watched: a cover. People of whom no two know each other: an independent
set. They are two sides of one coin, and matchings tell how small a cover can be.

## Cover and independent set

**Spot it:** “vertex cover”, “independent set”, or “every edge has an end in S”.

A **vertex cover** touches every edge. An **independent set** has no edge inside. Take away a cover: an edge between two of
the others would be untouched. So **what is left is independent**, and the other way round.

:::machine{#fig-cover spec="dm-14-cover" depth="quick"}
:::

**Rule:** smallest cover + largest independent set = n, in **every** graph. And matching ≤ cover ≤ 2 × matching, for the largest
matching and the smallest cover.

Which vertices are in **every** smallest cover?

:::machine{#fig-forced-in spec="dm-14-forced-in" depth="quick"}
:::

::::example{#ex-both-ways level="medium" title="From one number to three" depth="quick"}
A graph has 15 vertices. Its largest independent set has 9. What is known about its smallest cover and its largest matching?

:::step{why="It is what the largest independent set leaves over."}
The smallest cover has 15 − 9 = 6 vertices.
:::

:::step{why="Each of its edges needs a cover vertex, and both ends of all its edges are a cover."}
A matching has at most 6 edges, and a largest one at least 3.
:::

:::answer
Cover **6**, matching **3 to 6**.
:::
::::

:::trick{#trick-out-in title="Out means: all neighbours in" depth="quick"}
A vertex stays out of the cover? Then **all its neighbours go in**. Try a busy vertex both ways.

- **Works when:** you look for a smallest cover, or want to show that a vertex is always in it.
- **Fails when:** you turn it round. In a triangle two neighbours are both in.
- **Example:** the path abc: without b you need a and c, with b you need only b.
:::

:::trick{#trick-above-k title="More neighbours than k" depth="quick"}
The smallest cover has k vertices, and v has degree **above k**? Then v is in every smallest cover.

- **Works when:** the degree is at least k + 1.
- **Fails when:** the degree is only k. In a triangle k = 2, every degree is 2, and each vertex can stay out.
- **Example:** k = 2 and v has 4 neighbours: without v all four would go in.
:::

Your turn:

:::machine{#fig-own-cover spec="dm-14-own-cover" depth="quick"}
:::

::::example{#ex-all-but-one view="row" level="easy" title="Everybody joined" adds="in a complete graph only one vertex may stay out" depth="quick"}
What is the smallest vertex cover of $K_5$?

:::step{why="Every two are joined."}
If two stay out, the edge between them is not touched.
:::

:::answer
**4**, and the largest independent set has 1.
:::

:::machine{#fig-cover-complete spec="dm-14-cover-complete" depth="quick"}
:::
::::

::::example{#ex-wheel-cover view="row" level="medium" title="A wheel" adds="put the hub in, and count the cycle that is left" depth="quick"}
A wheel has a rim of 5. What is its smallest cover?

:::machine{#fig-cover-wheel spec="dm-14-cover-wheel" depth="quick"}
:::

:::step{why="Without it the whole rim would go in: 5."}
The hub goes in.
:::

:::step{why="Two vertices of a cycle touch only 4 edges."}
The rim, a cycle of 5, needs 3 more.
:::

:::answer
**4**, and the largest independent set has 2.
:::
::::

::::example{#ex-clique-swap view="row" level="medium" title="Clique, independent set, cover" adds="a clique of G is an independent set of the complement" depth="quick"}
G has 12 vertices, and its largest clique has 5. What is the smallest cover of the complement?

:::step{why="All edges between them are gone."}
The 5 vertices are independent in the complement.
:::

:::step{why="Cover and independent set add up to n."}
12 − 5 = 7.
:::

:::answer
**7**.
:::
::::

::::example{#ex-count-independent view="row" level="medium" title="Count the independent sets" adds="the count on a path follows Fibonacci, one step ahead of the matchings" depth="quick"}
How many independent sets has a path of 5 vertices? The empty one counts.

:::step{why="So I(n) = I(n − 1) + I(n − 2)."}
Without the last vertex: those of the path before it. With it: its neighbour is out.
:::

:::step{why="No vertex gives 1, one vertex gives 2."}
1, 2, 3, 5, 8, 13 for 0 to 5 vertices.
:::

:::answer
**13.** Their complements are the covers, so there are 13 covers of any size too.
:::
::::

::::example{#ex-edge-cover view="row" level="gate" title="Edges that touch every vertex" adds="an edge cover has n minus largest matching edges" depth="quick"}
A graph has 11 vertices, none without an edge. Its largest matching has 4 edges. How few edges can touch **every vertex**?

:::step{why="No other edges do more with 4."}
Take the 4 edges: they touch 8 vertices.
:::

:::step{why="No two of them are joined, or the matching could grow."}
One more edge for each of the 3 others.
:::

:::answer
4 + 3 = **7** = 11 − 4.
:::
::::

:::pyq{id="cse-2026-1-cs-37" view="row" title="Which vertices are always in the cover?" tests="ex-wheel-cover" depth="quick"}
:::

:::pyq{id="cse-2005-cs-11" view="row" title="From the cover to the independent set" tests="ex-both-ways" depth="quick"}
:::

:::practice{id="nx-dm-14-05-q01" view="row" title="Three numbers of one graph" depth="quick"}
:::

:::practice{id="nx-dm-14-05-q02" view="row" title="True for every graph" depth="quick"}
:::

## Smallest maximal independent set

**Spot it:** “maximal independent set”, and then “smallest”.

**Maximal** means that no vertex can be added. So every vertex is chosen or has a chosen neighbour. For a small set, choose
vertices that block many others and never the same one twice.

:::machine{#fig-block spec="dm-14-block" depth="quick"}
:::

**Rule:** at least n/(Δ + 1), rounded up. On a path or a cycle with n ≥ 3 vertices it is exactly **⌈n/3⌉**.

::::example{#ex-ten-chain level="medium" title="A chain of ten" depth="quick"}
How small and how large can a maximal independent set of a chain of 10 nodes be?

:::step{why="Three choices settle at most 9."}
Small: each choice settles at most 3 nodes, so at least 4.
:::

:::step{why="In each of the 5 pairs of neighbours at most one is chosen."}
Large: every second node, 5.
:::

:::answer
**4** and **5**.
:::
::::

:::trick{#trick-middle title="The middle of three" depth="quick"}
Cut the chain into threes and take each **middle**. Count the blocks, a last short one too.

- **Works when:** the graph is a path or a cycle, and the smallest maximal set is asked.
- **Fails when:** the largest set is asked. Then take every second node: ⌈n/2⌉ on a path.
- **Example:** 14 nodes: four threes and a pair, so 5.
:::

::::example{#ex-star-both view="row" level="easy" title="A star" adds="maximal sets of one graph can have very different sizes" depth="quick"}
A star has 5 leaves. Which sizes can a maximal independent set have?

:::machine{#fig-block-star spec="dm-14-block-star" depth="quick"}
:::

:::step{why="It is joined to each of them."}
The hub alone blocks all the leaves.
:::

:::step{why="No two of them are joined, so each can be added."}
Without the hub, all the leaves must go in.
:::

:::answer
**1** and **5**, nothing between.
:::
::::

::::example{#ex-sides-both view="row" level="medium" title="Three against four" adds="in a complete bipartite graph the only maximal sets are the two sides" depth="quick"}
What are the maximal independent sets of $K_{3,4}$?

:::machine{#fig-block-sides spec="dm-14-block-sides" depth="quick"}
:::

:::step{why="It is joined to all of it."}
One chosen vertex blocks the whole other side.
:::

:::step{why="Nothing blocks the others there."}
Then its own side must be complete.
:::

:::answer
The two sides: **3** and **4**.
:::
::::

::::example{#ex-count-maximal view="row" level="gate" title="How many are there?" adds="count the maximal ones by the first chosen vertex" depth="quick"}
How many maximal independent sets has the path abcde?

:::step{why="After a, the next one is c or d. A larger gap would leave a vertex that can be added."}
With a: then c, d or e follow: {a, c, e} and {a, d}.
:::

:::step{why="The first chosen vertex is a or b, or a could be added."}
With b first: {b, d} and {b, e}.
:::

:::answer
**4**.
:::
::::

:::pyq{id="it-2008-it-4" view="row" title="A chain of nine nodes" tests="ex-ten-chain" depth="quick"}
:::

:::practice{id="nx-dm-14-05-q03" view="row" title="The smallest maximal set of a long cycle" depth="quick"}
:::

## Largest matching and smallest cover

**Spot it:** “no two in the same row or column”, or “rows and columns that cover all non-zero entries”.

Rows are one side, columns the other, and a non-zero entry is an edge. Entries without a common line are a matching. Lines
that cover all entries are a vertex cover.

:::machine{#fig-cells spec="dm-14-cells" depth="quick"}
:::

**Rule (König):** in a **bipartite** graph the largest matching and the smallest cover have the same size. So does every table.

::::example{#ex-table-lines level="medium" title="Read it from the table" depth="quick"}
How many 1s can you choose, no two in one row or column?

```
1 0 1 0
1 0 0 0
0 0 1 0
1 1 1 1
```

:::step{why="The first three rows use only the columns 1 and 3."}
Column 1, column 3 and row 4 cover every 1.
:::

:::step{why="Row 1 column 3, row 2 column 1, row 4 column 2."}
So at most 3, and 3 are possible.
:::

:::answer
**3**.
:::
::::

:::trick{#trick-any-cover title="Any cover is a ceiling" depth="quick"}
See some lines that hit everything? The chosen cells are **at most as many as the lines**: a rows and b columns give a + b.

- **Works when:** an upper bound is asked, or you already have as many cells.
- **Fails when:** you take it for the exact number. One single entry covered by its row **and** its column gives 2 lines, but only 1 cell.
- **Example:** all entries in 2 rows and 3 columns: at most 5.
:::

::::example{#ex-cross view="row" level="easy" title="A full row and a full column" adds="many entries can lie on very few lines" depth="quick"}
Row 1 and column 1 are full, the rest is 0. How many entries can you choose?

:::machine{#fig-cells-cross spec="dm-14-cells-cross" depth="quick"}
:::

:::step{why="So at most 2."}
Two lines cover everything.
:::

:::answer
**2**.
:::
::::

::::example{#ex-jobs view="row" level="medium" title="Three want the same two" adds="a cover of few lines shows which group is too large" depth="quick"}
Four people (rows) and four jobs (columns). How many can work at the same time?

:::machine{#fig-cells-jobs spec="dm-14-cells-jobs" depth="quick"}
:::

:::step{why="The first three people can only do the jobs 1 and 2."}
Column 1, column 2 and row 4 cover every 1.
:::

:::answer
**3**.
:::
::::

::::example{#ex-odd-gap view="row" level="medium" title="Without two sides" adds="with an odd cycle the smallest cover can be larger" depth="quick"}
A cycle of 5: compare the largest matching and the smallest cover.

:::step{why="Five vertices, and each edge uses two."}
Matching: 2 edges.
:::

:::step{why="Two vertices touch only 4 of the 5 edges."}
Cover: 3 vertices.
:::

:::answer
**2 and 3**. The equality needs two sides.
:::
::::

::::example{#ex-rooks view="row" level="gate" title="Rooks on the border" adds="a picture of the lines replaces all trying" depth="quick"}
Rooks may stand only on the border of a 5 × 5 board. How many can stand there without attacking each other?

:::step{why="So at most 4."}
Rows 1 and 5 and columns 1 and 5 cover the border.
:::

:::step{why="All rows and all columns differ."}
(1, 2), (2, 5), (5, 4), (4, 1) works.
:::

:::answer
**4**.
:::
::::

:::pyq{id="cse-2004-cs-76" view="row" title="Entries covered by a rows and b columns" tests="ex-table-lines" depth="quick"}
:::

:::practice{id="nx-dm-14-05-q04" view="row" title="Choose cells in a table" depth="quick"}
:::

:::practice{id="nx-dm-14-05-q05" view="row" title="What holds only with two sides?" depth="quick"}
:::

:::proof{#proof-konig of="in a bipartite graph the largest matching and the smallest cover are equal" depth="deep"}
Let M be a largest matching, with sides L and R. Start at the free vertices of L and walk: to the right along edges outside M, to the
left along edges of M. Let Z be all that is reached. Take as cover the vertices of L **not** in Z and those of R **in** Z. Every edge is
touched: if its left end is in Z, its right end is reached too. Each chosen vertex lies on an edge of M: one of L outside Z is
not free, and one of R in Z is not free, or M could grow along the walk. No edge of M holds two chosen vertices, because from its right end
in Z the walk goes on to its left end. So the cover has at most as many vertices as M has edges.
:::

:::summary{#summary title="On one screen" depth="quick"}
- A cover touches every edge. What it leaves out is independent.
- Smallest cover + largest independent set = n, always.
- Matching ≤ cover ≤ 2 × matching.
- Degree above k: in every smallest cover.
- Smallest maximal independent set: n/(Δ + 1) or more; ⌈n/3⌉ on a chain.
- Two sides: largest matching = smallest cover.
- Table: chosen cells ≤ covering lines.
:::

This closes the graph chapters. Mixed questions and all the tricks come in the revision chapter.
