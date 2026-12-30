---
id: euler-hamilton
subject: dm
chapter: graph-theory
title: Euler and Hamilton
order: 5
prerequisites: [connectivity]
pyq_topics: [dm/graphs, dm/combinatorics]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every tour, count of cycles, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l8_05_euler_hamilton.py."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and Its Applications (section 10.5); D. B. West, Introduction to Graph Theory (sections 1.2 and 7.2)."
updated: "2026-12-30"
---

The city of Königsberg had a river, an island and seven bridges. On Sundays people tried to take a walk that crosses every bridge exactly once. Nobody managed it, and nobody knew whether they were clumsy or whether it was impossible.
In 1736 Leonhard Euler looked at the map and threw almost all of it away: streets, lengths, houses. He kept four pieces of land and seven bridges, counted at each piece of land how many bridges start there, and was finished in one line. It was the first theorem about graphs.

:::why{#why-euler depth="quick"}
- **The problem:** A walk shall use everything exactly once. Every **edge**: a street sweeper, a drill, a pen that must not be lifted. Or every **vertex**: a salesman, a robot arm visiting holes on a board.
- **The obvious way:** Try all walks.
- **Where it hurts:** Even for 20 places there are more than $10^{16}$ round trips.
- **The idea:** For the edges, one look at the degrees decides. For the vertices **no** such rule is known. Two questions that sound alike, one easy, one among the hardest we have.
:::

:::terms{#terms-euler depth="quick"}
- **Euler circuit:** a closed walk that uses every edge exactly once.
- **Euler trail:** the same, but it starts and ends at different vertices.
- **Hamiltonian cycle:** a cycle through every vertex exactly once.
- **Hamiltonian path:** a path through every vertex exactly once.
- **Eulerian / Hamiltonian graph:** a graph that has the circuit / the cycle.
:::

## Where this fits

- The Euler rule needs only [degrees](lesson:graph-basics) and [connectivity](lesson:connectivity).
- Hamiltonian cycles in $K_n$ are counted like cycles with names in [isomorphism](lesson:isomorphism-complements): $\frac{(n-1)!}{2}$.
- In the theory of computation the two questions stand for two worlds: Euler is in P, Hamilton is NP-complete.

:::table{#radar title="GATE radar: Euler and Hamilton" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 3 (2007–2019) |
| Pattern 1 | Which graph has an Euler circuit? 2007 (and 2008, with one new vertex) |
| Pattern 2 | How many cycles are in $K_n$? 2012, 2019 |
| Also in | 2022: properties of the Petersen graph |
| What examiners test | "connected" as a hidden condition, and the factor 2 for the two directions |
:::

## Every edge once

:::intuition{#euler-intuition title="In and out" depth="standard"}
Whenever you pass a piece of land, you use two bridges: one to come in, one to go out. So the bridges there are used up in pairs. If a place has an odd number of bridges, one of them stays alone. That can only be right at the start or at the end of the walk. A walk has one start and one end. In Königsberg **four** places are odd.
:::

**Try it: draw without lifting the pen.**

:::machine{#fig-euler spec="dm-08-euler" depth="quick"}
:::

- **Königsberg:** try as long as you like, then look at the degrees.
- **The house:** two odd corners. Start at one of them, and you will end at the other.
- **All of five:** all degrees 4. Start anywhere.
- **2007: C with 7:** the complement of a cycle. The degree is $7 - 3 = 4$.

:::theorem{#euler name="Euler's theorem" depth="standard"}
Let $G$ be connected, apart from isolated vertices. Then

- $G$ has an **Euler circuit** exactly if every degree is even;
- $G$ has an **Euler trail** (with different ends) exactly if exactly **two** degrees are odd. The trail starts at one of these vertices and ends at the other.
:::

:::proof{#proof-euler of="Euler's theorem" depth="standard"}
**Idea first:** walk until you are stuck, then insert what you left out.

- **Necessary.** Passing a vertex uses two edges. In a circuit the start and the end fit together, too.
- **Enough.** Let all degrees be even. Walk from $v$ and never use an edge twice. At every other vertex an odd number of its edges is used when you arrive, so one is left to leave by. You can only get stuck at $v$: a closed walk.
- If edges are left, one of them touches your walk, because $G$ is connected. The left edges again have even degrees. Walk a second closed walk there and insert it.
- Repeat until nothing is left.
- **Two odd vertices.** Add an edge between them. Now all are even: take the circuit and remove the added edge.
:::

:::trick{#trick-euler title="The families at a glance" depth="standard"}
| Graph | Euler circuit | Euler trail only |
|:--|:--|:--|
| $K_n$ | $n$ odd | $n = 2$ |
| $K_{m,n}$ | $m$ and $n$ both even | one of them is 2, the other odd; or $K_{1,1}$, $K_{1,2}$ |
| cube $Q_n$ | $n$ even | $n = 1$ |
| wheel $W_n$ | never | never |
| complement of $C_n$, $n \ge 5$ | $n$ odd | never |

**When it fails:** always check that the graph hangs together. Two separate triangles have only even degrees and no Euler circuit.
:::

:::trap{#trap-regular title="Even and regular is not enough" depth="quick"}
2007 option A: "any $k$-regular graph where $k$ is even". The degrees are fine, but nobody said **connected**. Two separate triangles are 2-regular. Option C, the complement of $C_{25}$, has degree 22 and is connected.
:::

## Worked examples: Euler

::::example{#ex-eu-which level="easy" title="Four candidates" depth="quick"}
Which of $K_4$, $K_5$, $K_{2,4}$ and the wheel $W_4$ have an Euler circuit?

:::step{why="$K_4$: all degrees 3."}
No.
:::

:::step{why="$K_5$: all degrees 4."}
Yes.
:::

:::step{why="$K_{2,4}$: degrees 4 and 2."}
Yes.
:::

:::step{why="$W_4$: the rim has degree 3."}
No.
:::

:::answer
$K_5$ and $K_{2,4}$.
:::
::::

::::example{#ex-eu-comp level="medium" title="The complement of a cycle" depth="standard"}
For which $n \ge 5$ does the complement of $C_n$ have an Euler circuit?

:::step{why="Degree in the complement."}
$n - 1 - 2 = n - 3$, even exactly for odd $n$.
:::

:::step{why="Connected?"}
In $C_n$ two vertices miss each other as soon as $n \ge 5$, and any two are at most 2 steps apart in the complement.
:::

:::answer
For all odd $n \ge 5$.
:::
::::

::::example{#ex-eu-add level="medium" title="As few edges as possible" depth="standard"}
A connected graph has exactly 6 vertices of odd degree. How many edges must be added at least to get an Euler circuit? (Parallel edges are allowed.)

:::step{why="What does one edge do?"}
It changes the parity of two vertices.
:::

:::step{why="Pair up the odd vertices."}
$\frac{6}{2} = 3$ edges.
:::

:::answer
3.
:::
::::

::::example{#ex-eu-line level="gate" title="From edges to vertices" depth="standard"}
$G$ has an Euler circuit. Show that its line graph $L(G)$ has a Hamiltonian cycle and an Euler circuit.

:::step{why="The circuit visits the edges of $G$ in an order in which neighbours share a vertex."}
That is a closed tour through all vertices of $L(G)$: a Hamiltonian cycle.
:::

:::step{why="The degree of $uv$ in $L(G)$."}
$\deg(u) + \deg(v) - 2$ is even, and $L(G)$ is connected.
:::

:::answer
Both exist. The other way round it is not true: $K_4$ has no Euler circuit, but $L(K_4)$ has both.
:::
::::

**Recap.** Connected and all degrees even: circuit. Exactly two odd: trail between them. Four or more odd: impossible.

## Finding the tour, and repairing a bad graph

:::intuition{#hierholzer-intuition title="Detours on detours" depth="standard"}
You are back at the start, but some streets are not swept yet. Look at your route: at some corner an unswept street begins. On your next trip, when you come to this corner, first make a round through unswept streets until you are at the corner again, and then go on as before.
:::

:::viz{#viz-splice spec="splice-the-rounds" mode="animate" depth="standard"}
:::

:::theorem{#strokes name="How many strokes?" depth="standard"}
A connected graph with $2k$ odd vertices, $k \ge 1$, can be drawn with $k$ strokes that together use every edge exactly once, and not with fewer.
:::

:::proof{#proof-strokes of="how many strokes" depth="standard"}
**Idea first:** every stroke has two ends.

- At an odd vertex at least one stroke must start or end. $2k$ such vertices need at least $k$ strokes.
- Add $k$ edges that pair up the odd vertices. Now there is an Euler circuit. Take the $k$ edges out again: it falls into $k$ strokes.
:::

:::trick{#trick-postman title="The postman's problem" depth="standard"}
A postman must walk every street at least **once** and come home. Streets may be walked twice, but as little as possible.

1. Find the odd vertices.
2. Pair them up so that the total of the shortest ways between partners is as small as possible.
3. Walk these ways twice. Total = all streets + those ways.

**Example:** in the graph of the house the two odd corners are neighbours. One street is walked twice: $8 + 1 = 9$.

**When it fails:** do not pair by feeling. With 4 odd vertices there are 3 ways to pair them; compare all three.
:::

:::trick{#trick-fleury title="Another way: never burn a bridge" depth="standard"}
You can also find the tour in one go (Fleury). Rub out every edge you walk, and obey one rule: take a **bridge** of what is left only if there is nothing else. A bridge that you cross too early leaves a part behind you to which you cannot return.

**Example:** in the graph $ab, bc, ca, cd, de, ec$ start at $a$: $a, b, c$. Now $ca$ would be a bridge of the rest $\{ca, cd, de, ec\}$. So go to $d$ first: $a, b, c, d, e, c, a$.

**When it fails:** never, but it is slow, because each step needs a bridge test. Inserting rounds touches every edge once, so it needs only $O(|E|)$ time. If an exam asks for the time to find an Euler circuit, that is the answer.
:::

:::trap{#trap-direction title="Directed graphs" depth="quick"}
In a directed graph a circuit needs **in-degree = out-degree** at every vertex. Even degrees are not enough: two edges that both come in cannot be passed.
:::

:::definition{#debruijn-def term="All words in one ring" depth="quick"}
Take the $2^{k-1}$ bit strings of length $k - 1$ as vertices and draw an edge from $x$ to $y$ for each word of length $k$ that starts with $x$ and ends with $y$. Every vertex has two edges in and two out. So there is a directed Euler circuit: a ring of $2^k$ bits in which every word of length $k$ occurs exactly once.
:::

## Worked examples: tours

::::example{#ex-hi-run level="easy" title="Insert the rounds" depth="quick"}
A graph has the edges $ab, bc, ca, cd, de, ec$. Your first round is $a, b, c, a$. Complete it.

:::step{why="What is left?"}
$cd, de, ec$: a round that starts at $c$.
:::

:::step{why="Insert it at $c$."}
$a, b, [c, d, e, c], a$.
:::

:::answer
$a, b, c, d, e, c, a$ with all 6 edges.
:::
::::

::::example{#ex-hi-strokes level="medium" title="Strokes for a complete graph" depth="standard"}
How many strokes do you need for $K_6$? How many edges must be removed to leave an Euler circuit?

:::step{why="All 6 degrees are 5, so odd."}
$\frac{6}{2} = 3$ strokes.
:::

:::step{why="Remove edges so that every degree becomes even."}
Every vertex must lose at least one edge: three separate edges are enough.
:::

:::answer
3 and 3. The remaining graph has degree 4 everywhere: an octahedron.
:::
::::

::::example{#ex-hi-postman level="gate" title="Nine crossings" depth="standard"}
The streets form a grid of 3 times 3 crossings; every street between neighbours has length 1. How long is the shortest round trip through all streets?

:::step{why="Streets."}
$2 \cdot 3 \cdot 2 = 12$.
:::

:::step{why="Odd crossings."}
The 4 middles of the sides have degree 3; corners 2, centre 4.
:::

:::step{why="Pair them."}
Any two middles are 2 apart, so $2 + 2 = 4$.
:::

:::answer
$12 + 4 = 16$.
:::
::::

::::example{#ex-hi-ring level="gate" title="All words of three bits" depth="standard"}
Find a ring of 8 bits that contains each of the 8 words of length 3.

:::step{why="Vertices $00, 01, 10, 11$; each word is an edge."}
8 edges, two in and two out everywhere.
- Walk: $00 \to 00 \to 01 \to 11 \to 11 \to 10 \to 01 \to 10 \to 00$.
:::

:::step{why="Write down the first bit of each vertex."}
$0, 0, 0, 1, 1, 1, 0, 1$.
:::

:::answer
The ring $00011101$: read three bits from every position.
:::
::::

**Recap.** Insert rounds until nothing is left. $2k$ odd vertices: $k$ strokes. The postman pairs the odd vertices as cheaply as possible.

## Every vertex once

:::intuition{#hamilton-intuition title="A round table" depth="standard"}
Guests should sit at a round table so that everybody knows both neighbours. If everybody knows nearly everybody, that is easy. If one person is the only link between two groups, it is impossible: the table would have to pass through that person twice. Between "easy" and "impossible" lies a wide area in which you can only search.
:::

**Try it: visit every vertex.**

:::machine{#fig-hamilton spec="dm-08-hamilton" depth="quick"}
:::

- **Cube:** possible, and in many ways.
- **Three and four:** you must change sides at every step. Count the sides.
- **A cut vertex:** you would need it twice.
- **2022: Petersen:** none of the simple tests forbids it. And yet there is no such cycle, only a path.

:::theorem{#ham-necessary name="Tests that can say no" depth="standard"}
If $G$ has a Hamiltonian cycle, then

- removing any $s$ vertices leaves **at most $s$** pieces; so there is no cut vertex;
- if $G$ is bipartite, both sides have the same size;
- every degree is at least 2, and at a vertex of degree 2 both edges are on the cycle.

For a Hamiltonian **path**: at most $s + 1$ pieces, and the sides differ by at most 1.
:::

:::proof{#proof-necessary of="tests that can say no" depth="standard"}
**Idea first:** look at the cycle alone.

- Removing $s$ vertices from a cycle leaves at most $s$ pieces. The other edges of $G$ can only join pieces.
- In a bipartite graph the cycle goes left, right, left, right. So it meets both sides equally often.
- The cycle passes each vertex with two edges.
- A path behaves like a cycle with one edge missing: one more piece.
:::

:::theorem{#dirac name="Dirac and Ore: tests that can say yes" depth="standard"}
Let $G$ be simple with $n \ge 3$ vertices.

- **Dirac:** if every degree is at least $\frac{n}{2}$, then $G$ has a Hamiltonian cycle.
- **Ore:** if $\deg(u) + \deg(v) \ge n$ for all $u, v$ that are not adjacent, then $G$ has one.
:::

:::proof{#proof-dirac of="Dirac and Ore" depth="standard"}
**Idea first:** take a longest path and turn a part of it round.

- By Ore's condition $G$ is connected: two vertices that are not adjacent have a common neighbour.
- Take a longest path $x_1, \dots, x_k$. All neighbours of $x_1$ and $x_k$ lie on it, otherwise it could be longer.
- If $x_1$ and $x_k$ are not adjacent: mark each $i$ with $x_1 x_{i+1}$ an edge, and each $i$ with $x_i x_k$ an edge. Together at least $n$ marks for at most $k - 1 < n$ places. So one $i$ has both marks.
- Then $x_1, \dots, x_i, x_k, x_{k-1}, \dots, x_{i+1}, x_1$ is a cycle through all of the path.
- If a vertex were missing, one would be adjacent to the cycle, and we could make a longer path. So the cycle contains all vertices.
:::

:::theorem{#tournament name="Everybody plays everybody" depth="standard"}
If every two of $n$ players have played one game without a draw, then the players can be written in a row so that each one has beaten the next. In other words: a complete graph with a direction on every edge has a directed Hamiltonian path.
:::

:::proof{#proof-tournament of="everybody plays everybody" depth="standard"}
**Idea first:** put the players in one after the other, as in insertion sort.

- Let $x_1, x_2, \dots, x_k$ be a row for $k$ players, and let $y$ be new.
- If $y$ has beaten $x_1$, put $y$ in front. If $y$ has beaten nobody in the row, put $y$ at the end.
- Otherwise take the first $x_i$ whom $y$ has beaten. Then $x_{i-1}$ has beaten $y$, so $y$ fits between the two.
:::

:::trick{#trick-ham title="In this order" depth="standard"}
1. A cut vertex or a vertex of degree 1? **No.**
2. Bipartite with different sides? **No.** ($K_{m,n}$ is Hamiltonian exactly if $m = n \ge 2$.)
3. Remove a few vertices of large degree. More pieces than removed? **No.**
4. All degrees at least $\frac{n}{2}$? **Yes.**
5. Otherwise look for a cycle, starting with the forced edges at vertices of degree 2.

**When it fails:** $C_{100}$ has degree 2 only, far below $\frac{n}{2}$, and is Hamiltonian. Dirac's test never says no.
:::

:::trap{#trap-both title="The two properties have nothing to do with each other" depth="quick"}
| | Hamiltonian | not Hamiltonian |
|:--|:--|:--|
| **Euler circuit** | $K_5$ | two triangles sharing a vertex |
| **no Euler circuit** | $K_4$ | the star $K_{1,3}$ |
:::

## Worked examples: Hamilton

::::example{#ex-ha-table level="easy" title="Ten guests" depth="quick"}
Ten people sit at a round table. Each of them knows at least 5 of the others. Can everybody sit between two acquaintances?

:::step{why="$n = 10$, all degrees $\ge 5 = \frac{n}{2}$."}
Dirac's condition holds.
:::

:::step{why="What does a Hamiltonian cycle say?"}
Who sits next to whom: it is a seating plan.
:::

:::answer
Yes.
:::
::::

::::example{#ex-ha-board level="medium" title="A closed tour on five by five" depth="standard"}
A rook moves one square at a time on a $5 \times 5$ board. Can it visit every square once and return to the start?

:::step{why="Colour the squares like a chessboard."}
Every step changes the colour: bipartite.
:::

:::step{why="25 squares."}
13 of one colour, 12 of the other.
:::

:::answer
No. A tour without return is possible: snake from row to row, starting on the larger colour.
:::
::::

::::example{#ex-ha-pieces level="gate" title="Take vertices away" depth="standard"}
A graph has the vertices $a, b$ and four others, each of which is adjacent to $a$ and $b$ only. Is there a Hamiltonian cycle? A Hamiltonian path?

:::step{why="Remove $a$ and $b$."}
4 pieces.
:::

:::step{why="Cycle: at most 2 pieces allowed."}
No.
:::

:::step{why="Path: at most 3 allowed."}
No.
:::

:::answer
Neither. The graph is $K_{2,4}$, which **has** an Euler circuit.
:::
::::

::::example{#ex-ha-gray level="gate" title="A tour of the cube" depth="standard"}
Show that the cube $Q_n$ has a Hamiltonian cycle for every $n \ge 2$.

:::step{why="$n = 2$: $00, 01, 11, 10$."}
A cycle, one bit changes each time.
:::

:::step{why="From $n$ to $n + 1$."}
Take the list with a 0 in front, then the list **backwards** with a 1 in front.
:::

:::step{why="The two seams."}
There only the new bit changes.
:::

:::answer
Always. This list is the Gray code; for $n = 3$: $000, 001, 011, 010, 110, 111, 101, 100$.
:::
::::

**Recap.** No: cut vertex, unequal sides, too many pieces. Yes: all degrees at least $\frac{n}{2}$. In between: search.

:::table{#easy-hard title="Two questions that sound alike" depth="quick"}
| | Every edge once | Every vertex once |
|:--|:--|:--|
| Rule for yes and no | degrees and connected | none is known |
| Finding it | insert rounds, $O(\lvert E \rvert)$ | search; dynamic programming over subsets needs $O(n^2 2^n)$ steps |
| Convince somebody of a **yes** | show the tour | show the cycle |
| Convince somebody of a **no** | show an odd vertex | no short proof is known in general |
| Class | P | NP-complete |
:::

The last but one row is the deep difference. For the Petersen graph you must go through all cases to be sure of the no.

## Counting cycles in complete graphs

:::theorem{#count-cycles name="Cycles in the complete graph" depth="standard"}
For $3 \le k \le n$ the graph $K_n$ with labelled vertices has

$$\binom{n}{k} \cdot \frac{(k-1)!}{2}$$

cycles of length $k$. For $k = n$ these are the $\dfrac{(n-1)!}{2}$ Hamiltonian cycles.
:::

:::proof{#proof-count of="cycles in the complete graph" depth="standard"}
**Idea first:** a cycle has no beginning and no direction.

- Choose the $k$ vertices.
- Write them in a row: $k!$ ways.
- The same cycle is written $2k$ times: $k$ starting points, 2 directions. $\frac{k!}{2k} = \frac{(k-1)!}{2}$.
:::

:::trick{#trick-count title="Variations" depth="standard"}
- Through a given edge: treat the edge as one piece. $(n - 2)!$ Hamiltonian cycles.
- $K_{n,n}$: $\frac{n!\,(n-1)!}{2}$.
- Without a common edge: $K_n$ with odd $n$ splits completely into $\frac{n-1}{2}$ Hamiltonian cycles.

**When it fails:** if directions count (a round trip and its reverse are different), leave out the division by 2. 2019 accepted both $\frac{(n-1)!}{2}$ and $(n-1)!$ for this reason.
:::

:::trap{#trap-2012 title="A question without a right option" depth="quick"}
2012 asks for the cycles of length 4 in the labelled $K_6$: $\binom{6}{4} \cdot 3 = 45$. That was not among the options 15, 30, 90, 360, and everybody got the marks. If your answer is not there, check the two factors again, and then trust it.
:::

::::check{#check-cycles title="Quick check" depth="quick"}
How many triangles are in $K_8$? Use the formula, and check it another way.

:::answer
$\binom{8}{3} \cdot \frac{2!}{2} = 56$. Three vertices form exactly one triangle, so it must be $\binom{8}{3}$.
:::
::::

## Worked examples: counting

::::example{#ex-cc-seven level="easy" title="Round trips through seven towns" depth="quick"}
How many Hamiltonian cycles has $K_7$?

:::step{why="$\frac{(7-1)!}{2}$."}
$\frac{720}{2}$.
:::

:::step{why="Why not 7!?"}
Start and direction do not matter.
:::

:::answer
360.
:::
::::

::::example{#ex-cc-edge level="medium" title="Through one road" depth="standard"}
How many Hamiltonian cycles of $K_6$ use the edge $ab$?

:::step{why="By the rule."}
$(6 - 2)! = 24$.
:::

:::step{why="Check: there are 60 cycles with 6 edges each, spread evenly over 15 edges."}
$\frac{60 \cdot 6}{15} = 24$.
:::

:::answer
24.
:::
::::

::::example{#ex-cc-bip level="gate" title="Men and women in turn" depth="standard"}
In how many ways can 4 women and 4 men sit in a ring in turn, if only the neighbours matter?

:::step{why="That is a Hamiltonian cycle in $K_{4,4}$."}
$\frac{4! \cdot 3!}{2}$.
:::

:::step{why="Why?"}
Fix one woman; place the men in $4!$ ways and the other women in $3!$ ways; divide by the two directions.
:::

:::answer
72.
:::
::::

::::example{#ex-cc-days level="gate" title="New neighbours every day" depth="standard"}
Nine people sit at a round table every day. Nobody may have the same neighbour twice. For how many days does it work at most?

:::step{why="Each person has 8 others and uses up 2 a day."}
At most 4 days.
:::

:::step{why="Is it possible?"}
$K_9$ splits into $\frac{9-1}{2} = 4$ Hamiltonian cycles.
:::

:::answer
4 days.
:::
::::

**Recap.** Choose the vertices, then $\frac{(k-1)!}{2}$. Start and direction do not count.

:::world{#world-euler depth="standard"}
- **Reading DNA:** the machine reads millions of short pieces. A program builds the graph of overlapping words and looks for an Euler path in it, the same graph as the ring of bits.
- **Winter service, refuse collection:** the postman's problem, every morning.
- **Drilling circuit boards:** a Hamiltonian path through thousands of holes, as short as possible.
- **Position sensors:** a disc with a Gray code changes only one bit from position to position, so a reading on the border is never far off.
- **Königsberg today** is called Kaliningrad. Two of the seven bridges no longer stand, and an Euler trail is possible now.
:::

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-2007-cs-23" tests="trap-regular,ex-eu-comp" depth="standard"}
:::

:::pyq{id="cse-2012-cs-38" tests="count-cycles,trap-2012" depth="standard"}
:::

:::pyq{id="cse-2019-cs-12" tests="count-cycles,trick-count" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-08-05-q01" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q02" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q03" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q04" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q05" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q06" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q07" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q08" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q09" depth="standard"}
:::

:::practice{id="nx-dm-08-05-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Euler and Hamilton on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Euler circuit | connected, all degrees even |
| Euler trail | connected, exactly two odd degrees: start and end |
| $2k$ odd vertices | $k$ strokes |
| Postman | all edges + cheapest pairing of the odd vertices |
| Directed circuit | in-degree = out-degree everywhere |
| Not Hamiltonian | cut vertex; unequal sides; $s$ removed, more than $s$ pieces |
| Hamiltonian for sure | all degrees $\ge \frac{n}{2}$ |
| Cycles of length $k$ in $K_n$ | $\binom{n}{k}\frac{(k-1)!}{2}$ |
| Hamiltonian cycles | $K_n$: $\frac{(n-1)!}{2}$; $K_{n,n}$: $\frac{n!(n-1)!}{2}$ |
:::

## Common mistakes

- Mixing up the two names. **E**uler: **e**dges.
- Forgetting "connected" in Euler's theorem.
- Reading Dirac's theorem backwards: small degrees do not forbid a Hamiltonian cycle.
- Dividing only by $k$ and not by the 2 directions.
- Taking every graph with an Euler circuit for Hamiltonian.
