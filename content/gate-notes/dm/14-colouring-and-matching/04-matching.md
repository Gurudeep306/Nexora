---
id: matching
subject: dm
chapter: colouring-and-matching
title: Matchings
order: 4
prerequisites: [bipartite]
pyq_topics: [dm/graphs]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every graph is written once in _checks/dm/_figs14.py, and every number is worked out by _checks/dm/ch14_lessons.py."
  - "PYQs: src/gate/questions.json (dm/graphs); every key derived again in _checks/dm/_pyqs14.py."
  - "Facts checked against West, Introduction to Graph Theory, chapters 3, 5 and 7, and Rosen, Discrete Mathematics and Its Applications, chapter 10."
updated: "2026-12-23"
---

A matching pairs vertices along edges, and nobody is in two pairs. GATE asks three things: how many there are, how
large one can be, and whether everybody can be served.

## Count the matchings

**Spot it:** “the number of matchings” or “the number of perfect matchings”.

A **matching** is a set of edges in which no two meet. The empty set is one. It is **perfect** if it touches every vertex. To count,
take one vertex, go through its choices, and count what is left.

:::machine{#fig-path spec="dm-14-path" depth="quick"}
:::

When everybody must get a partner, the first free vertex picks:

:::machine{#fig-partners spec="dm-14-partners" depth="quick"}
:::

**Rule:** a path with n vertices: M(n) = M(n − 1) + M(n − 2), so 1, 1, 2, 3, 5, 8, … Perfect matchings: (2k − 1)(2k − 3) … 1 for
$K_{2k}$, and k! for $K_{k,k}$.

::::example{#ex-cycle-count level="medium" title="Close the path" depth="quick"}
How many matchings has a cycle of 6 vertices?

:::step{why="The cycle is cut open."}
Take one edge e. Without it: a path of 6 vertices, 13 matchings.
:::

:::step{why="No other edge may touch them."}
With e: its two ends are used up, a path of 4 is left, 5 matchings.
:::

:::answer
13 + 5 = **18**.
:::
::::

:::trick{#trick-one-edge title="One edge: out or in" depth="quick"}
Count the matchings **without** e, then those **with** e, where both its ends are gone. Add.

- **Works when:** all matchings are counted, or all perfect ones, in any graph.
- **Fails when:** only the largest are wanted. On a path of 4 with the middle edge as e, each part has one largest, and together there is only 1.
- **Example:** a triangle: a path of 3 has 3, one vertex has 1. So 4.
:::

:::trick{#trick-two-edges title="Exactly two edges" depth="quick"}
Pairs of edges, minus the pairs that meet: $\binom{m}{2} - \sum \binom{d}{2}$ over all degrees d.

- **Works when:** the graph is simple and the matching has 2 edges.
- **Fails when:** it has 3 edges. Then the same three edges can meet in several places, and you subtract too often.
- **Example:** a cycle of 5: 10 − 5 = 5.
:::

::::example{#ex-square view="row" level="easy" title="A square" adds="do not forget the empty matching" depth="quick"}
How many matchings has a cycle of 4?

:::machine{#fig-every-square spec="dm-14-every-square" depth="quick"}
:::

:::step{why="Only opposite edges do not meet."}
1 empty, 4 with one edge, 2 with two edges.
:::

:::answer
**7**.
:::
::::

::::example{#ex-star-count view="row" level="easy" title="A star" adds="in a star at most one edge fits" depth="quick"}
How many matchings has a star with 6 leaves?

:::step{why="So no two fit together."}
All edges meet in the hub.
:::

:::answer
1 + 6 = **7**.
:::
::::

::::example{#ex-ladder view="row" level="medium" title="A ladder" adds="perfect matchings of a ladder follow Fibonacci too" depth="quick"}
How many perfect matchings has the ladder with 3 rungs? And with 6?

:::machine{#fig-every-ladder spec="dm-14-every-ladder" depth="quick"}
:::

:::step{why="Or the two last side edges are taken, and two rungs are gone."}
The last rung is taken: the ladder before it is left.
:::

:::step{why="So each number is the sum of the two before."}
1, 2, 3, 5, 8, 13.
:::

:::answer
**3**, and **13** with 6 rungs.
:::
::::

::::example{#ex-given-edge view="row" level="gate" title="One pair is fixed" adds="a fixed edge takes two vertices out" depth="quick"}
In how many perfect matchings of $K_8$ are a and b partners?

:::step{why="a and b are used up."}
6 vertices are left, all joined.
:::

:::step{why="The first free one has 5 choices, the next has 3."}
5 · 3 · 1.
:::

:::answer
**15** of all 7 · 5 · 3 · 1 = 105.
:::
::::

:::pyq{id="cse-2026-1-cs-47" view="row" title="A path on eight vertices" tests="ex-cycle-count" depth="quick"}
:::

:::pyq{id="cse-2003-cs-36" view="row" title="Perfect matchings of six vertices" tests="ex-given-edge" depth="quick"}
:::

:::practice{id="nx-dm-14-04-q01" view="row" title="Matchings of a cycle of 7" depth="quick"}
:::

:::practice{id="nx-dm-14-04-q02" view="row" title="Perfect matchings between two sides" depth="quick"}
:::

## Find a largest matching

**Spot it:** “maximum matching”, “matching number”, or “maximal” where you must see the difference.

**Maximal:** no edge can be added. **Maximum:** no matching has more edges. To grow a maximal one, look for a path that starts
and ends at free vertices and has every second edge in the matching. Swap its edges: one more.

:::machine{#fig-augment spec="dm-14-augment" depth="quick"}
:::

**Rule:** a matching is largest exactly when no such path is left. It never has more than ⌊n/2⌋ edges.

::::example{#ex-half level="medium" title="How small can a maximal one be?" depth="quick"}
A largest matching has 7 edges. How few edges can a maximal matching have?

:::step{why="Otherwise that edge could be added."}
Each of the 7 edges must touch an edge of the maximal one.
:::

:::step{why="Edges of a matching do not meet."}
One edge has two ends, so it touches at most 2 of the 7.
:::

:::answer
At least 7/2, so **4**. A maximal matching is never smaller than half.
:::
::::

:::trick{#trick-leaf title="Serve the leaves first" depth="quick"}
A vertex with one neighbour? **Take that edge**, remove both ends, and repeat.

- **Works when:** there is a vertex of degree 1. On a tree this goes on to the end and gives a largest matching.
- **Fails when:** no leaf is left. Then a wrong edge can cost one. Triangles xab and ycd, joined by xy: xa and yc is maximal, but ab, xy, cd is perfect.
- **Example:** the path abcdef: ab, then cd, then ef.
:::

:::trick{#trick-cover-stop title="Stop with a cover" depth="quick"}
Found a matching with k edges, and **k vertices that touch every edge**? Then it is a largest one.

- **Works when:** you can see such vertices.
- **Fails when:** there are none. In a triangle one edge is the largest matching, but it takes 2 vertices to touch all edges.
- **Example:** all edges end in b or e: no matching has more than 2 edges.
:::

Your turn:

:::machine{#fig-own-matching spec="dm-14-own-matching" depth="quick"}
:::

::::example{#ex-middle-edge view="row" level="easy" title="The middle edge of a path" adds="maximal is not yet largest" depth="quick"}
On the path abcd take only bc. Maximal? Largest?

:::machine{#fig-small-maximal spec="dm-14-small-maximal" depth="quick"}
:::

:::step{why="So nothing can be added: maximal."}
ab and cd both touch bc.
:::

:::step{why="Swap: ab and cd."}
a and d are free, and a b c d is a path between them.
:::

:::answer
Maximal, **not largest**.
:::
::::

::::example{#ex-pieces-add view="row" level="medium" title="Two separate pieces" adds="work piece by piece and round down each time" depth="quick"}
A $K_5$ lies beside a $K_3$. How many edges has a largest matching?

:::step{why="In each piece one vertex is left over."}
2 from the $K_5$ and 1 from the $K_3$.
:::

:::answer
**3**, not 8/2 = 4.
:::
::::

::::example{#ex-through-triangle view="row" level="medium" title="A triangle on the way" adds="the path may run through an odd cycle" depth="quick"}
bc and de are taken. a and f are free. Can the matching grow?

:::machine{#fig-blossom spec="dm-14-blossom" depth="quick"}
:::

:::step{why="It uses two sides of the triangle cde."}
a b c d e f is a path in which every second edge is taken.
:::

:::answer
**Yes**: ab, cd, ef.
:::
::::

::::example{#ex-fork view="row" level="gate" title="Two hubs" adds="many vertices do not help when few of them hold all the edges" depth="quick"}
Seven vertices. How many edges has a largest matching here?

:::machine{#fig-fork spec="dm-14-fork" depth="quick"}
:::

:::step{why="So b and e are a cover of 2."}
Every edge ends in b or in e.
:::

:::step{why="For example ab and ef."}
Two edges are possible.
:::

:::answer
**2**, far below ⌊7/2⌋ = 3.
:::
::::

:::practice{id="nx-dm-14-04-q03" view="row" title="The largest matching of a graph" depth="quick"}
:::

:::practice{id="nx-dm-14-04-q04" view="row" title="Maximal or largest?" depth="quick"}
:::

## Is there a perfect matching?

**Spot it:** “perfect matching”, or “can everybody get one of their own?”

**Two sides:** the left can be served exactly when every group of k of them knows at least k on the right (Hall's
theorem). One group with too few is the proof.

:::machine{#fig-serve spec="dm-14-serve" depth="quick"}
:::

**Any graph:** take out s vertices. More than s **odd** pieces left? Then there is no perfect matching.

:::machine{#fig-pieces spec="dm-14-pieces" depth="quick"}
:::

**Rule:** n must be even, but that is not enough. A bipartite graph with all degrees equal (not 0) always has a perfect matching.

::::example{#ex-too-few level="medium" title="Four people, four jobs" depth="quick"}
A can do jobs 1 and 2, B only 2, C 1 and 2, D 1, 3 and 4. Can each get a job of their own?

:::step{why="Three people, two jobs."}
A, B and C know only the jobs 1 and 2.
:::

:::answer
**No.** At most 3 are served, say A 1, B 2, D 3.
:::
::::

:::trick{#trick-hub-out title="Take out the hub" depth="quick"}
Remove the vertices that hold the graph together, and count the pieces with an **odd** number of vertices.

- **Works when:** a few vertices hold many pieces.
- **Fails when:** you count even pieces too. A hub with pieces of 1, 2 and 2 vertices can have a perfect matching.
- **Example:** a star with 5 leaves: 1 out, 5 odd pieces, so no perfect matching.
:::

:::trick{#trick-unequal title="Compare the two sides" depth="quick"}
Two sides of different size? **No** perfect matching. A chess board pattern shows the sides.

- **Works when:** the graph is bipartite.
- **Fails when:** the sides are equal. That proves nothing: a and b may both know only 1.
- **Example:** a 3 × 3 board has 5 dark and 4 light fields, so dominoes cannot cover it.
:::

::::example{#ex-odd-total view="row" level="easy" title="Seven people" adds="an odd number can never be paired" depth="quick"}
Seven people all know one another. Can they form pairs?

:::step{why="7 is odd."}
Pairs use up an even number.
:::

:::answer
**No**, the best is 3 pairs.
:::
::::

::::example{#ex-everybody-two view="row" level="medium" title="Two for each" adds="equal degrees on both sides always give a perfect matching" depth="quick"}
Every letter knows exactly 2 numbers, and every number is known by exactly 2 letters. Is everybody served?

:::step{why="Two for each."}
A group of k letters sends out 2k edges.
:::

:::step{why="No group is too large."}
Each number takes at most 2 of them, so they reach at least k numbers.
:::

:::answer
**Yes**, always.
:::

:::machine{#fig-regular-serve spec="dm-14-regular-serve" depth="quick"}
:::
::::

::::example{#ex-tree-perfect view="row" level="medium" title="Perfect matchings of a tree" adds="in a tree every step is forced, so there is at most one" depth="quick"}
How many perfect matchings can a tree with 10 vertices have?

:::step{why="Nobody else can serve it."}
A leaf must take its only neighbour.
:::

:::step{why="So the next leaf is forced too, down to the end or to a vertex left alone."}
Take both out. The rest is again made of trees.
:::

:::answer
**0 or 1.** A path of 10 has one, a star has none.
:::
::::

::::example{#ex-three-arms view="row" level="gate" title="Ten vertices, three arms" adds="an even number of vertices can still fail" depth="quick"}
10 vertices, and three arms meet in o. Is there a perfect matching?

:::machine{#fig-cubic-pieces spec="dm-14-cubic-pieces" depth="quick"}
:::

:::step{why="Each arm is odd."}
Take out o. Three pieces of 3 vertices are left.
:::

:::step{why="But o has one partner."}
Each piece leaves one vertex over, and only o can help.
:::

:::answer
**No**: at least 2 vertices stay alone.
:::
::::

::::example{#ex-board view="row" level="gate" title="A board without two corners" adds="removing two fields of one colour makes the sides unequal" depth="quick"}
Cut two opposite corners off an 8 × 8 board. Can 31 dominoes cover the rest?

:::step{why="Neighbouring fields differ in colour."}
Each domino covers one dark and one light field.
:::

:::step{why="So 32 fields of one colour and 30 of the other are left."}
Opposite corners have the same colour.
:::

:::answer
**No.**
:::
::::

:::practice{id="nx-dm-14-04-q05" view="row" title="The group with too few" depth="quick"}
:::

:::practice{id="nx-dm-14-04-q06" view="row" title="Which graphs have a perfect matching?" depth="quick"}
:::

:::proof{#proof-berge of="no such path means that the matching is largest" depth="deep"}
Let M be a matching, and suppose that N has more edges. Look only at the edges that are in exactly one of the two. At each vertex at most
one edge of M and one of N meet, so these edges form separate paths and cycles in which M and N take turns. A cycle has equally many of
both. As N has more edges, some path has more from N than from M. It starts and ends with an edge of N, so both its ends are free in M. That is
the path we look for.
:::

:::summary{#summary title="On one screen" depth="quick"}
- A matching: edges that never meet. The empty one counts.
- Path: 1, 1, 2, 3, 5, 8, … by the number of vertices.
- Perfect: (2k − 1)(2k − 3) … 1 for $K_{2k}$, k! for two sides of k.
- Maximal: nothing can be added. Largest: no path from free to free.
- A maximal matching has at least half the edges of a largest one.
- Two sides: look for k that know fewer than k.
- Any graph: take out s vertices and count the odd pieces.
:::

Next: [touch every edge: covers](lesson:covers).
