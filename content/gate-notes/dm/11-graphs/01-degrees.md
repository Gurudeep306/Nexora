---
id: degrees
subject: dm
chapter: graphs
title: Degrees and the handshake lemma
order: 1
prerequisites: []
pyq_topics: [dm/graphs]
est_minutes: 40
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dm/ch11_lessons.py, ch11_tricks.py and ch11_practice.py."
  - "PYQs: src/gate/questions.json (dm/graphs); every key derived again in _checks/dm/ch11_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 10, and West, Introduction to Graph Theory, chapter 1."
updated: "2026-12-23"
---

Many graph questions hide one sentence: **an edge has two ends.** Learn to count ends, and you can find missing
vertices, reject impossible networks and test a list of degrees in under a minute.

## Every edge has two ends

Draw a graph one edge at a time. Watch the number beside each vertex.

:::machine{#fig-degrees spec="dm-11-degrees" depth="quick"}
:::

:::definition{#degree-def term="Graph and degree" depth="quick"}
A **graph** has vertices, and edges that join two of them. The **degree** of a vertex is the number of edge ends at it.

A **simple** graph has no loop (an edge from a vertex to itself) and no two edges between the same pair.
:::

So $n$ is the number of vertices, $m$ the number of edges, and

$$\sum_{v} \deg(v) = 2m$$

This is the **handshake lemma**. In this chapter graphs are simple and undirected unless the text says something else.

## Add up the degrees

**Spot it:** edges and degrees are given, and the number of vertices is asked, or the other way round.

There are $2m$ ends to hand out. If every vertex must get at least 3, how many vertices can there be?

:::machine{#fig-share spec="dm-11-share" depth="quick"}
:::

**Rule:** all degrees at least $d$ give $n \le \lfloor 2m/d \rfloor$. All degrees equal to $d$ give $m = nd/2$.

::::example{#ex-ledger level="medium" title="Some degrees are missing" depth="quick"}
A graph has 15 edges. Four vertices have degree 2, two have degree 5, and all others have degree 3. How many vertices
are there?

:::step{why="Every edge has two ends, whatever the graph looks like."}
There are $2 \times 15 = 30$ ends.
:::

:::step{why="The known vertices take their share first."}
$4 \times 2 + 2 \times 5 = 18$, so 12 ends are left.
:::

:::answer
$12 \div 3 = 4$ more vertices. Together $4 + 2 + 4 = 10$.
:::
::::

:::machine{#fig-ledger spec="dm-11-ex-ledger" depth="quick"}
:::

:::trick{#trick-round-down title="Least degree: divide and round down" depth="quick"}
“Every degree is at least $d$, at most how many vertices?” Take $2m \div d$ and drop the fraction.

- **Works when:** the edges fit: that many vertices have at least $m$ pairs.
- **Fails when:** they do not. 8 edges and degrees at least 4 give 4, but 4 vertices have only 6 pairs: no such graph.
- **Example:** 20 edges, degrees at least 3: $40 \div 3$ gives 13.
:::

:::trick{#trick-average title="Compare with the average" depth="quick"}
The average degree is $2m/n$. Some vertex is at or below it, and some vertex is at or above it.

- **Works when:** the question says “must have a vertex of degree at least (at most)…”.
- **Fails when:** it says “exactly”. Degrees 3, 3, 3, 1, 1, 1 have average 2, and no vertex has degree 2.
- **Example:** 10 vertices, 14 edges: the average is 2.8, so some degree is 2 or less, and some is 3 or more.
:::

::::example{#ex-loop view="row" level="easy" title="A loop and a double edge" adds="a loop adds 2 to one vertex, and the lemma still holds" depth="quick"}
The edges are ab, bb, bc and bc again. What is the degree of b?

:::step{why="Both ends of the loop bb are at b."}
The loop gives 2.
:::

:::step{why="Each of the other three edges has one end at b."}
$2 + 3 = 5$.
:::

:::answer
**5**. The sum is $1 + 5 + 2 = 8$, twice the 4 edges.
:::

:::machine{#fig-loop spec="dm-11-ex-loop" depth="quick"}
:::
::::

::::example{#ex-regular view="row" level="medium" title="Everybody has degree 3" adds="n times d must be even, and that is enough when d is below n" depth="quick"}
For which $n$ is there a simple graph on $n$ vertices with every degree 3?

:::step{why="3n is the sum of the degrees, so it must be even."}
$n$ is even.
:::

:::step{why="A vertex needs three others."}
$n \ge 4$. Join each vertex to both neighbours on a circle and to the opposite one.
:::

:::answer
For every even $n \ge 4$. Such a graph is called **3-regular**, or cubic.
:::

:::machine{#fig-regular spec="dm-11-ex-regular" depth="quick"}
:::
::::

::::example{#ex-inout view="row" level="medium" title="Four teams, no draws" adds="with arrows there are two sums, and each equals m, not 2m" depth="quick"}
Four teams play each other once. Three of them won 2, 2 and 1 games. How many games did the fourth win?

:::step{why="Draw an arrow from the winner to the loser. A win is an arrow that leaves."}
There are $\binom{4}{2} = 6$ games, so the wins add up to 6.
:::

:::answer
$6 - 5 = 1$. In a directed graph $\sum \text{in} = \sum \text{out} = m$.
:::

:::machine{#fig-inout spec="dm-11-ex-inout" depth="quick"}
:::
::::

::::example{#ex-sides view="row" level="gate" title="Two groups, edges only across" adds="with two sides each side alone adds up to m" depth="quick"}
Each of 12 students takes exactly 5 courses, and each course has exactly 4 of these students. How many courses are there?

:::step{why="Make an edge for each student and course. Every edge has one end in each group."}
Counted at the students: $12 \times 5 = 60$ edges.
:::

:::step{why="The same edges, counted at the courses."}
$4c = 60$.
:::

:::answer
**15 courses.**
:::

:::machine{#fig-sides spec="dm-11-ex-sides" depth="quick"}
:::
::::

::::example{#ex-board view="row" level="gate" title="Neighbours on a board" adds="group the vertices by how many neighbours they have" depth="quick"}
The cells of a 4 × 4 board are vertices. Two cells are joined when they touch, also at a corner. How many edges are there?

:::step{why="A corner cell touches 3 cells, another border cell 5, an inner cell 8."}
4 corners, 8 on the border, 4 inside: $4 \cdot 3 + 8 \cdot 5 + 4 \cdot 8 = 84$.
:::

:::answer
$84 \div 2 = 42$ edges. By directions: $12 + 12 + 18 = 42$.
:::

:::machine{#fig-board spec="dm-11-ex-board" depth="quick"}
:::
::::

:::pyq{id="cse-2017-2-cs-23" view="row" title="25 edges, every degree at least 3" tests="fig-share,trick-round-down" depth="quick"}
:::
:::pyq{id="cse-2014-1-cs-51" view="row" title="Neighbours on a 12 × 12 grid" tests="ex-board" depth="quick"}
:::
:::pyq{id="it-2004-it-37" view="row" title="27 edges, one group of degrees unknown" tests="ex-ledger" depth="quick"}
:::
:::pyq{id="cse-1994-a-2-5" view="row" title="Edges of a regular graph" tests="ex-regular" depth="quick"}
:::
:::practice{id="nx-dm-11-01-q01" view="row" title="Most vertices for 34 edges" depth="quick"}
:::
:::practice{id="nx-dm-11-01-q02" view="row" title="What must be true of 9 vertices?" depth="quick"}
:::

## Odd vertices come in pairs

**Spot it:** “each of the 9 … exactly 3”, “an odd number of friends”, “at least one … odd”.

A vertex is **odd** when its degree is odd. Add edges one by one and count the odd vertices after each.

:::machine{#fig-parity spec="dm-11-parity" depth="quick"}
:::

An edge changes both of its ends. Two even ends become odd, two odd ends become even, one of each trade places. The
number of odd vertices changes by 2 or not at all.

**Rule:** the number of odd vertices is **even**, in every graph.

::::example{#ex-phones level="easy" title="Seven phones, three lines each" depth="quick"}
Can 7 phones be connected so that each is joined to exactly 3 others?

:::step{why="Phones are vertices, lines are edges, and 3 is odd."}
All 7 vertices would be odd.
:::

:::answer
No. 7 is not even. With 6 or 8 phones it works.
:::
::::

:::trick{#trick-parity-rest title="Push the parity to the rest" depth="quick"}
Add the degrees you know. If the sum is odd, the other degrees must have an odd sum too, so **at least one** of them is odd.

- **Works when:** the group and the rest together are all the vertices.
- **Fails when:** an option says that **every** other vertex is odd. One is enough.
- **Example:** 5 vertices of degree 3 among 12: the sum is 15, so an odd number of the other 7 are odd.
:::

:::trick{#trick-two-odd title="Exactly two odd vertices: a path joins them" depth="quick"}
Each connected piece is a graph of its own, so it holds an even number of odd vertices. If there are only two, they sit in the same piece.

- **Works when:** exactly two vertices are odd.
- **Fails when:** there are four. In two separate edges ab and cd all four are odd, and no path joins a and c.
- **Example:** degrees 3, 2, 2, 2, 1: the vertices of degree 3 and 1 are connected.
:::

::::example{#ex-odd-star view="row" level="easy" title="The centre of a star" adds="arms are always odd, the centre only sometimes" depth="quick"}
A star has one centre joined to $k$ outer vertices. How many odd vertices has it for $k = 4$, and for $k = 3$?

:::step{why="Each outer vertex has degree 1, and the centre has degree k."}
$k = 4$: the 4 outer ones. $k = 3$: the 3 outer ones **and** the centre.
:::

:::answer
**4 both times.** The centre joins in exactly when it is needed to make the number even.
:::

:::machine{#fig-odd-star spec="dm-11-ex-odd-star" depth="quick"}
:::
::::

::::example{#ex-part view="row" level="medium" title="The edges that leave a group" adds="inside a group an edge counts twice, across its border once" depth="quick"}
Three vertices have degree 3 each. How many edges can join them to the other vertices?

:::step{why="An edge inside the group adds 2 to its sum, an edge that leaves it adds 1."}
$9 = 2 \cdot (\text{inside}) + (\text{leaving})$.
:::

:::step{why="Three vertices have at most three edges among them."}
Inside: 0, 1, 2 or 3.
:::

:::answer
**9, 7, 5 or 3**, always an odd number.
:::

:::machine{#fig-part spec="dm-11-ex-part" depth="quick"}
:::
::::

::::example{#ex-odd-path view="row" level="gate" title="Two odd vertices, two pieces" adds="the lemma holds in every connected piece" depth="quick"}
In a graph exactly two vertices, a and c, have odd degree. It may be disconnected. Must there be a path from a to c?

:::step{why="Suppose a and c were in different pieces, and look at the piece of a alone."}
It would be a graph with exactly **one** odd vertex.
:::

:::answer
Yes. One odd vertex alone is impossible, so c is in the same piece.
:::

:::machine{#fig-odd-path spec="dm-11-ex-odd-path" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-28" view="row" title="23 compounds in a lab" tests="trick-parity-rest" depth="quick"}
:::
:::pyq{id="cse-2013-cs-25" view="row" title="Two statements about degrees" tests="fig-parity" depth="quick"}
:::
:::pyq{id="cse-1995-b-72" view="row" title="Prove: odd vertices are even in number" tests="fig-parity,trick-parity-rest" depth="quick"}
:::
:::practice{id="nx-dm-11-01-q03" view="row" title="Four statements about 15 people" depth="quick"}
:::
:::practice{id="nx-dm-11-01-q04" view="row" title="How many edges may leave?" depth="quick"}
:::

## Two vertices of equal degree

**Spot it:** “no two vertices have the same degree”, “everybody shook a different number of hands”.

In a simple graph on $n$ vertices a degree is one of $0, 1, \dots, n - 1$. That is $n$ values for $n$ vertices. Try to
use each of them once.

:::machine{#fig-distinct spec="dm-11-distinct" depth="quick"}
:::

**Rule:** a simple graph with at least 2 vertices has two vertices of equal degree.

::::example{#ex-room level="easy" title="Who knows how many?" depth="quick"}
Five people are in a room, and knowing is mutual. Can they know 0, 1, 2, 3 and 4 others?

:::step{why="Somebody who knows 4 others knows everybody."}
Then nobody knows 0 people.
:::

:::answer
No. Two of the five always know equally many.
:::
::::

:::trick{#trick-zero-full title="0 and n − 1 kill each other" depth="quick"}
Look at both ends of a list of degrees. A vertex of degree $n - 1$ is joined to everybody, so a list with $n - 1$ and 0 is impossible.

- **Works when:** the graph is simple.
- **Fails when:** you cannot find both. 3, 3, 3, 1 has no 0 and is still impossible.
- **Example:** 5, 3, 2, 2, 2, 0 on six vertices: out, although the sum is even.
:::

:::trick{#trick-p4 title="Test the claim on a path" depth="quick"}
“True for every connected graph?” Try the path on 4 vertices: degrees 1, 2, 2, 1. It kills “all equal”, “all different” and “three are equal”.

- **Works when:** options must hold for **every** graph.
- **Fails when:** a false claim survives it. “Some vertex has degree 1” is true for the path and false for a cycle.
- **Example:** “every connected graph has a vertex of degree 3”: the path says no.
:::

::::example{#ex-loops-differ view="row" level="easy" title="Loops break the rule" adds="the rule needs a simple graph" depth="quick"}
With loops allowed, can two vertices have different degrees?

:::step{why="A loop at a gives 2, and the edge ab gives 1 to each."}
Edges aa and ab: a has 3, b has 1.
:::

:::answer
Yes. So check the word **simple** first.
:::

:::machine{#fig-loops-differ spec="dm-11-ex-loops-differ" depth="quick"}
:::
::::

::::example{#ex-best-six view="row" level="medium" title="As many different degrees as possible" adds="n − 1 different degrees can really be reached" depth="quick"}
How many different degrees can a simple graph on 6 vertices have?

:::step{why="Six different ones would need 0 and 5 together."}
At most **5**.
:::

:::step{why="A bound is an answer only when some graph reaches it."}
Number the vertices 1 to 6 and join $i$ and $j$ when $i + j \ge 7$. The degrees are 1, 2, 3, 3, 4, 5.
:::

:::answer
**5**, with exactly one equal pair.
:::

:::machine{#fig-best-six spec="dm-11-ex-best-six" depth="quick"}
:::
::::

::::example{#ex-party view="row" level="gate" title="Seven guests, seven different answers" adds="pair the largest with the smallest and take both away" depth="quick"}
The host, the host's partner and three more couples meet. Some shake hands, but never with their own partner. The host asks
the other 7: all answers differ. How many hands did the host's partner shake?

:::step{why="Nobody shakes hands with themselves or their partner, so the answers are 0 to 6."}
The person with 6 greeted all but one, and only the 0 was not greeted: 6 and 0 are partners.
:::

:::step{why="Take them away. Everybody else loses exactly one handshake."}
In the same way 5 and 1 are partners, then 4 and 2.
:::

:::answer
**3**, and the host shook 3 hands too.
:::

:::machine{#fig-party spec="dm-11-ex-party" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-3" view="row" title="True for every connected graph?" tests="trick-p4,fig-distinct" depth="quick"}
:::
:::pyq{id="cse-1991-b-16-b" view="row" title="Prove: degrees cannot all differ" tests="fig-distinct,trick-zero-full" depth="quick"}
:::
:::practice{id="nx-dm-11-01-q05" view="row" title="Nine people, different answers" depth="quick"}
:::

## Is this a degree sequence?

**Spot it:** four lists of numbers and “which can **not** be the degrees of a simple graph?”

An even sum is needed, but it is not enough. This test decides every list: **serve the largest one first.** Join it to the
next largest ones, lower each by 1, and start again.

:::machine{#fig-laid spec="dm-11-laid" depth="quick"}
:::

**Rule (Havel–Hakimi):** cross out the largest number $d$, take 1 from each of the next $d$ numbers, sort, repeat. All
zeros: a graph exists. A number that cannot be served: none does.

::::example{#ex-lay level="medium" title="Six numbers, four lines" depth="quick"}
Is 3, 3, 2, 2, 1, 1 a degree sequence?

:::step{why="The largest is 3, so the next three each lose 1."}
3, 2, 2, 1, 1 becomes 2, 1, 1, 1, 1.
:::

:::step{why="The largest is now 2, so the next two each lose 1."}
1, 1, 1, 1 becomes 0, 0, 1, 1. Two ones can serve each other.
:::

:::answer
Yes.
:::
::::

Now draw one yourself. Any graph with the right degrees is accepted.

:::machine{#fig-draw spec="dm-11-draw" depth="quick"}
:::

:::trick{#trick-filters title="Three filters before the real test" depth="quick"}
Strike out a list when its largest number is over $n - 1$, when its sum is odd, or when it holds both $n - 1$ and 0.

- **Works when:** you want to **reject** lists fast.
- **Fails when:** a list passes. 4, 4, 4, 2, 2 passes all three and is still impossible.
- **Example:** 6, 4, 3, 3, 2, 2 has six numbers and a 6: out.
:::

:::trick{#trick-full title="Count the full vertices" depth="quick"}
A vertex of degree $n - 1$ is joined to all. With $k$ of them, every other vertex has degree at least $k$. A smaller number in the list kills it.

- **Works when:** some numbers equal $n - 1$. Leave out zeros first and count $n$ again.
- **Fails when:** the largest is below that. 3, 3, 3, 1, 1, 1 on six vertices says nothing here, and it exists.
- **Example:** 5, 5, 4, 3, 2, 1: two full vertices, but one vertex has degree 1. Out.
:::

::::example{#ex-laid-tree view="row" level="easy" title="Five numbers with sum 8" adds="many ones are easy to serve" depth="quick"}
Is 3, 2, 1, 1, 1 a degree sequence?

:::step{why="The 3 is served by the next three numbers."}
2, 1, 1, 1 becomes 1, 0, 0, 1: two ones are left, and they serve each other.
:::

:::answer
Yes: a graph with 5 vertices and 4 edges.
:::

:::machine{#fig-laid-tree spec="dm-11-ex-laid-tree" depth="quick"}
:::
::::

::::example{#ex-laid-stuck view="row" level="medium" title="Even, small enough, impossible" adds="an even sum does not save a list" depth="quick"}
Is 4, 4, 4, 2, 2 a degree sequence?

:::step{why="Five vertices, so degree 4 means joined to all."}
Three vertices are joined to everybody.
:::

:::step{why="Each of the other two is joined to all three of them."}
Every degree is at least 3, but the list has a 2.
:::

:::answer
No, although the sum is 16.
:::

:::machine{#fig-laid-stuck spec="dm-11-ex-laid-stuck" depth="quick"}
:::
::::

::::example{#ex-laid-eight view="row" level="gate" title="Eight numbers against eight" adds="sort again after every round" depth="quick"}
Which one is a degree sequence: P = 6, 5, 5, 4, 3, 3, 2, 2 or Q = 6, 6, 5, 5, 3, 3, 1, 1?

:::step{why="Lower the next six by 1, then sort."}
P: 4, 4, 3, 2, 2, 2, 1, then 3, 2, 1, 1, 2, 1. Sorted 3, 2, 2, 1, 1, 1, then 1, 1, 0, 1, 1: served in pairs.
:::

:::step{why="The same with Q."}
Q: 5, 4, 4, 2, 2, 1, 0, sum 18. The 5 leaves 3, 3, 1, 1, 0, 0. The 3 leaves 2, 0, 0, and nobody serves the 2.
:::

:::answer
Only **P**.
:::

:::machine{#fig-laid-eight spec="dm-11-ex-laid-eight" depth="quick"}
:::
::::

:::proof{#proof-hh of="fig-laid" depth="deep"}
Why may the largest vertex $a$ always be joined to the next largest ones? Take any graph with these degrees. Suppose
$a$ is joined to $x$ but not to $y$, although $\deg y \ge \deg x$.

$y$ has at least as many neighbours as $x$, and $x$ has the neighbour $a$ that $y$ lacks. So some $z$ is joined to $y$ and
not to $x$. Replace the edges $ax$ and $yz$ by $ay$ and $xz$. All degrees stay the same, and $a$ is now joined to $y$.

Repeat until $a$ is joined to the largest ones. Then take $a$ away: what is left has exactly the shortened list as its
degrees. So one list is possible exactly when the other is.
:::

:::pyq{id="cse-2014-1-cs-52" view="row" title="Which 6-tuple is not graphic?" tests="trick-full,ex-laid-stuck" depth="quick"}
:::
:::pyq{id="cse-2010-cs-28" view="row" title="Four sequences of eight degrees" tests="trick-filters,fig-laid" depth="quick"}
:::
:::practice{id="nx-dm-11-01-q06" view="row" title="Pick the possible lists" depth="quick"}
:::
:::practice{id="nx-dm-11-01-q07" view="row" title="One number is missing" depth="quick"}
:::

:::summary{#sum-degrees title="On one screen" depth="quick"}
- The degrees add up to $2m$. A loop adds 2 to its vertex.
- All degrees at least $d$: $n \le \lfloor 2m/d \rfloor$. All equal to $d$: $m = nd/2$, so $nd$ is even.
- Directed: the in-degrees add up to $m$, and so do the out-degrees.
- The number of odd vertices is even, also inside each connected piece.
- In a simple graph 0 and $n - 1$ cannot both occur, so two degrees are equal.
- Test a list: largest at most $n - 1$, even sum, then serve the largest first.
- An even sum alone proves nothing.
:::

Next: [Families of graphs and how many there are](lesson:graph-families)
