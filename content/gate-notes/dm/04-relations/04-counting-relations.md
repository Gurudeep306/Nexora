---
id: counting-relations
subject: dm
chapter: relations
title: How many relations are there?
order: 4
prerequisites: [relation-properties, equivalence-relations]
pyq_topics: [dm/sets]
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count is made twice by _checks/dm/ch04_lessons.py and ch04_practice.py: by formula and by listing all relations."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/dm/ch04_pyqs.py."
updated: "2026-12-23"
---

A relation on $n$ elements is an $n \times n$ matrix of 0 and 1. A property fixes some cells and couples others. So you do
not need six formulas: count the choices that are left, and multiply.

## Free cells of the matrix

**Spot it:** “the number of reflexive (symmetric, antisymmetric) relations on a set with $n$ elements”, or the probability of one.

There are two kinds of cells: $n$ on the diagonal, and $\frac{n(n-1)}{2}$ pairs of mirrored cells. Ask for each kind: how many
fillings are allowed?

:::machine{#fig-cells spec="dm-04-cells" depth="quick"}
:::

**Rule:** $d^{\,n} \cdot p^{\,n(n-1)/2}$, with $d$ choices for a diagonal cell and $p$ for a mirrored pair.

| Relation | $d$ | $p$ | On 3 elements |
|---|---|---|---|
| any | 2 | 4 | 512 |
| reflexive, or irreflexive | 1 | 4 | 64 |
| symmetric | 2 | 2 | 64 |
| antisymmetric | 2 | 3 | 216 |
| asymmetric | 1 | 3 | 27 |

:::trap{#trap-three title="Three choices, not four" depth="quick"}
Antisymmetric forbids only 11 for a mirrored pair. 00, 01 and 10 remain. The diagonal stays free.
:::

::::example{#ex-count level="medium" title="Reflexive and symmetric on four elements" depth="quick"}
How many relations on 4 elements are both reflexive and symmetric?

:::step{why="Reflexive settles the diagonal."}
$d=1$.
:::

:::step{why="Symmetric makes the two mirrored cells equal: 00 or 11."}
$p=2$, and there are $\frac{4 \cdot 3}{2}=6$ pairs.
:::

:::answer
$1^4 \cdot 2^6=\mathbf{64}$.
:::
::::

:::trick{#trick-cell-chance title="Probability: cell by cell" depth="quick"}
In a random relation every cell is 0 or 1 with chance ½. Multiply the chances of the conditions, and leave the free cells out.

- **Works when:** every relation is equally likely. A mirrored pair is symmetric with chance ½, antisymmetric with ¾.
- **Fails when:** the relation is drawn from a smaller family, such as the symmetric ones. Then mirrored cells are not independent.
- **Example:** reflexive on 3 elements: three loops must be there, $(\tfrac12)^3=0.125$.
:::

:::trick{#trick-neither title="“Neither” is total minus both ends" depth="quick"}
Take all relations, subtract those with the first property and those with the second, and add back those with both.

- **Works when:** the question says “neither … nor”. For reflexive and irreflexive nothing is added back: no relation has both.
- **Fails when:** you forget to add back. Symmetric and antisymmetric overlap in $2^n$ relations.
- **Example:** 2 elements, neither symmetric nor antisymmetric: $16-8-12+4=0$.
:::

**Count them yourself.** Fill in the choices first, then the number.

:::machine{#task-count spec="dm-04-try-count" depth="quick"}
:::

::::example{#ex-between view="row" level="easy" title="Relations from A to B" adds="a matrix that is not square" depth="quick"}
$|A|=3$ and $|B|=4$. How many relations are there from $A$ to $B$?

:::step{why="One cell for each pair of an element of A and an element of B."}
$3 \cdot 4=12$ cells.
:::

:::step{why="Each cell is 0 or 1."}
$2^{12}$.
:::

:::answer
**4096**. In general $2^{mn}$. With $A=B$ this is $2^{n^2}$.
:::
::::

::::example{#ex-two view="row" level="easy" title="Symmetric on two elements" adds="see the formula on a case you can list" depth="quick"}
How many symmetric relations are there on 2 elements?

:::step{why="Loops are free: a loop is its own mirror image."}
$2^2=4$ ways for the diagonal.
:::

:::step{why="The one mirrored pair is 00 or 11."}
2 ways.
:::

:::answer
$4 \cdot 2=8$ of the 16 relations.
:::

:::machine{#fig-two spec="dm-04-ex-two" depth="quick"}
:::
::::

::::example{#ex-anti view="row" level="medium" title="Antisymmetric on three elements" adds="three choices for a mirrored pair" depth="quick"}
How many antisymmetric relations are there on 3 elements?

:::step{why="Loops do not matter for antisymmetric."}
$2^3=8$.
:::

:::step{why="Each of the 3 pairs is 00, 01 or 10."}
$3^3=27$.
:::

:::answer
$8 \cdot 27=\mathbf{216}$.
:::

:::machine{#fig-anti spec="dm-04-ex-anti" depth="quick"}
:::
::::

::::example{#ex-both-kinds view="row" level="medium" title="Two properties at once" adds="combine the choices of two properties" depth="quick"}
On 3 elements, how many relations are reflexive and antisymmetric? Symmetric and antisymmetric?

:::step{why="Take for each kind of cell the fillings that both properties allow."}
Reflexive and antisymmetric: $d=1$, $p=3$.
:::

:::step{why="Symmetric allows 00 and 11, antisymmetric 00, 01, 10."}
Only 00 is in both: $p=1$, and $d=2$.
:::

:::answer
$3^3=27$ and $2^3=8$.
:::

:::machine{#fig-both-kinds spec="dm-04-ex-both-kinds" depth="quick"}
:::
::::

::::example{#ex-contain view="row" level="gate" title="One pair is given" adds="a given pair fixes its own cells" depth="quick"}
How many symmetric relations on $\{1,2,3,4\}$ contain $(1,2)$?

:::step{why="The given pair also forces its mirror image."}
Of the 6 mirrored pairs one is settled, 5 are left with 2 choices each.
:::

:::step{why="The diagonal is free."}
$2^4 \cdot 2^5$.
:::

:::answer
$2^9=\mathbf{512}$: half of all $2^{10}$ symmetric relations.
:::
::::

::::example{#ex-neither view="row" level="gate" title="Neither reflexive nor irreflexive" adds="subtract the two extremes" depth="quick"}
How many relations on 3 elements are neither reflexive nor irreflexive?

:::step{why="Only the diagonal decides. It must not be all 1 and not be all 0."}
$2^3-2=6$ allowed diagonals.
:::

:::step{why="The other 6 cells are free."}
$6 \cdot 2^6$. The same comes from $512-64-64$.
:::

:::answer
**384**.
:::

:::machine{#fig-neither spec="dm-04-ex-neither" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-17" view="row" title="Chance of a reflexive relation" tests="trick-cell-chance,fig-cells" depth="quick"}
:::
:::pyq{id="cse-2010-cs-3" view="row" title="Reflexive relations on five elements" tests="fig-cells" depth="quick"}
:::
:::pyq{id="cse-2002-b-51-a" view="row" title="All relations on n elements" tests="ex-between,fig-cells" depth="quick"}
:::
:::pyq{id="cse-1999-a-2" view="row" title="Binary relations on n elements" tests="ex-between,fig-cells" depth="quick"}
:::
:::practice{id="nx-dm-04-04-q01" view="row" title="Symmetric on five elements" depth="quick"}
:::
:::practice{id="nx-dm-04-04-q02" view="row" title="Chance of an antisymmetric relation" depth="quick"}
:::
:::practice{id="nx-dm-04-04-q03" view="row" title="Symmetric or antisymmetric" depth="quick"}
:::

## Count the equivalence relations

**Spot it:** “the number of equivalence relations on $\{1,2,3,4\}$”, or partitions of a set under a condition.

Transitive couples cells far apart, so count partitions instead: each is exactly one equivalence relation. A new element joins
a block or starts its own.

:::machine{#fig-grown spec="dm-04-grown" depth="quick"}
:::

The numbers 1, 2, 5, 15, 52, 203 are the **Bell numbers** $B_1$ to $B_6$. They come out of a triangle in which you only add.

:::machine{#fig-bell spec="dm-04-bell" depth="quick"}
:::

**Rule:** a row starts with the last number of the row before. Each next number is the one before it plus the one above that.
Row $n$ ends with $B_n$.

:::note{#note-transitive title="Transitive has no simple formula" depth="quick"}
On 2 elements 13 of the 16 relations are transitive, on 3 elements 171 of 512.
:::

::::example{#ex-five level="gate" title="Five elements" depth="quick"}
How many equivalence relations are there on 5 elements?

:::step{why="Look at the class of the last element: k of the other four are not in it."}
Choose these $k$ in $\binom{4}{k}$ ways, and partition them in $B_k$ ways, with $B_0=1$.
:::

:::step{why="Add over all k."}
$1 \cdot 1+4 \cdot 1+6 \cdot 2+4 \cdot 5+1 \cdot 15$
:::

:::answer
$1+4+12+20+15=\mathbf{52}$. The fifth row of the triangle, 15, 20, 27, 37, 52, agrees.
:::
::::

:::trick{#trick-bell title="Know the first six" depth="quick"}
Learn 1, 2, 5, 15, 52, 203. If you forget one, the triangle gives it in a few additions.

- **Works when:** all equivalence relations on a set are counted.
- **Fails when:** the number of classes is fixed. Four elements in exactly 2 classes: 7, not 15.
- **Example:** 1997: four elements, so 15. The option 16 is the number of **subsets**.
:::

:::trick{#trick-glue title="Glue, or subtract" depth="quick"}
If two elements must be related, glue them into one: $B_{n-1}$. If they must not be related, subtract: $B_n-B_{n-1}$.

- **Works when:** the condition is about elements being in one class or not.
- **Fails when:** you glue twice for one overlap: 1 with 2 and 2 with 3 makes three elements one, so $B_{n-2}$. 1 with 3 is then given.
- **Example:** 4 elements with 1 and 2 related: $B_3=5$. Not related: $15-5=10$.
:::

::::example{#ex-by-blocks view="row" level="easy" title="Sorted by the number of classes" adds="count by the sizes of the classes" depth="quick"}
How many equivalence relations on 4 elements have exactly 2 classes?

:::step{why="Two sizes with sum 4: 3 + 1 or 2 + 2."}
$3+1$: choose the single one, 4 ways.
:::

:::step{why="For 2 + 2 choose the partner of element 1."}
3 ways.
:::

:::answer
$4+3=\mathbf{7}$.
:::

:::machine{#fig-by-blocks spec="dm-04-by-blocks" depth="quick"}
:::
::::

::::example{#ex-half view="row" level="medium" title="Exactly two classes on n elements" adds="a formula for two classes" depth="quick"}
How many equivalence relations on $n$ elements have exactly 2 classes?

:::step{why="Decide for each element: in the class of element 1, or not."}
$2^{n-1}$ choices for the other $n-1$ elements.
:::

:::step{why="The second class may not be empty."}
Take away the choice “all with element 1”.
:::

:::answer
$2^{n-1}-1$. For $n=4$ this is 7.
:::
::::

::::example{#ex-glue view="row" level="medium" title="1 and 2 must be related" adds="glue two elements into one" depth="quick"}
How many equivalence relations on $\{1,2,3,4\}$ contain $(1,2)$?

:::step{why="1 and 2 are always in one class, so they act as one element."}
Partition the three things $\{12\}$, 3, 4.
:::

:::step{why="Partitions of three things."}
$B_3=5$.
:::

:::answer
**5**.
:::

:::machine{#fig-glue spec="dm-04-ex-glue" depth="quick"}
:::
::::

::::example{#ex-apart view="row" level="gate" title="1 and 2 must not be related" adds="subtract the glued ones" depth="quick"}
How many equivalence relations on $\{1,2,3,4\}$ do not contain $(1,2)$?

:::step{why="Every relation contains the pair, or it does not."}
All: $B_4=15$. With the pair: $B_3=5$.
:::

:::step{why="Subtract."}
$15-5=10$.
:::

:::answer
**10**.
:::

:::machine{#fig-apart spec="dm-04-ex-apart" depth="quick"}
:::
::::

::::example{#ex-teams view="row" level="gate" title="Six elements, all classes of size 2" adds="classes of one fixed size have no order" depth="quick"}
How many equivalence relations on 6 elements have three classes of 2 elements each?

:::step{why="Element 1 needs a partner. Then the first one that is left needs one."}
5 choices, then 3, then 1.
:::

:::step{why="The classes have no order. Always pairing the first free element counts each partition once."}
$5 \cdot 3 \cdot 1$. The same comes from $\frac{6!}{2!\,2!\,2!\,3!}$.
:::

:::answer
**15**. Each such relation has $4+4+4=12$ pairs.
:::
::::

:::pyq{id="cse-1997-a-43" view="row" title="Equivalence relations on four elements" tests="fig-grown,trick-bell" depth="quick"}
:::
:::practice{id="nx-dm-04-04-q04" view="row" title="Five elements in three classes" depth="quick"}
:::
:::practice{id="nx-dm-04-04-q05" view="row" title="One pair in, one pair out" depth="quick"}
:::
:::practice{id="nx-dm-04-04-q06" view="row" title="At most two classes" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Matrix: $n$ diagonal cells and $\frac{n(n-1)}{2}$ mirrored pairs. Multiply the choices.
- All $2^{n^2}$; reflexive $2^{n^2-n}$; symmetric $2^{n(n+1)/2}$; antisymmetric $2^n \cdot 3^{n(n-1)/2}$.
- From $A$ to $B$: $2^{mn}$.
- Probability: multiply the chances of the cells that have a condition.
- Neither … nor: total, minus both, plus the overlap.
- Equivalence relations: 1, 2, 5, 15, 52, 203. Must be related: glue. Must not: subtract.
:::
