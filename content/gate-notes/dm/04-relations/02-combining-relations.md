---
id: combining-relations
subject: dm
chapter: relations
title: Composition, powers and closures
order: 2
prerequisites: [relation-properties]
pyq_topics: [dm/sets]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every relation and every count is worked out by _checks/dm/ch04_lessons.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/dm/ch04_pyqs.py."
updated: "2026-12-23"
---

Read a relation as a map of one-way steps. Then three exam questions become one: where can you get with a step of $R$ and a
step of $S$, with exactly $k$ steps, or with as many as you like?

## Compose two relations

**Spot it:** $S \circ R$, $R_1R_2$, “composite relation”, or two relations with a set between them.

A pair of the composition is a journey with one stop. Walk it: first arrow, middle, second arrow. Then forget the middle.

:::machine{#fig-compose spec="dm-04-compose" depth="quick"}
:::

:::definition{#compose-def term="Composition" depth="quick"}
$S \circ R$ means **$R$ first, then $S$**: $(a,c)$ is in it when some $b$ has $a\,R\,b$ and $b\,S\,c$. Written without the
circle, $R_1R_2$ means $R_1$ first.
:::

**Rule:** the matrix of $S \circ R$ is the product of the matrix of $R$ and the matrix of $S$, with “or” in place of plus: a
sum of 2 is still a 1.

::::example{#ex-order level="medium" title="One journey for each start" depth="quick"}
$R=\{(1,2),(2,3)\}$ and $S=\{(2,1),(3,3)\}$ on $\{1,2,3\}$. Find $S \circ R$.

:::step{why="The relation next to the argument acts first: here R."}
From 1: $R$ leads to 2, and $S$ leads from 2 to 1. This gives $(1,1)$.
:::

:::step{why="Take the next start. A start without a full journey gives nothing."}
From 2: to 3, then to 3. This gives $(2,3)$. From 3 no arrow of $R$ leaves.
:::

:::answer
$S \circ R=\{(1,1),(2,3)\}$.
:::
::::

:::machine{#fig-order spec="dm-04-ex-order" depth="quick"}
:::

:::trick{#trick-one-row title="One start is often enough" depth="quick"}
Do not build the whole relation. Follow one start to all its ends, and drop every option with another set of ends.

- **Works when:** the options are lists of pairs. Take a start on which they differ.
- **Fails when:** you walk in the wrong order. $S \circ R$ begins with $R$, but $R_1R_2$ begins with $R_1$.
- **Example:** (GATE IT 2004) From 1 you reach 2 and 8, and from there only 2. One option has $(1,2)$ and no other pair with 1.
:::

:::trick{#trick-in-out title="Count journeys at the middle" depth="quick"}
At each middle element multiply arrows in by arrows out, and add. This counts the journeys.

- **Works when:** no two journeys have the same start and the same end. Then it also counts the pairs.
- **Fails when:** two middles serve the same pair. In the first try of the figure above there are 5 journeys, but 4 pairs.
- **Example:** in the worked example 2 and 3 have one arrow in and one out: $1+1=2$ pairs.
:::

::::example{#ex-order-back view="row" level="easy" title="The other order" adds="the two orders differ" depth="quick"}
Take the same $R=\{(1,2),(2,3)\}$ and $S=\{(2,1),(3,3)\}$. Find $R \circ S$.

:::step{why="Now S acts first."}
From 2: $S$ leads to 1, and $R$ from 1 to 2. This gives $(2,2)$.
:::

:::step{why="A journey needs both arrows."}
From 3: $S$ leads to 3, and no arrow of $R$ leaves 3.
:::

:::answer
$R \circ S=\{(2,2)\}$. It has one pair, and $S \circ R$ has two.
:::

:::machine{#fig-order-back spec="dm-04-ex-order-back" depth="quick"}
:::
::::

::::example{#ex-bool view="row" level="medium" title="Two ways, one pair" adds="a sum of 2 is still a 1" depth="quick"}
$R=\{(1,p),(1,q),(2,q)\}$ and $S=\{(p,x),(q,x),(q,y)\}$. How many pairs has $S \circ R$?

:::step{why="From 1 there are two arrows of R."}
Through $p$ to $x$. Through $q$ to $x$ and $y$. The end $x$ is reached twice.
:::

:::step{why="A relation is a set: a pair is in it or not."}
$(1,x)$, $(1,y)$, $(2,x)$, $(2,y)$.
:::

:::answer
4 pairs from 5 journeys.
:::

:::machine{#fig-bool spec="dm-04-ex-bool" depth="quick"}
:::
::::

::::example{#ex-aunt view="row" level="medium" title="Say “aunt” with two relations" adds="read the order from the words" depth="quick"}
$a\,S\,b$: $a$ is a sister of $b$. $a\,P\,b$: $a$ is a parent of $b$. Which composition is “$a$ is a sister of a parent of $c$”?

:::step{why="Name the middle person."}
$a\,S\,b$ and $b\,P\,c$: $b$ is the parent.
:::

:::step{why="The relation used first stands next to the circle at the end."}
$S$ first, then $P$.
:::

:::answer
$P \circ S$. The other order, $S \circ P$, says “a parent of a sister of $c$”.
:::
::::

::::example{#ex-symsym view="row" level="gate" title="Two symmetric relations" adds="which properties a composition loses" depth="quick"}
$R$ and $S$ are symmetric. Is $S \circ R$ symmetric?

:::step{why="Turn a journey round: its last arrow comes first."}
The way back uses $S$ first and then $R$. That is a journey of $R \circ S$, not of $S \circ R$.
:::

:::step{why="Two small relations settle it."}
$R=\{(1,2),(2,1)\}$, $S=\{(2,3),(3,2)\}$ give $(1,3)$ but not $(3,1)$.
:::

:::answer
Not always. It is symmetric exactly when $S \circ R = R \circ S$.
:::

:::machine{#fig-symsym spec="dm-04-ex-symsym" depth="quick"}
:::
::::

::::example{#ex-inverse view="row" level="gate" title="There, and back by the inverse" adds="composition with the inverse" depth="quick"}
Every element of $A$ has at least one arrow of $R$, from $A$ to $B$. What do you know about $R^{-1} \circ R$ on $A$?

:::step{why="Go to b by R, and come back from b by an arrow turned round."}
$x$ and $y$ are related when they share an element of $B$. So it is symmetric, and reflexive.
:::

:::step{why="Sharing passes on only if everyone has one arrow."}
$1p,\,2p,\,2q,\,3q$: 1 and 2 share $p$, 2 and 3 share $q$, 1 and 3 share nothing.
:::

:::answer
Reflexive and symmetric, but not always transitive. If $R$ is a function, it is an equivalence.
:::

:::machine{#fig-inverse spec="dm-04-ex-inverse" depth="quick"}
:::
::::

:::pyq{id="it-2004-it-4" view="row" title="The composite relation of two rules" tests="trick-one-row,fig-compose" depth="quick"}
:::
:::practice{id="nx-dm-04-02-q01" view="row" title="Add one, then double" depth="quick"}
:::
:::practice{id="nx-dm-04-02-q02" view="row" title="“Less than” twice" depth="quick"}
:::

## When do the powers repeat?

**Spot it:** a digraph and “the smallest $m<n$ with $R^m=R^n$”, or “for which $k$ is $R^k$ empty?”

$R^k$ relates a start to where it can be after exactly $k$ arrows. Put a walker on each element and let the clock tick: when
all are back at the same places, the powers repeat.

:::machine{#fig-walk spec="dm-04-walk" depth="quick"}
:::

**Rule** (every element has exactly one arrow out): $n-m$ is the lcm of the cycle lengths. $m$ is the length of the longest
tail that leads into a cycle, but at least 1.

:::trap{#trap-zero title="The power 0 is not empty" depth="quick"}
$R^0$ is the **identity**: after no step you are where you began. “Smallest integers” usually starts at $R^1$.
:::

::::example{#ex-tail level="gate" title="A tail, a 4-cycle and a 6-cycle" depth="quick"}
Every element has one arrow out. One part is a chain of 3 arrows that ends on a cycle of length 4, the other a cycle of
length 6. Find the smallest $1 \le m<n$ with $R^m=R^n$.

:::step{why="While a walker is on the tail, the position is new and never comes back."}
The tail is used up after 3 ticks: $m=3$.
:::

:::step{why="Both walkers must be back at the same moment."}
$\operatorname{lcm}(4,6)=12$.
:::

:::answer
$m=3$ and $n=3+12=\mathbf{15}$.
:::
::::

:::trick{#trick-lcm title="Tail for m, lcm for n − m" depth="quick"}
Read two numbers off the drawing: the longest tail and the lcm of the cycle lengths. No power is computed.

- **Works when:** each element has exactly one arrow out, as in a function or a permutation.
- **Fails when:** an element has two arrows out. Cycles of length 2 and 3 that share an element give $R^5=R^6$, not a period of 6.
- **Example:** cycles of length 3 and 5 and no tail: $m=1$, $n=1+15=16$.
:::

:::trick{#trick-acyclic title="No cycle: the powers die out" depth="quick"}
Without a cycle no walk is longer than the longest path. If that path has $k$ arrows, $R^{k+1}$ is empty.

- **Works when:** the set is finite and there is no cycle, not even a loop.
- **Fails when:** one loop is there: $(a,a)$ is in every power, so none is empty.
- **Example:** “less than” on $\{1,2,3,4\}$: the longest path has 3 arrows, so $R^4=\emptyset$.
:::

::::example{#ex-chain view="row" level="easy" title="A chain runs out" adds="each power is shorter by one" depth="quick"}
$R=\{(a,b),(b,c),(c,d)\}$. Which is the first empty power?

:::step{why="Two arrows in a row."}
$R^2=\{(a,c),(b,d)\}$ and $R^3=\{(a,d)\}$.
:::

:::step{why="No path has four arrows."}
$R^4=\emptyset$, and every later power too.
:::

:::answer
$R^4$.
:::

:::machine{#fig-chain spec="dm-04-ex-chain" depth="quick"}
:::
::::

::::example{#ex-perm view="row" level="medium" title="A permutation comes home" adds="the first power that is the identity" depth="quick"}
$R=\{(1,2),(2,1),(3,4),(4,5),(5,3)\}$. What is the smallest $k \ge 1$ for which $R^k$ is the identity?

:::step{why="Read the cycles."}
1 and 2 change places. 3, 4 and 5 go round.
:::

:::step{why="Everybody must be home at the same tick."}
$k$ is a multiple of 2 and of 3.
:::

:::answer
$k=6$. So $R^7=R$, and $R^5$ is the inverse of $R$.
:::

:::machine{#fig-perm spec="dm-04-ex-perm" depth="quick"}
:::
::::

::::example{#ex-less view="row" level="medium" title="A test for transitive" adds="compare the square with the relation" depth="quick"}
$R$ is “less than” on $\{1,2,3,4\}$. Compare $R^2$ with $R$.

:::step{why="A pair of R² needs a number strictly between."}
$R^2=\{(1,3),(1,4),(2,4)\}$, and all three pairs are in $R$.
:::

:::step{why="R² holds exactly the shortcuts that transitive asks for."}
“Every shortcut is there” says $R^2 \subseteq R$.
:::

:::answer
$R^2 \subseteq R$, but not equal. **Transitive** means $R^2 \subseteq R$. If $R$ is also reflexive, then $R^2=R$.
:::

:::machine{#fig-less spec="dm-04-ex-less" depth="quick"}
:::
::::

::::example{#ex-branch view="row" level="gate" title="Two cycles share an element" adds="where the lcm rule breaks" depth="quick"}
$R=\{(a,b),(b,a),(b,c),(c,a)\}$: a cycle of length 2 and one of length 3 share $a \to b$. From when on do the powers stay the same?

:::step{why="At b the walker has a choice, so rounds of 2 and of 3 can be mixed."}
Back at $a$ after 2, 3, 4, 5, 6, … steps: every number except 1.
:::

:::step{why="Mixing fills the matrix. A full matrix stays full."}
$R^4$ has 8 pairs, $R^5$ has all 9.
:::

:::answer
From $R^5$ on. The lcm, 6, plays no part.
:::

:::machine{#fig-branch spec="dm-04-ex-branch" depth="quick"}
:::
::::

:::pyq{id="cse-1998-b-62-b" view="row" title="Smallest m and n for a digraph" tests="fig-walk,trick-lcm" depth="quick"}
:::

The digraph of that question, tick by tick:

:::machine{#fig-walk-1998 spec="dm-04-walk-1998" depth="quick"}
:::
:::practice{id="nx-dm-04-02-q03" view="row" title="Cycles of length 2, 3 and 4" depth="quick"}
:::
:::practice{id="nx-dm-04-02-q04" view="row" title="Seven elements, one arrow each" depth="quick"}
:::

## Closures with the fewest pairs

**Spot it:** “reflexive transitive closure”, or “add the minimum number of pairs to make $R$…”

Add only what is **forced**: loops, ways back, shortcuts. For shortcuts ask who can be reached.

:::machine{#fig-closure spec="dm-04-closure" depth="quick"}
:::

:::definition{#closure-def term="Closure" depth="quick"}
The smallest relation that contains $R$ and has the property. For the transitive closure: $(a,b)$ is in it when a walk of
**at least one** arrow leads from $a$ to $b$.
:::

:::trap{#trap-pass title="One pass may not be enough" depth="quick"}
New shortcuts make new chains. Look again until a pass adds nothing.
:::

::::example{#ex-close level="gate" title="Three closures of one chain" depth="quick"}
$R=\{(1,2),(2,3),(3,4)\}$ on $\{1,2,3,4\}$. How many pairs has its transitive closure? With reflexive? With symmetric too?

:::step{why="Who can be reached with one arrow or more?"}
From 1 three elements, from 2 two, from 3 one: $3+2+1=6$ pairs.
:::

:::step{why="Add the four loops."}
$6+4=10$ pairs. This is $\le$.
:::

:::step{why="With the ways back, everyone reaches everyone."}
$4^2=16$ pairs.
:::

:::answer
**6, 10 and 16.**
:::
::::

:::trick{#trick-reach title="Do not add pairs, ask who is reached" depth="quick"}
For each element count the elements you can reach with one arrow or more. The sum is the size of the transitive closure.

- **Works when:** you follow the arrows only forwards. A rule closes the same way: steps of $+1$ reach every larger number.
- **Fails when:** you count the start itself without a cycle through it. That is the **reflexive** transitive closure.
- **Example:** $y=x+1$ closes to $y>x$. With reflexive it closes to $y \ge x$.
:::

:::trick{#trick-pieces title="Smallest equivalence: count the pieces" depth="quick"}
Rub out the arrowheads. Each connected piece with $k$ elements becomes a full square: $k^2$ pairs. Add them up.

- **Works when:** reflexive, symmetric and transitive are asked together. An element without an arrow is a piece too.
- **Fails when:** only two of the three are asked: $\{(1,2),(2,3)\}$ closes to 3 pairs for transitive, not 9.
- **Example:** $\{(1,2),(2,1)\}$ on $\{1,2,3\}$: pieces $\{1,2\}$ and $\{3\}$, so $4+1=5$ pairs, 3 of them new.
:::

**Close it yourself:** mark every pair the transitive closure adds.

:::machine{#task-closure spec="dm-04-try-closure" depth="quick"}
:::

::::example{#ex-sym view="row" level="easy" title="Add the ways back" adds="the symmetric closure needs one look" depth="quick"}
How many pairs are missing to make $\{(1,1),(1,2),(2,3),(3,2)\}$ symmetric?

:::step{why="A loop is its own way back, and 2, 3 have both arrows."}
Only $(1,2)$ lacks its way back.
:::

:::step{why="Does the new pair ask for more?"}
$(2,1)$ has $(1,2)$ already. One pass is enough here.
:::

:::answer
One pair: $(2,1)$.
:::

:::machine{#fig-sym spec="dm-04-ex-sym" depth="quick"}
:::
::::

::::example{#ex-cycle view="row" level="medium" title="The closure of a cycle" adds="loops may appear without being asked" depth="quick"}
Find the transitive closure of $\{(a,b),(b,c),(c,a)\}$.

:::step{why="Keep walking."}
From $a$ you reach $b$, then $c$, then $a$ itself.
:::

:::step{why="The same holds for the other two."}
Each element reaches all three.
:::

:::answer
All 9 pairs, loops included. A cycle closes to a full square.
:::

:::machine{#fig-cycle spec="dm-04-ex-cycle" depth="quick"}
:::
::::

::::example{#ex-when view="row" level="gate" title="Shortcuts first, or last?" adds="the order of the three closures" depth="quick"}
$R=\{(a,b),(c,b)\}$. Take the transitive closure, then the symmetric closure. Is the result transitive?

:::step{why="No arrow leaves b, so no chain exists yet."}
Transitive closure: nothing new. Symmetric closure: $(b,a)$ and $(b,c)$.
:::

:::step{why="The ways back made new chains."}
$a \to b \to c$ now needs $(a,c)$, which is missing.
:::

:::answer
No. Add shortcuts **last**: loops, ways back, shortcuts. In this order nothing is undone.
:::

:::machine{#fig-when spec="dm-04-ex-when" depth="quick"}
:::
::::

::::example{#ex-pieces view="row" level="gate" title="Three pieces" adds="squares of the piece sizes" depth="quick"}
$R=\{(1,2),(3,2),(4,5)\}$ on $\{1,\dots,6\}$. How many pairs must be added to make it an equivalence relation?

:::step{why="Rub out the arrowheads and read the pieces."}
$\{1,2,3\}$, $\{4,5\}$ and $\{6\}$.
:::

:::step{why="Each piece becomes a full square."}
$9+4+1=14$ pairs, and 3 are there.
:::

:::answer
**11** new pairs.
:::

:::machine{#fig-pieces spec="dm-04-ex-pieces" depth="quick"}
:::
::::

::::example{#ex-pass view="row" level="gate" title="Pass by pass" adds="how many passes a long chain needs" depth="quick"}
$R=\{(a,b),(b,c),(c,d),(d,e)\}$. In one pass you add the shortcut of every two arrows that follow each other. How many passes
add something?

:::step{why="A pass joins two walks, so the longest walk doubles."}
Pass 1 gives walks of length 2, pass 2 gives lengths 3 and 4.
:::

:::step{why="The longest walk has 4 arrows."}
$2^2=4$, so two passes reach everything.
:::

:::answer
Two, with 3 new pairs each. A third pass only confirms the end.
:::

:::machine{#fig-pass spec="dm-04-ex-pass" depth="quick"}
:::
::::

:::pyq{id="cse-2004-cs-24" view="row" title="Closing “the next number”" tests="trick-reach,ex-close" depth="quick"}
:::
:::pyq{id="cse-2002-b-52-a" view="row" title="Make it an equivalence with few pairs" tests="trick-pieces,ex-pieces" depth="quick"}
:::
:::practice{id="nx-dm-04-02-q05" view="row" title="A tail into a cycle" depth="quick"}
:::
:::practice{id="nx-dm-04-02-q06" view="row" title="What survives a closure?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $S \circ R$: first $R$, then $S$. Two ways to the same end are one pair.
- $R^k$: exactly $k$ arrows. $R^0$ is the identity. Transitive means $R^2 \subseteq R$.
- One arrow out of each element: $n-m$ is the lcm of the cycles, $m$ the longest tail, at least 1.
- No cycle: the powers become empty after the longest path.
- Transitive closure: everyone you reach with at least one arrow.
- Smallest equivalence: loops, ways back, shortcuts. A piece of $k$ elements gives $k^2$ pairs.
:::

Next: [see the elements fall into classes](lesson:equivalence-relations).
