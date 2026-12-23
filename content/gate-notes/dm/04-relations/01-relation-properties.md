---
id: relation-properties
subject: dm
chapter: relations
title: The properties of a relation
order: 1
prerequisites: []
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

A relation is a set of pairs, and GATE asks which properties it has. You never need a feeling for the answer: each
property looks at its own cells of a small matrix, and one missing or extra pair settles it.

## Six properties, one matrix

:::machine{#fig-first spec="dm-04-first" depth="quick"}
:::

:::definition{#rel-def term="Relation on A" depth="quick"}
A set of ordered pairs of elements of $A$. We write $a\,R\,b$ when $(a,b)$ is in $R$. As a drawing it is an arrow
from $a$ to $b$, as a matrix a 1 in row $a$, column $b$.
:::

| Property | What it asks | In the matrix |
|---|---|---|
| **Reflexive** | every $a\,R\,a$ | the diagonal is all 1 |
| **Irreflexive** | no $a\,R\,a$ | the diagonal is all 0 |
| **Symmetric** | $a\,R\,b$ gives $b\,R\,a$ | equal to its mirror image |
| **Antisymmetric** | $a\,R\,b$ and $b\,R\,a$ only for $a=b$ | no two mirrored 1s |
| **Asymmetric** | $a\,R\,b$ forbids $b\,R\,a$ | no two mirrored 1s, no loop |
| **Transitive** | $a\,R\,b$ and $b\,R\,c$ give $a\,R\,c$ | every shortcut is there |

:::trap{#trap-anti title="Antisymmetric is not “not symmetric”" depth="quick"}
They are two separate questions. A relation can be both, one of them, or neither. Asymmetric means antisymmetric **and**
irreflexive.
:::

## Check a given list of pairs

**Spot it:** a set of pairs on three or four elements, and options that combine “reflexive”, “symmetric” and “transitive”.

Look at the loops first, then at the ways back, then at the shortcuts. Stop at the first pair that is missing.

:::machine{#fig-props spec="dm-04-props" depth="quick"}
:::

::::example{#ex-list level="medium" title="Five questions to four pairs" depth="quick"}
$R=\{(1,1),(1,2),(2,1),(3,3)\}$ on $\{1,2,3\}$. Which properties does it have?

:::step{why="Every element needs its loop for reflexive, and none may have one for irreflexive."}
$(2,2)$ is missing, $(1,1)$ is there: neither.
:::

:::step{why="Only pairs of two different elements matter now."}
$(1,2)$ and $(2,1)$ are both there: symmetric, not antisymmetric.
:::

:::step{why="Two arrows that follow each other need the shortcut. Going there and back counts too."}
$(2,1)$, then $(1,2)$, needs $(2,2)$: not transitive.
:::

:::answer
Only **symmetric**.
:::
::::

:::trick{#trick-rows title="Transitive: row inside row" depth="quick"}
For each 1 at row a, column b, compare two rows: every 1 of row b must also be in row a.

- **Works when:** you have the list or the matrix. A row that is empty never makes trouble.
- **Fails when:** you compare columns the same way. For columns it is reversed: column a must lie inside column b.
- **Example:** in $\{(1,2),(2,1)\}$ the pair $(1,2)$ asks for row 2 inside row 1. Row 2 has 1, row 1 has only 2: not transitive.
:::

:::trick{#trick-both title="Both symmetric and antisymmetric: loops only" depth="quick"}
An arrow between two different elements needs its way back for one property and may not have it for the other. So there is none.

- **Works when:** both properties are demanded. Any set of loops is allowed, also none.
- **Fails when:** the second word is **asymmetric**. Then loops are forbidden too, and only the empty relation is left.
- **Example:** on 4 elements such a relation has at most 4 pairs, and there are $2^4=16$ of them.
:::

**Build one yourself.** Is there a relation that is neither symmetric nor antisymmetric? Three arrows are enough.

:::machine{#task-neither spec="dm-04-try-neither" depth="quick"}
:::

::::example{#ex-loops view="row" level="easy" title="Loops and nothing else" adds="loops alone break only reflexive or irreflexive" depth="quick"}
Which properties does $\{(1,1),(2,2)\}$ have on $\{1,2,3\}$?

:::step{why="The set has three elements, and 3 has no loop."}
Not reflexive. It has loops, so it is not irreflexive or asymmetric either.
:::

:::step{why="No arrow joins two different elements, so nothing can lack a way back or a shortcut."}
Symmetric, antisymmetric and transitive.
:::

:::answer
Symmetric, antisymmetric, transitive. On $\{1,2\}$ it would be reflexive too: the set matters.
:::

:::machine{#fig-loops spec="dm-04-ex-loops" depth="quick"}
:::
::::

::::example{#ex-one view="row" level="medium" title="A single arrow" adds="no chain means transitive" depth="quick"}
$R=\{(a,b)\}$ on $\{a,b\}$. Is it transitive?

:::step{why="Transitive makes a demand only when one arrow ends where another begins."}
The arrow ends at $b$, and no arrow begins there. There is no demand.
:::

:::step{why="The way back is missing."}
Not symmetric, but antisymmetric and asymmetric.
:::

:::answer
Yes. It is irreflexive, antisymmetric, asymmetric and transitive.
:::

:::machine{#fig-one spec="dm-04-ex-one" depth="quick"}
:::
::::

::::example{#ex-remove view="row" level="gate" title="Repair it by removing one pair" adds="repair by removing, not by adding" depth="quick"}
$R=\{(a,b),(b,a),(b,c),(a,c),(c,c)\}$. Remove one pair so that the rest is transitive. Which pairs can go?

:::step{why="Find what is missing: a chain without its shortcut."}
$a \to b \to a$ needs $(a,a)$, and $b \to a \to b$ needs $(b,b)$. All other chains are fine.
:::

:::step{why="Both chains use the same two arrows, so removing either arrow ends both."}
Without $(b,a)$ the chains $a \to b \to c$ and $a \to c \to c$ have their shortcuts.
:::

:::answer
$(a,b)$ or $(b,a)$. No other single pair helps.
:::

:::machine{#fig-remove spec="dm-04-ex-remove" depth="quick"}
:::
::::

::::example{#ex-turn view="row" level="gate" title="Turn every arrow round" adds="the inverse keeps all six properties" depth="quick"}
$R=\{(a,a),(a,b),(b,c),(a,c)\}$ is transitive and antisymmetric. What about $R^{-1}$, the set of all pairs turned round?

:::step{why="The matrix of the inverse is the mirror image."}
The diagonal stays, and mirrored cells only change places.
:::

:::step{why="A chain turned round is a chain again, and so is its shortcut."}
$c \to b \to a$ needs $(c,a)$, which is $(a,c)$ turned round.
:::

:::answer
$R^{-1}$ has exactly the same properties. This holds for all six and every relation.
:::

:::machine{#fig-turn spec="dm-04-ex-turn" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-4" view="row" title="Four pairs on x, y, z" tests="fig-props,trick-both" depth="quick"}
:::
:::pyq{id="cse-2002-a-42" view="row" title="The empty relation on three elements" tests="fig-props,ex-one" depth="quick"}
:::
:::pyq{id="cse-1998-a-38" view="row" title="Nine pairs on four elements" tests="ex-list,trick-rows" depth="quick"}
:::
:::note{#note-1998 title="A printing slip in 1998" depth="quick"}
Options A and C of the nine-pairs question are the same in the official paper. Both are wrong, so the answer is not affected.
:::
:::practice{id="nx-dm-04-01-q01" view="row" title="Four pairs, four words" depth="quick"}
:::
:::practice{id="nx-dm-04-01-q02" view="row" title="Both ways and no way back" depth="quick"}
:::

## Check a relation given by a rule

**Spot it:** “$a\,R\,b$ if and only if…” on numbers, sets, strings or pairs.

Put $a$ for $b$ in the rule: that is reflexive. Swap $a$ and $b$: that is symmetric. For transitive, look for a middle element
that is friendly to both sides.

:::machine{#fig-rule spec="dm-04-rule" depth="quick"}
:::

::::example{#ex-rule level="gate" title="The middle element is zero" depth="quick"}
On the integers, $a\,R\,b$ when $ab \ge 0$. Reflexive, symmetric, transitive?

:::step{why="Put a for b."}
$a \cdot a \ge 0$ always holds: reflexive.
:::

:::step{why="Swap the two: does the condition change?"}
$ba = ab$: symmetric.
:::

:::step{why="0 is related to everyone, so use it as the middle."}
$1\,R\,0$ and $0\,R\,(-1)$, but $1 \cdot (-1) < 0$: not transitive.
:::

:::answer
Reflexive and symmetric, **not transitive**.
:::
::::

:::trick{#trick-put-same title="Two quick rewrites" depth="quick"}
Write $a$ twice, then swap the two sides. If the condition turns true, the relation is reflexive. If it stays the same
condition, it is symmetric.

- **Works when:** the relation is given by a formula.
- **Fails when:** you forget one special element. $a \cdot a > 0$ looks always true, and 0 breaks it.
- **Example:** $p-s=q-r$. Same pair twice: $p-q=q-p$, false for $(1,2)$. Swapped: $r-q=s-p$, the same condition. Symmetric only.
:::

:::trick{#trick-or title="“Or” breaks transitive" depth="quick"}
Choose a middle element that meets its two partners through different halves of the “or”. The ends then share nothing.

- **Works when:** neither half gives the other. An “and” of two transitive conditions stays transitive.
- **Fails when:** one half is equality: “$x=y$ or both are even” is transitive.
- **Example:** $a \le c$ or $b \le d$. $(2,2)$ goes to $(3,1)$ by the first half, $(3,1)$ to $(1,1)$ by the second. $(2,2)$ to $(1,1)$ fails.
:::

::::example{#ex-odd view="row" level="easy" title="Different parity" adds="two steps bring you home" depth="quick"}
On the integers, $x\,R\,y$ when $x+y$ is odd. Which of the three properties hold?

:::step{why="Put x for y."}
$x+x$ is even: no element is related to itself.
:::

:::step{why="Every step changes the parity, so two steps change it back."}
$1\,R\,2$ and $2\,R\,3$, but $1+3$ is even: not transitive.
:::

:::answer
Symmetric only. It is irreflexive too.
:::

:::machine{#fig-odd spec="dm-04-ex-odd" depth="quick"}
:::
::::

::::example{#ex-minus view="row" level="medium" title="“Divides” with negative numbers" adds="the same rule on another set" depth="quick"}
“$x$ divides $y$” is antisymmetric on the positive integers. Is it on all non-zero integers?

:::step{why="Look for two different numbers that divide each other."}
$2$ divides $-2$, and $-2$ divides $2$.
:::

:::step{why="Reflexive and transitive did not use the sign."}
Both still hold.
:::

:::answer
No. The rule is the same, but the set is larger, and one new pair is enough.
:::

:::machine{#fig-minus spec="dm-04-ex-minus" depth="quick"}
:::
::::

::::example{#ex-share view="row" level="medium" title="Sets that share an element" adds="the empty set as the special element" depth="quick"}
On all subsets of $\{a,b\}$, $X\,R\,Y$ when $X \cap Y \ne \emptyset$. Is $R$ reflexive? Transitive?

:::step{why="Put X for Y: a set meets itself, if it has an element at all."}
$\emptyset \cap \emptyset = \emptyset$: not reflexive.
:::

:::step{why="A large set in the middle is friendly to both sides."}
$\{a\}$ meets $\{a,b\}$, which meets $\{b\}$. But $\{a\}$ and $\{b\}$ share nothing.
:::

:::answer
Neither. It is only symmetric. Without $\emptyset$ it would be reflexive.
:::

:::machine{#fig-share spec="dm-04-ex-share" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="gate" title="Both coordinates at once" adds="and in place of or; strict in place of not strict" depth="quick"}
$(a,b)\,R\,(c,d)$ when $a \le c$ **and** $b \le d$. Which properties hold? What if both signs become $<$?

:::step{why="Each half is transitive, and both halves hold on every step."}
With $\le$: reflexive, antisymmetric, transitive.
:::

:::step{why="No number is smaller than itself."}
With $<$: irreflexive, asymmetric, transitive.
:::

:::answer
Transitive in both cases. Only the diagonal changes.
:::

:::machine{#fig-both spec="dm-04-ex-both" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-26" view="row" title="Pairs compared with “or”" tests="trick-or,ex-both" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-16" view="row" title="Distinct numbers with a common divisor" tests="fig-rule,ex-share" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-41" view="row" title="A condition with p, q, r and s" tests="trick-put-same" depth="quick"}
:::
:::pyq{id="cse-1996-a-27" view="row" title="Sets that share nothing" tests="ex-share,fig-rule" depth="quick"}
:::
:::pyq{id="cse-1994-a-2-3" view="row" title="The relation “not equal”" tests="fig-rule,ex-odd" depth="quick"}
:::
:::practice{id="nx-dm-04-01-q03" view="row" title="The product is even" depth="quick"}
:::
:::practice{id="nx-dm-04-01-q04" view="row" title="One string begins another" depth="quick"}
:::

## Symmetric and transitive, so reflexive?

**Spot it:** “$R$ is symmetric and transitive. Then $R$ is…”, or a short proof with a hidden flaw.

From $a\,R\,b$ you get $b\,R\,a$, and there and back gives $a\,R\,a$. This works for every element that **has** a first
arrow.

:::machine{#fig-lonely spec="dm-04-lonely" depth="quick"}
:::

**Rule:** the elements in some pair get their loop, the others need not.

::::example{#ex-every level="gate" title="One more condition repairs it" depth="quick"}
$R$ on $A$ is symmetric and transitive, and every $a$ is related to **some** $b$. Must $R$ be reflexive?

:::step{why="The proof only lacked its first arrow, and now everyone has one."}
Take any $a$ and its $b$: $a\,R\,b$. By symmetry $b\,R\,a$.
:::

:::step{why="Two arrows follow each other: a to b, then b to a."}
By transitivity $a\,R\,a$.
:::

:::answer
**Yes.** $R$ is an equivalence relation.
:::
::::

:::trick{#trick-empty title="Test every claim on the empty relation" depth="quick"}
On $\{1\}$ the empty relation is symmetric, antisymmetric, asymmetric, irreflexive and transitive, but not reflexive. Try it on
“then $R$ is…” before you think.

- **Works when:** the claim is about any relation on any non-empty set.
- **Fails when:** the question says “non-empty relation”. Then use $\{(1,1)\}$ on $\{1,2\}$.
- **Example:** “symmetric and transitive, hence reflexive” falls at once, and so does “hence **not** antisymmetric”.
:::

**Break the claim yourself.**

:::machine{#task-gap spec="dm-04-try-gap" depth="quick"}
:::

::::example{#ex-empty view="row" level="easy" title="No pair at all" adds="which properties need a pair to exist" depth="quick"}
Which of the six properties does the empty relation have on $\{1,2,3\}$?

:::step{why="Only reflexive demands that something is there."}
$(1,1)$ is missing: not reflexive.
:::

:::step{why="The other five say what follows from a pair, or what may not be there."}
With no pair, nothing breaks them.
:::

:::answer
All except reflexive.
:::

:::machine{#fig-empty spec="dm-04-ex-empty" depth="quick"}
:::
::::

::::example{#ex-stairs view="row" level="medium" title="The other two pairings" adds="no two of the three give the third" depth="quick"}
Do reflexive and transitive give symmetric? Do reflexive and symmetric give transitive?

:::step{why="An order goes one way."}
$\le$ on $\{1,2,3\}$ is reflexive and transitive, and $(2,1)$ is missing.
:::

:::step{why="“At most 1 apart” is friendly to neighbours only."}
$|x-y| \le 1$ is reflexive and symmetric. $1\,R\,2$ and $2\,R\,3$, but not $1\,R\,3$.
:::

:::answer
No, twice. The three properties are independent.
:::

:::machine{#fig-stairs spec="dm-04-ex-stairs" depth="quick"}
:::
::::

::::example{#ex-asym view="row" level="gate" title="Irreflexive and transitive" adds="a true claim, proved by a forbidden loop" depth="quick"}
$R$ is irreflexive and transitive. Must it be asymmetric?

:::step{why="Suppose it is not, and look at the two arrows."}
Then $a\,R\,b$ and $b\,R\,a$ for some $a$, $b$.
:::

:::step{why="Transitive joins them to a loop."}
$a\,R\,a$, which irreflexive forbids.
:::

:::answer
Yes. The same step proves this claim and creates the loops of the flawed proof.
:::

:::machine{#fig-asym spec="dm-04-ex-asym" depth="quick"}
:::
::::

::::example{#ex-block view="row" level="gate" title="Exactly four pairs on four elements" adds="count the relations that break the claim" depth="quick"}
How many symmetric and transitive relations on $\{1,2,3,4\}$ have exactly 4 pairs and are not reflexive?

:::step{why="Elements in some pair have loops, so they fall into groups in which everyone is related to everyone."}
A group of $k$ elements has $k^2$ pairs.
:::

:::step{why="Four pairs are one group of 2, or four single loops. The second is reflexive."}
Choose the group: $\binom{4}{2}=6$.
:::

:::answer
**6**. The other two elements are in no pair.
:::

:::machine{#fig-block spec="dm-04-ex-block" depth="quick"}
:::
::::

:::pyq{id="cse-1999-b-51-1" view="row" title="The flaw in Mr. X’s proof" tests="fig-lonely,ex-every" depth="quick"}
:::
:::pyq{id="cse-1999-b-51-2" view="row" title="An example against Mr. X" tests="task-gap,trick-empty" depth="quick"}
:::
:::pyq{id="cse-1995-a-19" view="row" title="Symmetric and transitive, then…" tests="fig-lonely,trick-empty" depth="quick"}
:::
:::practice{id="nx-dm-04-01-q05" view="row" title="Which pairs are forced?" depth="quick"}
:::
:::practice{id="nx-dm-04-01-q06" view="row" title="Four claims about any relation" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Loops first, then ways back, then shortcuts. One pair settles a “no”.
- Transitive: for each 1 in row a, column b, row b must lie inside row a. There and back needs loops.
- Symmetric and antisymmetric together leave only loops. A relation can also be neither.
- A rule: write $a$ twice, swap the sides, then look for a friendly middle element such as 0, 1, $\emptyset$ or a large set.
- “Or” usually breaks transitive, “and” keeps it.
- Symmetric and transitive do not give reflexive: an element may be in no pair.
- The empty relation has every property except reflexive.
:::

Next: [join two relations and close one](lesson:combining-relations).
