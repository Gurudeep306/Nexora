---
id: relations
subject: dm
chapter: sets-relations-functions
title: Relations and their properties
order: 2
prerequisites: [sets]
pyq_topics: [dm/sets]
est_minutes: 70
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every property, composition, closure, count, PYQ key and practice answer is recomputed in content/gate-notes/_checks/dm/l3_02_relations.py on all relations of small sets."
  - "Coverage from the official syllabus, the PYQ bank and standard textbooks: K. H. Rosen, Discrete Mathematics and its Applications (relations, closures of relations)."
updated: "2026-12-29"
---

A photo app has 4 friends and one rule for sharing: "you see the photos of the people you follow". Asha follows Ravi,
Ravi follows Mina. Does Asha see Mina's photos? Does Ravi see Asha's? Everything about this app is decided by **who points at
whom**, and that is a relation.

:::why{#why-relations depth="quick"}
- **The problem:** The app must answer many questions about following. Is it mutual? Does it pass on from friend to friend? Does everybody see their own photos?
- **The obvious way:** Write a separate rule in the program for each question, and test it on a few people.
- **Where it hurts:** With 4 people there are $2^{16} = 65{,}536$ different ways to follow. A few tests say nothing about the rest.
- **The idea:** Write "who follows whom" as one set of pairs. Each question then becomes a property of that set, and it can be checked pair by pair.
:::

:::terms{#terms-relations depth="quick"}
- **Relation from $A$ to $B$:** a set of pairs $(a, b)$ with $a \in A$ and $b \in B$. It is a subset of $A \times B$.
- **Relation on $A$:** the same with $B = A$. This is the case GATE asks about most.
- **$a\,R\,b$:** another way to write $(a, b) \in R$. Read it as "a is related to b", or "there is an arrow from a to b".
- **Loop:** a pair $(a, a)$, an arrow from a point to itself.
- **Closure:** the relation after adding the fewest pairs that give it a property.
:::

## Where this fits

A relation is a set, so everything from [the last lesson](lesson:sets) works on it: two relations have a union, an intersection and
a complement.

- [Equivalence relations](lesson:equivalence-relations) are the relations that mean "is the same as".
- [Functions](lesson:functions) are the relations with exactly one arrow out of every point.
- Orders, the relations that mean "comes before", get a chapter of their own.

:::table{#radar title="GATE radar: relations" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 20 (1994–2020) |
| Pattern 1 | Which properties does this relation have? 1994, 1996, 1998, 2002, 2009, 2015 (two papers), 2016 |
| Pattern 2 | Does symmetric and transitive give reflexive? 1995, 1999 |
| Pattern 3 | How many relations? 1999, 2002, 2010, 2020 |
| Pattern 4 | Composition, powers and closures: 1998, 2002, 2004 (CSE and IT) |
| What examiners test | the empty relation; an element without arrows; "for all" against "there is" |
:::

## One relation, three pictures

:::intuition{#picture-intuition title="A list, a square, a set of arrows" depth="standard"}
The same information can be written in three ways.

- **A list of pairs:** $\{(1, 2), (2, 3)\}$. Good for proofs.
- **A square of 0 and 1:** the cell in row $a$ and column $b$ is 1 when $(a, b)$ is there. Good for counting and for programs.
- **Arrows between points:** good for seeing. A loop is a pair on the diagonal of the square.

Nothing is gained or lost between them. Choose the one in which the question is easy.
:::

:::definition{#relation-def term="Binary relation" depth="quick"}
A **binary relation** from $A$ to $B$ is a subset $R \subseteq A \times B$. A relation **on** $A$ is a subset of $A \times A$.

Its **matrix** $M_R$ has $M_R[a][b] = 1$ if $(a, b) \in R$ and 0 otherwise. Its **digraph** has an arrow $a \to b$ for each pair $(a, b)$.
:::

:::definition{#properties-def term="Six properties of a relation R on A" depth="quick"}
| Property | It says, for all $a, b, c \in A$ | In the square |
|:--|:--|:--|
| Reflexive | $(a, a) \in R$ | diagonal all 1 |
| Irreflexive | $(a, a) \notin R$ | diagonal all 0 |
| Symmetric | if $(a, b) \in R$ then $(b, a) \in R$ | mirrored cells are equal |
| Antisymmetric | if $(a, b) \in R$ and $(b, a) \in R$ then $a = b$ | never two mirrored 1s |
| Asymmetric | if $(a, b) \in R$ then $(b, a) \notin R$ | no mirrored 1s and diagonal 0 |
| Transitive | if $(a, b) \in R$ and $(b, c) \in R$ then $(a, c) \in R$ | every two-step way has its short cut |
:::

**Try it: draw a relation and question it.** Tap a property. A red dashed arrow is what is missing, and the line below names the pair.

:::machine{#fig-twin spec="dm-03-twin" depth="quick"}
:::

- **1998:** four misses its loop, so the relation is not reflexive. It has other loops, so it is not irreflexive either.
- **Empty:** nothing is there, so nothing can break symmetry or transitivity. Only the loops are missing.
- **Your own:** tap two points for an arrow. Try to keep "transitive" lit while you add arrows.

:::trap{#trap-neither title="These are not opposites" depth="quick"}
- **Reflexive and irreflexive** are both false as soon as some points have loops and some do not.
- **Symmetric and antisymmetric** can both be true: a relation with nothing but loops. They can both be false: one mutual pair and one one-way arrow.
- "Not symmetric" does **not** mean "antisymmetric".
:::

:::trick{#trick-break title="Try to break it, and list what you could not break" depth="standard"}
Five of the six properties are promises of the form "if these arrows are there, then …". Look for a place where the "if" is true and
the rest is false. If the "if" never happens, the promise is kept.

**Why it works:** an implication with a false condition is true. **When it fails:** for "reflexive". It has no "if", it demands a loop at every element.
:::

## Worked examples: which properties?

::::example{#ex-prop-easy level="easy" title="Read them off a list" depth="quick"}
$R = \{(1, 1), (1, 2), (2, 1), (2, 2), (3, 3), (3, 1)\}$ on $\{1, 2, 3\}$. Which of the six properties hold?

:::step{why="Loops first."}
$(1,1), (2,2), (3,3)$ are all there: reflexive, not irreflexive, and so not asymmetric.
:::

:::step{why="Mirror every other pair."}
$(1, 2)$ and $(2, 1)$ are both there, so it is not antisymmetric. $(3, 1)$ has no $(1, 3)$, so it is not symmetric.
:::

:::step{why="Follow two steps."}
$(3, 1)$ and $(1, 2)$ need $(3, 2)$, which is missing: not transitive.
:::

:::answer
Only reflexive.
:::
::::

::::example{#ex-prop-divides level="medium" title="Divides" depth="standard"}
On the positive integers let $a\,R\,b$ when $a$ divides $b$. Which properties hold? What changes on all integers except 0?

:::step{why="Loops."}
Every number divides itself: reflexive.
:::

:::step{why="Both directions."}
If $a \mid b$ and $b \mid a$ with positive numbers, then $a \le b$ and $b \le a$, so $a = b$: antisymmetric. Not symmetric: $2 \mid 4$, but $4 \nmid 2$.
:::

:::step{why="Two steps."}
$b = ka$ and $c = lb$ give $c = lka$: transitive.
:::

:::step{why="Allow negative numbers."}
$2 \mid -2$ and $-2 \mid 2$, but $2 \ne -2$: no longer antisymmetric.
:::

:::answer
Reflexive, antisymmetric, transitive on the positive integers. Antisymmetry is lost when negative numbers join.
:::
::::

::::example{#ex-prop-or level="gate" title="A rule with ‘or’" depth="standard"}
On pairs of natural numbers let $(a, b)\,R\,(c, d)$ when $a \le c$ **or** $b \le d$. Is $R$ transitive?

:::step{why="An ‘or’ lets each step use a different place. Try to use that against it."}
Go down in the first place while the second goes up, then the other way round.
:::

:::step{why="Build the two steps."}
$(5, 5)\,R\,(1, 6)$ because $5 \le 6$. $(1, 6)\,R\,(2, 2)$ because $1 \le 2$.
:::

:::step{why="Test the short cut."}
$(5, 5)\,R\,(2, 2)$ needs $5 \le 2$ or $5 \le 2$: false.
:::

:::answer
Not transitive. With **and** in place of **or** it would be: each place is then transitive by itself. This is the 2016 question.
:::
::::

::::example{#ex-prop-gcd level="gate" title="Sharing a factor" depth="standard"}
On $\{2, 3, 4, \dots\}$ let $a\,R\,b$ when $\gcd(a, b) > 1$. Which of reflexive, symmetric, transitive hold?

:::step{why="Loops: compare a number with itself."}
$\gcd(a, a) = a \ge 2$: reflexive. (With "a and b distinct", as in 2015, this fails.)
:::

:::step{why="The rule does not see the order of $a$ and $b$."}
Symmetric.
:::

:::step{why="For transitivity find a number in the middle with two different factors."}
$2\,R\,6$ and $6\,R\,3$, but $\gcd(2, 3) = 1$: not transitive.
:::

:::answer
Reflexive and symmetric, not transitive.
:::
::::

**Try it: build one with given properties.** The line above the square tells you what to reach. One of the four cannot be reached.

:::machine{#fig-build spec="dm-03-build" depth="quick"}
:::

- **Mr X:** leave one point without any arrow. That is the whole trick of the 1995 and 1999 questions.
- **No loops, both ways:** add what is missing and watch a loop appear, whatever you do.

:::theorem{#sym-trans name="Symmetric and transitive does not give reflexive" depth="standard"}
Let $R$ be symmetric and transitive. Then $(a, a) \in R$ for every $a$ that has **at least one** arrow. Points without arrows get no loop.
:::

:::proof{#proof-sym-trans of="symmetric and transitive" depth="standard"}
**Idea first:** go to a partner and come back.

- Let $a\,R\,b$. Symmetry gives $b\,R\,a$. Transitivity over $a \to b \to a$ gives $a\,R\,a$.
- The first step needs some $b$. If $a$ has no partner, the proof never starts. On $\{1, 2\}$ the relation $\{(1, 1)\}$ is symmetric and transitive, and 2 has no loop.
- So Mr X's proof is right only for relations in which every element is related to something.
:::

::::check{#check-props title="Quick check" depth="quick"}
On $\{1, 2, 3\}$: is $R = \{(1, 2), (1, 3)\}$ transitive? Is it antisymmetric? Is it asymmetric?

:::answer
All three. No arrow starts at 2 or 3, so there is no two-step way. No pair has its mirror, and there is no loop.
:::
::::

**Recap.** Loops decide reflexive and irreflexive. Mirrored pairs decide the three symmetry words. Two-step ways decide transitive.
Look for one pair that breaks the promise.

## One relation after another

:::intuition{#compose-intuition title="Changing trains" depth="standard"}
$R$ says which trains go from your town to a junction, $S$ which go from a junction to the coast. You can reach a town on the
coast if there is **some** junction at which you can change. The composition is the list of all trips with one change. How many junctions
work does not matter: a trip counts once.
:::

:::definition{#compose-def term="Composition, inverse, powers" depth="quick"}
Let $R \subseteq A \times B$ and $S \subseteq B \times C$.

- **First $R$, then $S$:** $\{(a, c) : \text{there is } b \in B \text{ with } (a, b) \in R \text{ and } (b, c) \in S\}$.
- It is written $S \circ R$, like $g \circ f$ for functions. GATE papers also write $R_1R_2$, read from left to right.
- **Inverse:** $R^{-1} = \{(b, a) : (a, b) \in R\}$. All arrows turn round, the square is mirrored.
- **Powers** of a relation on $A$: $R^1 = R$ and $R^{k+1} = R^k$ followed by $R$. So $(a, b) \in R^k$ when a way of exactly $k$ arrows leads from $a$ to $b$.
:::

**Try it: change at the middle.** Tap a pair of the result and its ways light up. Move arrows and watch pairs appear and vanish.

:::machine{#fig-compose spec="dm-03-compose" depth="quick"}
:::

- **IT 2004:** the pair $(1, 2)$ has two ways, through 2 and through 8. It is still one pair.
- **Nothing meets:** both relations have arrows, and the composition is empty.

:::trick{#trick-matrix title="Compose by multiplying squares" depth="standard"}
Multiply the matrices $M_R \cdot M_S$ with "and" for times and "or" for plus. The cell $(a, c)$ becomes 1 when some $b$ has a 1 in both.

**Why it works:** the sum over $b$ is exactly "there is a $b$". With ordinary plus, the cell counts the ways instead. **When it fails:** when you
swap the factors. $R$ then $S$ is not $S$ then $R$.
:::

:::theorem{#transitive-power name="Transitivity in one line" depth="standard"}
$R$ is transitive if and only if $R^2 \subseteq R$.
:::

:::proof{#proof-transitive-power of="transitivity in one line" depth="standard"}
**Idea first:** $R^2$ is the list of all two-step ways.

- $(a, c) \in R^2$ means that $a \to b \to c$ for some $b$. Transitive says that then $(a, c) \in R$. That is $R^2 \subseteq R$, word for word.
:::

:::viz{#cycles-viz spec="power-cycles" mode="animate" depth="standard"}
:::

:::theorem{#operations-keep name="What survives when relations are combined" depth="standard"}
Let $R$ and $S$ be relations on $A$ that both have the property.

| Property | $R \cap S$ | $R \cup S$ | $R^{-1}$ | $R$ then $S$ |
|:--|:--|:--|:--|:--|
| Reflexive | yes | yes | yes | yes |
| Symmetric | yes | yes | yes | no |
| Antisymmetric | yes | no | yes | no |
| Transitive | yes | no | yes | no |
:::

:::proof{#proof-operations of="what survives" depth="standard"}
**Idea first:** a promise "if these pairs are there, then that pair is there" survives $\cap$, because both relations keep it.

- **∩, transitive:** $(a, b)$ and $(b, c)$ lie in both relations, so $(a, c)$ lies in both.
- **∪, transitive, fails:** $R = \{(1, 2)\}$ and $S = \{(2, 3)\}$. The union has two steps from different relations and no $(1, 3)$.
- **∪, antisymmetric, fails:** $R = \{(1, 2)\}$ and $S = \{(2, 1)\}$.
- **Then, transitive, fails:** $R = \{(1, 2), (3, 4)\}$ and $S = \{(2, 3), (4, 5)\}$ give $\{(1, 3), (3, 5)\}$ without $(1, 5)$.
- **Then, symmetric, fails:** $R = \{(1, 2), (2, 1)\}$ and $S = \{(2, 3), (3, 2)\}$ give only $(1, 3)$.
- **Then, antisymmetric, fails:** $R = \{(1, 2), (3, 4)\}$ and $S = \{(2, 3), (4, 1)\}$ give $(1, 3)$ and $(3, 1)$.
:::

## Worked examples: composing

::::example{#ex-comp-easy level="easy" title="One change" depth="quick"}
$R = \{(1, a), (2, a), (2, b)\}$ and $S = \{(a, x), (b, x), (b, y)\}$. Find $R$ then $S$.

:::step{why="Follow each arrow of R and continue."}
$1 \to a \to x$. $2 \to a \to x$. $2 \to b \to x$ and $2 \to b \to y$.
:::

:::step{why="Write each pair once."}
$(1, x), (2, x), (2, y)$.
:::

:::answer
$\{(1, x), (2, x), (2, y)\}$. The pair $(2, x)$ has two ways and is listed once.
:::
::::

::::example{#ex-comp-square level="medium" title="Square of a path" depth="standard"}
$R = \{(1, 2), (2, 3), (3, 4)\}$. Find $R^2$, $R^3$ and $R^4$.

:::step{why="Two arrows in a row."}
$1 \to 2 \to 3$ and $2 \to 3 \to 4$: $R^2 = \{(1, 3), (2, 4)\}$.
:::

:::step{why="Three in a row."}
Only $1 \to 2 \to 3 \to 4$: $R^3 = \{(1, 4)\}$.
:::

:::step{why="Four in a row would need five points on the path."}
$R^4 = \varnothing$.
:::

:::answer
As listed. A relation without a circle always has an empty power in the end.
:::
::::

::::example{#ex-comp-cycles level="gate" title="Two rings" depth="standard"}
$R$ consists of a ring of 4 arrows and a separate ring of 6 arrows. What is the smallest $n > 1$ with $R^n = R$?

:::step{why="One step in $R^k$ is $k$ steps round the ring."}
On the ring of 4, $R^k$ equals $R$ when $k - 1$ is a multiple of 4.
:::

:::step{why="The other ring wants its own multiple."}
$k - 1$ must be a multiple of 6 as well.
:::

:::step{why="Take the smallest common multiple."}
$\operatorname{lcm}(4, 6) = 12$, so $k = 13$.
:::

:::answer
$n = 13$. In the 1998 question the rings have 3 and 5 arrows, so $n = 15 + 1 = 16$.
:::
::::

::::example{#ex-comp-inverse level="gate" title="Turn round a composition" depth="standard"}
Is $(S \circ R)^{-1}$ equal to $R^{-1} \circ S^{-1}$ or to $S^{-1} \circ R^{-1}$?

:::step{why="Take one trip and drive it backwards."}
$a \to b$ by $R$, then $b \to c$ by $S$. Back: first $c \to b$ by $S^{-1}$, then $b \to a$ by $R^{-1}$.
:::

:::step{why="Write ‘first S⁻¹, then R⁻¹’ with the circle."}
The one that goes first stands on the right: $R^{-1} \circ S^{-1}$.
:::

:::answer
$(S \circ R)^{-1} = R^{-1} \circ S^{-1}$. Socks and shoes: what went on last comes off first.
:::
::::

**Recap.** A composition asks for **some** element in the middle. $R^k$ is "exactly $k$ arrows". Intersection keeps every property,
union keeps only reflexive and symmetric.

## Closures: the smallest repair

:::intuition{#closure-intuition title="Add what is missing and nothing more" depth="standard"}
A relation lacks a property. You may add arrows, never remove any, and you want to add as few as possible. For loops and for mirrored pairs
one pass is enough. For transitivity a new arrow can create a new two-step way, so you go on until nothing is missing.
:::

:::definition{#closure-def term="Closure" depth="quick"}
The **reflexive** (symmetric, transitive) **closure** of $R$ is the smallest relation that contains $R$ and is reflexive (symmetric, transitive).

- Reflexive: $r(R) = R \cup \{(a, a) : a \in A\}$.
- Symmetric: $s(R) = R \cup R^{-1}$.
- Transitive: $t(R) = R \cup R^2 \cup \dots \cup R^n$ for $|A| = n$. It is written $R^+$, and $R^* = r(t(R))$.
:::

**Try it: repair by hand.** Tap a property that fails, then add the missing arrows one at a time.

:::machine{#fig-closure spec="dm-03-closure" depth="quick"}
:::

- **Next number:** the arrows $x \to x + 1$ grow into "smaller than". With the loops it is "at most", the answer of 2004.
- **2002:** two arrows, and you need three loops. Watch which question the figure asks last.

:::theorem{#closure-paths name="Transitive closure means reachable" depth="standard"}
$(a, b) \in R^+$ if and only if there is a way of one or more arrows from $a$ to $b$. On $n$ points, ways of at most $n$ arrows are enough.
:::

:::proof{#proof-closure-paths of="transitive closure means reachable" depth="standard"}
**Idea first:** "reachable" is transitive, and every transitive relation that holds $R$ must hold it.

- Join a way from $a$ to $b$ and one from $b$ to $c$: that is a way from $a$ to $c$. So "reachable" is transitive and contains $R$.
- Let $T \supseteq R$ be transitive. On a way $a \to x_1 \to x_2 \to \dots$, transitivity puts $(a, x_2)$, then $(a, x_3)$, and in the end the last point into $T$.
- A way with more than $n$ arrows visits a point twice before its end. Cut out the circle; the shorter way still leads there.
:::

:::theorem{#warshall-algo name="Warshall's algorithm" depth="standard"}
Start with the matrix $W = M_R$. For $k = 1, 2, \dots, n$, and for all $i$ and $j$, set

$$W[i][j] = W[i][j] \vee (W[i][k] \wedge W[k][j]).$$

At the end $W$ is the matrix of $R^+$. The three loops take $n^3$ steps.
:::

:::proof{#proof-warshall of="Warshall's algorithm" depth="standard"}
**Idea first:** in round $k$, point $k$ is allowed as a junction for the first time.

- **Claim:** after round $k$, $W[i][j] = 1$ exactly when a way leads from $i$ to $j$ whose middle points are all among $1, \dots, k$.
- Before the first round no middle point is allowed: these are the arrows of $R$.
- In round $k$ a new way passes through $k$. Cut it there. Both halves use only $1, \dots, k - 1$ in the middle, so they are known: $W[i][k]$ and $W[k][j]$.
- After round $n$ every middle point is allowed, so $W$ says who can be reached.
:::

**Try it: let one more point be a junction.** Go round by round. The gold row and column belong to the point that was just allowed.

:::machine{#fig-warshall spec="dm-03-warshall" depth="quick"}
:::

- **By hand:** in round $k$, take the ones of column $k$ and the ones of row $k$, and fill every crossing.
- **A long way:** the way $1 \to 3 \to 2 \to 5 \to 4$ is found in pieces, in the order of the junctions and not of the travel.

:::trap{#trap-order title="The order of closures" depth="quick"}
For "the smallest equivalence relation that contains $R$", take the reflexive, then the symmetric, then the **transitive** closure. With
transitive before symmetric the result can fail to be transitive. On $\{1, 2, 3\}$ take $R = \{(1, 2), (1, 3)\}$: it is transitive already. Its symmetric
closure has $2 \to 1 \to 3$ but no $(2, 3)$.
:::

## Worked examples: closures

::::example{#ex-clo-easy level="easy" title="The three closures" depth="quick"}
$R = \{(1, 2), (2, 3)\}$ on $\{1, 2, 3\}$. Find the reflexive, symmetric and transitive closure.

:::step{why="Reflexive: add the loops."}
$R \cup \{(1, 1), (2, 2), (3, 3)\}$, 5 pairs.
:::

:::step{why="Symmetric: add the mirrored pairs."}
$R \cup \{(2, 1), (3, 2)\}$, 4 pairs.
:::

:::step{why="Transitive: add the short cuts."}
$1 \to 2 \to 3$ needs $(1, 3)$. After that nothing is missing: 3 pairs.
:::

:::answer
5, 4 and 3 pairs.
:::
::::

::::example{#ex-clo-ring level="medium" title="A ring closes completely" depth="standard"}
$R = \{(1, 2), (2, 3), (3, 1)\}$. How many pairs does $R^+$ have?

:::step{why="Ask who reaches whom."}
From any point you can walk round the ring to any point, and also back to itself.
:::

:::step{why="Count all pairs."}
$3 \times 3 = 9$.
:::

:::answer
9. Loops appear although the reflexive closure was not taken: a circle leads back home.
:::
::::

::::example{#ex-clo-warshall level="gate" title="Warshall by hand" depth="standard"}
$R = \{(1, 3), (3, 2), (2, 4)\}$ on $\{1, 2, 3, 4\}$. What does each round add?

:::step{why="Round 1: who points at 1?"}
Nobody, so nothing is added.
:::

:::step{why="Round 2: into 2 comes 3, out of 2 goes 4."}
Add $(3, 4)$.
:::

:::step{why="Round 3: into 3 comes 1; out of 3 go 2 and 4."}
Add $(1, 2)$ and $(1, 4)$.
:::

:::step{why="Round 4: out of 4 goes nothing."}
Nothing is added.
:::

:::answer
$R^+ = R \cup \{(3, 4), (1, 2), (1, 4)\}$, 6 pairs.
:::
::::

::::example{#ex-clo-smallest level="gate" title="How few pairs to an equivalence relation?" depth="standard"}
$R = \{(1, 2), (2, 3), (4, 5)\}$ on $\{1, 2, 3, 4, 5, 6\}$. How many pairs must be added to get the smallest relation that is reflexive, symmetric and transitive?

:::step{why="In the end everybody who is connected in any direction is related."}
The groups are $\{1, 2, 3\}$, $\{4, 5\}$ and $\{6\}$.
:::

:::step{why="A group of $k$ has all its $k^2$ pairs."}
$9 + 4 + 1 = 14$ pairs.
:::

:::step{why="Take off those that are there."}
$14 - 3 = 11$.
:::

:::answer
11. The next lesson makes these groups its main subject.
:::
::::

**Recap.** Reflexive: add loops. Symmetric: add mirrors. Transitive: reachable by arrows, found by Warshall in $n$ rounds.

## Counting relations

:::intuition{#count-intuition title="Every cell has a switch, and rules tie switches together" depth="standard"}
A relation on $n$ elements is a square of $n^2$ switches. A rule either fixes a switch or ties two mirrored switches together. So do not count
relations. Count the free decisions: $n$ loops, and $\frac{n(n-1)}{2}$ mirrored pairs of cells.
:::

**Try it: switch the rules on.** Tap a cell. A loop decides alone; two mirrored cells decide together, and the line below lists their choices.

:::machine{#fig-cells spec="dm-03-cells" depth="quick"}
:::

- **Symmetric:** the two mirrored cells have 2 choices together, 00 or 11.
- **Antisymmetric:** they have 3, everything but 11. The loops stay free.
- **Add a rule:** only the number of choices changes, never the way of counting.

:::theorem{#count-relations name="How many relations on n elements" depth="standard"}
Let $p = \frac{n(n-1)}{2}$ be the number of mirrored pairs of cells.

| Relation | Each loop | Each mirrored pair | Count |
|:--|:--|:--|:--|
| any | 2 | 4 | $2^{n^2}$ |
| reflexive | 1 | 4 | $2^{n^2 - n}$ |
| irreflexive | 1 | 4 | $2^{n^2 - n}$ |
| symmetric | 2 | 2 | $2^{n(n+1)/2}$ |
| antisymmetric | 2 | 3 | $2^n \cdot 3^p$ |
| asymmetric | 1 | 3 | $3^p$ |
| reflexive and symmetric | 1 | 2 | $2^p$ |
| reflexive and antisymmetric | 1 | 3 | $3^p$ |
| symmetric and antisymmetric | 2 | 1 | $2^n$ |
:::

:::proof{#proof-count of="the counts" depth="standard"}
**Idea first:** loops and mirrored pairs do not influence each other, so the choices multiply.

- There are $n$ loops and $p$ mirrored pairs, and $n + 2p = n^2$ cells in all.
- With $\ell$ choices for a loop and $m$ for a mirrored pair, the count is $\ell^n \cdot m^p$.
- **Any:** $2^n \cdot 4^p = 2^{n + 2p} = 2^{n^2}$. **Symmetric:** $2^n \cdot 2^p = 2^{n + p}$, and $n + p = \frac{n(n+1)}{2}$.

**Sanity check:** for $n = 2$ there are 16 relations, 4 reflexive, 8 symmetric, 12 antisymmetric and 3 asymmetric.
:::

:::trap{#trap-transitive-count title="There is no such formula for transitive" depth="quick"}
Transitivity ties three cells together, so the choices do not multiply. For $n = 1, 2, 3, 4$ the counts are 2, 13, 171, 3994. A question that wants a number for
"transitive" uses a small $n$, or a relation that is an equivalence or an order as well.
:::

## Worked examples: counting

::::example{#ex-cnt-easy level="easy" title="Reflexive on four" depth="quick"}
How many reflexive relations are there on a set of 4 elements? How many that are **not** reflexive?

:::step{why="The loops are fixed, the other cells are free."}
$16 - 4 = 12$ free cells: $2^{12} = 4096$.
:::

:::step{why="All relations without those."}
$2^{16} - 2^{12} = 65536 - 4096 = 61440$.
:::

:::answer
4096 and 61440.
:::
::::

::::example{#ex-cnt-prob level="medium" title="A random relation" depth="standard"}
A relation on $\{1, 2, 3, 4\}$ is chosen at random. What is the probability that it is symmetric?

:::step{why="A mirrored pair of cells has 4 states, and 2 of them agree."}
Probability $\frac{1}{2}$ for each of the $p = 6$ pairs.
:::

:::step{why="Loops do not matter. The pairs are independent."}
$\left(\frac{1}{2}\right)^6 = \frac{1}{64}$.
:::

:::answer
$\frac{1}{64} \approx 0.016$. In 2020 it was "reflexive" with $n = 3$: three loops, $\left(\frac12\right)^3 = 0.125$.
:::
::::

::::example{#ex-cnt-neither level="gate" title="Neither reflexive nor irreflexive" depth="standard"}
How many relations on 3 elements are neither reflexive nor irreflexive?

:::step{why="Only the loops decide. They must not be all 1 and not all 0."}
$2^3 - 2 = 6$ choices for the three loops.
:::

:::step{why="The other six cells are free."}
$2^6 = 64$.
:::

:::step{why="Multiply."}
$6 \times 64 = 384$.
:::

:::answer
384. The other way: $512 - 64 - 64$.
:::
::::

::::example{#ex-cnt-symnot level="gate" title="Symmetric but not reflexive" depth="standard"}
How many relations on 5 elements are symmetric but not reflexive?

:::step{why="Symmetric in all."}
$2^{5 \cdot 6 / 2} = 2^{15} = 32768$.
:::

:::step{why="Symmetric and reflexive: the loops are fixed."}
$2^{10} = 1024$.
:::

:::step{why="Subtract."}
$32768 - 1024 = 31744$.
:::

:::answer
31744.
:::
::::

:::world{#world-relations depth="standard"}
- **Databases:** a table is a relation, and a join on one column is a composition that keeps the middle.
- **Social networks:** friendship is symmetric, following is not. "People you may know" is $R^2$ without $R$.
- **Build tools:** `make` and package managers follow the transitive closure of "needs". A loop in it is the error "circular dependency".
- **Access rights:** if a role contains a role, the rights pass on. The check is a question about a transitive closure.
:::

**Recap.** $n$ loops and $\frac{n(n-1)}{2}$ mirrored pairs. Count the choices of one loop and of one pair, then multiply.

## GATE questions on this lesson

Each question names the blocks it tests. Try it first; the solution opens after that.

:::pyq{id="cse-1994-a-2-3" tests="properties-def,trick-break" depth="standard"}
:::

:::pyq{id="cse-1995-a-19" tests="sym-trans,trap-neither" depth="standard"}
:::

:::pyq{id="cse-1996-a-27" tests="properties-def,ex-prop-gcd" depth="standard"}
:::

:::pyq{id="cse-1998-a-38" tests="properties-def,trap-neither" depth="standard"}
:::

:::pyq{id="cse-1998-b-62-b" tests="compose-def,ex-comp-cycles" depth="standard"}
:::

:::pyq{id="cse-1999-a-2" tests="count-relations" depth="standard"}
:::

:::pyq{id="cse-1999-b-51-1" tests="sym-trans,proof-sym-trans" depth="standard"}
:::

:::pyq{id="cse-1999-b-51-2" tests="sym-trans,trap-neither" depth="standard"}
:::

:::pyq{id="cse-2002-a-42" tests="trick-break,properties-def" depth="standard"}
:::

:::pyq{id="cse-2002-b-51-a" tests="count-relations,proof-count" depth="standard"}
:::

:::pyq{id="cse-2002-b-52-a" tests="closure-def,ex-clo-smallest" depth="standard"}
:::

:::pyq{id="cse-2004-cs-24" tests="closure-paths,closure-def" depth="standard"}
:::

:::pyq{id="it-2004-it-4" tests="compose-def,ex-comp-easy" depth="standard"}
:::

:::pyq{id="cse-2009-cs-4" tests="trap-neither,properties-def" depth="standard"}
:::

:::pyq{id="cse-2010-cs-3" tests="count-relations,ex-cnt-easy" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-50" tests="relation-def,trick-break" depth="standard"}
:::

:::pyq{id="cse-2015-2-cs-16" tests="ex-prop-gcd,properties-def" depth="standard"}
:::

:::pyq{id="cse-2015-3-cs-41" tests="properties-def,trick-break" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-26" tests="ex-prop-or" depth="standard"}
:::

:::pyq{id="cse-2020-cs-17" tests="count-relations,ex-cnt-prob" depth="standard"}
:::

## Practice

Our own questions, from easy to hard. The solutions explain every step.

:::practice{id="nx-dm-03-02-q01" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q02" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q03" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q04" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q05" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q06" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q07" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q08" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q09" depth="standard"}
:::

:::practice{id="nx-dm-03-02-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Relations on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Relation on $A$ | a subset of $A \times A$; list, square or arrows |
| Reflexive, irreflexive | all loops, no loop; possibly neither |
| Symmetric, antisymmetric | mirrored cells equal, never both 1; possibly both or neither |
| Asymmetric | antisymmetric and irreflexive |
| Transitive | $R^2 \subseteq R$ |
| Symmetric and transitive | loops only at points that have an arrow |
| $R$ then $S$ | $S \circ R$; there is **some** middle element |
| $\cap$ keeps | reflexive, symmetric, antisymmetric, transitive |
| $\cup$ keeps | reflexive and symmetric only |
| Closures | add loops; add mirrors; add everything reachable (Warshall, $n^3$) |
| Counts | any $2^{n^2}$, reflexive $2^{n^2-n}$, symmetric $2^{n(n+1)/2}$, antisymmetric $2^n 3^{n(n-1)/2}$ |
:::

## Common mistakes

- Calling a relation irreflexive because it is not reflexive.
- Calling a relation antisymmetric because it is not symmetric.
- Saying that the empty relation is not transitive. It is, and it is symmetric too. On a non-empty set it is not reflexive.
- Checking transitivity only for three different points. $a \to b \to a$ needs the loop at $a$.
- Listing a pair twice in a composition because it has two ways.
- Taking the union of two transitive relations for transitive.
- Closing under transitivity before symmetry when an equivalence relation is wanted.
