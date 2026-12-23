---
id: edge-colouring
subject: dm
chapter: colouring-and-matching
title: Edge colouring
order: 3
prerequisites: [bipartite]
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

Now the edges get the colours, and edges that meet must differ. There are only two possible answers: the largest
degree, or one more.

## Colour the edges

**Spot it:** “edge-colour”, or “edges with a common end get different colours”.

At a vertex of degree Δ all Δ edges meet, so Δ colours are needed. The edges of one colour never meet: they are a
**matching**. The fewest colours are written χ′. A known theorem (Vizing) says that a simple graph never needs more than Δ + 1.

:::machine{#fig-edges spec="dm-14-edges" depth="quick"}
:::

**Rule:** χ′ = Δ or Δ + 1. For a bipartite graph it is always Δ.

:::trap{#trap-edge-vertex title="Read what gets the colour" depth="quick"}
$K_4$ needs **4** colours for its vertices, but only **3** for its edges.
:::

::::example{#ex-five-minus level="medium" title="All of five joined, but for one pair" depth="quick"}
Take $K_5$ without one edge. How many colours do its edges need?

:::step{why="Three vertices still have all 4 neighbours."}
Δ = 4, so the answer is 4 or 5.
:::

:::step{why="Each edge uses up two of the 5 vertices."}
One colour covers at most 2 edges.
:::

:::step{why="So 4 are not enough."}
4 colours cover at most 8 edges, and there are 9.
:::

:::answer
**5**.
:::
::::

:::trick{#trick-capacity title="Count what one colour can cover" depth="quick"}
One colour covers at most ⌊n/2⌋ edges. More than **Δ · ⌊n/2⌋** edges? Then the answer is Δ + 1.

- **Works when:** n is odd and the graph has many edges.
- **Fails when:** the edges fit. That proves nothing: the Petersen graph has 15 = 3 · 5 edges, and still needs 4 colours.
- **Example:** a cycle of 7: 2 colours cover 6 edges, so it needs 3.
:::

:::trick{#trick-two-sides-delta title="Two sides: take the largest degree" depth="quick"}
Is the graph bipartite? Then the answer is **Δ**, without any drawing.

- **Works when:** there is no odd cycle, also when two vertices are joined by several edges.
- **Fails when:** there is an odd cycle. A triangle has Δ = 2 and needs 3.
- **Example:** $K_{4,6}$ needs 6 colours.
:::

Your turn:

:::machine{#fig-own-edges spec="dm-14-own-edges" depth="quick"}
:::

::::example{#ex-tree-edges view="row" level="easy" title="The edges of a tree" adds="for a tree the largest degree is the answer" depth="quick"}
A tree has a vertex of degree 5, and no degree is larger. What is χ′?

:::step{why="It has no cycle."}
A tree is bipartite.
:::

:::answer
**5**.
:::
::::

::::example{#ex-three-three view="row" level="easy" title="Three against three" adds="each colour can be a perfect matching" depth="quick"}
How many colours do the 9 edges of $K_{3,3}$ need?

:::step{why="So 3 are enough."}
Δ = 3, and the graph is bipartite.
:::

:::step{why="9 edges in 3 colours: every colour touches every vertex."}
Each colour covers 3 edges.
:::

:::answer
**3**.
:::

:::machine{#fig-edges-bipartite spec="dm-14-edges-bipartite" depth="quick"}
:::
::::

::::example{#ex-hub-edges view="row" level="medium" title="One vertex joined to all" adds="a new hub sets the bound, and the old vertices have a colour to spare for it" depth="quick"}
The vertex s is joined to all 5 vertices of $K_{2,3}$. How many colours do the edges need?

:::step{why="So at least 5 colours."}
s has degree 5.
:::

:::step{why="The figure finds such a colouring with 5."}
Each other vertex needs one free colour of its own for its edge to s.
:::

:::answer
**5** = Δ.
:::

:::machine{#fig-edges-hub spec="dm-14-edges-hub" depth="quick"}
:::
::::

::::example{#ex-line-graph view="row" level="medium" title="Edges as vertices" adds="colouring edges is colouring the vertices of the line graph" depth="quick"}
Make a new graph L: a vertex for each edge of $K_{1,5}$, joined when the two edges meet. What is χ(L)?

:::step{why="So L is $K_5$."}
The five edges all meet in the hub.
:::

:::answer
**5**, which is χ′ of $K_{1,5}$. In general χ(L) = χ′(G).
:::
::::

::::example{#ex-petersen-edges view="row" level="gate" title="Degree 3, and 4 colours" adds="even when the edges would fit, Δ colours can fail" depth="quick"}
Every vertex of the Petersen graph has degree 3. Are 3 colours enough for its edges?

:::machine{#fig-edges-petersen spec="dm-14-edges-petersen" depth="quick"}
:::

:::step{why="So counting does not decide."}
15 edges would fit into 3 colours of 5.
:::

:::step{why="This is the best known example. Remember it."}
Trying all ways shows that 3 fail.
:::

:::answer
**No: 4.**
:::
::::

:::pyq{id="cse-2020-cs-52" view="row" title="One more vertex, joined to every other" tests="ex-hub-edges" depth="quick"}
:::

:::practice{id="nx-dm-14-03-q01" view="row" title="An odd cycle with a hub" depth="quick"}
:::

:::practice{id="nx-dm-14-03-q02" view="row" title="Which graphs need Δ + 1?" depth="quick"}
:::

## Rounds and timetables

**Spot it:** “everybody plays everybody”, “rounds”, “periods”, and nobody can be in two places at once.

Who meets is a vertex, a meeting is an edge, a round is a colour.

:::machine{#fig-rounds spec="dm-14-rounds" depth="quick"}
:::

**Rule:** n players, everybody against everybody: n − 1 rounds if n is even, **n rounds if n is odd**. A timetable of teachers and
classes needs as many periods as the busiest teacher or class.

::::example{#ex-busiest level="medium" title="The busiest one decides" depth="quick"}
Three teachers give lessons to three classes. How many periods are needed?

| | P | Q | R |
|---|---|---|---|
| A | 2 | 1 | 0 |
| B | 1 | 1 | 2 |
| C | 0 | 2 | 1 |

:::step{why="These are the degrees."}
The rows add up to 3, 4, 3 and the columns to 3, 4, 3.
:::

:::step{why="So the largest degree is enough, also with several lessons for one pair."}
Teachers and classes are two sides.
:::

:::answer
**4 periods**.
:::
::::

:::trick{#trick-ghost title="Give the odd one a ghost" depth="quick"}
An odd number of teams? Add a ghost team. Who plays the ghost rests. Then use **n + 1 teams, n rounds**.

- **Works when:** everybody meets everybody once.
- **Fails when:** only some pairs meet. Five teams in a ring, each playing its two neighbours, need 3 rounds and not 5.
- **Example:** 9 teams: as 10 teams, so 9 rounds with 4 real games each.
:::

:::trick{#trick-rooms title="Only r rooms" depth="quick"}
Periods = the larger of **Δ** and **lessons ÷ rooms, rounded up**.

- **Works when:** there are two sides, such as teachers and classes.
- **Fails when:** there is one group only. Three teams with 2 pitches: the larger of 2 and 3/2 is 2, but they need 3 rounds.
- **Example:** 10 lessons, Δ = 4, 2 rooms: 5 periods.
:::

::::example{#ex-five-teams view="row" level="easy" title="Five teams" adds="with an odd number somebody rests in every round" depth="quick"}
Five teams, everybody against everybody. How many rounds?

:::step{why="A fifth team is always left over."}
10 games, at most 2 in a round.
:::

:::answer
**5 rounds**. Each team rests once.
:::

:::machine{#fig-rounds-odd spec="dm-14-rounds-odd" depth="quick"}
:::
::::

::::example{#ex-eight-teams view="row" level="medium" title="Eight teams" adds="with an even number every round can be full" depth="quick"}
Eight teams, everybody against everybody. How many rounds, and how many games in each?

:::step{why="Nobody has to rest."}
28 games, 4 in a round.
:::

:::step{why="Keep one team in the middle and turn the others round it."}
Seven full rounds exist.
:::

:::answer
**7 rounds of 4 games**.
:::

:::machine{#fig-rounds-eight spec="dm-14-rounds-eight" depth="quick"}
:::
::::

::::example{#ex-exam-slots view="row" level="medium" title="Exams are different" adds="first ask what gets the colour: here the vertices" depth="quick"}
Two exams with a common student must be at different times. Is this edge colouring?

:::step{why="So exams are vertices, and clashes are edges."}
The exams get the times, and a common student is the clash.
:::

:::answer
**No**, it is vertex colouring: the fewest times are χ. When the **meetings** get the times, it is edge colouring.
:::
::::

::::example{#ex-three-teachers view="row" level="gate" title="Seven lessons" adds="a drawn timetable shows a free period for everybody below the largest degree" depth="quick"}
Teachers a, b, c and classes p, q, r meet as drawn. How many periods, and who has a free one?

:::machine{#fig-timetable spec="dm-14-timetable" depth="quick"}
:::

:::step{why="The largest degree is 3."}
c has 3 lessons, p has 3.
:::

:::step{why="Whoever has 2 lessons is free once."}
Two sides, so 3 periods are enough.
:::

:::answer
**3 periods.** a, b, q and r each have one or more free.
:::
::::

:::practice{id="nx-dm-14-03-q03" view="row" title="Rounds for 11 teams" depth="quick"}
:::

:::practice{id="nx-dm-14-03-q04" view="row" title="Periods from a table" depth="quick"}
:::

:::practice{id="nx-dm-14-03-q05" view="row" title="The same lessons with two rooms" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Edges that meet get different colours. Each colour is a matching.
- χ′ is Δ or Δ + 1.
- Bipartite: exactly Δ.
- More than Δ · ⌊n/2⌋ edges: Δ + 1.
- Petersen: Δ = 3 and χ′ = 4.
- Everybody against everybody: n − 1 rounds for even n, n for odd n.
- Timetable: the busiest teacher or class.
:::

Next: [pairs that never meet: matchings](lesson:matching).
