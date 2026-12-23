---
id: equivalence-relations
subject: dm
chapter: relations
title: Equivalence relations and partitions
order: 3
prerequisites: [relation-properties, combining-relations]
pyq_topics: [dm/sets]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every relation and every count is worked out by _checks/dm/ch04_lessons.py and ch04_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/dm/ch04_pyqs.py."
updated: "2026-12-23"
---

An equivalence relation says “these are the same, for my purpose”. The elements then fall into groups, and nearly every
question on this topic is about the groups: do they exist, how many are there, how many pairs do they make?

## Same something, same group

:::machine{#fig-classes spec="dm-04-classes" depth="quick"}
:::

:::definition{#equiv-def term="Equivalence relation" depth="quick"}
Reflexive, symmetric and transitive. The **class** $[a]$ is the set of all elements related to $a$. The classes form a
**partition**: every element is in exactly one of them.
:::

“Same remainder” is an equivalence relation. “At most 2 apart” just misses it: neighbours of neighbours may be too far away.

:::trap{#trap-overlap title="Classes never overlap" depth="quick"}
Two classes are equal or share nothing. $[1]$ and $[4]$ can be two names of one class.
:::

:::proof{#proof-overlap of="two classes are equal or share nothing" depth="deep"}
Suppose $c$ is in $[a]$ and in $[b]$. Then $a\,R\,c$ and $c\,R\,b$, so $a\,R\,b$. Now everything related to $b$ is related to
$a$ as well, and the other way round. So $[a]=[b]$. Each $a$ is in $[a]$ because $R$ is reflexive, so no element is left out.
:::

## Is it an equivalence relation?

**Spot it:** “which of these are equivalence relations?”, or “…how many equivalence classes?”

Try to say the rule as “$a$ and $b$ have the **same** …”. If you can, you are done: the classes are the possible values. If it
only says “close” or “share”, look for a chain that breaks it.

:::machine{#fig-is-it spec="dm-04-is-it" depth="quick"}
:::

::::example{#ex-fraction level="gate" title="Pairs with equal cross products" depth="quick"}
On pairs of positive integers, $(a,b)\,R\,(c,d)$ when $ad=bc$. Is $R$ an equivalence relation?

:::step{why="Bring each pair to its own side."}
$ad=bc$ says $\dfrac{a}{b}=\dfrac{c}{d}$.
:::

:::step{why="“The same value” is reflexive, symmetric and transitive by itself."}
Two pairs are related when they are the same fraction.
:::

:::answer
**Yes.** Each class is one fraction: $[(1,2)]=\{(1,2),(2,4),(3,6),\dots\}$.
:::
::::

:::trick{#trick-same title="Say it as “the same …”" depth="quick"}
Rewrite the rule as $f(a)=f(b)$. Then it is an equivalence relation, with one class for each value of $f$ that occurs.

- **Works when:** each side of the rule can be computed from one element alone.
- **Fails when:** the rule says close, not disjoint, or at most. “$a$ and $b$ share a digit” has no such $f$: 12, 23, 34.
- **Example:** $a+b$ even: same parity, 2 classes. $ab>0$: same sign, 2 classes.
:::

:::trick{#trick-edge title="Go to the limit twice" depth="quick"}
For a rule with a distance, take the largest allowed step two times in one direction. The ends are too far apart.

- **Works when:** the set has room for two such steps.
- **Fails when:** the set is too small: $|a-b| \le 2$ on $\{1,2,3\}$ relates everybody, so there it **is** an equivalence.
- **Example:** $|a-b| \le 2$ on the natural numbers: $1\,R\,3$ and $3\,R\,5$, but not $1\,R\,5$.
:::

**Sort them yourself.** Give the numbers of one class the same colour.

:::machine{#task-classes spec="dm-04-try-classes" depth="quick"}
:::

::::example{#ex-negative view="row" level="easy" title="Remainders of negative numbers" adds="negative numbers belong to the same classes" depth="quick"}
$x\,R\,y$ when $x-y$ is a multiple of 3. Which class of the integers contains $-1$?

:::step{why="Add 3 until the number is 0, 1 or 2."}
$-1+3=2$.
:::

:::step{why="Two integers are in one class when they leave the same remainder."}
$\{\dots,-4,-1,2,5,\dots\}$
:::

:::answer
$[2]$. There are 3 classes: $[0]$, $[1]$, $[2]$.
:::

:::machine{#fig-negative spec="dm-04-ex-negative" depth="quick"}
:::
::::

::::example{#ex-hidden view="row" level="medium" title="A remainder in disguise" adds="replace a coefficient by its remainder" depth="quick"}
On the integers, $x\,R\,y$ when $x+2y$ is a multiple of 3. Is it an equivalence relation?

:::step{why="Modulo 3, the number 2 is the same as −1."}
$x+2y$ and $x-y$ differ by $3y$, a multiple of 3.
:::

:::step{why="So the rule is an old friend."}
$x\,R\,y$ says: same remainder on division by 3.
:::

:::answer
Yes, with 3 classes.
:::

:::machine{#fig-hidden spec="dm-04-ex-hidden" depth="quick"}
:::
::::

::::example{#ex-squares view="row" level="medium" title="Squares with one remainder" adds="fewer values than elements suggest" depth="quick"}
On the integers, $x\,R\,y$ when $x^2-y^2$ is a multiple of 3. How many classes?

:::step{why="Same something: the remainder of the square."}
$f(x)=x^2 \bmod 3$.
:::

:::step{why="Try the three possible remainders of x."}
0, 1, 2 have the squares 0, 1, 4: remainders 0, 1, 1.
:::

:::answer
**2**: the multiples of 3, and all others.
:::

:::machine{#fig-squares spec="dm-04-ex-squares" depth="quick"}
:::
::::

::::example{#ex-both-rules view="row" level="gate" title="Two conditions at once" adds="two “same” conditions make one" depth="quick"}
On the integers, $x\,R\,y$ when $x+y$ is even and $x-y$ is a multiple of 3. How many classes?

:::step{why="Name both conditions."}
Same parity **and** same remainder modulo 3.
:::

:::step{why="Together they fix the remainder modulo 6."}
$x-y$ is a multiple of 2 and of 3, so of 6.
:::

:::answer
**6**.
:::

:::machine{#fig-both-rules spec="dm-04-ex-both-rules" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-16" view="row" title="The product is a square" tests="trick-same,fig-is-it" depth="quick"}
:::
:::pyq{id="cse-2001-a-2" view="row" title="Which two of four?" tests="trick-same,trick-edge" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-5" view="row" title="The sum is even" tests="trick-same" depth="quick"}
:::
:::pyq{id="cse-1992-b-15-b" view="row" title="Show it, and find the classes for 5" tests="fig-classes,ex-negative" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q01" view="row" title="Products that are squares, up to 20" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q02" view="row" title="Same, or only close?" depth="quick"}
:::

## Classes from a function or a preorder

**Spot it:** “$a \sim b$ if $f(a)=f(b)$”, “$F([x])=f(x)$”, or “$(a,b) \in R$ and $(b,a) \in R$”.

Every function sorts its inputs into boxes, one box for each output that is used.

:::machine{#fig-fibres spec="dm-04-fibres" depth="quick"}
:::

**Rule:** the number of classes is the number of outputs used. The size of a class is the number of inputs with that output.

A second source of classes: $R$ is reflexive and transitive, a **preorder**. Those who are related both ways form a class.

:::machine{#fig-mutual spec="dm-04-mutual" depth="quick"}
:::

::::example{#ex-size level="medium" title="Subsets of the same size" depth="quick"}
On the subsets of $\{1,2,3,4\}$, $X \sim Y$ when $|X|=|Y|$. How many classes, and how large is the largest?

:::step{why="The function is the size. Which values occur?"}
0, 1, 2, 3 and 4.
:::

:::step{why="A class holds all subsets of one size."}
$\binom{4}{k}$: sizes 1, 4, 6, 4, 1.
:::

:::answer
**5 classes**, the largest with **6** subsets. The sizes add up to $2^4=16$.
:::
::::

:::trick{#trick-outputs title="Count the outputs" depth="quick"}
Do not collect elements. Ask what decides the class, and count how many values that can have.

- **Works when:** the relation is “same output”. If all outputs are equally frequent, divide to get the class size.
- **Fails when:** the function is not onto. Count the outputs that are **used**, not all of $B$.
- **Example:** functions from $\{1,2,3\}$ to itself with equal $f(3)$: 3 classes, each with $27/3=9$ functions.
:::

:::trick{#trick-choice title="Is it well-defined?" depth="quick"}
A rule on classes, $F([x])=\dots$, must not depend on the member you take. Take two members of one class and compare.

- **Works when:** you suspect a rule. One class with two results refutes it.
- **Fails when:** the two members happen to agree. That proves nothing about the others.
- **Example:** classes modulo 4: $x \bmod 2$ is fine, $x \bmod 3$ is not, as 0 and 4 give 0 and 1.
:::

::::example{#ex-remainder-box view="row" level="easy" title="Six inputs, two outputs" adds="boxes and outputs match" depth="quick"}
$f$ sends 1 to 6 to “even” or “odd”. How many classes, and what is $F$?

:::step{why="One box for each output that is used."}
$\{1,3,5\}$ and $\{2,4,6\}$.
:::

:::step{why="F reads the output off the box."}
$F([1])=F([3])=$ odd. Whichever member you take, the result is the same.
:::

:::answer
2 classes. $F$ is one-to-one and onto.
:::

:::machine{#fig-remainder-box spec="dm-04-ex-remainder-box" depth="quick"}
:::
::::

::::example{#ex-extreme view="row" level="medium" title="A constant and a one-to-one function" adds="the two extreme cases" depth="quick"}
$f$ goes from $\{1,2,3\}$ to $\{p,q,r\}$. When is there only one class, and when are there three?

:::step{why="One class: all inputs have the same output."}
A constant function. Then $F$ is one-to-one, but not onto.
:::

:::step{why="Three classes: no two inputs share an output."}
A one-to-one function. Then $\sim$ is just “equal”.
:::

:::answer
Constant: 1. One-to-one: 3.
:::

:::machine{#fig-extreme spec="dm-04-ex-extreme" depth="quick"}
:::
::::

::::example{#ex-cycle-classes view="row" level="gate" title="Who reaches whom, both ways" adds="classes made by cycles" depth="quick"}
$x\,R\,y$ when a walk of 0 or more arrows leads from $x$ to $y$. The arrows are $a\to b\to c\to a$, $c\to d$, $d\to e\to d$. $x\,E\,y$
when both $x\,R\,y$ and $y\,R\,x$. How many classes has $E$?

:::step{why="On a cycle, everyone reaches everyone and gets back."}
$\{a,b,c\}$ and $\{d,e\}$.
:::

:::step{why="Is there a way back between them?"}
$c \to d$ has none, so they stay apart.
:::

:::answer
**2**.
:::

:::machine{#fig-cycle-classes spec="dm-04-ex-cycle-classes" depth="quick"}
:::
::::

::::example{#ex-divides view="row" level="gate" title="Divide each other" adds="a preorder on numbers" depth="quick"}
On the non-zero integers, $a\,E\,b$ when $a$ divides $b$ and $b$ divides $a$. Describe the classes.

:::step{why="“Divides” is reflexive and transitive, so both ways gives an equivalence."}
Only the shape of the classes is left to find.
:::

:::step{why="Two numbers that divide each other have the same size."}
$|a|=|b|$.
:::

:::answer
$[n]=\{n,-n\}$: two elements in every class.
:::
::::

:::pyq{id="cse-2023-cs-39" view="row" title="From the classes to B" tests="fig-fibres,trick-choice" depth="quick"}
:::
:::pyq{id="cse-1997-b-58-a" view="row" title="Prove it: related both ways" tests="fig-mutual,ex-cycle-classes" depth="quick"}
:::
:::pyq{id="cse-1996-b-56" view="row" title="Functions that agree at 3" tests="trick-outputs" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q03" view="row" title="Functions that agree twice" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q04" view="row" title="Rules on classes modulo 6" depth="quick"}
:::

## From partition to pairs

**Spot it:** “number of ordered pairs in the largest or smallest equivalence relation”, or “relation induced by the partition”.

Put the names of one block next to each other. The 1s then form full squares along the diagonal.

:::machine{#fig-blocks spec="dm-04-blocks" depth="quick"}
:::

**Rule:** blocks of sizes $k_1, k_2, \dots$ give $k_1^2+k_2^2+\cdots$ pairs. On $n$ elements the smallest relation has $n$
pairs, the largest $n^2$.

:::trap{#trap-zero title="The smallest is not empty" depth="quick"}
Reflexive demands all $n$ loops. The answer 0 is always among the options.
:::

::::example{#ex-pairs level="medium" title="Three classes on ten elements" depth="quick"}
The classes have 5, 3 and 2 elements. How many pairs has the relation, and how many lines has its drawing without loops and
arrowheads?

:::step{why="Everyone in a class with everyone in it."}
$25+9+4=38$ pairs.
:::

:::step{why="Ten pairs are loops, and two arrows make one line."}
$(38-10)/2=14$ lines.
:::

:::answer
**38 pairs, 14 lines.**
:::
::::

:::trick{#trick-parity title="The parity of n" depth="quick"}
$k^2$ and $k$ are both even or both odd. So the number of pairs has the same parity as $n$.

- **Works when:** you want to drop options. A wrong parity is impossible.
- **Fails when:** you use it as a proof. On 4 elements 12 pairs have the right parity, and no partition gives 12.
- **Example:** on 5 elements 10 pairs are impossible, 11 are $9+1+1$.
:::

:::trick{#trick-equal title="Equal blocks, few pairs" depth="quick"}
Number of classes given: for the fewest pairs make the blocks as equal as possible. For the most, make all but one single.

- **Works when:** $n$ and the number of classes are fixed.
- **Fails when:** the number of classes is free. Then single blocks give the fewest, $n$, and one block the most, $n^2$.
- **Example:** 10 elements in 3 classes: at least $16+9+9=34$ pairs, at most $64+1+1=66$.
:::

::::example{#ex-two-one view="row" level="easy" title="List the pairs of a partition" adds="write the pairs block by block" depth="quick"}
List the pairs that the partition $\{\{1,2\},\{3\}\}$ induces.

:::step{why="Inside a block, everyone with everyone."}
$(1,1),(1,2),(2,1),(2,2)$ and $(3,3)$.
:::

:::step{why="Between blocks there is nothing."}
Check: $2^2+1^2=5$.
:::

:::answer
5 pairs.
:::

:::machine{#fig-two-one spec="dm-04-ex-two-one" depth="quick"}
:::
::::

::::example{#ex-eleven view="row" level="medium" title="Eleven pairs on five elements" adds="from the number of pairs back to the blocks" depth="quick"}
An equivalence relation on 5 elements has 11 pairs. How many classes has it?

:::step{why="Which sizes with sum 5 have squares with sum 11?"}
4 + 1 gives 17, 3 + 2 gives 13, 3 + 1 + 1 gives 11, 2 + 2 + 1 gives 9.
:::

:::step{why="Only one of them fits."}
Blocks of 3, 1 and 1.
:::

:::answer
**3** classes.
:::

:::machine{#fig-eleven spec="dm-04-ex-eleven" depth="quick"}
:::
::::

::::example{#ex-extremes view="row" level="gate" title="Exactly two classes" adds="most and fewest pairs with the classes fixed" depth="quick"}
Five elements, exactly two classes. What are the fewest and the most pairs?

:::step{why="Moving an element from the smaller block to the larger one always adds pairs."}
$3+2$ is the most equal split, $4+1$ the least equal.
:::

:::step{why="Add the squares."}
$9+4=13$ and $16+1=17$.
:::

:::answer
13 and 17. No other number of pairs is possible with two classes.
:::

:::machine{#fig-extremes spec="dm-04-ex-extremes" depth="quick"}
:::
::::

:::pyq{id="cse-2007-cs-2" view="row" title="Pairs of the largest and the smallest" tests="fig-blocks,trap-zero" depth="quick"}
:::
:::pyq{id="cse-1998-b-63-a" view="row" title="List the pairs of a partition" tests="ex-two-one" depth="quick"}
:::
:::pyq{id="cse-1998-b-63-b" view="row" title="Draw the graph of a partition" tests="fig-blocks,ex-pairs" depth="quick"}
:::
:::pyq{id="cse-1998-a-6" view="row" title="The largest equivalence relation" tests="fig-blocks" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q05" view="row" title="Seven elements, three classes" depth="quick"}
:::

## Union and intersection

**Spot it:** two equivalence relations $R$ and $S$, and a claim about $R \cup S$ or $R \cap S$.

:::machine{#fig-overlay spec="dm-04-overlay" depth="quick"}
:::

The **intersection** cuts the classes finer, and it is always an equivalence relation. The **union** keeps loops and ways
back, but a shortcut from one relation into the other can be missing.

::::example{#ex-mod level="gate" title="Modulo 4 and modulo 6" depth="quick"}
On the integers, $R$ is “same remainder modulo 4” and $S$ is “same remainder modulo 6”. How many classes has $R \cap S$? How many
has the smallest equivalence relation that contains $R \cup S$?

:::step{why="Both at once: x − y is a multiple of 4 and of 6."}
A multiple of $\operatorname{lcm}(4,6)=12$: 12 classes.
:::

:::step{why="Steps of 4 and steps of 6 may be mixed."}
Together they reach every multiple of $\gcd(4,6)=2$: 2 classes.
:::

:::answer
**12 and 2.** $R \cup S$ itself is no equivalence: $0\,R\,4$, $4\,S\,10$, but 0 and 10 are in neither.
:::
::::

:::trick{#trick-inherit title="Who brings the new pair?" depth="quick"}
If both relations have a pair, both have what it forces, so $\cap$ keeps the property. In $\cup$ two pairs may come from
different relations, and then nobody brings the shortcut.

- **Works when:** the property says “if these pairs, then that pair”: symmetric, transitive, circular.
- **Fails when:** you conclude “$\cup$ is never an equivalence”. If $R \subseteq S$, then $R \cup S=S$.
- **Example:** “$R \cap S$ is an equivalence, $R \cup S$ need not be” is the answer of 1998 and of 2005.
:::

:::trick{#trick-common title="Classes of R ∩ S" depth="quick"}
Cut each class of $R$ with each class of $S$. The non-empty pieces are the classes of $R \cap S$.

- **Works when:** $R$ and $S$ are both equivalence relations on one set.
- **Fails when:** you only multiply the two numbers of classes. Empty pieces do not count: modulo 4 and modulo 6 give 12, not 24.
- **Example:** modulo 2 and modulo 3: $2 \cdot 3=6$ pieces, none of them empty.
:::

::::example{#ex-nested view="row" level="easy" title="One inside the other" adds="a union that is an equivalence" depth="quick"}
$R$ has the classes $\{a,b\},\{c,d\},\{e\}$ and $S$ has $\{a,b,c,d\},\{e\}$. Is $R \cup S$ an equivalence relation?

:::step{why="Each class of R lies inside a class of S."}
So every pair of $R$ is a pair of $S$.
:::

:::step{why="Then the union adds nothing to S."}
$R \cup S=S$.
:::

:::answer
Yes. “Need not be” does not mean “never”.
:::

:::machine{#fig-nested spec="dm-04-ex-nested" depth="quick"}
:::
::::

::::example{#ex-cut view="row" level="medium" title="Two classes and three classes" adds="when the product rule is exact" depth="quick"}
$R$ has the classes $\{a,b,c\},\{d,e,f\}$ and $S$ has $\{a,d\},\{b,e\},\{c,f\}$. How many classes has $R \cap S$?

:::step{why="Cut every class of R with every class of S."}
$\{a\},\{b\},\{c\},\{d\},\{e\},\{f\}$.
:::

:::step{why="No piece is empty."}
$2 \cdot 3=6$.
:::

:::answer
6: only the loops are left.
:::

:::machine{#fig-cut spec="dm-04-ex-cut" depth="quick"}
:::
::::

::::example{#ex-melt view="row" level="gate" title="Classes that touch melt" adds="the smallest equivalence around a union" depth="quick"}
$R$ has the classes $\{a,b\},\{c,d\},\{e\},\{f\}$ and $S$ has $\{b,c\},\{e,f\},\{a\},\{d\}$. How many classes has the smallest
equivalence relation that contains both?

:::step{why="Two classes that share an element must become one."}
$\{a,b\}$ and $\{b,c\}$ share $b$, $\{b,c\}$ and $\{c,d\}$ share $c$.
:::

:::step{why="e and f touch nobody else."}
$\{a,b,c,d\}$ and $\{e,f\}$.
:::

:::answer
**2** classes, with $16+4=20$ pairs.
:::

:::machine{#fig-melt spec="dm-04-ex-melt" depth="quick"}
:::
::::

:::pyq{id="cse-2005-cs-42" view="row" title="Union, intersection, both, neither" tests="fig-overlay,trick-inherit" depth="quick"}
:::
:::pyq{id="cse-1998-a-7" view="row" title="Two assertions" tests="fig-overlay,trick-inherit" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q06" view="row" title="Pairs of an intersection" depth="quick"}
:::

## A property you have never seen

**Spot it:** “a relation is said to be … if”, a word that no book uses, and options that end in “is an equivalence relation”.

Do not search your memory. Feed the definition with what you are given: a loop, a way back.

:::machine{#fig-circular spec="dm-04-circular" depth="quick"}
:::

::::example{#ex-dense level="gate" title="A new word: dense" depth="quick"}
$R$ is called *dense* if $a\,R\,b$ always gives a $c$ with $a\,R\,c$ and $c\,R\,b$. Is every reflexive relation dense? Is every dense
relation transitive?

:::step{why="Feed it the loop you are given: may c be a itself?"}
$a\,R\,a$ and $a\,R\,b$. So $c=a$ works, and reflexive gives dense.
:::

:::step{why="A reflexive relation need not be transitive."}
All loops with $(1,2)$ and $(2,3)$: dense, but $(1,3)$ is missing.
:::

:::answer
**Yes, no.**
:::
::::

:::trick{#trick-feed title="Use the same element twice" depth="quick"}
Put $b=a$ or $c=b$ into the new definition. With a loop, a statement about three elements becomes one about two.

- **Works when:** reflexive is given, so that you have the loops.
- **Fails when:** it is not given. Circular and symmetric does not give the loops: the empty relation has both.
- **Example:** circular with $b=a$: $a\,R\,a$ and $a\,R\,c$ give $c\,R\,a$. That is symmetric.
:::

:::trick{#trick-lone title="Is reflexive among the givens?" depth="quick"}
“If, then” properties never create the first pair of an element. Without reflexive in the option, “is an equivalence” is wrong.

- **Works when:** all given properties have the form “if pairs, then a pair”.
- **Fails when:** a given property demands a pair for everyone, such as “every $a$ is related to some $b$”.
- **Example:** 2021: three options do not have both “reflexive” and a new shortcut. Only “reflexive and circular” is left.
:::

::::example{#ex-ring view="row" level="easy" title="Three arrows in a ring" adds="the new property alone gives little" depth="quick"}
Is $\{(a,b),(b,c),(c,a)\}$ circular? Is it symmetric or transitive?

:::step{why="Take each chain of two arrows and look for the arrow home."}
$a \to b \to c$ has $(c,a)$, and so on: circular.
:::

:::step{why="Now the old properties."}
$(b,a)$ and $(a,c)$ are missing.
:::

:::answer
Circular, but neither symmetric nor transitive.
:::

:::machine{#fig-ring spec="dm-04-ex-ring" depth="quick"}
:::
::::

::::example{#ex-lone-c view="row" level="medium" title="Everything except reflexive" adds="one relation that refutes three options" depth="quick"}
Give a relation that is symmetric, transitive and circular, but not an equivalence relation.

:::step{why="Leave one element without arrows."}
On $\{a,b,c\}$ take all four pairs of $a$ and $b$.
:::

:::step{why="No if-then property can create a pair for c."}
$(c,c)$ is missing.
:::

:::answer
$\{(a,a),(a,b),(b,a),(b,b)\}$ on $\{a,b,c\}$.
:::

:::machine{#fig-lone-c spec="dm-04-ex-lone-c" depth="quick"}
:::
::::

::::example{#ex-euclid view="row" level="gate" title="Two arrows from one element" adds="the same method on another new property" depth="quick"}
$R$ is called *Euclidean* if $a\,R\,b$ and $a\,R\,c$ give $b\,R\,c$. $R$ is reflexive and Euclidean. Is it an equivalence
relation?

:::step{why="Take c = a: the loop is given."}
$a\,R\,b$ and $a\,R\,a$ give $b\,R\,a$: symmetric.
:::

:::step{why="Now turn the first arrow round and use the property again."}
From $a\,R\,b$, $b\,R\,c$: $b\,R\,a$ and $b\,R\,c$ give $a\,R\,c$: transitive.
:::

:::answer
Yes.
:::

:::machine{#fig-euclid spec="dm-04-ex-euclid" depth="quick"}
:::
::::

:::pyq{id="cse-2021-1-cs-43" view="row" title="Circular relations" tests="fig-circular,trick-feed" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q07" view="row" title="More about Euclidean relations" depth="quick"}
:::
:::practice{id="nx-dm-04-03-q08" view="row" title="A word that forbids shortcuts" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Equivalence: reflexive, symmetric, transitive. Say it as “the same …”, and the classes are the values.
- “Close” or “share” is not “same”: go to the limit twice.
- From a function: one class for each output used. From a preorder: related both ways.
- Pairs: add the squares of the class sizes. Smallest relation $n$ pairs, largest $n^2$.
- $R \cap S$ is always an equivalence. $R \cup S$ may lack a shortcut; closed, classes that touch melt.
- A new property: feed it a loop, and try an element without arrows.
:::

Next: [count the relations of every kind](lesson:counting-relations).
